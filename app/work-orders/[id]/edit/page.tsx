'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';

type Priority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'URGENT';

type WorkOrder = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: Priority;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  customer?: {
    id: string;
    name: string;
  };
  serviceRequest?: {
    id: string;
    title: string;
  };
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function EditWorkOrderPage() {
  const params = useParams();
  const router = useRouter();

  const [workOrder, setWorkOrder] =
    useState<WorkOrder | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [status, setStatus] = useState('NEW');

  const [priority, setPriority] =
    useState<Priority>('MEDIUM');

  const [scheduledStart, setScheduledStart] =
    useState('');

  const [scheduledEnd, setScheduledEnd] =
    useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadWorkOrder();
    }
  }, [params.id]);

  async function loadWorkOrder() {
    try {
      setLoading(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in');
      }

      const response = await fetch(
        `${API_URL}/work-orders/${params.id}`,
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
          'Failed to load work order',
        );
      }

      setWorkOrder(data);

      setTitle(data.title || '');
      setDescription(data.description || '');
      setStatus(data.status || 'NEW');
      setPriority(data.priority || 'MEDIUM');

      setScheduledStart(
        convertToDateTimeLocal(
          data.scheduledStart,
        ),
      );

      setScheduledEnd(
        convertToDateTimeLocal(
          data.scheduledEnd,
        ),
      );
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

  function convertToDateTimeLocal(
    value: string | null,
  ) {
    if (!value) {
      return '';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1,
    ).padStart(2, '0');

    const day = String(
      date.getDate(),
    ).padStart(2, '0');

    const hours = String(
      date.getHours(),
    ).padStart(2, '0');

    const minutes = String(
      date.getMinutes(),
    ).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in');
      }

      const body = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        scheduledStart: scheduledStart
          ? new Date(
            scheduledStart,
          ).toISOString()
          : null,
        scheduledEnd: scheduledEnd
          ? new Date(
            scheduledEnd,
          ).toISOString()
          : null,
      };

      const response = await fetch(
        `${API_URL}/work-orders/${params.id}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to update work order',
        );
      }

      router.push(
        `/work-orders/${params.id}`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong',
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    router.push(
      `/work-orders/${params.id}`,
    );
  }

  if (loading) {
    return (
      <DashboardLayout title="Edit Work Order">
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 text-center shadow-xs border border-slate-200">
          <p className="text-slate-600 text-sm">
            Loading work order...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (!workOrder) {
    return (
      <DashboardLayout title="Edit Work Order">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-8">
          <h1 className="text-xl font-bold text-red-800">
            Work Order Not Found
          </h1>

          <p className="mt-2 text-sm text-red-700">
            {error ||
              'The requested work order could not be found.'}
          </p>

          <button
            type="button"
            onClick={() =>
              router.push('/work-orders')
            }
            className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Back to Work Orders
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Edit Work Order #${workOrder.id.slice(0, 8)}`}
      action={
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      }
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="mb-6">
          <button
            type="button"
            onClick={handleCancel}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Work Order
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Edit Work Order
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Update the work order details below.
          </p>

          {workOrder.customer && (
            <div className="mt-6 rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Customer
              </p>

              <p className="mt-1 text-sm font-medium text-slate-900">
                {workOrder.customer.name}
              </p>
            </div>
          )}

          {workOrder.serviceRequest && (
            <div className="mt-3 rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Service Request
              </p>

              <p className="mt-1 text-sm font-medium text-slate-900">
                {workOrder.serviceRequest.title}
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6"
          >
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Title
              </label>

              <input
                id="title"
                type="text"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                required
                disabled={saving}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="description"
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value,
                  )
                }
                required
                disabled={saving}
                rows={5}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Status
                </label>

                <select
                  id="status"
                  value={status}
                  onChange={(event) =>
                    setStatus(
                      event.target.value,
                    )
                  }
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
                >
                  <option value="NEW">
                    New
                  </option>

                  <option value="ASSIGNED">
                    Assigned
                  </option>

                  <option value="IN_PROGRESS">
                    In Progress
                  </option>

                  <option value="COMPLETED">
                    Completed
                  </option>

                  <option value="CANCELLED">
                    Cancelled
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="priority"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Priority
                </label>

                <select
                  id="priority"
                  value={priority}
                  onChange={(event) =>
                    setPriority(
                      event.target.value as Priority,
                    )
                  }
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
                >
                  <option value="LOW">
                    Low
                  </option>

                  <option value="MEDIUM">
                    Medium
                  </option>

                  <option value="HIGH">
                    High
                  </option>

                  <option value="URGENT">
                    Urgent
                  </option>
                </select>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6">
              <h3 className="text-base font-semibold text-slate-900">
                Schedule
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Optionally set when the work should
                start and end.
              </p>

              <div className="mt-4 grid gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="scheduledStart"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Scheduled Start
                  </label>

                  <input
                    id="scheduledStart"
                    type="datetime-local"
                    value={scheduledStart}
                    onChange={(event) =>
                      setScheduledStart(
                        event.target.value,
                      )
                    }
                    disabled={saving}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="scheduledEnd"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Scheduled End
                  </label>

                  <input
                    id="scheduledEnd"
                    type="datetime-local"
                    value={scheduledEnd}
                    onChange={(event) =>
                      setScheduledEnd(
                        event.target.value,
                      )
                    }
                    disabled={saving}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">
                  {error}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-6">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : 'Save Changes'}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleCancel}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}