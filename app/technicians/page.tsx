'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

type Technician = {
  id: string;
  organizationId: string;
  userId: string;
  phone: string | null;
  isAvailable: boolean;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
  updatedAt: string;

  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
  };
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function TechniciansPage() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingTechnician, setEditingTechnician] =
    useState<Technician | null>(null);

  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadTechnicians() {
    try {
      setLoading(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        setError('You are not logged in.');
        return;
      }

      const response = await fetch(
        `${API_URL}/users/technicians`,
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
          `Failed to fetch technicians: ${response.status}`,
        );
      }

      setTechnicians(data);
    } catch (err) {
      console.error(
        'Failed to load technicians:',
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load technicians.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTechnicians();
  }, []);

  function openEditModal(technician: Technician) {
    setEditingTechnician(technician);
    setPhone(technician.phone || '');
    setError('');
  }

  function closeEditModal() {
    if (saving) {
      return;
    }

    setEditingTechnician(null);
    setPhone('');
  }

  async function updateTechnician(
    technicianId: string,
    data: {
      phone?: string;
      isAvailable?: boolean;
    },
  ) {
    try {
      setSaving(true);
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in.');
      }

      const response = await fetch(
        `${API_URL}/users/technicians/${technicianId}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message ||
          'Failed to update technician.',
        );
      }

      setTechnicians((current) =>
        current.map((technician) =>
          technician.id === technicianId
            ? result
            : technician,
        ),
      );

      return true;
    } catch (err) {
      console.error(
        'Failed to update technician:',
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update technician.',
      );

      return false;
    } finally {
      setSaving(false);
    }
  }

  async function savePhone() {
    if (!editingTechnician) {
      return;
    }

    const success = await updateTechnician(
      editingTechnician.id,
      {
        phone: phone.trim() || undefined,
      },
    );

    if (success) {
      closeEditModal();
    }
  }

  async function toggleAvailability(
    technician: Technician,
  ) {
    await updateTechnician(
      technician.id,
      {
        isAvailable: !technician.isAvailable,
      },
    );
  }

  return (
    <DashboardLayout
      title="Technicians"
      action={
        <button
          type="button"
          onClick={loadTechnicians}
          disabled={loading}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      }
    >
      <div className="space-y-6">

        {/* Page title */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Technicians
          </h2>

          <p className="mt-2 text-slate-600">
            Manage and view your field technicians.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-red-700">
            {error}
          </div>
        )}

        {/* Technician List */}
        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Loading technicians...
            </div>
          ) : technicians.length === 0 ? (
            <div className="p-8 text-center">

              <p className="font-medium text-slate-900">
                No technicians found
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Create a user with the TECHNICIAN role
                to see them here.
              </p>

            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="border-b bg-slate-50">
                  <tr>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Technician
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Email
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Phone
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Status
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Availability
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Actions
                    </th>

                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">

                  {technicians.map((technician) => (

                    <tr
                      key={technician.id}
                      className="hover:bg-slate-50"
                    >

                      {/* Name */}
                      <td className="px-6 py-4">

                        <p className="font-medium text-slate-900">
                          {technician.user.firstName}{' '}
                          {technician.user.lastName}
                        </p>

                        <p className="text-sm text-slate-500">
                          Technician
                        </p>

                      </td>

                      {/* Email */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {technician.user.email}
                      </td>

                      {/* Phone */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {technician.phone ||
                          'Not provided'}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${technician.user.status ===
                              'ACTIVE'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                            }`}
                        >
                          {technician.user.status}
                        </span>

                      </td>

                      {/* Availability */}
                      <td className="px-6 py-4">

                        <button
                          type="button"
                          onClick={() =>
                            toggleAvailability(
                              technician,
                            )
                          }
                          disabled={saving}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition ${technician.isAvailable
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                        >
                          {technician.isAvailable
                            ? 'Available'
                            : 'Unavailable'}
                        </button>

                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">

                        <button
                          type="button"
                          onClick={() =>
                            openEditModal(
                              technician,
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>
          )}

        </div>

      </div>

      {/* Edit Modal */}
      {editingTechnician && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="flex items-start justify-between">

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Edit Technician
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Update technician information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="text-xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>

            </div>

            {/* Technician name */}
            <div className="mt-6">

              <p className="text-sm text-slate-500">
                Technician
              </p>

              <p className="mt-1 font-medium text-slate-900">
                {editingTechnician.user.firstName}{' '}
                {editingTechnician.user.lastName}
              </p>

            </div>

            {/* Email */}
            <div className="mt-4">

              <p className="text-sm text-slate-500">
                Email
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {editingTechnician.user.email}
              </p>

            </div>

            {/* Phone */}
            <div className="mt-6">

              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone Number
              </label>

              <input
                id="phone"
                type="text"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value)
                }
                placeholder="Enter phone number"
                disabled={saving}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* Availability */}
            <div className="mt-5 flex items-center justify-between rounded-lg bg-slate-50 p-4">

              <div>
                <p className="text-sm font-medium text-slate-900">
                  Availability
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Change availability from the main list.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${editingTechnician.isAvailable
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                  }`}
              >
                {editingTechnician.isAvailable
                  ? 'Available'
                  : 'Unavailable'}
              </span>

            </div>

            {/* Buttons */}
            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={savePhone}
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>

          </div>

        </div>
      )}
    </DashboardLayout>
  );
}