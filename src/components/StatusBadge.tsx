'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  Send,
  Eye,
  XCircle,
} from 'lucide-react';
import { SubmissionStatus, ReviewRequestStatus } from '@/types';

interface StatusBadgeProps {
  status: SubmissionStatus | ReviewRequestStatus | string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
}) => {
  const normalized = status ? status.toUpperCase() : 'UNKNOWN';

  let config = {
    label: normalized.replace(/_/g, ' '),
    bg: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    icon: <Clock className="w-3.5 h-3.5" />,
    dot: 'bg-slate-400',
  };

  switch (normalized) {
    case 'DRAFT':
      config = {
        label: 'Draft',
        bg: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
        icon: <FileEdit className="w-3.5 h-3.5 text-slate-400" />,
        dot: 'bg-slate-400',
      };
      break;
    case 'SUBMITTED':
      config = {
        label: 'Submitted',
        bg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
        icon: <Send className="w-3.5 h-3.5 text-sky-400" />,
        dot: 'bg-sky-400',
      };
      break;
    case 'UNDER_REVIEW':
    case 'PENDING':
      config = {
        label: normalized === 'PENDING' ? 'Pending' : 'Under Review',
        bg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        icon: <Eye className="w-3.5 h-3.5 text-amber-400 animate-pulse" />,
        dot: 'bg-amber-400',
      };
      break;
    case 'REVIEW_COMPLETED':
    case 'ACCEPTED':
      config = {
        label: normalized === 'ACCEPTED' ? 'Accepted' : 'Completed',
        bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />,
        dot: 'bg-emerald-400',
      };
      break;
    case 'REJECTED':
      config = {
        label: 'Rejected',
        bg: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
        icon: <XCircle className="w-3.5 h-3.5 text-rose-400" />,
        dot: 'bg-rose-400',
      };
      break;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-medium',
  };

  return (
    <motion.span
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center rounded-full border shadow-sm backdrop-blur-sm ${config.bg} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.icon}
      <span>{config.label}</span>
    </motion.span>
  );
};
