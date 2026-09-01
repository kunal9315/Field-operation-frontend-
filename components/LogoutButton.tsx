'use client';

import React, { useState } from 'react';
import { LogOut, Loader2, AlertCircle } from 'lucide-react';
import { logout } from '@/lib/auth';

interface LogoutButtonProps {
  variant?: 'sidebar' | 'header' | 'danger' | 'ghost' | 'icon-only';
  showConfirm?: boolean;
  className?: string;
  onLogoutStart?: () => void;
}

export default function LogoutButton({
  variant = 'sidebar',
  showConfirm = false,
  className = '',
  onLogoutStart,
}: LogoutButtonProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleLogout = () => {
    if (showConfirm && !isConfirmOpen) {
      setIsConfirmOpen(true);
      return;
    }

    setIsLoggingOut(true);
    if (onLogoutStart) {
      onLogoutStart();
    }

    // Small timeout for smooth feedback then logout
    setTimeout(() => {
      logout('/?logged_out=1');
    }, 300);
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'sidebar':
        return 'flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-slate-800/80 transition-all duration-200 group';
      case 'header':
        return 'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-200 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-800/60 transition-all duration-150';
      case 'danger':
        return 'flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 transition-colors shadow-sm';
      case 'ghost':
        return 'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';
      case 'icon-only':
        return 'p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-800 transition-colors';
      default:
        return 'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (showConfirm ? setIsConfirmOpen(true) : handleLogout())}
        disabled={isLoggingOut}
        title="Log out of FieldOps"
        className={`${getVariantStyles()} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isLoggingOut ? (
          <Loader2 className="w-4 h-4 animate-spin text-red-400" />
        ) : (
          <LogOut className={`w-4 h-4 transition-transform group-hover:-translate-x-0.5 ${variant === 'sidebar' ? 'text-slate-400 group-hover:text-red-400' : ''}`} />
        )}
        {variant !== 'icon-only' && (
          <span>{isLoggingOut ? 'Logging out...' : 'Sign Out'}</span>
        )}
      </button>

      {/* Confirmation Modal */}
      {isConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-100 dark:border-slate-800 transition-colors">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Confirm Sign Out
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Are you sure you want to end your current session?
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              You will need to sign in again to access the FieldOps administrative panel.
            </p>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 shadow-sm"
              >
                {isLoggingOut && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
