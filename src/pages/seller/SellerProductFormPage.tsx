import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useMarketplace } from '../../context/MarketplaceContext';
import { STUDIO_IMAGES } from '../../data/seedData';
import type { ProductPublishStatus, ProductSilhouette } from '../../types/marketplace';

const SILHOUETTES: ProductSilhouette[] = [
  'chair',
  'lamp',
  'carafe',
  'candle',
  'blanket',
  'kettle',
  'headphones',
  'speaker',
  'turntable',
  'sweater',
  'coat',
  'tote',
  'watch',
  'wallet',
  'serum',
  'cream',
  'bottle',
  'mat',
];

const PHOTO_PRESETS = [
  { label: 'No Studio Photo (Vector Render)', value: '' },
  { label: 'Living & Oak Furniture', value: STUDIO_IMAGES.hero },
  { label: 'Audio & Electronics', value: STUDIO_IMAGES.electronics },
  { label: 'Apparel & Leather Goods', value: STUDIO_IMAGES.fashion },
  { label: 'Ceramics & Home Living', value: STUDIO_IMAGES.homeLiving },
  { label: 'Botanical Beauty', value: STUDIO_IMAGES.beauty },
  { label: 'Watches & Field Gear', value: STUDIO_IMAGES.accessories },
];

export function SellerProductFormPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const {
    state,
    currentSeller,
    createSellerProduct,
    updateSellerProduct,
    notify,
  } = useMarketplace();

  const existing = id
    ? state.products.find((p) => p.id === id && p.sellerId === currentSeller?.id)
    : undefined;

  const isEditing = Boolean(id);

  const [name, setName] = useState(existing?.name ?? '');
  const [sku, setSku] = useState(
    existing?.sku ?? `SKU-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [categoryId, setCategoryId] = useState(
    existing?.categoryId ?? state.categories[0]?.id ?? 'cat_home'
  );
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [compareAtPrice, setCompareAtPrice] = useState(
    existing?.compareAtPrice ? String(existing.compareAtPrice) : ''
  );
  const [stock, setStock] = useState(existing ? String(existing.stock) : '12');
  const [lowStockThreshold, setLowStockThreshold] = useState(
    existing ? String(existing.lowStockThreshold) : '4'
  );
  const [publishStatus, setPublishStatus] = useState<ProductPublishStatus>(
    existing?.publishStatus ?? 'active'
  );
  const [silhouette, setSilhouette] = useState<ProductSilhouette>(
    existing?.silhouette ?? 'carafe'
  );
  const [visualTint, setVisualTint] = useState(existing?.visualTint ?? '#315C46');
  const [imageUrl, setImageUrl] = useState(existing?.imageUrl ?? '');
  const [variantLabel, setVariantLabel] = useState(
    existing?.variants[0]?.label ?? 'Standard Edition'
  );
  const [shortDescription, setShortDescription] = useState(
    existing?.shortDescription ?? ''
  );
  const [description, setDescription] = useState(existing?.description ?? '');

  if (isEditing && !existing) {
    return (
      <div className="bg-white border border-[#DFDDD5] p-8 space-y-3">
        <h1 className="text-lg font-semibold">Product not found in your store</h1>
        <Link to="/seller/products" className="text-sm text-[#315C46] hover:underline">
          Return to Products
        </Link>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentSeller) return;
    const numericPrice = Number(price);
    const numericStock = Math.max(0, Math.floor(Number(stock)));
    if (!name.trim() || !sku.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      notify('Please enter a valid product name, SKU, and positive price.', 'error');
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      brand: currentSeller.storeName,
      categoryId,
      price: Number(numericPrice.toFixed(2)),
      compareAtPrice:
        compareAtPrice && Number(compareAtPrice) > numericPrice
          ? Number(Number(compareAtPrice).toFixed(2))
          : undefined,
      stock: numericStock,
      lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 4),
      shortDescription:
        shortDescription.trim() || `${name.trim()} crafted by ${currentSeller.storeName}.`,
      description:
        description.trim() ||
        `${name.trim()} designed and fulfilled directly by ${currentSeller.storeName}.`,
      specs: existing?.specs ?? [
        { label: 'Studio', value: currentSeller.storeName },
        { label: 'Origin', value: currentSeller.location },
      ],
      variants: [
        {
          id: existing?.variants[0]?.id ?? `v_${Date.now()}`,
          label: variantLabel.trim() || 'Standard Edition',
          colorHex: visualTint,
        },
      ],
      imageUrl: imageUrl || undefined,
      silhouette,
      visualTint,
      publishStatus,
      featuredCollection: existing?.featuredCollection ?? 'new',
    };

    if (existing) {
      updateSellerProduct(existing.id, payload);
      navigate('/seller/products');
    } else {
      const res = createSellerProduct(payload);
      if (res.ok) {
        navigate('/seller/products');
      }
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/seller/products"
            className="inline-flex items-center gap-1.5 text-xs text-[#6E6E68] hover:text-[#20211F] mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Products</span>
          </Link>
          <h1 className="text-xl font-semibold text-[#20211F]">
            {existing ? `Edit ${existing.name}` : 'Create New Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DFDDD5] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prd-name" className="block text-xs font-semibold text-[#4C4C47]">
                Product Title
              </label>
              <input
                id="prd-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Hand-Turned Walnut Serving Bowl"
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prd-sku" className="block text-xs font-semibold text-[#4C4C47]">
                SKU Code
              </label>
              <input
                id="prd-sku"
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prd-cat" className="block text-xs font-semibold text-[#4C4C47]">
                Category
              </label>
              <select
                id="prd-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              >
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prd-price" className="block text-xs font-semibold text-[#4C4C47]">
                Price (USD)
              </label>
              <input
                id="prd-price"
                type="number"
                step="0.01"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="120.00"
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prd-compare" className="block text-xs font-semibold text-[#4C4C47]">
                Compare-at Price (Optional)
              </label>
              <input
                id="prd-compare"
                type="number"
                step="0.01"
                min="0"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="145.00"
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prd-stock" className="block text-xs font-semibold text-[#4C4C47]">
                Stock Quantity
              </label>
              <input
                id="prd-stock"
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prd-status" className="block text-xs font-semibold text-[#4C4C47]">
                Publish Status
              </label>
              <select
                id="prd-status"
                value={publishStatus}
                onChange={(e) => setPublishStatus(e.target.value as ProductPublishStatus)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>

            <div>
              <label htmlFor="prd-variant" className="block text-xs font-semibold text-[#4C4C47]">
                Primary Variant Label
              </label>
              <input
                id="prd-variant"
                type="text"
                value={variantLabel}
                onChange={(e) => setVariantLabel(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prd-thresh" className="block text-xs font-semibold text-[#4C4C47]">
                Low Stock Alert At
              </label>
              <input
                id="prd-thresh"
                type="number"
                min="1"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prd-short" className="block text-xs font-semibold text-[#4C4C47]">
                Short Summary
              </label>
              <input
                id="prd-short"
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-sentence overview shown on product cards"
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prd-desc" className="block text-xs font-semibold text-[#4C4C47]">
                Full Description
              </label>
              <textarea
                id="prd-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Materials, dimensions, craftsmanship, and care instructions..."
                className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#315C46] text-white text-sm font-medium hover:bg-[#264837] cursor-pointer"
            >
              {existing ? 'Save Product Changes' : 'Create Product'}
            </button>
            <Link
              to="/seller/products"
              className="px-4 py-2.5 border border-[#D8D5CD] text-sm text-[#575650] hover:text-[#20211F]"
            >
              Cancel
            </Link>
          </div>
        </div>

        {/* Visual Presentation Controls */}
        <div className="lg:col-span-4 bg-white border border-[#DFDDD5] p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#20211F]">Studio Visual Preview</h2>
          <div className="aspect-[4/3] border border-[#E4E2DC] bg-[#EFECE6] overflow-hidden">
            <ProductVisual
              name={name || 'Product preview'}
              imageUrl={imageUrl || undefined}
              silhouette={silhouette}
              tint={visualTint}
              className="h-full w-full"
            />
          </div>

          <div>
            <label htmlFor="prd-photo" className="block text-xs font-semibold text-[#4C4C47]">
              Studio Photo Preset
            </label>
            <select
              id="prd-photo"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-xs"
            >
              {PHOTO_PRESETS.map((p) => (
                <option key={p.label} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prd-sil" className="block text-xs font-semibold text-[#4C4C47]">
              Product Silhouette
            </label>
            <select
              id="prd-sil"
              value={silhouette}
              onChange={(e) => setSilhouette(e.target.value as ProductSilhouette)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-xs capitalize"
            >
              {SILHOUETTES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prd-tint" className="block text-xs font-semibold text-[#4C4C47]">
              Finish Color Swatch
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="prd-tint"
                type="color"
                value={visualTint}
                onChange={(e) => setVisualTint(e.target.value)}
                className="h-8 w-12 border border-[#D8D5CD] bg-white cursor-pointer"
              />
              <span className="font-mono text-xs text-[#575650]">{visualTint}</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
