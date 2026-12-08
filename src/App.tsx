import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ToastShelf } from './components/common/FeedbackUI';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { AdminLayout } from './layouts/AdminLayout';
import { CustomerAccountLayout } from './layouts/CustomerAccountLayout';
import { SellerLayout } from './layouts/SellerLayout';
import { StorefrontLayout } from './layouts/StorefrontLayout';
import { AccountAddressesPage } from './pages/account/AccountAddressesPage';
import { AccountOrderDetailPage } from './pages/account/AccountOrderDetailPage';
import { AccountOrdersPage } from './pages/account/AccountOrdersPage';
import { AccountOverviewPage } from './pages/account/AccountOverviewPage';
import { AccountProfilePage } from './pages/account/AccountProfilePage';
import { AccountSettingsPage } from './pages/account/AccountSettingsPage';
import { AccountWishlistPage } from './pages/account/AccountWishlistPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminSellersPage } from './pages/admin/AdminSellersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { SellerAnalyticsPage } from './pages/seller/SellerAnalyticsPage';
import { SellerDashboardPage } from './pages/seller/SellerDashboardPage';
import { SellerInventoryPage } from './pages/seller/SellerInventoryPage';
import { SellerOrdersPage } from './pages/seller/SellerOrdersPage';
import { SellerProductFormPage } from './pages/seller/SellerProductFormPage';
import { SellerProductsPage } from './pages/seller/SellerProductsPage';
import { SellerStoreSettingsPage } from './pages/seller/SellerStoreSettingsPage';
import { CartPage } from './pages/storefront/CartPage';
import { CheckoutPage } from './pages/storefront/CheckoutPage';
import { HomePage } from './pages/storefront/HomePage';
import { ProductDetailPage } from './pages/storefront/ProductDetailPage';
import { ShopPage } from './pages/storefront/ShopPage';

export default function App() {
  return (
    <MarketplaceProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Customer Storefront */}
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/shop/:category" element={<ShopPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
          </Route>

          {/* Demo Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Customer Account Panel (Protected: Customer Only) */}
          <Route
            path="/account"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerAccountLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AccountOverviewPage />} />
            <Route path="profile" element={<AccountProfilePage />} />
            <Route path="orders" element={<AccountOrdersPage />} />
            <Route path="orders/:id" element={<AccountOrderDetailPage />} />
            <Route path="wishlist" element={<AccountWishlistPage />} />
            <Route path="addresses" element={<AccountAddressesPage />} />
            <Route path="settings" element={<AccountSettingsPage />} />
          </Route>

          {/* Seller Business Dashboard (Protected: Seller Only) */}
          <Route
            path="/seller"
            element={
              <ProtectedRoute allowedRoles={['seller']}>
                <SellerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/seller/dashboard" replace />} />
            <Route path="dashboard" element={<SellerDashboardPage />} />
            <Route path="products" element={<SellerProductsPage />} />
            <Route path="products/new" element={<SellerProductFormPage />} />
            <Route path="products/:id/edit" element={<SellerProductFormPage />} />
            <Route path="orders" element={<SellerOrdersPage />} />
            <Route path="inventory" element={<SellerInventoryPage />} />
            <Route path="analytics" element={<SellerAnalyticsPage />} />
            <Route path="store-settings" element={<SellerStoreSettingsPage />} />
          </Route>

          {/* Admin Platform Control Center (Protected: Admin Only) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="sellers" element={<AdminSellersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastShelf />
      </BrowserRouter>
    </MarketplaceProvider>
  );
}
