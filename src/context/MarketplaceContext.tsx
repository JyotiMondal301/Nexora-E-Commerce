import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_PASSWORD, INITIAL_MARKETPLACE_STATE } from '../data/seedData';
import type {
  AccountStatus,
  Address,
  CartItem,
  Category,
  MarketplaceState,
  Order,
  OrderStatus,
  PlatformSettings,
  Product,
  ProductModerationStatus,
  Review,
  SellerApprovalStatus,
  SellerProfile,
  User,
  UserRole,
} from '../types/marketplace';
import { buildDemoOrderFromCheckout, getAllowedNextOrderStatuses } from '../utils/commerce';

const STORAGE_KEY = 'nexora_commerce_state_v1';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'error' | 'info';
}

interface MarketplaceContextValue {
  state: MarketplaceState;
  currentUser: User | null;
  currentSeller: SellerProfile | null;
  activeCart: CartItem[];
  activeWishlist: string[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (title: string, tone?: ToastMessage['tone']) => void;

  // Auth
  login: (email: string, password: string) => { ok: boolean; user?: User; error?: string };
  loginAsDemo: (role: UserRole) => { ok: boolean; user?: User; error?: string };
  registerUser: (input: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'seller';
    storeName?: string;
    location?: string;
  }) => { ok: boolean; user?: User; error?: string };
  logout: () => void;

