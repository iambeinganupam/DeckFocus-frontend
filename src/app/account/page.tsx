'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Shield,
  KeyRound,
  Mail,
  Calendar,
  Layers,
  Clock,
  CheckCircle2,
  Lock,
  Save,
  Loader2,
  LogOut,
  Bell,
  Sparkles,
  ArrowRight,
  Plus,
  FileText,
  BadgeCheck,
  ChevronRight,
  CreditCard,
} from 'lucide-react';

interface UserStats {
  total_submissions: number;
  drafts: number;
  under_review: number;
  completed_reviews: number;
  total_payments_count: number;
  total_spent: number;
}

export default function AccountOverviewPage() {
  const { user, logout, updateUser } = useAuth();
  const { success, error, info } = useToast();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'activity' | 'preferences'>('profile');

  // Profile Form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password Form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // User Stats state
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Notification Preferences state
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [reviewAlerts, setReviewAlerts] = useState(true);
  const [marketingAlerts, setMarketingAlerts] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.get<UserStats>('/users/stats');
        setStats(data);
      } catch (err) {
        console.error('Failed to load user stats:', err);
      } finally {
        setIsLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Name cannot be empty.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      error('Please enter a valid email address.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await api.put<any>('/users/profile', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
      });
      if (updateUser) {
        updateUser(updated);
      }
      success('Profile updated successfully!');
    } catch (err: any) {
      error(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      error('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      error('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      error('New passwords do not match.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await api.put('/users/password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      success('Password changed successfully! Please keep it secure.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      error(err.message || 'Failed to change password.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Account Overview
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Manage your profile, login security, evaluation stats, and preferences
              </p>
            </div>
            <NextLink
              href="/submissions/create"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>New Submission</span>
            </NextLink>
          </header>

          <div className="px-6 sm:px-8 pb-10 max-w-6xl w-full mx-auto space-y-6">
            {/* Top Identity Hero Banner Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 relative overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-4 sm:gap-6">
                  {/* Large Avatar */}
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-indigo-600/20 shrink-0">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
                        {user?.name || 'DeckFocus User'}
                      </h2>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <BadgeCheck className="w-3 h-3 text-emerald-600" />
                        <span>Active Account</span>
                      </span>
                      {user?.role && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {user.role}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{user?.email}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Member since {user?.created_at ? formatDate(user.created_at) : '2026'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 transition duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
              {[
                { id: 'profile', label: 'Profile Details', icon: User },
                { id: 'security', label: 'Security & Password', icon: Shield },
                { id: 'activity', label: 'Activity & Submissions', icon: Layers },
                { id: 'preferences', label: 'Notifications & Alerts', icon: Bell },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT */}
            <div className="space-y-6">
              {/* TAB 1: Profile Details */}
              {activeTab === 'profile' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                  <div className="lg:col-span-2 p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Personal Information
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Update your display name and primary contact details.
                      </p>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-5">
                      <div>
                        <label
                          htmlFor="userName"
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          id="userName"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="userEmail"
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          id="userEmail"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. rahul@example.com"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                        />
                        <p className="text-[11px] text-slate-400 mt-1">
                          Used for review updates, proposal alerts, and account recovery.
                        </p>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isSavingProfile}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
                        >
                          {isSavingProfile ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Saving Changes...</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              <span>Save Profile Changes</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Profile Metadata Aside */}
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Account Details
                      </h4>
                      <div className="space-y-3 text-xs">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <span className="text-slate-400 block mb-0.5 text-[10px] uppercase font-bold">
                            User ID
                          </span>
                          <span className="font-mono text-indigo-600 font-bold">
                            UID-{user?.id}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <span className="text-slate-400 block mb-0.5 text-[10px] uppercase font-bold">
                            Role Type
                          </span>
                          <span className="text-slate-800 font-semibold">
                            {user?.role === 'ADMIN' ? 'Reviewer / Admin' : 'Pitch Author & Contributor'}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <span className="text-slate-400 block mb-0.5 text-[10px] uppercase font-bold">
                            Account Status
                          </span>
                          <span className="text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Active & Verified</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: Security & Password */}
              {activeTab === 'security' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                  <div className="lg:col-span-2 p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Change Password
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ensure your account is using a long, secure password to protect your submissions.
                      </p>
                    </div>

                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                      <div>
                        <label
                          htmlFor="currentPassword"
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                        >
                          Current Password *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="currentPassword"
                            type="password"
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="newPassword"
                            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                          >
                            New Password *
                          </label>
                          <div className="relative">
                            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              id="newPassword"
                              type="password"
                              required
                              minLength={8}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Minimum 8 characters"
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="confirmPassword"
                            className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                          >
                            Confirm New Password *
                          </label>
                          <div className="relative">
                            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              id="confirmPassword"
                              type="password"
                              required
                              minLength={8}
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Repeat new password"
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isSavingPassword}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
                        >
                          {isSavingPassword ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Updating Password...</span>
                            </>
                          ) : (
                            <>
                              <KeyRound className="w-4 h-4" />
                              <span>Update Password</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-indigo-600" />
                        <span>Security Sessions</span>
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Your session is protected with encrypted authentication tokens and standard OAuth JWT access verification.
                      </p>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                        <span className="text-emerald-600 font-bold block mb-0.5">
                          ✓ Secure TLS / HTTPS
                        </span>
                        <span>All submissions are transmitted through an encrypted channel.</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: Activity & Submissions */}
              {activeTab === 'activity' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Projects</span>
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                          <Layers className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="text-3xl font-extrabold text-slate-900">
                        {isLoadingStats ? '-' : stats?.total_submissions || 0}
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Under Review</span>
                        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="text-3xl font-extrabold text-slate-900">
                        {isLoadingStats ? '-' : stats?.under_review || 0}
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Completed Reviews</span>
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="text-3xl font-extrabold text-slate-900">
                        {isLoadingStats ? '-' : stats?.completed_reviews || 0}
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Spent</span>
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                          <CreditCard className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="text-3xl font-extrabold text-slate-900">
                        ₹{isLoadingStats ? '-' : stats?.total_spent || 0}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Looking for all your submission history?
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        View status badges, attached slide decks, and evaluator scorecards.
                      </p>
                    </div>
                    <NextLink
                      href="/submissions"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      <span>View Submissions</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </NextLink>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: Notifications & Preferences */}
              {activeTab === 'preferences' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
                >
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Notification Preferences
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configure how and when DeckFocus alerts you about evaluation updates.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div>
                        <p className="text-sm font-bold text-slate-900">Review Status Alerts</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Receive notifications when your submission moves from Draft to Under Review or Completed.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={reviewAlerts}
                        onChange={(e) => setReviewAlerts(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div>
                        <p className="text-sm font-bold text-slate-900">Email Digest & Proposals</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Get immediate email updates when an evaluator submits a review proposal or note.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={emailAlerts}
                        onChange={(e) => setEmailAlerts(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div>
                        <p className="text-sm font-bold text-slate-900">Hackathon Opportunities</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Periodic updates on partner hackathons, prize pools, and upcoming submission deadlines.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={marketingAlerts}
                        onChange={(e) => setMarketingAlerts(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
