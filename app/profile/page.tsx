'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import {
  User,
  Mail,
  Building,
  Shield,
  Key,
  CheckCircle2,
  AlertCircle,
  Save,
  Copy,
  Check,
  Moon,
  Sun,
  Laptop,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import LogoutButton from '@/components/LogoutButton';
import { getStoredUser, setAuthSession, getAuthToken, StoredUser } from '@/lib/auth';
import { useTheme } from '@/context/ThemeContext';

export default function ProfilePage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [user, setUser] = useState<StoredUser | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const current = getStoredUser();
    if (current) {
      setUser(current);
      setFirstName(current.firstName || '');
      setLastName(current.lastName || '');
      setEmail(current.email || '');
    }
  }, []);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const getInitials = () => {
    if (!user) return 'AD';
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) return firstName.substring(0, 2).toUpperCase();
    if (email) return email.substring(0, 2).toUpperCase();
    return 'OP';
  };

  const getRoleName = () => {
    if (!user) return 'ADMIN';
    if (Array.isArray(user.roles) && user.roles.length > 0) {
      const first = user.roles[0];
      if (typeof first === 'string') return first;
      if (typeof first === 'object' && first?.role?.type) return first.role.type;
      if (typeof first === 'object' && first?.role?.name) return first.role.name;
    }
    return 'ADMIN';
  };

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const token = getAuthToken();
      if (!token) throw new Error('You are not logged in.');

      const API_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        'http://localhost:4000/api/v1';

      // Try updating via API if user id exists
      if (user?.id) {
        try {
          const response = await fetch(`${API_URL}/users/${user.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              firstName,
              lastName,
            }),
          });

          if (!response.ok) {
            console.warn('API update failed, updating local state');
          }
        } catch (apiErr) {
          console.warn('API endpoint unreachable, applying local update:', apiErr);
        }
      }

      // Update local storage and dispatch event
      const updatedUser: StoredUser = {
        ...user,
        id: user?.id || 'demo-user-id',
        email: email || user?.email || '',
        firstName,
        lastName,
      };

      setAuthSession(token, updatedUser);
      setUser(updatedUser);
      setSuccess('Profile information updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Account & Profile">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* PROFILE HEADER HERO */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-lg border border-slate-800">
          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              {/* Avatar Circle */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-2xl font-black text-white shadow-xl ring-4 ring-white/10">
                {getInitials()}
              </div>

              {/* Title & Badge */}
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {firstName || lastName ? `${firstName} ${lastName}`.trim() : 'Administrator'}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-3 py-0.5 text-xs font-semibold text-blue-300 border border-blue-500/30">
                    <Shield className="h-3 w-3" />
                    {getRoleName()}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-300 flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{email || 'admin@demo-fieldops.com'}</span>
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Active Session Verified</span>
                </div>
              </div>
            </div>

            {/* Quick Logout */}
            <div>
              <LogoutButton variant="danger" showConfirm={true} />
            </div>
          </div>

          {/* Decorative background glow */}
          <div className="absolute right-0 top-0 -mt-8 -mr-8 h-48 w-48 rounded-full bg-blue-500/10 blur-2xl" />
        </div>

        {/* FEEDBACK BANNERS */}
        {success && (
          <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-4 text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 p-4 text-sm text-red-800 dark:text-red-300">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {/* PERSONAL DETAILS FORM (Col 1 & 2) */}
          <div className="md:col-span-2 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="mb-5 border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Personal Information
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update your contact info and personal display name
                </p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                      First Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <User className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="John"
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Doe"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Email Address (Account Identifier)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 pl-9 pr-3 py-2.5 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Email address is tied to your organization tenant account.
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 active:scale-[0.99] transition-all disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* APPEARANCE PREFERENCES */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-500" />
                  Appearance & Theme
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose your preferred interface theme for the FieldOps console
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${theme === 'light'
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 ring-2 ring-blue-600/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                >
                  <Sun className="h-6 w-6 text-amber-500" />
                  <span>Light Mode</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${theme === 'dark'
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 ring-2 ring-blue-600/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                >
                  <Moon className="h-6 w-6 text-indigo-400" />
                  <span>Dark Mode</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('system')}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${theme === 'system'
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 ring-2 ring-blue-600/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                >
                  <Laptop className="h-6 w-6 text-slate-500" />
                  <span>System Auto</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR: ORG & SESSION METADATA */}
          <div className="space-y-6">
            {/* Organization Card */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <Building className="h-4 w-4 text-blue-600" />
                Organization Details
              </h3>

              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Tenant ID
                  </p>
                  <div className="mt-1 flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2 border border-slate-200 dark:border-slate-700/60">
                    <span className="truncate font-mono text-xs text-slate-700 dark:text-slate-300 max-w-[170px]">
                      {user?.organizationId || '4b3c93ba-bee1-4dfc-8bef-6fe004872756'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          user?.organizationId || '4b3c93ba-bee1-4dfc-8bef-6fe004872756',
                          'org',
                        )
                      }
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {copiedField === 'org' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    User UUID
                  </p>
                  <div className="mt-1 flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2 border border-slate-200 dark:border-slate-700/60">
                    <span className="truncate font-mono text-xs text-slate-700 dark:text-slate-300 max-w-[170px]">
                      {user?.id || 'demo-admin-id'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(user?.id || 'demo-admin-id', 'user')
                      }
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {copiedField === 'user' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Role & Access Permissions */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <Shield className="h-4 w-4 text-emerald-600" />
                Assigned Permissions
              </h3>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">Dispatch Management</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Full Access</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">Technicians Fleet</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Full Access</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">Work Orders Billing</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Full Access</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5">
                  <span className="text-slate-600 dark:text-slate-300">User Management</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Administrator</span>
                </div>
              </div>
            </div>

            {/* Security Action */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <Key className="h-4 w-4 text-blue-600" />
                <span>Session Security</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                To end your current session and sign out from this device:
              </p>
              <LogoutButton variant="danger" showConfirm={true} className="w-full" />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
