'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { motion } from 'framer-motion';
import {
  UploadCloud,
  Layers,
  CreditCard,
  Award,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';

interface WorkflowStep {
  step: string;
  semantic: string;
  label: string;
  title: string;
  description: string;
  bottomLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeClass: string;
  iconContainerClass: string;
  cardBorderHover: string;
  watermarkColor: string;
  statusDotClass: string;
  accentGlow: string;
  desktopTranslateY: string; // e.g. lg:translate-y-[135px]
  isFinal?: boolean;
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    semantic: 'START',
    label: 'START HERE',
    title: 'Submit Your Project',
    description:
      'Upload your presentation deck (PPT/PDF) along with your project overview, objectives, and key context.',
    bottomLabel: 'PROJECT SUBMITTED',
    icon: UploadCloud,
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    iconContainerClass: 'from-blue-600/30 to-indigo-600/30 text-indigo-300 border-indigo-500/40',
    cardBorderHover: 'hover:border-indigo-400/80 hover:shadow-indigo-500/20',
    watermarkColor: 'text-indigo-950/50 group-hover:text-indigo-900/40',
    statusDotClass: 'bg-indigo-400 shadow-[0_0_8px_#818cf8]',
    accentGlow: 'rgba(99, 102, 241, 0.4)',
    desktopTranslateY: 'lg:translate-y-[135px]',
  },
  {
    step: '02',
    semantic: 'REVIEW',
    label: 'STEP 02',
    title: 'Admin Review Request',
    description:
      'Our review team evaluates your deck and prepares a customized review scope with clear, transparent pricing.',
    bottomLabel: 'REVIEW SCOPE CREATED',
    icon: Layers,
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    iconContainerClass: 'from-purple-600/30 to-violet-600/30 text-purple-300 border-purple-500/40',
    cardBorderHover: 'hover:border-purple-400/80 hover:shadow-purple-500/20',
    watermarkColor: 'text-purple-950/50 group-hover:text-purple-900/40',
    statusDotClass: 'bg-purple-400 shadow-[0_0_8px_#c084fc]',
    accentGlow: 'rgba(168, 85, 247, 0.4)',
    desktopTranslateY: 'lg:translate-y-[90px]',
  },
  {
    step: '03',
    semantic: 'CONFIRM',
    label: 'STEP 03',
    title: 'Choose Payment Option',
    description:
      'Review the scope and pricing, then securely confirm your review using a flexible payment option.',
    bottomLabel: 'READY TO REVIEW',
    icon: CreditCard,
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconContainerClass: 'from-amber-600/30 to-orange-600/30 text-amber-300 border-amber-500/40',
    cardBorderHover: 'hover:border-amber-400/80 hover:shadow-amber-500/20',
    watermarkColor: 'text-amber-950/40 group-hover:text-amber-900/30',
    statusDotClass: 'bg-amber-400 shadow-[0_0_8px_#fbbf24]',
    accentGlow: 'rgba(245, 158, 11, 0.4)',
    desktopTranslateY: 'lg:translate-y-[45px]',
  },
  {
    step: '04',
    semantic: 'IMPROVE',
    label: 'FINAL STEP',
    title: 'Get Actionable Feedback',
    description:
      'Receive detailed ratings, strategic annotations, improvement recommendations, and clear next steps.',
    bottomLabel: 'DECKFOCUS COMPLETE',
    icon: Award,
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
    iconContainerClass: 'from-emerald-600/30 to-teal-600/30 text-emerald-300 border-emerald-500/50',
    cardBorderHover: 'hover:border-emerald-400/90 hover:shadow-emerald-500/30',
    watermarkColor: 'text-emerald-950/50 group-hover:text-emerald-900/40',
    statusDotClass: 'bg-emerald-400 shadow-[0_0_10px_#34d399]',
    accentGlow: 'rgba(16, 185, 129, 0.5)',
    desktopTranslateY: 'lg:translate-y-0',
    isFinal: true,
  },
];

