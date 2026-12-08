import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { StatusTag } from '../../components/common/FeedbackUI';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { Product, ProductModerationStatus } from '../../types/marketplace';
import { formatCurrency } from '../../utils/commerce';

export function AdminProductsPage() {
  const { state, moderateProduct } = useMarketplace();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductModerationStatus>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const products = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (statusFilter !== 'all' && p.moderationStatus !== statusFilter) return false;
      if (q && !`${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.products, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Product Catalog Moderation</h1>
          <p className="text-xs text-[#6E6E68]">
            Review seller submissions across the platform. Rejected listings are hidden from
            shoppers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#6E6E68]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, seller, SKU..."
              aria-label="Search platform products"
              className="ml-2 w-48 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductModerationStatus)}
            aria-label="Filter by moderation status"
            className="border border-[#D8D5CD] bg-white px-3 py-1.5 text-xs"
          >
            <option value="all">All Moderation States</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DFDDD5] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Seller</th>
                <th className="py-3 px-4 font-semibold text-right">Price</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {products.map((product) => {
                const seller = state.sellers.find((s) => s.id === product.sellerId);
                return (
                  <tr
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className={`cursor-pointer hover:bg-[#FAF9F6] ${
                      selectedProduct?.id === product.id ? 'bg-[#F3F2ED]' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#20211F]">{product.name}</p>
                      <p className="font-mono text-[11px] text-[#6E6E68]">{product.sku}</p>
                    </td>
                    <td className="py-3 px-4 text-[#4C4C47]">
                      {seller?.storeName ?? product.brand}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusTag
                        status={
                          product.moderationStatus === 'approved'
                            ? 'positive'
                            : product.moderationStatus === 'pending'
                              ? 'warning'
                              : 'danger'
                        }
                        label={
                          product.moderationStatus.charAt(0).toUpperCase() +
                          product.moderationStatus.slice(1)
                        }
                      />
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        {product.moderationStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => moderateProduct(product.id, 'approved')}
                            aria-label={`Approve ${product.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#315C46] text-white hover:bg-[#264837] cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                            <span>Approve</span>
                          </button>
                        )}
                        {product.moderationStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => moderateProduct(product.id, 'rejected')}
                            aria-label={`Reject ${product.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E9C3C3] text-[#8E2A2A] hover:bg-[#FBECEC] cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                            <span>Reject</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#DFDDD5] p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#20211F]">Product Inspector</h2>
          {selectedProduct ? (
            <div className="space-y-3 text-xs">
              <div className="aspect-[4/3] bg-[#EFECE6] overflow-hidden border border-[#E7E5DD]">
                <ProductVisual
                  name={selectedProduct.name}
                  imageUrl={selectedProduct.imageUrl}
                  silhouette={selectedProduct.silhouette}
                  tint={selectedProduct.visualTint}
                  className="h-full w-full"
                />
              </div>
              <p className="text-sm font-semibold text-[#20211F]">{selectedProduct.name}</p>
              <p className="text-[#575650] leading-relaxed">{selectedProduct.description}</p>
              <dl className="space-y-1.5 pt-2 border-t border-[#F0EEE8]">
                <div className="flex justify-between">
                  <dt className="text-[#6E6E68]">Price</dt>
                  <dd className="font-mono font-semibold">
                    {formatCurrency(selectedProduct.price)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6E68]">Stock</dt>
                  <dd className="font-mono">{selectedProduct.stock}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6E68]">Listing Status</dt>
                  <dd className="capitalize">{selectedProduct.publishStatus}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="text-xs text-[#6E6E68]">
              Select any product row to inspect imagery, description, and pricing before
              moderation.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
