'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { motion } from 'framer-motion';
import { useToast } from '@/context/ToastContext';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Send,
  Github,
  Twitter,
  Linkedin,
  Disc as Discord,
  Globe,
  Radio,
  ExternalLink,
  ChevronUp,
  Cpu,
  Lock,
  Layers,
  Award,
  Zap,
} from 'lucide-react';

interface FooterColumn {
  title: string;
  capsule: string;
  capsuleColor: string;
  links: {
    label: string;
    href: string;
    badge?: string;
    isExternal?: boolean;
  }[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Platform Engine',
    capsule: 'PRODUCT',
    capsuleColor: 'text-indigo-400 border-indigo-500/30 bg-indigo-950/60',
    links: [
      { label: 'Submit Pitch Deck', href: '/submissions/create', badge: 'Fast Intake' },
      { label: 'AI Review & Scoring Engine', href: '/submissions' },
      { label: 'Expert Pitch Mentors (1:1)', href: '/mentors', badge: 'Verified' },
      { label: 'Live Pitch Rehearsals Room', href: '/rehearsals' },
      { label: 'Transparent Pricing (₹11)', href: '/pricing', badge: '₹0, ₹11, ₹49' },
    ],
  },
  {
    title: 'Evaluator Jury',
    capsule: 'EVALUATORS',
    capsuleColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/60',
    links: [
      { label: 'Browse Verified Mentors', href: '/mentors' },
      { label: 'AI & Data Systems Jury', href: '/mentors' },
      { label: 'SaaS & Enterprise GTM', href: '/mentors' },
      { label: 'Fintech & Web3 Pitching', href: '/mentors' },
      { label: 'Slide Storytelling & UX Leads', href: '/mentors' },
    ],
  },
  {
    title: 'Founder Resources',
    capsule: 'KNOWLEDGE',
    capsuleColor: 'text-amber-400 border-amber-500/30 bg-amber-950/60',
    links: [
      { label: 'Winning Pitch Deck Checklist', href: '/submissions/create' },
      { label: 'Demo Day Slide Frameworks', href: '/home' },
      { label: 'Hackathon 100-Pt Scoring Rubric', href: '/home' },
      { label: 'Executive Presentation Teardowns', href: '/pricing' },
      { label: 'Interactive Scatter Visualizer', href: '/' },
    ],
  },
  {
    title: 'Trust & Governance',
    capsule: 'SECURITY',
    capsuleColor: 'text-sky-400 border-sky-500/30 bg-sky-950/60',
    links: [
      { label: 'Confidentiality Guarantee', href: '/home' },
      { label: '256-Bit Data Encryption', href: '/home' },
      { label: 'Privacy Policy & Data Rights', href: '/home' },
      { label: 'Terms of Service', href: '/home' },
      { label: 'SOC-2 Aligned Review Protocols', href: '/home' },
    ],
  },
];

