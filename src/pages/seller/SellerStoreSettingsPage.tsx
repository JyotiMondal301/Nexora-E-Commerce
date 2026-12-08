import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';

export function SellerStoreSettingsPage() {
  const { currentSeller, updateSellerSettings, notify } = useMarketplace();

  const [storeName, setStoreName] = useState(currentSeller?.storeName ?? '');
  const [tagline, setTagline] = useState(currentSeller?.tagline ?? '');
  const [description, setDescription] = useState(currentSeller?.description ?? '');
  const [location, setLocation] = useState(currentSeller?.location ?? '');
  const [contactEmail, setContactEmail] = useState(currentSeller?.contactEmail ?? '');
  const [contactPhone, setContactPhone] = useState(currentSeller?.contactPhone ?? '');
  const [storeStatus, setStoreStatus] = useState<'open' | 'paused'>(
    currentSeller?.storeStatus ?? 'open'
  );
  const [accentColor, setAccentColor] = useState(currentSeller?.accentColor ?? '#315C46');

  if (!currentSeller) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!currentSeller) return;
    if (!storeName.trim()) {
      notify('Store name is required.', 'error');
      return;
    }
    const initials = storeName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    updateSellerSettings({
      storeName: storeName.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      location: location.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      storeStatus,
      accentColor,
      monogram: initials || currentSeller.monogram,
    });
  }

  return (
    <div className="bg-white border border-[#DFDDD5] p-6 max-w-2xl space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-[#20211F]">Storefront Profile & Settings</h1>
        <p className="text-xs text-[#6E6E68]">
          Configure how your workshop appears on Nexora product listings.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="st-name" className="block text-xs font-semibold text-[#4C4C47]">
              Store Name
            </label>
            <input
              id="st-name"
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="st-status" className="block text-xs font-semibold text-[#4C4C47]">
              Store Visibility
            </label>
            <select
              id="st-status"
              value={storeStatus}
              onChange={(e) => setStoreStatus(e.target.value as 'open' | 'paused')}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
            >
              <option value="open">Open — Products live on storefront</option>
              <option value="paused">Paused — Temporarily hidden</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="st-tagline" className="block text-xs font-semibold text-[#4C4C47]">
            Tagline
          </label>
          <input
            id="st-tagline"
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="st-desc" className="block text-xs font-semibold text-[#4C4C47]">
            Workshop Description
          </label>
          <textarea
            id="st-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="st-loc" className="block text-xs font-semibold text-[#4C4C47]">
              Location
            </label>
            <input
              id="st-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-email" className="block text-xs font-semibold text-[#4C4C47]">
              Contact Email
            </label>
            <input
              id="st-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-phone" className="block text-xs font-semibold text-[#4C4C47]">
              Contact Phone
            </label>
            <input
              id="st-phone"
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-color" className="block text-xs font-semibold text-[#4C4C47]">
              Store Monogram Color
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="st-color"
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-9 w-12 border border-[#D8D5CD] bg-white cursor-pointer"
              />
              <span className="font-mono text-xs text-[#6E6E68]">{accentColor}</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 bg-[#315C46] text-white text-sm font-medium hover:bg-[#264837] cursor-pointer"
        >
          Save Store Settings
        </button>
      </form>
    </div>
  );
}
