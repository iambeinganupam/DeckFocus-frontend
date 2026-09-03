'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Submission, ReviewRequest } from '@/types';
import { formatDate, formatBytes } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Layers,
  FileText,
  ExternalLink,
  CheckCircle,
  XCircle,
  CreditCard,
  Star,
  MessageSquare,
  Loader2,
  AlertTriangle,
  Send,
  Trophy,
  Users,
  Sparkles,
  Github,
  Globe,
  CheckCircle2,
  Bell,
} from 'lucide-react';

export default function SubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { success, error, info } = useToast();

  const submissionId = params.id as string;
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [reviewRequest, setReviewRequest] = useState<ReviewRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [subData, requestsData] = await Promise.all([
        api.get<Submission>(`/submissions/${submissionId}`),
        api.get<ReviewRequest[]>('/review-requests/my').catch(() => []),
      ]);

      setSubmission(subData);

      const matchedReq =
        requestsData.find(
          (r) => r.submission_id === parseInt(submissionId, 10)
        ) ||
        (subData.review_requests && subData.review_requests.length > 0
          ? subData.review_requests[subData.review_requests.length - 1]
          : null);

      setReviewRequest(matchedReq || null);
    } catch (err: any) {
      error(err.message || 'Failed to load submission details');
    } finally {
      setIsLoading(false);
    }
  }, [submissionId, error]);

  useEffect(() => {
    if (submissionId) {
      loadData();
    }
  }, [submissionId, loadData]);

  const handleRespondToRequest = async (action: 'ACCEPT' | 'REJECT') => {
    if (!reviewRequest) return;
    setIsActionLoading(true);
    info(`Processing ${action.toLowerCase()} response...`);

    try {
      await api.post(`/review-requests/${reviewRequest.id}/respond`, {
        action,
      });
      success(`Review request ${action.toLowerCase()}ed successfully!`);
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to respond to review request');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSubmitDraft = async () => {
    if (!submission) return;
    setIsActionLoading(true);
    info('Submitting draft for review...');

    try {
      await api.post(`/submissions/${submission.id}/submit`, {});
      success('Submission is now submitted for review!');
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to submit draft');
    } finally {
      setIsActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <AuthGuard>
        <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!submission) {
    return (
      <AuthGuard>
        <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
          <Sidebar />
          <div className="flex-1 p-8 text-center">
            <p className="text-slate-500">Submission not found.</p>
            <NextLink
              href="/submissions"
              className="mt-4 inline-block text-indigo-600 font-semibold"
            >
              Back to submissions
            </NextLink>
          </div>
        </div>
      </AuthGuard>
    );
  }

  const isPostpaidUnpaid =
    submission.status === 'REVIEW_COMPLETED' &&
    reviewRequest?.payment_type === 'POSTPAID' &&
    (!submission.payments ||
      !submission.payments.some((p) => p.status === 'SUCCESS'));

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <NextLink
                href="/submissions"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </NextLink>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
                  {submission.title}
                </h1>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-medium">#{submission.id}</span>
                  <span>&bull;</span>
                  <span>{formatDate(submission.created_at)}</span>
                  {submission.hackathon_name && (
                    <>
                      <span>&bull;</span>
                      <span className="text-indigo-600 font-semibold truncate flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span className="truncate max-w-[120px] sm:max-w-none">{submission.hackathon_name}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <StatusBadge status={submission.status} />
              {submission.status === 'DRAFT' && (
                <button
                  onClick={handleSubmitDraft}
                  disabled={isActionLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition disabled:opacity-50 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit for Review</span>
                </button>
              )}
            </div>
          </header>

          <div className="p-4 sm:p-6 md:p-8 max-w-5xl w-full mx-auto space-y-6">
            {/* Overview & Metadata Grid Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
            >
              {/* Metadata row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Submission Type</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {submission.submission_type || 'Active Project'}
                  </span>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span>Hackathon</span>
                  </div>
                  <span className="text-sm font-bold text-indigo-600">
                    {submission.hackathon_name || 'Independent Project'}
                  </span>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Submitted Date</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">
                    {formatDate(submission.created_at)}
                  </span>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Payment Model</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {submission.payment_model || 'PREPAID'}
                  </span>
                </div>
              </div>

              {/* Categories & Deliverable Tags */}
              {submission.submission_categories && submission.submission_categories.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Submission Deliverables
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {submission.submission_categories.map((cat) => (
                      <span
                        key={cat}
                        className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Project Description & Objectives
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                  {submission.description}
                </p>
              </div>

              {/* Review Focus Areas */}
              {submission.review_areas && submission.review_areas.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Requested Review Areas
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {submission.review_areas.map((area) => (
                      <span
                        key={area}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium"
                      >
                        &bull; {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Team Members Card */}
            {submission.team_members && submission.team_members.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4"
              >
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <span>Team Members ({submission.team_members.length})</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {submission.team_members.map((member, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {member.name}
                        </p>
                        {member.is_leader || idx === 0 ? (
                          <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                            Leader
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-medium">
                            Member
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">{member.email}</p>
                      {member.mobile && (
                        <p className="text-xs text-slate-500 font-mono">{member.mobile}</p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Idea Validation Request Card */}
            {submission.idea_validation_required && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="p-6 sm:p-8 rounded-2xl bg-indigo-50/40 border border-indigo-100 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-2 text-indigo-700 font-bold text-base">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <span>Idea Validation Requested</span>
                </div>

                {submission.idea_validation_criteria && submission.idea_validation_criteria.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Target Validation Areas
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {submission.idea_validation_criteria.map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{c}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {submission.idea_validation_notes && (
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Uncertainties & Specific Questions
                    </span>
                    <p className="text-xs text-slate-700 bg-white p-3.5 rounded-xl border border-indigo-100 leading-relaxed">
                      {submission.idea_validation_notes}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Deliverable URLs & Files */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <span>Deliverables, Files & Links</span>
              </h3>

              {/* URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {submission.demo_url && (
                  <a
                    href={submission.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between hover:border-indigo-300 hover:bg-indigo-50/40 transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs text-slate-500 block font-semibold">Live Demo URL</span>
                        <span className="text-xs text-indigo-600 font-medium truncate block">{submission.demo_url}</span>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                  </a>
                )}

                {submission.github_url && (
                  <a
                    href={submission.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between hover:border-indigo-300 hover:bg-indigo-50/40 transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <Github className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs text-slate-500 block font-semibold">GitHub Repository</span>
                        <span className="text-xs text-indigo-600 font-medium truncate block">{submission.github_url}</span>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                  </a>
                )}
              </div>

              {/* Files */}
              {submission.files && submission.files.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {submission.files.map((file) => (
                    <div
                      key={file.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between group hover:border-slate-300 transition"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {file.file_name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatBytes(file.file_size)}
                        </p>
                      </div>
                      <a
                        href={file.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-indigo-600 hover:text-white text-slate-700 border border-slate-200 transition shrink-0 shadow-sm"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                !submission.demo_url &&
                !submission.github_url && (
                  <p className="text-xs text-slate-400 italic">
                    No files or links attached to this submission.
                  </p>
                )
              )}
            </motion.div>

            {/* Review Proposal from Admin */}
            {reviewRequest && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-indigo-200 shadow-sm space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {reviewRequest.mentor ? `Assigned Pitch Mentor: ${reviewRequest.mentor.name}` : 'Review Proposal from Admin'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Payment Type:{' '}
                        <span className="font-bold text-indigo-600">
                          {reviewRequest.payment_type}
                        </span>
                        {reviewRequest.mentor && (
                          <span className="ml-2 text-slate-400">&bull; {reviewRequest.mentor.domain}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={reviewRequest.status} />
                </div>

                {/* Mentor Card if Assigned */}
                {reviewRequest.mentor && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-extrabold text-xs flex items-center justify-center shadow-xs shrink-0">
                        {reviewRequest.mentor.avatar_initials || reviewRequest.mentor.avatarInitials || 'M'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-sm font-bold text-slate-900">{reviewRequest.mentor.name}</h4>
                          <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-100 text-indigo-700 font-bold">
                            Evaluator
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{reviewRequest.mentor.role} &bull; {reviewRequest.mentor.organization}</p>
                      </div>
                    </div>

                    {(reviewRequest.meeting_link || reviewRequest.mentor.meeting_link) && reviewRequest.status === 'ACCEPTED' && (
                      <a
                        href={reviewRequest.meeting_link || reviewRequest.mentor.meeting_link || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition shrink-0"
                      >
                        <span>Connect / Join 1:1 Room</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                {reviewRequest.admin_notes && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 space-y-1">
                    <span className="font-bold block text-indigo-800">Admin Guidance:</span>
                    <p className="text-indigo-950">{reviewRequest.admin_notes}</p>
                  </div>
                )}

                {reviewRequest.message && (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                      Reviewer Note
                    </span>
                    <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                      {reviewRequest.message}
                    </p>
                  </div>
                )}

                {/* Actions for Pending Review Request */}
                {reviewRequest.status === 'PENDING' && (
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                    <button
                      onClick={() => handleRespondToRequest('ACCEPT')}
                      disabled={isActionLoading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Accept Review Proposal</span>
                    </button>
                    <button
                      onClick={() => handleRespondToRequest('REJECT')}
                      disabled={isActionLoading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 transition disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Decline</span>
                    </button>
                  </div>
                )}

                {/* Payment Prompt for Accepted Prepaid */}
                {reviewRequest.status === 'ACCEPTED' &&
                  reviewRequest.payment_type === 'PREPAID' &&
                  (!submission.payments ||
                    !submission.payments.some((p) => p.status === 'SUCCESS')) && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-amber-900">
                          Prepaid Payment Required
                        </p>
                        <p className="text-xs text-amber-700 mt-0.5">
                          Please complete the payment to start your review.
                        </p>
                      </div>
                      <NextLink
                        href={`/payment?req_id=${reviewRequest.id}`}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md transition shrink-0"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Proceed to Pay (₹11)</span>
                      </NextLink>
                    </div>
                  )}
              </motion.div>
            )}

            {/* Completed Review Card */}
            {submission.status === 'REVIEW_COMPLETED' && (
              <motion.div
                id="review"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-emerald-200 shadow-lg shadow-emerald-500/5 space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                      <Star className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Expert Review Completed
                      </h3>
                      <p className="text-xs text-emerald-600 font-medium">
                        Official Evaluation & Recommendations
                      </p>
                    </div>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                    COMPLETED
                  </span>
                </div>

                {isPostpaidUnpaid ? (
                  <div className="p-6 rounded-xl bg-amber-50/60 border border-amber-200 text-center space-y-3">
                    <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
                    <h4 className="text-base font-bold text-slate-900">
                      Review Locked (Postpaid Payment Pending)
                    </h4>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Your expert review is complete! Complete the postpaid
                      payment of ₹11 to unlock the full score and feedback report.
                    </p>
                    {reviewRequest && (
                      <NextLink
                        href={`/payment?req_id=${reviewRequest.id}`}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Pay ₹11 to Unlock Review</span>
                      </NextLink>
                    )}
                  </div>
                ) : (
                  submission.review && (
                    <div className="space-y-6">
                      {submission.review.rating !== null && (
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                            Overall Rating
                          </span>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 text-amber-400">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-6 h-6 ${
                                    star <= (submission.review?.rating || 0)
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-2xl font-black text-slate-900">
                              {submission.review.rating}
                              <span className="text-slate-400 text-base font-normal">
                                /5
                              </span>
                            </span>
                          </div>
                        </div>
                      )}

                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                          Detailed Feedback & Strategic Analysis
                        </span>
                        <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap bg-slate-50 p-5 rounded-xl border border-slate-200/80">
                          {submission.review.feedback}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
