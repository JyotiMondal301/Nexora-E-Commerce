import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { useMarketplace } from '../context/MarketplaceContext';
import { getHomeRouteForRole } from '../utils/commerce';

export function StorefrontLayout() {
  const { state, currentUser, activeCart, activeWishlist } = useMarketplace();
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const bagCount = activeCart.reduce((sum, item) => sum + item.quantity, 0);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileMenuOpen(false);
  }

  const accountHref = currentUser ? getHomeRouteForRole(currentUser.role) : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#20211F]">
      {/* Slim Dismissible Announcement Bar */}
      {bannerVisible && (
        <div className="bg-[#20211F] text-[#F8F7F4] text-xs px-4 py-2">
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
            <span className="w-4 shrink-0" aria-hidden="true" />
            <p className="text-center truncate">{state.settings.announcementBannerText}</p>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss announcement"
              className="text-[#B8B6AE] hover:text-white cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Storefront Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4E2DC] bg-[#F8F7F4]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 -ml-2 text-[#20211F] hover:bg-[#EFECE6] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" aria-label="Nexora Commerce Home">
              <BrandLogo />
            </Link>
          </div>

          {/* Center: Clean Single-Line Category Navigation */}
          <nav
            aria-label="Storefront categories"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#575650]"
          >
            <NavLink
              to="/shop"
              end
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-[#20211F] ${
                  isActive ? 'text-[#20211F] underline underline-offset-8 decoration-[#315C46] decoration-2' : ''
                }`
              }
            >
              All Goods
            </NavLink>
            {state.categories.slice(0, 5).map((cat) => (
              <NavLink
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors hover:text-[#20211F] ${
                    isActive
                      ? 'text-[#20211F] underline underline-offset-8 decoration-[#315C46] decoration-2'
                      : ''
                  }`
                }
              >
                {cat.name}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search + Wishlist + Account + Bag */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center border border-[#DCDAD2] bg-white px-2.5 py-1.5 focus-within:border-[#315C46]"
            >
              <Search className="h-3.5 w-3.5 text-[#6E6E68] shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search objects..."
                aria-label="Search products"
                className="ml-2 w-36 xl:w-44 bg-transparent text-xs text-[#20211F] placeholder:text-[#8E8D86] focus:outline-none"
              />
            </form>

            <Link
              to={currentUser?.role === 'customer' ? '/account/wishlist' : '/shop?wishlist=1'}
              aria-label={`Wishlist (${activeWishlist.length} saved)`}
              className="relative inline-flex h-10 w-10 items-center justify-center text-[#20211F] hover:bg-[#EFECE6] transition-colors"
            >
              <Heart className="h-[18px] w-[18px]" />
              {activeWishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 flex items-center justify-center bg-[#20211F] text-white text-[10px] font-mono tabular-nums">
                  {activeWishlist.length}
                </span>
              )}
            </Link>

            <Link
              to={accountHref}
              aria-label={currentUser ? `Account (${currentUser.name})` : 'Sign in'}
              className="inline-flex h-10 items-center gap-2 px-2.5 text-xs font-medium text-[#20211F] hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">
                {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping bag (${bagCount} items)`}
              className="inline-flex h-10 items-center gap-2 px-3 bg-[#20211F] text-white hover:bg-[#315C46] transition-colors text-xs font-medium whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="font-mono tabular-nums">Bag ({bagCount})</span>
            </Link>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E4E2DC] bg-white px-4 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center border border-[#DCDAD2] bg-[#FAF9F6] px-3 py-2">
              <Search className="h-4 w-4 text-[#6E6E68]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                aria-label="Search catalog"
                className="ml-2 flex-1 bg-transparent text-sm focus:outline-none"
              />
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 border border-[#E4E2DC] font-medium"
              >
                All Goods
              </Link>
              {state.categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 border border-[#E4E2DC] text-[#575650]"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E4E2DC] bg-[#20211F] text-[#E6E4DD] mt-16">
        <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <BrandLogo tone="light" />
            <p className="text-sm text-[#B7B5AD] leading-relaxed max-w-sm">
              A curated multi-vendor retail demonstration connecting independent workshops,
              discerning customers, and marketplace operations.
            </p>
            <p className="text-xs text-[#8E8D86]">
              Portfolio Demonstration · Simulated Payments & LocalStorage Persistence
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8A7A0]">
              Collections
            </h3>
            <ul className="space-y-2 text-sm text-[#D6D4CC]">
              <li>
                <Link to="/shop" className="hover:text-white">
                  All Marketplace Goods
                </Link>
              </li>
              {state.categories.map((c) => (
                <li key={c.id}>
                  <Link to={`/shop/${c.slug}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8A7A0]">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm text-[#D6D4CC]">
              <li>
                <Link to="/account" className="hover:text-white">
                  Customer Account
                </Link>
              </li>
              <li>
                <Link to="/account/orders" className="hover:text-white">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-white">
                  Demo Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8A7A0]">
              Workspace Portals
            </h3>
            <ul className="space-y-2 text-sm text-[#D6D4CC]">
              <li>
                <Link to="/login" className="hover:text-white">
                  Demo Account Switcher
                </Link>
              </li>
              <li>
                <Link to="/seller/dashboard" className="hover:text-white">
                  Seller Business Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-white">
                  Admin Control Center
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Apply as a Demo Maker
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#343633] px-6 py-5">
          <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E8D86]">
            <span>© 2026 Nexora Commerce Portfolio Edition</span>
            <span>Support: {state.settings.supportEmail}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
