'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AppSidebar2, SidebarNavItem } from '@/components/ui/app-sidebar-2';
import {
  LayoutDashboard,
  FileText,
  Inbox,
  PlusCircle,
  Clock,
  CheckCircle2,
  FileEdit,
  GraduationCap,
  Wallet,
  MessageSquare,
  Bell,
  Settings,
  CreditCard,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isSubmissionsActive =
    pathname === '/submissions' ||
    (pathname.startsWith('/submissions/') && pathname !== '/submissions/create');

  const navItems: SidebarNavItem[] = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      active: pathname === '/dashboard',
      flyout: {
        title: 'Dashboard',
        description: 'Overview of metrics, activity and quick actions',
        items: [
          {
            name: 'Dashboard Overview',
            href: '/dashboard',
            icon: LayoutDashboard,
            description: 'Metrics & recent submissions',
            active: pathname === '/dashboard',
          },
          {
            name: 'New Submission',
            href: '/submissions/create',
            icon: PlusCircle,
            description: 'Submit a new pitch deck for review',
            active: pathname === '/submissions/create',
          },
        ],
      },
    },
    {
      id: 'submissions',
      name: 'My Submissions',
      href: '/submissions',
      icon: FileText,
      active: isSubmissionsActive || pathname === '/submissions/create',
      flyout: {
        title: 'Submissions',
        description: 'Manage your pitch decks and evaluations',
        items: [
          {
            name: 'All Submissions',
            href: '/submissions',
            icon: FileText,
            description: 'View full submission list',
            active: pathname === '/submissions',
          },
          {
            name: 'Draft Submissions',
            href: '/submissions?status=DRAFT',
            icon: FileEdit,
            description: 'Incomplete or unsubmitted decks',
          },
          {
            name: 'Under Review',
            href: '/submissions?status=UNDER_REVIEW',
            icon: Clock,
            description: 'Actively in expert queue',
          },
          {
            name: 'Completed Reviews',
            href: '/submissions?status=REVIEW_COMPLETED',
            icon: CheckCircle2,
            description: 'Scores, remarks and reports',
          },
        ],
        footerAction: {
          label: 'New Submission',
          href: '/submissions/create',
          icon: PlusCircle,
        },
      },
    },
    {
      id: 'review-requests',
      name: 'Review Requests',
      href: '/review-requests',
      icon: Inbox,
      active: pathname === '/review-requests',
      flyout: {
        title: 'Review Requests',
        description: 'Evaluation orders & status tracking',
        items: [
          {
            name: 'Review Status & History',
            href: '/review-requests',
            icon: Inbox,
            description: 'Track ongoing review progress',
            active: pathname === '/review-requests',
          },
          {
            name: 'Request New Review',
            href: '/submissions/create',
            icon: PlusCircle,
            description: 'Submit deck for review',
          },
        ],
      },
    },
    {
      id: 'mentorship',
      name: 'Mentorship',
      href: '/mentors',
      icon: GraduationCap,
      active: pathname === '/mentors' || pathname === '/rehearsals' || pathname === '/mentorship',
      flyout: {
        title: '1:1 Mentorship',
        description: 'Pitch coaching & technical evaluation',
        items: [
          {
            name: 'Expert Mentors',
            href: '/mentors',
            icon: GraduationCap,
            description: 'Connect with pitch & tech evaluators',
            active: pathname === '/mentors',
          },
          {
            name: 'Pitch Rehearsals',
            href: '/rehearsals',
            icon: PlusCircle,
            description: 'Schedule a live deck review session',
            active: pathname === '/rehearsals',
          },
        ],
      },
    },
    {
      id: 'pricing',
      name: 'Plans & Pricing',
      href: '/pricing',
      icon: CreditCard,
      active: pathname === '/pricing',
      flyout: {
        title: 'Plans & Pricing',
        description: 'Starter (₹0), Pro (₹11), Premium (₹49)',
        items: [
          {
            name: 'View Pricing Plans',
            href: '/pricing',
            icon: CreditCard,
            description: 'Compare evaluation packages & upgrade',
            active: pathname === '/pricing',
          },
        ],
      },
    },
    {
      id: 'wallet',
      name: 'Wallet & Payments',
      href: '/review-requests',
      icon: Wallet,
      active: pathname === '/wallet',
      flyout: {
        title: 'Wallet & Billing',
        description: 'Prepaid balances & postpaid settlements',
        items: [
          {
            name: 'Payment History',
            href: '/review-requests',
            icon: Wallet,
            description: 'Invoices and completed review payments',
          },
        ],
      },
    },
    {
      id: 'messages',
      name: 'Messages',
      href: '/review-requests',
      icon: MessageSquare,
      active: pathname === '/messages',
      flyout: {
        title: 'Reviewer Communications',
        description: 'Direct feedback chat and clarifications',
        items: [
          {
            name: 'Review Notes & Remarks',
            href: '/review-requests',
            icon: MessageSquare,
            description: 'Questions from reviewers on your decks',
          },
        ],
      },
    },
    {
      id: 'notifications',
      name: 'Notifications',
      href: '/notifications',
      icon: Bell,
      active: pathname === '/notifications',
      flyout: {
        title: 'Notifications',
        description: 'Status updates and evaluation alerts',
        items: [
          {
            name: 'Recent Alerts',
            href: '/notifications',
            icon: Bell,
            description: 'Review status notifications & alerts',
            active: pathname === '/notifications',
          },
        ],
      },
    },
    {
      id: 'settings',
      name: 'Settings',
      href: '/account',
      icon: Settings,
      active: pathname === '/account' || pathname === '/settings',
      flyout: {
        title: 'Preferences',
        description: 'Account settings & team management',
        items: [
          {
            name: 'Account Overview',
            href: '/account',
            icon: Settings,
            description: 'Profile & security preferences',
            active: pathname === '/account',
          },
        ],
      },
    },
  ];

  return (
    <AppSidebar2
      brand={{
        name: 'DeckFocus',
        logoUrl: '/logo.png',
        href: '/dashboard',
      }}
      primaryAction={{
        label: 'New Submission',
        href: '/submissions/create',
        icon: PlusCircle,
        tooltip: 'Create New Submission',
      }}
      items={navItems}
      user={{
        name: user?.name,
        email: user?.email,
        role: 'USER',
      }}
      onLogout={logout}
      variant="indigo"
    />
  );
};
