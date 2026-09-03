'use client';

import React, { useEffect, useState, useMemo } from 'react';
import NextLink from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AuthGuard } from '@/components/AuthGuard';
import { AdminSidebar } from '@/components/AdminSidebar';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Mentor } from '@/types';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Shield,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Users,
  Star,
  UserCheck,
  AlertCircle,
  Video,
  Layers,
  ArrowRight,
  Loader2,
  X,
  Sparkles,
  Link as LinkIcon,
  MessageSquare,
  Check,
  CreditCard,
  Send,
  SlidersHorizontal,
} from 'lucide-react';

interface AdminMentorRequest {
  id: number;
  submission_id: number;
  submission_title: string;
  submission_status: string;
  submission_type: string;
  user: {
    id: number;
    name: string;
    email: string;
  } | null;
  mentor_id: number | null;
  mentor: Mentor | null;
  payment_type: string;
  status: string;
  message?: string | null;
  admin_notes?: string | null;
  meeting_link?: string | null;
  payment?: {
    id: number | null;
    status: string;
    amount: number;
    paid_at?: string | null;
  } | null;
  created_at: string;
  updated_at: string;
}

export default function AdminMentorsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen bg-[#f8fafc] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      }
    >
      <AdminMentorsContent />
    </React.Suspense>
  );
}

function AdminMentorsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'directory' ? 'directory' : 'requests';
  const { success, error, info } = useToast();

  const [activeTab, setActiveTab] = useState<'requests' | 'directory'>(initialTab);
  const [requests, setRequests] = useState<AdminMentorRequest[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [domainFilter, setDomainFilter] = useState('All Domains');

  // Modals state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AdminMentorRequest | null>(null);
  const [assignMentorId, setAssignMentorId] = useState<string>('');
  const [assignMeetingLink, setAssignMeetingLink] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);

  // Add/Edit Mentor Modal state
  const [isMentorModalOpen, setIsMentorModalOpen] = useState(false);
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null);
  const [mentorFormData, setMentorFormData] = useState({
    name: '',
    role: '',
    organization: '',
    domain: 'AI & Data Systems',
    avatar_initials: '',
    rating: 4.9,
    experience: '8+ yrs pitch coaching',
    turnaround_time: '< 12h turnaround',
    specialties: 'Pitch Narrative, Value Proposition',
    bio: '',
    price: 11,
    verified: true,
    available: true,
    featured: false,
    contact_email: '',
    meeting_link: 'https://meet.google.com/',
  });
  const [isSubmittingMentor, setIsSubmittingMentor] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [reqsData, mentorsData] = await Promise.all([
        api.get<AdminMentorRequest[]>('/admin/mentor-requests').catch(() => []),
        api.get<Mentor[]>('/admin/mentors').catch(() => []),
      ]);
      setRequests(reqsData || []);
      setMentors(mentorsData || []);
    } catch (err: any) {
      error(err.message || 'Failed to load mentorship admin data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Stats
  const totalMentors = mentors.length;
  const pendingRequests = requests.filter(
    (r) => r.status === 'PENDING' || (r.payment && r.payment.status === 'SUCCESS' && r.status === 'PENDING')
  ).length;
  const activeAssignments = requests.filter((r) => r.status === 'ACCEPTED').length;
  const completedAssignments = requests.filter((r) => r.submission_status === 'REVIEW_COMPLETED').length;

  // Filtered Requests
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const matchesSearch =
        !searchQuery ||
        req.submission_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (req.user?.name && req.user.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (req.mentor?.name && req.mentor.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        String(req.submission_id).includes(searchQuery);

      const matchesStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'PENDING'
          ? req.status === 'PENDING'
          : statusFilter === 'ACCEPTED'
          ? req.status === 'ACCEPTED'
          : statusFilter === 'PAID'
          ? req.payment?.status === 'SUCCESS'
          : true;

      return matchesSearch && matchesStatus;
    });
  }, [requests, searchQuery, statusFilter]);

  // Filtered Mentors
  const filteredMentors = useMemo(() => {
    return mentors.filter((m) => {
      const matchesSearch =
        !searchQuery ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.organization.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDomain = domainFilter === 'All Domains' ? true : m.domain === domainFilter;

      return matchesSearch && matchesDomain;
    });
  }, [mentors, searchQuery, domainFilter]);

  const domainsList = useMemo(() => {
    const list = Array.from(new Set(mentors.map((m) => m.domain).filter(Boolean)));
    return ['All Domains', ...list];
  }, [mentors]);

  // Open Assign / Approve Modal
  const handleOpenAssignModal = (req: AdminMentorRequest) => {
    setSelectedRequest(req);
    setAssignMentorId(req.mentor_id ? String(req.mentor_id) : (mentors[0]?.id ? String(mentors[0].id) : ''));
    setAssignMeetingLink(req.meeting_link || req.mentor?.meeting_link || 'https://meet.google.com/dck-session');
    setAssignNotes(req.admin_notes || 'Assigned and approved for 1:1 evaluation session.');
    setIsAssignModalOpen(true);
  };

  // Submit Approval & Assignment
  const handleApproveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    try {
      setIsSubmittingAssign(true);
      info('Approving mentor assignment and notifying user...');

      await api.post(`/admin/review-requests/${selectedRequest.id}/approve`, {
        mentor_id: assignMentorId ? parseInt(assignMentorId, 10) : undefined,
        meeting_link: assignMeetingLink,
        admin_notes: assignNotes,
      });

      success('Mentor approved and connection link successfully granted!');
      setIsAssignModalOpen(false);
      await fetchData();
    } catch (err: any) {
      error(err.message || 'Failed to approve mentor assignment');
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  // Open Add/Edit Mentor
  const handleOpenMentorModal = (mentorToEdit?: Mentor) => {
    if (mentorToEdit) {
      setEditingMentor(mentorToEdit);
      setMentorFormData({
        name: mentorToEdit.name,
        role: mentorToEdit.role,
        organization: mentorToEdit.organization,
        domain: mentorToEdit.domain,
        avatar_initials: mentorToEdit.avatar_initials || mentorToEdit.avatarInitials || mentorToEdit.name.slice(0, 2).toUpperCase(),
        rating: mentorToEdit.rating || 4.9,
        experience: mentorToEdit.experience || '8+ yrs pitch coaching',
        turnaround_time: mentorToEdit.turnaround_time || mentorToEdit.turnaroundTime || '< 12h turnaround',
        specialties: Array.isArray(mentorToEdit.specialties) ? mentorToEdit.specialties.join(', ') : '',
        bio: mentorToEdit.bio,
        price: mentorToEdit.price || 11,
        verified: mentorToEdit.verified,
        available: mentorToEdit.available,
        featured: mentorToEdit.featured || false,
        contact_email: mentorToEdit.contact_email || '',
        meeting_link: mentorToEdit.meeting_link || 'https://meet.google.com/',
      });
    } else {
      setEditingMentor(null);
      setMentorFormData({
        name: '',
        role: '',
        organization: '',
        domain: 'AI & Data Systems',
        avatar_initials: '',
        rating: 4.9,
        experience: '8+ yrs pitch coaching',
        turnaround_time: '< 12h turnaround',
        specialties: 'Pitch Narrative, Value Proposition',
        bio: '',
        price: 11,
        verified: true,
        available: true,
        featured: false,
        contact_email: '',
        meeting_link: 'https://meet.google.com/',
      });
    }
    setIsMentorModalOpen(true);
  };

  // Save Mentor (Create or Update)
  const handleSaveMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorFormData.name || !mentorFormData.role || !mentorFormData.bio) {
      error('Please fill in all required mentor fields');
      return;
    }

    try {
      setIsSubmittingMentor(true);
      const payload = {
        name: mentorFormData.name,
        role: mentorFormData.role,
        organization: mentorFormData.organization,
        domain: mentorFormData.domain,
        avatar_initials: mentorFormData.avatar_initials || mentorFormData.name.slice(0, 2).toUpperCase(),
        rating: Number(mentorFormData.rating),
        experience: mentorFormData.experience,
        turnaround_time: mentorFormData.turnaround_time,
        specialties: mentorFormData.specialties.split(',').map((s) => s.trim()).filter(Boolean),
        bio: mentorFormData.bio,
        price: Number(mentorFormData.price),
        verified: mentorFormData.verified,
        available: mentorFormData.available,
        featured: mentorFormData.featured,
        contact_email: mentorFormData.contact_email || null,
        meeting_link: mentorFormData.meeting_link || null,
      };

      if (editingMentor) {
        await api.put(`/admin/mentors/${editingMentor.id}`, payload);
        success(`Mentor "${payload.name}" updated successfully!`);
      } else {
        await api.post('/admin/mentors', payload);
        success(`Mentor "${payload.name}" added to platform directory!`);
      }

      setIsMentorModalOpen(false);
      await fetchData();
    } catch (err: any) {
      error(err.message || 'Failed to save mentor profile');
    } finally {
      setIsSubmittingMentor(false);
    }
  };

  // Toggle Mentor Availability
  const handleToggleAvailability = async (mentor: Mentor) => {
    try {
      const newStatus = !mentor.available;
      await api.put(`/admin/mentors/${mentor.id}`, { available: newStatus });
      success(`Mentor "${mentor.name}" marked as ${newStatus ? 'Available' : 'Booked'}`);
      setMentors((prev) =>
        prev.map((m) => (m.id === mentor.id ? { ...m, available: newStatus } : m))
      );
    } catch (err: any) {
      error(err.message || 'Failed to update availability');
    }
  };

  // Delete Mentor
  const handleDeleteMentor = async (mentor: Mentor) => {
    if (!confirm(`Are you sure you want to remove mentor "${mentor.name}"?`)) return;

    try {
      await api.delete(`/admin/mentors/${mentor.id}`);
      success(`Mentor "${mentor.name}" deleted successfully.`);
      await fetchData();
    } catch (err: any) {
      error(err.message || 'Failed to delete mentor');
    }
  };

  return (
    <AuthGuard requireRole="ADMIN">
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <AdminSidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <GraduationCap className="w-5 h-5 sm:w-6 h-6 text-indigo-600" />
                <span>Mentors & Review Assignment Control</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Manage expert directory, approve user review bookings, and assign 1:1 meeting channels.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => handleOpenMentorModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm shadow-indigo-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Mentor</span>
              </button>
            </div>
          </header>

          <div className="px-4 sm:px-6 md:px-8 pb-10 max-w-7xl w-full mx-auto space-y-6">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Total Evaluators
                  </span>
                  <span className="text-2xl font-black text-slate-900">{totalMentors}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">Registered in Directory</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500 block">
                    Pending Approval
                  </span>
                  <span className="text-2xl font-black text-slate-900">{pendingRequests}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">Awaiting Assignment</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-500 block">
                    Active Assignments
                  </span>
                  <span className="text-2xl font-black text-slate-900">{activeAssignments}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">Under Evaluation</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500 block">
                    Reviews Delivered
                  </span>
                  <span className="text-2xl font-black text-slate-900">{completedAssignments}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">Scorecards Finalized</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Navigation Tabs and Search Bar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Tab Selector */}
              <div className="flex items-center p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('requests')}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                    activeTab === 'requests'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Review Requests & Assignments ({requests.length})</span>
                  {pendingRequests > 0 && (
                    <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-black">
                      {pendingRequests}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('directory')}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                    activeTab === 'directory'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Mentor Directory ({mentors.length})</span>
                </button>
              </div>

              {/* Search and Filters */}
              <div className="flex items-center gap-3 w-full md:w-auto">
                {activeTab === 'requests' ? (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">Pending Approval</option>
                    <option value="ACCEPTED">Assigned / Active</option>
                    <option value="PAID">Paid Requests</option>
                  </select>
                ) : (
                  <select
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {domainsList.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                )}

                <div className="relative w-full md:w-56 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder={activeTab === 'requests' ? 'Search user / project...' : 'Search mentor...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>
            </div>

            {/* TAB 1: REQUESTS & ASSIGNMENTS */}
            {activeTab === 'requests' && (
              <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
                {isLoading ? (
                  <div className="p-16 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                    <p className="text-xs font-medium">Loading review requests & mentor assignments...</p>
                  </div>
                ) : filteredRequests.length === 0 ? (
                  <div className="p-16 text-center max-w-sm mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mx-auto">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">No mentorship requests found</h3>
                    <p className="text-xs text-slate-500">
                      When users select and book mentors from the platform, their review requests and payment status will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="px-5 py-3.5">Submission & User</th>
                          <th className="px-5 py-3.5">Requested Mentor</th>
                          <th className="px-5 py-3.5">Payment</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5">Meeting Link</th>
                          <th className="px-5 py-3.5 text-right">Admin Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {filteredRequests.map((req) => {
                          const isPaid = req.payment?.status === 'SUCCESS';
                          const isAssigned = req.status === 'ACCEPTED';

                          return (
                            <tr key={req.id} className="hover:bg-slate-50/70 transition">
                              {/* Submission & User */}
                              <td className="px-5 py-4">
                                <div className="space-y-0.5">
                                  <NextLink
                                    href={`/admin/submissions/${req.submission_id}`}
                                    className="font-bold text-slate-900 hover:text-indigo-600 flex items-center gap-1 transition"
                                  >
                                    <span className="truncate max-w-xs">{req.submission_title}</span>
                                    <span className="font-mono text-indigo-600 text-[11px]">#{req.submission_id}</span>
                                  </NextLink>
                                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                                    <span>{req.user?.name || `UID-${req.user?.id || '?'}`}</span>
                                    <span>&bull;</span>
                                    <span className="text-slate-400">{req.user?.email}</span>
                                  </div>
                                </div>
                              </td>

                              {/* Requested Mentor */}
                              <td className="px-5 py-4">
                                {req.mentor ? (
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                                      {req.mentor.avatar_initials || req.mentor.avatarInitials || 'M'}
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-900 block truncate max-w-[160px]">
                                        {req.mentor.name}
                                      </span>
                                      <span className="text-[10px] font-semibold text-indigo-600 block">
                                        {req.mentor.domain}
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                    Unassigned
                                  </span>
                                )}
                              </td>

                              {/* Payment */}
                              <td className="px-5 py-4">
                                {isPaid ? (
                                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Paid ₹{req.payment?.amount || 11}</span>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    <span>Pending (₹{req.payment?.amount || req.mentor?.price || 11})</span>
                                  </div>
                                )}
                              </td>

                              {/* Status */}
                              <td className="px-5 py-4">
                                <StatusBadge status={req.status} size="sm" />
                              </td>

                              {/* Meeting Link */}
                              <td className="px-5 py-4">
                                {req.meeting_link ? (
                                  <a
                                    href={req.meeting_link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                                  >
                                    <Video className="w-3.5 h-3.5" />
                                    <span>Live Link</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span className="text-slate-400 text-[11px]">Not configured</span>
                                )}
                              </td>

                              {/* Action */}
                              <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenAssignModal(req)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                      isAssigned
                                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                                    }`}
                                  >
                                    <UserCheck className="w-3.5 h-3.5" />
                                    <span>{isAssigned ? 'Edit Assign' : 'Approve & Assign'}</span>
                                  </button>

                                  <NextLink
                                    href={`/admin/submissions/${req.submission_id}`}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                                    title="Evaluate Submission"
                                  >
                                    <ArrowRight className="w-4 h-4" />
                                  </NextLink>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: MENTOR DIRECTORY */}
            {activeTab === 'directory' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-200 transition p-6 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-4">
                      {/* Identity & Status */}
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
                                <Shield className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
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

                        {/* Availability Toggle */}
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(mentor)}
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border transition cursor-pointer ${
                            mentor.available
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                          }`}
                          title="Click to toggle availability"
                        >
                          {mentor.available ? 'Available' : 'Booked'}
                        </button>
                      </div>

                      {/* Domain Badge & Metrics */}
                      <div className="flex items-center justify-between text-xs py-2 border-y border-slate-100">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                          {mentor.domain}
                        </span>
                        <div className="flex items-center gap-1 text-slate-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-slate-900">{mentor.rating}</span>
                          <span className="text-[11px] text-slate-400">({mentor.reviews_count || mentor.reviewsCount || 0})</span>
                        </div>
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {mentor.bio}
                      </p>

                      {/* Specialties */}
                      {mentor.specialties && mentor.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {mentor.specialties.slice(0, 3).map((spec) => (
                            <span
                              key={spec}
                              className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-semibold"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs font-extrabold text-indigo-600">
                        ₹{mentor.price || 11} <span className="text-[10px] font-normal text-slate-400">/ Review</span>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenMentorModal(mentor)}
                          className="p-2 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 transition"
                          title="Edit Mentor"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMentor(mentor)}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                          title="Delete Mentor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredMentors.length === 0 && (
                  <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-slate-200/80 max-w-sm mx-auto space-y-3">
                    <Users className="w-8 h-8 text-slate-300 mx-auto" />
                    <h4 className="text-sm font-bold text-slate-900">No mentors match the criteria</h4>
                    <p className="text-xs text-slate-500">
                      Try adjusting the search filters or click &quot;Add New Mentor&quot; above.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* MODAL: APPROVE / ASSIGN MENTOR */}
        <AnimatePresence>
          {isAssignModalOpen && selectedRequest && (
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
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Approve & Assign Pitch Mentor
                      </h3>
                      <p className="text-xs text-slate-500">
                        Grant 1:1 connection channel for Submission #{selectedRequest.submission_id}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAssignModalOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleApproveAssignment} className="p-6 space-y-4">
                  {/* Submission Summary */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Project Title:</span>
                      <span className="font-bold text-slate-900 truncate max-w-[240px]">
                        {selectedRequest.submission_title}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Author / Team:</span>
                      <span className="font-semibold text-indigo-600">
                        {selectedRequest.user?.name || `UID-${selectedRequest.user?.id}`} ({selectedRequest.user?.email})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Payment Status:</span>
                      <span className="font-bold text-emerald-600">
                        {selectedRequest.payment?.status === 'SUCCESS' ? 'Paid ₹11 (Confirmed)' : 'Prepaid Awaiting'}
                      </span>
                    </div>
                  </div>

                  {/* Select Mentor */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Assign Pitch Evaluator / Mentor <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={assignMentorId}
                      onChange={(e) => {
                        setAssignMentorId(e.target.value);
                        const m = mentors.find((item) => String(item.id) === e.target.value);
                        if (m?.meeting_link) setAssignMeetingLink(m.meeting_link);
                      }}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    >
                      {mentors.map((m) => (
                        <option key={m.id} value={String(m.id)}>
                          {m.name} ({m.role} &bull; {m.domain})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Meeting Link */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Live Meeting / Connect Link (Google Meet / Zoom / Calendly)
                    </label>
                    <div className="relative">
                      <Video className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        placeholder="https://meet.google.com/abc-defg-hij"
                        value={assignMeetingLink}
                        onChange={(e) => setAssignMeetingLink(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      The user will see this link on their mentors hub to join the 1:1 video consultation.
                    </p>
                  </div>

                  {/* Admin Guidance Notes */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Admin Notes & Session Guidance for User
                    </label>
                    <textarea
                      rows={3}
                      value={assignNotes}
                      onChange={(e) => setAssignNotes(e.target.value)}
                      placeholder="e.g. Mentor assigned. Please join the link with your 10-slide deck ready for review."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAssignModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingAssign}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-md shadow-indigo-600/20 disabled:opacity-50"
                    >
                      {isSubmittingAssign ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Approving...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Confirm & Approve Connection</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* MODAL: ADD / EDIT MENTOR */}
        <AnimatePresence>
          {isMentorModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {editingMentor ? `Edit Mentor: ${editingMentor.name}` : 'Add New Pitch Evaluator'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Configure mentor profile, expertise domain, rates, and default meeting link.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMentorModalOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveMentor} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={mentorFormData.name}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, name: e.target.value })}
                        placeholder="Dr. Aris Thorne"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Role */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">
                        Role / Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={mentorFormData.role}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, role: e.target.value })}
                        placeholder="Principal Venture Evaluator"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Organization */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Organization / Past Affiliation</label>
                      <input
                        type="text"
                        value={mentorFormData.organization}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, organization: e.target.value })}
                        placeholder="Ex-Techstars & SIH Jury"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Domain */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Domain / Focus Track</label>
                      <select
                        value={mentorFormData.domain}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, domain: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="AI & Data Systems">AI & Data Systems</option>
                        <option value="SaaS & B2B">SaaS & B2B</option>
                        <option value="Fintech & Web3">Fintech & Web3</option>
                        <option value="Product & Design">Product & Design</option>
                        <option value="DevTools & Cloud">DevTools & Cloud</option>
                        <option value="Health & BioTech">Health & BioTech</option>
                      </select>
                    </div>

                    {/* Rating */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Rating (0 - 5.0)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={mentorFormData.rating}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, rating: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Price */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Price (INR)</label>
                      <input
                        type="number"
                        value={mentorFormData.price}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, price: parseInt(e.target.value, 10) || 11 })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Turnaround Time */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Turnaround Time</label>
                      <input
                        type="text"
                        value={mentorFormData.turnaround_time}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, turnaround_time: e.target.value })}
                        placeholder="< 12h turnaround"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Contact Email */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Contact Email</label>
                      <input
                        type="email"
                        value={mentorFormData.contact_email}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, contact_email: e.target.value })}
                        placeholder="mentor@deckfocus.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Meeting Link */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Default 1:1 Video Meeting Link</label>
                    <input
                      type="url"
                      value={mentorFormData.meeting_link}
                      onChange={(e) => setMentorFormData({ ...mentorFormData, meeting_link: e.target.value })}
                      placeholder="https://meet.google.com/dck-aris-ptch"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Specialties */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Specialties (comma separated)</label>
                    <input
                      type="text"
                      value={mentorFormData.specialties}
                      onChange={(e) => setMentorFormData({ ...mentorFormData, specialties: e.target.value })}
                      placeholder="Pitch Narrative, LLM Architecture, Value Proposition"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Bio */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Bio & Evaluation Philosophy <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={mentorFormData.bio}
                      onChange={(e) => setMentorFormData({ ...mentorFormData, bio: e.target.value })}
                      placeholder="Evaluated over 300+ hackathon finalist decks..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Checkboxes */}
                  <div className="flex items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mentorFormData.available}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, available: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Available for Booking</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mentorFormData.featured}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, featured: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Featured on Top</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mentorFormData.verified}
                        onChange={(e) => setMentorFormData({ ...mentorFormData, verified: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Verified Badge</span>
                    </label>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsMentorModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingMentor}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-md shadow-indigo-600/20 disabled:opacity-50"
                    >
                      {isSubmittingMentor ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saving Profile...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{editingMentor ? 'Update Mentor Profile' : 'Save & Publish Mentor'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AuthGuard>
  );
}
