import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export function AccountAddressesPage() {
  const { state, currentUser, addAddress, deleteAddress, setDefaultAddress } = useMarketplace();
  const myAddresses = state.addresses.filter((a) => a.userId === currentUser?.id);

  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('Home');
  const [recipientName, setRecipientName] = useState(currentUser?.name ?? '');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim() || !recipientName.trim() || !line1.trim() || !city.trim()) return;
    addAddress({
      label: label.trim(),
      recipientName: recipientName.trim(),
      line1: line1.trim(),
      city: city.trim(),
      state: stateCode.trim() || 'OR',
      postalCode: postalCode.trim() || '97209',
      country: 'United States',
      phone: phone.trim() || '+1 (503) 555-0100',
      isDefault,
    });
    setLine1('');
    setCity('');
    setStateCode('');
    setPostalCode('');
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E4E2DC] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#20211F]">
            Saved Addresses
          </h1>
          <p className="mt-1 text-sm text-[#575650]">
            Manage shipping destinations used during demo checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-[#315C46] text-white px-4 py-2 text-xs font-medium hover:bg-[#264837] cursor-pointer self-start"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showForm ? 'Close Form' : 'Add Address'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-[#E4E2DC] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            <label htmlFor="addr-label" className="block text-xs font-medium text-[#4C4C47]">
              Label (e.g. Home, Studio)
            </label>
            <input
              id="addr-label"
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-recip" className="block text-xs font-medium text-[#4C4C47]">
              Recipient Name
            </label>
            <input
              id="addr-recip"
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="addr-line1" className="block text-xs font-medium text-[#4C4C47]">
              Street Address
            </label>
            <input
              id="addr-line1"
              type="text"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="addr-city" className="block text-xs font-medium text-[#4C4C47]">
              City
            </label>
            <input
              id="addr-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="addr-state" className="block text-xs font-medium text-[#4C4C47]">
                State
              </label>
              <input
                id="addr-state"
                type="text"
                required
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="addr-zip" className="block text-xs font-medium text-[#4C4C47]">
                Postal Code
              </label>
              <input
                id="addr-zip"
                type="text"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="addr-phone" className="block text-xs font-medium text-[#4C4C47]">
              Phone
            </label>
            <input
              id="addr-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center pt-5">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="accent-[#315C46]"
              />
              <span>Set as default shipping address</span>
            </label>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#20211F] text-white text-xs font-medium hover:bg-[#315C46] cursor-pointer"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myAddresses.map((addr) => (
          <article key={addr.id} className="bg-white border border-[#E4E2DC] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-[#20211F]">{addr.label}</h2>
                {addr.isDefault && (
                  <span className="text-xs font-medium text-[#315C46]">Default</span>
                )}
              </div>
              <p className="text-[#20211F]">{addr.recipientName}</p>
              <p className="text-[#575650]">{addr.line1}</p>
              <p className="text-[#575650]">
                {addr.city}, {addr.state} {addr.postalCode}
              </p>
              <p className="text-xs text-[#6E6E68]">{addr.phone}</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#F0EEE8] text-xs">
              {!addr.isDefault ? (
                <button
                  type="button"
                  onClick={() => setDefaultAddress(addr.id)}
                  className="text-[#315C46] font-medium hover:underline cursor-pointer"
                >
                  Make Default
                </button>
              ) : (
                <span className="text-[#6E6E68]">Primary destination</span>
              )}
              <button
                type="button"
                onClick={() => deleteAddress(addr.id)}
                aria-label={`Delete ${addr.label}`}
                className="inline-flex items-center gap-1 text-[#6E6E68] hover:text-[#8E2A2A] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
