import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Check, DollarSign, Package, ShoppingBag, Store, Users, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import { computeAdminMetrics, formatCurrency, formatShortDate } from '../../utils/commerce';

export function AdminDashboardPage() {
  const { state, updateSellerApproval } = useMarketplace();
  const metrics = computeAdminMetrics(
    state.users,
    state.sellers,
    state.products,
    state.orders,
    state.categories
  );

  const pendingSellersList = state.sellers.filter((s) => s.approvalStatus === 'pending');

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#DFDDD5] p-4">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Total Customers</span>
            <Users className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {metrics.totalCustomers}
          </p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-4">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Total Sellers</span>
            <Store className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {metrics.totalSellers}
          </p>
          <p className="text-[11px] text-[#855814] mt-0.5">
            {metrics.pendingSellers} pending approval
          </p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-4">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Total Products</span>
            <Package className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {metrics.totalProducts}
          </p>
          <p className="text-[11px] text-[#855814] mt-0.5">
            {metrics.pendingProducts} awaiting review
          </p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-4">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {metrics.totalOrders}
          </p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-4">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Platform Revenue (Demo)</span>
            <DollarSign className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
            {formatCurrency(metrics.demoGmv)}
          </p>
          <p className="text-[11px] text-[#6E6E68] mt-0.5">Simulated GMV total</p>
        </div>
      </div>

      {/* Analytics + Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#20211F]">
                Platform GMV & Order Trends (Demo Data)
              </h2>
              <p className="text-xs text-[#6E6E68]">
                Simulated marketplace transaction volume over 6 months
              </p>
            </div>
            <Link
              to="/admin/analytics"
              className="text-xs font-medium text-[#315C46] hover:underline"
            >
              Detailed Reports
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <Tooltip formatter={(v) => [formatCurrency(Number(v ?? 0)), 'Demo GMV']} />
                <Bar dataKey="gmv" fill="#20211F" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DFDDD5] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#20211F]">Pending Seller Approvals</h2>
              <Link
                to="/admin/sellers"
                className="text-xs font-medium text-[#315C46] hover:underline"
              >
                All Sellers
              </Link>
            </div>

            {pendingSellersList.length === 0 ? (
              <p className="text-xs text-[#6E6E68] py-6">
                No pending seller applications in the queue.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingSellersList.map((seller) => (
                  <div
                    key={seller.id}
                    className="border border-[#E7E5DD] bg-[#FAF9F6] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#20211F]">{seller.storeName}</p>
                        <p className="text-xs text-[#6E6E68]">
                          {seller.location} · {seller.contactEmail}
                        </p>
                      </div>
                      <StatusTag status="warning" label="Pending" />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateSellerApproval(seller.id, 'approved', 'open')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#315C46] text-white hover:bg-[#264837] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSellerApproval(seller.id, 'rejected', 'paused')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#E9C3C3] text-[#8E2A2A] hover:bg-[#FBECEC] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[#F0EEE8] flex items-center justify-between text-xs">
            <span className="text-[#575650]">
              Products awaiting moderation: <strong className="font-mono">{metrics.pendingProducts}</strong>
            </span>
            <Link to="/admin/products" className="text-[#315C46] font-medium hover:underline">
              Review Catalog
            </Link>
          </div>
        </section>
      </div>

      {/* Recent Platform Orders + Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#20211F]">Recent Platform Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#315C46] hover:underline"
            >
              <span>All Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E7E5DD] text-[#6E6E68] uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EEE8]">
                {state.orders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-3 font-mono font-medium">{o.orderNumber}</td>
                    <td className="py-2.5 pr-3">{o.customerName}</td>
                    <td className="py-2.5 pr-3 text-[#6E6E68]">{formatShortDate(o.createdAt)}</td>
                    <td className="py-2.5 pr-3">
                      <StatusTag
                        status={
                          o.status === 'delivered'
                            ? 'positive'
                            : o.status === 'cancelled'
                              ? 'danger'
                              : 'warning'
                        }
                        label={o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                      />
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {formatCurrency(o.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-4">Recent Platform Activity</h2>
          <ul className="divide-y divide-[#F0EEE8] text-xs">
            {state.activityLogs.slice(0, 6).map((log) => (
              <li key={log.id} className="py-2.5 space-y-0.5">
                <p className="text-[#20211F]">
                  <span className="font-semibold">{log.actorName}</span> — {log.summary}
                </p>
                <p className="text-[#6E6E68]">
                  Role: {log.actorRole} · {formatShortDate(log.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
