'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';

type Customer = {
  id: string;
  name: string;
};

type ServiceRequest = {
  id: string;
  title: string;
};

type TechnicianUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

type Technician = {
  id: string;
  phone: string | null;
  isAvailable: boolean;
  user: TechnicianUser;
};

type WorkOrderAssignment = {
  id: string;
  workOrderId: string;
  technicianId: string;
  assignedAt: string;
  unassignedAt: string | null;
  technician: Technician;
};

type WorkOrder = {
  id: string;
  customerId: string;
  serviceRequestId: string;
  title: string;
  description: string;
  status: 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  scheduledStart: string | null;
  scheduledEnd: string | null;
  customer: Customer;
  serviceRequest: ServiceRequest;
  assignments: WorkOrderAssignment[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function WorkOrdersPage() {
  const router = useRouter();

  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadWorkOrders();
  }, []);

  async function loadWorkOrders() {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(
        `${API_URL}/work-orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || 'Failed to load work orders',
        );
      }

      setWorkOrders(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong',
      );
    } finally {
      setLoading(false);
    }
  }

  function getPriorityClass(priority: WorkOrder['priority']) {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-100 text-red-700';
      case 'HIGH':
        return 'bg-orange-100 text-orange-700';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-700';
      case 'LOW':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }

  function getStatusClass(status: WorkOrder['status']) {
    switch (status) {
      case 'NEW':
        return 'bg-blue-100 text-blue-700';
      case 'ASSIGNED':
        return 'bg-purple-100 text-purple-700';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-700';
      case 'COMPLETED':
        return 'bg-green-100 text-green-700';
      case 'CANCELLED':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }

  function formatDate(date: string | null) {
    if (!date) {
      return 'Not scheduled';
    }

    return new Date(date).toLocaleString();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-7xl rounded-xl bg-white p-6 shadow-sm">
          Loading work orders...
        </div>
      </main>
    );
  }

  return (
    <DashboardLayout
      title="Work Orders"
      action={
        <button
          type="button"
          onClick={() => router.push('/work-orders/new')}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors shadow-xs"
        >
          + New Work Order
        </button>
      }
    >
      <div className="space-y-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Work Orders
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage field work created from service requests.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={loadWorkOrders}
              className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!error && workOrders.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              No work orders yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first work order from a service request.
            </p>

            <button
              type="button"
              onClick={() =>
                router.push('/work-orders/new')
              }
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Create Work Order
            </button>
          </div>
        )}

        {workOrders.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Work Order
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Customer
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Service Request
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Priority
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Scheduled
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {workOrders.map((workOrder) => (
                    <tr
                      key={workOrder.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">
                          {workOrder.title}
                        </div>

                        <div className="mt-1 max-w-xs truncate text-sm text-slate-500">
                          {workOrder.description}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-700">
                        {workOrder.customer?.name ||
                          'Unknown customer'}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-700">
                        {workOrder.serviceRequest?.title ||
                          'Unknown request'}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                            workOrder.status,
                          )}`}
                        >
                          {workOrder.status.replace(
                            '_',
                            ' ',
                          )}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityClass(
                            workOrder.priority,
                          )}`}
                        >
                          {workOrder.priority}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(
                          workOrder.scheduledStart,
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/work-orders/${workOrder.id}`,
                            )
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
