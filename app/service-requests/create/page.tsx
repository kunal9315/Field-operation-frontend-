'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';

type Customer = {
  id: string;
  name: string;
  email: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function CreateServiceRequestPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);

  const [customerId, setCustomerId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] =
    useState('');
  const [priority, setPriority] = useState('MEDIUM');

  const [loadingCustomers, setLoadingCustomers] =
    useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      setLoadingCustomers(true);

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const response = await fetch(
        `${API_URL}/customer`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to load customers',
        );
      }

      setCustomers(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load customers.',
      );
    } finally {
      setLoadingCustomers(false);
    }
  }

  async function createRequest(
    e: React.FormEvent,
  ) {
    e.preventDefault();

    if (!customerId) {
      setError('Please select a customer.');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const response = await fetch(
        `${API_URL}/service-requests`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerId,
            title,
            description,
            priority,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to create service request',
        );
      }

      router.push('/service-requests');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create service request.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="Create Service Request"
      action={
        <button
          type="button"
          onClick={() => router.push('/service-requests')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Back to Service Requests
        </button>
      }
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            New Service Request
          </h2>

          <p className="mt-2 text-slate-500">
            Create a service request for a customer.
          </p>

          {error && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={createRequest}
            className="mt-8 space-y-6"
          >
            <div>
              <label
                htmlFor="customer"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Customer
              </label>

              <select
                id="customer"
                value={customerId}
                onChange={(e) =>
                  setCustomerId(e.target.value)
                }
                disabled={loadingCustomers || saving}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {loadingCustomers
                    ? 'Loading customers...'
                    : 'Select Customer'}
                </option>

                {customers.map((customer) => (
                  <option
                    key={customer.id}
                    value={customer.id}
                  >
                    {customer.name} — {customer.email}
                  </option>
                ))}
              </select>
            </div>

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
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="e.g. AC Repair"
                disabled={saving}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Describe the customer's problem..."
                rows={5}
                disabled={saving}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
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
                onChange={(e) =>
                  setPriority(e.target.value)
                }
                disabled={saving}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 border-t pt-6">
              <button
                type="button"
                onClick={() =>
                  router.push('/service-requests')
                }
                disabled={saving}
                className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || loadingCustomers}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {saving
                  ? 'Creating...'
                  : 'Create Service Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}