'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Submission } from '@/types';
import { formatDate } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  Clock,
  Video,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  PlusCircle,
  FileText,
  Users,
  ShieldCheck,
  Zap,
  Timer,
  Presentation,
  Check,
  ChevronRight,
  PlayCircle,
} from 'lucide-react';

interface RehearsalFormat {
  id: string;
  title: string;
  duration: string;
  tag: string;
  description: string;
  focus: string[];
}

const FORMATS: RehearsalFormat[] = [
  {
    id: 'lightning',
    title: '5-Minute Stage Pitch',
    duration: '5 min presentation + 3 min Q&A',
    tag: 'Hackathon Standard',
    description: 'Simulates the strict time limit of competition finals. Perfect for time management and opening hook mastery.',
    focus: ['30-Sec Hook', 'Problem/Solution Clarity', 'Quick Live Demo'],
  },
  {
    id: 'teardown',
    title: '15-Minute Slide Teardown',
    duration: '15 min slide-by-slide analysis',
    tag: 'Narrative & Design',
    description: 'Deep dive into every slide. Evaluator provides critique on visual density, storyline flow, and messaging.',
    focus: ['Typography & Hierarchy', 'Data Visualization', 'Slide Story Arc'],
  },
  {
    id: 'defense',
    title: 'Jury & Investor Defense',
    duration: '10 min pitch + 10 min hard Q&A',
    tag: 'Stress-Test',
    description: 'Tough, realistic questions on unit economics, technical scalability, competitive moats, and traction proof.',
    focus: ['Moat Defensibility', 'Market Sizing (TAM/SAM)', 'Technical Architecture'],
  },
];

const TIME_SLOTS = [
  'Today at 4:00 PM',
  'Today at 6:30 PM',
  'Tomorrow at 11:00 AM',
  'Tomorrow at 3:00 PM',
  'Tomorrow at 7:00 PM',
  'Day after tomorrow at 5:00 PM',
];

