import React, { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useMarketplace } from '../../context/MarketplaceContext';
import { DEMO_PASSWORD } from '../../data/seedData';
import type { UserRole } from '../../types/marketplace';
import { getHomeRouteForRole } from '../../utils/commerce';

export function LoginPage() {
  const { currentUser, login, loginAsDemo } = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('customer@nexora.demo');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      navigate(getHomeRouteForRole(currentUser.role), { replace: true });
    }
  }, [currentUser, navigate]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    const result = login(email, password);
    if (!result.ok || !result.user) {
      setError(result.error ?? 'Unable to sign in.');
      return;
    }
    const destination =
      fromPath && !fromPath.startsWith('/login')
        ? fromPath
        : getHomeRouteForRole(result.user.role);
    navigate(destination, { replace: true });
  }

  function handleDemoSignIn(role: UserRole) {
    setError('');
    const result = loginAsDemo(role);
    if (result.ok && result.user) {
      navigate(getHomeRouteForRole(result.user.role), { replace: true });
    } else {
      setError(result.error ?? 'Demo login failed.');
    }
  }

  const demoAccounts: Array<{
    role: UserRole;
    title: string;
    email: string;
    summary: string;
    destination: string;
    icon: React.ReactNode;
  }> = [
    {
      role: 'customer',
      title: 'Customer Account',
      email: 'customer@nexora.demo',
      summary: 'Elena Vance · Browse catalog, manage bag, checkout & track orders',
      destination: '/account',
      icon: <ShoppingBag className="h-4 w-4 text-[#315C46]" />,
    },
    {
      role: 'seller',
      title: 'Seller Portal',
      email: 'seller@nexora.demo',
      summary: 'Kanso Studio · Manage catalog, inventory levels & store fulfillment',
      destination: '/seller/dashboard',
      icon: <Store className="h-4 w-4 text-[#315C46]" />,
    },
    {
      role: 'admin',
      title: 'Platform Admin',
      email: 'admin@nexora.demo',
      summary: 'Marcus Sterling · Moderate sellers, products, categories & analytics',
      destination: '/admin/dashboard',
      icon: <ShieldCheck className="h-4 w-4 text-[#315C46]" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex flex-col justify-between">
      <header className="border-b border-[#E4E2DC] bg-white">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" aria-label="Nexora Commerce Home">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/shop" className="text-[#575650] hover:text-[#20211F] whitespace-nowrap">
              Browse Storefront
            </Link>
            <Link
              to="/register"
              className="font-medium text-[#315C46] hover:underline whitespace-nowrap"
            >
              Create Account
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Standard Login Form */}
          <section className="lg:col-span-6 bg-white border border-[#E4E2DC] p-8">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#6E6E68]">
              Portfolio Demo Authentication
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
              Sign in to Nexora
            </h1>
            <p className="mt-2 text-sm text-[#575650]">
              Enter credentials for any role or use the one-click demonstration accounts alongside.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 border border-[#E9C3C3] bg-[#FBECEC] px-4 py-3 text-sm text-[#8E2A2A]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#20211F] focus:border-[#315C46] focus:bg-white focus:outline-none"
                  placeholder="customer@nexora.demo"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
                  >
                    Demo Password
                  </label>
                  <span className="text-xs font-mono text-[#6E6E68]">{DEMO_PASSWORD}</span>
                </div>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#20211F] focus:border-[#315C46] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#20211F] text-white py-3 px-5 text-sm font-medium hover:bg-[#315C46] transition-colors cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 text-sm text-[#575650] border-t border-[#F0EEE8] pt-5">
              New to Nexora?{' '}
              <Link to="/register" className="font-semibold text-[#315C46] hover:underline">
                Register a demo customer or seller account
              </Link>
              .
            </p>
          </section>

          {/* One-Click Demo Role Selector */}
          <section className="lg:col-span-6 space-y-4">
            <div className="border border-[#E4E2DC] bg-[#F2F0EA] p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#315C46]">
                <KeyRound className="h-3.5 w-3.5" />
                <span>Quick Role Switcher</span>
              </div>
              <h2 className="mt-2 text-lg font-semibold text-[#20211F]">
                Instant Demonstration Accounts
              </h2>
              <p className="mt-1 text-sm text-[#575650]">
                Each role launches a dedicated application experience with isolated permissions.
                Shared demo password:{' '}
                <code className="font-mono text-xs bg-white px-1.5 py-0.5 border border-[#DEDBD2]">
                  {DEMO_PASSWORD}
                </code>
              </p>

              <div className="mt-5 space-y-3">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleDemoSignIn(acc.role)}
                    className="w-full text-left bg-white border border-[#DCDAD2] p-4 hover:border-[#315C46] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {acc.icon}
                        <span className="font-semibold text-sm text-[#20211F]">
                          {acc.title}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-[#315C46] group-hover:underline whitespace-nowrap">
                        Enter {acc.destination}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-mono text-[#575650]">{acc.email}</p>
                    <p className="mt-1 text-xs text-[#6E6E68]">{acc.summary}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-[#E4E2DC] py-5 text-center text-xs text-[#6E6E68]">
        Nexora Commerce · Portfolio Demonstration Platform (LocalStorage Session Persistence)
      </footer>
    </div>
  );
}
