import React, { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Plus,
  Trash2,
  Upload,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../../firebase';
import { useBandData } from '../../context/BandDataContext';
import {
  compressImageToDataUrl,
  formatPriceWithMethod,
  generateDocId,
  getPricingMethodLabel,
  toSlug,
} from '../../utils/bandHelpers';
import { SafeImage } from '../SafeImage';
import type { PackageItem, PricingMethod, ServiceItem } from '../../types';

interface EditorState {
  kind: 'service' | 'package';
  id: string | null;
  name: string;
  serviceId: string;
  description: string;
  price: string;
  pricingMethod: PricingMethod;
  includedItemsText: string;
  notes: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export const AdminCatalogTab: React.FC = () => {
  const { settings, services, packages, refreshPublicData } = useBandData();
  const [subTab, setSubTab] = useState<'services' | 'packages'>('services');
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openNewService = () => {
    setEditor({
      kind: 'service',
      id: null,
      name: '',
      serviceId: '',
      description: '',
      price: '2000',
      pricingMethod: 'fixed',
      includedItemsText: '',
      notes: '',
      imageUrl: '',
      isActive: true,
      sortOrder: services.length + 1,
    });
    setFeedback(null);
  };

  const openEditService = (svc: ServiceItem) => {
    setEditor({
      kind: 'service',
      id: svc.id,
      name: svc.name,
      serviceId: svc.id,
      description: svc.description || '',
      price: String(svc.defaultPrice),
      pricingMethod: svc.pricingMethod,
      includedItemsText: (svc.includedItems || []).join('\n'),
      notes: svc.notes || '',
      imageUrl: svc.imageUrl || '',
      isActive: svc.isActive,
      sortOrder: svc.sortOrder,
    });
    setFeedback(null);
  };

  const openNewPackage = () => {
    setEditor({
      kind: 'package',
      id: null,
      name: '',
      serviceId: services[0]?.id || '',
      description: '',
      price: '2000',
      pricingMethod: 'fixed',
      includedItemsText: '',
      notes: '',
      imageUrl: '',
      isActive: true,
      sortOrder: packages.length + 1,
    });
    setFeedback(null);
  };

  const openEditPackage = (pkg: PackageItem) => {
    setEditor({
      kind: 'package',
      id: pkg.id,
      name: pkg.name,
      serviceId: pkg.serviceId || '',
      description: pkg.description || '',
      price: String(pkg.price),
      pricingMethod: pkg.pricingMethod,
      includedItemsText: (pkg.includedItems || []).join('\n'),
      notes: pkg.notes || '',
      imageUrl: pkg.imageUrl || '',
      isActive: pkg.isActive,
      sortOrder: pkg.sortOrder,
    });
    setFeedback(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await compressImageToDataUrl(file, 960, 0.72);
      setEditor({ ...editor, imageUrl: url });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    if (editor.name.trim().length < 2) {
      setFeedback('Please enter a name.');
      return;
    }

    const numericPrice = Math.max(0, Number(editor.price) || 0);
    const includedItems = editor.includedItemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 15);

    setSaving(true);
    setFeedback(null);
    try {
      const now = serverTimestamp();
      if (editor.kind === 'service') {
        const id = editor.id || generateDocId('svc');
        const payload = {
          name: editor.name.trim().slice(0, 100),
          slug: toSlug(editor.name),
          description: editor.description.trim().slice(0, 800),
          defaultPrice: editor.pricingMethod === 'custom' ? 0 : numericPrice,
          pricingMethod: editor.pricingMethod,
          includedItems,
          notes: editor.notes.trim().slice(0, 400),
          imageUrl: editor.imageUrl.slice(0, 250000),
          isActive: editor.isActive,
          sortOrder: Number(editor.sortOrder) || 0,
          updatedAt: now,
        };
        if (editor.id) {
          await updateDoc(doc(db, 'services', id), payload);
        } else {
          await setDoc(doc(db, 'services', id), { ...payload, createdAt: now });
        }
      } else {
        const id = editor.id || generateDocId('pkg');
        const payload = {
          name: editor.name.trim().slice(0, 120),
          serviceId: editor.serviceId.slice(0, 128),
          description: editor.description.trim().slice(0, 1000),
          price: editor.pricingMethod === 'custom' ? 0 : numericPrice,
          pricingMethod: editor.pricingMethod,
          includedItems,
          notes: editor.notes.trim().slice(0, 400),
          imageUrl: editor.imageUrl.slice(0, 250000),
          isActive: editor.isActive,
          sortOrder: Number(editor.sortOrder) || 0,
          updatedAt: now,
        };
        if (editor.id) {
          await updateDoc(doc(db, 'packages', id), payload);
        } else {
          await setDoc(doc(db, 'packages', id), { ...payload, createdAt: now });
        }
      }

      setEditor(null);
      await refreshPublicData();
      setFeedback('Saved! The public website now shows your update.');
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (kind: 'services' | 'packages', id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, kind, id), {
        isActive: !current,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    }
  };

  const removeItem = async (kind: 'services' | 'packages', id: string, label: string) => {
    if (!window.confirm(`Delete "${label}"? Existing bookings will keep their saved price snapshots.`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, kind, id));
      await refreshPublicData();
      setFeedback(`Deleted "${label}".`);
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    }
  };

  const moveItem = async (
    kind: 'services' | 'packages',
    list: (ServiceItem | PackageItem)[],
    index: number,
    direction: -1 | 1,
  ) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const currentItem = list[index];
    const swapItem = list[targetIdx];
    try {
      const now = serverTimestamp();
      await Promise.all([
        updateDoc(doc(db, kind, currentItem.id), { sortOrder: swapItem.sortOrder, updatedAt: now }),
        updateDoc(doc(db, kind, swapItem.id), { sortOrder: currentItem.sortOrder, updatedAt: now }),
      ]);
      await refreshPublicData();
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Services & Packages</h2>
          <p className="text-sm text-stone-600">
            Change prices, add new services, reorder, or hide items without touching code.
          </p>
        </div>
        <button
          type="button"
          onClick={subTab === 'services' ? openNewService : openNewPackage}
          className="h-11 px-4 rounded-xl bg-[#141413] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-stone-800 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          {subTab === 'services' ? 'Add Service' : 'Add Package'}
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 rounded-xl">
        <button
          type="button"
          onClick={() => setSubTab('services')}
          className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
            subTab === 'services' ? 'bg-white text-[#141413] shadow-sm' : 'text-stone-600'
          }`}
        >
          Services ({services.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('packages')}
          className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
            subTab === 'packages' ? 'bg-white text-[#141413] shadow-sm' : 'text-stone-600'
          }`}
        >
          Packages ({packages.length})
        </button>
      </div>

      {feedback && (
        <div className="text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          {feedback}
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {(subTab === 'services' ? services : packages).map((item, idx, arr) => {
          const isService = subTab === 'services';
          const price = isService ? (item as ServiceItem).defaultPrice : (item as PackageItem).price;
          return (
            <div
              key={item.id}
              className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.name}
                  fallbackLabel={item.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-stone-200"
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#141413] text-base">{item.name}</h3>
                    {!item.isActive && (
                      <span className="text-xs font-semibold text-stone-500">Hidden</span>
                    )}
                  </div>
                  <div
                    className="text-sm font-bold text-amber-700 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {formatPriceWithMethod(price, item.pricingMethod, settings.currency)}
                  </div>
                  <div className="text-xs text-stone-500">
                    {getPricingMethodLabel(item.pricingMethod)}
                    {item.includedItems?.length ? ` · ${item.includedItems.length} included items` : ''}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void moveItem(subTab, arr, idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="w-10 h-10 rounded-xl border border-stone-200 flex items-center justify-center text-stone-600 disabled:opacity-30 hover:bg-stone-100"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void moveItem(subTab, arr, idx, 1)}
                  disabled={idx === arr.length - 1}
                  aria-label="Move down"
                  className="w-10 h-10 rounded-xl border border-stone-200 flex items-center justify-center text-stone-600 disabled:opacity-30 hover:bg-stone-100"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleActive(subTab, item.id, item.isActive)}
                  aria-label={item.isActive ? 'Deactivate' : 'Activate'}
                  className="w-10 h-10 rounded-xl border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-100"
                >
                  {item.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    isService
                      ? openEditService(item as ServiceItem)
                      : openEditPackage(item as PackageItem)
                  }
                  className="h-10 px-3.5 rounded-xl bg-[#141413] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-stone-800"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void removeItem(subTab, item.id, item.name)}
                  aria-label="Delete"
                  className="w-10 h-10 rounded-xl border border-rose-200 text-rose-700 flex items-center justify-center hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Editor Modal */}
      {editor && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEditor(null)}
        >
          <form
            onSubmit={(e) => void handleSave(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4 animate-sheet-up"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-lg font-bold">
                {editor.id ? 'Edit' : 'Add'} {editor.kind === 'service' ? 'Service' : 'Package'}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Name *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={editor.name}
                onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                placeholder="e.g. Wedding, Birthday Concert"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            {editor.kind === 'package' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Linked Service</label>
                <select
                  value={editor.serviceId}
                  onChange={(e) => setEditor({ ...editor, serviceId: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Pricing Method</label>
                <select
                  value={editor.pricingMethod}
                  onChange={(e) =>
                    setEditor({ ...editor, pricingMethod: e.target.value as PricingMethod })
                  }
                  className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="fixed">Fixed price</option>
                  <option value="per_day">Per day</option>
                  <option value="per_hour">Per hour</option>
                  <option value="custom">Custom quote</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">
                  Price ({settings.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  disabled={editor.pricingMethod === 'custom'}
                  value={editor.pricingMethod === 'custom' ? '0' : editor.price}
                  onChange={(e) => setEditor({ ...editor, price: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm tabular-nums disabled:bg-stone-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Description</label>
              <textarea
                rows={3}
                maxLength={800}
                value={editor.description}
                onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">
                Included Services (one per line, up to 15)
              </label>
              <textarea
                rows={3}
                value={editor.includedItemsText}
                onChange={(e) => setEditor({ ...editor, includedItemsText: e.target.value })}
                placeholder={'Live brass & rhythm ensemble\nSound coordination\nCoordinated attire'}
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Notes (Optional)</label>
              <input
                type="text"
                maxLength={400}
                value={editor.notes}
                onChange={(e) => setEditor({ ...editor, notes: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-stone-700 block">Image (Optional)</label>
              <div className="flex items-center gap-3">
                {editor.imageUrl && (
                  <SafeImage
                    src={editor.imageUrl}
                    alt="Preview"
                    className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                )}
                <label className="h-11 px-4 rounded-xl border border-stone-300 bg-stone-50 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-stone-100">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Compressing...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e)}
                    className="sr-only"
                  />
                </label>
                {editor.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setEditor({ ...editor, imageUrl: '' })}
                    className="text-xs text-rose-700 font-semibold"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                value={editor.imageUrl.startsWith('data:') ? '' : editor.imageUrl}
                onChange={(e) => setEditor({ ...editor, imageUrl: e.target.value })}
                placeholder="Or paste an image URL (https://...)"
                className="w-full h-10 px-3 rounded-xl border border-stone-200 text-xs"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-stone-800">
              <input
                type="checkbox"
                checked={editor.isActive}
                onChange={(e) => setEditor({ ...editor, isActive: e.target.checked })}
                className="w-5 h-5 rounded accent-amber-600"
              />
              Visible on public website
            </label>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="h-12 px-5 rounded-xl border border-stone-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="flex-1 h-12 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
