'use client';

import { FormEvent, useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

type Customer = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  createdAt: string;
  updatedAt: string;
};

type CustomerForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
};

const emptyForm: CustomerForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState<CustomerForm>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] =
    useState<Customer | null>(null);

  async function loadCustomers() {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not authenticated.');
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

      if (!response.ok) {
        throw new Error(
          `Failed to load customers: ${response.status}`,
        );
      }

      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load customers.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  function updateField(
    field: keyof CustomerForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function customerToForm(customer: Customer): CustomerForm {
    return {
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      state: customer.state || '',
      postalCode: customer.postalCode || '',
    };
  }

  function startEdit(customer: Customer) {
    setEditingCustomer(customer);
    setForm(customerToForm(customer));
    setShowForm(true);
    setViewingCustomer(null);
    setError('');
  }

  function cancelForm() {
    setShowForm(false);
    setEditingCustomer(null);
    setForm(emptyForm);
    setError('');
  }

  async function createCustomer(event: FormEvent) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError('Customer name is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not authenticated.');
      }

      const response = await fetch(
        `${API_URL}/customer`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email || undefined,
            phone: form.phone || undefined,
            address: form.address || undefined,
            city: form.city || undefined,
            state: form.state || undefined,
            postalCode: form.postalCode || undefined,
          }),
        },
      );

      if (!response.ok) {
        const message = await response.text();

        throw new Error(
          message ||
          `Failed to create customer: ${response.status}`,
        );
      }

      setForm(emptyForm);
      setShowForm(false);

      await loadCustomers();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create customer.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateCustomer(event: FormEvent) {
    event.preventDefault();

    if (!editingCustomer) {
      return;
    }

    if (!form.name.trim()) {
      setError('Customer name is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not authenticated.');
      }

      const response = await fetch(
        `${API_URL}/customer/${editingCustomer.id}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email || undefined,
            phone: form.phone || undefined,
            address: form.address || undefined,
            city: form.city || undefined,
            state: form.state || undefined,
            postalCode: form.postalCode || undefined,
          }),
        },
      );

      if (!response.ok) {
        const message = await response.text();

        throw new Error(
          message ||
          `Failed to update customer: ${response.status}`,
        );
      }

      setForm(emptyForm);
      setEditingCustomer(null);
      setShowForm(false);

      await loadCustomers();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update customer.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this customer?',
    );

    if (!confirmed) {
      return;
    }

    try {
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not authenticated.');
      }

      const response = await fetch(
        `${API_URL}/customer/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const message = await response.text();

        throw new Error(
          message ||
          `Failed to delete customer: ${response.status}`,
        );
      }

      setCustomers((current) =>
        current.filter((customer) => customer.id !== id),
      );

      if (viewingCustomer?.id === id) {
        setViewingCustomer(null);
      }
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete customer.',
      );
    }
  }

  return (
    <DashboardLayout title="Customers">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Customers
            </h2>

            <p className="mt-1 text-slate-600">
              Manage your organization's customers.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (showForm) {
                cancelForm();
              } else {
                setForm(emptyForm);
                setEditingCustomer(null);
                setShowForm(true);
                setError('');
              }
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            {showForm ? 'Cancel' : 'Add Customer'}
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={
              editingCustomer
                ? updateCustomer
                : createCustomer
            }
            className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-slate-900">
              {editingCustomer
                ? 'Edit Customer'
                : 'Add Customer'}
            </h3>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Input
                label="Name *"
                value={form.name}
                onChange={(value) =>
                  updateField('name', value)
                }
                placeholder="Acme Corporation"
              />

              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(value) =>
                  updateField('email', value)
                }
                placeholder="contact@example.com"
              />

              <Input
                label="Phone"
                value={form.phone}
                onChange={(value) =>
                  updateField('phone', value)
                }
                placeholder="+1 555 123 4567"
              />

              <Input
                label="Address"
                value={form.address}
                onChange={(value) =>
                  updateField('address', value)
                }
                placeholder="123 Main Street"
              />

              <Input
                label="City"
                value={form.city}
                onChange={(value) =>
                  updateField('city', value)
                }
                placeholder="New York"
              />

              <Input
                label="State"
                value={form.state}
                onChange={(value) =>
                  updateField('state', value)
                }
                placeholder="NY"
              />

              <Input
                label="Postal Code"
                value={form.postalCode}
                onChange={(value) =>
                  updateField('postalCode', value)
                }
                placeholder="10001"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 px-5 py-2.5 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingCustomer
                    ? 'Save Changes'
                    : 'Create Customer'}
              </button>

              {editingCustomer && (
                <button
                  type="button"
                  onClick={cancelForm}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        <section className="mt-8">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              Loading customers...
            </div>
          ) : customers.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="font-medium text-slate-900">
                No customers yet
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Add your first customer using the button above.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Customer
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Email
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Phone
                      </th>

                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                        Location
                      </th>

                      <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {customers.map((customer) => (
                      <tr key={customer.id}>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() =>
                              setViewingCustomer(customer)
                            }
                            className="text-left"
                          >
                            <p className="font-medium text-blue-600 hover:text-blue-800">
                              {customer.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {customer.id}
                            </p>
                          </button>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {customer.email || '—'}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {customer.phone || '—'}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {[
                            customer.city,
                            customer.state,
                            customer.postalCode,
                          ]
                            .filter(Boolean)
                            .join(', ') || '—'}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-4">
                            <button
                              type="button"
                              onClick={() =>
                                setViewingCustomer(customer)
                              }
                              className="text-sm font-medium text-blue-600 hover:text-blue-800"
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                startEdit(customer)
                              }
                              className="text-sm font-medium text-slate-600 hover:text-slate-900"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                deleteCustomer(customer.id)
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

      {viewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Customer Details
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {viewingCustomer.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewingCustomer(null)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail
                label="Name"
                value={viewingCustomer.name}
              />

              <Detail
                label="Email"
                value={viewingCustomer.email}
              />

              <Detail
                label="Phone"
                value={viewingCustomer.phone}
              />

              <Detail
                label="Address"
                value={viewingCustomer.address}
              />

              <Detail
                label="City"
                value={viewingCustomer.city}
              />

              <Detail
                label="State"
                value={viewingCustomer.state}
              />

              <Detail
                label="Postal Code"
                value={viewingCustomer.postalCode}
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  startEdit(viewingCustomer);
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
              >
                Edit Customer
              </button>

              <button
                type="button"
                onClick={() => setViewingCustomer(null)}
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

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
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