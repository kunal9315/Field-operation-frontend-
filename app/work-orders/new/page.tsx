'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

type ServiceRequest = {
  id: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  customerId: string;
};

type WorkOrder = {
  id: string;
  title: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function NewWorkOrderPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [serviceRequests, setServiceRequests] = useState<
    ServiceRequest[]
  >([]);

  const [selectedCustomer, setSelectedCustomer] =
    useState('');

  const [selectedServiceRequest, setSelectedServiceRequest] =
    useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [priority, setPriority] =
    useState<ServiceRequest['priority']>('MEDIUM');

  const [scheduledStart, setScheduledStart] =
    useState('');

  const [scheduledEnd, setScheduledEnd] =
    useState('');

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        setError('You are not logged in.');
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [customersResponse, requestsResponse] =
        await Promise.all([
          fetch(`${API_URL}/customer`, {
            method: 'GET',
            headers,
          }),

          fetch(`${API_URL}/service-requests`, {
            method: 'GET',
            headers,
          }),
        ]);

      const customersData =
        await customersResponse.json();

      const requestsData =
        await requestsResponse.json();

      if (!customersResponse.ok) {
        throw new Error(
          customersData?.message ||
          'Failed to load customers.',
        );
      }

      if (!requestsResponse.ok) {
        throw new Error(
          requestsData?.message ||
          'Failed to load service requests.',
        );
      }

      setCustomers(customersData);
      setServiceRequests(requestsData);
    } catch (err) {
      console.error('Failed to load data:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load customers and service requests.',
      );
    } finally {
      setLoading(false);
    }
  }

  function handleServiceRequestChange(
    requestId: string,
  ) {
    setSelectedServiceRequest(requestId);

    const request = serviceRequests.find(
      (item) => item.id === requestId,
    );

    if (request) {
      setTitle(request.title);
      setDescription(request.description);
      setPriority(request.priority);

      if (!selectedCustomer) {
        setSelectedCustomer(request.customerId);
      }
    }
  }

  async function createWorkOrder(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!selectedCustomer) {
      setError('Please select a customer.');
      return;
    }

    if (!selectedServiceRequest) {
      setError('Please select a service request.');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a work order title.');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description.');
      return;
    }

    try {
      setCreating(true);

      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const body: Record<string, any> = {
        customerId: selectedCustomer,
        serviceRequestId: selectedServiceRequest,
        title: title.trim(),
        description: description.trim(),
        priority,
      };

      if (scheduledStart) {
        body.scheduledStart = new Date(
          scheduledStart,
        ).toISOString();
      }

      if (scheduledEnd) {
        body.scheduledEnd = new Date(
          scheduledEnd,
        ).toISOString();
      }

      const response = await fetch(
        `${API_URL}/work-orders`,
        {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },

          body: JSON.stringify(body),
        },
      );

      const data: WorkOrder | { message?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(
          'message' in data && data.message
            ? data.message
            : 'Failed to create work order.',
        );
      }

      setSuccess(
        'Work order created successfully.',
      );

      setTimeout(() => {
        router.push('/work-orders');
      }, 1000);
    } catch (err) {
      console.error(
        'Failed to create work order:',
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create work order.',
      );
    } finally {
      setCreating(false);
    }
  }

  const filteredServiceRequests =
    selectedCustomer
      ? serviceRequests.filter(
        (request) =>
          request.customerId === selectedCustomer,
      )
      : serviceRequests;

  if (loading) {
    return (
      <DashboardLayout title="Create Work Order">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center shadow-xs border border-slate-200">
          <p className="text-slate-600 text-sm">
            Loading customers and service requests...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Create Work Order"
      action={
        <button
          type="button"
          onClick={() => router.push('/work-orders')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Back to Work Orders
        </button>
      }
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Page Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() =>
              router.push('/work-orders')
            }
            className="mb-5 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Work Orders
          </button>

          <h2 className="text-3xl font-bold text-slate-900">
            Create New Work Order
          </h2>

          <p className="mt-2 text-slate-600">
            Create a work order from an existing service
            request.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-red-700">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-5 py-4 text-green-700">
            {success}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={createWorkOrder}
          className="rounded-xl bg-white p-8 shadow-sm"
        >
          <div className="space-y-6">
            {/* Customer */}
            <div>
              <label
                htmlFor="customer"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Customer
              </label>

              <select
                id="customer"
                value={selectedCustomer}
                onChange={(event) => {
                  setSelectedCustomer(
                    event.target.value,
                  );

                  setSelectedServiceRequest('');
                  setTitle('');
                  setDescription('');
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              >
                <option value="">
                  Select a customer
                </option>

                {customers.map((customer) => (
                  <option
                    key={customer.id}
                    value={customer.id}
                  >
                    {customer.name}
                    {customer.email
                      ? ` - ${customer.email}`
                      : ''}
                  </option>
                ))}
              </select>

              {customers.length === 0 && (
                <p className="mt-2 text-sm text-red-500">
                  No customers found.
                </p>
              )}
            </div>

            {/* Service Request */}
            <div>
              <label
                htmlFor="serviceRequest"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Service Request
              </label>

              <select
                id="serviceRequest"
                value={selectedServiceRequest}
                onChange={(event) =>
                  handleServiceRequestChange(
                    event.target.value,
                  )
                }
                disabled={!selectedCustomer}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                required
              >
                <option value="">
                  {!selectedCustomer
                    ? 'Select a customer first'
                    : 'Select a service request'}
                </option>

                {filteredServiceRequests.map(
                  (request) => (
                    <option
                      key={request.id}
                      value={request.id}
                    >
                      {request.title} -{' '}
                      {request.priority}
                    </option>
                  ),
                )}
              </select>

              {selectedCustomer &&
                filteredServiceRequests.length ===
                0 && (
                  <p className="mt-2 text-sm text-orange-600">
                    No service requests found for
                    this customer.
                  </p>
                )}
            </div>

            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Work Order Title
              </label>

              <input
                id="title"
                type="text"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                placeholder="e.g. AC Repair"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            {/* Description */}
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
                placeholder="Describe the work that needs to be completed..."
                rows={5}
                className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            {/* Priority */}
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
                    event.target
                      .value as ServiceRequest['priority'],
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

            {/* Schedule */}
            <div className="grid gap-6 md:grid-cols-2">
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
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex justify-end gap-3 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={() =>
                router.push('/work-orders')
              }
              disabled={creating}
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {creating
                ? 'Creating...'
                : 'Create Work Order'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}