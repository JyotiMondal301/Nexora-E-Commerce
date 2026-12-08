import { useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { useMarketplace } from '../context/MarketplaceContext';

export function AdminLayout() {
  const { state, currentUser, logout } = useMarketplace();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pendingSellers = state.sellers.filter((s) => s.approvalStatus === 'pending').length;
  const pendingProducts = state.products.filter((p) => p.moderationStatus === 'pending').length;

  const navItems = [
    { to: '/admin/dashboard', label: 'Control Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/sellers', label: 'Sellers', icon: Store, count: pendingSellers },
    { to: '/admin/products', label: 'Moderation', icon: PackageCheck, count: pendingProducts },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/orders', label: 'All Orders', icon: ShoppingBag },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
  ];

  const activeSection =
    navItems.find((n) => location.pathname.startsWith(n.to))?.label ?? 'Administration';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#20211F] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* High-Authority Charcoal Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#20211F] text-[#E8E6DF] flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-[#343633] flex items-center justify-between">
            <Link to="/admin/dashboard" aria-label="Nexora Admin Control Center">
              <BrandLogo tone="light" compact />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
              className="lg:hidden p-1 text-[#A8A7A0]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="px-5 py-3.5 border-b border-[#343633] bg-[#282927]">
            <p className="text-[11px] uppercase tracking-wider text-[#9A9991]">
              Platform Operations
            </p>
            <p className="mt-0.5 text-sm font-medium text-white truncate">
              {currentUser?.name ?? 'Administrator'}
            </p>
          </div>

          <nav aria-label="Admin navigation" className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#315C46] text-white font-medium'
                        : 'text-[#C8C6BE] hover:bg-[#2C2E2B] hover:text-white'
                    }`
                  }
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="font-mono text-[11px] px-1.5 py-0.5 bg-[#3B3D3A] text-white tabular-nums">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#343633] space-y-2 text-xs">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 border border-[#3E403C] text-[#D6D4CC] hover:text-white hover:border-[#6E6E68]"
          >
            <span>Open Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2 text-[#B8B6AE] hover:text-white cursor-pointer"
          >
            <span>Sign Out</span>
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#DFDDD5] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden p-2 -ml-2 text-[#20211F]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#6E6E68] truncate">
              <span>Admin Console</span>
              <span>/</span>
              <span className="text-sm font-semibold text-[#20211F] truncate">
                {activeSection}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#575650] shrink-0">
            <span className="hidden sm:inline font-mono">
              Commission: {state.settings.commissionRatePercent}%
            </span>
            <Link
              to="/admin/settings"
              className="px-3 py-1.5 border border-[#D8D5CD] text-[#20211F] hover:border-[#20211F] font-medium whitespace-nowrap"
            >
              Configure
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
