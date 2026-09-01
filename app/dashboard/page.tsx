'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Building2,
  Wrench,
  LifeBuoy,
  ClipboardList,
  RefreshCw,
  ArrowRight,
  Clock,
  PlusCircle,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  roles: string[];
};

type DashboardStats = {
  users: number;
  customers: number;
  workOrders: number;
  technicians: number;
  serviceRequests: number;
};

type WorkOrder = {
  id: string;
  title: string;
  description: string;
  status:
  | 'NEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);

  const [stats, setStats] = useState<DashboardStats>({
    users: 0,
    customers: 0,
    workOrders: 0,
    technicians: 0,
    serviceRequests: 0,
  });

  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Dashboard statistics
      const statsResponse = await fetch(`${API_URL}/dashboard/stats`, {
        method: 'GET',
        headers,
      });

      if (!statsResponse.ok) {
        throw new Error(`Failed to fetch dashboard stats: ${statsResponse.status}`);
      }

      const statsData = await statsResponse.json();

      // Service Requests
      const requestsResponse = await fetch(`${API_URL}/service-requests`, {
        method: 'GET',
        headers,
      });

      let requestsCount = 0;
      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        requestsCount = Array.isArray(requestsData) ? requestsData.length : 0;
      }

      // Work Orders
      const workOrdersResponse = await fetch(`${API_URL}/work-orders`, {
        method: 'GET',
        headers,
      });

      let workOrdersData = [];
      if (workOrdersResponse.ok) {
        workOrdersData = await workOrdersResponse.json();
      }

      setStats({
        users: statsData.users ?? 0,
        customers: statsData.customers ?? 0,
        workOrders: statsData.workOrders ?? 0,
        technicians: statsData.technicians ?? 0,
        serviceRequests: requestsCount,
      });

      setWorkOrders(Array.isArray(workOrdersData) ? workOrdersData : []);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        console.error('Failed to parse stored user');
      }
    }

    loadDashboard();
  }, []);

  function getStatusCount(status: WorkOrder['status']) {
    return workOrders.filter((order) => order.status === status).length;
  }

  function getPriorityClasses(priority: WorkOrder['priority']) {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-500/10 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/60';
      case 'HIGH':
        return 'bg-amber-500/10 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60';
      case 'MEDIUM':
        return 'bg-blue-500/10 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60';
      case 'LOW':
        return 'bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
    }
  }

  function getStatusClasses(status: WorkOrder['status']) {
    switch (status) {
      case 'NEW':
        return 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800';
      case 'ASSIGNED':
        return 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'IN_PROGRESS':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'COMPLETED':
        return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'CANCELLED':
        return 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  }

  function formatDate(date: string) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <DashboardLayout
      title="Operations Dashboard"
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 shadow-2xs active:scale-95 transition-all disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
            />
            <span>{loading ? 'Refreshing...' : 'Sync Data'}</span>
          </button>

          <Link
            href="/work-orders/new"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 active:scale-95 transition-all"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>New Work Order</span>
          </Link>
        </div>
      }
    >
      <div className="space-y-8">
        {/* WELCOME BANNER */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-300 border border-blue-500/30 mb-3">
              <TrendingUp className="h-3.5 w-3.5" />
              Live Operations Control Center
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Here is what is happening across your technicians, field service requests, and active work orders today.
            </p>
          </div>
          {/* Subtle background glow */}
          <div className="absolute right-0 top-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        </div>

        {/* ERROR ALERT */}
        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Unable to fetch some live metrics</p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* STAT CARDS */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Active Users"
            value={loading ? '...' : String(stats.users)}
            icon={Users}
            color="indigo"
            href="/users"
          />
          <StatCard
            title="Customers"
            value={loading ? '...' : String(stats.customers)}
            icon={Building2}
            color="emerald"
            href="/customers"
          />
          <StatCard
            title="Technicians"
            value={loading ? '...' : String(stats.technicians)}
            icon={Wrench}
            color="purple"
            href="/technicians"
          />
          <StatCard
            title="Service Requests"
            value={loading ? '...' : String(stats.serviceRequests)}
            icon={LifeBuoy}
            color="amber"
            href="/service-requests"
          />
          <StatCard
            title="Work Orders"
            value={loading ? '...' : String(stats.workOrders)}
            icon={ClipboardList}
            color="blue"
            href="/work-orders"
          />
        </div>

        {/* QUICK ACTIONS */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Operations Quick Launch
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct access to core FieldOps management modules
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <QuickActionCard
              title="Customers"
              description="Manage accounts, addresses & contacts"
              href="/customers"
              icon={Building2}
              color="emerald"
            />
            <QuickActionCard
              title="Service Requests"
              description="Review incoming customer tickets"
              href="/service-requests"
              icon={LifeBuoy}
              color="amber"
            />
            <QuickActionCard
              title="Work Orders"
              description="Dispatch and track field work assignments"
              href="/work-orders"
              icon={ClipboardList}
              color="blue"
            />
            <QuickActionCard
              title="Technicians & Fleet"
              description="Monitor field crew availability"
              href="/technicians"
              icon={Wrench}
              color="purple"
            />
          </div>
        </section>

        {/* WORK ORDER STATUS PIPELINE */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Work Order Status Pipeline
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time breakdown of work order progression
              </p>
            </div>

            <Link
              href="/work-orders"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
            >
              <span>View Board</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <StatusPill
              title="New"
              count={loading ? '...' : String(getStatusCount('NEW'))}
              color="sky"
            />
            <StatusPill
              title="Assigned"
              count={loading ? '...' : String(getStatusCount('ASSIGNED'))}
              color="purple"
            />
            <StatusPill
              title="In Progress"
              count={loading ? '...' : String(getStatusCount('IN_PROGRESS'))}
              color="amber"
            />
            <StatusPill
              title="Completed"
              count={loading ? '...' : String(getStatusCount('COMPLETED'))}
              color="emerald"
            />
            <StatusPill
              title="Cancelled"
              count={loading ? '...' : String(getStatusCount('CANCELLED'))}
              color="rose"
            />
          </div>
        </section>

        {/* RECENT WORK ORDERS TABLE */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden transition-colors">
          <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Work Orders
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest work order activities and priority states
              </p>
            </div>

            <Link
              href="/work-orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              <span>Explore All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div>
            {loading ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-500" />
                Loading work orders...
              </div>
            ) : workOrders.length === 0 ? (
              <div className="p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
                  <ClipboardList className="h-6 w-6" />
                </div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">
                  No work orders found
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Create a new work order or assign incoming service requests.
                </p>
                <Link
                  href="/work-orders/new"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Create Work Order
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-3.5 font-semibold">Work Order</th>
                      <th className="px-6 py-3.5 font-semibold">Priority</th>
                      <th className="px-6 py-3.5 font-semibold">Status</th>
                      <th className="px-6 py-3.5 font-semibold">Created</th>
                      <th className="px-6 py-3.5 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {workOrders.slice(0, 6).map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">
                            {order.title}
                          </p>
                          <p className="mt-0.5 max-w-sm truncate text-xs text-slate-500 dark:text-slate-400">
                            {order.description || 'No description provided'}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getPriorityClasses(
                              order.priority,
                            )}`}
                          >
                            {order.priority}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${getStatusClasses(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>{formatDate(order.createdAt)}</span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/work-orders/${order.id}`}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                          >
                            <span>Details</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

/* =========================================================================
   SUB-COMPONENTS FOR DASHBOARD
========================================================================= */

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  href,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: 'indigo' | 'emerald' | 'purple' | 'amber' | 'blue';
  href: string;
}) {
  const colorMap = {
    indigo: 'bg-indigo-500/10 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200/60 dark:border-indigo-800/50',
    emerald: 'bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/50',
    purple: 'bg-purple-500/10 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-200/60 dark:border-purple-800/50',
    amber: 'bg-amber-500/10 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/50',
    blue: 'bg-blue-500/10 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200/60 dark:border-blue-800/50',
  };

  return (
    <Link
      href={href}
      className="group block rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</span>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl border ${colorMap[color]} transition-transform group-hover:scale-105`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-3">
        <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        <span>Manage {title.toLowerCase()}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

function QuickActionCard({
  title,
  description,
  href,
  icon: Icon,
  color,
}: {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  color: 'emerald' | 'amber' | 'blue' | 'purple';
}) {
  const colorMap = {
    emerald: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50',
    amber: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/50',
    blue: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50',
    purple: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200/50 dark:border-purple-800/50',
  };

  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 transition-all duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/60 hover:border-blue-300 dark:hover:border-blue-800"
    >
      <div>
        <div
          className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${colorMap[color]}`}
        >
          <Icon className="h-4.5 w-4.5" />
        </div>
        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {title}
        </h4>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <div className="mt-4 flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400">
        <span>Launch Module</span>
        <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

function StatusPill({
  title,
  count,
  color,
}: {
  title: string;
  count: string;
  color: 'sky' | 'purple' | 'amber' | 'emerald' | 'rose';
}) {
  const colorStyles = {
    sky: 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200/80 dark:border-sky-800/50 text-sky-900 dark:text-sky-200',
    purple: 'bg-purple-50/80 dark:bg-purple-950/30 border-purple-200/80 dark:border-purple-800/50 text-purple-900 dark:text-purple-200',
    amber: 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/50 text-amber-900 dark:text-amber-200',
    emerald: 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-200',
    rose: 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-800/50 text-rose-900 dark:text-rose-200',
  };

  const badgeStyles = {
    sky: 'bg-sky-200/60 dark:bg-sky-800/60 text-sky-800 dark:text-sky-200',
    purple: 'bg-purple-200/60 dark:bg-purple-800/60 text-purple-800 dark:text-purple-200',
    amber: 'bg-amber-200/60 dark:bg-amber-800/60 text-amber-800 dark:text-amber-200',
    emerald: 'bg-emerald-200/60 dark:bg-emerald-800/60 text-emerald-800 dark:text-emerald-200',
    rose: 'bg-rose-200/60 dark:bg-rose-800/60 text-rose-800 dark:text-rose-200',
  };

  return (
    <div
      className={`flex items-center justify-between rounded-xl border p-4 shadow-2xs ${colorStyles[color]}`}
    >
      <div>
        <p className="text-xs font-medium opacity-80">{title}</p>
        <p className="mt-1 text-xl font-bold">{count}</p>
      </div>
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-bold ${badgeStyles[color]}`}
      >
        {count}
      </span>
    </div>
  );
}