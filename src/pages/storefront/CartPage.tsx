import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateCartTotals, formatCurrency, getUnitPrice } from '../../utils/commerce';

export function CartPage() {
  const { state, activeCart, updateCartQuantity, removeFromCart } = useMarketplace();

  const totals = calculateCartTotals(
    activeCart,
    state.products,
    state.settings.freeShippingThreshold,
    state.settings.taxRatePercent
  );

  if (activeCart.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center space-y-4">
        <div className="mx-auto h-12 w-12 flex items-center justify-center border border-[#DCDAD2] bg-white">
          <ShoppingBag className="h-5 w-5 text-[#575650]" />
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
          Your shopping bag is empty
        </h1>
        <p className="text-sm text-[#575650] max-w-md mx-auto">
          Explore curated furnishings, reference audio, apparel, and everyday instruments across
          independent Nexora studios.
        </p>
        <div className="pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-[#20211F] text-white px-6 py-3 text-sm font-medium hover:bg-[#315C46] transition-colors"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-[#E4E2DC] flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E6E68]">
            Shopping Bag
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
            Review Your Selection
          </h1>
        </div>
        <span className="text-xs font-mono text-[#575650] tabular-nums">
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {activeCart.map((item) => {
            const product = state.products.find((p) => p.id === item.productId);
            if (!product) return null;
            const variant =
              product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
            const seller = state.sellers.find((s) => s.id === product.sellerId);
            const unitPrice = getUnitPrice(product, item.variantId);

            return (
              <article
                key={`${item.productId}-${item.variantId}`}
                className="bg-white border border-[#E4E2DC] p-4 sm:p-5 flex flex-col sm:flex-row gap-5"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="w-full sm:w-32 aspect-[4/3] bg-[#EFECE6] shrink-0 overflow-hidden"
                >
                  <ProductVisual
                    name={product.name}
                    imageUrl={product.imageUrl}
                    silhouette={product.silhouette}
                    tint={variant?.colorHex || product.visualTint}
                    className="h-full w-full"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#6E6E68]">
                        Sold by {seller?.storeName ?? product.brand}
                      </p>
                      <Link
                        to={`/product/${product.id}`}
                        className="mt-0.5 block text-base font-semibold text-[#20211F] hover:text-[#315C46]"
                      >
                        {product.name}
                      </Link>
                      {variant && (
                        <p className="mt-0.5 text-xs text-[#575650]">Option: {variant.label}</p>
                      )}
                    </div>
                    <p className="font-mono text-sm font-semibold text-[#20211F] tabular-nums shrink-0">
                      {formatCurrency(unitPrice * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F0EEE8]">
                    <div className="inline-flex items-center border border-[#D8D5CD]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variantId, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="h-8 w-8 inline-flex items-center justify-center hover:bg-[#F8F7F4] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-9 text-center text-xs font-mono tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variantId, item.quantity + 1)
                        }
                        aria-label={`Increase quantity of ${product.name}`}
                        disabled={item.quantity >= product.stock}
                        className="h-8 w-8 inline-flex items-center justify-center hover:bg-[#F8F7F4] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      aria-label={`Remove ${product.name} from bag`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#6E6E68] hover:text-[#8E2A2A] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 bg-white border border-[#E4E2DC] p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#20211F]">Order Summary</h2>

          {totals.remainingForFreeShipping > 0 ? (
            <p className="text-xs text-[#575650] bg-[#FAF9F6] border border-[#EAE8E1] p-3">
              Add <strong className="font-mono">{formatCurrency(totals.remainingForFreeShipping)}</strong>{' '}
              more to qualify for complimentary shipping.
            </p>
          ) : (
            <p className="text-xs text-[#27513B] bg-[#EEF4F0] border border-[#C9DDD0] p-3">
              Your order qualifies for complimentary standard shipping.
            </p>
          )}

          <dl className="space-y-2.5 text-sm border-t border-[#F0EEE8] pt-4">
            <div className="flex justify-between">
              <dt className="text-[#575650]">Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#575650]">Shipping</dt>
              <dd className="font-mono tabular-nums">
                {totals.shippingCost === 0 ? 'Complimentary' : formatCurrency(totals.shippingCost)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#575650]">
                Estimated Tax ({state.settings.taxRatePercent}%)
              </dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totals.taxAmount)}</dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E4E2DC] text-base font-semibold text-[#20211F]">
              <dt>Total</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totals.total)}</dd>
            </div>
          </dl>

          <Link
            to="/checkout"
            className="w-full flex items-center justify-center gap-2 bg-[#315C46] text-white py-3 px-5 text-sm font-medium hover:bg-[#264837] transition-colors"
          >
            <span>Proceed to Demo Checkout</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/shop"
            className="block text-center text-xs text-[#575650] hover:text-[#20211F] hover:underline"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
