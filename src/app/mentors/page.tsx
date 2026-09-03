'use client';

import React, { useState, useEffect, useMemo } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Mentor, MentorConnection, Submission } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Star,
  ShieldCheck,
  Search,
  Filter,
  ArrowRight,
  Clock,
  MessageSquare,
  Sparkles,
  Award,
  CheckCircle2,
  Calendar,
  Layers,
  ChevronRight,
  ExternalLink,
  Zap,
  Users,
  Video,
  Check,
  X,
  CreditCard,
  Lock,
  Loader2,
  AlertCircle,
  HelpCircle,
  Link as LinkIcon,
} from 'lucide-react';

const FALLBACK_MENTORS: Mentor[] = [
  {
    id: 1,
    name: 'Dr. Aris Thorne',
    role: 'Principal Venture Evaluator',
    organization: 'Ex-Techstars & SIH Jury',
    avatarInitials: 'AT',
    avatar_initials: 'AT',
    domain: 'AI & Data Systems',
    rating: 4.9,
    reviewsCount: 42,
    reviews_count: 42,
    experience: '9+ yrs evaluation',
    turnaroundTime: '< 12h turnaround',
    turnaround_time: '< 12h turnaround',
    specialties: ['Pitch Narrative', 'LLM Architecture', 'Value Proposition'],
    bio: 'Evaluated over 300+ hackathon finalist decks. Specializes in turning deep tech architectures into compelling 5-minute investor pitches.',
    price: 11,
    verified: true,
    available: true,
    featured: true,
    meeting_link: 'https://meet.google.com/dck-aris-ptch',
  },
  {
    id: 2,
    name: 'Priya Venkatesh',
    role: 'Product Strategy Director',
    organization: 'Ex-Google / Angel Investor',
    avatarInitials: 'PV',
    avatar_initials: 'PV',
    domain: 'SaaS & B2B',
    rating: 5.0,
    reviewsCount: 38,
    reviews_count: 38,
    experience: '8+ yrs pitch coaching',
    turnaroundTime: '< 8h turnaround',
    turnaround_time: '< 8h turnaround',
    specialties: ['Traction Proof', 'Go-To-Market', 'Unit Economics'],
    bio: 'Helps early-stage teams identify customer pain points and build defensible moats that convince hackathon judges and early investors.',
    price: 11,
    verified: true,
    available: true,
    featured: true,
    meeting_link: 'https://meet.google.com/dck-priya-saas',
  },
  {
    id: 3,
    name: 'Marcus Sterling',
    role: 'Senior Tech Lead',
    organization: 'Web3 & Fintech Fellow',
    avatarInitials: 'MS',
    avatar_initials: 'MS',
    domain: 'Fintech & Web3',
    rating: 4.8,
    reviewsCount: 29,
    reviews_count: 29,
    experience: '7+ yrs tech mentor',
    turnaroundTime: '< 18h turnaround',
    turnaround_time: '< 18h turnaround',
    specialties: ['Smart Contracts', 'Financial Flow', 'Security Auditing'],
    bio: 'Expert in tokenomics, regulatory considerations, and live demo architecture for blockchain and fintech competition tracks.',
    price: 11,
    verified: true,
    available: true,
    meeting_link: 'https://meet.google.com/dck-marcus-w3',
  },
  {
    id: 4,
    name: 'Ananya Roy',
    role: 'UX & Storytelling Lead',
    organization: 'Design Sprint Lead @ Helix',
    avatarInitials: 'AR',
    avatar_initials: 'AR',
    domain: 'Product & Design',
    rating: 4.9,
    reviewsCount: 51,
    reviews_count: 51,
    experience: '6+ yrs design review',
    turnaroundTime: '< 6h turnaround',
    turnaround_time: '< 6h turnaround',
    specialties: ['Slide Deck Layout', 'Visual Hierarchy', 'Demo Video Flow'],
    bio: 'Passionate about eliminating cluttered slides. Ensures your presentation visually hooks the jury within the first 30 seconds.',
    price: 11,
    verified: true,
    available: true,
    meeting_link: 'https://meet.google.com/dck-ananya-des',
  },
  {
    id: 5,
    name: 'David Chen',
    role: 'Cloud Solutions Architect',
    organization: 'Open Source Maintainer',
    avatarInitials: 'DC',
    avatar_initials: 'DC',
    domain: 'DevTools & Cloud',
    rating: 4.9,
    reviewsCount: 34,
    reviews_count: 34,
    experience: '10+ yrs systems',
    turnaroundTime: '< 14h turnaround',
    turnaround_time: '< 14h turnaround',
    specialties: ['API Architecture', 'Scalability Specs', 'GitHub Code Review'],
    bio: 'Audits hackathon code repos and live backend demos. Provides actionable feedback on codebase structure and benchmark reproducibility.',
    price: 11,
    verified: true,
    available: true,
    meeting_link: 'https://meet.google.com/dck-david-cloud',
  },
  {
    id: 6,
    name: 'Elena Rostova',
    role: 'HealthTech Innovation Lead',
    organization: 'BioVentures Accelerator',
    avatarInitials: 'ER',
    avatar_initials: 'ER',
    domain: 'Health & BioTech',
    rating: 4.8,
    reviewsCount: 22,
    reviews_count: 22,
    experience: '5+ yrs biotech advisor',
    turnaroundTime: '< 24h turnaround',
    turnaround_time: '< 24h turnaround',
    specialties: ['Clinical Feasibility', 'Compliance', 'Impact Modeling'],
    bio: 'Specialized evaluation for healthcare, biomedical engineering, and assistive technology hackathon tracks.',
    price: 11,
    verified: true,
    available: false,
    meeting_link: 'https://meet.google.com/dck-elena-bio',
  },
];

