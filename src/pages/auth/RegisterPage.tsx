import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useMarketplace } from '../../context/MarketplaceContext';
import { getHomeRouteForRole } from '../../utils/commerce';

export function RegisterPage() {
  const { registerUser } = useMarketplace();
  const navigate = useNavigate();

  const [role, setRole] = useState<'customer' | 'seller'>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [storeName, setStoreName] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Please enter your name, a valid email, and a password of at least 6 characters.');
      return;
    }
    if (role === 'seller' && !storeName.trim()) {
      setError('Please provide a storefront name for your seller profile.');
      return;
    }
    const result = registerUser({
      name,
      email,
      password,
      role,
      storeName,
      location,
    });
    if (!result.ok || !result.user) {
      setError(result.error ?? 'Registration failed.');
      return;
    }
    navigate(getHomeRouteForRole(result.user.role), { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex flex-col justify-between">
      <header className="border-b border-[#E4E2DC] bg-white">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" aria-label="Nexora Commerce Home">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/shop" className="text-[#575650] hover:text-[#20211F]">
              Storefront
            </Link>
            <Link to="/login" className="font-medium text-[#315C46] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg px-6 py-12">
        <section className="bg-white border border-[#E4E2DC] p-8">
          <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#6E6E68]">
            Demo Account Registration
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-medium text-[#20211F]">
            Create an Account
          </h1>
          <p className="mt-2 text-sm text-[#575650]">
            Register a simulated shopper profile or open a demonstration seller storefront.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-1 p-1 bg-[#F2F0EA] border border-[#E4E2DC]">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`py-2 text-xs font-semibold transition-colors cursor-pointer ${
                role === 'customer'
                  ? 'bg-white text-[#20211F] shadow-xs'
                  : 'text-[#575650] hover:text-[#20211F]'
              }`}
            >
              Customer Account
            </button>
            <button
              type="button"
              onClick={() => setRole('seller')}
              className={`py-2 text-xs font-semibold transition-colors cursor-pointer ${
                role === 'seller'
                  ? 'bg-white text-[#20211F] shadow-xs'
                  : 'text-[#575650] hover:text-[#20211F]'
              }`}
            >
              Seller Storefront
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 border border-[#E9C3C3] bg-[#FBECEC] px-4 py-3 text-sm text-[#8E2A2A]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Mercer"
                className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@example.demo"
                className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
              />
            </div>

            {role === 'seller' && (
              <>
                <div>
                  <label
                    htmlFor="reg-store"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
                  >
                    Storefront Name
                  </label>
                  <input
                    id="reg-store"
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Atelier Mercer"
                    className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-location"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
                  >
                    Workshop Location
                  </label>
                  <input
                    id="reg-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Austin, TX"
                    className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-[#315C46] text-white py-3 px-5 text-sm font-medium hover:bg-[#274A38] transition-colors cursor-pointer"
            >
              <span>{role === 'seller' ? 'Open Demo Storefront' : 'Create Customer Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-xs text-[#6E6E68]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#20211F] hover:underline">
              Sign in here
            </Link>
            .
          </p>
        </section>
      </main>

      <footer className="border-t border-[#E4E2DC] py-5 text-center text-xs text-[#6E6E68]">
        Nexora Commerce · Portfolio Demonstration
      </footer>
    </div>
  );
}
