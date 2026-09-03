'use client';

import React, { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ReviewRequest } from '@/types';
import { formatDate } from '@/lib/utils';
import {
  Inbox,
  Eye,
  Loader2,
  CheckCircle,
  CreditCard,
  Bell,
  ArrowRight,
} from 'lucide-react';

export default function ReviewRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ReviewRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const data = await api.get<ReviewRequest[]>('/review-requests/my');
        setRequests(data);
      } catch (err) {
        console.error('Failed to load review requests:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Review Requests & Proposals
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Manage evaluation proposals received from expert reviewers
              </p>
            </div>

            <div className="flex items-center gap-3">
              <NextLink
                href="/account"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-sm shadow-indigo-600/20 hover:opacity-90 transition"
              >
                {userInitial}
              </NextLink>
            </div>
          </header>

          <div className="px-6 sm:px-8 pb-10 max-w-7xl w-full mx-auto space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden">
              {isLoading ? (
                <div className="p-16 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                  <p className="text-xs font-medium">Loading review requests...</p>
                </div>
              ) : requests.length === 0 ? (
                <div className="p-16 text-center max-w-sm mx-auto">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mx-auto mb-4">
                    <Inbox className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    No review requests yet
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 mb-5 leading-relaxed">
                    When an expert evaluator reviews your submitted deck, their proposals will appear here for your confirmation.
                  </p>
                  <NextLink
                    href="/submissions"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-md shadow-indigo-600/20"
                  >
                    <span>View My Submissions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </NextLink>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3.5">Submission</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5">Payment Model</th>
                        <th className="px-6 py-3.5">Date Received</th>
                        <th className="px-6 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {requests.map((req) => (
                        <tr
                          key={req.id}
                          className="hover:bg-slate-50/70 transition group"
                        >
                          <td className="px-6 py-4 font-mono font-semibold text-indigo-600">
                            <NextLink
                              href={`/submissions/${req.submission_id}`}
                              className="hover:underline flex items-center gap-1"
                            >
                              <span>Submission #{req.submission_id}</span>
                            </NextLink>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={req.status} size="sm" />
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {req.payment_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {formatDate(req.created_at)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <NextLink
                              href={`/submissions/${req.submission_id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Proposal</span>
                            </NextLink>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
