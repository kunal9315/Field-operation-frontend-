'use client';

import { FormEvent, useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

type Role =
  | 'ADMIN'
  | 'DISPATCHER'
  | 'TECHNICIAN'
  | 'INVENTORY_MANAGER'
  | 'FINANCE'
  | 'VIEWER';

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  roles?: {
    role: {
      type: Role;
      name: string;
    };
  }[];
  technician?: {
    id: string;
    phone: string | null;
    isAvailable: boolean;
  } | null;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const roles: Role[] = [
  'ADMIN',
  'DISPATCHER',
  'TECHNICIAN',
  'INVENTORY_MANAGER',
  'FINANCE',
  'VIEWER',
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'TECHNICIAN' as Role,
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        setError('You are not logged in.');
        return;
      }

      const response = await fetch(
        `${API_URL}/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch users: ${response.status}`,
        );
      }

      const data = await response.json();

      setUsers(data);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load users',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');

      const token = localStorage.getItem('accessToken');

      if (!token) {
        setError('You are not logged in.');
        return;
      }

      const response = await fetch(
        `${API_URL}/users`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            password: form.password,
            role: form.role,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          `Failed to create user: ${response.status}`,
        );
      }

      setForm({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'TECHNICIAN',
      });

      setShowForm(false);

      await loadUsers();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create user',
      );
    } finally {
      setSaving(false);
    }
  };

  const getRole = (user: User) => {
    return user.roles?.[0]?.role?.type || '—';
  };

  return (
    <DashboardLayout title="Team & Users">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Users
            </h2>

            <p className="mt-1 text-slate-600">
              Manage users and technicians.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError('');
            }}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            {showForm ? 'Cancel' : '+ Create User'}
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {showForm && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Create User
            </h3>

            <form
              onSubmit={handleSubmit}
              className="mt-5 grid gap-5 sm:grid-cols-2"
            >
              <div>
                <label className="text-sm font-medium text-slate-700">
                  First Name
                </label>

                <input
                  required
                  value={form.firstName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      firstName: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-slate-500"
                  placeholder="John"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Last Name
                </label>

                <input
                  required
                  value={form.lastName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      lastName: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-slate-500"
                  placeholder="Doe"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Email
                </label>

                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-slate-500"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Password
                </label>

                <input
                  required
                  type="password"
                  minLength={8}
                  value={form.password}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      password: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-slate-500"
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Role
                </label>

                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value as Role,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-slate-500"
                >
                  {roles.map((role) => (
                    <option
                      key={role}
                      value={role}
                    >
                      {role.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? 'Creating...'
                    : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="font-semibold text-slate-900">
              All Users
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {users.length} user
              {users.length === 1 ? '' : 's'}
            </p>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-slate-500">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-500">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-500">
                      User
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-500">
                      Email
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-500">
                      Role
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-500">
                      Status
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-500">
                      Availability
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {users.map((item) => {
                    const role = getRole(item);

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-900">
                            {item.firstName}{' '}
                            {item.lastName}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {item.email}
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                            {role.replaceAll(
                              '_',
                              ' ',
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-700">
                            {item.status}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {role === 'TECHNICIAN' ? (
                            <span
                              className={
                                item.technician
                                  ?.isAvailable
                                  ? 'text-sm font-medium text-green-600'
                                  : 'text-sm font-medium text-red-600'
                              }
                            >
                              {item.technician
                                ?.isAvailable
                                ? 'Available'
                                : 'Unavailable'}
                            </span>
                          ) : (
                            <span className="text-sm text-slate-400">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}