import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';

export function AccountSettingsPage() {
  const { currentUser, updateCustomerProfile } = useMarketplace();
  const [newsletterOptIn, setNewsletterOptIn] = useState(
    currentUser?.newsletterOptIn ?? true
  );
  const [emailNotifications, setEmailNotifications] = useState(
    currentUser?.emailNotifications ?? true
  );

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    updateCustomerProfile({
      name: currentUser.name,
      phone: currentUser.phone ?? '',
      newsletterOptIn,
      emailNotifications,
    });
  }

  return (
    <div className="bg-white border border-[#E4E2DC] p-6 sm:p-8 max-w-2xl space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
          Account Preferences
        </h1>
        <p className="mt-1 text-sm text-[#575650]">
          Control order status alerts and seasonal dispatch preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <label className="flex items-start gap-3 p-4 border border-[#E4E2DC] cursor-pointer">
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="mt-0.5 accent-[#315C46]"
          />
          <div>
            <p className="text-sm font-medium text-[#20211F]">Order & Shipment Alerts</p>
            <p className="text-xs text-[#6E6E68]">
              Receive simulated notifications when a workshop updates your order status.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 p-4 border border-[#E4E2DC] cursor-pointer">
          <input
            type="checkbox"
            checked={newsletterOptIn}
            onChange={(e) => setNewsletterOptIn(e.target.checked)}
            className="mt-0.5 accent-[#315C46]"
          />
          <div>
            <p className="text-sm font-medium text-[#20211F]">Seasonal Studio Dispatches</p>
            <p className="text-xs text-[#6E6E68]">
              Quarterly notes introducing new independent makers and restocked editions.
            </p>
          </div>
        </label>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#315C46] text-white text-sm font-medium hover:bg-[#264837] cursor-pointer"
        >
          Save Preferences
        </button>
      </form>
    </div>
  );
}