export const AscendingWorkflow: React.FC = () => {
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);

  return (
    <section className="min-h-screen relative flex flex-col justify-center py-20 lg:py-28 px-4 sm:px-6 lg:px-8 bg-slate-950 overflow-hidden border-y border-slate-800/80 select-none">
      {/* Background Radial Glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_40%,rgba(99,102,241,0.12),rgba(0,0,0,0))] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[350px] bg-indigo-600/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[300px] bg-emerald-600/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full relative z-10 my-auto flex flex-col">
        {/* Top Header Section */}
        <div className="text-center max-w-4xl mx-auto mb-12 lg:mb-16">
          {/* Eyebrow Process Capsule */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 shadow-inner mb-4 backdrop-blur-md"
          >
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
              <span>HOW IT WORKS</span>
            </span>
            <span className="text-slate-600 text-xs">•</span>
            <span className="text-[11px] font-mono font-semibold text-slate-300 tracking-wider">
              01 / START → 02 / REVIEW → 03 / CONFIRM → 04 / IMPROVE
            </span>
          </motion.div>

          {/* Large Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black text-white tracking-tight leading-[1.15]"
          >
            From your first upload to a deck that’s{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-emerald-300 bg-clip-text text-transparent">
              ready to win.
            </span>
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-slate-400 mt-4 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            A transparent four-step review process designed to turn your presentation into a stronger,
            sharper story.
          </motion.p>
        </div>

        {/* ------------------- DESKTOP ASCENDING STAIRCASE LADDER (lg+) ------------------- */}
        <div className="hidden lg:block relative mt-6 mb-10 pt-4 pb-36">
          {/* Prominent Ascending Connector Line (Between and Across Cards) */}
          <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none z-20">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 1100 480"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="vibrantLadderGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="33%" stopColor="#a855f7" />
                  <stop offset="66%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>

                <linearGradient id="beamGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#a855f7" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.6" />
                </linearGradient>

                <filter id="neonLadderGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="8" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 1. Broad Neon Ambient Beam */}
              <path
                d="M 137 395 C 275 395, 275 330, 412 330 C 550 330, 550 265, 687 265 C 825 265, 825 200, 962 200"
                fill="none"
                stroke="url(#beamGradient)"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.3"
              />

              {/* 2. Dotted Motion Guide Line */}
              <path
                d="M 137 395 C 275 395, 275 330, 412 330 C 550 330, 550 265, 687 265 C 825 265, 825 200, 962 200"
                fill="none"
                stroke="#64748b"
                strokeWidth="2"
                strokeDasharray="6 8"
                opacity="0.6"
              />

              {/* 3. Solid Bright Glowing Ascending Ladder Cable */}
              <motion.path
                d="M 137 395 C 275 395, 275 330, 412 330 C 550 330, 550 265, 687 265 C 825 265, 825 200, 962 200"
                fill="none"
                stroke="url(#vibrantLadderGradient)"
                strokeWidth="4"
                filter="url(#neonLadderGlow)"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              />

              {/* 4. Glowing Milestone Anchor Nodes */}
              {[
                { cx: 137, cy: 395, color: '#6366f1', step: '01' },
                { cx: 412, cy: 330, color: '#a855f7', step: '02' },
                { cx: 687, cy: 265, color: '#f59e0b', step: '03' },
                { cx: 962, cy: 200, color: '#10b981', step: '04', isSummit: true },
              ].map((node) => (
                <g key={node.step}>
                  {/* Outer pulse aura for summit */}
                  {node.isSummit && (
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r="22"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                      opacity="0.5"
                      className="animate-ping"
                    />
                  )}

                  {/* Node Outer Ring */}
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="10"
                    fill="#020617"
                    stroke={node.color}
                    strokeWidth="3.5"
                    className="drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
                  />

                  {/* Node Core Light */}
                  <circle cx={node.cx} cy={node.cy} r="4" fill="#ffffff" />
                </g>
              ))}

              {/* 5. Ascending Direction Arrows between columns */}
              {[
                { x: 275, y: 362, color: '#818cf8', label: 'STEP 1 → 2' },
                { x: 550, y: 297, color: '#c084fc', label: 'STEP 2 → 3' },
                { x: 825, y: 232, color: '#34d399', label: 'STEP 3 → 4' },
              ].map((arrow, i) => (
                <g key={i}>
                  <circle cx={arrow.x} cy={arrow.y} r="14" fill="#0f172a" stroke={arrow.color} strokeWidth="1.5" />
                  <path
                    d={`M ${arrow.x - 4} ${arrow.y + 4} L ${arrow.x + 4} ${arrow.y - 4} M ${arrow.x} ${arrow.y - 4} L ${arrow.x + 4} ${arrow.y - 4} L ${arrow.x + 4} ${arrow.y}`}
                    stroke={arrow.color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* 4 Ascending Cards Grid */}
          <div className="grid grid-cols-4 gap-6 items-end relative z-10">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.15, ease: 'easeOut' }}
                  onMouseEnter={() => setHoveredStep(item.step)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className={`relative flex flex-col justify-between p-7 rounded-3xl bg-slate-900/90 backdrop-blur-2xl border border-slate-800/90 ${item.cardBorderHover} transition-all duration-300 group shadow-2xl shadow-black/50 min-h-[310px] select-none hover:-translate-y-2.5 ${item.desktopTranslateY} ${
                    item.isFinal ? 'ring-2 ring-emerald-500/40 shadow-emerald-950/30' : ''
                  }`}
                >
                  {/* Embedded Giant Low-Opacity Number Watermark */}
                  <span
                    className={`absolute right-4 bottom-2 text-8xl font-black tracking-tighter leading-none pointer-events-none select-none transition-colors duration-300 ${item.watermarkColor}`}
                  >
                    {item.step}
                  </span>

                  {/* Summit Badge for Step 4 */}
                  {item.isFinal && (
                    <div className="absolute -top-3.5 left-6">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>SUMMIT REACHED</span>
                      </span>
                    </div>
                  )}

                  {/* TOP ROW: Icon + Step Tag */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5 relative z-10">
                      {/* Icon */}
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.iconContainerClass} flex items-center justify-center border shadow-inner group-hover:scale-110 transition duration-300`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>

                      {/* Step Tag */}
                      <div className="flex flex-col items-end">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border ${item.badgeClass}`}
                        >
                          {item.label}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400 font-bold tracking-widest mt-1">
                          {item.step} / {item.semantic}
                        </span>
                      </div>
                    </div>

                    {/* CENTER: Title */}
                    <h3 className="text-lg font-extrabold text-white tracking-tight mb-2.5 relative z-10 group-hover:text-indigo-200 transition">
                      {item.title}
                    </h3>

                    {/* DESCRIPTION */}
                    <p className="text-xs text-slate-400 leading-relaxed relative z-10 group-hover:text-slate-300 transition">
                      {item.description}
                    </p>
                  </div>

                  {/* BOTTOM: Status Label Microcopy */}
                  <div className="pt-4 mt-6 border-t border-slate-800/80 flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.statusDotClass}`} />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300 group-hover:text-white transition">
                        {item.bottomLabel}
                      </span>
                    </div>

                    {item.isFinal ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition duration-200" />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ------------------- MOBILE & TABLET VERTICAL TIMELINE (< lg) ------------------- */}
        <div className="lg:hidden relative mt-6 mb-10 space-y-6">
          {/* Vertical Glowing Path Line on Left */}
          <div className="absolute left-6 top-8 bottom-8 w-1 bg-gradient-to-b from-indigo-500 via-purple-500 to-emerald-500 rounded-full shadow-[0_0_12px_rgba(99,102,241,0.5)]" />

          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="relative pl-14"
              >
                {/* Timeline Step Node Circle */}
                <div className="absolute left-4 top-6 -translate-x-1/2 w-7 h-7 rounded-full bg-slate-950 border-2 border-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.statusDotClass}`} />
                </div>

                {/* Card Container */}
                <div
                  className={`p-6 rounded-2xl bg-slate-900/90 backdrop-blur-2xl border border-slate-800 ${item.cardBorderHover} relative overflow-hidden shadow-xl shadow-black/40`}
                >
                  {/* Watermark Number */}
                  <span
                    className={`absolute right-3 bottom-1 text-7xl font-black tracking-tighter leading-none pointer-events-none select-none ${item.watermarkColor}`}
                  >
                    {item.step}
                  </span>

                  {/* Header */}
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.iconContainerClass} flex items-center justify-center border`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${item.badgeClass}`}
                    >
                      {item.label}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-extrabold text-white tracking-tight mb-2 relative z-10">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed relative z-10">
                    {item.description}
                  </p>

                  {/* Microcopy footer */}
                  <div className="pt-3 mt-4 border-t border-slate-800/80 flex items-center justify-between relative z-10">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      {item.bottomLabel}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 font-bold">
                      {item.step} / 04
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ------------------- FINAL COMPLETION CTA (Summit Destination) ------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-6 lg:mt-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900/90 via-indigo-950/40 to-slate-900/90 border border-indigo-500/30 backdrop-blur-2xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>READY TO LEVEL UP YOUR DECK?</span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Get expert feedback before your next high-stakes pitch.
            </h4>
            <p className="text-xs text-slate-400">
              Direct review by experienced hackathon jury members and presentation strategists.
            </p>
          </div>

          <NextLink
            href="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-600/30 hover:scale-[1.03] active:scale-[0.98] transition duration-200 shrink-0"
          >
            <span>Submit Your Deck</span>
            <ArrowRight className="w-4 h-4" />
          </NextLink>
        </motion.div>
      </div>
    </section>
  );
};

export default AscendingWorkflow;
