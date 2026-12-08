export type UserRole = 'customer' | 'seller' | 'admin';

export type AccountStatus = 'active' | 'inactive';

export type SellerApprovalStatus = 'approved' | 'pending' | 'rejected' | 'suspended';

export type ProductModerationStatus = 'approved' | 'pending' | 'rejected';

export type ProductPublishStatus = 'active' | 'draft';

export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: AccountStatus;
  phone?: string;
  joinedAt: string;
  sellerId?: string;
  newsletterOptIn?: boolean;
  emailNotifications?: boolean;
}

export interface SellerProfile {
  id: string;
  userId: string;
  storeName: string;
  slug: string;
  tagline: string;
  description: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  approvalStatus: SellerApprovalStatus;
  storeStatus: 'open' | 'paused';
  monogram: string;
  accentColor: string;
  joinedAt: string;
  rating: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  featured: boolean;
}

export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
  priceDelta?: number;
}

export type ProductSilhouette =
  | 'headphones'
  | 'speaker'
  | 'turntable'
  | 'lamp'
  | 'chair'
  | 'carafe'
  | 'candle'
  | 'blanket'
  | 'sweater'
  | 'coat'
  | 'tote'
  | 'watch'
  | 'wallet'
  | 'bottle'
  | 'serum'
  | 'cream'
  | 'mat'
  | 'kettle';

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  lowStockThreshold: number;
  shortDescription: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  variants: ProductVariant[];
  imageUrl?: string;
  silhouette: ProductSilhouette;
  visualTint: string;
  featuredCollection?: 'trending' | 'bestseller' | 'new';
  rating: number;
  reviewCount: number;
  publishStatus: ProductPublishStatus;
  moderationStatus: ProductModerationStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface OrderItem {
  productId: string;
  sellerId: string;
  productName: string;
  sku: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
  silhouette: ProductSilhouette;
  visualTint: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  status: OrderStatus;
  shippingAddress: Omit<Address, 'id' | 'userId' | 'isDefault'>;
  paymentMethodLabel: string;
  isDemoOrder: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorRole: UserRole;
  actorName: string;
  sellerId?: string;
  summary: string;
  createdAt: string;
}

export interface PlatformSettings {
  marketplaceName: string;
  supportEmail: string;
  commissionRatePercent: number;
  freeShippingThreshold: number;
  taxRatePercent: number;
  requireProductModeration: boolean;
  allowNewSellerApplications: boolean;
  announcementBannerText: string;
}

export interface MarketplaceState {
  users: User[];
  sellers: SellerProfile[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  addresses: Address[];
  orders: Order[];
  activityLogs: ActivityLog[];
  settings: PlatformSettings;
  cartsByUser: Record<string, CartItem[]>;
  wishlistsByUser: Record<string, string[]>;
  guestCart: CartItem[];
  guestWishlist: string[];
  currentUserId: string | null;
}
