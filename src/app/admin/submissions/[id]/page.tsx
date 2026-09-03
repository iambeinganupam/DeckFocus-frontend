'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminSidebar } from '@/components/AdminSidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Submission } from '@/types';
import { formatDate, formatBytes } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Layers,
  FileText,
  ExternalLink,
  Send,
  CheckCircle,
  Clock,
  User,
  Shield,
  Loader2,
  Trophy,
  Users,
  Sparkles,
  Github,
  Globe,
  CheckCircle2,
  GraduationCap,
  Video,
  UserCheck,
} from 'lucide-react';
import { Mentor } from '@/types';

export default function AdminSubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { error, success, info } = useToast();

  const submissionId = params.id as string;
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [selectedMentorId, setSelectedMentorId] = useState<string>('');
  const [meetingLink, setMeetingLink] = useState<string>('');
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubmission = async () => {
    try {
      const [subData, mentorsData] = await Promise.all([
        api.get<Submission>(`/admin/submissions/${submissionId}`),
        api.get<Mentor[]>('/admin/mentors').catch(() => []),
      ]);
      setSubmission(subData);
      setMentors(mentorsData || []);

      const req = subData.review_requests?.[subData.review_requests.length - 1];
      if (req?.mentor_id) {
        setSelectedMentorId(String(req.mentor_id));
      } else if (mentorsData && mentorsData.length > 0) {
        setSelectedMentorId(String(mentorsData[0].id));
      }

      if (req?.meeting_link) {
        setMeetingLink(req.meeting_link);
      }
      if (req?.admin_notes) {
        setAdminNotes(req.admin_notes);
      }
    } catch (err: any) {
      error(err.message || 'Failed to load submission');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (submissionId) {
      fetchSubmission();
    }
  }, [submissionId]);

  const handleAssignMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentorId) {
      error('Please select a mentor to assign');
      return;
    }

    try {
      setIsAssigning(true);
      info('Assigning mentor to submission...');

      await api.post(`/admin/submissions/${submissionId}/assign-mentor`, {
        mentor_id: parseInt(selectedMentorId, 10),
        meeting_link: meetingLink || undefined,
        admin_notes: adminNotes || undefined,
      });

      success('Mentor assigned and approved successfully!');
      await fetchSubmission();
    } catch (err: any) {
      error(err.message || 'Failed to assign mentor');
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading) {
    return (
      <AuthGuard requireRole="ADMIN">
        <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
          <AdminSidebar />
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!submission) {
    return (
      <AuthGuard requireRole="ADMIN">
        <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
          <AdminSidebar />
          <div className="flex-1 p-8 text-center">
            <p className="text-slate-500">Submission not found.</p>
            <NextLink
              href="/admin/submissions"
              className="mt-4 inline-block text-indigo-600 font-semibold"
            >
              Back to submissions
            </NextLink>
          </div>
        </div>
      </AuthGuard>
    );
  }

  const isDraft = submission.status === 'DRAFT';
  const isSubmitted = submission.status === 'SUBMITTED';
  const isUnderReview = submission.status === 'UNDER_REVIEW';
  const isCompleted = submission.status === 'REVIEW_COMPLETED';

  const pendingRequest = submission.review_requests?.find(
    (r) => r.status === 'PENDING'
  );
  const acceptedRequest = submission.review_requests?.find(
    (r) => r.status === 'ACCEPTED'
  );

  let canCompleteReview = false;
  let waitingForPayment = false;

  if (isUnderReview) {
    if (acceptedRequest) {
      if (acceptedRequest.payment_type === 'POSTPAID') {
        canCompleteReview = true;
      } else if (acceptedRequest.payment_type === 'PREPAID') {
        const hasPayment = submission.payments?.some(
          (p) =>
            p.review_request_id === acceptedRequest.id && p.status === 'SUCCESS'
        );
        if (hasPayment) {
          canCompleteReview = true;
        } else {
          waitingForPayment = true;
        }
      }
    } else if (!pendingRequest) {
      canCompleteReview = true;
    }
  }

  return (
    <AuthGuard requireRole="ADMIN">
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <AdminSidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-6 sm:px-8 py-5 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <NextLink
                href="/admin/submissions"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </NextLink>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
                  Manage Submission #{submission.id}
                </h1>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-indigo-600">UID-{submission.user_id}</span>
                  <span>&bull;</span>
                  <span>{formatDate(submission.created_at)}</span>
                  {submission.hackathon_name && (
                    <>
                      <span>&bull;</span>
                      <span className="text-indigo-600 font-semibold truncate flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-indigo-500" />
                        <span>{submission.hackathon_name}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <StatusBadge status={submission.status} />
          </header>

          <div className="p-6 sm:p-8 max-w-7xl w-full mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Details & Files */}
              <div className="lg:col-span-2 space-y-6">
                {/* Overview Card */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {submission.title}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-slate-100">
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Type</span>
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
                        <span>Submitted</span>
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {formatDate(submission.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Categories */}
                  {submission.submission_categories && submission.submission_categories.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Deliverables
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {submission.submission_categories.map((c) => (
                          <span
                            key={c}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Description & Scope
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                      {submission.description}
                    </p>
                  </div>

                  {/* Review Focus Areas */}
                  {submission.review_areas && submission.review_areas.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Requested Review Focus
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {submission.review_areas.map((a) => (
                          <span
                            key={a}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium"
                          >
                            &bull; {a}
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
                      <span>Project Team ({submission.team_members.length})</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {submission.team_members.map((m, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-900 truncate">{m.name}</p>
                            {m.is_leader || idx === 0 ? (
                              <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                                Leader
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-500 font-medium">Member</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{m.email}</p>
                          {m.mobile && <p className="text-xs text-slate-500 font-mono">{m.mobile}</p>}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Idea Validation Request Details */}
                {submission.idea_validation_required && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 }}
                    className="p-6 sm:p-8 rounded-2xl bg-indigo-50/40 border border-indigo-100 shadow-sm space-y-4"
                  >
                    <div className="flex items-center gap-2 text-indigo-700 font-bold text-base">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                      <span>Idea Validation Requested by Author</span>
                    </div>

                    {submission.idea_validation_criteria && submission.idea_validation_criteria.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                          Criteria to Validate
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
                          Author Uncertainties
                        </span>
                        <p className="text-xs text-slate-700 bg-white p-3.5 rounded-xl border border-indigo-100 leading-relaxed">
                          {submission.idea_validation_notes}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Attached Files & Links */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4"
                >
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <span>Uploaded Documents & Links</span>
                  </h3>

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
                            <span>Open</span>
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
              </div>

              {/* Right Column: Workflow Actions */}
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-5"
                >
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-indigo-600" />
                    <span>Review Management</span>
                  </h3>

                  {/* Status Indicator */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
                      Current Stage
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {isDraft && 'Draft (Author Editing)'}
                      {isSubmitted && 'Submitted (Awaiting Review Proposal)'}
                      {isUnderReview && 'Under Review (In Progress)'}
                      {isCompleted && 'Review Finalized'}
                    </p>
                  </div>

                  {/* Actions */}
                  {isSubmitted && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 leading-relaxed">
                        This submission has been submitted by the author. Create a review request proposal to establish payment terms and start the evaluation.
                      </p>
                      <NextLink
                        href={`/admin/submissions/${submission.id}/review-request`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send Review Proposal</span>
                      </NextLink>
                    </div>
                  )}

                  {isUnderReview && (
                    <div className="space-y-3">
                      {waitingForPayment ? (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                          <p className="font-bold mb-1">Prepaid Payment Pending</p>
                          <p className="text-amber-700">
                            Waiting for the author to complete prepaid payment before evaluation can be submitted.
                          </p>
                        </div>
                      ) : (
                        <NextLink
                          href={`/admin/submissions/${submission.id}/complete-review`}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Complete & Submit Evaluation</span>
                        </NextLink>
                      )}
                    </div>
                  )}

                  {isCompleted && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
                      <p className="font-bold flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle className="w-4 h-4" />
                        <span>Review Delivered</span>
                      </p>
                      <p className="text-emerald-700">
                        The review report and ratings have been delivered to the author.
                      </p>
                    </div>
                  )}
                </motion.div>

                {/* Pitch Mentor Assignment Card */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-indigo-600" />
                      <span>Mentor Assignment</span>
                    </h3>
                    <NextLink
                      href="/admin/mentors"
                      className="text-[11px] font-bold text-indigo-600 hover:underline"
                    >
                      Mentors Hub &rarr;
                    </NextLink>
                  </div>

                  <form onSubmit={handleAssignMentor} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        Assigned Pitch Evaluator
                      </label>
                      <select
                        value={selectedMentorId}
                        onChange={(e) => {
                          setSelectedMentorId(e.target.value);
                          const m = mentors.find((item) => String(item.id) === e.target.value);
                          if (m?.meeting_link && !meetingLink) {
                            setMeetingLink(m.meeting_link);
                          }
                        }}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {mentors.map((m) => (
                          <option key={m.id} value={String(m.id)}>
                            {m.name} ({m.domain})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        1:1 Video Meeting Link
                      </label>
                      <div className="relative">
                        <Video className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="url"
                          placeholder="https://meet.google.com/..."
                          value={meetingLink}
                          onChange={(e) => setMeetingLink(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        Admin Approval Notes
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Guidance for user regarding this evaluation..."
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isAssigning || mentors.length === 0}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
                    >
                      {isAssigning ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Assigning...</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4" />
                          <span>Save & Assign Mentor</span>
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
