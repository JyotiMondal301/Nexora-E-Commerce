import { useMemo, useState } from 'react';
import { Check, Pause, X } from 'lucide-react';
import { ConfirmDialog, StatusTag } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { SellerApprovalStatus, SellerProfile } from '../../types/marketplace';
import { formatShortDate } from '../../utils/commerce';

export function AdminSellersPage() {
  const { state, updateSellerApproval } = useMarketplace();
  const [filter, setFilter] = useState<'all' | SellerApprovalStatus>('all');
  const [selectedSeller, setSelectedSeller] = useState<SellerProfile | null>(null);
  const [rejectTarget, setRejectTarget] = useState<SellerProfile | null>(null);

  const sellers = useMemo(() => {
    if (filter === 'all') return state.sellers;
    return state.sellers.filter((s) => s.approvalStatus === filter);
  }, [state.sellers, filter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#DFDDD5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Seller Applications & Stores</h1>
          <p className="text-xs text-[#6E6E68]">
            Approve, reject, or suspend independent vendor storefronts on Nexora.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-[#F3F2ED] border border-[#DFDDD5]">
          {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                filter === f ? 'bg-white text-[#20211F] shadow-xs' : 'text-[#575650]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DFDDD5] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Storefront</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold text-right">SKUs</th>
                <th className="py-3 px-4 font-semibold">Approval</th>
                <th className="py-3 px-4 font-semibold text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {sellers.map((seller) => {
                const skuCount = state.products.filter((p) => p.sellerId === seller.id).length;
                return (
                  <tr
                    key={seller.id}
                    onClick={() => setSelectedSeller(seller)}
                    className={`cursor-pointer hover:bg-[#FAF9F6] ${
                      selectedSeller?.id === seller.id ? 'bg-[#F3F2ED]' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-7 w-7 inline-flex items-center justify-center text-[11px] font-semibold text-white shrink-0"
                          style={{ backgroundColor: seller.accentColor }}
                        >
                          {seller.monogram}
                        </span>
                        <div>
                          <p className="font-semibold text-[#20211F]">{seller.storeName}</p>
                          <p className="text-[11px] text-[#6E6E68]">{seller.contactEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#4C4C47]">{seller.location}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{skuCount}</td>
                    <td className="py-3 px-4">
                      <StatusTag
                        status={
                          seller.approvalStatus === 'approved'
                            ? 'positive'
                            : seller.approvalStatus === 'pending'
                              ? 'warning'
                              : 'danger'
                        }
                        label={
                          seller.approvalStatus.charAt(0).toUpperCase() +
                          seller.approvalStatus.slice(1)
                        }
                      />
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        {seller.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => updateSellerApproval(seller.id, 'approved', 'open')}
                            aria-label={`Approve ${seller.storeName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#315C46] text-white hover:bg-[#264837] cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                            <span>Approve</span>
                          </button>
                        )}
                        {seller.approvalStatus === 'pending' && (
                          <button
                            type="button"
                            onClick={() => setRejectTarget(seller)}
                            aria-label={`Reject ${seller.storeName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E9C3C3] text-[#8E2A2A] hover:bg-[#FBECEC] cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                            <span>Reject</span>
                          </button>
                        )}
                        {seller.approvalStatus === 'approved' && (
                          <button
                            type="button"
                            onClick={() => setRejectTarget(seller)}
                            aria-label={`Suspend ${seller.storeName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCDAD2] text-[#575650] hover:text-[#8E2A2A] cursor-pointer"
                          >
                            <Pause className="h-3 w-3" />
                            <span>Suspend</span>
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
          <h2 className="text-sm font-semibold text-[#20211F]">Seller Profile</h2>
          {selectedSeller ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <span
                  className="h-10 w-10 inline-flex items-center justify-center text-sm font-semibold text-white"
                  style={{ backgroundColor: selectedSeller.accentColor }}
                >
                  {selectedSeller.monogram}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#20211F]">
                    {selectedSeller.storeName}
                  </p>
                  <p className="text-[#6E6E68]">{selectedSeller.location}</p>
                </div>
              </div>
              <p className="text-[#4C4C47] leading-relaxed">{selectedSeller.description}</p>
              <dl className="space-y-1.5 pt-2 border-t border-[#F0EEE8]">
                <div className="flex justify-between">
                  <dt className="text-[#6E6E68]">Contact</dt>
                  <dd className="font-mono">{selectedSeller.contactEmail}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6E68]">Store Visibility</dt>
                  <dd className="capitalize">{selectedSeller.storeStatus}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6E6E68]">Applied</dt>
                  <dd>{formatShortDate(selectedSeller.joinedAt)}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="text-xs text-[#6E6E68]">
              Select a storefront row to review application details and store status.
            </p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title={
          rejectTarget?.approvalStatus === 'pending'
            ? 'Reject Seller Application'
            : 'Suspend Seller Storefront'
        }
        description={`Confirm ${
          rejectTarget?.approvalStatus === 'pending' ? 'rejecting' : 'suspending'
        } "${rejectTarget?.storeName ?? ''}"? Their listings will not be shown on the public storefront.`}
        confirmLabel={
          rejectTarget?.approvalStatus === 'pending' ? 'Reject Application' : 'Suspend Store'
        }
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => {
          if (rejectTarget) {
            updateSellerApproval(
              rejectTarget.id,
              rejectTarget.approvalStatus === 'pending' ? 'rejected' : 'suspended',
              'paused'
            );
          }
          setRejectTarget(null);
        }}
      />
    </div>
  );
}
