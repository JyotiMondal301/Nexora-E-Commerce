import { Link } from 'react-router-dom';
import { StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatCurrency, formatShortDate } from '../../utils/commerce';

export function AccountOrdersPage() {
  const { state, currentUser } = useMarketplace();
  const orders = state.orders.filter((o) => o.customerId === currentUser?.id);

  return (
    <div className="bg-white border border-[#E4E2DC] p-6 sm:p-8 space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
          Order History
        </h1>
        <p className="mt-1 text-sm text-[#575650]">
          Track demo purchases and inspect itemized workshop receipts.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="py-10 text-center border border-[#EFECE6] bg-[#FAF9F6] space-y-3">
          <p className="text-sm text-[#575650]">No orders placed on this account yet.</p>
          <Link
            to="/shop"
            className="inline-block bg-[#20211F] text-white px-5 py-2 text-xs font-medium"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E4E2DC] text-xs uppercase tracking-wider text-[#6E6E68]">
                <th className="py-3 pr-4 font-semibold">Order</th>
                <th className="py-3 pr-4 font-semibold">Date</th>
                <th className="py-3 pr-4 font-semibold">Items</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 pr-4 font-semibold text-right">Total</th>
                <th className="py-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 pr-4 font-mono font-medium text-[#20211F]">
                    {order.orderNumber}
                  </td>
                  <td className="py-3.5 pr-4 text-[#575650] whitespace-nowrap">
                    {formatShortDate(order.createdAt)}
                  </td>
                  <td className="py-3.5 pr-4 text-[#575650] font-mono tabular-nums">
                    {order.items.reduce((s, i) => s + i.quantity, 0)}
                  </td>
                  <td className="py-3.5 pr-4">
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
                  <td className="py-3.5 pr-4 text-right font-mono font-medium tabular-nums">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      to={`/account/orders/${order.id}`}
                      className="text-xs font-medium text-[#315C46] hover:underline whitespace-nowrap"
                    >
                      View Receipt
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
