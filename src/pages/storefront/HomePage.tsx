import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../../components/common/ProductCard';
import { useMarketplace } from '../../context/MarketplaceContext';
import { STUDIO_IMAGES } from '../../data/seedData';
import { filterAndSortProducts } from '../../utils/commerce';

export function HomePage() {
  const { state, notify } = useMarketplace();
  const [collectionTab, setCollectionTab] = useState<'trending' | 'bestseller' | 'new'>('trending');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const visibleProducts = useMemo(
    () => filterAndSortProducts(state.products, state.categories, state.sellers, {}),
    [state.products, state.categories, state.sellers]
  );

  const showcaseProducts = useMemo(() => {
    const matched = visibleProducts.filter((p) => p.featuredCollection === collectionTab);
    if (matched.length >= 8) {
      return matched.slice(0, 8);
    }
    if (matched.length >= 4) {
      return matched.slice(0, 4);
    }
    return visibleProducts.slice(0, 4);
  }, [visibleProducts, collectionTab]);

  const approvedSellers = useMemo(
    () =>
      state.sellers.filter(
        (s) => s.approvalStatus === 'approved' && s.storeStatus === 'open'
      ),
    [state.sellers]
  );

  function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    notify('Subscribed to Nexora seasonal dispatches');
  }

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E4E2DC] bg-white">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 px-6 sm:px-10 py-14 lg:py-20 flex flex-col justify-between gap-10">
            <div className="space-y-5">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#315C46]">
                Curated Multi-Vendor Edition
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,3.6vw,3.35rem)] font-medium leading-[1.08] tracking-tight text-[#20211F]">
                Considered goods from independent studios.
              </h1>
              <p className="text-[15px] leading-relaxed text-[#575650] max-w-md">
                Explore architectural seating, reference acoustics, natural-fiber tailoring, and
                botanical formulations crafted in limited batches by vetted makers.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 bg-[#315C46] text-white px-6 py-3 text-sm font-medium hover:bg-[#264837] transition-colors whitespace-nowrap"
                >
                  <span>Shop the Catalog</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium border border-[#D8D5CD] text-[#20211F] hover:border-[#20211F] transition-colors whitespace-nowrap"
                >
                  Demo Portals
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#EFECE6] text-xs">
              <div>
                <p className="font-mono text-base font-semibold text-[#20211F] tabular-nums">
                  {visibleProducts.length}
                </p>
                <p className="text-[#6E6E68] mt-0.5">Curated SKUs</p>
              </div>
              <div>
                <p className="font-mono text-base font-semibold text-[#20211F] tabular-nums">
                  {approvedSellers.length}
                </p>
                <p className="text-[#6E6E68] mt-0.5">Active Makers</p>
              </div>
              <div>
                <p className="font-mono text-base font-semibold text-[#20211F] tabular-nums">
                  ${state.settings.freeShippingThreshold}
                </p>
                <p className="text-[#6E6E68] mt-0.5">Free Shipping</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[320px] lg:min-h-[540px] bg-[#EFECE6]">
            <img
              src={STUDIO_IMAGES.hero}
              alt="Sculptural solid oak lounge chair and brushed brass floor lamp in sunlit room"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E6E68]">
              Departments
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#20211F]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-[#315C46] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Browse all departments</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {state.categories.map((cat) => {
            const count = visibleProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className="group bg-white border border-[#E4E2DC] hover:border-[#315C46] transition-colors overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EFECE6] overflow-hidden">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#20211F] group-hover:text-[#315C46] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#6E6E68] truncate mt-0.5">{cat.description}</p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#575650] shrink-0">
                    {count} items
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tabbed Curated Collection: Trending / Best Sellers / New Arrivals */}
      <section className="mx-auto max-w-7xl px-6 py-12 border-t border-[#E4E2DC]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E6E68]">
              Curated Selection
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#20211F]">
              {collectionTab === 'trending'
                ? 'Trending Objects'
                : collectionTab === 'bestseller'
                  ? 'Most Requested Best Sellers'
                  : 'Recent Studio Arrivals'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Featured collections"
            className="inline-flex items-center gap-1 p-1 bg-[#EFECE6] border border-[#E4E2DC] self-start"
          >
            {(
              [
                { id: 'trending', label: 'Trending' },
                { id: 'bestseller', label: 'Best Sellers' },
                { id: 'new', label: 'New Arrivals' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={collectionTab === tab.id}
                onClick={() => setCollectionTab(tab.id)}
                className={`px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  collectionTab === tab.id
                    ? 'bg-white text-[#20211F] shadow-xs'
                    : 'text-[#575650] hover:text-[#20211F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#20211F] text-sm font-medium text-[#20211F] hover:bg-[#20211F] hover:text-white transition-colors"
          >
            <span>View Full Marketplace ({visibleProducts.length} Products)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Editorial Promotional Banner */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E4E2DC] bg-white">
          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#EFECE6]">
            <img
              src={STUDIO_IMAGES.electronics}
              alt="Forma Acoustics wireless headphones and brushed aluminum speaker"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#315C46]">
              Spotlight · Reference Acoustics
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#20211F]">
              Precision aluminum hardware built for quiet workspaces.
            </h2>
            <p className="text-sm text-[#575650] leading-relaxed">
              Every independent studio on Nexora manages its own production batches, pricing, and
              fulfillment directly through our seller operations portal.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/shop/electronics"
                className="inline-flex items-center gap-2 bg-[#20211F] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#315C46] transition-colors"
              >
                <span>Shop Electronics</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop/fashion"
                className="inline-flex items-center px-5 py-2.5 text-sm font-medium border border-[#D8D5CD] text-[#20211F] hover:border-[#20211F] transition-colors"
              >
                Explore Fashion
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Makers / Brands */}
      <section className="mx-auto max-w-7xl px-6 py-12 border-t border-[#E4E2DC]">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E6E68]">
            Verified Vendors
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#20211F]">
            Independent Studios on Nexora
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
            approvedSellers.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-5'
          }`}
        >
          {approvedSellers.slice(0, 6).map((seller) => {
            const count = visibleProducts.filter((p) => p.sellerId === seller.id).length;
            return (
              <Link
                key={seller.id}
                to={`/shop?q=${encodeURIComponent(seller.storeName)}`}
                className="bg-white border border-[#E4E2DC] p-5 hover:border-[#315C46] transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center text-xs font-semibold text-white"
                      style={{ backgroundColor: seller.accentColor }}
                    >
                      {seller.monogram}
                    </span>
                    <span className="text-xs font-mono text-[#6E6E68] tabular-nums">
                      {count} SKUs
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold text-sm text-[#20211F]">{seller.storeName}</h3>
                  <p className="mt-1 text-xs text-[#6E6E68] line-clamp-2">{seller.tagline}</p>
                </div>
                <p className="text-xs text-[#575650] pt-3 border-t border-[#F0EEE8]">
                  {seller.location} · ★ {seller.rating.toFixed(1)}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="bg-[#EFECE6] border border-[#DCDAD2] px-6 sm:px-12 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#315C46]">
              Seasonal Dispatches
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
              Receive notes on new workshop releases.
            </h2>
            <p className="text-sm text-[#575650]">
              Occasional studio previews, restock alerts, and maker interviews. No automated daily
              promotions.
            </p>
          </div>
          <div className="lg:col-span-5">
            {newsletterSubscribed ? (
              <div className="flex items-center gap-2.5 bg-white border border-[#C9DDD0] px-4 py-3 text-sm text-[#27513B]">
                <Check className="h-4 w-4 shrink-0" />
                <span>You are subscribed to seasonal dispatches (demo).</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="flex-1 bg-white border border-[#D8D5CD] px-4 py-3 text-sm focus:border-[#315C46] focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#20211F] text-white px-6 py-3 text-sm font-medium hover:bg-[#315C46] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
