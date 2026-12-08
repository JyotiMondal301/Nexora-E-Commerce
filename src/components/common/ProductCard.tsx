import { Heart, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { Product } from '../../types/marketplace';
import { formatCurrency } from '../../utils/commerce';
import { ProductVisual } from './ProductVisual';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, activeWishlist } = useMarketplace();
  const isWishlisted = activeWishlist.includes(product.id);
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-white border border-[#E4E2DC] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8C4BA]">
      <div className="relative">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="block aspect-[4/3] w-full overflow-hidden"
        >
          <ProductVisual
            name={product.name}
            imageUrl={product.imageUrl}
            silhouette={product.silhouette}
            tint={product.visualTint}
            className="h-full w-full"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center border transition-colors cursor-pointer ${
            isWishlisted
              ? 'bg-[#20211F] border-[#20211F] text-white'
              : 'bg-white/90 border-[#E4E2DC] text-[#20211F] hover:bg-white'
          }`}
        >
          <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 gap-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E68]">
            <span className="truncate">{product.brand}</span>
            {isOutOfStock ? (
              <span className="text-[#8B3A3A] font-medium whitespace-nowrap">Out of stock</span>
            ) : product.compareAtPrice && product.compareAtPrice > product.price ? (
              <span className="text-[#315C46] font-medium whitespace-nowrap">
                Save {formatCurrency(product.compareAtPrice - product.price)}
              </span>
            ) : null}
          </div>
          <Link
            to={`/product/${product.id}`}
            className="block text-[15px] font-semibold leading-snug text-[#20211F] hover:text-[#315C46] transition-colors line-clamp-2"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F0EEE8]">
          <div className="flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-[15px] font-semibold text-[#20211F]">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#8E8D86] line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product.id, product.variants[0]?.id, 1)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F8F7F4] border border-[#DEDBD2] text-[#20211F] hover:bg-[#315C46] hover:text-white hover:border-[#315C46] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}