export function Footer9() {
  const { success, error: toastError } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toastError('Please enter a valid email address.');
      return;
    }
    setIsSubscribing(true);
    setTimeout(() => {
      success('Thank you for subscribing! You will receive weekly pitch intelligence.');
      setEmail('');
      setIsSubscribing(false);
    }, 600);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full bg-[#030712] text-slate-300 overflow-hidden border-t border-slate-800/80 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background Top Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-56 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.15),transparent)] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[300px] bg-indigo-600/10 blur-[160px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[400px] h-[250px] bg-violet-600/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Main Full-Width Container */}
      <div className="relative w-full px-6 sm:px-10 lg:px-16 xl:px-20 2xl:px-28 pt-16 sm:pt-20 lg:pt-24 pb-8 sm:pb-12">
        {/* Top Header Row: Brand Overview & Quick Shortcut Badges */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-12 border-b border-slate-800/80">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Brand Logo */}
            <NextLink href="/home" className="inline-flex items-center gap-3 group">
              <div className="h-11 px-3 py-1.5 rounded-2xl bg-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition duration-300">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.png"
                  alt="DeckFocus"
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div>
                <span className="font-extrabold text-2xl tracking-tight text-white block leading-tight">
                  DeckFocus
                </span>
                <span className="text-[11px] font-semibold text-indigo-400 block tracking-wider uppercase">
                  Pitch &amp; Presentation Intelligence
                </span>
              </div>
            </NextLink>

            <div className="hidden sm:block h-8 w-px bg-slate-800 mx-2" />

            <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
              Transforming raw slides and ideas into winning presentation narratives evaluated by veteran jury members.
            </p>
          </div>

          {/* Quick Action Badges */}
          <div className="flex flex-wrap items-center gap-2.5">
            <NextLink
              href="/submissions/create"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Submit Pitch Deck</span>
            </NextLink>

            <NextLink
              href="/mentors"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 transition"
            >
              <Award className="w-3.5 h-3.5 text-indigo-400" />
              <span>1:1 Pitch Mentors</span>
            </NextLink>

            <NextLink
              href="/pricing"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 transition"
            >
              <span>Pricing (₹0 / ₹11)</span>
            </NextLink>
          </div>
        </div>

        {/* Center Main Grid: Left Trust & Newsletter + Right 4-Column Maximal Sitemap */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 lg:gap-14 py-14 border-b border-slate-800/80">
          {/* LEFT 5 COLUMNS: Newsletter Card + Trust & Region Badges */}
          <div className="xl:col-span-5 flex flex-col justify-between space-y-8">
            {/* Newsletter Subscription Card */}
            <div className="p-7 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-[#070b14] border border-slate-800/90 shadow-2xl shadow-black/60 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-400">
                  <Mail className="w-4 h-4 text-indigo-400" />
                  <span>Weekly Pitch Teardowns</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  FREE ACCESS
                </span>
              </div>

              <div>
                <h4 className="text-base font-bold text-white tracking-tight">
                  Join 12,000+ founders receiving winning slide frameworks.
                </h4>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Real evaluation notes, pitch deck rubrics, and venture storytelling insights every Tuesday morning.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-center gap-2.5">
                <div className="relative flex-1 w-full">
                  <input
                    type="email"
                    required
                    placeholder="Enter your work email address..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-4 pr-3 py-3 bg-slate-950/90 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
                >
                  <span>{isSubscribing ? 'Joining...' : 'Subscribe'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

              <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Strict confidentiality guarantee. No spam ever.</span>
              </div>
            </div>

            {/* Trust & Performance Metrics Pill Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Evaluation SLA
                </span>
                <span className="text-sm font-extrabold text-white">&lt; 12 Hours</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Encryption
                </span>
                <span className="text-sm font-extrabold text-emerald-400">256-Bit SSL</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Global Jury
                </span>
                <span className="text-sm font-extrabold text-indigo-300">Vetted Mentors</span>
              </div>
            </div>
          </div>

          {/* RIGHT 7 COLUMNS: 4-Column Full-Width Sitemap */}
          <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-10">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-4">
                {/* Capsule Column Label */}
                <div>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest border ${col.capsuleColor}`}
                  >
                    {col.capsule}
                  </span>
                  <h3 className="text-xs font-bold text-slate-200 mt-2.5 tracking-tight">
                    {col.title}
                  </h3>
                </div>

                {/* Link List */}
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <NextLink
                        href={link.href}
                        className="text-xs text-slate-400 hover:text-white transition duration-200 inline-flex items-center gap-1.5 group"
                      >
                        <span className="group-hover:translate-x-1 transition duration-200">
                          {link.label}
                        </span>
                        {link.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-950/80 border border-indigo-500/40 text-indigo-300">
                            {link.badge}
                          </span>
                        )}
                      </NextLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Live Operational & Dark Social Strip */}
        <div className="py-8 flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-800/80">
          {/* Live System Status Pill with Regional Nodes */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-300 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>All Evaluation Engines Operational</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500 font-mono">
              <span>Nodes: IN-MUM-1</span>
              <span>•</span>
              <span>US-EAST-VA</span>
              <span>•</span>
              <span>EU-FRA-2</span>
            </div>
          </div>

          {/* Social Ecosystem Icons */}
          <div className="flex items-center gap-2.5">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter / X"
              className="w-10 h-10 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-white flex items-center justify-center transition duration-200 shadow-sm"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="w-10 h-10 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-white flex items-center justify-center transition duration-200 shadow-sm"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Discord"
              className="w-10 h-10 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-white flex items-center justify-center transition duration-200 shadow-sm"
            >
              <Discord className="w-4 h-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="w-10 h-10 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-white flex items-center justify-center transition duration-200 shadow-sm"
            >
              <Linkedin className="w-4 h-4" />
            </a>

            {/* Return to Top Button */}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              title="Return to top"
              className="w-10 h-10 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/30 text-indigo-300 hover:text-white flex items-center justify-center transition duration-200 ml-2"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Massive Edge-to-Edge Fluid Brand Wordmark (Spans 100% Width) */}
        <div className="pt-10 pb-4 text-center select-none pointer-events-none flex items-center justify-center w-full overflow-hidden">
          <span className="block text-[11.5vw] 2xl:text-[12.5vw] font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-b from-slate-600/70 via-slate-700/30 to-transparent whitespace-nowrap max-w-full">
            DECKFOCUS
          </span>
        </div>

        {/* Bottom Legal, Copyright & Meta Links */}
        <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-medium">
          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()} DeckFocus Technologies Inc. Built for founders, mentors &amp; presentation leaders.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <NextLink href="/home" className="hover:text-slate-200 transition">
              Privacy Policy
            </NextLink>
            <NextLink href="/home" className="hover:text-slate-200 transition">
              Terms of Service
            </NextLink>
            <NextLink href="/pricing" className="hover:text-slate-200 transition">
              Pricing Plans
            </NextLink>
            <NextLink href="/mentors" className="hover:text-slate-200 transition">
              Expert Mentors
            </NextLink>
            <NextLink href="/" className="hover:text-indigo-400 transition flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>Scatter Visualizer</span>
            </NextLink>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer9;
