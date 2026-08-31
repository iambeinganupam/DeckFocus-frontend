'use client';

import React from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PillNav, PillNavItem } from './PillNav';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { success } = useToast();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    success('Logged out successfully.');
    router.push('/login');
  };

  const navItems: PillNavItem[] = isAuthenticated && user
    ? [
        { label: 'Home', href: '/home' },
        { label: 'Pricing', href: '/pricing' },
        {
          label: user.role === 'ADMIN' ? 'Admin Portal' : 'Dashboard',
          href: user.role === 'ADMIN' ? '/admin' : '/dashboard',
        },
        {
          label: 'Logout',
          onClick: handleLogout,
        },
      ]
    : [
        { label: 'Home', href: '/home' },
        { label: 'Pricing', href: '/pricing' },
        { label: 'Login', href: '/login' },
        { label: 'Get Started', href: '/signup', isPrimary: true },
      ];

  return (
    <div className="fixed top-5 left-0 right-0 z-50 flex items-center justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto">
        <PillNav
          logo="/logo.png"
          logoAlt="DeckFocus Logo"
          items={navItems}
          baseColor="#090d16"
          pillColor="#131926"
          hoveredPillTextColor="#ffffff"
          pillTextColor="#94a3b8"
          pillGap="8px"
          pillPadX="20px"
          ease="power2.easeOut"
        />
      </div>
    </div>
  );
};


