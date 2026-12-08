import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/FeedbackUI';
import { useMarketplace } from '../../context/MarketplaceContext';
import { STUDIO_IMAGES } from '../../data/seedData';
import type { Category } from '../../types/marketplace';

export function AdminCategoriesPage() {
  const { state, createCategory, updateCategory, deleteCategory, notify } = useMarketplace();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGES.homeLiving);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  function startEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setImageUrl(cat.imageUrl);
  }

  function resetForm() {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setImageUrl(STUDIO_IMAGES.homeLiving);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      notify('Category name is required.', 'error');
      return;
    }
    const cleanSlug = (slug.trim() || name.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');

    if (editing) {
      updateCategory(editing.id, {
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim(),
        imageUrl,
      });
    } else {
      createCategory({
        name: name.trim(),
        slug: cleanSlug,
        description:
          description.trim() || `Curated ${name.trim().toLowerCase()} from independent makers.`,
        imageUrl,
        featured: true,
      });
    }
    resetForm();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-[#DFDDD5] overflow-x-auto">
        <div className="p-5 border-b border-[#E7E5DD]">
          <h1 className="text-lg font-semibold text-[#20211F]">Category Taxonomy</h1>
          <p className="text-xs text-[#6E6E68]">
            Categories update storefront navigation and seller listing options immediately.
          </p>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E7E5DD] bg-[#FAF9F6] text-[#6E6E68] uppercase tracking-wider">
              <th className="py-3 px-4 font-semibold">Category</th>
              <th className="py-3 px-4 font-semibold">Slug</th>
              <th className="py-3 px-4 font-semibold text-right">Products</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EEE8]">
            {state.categories.map((cat) => {
              const count = state.products.filter((p) => p.categoryId === cat.id).length;
              return (
                <tr key={cat.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#20211F]">{cat.name}</p>
                    <p className="text-[11px] text-[#6E6E68] line-clamp-1">{cat.description}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#575650]">{cat.slug}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{count}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        aria-label={`Edit ${cat.name}`}
                        className="p-1.5 border border-[#DCDAD2] text-[#20211F] hover:border-[#315C46] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="p-1.5 border border-[#DCDAD2] text-[#6E6E68] hover:text-[#8E2A2A] cursor-pointer"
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
      </section>

      <section className="lg:col-span-5 bg-white border border-[#DFDDD5] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#20211F]">
            {editing ? `Edit Category: ${editing.name}` : 'Create Category'}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#6E6E68] hover:text-[#20211F] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="block text-xs font-semibold text-[#4C4C47]">
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ceramics & Tableware"
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cat-slug" className="block text-xs font-semibold text-[#4C4C47]">
              URL Slug
            </label>
            <input
              id="cat-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="ceramics-tableware"
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm font-mono focus:border-[#315C46] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cat-desc" className="block text-xs font-semibold text-[#4C4C47]">
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#315C46] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cat-img" className="block text-xs font-semibold text-[#4C4C47]">
              Editorial Cover Image
            </label>
            <select
              id="cat-img"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="mt-1 w-full border border-[#D8D5CD] bg-[#FAF9F6] px-3 py-2 text-xs"
            >
              <option value={STUDIO_IMAGES.homeLiving}>Home & Ceramics Studio</option>
              <option value={STUDIO_IMAGES.electronics}>Electronics & Audio Studio</option>
              <option value={STUDIO_IMAGES.fashion}>Fashion & Tailoring Studio</option>
              <option value={STUDIO_IMAGES.beauty}>Botanical Beauty Studio</option>
              <option value={STUDIO_IMAGES.accessories}>Accessories & Sport Studio</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#315C46] text-white py-2.5 px-4 text-xs font-medium hover:bg-[#264837] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{editing ? 'Update Category' : 'Add Category'}</span>
          </button>
        </form>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete category "${deleteTarget?.name ?? ''}"? Categories that currently contain products cannot be deleted until products are reassigned.`}
        confirmLabel="Delete Category"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