export default function MentorsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { success, error, info } = useToast();

  const [mentors, setMentors] = useState<Mentor[]>(FALLBACK_MENTORS);
  const [connections, setConnections] = useState<MentorConnection[]>([]);
  const [userSubmissions, setUserSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedDomain, setSelectedDomain] = useState('All Domains');
  const [searchQuery, setSearchQuery] = useState('');

  // Booking Modal State
  const [selectedMentorForBooking, setSelectedMentorForBooking] = useState<Mentor | null>(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Connection Hub Modal State (Active Session)
  const [activeConnectedSession, setActiveConnectedSession] = useState<MentorConnection | null>(null);

  // Fetch dynamic data
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [mentorsRes, connRes, subsRes] = await Promise.all([
        api.get<Mentor[]>('/mentors').catch(() => FALLBACK_MENTORS),
        api.get<MentorConnection[]>('/mentors/my/connections').catch(() => []),
        api.get<Submission[]>('/submissions').catch(() => []),
      ]);

      if (mentorsRes && mentorsRes.length > 0) {
        setMentors(mentorsRes);
      }
      setConnections(connRes || []);
      setUserSubmissions(subsRes || []);

      if (subsRes && subsRes.length > 0 && !selectedSubmissionId) {
        setSelectedSubmissionId(String(subsRes[0].id));
      }
    } catch (err: any) {
      console.warn('Fallback mentors loaded:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const domains = useMemo(() => {
    const list = Array.from(new Set(mentors.map((m) => m.domain).filter(Boolean)));
    return ['All Domains', ...list];
  }, [mentors]);

  const filteredMentors = useMemo(() => {
    return mentors.filter((m) => {
      const matchDomain = selectedDomain === 'All Domains' ? true : m.domain === selectedDomain;
      const matchSearch = searchQuery
        ? m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.specialties && m.specialties.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())))
        : true;
      return matchDomain && matchSearch;
    });
  }, [mentors, selectedDomain, searchQuery]);

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  // Handle Request Review Click
  const handleOpenBooking = (mentor: Mentor) => {
    setSelectedMentorForBooking(mentor);
    if (userSubmissions.length > 0 && !selectedSubmissionId) {
      setSelectedSubmissionId(String(userSubmissions[0].id));
    }
  };

  // Submit Booking & Proceed to Payment
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentorForBooking) return;

    if (!selectedSubmissionId) {
      error('Please select an active project submission or create one first.');
      return;
    }

    try {
      setIsSubmittingBooking(true);
      info('Creating review request with mentor...');

      const reqRes = await api.post<any>(`/mentors/${selectedMentorForBooking.id}/book`, {
        submission_id: parseInt(selectedSubmissionId, 10),
        payment_type: 'PREPAID',
        message: bookingMessage || `Pitch coaching and deck review requested with ${selectedMentorForBooking.name}`,
      });

      success('Review requested! Proceeding to secure verification payment (₹11)...');
      setSelectedMentorForBooking(null);

      // Redirect to payment page with request ID
      setTimeout(() => {
        router.push(`/payment?req_id=${reqRes.id}`);
      }, 700);
    } catch (err: any) {
      error(err.message || 'Failed to book mentor review');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <GraduationCap className="w-5 h-5 sm:w-6 h-6 text-indigo-600" />
                <span>Expert Pitch Mentors</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Connect with vetted hackathon jury members, venture evaluators, and presentation coaches.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <NextLink
                href="/pricing"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition shadow-xs"
              >
                <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                <span>Pricing Plans (₹0, ₹11, ₹49)</span>
              </NextLink>
              <NextLink
                href="/rehearsals"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200/90 text-slate-700 hover:text-indigo-600 hover:border-indigo-200 transition shadow-xs"
              >
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                <span>Live Pitch Rehearsals</span>
              </NextLink>
              <NextLink
                href="/account"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shadow-indigo-600/20 hover:opacity-90 transition"
              >
                {userInitial}
              </NextLink>
            </div>
          </header>

          <div className="px-4 sm:px-6 md:px-8 pb-10 max-w-7xl w-full mx-auto space-y-6">
            {/* Top Metric Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Vetted Evaluators
                  </span>
                  <span className="text-xl font-extrabold text-slate-900">{mentors.length} Verified Mentors</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Avg Response
                  </span>
                  <span className="text-xl font-extrabold text-slate-900">&lt; 12 Hours</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Satisfaction Rate
                  </span>
                  <span className="text-xl font-extrabold text-slate-900">4.9 / 5.0 (98%)</span>
                </div>
              </div>

              {/* Clickable Fixed Platform Rate card relocating to /pricing */}
              <NextLink
                href="/pricing"
                className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:shadow-md transition duration-200 shadow-xs flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Fixed Platform Rate
                    </span>
                    <span className="text-xl font-extrabold text-slate-900 group-hover:text-indigo-600 transition">
                      ₹11 / Evaluation
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition shrink-0" />
              </NextLink>
            </div>

            {/* MY ACTIVE MENTOR CONNECTIONS SECTION */}
            {connections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white shadow-xl space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-indigo-800/60 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold tracking-tight">
                        My Mentorship Sessions & Review Channels
                      </h2>
                      <p className="text-xs text-indigo-200/80">
                        Admin-approved mentor connections for your active submissions
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 w-fit">
                    {connections.length} Active {connections.length === 1 ? 'Connection' : 'Connections'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {connections.map((conn) => {
                    const isApproved = conn.status === 'ACCEPTED';
                    const isPaid = conn.payment_status === 'SUCCESS';

                    return (
                      <div
                        key={conn.review_request_id}
                        className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-xl bg-indigo-600 font-bold text-xs flex items-center justify-center text-white shrink-0 shadow-xs">
                                {conn.mentor.avatar_initials || conn.mentor.avatarInitials || 'M'}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs font-bold text-white truncate">{conn.mentor.name}</h4>
                                <p className="text-[11px] text-indigo-200 truncate">{conn.mentor.domain}</p>
                              </div>
                            </div>

                            {/* Status Tag */}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                isApproved && isPaid
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                                  : isPaid
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                                  : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40'
                              }`}
                            >
                              {isApproved && isPaid ? 'Approved & Ready' : isPaid ? 'Awaiting Admin' : 'Payment Pending'}
                            </span>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] text-indigo-200 space-y-1">
                            <p className="truncate">
                              <span className="text-indigo-400">Project:</span>{' '}
                              <span className="font-semibold text-white">{conn.submission_title}</span>
                            </p>
                            {conn.admin_notes && (
                              <p className="line-clamp-1 text-[11px] text-indigo-300 italic">
                                &quot;{conn.admin_notes}&quot;
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Action */}
                        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                          {!isPaid ? (
                            <NextLink
                              href={`/payment?req_id=${conn.review_request_id}`}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 transition shadow-sm"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Complete Payment (₹11)</span>
                            </NextLink>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveConnectedSession(conn)}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white transition shadow-sm"
                            >
                              <Video className="w-3.5 h-3.5" />
                              <span>Access Mentor Connection</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Domain Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
                {domains.map((domain) => (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                      selectedDomain === domain
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-64 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search mentor or specialty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>
            </div>

            {/* Mentor Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMentors.map((mentor, idx) => (
                <motion.div
                  key={mentor.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  className="rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition flex flex-col justify-between p-6 space-y-5"
                >
                  <div className="space-y-4">
                    {/* Top Identity Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-extrabold text-sm flex items-center justify-center shadow-xs shrink-0">
                          {mentor.avatar_initials || mentor.avatarInitials || 'M'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {mentor.name}
                            </h3>
                            {mentor.verified && (
                              <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate font-medium">
                            {mentor.role}
                          </p>
                          <p className="text-[11px] text-indigo-600 font-semibold truncate">
                            {mentor.organization}
                          </p>
                        </div>
                      </div>

                      {/* Availability Tag */}
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                          mentor.available
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {mentor.available ? 'Available' : 'Booked'}
                      </span>
                    </div>

                    {/* Rating & Turnaround metrics */}
                    <div className="flex items-center gap-4 py-2 border-y border-slate-100 text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-slate-900">{mentor.rating}</span>
                        <span className="text-[11px] text-slate-400">
                          ({mentor.reviews_count || mentor.reviewsCount || 0})
                        </span>
                      </div>
                      <span>&bull;</span>
                      <div className="flex items-center gap-1 text-[11px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{mentor.turnaround_time || mentor.turnaroundTime || '< 12h turnaround'}</span>
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {mentor.bio}
                    </p>

                    {/* Specialties */}
                    {mentor.specialties && mentor.specialties.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Focus Areas
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {mentor.specialties.map((spec) => (
                            <span
                              key={spec}
                              className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-700 border border-slate-200/80 text-[10px] font-semibold"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <NextLink
                      href="/pricing"
                      className="text-xs font-extrabold text-indigo-600 hover:text-indigo-800 transition"
                      title="View DeckFocus pricing plans"
                    >
                      ₹{mentor.price || 11} <span className="text-[10px] font-normal text-slate-400">/ Deck Review &rarr;</span>
                    </NextLink>

                    <button
                      type="button"
                      disabled={!mentor.available}
                      onClick={() => handleOpenBooking(mentor)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-xs shadow-indigo-600/20 disabled:opacity-50"
                    >
                      <span>Request Review</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {filteredMentors.length === 0 && (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 max-w-sm mx-auto space-y-3">
                <Users className="w-8 h-8 text-slate-300 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900">No mentors found</h4>
                <p className="text-xs text-slate-500">
                  Try adjusting your search query or selecting &quot;All Domains&quot;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDomain('All Domains');
                    setSearchQuery('');
                  }}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </main>

        {/* MODAL: BOOK MENTOR & REQUEST REVIEW */}
        <AnimatePresence>
          {selectedMentorForBooking && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Book Pitch Review & Mentorship
                      </h3>
                      <p className="text-xs text-slate-500">
                        With {selectedMentorForBooking.name} ({selectedMentorForBooking.domain})
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMentorForBooking(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmitBooking} className="p-6 space-y-4">
                  {/* Step Timeline Indicator */}
                  <div className="p-3 rounded-xl bg-indigo-50/80 border border-indigo-100 text-[11px] space-y-2">
                    <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>How Mentorship Booking Works:</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                      <div className="p-1.5 rounded-lg bg-white border border-indigo-100 font-bold text-indigo-700">
                        1. Request & Pay (₹{selectedMentorForBooking.price || 11})
                      </div>
                      <div className="p-1.5 rounded-lg bg-white border border-indigo-100 font-bold text-slate-600">
                        2. Admin Approval & Assignment
                      </div>
                      <div className="p-1.5 rounded-lg bg-white border border-indigo-100 font-bold text-slate-600">
                        3. 1:1 Live Connect Access
                      </div>
                    </div>
                  </div>

                  {/* Submission Selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Select Project Submission <span className="text-rose-500">*</span>
                    </label>
                    {userSubmissions.length > 0 ? (
                      <select
                        value={selectedSubmissionId}
                        onChange={(e) => setSelectedSubmissionId(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      >
                        {userSubmissions.map((s) => (
                          <option key={s.id} value={String(s.id)}>
                            #{s.id} - {s.title} ({s.status})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2">
                        <p>You haven&apos;t created any project submissions yet.</p>
                        <NextLink
                          href="/submissions/create"
                          className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                        >
                          <span>Create a Submission First</span>
                          <ArrowRight className="w-3 h-3" />
                        </NextLink>
                      </div>
                    )}
                  </div>

                  {/* Pricing summary */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-700 block">Evaluation Fee</span>
                      <span className="text-[11px] text-slate-500">Includes deck scorecard & 1:1 consultation</span>
                    </div>
                    <span className="text-base font-black text-indigo-600">
                      ₹{selectedMentorForBooking.price || 11} <span className="text-xs font-normal text-slate-400">INR</span>
                    </span>
                  </div>

                  {/* Message / Goals */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Notes or Focus Areas for {selectedMentorForBooking.name}
                    </label>
                    <textarea
                      rows={3}
                      value={bookingMessage}
                      onChange={(e) => setBookingMessage(e.target.value)}
                      placeholder="e.g. Please evaluate our business model and pitch narrative for the finals..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedMentorForBooking(null)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingBooking || userSubmissions.length === 0}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-md shadow-indigo-600/20 disabled:opacity-50"
                    >
                      {isSubmittingBooking ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Processing Booking...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          <span>Request & Proceed to Pay (₹{selectedMentorForBooking.price || 11})</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL: MENTOR CONNECTION HUB (ACTIVE 1:1 ACCESS) */}
        <AnimatePresence>
          {activeConnectedSession && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
              >
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-sm">
                      {activeConnectedSession.mentor.avatar_initials || activeConnectedSession.mentor.avatarInitials || 'M'}
                    </div>
                    <div>
                      <h3 className="text-base font-bold">
                        1:1 Mentor Connection Hub
                      </h3>
                      <p className="text-xs text-indigo-100">
                        {activeConnectedSession.mentor.name} &bull; {activeConnectedSession.mentor.domain}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveConnectedSession(null)}
                    className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  {/* Status Banner */}
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-emerald-900">
                        Mentor Connection Approved & Active
                      </h4>
                      <p className="text-[11px] text-emerald-700 mt-0.5">
                        Your review booking and payment have been verified by the administrator. You have full access to connect for your evaluation.
                      </p>
                    </div>
                  </div>

                  {/* Submission Info */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Linked Submission:</span>
                      <span className="font-bold text-slate-900 truncate max-w-[220px]">
                        {activeConnectedSession.submission_title}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mentor Role:</span>
                      <span className="font-semibold text-indigo-600">
                        {activeConnectedSession.mentor.role}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Turnaround Expectation:</span>
                      <span className="text-slate-700 font-medium">
                        {activeConnectedSession.mentor.turnaround_time || activeConnectedSession.mentor.turnaroundTime || '< 12h turnaround'}
                      </span>
                    </div>
                  </div>

                  {/* Admin Guidance / Session Notes */}
                  {activeConnectedSession.admin_notes && (
                    <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-950 space-y-1">
                      <span className="font-bold block text-indigo-800">Admin Instructions:</span>
                      <p className="text-[11px] text-indigo-900 leading-relaxed">
                        {activeConnectedSession.admin_notes}
                      </p>
                    </div>
                  )}

                  {/* Live Meeting Link Button */}
                  {activeConnectedSession.meeting_link ? (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 block">
                        Live Video Consultation Room
                      </label>
                      <a
                        href={activeConnectedSession.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition group"
                      >
                        <Video className="w-4 h-4 group-hover:scale-110 transition" />
                        <span>Join 1:1 Live Video Consultation</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <p className="text-[11px] text-slate-400 text-center">
                        Clicking opens the secure meeting room (Google Meet / Zoom).
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                      The evaluator will share the live meeting link shortly.
                    </div>
                  )}

                  {/* Rehearsal shortcut */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <NextLink
                      href={`/submissions/${activeConnectedSession.submission_id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>View Deck Submission</span>
                    </NextLink>

                    <button
                      type="button"
                      onClick={() => setActiveConnectedSession(null)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AuthGuard>
  );
}
