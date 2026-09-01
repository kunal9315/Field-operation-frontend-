'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, ShieldAlert, Loader2, User as UserIcon } from 'lucide-react';
import Sidebar from './Sidebar';
import LogoutButton from './LogoutButton';
import ThemeToggle from './ThemeToggle';
import { isAuthenticated, getStoredUser, StoredUser } from '@/lib/auth';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export default function DashboardLayout({
  children,
  title,
  description,
  action,
}: DashboardLayoutProps) {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    // Check authentication state
    const authed = isAuthenticated();
    if (!authed) {
      setAuthenticated(false);
      setAuthChecked(true);
      router.replace('/?auth_required=1');
      return;
    }

    setAuthenticated(true);
    setUser(getStoredUser());
    setAuthChecked(true);

    const handleAuthChange = () => {
      const isAuthedNow = isAuthenticated();
      if (!isAuthedNow) {
        setAuthenticated(false);
        router.replace('/?auth_required=1');
      } else {
        setUser(getStoredUser());
      }
    };

    window.addEventListener('auth:changed', handleAuthChange);
    return () => {
      window.removeEventListener('auth:changed', handleAuthChange);
    };
  }, [router]);

  // Loading / Auth Verification Splash
  if (!authChecked) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center space-y-4">
          <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Verifying session...</p>
            <p className="text-xs text-slate-400">FieldOps Admin Security</p>
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated fallback
  if (!authenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="w-full max-w-md rounded-2xl bg-slate-900 p-8 text-center shadow-2xl border border-slate-800">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">
            Authentication Required
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Your session is either expired or you are not logged in. Please sign in to access the FieldOps admin console.
          </p>
          <button
            onClick={() => router.replace('/')}
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Pinned Reusable Sidebar */}
      <Sidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Viewport Area - Only this container handles scrolling */}
      <div className="flex flex-1 flex-col h-screen overflow-hidden min-w-0">
        {/* Sleek Top Navbar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md transition-colors duration-200">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 focus:outline-hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb / Section Title */}
            <div>
              {title ? (
                <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight sm:text-lg">
                  {title}
                </h1>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                    Field Operations
                  </span>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    Console
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {action && <div>{action}</div>}

            {/* Dark / Light Mode Toggle */}
            <ThemeToggle />

            {/* Clickable Header User Pill -> Profile */}
            <Link
              href="/profile"
              title="View Account Profile"
              className="hidden sm:flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[11px] font-bold text-white shadow-2xs group-hover:scale-105 transition-transform">
                {user?.firstName ? user.firstName[0].toUpperCase() : <UserIcon className="h-3 w-3" />}
              </div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Admin'}
              </span>
            </Link>

            {/* Header Quick Logout Button */}
            <LogoutButton variant="header" showConfirm={true} />
          </div>
        </header>

        {/* Dynamic Page Body with Standard High-Efficiency Margins */}
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-7xl w-full">
            {description && !title && (
              <p className="mb-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">{description}</p>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
