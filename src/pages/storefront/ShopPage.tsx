import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../../components/common/ProductCard';
import { useMarketplace } from '../../context/MarketplaceContext';
import { filterAndSortProducts, type SortOption } from '../../utils/commerce';

export function ShopPage() {
  const { state, activeWishlist } = useMarketplace();
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialQuery = searchParams.get('q') ?? '';
  const wishlistOnly = searchParams.get('wishlist') === '1';
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategoryObj = state.categories.find(
    (c) => c.slug.toLowerCase() === (routeCategory ?? '').toLowerCase()
  );

  const queryParam = searchParams.get('q') ?? searchInput;

  const filteredProducts = useMemo(() => {
    const base = filterAndSortProducts(state.products, state.categories, state.sellers, {
      search: queryParam,
      categorySlug: routeCategory,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      inStockOnly,
      sortBy,
    });
    if (!wishlistOnly) return base;
    return base.filter((p) => activeWishlist.includes(p.id));
  }, [
    state.products,
    state.categories,
    state.sellers,
    queryParam,
    routeCategory,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
    wishlistOnly,
    activeWishlist,
  ]);

  function handleSearchChange(val: string) {
    setSearchInput(val);
    const next = new URLSearchParams(searchParams);
    if (val.trim()) {
      next.set('q', val);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  }

  function resetAllFilters() {
    setSearchInput('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
    navigate('/shop');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="pb-8 border-b border-[#E4E2DC] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E6E68]">
            {wishlistOnly ? 'Saved Selection' : 'Marketplace Catalog'}
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-medium text-[#20211F]">
            {wishlistOnly
              ? 'Saved Wishlist'
              : activeCategoryObj
                ? activeCategoryObj.name
                : 'All Curated Goods'}
          </h1>
          <p className="mt-2 text-sm text-[#575650] max-w-2xl">
            {wishlistOnly
              ? 'Items saved during your session. Sign in as a customer to keep your wishlist synced with your account.'
              : activeCategoryObj
                ? activeCategoryObj.description
                : 'Browse independent collections across furniture, electronics, apparel, beauty, and field gear.'}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-[#D8D5CD] bg-white text-xs font-medium cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs text-[#6E6E68] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-[#D8D5CD] bg-white px-3 py-2 text-xs font-medium text-[#20211F] focus:border-[#315C46] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Filter Rail */}
        <aside
          className={`lg:col-span-3 space-y-6 bg-white border border-[#E4E2DC] p-5 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div>
            <label
              htmlFor="catalog-search"
              className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]"
            >
              Search Catalog
            </label>
            <div className="mt-2 flex items-center border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 focus-within:border-[#315C46] focus-within:bg-white">
              <Search className="h-3.5 w-3.5 text-[#6E6E68]" />
              <input
                id="catalog-search"
                type="search"
                value={queryParam}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Product, brand, SKU..."
                className="ml-2 w-full bg-transparent text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFECE6]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
              Categories
            </p>
            <div className="mt-2.5 space-y-1">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className={`w-full text-left px-2.5 py-1.5 text-sm transition-colors cursor-pointer ${
                  !routeCategory
                    ? 'bg-[#315C46] text-white font-medium'
                    : 'text-[#4C4C47] hover:bg-[#F8F7F4]'
                }`}
              >
                All Categories
              </button>
              {state.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/shop/${cat.slug}`)}
                  className={`w-full text-left px-2.5 py-1.5 text-sm transition-colors cursor-pointer ${
                    routeCategory === cat.slug
                      ? 'bg-[#315C46] text-white font-medium'
                      : 'text-[#4C4C47] hover:bg-[#F8F7F4]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFECE6]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
              Price Range (USD)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="min-price" className="sr-only">
                  Minimum price
                </label>
                <input
                  id="min-price"
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min $"
                  className="w-full border border-[#D8D5CD] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-mono focus:border-[#315C46] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="max-price" className="sr-only">
                  Maximum price
                </label>
                <input
                  id="max-price"
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max $"
                  className="w-full border border-[#D8D5CD] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-mono focus:border-[#315C46] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFECE6]">
            <label className="flex items-center gap-2.5 text-sm text-[#20211F] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-[#315C46]"
              />
              <span>In stock only</span>
            </label>
          </div>

          <button
            type="button"
            onClick={resetAllFilters}
            className="w-full flex items-center justify-center gap-1.5 py-2 border border-[#DCDAD2] text-xs font-medium text-[#575650] hover:text-[#20211F] hover:border-[#20211F] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </aside>

        {/* Product Grid */}
        <section className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-[#6E6E68]">
            <span className="font-mono tabular-nums">
              Showing {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>
            {queryParam && (
              <span>
                Query: <strong className="text-[#20211F]">"{queryParam}"</strong>
              </span>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E4E2DC] p-12 text-center space-y-3">
              <h2 className="text-lg font-semibold text-[#20211F]">
                No matching products found
              </h2>
              <p className="text-sm text-[#575650] max-w-md mx-auto">
                Try broadening your price bounds, clearing the search term, or browsing all
                curated categories.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-2 inline-flex items-center px-5 py-2.5 bg-[#20211F] text-white text-xs font-medium hover:bg-[#315C46] cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
