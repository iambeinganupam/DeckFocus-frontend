'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import {
  CreditCard,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  Lock,
  Sparkles,
} from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { success, error, info } = useToast();

  const reqId = searchParams.get('req_id');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = async () => {
    if (!reqId) {
      error('Missing Review Request ID');
      return;
    }

    if (typeof window === 'undefined' || !window.Razorpay) {
      error('Payment gateway SDK is loading. Please try again in a second.');
      return;
    }

    setIsProcessing(true);
    info('Initiating secure payment order...');

    try {
      let razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
      try {
        const config = await api.get<{ key_id: string }>('/payments/config');
        if (config?.key_id) razorpayKey = config.key_id;
      } catch (e) {
        console.warn('Using env fallback for Razorpay key');
      }

      if (!razorpayKey) {
        throw new Error('Razorpay key is not configured');
      }

      const paymentResponse = await api.post<any>(
        `/payments/review-request/${reqId}`,
        {}
      );

      if (!paymentResponse.gateway_order_id) {
        throw new Error('Failed to create payment order from gateway');
      }

      const options = {
        key: razorpayKey,
        amount: paymentResponse.amount * 100,
        currency: 'INR',
        name: 'DeckFocus',
        description: `Expert Review for Request #${reqId}`,
        order_id: paymentResponse.gateway_order_id,
        handler: async function (response: any) {
          try {
            info('Verifying transaction signature...');
            await api.post('/payments/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            success('Payment confirmed! Your review is being processed.');
            setTimeout(() => {
              router.push('/dashboard');
            }, 1200);
          } catch (err: any) {
            error(err.message || 'Payment verification failed');
            setIsProcessing(false);
          }
        },
        theme: {
          color: '#4f46e5',
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        error(resp.error?.description || 'Payment transaction failed');
        setIsProcessing(false);
      });

      rzp.open();
    } catch (err: any) {
      error(err.message || 'Failed to initiate payment');
      setIsProcessing(false);
    }
  };

  const handleTestPay = async () => {
    if (!reqId) {
      error('Missing Review Request ID');
      return;
    }

    setIsProcessing(true);
    info('Completing instant test verification...');

    try {
      await api.post(`/payments/review-request/${reqId}/test-pay`, {});
      success('Payment confirmed! Your review request is now submitted for admin approval.');
      setTimeout(() => {
        router.push('/mentors');
      }, 1000);
    } catch (err: any) {
      error(err.message || 'Payment simulation failed');
      setIsProcessing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-xl space-y-6"
    >
      {/* Amount Banner */}
      <div className="text-center py-4 px-6 rounded-2xl bg-indigo-50/70 border border-indigo-100">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 block mb-1">
          Total Payable
        </span>
        <div className="text-4xl font-black text-slate-900 tracking-tight">
          ₹11
          <span className="text-xs text-slate-500 font-normal ml-1">INR</span>
        </div>
      </div>

      {/* Request Summary */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
        <div className="flex justify-between items-center text-slate-600">
          <span>Review Request ID:</span>
          <span className="font-mono font-bold text-slate-900">
            {reqId ? `#${reqId}` : '-'}
          </span>
        </div>
        <div className="flex justify-between items-center text-slate-600">
          <span>Payment Gateway:</span>
          <span className="font-bold text-indigo-600 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Razorpay / Instant Verification
          </span>
        </div>
        <div className="flex justify-between items-center text-slate-600">
          <span>Security:</span>
          <span className="text-emerald-600 font-bold">
            256-bit Encrypted
          </span>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <span>
          Pay securely using Razorpay gateway or instant test checkout. Once payment is confirmed, the admin will approve your mentor connection.
        </span>
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          disabled={isProcessing}
          onClick={handlePay}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 disabled:opacity-50 transition"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processing Payment...</span>
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              <span>Pay ₹11 with Razorpay</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isProcessing}
          onClick={handleTestPay}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Complete Instant Payment (Dev / Test Mode)</span>
        </button>

        <NextLink
          href="/mentors"
          className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Cancel & Return to Mentors</span>
        </NextLink>
      </div>
    </motion.div>
  );
}

export default function PaymentPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
        <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
          <div className="text-center mb-6">
            <NextLink href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900">
                DeckFocus
              </span>
            </NextLink>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Complete Payment
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Professional review verification fee
            </p>
          </div>

          <Suspense
            fallback={
              <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center shadow-sm">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
              </div>
            }
          >
            <PaymentContent />
          </Suspense>
        </div>
      </div>
    </AuthGuard>
  );
}
