'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AppSidebar2, SidebarNavItem } from '@/components/ui/app-sidebar-2';
import {
  LayoutDashboard,
  Layers,
  Clock,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Users,
  UserCheck,
} from 'lucide-react';

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isSubmissionsActive =
    pathname === '/admin/submissions' ||
    pathname.startsWith('/admin/submissions/');

  const isMentorsActive =
    pathname === '/admin/mentors' ||
    pathname.startsWith('/admin/mentors/');

  const navItems: SidebarNavItem[] = [
    {
      id: 'admin-dashboard',
      name: 'Admin Dashboard',
      href: '/admin',
      icon: LayoutDashboard,
      active: pathname === '/admin',
      flyout: {
        title: 'Admin Portal',
        description: 'System overview and evaluation queue analytics',
        items: [
          {
            name: 'Analytics Dashboard',
            href: '/admin',
            icon: LayoutDashboard,
            description: 'Queue throughput & system statistics',
            active: pathname === '/admin',
          },
          {
            name: 'Review Pipeline',
            href: '/admin/submissions',
            icon: Layers,
            description: 'Incoming submissions ready for evaluation',
            active: isSubmissionsActive,
          },
        ],
      },
    },
    {
      id: 'admin-mentors',
      name: 'Mentors & Assignments',
      href: '/admin/mentors',
      icon: GraduationCap,
      active: isMentorsActive,
      flyout: {
        title: 'Mentor Management Center',
        description: 'Assign mentors, approve user requests & manage directory',
        items: [
          {
            name: 'Assign & Review Requests',
            href: '/admin/mentors?tab=requests',
            icon: UserCheck,
            description: 'Approve & assign mentors to user submissions',
            active: isMentorsActive,
          },
          {
            name: 'Mentor Directory',
            href: '/admin/mentors?tab=directory',
            icon: Users,
            description: 'Add, edit, and toggle mentor profiles',
          },
        ],
      },
    },
    {
      id: 'admin-submissions',
      name: 'All Submissions',
      href: '/admin/submissions',
      icon: Layers,
      active: isSubmissionsActive,
      flyout: {
        title: 'Submissions Queue',
        description: 'Evaluation queue and review lifecycle management',
        items: [
          {
            name: 'All Submissions',
            href: '/admin/submissions',
            icon: Layers,
            description: 'View complete database submissions',
            active: pathname === '/admin/submissions',
          },
          {
            name: 'Under Review',
            href: '/admin/submissions?status=UNDER_REVIEW',
            icon: Clock,
            description: 'Submissions awaiting evaluation completion',
          },
          {
            name: 'Completed Reviews',
            href: '/admin/submissions?status=REVIEW_COMPLETED',
            icon: CheckCircle2,
            description: 'Finalized reviews with rubrics & feedback',
          },
          {
            name: 'Draft Decks',
            href: '/admin/submissions?status=DRAFT',
            icon: FileCheck2,
            description: 'Unsubmitted candidate decks',
          },
        ],
      },
    },
  ];

  return (
    <AppSidebar2
      brand={{
        name: 'DeckFocus',
        subtitle: 'Admin',
        logoUrl: '/logo.png',
        href: '/admin',
      }}
      items={navItems}
      user={{
        name: user?.name || 'Administrator',
        email: user?.email,
        role: 'ADMIN',
      }}
      onLogout={logout}
      variant="violet"
    />
  );
};
