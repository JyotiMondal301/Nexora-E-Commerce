import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmDialog, StatusTag } from '../../components/common/FeedbackUI';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatCurrency } from '../../utils/commerce';

export function SellerProductsPage() {
  const { state, currentSeller, deleteSellerProduct } = useMarketplace();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const sellerProducts = useMemo(() => {
    if (!currentSeller) return [];
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (p.sellerId !== currentSeller.id) return false;
      if (statusFilter !== 'all' && p.publishStatus !== statusFilter) return false;
      if (q && !`${p.name} ${p.sku}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.products, currentSeller, search, statusFilter]);

  const productToDelete = state.products.find((p) => p.id === deleteId);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Product Catalog</h1>
          <p className="text-xs text-[#6E6E68]">
            Manage SKUs, pricing, and listing status for {currentSeller?.storeName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#6E6E68]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or SKU..."
              aria-label="Search seller products"
              className="ml-2 w-44 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'draft')}
            aria-label="Filter by publish status"
            className="border border-[#D8D5CD] bg-white px-3 py-1.5 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </select>

          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-1.5 bg-[#315C46] text-white px-3.5 py-2 text-xs font-medium hover:bg-[#264837]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Product</span>
          </Link>
        </div>
      </div>

      <div className="bg-white border border-[#DFDDD5] overflow-x-auto">
        {sellerProducts.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#575650]">No matching products in your store catalog.</p>
            <Link
              to="/seller/products/new"
              className="inline-block bg-[#20211F] text-white px-4 py-2 text-xs font-medium"
            >
              Add First Product
            </Link>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Price</th>
                <th className="py-3 px-4 font-semibold text-right">Stock</th>
                <th className="py-3 px-4 font-semibold">Listing</th>
                <th className="py-3 px-4 font-semibold">Moderation</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {sellerProducts.map((product) => {
                const cat = state.categories.find((c) => c.id === product.categoryId);
                return (
                  <tr key={product.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 aspect-[4/3] bg-[#EFECE6] shrink-0 overflow-hidden">
                          <ProductVisual
                            name={product.name}
                            imageUrl={product.imageUrl}
                            silhouette={product.silhouette}
                            tint={product.visualTint}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#20211F] truncate max-w-[220px]">
                            {product.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#6E6E68]">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#4C4C47]">{cat?.name ?? 'Uncategorized'}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      <span
                        className={
                          product.stock <= 0
                            ? 'text-[#8E2A2A] font-semibold'
                            : product.stock <= product.lowStockThreshold
                              ? 'text-[#855814] font-semibold'
                              : 'text-[#20211F]'
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusTag
                        status={product.publishStatus === 'active' ? 'positive' : 'neutral'}
                        label={product.publishStatus === 'active' ? 'Active' : 'Draft'}
                      />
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
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/seller/products/${product.id}/edit`}
                          aria-label={`Edit ${product.name}`}
                          className="p-1.5 border border-[#DCDAD2] text-[#20211F] hover:border-[#315C46]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1.5 border border-[#DCDAD2] text-[#6E6E68] hover:text-[#8E2A2A] hover:border-[#8E2A2A] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Product"
        description={`Remove "${productToDelete?.name ?? ''}" from your catalog? This removes it from the storefront immediately.`}
        confirmLabel="Delete Product"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteSellerProduct(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
}
