'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminSidebar } from '@/components/AdminSidebar';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { PaymentType } from '@/types';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Send,
  Loader2,
  CreditCard,
  MessageSquare,
  Shield,
} from 'lucide-react';

export default function AdminSendReviewRequestPage() {
  const params = useParams();
  const router = useRouter();
  const { success, error } = useToast();

  const submissionId = params.id as string;
  const [paymentType, setPaymentType] = useState<PaymentType>('PREPAID');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.post(`/admin/submissions/${submissionId}/review-request`, {
        payment_type: paymentType,
        message: message.trim() || null,
      });

      success('Review request successfully dispatched to user!');
      router.push(`/admin/submissions/${submissionId}`);
    } catch (err: any) {
      error(err.message || 'Failed to send review request');
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGuard requireRole="ADMIN">
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <AdminSidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-6 sm:px-8 py-5 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <NextLink
                href={`/admin/submissions/${submissionId}`}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </NextLink>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  Send Review Request
                </h1>
                <p className="text-xs text-slate-500">
                  Configure evaluation terms for Submission #{submissionId}
                </p>
              </div>
            </div>
          </header>

          <div className="p-6 sm:p-8 max-w-3xl w-full mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Payment Terms
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentType('PREPAID')}
                      className={`flex items-start gap-3 p-4 rounded-xl border text-left transition ${
                        paymentType === 'PREPAID'
                          ? 'border-indigo-300 bg-indigo-50/70 text-indigo-900 shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          paymentType === 'PREPAID'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-400'
                        }`}
                      >
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          Prepaid Review
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          User pays ₹11 upfront before evaluation commences
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentType('POSTPAID')}
                      className={`flex items-start gap-3 p-4 rounded-xl border text-left transition ${
                        paymentType === 'POSTPAID'
                          ? 'border-indigo-300 bg-indigo-50/70 text-indigo-900 shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          paymentType === 'POSTPAID'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-400'
                        }`}
                      >
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          Postpaid Review
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Review is completed first; user pays ₹11 to unlock feedback
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Message to User (Optional)</span>
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. We have reviewed your initial deck and are excited to provide full evaluation on go-to-market structure and slide storytelling..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <NextLink
                    href={`/admin/submissions/${submissionId}`}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                  >
                    Cancel
                  </NextLink>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Review Request</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
