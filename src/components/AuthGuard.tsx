'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { UserRole } from '@/types';

interface AuthGuardProps {
  children: React.ReactNode;
  requireRole?: UserRole;
  redirectIfAuthenticated?: boolean;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requireRole,
  redirectIfAuthenticated = false,
}) => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (redirectIfAuthenticated && isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        router.replace('/admin');
      } else {
        router.replace('/dashboard');
      }
      return;
    }

    if (!redirectIfAuthenticated) {
      if (!isAuthenticated || !user) {
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        return;
      }

      if (requireRole && user.role !== requireRole) {
        if (requireRole === 'ADMIN') {
          router.replace('/dashboard');
        } else {
          router.replace('/admin');
        }
      }
    }
  }, [
    user,
    isLoading,
    isAuthenticated,
    requireRole,
    redirectIfAuthenticated,
    router,
    pathname,
  ]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        >
          <Loader2 className="w-10 h-10 text-indigo-500" />
        </motion.div>
        <p className="mt-4 text-sm text-slate-400 font-medium tracking-wide">
          Verifying session...
        </p>
      </div>
    );
  }

  if (redirectIfAuthenticated && isAuthenticated) {
    return null;
  }

  if (!redirectIfAuthenticated && (!isAuthenticated || (requireRole && user?.role !== requireRole))) {
    return null;
  }

  return <>{children}</>;
};
