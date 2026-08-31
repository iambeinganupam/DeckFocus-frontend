'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer9 } from '@/components/Footer9';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import {
  Check,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  Loader2,
  Lock,
  RotateCcw,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface PricingPlan {
  id: 'FREE' | 'PRO' | 'PREMIUM';
  name: string;
  price: number;
  currency: string;
  billingText: string;
  description: string;
  isPopular?: boolean;
  ctaText: string;
  features: string[];
}

const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'FREE',
    name: 'FREE',
    price: 0,
    currency: '₹',
    billingText: 'free forever',
    description: 'For getting started with DeckFocus.',
    ctaText: 'Get Started',
    features: [
      'Create pitch decks',
      'Basic deck templates',
      'Basic AI assistance',
      'Limited deck reviews',
      'Export to PDF',
      'Basic presentation tools',
    ],
  },
  {
    id: 'PRO',
    name: 'PRO',
    price: 11,
    currency: '₹',
    billingText: 'one-time / per deck',
    description: 'For founders and students who want a stronger pitch.',
    isPopular: true,
    ctaText: 'Choose Pro',
    features: [
      'Everything in Free',
      'Advanced AI deck review',
      'Pitch quality score',
      'AI improvement suggestions',
      'Premium templates',
      'Unlimited edits',
      'Presentation readiness insights',
    ],
  },
  {
    id: 'PREMIUM',
    name: 'PREMIUM',
    price: 49,
    currency: '₹',
    billingText: 'one-time / per deck',
    description: 'For polished, competition-ready presentations.',
    ctaText: 'Choose Premium',
    features: [
      'Everything in Pro',
      'Advanced pitch analysis',
      'Detailed investor-style feedback',
      'AI-powered storytelling suggestions',
      'Premium presentation themes',
      'Priority processing',
      'Advanced export options',
    ],
  },
];

export default function PricingPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#090d16] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      }
    >
      <PricingContent />
    </React.Suspense>
  );
}

