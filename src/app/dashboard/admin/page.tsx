'use client';

/**
 * Admin Users Page
 *
 * Allows admins to view all users and manage their roles.
 * Features:
 * - User list with email, role, and registration date
 * - Role change dropdown with confirmation
 * - Success/error feedback
 * - Loading and empty states
 */

import { useState, useEffect, useCallback } from 'react';
import { DATE_SHORT, formatDateTime } from '@/lib/format-date';
import { toast } from 'sonner';
import { getUsers, type UserWithRole } from '@/lib/actions/admin';
import { UserRoleSelect } from '@/components/admin/user-role-select';
import type { Role } from '@/lib/constants/roles';

// =============================================================================
// Role Badge Component
// =============================================================================

function RoleBadge({ role }: { role: Role }) {
  const config: Record<Role, { bg: string; text: string }> = {
    admin: { bg: 'bg-purple-500/15', text: 'text-purple-400' },
    organizer: { bg: 'bg-primary/15', text: 'text-primary' },
    vendor: { bg: 'bg-foreground/10', text: 'text-foreground' },
  };

  const { bg, text } = config[role];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${bg} ${text}`}
    >
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </span>
  );
}

// =============================================================================
// Format Date Helper
// =============================================================================

// =============================================================================
// Loading Skeleton
// =============================================================================

function TableSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-border-subtle bg-surface rounded-lg border">
        {/* Header skeleton */}
        <div className="border-border-subtle bg-surface-bright border-b px-6 py-3">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-surface-bright h-4 w-16 rounded" />
            <div className="bg-surface-bright h-4 w-12 rounded" />
            <div className="bg-surface-bright h-4 w-20 rounded" />
            <div className="bg-surface-bright h-4 w-16 rounded" />
          </div>
        </div>
        {/* Row skeletons */}
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="border-border-subtle border-b px-6 py-4 last:border-0">
            <div className="grid grid-cols-4 items-center gap-4">
              <div className="bg-surface-bright h-4 w-48 rounded" />
              <div className="bg-surface-bright h-6 w-20 rounded-full" />
              <div className="bg-surface-bright h-4 w-24 rounded" />
              <div className="bg-surface-bright h-8 w-28 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// =============================================================================
// Empty State
// =============================================================================

function EmptyState() {
  return (
    <div className="border-border-subtle bg-surface rounded-lg border p-12 text-center">
      <div className="bg-surface-bright mx-auto flex h-12 w-12 items-center justify-center rounded-full">
        <UsersIcon className="text-muted-foreground h-6 w-6" />
      </div>
      <h3 className="text-foreground mt-4 text-sm font-medium">No users found</h3>
      <p className="text-muted mt-1 text-sm">Users will appear here once they sign up.</p>
    </div>
  );
}

// =============================================================================
// Error State
// =============================================================================

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <ExclamationIcon className="h-5 w-5 text-red-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-medium text-red-400">Failed to load users</h3>
          <p className="mt-1 text-sm text-red-400/80">{message}</p>
          <button
            onClick={onRetry}
            className="mt-3 text-sm font-medium text-red-400 hover:text-red-300"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// Icons
// =============================================================================

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
      />
    </svg>
  );
}

function ExclamationIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
      />
    </svg>
  );
}

// =============================================================================
// Users Request
// =============================================================================

type UsersOutcome = { users: UserWithRole[]; error: null } | { users: null; error: string };

// The request alone, with no component state, so the first load (from an effect) and
// a retry (from an event handler) share it.
async function requestUsers(): Promise<UsersOutcome> {
  try {
    const result = await getUsers();

    if (!result.success) {
      return { users: null, error: result.error || 'Failed to fetch users' };
    }

    return { users: result.data || [], error: null };
  } catch (err) {
    console.error('Fetch users error:', err);
    return { users: null, error: 'An unexpected error occurred' };
  }
}

// =============================================================================
// Main Page Component
// =============================================================================

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Put a finished request on screen: the list, or the error with the list left as is
  const applyOutcome = useCallback((outcome: UsersOutcome) => {
    if (outcome.error !== null) {
      setError(outcome.error);
    } else {
      setUsers(outcome.users);
    }
    setIsLoading(false);
  }, []);

  // Retry and refresh: back to the loading state first, then the request
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    applyOutcome(await requestUsers());
  }, [applyOutcome]);

  // Fetch users on mount. State starts as loading with no error, so the first load
  // needs no reset; the outcome is applied from the request's callback.
  useEffect(() => {
    let cancelled = false;
    requestUsers().then((outcome) => {
      if (!cancelled) applyOutcome(outcome);
    });
    return () => {
      cancelled = true;
    };
  }, [applyOutcome]);

  // Handle role change - update local state and show success
  function handleRoleChange(userId: string, newRole: Role) {
    setUsers((prevUsers) =>
      prevUsers.map((user) => (user.id === userId ? { ...user, role: newRole } : user))
    );
    toast.success('User role updated');
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-foreground text-2xl font-bold">User Management</h1>
        <p className="text-muted mt-1 text-sm">
          View all users and manage their roles. Changes take effect immediately.
        </p>
      </div>

      {/* Stats Summary */}
      {!isLoading && !error && users.length > 0 && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="border-border-subtle bg-surface rounded-lg border p-4">
            <p className="text-muted text-sm font-medium">Total Users</p>
            <p className="text-foreground mt-1 text-2xl font-bold">{users.length}</p>
          </div>
          <div className="border-border-subtle bg-surface rounded-lg border p-4">
            <p className="text-muted text-sm font-medium">Organizers</p>
            <p className="text-primary mt-1 text-2xl font-bold">
              {users.filter((u) => u.role === 'organizer').length}
            </p>
          </div>
          <div className="border-border-subtle bg-surface rounded-lg border p-4">
            <p className="text-muted text-sm font-medium">Admins</p>
            <p className="mt-1 text-2xl font-bold text-purple-400">
              {users.filter((u) => u.role === 'admin').length}
            </p>
          </div>
        </div>
      )}

      {/* Content Area */}
      {isLoading ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : users.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="border-border-subtle bg-surface overflow-hidden rounded-lg border">
          {/* Table Header */}
          <div className="border-border-subtle bg-surface-bright border-b px-6 py-3">
            <div className="text-muted grid grid-cols-12 gap-4 text-xs font-medium tracking-wider uppercase">
              <div className="col-span-5">Email</div>
              <div className="col-span-2">Current Role</div>
              <div className="col-span-2">Joined</div>
              <div className="col-span-3">Change Role</div>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-border-subtle divide-y">
            {users.map((user) => (
              <div key={user.id} className="hover:bg-surface-bright px-6 py-4">
                <div className="grid grid-cols-12 items-center gap-4">
                  {/* Email */}
                  <div className="col-span-5">
                    <p className="text-foreground truncate text-sm font-medium">{user.email}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      ID: {user.id.slice(0, 8)}...
                    </p>
                  </div>

                  {/* Current Role */}
                  <div className="col-span-2">
                    <RoleBadge role={user.role} />
                  </div>

                  {/* Joined Date */}
                  <div className="col-span-2">
                    <p className="text-muted text-sm">
                      {formatDateTime(user.createdAt, DATE_SHORT)}
                    </p>
                  </div>

                  {/* Role Selector */}
                  <div className="col-span-3">
                    <UserRoleSelect
                      userId={user.id}
                      userEmail={user.email}
                      currentRole={user.role}
                      onRoleChange={(newRole) => handleRoleChange(user.id, newRole)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
