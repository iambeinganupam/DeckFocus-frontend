'use client';

import React, { useState, useRef, useEffect } from 'react';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LucideIcon,
  LogOut,
  User as UserIcon,
  ChevronRight,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

export interface FlyoutItem {
  name: string;
  href: string;
  icon?: LucideIcon;
  badge?: string | number;
  description?: string;
  active?: boolean;
}

export interface SidebarNavFlyout {
  title: string;
  description?: string;
  items: FlyoutItem[];
  footerAction?: {
    label: string;
    href: string;
    icon?: LucideIcon;
  };
}

export interface SidebarNavItem {
  id: string;
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  active?: boolean;
  flyout?: SidebarNavFlyout;
}

export interface AppSidebar2Props {
  brand: {
    name: string;
    logoUrl?: string;
    href: string;
    subtitle?: string;
    icon?: LucideIcon;
  };
  primaryAction?: {
    label: string;
    href: string;
    icon: LucideIcon;
    tooltip?: string;
  };
  items: SidebarNavItem[];
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
  onLogout?: () => void;
  variant?: 'indigo' | 'violet';
}

export const AppSidebar2: React.FC<AppSidebar2Props> = ({
  brand,
  primaryAction,
  items,
  user,
  onLogout,
  variant = 'indigo',
}) => {
  const pathname = usePathname();
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [flyoutTop, setFlyoutTop] = useState<number | null>(null);
  const [profileHovered, setProfileHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const profileTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Styling accents based on variant
  const isViolet = variant === 'violet';
  const theme = {
    railBg: isViolet
      ? 'bg-slate-950 border-indigo-950/80'
      : 'bg-slate-900/95 border-slate-800/90',
    activeGlow: isViolet
      ? 'bg-violet-600/20 text-violet-300 border-violet-500/40 shadow-violet-500/10'
      : 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-indigo-500/10',
    activeIcon: isViolet ? 'text-violet-400' : 'text-indigo-400',
    hoverIcon: isViolet ? 'group-hover:text-violet-300' : 'group-hover:text-indigo-300',
    primaryBtn: isViolet
      ? 'from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 shadow-violet-600/25'
      : 'from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-600/25',
    tooltipBg: 'bg-slate-950/95 border-slate-800 text-slate-100 shadow-xl',
    flyoutBg: isViolet
      ? 'bg-slate-950/95 border-violet-950/70 shadow-2xl shadow-black/80'
      : 'bg-slate-900/95 border-slate-800/90 shadow-2xl shadow-black/80',
    badge: isViolet
      ? 'bg-violet-500/20 text-violet-300 border-violet-500/30'
      : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    userAvatarBg: isViolet
      ? 'bg-violet-950 border-violet-500/40 text-violet-300'
      : 'bg-indigo-950 border-indigo-500/40 text-indigo-300',
  };

  const handleMouseEnterItem = (id: string, e: React.MouseEvent<HTMLElement>) => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    
    // Dynamically calculate the vertical position aligned to the hovered button
    const rect = e.currentTarget.getBoundingClientRect();
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
    const estimatedFlyoutHeight = 260;

    let targetTop = rect.top - 6;
    // Keep flyout within screen boundaries
    if (targetTop + estimatedFlyoutHeight > viewportHeight - 16) {
      targetTop = Math.max(16, viewportHeight - estimatedFlyoutHeight - 16);
    }
    targetTop = Math.max(16, targetTop);

    setFlyoutTop(targetTop);
    setHoveredItemId(id);
  };

  const handleMouseLeaveItem = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setHoveredItemId(null);
    }, 180);
  };

  const handleMouseEnterProfile = () => {
    if (profileTimeoutRef.current) clearTimeout(profileTimeoutRef.current);
    setProfileHovered(true);
  };

  const handleMouseLeaveProfile = () => {
    profileTimeoutRef.current = setTimeout(() => {
      setProfileHovered(false);
    }, 180);
  };

  const activeHoveredItem = items.find((item) => item.id === hoveredItemId);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    setHoveredItemId(null);
    setProfileHovered(false);
  }, [pathname]);

  return (
    <>
      {/* ------------------- Mobile Header ------------------- */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 bg-slate-950 border-b border-slate-800">
        <NextLink href={brand.href} className="flex items-center gap-2.5">
          <div className="h-8 px-2 py-0.5 rounded-lg bg-white flex items-center justify-center shadow-sm">
            {brand.logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="h-6 w-auto object-contain"
              />
            ) : brand.icon ? (
              <brand.icon className="w-5 h-5 text-indigo-600" />
            ) : (
              <Sparkles className="w-4 h-4 text-indigo-600" />
            )}
          </div>
          <span className="font-bold text-white tracking-tight">{brand.name}</span>
          {brand.subtitle && (
            <span className={`text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded ${theme.badge}`}>
              {brand.subtitle}
            </span>
          )}
        </NextLink>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* ------------------- Mobile Drawer ------------------- */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-slate-950 border-r border-slate-800 flex flex-col justify-between md:hidden shadow-2xl"
            >
              <div>
                {/* Header */}
                <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
                  <NextLink href={brand.href} className="flex items-center gap-2.5">
                    <div className="h-8 px-2 py-0.5 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      {brand.logoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={brand.logoUrl}
                          alt={brand.name}
                          className="h-6 w-auto object-contain"
                        />
                      ) : (
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                      )}
                    </div>
                    <div>
                      <span className="font-bold text-white tracking-tight block text-sm">
                        {brand.name}
                      </span>
                      {brand.subtitle && (
                        <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">
                          {brand.subtitle}
                        </span>
                      )}
                    </div>
                  </NextLink>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Primary Action Button if any */}
                {primaryAction && (
                  <div className="p-4 border-b border-slate-800/60">
                    <NextLink
                      href={primaryAction.href}
                      onClick={() => setMobileOpen(false)}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r ${theme.primaryBtn} text-white shadow-lg transition duration-200`}
                    >
                      <primaryAction.icon className="w-4 h-4" />
                      <span>{primaryAction.label}</span>
                    </NextLink>
                  </div>
                )}

                {/* Nav Items */}
                <nav className="p-3 space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.id} className="space-y-1">
                        <NextLink
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            item.active
                              ? `${theme.activeGlow} font-semibold border`
                              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className={`w-5 h-5 ${item.active ? theme.activeIcon : 'text-slate-400'}`} />
                            <span>{item.name}</span>
                          </div>
                          {item.badge !== undefined && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.badge}`}>
                              {item.badge}
                            </span>
                          )}
                        </NextLink>

                        {/* Mobile Submenu links */}
                        {item.flyout && item.flyout.items.length > 0 && (
                          <div className="pl-9 pr-2 py-1 space-y-1 border-l border-slate-800 ml-4">
                            {item.flyout.items.map((sub) => (
                              <NextLink
                                key={sub.name}
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className={`block px-2.5 py-1.5 rounded-lg text-xs transition ${
                                  sub.active
                                    ? 'text-indigo-400 font-semibold bg-slate-900'
                                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                                }`}
                              >
                                {sub.name}
                              </NextLink>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>
              </div>

              {/* Mobile Profile footer */}
              <div className="p-4 border-t border-slate-800 bg-slate-950/80">
                <div className="flex items-center gap-3 mb-3 px-1">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${theme.userAvatarBg}`}>
                    {user?.name?.charAt(0)?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>
                {onLogout && (
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-950/30 border border-transparent hover:border-rose-900/40 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ------------------- Desktop Icon Rail Sidebar ------------------- */}
      <aside className="hidden md:flex flex-col justify-between w-[72px] shrink-0 h-screen sticky top-0 z-40 border-r backdrop-blur-xl transition-all select-none">
        <div className={`h-full flex flex-col justify-between ${theme.railBg} relative`}>
          <div>
            {/* Top Brand Logo Icon */}
            <div className="h-16 flex items-center justify-center border-b border-slate-800/80 relative group">
              <NextLink
                href={brand.href}
                className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1 shadow-md hover:scale-105 transition-transform"
              >
                {brand.logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="h-7 w-auto object-contain"
                  />
                ) : brand.icon ? (
                  <brand.icon className="w-5 h-5 text-indigo-600" />
                ) : (
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                )}
              </NextLink>

              {/* Tooltip for Brand Logo */}
              <div className="absolute left-[78px] top-1/2 -translate-y-1/2 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0">
                <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border shadow-xl ${theme.tooltipBg}`}>
                  {brand.name} {brand.subtitle ? `(${brand.subtitle})` : ''}
                </div>
              </div>
            </div>

            {/* Primary Action Button (e.g. + New Submission) */}
            {primaryAction && (
              <div className="p-3 flex justify-center border-b border-slate-800/40 relative group">
                <NextLink
                  href={primaryAction.href}
                  className={`w-11 h-11 rounded-xl bg-gradient-to-r ${theme.primaryBtn} flex items-center justify-center text-white shadow-lg hover:scale-105 active:scale-95 transition-all`}
                >
                  <primaryAction.icon className="w-5 h-5" />
                </NextLink>

                {/* Action Tooltip */}
                <div className="absolute left-[78px] top-1/2 -translate-y-1/2 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0">
                  <div className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border shadow-xl ${theme.tooltipBg}`}>
                    {primaryAction.tooltip || primaryAction.label}
                  </div>
                </div>
              </div>
            )}

            {/* Main Navigation Rail Items */}
            <nav className="p-2.5 space-y-2 mt-2 flex flex-col items-center">
              {items.map((item) => {
                const Icon = item.icon;
                const isItemActive = !!item.active;
                const isHovered = hoveredItemId === item.id;

                return (
                  <div
                    key={item.id}
                    className="relative flex items-center justify-center w-full"
                    onMouseEnter={(e) => handleMouseEnterItem(item.id, e)}
                    onMouseLeave={handleMouseLeaveItem}
                  >
                    <NextLink
                      href={item.href}
                      className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 group ${
                        isItemActive
                          ? `${theme.activeGlow} font-semibold border shadow-md`
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 border border-transparent'
                      }`}
                    >
                      {/* Active indicator bar */}
                      {isItemActive && (
                        <motion.div
                          layoutId="activeRailIndicator"
                          className={`absolute -left-2.5 top-1.5 bottom-1.5 w-1 rounded-r-full ${
                            isViolet ? 'bg-violet-500' : 'bg-indigo-500'
                          }`}
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}

                      <Icon
                        className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                          isItemActive ? theme.activeIcon : 'text-slate-400 ' + theme.hoverIcon
                        }`}
                      />

                      {/* Notification / Count Badge */}
                      {item.badge !== undefined && (
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                          {item.badge}
                        </span>
                      )}
                    </NextLink>

                    {/* Tooltip (only when NO flyout is open or if item has no flyout) */}
                    {isHovered && (!item.flyout || item.flyout.items.length === 0) && (
                      <motion.div
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-[68px] z-50 pointer-events-none"
                      >
                        <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border shadow-xl ${theme.tooltipBg}`}>
                          {item.name}
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* User Profile Trigger at Bottom */}
          <div
            className="p-3 border-t border-slate-800/80 flex flex-col items-center relative"
            onMouseEnter={handleMouseEnterProfile}
            onMouseLeave={handleMouseLeaveProfile}
          >
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center text-xs font-bold border cursor-pointer hover:ring-2 ${
                isViolet ? 'hover:ring-violet-500/40' : 'hover:ring-indigo-500/40'
              } transition-all ${theme.userAvatarBg}`}
            >
              {user?.name?.charAt(0)?.toUpperCase() || <UserIcon className="w-4 h-4" />}
            </div>

            {/* Profile Hover Popover Card */}
            <AnimatePresence>
              {profileHovered && (
                <motion.div
                  initial={{ opacity: 0, x: -10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -10, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className={`absolute left-[76px] bottom-3 w-64 rounded-2xl border p-4 z-50 backdrop-blur-xl ${theme.flyoutBg}`}
                  onMouseEnter={handleMouseEnterProfile}
                  onMouseLeave={handleMouseLeaveProfile}
                >
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-800/70">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 ${theme.userAvatarBg}`}>
                      {user?.name?.charAt(0)?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-white truncate">
                          {user?.name || 'User'}
                        </p>
                        {user?.role && (
                          <span className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded border ${theme.badge}`}>
                            {user.role}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">{user?.email || ''}</p>
                    </div>
                  </div>

                  {onLogout && (
                    <button
                      onClick={onLogout}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-rose-200 hover:bg-rose-950/40 border border-transparent hover:border-rose-800/40 transition"
                    >
                      <div className="flex items-center gap-2">
                        <LogOut className="w-4 h-4 text-rose-400" />
                        <span>Sign Out</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ------------------- Floating Hover Flyout Submenu Panel (Aligned to Button) ------------------- */}
        <AnimatePresence>
          {activeHoveredItem && activeHoveredItem.flyout && activeHoveredItem.flyout.items.length > 0 && (
            <motion.div
              style={{
                top: flyoutTop !== null ? `${flyoutTop}px` : '1rem',
              }}
              initial={{ opacity: 0, x: -8, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -8, scale: 0.98 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className={`fixed left-[76px] w-72 rounded-2xl border p-4 z-50 backdrop-blur-2xl ${theme.flyoutBg}`}
              onMouseEnter={() => {
                if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
              }}
              onMouseLeave={handleMouseLeaveItem}
            >
              {/* Invisible hover bridge connecting sidebar rail to flyout */}
              <div className="absolute -left-3 top-0 bottom-0 w-3 bg-transparent pointer-events-auto" />

              {/* Flyout Header */}
              <div className="mb-3 pb-2.5 border-b border-slate-800/80">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                    <activeHoveredItem.icon className={`w-4 h-4 ${theme.activeIcon}`} />
                    <span>{activeHoveredItem.flyout.title}</span>
                  </h3>
                  {activeHoveredItem.badge !== undefined && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.badge}`}>
                      {activeHoveredItem.badge}
                    </span>
                  )}
                </div>
                {activeHoveredItem.flyout.description && (
                  <p className="text-xs text-slate-400 mt-1">
                    {activeHoveredItem.flyout.description}
                  </p>
                )}
              </div>

              {/* Flyout Submenu Links */}
              <div className="space-y-1">
                {activeHoveredItem.flyout.items.map((sub) => {
                  const SubIcon = sub.icon;
                  return (
                    <NextLink
                      key={sub.name}
                      href={sub.href}
                      className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        sub.active
                          ? `${theme.activeGlow} font-semibold border`
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {SubIcon && (
                          <SubIcon className={`w-4 h-4 shrink-0 ${sub.active ? theme.activeIcon : 'text-slate-400 group-hover:text-slate-200'}`} />
                        )}
                        <div className="truncate">
                          <span className="block truncate">{sub.name}</span>
                          {sub.description && (
                            <span className="block text-[10px] text-slate-500 truncate group-hover:text-slate-400">
                              {sub.description}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        {sub.badge !== undefined && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${theme.badge}`}>
                            {sub.badge}
                          </span>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </NextLink>
                  );
                })}
              </div>

              {/* Flyout Footer Action if any */}
              {activeHoveredItem.flyout.footerAction && (
                <div className="mt-3 pt-2.5 border-t border-slate-800/70">
                  <NextLink
                    href={activeHoveredItem.flyout.footerAction.href}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r ${theme.primaryBtn} text-white shadow-md hover:scale-[1.02] transition duration-200`}
                  >
                    {activeHoveredItem.flyout.footerAction.icon && (
                      <activeHoveredItem.flyout.footerAction.icon className="w-3.5 h-3.5" />
                    )}
                    <span>{activeHoveredItem.flyout.footerAction.label}</span>
                  </NextLink>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </>
  );
};
