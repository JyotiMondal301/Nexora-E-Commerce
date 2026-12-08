import { ArrowRight, Heart, MapPin, Package, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatCurrency, formatShortDate } from '../../utils/commerce';

export function AccountOverviewPage() {
  const { state, currentUser, activeCart, activeWishlist } = useMarketplace();

  const myOrders = state.orders.filter((o) => o.customerId === currentUser?.id);
  const myAddresses = state.addresses.filter((a) => a.userId === currentUser?.id);
  const bagCount = activeCart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E4E2DC] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#315C46]">
          Customer Account
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#20211F]">
          Welcome back, {currentUser?.name}
        </h1>
        <p className="mt-1.5 text-sm text-[#575650]">
          Review recent demo orders, manage saved shipping addresses, and revisit pieces on your
          wishlist.
        </p>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#F0EEE8]">
          <Link to="/account/orders" className="p-4 border border-[#E4E2DC] hover:border-[#315C46]">
            <Package className="h-4 w-4 text-[#315C46]" />
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums">{myOrders.length}</p>
            <p className="text-xs text-[#6E6E68]">Total Orders</p>
          </Link>
          <Link to="/account/wishlist" className="p-4 border border-[#E4E2DC] hover:border-[#315C46]">
            <Heart className="h-4 w-4 text-[#315C46]" />
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums">
              {activeWishlist.length}
            </p>
            <p className="text-xs text-[#6E6E68]">Wishlist Items</p>
          </Link>
          <Link to="/account/addresses" className="p-4 border border-[#E4E2DC] hover:border-[#315C46]">
            <MapPin className="h-4 w-4 text-[#315C46]" />
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums">{myAddresses.length}</p>
            <p className="text-xs text-[#6E6E68]">Saved Addresses</p>
          </Link>
          <Link to="/cart" className="p-4 border border-[#E4E2DC] hover:border-[#315C46]">
            <ShoppingBag className="h-4 w-4 text-[#315C46]" />
            <p className="mt-2 font-mono text-xl font-semibold tabular-nums">{bagCount}</p>
            <p className="text-xs text-[#6E6E68]">Items in Bag</p>
          </Link>
        </div>
      </div>

      {/* Recent Orders */}
      <section className="bg-white border border-[#E4E2DC] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#20211F]">Recent Orders</h2>
          <Link
            to="/account/orders"
            className="text-xs font-medium text-[#315C46] hover:underline inline-flex items-center gap-1"
          >
            <span>View all orders</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {myOrders.length === 0 ? (
          <p className="text-sm text-[#575650] py-4">
            You have not placed any demo orders yet.
          </p>
        ) : (
          <div className="divide-y divide-[#F0EEE8]">
            {myOrders.slice(0, 3).map((order) => (
              <div
                key={order.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
              >
                <div>
                  <Link
                    to={`/account/orders/${order.id}`}
                    className="font-mono font-semibold text-[#20211F] hover:text-[#315C46]"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-[#6E6E68]">
                    {formatShortDate(order.createdAt)} · {order.items.length}{' '}
                    {order.items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
                <div className="flex items-center gap-4">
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
                  <span className="font-mono font-medium tabular-nums">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
