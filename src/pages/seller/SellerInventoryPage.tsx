import { useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';

export function SellerInventoryPage() {
  const { state, currentSeller, adjustInventory } = useMarketplace();
  const [filter, setFilter] = useState<'all' | 'healthy' | 'low' | 'out'>('all');
  const [draftStocks, setDraftStocks] = useState<Record<string, string>>({});

  const items = useMemo(() => {
    if (!currentSeller) return [];
    return state.products.filter((p) => {
      if (p.sellerId !== currentSeller.id) return false;
      if (filter === 'out') return p.stock <= 0;
      if (filter === 'low') return p.stock > 0 && p.stock <= p.lowStockThreshold;
      if (filter === 'healthy') return p.stock > p.lowStockThreshold;
      return true;
    });
  }, [state.products, currentSeller, filter]);

  if (!currentSeller) return null;

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Inventory Control</h1>
          <p className="text-xs text-[#6E6E68]">
            Adjust available units. Stock updates sync immediately with the customer storefront.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F3F2ED] border border-[#DFDDD5]">
          {(
            [
              { id: 'all', label: 'All SKUs' },
              { id: 'healthy', label: 'Healthy' },
              { id: 'low', label: 'Low Stock' },
              { id: 'out', label: 'Out of Stock' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                filter === f.id
                  ? 'bg-white text-[#20211F] shadow-xs'
                  : 'text-[#575650] hover:text-[#20211F]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#DFDDD5] overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
              <th className="py-3 px-4 font-semibold">Product</th>
              <th className="py-3 px-4 font-semibold">SKU</th>
              <th className="py-3 px-4 font-semibold">State</th>
              <th className="py-3 px-4 font-semibold text-right">Threshold</th>
              <th className="py-3 px-4 font-semibold text-right">Current Stock</th>
              <th className="py-3 px-4 font-semibold text-right">Adjust Quantity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EEE8]">
            {items.map((p) => {
              const statusTag =
                p.stock <= 0 ? (
                  <StatusTag status="danger" label="Out of Stock" />
                ) : p.stock <= p.lowStockThreshold ? (
                  <StatusTag status="warning" label="Low Stock" />
                ) : (
                  <StatusTag status="positive" label="In Stock" />
                );
              const draftVal = draftStocks[p.id] ?? String(p.stock);

              return (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-4 font-semibold text-[#20211F]">{p.name}</td>
                  <td className="py-3 px-4 font-mono text-[#6E6E68]">{p.sku}</td>
                  <td className="py-3 px-4">{statusTag}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#6E6E68]">
                    {p.lowStockThreshold}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-sm">
                    {p.stock}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => adjustInventory(p.id, Math.max(0, p.stock - 1))}
                        aria-label={`Decrease stock for ${p.name}`}
                        className="h-7 w-7 inline-flex items-center justify-center border border-[#D8D5CD] hover:border-[#20211F] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustInventory(p.id, p.stock + 1)}
                        aria-label={`Increase stock for ${p.name}`}
                        className="h-7 w-7 inline-flex items-center justify-center border border-[#D8D5CD] hover:border-[#20211F] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Set exact stock for ${p.name}`}
                        value={draftVal}
                        onChange={(e) =>
                          setDraftStocks((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        className="w-16 border border-[#D8D5CD] bg-[#FAF9F6] px-2 py-1 text-right font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => adjustInventory(p.id, Number(draftVal) || 0)}
                        className="px-2.5 py-1 bg-[#20211F] text-white text-xs font-medium hover:bg-[#315C46] cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
