import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, Heart, Minus, Plus, ShieldCheck, Star, Truck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../../components/common/ProductCard';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  filterAndSortProducts,
  formatCurrency,
  formatShortDate,
  getUnitPrice,
} from '../../utils/commerce';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, addToCart, toggleWishlist, activeWishlist, addReview, notify } =
    useMarketplace();

  const product = state.products.find((p) => p.id === id);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [galleryMode, setGalleryMode] = useState<'primary' | 'studio-vector'>('primary');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
      setGalleryMode(product.imageUrl ? 'primary' : 'studio-vector');
    }
  }, [product?.id]);

  const category = product
    ? state.categories.find((c) => c.id === product.categoryId)
    : undefined;
  const seller = product
    ? state.sellers.find((s) => s.id === product.sellerId)
    : undefined;

  const productReviews = useMemo(
    () => (product ? state.reviews.filter((r) => r.productId === product.id) : []),
    [state.reviews, product]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return filterAndSortProducts(state.products, state.categories, state.sellers, {
      categorySlug: category?.slug,
    })
      .filter((p) => p.id !== product.id)
      .slice(0, 4);
  }, [state.products, state.categories, state.sellers, product, category?.slug]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center space-y-4">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[#20211F]">
          Product not found
        </h1>
        <p className="text-sm text-[#575650]">
          This listing may have been removed or moved by its workshop.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-[#20211F] text-white px-6 py-2.5 text-sm font-medium"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = getUnitPrice(product, activeVariant?.id ?? '');
  const isWishlisted = activeWishlist.includes(product.id);
  const isOutOfStock = product.stock <= 0;

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      notify('Please include both a review headline and comments.', 'error');
      return;
    }
    addReview({
      productId: product.id,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6E6E68] mb-6">
        <Link to="/" className="hover:text-[#20211F]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-[#20211F]">
          Shop
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={`/shop/${category.slug}`} className="hover:text-[#20211F]">
              {category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#20211F] truncate">{product.name}</span>
      </nav>

      {/* Main Split: Gallery Left + Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          <div className="aspect-[4/3] border border-[#E4E2DC] bg-[#EFECE6] overflow-hidden">
            <ProductVisual
              name={product.name}
              imageUrl={product.imageUrl}
              silhouette={product.silhouette}
              tint={activeVariant?.colorHex || product.visualTint}
              preferIllustration={galleryMode === 'studio-vector'}
              className="h-full w-full"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {product.imageUrl && (
              <button
                type="button"
                onClick={() => setGalleryMode('primary')}
                className={`aspect-[4/3] border overflow-hidden cursor-pointer ${
                  galleryMode === 'primary'
                    ? 'border-[#315C46] ring-1 ring-[#315C46]'
                    : 'border-[#E4E2DC] opacity-75 hover:opacity-100'
                }`}
              >
                <ProductVisual
                  name={`${product.name} studio photograph`}
                  imageUrl={product.imageUrl}
                  silhouette={product.silhouette}
                  tint={product.visualTint}
                  className="h-full w-full"
                />
              </button>
            )}
            <button
              type="button"
              onClick={() => setGalleryMode('studio-vector')}
              className={`aspect-[4/3] border overflow-hidden cursor-pointer ${
                galleryMode === 'studio-vector'
                  ? 'border-[#315C46] ring-1 ring-[#315C46]'
                  : 'border-[#E4E2DC] opacity-75 hover:opacity-100'
              }`}
            >
              <ProductVisual
                name={`${product.name} finish elevation`}
                silhouette={product.silhouette}
                tint={activeVariant?.colorHex || product.visualTint}
                preferIllustration
                className="h-full w-full"
              />
            </button>
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-white border border-[#E4E2DC] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6E6E68]">
              <span className="uppercase tracking-wider font-medium">{product.brand}</span>
              <span className="font-mono">{product.sku}</span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-medium text-[#20211F]">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 text-xs text-[#575650]">
              <span className="inline-flex items-center gap-1 font-medium text-[#20211F]">
                <Star className="h-3.5 w-3.5 fill-[#20211F] text-[#20211F]" />
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.reviewCount} reviews</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  isOutOfStock
                    ? 'text-[#8E2A2A] font-medium'
                    : product.stock <= product.lowStockThreshold
                      ? 'text-[#855814] font-medium'
                      : 'text-[#315C46] font-medium'
                }
              >
                {isOutOfStock
                  ? 'Out of stock'
                  : product.stock <= product.lowStockThreshold
                    ? `Low stock (${product.stock} left)`
                    : `In stock (${product.stock} available)`}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 font-mono tabular-nums pt-2 border-t border-[#F0EEE8]">
            <span className="text-2xl font-semibold text-[#20211F]">
              {formatCurrency(unitPrice)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > unitPrice && (
              <span className="text-sm text-[#8E8D86] line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-sm text-[#575650] leading-relaxed">{product.description}</p>

          {/* Variant Selection */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
                Option: <span className="text-[#20211F]">{activeVariant?.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#20211F] bg-[#20211F] text-white'
                          : 'border-[#D8D5CD] bg-[#FAF9F6] text-[#20211F] hover:border-[#20211F]'
                      }`}
                    >
                      {variant.colorHex && (
                        <span
                          className="h-3 w-3 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Primary CTA */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D8D5CD] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-11 w-10 inline-flex items-center justify-center text-[#20211F] hover:bg-[#F8F7F4] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-mono tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  disabled={isOutOfStock}
                  className="h-11 w-10 inline-flex items-center justify-center text-[#20211F] hover:bg-[#F8F7F4] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product.id, activeVariant?.id, quantity)}
                className="flex-1 h-11 bg-[#315C46] text-white text-sm font-medium hover:bg-[#264837] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                {isOutOfStock ? 'Currently Out of Stock' : 'Add to Shopping Bag'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`h-11 w-11 inline-flex items-center justify-center border transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'border-[#20211F] bg-[#20211F] text-white'
                    : 'border-[#D8D5CD] text-[#20211F] hover:border-[#20211F]'
                }`}
              >
                <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="pt-3 space-y-2 text-xs text-[#575650]">
              <p className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-[#315C46]" />
                <span>
                  Free shipping on orders over {formatCurrency(state.settings.freeShippingThreshold)}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#315C46]" />
                <span>Fulfilled directly by {seller?.storeName ?? product.brand}</span>
              </p>
            </div>
          </div>

          {/* Specifications */}
          {product.specs.length > 0 && (
            <div className="pt-5 border-t border-[#EFECE6]">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4C4C47] mb-3">
                Specifications
              </h2>
              <dl className="divide-y divide-[#F0EEE8] text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-[#6E6E68]">{spec.label}</dt>
                    <dd className="text-[#20211F] font-medium text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Seller Attribution */}
          {seller && (
            <div className="pt-5 border-t border-[#EFECE6] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="h-9 w-9 inline-flex items-center justify-center text-xs font-semibold text-white shrink-0"
                  style={{ backgroundColor: seller.accentColor }}
                >
                  {seller.monogram}
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#20211F]">{seller.storeName}</p>
                  <p className="text-xs text-[#6E6E68]">{seller.location}</p>
                </div>
              </div>
              <Link
                to={`/shop?q=${encodeURIComponent(seller.storeName)}`}
                className="text-xs font-medium text-[#315C46] hover:underline whitespace-nowrap"
              >
                More from studio
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 pt-12 border-t border-[#E4E2DC] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E6E68]">
              Customer Feedback
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
              Product Reviews
            </h2>
            <p className="mt-1 text-sm text-[#575650]">
              Average rating {product.rating.toFixed(1)} out of 5 across {productReviews.length}{' '}
              {productReviews.length === 1 ? 'review' : 'reviews'}.
            </p>
          </div>

          <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E4E2DC] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#20211F]">Add a Review</h3>
            <div>
              <label htmlFor="rev-rating" className="block text-xs text-[#575650] mb-1">
                Rating
              </label>
              <select
                id="rev-rating"
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-xs"
              >
                <option value={5}>5 — Exceptional</option>
                <option value={4}>4 — Very Good</option>
                <option value={3}>3 — Satisfactory</option>
                <option value={2}>2 — Below Expectations</option>
                <option value={1}>1 — Poor</option>
              </select>
            </div>
            <div>
              <label htmlFor="rev-title" className="block text-xs text-[#575650] mb-1">
                Headline
              </label>
              <input
                id="rev-title"
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summary of your impression"
                className="w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rev-comment" className="block text-xs text-[#575650] mb-1">
                Review
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share notes on craftsmanship, materials, or fit..."
                className="w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#20211F] text-white text-xs font-medium hover:bg-[#315C46] cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {productReviews.length === 0 ? (
            <div className="bg-white border border-[#E4E2DC] p-8 text-sm text-[#575650]">
              No reviews yet for this piece. Be the first to share your thoughts.
            </div>
          ) : (
            productReviews.map((rev) => (
              <article key={rev.id} className="bg-white border border-[#E4E2DC] p-5 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#20211F]">{rev.authorName}</span>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[#315C46]">
                        <Check className="h-3 w-3" /> Verified Buyer
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#6E6E68]">
                    {formatShortDate(rev.createdAt)}
                  </span>
                </div>
                <p className="text-xs font-mono text-[#20211F]">Rating: {rev.rating}/5</p>
                <h3 className="text-sm font-semibold text-[#20211F]">{rev.title}</h3>
                <p className="text-sm text-[#575650] leading-relaxed">{rev.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E4E2DC]">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F] mb-6">
            Related Pieces
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
