import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';

export function AdminSettingsPage() {
  const { state, updatePlatformSettings, resetDemoMarketplace } = useMarketplace();

  const [marketplaceName, setMarketplaceName] = useState(state.settings.marketplaceName);
  const [supportEmail, setSupportEmail] = useState(state.settings.supportEmail);
  const [commissionRatePercent, setCommissionRatePercent] = useState(
    String(state.settings.commissionRatePercent)
  );
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    String(state.settings.freeShippingThreshold)
  );
  const [taxRatePercent, setTaxRatePercent] = useState(
    String(state.settings.taxRatePercent)
  );
  const [announcementBannerText, setAnnouncementBannerText] = useState(
    state.settings.announcementBannerText
  );
  const [requireProductModeration, setRequireProductModeration] = useState(
    state.settings.requireProductModeration
  );
  const [allowNewSellerApplications, setAllowNewSellerApplications] = useState(
    state.settings.allowNewSellerApplications
  );
  const [confirmReset, setConfirmReset] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updatePlatformSettings({
      marketplaceName: marketplaceName.trim() || 'Nexora Commerce',
      supportEmail: supportEmail.trim() || 'concierge@nexora.demo',
      commissionRatePercent: Math.max(0, Math.min(50, Number(commissionRatePercent) || 0)),
      freeShippingThreshold: Math.max(0, Number(freeShippingThreshold) || 0),
      taxRatePercent: Math.max(0, Math.min(30, Number(taxRatePercent) || 0)),
      announcementBannerText: announcementBannerText.trim(),
      requireProductModeration,
      allowNewSellerApplications,
    });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white border border-[#DFDDD5] p-6 space-y-6">
        <div>
          <h1 className="text-lg font-semibold text-[#20211F]">Platform Settings</h1>
          <p className="text-xs text-[#6E6E68]">
            Configure global marketplace demonstration rules, shipping thresholds, and moderation
            defaults.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adm-name" className="block text-xs font-semibold text-[#4C4C47]">
                Marketplace Name
              </label>
              <input
                id="adm-name"
                type="text"
                value={marketplaceName}
                onChange={(e) => setMarketplaceName(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-email" className="block text-xs font-semibold text-[#4C4C47]">
                Concierge Support Email
              </label>
              <input
                id="adm-email"
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-comm" className="block text-xs font-semibold text-[#4C4C47]">
                Platform Commission (%)
              </label>
              <input
                id="adm-comm"
                type="number"
                min={0}
                max={50}
                value={commissionRatePercent}
                onChange={(e) => setCommissionRatePercent(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="adm-ship" className="block text-xs font-semibold text-[#4C4C47]">
                Free Shipping Threshold ($)
              </label>
              <input
                id="adm-ship"
                type="number"
                min={0}
                value={freeShippingThreshold}
                onChange={(e) => setFreeShippingThreshold(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="adm-tax" className="block text-xs font-semibold text-[#4C4C47]">
                Demo Tax Rate (%)
              </label>
              <input
                id="adm-tax"
                type="number"
                min={0}
                max={30}
                step="0.5"
                value={taxRatePercent}
                onChange={(e) => setTaxRatePercent(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="adm-banner" className="block text-xs font-semibold text-[#4C4C47]">
              Storefront Announcement Bar Text
            </label>
            <input
              id="adm-banner"
              type="text"
              value={announcementBannerText}
              onChange={(e) => setAnnouncementBannerText(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-start gap-3 p-3 border border-[#E7E5DD] cursor-pointer">
              <input
                type="checkbox"
                checked={requireProductModeration}
                onChange={(e) => setRequireProductModeration(e.target.checked)}
                className="mt-0.5 accent-[#315C46]"
              />
              <div>
                <p className="text-sm font-medium text-[#20211F]">
                  Require Admin Moderation on New Seller Products
                </p>
                <p className="text-xs text-[#6E6E68]">
                  When enabled, newly created seller listings wait in the Moderation queue before
                  appearing on the storefront.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 border border-[#E7E5DD] cursor-pointer">
              <input
                type="checkbox"
                checked={allowNewSellerApplications}
                onChange={(e) => setAllowNewSellerApplications(e.target.checked)}
                className="mt-0.5 accent-[#315C46]"
              />
              <div>
                <p className="text-sm font-medium text-[#20211F]">
                  Accept New Demo Seller Applications
                </p>
                <p className="text-xs text-[#6E6E68]">
                  Controls whether users can register new seller storefronts via /register.
                </p>
              </div>
            </label>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-[#315C46] text-white text-sm font-medium hover:bg-[#264837] cursor-pointer"
          >
            Save Platform Settings
          </button>
        </form>
      </div>

      <div className="bg-white border border-[#DFDDD5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[#20211F]">Reset Demonstration State</h2>
          <p className="text-xs text-[#6E6E68]">
            Restore seed products, demo orders, sellers, and settings in LocalStorage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#E9C3C3] text-xs font-medium text-[#8E2A2A] hover:bg-[#FBECEC] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Restore Initial Demo Marketplace?"
        description="This will reset all demo products, orders, categories, and seller approvals stored in LocalStorage back to their initial seed state."
        confirmLabel="Reset Demo Data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoMarketplace();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
