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

type ServiceRequest = {
  id: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
};

type TechnicianUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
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

type WorkOrderEvent = {
  id: string;
  workOrderId: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

type WorkOrder = {
  id: string;
  organizationId: string;
  customerId: string;
  serviceRequestId: string;
  title: string;
  description: string;
  status:
  | 'NEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  scheduledStart: string | null;
  scheduledEnd: string | null;
  createdAt: string;
  updatedAt: string;
  customer: Customer;
  serviceRequest: ServiceRequest;
  assignments: WorkOrderAssignment[];
  events: WorkOrderEvent[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function WorkOrderDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [workOrder, setWorkOrder] =
    useState<WorkOrder | null>(null);

  const [technicians, setTechnicians] =
    useState<Technician[]>([]);

  const [selectedTechnician, setSelectedTechnician] =
    useState('');

  const [loading, setLoading] = useState(true);
  const [loadingTechnicians, setLoadingTechnicians] =
    useState(false);

  const [assigning, setAssigning] = useState(false);
  const [unassigning, setUnassigning] = useState(false);

  const [error, setError] = useState('');
  const [assignmentMessage, setAssignmentMessage] =
    useState('');

  const [selectedStatus, setSelectedStatus] =
    useState<WorkOrder['status']>('NEW');

  const [updatingStatus, setUpdatingStatus] =
    useState(false);

  const [statusMessage, setStatusMessage] =
    useState('');

  /*
   * LOAD WORK ORDER
   */
  useEffect(() => {
    if (params.id) {
      loadWorkOrder();
      loadTechnicians();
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
      setSelectedStatus(data.status);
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

  /*
   * LOAD TECHNICIANS
   */
  async function loadTechnicians() {
    try {
      setLoadingTechnicians(true);

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in');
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
          'Failed to load technicians',
        );
      }

      setTechnicians(data);
    } catch (err) {
      console.error(
        'Failed to load technicians:',
        err,
      );

      setAssignmentMessage(
        err instanceof Error
          ? err.message
          : 'Failed to load technicians',
      );
    } finally {
      setLoadingTechnicians(false);
    }
  }

  /*
   * GET CURRENT ASSIGNMENT
   */
  function getCurrentAssignment() {
    return workOrder?.assignments?.find(
      (assignment) =>
        assignment.unassignedAt === null,
    );
  }

  /*
   * ASSIGN TECHNICIAN
   */
  async function assignTechnician() {
    if (!workOrder) {
      return;
    }

    if (!selectedTechnician) {
      setAssignmentMessage(
        'Please select a technician.',
      );
      return;
    }

    try {
      setAssigning(true);
      setAssignmentMessage('');
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in');
      }

      const response = await fetch(
        `${API_URL}/work-orders/${workOrder.id}/assign`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            technicianId: selectedTechnician,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to assign technician',
        );
      }

      setAssignmentMessage(
        'Technician assigned successfully.',
      );

      setSelectedTechnician('');

      await loadWorkOrder();
    } catch (err) {
      setAssignmentMessage(
        err instanceof Error
          ? err.message
          : 'Failed to assign technician',
      );
    } finally {
      setAssigning(false);
    }
  }

  /*
   * UNASSIGN TECHNICIAN
   */
  async function unassignTechnician() {
    if (!workOrder) {
      return;
    }

    try {
      setUnassigning(true);
      setAssignmentMessage('');
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in');
      }

      const response = await fetch(
        `${API_URL}/work-orders/${workOrder.id}/assign`,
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
          'Failed to unassign technician',
        );
      }

      setAssignmentMessage(
        'Technician unassigned successfully.',
      );

      await loadWorkOrder();
    } catch (err) {
      setAssignmentMessage(
        err instanceof Error
          ? err.message
          : 'Failed to unassign technician',
      );
    } finally {
      setUnassigning(false);
    }
  }

  /*
   * UPDATE STATUS
   */
  async function updateStatus() {
    if (!workOrder) {
      return;
    }

    if (selectedStatus === workOrder.status) {
      setStatusMessage(
        'Please select a different status.',
      );
      return;
    }

    try {
      setUpdatingStatus(true);
      setStatusMessage('');
      setError('');

      const token =
        localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('You are not logged in');
      }

      const response = await fetch(
        `${API_URL}/work-orders/${workOrder.id}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: selectedStatus,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to update status',
        );
      }

      setWorkOrder(data);
      setSelectedStatus(data.status);

      setStatusMessage(
        'Work order status updated successfully.',
      );
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? err.message
          : 'Failed to update status',
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  /*
   * FORMAT DATE
   */
  function formatDate(date: string | null) {
    if (!date) {
      return 'Not scheduled';
    }

    return new Date(date).toLocaleString();
  }

  /*
   * PRIORITY CLASSES
   */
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

  /*
   * STATUS CLASSES
   */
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
      <DashboardLayout title="Work Order Details">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-8 text-center shadow-xs border border-slate-200">
          <p className="text-slate-600 text-sm">
            Loading work order...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !workOrder) {
    return (
      <DashboardLayout title="Work Order Details">
        <div className="mx-auto max-w-5xl rounded-2xl border border-red-200 bg-red-50 p-8">
          <h1 className="text-xl font-bold text-red-800">
            Unable to load work order
          </h1>

          <p className="mt-2 text-sm text-red-700">
            {error || 'Work order not found'}
          </p>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={loadWorkOrder}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() =>
                router.push('/work-orders')
              }
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back to Work Orders
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const currentAssignment =
    getCurrentAssignment();

  return (
    <DashboardLayout
      title={`Work Order #${workOrder.id.slice(0, 8)}`}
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
      <div className="mx-auto max-w-5xl space-y-6">

        {/* BACK */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() =>
              router.push('/work-orders')
            }
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Work Orders
          </button>
        </div>

        {/* WORK ORDER HEADER */}
        <section className="rounded-xl bg-white p-8 shadow-sm">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-sm text-slate-500">
                Work Order
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {workOrder.title}
              </h2>

              <p className="mt-3 text-sm text-slate-500">
                ID: {workOrder.id}
              </p>
            </div>

            <div className="flex gap-3">
              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusClasses(
                  workOrder.status,
                )}`}
              >
                {workOrder.status}
              </span>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${getPriorityClasses(
                  workOrder.priority,
                )}`}
              >
                {workOrder.priority}
              </span>
            </div>
          </div>
        </section>

        {/* UPDATE STATUS */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Update Work Order Status
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Change the current status of this work order.
          </p>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Status
              </label>

              <select
                id="status"
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(
                    e.target.value as WorkOrder['status'],
                  )
                }
                disabled={updatingStatus}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="NEW">New</option>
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

            <button
              type="button"
              onClick={updateStatus}
              disabled={
                updatingStatus ||
                selectedStatus === workOrder.status
              }
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {updatingStatus
                ? 'Updating...'
                : 'Update Status'}
            </button>
          </div>

          {statusMessage && (
            <p
              className={`mt-4 text-sm ${statusMessage.includes(
                'successfully',
              )
                  ? 'text-green-600'
                  : 'text-red-600'
                }`}
            >
              {statusMessage}
            </p>
          )}
        </section>

        {/* WORK ORDER INFORMATION + CUSTOMER */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">

          {/* WORK ORDER INFORMATION */}
          <section className="rounded-xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Work Order Information
            </h2>

            <div className="mt-8 space-y-6">
              <div>
                <p className="text-sm text-slate-500">
                  DESCRIPTION
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {workOrder.description}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  SCHEDULED START
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {formatDate(
                    workOrder.scheduledStart,
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  SCHEDULED END
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {formatDate(
                    workOrder.scheduledEnd,
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  CREATED
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {formatDate(workOrder.createdAt)}
                </p>
              </div>
            </div>
          </section>

          {/* CUSTOMER */}
          <section className="rounded-xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Customer
            </h2>

            <div className="mt-8 space-y-6">
              <div>
                <p className="text-sm text-slate-500">
                  NAME
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {workOrder.customer?.name ||
                    'Unknown customer'}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  EMAIL
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {workOrder.customer?.email ||
                    'Not available'}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  PHONE
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {workOrder.customer?.phone ||
                    'Not available'}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  ADDRESS
                </p>

                <p className="mt-1 text-base text-slate-900">
                  {workOrder.customer?.address},{' '}
                  {workOrder.customer?.city},{' '}
                  {workOrder.customer?.state},{' '}
                  {workOrder.customer?.postalCode}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ASSIGN TECHNICIAN */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Assign Technician
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Assign an available technician to this
              work order.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="technician"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Technician
              </label>

              <select
                id="technician"
                value={selectedTechnician}
                onChange={(e) =>
                  setSelectedTechnician(
                    e.target.value,
                  )
                }
                disabled={
                  assigning ||
                  loadingTechnicians
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {loadingTechnicians
                    ? 'Loading technicians...'
                    : 'Select technician'}
                </option>

                {technicians.map((technician) => (
                  <option
                    key={technician.id}
                    value={technician.id}
                    disabled={
                      !technician.isAvailable
                    }
                  >
                    {technician.user.firstName}{' '}
                    {technician.user.lastName}
                    {!technician.isAvailable
                      ? ' — Unavailable'
                      : ' — Available'}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={assignTechnician}
              disabled={
                assigning ||
                !selectedTechnician
              }
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {assigning
                ? 'Assigning...'
                : 'Assign Technician'}
            </button>
          </div>

          {technicians.length === 0 &&
            !loadingTechnicians && (
              <p className="mt-4 text-sm text-orange-600">
                No technicians are available.
              </p>
            )}

          {assignmentMessage && (
            <p
              className={`mt-4 text-sm ${assignmentMessage.includes(
                'successfully',
              )
                  ? 'text-green-600'
                  : 'text-red-600'
                }`}
            >
              {assignmentMessage}
            </p>
          )}
        </section>

        {/* CURRENT ASSIGNED TECHNICIAN */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Assigned Technician
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Technician currently assigned to this
                work order.
              </p>
            </div>

            {currentAssignment && (
              <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                Assigned
              </span>
            )}
          </div>

          <div className="mt-6">
            {currentAssignment ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col justify-between gap-6 sm:flex-row">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {
                        currentAssignment
                          .technician.user
                          .firstName
                      }{' '}
                      {
                        currentAssignment
                          .technician.user
                          .lastName
                      }
                    </h3>

                    <p className="mt-2 text-slate-700">
                      {
                        currentAssignment
                          .technician.user
                          .email
                      }
                    </p>

                    <p className="mt-1 text-slate-700">
                      {currentAssignment.technician
                        .phone ||
                        'No phone number'}
                    </p>

                    <p className="mt-4 text-sm text-slate-500">
                      Assigned at:{' '}
                      {formatDate(
                        currentAssignment.assignedAt,
                      )}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-4 sm:items-end">
                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${currentAssignment
                          .technician.isAvailable
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                        }`}
                    >
                      {currentAssignment
                        .technician.isAvailable
                        ? 'Available'
                        : 'Unavailable'}
                    </span>

                    <button
                      type="button"
                      onClick={
                        unassignTechnician
                      }
                      disabled={unassigning}
                      className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {unassigning
                        ? 'Unassigning...'
                        : 'Unassign Technician'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <p className="text-base font-medium text-slate-700">
                  No technician assigned
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Select a technician above to assign
                  one to this work order.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* SERVICE REQUEST */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Service Request
          </h2>

          <div className="mt-6">
            <h3 className="text-lg font-medium text-slate-900">
              {workOrder.serviceRequest?.title}
            </h3>

            <p className="mt-3 text-base text-slate-700">
              {workOrder.serviceRequest?.description}
            </p>

            <span
              className={`mt-6 inline-block rounded-full px-4 py-2 text-sm font-semibold ${getPriorityClasses(
                workOrder.serviceRequest?.priority,
              )}`}
            >
              {workOrder.serviceRequest?.priority}
            </span>
          </div>
        </section>

        {/* ASSIGNMENT HISTORY */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Assignment History
          </h2>

          <div className="mt-6 space-y-4">
            {workOrder.assignments?.length > 0 ? (
              workOrder.assignments.map(
                (assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-5"
                  >
                    <div>
                      <p className="text-base font-medium text-slate-900">
                        {
                          assignment.technician
                            .user.firstName
                        }{' '}
                        {
                          assignment.technician
                            .user.lastName
                        }
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Assigned:{' '}
                        {formatDate(
                          assignment.assignedAt,
                        )}
                      </p>

                      {assignment.unassignedAt && (
                        <p className="mt-1 text-sm text-red-500">
                          Unassigned:{' '}
                          {formatDate(
                            assignment.unassignedAt,
                          )}
                        </p>
                      )}
                    </div>

                    {!assignment.unassignedAt ? (
                      <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                        Current
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">
                        Previous
                      </span>
                    )}
                  </div>
                ),
              )
            ) : (
              <p className="text-sm text-slate-500">
                No assignment history available.
              </p>
            )}
          </div>
        </section>

        {/* WORK ORDER EVENTS */}
        <section className="mt-6 rounded-xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Work Order Events
          </h2>

          <div className="mt-6 space-y-4">
            {workOrder.events?.length > 0 ? (
              workOrder.events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                        event.status,
                      )}`}
                    >
                      {event.status}
                    </span>

                    <span className="text-sm text-slate-500">
                      {formatDate(event.createdAt)}
                    </span>
                  </div>

                  {event.notes && (
                    <p className="mt-3 text-sm text-slate-700">
                      {event.notes}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                No events available.
              </p>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}