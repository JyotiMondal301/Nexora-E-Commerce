import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowRight, Boxes, DollarSign, Package, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  computeSellerMetrics,
  formatCurrency,
  formatShortDate,
  getOrdersForSeller,
} from '../../utils/commerce';

export function SellerDashboardPage() {
  const { state, currentSeller } = useMarketplace();
  if (!currentSeller) return null;

  const metrics = computeSellerMetrics(currentSeller.id, state.products, state.orders);
  const sellerOrders = getOrdersForSeller(state.orders, currentSeller.id).slice(0, 5);
  const sellerLogs = state.activityLogs
    .filter((l) => l.sellerId === currentSeller.id)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {currentSeller.approvalStatus !== 'approved' && (
        <div className="bg-[#FAF3E6] border border-[#E8D5B3] px-4 py-3 text-sm text-[#855814]">
          Your store profile is currently <strong>{currentSeller.approvalStatus}</strong>.
          Products will appear on the public storefront once approved by a platform administrator.
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Store Revenue (Demo)</span>
            <DollarSign className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#20211F] tabular-nums">
            {formatCurrency(metrics.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#6E6E68]">Excluding cancelled orders</p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Fulfillment Orders</span>
            <ShoppingCart className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#20211F] tabular-nums">
            {metrics.totalOrders}
          </p>
          <p className="mt-1 text-xs text-[#6E6E68]">Orders containing your SKUs</p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Catalog Products</span>
            <Package className="h-4 w-4 text-[#315C46]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#20211F] tabular-nums">
            {metrics.totalProducts}
          </p>
          <p className="mt-1 text-xs text-[#6E6E68]">
            {metrics.healthyStockCount} healthy stock SKUs
          </p>
        </div>

        <div className="bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between text-xs text-[#6E6E68]">
            <span>Inventory Alerts</span>
            {metrics.lowStockCount + metrics.outOfStockCount > 0 ? (
              <AlertTriangle className="h-4 w-4 text-[#855814]" />
            ) : (
              <Boxes className="h-4 w-4 text-[#315C46]" />
            )}
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#20211F] tabular-nums">
            {metrics.lowStockCount + metrics.outOfStockCount}
          </p>
          <p className="mt-1 text-xs text-[#6E6E68]">
            {metrics.lowStockCount} low · {metrics.outOfStockCount} out of stock
          </p>
        </div>
      </div>

      {/* Chart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#20211F]">Revenue Trajectory</h2>
              <p className="text-xs text-[#6E6E68]">Monthly gross store sales (USD · Demo data)</p>
            </div>
            <Link
              to="/seller/analytics"
              className="text-xs font-medium text-[#315C46] hover:underline"
            >
              Full Analytics
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#315C46"
                  fill="#315C46"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DFDDD5] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#20211F]">Top Selling Products</h2>
              <Link
                to="/seller/products"
                className="text-xs font-medium text-[#315C46] hover:underline"
              >
                All SKUs
              </Link>
            </div>
            {metrics.topProducts.length === 0 ? (
              <p className="text-sm text-[#6E6E68] py-6">No completed orders recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#F0EEE8] text-sm">
                {metrics.topProducts.map((item) => (
                  <div
                    key={item.productId}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#20211F] truncate">{item.name}</p>
                      <p className="text-xs font-mono text-[#6E6E68]">
                        {item.unitsSold} units sold
                      </p>
                    </div>
                    <span className="font-mono font-semibold tabular-nums shrink-0">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[#F0EEE8]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6E68] mb-2">
              Inventory Breakdown
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#EEF4F0] p-2 text-[#27513B]">
                <p className="font-mono font-semibold text-sm">{metrics.healthyStockCount}</p>
                <p>Healthy</p>
              </div>
              <div className="bg-[#FAF3E6] p-2 text-[#855814]">
                <p className="font-mono font-semibold text-sm">{metrics.lowStockCount}</p>
                <p>Low</p>
              </div>
              <div className="bg-[#FBECEC] p-2 text-[#8E2A2A]">
                <p className="font-mono font-semibold text-sm">{metrics.outOfStockCount}</p>
                <p>Empty</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Orders & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DFDDD5] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#20211F]">Recent Store Orders</h2>
            <Link
              to="/seller/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#315C46] hover:underline"
            >
              <span>Manage Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {sellerOrders.length === 0 ? (
            <p className="text-sm text-[#6E6E68] py-4">No orders received yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E7E5DD] text-[#6E6E68] uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EEE8]">
                  {sellerOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3 font-mono font-medium">{o.orderNumber}</td>
                      <td className="py-2.5 pr-3 text-[#4C4C47]">{o.customerName}</td>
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
                        {formatCurrency(o.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-4">Recent Workshop Activity</h2>
          {sellerLogs.length === 0 ? (
            <p className="text-sm text-[#6E6E68]">No recent activity logged.</p>
          ) : (
            <ul className="divide-y divide-[#F0EEE8] text-xs">
              {sellerLogs.map((log) => (
                <li key={log.id} className="py-2.5 space-y-0.5">
                  <p className="text-[#20211F]">{log.summary}</p>
                  <p className="text-[#6E6E68]">{formatShortDate(log.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
