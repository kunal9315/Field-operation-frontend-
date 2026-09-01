'use client';

import { FormEvent, useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

type Customer = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
};

type ServiceRequest = {
  id: string;
  organizationId: string;
  customerId: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  workOrders?: {
    id: string;
    title: string;
    status: string;
  }[];
};

type ServiceRequestForm = {
  customerId: string;
  title: string;
  description: string;
  priority: ServiceRequest['priority'];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const emptyForm: ServiceRequestForm = {
  customerId: '',
  title: '',
  description: '',
  priority: 'MEDIUM',
};

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [form, setForm] =
    useState<ServiceRequestForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);

  const [editingRequest, setEditingRequest] =
    useState<ServiceRequest | null>(null);

  const [viewingRequest, setViewingRequest] =
    useState<ServiceRequest | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    await Promise.all([
      loadRequests(),
      loadCustomers(),
    ]);
  }

  async function loadRequests() {
    try {
      setLoading(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error(
          'You are not authenticated.',
        );
      }

      const response = await fetch(
        `${API_URL}/service-requests`,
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
          `Failed to load service requests: ${response.status}`,
        );
      }

      setRequests(data);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load service requests.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadCustomers() {
    try {
      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        return;
      }

      const response = await fetch(
        `${API_URL}/customer`,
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
          'Failed to load customers.',
        );
      }

      setCustomers(data);
    } catch (err) {
      console.error(
        'Failed to load customers:',
        err,
      );
    }
  }

  function updateField(
    field: keyof ServiceRequestForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function startCreate() {
    setEditingRequest(null);
    setViewingRequest(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
  }

  function startEdit(request: ServiceRequest) {
    setEditingRequest(request);

    setForm({
      customerId: request.customerId,
      title: request.title,
      description: request.description,
      priority: request.priority,
    });

    setViewingRequest(null);
    setShowForm(true);
    setError('');
  }

  function cancelForm() {
    setShowForm(false);
    setEditingRequest(null);
    setForm(emptyForm);
    setError('');
  }

  async function createRequest(
    event: FormEvent,
  ) {
    event.preventDefault();

    if (!form.customerId) {
      setError('Please select a customer.');
      return;
    }

    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }

    if (!form.description.trim()) {
      setError('Description is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error(
          'You are not authenticated.',
        );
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
            customerId: form.customerId,
            title: form.title,
            description: form.description,
            priority: form.priority,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to create service request.',
        );
      }

      setForm(emptyForm);
      setShowForm(false);

      await loadRequests();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create service request.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateRequest(
    event: FormEvent,
  ) {
    event.preventDefault();

    if (!editingRequest) {
      return;
    }

    if (!form.customerId) {
      setError('Please select a customer.');
      return;
    }

    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }

    if (!form.description.trim()) {
      setError('Description is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error(
          'You are not authenticated.',
        );
      }

      const response = await fetch(
        `${API_URL}/service-requests/${editingRequest.id}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            customerId: form.customerId,
            title: form.title,
            description: form.description,
            priority: form.priority,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to update service request.',
        );
      }

      setForm(emptyForm);
      setEditingRequest(null);
      setShowForm(false);

      await loadRequests();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update service request.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteRequest(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this service request?',
    );

    if (!confirmed) {
      return;
    }

    try {
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error(
          'You are not authenticated.',
        );
      }

      const response = await fetch(
        `${API_URL}/service-requests/${id}`,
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
          'Failed to delete service request.',
        );
      }

      setRequests((current) =>
        current.filter(
          (request) => request.id !== id,
        ),
      );

      if (viewingRequest?.id === id) {
        setViewingRequest(null);
      }
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete service request.',
      );
    }
  }

  function getPriorityClasses(
    priority: string,
  ) {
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

  function formatDate(date: string) {
    return new Date(date).toLocaleString();
  }

  return (
    <DashboardLayout title="Service Requests">
      <div className="space-y-6">

        {/* Page Header */}
        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Service Requests
            </h2>

            <p className="mt-1 text-slate-600">
              Manage customer service requests.
            </p>
          </div>

          <div className="flex gap-3">

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                if (showForm) {
                  cancelForm();
                } else {
                  startCreate();
                }
              }}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              {showForm
                ? 'Cancel'
                : 'New Service Request'}
            </button>

          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <form
            onSubmit={
              editingRequest
                ? updateRequest
                : createRequest
            }
            className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >

            <h3 className="text-lg font-semibold text-slate-900">
              {editingRequest
                ? 'Edit Service Request'
                : 'Create Service Request'}
            </h3>

            <div className="mt-5 grid gap-4 md:grid-cols-2">

              {/* Customer */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Customer *
                </label>

                <select
                  value={form.customerId}
                  onChange={(event) =>
                    updateField(
                      'customerId',
                      event.target.value,
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select customer
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Priority *
                </label>

                <select
                  value={form.priority}
                  onChange={(event) =>
                    updateField(
                      'priority',
                      event.target.value,
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

              {/* Title */}
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Title *
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    updateField(
                      'title',
                      event.target.value,
                    )
                  }
                  placeholder="AC repair"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description *
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      'description',
                      event.target.value,
                    )
                  }
                  rows={5}
                  placeholder="Describe the customer's service requirement..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            <div className="mt-6 flex gap-3">

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 px-5 py-2.5 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingRequest
                    ? 'Save Changes'
                    : 'Create Request'}
              </button>

              <button
                type="button"
                onClick={cancelForm}
                className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

            </div>
          </form>
        )}

        {/* List */}
        <section className="mt-8">

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              Loading service requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">

              <p className="font-medium text-slate-900">
                No service requests yet
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Create your first service request.
              </p>

            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

              <div className="overflow-x-auto">

                <table className="min-w-full">

                  <thead className="border-b bg-slate-50">

                    <tr>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Request
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Customer
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Priority
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Work Order
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Created
                      </th>

                      <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-200">

                    {requests.map((request) => (

                      <tr
                        key={request.id}
                        className="hover:bg-slate-50"
                      >

                        {/* Request */}
                        <td className="px-6 py-4">

                          <button
                            type="button"
                            onClick={() =>
                              setViewingRequest(
                                request,
                              )
                            }
                            className="text-left"
                          >

                            <p className="font-medium text-blue-600 hover:text-blue-800">
                              {request.title}
                            </p>

                            <p className="mt-1 max-w-xs truncate text-sm text-slate-500">
                              {request.description}
                            </p>

                          </button>

                        </td>

                        {/* Customer */}
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {request.customer?.name ||
                            customers.find(
                              (customer) =>
                                customer.id ===
                                request.customerId,
                            )?.name ||
                            'Unknown customer'}
                        </td>

                        {/* Priority */}
                        <td className="px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityClasses(
                              request.priority,
                            )}`}
                          >
                            {request.priority}
                          </span>

                        </td>

                        {/* Work Order */}
                        <td className="px-6 py-4 text-sm">

                          {request.workOrders &&
                            request.workOrders.length > 0 ? (
                            <div>

                              <p className="font-medium text-slate-900">
                                {
                                  request
                                    .workOrders[0]
                                    .title
                                }
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {
                                  request
                                    .workOrders[0]
                                    .status
                                }
                              </p>

                            </div>
                          ) : (
                            <span className="text-slate-400">
                              Not created
                            </span>
                          )}

                        </td>

                        {/* Created */}
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(
                            request.createdAt,
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">

                          <div className="flex justify-end gap-4">

                            <button
                              type="button"
                              onClick={() =>
                                setViewingRequest(
                                  request,
                                )
                              }
                              className="text-sm font-medium text-blue-600 hover:text-blue-800"
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                startEdit(request)
                              }
                              className="text-sm font-medium text-slate-600 hover:text-slate-900"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                deleteRequest(
                                  request.id,
                                )
                              }
                              className="text-sm font-medium text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </div>
          )}

        </section>

      </div>

      {/* View Modal */}
      {viewingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="flex items-start justify-between">

              <div>

                <h3 className="text-xl font-bold text-slate-900">
                  Service Request Details
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {viewingRequest.id}
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setViewingRequest(null)
                }
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>

            </div>

            <div className="mt-6 space-y-5">

              <Detail
                label="Title"
                value={viewingRequest.title}
              />

              <Detail
                label="Customer"
                value={
                  viewingRequest.customer?.name ||
                  customers.find(
                    (customer) =>
                      customer.id ===
                      viewingRequest.customerId,
                  )?.name
                }
              />

              <Detail
                label="Description"
                value={
                  viewingRequest.description
                }
              />

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Priority
                </p>

                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPriorityClasses(
                    viewingRequest.priority,
                  )}`}
                >
                  {viewingRequest.priority}
                </span>
              </div>

              <Detail
                label="Created"
                value={formatDate(
                  viewingRequest.createdAt,
                )}
              />

              <div>

                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Work Order
                </p>

                {viewingRequest.workOrders &&
                  viewingRequest.workOrders.length >
                  0 ? (
                  <div className="mt-2 rounded-lg bg-slate-50 p-3">

                    <p className="font-medium text-slate-900">
                      {
                        viewingRequest
                          .workOrders[0].title
                      }
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Status:{' '}
                      {
                        viewingRequest
                          .workOrders[0].status
                      }
                    </p>

                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    No work order created yet.
                  </p>
                )}

              </div>

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() =>
                  startEdit(viewingRequest)
                }
                className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() =>
                  setViewingRequest(null)
                }
                className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}
    </DashboardLayout>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div className="border-b border-slate-100 pb-3">

      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm text-slate-900">
        {value || '—'}
      </p>

    </div>
  );
}