import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { Order, OrderStatus } from '../../types/marketplace';
import { formatCurrency, formatShortDate } from '../../utils/commerce';

export function AdminOrdersPage() {
  const { state, updateAdminOrderStatus } = useMarketplace();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const orders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q && !`${o.orderNumber} ${o.customerName} ${o.customerEmail}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [state.orders, search, statusFilter]);

  const activeDetail = selectedOrder
    ? state.orders.find((o) => o.id === selectedOrder.id) ?? selectedOrder
    : null;

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Platform-Wide Orders</h1>
          <p className="text-xs text-[#6E6E68]">
            Monitor multi-vendor demo transactions and override fulfillment statuses when needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#6E6E68]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order # or customer..."
              aria-label="Search platform orders"
              className="ml-2 w-44 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
            aria-label="Filter orders by status"
            className="border border-[#D8D5CD] bg-white px-3 py-1.5 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DFDDD5] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Order</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`cursor-pointer hover:bg-[#FAF9F6] ${
                    activeDetail?.id === order.id ? 'bg-[#F3F2ED]' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-mono font-semibold text-[#20211F]">
                    {order.orderNumber}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#20211F]">{order.customerName}</p>
                    <p className="text-[11px] text-[#6E6E68]">{order.customerEmail}</p>
                  </td>
                  <td className="py-3 px-4 text-[#6E6E68]">
                    {formatShortDate(order.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusTag
                      status={
                        order.status === 'delivered'
                          ? 'positive'
                          : order.status === 'cancelled'
                            ? 'danger'
                            : 'warning'
                      }
                      label={order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    />
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                    {formatCurrency(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#DFDDD5] p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#20211F]">Order Inspector</h2>
          {activeDetail ? (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-sm">
                  {activeDetail.orderNumber}
                </span>
                <span className="text-[#6E6E68]">Demo Order</span>
              </div>

              <div>
                <label
                  htmlFor="adm-ord-status"
                  className="block font-semibold text-[#4C4C47] mb-1"
                >
                  Override Order Status
                </label>
                <select
                  id="adm-ord-status"
                  value={activeDetail.status}
                  onChange={(e) =>
                    updateAdminOrderStatus(activeDetail.id, e.target.value as OrderStatus)
                  }
                  className="w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-xs"
                >
                  <option value="new">New</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="divide-y divide-[#F0EEE8] pt-2 border-t border-[#F0EEE8]">
                {activeDetail.items.map((item, idx) => {
                  const seller = state.sellers.find((s) => s.id === item.sellerId);
                  return (
                    <div key={`${item.productId}-${idx}`} className="py-2 flex justify-between gap-2">
                      <div>
                        <p className="font-medium text-[#20211F]">
                          {item.productName} × {item.quantity}
                        </p>
                        <p className="text-[#6E6E68]">
                          Vendor: {seller?.storeName ?? item.sellerId}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#E7E5DD] flex justify-between font-semibold text-sm">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(activeDetail.total)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#6E6E68]">
              Select an order row to inspect vendor line items and update fulfillment status.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
