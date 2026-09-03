'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminSidebar } from '@/components/AdminSidebar';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  CheckCircle,
  Loader2,
  FileCheck,
  Shield,
} from 'lucide-react';

export default function AdminCompleteReviewPage() {
  const params = useParams();
  const router = useRouter();
  const { success, error } = useToast();

  const submissionId = params.id as string;
  const [rating, setRating] = useState<number>(5);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rating) {
      error('Please select a rating score between 1 and 5');
      return;
    }

    if (!feedback.trim() || feedback.length < 10) {
      error('Feedback must be at least 10 characters long');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post(`/admin/submissions/${submissionId}/review`, {
        rating: Number(rating),
        feedback: feedback.trim(),
      });

      success('Review completed and delivered successfully!');
      router.push(`/admin/submissions/${submissionId}`);
    } catch (err: any) {
      error(err.message || 'Failed to submit review');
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
                  Complete Project Review
                </h1>
                <p className="text-xs text-slate-500">
                  Provide rating score and expert evaluation for Submission #{submissionId}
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
                {/* Rating Picker */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                    Evaluation Score (1 to 5 Stars) *
                  </label>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {[1, 2, 3, 4, 5].map((val) => {
                      const isSelected = rating === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRating(val)}
                          className={`flex-1 flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border transition duration-200 ${
                            isSelected
                              ? 'border-amber-400 bg-amber-50 text-amber-900 shadow-sm'
                              : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300 hover:text-slate-700'
                          }`}
                        >
                          <Star
                            className={`w-6 h-6 mb-1 ${
                              isSelected
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                          <span className="font-bold text-base">{val}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Feedback Textarea */}
                <div>
                  <label
                    htmlFor="feedback"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5"
                  >
                    <FileCheck className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Professional Feedback & Recommendations *</span>
                  </label>
                  <textarea
                    id="feedback"
                    rows={8}
                    required
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide in-depth, structured feedback on:
1. Executive Summary & Value Proposition
2. Slide Clarity, Narrative Flow & Visual Layout
3. Financial Model & Market Opportunity
4. Key Action Items for Improvement..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm transition font-sans"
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
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Submit Final Review</span>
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