  // Cart & Wishlist
  addToCart: (productId: string, variantId?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Customer Actions
  placeDemoOrder: (input: {
    shippingAddress: Order['shippingAddress'];
    paymentMethodLabel: string;
  }) => { ok: boolean; order?: Order; error?: string };
  updateCustomerProfile: (updates: {
    name: string;
    phone: string;
    newsletterOptIn: boolean;
    emailNotifications: boolean;
  }) => void;
  addAddress: (address: Omit<Address, 'id' | 'userId'>) => void;
  deleteAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;
  addReview: (input: { productId: string; rating: number; title: string; comment: string }) => void;

  // Seller Actions (scoped to currentSeller)
  createSellerProduct: (
    input: Omit<
      Product,
      'id' | 'sellerId' | 'slug' | 'rating' | 'reviewCount' | 'moderationStatus' | 'createdAt'
    >
  ) => { ok: boolean; product?: Product; error?: string };
  updateSellerProduct: (productId: string, updates: Partial<Product>) => boolean;
  deleteSellerProduct: (productId: string) => boolean;
  adjustInventory: (productId: string, nextStock: number) => boolean;
  updateSellerOrderStatus: (orderId: string, nextStatus: OrderStatus) => boolean;
  updateSellerSettings: (updates: Partial<SellerProfile>) => boolean;

  // Admin Actions
  toggleUserStatus: (userId: string, status: AccountStatus) => void;
  updateSellerApproval: (
    sellerId: string,
    approvalStatus: SellerApprovalStatus,
    storeStatus?: 'open' | 'paused'
  ) => void;
  moderateProduct: (productId: string, moderationStatus: ProductModerationStatus) => void;
  createCategory: (input: Omit<Category, 'id'>) => void;
  updateCategory: (categoryId: string, updates: Partial<Category>) => void;
  deleteCategory: (categoryId: string) => { ok: boolean; error?: string };
  updateAdminOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => void;
  resetDemoMarketplace: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function loadPersistedState(): MarketplaceState {
  if (typeof window === 'undefined') {
    return INITIAL_MARKETPLACE_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_MARKETPLACE_STATE;
    const parsed = JSON.parse(raw) as Partial<MarketplaceState>;
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.users)) {
      return INITIAL_MARKETPLACE_STATE;
    }
    return {
      ...INITIAL_MARKETPLACE_STATE,
      ...parsed,
      settings: {
        ...INITIAL_MARKETPLACE_STATE.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return INITIAL_MARKETPLACE_STATE;
  }
}

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MarketplaceState>(() => loadPersistedState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `tst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const currentSeller = useMemo(() => {
    if (!currentUser || currentUser.role !== 'seller') return null;
    return (
      state.sellers.find(
        (s) => s.id === currentUser.sellerId || s.userId === currentUser.id
      ) ?? null
    );
  }, [currentUser, state.sellers]);

  const activeCart = useMemo(() => {
    if (currentUser) {
      return state.cartsByUser[currentUser.id] ?? [];
    }
    return state.guestCart;
  }, [currentUser, state.cartsByUser, state.guestCart]);

  const activeWishlist = useMemo(() => {
    if (currentUser) {
      return state.wishlistsByUser[currentUser.id] ?? [];
    }
    return state.guestWishlist;
  }, [currentUser, state.wishlistsByUser, state.guestWishlist]);

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const user = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user || user.password !== password) {
        return { ok: false, error: 'Invalid email address or password.' };
      }
      if (user.status !== 'active') {
        return {
          ok: false,
          error: 'This demonstration account has been deactivated by an administrator.',
        };
      }
      setState((prev) => {
        // Merge guest cart into customer cart on login
        const userCart = prev.cartsByUser[user.id] ?? [];
        const mergedCart = [...userCart];
        if (user.role === 'customer' && prev.guestCart.length > 0) {
          for (const gItem of prev.guestCart) {
            const existing = mergedCart.find(
              (c) => c.productId === gItem.productId && c.variantId === gItem.variantId
            );
            if (existing) {
              existing.quantity += gItem.quantity;
            } else {
              mergedCart.push(gItem);
            }
          }
        }
        return {
          ...prev,
          currentUserId: user.id,
          cartsByUser:
            user.role === 'customer'
              ? { ...prev.cartsByUser, [user.id]: mergedCart }
              : prev.cartsByUser,
          guestCart: user.role === 'customer' ? [] : prev.guestCart,
        };
      });
      notify(`Signed in as ${user.name}`);
      return { ok: true, user };
    },
    [state.users, notify]
  );

  const loginAsDemo = useCallback(
    (role: UserRole) => {
      const targetEmail =
        role === 'admin'
          ? 'admin@nexora.demo'
          : role === 'seller'
            ? 'seller@nexora.demo'
            : 'customer@nexora.demo';
      return login(targetEmail, DEMO_PASSWORD);
    },
    [login]
  );

  const registerUser = useCallback(
    (input: {
      name: string;
      email: string;
      password: string;
      role: 'customer' | 'seller';
      storeName?: string;
      location?: string;
    }) => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || input.password.length < 6) {
        return { ok: false, error: 'Please complete all required fields (password min 6 chars).' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      if (input.role === 'seller' && !state.settings.allowNewSellerApplications) {
        return { ok: false, error: 'New seller applications are currently paused.' };
      }
      const nowIso = new Date().toISOString();
      const userId = `usr_${Date.now()}`;
      const sellerId = input.role === 'seller' ? `sel_${Date.now()}` : undefined;

      const newUser: User = {
        id: userId,
        name: input.name.trim(),
        email: normalized,
        password: input.password,
        role: input.role,
        status: 'active',
        joinedAt: nowIso,
        sellerId,
        newsletterOptIn: true,
        emailNotifications: true,
      };

      let newSeller: SellerProfile | null = null;
      if (input.role === 'seller' && sellerId) {
        const cleanStore = (input.storeName || `${input.name.trim()} Studio`).trim();
        const initials = cleanStore
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        newSeller = {
          id: sellerId,
          userId,
          storeName: cleanStore,
          slug: cleanStore.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          tagline: 'Independent workshop on Nexora Commerce',
          description: 'Curated goods crafted for modern living.',
          location: input.location?.trim() || 'United States',
          contactEmail: normalized,
          contactPhone: '+1 (555) 010-2026',
          approvalStatus: 'pending',
          storeStatus: 'open',
          monogram: initials || 'NX',
          accentColor: '#315C46',
          joinedAt: nowIso,
          rating: 5.0,
        };
      }

      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        sellers: newSeller ? [newSeller, ...prev.sellers] : prev.sellers,
        currentUserId: newUser.id,
        activityLogs: [
          {
            id: `act_${Date.now()}`,
            actorRole: newUser.role,
            actorName: newUser.name,
            sellerId,
            summary:
              input.role === 'seller'
                ? `Registered seller account (${newSeller?.storeName}) pending approval`
                : `Registered new customer account`,
            createdAt: nowIso,
          },
          ...prev.activityLogs,
        ],
      }));

      notify(`Welcome to Nexora, ${newUser.name}`);
      return { ok: true, user: newUser };
    },
    [state.users, state.settings.allowNewSellerApplications, notify]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('Signed out of your session', 'info');
  }, [notify]);

  const addToCart = useCallback(
    (productId: string, variantId?: string, quantity = 1) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        notify(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const chosenVariant = variantId || product.variants[0]?.id || 'default';
      setState((prev) => {
        const currentList = prev.currentUserId
          ? prev.cartsByUser[prev.currentUserId] ?? []
          : prev.guestCart;
        const idx = currentList.findIndex(
          (i) => i.productId === productId && i.variantId === chosenVariant
        );
        const nextList = [...currentList];
        if (idx >= 0) {
          const updatedQty = Math.min(product.stock, nextList[idx].quantity + quantity);
          nextList[idx] = { ...nextList[idx], quantity: updatedQty };
        } else {
          nextList.push({
            productId,
            variantId: chosenVariant,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
          });
        }
        if (prev.currentUserId) {
          return {
            ...prev,
            cartsByUser: { ...prev.cartsByUser, [prev.currentUserId]: nextList },
          };
        }
        return { ...prev, guestCart: nextList };
      });
      notify(`Added ${product.name} to bag`);
    },
    [state.products, notify]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      const product = state.products.find((p) => p.id === productId);
      const maxStock = product ? product.stock : 99;
      setState((prev) => {
        const currentList = prev.currentUserId
          ? prev.cartsByUser[prev.currentUserId] ?? []
          : prev.guestCart;
        const nextList =
          quantity <= 0
            ? currentList.filter(
                (i) => !(i.productId === productId && i.variantId === variantId)
              )
            : currentList.map((i) =>
                i.productId === productId && i.variantId === variantId
                  ? { ...i, quantity: Math.min(maxStock, quantity) }
                  : i
              );
        if (prev.currentUserId) {
          return {
            ...prev,
            cartsByUser: { ...prev.cartsByUser, [prev.currentUserId]: nextList },
          };
        }
        return { ...prev, guestCart: nextList };
      });
    },
    [state.products]
  );

  const removeFromCart = useCallback(
    (productId: string, variantId: string) => {
      setState((prev) => {
        const currentList = prev.currentUserId
          ? prev.cartsByUser[prev.currentUserId] ?? []
          : prev.guestCart;
        const nextList = currentList.filter(
          (i) => !(i.productId === productId && i.variantId === variantId)
        );
        if (prev.currentUserId) {
          return {
            ...prev,
            cartsByUser: { ...prev.cartsByUser, [prev.currentUserId]: nextList },
          };
        }
        return { ...prev, guestCart: nextList };
      });
      notify('Removed item from bag', 'info');
    },
    [notify]
  );

  const clearCart = useCallback(() => {
    setState((prev) => {
      if (prev.currentUserId) {
        return {
          ...prev,
          cartsByUser: { ...prev.cartsByUser, [prev.currentUserId]: [] },
        };
      }
      return { ...prev, guestCart: [] };
    });
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = state.products.find((p) => p.id === productId);
      let added = false;
      setState((prev) => {
        const list = prev.currentUserId
          ? prev.wishlistsByUser[prev.currentUserId] ?? []
          : prev.guestWishlist;
        const exists = list.includes(productId);
        added = !exists;
        const nextList = exists
          ? list.filter((id) => id !== productId)
          : [...list, productId];
        if (prev.currentUserId) {
          return {
            ...prev,
            wishlistsByUser: { ...prev.wishlistsByUser, [prev.currentUserId]: nextList },
          };
        }
        return { ...prev, guestWishlist: nextList };
      });
      if (product) {
        notify(
          added ? `Saved ${product.name} to wishlist` : `Removed ${product.name} from wishlist`,
          added ? 'success' : 'info'
        );
      }
    },
    [state.products, notify]
  );

  const placeDemoOrder = useCallback(
    (input: {
      shippingAddress: Order['shippingAddress'];
      paymentMethodLabel: string;
    }) => {
      try {
        const customerId = currentUser?.id ?? 'guest_demo';
        const customerName = currentUser?.name ?? input.shippingAddress.recipientName;
        const customerEmail = currentUser?.email ?? 'guest@nexora.demo';
        const { order, updatedProducts } = buildDemoOrderFromCheckout({
          customerId,
          customerName,
          customerEmail,
          cartItems: activeCart,
          products: state.products,
          shippingAddress: input.shippingAddress,
          paymentMethodLabel: input.paymentMethodLabel,
          freeShippingThreshold: state.settings.freeShippingThreshold,
          taxRatePercent: state.settings.taxRatePercent,
        });

        setState((prev) => ({
          ...prev,
          products: updatedProducts,
          orders: [order, ...prev.orders],
          cartsByUser: prev.currentUserId
            ? { ...prev.cartsByUser, [prev.currentUserId]: [] }
            : prev.cartsByUser,
          guestCart: prev.currentUserId ? prev.guestCart : [],
          activityLogs: [
            {
              id: `act_${Date.now()}`,
              actorRole: 'customer',
              actorName: customerName,
              summary: `Placed demo order ${order.orderNumber} ($${order.total.toFixed(2)})`,
              createdAt: order.createdAt,
            },
            ...prev.activityLogs,
          ],
        }));

        notify(`Demo order ${order.orderNumber} placed`);
        return { ok: true, order };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to complete demo order.';
        notify(message, 'error');
        return { ok: false, error: message };
      }
    },
    [currentUser, activeCart, state.products, state.settings, notify]
  );

  const updateCustomerProfile = useCallback(
    (updates: {
      name: string;
      phone: string;
      newsletterOptIn: boolean;
      emailNotifications: boolean;
    }) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, ...updates } : u
        ),
      }));
      notify('Account details updated');
    },
    [currentUser, notify]
  );

  const addAddress = useCallback(
    (address: Omit<Address, 'id' | 'userId'>) => {
      if (!currentUser) return;
      const newAddr: Address = {
        ...address,
        id: `addr_${Date.now()}`,
        userId: currentUser.id,
      };
      setState((prev) => {
        const existing = prev.addresses.map((a) =>
          a.userId === currentUser.id && newAddr.isDefault
            ? { ...a, isDefault: false }
            : a
        );
        return {
          ...prev,
          addresses: [newAddr, ...existing],
        };
      });
      notify('Shipping address saved');
    },
    [currentUser, notify]
  );

  const deleteAddress = useCallback(
    (addressId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        addresses: prev.addresses.filter(
          (a) => !(a.id === addressId && a.userId === currentUser.id)
        ),
      }));
      notify('Address removed', 'info');
    },
    [currentUser, notify]
  );

  const setDefaultAddress = useCallback(
    (addressId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        addresses: prev.addresses.map((a) =>
          a.userId === currentUser.id
            ? { ...a, isDefault: a.id === addressId }
            : a
        ),
      }));
      notify('Default shipping address updated');
    },
    [currentUser, notify]
  );

  const addReview = useCallback(
    (input: { productId: string; rating: number; title: string; comment: string }) => {
      const nowIso = new Date().toISOString();
      const author = currentUser?.name ?? 'Verified Guest';
      const newReview: Review = {
        id: `rev_${Date.now()}`,
        productId: input.productId,
        userId: currentUser?.id ?? 'guest',
        authorName: author,
        rating: input.rating,
        title: input.title.trim(),
        comment: input.comment.trim(),
        verifiedPurchase: Boolean(currentUser),
        createdAt: nowIso,
      };
      setState((prev) => {
        const nextReviews = [newReview, ...prev.reviews];
        const productReviews = nextReviews.filter((r) => r.productId === input.productId);
        const avg =
          productReviews.reduce((s, r) => s + r.rating, 0) /
          Math.max(1, productReviews.length);
        return {
          ...prev,
          reviews: nextReviews,
          products: prev.products.map((p) =>
            p.id === input.productId
              ? {
                  ...p,
                  rating: Number(avg.toFixed(1)),
                  reviewCount: productReviews.length,
                }
              : p
          ),
        };
      });
      notify('Thank you for submitting your review');
    },
    [currentUser, notify]
  );

  // --- SELLER ACTIONS (strict isolation via currentSeller) ---
  const createSellerProduct = useCallback(
    (
      input: Omit<
        Product,
        'id' | 'sellerId' | 'slug' | 'rating' | 'reviewCount' | 'moderationStatus' | 'createdAt'
      >
    ) => {
      if (!currentSeller) {
        return { ok: false, error: 'Seller authentication required.' };
      }
      const nowIso = new Date().toISOString();
      const id = `prd_${Date.now()}`;
      const newProduct: Product = {
        ...input,
        id,
        sellerId: currentSeller.id,
        slug: input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        rating: 5.0,
        reviewCount: 0,
        moderationStatus: state.settings.requireProductModeration ? 'pending' : 'approved',
        createdAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
        activityLogs: [
          {
            id: `act_${Date.now()}`,
            actorRole: 'seller',
            actorName: currentUser?.name ?? currentSeller.storeName,
            sellerId: currentSeller.id,
            summary: `Created product ${newProduct.name} (${newProduct.sku})`,
            createdAt: nowIso,
          },
          ...prev.activityLogs,
        ],
      }));
      notify(
        state.settings.requireProductModeration
          ? `${newProduct.name} created and queued for admin moderation`
          : `${newProduct.name} published to storefront`
      );
      return { ok: true, product: newProduct };
    },
    [currentSeller, currentUser, state.settings.requireProductModeration, notify]
  );

  const updateSellerProduct = useCallback(
    (productId: string, updates: Partial<Product>) => {
      if (!currentSeller) return false;
      const target = state.products.find(
        (p) => p.id === productId && p.sellerId === currentSeller.id
      );
      if (!target) return false;
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId && p.sellerId === currentSeller.id
            ? { ...p, ...updates }
            : p
        ),
      }));
      notify(`Updated ${target.name}`);
      return true;
    },
    [currentSeller, state.products, notify]
  );

  const deleteSellerProduct = useCallback(
    (productId: string) => {
      if (!currentSeller) return false;
      const target = state.products.find(
        (p) => p.id === productId && p.sellerId === currentSeller.id
      );
      if (!target) return false;
      setState((prev) => ({
        ...prev,
        products: prev.products.filter(
          (p) => !(p.id === productId && p.sellerId === currentSeller.id)
        ),
      }));
      notify(`Deleted ${target.name}`, 'info');
      return true;
    },
    [currentSeller, state.products, notify]
  );

  const adjustInventory = useCallback(
    (productId: string, nextStock: number) => {
      if (!currentSeller) return false;
      const clamped = Math.max(0, Math.floor(nextStock));
      const target = state.products.find(
        (p) => p.id === productId && p.sellerId === currentSeller.id
      );
      if (!target) return false;
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId && p.sellerId === currentSeller.id
            ? { ...p, stock: clamped }
            : p
        ),
      }));
      notify(`Stock for ${target.name} updated to ${clamped}`);
      return true;
    },
    [currentSeller, state.products, notify]
  );

  const updateSellerOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      if (!currentSeller) return false;
      const order = state.orders.find(
        (o) =>
          o.id === orderId && o.items.some((item) => item.sellerId === currentSeller.id)
      );
      if (!order) return false;
      const allowed = getAllowedNextOrderStatuses(order.status, 'seller');
      if (!allowed.includes(nextStatus)) {
        notify('That status transition is not permitted.', 'error');
        return false;
      }
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus, updatedAt: nowIso } : o
        ),
        activityLogs: [
          {
            id: `act_${Date.now()}`,
            actorRole: 'seller',
            actorName: currentSeller.storeName,
            sellerId: currentSeller.id,
            summary: `Updated order ${order.orderNumber} status to ${nextStatus}`,
            createdAt: nowIso,
          },
          ...prev.activityLogs,
        ],
      }));
      notify(`Order ${order.orderNumber} marked ${nextStatus}`);
      return true;
    },
    [currentSeller, state.orders, notify]
  );

  const updateSellerSettings = useCallback(
    (updates: Partial<SellerProfile>) => {
      if (!currentSeller) return false;
      setState((prev) => ({
        ...prev,
        sellers: prev.sellers.map((s) =>
          s.id === currentSeller.id ? { ...s, ...updates } : s
        ),
      }));
      notify('Store settings saved');
      return true;
    },
    [currentSeller, notify]
  );

  // --- ADMIN ACTIONS ---
  const toggleUserStatus = useCallback(
    (userId: string, status: AccountStatus) => {
      if (currentUser?.role !== 'admin') return;
      if (userId === currentUser.id) {
        notify('You cannot deactivate the active administrator session.', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status } : u)),
      }));
      notify(`Account status set to ${status}`);
    },
    [currentUser, notify]
  );

  const updateSellerApproval = useCallback(
    (
      sellerId: string,
      approvalStatus: SellerApprovalStatus,
      storeStatus?: 'open' | 'paused'
    ) => {
      if (currentUser?.role !== 'admin') return;
      const target = state.sellers.find((s) => s.id === sellerId);
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        sellers: prev.sellers.map((s) =>
          s.id === sellerId
            ? {
                ...s,
                approvalStatus,
                storeStatus: storeStatus ?? s.storeStatus,
              }
            : s
        ),
        activityLogs: [
          {
            id: `act_${Date.now()}`,
            actorRole: 'admin',
            actorName: currentUser.name,
            summary: `Set seller ${target?.storeName ?? sellerId} approval to ${approvalStatus}`,
            createdAt: nowIso,
          },
          ...prev.activityLogs,
        ],
      }));
      notify(`${target?.storeName ?? 'Seller'} marked ${approvalStatus}`);
    },
    [currentUser, state.sellers, notify]
  );

  const moderateProduct = useCallback(
    (productId: string, moderationStatus: ProductModerationStatus) => {
      if (currentUser?.role !== 'admin') return;
      const target = state.products.find((p) => p.id === productId);
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, moderationStatus } : p
        ),
        activityLogs: [
          {
            id: `act_${Date.now()}`,
            actorRole: 'admin',
            actorName: currentUser.name,
            summary: `Moderated "${target?.name ?? productId}" as ${moderationStatus}`,
            createdAt: nowIso,
          },
          ...prev.activityLogs,
        ],
      }));
      notify(`Product "${target?.name ?? ''}" ${moderationStatus}`);
    },
    [currentUser, state.products, notify]
  );

  const createCategory = useCallback(
    (input: Omit<Category, 'id'>) => {
      if (currentUser?.role !== 'admin') return;
      const newCategory: Category = {
        ...input,
        id: `cat_${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        categories: [...prev.categories, newCategory],
      }));
      notify(`Category "${newCategory.name}" created`);
    },
    [currentUser, notify]
  );

  const updateCategory = useCallback(
    (categoryId: string, updates: Partial<Category>) => {
      if (currentUser?.role !== 'admin') return;
      setState((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId ? { ...c, ...updates } : c
        ),
      }));
      notify('Category updated');
    },
    [currentUser, notify]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      if (currentUser?.role !== 'admin') {
        return { ok: false, error: 'Unauthorized' };
      }
      const inUse = state.products.some((p) => p.categoryId === categoryId);
      if (inUse) {
        notify('Reassign products in this category before deleting it.', 'error');
        return { ok: false, error: 'Category currently contains products.' };
      }
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      notify('Category deleted', 'info');
      return { ok: true };
    },
    [currentUser, state.products, notify]
  );

  const updateAdminOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      if (currentUser?.role !== 'admin') return;
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus, updatedAt: nowIso } : o
        ),
      }));
      notify(`Order updated to ${nextStatus}`);
    },
    [currentUser, notify]
  );

  const updatePlatformSettings = useCallback(
    (updates: Partial<PlatformSettings>) => {
      if (currentUser?.role !== 'admin') return;
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      notify('Platform settings saved');
    },
    [currentUser, notify]
  );

  const resetDemoMarketplace = useCallback(() => {
    setState({
      ...INITIAL_MARKETPLACE_STATE,
      currentUserId: currentUser?.id ?? null,
    });
    notify('Demo marketplace restored to initial state', 'info');
  }, [currentUser, notify]);

  const value: MarketplaceContextValue = {
    state,
    currentUser,
    currentSeller,
    activeCart,
    activeWishlist,
    toasts,
    dismissToast,
    notify,
    login,
    loginAsDemo,
    registerUser,
    logout,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    placeDemoOrder,
    updateCustomerProfile,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    addReview,
    createSellerProduct,
    updateSellerProduct,
    deleteSellerProduct,
    adjustInventory,
    updateSellerOrderStatus,
    updateSellerSettings,
    toggleUserStatus,
    updateSellerApproval,
    moderateProduct,
    createCategory,
    updateCategory,
    deleteCategory,
    updateAdminOrderStatus,
    updatePlatformSettings,
    resetDemoMarketplace,
  };

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
