import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StatusTag } from '../../components/common/FeedbackUI';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatCurrency, formatShortDate } from '../../utils/commerce';

export function AccountOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, currentUser } = useMarketplace();

  const order = state.orders.find(
    (o) => o.id === id && o.customerId === currentUser?.id
  );

  if (!order) {
    return (
      <div className="bg-white border border-[#E4E2DC] p-8 space-y-4">
        <h1 className="text-xl font-semibold">Order not found</h1>
        <Link to="/account/orders" className="text-sm text-[#315C46] hover:underline">
          Back to Order History
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E4E2DC] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EFECE6]">
        <div>
          <Link
            to="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs text-[#6E6E68] hover:text-[#20211F] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Orders</span>
          </Link>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-[#6E6E68] mt-0.5">
            Placed on {formatShortDate(order.createdAt)} · Simulated Portfolio Receipt
          </p>
        </div>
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
      </div>

      {/* Line items */}
      <div className="divide-y divide-[#F0EEE8]">
        {order.items.map((item, idx) => {
          const seller = state.sellers.find((s) => s.id === item.sellerId);
          return (
            <div key={`${item.productId}-${idx}`} className="py-4 flex items-center gap-4">
              <div className="w-20 aspect-[4/3] bg-[#EFECE6] shrink-0 overflow-hidden">
                <ProductVisual
                  name={item.productName}
                  imageUrl={item.imageUrl}
                  silhouette={item.silhouette}
                  tint={item.visualTint}
                  className="h-full w-full"
                />
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.productId}`}
                  className="text-sm font-semibold text-[#20211F] hover:text-[#315C46]"
                >
                  {item.productName}
                </Link>
                <p className="text-xs text-[#6E6E68]">
                  {item.variantLabel} · Sold by {seller?.storeName ?? 'Independent Studio'}
                </p>
                <p className="text-xs font-mono text-[#575650] mt-0.5">
                  Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <p className="font-mono text-sm font-semibold tabular-nums">
                {formatCurrency(item.unitPrice * item.quantity)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Shipping & Totals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#EFECE6] text-sm">
        <div className="space-y-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6E68]">
            Shipping Destination
          </h2>
          <p className="font-medium text-[#20211F]">{order.shippingAddress.recipientName}</p>
          <p className="text-[#575650]">{order.shippingAddress.line1}</p>
          {order.shippingAddress.line2 && (
            <p className="text-[#575650]">{order.shippingAddress.line2}</p>
          )}
          <p className="text-[#575650]">
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
          </p>
          <p className="text-[#575650]">{order.shippingAddress.phone}</p>
        </div>

        <dl className="space-y-2">
          <div className="flex justify-between text-[#575650]">
            <dt>Subtotal</dt>
            <dd className="font-mono tabular-nums">{formatCurrency(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-[#575650]">
            <dt>Shipping</dt>
            <dd className="font-mono tabular-nums">
              {order.shippingCost === 0 ? 'Complimentary' : formatCurrency(order.shippingCost)}
            </dd>
          </div>
          <div className="flex justify-between text-[#575650]">
            <dt>Tax</dt>
            <dd className="font-mono tabular-nums">{formatCurrency(order.taxAmount)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold text-[#20211F] pt-2 border-t border-[#E4E2DC]">
            <dt>Total ({order.paymentMethodLabel})</dt>
            <dd className="font-mono tabular-nums">{formatCurrency(order.total)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
