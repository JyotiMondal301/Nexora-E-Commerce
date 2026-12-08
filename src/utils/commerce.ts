import type {
  Category,
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SellerProfile,
  User,
  UserRole,
} from '../types/marketplace';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

export interface ProductFilterParams {
  search?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: SortOption;
  includeUnpublished?: boolean;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function isProductVisibleOnStorefront(
  product: Product,
  sellers: SellerProfile[]
): boolean {
  if (product.publishStatus !== 'active' || product.moderationStatus !== 'approved') {
    return false;
  }
  const seller = sellers.find((s) => s.id === product.sellerId);
  if (!seller) {
    return false;
  }
  return seller.approvalStatus === 'approved' && seller.storeStatus === 'open';
}

export function filterAndSortProducts(
  products: Product[],
  categories: Category[],
  sellers: SellerProfile[],
  params: ProductFilterParams = {}
): Product[] {
  const {
    search = '',
    categorySlug = '',
    minPrice,
    maxPrice,
    inStockOnly = false,
    sortBy = 'featured',
    includeUnpublished = false,
  } = params;

  const normalizedQuery = search.trim().toLowerCase();
  const targetCategory = categorySlug
    ? categories.find((c) => c.slug.toLowerCase() === categorySlug.toLowerCase())
    : undefined;

  const filtered = products.filter((product) => {
    if (!includeUnpublished && !isProductVisibleOnStorefront(product, sellers)) {
      return false;
    }

    if (categorySlug && categorySlug !== 'all') {
      if (!targetCategory || product.categoryId !== targetCategory.id) {
        return false;
      }
    }

    if (normalizedQuery) {
      const haystack = `${product.name} ${product.brand} ${product.shortDescription} ${product.sku}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    if (typeof minPrice === 'number' && !Number.isNaN(minPrice) && product.price < minPrice) {
      return false;
    }

    if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice) && product.price > maxPrice) {
      return false;
    }

    if (inStockOnly && product.stock <= 0) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'newest':
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        const rank = (p: Product) =>
          p.featuredCollection === 'bestseller'
            ? 3
            : p.featuredCollection === 'trending'
              ? 2
              : p.featuredCollection === 'new'
                ? 1
                : 0;
        return rank(b) - rank(a) || b.rating - a.rating;
      });
      break;
  }

  return sorted;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  remainingForFreeShipping: number;
}

export function getUnitPrice(product: Product, variantId: string): number {
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const delta = variant?.priceDelta ?? 0;
  return Math.max(0, Number((product.price + delta).toFixed(2)));
}

export function calculateCartTotals(
  cartItems: CartItem[],
  products: Product[],
  freeShippingThreshold: number,
  taxRatePercent: number
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;

  for (const item of cartItems) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || item.quantity <= 0) continue;
    const unitPrice = getUnitPrice(product, item.variantId);
    itemCount += item.quantity;
    subtotal += unitPrice * item.quantity;
  }

  subtotal = Number(subtotal.toFixed(2));
  const shippingCost =
    subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : 12;
  const taxAmount = Number(((subtotal * taxRatePercent) / 100).toFixed(2));
  const total = Number((subtotal + shippingCost + taxAmount).toFixed(2));
  const remainingForFreeShipping =
    subtotal >= freeShippingThreshold
      ? 0
      : Number((freeShippingThreshold - subtotal).toFixed(2));

  return {
    itemCount,
    subtotal,
    shippingCost,
    taxAmount,
    total,
    remainingForFreeShipping,
  };
}

export interface CheckoutInput {
  customerId: string;
  customerName: string;
  customerEmail: string;
  cartItems: CartItem[];
  products: Product[];
  shippingAddress: Order['shippingAddress'];
  paymentMethodLabel: string;
  freeShippingThreshold: number;
  taxRatePercent: number;
  nowIso?: string;
}

export interface CheckoutResult {
  order: Order;
  updatedProducts: Product[];
}

export function buildDemoOrderFromCheckout(input: CheckoutInput): CheckoutResult {
  const {
    customerId,
    customerName,
    customerEmail,
    cartItems,
    products,
    shippingAddress,
    paymentMethodLabel,
    freeShippingThreshold,
    taxRatePercent,
    nowIso = new Date().toISOString(),
  } = input;

  if (cartItems.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  const orderItems: OrderItem[] = [];
  const stockDeductions = new Map<string, number>();

  for (const cartItem of cartItems) {
    const product = products.find((p) => p.id === cartItem.productId);
    if (!product) {
      throw new Error('A product in your bag is no longer available.');
    }
    const alreadyRequested = stockDeductions.get(product.id) ?? 0;
    const totalRequested = alreadyRequested + cartItem.quantity;
    if (cartItem.quantity <= 0) {
      throw new Error(`Invalid quantity for ${product.name}.`);
    }
    if (totalRequested > product.stock) {
      throw new Error(
        `Only ${product.stock} unit(s) of ${product.name} are currently available.`
      );
    }
    stockDeductions.set(product.id, totalRequested);

    const variant =
      product.variants.find((v) => v.id === cartItem.variantId) ?? product.variants[0];

    orderItems.push({
      productId: product.id,
      sellerId: product.sellerId,
      productName: product.name,
      sku: product.sku,
      variantLabel: variant ? variant.label : 'Standard',
      unitPrice: getUnitPrice(product, cartItem.variantId),
      quantity: cartItem.quantity,
      imageUrl: product.imageUrl,
      silhouette: product.silhouette,
      visualTint: variant?.colorHex || product.visualTint,
    });
  }

  const totals = calculateCartTotals(
    cartItems,
    products,
    freeShippingThreshold,
    taxRatePercent
  );

  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const order: Order = {
    id: `ord_${Date.now()}_${randomSuffix}`,
    orderNumber: `NX-${new Date(nowIso).getFullYear()}-${randomSuffix}`,
    customerId,
    customerName,
    customerEmail,
    items: orderItems,
    subtotal: totals.subtotal,
    shippingCost: totals.shippingCost,
    taxAmount: totals.taxAmount,
    total: totals.total,
    status: 'new',
    shippingAddress,
    paymentMethodLabel,
    isDemoOrder: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const updatedProducts = products.map((product) => {
    const deduct = stockDeductions.get(product.id);
    if (!deduct) return product;
    return {
      ...product,
      stock: Math.max(0, product.stock - deduct),
    };
  });

  return { order, updatedProducts };
}

export function getAllowedNextOrderStatuses(
  current: OrderStatus,
  role: UserRole
): OrderStatus[] {
  if (role === 'admin') {
    const all: OrderStatus[] = ['new', 'processing', 'shipped', 'delivered', 'cancelled'];
    return all.filter((s) => s !== current);
  }
  if (role === 'seller') {
    switch (current) {
      case 'new':
        return ['processing', 'cancelled'];
      case 'processing':
        return ['shipped', 'cancelled'];
      case 'shipped':
        return ['delivered'];
      case 'delivered':
      case 'cancelled':
      default:
        return [];
    }
  }
  return [];
}

export function getOrdersForSeller(orders: Order[], sellerId: string): Order[] {
  return orders
    .filter((order) => order.items.some((item) => item.sellerId === sellerId))
    .map((order) => {
      const sellerItems = order.items.filter((item) => item.sellerId === sellerId);
      const sellerSubtotal = Number(
        sellerItems
          .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
          .toFixed(2)
      );
      return {
        ...order,
        items: sellerItems,
        subtotal: sellerSubtotal,
        total: sellerSubtotal,
      };
    });
}

export interface SellerMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  healthyStockCount: number;
  revenueSeries: Array<{ month: string; revenue: number; orders: number }>;
  topProducts: Array<{ productId: string; name: string; unitsSold: number; revenue: number }>;
}

export function computeSellerMetrics(
  sellerId: string,
  products: Product[],
  orders: Order[]
): SellerMetrics {
  const sellerProducts = products.filter((p) => p.sellerId === sellerId);
  const sellerOrders = getOrdersForSeller(orders, sellerId);

  const nonCancelledOrders = sellerOrders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = Number(
    nonCancelledOrders.reduce((sum, order) => sum + order.subtotal, 0).toFixed(2)
  );

  const lowStockCount = sellerProducts.filter(
    (p) => p.stock > 0 && p.stock <= p.lowStockThreshold
  ).length;
  const outOfStockCount = sellerProducts.filter((p) => p.stock <= 0).length;
  const healthyStockCount = sellerProducts.filter(
    (p) => p.stock > p.lowStockThreshold
  ).length;

  const monthNames = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const baseSeries = [
    { month: 'Jul', revenue: 3120, orders: 14 },
    { month: 'Aug', revenue: 3890, orders: 18 },
    { month: 'Sep', revenue: 4410, orders: 21 },
    { month: 'Oct', revenue: 5180, orders: 25 },
    { month: 'Nov', revenue: 6420, orders: 31 },
    { month: 'Dec', revenue: 5600, orders: 27 },
  ];

  // Fold live non-cancelled order revenue into December (current month)
  const decRevenue = totalRevenue;
  const decOrders = nonCancelledOrders.length;
  const revenueSeries = baseSeries.map((entry, idx) =>
    idx === monthNames.length - 1
      ? {
          ...entry,
          revenue: Number((entry.revenue + decRevenue).toFixed(2)),
          orders: entry.orders + decOrders,
        }
      : entry
  );

  const productSalesMap = new Map<
    string,
    { productId: string; name: string; unitsSold: number; revenue: number }
  >();
  for (const order of nonCancelledOrders) {
    for (const item of order.items) {
      const existing = productSalesMap.get(item.productId) ?? {
        productId: item.productId,
        name: item.productName,
        unitsSold: 0,
        revenue: 0,
      };
      existing.unitsSold += item.quantity;
      existing.revenue = Number(
        (existing.revenue + item.unitPrice * item.quantity).toFixed(2)
      );
      productSalesMap.set(item.productId, existing);
    }
  }

  const topProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    totalRevenue,
    totalOrders: sellerOrders.length,
    totalProducts: sellerProducts.length,
    lowStockCount,
    outOfStockCount,
    healthyStockCount,
    revenueSeries,
    topProducts,
  };
}

export interface AdminMetrics {
  totalCustomers: number;
  totalSellers: number;
  pendingSellers: number;
  totalProducts: number;
  pendingProducts: number;
  totalOrders: number;
  demoGmv: number;
  monthlySeries: Array<{ month: string; gmv: number; orders: number; customers: number }>;
  categoryDistribution: Array<{ name: string; count: number }>;
  sellerPerformance: Array<{ storeName: string; revenue: number; orders: number }>;
}

export function computeAdminMetrics(
  users: User[],
  sellers: SellerProfile[],
  products: Product[],
  orders: Order[],
  categories: Category[]
): AdminMetrics {
  const totalCustomers = users.filter((u) => u.role === 'customer').length;
  const totalSellers = sellers.length;
  const pendingSellers = sellers.filter((s) => s.approvalStatus === 'pending').length;
  const totalProducts = products.length;
  const pendingProducts = products.filter((p) => p.moderationStatus === 'pending').length;
  const totalOrders = orders.length;

  const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
  const demoGmv = Number(
    nonCancelled.reduce((sum, o) => sum + o.total, 0).toFixed(2)
  );

  const monthlySeries = [
    { month: 'Jul', gmv: 18400, orders: 64, customers: 142 },
    { month: 'Aug', gmv: 22150, orders: 79, customers: 185 },
    { month: 'Sep', gmv: 25900, orders: 91, customers: 224 },
    { month: 'Oct', gmv: 31200, orders: 112, customers: 278 },
    { month: 'Nov', gmv: 38600, orders: 138, customers: 341 },
    {
      month: 'Dec',
      gmv: Number((37200 + demoGmv).toFixed(2)),
      orders: 136 + totalOrders,
      customers: 380 + totalCustomers,
    },
  ];

  const categoryDistribution = categories.map((cat) => ({
    name: cat.name,
    count: products.filter((p) => p.categoryId === cat.id).length,
  }));

  const sellerPerformance = sellers
    .filter((s) => s.approvalStatus === 'approved')
    .map((seller) => {
      const sellerOrders = getOrdersForSeller(nonCancelled, seller.id);
      const revenue = Number(
        sellerOrders.reduce((sum, o) => sum + o.subtotal, 0).toFixed(2)
      );
      return {
        storeName: seller.storeName,
        revenue,
        orders: sellerOrders.length,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  return {
    totalCustomers,
    totalSellers,
    pendingSellers,
    totalProducts,
    pendingProducts,
    totalOrders,
    demoGmv,
    monthlySeries,
    categoryDistribution,
    sellerPerformance,
  };
}

export function canAccessPanel(
  userRole: UserRole | null | undefined,
  allowedRoles: UserRole[]
): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}

export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'seller':
      return '/seller/dashboard';
    case 'customer':
    default:
      return '/account';
  }
}
