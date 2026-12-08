import {
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { useMarketplace } from '../context/MarketplaceContext';

const ACCOUNT_NAV = [
  { to: '/account', label: 'Account Overview', icon: LayoutDashboard, end: true },
  { to: '/account/orders', label: 'Order History', icon: Package, end: false },
  { to: '/account/wishlist', label: 'Saved Wishlist', icon: Heart, end: false },
  { to: '/account/addresses', label: 'Saved Addresses', icon: MapPin, end: false },
  { to: '/account/profile', label: 'Profile Details', icon: UserIcon, end: false },
  { to: '/account/settings', label: 'Preferences', icon: Settings, end: false },
];

export function CustomerAccountLayout() {
  const { currentUser, activeCart, logout } = useMarketplace();
  const navigate = useNavigate();
  const bagCount = activeCart.reduce((s, i) => s + i.quantity, 0);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#20211F] flex flex-col">
      <header className="border-b border-[#E4E2DC] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" aria-label="Return to Nexora Storefront">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#575650]">
            <Link to="/" className="hover:text-[#20211F] whitespace-nowrap">
              Storefront
            </Link>
            <Link to="/shop" className="hover:text-[#20211F] whitespace-nowrap">
              Shop Catalog
            </Link>
            <Link to="/account/orders" className="hover:text-[#20211F] whitespace-nowrap">
              My Orders
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border border-[#DCDAD2] bg-[#FAF9F6] hover:border-[#20211F] whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="font-mono tabular-nums">Bag ({bagCount})</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#575650] hover:text-[#20211F] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Customer Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-[#E4E2DC] p-5">
            <div className="pb-4 border-b border-[#EFECE6]">
              <p className="text-xs uppercase tracking-wider text-[#6E6E68]">Customer Member</p>
              <p className="mt-1 font-semibold text-base text-[#20211F] truncate">
                {currentUser?.name}
              </p>
              <p className="text-xs text-[#6E6E68] truncate">{currentUser?.email}</p>
            </div>

            <nav aria-label="Customer account navigation" className="mt-4 space-y-1">
              {ACCOUNT_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                        isActive
                          ? 'bg-[#315C46] text-white font-medium'
                          : 'text-[#4C4C47] hover:bg-[#F8F7F4] hover:text-[#20211F]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-6 pt-4 border-t border-[#EFECE6]">
              <Link
                to="/shop"
                className="block w-full text-center py-2.5 px-4 text-xs font-medium border border-[#20211F] text-[#20211F] hover:bg-[#20211F] hover:text-white transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>

          {/* Customer Account Content */}
          <main className="lg:col-span-9 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
