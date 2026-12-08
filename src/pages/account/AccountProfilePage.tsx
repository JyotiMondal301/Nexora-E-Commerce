import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';

export function AccountProfilePage() {
  const { currentUser, updateCustomerProfile, notify } = useMarketplace();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      notify('Full name cannot be empty.', 'error');
      return;
    }
    updateCustomerProfile({
      name: name.trim(),
      phone: phone.trim(),
      newsletterOptIn: currentUser?.newsletterOptIn ?? true,
      emailNotifications: currentUser?.emailNotifications ?? true,
    });
  }

  return (
    <div className="bg-white border border-[#E4E2DC] p-6 sm:p-8 max-w-2xl">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
        Profile Details
      </h1>
      <p className="mt-1 text-sm text-[#575650]">
        Manage your personal contact information for demo deliveries and receipts.
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
            Full Name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prof-email" className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
            Email Address
          </label>
          <input
            id="prof-email"
            type="email"
            disabled
            value={currentUser?.email ?? ''}
            className="mt-1.5 w-full border border-[#E4E2DC] bg-[#F2F1EC] px-3.5 py-2.5 text-sm text-[#6E6E68]"
          />
        </div>

        <div>
          <label htmlFor="prof-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#4C4C47]">
            Phone Number
          </label>
          <input
            id="prof-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#315C46] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#315C46] text-white text-sm font-medium hover:bg-[#264837] cursor-pointer"
        >
          Save Profile Changes
        </button>
      </form>
    </div>
  );
}
