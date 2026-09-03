'use client';

import React, { useState, useEffect, useMemo } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Submission, ReviewRequest } from '@/types';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  Sparkles,
  Award,
  ArrowRight,
  Inbox,
  Loader2,
  Check,
  Trash2,
  Filter,
  Layers,
  Settings,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  category: 'reviews' | 'proposals' | 'status' | 'system';
  title: string;
  message: string;
  date: string;
  timestamp: number;
  link: string;
  actionLabel: string;
  icon: any;
  iconBg: string;
  isUnread: boolean;
  priority?: 'high' | 'normal';
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const { success, info } = useToast();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [reviewRequests, setReviewRequests] = useState<ReviewRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'reviews' | 'proposals' | 'status'>('all');
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subsData, reqsData] = await Promise.all([
          api.get<Submission[]>('/submissions').catch(() => [] as Submission[]),
          api.get<ReviewRequest[]>('/review-requests/my').catch(() => [] as ReviewRequest[]),
        ]);
        setSubmissions(subsData || []);
        setReviewRequests(reqsData || []);
      } catch (err) {
        console.error('Failed to load notifications data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Dynamically generate all notification items
  const allNotifications = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [];

    // 1. Pending / Accepted review proposals
    reviewRequests.forEach((req) => {
      const ts = req.created_at ? new Date(req.created_at).getTime() : Date.now();

      if (req.status === 'PENDING') {
        list.push({
          id: `req-pen-${req.id}`,
          category: 'proposals',
          title: `Evaluation Proposal Received`,
          message: `An expert reviewer submitted a ${req.payment_type} evaluation proposal for Submission #${req.submission_id}. Please confirm terms.`,
          date: req.created_at || new Date().toISOString(),
          timestamp: ts,
          link: `/submissions/${req.submission_id}`,
          actionLabel: 'Confirm Proposal',
          icon: Bell,
          iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
          isUnread: true,
          priority: 'high',
        });
      } else if (req.status === 'ACCEPTED') {
        list.push({
          id: `req-acc-${req.id}`,
          category: 'proposals',
          title: `Proposal Accepted (#${req.submission_id})`,
          message: `${req.payment_type} evaluation terms confirmed. Your submission is queued for expert scoring.`,
          date: req.created_at || new Date().toISOString(),
          timestamp: ts,
          link: `/submissions/${req.submission_id}`,
          actionLabel: 'View Submission',
          icon: CheckCircle2,
          iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          isUnread: false,
        });
      }
    });

    // 2. Submissions Status Milestones
    submissions.forEach((sub) => {
      const tsUpdated = sub.updated_at ? new Date(sub.updated_at).getTime() : new Date(sub.created_at).getTime();
      const tsCreated = new Date(sub.created_at).getTime();

      if (sub.status === 'REVIEW_COMPLETED') {
        list.push({
          id: `sub-comp-${sub.id}`,
          category: 'reviews',
          title: `Review Finalized: "${sub.title}"`,
          message: `Your professional evaluation scorecard and feedback report have been delivered. Check your score now.`,
          date: sub.updated_at || sub.created_at,
          timestamp: tsUpdated,
          link: `/submissions/${sub.id}#review`,
          actionLabel: 'View Scorecard',
          icon: Award,
          iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
          isUnread: true,
          priority: 'high',
        });
      } else if (sub.status === 'UNDER_REVIEW') {
        list.push({
          id: `sub-rev-${sub.id}`,
          category: 'reviews',
          title: `Under Active Evaluation: "${sub.title}"`,
          message: `A senior reviewer is currently evaluating your slides, technical feasibility, and pitch narrative.`,
          date: sub.updated_at || sub.created_at,
          timestamp: tsUpdated,
          link: `/submissions/${sub.id}`,
          actionLabel: 'Track Progress',
          icon: Clock,
          iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
          isUnread: false,
        });
      } else if (sub.status === 'SUBMITTED') {
        list.push({
          id: `sub-sub-${sub.id}`,
          category: 'status',
          title: `Submission Received: "${sub.title}"`,
          message: `Your project was submitted to the evaluator intake queue. We will alert you when review starts.`,
          date: sub.created_at,
          timestamp: tsCreated,
          link: `/submissions/${sub.id}`,
          actionLabel: 'View Details',
          icon: Send,
          iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
          isUnread: false,
        });
      } else if (sub.status === 'DRAFT') {
        list.push({
          id: `sub-drf-${sub.id}`,
          category: 'status',
          title: `Draft Saved: "${sub.title}"`,
          message: `You have an unsubmitted project draft. Finish adding deliverables to request an expert review.`,
          date: sub.updated_at || sub.created_at,
          timestamp: tsUpdated,
          link: `/submissions/create`,
          actionLabel: 'Complete Submission',
          icon: FileText,
          iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
          isUnread: false,
        });
      }
    });

    // 3. Always include System welcome / verified status
    list.push({
      id: 'sys-welcome',
      category: 'system',
      title: 'Welcome to DeckFocus Platform',
      message: 'Your account is verified. Submit pitch decks and prototype demos for structured jury evaluations at ₹11.',
      date: user?.created_at || new Date().toISOString(),
      timestamp: user?.created_at ? new Date(user.created_at).getTime() : Date.now() - 86400000,
      link: '/submissions/create',
      actionLabel: 'Create First Deck',
      icon: Sparkles,
      iconBg: 'bg-violet-50 text-violet-600 border-violet-100',
      isUnread: false,
    });

    // Sort descending by timestamp
    list.sort((a, b) => b.timestamp - a.timestamp);
    return list;
  }, [submissions, reviewRequests, user]);

  // Apply filters and dismissed state
  const visibleNotifications = useMemo(() => {
    return allNotifications.filter((item) => {
      if (dismissedIds.has(item.id)) return false;

      const isItemUnread = item.isUnread && !readIds.has(item.id);

      if (activeFilter === 'unread') return isItemUnread;
      if (activeFilter === 'reviews') return item.category === 'reviews';
      if (activeFilter === 'proposals') return item.category === 'proposals';
      if (activeFilter === 'status') return item.category === 'status' || item.category === 'system';
      return true;
    });
  }, [allNotifications, activeFilter, readIds, dismissedIds]);

  const unreadCount = useMemo(() => {
    return allNotifications.filter(
      (n) => n.isUnread && !readIds.has(n.id) && !dismissedIds.has(n.id)
    ).length;
  }, [allNotifications, readIds, dismissedIds]);

  const handleMarkAllAsRead = () => {
    const newSet = new Set(readIds);
    allNotifications.forEach((n) => newSet.add(n.id));
    setReadIds(newSet);
    success('All alerts marked as read.');
  };

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newSet = new Set(dismissedIds);
    newSet.add(id);
    setDismissedIds(newSet);
    info('Alert dismissed.');
  };

  const handleItemClick = (id: string) => {
    const newSet = new Set(readIds);
    newSet.add(id);
    setReadIds(newSet);
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-6 sm:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Bell className="w-6 h-6 text-indigo-600" />
                <span>Notifications & Alerts</span>
                {unreadCount > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                    {unreadCount} Unread
                  </span>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Real-time review progress, proposal requests, and evaluation alerts.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200/90 text-slate-700 hover:text-indigo-600 hover:border-indigo-200 transition shadow-sm"
                >
                  <Check className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Mark All Read</span>
                </button>
              )}

              <NextLink
                href="/account"
                title="Account Settings"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-sm shadow-indigo-600/20 hover:opacity-90 transition"
              >
                {userInitial}
              </NextLink>
            </div>
          </header>

          <div className="px-6 sm:px-8 pb-10 max-w-5xl w-full mx-auto space-y-6">
            {/* Filter Tabs */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
                {[
                  { id: 'all', label: 'All Alerts', count: allNotifications.length },
                  { id: 'unread', label: 'Action Needed', count: unreadCount },
                  { id: 'reviews', label: 'Review Scorecards' },
                  { id: 'proposals', label: 'Proposals' },
                  { id: 'status', label: 'Project Status' },
                ].map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id as any)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <NextLink
                href="/account"
                className="text-xs font-semibold text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 transition shrink-0"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Alert Settings</span>
              </NextLink>
            </div>

            {/* Notifications Feed */}
            <div className="space-y-3">
              {isLoading ? (
                <div className="p-16 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col items-center justify-center text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                  <p className="text-xs font-medium">Loading live notifications...</p>
                </div>
              ) : visibleNotifications.length === 0 ? (
                <div className="p-16 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-center max-w-sm mx-auto space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mx-auto">
                    <Inbox className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">
                    No alerts in this category
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {activeFilter === 'unread'
                      ? 'You are all caught up! No pending review actions.'
                      : 'New updates regarding your deck evaluations and reviewer proposals will appear here.'}
                  </p>
                  {activeFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setActiveFilter('all')}
                      className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                    >
                      View All Alerts
                    </button>
                  )}
                </div>
              ) : (
                <AnimatePresence>
                  {visibleNotifications.map((item, idx) => {
                    const Icon = item.icon;
                    const isItemUnread = item.isUnread && !readIds.has(item.id);

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                        transition={{ duration: 0.2, delay: idx * 0.03 }}
                        onClick={() => handleItemClick(item.id)}
                        className={`p-5 rounded-2xl bg-white border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 group ${
                          isItemUnread
                            ? 'border-indigo-200/90 shadow-sm shadow-indigo-100/50 bg-indigo-50/20 ring-1 ring-indigo-500/10'
                            : 'border-slate-200/80 shadow-sm shadow-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          {/* Icon Badge */}
                          <div
                            className={`w-10 h-10 rounded-xl ${item.iconBg} border flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>

                          {/* Message Body */}
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition truncate">
                                {item.title}
                              </h3>
                              {isItemUnread && (
                                <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                              )}
                              <span className="text-[11px] text-slate-400 font-medium ml-auto sm:ml-0">
                                {formatRelativeTime(item.date)}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed pr-2">
                              {item.message}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <NextLink
                            href={item.link}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm shadow-indigo-600/20"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </NextLink>

                          <button
                            type="button"
                            onClick={(e) => handleDismiss(item.id, e)}
                            title="Dismiss alert"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
