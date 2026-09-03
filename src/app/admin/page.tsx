'use client';

import React, { useEffect, useState, useMemo } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminSidebar } from '@/components/AdminSidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Submission } from '@/types';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  Layers,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  ArrowRight,
  Loader2,
  Shield,
  Search,
  Bell,
  SlidersHorizontal,
  ChevronDown,
  Users,
  FileCheck,
  TrendingUp,
  CreditCard,
  Settings,
  Send,
  FileText,
  Inbox,
  User,
  GraduationCap,
} from 'lucide-react';

interface AdminActivityItem {
  id: string;
  icon: any;
  iconColor: string;
  title: string;
  description: string;
  time: string;
  timestamp: number;
  link: string;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const data = await api.get<Submission[]>('/admin/submissions');
        setSubmissions(data || []);
      } catch (err) {
        console.error('Failed to load admin submissions:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  const total = submissions.length;
  const pending = submissions.filter((s) => s.status === 'SUBMITTED').length;
  const underReview = submissions.filter((s) => s.status === 'UNDER_REVIEW').length;
  const completed = submissions.filter((s) => s.status === 'REVIEW_COMPLETED').length;

  const statCards = [
    {
      title: 'TOTAL SUBMISSIONS',
      value: total,
      change: total > 0 ? `${total} submissions logged` : 'No submissions yet',
      icon: Layers,
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      sparklineColor: '#6366f1',
      sparklinePath: total > 0 ? 'M0,25 Q20,28 40,18 T80,12 T120,5' : 'M0,25 L120,25',
      dots: total > 0
        ? [
            { cx: 0, cy: 25 },
            { cx: 40, cy: 18 },
            { cx: 80, cy: 12 },
            { cx: 120, cy: 5 },
          ]
        : [{ cx: 60, cy: 25 }],
    },
    {
      title: 'ACTION NEEDED (SUBMITTED)',
      value: pending,
      change: pending > 0 ? 'Awaiting review proposal' : 'Queue clear',
      icon: AlertCircle,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      sparklineColor: '#f59e0b',
      sparklinePath: pending > 0 ? 'M0,25 Q30,26 60,20 T90,14 T120,8' : 'M0,25 L120,25',
      dots: pending > 0
        ? [
            { cx: 0, cy: 25 },
            { cx: 60, cy: 20 },
            { cx: 90, cy: 14 },
            { cx: 120, cy: 8 },
          ]
        : [{ cx: 60, cy: 25 }],
    },
    {
      title: 'UNDER EVALUATION',
      value: underReview,
      change: underReview > 0 ? 'In progress' : '0 in progress',
      icon: Clock,
      iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
      sparklineColor: '#0ea5e9',
      sparklinePath: underReview > 0 ? 'M0,25 Q30,25 60,20 T100,16 T120,10' : 'M0,25 L120,25',
      dots: underReview > 0
        ? [
            { cx: 0, cy: 25 },
            { cx: 60, cy: 20 },
            { cx: 100, cy: 16 },
            { cx: 120, cy: 10 },
          ]
        : [{ cx: 60, cy: 25 }],
    },
    {
      title: 'COMPLETED REVIEWS',
      value: completed,
      change: completed > 0 ? 'Delivered to authors' : '0 delivered',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      sparklineColor: '#10b981',
      sparklinePath: completed > 0 ? 'M0,25 Q35,26 70,22 T100,15 T120,7' : 'M0,25 L120,25',
      dots: completed > 0
        ? [
            { cx: 0, cy: 25 },
            { cx: 70, cy: 22 },
            { cx: 100, cy: 15 },
            { cx: 120, cy: 7 },
          ]
        : [{ cx: 60, cy: 25 }],
    },
  ];

  // Dynamic Pipeline Activity for Admin
  const adminActivities = useMemo<AdminActivityItem[]>(() => {
    const list: AdminActivityItem[] = [];

    submissions.forEach((sub) => {
      const ts = sub.updated_at ? new Date(sub.updated_at).getTime() : new Date(sub.created_at).getTime();

      if (sub.status === 'REVIEW_COMPLETED') {
        list.push({
          id: `adm-comp-${sub.id}`,
          icon: CheckCircle2,
          iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          title: `Review Completed #${sub.id}`,
          description: `Scorecard delivered for "${sub.title}"`,
          time: formatRelativeTime(sub.updated_at || sub.created_at),
          timestamp: ts,
          link: `/admin/submissions/${sub.id}`,
        });
      } else if (sub.status === 'UNDER_REVIEW') {
        list.push({
          id: `adm-rev-${sub.id}`,
          icon: Clock,
          iconColor: 'bg-sky-50 text-sky-600 border-sky-100',
          title: `Under Evaluation #${sub.id}`,
          description: `Reviewer assigned for "${sub.title}"`,
          time: formatRelativeTime(sub.updated_at || sub.created_at),
          timestamp: ts,
          link: `/admin/submissions/${sub.id}`,
        });
      } else if (sub.status === 'SUBMITTED') {
        list.push({
          id: `adm-sub-${sub.id}`,
          icon: AlertCircle,
          iconColor: 'bg-amber-50 text-amber-600 border-amber-100',
          title: `New Intake Submission #${sub.id}`,
          description: `Action needed for "${sub.title}"`,
          time: formatRelativeTime(sub.created_at),
          timestamp: ts,
          link: `/admin/submissions/${sub.id}`,
        });
      }
    });

    list.sort((a, b) => b.timestamp - a.timestamp);
    return list.slice(0, 5);
  }, [submissions]);

  // Dynamic Category & Format distribution for Admin
  const formatBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalCategories = 0;

    submissions.forEach((sub) => {
      if (sub.submission_categories && Array.isArray(sub.submission_categories)) {
        sub.submission_categories.forEach((cat) => {
          counts[cat] = (counts[cat] || 0) + 1;
          totalCategories++;
        });
      }
    });

    if (totalCategories === 0) {
      return {
        hasData: false,
        items: [
          { label: 'PPT Decks', percentage: 0, count: 0, color: '#6366f1' },
          { label: 'Codebases', percentage: 0, count: 0, color: '#0ea5e9' },
          { label: 'Live Demos', percentage: 0, count: 0, color: '#f59e0b' },
          { label: 'Idea Only', percentage: 0, count: 0, color: '#10b981' },
        ],
        slices: [],
      };
    }

    const palette = ['#6366f1', '#0ea5e9', '#f59e0b', '#10b981', '#8b5cf6', '#94a3b8'];
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const topItems = sorted.slice(0, 4);

    const items = topItems.map(([label, count], idx) => ({
      label,
      count,
      percentage: Math.round((count / totalCategories) * 100),
      color: palette[idx % palette.length],
    }));

    const circumference = 87.96;
    let accumulated = 0;
    const slices = items.map((item) => {
      const sliceLength = (item.percentage / 100) * circumference;
      const strokeDasharray = `${sliceLength} ${circumference}`;
      const strokeDashoffset = -accumulated;
      accumulated += sliceLength;
      return { ...item, strokeDasharray, strokeDashoffset };
    });

    return { hasData: true, items, slices };
  }, [submissions]);

  // Dynamic Volume Trend for Admin
  const trendData = useMemo(() => {
    const now = new Date();
    const days: { label: string; dateStr: string; count: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toDateString();
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });

      const count = submissions.filter((s) => {
        if (!s.created_at) return false;
        return new Date(s.created_at).toDateString() === dateStr;
      }).length;

      days.push({ label, dateStr, count });
    }

    const maxCount = Math.max(...days.map((d) => d.count), 1);
    const xPoints = [15, 68, 122, 175, 228, 282, 335];

    const points = days.map((d, idx) => {
      const x = xPoints[idx];
      const y = 60 - (d.count / maxCount) * 40;
      return { x, y, ...d };
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    return { points, path, days };
  }, [submissions]);

  const recent = submissions.slice(0, 6);
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'A';

  return (
    <AuthGuard requireRole="ADMIN">
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <AdminSidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Shield className="w-5 h-5 sm:w-6 h-6 text-indigo-600" />
                <span>Admin Control Center</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Global intake queue, evaluation pipeline, and reviewer throughput.
              </p>
            </div>

            {/* Right Header Controls */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search submissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-10 py-2 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition w-full sm:w-56 shadow-sm"
                />
              </div>

              <NextLink
                href="/admin/submissions?status=SUBMITTED"
                title="Intake Queue"
                className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center text-slate-500 hover:text-slate-900 shadow-sm relative transition shrink-0"
              >
                <Bell className="w-4 h-4" />
                {pending > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 absolute top-1.5 right-1.5 ring-2 ring-white animate-pulse" />
                )}
              </NextLink>

              <NextLink
                href="/account"
                title="Admin Profile"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-sm shrink-0"
              >
                {userInitial}
              </NextLink>
            </div>
          </header>

          <div className="px-4 sm:px-6 md:px-8 pb-10 max-w-7xl w-full mx-auto space-y-6">
            {/* 4 Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {statCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.05 }}
                    className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 hover:shadow-md hover:border-slate-300/80 transition flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {card.title}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-xl ${card.iconBg} border flex items-center justify-center`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="text-3xl font-extrabold text-slate-900 tracking-tight my-1">
                      {isLoading ? '-' : card.value}
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/80">
                      <span className="text-[11px] font-medium text-slate-500">
                        {card.change}
                      </span>

                      {/* Sparkline curve */}
                      <svg className="w-24 h-7 overflow-visible" viewBox="0 0 120 30">
                        <path
                          d={card.sparklinePath}
                          fill="none"
                          stroke={card.sparklineColor}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        {card.dots.map((dot, dIdx) => (
                          <circle
                            key={dIdx}
                            cx={dot.cx}
                            cy={dot.cy}
                            r="2.5"
                            fill={card.sparklineColor}
                          />
                        ))}
                      </svg>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Middle Section: Submissions Queue (65%) & Pipeline Activity (35%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Submissions Queue Table */}
              <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 tracking-tight">
                      Submissions Queue
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Intake queue across all registered hackathon teams
                    </p>
                  </div>
                  <NextLink
                    href="/admin/submissions"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 transition"
                  >
                    <span>Manage Queue ({submissions.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </NextLink>
                </div>

                {isLoading ? (
                  <div className="p-16 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                    <p className="text-xs font-medium">Loading submissions...</p>
                  </div>
                ) : recent.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-xs font-medium">
                    No submissions currently in the intake queue.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="px-4 py-3">ID</th>
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Project Title</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {recent.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-50/70 transition">
                            <td className="px-4 py-3.5 font-mono text-slate-400">
                              #{sub.id}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-indigo-600">
                              UID-{sub.user_id}
                            </td>
                            <td className="px-4 py-3.5 font-bold text-slate-900 max-w-xs truncate">
                              {sub.title}
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={sub.status} size="sm" />
                            </td>
                            <td className="px-4 py-3.5 text-slate-400">
                              {formatDate(sub.created_at)}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <NextLink
                                href={`/admin/submissions/${sub.id}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Evaluate</span>
                              </NextLink>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Right Column: DYNAMIC Pipeline Activity */}
              <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 tracking-tight">
                      Pipeline Activity
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Real-time evaluation milestones
                    </p>
                  </div>
                  <NextLink
                    href="/admin/submissions"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
                  >
                    View All &rarr;
                  </NextLink>
                </div>

                {isLoading ? (
                  <div className="py-8 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mb-2" />
                    <p className="text-xs">Loading activity...</p>
                  </div>
                ) : adminActivities.length === 0 ? (
                  <div className="py-8 text-center px-2 space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
                      <Inbox className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">No admin events yet</p>
                    <p className="text-[11px] text-slate-400">
                      When users submit projects, evaluation milestones will populate here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {adminActivities.map((act) => {
                      const Icon = act.icon;
                      return (
                        <NextLink
                          key={act.id}
                          href={act.link}
                          className="flex items-start gap-3 p-2 -mx-2 rounded-xl hover:bg-slate-50 transition group"
                        >
                          <div
                            className={`w-9 h-9 rounded-full ${act.iconColor} border flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition truncate">
                                {act.title}
                              </p>
                              <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                                {act.time}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {act.description}
                            </p>
                          </div>
                        </NextLink>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom 3 Cards: Volume Chart (5 cols), Breakdown (4 cols), Admin Shortcuts (3 cols) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
              {/* Queue Overview */}
              <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-indigo-600" />
                      <span>Intake Volume Trends</span>
                    </h3>
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                      Last 7 Days
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-4">
                    Daily influx of project review requests
                  </p>

                  <div className="grid grid-cols-4 gap-2 mb-4 text-center">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Total</span>
                      <span className="text-base font-extrabold text-slate-900">{total}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-amber-500 font-bold uppercase block">Pending</span>
                      <span className="text-base font-extrabold text-slate-900">{pending}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-sky-500 font-bold uppercase block">In Review</span>
                      <span className="text-base font-extrabold text-slate-900">{underReview}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-emerald-500 font-bold uppercase block">Done</span>
                      <span className="text-base font-extrabold text-slate-900">{completed}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="relative h-24 w-full flex items-end">
                    <svg className="w-full h-20 overflow-visible" viewBox="0 0 350 70">
                      {/* Grid lines */}
                      <line x1="0" y1="20" x2="350" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="0" y1="40" x2="350" y2="40" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="0" y1="60" x2="350" y2="60" stroke="#f1f5f9" strokeWidth="1" />

                      <path
                        d={trendData.path}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {trendData.points.map((pt, i) => (
                        <circle
                          key={i}
                          cx={pt.x}
                          cy={pt.y}
                          r={pt.count > 0 ? '4' : '2.5'}
                          fill={pt.count > 0 ? '#4f46e5' : '#a5b4fc'}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                      ))}
                    </svg>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
                    {trendData.days.map((d, i) => (
                      <span key={i} className="font-medium">{d.label}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submissions by Category Donut */}
              <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Deliverable Formats
                  </h3>
                  <p className="text-[11px] text-slate-400 mb-4">
                    Breakdown of incoming submission formats
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 my-2">
                  <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="transparent" stroke="#f1f5f9" strokeWidth="5" />
                      {formatBreakdown.hasData ? (
                        formatBreakdown.slices.map((slice, idx) => (
                          <circle
                            key={idx}
                            cx="18"
                            cy="18"
                            r="14"
                            fill="transparent"
                            stroke={slice.color}
                            strokeWidth="5"
                            strokeDasharray={slice.strokeDasharray}
                            strokeDashoffset={slice.strokeDashoffset}
                            strokeLinecap="round"
                          />
                        ))
                      ) : (
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="transparent"
                          stroke="#e2e8f0"
                          strokeWidth="5"
                          strokeDasharray="87.96 87.96"
                        />
                      )}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xs font-black text-slate-900">{total}</span>
                      <span className="text-[9px] text-slate-400 uppercase font-bold">Total</span>
                    </div>
                  </div>

                  <div className="space-y-2 flex-1 text-xs">
                    {formatBreakdown.items.map((cat) => (
                      <div key={cat.label} className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="text-slate-600 text-[11px] font-medium truncate">
                            {cat.label}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900 text-[11px] shrink-0">
                          {cat.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 pt-3 border-t border-slate-100 text-center font-medium">
                  {formatBreakdown.hasData ? 'Live format distribution across platform' : 'Awaiting incoming submission formats'}
                </div>
              </div>

              {/* Admin Quick Actions */}
              <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Admin Actions
                  </h3>
                  <p className="text-[11px] text-slate-400 mb-4">
                    Control center shortcuts
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 my-auto">
                  <NextLink
                    href="/admin/mentors"
                    className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <Users className="w-5 h-5 mb-1 text-indigo-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">Assign Mentors</span>
                  </NextLink>

                  <NextLink
                    href="/admin/submissions?status=SUBMITTED"
                    className="p-3 rounded-xl border border-amber-100 bg-amber-50/50 hover:bg-amber-100/70 text-amber-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <FileCheck className="w-5 h-5 mb-1 text-amber-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">Intake Queue</span>
                  </NextLink>

                  <NextLink
                    href="/admin/submissions"
                    className="p-3 rounded-xl border border-sky-100 bg-sky-50/50 hover:bg-sky-100/70 text-sky-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <Layers className="w-5 h-5 mb-1 text-sky-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">All Projects</span>
                  </NextLink>

                  <NextLink
                    href="/admin/mentors?tab=directory"
                    className="p-3 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-100/70 text-emerald-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <GraduationCap className="w-5 h-5 mb-1 text-emerald-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">Mentor Directory</span>
                  </NextLink>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Queue Status</span>
                  <span className={pending > 0 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>
                    {pending > 0 ? `${pending} Pending` : 'All Caught Up'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
