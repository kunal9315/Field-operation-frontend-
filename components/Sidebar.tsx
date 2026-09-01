'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  LifeBuoy,
  Building2,
  Wrench,
  ShieldCheck,
  Activity,
  ChevronRight,
  X,
  UserCircle,
} from 'lucide-react';
import LogoutButton from './LogoutButton';
import ThemeToggle from './ThemeToggle';
import { getStoredUser, StoredUser } from '@/lib/auth';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  section?: 'operations' | 'management';
}

const mainNavItems: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    section: 'operations',
  },
  {
    name: 'Work Orders',
    href: '/work-orders',
    icon: ClipboardList,
    section: 'operations',
  },
  {
    name: 'Service Requests',
    href: '/service-requests',
    icon: LifeBuoy,
    section: 'operations',
  },
  {
    name: 'Customers',
    href: '/customers',
    icon: Building2,
    section: 'operations',
  },
  {
    name: 'Technicians',
    href: '/technicians',
    icon: Wrench,
    section: 'operations',
  },
  {
    name: 'Team & Users',
    href: '/users',
    icon: ShieldCheck,
    section: 'management',
  },
  {
    name: 'My Profile',
    href: '/profile',
    icon: UserCircle,
    section: 'management',
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

export default function Sidebar({
  isOpen = false,
  onClose,
  className = '',
}: SidebarProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    setUser(getStoredUser());

    const handleAuthChange = () => {
      setUser(getStoredUser());
    };

    window.addEventListener('auth:changed', handleAuthChange);
    return () => {
      window.removeEventListener('auth:changed', handleAuthChange);
    };
  }, []);

  const getInitials = (userObj: StoredUser | null) => {
    if (!userObj) return 'AD';
    if (userObj.firstName && userObj.lastName) {
      return `${userObj.firstName[0]}${userObj.lastName[0]}`.toUpperCase();
    }
    if (userObj.firstName) return userObj.firstName.substring(0, 2).toUpperCase();
    if (userObj.email) return userObj.email.substring(0, 2).toUpperCase();
    return 'OP';
  };

  const getPrimaryRole = (userObj: StoredUser | null) => {
    if (!userObj) return 'ADMIN';
    if (Array.isArray(userObj.roles) && userObj.roles.length > 0) {
      const first = userObj.roles[0];
      if (typeof first === 'string') return first;
      if (typeof first === 'object' && first?.role?.type) return first.role.type;
      if (typeof first === 'object' && first?.role?.name) return first.role.name;
    }
    return 'ADMIN';
  };

  const isLinkActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container - FIXED / STICKY to viewport height */}
      <aside
        className={`
          fixed top-0 bottom-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col
          bg-slate-900 text-slate-200 border-r border-slate-800
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${className}
        `}
      >
        {/* Top Branding Section */}
        <div className="flex h-14 shrink-0 items-center justify-between px-4 border-b border-slate-800/80 bg-slate-900/60">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 group focus:outline-hidden"
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Activity className="h-4 w-4 text-white" />
              <div className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-white group-hover:text-blue-300 transition-colors">
                  FieldOps
                </span>
                <span className="rounded-md bg-blue-500/10 px-1 py-0.2 text-[9px] font-semibold text-blue-400 border border-blue-500/20">
                  PRO
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-none">Operations SaaS</p>
            </div>
          </Link>

          <div className="flex items-center gap-1">
            <ThemeToggle className="hidden sm:flex" />

            {/* Close button for Mobile */}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-hidden"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live System Status Pill */}
        <div className="px-3.5 pt-2.5 pb-1.5 shrink-0">
          <div className="flex items-center justify-between rounded-lg bg-slate-800/50 px-2.5 py-1.5 border border-slate-700/30 text-xs">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
              <span className="text-slate-300 font-medium text-[11px]">Ops Dispatch</span>
            </div>
            <span className="text-[9px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
              LIVE
            </span>
          </div>
        </div>

        {/* Navigation Links - Smooth internal scrolling */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
          {/* Operations Section */}
          <div>
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Operations
            </p>
            <div className="space-y-0.5">
              {mainNavItems
                .filter((item) => item.section === 'operations')
                .map((item) => {
                  const active = isLinkActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => {
                        if (onClose) onClose();
                      }}
                      className={`
                        group relative flex items-center justify-between rounded-xl px-2.5 py-2 text-xs sm:text-[13px] font-medium transition-all duration-150
                        ${
                          active
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 font-semibold'
                            : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                        }
                      `}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                            active ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        {active ? (
                          <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                        ) : (
                          <ChevronRight className="h-3 w-3 text-slate-600 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-0.5" />
                        )}
                      </div>
                    </Link>
                  );
                })}
            </div>
          </div>

          {/* Account & Administration Section */}
          <div>
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Management
            </p>
            <div className="space-y-0.5">
              {mainNavItems
                .filter((item) => item.section === 'management')
                .map((item) => {
                  const active = isLinkActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => {
                        if (onClose) onClose();
                      }}
                      className={`
                        group relative flex items-center justify-between rounded-xl px-2.5 py-2 text-xs sm:text-[13px] font-medium transition-all duration-150
                        ${
                          active
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 font-semibold'
                            : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                        }
                      `}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                            active ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        {active ? (
                          <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                        ) : (
                          <ChevronRight className="h-3 w-3 text-slate-600 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-0.5" />
                        )}
                      </div>
                    </Link>
                  );
                })}
            </div>
          </div>
        </div>

        {/* User Profile & Logout Bottom Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/40 shrink-0">
          {/* Clickable User Card Link to Profile */}
          <Link
            href="/profile"
            onClick={() => {
              if (onClose) onClose();
            }}
            className="mb-2 flex items-center gap-2.5 rounded-xl bg-slate-800/40 p-2 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 transition-all group"
          >
            {/* User Avatar */}
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-[11px] font-bold text-white shadow-xs ring-1 ring-white/10 group-hover:scale-105 transition-transform">
              {getInitials(user)}
            </div>

            {/* User Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="truncate text-xs font-semibold text-white group-hover:text-blue-300 transition-colors">
                  {user?.firstName
                    ? `${user.firstName} ${user.lastName || ''}`.trim()
                    : 'FieldOps Admin'}
                </p>
                <ChevronRight className="h-3 w-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="inline-flex items-center rounded-md bg-blue-500/10 px-1 py-0.2 text-[8.5px] font-medium text-blue-400 border border-blue-500/20">
                  {getPrimaryRole(user)}
                </span>
                <span className="truncate text-[10px] text-slate-400">
                  Account
                </span>
              </div>
            </div>
          </Link>

          {/* Clickable Logout Action */}
          <div>
            <LogoutButton variant="sidebar" showConfirm={true} />
          </div>
        </div>
      </aside>
    </>
  );
}
