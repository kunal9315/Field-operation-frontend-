'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
};

type WorkOrder = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
};

type ServiceRequest = {
  id: string;
  customerId: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
  updatedAt: string;
  customer: Customer;
  workOrders: WorkOrder[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function ServiceRequestDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [request, setRequest] =
    useState<ServiceRequest | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadRequest();
    }
  }, [params.id]);

  async function loadRequest() {
    try {
      setLoading(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const response = await fetch(
        `${API_URL}/service-requests/${params.id}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to load service request',
        );
      }

      setRequest(data);
    } catch (err) {
      console.error(
        'Failed to load service request:',
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load service request.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteRequest() {
    if (!request) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this service request?',
    );

    if (!confirmed) {
      return;
    }

    try {
      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const response = await fetch(
        `${API_URL}/service-requests/${request.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to delete service request',
        );
      }

      router.push('/service-requests');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete service request.',
      );
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString();
  }

  function getPriorityClasses(priority: string) {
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

  function getStatusClasses(status: string) {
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

  if (loading) {
    return (
      <DashboardLayout title="Service Request Details">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-8 text-center shadow-xs border border-slate-200">
          <p className="text-slate-600 text-sm">
            Loading service request...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !request) {
    return (
      <DashboardLayout title="Service Request Details">
        <div className="mx-auto max-w-5xl rounded-2xl border border-red-200 bg-red-50 p-8">
          <h1 className="text-xl font-bold text-red-800">
            Unable to load service request
          </h1>

          <p className="mt-2 text-sm text-red-700">
            {error || 'Service request not found'}
          </p>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={loadRequest}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() =>
                router.push('/service-requests')
              }
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to Service Requests
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Service Request #${request.id.slice(0, 8)}`}
      action={
        <button
          type="button"
          onClick={() => router.push('/service-requests')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Back to Requests
        </button>
      }
    >
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Back */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() =>
              router.push('/service-requests')
            }
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Service Requests
          </button>
        </div>

        {/* Request Header */}
        <section className="rounded-xl bg-white p-8 shadow-sm">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-sm text-slate-500">
                Service Request
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {request.title}
              </h2>

              <p className="mt-3 text-sm text-slate-500">
                ID: {request.id}
              </p>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${getPriorityClasses(
                request.priority,
              )}`}
            >
              {request.priority}
            </span>
          </div>
        </section>

        {/* Actions */}
        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/service-requests/${request.id}/edit`,
                )
              }
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Edit Request
            </button>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/work-orders/create?serviceRequestId=${request.id}`,
                )
              }
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              + Create Work Order
            </button>

            <button
              type="button"
              onClick={deleteRequest}
              className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              Delete Request
            </button>
          </div>
        </section>

        {/* Request + Customer */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">

          {/* Request Information */}
          <section className="rounded-xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Request Information
            </h2>

            <div className="mt-8 space-y-6">

              <div>
                <p className="text-sm text-slate-500">
                  TITLE
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {request.title}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  DESCRIPTION
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {request.description}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  PRIORITY
                </p>

                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPriorityClasses(
                    request.priority,
                  )}`}
                >
                  {request.priority}
                </span>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  CREATED
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {formatDate(request.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  LAST UPDATED
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {formatDate(request.updatedAt)}
                </p>
              </div>

            </div>
          </section>

          {/* Customer */}
          <section className="rounded-xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Customer
            </h2>

            <div className="mt-8 space-y-6">

              <div>
                <p className="text-sm text-slate-500">
                  NAME
                </p>

                <p className="mt-1 text-base font-medium text-slate-900">
                  {request.customer?.name ||
                    'Unknown customer'}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  EMAIL
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {request.customer?.email ||
                    'Not available'}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  PHONE
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {request.customer?.phone ||
                    'Not available'}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  ADDRESS
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {request.customer?.address},{' '}
                  {request.customer?.city},{' '}
                  {request.customer?.state},{' '}
                  {request.customer?.postalCode}
                </p>
              </div>

            </div>
          </section>
        </div>

        {/* Related Work Orders */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Related Work Orders
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Work orders created from this service request.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/work-orders/create?serviceRequestId=${request.id}`,
                )
              }
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              + Create Work Order
            </button>
          </div>

          <div className="mt-6">
            {request.workOrders?.length > 0 ? (
              <div className="space-y-4">
                {request.workOrders.map(
                  (workOrder) => (
                    <div
                      key={workOrder.id}
                      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {workOrder.title}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          {workOrder.description}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          Created:{' '}
                          {formatDate(
                            workOrder.createdAt,
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                            workOrder.status,
                          )}`}
                        >
                          {workOrder.status}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/work-orders/${workOrder.id}`,
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <p className="font-medium text-slate-700">
                  No work order created yet
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Create a work order to start processing
                  this request.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/work-orders/create?serviceRequestId=${request.id}`,
                    )
                  }
                  className="mt-5 rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700"
                >
                  Create Work Order
                </button>
              </div>
            )}
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
}