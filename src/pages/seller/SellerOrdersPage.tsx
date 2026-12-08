import { useMemo, useState } from 'react';
import { ConfirmDialog, StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { OrderStatus } from '../../types/marketplace';
import {
  formatCurrency,
  formatShortDate,
  getAllowedNextOrderStatuses,
  getOrdersForSeller,
} from '../../utils/commerce';

const STATUS_TABS: Array<{ id: 'all' | OrderStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'processing', label: 'Processing' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function SellerOrdersPage() {
  const { state, currentSeller, updateSellerOrderStatus } = useMarketplace();
  const [activeTab, setActiveTab] = useState<'all' | OrderStatus>('all');
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);

  const orders = useMemo(() => {
    if (!currentSeller) return [];
    const list = getOrdersForSeller(state.orders, currentSeller.id);
    if (activeTab === 'all') return list;
    return list.filter((o) => o.status === activeTab);
  }, [state.orders, currentSeller, activeTab]);

  if (!currentSeller) return null;

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Order Fulfillment</h1>
          <p className="text-xs text-[#6E6E68]">
            Displaying only order line items belonging to {currentSeller.storeName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F2ED] border border-[#DFDDD5]">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#20211F] shadow-xs'
                  : 'text-[#575650] hover:text-[#20211F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-[#DFDDD5] p-10 text-center text-sm text-[#575650]">
          No {activeTab === 'all' ? '' : activeTab} orders found for your store.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const nextStatuses = getAllowedNextOrderStatuses(order.status, 'seller');
            return (
              <article key={order.id} className="bg-white border border-[#DFDDD5] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0EEE8]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-[#20211F]">
                      {order.orderNumber}
                    </span>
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
                    <span className="text-xs text-[#6E6E68]">
                      {formatShortDate(order.createdAt)} · {order.customerName}
                    </span>
                  </div>

                  <span className="font-mono text-sm font-semibold tabular-nums">
                    Store Subtotal: {formatCurrency(order.subtotal)}
                  </span>
                </div>

                <div className="divide-y divide-[#F0EEE8] text-xs">
                  {order.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="py-2 flex justify-between gap-4">
                      <div>
                        <p className="font-medium text-sm text-[#20211F]">{item.productName}</p>
                        <p className="text-[#6E6E68]">
                          SKU {item.sku} · {item.variantLabel} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono text-sm tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {nextStatuses.length > 0 && (
                  <div className="pt-3 border-t border-[#F0EEE8] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#6E6E68]">
                      Ship to: {order.shippingAddress.city}, {order.shippingAddress.state}
                    </span>
                    <div className="flex items-center gap-2">
                      {nextStatuses.map((next) =>
                        next === 'cancelled' ? (
                          <button
                            key={next}
                            type="button"
                            onClick={() => setCancelOrderId(order.id)}
                            className="px-3 py-1.5 text-xs font-medium border border-[#E9C3C3] text-[#8E2A2A] hover:bg-[#FBECEC] cursor-pointer"
                          >
                            Cancel Order
                          </button>
                        ) : (
                          <button
                            key={next}
                            type="button"
                            onClick={() => updateSellerOrderStatus(order.id, next)}
                            className="px-3.5 py-1.5 text-xs font-medium bg-[#315C46] text-white hover:bg-[#264837] cursor-pointer"
                          >
                            Mark {next.charAt(0).toUpperCase() + next.slice(1)}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelOrderId)}
        title="Cancel Fulfillment Order"
        description="Are you sure you want to mark this order as cancelled? The customer will see this updated status in their order history."
        confirmLabel="Confirm Cancellation"
        onCancel={() => setCancelOrderId(null)}
        onConfirm={() => {
          if (cancelOrderId) updateSellerOrderStatus(cancelOrderId, 'cancelled');
          setCancelOrderId(null);
        }}
      />
    </div>
  );
}