function PricingContent() {
  const { user, isAuthenticated } = useAuth();
  const { success, error, info } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [razorpayKey, setRazorpayKey] = useState<string>('');

  // Load Razorpay SDK and Config
  useEffect(() => {
    // 1. Fetch Razorpay key ID from backend config
    const fetchConfig = async () => {
      try {
        const config = await api.get<{ key_id: string }>('/payments/config');
        if (config?.key_id) {
          setRazorpayKey(config.key_id);
        }
      } catch (err) {
        // Fallback to public env key
        const envKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
        if (envKey) setRazorpayKey(envKey);
      }
    };
    fetchConfig();

    // 2. Inject Razorpay Checkout Script if not present
    if (typeof window !== 'undefined' && !window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleSelectPlan = async (plan: PricingPlan) => {
    // 1. FREE Plan Action
    if (plan.price === 0) {
      if (isAuthenticated) {
        router.push('/submissions/create');
      } else {
        router.push('/signup?plan=free');
      }
      return;
    }

    // 2. Paid Plan (PRO ₹11 / PREMIUM ₹49) Action
    if (!isAuthenticated) {
      info(`Please log in or sign up to activate the ${plan.name} plan.`);
      router.push(`/login?redirect=/pricing&plan=${plan.id.toLowerCase()}`);
      return;
    }

    setProcessingPlan(plan.id);
    info(`Initiating secure checkout for ${plan.name} (₹${plan.price})...`);

    try {
      // Step A: Create order from backend
      const orderData = await api.post<{
        key_id: string | null;
        gateway_order_id: string;
        amount: number;
        currency: string;
        plan_name: string;
        payment_id: number;
      }>('/payments/plan-order', {
        plan_name: plan.id,
      });

      const activeKey = orderData.key_id || razorpayKey || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      // If Razorpay SDK is available and key is configured, open popup
      if (typeof window !== 'undefined' && window.Razorpay && activeKey) {
        const options = {
          key: activeKey,
          amount: orderData.amount * 100,
          currency: 'INR',
          name: 'DeckFocus',
          description: `${plan.name} Plan - Professional Pitch Evaluation`,
          order_id: orderData.gateway_order_id.startsWith('order_plan_') ? undefined : orderData.gateway_order_id,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
          },
          handler: async function (response: any) {
            try {
              info('Verifying secure transaction...');
              await api.post('/payments/verify', {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id || orderData.gateway_order_id,
                razorpay_signature: response.razorpay_signature,
              });
              success(`Congratulations! Your ${plan.name} Plan is activated.`);
              setTimeout(() => {
                router.push('/dashboard');
              }, 1200);
            } catch (err: any) {
              error(err.message || 'Payment signature verification failed.');
              setProcessingPlan(null);
            }
          },
          theme: {
            color: '#4f46e5',
          },
          modal: {
            ondismiss: function () {
              setProcessingPlan(null);
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          error(resp.error?.description || 'Payment transaction failed.');
          setProcessingPlan(null);
        });
        rzp.open();
      } else {
        // Fallback for dev / test simulation when gateway is in testing mode
        await api.post('/payments/plan-test-pay', {
          plan_name: plan.id,
        });
        success(`Success! ${plan.name} Plan (₹${plan.price}) activated successfully.`);
        setTimeout(() => {
          router.push('/dashboard');
        }, 1200);
      }
    } catch (err: any) {
      error(err.message || `Failed to initiate payment for ${plan.name}.`);
      setProcessingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white font-sans antialiased">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 flex flex-col items-center justify-center">
        {/* Header Eyebrow & Title */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-400 text-[11px] font-extrabold uppercase tracking-widest mb-4 shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>DECKFOCUS</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight"
          >
            Choose the plan that fits your pitch.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed"
          >
            Start free and upgrade when you&apos;re ready to make your pitch deck stand out.
          </motion.p>
        </div>

        {/* Pricing Cards Grid — React Bits Pro Pricing 3 Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 w-full max-w-6xl mx-auto items-stretch">
          {PRICING_PLANS.map((plan, index) => {
            const isPopular = plan.isPopular;
            const isCurrentProcessing = processingPlan === plan.id;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 transition-all duration-300 ${
                  isPopular
                    ? 'bg-gradient-to-b from-[#121626] to-[#0c0f1d] border-2 border-indigo-500/50 shadow-2xl shadow-indigo-600/15 md:scale-[1.02] z-10'
                    : 'bg-[#0c0f17] border border-slate-800/90 hover:border-slate-700 shadow-xl hover:-translate-y-1'
                }`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30">
                      <Sparkles className="w-3 h-3" />
                      <span>MOST POPULAR</span>
                    </span>
                  </div>
                )}

                {/* Top: Plan Info & Price */}
                <div>
                  {/* Plan Name */}
                  <div className="flex items-center justify-between">
                    <h3
                      className={`text-sm font-extrabold tracking-wider uppercase ${
                        isPopular ? 'text-indigo-400' : 'text-slate-400'
                      }`}
                    >
                      {plan.name}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-400 mt-2 min-h-[32px] leading-relaxed">
                    {plan.description}
                  </p>

                  {/* Price Block */}
                  <div className="mt-6 mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-slate-300">
                        {plan.currency}
                      </span>
                      <span className="text-5xl sm:text-6xl font-black text-white tracking-tight">
                        {plan.price}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium block mt-1.5">
                      {plan.billingText}
                    </span>
                  </div>

                  {/* Subtle Divider */}
                  <div
                    className={`h-px w-full my-6 ${
                      isPopular ? 'bg-indigo-500/20' : 'bg-slate-800/80'
                    }`}
                  />

                  {/* Feature List */}
                  <div className="space-y-3.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
                      Features Included:
                    </span>
                    {plan.features.map((feature, fIndex) => (
                      <div
                        key={fIndex}
                        className="flex items-start gap-3 text-xs sm:text-sm text-slate-300 font-medium"
                      >
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isPopular
                              ? 'bg-indigo-500/20 text-indigo-400'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span className="leading-tight">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="pt-8 mt-auto">
                  <button
                    type="button"
                    disabled={isCurrentProcessing}
                    onClick={() => handleSelectPlan(plan)}
                    className={`w-full py-3.5 px-5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-md ${
                      isPopular
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98]'
                        : plan.price === 0
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700/80 hover:scale-[1.01] active:scale-[0.99]'
                        : 'bg-white hover:bg-slate-100 text-slate-950 hover:scale-[1.01] active:scale-[0.99]'
                    } disabled:opacity-50`}
                  >
                    {isCurrentProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>{plan.ctaText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Reassurance Section */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 sm:mt-24 text-center space-y-4 max-w-xl mx-auto"
        >
          <h4 className="text-sm font-bold text-slate-300">
            Simple pricing. No confusing plans.
          </h4>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Secure payments</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span>Upgrade anytime</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No hidden fees</span>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer 9 from React Bits Pro */}
      <Footer9 />
    </div>
  );
}
