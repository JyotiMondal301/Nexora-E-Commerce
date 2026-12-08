import { useState } from 'react';
import {
  BarChart3,
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { StatusTag } from '../components/common/FeedbackUI';
import { useMarketplace } from '../context/MarketplaceContext';

const SELLER_NAV = [
  { to: '/seller/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/seller/products', label: 'Products', icon: Package },
  { to: '/seller/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/seller/inventory', label: 'Inventory', icon: Boxes },
  { to: '/seller/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/seller/store-settings', label: 'Store Settings', icon: Settings },
];

export function SellerLayout() {
  const { currentUser, currentSeller, logout } = useMarketplace();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const pageTitle =
    SELLER_NAV.find((n) => location.pathname.startsWith(n.to))?.label ?? 'Seller Workspace';

  return (
    <div className="min-h-screen bg-[#F3F2ED] text-[#20211F] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (240px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-[#DFDDD5] flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-[#E7E5DD] flex items-center justify-between">
            <Link to="/seller/dashboard" aria-label="Seller Portal Home">
              <BrandLogo compact />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden p-1 text-[#575650]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Store Identity Box */}
          <div className="p-4 border-b border-[#EFECE6] bg-[#FAF9F6]">
            <div className="flex items-center gap-3">
              <span
                className="h-9 w-9 inline-flex items-center justify-center text-xs font-semibold text-white shrink-0"
                style={{ backgroundColor: currentSeller?.accentColor ?? '#315C46' }}
              >
                {currentSeller?.monogram ?? 'ST'}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#20211F] truncate">
                  {currentSeller?.storeName ?? 'Seller Studio'}
                </p>
                <p className="text-xs text-[#6E6E68] truncate">{currentSeller?.location}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-[#6E6E68]">Vendor Status</span>
              <StatusTag
                status={
                  currentSeller?.approvalStatus === 'approved'
                    ? 'positive'
                    : currentSeller?.approvalStatus === 'pending'
                      ? 'warning'
                      : 'danger'
                }
                label={
                  currentSeller?.approvalStatus === 'approved'
                    ? 'Approved'
                    : currentSeller?.approvalStatus === 'pending'
                      ? 'Pending Review'
                      : 'Restricted'
                }
              />
            </div>
          </div>

          <nav aria-label="Seller navigation" className="p-3 space-y-1">
            {SELLER_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#315C46] text-white font-medium'
                        : 'text-[#4C4C47] hover:bg-[#F4F3EE] hover:text-[#20211F]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E7E5DD] space-y-2 text-xs">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 border border-[#DCDAD2] text-[#20211F] hover:border-[#20211F]"
          >
            <span>View Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <div className="px-3 py-2 flex items-center justify-between text-[#575650]">
            <span className="truncate">{currentUser?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out of seller portal"
              className="inline-flex items-center gap-1 text-[#20211F] hover:text-[#8E2A2A] cursor-pointer shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#DFDDD5] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open seller menu"
              className="lg:hidden p-2 -ml-2 text-[#20211F]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#6E6E68] truncate">
              <span>Seller Hub</span>
              <span>/</span>
              <span className="text-sm font-semibold text-[#20211F] truncate">{pageTitle}</span>
            </div>
          </div>

          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-1.5 bg-[#315C46] text-white px-4 py-2 text-xs font-medium hover:bg-[#264837] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
