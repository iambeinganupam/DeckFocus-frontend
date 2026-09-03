'use client';

import React, { useEffect, useState, useMemo } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminSidebar } from '@/components/AdminSidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { Submission } from '@/types';
import { formatDate } from '@/lib/utils';
import {
  Layers,
  Search,
  Filter,
  Eye,
  Loader2,
  Shield,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function AdminSubmissionsPage() {
  return (
    <React.Suspense fallback={null}>
      <AdminSubmissionsContent />
    </React.Suspense>
  );
}

function AdminSubmissionsContent() {
  const searchParams = useSearchParams();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam !== null) {
      setStatusFilter(statusParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const data = await api.get<Submission[]>('/admin/submissions');
        setSubmissions(data);
      } catch (err) {
        console.error('Failed to load admin submissions:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      const matchStatus = statusFilter ? sub.status === statusFilter : true;
      const matchType = typeFilter ? sub.submission_type === typeFilter : true;
      const matchSearch = searchQuery
        ? sub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sub.user_id.toString().includes(searchQuery) ||
          sub.id.toString().includes(searchQuery)
        : true;
      return matchStatus && matchType && matchSearch;
    });
  }, [submissions, statusFilter, typeFilter, searchQuery]);

  return (
    <AuthGuard requireRole="ADMIN">
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <AdminSidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-6 sm:px-8 py-5 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Shield className="w-6 h-6 text-indigo-600" />
                <span>All User Submissions</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Filter and review submissions across all registered platform users
              </p>
            </div>
          </header>

          <div className="px-6 sm:px-8 pb-10 max-w-7xl w-full mx-auto space-y-6">
            {/* Filter Bar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Title, User ID, ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filters:</span>
                </div>
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 pr-7 bg-slate-50 border border-slate-200/90 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition appearance-none cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="SUBMITTED">Submitted (Pending Action)</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="REVIEW_COMPLETED">Completed</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-3 py-2 pr-7 bg-slate-50 border border-slate-200/90 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition appearance-none cursor-pointer"
                  >
                    <option value="">All Types</option>
                    <option value="Idea / Concept">Idea / Concept</option>
                    <option value="Active Project">Active Project</option>
                    <option value="Pitch Deck">Pitch Deck</option>
                    <option value="Final Project">Final Project</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 overflow-hidden">
              {isLoading ? (
                <div className="p-16 flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                  <p className="text-xs font-medium">Loading submissions...</p>
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="p-16 text-center text-slate-400 text-xs font-medium">
                  No submissions found matching criteria.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3.5">ID</th>
                        <th className="px-6 py-3.5">User ID</th>
                        <th className="px-6 py-3.5">Title</th>
                        <th className="px-6 py-3.5">Type</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5">Created Date</th>
                        <th className="px-6 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {filteredSubmissions.map((sub) => (
                        <tr
                          key={sub.id}
                          className="hover:bg-slate-50/70 transition group"
                        >
                          <td className="px-6 py-4 font-mono text-slate-400">
                            #{sub.id}
                          </td>
                          <td className="px-6 py-4 font-mono font-semibold text-indigo-600">
                            UID-{sub.user_id}
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900 max-w-xs truncate">
                            {sub.title}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                              {sub.submission_type || 'Active Project'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={sub.status} size="sm" />
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {formatDate(sub.created_at)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <NextLink
                              href={`/admin/submissions/${sub.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Manage</span>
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
