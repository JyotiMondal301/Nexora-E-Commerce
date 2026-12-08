import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { Order } from '../../types/marketplace';
import { calculateCartTotals, formatCurrency, getUnitPrice } from '../../utils/commerce';

export function CheckoutPage() {
  const { state, currentUser, activeCart, placeDemoOrder } = useMarketplace();

  const savedAddresses = useMemo(
    () =>
      currentUser
        ? state.addresses.filter((a) => a.userId === currentUser.id)
        : [],
    [currentUser, state.addresses]
  );

  const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

  const [recipientName, setRecipientName] = useState(
    defaultAddr?.recipientName ?? currentUser?.name ?? ''
  );
  const [line1, setLine1] = useState(defaultAddr?.line1 ?? '');
  const [line2, setLine2] = useState(defaultAddr?.line2 ?? '');
  const [city, setCity] = useState(defaultAddr?.city ?? '');
  const [stateCode, setStateCode] = useState(defaultAddr?.state ?? '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode ?? '');
  const [country, setCountry] = useState(defaultAddr?.country ?? 'United States');
  const [phone, setPhone] = useState(defaultAddr?.phone ?? currentUser?.phone ?? '');
  const [paymentOption, setPaymentOption] = useState('Demo Card ending in 4242');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totals = calculateCartTotals(
    activeCart,
    state.products,
    state.settings.freeShippingThreshold,
    state.settings.taxRatePercent
  );

  function applySavedAddress(addressId: string) {
    const addr = savedAddresses.find((a) => a.id === addressId);
    if (!addr) return;
    setRecipientName(addr.recipientName);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? '');
    setCity(addr.city);
    setStateCode(addr.state);
    setPostalCode(addr.postalCode);
    setCountry(addr.country);
    setPhone(addr.phone);
  }

  function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (
      !recipientName.trim() ||
      !line1.trim() ||
      !city.trim() ||
      !stateCode.trim() ||
      !postalCode.trim() ||
      !phone.trim()
    ) {
      setError('Please complete all required shipping address fields.');
      return;
    }

    const result = placeDemoOrder({
      shippingAddress: {
        label: 'Shipping Destination',
        recipientName: recipientName.trim(),
        line1: line1.trim(),
        line2: line2.trim() || undefined,
        city: city.trim(),
        state: stateCode.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || 'United States',
        phone: phone.trim(),
      },
      paymentMethodLabel: paymentOption,
    });

    if (!result.ok || !result.order) {
      setError(result.error ?? 'Unable to place demo order.');
      return;
    }

    setConfirmedOrder(result.order);
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="bg-white border border-[#E4E2DC] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-7 w-7 text-[#315C46] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#315C46]">
                Portfolio Demonstration · Simulated Confirmation
              </p>
              <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
                Order {confirmedOrder.orderNumber} Confirmed
              </h1>
              <p className="mt-2 text-sm text-[#575650]">
                No real financial charge occurred. Inventory levels and seller fulfillment queues
                have been updated across the demonstration workspace.
              </p>
            </div>
          </div>

          <div className="border-t border-b border-[#EFECE6] py-5 space-y-3 text-sm">
            {confirmedOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex justify-between gap-4">
                <div>
                  <p className="font-medium text-[#20211F]">
                    {item.productName} × {item.quantity}
                  </p>
                  <p className="text-xs text-[#6E6E68]">{item.variantLabel}</p>
                </div>
                <span className="font-mono tabular-nums">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#575650]">
              <dt>Payment Simulation</dt>
              <dd>{confirmedOrder.paymentMethodLabel}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#20211F] pt-2">
              <dt>Demo Order Total</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(confirmedOrder.total)}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3 pt-2">
            {currentUser?.role === 'customer' && (
              <Link
                to={`/account/orders/${confirmedOrder.id}`}
                className="bg-[#315C46] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#264837]"
              >
                View Order Receipt
              </Link>
            )}
            <Link
              to="/shop"
              className="border border-[#20211F] text-[#20211F] px-5 py-2.5 text-sm font-medium hover:bg-[#20211F] hover:text-white"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (activeCart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center space-y-4">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
          No items ready for checkout
        </h1>
        <p className="text-sm text-[#575650]">
          Add items to your shopping bag before starting a simulated checkout.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-[#20211F] text-white px-6 py-2.5 text-sm font-medium"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-[#E4E2DC]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#315C46]">
          Simulated Demo Checkout
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
          Shipping & Order Review
        </h1>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-6">
          <div className="bg-[#EEF4F0] border border-[#C9DDD0] p-4 flex items-start gap-3 text-xs text-[#27513B]">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Notice:</strong> This checkout simulates multi-vendor order
              creation and inventory deduction locally. Do not enter real credit card details.
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="border border-[#E9C3C3] bg-[#FBECEC] px-4 py-3 text-sm text-[#8E2A2A]"
            >
              {error}
            </div>
          )}

          {savedAddresses.length > 0 && (
            <div className="bg-white border border-[#E4E2DC] p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
                Saved Addresses
              </p>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr.id)}
                    className="px-3 py-1.5 text-xs border border-[#D8D5CD] bg-[#FAF9F6] hover:border-[#315C46] cursor-pointer"
                  >
                    {addr.label} — {addr.line1}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white border border-[#E4E2DC] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#20211F]">Shipping Destination</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#4C4C47]">
                  Recipient Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-line1" className="block text-xs font-medium text-[#4C4C47]">
                  Street Address
                </label>
                <input
                  id="chk-line1"
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="1420 NW Flanders St"
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-line2" className="block text-xs font-medium text-[#4C4C47]">
                  Apartment, Suite (Optional)
                </label>
                <input
                  id="chk-line2"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-xs font-medium text-[#4C4C47]">
                  City
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Portland"
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chk-state" className="block text-xs font-medium text-[#4C4C47]">
                  State / Region
                </label>
                <input
                  id="chk-state"
                  type="text"
                  required
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  placeholder="OR"
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chk-postal" className="block text-xs font-medium text-[#4C4C47]">
                  Postal Code
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="97209"
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-[#4C4C47]">
                  Phone Number
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (503) 555-0192"
                  className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E4E2DC] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#20211F]">Simulated Payment Method</h2>
              <Lock className="h-4 w-4 text-[#6E6E68]" />
            </div>
            <div className="space-y-2">
              {[
                'Demo Card ending in 4242',
                'Demo Bank Transfer (Instant Simulation)',
                'Cash on Delivery (Portfolio Demo)',
              ].map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-3 p-3 border text-sm cursor-pointer ${
                    paymentOption === opt
                      ? 'border-[#315C46] bg-[#FAF9F6]'
                      : 'border-[#E4E2DC]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentOption"
                    checked={paymentOption === opt}
                    onChange={() => setPaymentOption(opt)}
                    className="accent-[#315C46]"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#315C46] text-white py-3.5 px-6 text-sm font-semibold hover:bg-[#264837] transition-colors cursor-pointer"
          >
            Place Demo Order · {formatCurrency(totals.total)}
          </button>
        </form>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E4E2DC] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#20211F]">Items in Bag</h2>
          <div className="divide-y divide-[#F0EEE8]">
            {activeCart.map((item) => {
              const product = state.products.find((p) => p.id === item.productId);
              if (!product) return null;
              const variant =
                product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
              const price = getUnitPrice(product, item.variantId);
              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#20211F] truncate">{product.name}</p>
                    <p className="text-xs text-[#6E6E68]">
                      {variant?.label} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums shrink-0">
                    {formatCurrency(price * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <dl className="space-y-2 text-sm border-t border-[#E4E2DC] pt-4">
            <div className="flex justify-between text-[#575650]">
              <dt>Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-[#575650]">
              <dt>Shipping</dt>
              <dd className="font-mono tabular-nums">
                {totals.shippingCost === 0 ? 'Complimentary' : formatCurrency(totals.shippingCost)}
              </dd>
            </div>
            <div className="flex justify-between text-[#575650]">
              <dt>Estimated Tax</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totals.taxAmount)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#20211F] pt-3 border-t border-[#E4E2DC]">
              <dt>Total</dt>
              <dd className="font-mono tabular-nums">{formatCurrency(totals.total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
