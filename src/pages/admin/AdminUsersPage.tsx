import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ConfirmDialog, StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { User, UserRole } from '../../types/marketplace';
import { formatShortDate } from '../../utils/commerce';

export function AdminUsersPage() {
  const { state, currentUser, toggleUserStatus } = useMarketplace();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<User | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (q && !`${u.name} ${u.email}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.users, search, roleFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">User Directory</h1>
          <p className="text-xs text-[#6E6E68]">
            Inspect and activate or deactivate demonstration accounts across roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#6E6E68]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              aria-label="Search users"
              className="ml-2 w-48 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            aria-label="Filter users by role"
            className="border border-[#D8D5CD] bg-white px-3 py-1.5 text-xs"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="seller">Sellers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DFDDD5] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Joined</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`cursor-pointer hover:bg-[#FAF9F6] ${
                    selectedUser?.id === user.id ? 'bg-[#F3F2ED]' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#20211F]">{user.name}</p>
                    <p className="font-mono text-[11px] text-[#6E6E68]">{user.email}</p>
                  </td>
                  <td className="py-3 px-4 capitalize text-[#4C4C47]">{user.role}</td>
                  <td className="py-3 px-4 text-[#6E6E68]">{formatShortDate(user.joinedAt)}</td>
                  <td className="py-3 px-4">
                    <StatusTag
                      status={user.status === 'active' ? 'positive' : 'danger'}
                      label={user.status === 'active' ? 'Active' : 'Inactive'}
                    />
                  </td>
                  <td
                    className="py-3 px-4 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {user.id === currentUser?.id ? (
                      <span className="text-[11px] text-[#6E6E68]">Current session</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(user)}
                        className={`px-2.5 py-1 text-xs font-medium border cursor-pointer ${
                          user.status === 'active'
                            ? 'border-[#E9C3C3] text-[#8E2A2A] hover:bg-[#FBECEC]'
                            : 'border-[#C9DDD0] text-[#27513B] hover:bg-[#EEF4F0]'
                        }`}
                      >
                        {user.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#DFDDD5] p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#20211F]">Account Details</h2>
          {selectedUser ? (
            <dl className="space-y-2.5 text-xs">
              <div>
                <dt className="text-[#6E6E68]">Name</dt>
                <dd className="font-semibold text-sm text-[#20211F]">{selectedUser.name}</dd>
              </div>
              <div>
                <dt className="text-[#6E6E68]">Email</dt>
                <dd className="font-mono">{selectedUser.email}</dd>
              </div>
              <div>
                <dt className="text-[#6E6E68]">Role</dt>
                <dd className="capitalize">{selectedUser.role}</dd>
              </div>
              <div>
                <dt className="text-[#6E6E68]">Orders Placed</dt>
                <dd className="font-mono">
                  {state.orders.filter((o) => o.customerId === selectedUser.id).length}
                </dd>
              </div>
              <div>
                <dt className="text-[#6E6E68]">Joined</dt>
                <dd>{formatShortDate(selectedUser.joinedAt)}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-xs text-[#6E6E68]">
              Select a user row to inspect profile details and order activity.
            </p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.status === 'active' ? 'Deactivate Account' : 'Activate Account'
        }
        description={
          confirmTarget?.status === 'active'
            ? `Prevent ${confirmTarget.name} (${confirmTarget.email}) from signing in to the demonstration platform?`
            : `Restore active demonstration access for ${confirmTarget?.name ?? ''}?`
        }
        confirmLabel={confirmTarget?.status === 'active' ? 'Deactivate' : 'Activate'}
        tone={confirmTarget?.status === 'active' ? 'danger' : 'primary'}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (confirmTarget) {
            toggleUserStatus(
              confirmTarget.id,
              confirmTarget.status === 'active' ? 'inactive' : 'active'
            );
          }
          setConfirmTarget(null);
        }}
      />
    </div>
  );
}
