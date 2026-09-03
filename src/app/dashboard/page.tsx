'use client';

import React, { useEffect, useState, useMemo } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Submission, ReviewRequest } from '@/types';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  Layers,
  FileText,
  Clock,
  CheckCircle2,
  Plus,
  Eye,
  Loader2,
  Sparkles,
  Users,
  Trophy,
  MessageSquare,
  Search,
  Bell,
  Star,
  UserCheck,
  GraduationCap,
  Wallet,
  UploadCloud,
  UserPlus,
  ChevronDown,
  ArrowRight,
  Send,
  FileCheck,
  User,
  ShieldAlert,
  Inbox,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';

interface ActivityItem {
  id: string;
  icon: any;
  iconColor: string;
  title: string;
  description: string;
  time: string;
  timestamp: number;
  link: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [reviewRequests, setReviewRequests] = useState<ReviewRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [overviewRange, setOverviewRange] = useState<'This Week' | 'This Month' | 'All Time'>('This Week');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subsData, reqsData] = await Promise.all([
          api.get<Submission[]>('/submissions').catch(() => [] as Submission[]),
          api.get<ReviewRequest[]>('/review-requests/my').catch(() => [] as ReviewRequest[]),
        ]);
        setSubmissions(subsData || []);
        setReviewRequests(reqsData || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtered submissions for instant search
  const filteredSubmissions = useMemo(() => {
    if (!searchQuery.trim()) return submissions;
    const q = searchQuery.toLowerCase();
    return submissions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.hackathon_name && s.hackathon_name.toLowerCase().includes(q)) ||
        (s.submission_type && s.submission_type.toLowerCase().includes(q))
    );
  }, [submissions, searchQuery]);

  // Counts
  const total = submissions.length;
  const drafts = submissions.filter((s) => s.status === 'DRAFT').length;
  const underReview = submissions.filter(
    (s) => s.status === 'UNDER_REVIEW' || s.status === 'SUBMITTED'
  ).length;
  const completed = submissions.filter((s) => s.status === 'REVIEW_COMPLETED').length;

  // Dynamic KPI Stats Cards with live trend indicators
  const statCards = [
    {
      title: 'TOTAL SUBMISSIONS',
      value: total,
      change: total > 0 ? `${total} project${total > 1 ? 's' : ''} logged` : 'No submissions yet',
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
      title: 'DRAFTS',
      value: drafts,
      change: drafts > 0 ? `${drafts} pending completion` : '0 in draft state',
      icon: FileText,
      iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
      sparklineColor: '#0ea5e9',
      sparklinePath: drafts > 0 ? 'M0,25 Q30,25 60,20 T100,16 T120,10' : 'M0,25 L120,25',
      dots: drafts > 0
        ? [
            { cx: 0, cy: 25 },
            { cx: 60, cy: 20 },
            { cx: 100, cy: 16 },
            { cx: 120, cy: 10 },
          ]
        : [{ cx: 60, cy: 25 }],
    },
    {
      title: 'UNDER REVIEW',
      value: underReview,
      change: underReview > 0 ? 'In evaluator queue' : '0 in review',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      sparklineColor: '#f59e0b',
      sparklinePath: underReview > 0 ? 'M0,25 Q30,26 60,22 T90,14 T120,8' : 'M0,25 L120,25',
      dots: underReview > 0
        ? [
            { cx: 0, cy: 25 },
            { cx: 60, cy: 22 },
            { cx: 90, cy: 14 },
            { cx: 120, cy: 8 },
          ]
        : [{ cx: 60, cy: 25 }],
    },
    {
      title: 'COMPLETED',
      value: completed,
      change: completed > 0 ? 'Evaluations delivered' : '0 completed reviews',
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

  // 1. DYNAMIC REVIEW ACTIVITY FEED
  const dynamicActivities = useMemo<ActivityItem[]>(() => {
    const list: ActivityItem[] = [];

    submissions.forEach((sub) => {
      const ts = sub.updated_at ? new Date(sub.updated_at).getTime() : new Date(sub.created_at).getTime();

      if (sub.status === 'REVIEW_COMPLETED') {
        list.push({
          id: `sub-comp-${sub.id}`,
          icon: CheckCircle2,
          iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          title: sub.title,
          description: 'Evaluation finalized & feedback delivered',
          time: formatRelativeTime(sub.updated_at || sub.created_at),
          timestamp: ts,
          link: `/submissions/${sub.id}`,
        });
      } else if (sub.status === 'UNDER_REVIEW') {
        list.push({
          id: `sub-rev-${sub.id}`,
          icon: Clock,
          iconColor: 'bg-amber-50 text-amber-600 border-amber-100',
          title: sub.title,
          description: 'Currently undergoing expert review',
          time: formatRelativeTime(sub.updated_at || sub.created_at),
          timestamp: ts,
          link: `/submissions/${sub.id}`,
        });
      } else if (sub.status === 'SUBMITTED') {
        list.push({
          id: `sub-sub-${sub.id}`,
          icon: Send,
          iconColor: 'bg-indigo-50 text-indigo-600 border-indigo-100',
          title: sub.title,
          description: 'Submitted to reviewer intake queue',
          time: formatRelativeTime(sub.created_at),
          timestamp: ts,
          link: `/submissions/${sub.id}`,
        });
      } else if (sub.status === 'DRAFT') {
        list.push({
          id: `sub-drf-${sub.id}`,
          icon: FileText,
          iconColor: 'bg-sky-50 text-sky-600 border-sky-100',
          title: sub.title,
          description: 'Draft submission saved',
          time: formatRelativeTime(sub.updated_at || sub.created_at),
          timestamp: ts,
          link: `/submissions/create`,
        });
      }
    });

    reviewRequests.forEach((req) => {
      const ts = req.created_at ? new Date(req.created_at).getTime() : Date.now();
      if (req.status === 'PENDING') {
        list.push({
          id: `req-pen-${req.id}`,
          icon: Bell,
          iconColor: 'bg-indigo-50 text-indigo-600 border-indigo-100',
          title: `Proposal for Submission #${req.submission_id}`,
          description: `${req.payment_type} review proposal awaiting confirmation`,
          time: formatRelativeTime(req.created_at),
          timestamp: ts,
          link: `/submissions/${req.submission_id}`,
        });
      } else if (req.status === 'ACCEPTED') {
        list.push({
          id: `req-acc-${req.id}`,
          icon: CheckCircle2,
          iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          title: `Proposal Accepted #${req.submission_id}`,
          description: `${req.payment_type} review terms confirmed`,
          time: formatRelativeTime(req.created_at),
          timestamp: ts,
          link: `/submissions/${req.submission_id}`,
        });
      }
    });

    // Sort descending by timestamp
    list.sort((a, b) => b.timestamp - a.timestamp);
    return list.slice(0, 5);
  }, [submissions, reviewRequests]);

  // 2. DYNAMIC SUBMISSION OVERVIEW (Trend Graph)
  const chartData = useMemo(() => {
    const now = new Date();
    const days: { label: string; dateStr: string; count: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toDateString();
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      // Count submissions created on this day
      const count = submissions.filter((s) => {
        if (!s.created_at) return false;
        return new Date(s.created_at).toDateString() === dateStr;
      }).length;

      days.push({ label, dateStr, count });
    }

    const maxCount = Math.max(...days.map((d) => d.count), 1);
    const xPoints = [15, 68, 122, 175, 228, 282, 335];

    // Compute Y coordinate: range 20 (top) to 70 (bottom)
    const points = days.map((d, idx) => {
      const x = xPoints[idx];
      const y = 70 - (d.count / maxCount) * 45;
      return { x, y, ...d };
    });

    // Build SVG path
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    return { points, path, days };
  }, [submissions]);

  // 3. DYNAMIC TOP CATEGORIES (Donut Chart & Legend)
  const categoryData = useMemo(() => {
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
      // Default fallback tracks if user has no submissions yet
      return {
        hasData: false,
        items: [
          { label: 'Pitch Deck (PPT)', percentage: 0, count: 0, color: '#6366f1' },
          { label: 'Source Code', percentage: 0, count: 0, color: '#0ea5e9' },
          { label: 'Live Demo Video', percentage: 0, count: 0, color: '#f59e0b' },
          { label: 'Idea Validation', percentage: 0, count: 0, color: '#10b981' },
        ],
        slices: [],
      };
    }

    const palette = ['#6366f1', '#0ea5e9', '#f59e0b', '#10b981', '#8b5cf6', '#94a3b8'];
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    const topItems = sorted.slice(0, 4);
    const othersCount = sorted.slice(4).reduce((sum, item) => sum + item[1], 0);

    const items: { label: string; percentage: number; count: number; color: string }[] = topItems.map(
      ([label, count], idx) => ({
        label,
        count,
        percentage: Math.round((count / totalCategories) * 100),
        color: palette[idx % palette.length],
      })
    );

    if (othersCount > 0) {
      items.push({
        label: 'Others',
        count: othersCount,
        percentage: Math.round((othersCount / totalCategories) * 100),
        color: palette[4],
      });
    }

    // Calculate SVG donut stroke-dasharray and stroke-dashoffset (Circumference = 2 * PI * 14 ≈ 87.96)
    const circumference = 87.96;
    let accumulated = 0;
    const slices = items.map((item) => {
      const sliceLength = (item.percentage / 100) * circumference;
      const strokeDasharray = `${sliceLength} ${circumference}`;
      const strokeDashoffset = -accumulated;
      accumulated += sliceLength;
      return {
        ...item,
        strokeDasharray,
        strokeDashoffset,
      };
    });

    return { hasData: true, items, slices };
  }, [submissions]);

  const recent = filteredSubmissions.slice(0, 5);
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Welcome back, {user?.name || 'Creator'} 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Here is a summary of your pitch submissions, evaluator feedback and activity.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search submissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-10 py-2 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition w-full sm:w-56 shadow-sm"
                />
              </div>

              {/* Notification Bell */}
              <NextLink
                href="/review-requests"
                title="Review Requests"
                className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-slate-300 transition shadow-sm relative shrink-0"
              >
                <Bell className="w-4 h-4" />
                {reviewRequests.some((r) => r.status === 'PENDING') && (
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-white animate-pulse" />
                )}
              </NextLink>

              {/* User Avatar */}
              <NextLink
                href="/account"
                title="Account Settings"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-sm shadow-indigo-600/20 hover:opacity-90 transition shrink-0"
              >
                {userInitial}
              </NextLink>
            </div>
          </header>

          <div className="px-4 sm:px-6 md:px-8 pb-10 max-w-7xl w-full mx-auto space-y-6">
            {/* Top 4 Stats Cards */}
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

            {/* Middle Section: Recent Submissions (65%) & Dynamic Review Activity (35%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Recent Submissions */}
              <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 tracking-tight">
                      Recent Submissions
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Your latest submissions and their review statuses
                    </p>
                  </div>
                  <NextLink
                    href="/submissions"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 transition"
                  >
                    <span>View All ({submissions.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </NextLink>
                </div>

                {isLoading ? (
                  <div className="p-16 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                    <p className="text-xs font-medium">Loading submissions...</p>
                  </div>
                ) : error ? (
                  <div className="p-6 text-center text-rose-500 text-xs font-medium">
                    {error}
                  </div>
                ) : recent.length === 0 ? (
                  /* Empty State */
                  <div className="py-12 px-4 text-center max-w-sm mx-auto flex flex-col items-center">
                    <div className="relative mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                        <FileText className="w-8 h-8" />
                      </div>
                      <div className="w-3 h-3 bg-indigo-400/40 rounded-full blur-[2px] absolute -top-1 -right-1" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-1">
                      {searchQuery ? 'No matching submissions' : 'No submissions yet'}
                    </h3>
                    <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                      {searchQuery
                        ? 'Try clearing your search query to see all projects.'
                        : 'Submit your first presentation deck or project to receive expert evaluation.'}
                    </p>
                    {!searchQuery && (
                      <NextLink
                        href="/submissions/create"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-md shadow-indigo-600/20"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create First Submission</span>
                      </NextLink>
                    )}
                  </div>
                ) : (
                  /* Submissions List */
                  <div className="divide-y divide-slate-100">
                    {recent.map((sub) => {
                      const teamCount = sub.team_members?.length || 1;
                      const categoriesList =
                        sub.submission_categories && sub.submission_categories.length > 0
                          ? sub.submission_categories.join(' • ')
                          : 'Pitch Deck';

                      return (
                        <div
                          key={sub.id}
                          className="py-4 hover:bg-slate-50/70 rounded-xl px-3 -mx-3 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                        >
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <NextLink
                                href={`/submissions/${sub.id}`}
                                className="font-bold text-slate-900 text-sm hover:text-indigo-600 transition truncate"
                              >
                                {sub.title}
                              </NextLink>
                              <StatusBadge status={sub.status} size="sm" />
                            </div>

                            {sub.hackathon_name && (
                              <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
                                <Trophy className="w-3 h-3 text-indigo-500 shrink-0" />
                                <span className="truncate">{sub.hackathon_name}</span>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                                {sub.submission_type || 'Active Project'}
                              </span>
                              <span>&bull;</span>
                              <span className="font-medium text-slate-600">{categoriesList}</span>
                              <span>&bull;</span>
                              <span>{teamCount} Member{teamCount > 1 ? 's' : ''}</span>
                              <span>&bull;</span>
                              <span>{formatDate(sub.created_at)}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <NextLink
                              href={`/submissions/${sub.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </NextLink>
                            {sub.status === 'REVIEW_COMPLETED' && (
                              <NextLink
                                href={`/submissions/${sub.id}#review`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Report</span>
                              </NextLink>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: DYNAMIC Review Activity Feed */}
              <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 tracking-tight">
                      Review Activity
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Live status & proposal timeline
                    </p>
                  </div>
                  <NextLink
                    href="/review-requests"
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
                ) : dynamicActivities.length === 0 ? (
                  <div className="py-8 text-center px-2 space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
                      <Inbox className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">No activity logged yet</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Updates regarding your submissions and evaluator review proposals will appear here in real-time.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dynamicActivities.map((act) => {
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

            {/* Bottom Section: Submission Overview (5 cols), Top Categories (4 cols), Quick Actions (3 cols) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
              {/* Card 1: DYNAMIC Submission Overview Trend Chart */}
              <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-indigo-600" />
                      <span>Submission Overview</span>
                    </h3>
                    <div className="relative">
                      <select
                        value={overviewRange}
                        onChange={(e) => setOverviewRange(e.target.value as any)}
                        className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 pr-6 focus:outline-none appearance-none cursor-pointer font-medium"
                      >
                        <option>This Week</option>
                        <option>This Month</option>
                        <option>All Time</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-4">
                    Daily distribution of projects & reviews
                  </p>

                  {/* Summary Metric Counters */}
                  <div className="grid grid-cols-4 gap-2 mb-4 text-center">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        <span>Total</span>
                      </div>
                      <span className="text-base font-extrabold text-slate-900">{total}</span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>Review</span>
                      </div>
                      <span className="text-base font-extrabold text-slate-900">{underReview}</span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Done</span>
                      </div>
                      <span className="text-base font-extrabold text-slate-900">{completed}</span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                        <span>Drafts</span>
                      </div>
                      <span className="text-base font-extrabold text-slate-900">{drafts}</span>
                    </div>
                  </div>
                </div>

                {/* SVG Trend Line Graph */}
                <div className="pt-2">
                  <div className="relative h-28 w-full flex items-end">
                    <svg className="w-full h-24 overflow-visible" viewBox="0 0 350 80">
                      {/* Grid lines */}
                      <line x1="0" y1="20" x2="350" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="0" y1="45" x2="350" y2="45" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="0" y1="70" x2="350" y2="70" stroke="#f1f5f9" strokeWidth="1" />

                      {/* Main Dynamic Line */}
                      <path
                        d={chartData.path}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Line Dots */}
                      {chartData.points.map((pt, i) => (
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
                    {chartData.days.map((d, i) => (
                      <span key={i} className="font-medium">{d.label}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 2: DYNAMIC Top Categories (Donut Chart) */}
              <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Top Categories
                  </h3>
                  <p className="text-[11px] text-slate-400 mb-4">
                    Your submissions by deliverable type
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 my-2">
                  {/* SVG Donut */}
                  <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="transparent"
                        stroke="#f1f5f9"
                        strokeWidth="5"
                      />
                      {categoryData.hasData ? (
                        categoryData.slices.map((slice, idx) => (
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

                  {/* Legend list */}
                  <div className="space-y-2 flex-1 text-xs">
                    {categoryData.items.map((cat) => (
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
                  {categoryData.hasData
                    ? 'Based on active & reviewed project deliverables'
                    : 'Awaiting first project categories'}
                </div>
              </div>

              {/* Card 3: Organized High-Utility Quick Actions Grid */}
              <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Quick Actions
                  </h3>
                  <p className="text-[11px] text-slate-400 mb-4">
                    Instant portal navigation
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 my-auto">
                  {/* 1. New Submission */}
                  <NextLink
                    href="/submissions/create"
                    className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <UploadCloud className="w-5 h-5 mb-1 text-indigo-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">New Submission</span>
                  </NextLink>

                  {/* 2. Track Submissions */}
                  <NextLink
                    href="/submissions"
                    className="p-3 rounded-xl border border-sky-100 bg-sky-50/50 hover:bg-sky-100/70 text-sky-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <Layers className="w-5 h-5 mb-1 text-sky-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">My Submissions</span>
                  </NextLink>

                  {/* 3. Review Proposals */}
                  <NextLink
                    href="/review-requests"
                    className="p-3 rounded-xl border border-amber-100 bg-amber-50/50 hover:bg-amber-100/70 text-amber-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <FileCheck className="w-5 h-5 mb-1 text-amber-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">Review Requests</span>
                  </NextLink>

                  {/* 4. Account Profile */}
                  <NextLink
                    href="/account"
                    className="p-3 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-100/70 text-emerald-700 transition flex flex-col items-center justify-center text-center group shadow-xs"
                  >
                    <User className="w-5 h-5 mb-1 text-emerald-600 group-hover:scale-110 transition" />
                    <span className="text-[11px] font-bold leading-tight">Account Profile</span>
                  </NextLink>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Evaluation Plan</span>
                  <span className="text-indigo-600 font-bold">₹11 / Review</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
