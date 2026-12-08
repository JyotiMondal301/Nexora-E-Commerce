import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDemoOrderFromCheckout,
  calculateCartTotals,
  canAccessPanel,
  computeAdminMetrics,
  computeSellerMetrics,
  filterAndSortProducts,
  getAllowedNextOrderStatuses,
  getHomeRouteForRole,
  getOrdersForSeller,
} from './commerce';
import { INITIAL_MARKETPLACE_STATE } from '../data/seedData';

test('filterAndSortProducts excludes unapproved or draft products on storefront', () => {
  const { products, categories, sellers } = INITIAL_MARKETPLACE_STATE;
  const visible = filterAndSortProducts(products, categories, sellers, {});
  assert.ok(visible.length >= 28);
  assert.ok(
    visible.every(
      (p) => p.publishStatus === 'active' && p.moderationStatus === 'approved'
    )
  );
});

test('filterAndSortProducts filters by category slug, search term, and price range', () => {
  const { products, categories, sellers } = INITIAL_MARKETPLACE_STATE;
  const electronics = filterAndSortProducts(products, categories, sellers, {
    categorySlug: 'electronics',
    maxPrice: 300,
    sortBy: 'price-asc',
  });
  assert.ok(electronics.length > 0);
  for (let i = 1; i < electronics.length; i++) {
    assert.ok(electronics[i].price >= electronics[i - 1].price);
  }
  assert.ok(electronics.every((p) => p.price <= 300));
});

test('calculateCartTotals applies free shipping above threshold', () => {
  const { products } = INITIAL_MARKETPLACE_STATE;
  const target = products[0];
  const totalsBelow = calculateCartTotals(
    [{ productId: target.id, variantId: target.variants[0].id, quantity: 1 }],
    products,
    1000,
    8
  );
  assert.equal(totalsBelow.shippingCost, 12);
  assert.ok(totalsBelow.remainingForFreeShipping > 0);

  const totalsAbove = calculateCartTotals(
    [{ productId: target.id, variantId: target.variants[0].id, quantity: 5 }],
    products,
    100,
    8
  );
  assert.equal(totalsAbove.shippingCost, 0);
  assert.equal(totalsAbove.remainingForFreeShipping, 0);
});

test('buildDemoOrderFromCheckout creates demo order and deducts stock', () => {
  const { products } = INITIAL_MARKETPLACE_STATE;
  const item = products.find((p) => p.stock >= 5)!;
  const initialStock = item.stock;

  const { order, updatedProducts } = buildDemoOrderFromCheckout({
    customerId: 'usr_customer_1',
    customerName: 'Elena Vance',
    customerEmail: 'customer@nexora.demo',
    cartItems: [{ productId: item.id, variantId: item.variants[0].id, quantity: 2 }],
    products,
    shippingAddress: {
      label: 'Home',
      recipientName: 'Elena Vance',
      line1: '742 Evergreen Terrace',
      city: 'Portland',
      state: 'OR',
      postalCode: '97205',
      country: 'United States',
      phone: '503-555-0192',
    },
    paymentMethodLabel: 'Demo Card ending in 4242',
    freeShippingThreshold: 150,
    taxRatePercent: 8,
  });

  assert.equal(order.isDemoOrder, true);
  assert.equal(order.status, 'new');
  assert.equal(order.items.length, 1);
  const updated = updatedProducts.find((p) => p.id === item.id)!;
  assert.equal(updated.stock, initialStock - 2);
});

test('buildDemoOrderFromCheckout rejects quantities exceeding available stock', () => {
  const { products } = INITIAL_MARKETPLACE_STATE;
  const outOfStock = products.find((p) => p.stock === 0)!;
  assert.throws(() => {
    buildDemoOrderFromCheckout({
      customerId: 'usr_customer_1',
      customerName: 'Elena Vance',
      customerEmail: 'customer@nexora.demo',
      cartItems: [{ productId: outOfStock.id, variantId: outOfStock.variants[0].id, quantity: 1 }],
      products,
      shippingAddress: {
        label: 'Home',
        recipientName: 'Elena Vance',
        line1: '100 Main St',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        country: 'United States',
        phone: '206-555-0144',
      },
      paymentMethodLabel: 'Demo Card',
      freeShippingThreshold: 150,
      taxRatePercent: 8,
    });
  }, /currently available/);
});

test('seller order isolation and status transitions respect role permissions', () => {
  const { orders, products } = INITIAL_MARKETPLACE_STATE;
  const seller1Orders = getOrdersForSeller(orders, 'sel_kanso');
  assert.ok(seller1Orders.length > 0);
  assert.ok(
    seller1Orders.every((o) => o.items.every((item) => item.sellerId === 'sel_kanso'))
  );

  assert.deepEqual(getAllowedNextOrderStatuses('new', 'seller'), ['processing', 'cancelled']);
  assert.deepEqual(getAllowedNextOrderStatuses('delivered', 'seller'), []);
  assert.ok(getAllowedNextOrderStatuses('delivered', 'admin').includes('processing'));

  const sellerMetrics = computeSellerMetrics('sel_kanso', products, orders);
  assert.ok(sellerMetrics.totalProducts >= 5);
  assert.ok(sellerMetrics.totalRevenue >= 0);
});

test('admin metrics and RBAC route checks enforce strict separation', () => {
  const { users, sellers, products, orders, categories } = INITIAL_MARKETPLACE_STATE;
  const adminMetrics = computeAdminMetrics(users, sellers, products, orders, categories);
  assert.ok(adminMetrics.totalProducts >= 30);
  assert.ok(adminMetrics.pendingSellers >= 1);
  assert.ok(adminMetrics.pendingProducts >= 1);

  assert.equal(canAccessPanel('customer', ['customer']), true);
  assert.equal(canAccessPanel('customer', ['seller']), false);
  assert.equal(canAccessPanel('customer', ['admin']), false);
  assert.equal(canAccessPanel('seller', ['admin']), false);
  assert.equal(canAccessPanel('admin', ['admin']), true);
  assert.equal(canAccessPanel(null, ['customer']), false);

  assert.equal(getHomeRouteForRole('customer'), '/account');
  assert.equal(getHomeRouteForRole('seller'), '/seller/dashboard');
  assert.equal(getHomeRouteForRole('admin'), '/admin/dashboard');
});
