import { Link } from 'react-router-dom';
import { ProductCard } from '../../components/common/ProductCard';
import { useMarketplace } from '../../context/MarketplaceContext';

export function AccountWishlistPage() {
  const { state, activeWishlist } = useMarketplace();
  const savedProducts = state.products.filter((p) => activeWishlist.includes(p.id));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E4E2DC] p-6">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-[#575650]">
          Pieces saved across your browsing sessions ({savedProducts.length}).
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] p-10 text-center space-y-3">
          <p className="text-sm text-[#575650]">Your wishlist has no saved items yet.</p>
          <Link
            to="/shop"
            className="inline-block bg-[#20211F] text-white px-5 py-2.5 text-xs font-medium"
          >
            Discover Curated Goods
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