export default function PitchRehearsalsPage() {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Wizard state
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('');
  const [selectedFormat, setSelectedFormat] = useState<string>('lightning');
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0]);
  const [focusNotes, setFocusNotes] = useState<string>('');
  const [isBooking, setIsBooking] = useState(false);

  // Booked sessions state (stored locally in session)
  const [bookedSessions, setBookedSessions] = useState<
    {
      id: string;
      projectTitle: string;
      format: string;
      slot: string;
      status: string;
      link: string;
    }[]
  >([
    {
      id: 'reh-01',
      projectTitle: 'Smart Healthcare AI Diagnostic',
      format: '5-Minute Stage Pitch',
      slot: 'Tomorrow at 3:00 PM',
      status: 'Confirmed',
      link: 'https://meet.google.com/xyz-eval-deck',
    },
  ]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const data = await api.get<Submission[]>('/submissions');
        setSubmissions(data || []);
        if (data && data.length > 0) {
          setSelectedSubmissionId(data[0].id.toString());
        }
      } catch (err) {
        console.error('Failed to load submissions for rehearsals:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  const handleBookSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmissionId && submissions.length > 0) {
      error('Please choose a project deck for this rehearsal session.');
      return;
    }

    setIsBooking(true);
    setTimeout(() => {
      const selectedSub = submissions.find((s) => s.id.toString() === selectedSubmissionId);
      const chosenFormat = FORMATS.find((f) => f.id === selectedFormat);

      const newSession = {
        id: `reh-${Date.now().toString().slice(-4)}`,
        projectTitle: selectedSub ? selectedSub.title : 'Live Pitch Deck',
        format: chosenFormat ? chosenFormat.title : 'Stage Pitch',
        slot: selectedSlot,
        status: 'Confirmed',
        link: 'https://meet.google.com/live-eval-room',
      };

      setBookedSessions([newSession, ...bookedSessions]);
      setIsBooking(false);
      success('Pitch rehearsal successfully scheduled! Evaluation room link generated.');
      setFocusNotes('');
    }, 600);
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-20 bg-[#f8fafc]/90 backdrop-blur-md">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Timer className="w-5 h-5 sm:w-6 h-6 text-indigo-600" />
                <span>Live Pitch Rehearsals</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Practice your deck delivery, time management, and judge Q&A with real evaluators.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <NextLink
                href="/mentors"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200/90 text-slate-700 hover:text-indigo-600 hover:border-indigo-200 transition shadow-sm"
              >
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>1:1 Pitch Mentors</span>
              </NextLink>
              <NextLink
                href="/submissions/create"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm shadow-indigo-600/20"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Upload New Deck</span>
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
            {/* Top Quick Highlights Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                  <Presentation className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Simulated Jury Q&A</span>
                  <span className="text-[11px] text-slate-500">Real-time pressure test before demo day</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 block">1:1 Video Teardown</span>
                  <span className="text-[11px] text-slate-500">Screen sharing and live slide annotations</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Instant Written Scorecard</span>
                  <span className="text-[11px] text-slate-500">Rubric breakdown delivered right after</span>
                </div>
              </div>
            </div>

            {/* Main Content: Scheduler (65%) & History/Checklist (35%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Form: Booking Wizard */}
              <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>Schedule a Rehearsal Session</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select your pitch deck, preferred simulation format, and calendar time slot.
                  </p>
                </div>

                <form onSubmit={handleBookSession} className="space-y-6">
                  {/* Step 1: Select Deck */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      1. Select Project Deck to Rehearse *
                    </label>
                    {submissions.length > 0 ? (
                      <select
                        value={selectedSubmissionId}
                        onChange={(e) => setSelectedSubmissionId(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition cursor-pointer"
                      >
                        {submissions.map((sub) => (
                          <option key={sub.id} value={sub.id.toString()}>
                            #{sub.id} — {sub.title} ({sub.submission_type || 'Project'})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
                        <span>No submissions found yet. Create a draft or submission first.</span>
                        <NextLink
                          href="/submissions/create"
                          className="font-bold text-indigo-600 hover:underline"
                        >
                          + New Submission
                        </NextLink>
                      </div>
                    )}
                  </div>

                  {/* Step 2: Format Picker */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      2. Choose Rehearsal Format *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {FORMATS.map((fmt) => {
                        const isSelected = selectedFormat === fmt.id;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => setSelectedFormat(fmt.id)}
                            className={`p-4 rounded-xl border text-left transition flex flex-col justify-between ${
                              isSelected
                                ? 'border-indigo-500 bg-indigo-50/60 shadow-xs'
                                : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                            }`}
                          >
                            <div>
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-indigo-100 text-indigo-700 inline-block mb-2">
                                {fmt.tag}
                              </span>
                              <h4 className="text-xs font-bold text-slate-900 mb-1">
                                {fmt.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                                {fmt.description}
                              </p>
                            </div>

                            <div className="text-[10px] font-bold text-indigo-600 pt-2 border-t border-indigo-100/60">
                              {fmt.duration}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Time Slot Chips */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      3. Preferred Time Slot *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const isSelected = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition text-center ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 4: Notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      4. Specific Areas to Critique (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={focusNotes}
                      onChange={(e) => setFocusNotes(e.target.value)}
                      placeholder="e.g. Please test us rigorously on our market size assumptions and technical architecture slide..."
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Standard Rehearsal Fee: <strong className="text-indigo-600">₹11 / session</strong>
                    </span>

                    <button
                      type="submit"
                      disabled={isBooking}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
                    >
                      <span>{isBooking ? 'Scheduling Session...' : 'Confirm Rehearsal Booking'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Active Sessions & Stage Tips */}
              <div className="lg:col-span-4 space-y-6">
                {/* Booked Sessions Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>Upcoming Rehearsals</span>
                    </h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {bookedSessions.length} Active
                    </span>
                  </div>

                  <div className="space-y-3">
                    {bookedSessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 truncate">
                              {session.projectTitle}
                            </h4>
                            <p className="text-[11px] text-indigo-600 font-medium">
                              {session.format}
                            </p>
                          </div>
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            {session.status}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{session.slot}</span>
                        </div>

                        <a
                          href={session.link}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition shadow-2xs"
                        >
                          <PlayCircle className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Join Evaluation Room</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pitch Stage Checklist */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Jury Stage Best Practices
                  </h3>
                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Hook in 30 Seconds:</strong> State the problem with real human or enterprise cost immediately.</span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Slide Count &lt; 10:</strong> Never exceed 10 slides for a 5-minute hackathon pitch.</span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Have a Demo Video Backup:</strong> Wi-Fi at hackathons will fail; keep a 30s screen recording in your deck.</span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Defend the Moat:</strong> Explain what stops an existing giant from building this next month.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
