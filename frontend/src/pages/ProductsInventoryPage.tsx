import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PageHeader } from '../components/layout/AppShell';
import {
  Modal,
  Panel,
  PanelHeader,
  SectionTabs,
  StatusBadge,
  TabItem,
} from '../components/ui/Primitives';
import { BusinessMode, Product, RawMaterial } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type InventoryTab = 'products' | 'inventory' | 'materials' | 'costing' | 'production';

export function ProductsInventoryPage() {
  const {
    state,
    addProduct,
    adjustProductStock,
    addMaterial,
    adjustMaterialStock,
    addProductionBatch,
    updateBatchStatus,
  } = useBusiness();

  const [activeTab, setActiveTab] = useState<InventoryTab>('products');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);

  // Add Product Form (costing fields are strictly optional!)
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<Product['category']>('Earrings');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pCostOptional, setPCostOptional] = useState('');
  const [pMode, setPMode] = useState<BusinessMode>(state.profile.businessMode);
  const [pCustomisable, setPCustomisable] = useState(true);

  // Add Material Form
  const [mName, setMName] = useState('');
  const [mCategory, setMCategory] = useState<RawMaterial['category']>('Beads & Pearls');
  const [mUnit, setMUnit] = useState('pcs');
  const [mStock, setMStock] = useState('50');
  const [mReorder, setMReorder] = useState('25');
  const [mCost, setMCost] = useState('15');

  // Add Batch Form
  const [bProductId, setBProductId] = useState(state.products[0]?.id ?? '');
  const [bQty, setBQty] = useState('6');
  const [bAssigned, setBAssigned] = useState(state.profile.ownerName);
  const [bDue, setBDue] = useState('2026-12-08');

  const tabs: TabItem<InventoryTab>[] = [
    { id: 'products', label: 'Products', count: state.products.length },
    { id: 'inventory', label: 'Inventory' },
    { id: 'materials', label: 'Raw Materials & Packaging', count: state.materials.length },
    { id: 'costing', label: 'Costing & Pricing' },
    { id: 'production', label: 'Production', count: state.productionBatches.length },
  ];

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(pPrice);
    if (!pName.trim() || !price || price <= 0) return;
    addProduct({
      sku: `MM-${Math.floor(100 + Math.random() * 899)}`,
      name: pName.trim(),
      category: pCategory,
      description: 'Added via Products & Inventory catalog.',
      sellingPrice: price,
      estimatedUnitCost: pCostOptional ? Number(pCostOptional) : undefined,
      stockQty: Math.max(0, Number(pStock) || 0),
      reservedQty: 0,
      reorderPoint: 5,
      productionTimeMins: 45,
      isCustomisable: pCustomisable,
      isSlowMoving: false,
      unitsSoldLast30Days: 0,
      mode: pMode,
      materialsRecipe: [],
    });
    setPName('');
    setPPrice('');
    setPCostOptional('');
    setProductModalOpen(false);
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim()) return;
    addMaterial({
      name: mName.trim(),
      category: mCategory,
      unit: mUnit.trim() || 'pcs',
      stockQty: Math.max(0, Number(mStock) || 0),
      reorderPoint: Math.max(0, Number(mReorder) || 0),
      unitCost: Math.max(0, Number(mCost) || 0),
      preferredVendorId: state.vendors[0]?.id ?? 'VND-01',
    });
    setMName('');
    setMaterialModalOpen(false);
  };

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = state.products.find((p) => p.id === bProductId);
    if (!prod) return;
    addProductionBatch({
      productId: prod.id,
      productName: prod.name,
      quantity: Math.max(1, Number(bQty) || 1),
      assignedTo: bAssigned,
      dueDate: bDue,
      status: 'Planned',
    });
    setBatchModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Products & Inventory"
        description={`Configured as ${state.profile.businessMode} • Supports handmade production batches, BOM materials, and optional costing`}
        primaryAction={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBatchModalOpen(true)}
              className="vs-btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              New Batch
            </button>
            <button
              type="button"
              onClick={() => setProductModalOpen(true)}
              className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'products' && (
          <Panel>
            <PanelHeader
              title="Jewellery Product Catalog"
              subtitle="Supports both Manufacturer and Reseller SKUs without forcing full cost entry at creation"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">SKU / Product</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Mode</th>
                    <th className="px-4 py-2.5 text-right">Selling Price</th>
                    <th className="px-4 py-2.5 text-right">On Hand</th>
                    <th className="px-4 py-2.5 text-right">Reserved</th>
                    <th className="px-4 py-2.5 text-right">Available</th>
                    <th className="px-4 py-2.5">Signal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {state.products.map((p) => {
                    const available = Math.max(0, p.stockQty - p.reservedQty);
                    return (
                      <tr key={p.id} className="hover:bg-sand/15">
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-charcoal">{p.name}</div>
                          <div className="text-[11px] text-charcoal/70">{p.sku}</div>
                        </td>
                        <td className="px-4 py-2.5">{p.category}</td>
                        <td className="px-4 py-2.5">
                          <StatusBadge tone="outline">{p.mode}</StatusBadge>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                          {formatINR(p.sellingPrice)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{p.stockQty}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{p.reservedQty}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-peacock tabular-nums">
                          {available}
                        </td>
                        <td className="px-4 py-2.5">
                          {available === 0 ? (
                            <StatusBadge tone="terracotta">0 Available</StatusBadge>
                          ) : available <= p.reorderPoint ? (
                            <StatusBadge tone="terracotta">Low Stock</StatusBadge>
                          ) : p.isSlowMoving ? (
                            <StatusBadge tone="sand">Slow Moving</StatusBadge>
                          ) : (
                            <StatusBadge tone="peacock">Healthy</StatusBadge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === 'inventory' && (
          <Panel>
            <PanelHeader
              title="Live Stock & Reserved Inventory Control"
              subtitle="Adjust physical stock counts directly; reserved quantities update automatically from confirmed orders"
            />
            <div className="divide-y divide-sand">
              {state.products.map((p) => {
                const available = Math.max(0, p.stockQty - p.reservedQty);
                return (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-charcoal">{p.name}</div>
                      <div className="text-[11px] text-charcoal/75 tabular-nums">
                        On hand: {p.stockQty} • Reserved by orders: {p.reservedQty} • Available to sell:{' '}
                        <strong className="text-peacock">{available}</strong> (Reorder threshold: {p.reorderPoint})
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustProductStock(p.id, -1)}
                        className="vs-btn-secondary p-1.5 cursor-pointer"
                        aria-label={`Decrease stock for ${p.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center font-semibold tabular-nums">{p.stockQty}</span>
                      <button
                        type="button"
                        onClick={() => adjustProductStock(p.id, 1)}
                        className="vs-btn-secondary p-1.5 cursor-pointer"
                        aria-label={`Increase stock for ${p.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {activeTab === 'materials' && (
          <Panel>
            <PanelHeader
              title="Raw Materials & Packaging"
              subtitle="Track beads, pearls, polymer clay, hooks, chains, clasps, charms, wire, boxes & pouches"
              action={
                <button
                  type="button"
                  onClick={() => setMaterialModalOpen(true)}
                  className="vs-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Material
                </button>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Material</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5 text-right">Unit Cost</th>
                    <th className="px-4 py-2.5 text-right">Stock</th>
                    <th className="px-4 py-2.5 text-right">Reorder Point</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Quick Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {state.materials.map((m) => {
                    const isLow = m.stockQty <= m.reorderPoint;
                    return (
                      <tr key={m.id} className="hover:bg-sand/15">
                        <td className="px-4 py-2.5 font-medium text-charcoal">{m.name}</td>
                        <td className="px-4 py-2.5">{m.category}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {formatINR(m.unitCost)} / {m.unit}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                          {m.stockQty} {m.unit}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {m.reorderPoint} {m.unit}
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusBadge tone={isLow ? 'terracotta' : 'peacock'}>
                            {isLow ? 'Shortage' : 'Sufficient'}
                          </StatusBadge>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => adjustMaterialStock(m.id, -5)}
                              className="vs-btn-secondary px-2 py-0.5 text-[11px] cursor-pointer"
                            >
                              -5
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustMaterialStock(m.id, 10)}
                              className="vs-btn-secondary px-2 py-0.5 text-[11px] cursor-pointer"
                            >
                              +10
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === 'costing' && (
          <Panel>
            <PanelHeader
              title="Costing & Pricing Breakdown"
              subtitle="Material BOM, optional labour & packaging estimates, and margin analysis"
            />
            <div className="divide-y divide-sand">
              {state.products.map((p) => {
                const matCost = p.estimatedUnitCost ?? 0;
                const labor = p.laborCostPerUnit ?? 0;
                const pack = p.packagingCostPerUnit ?? 0;
                const total = matCost + labor + pack;
                const margin = p.sellingPrice - total;
                const pct = Math.round((margin / p.sellingPrice) * 100);
                return (
                  <div key={p.id} className="p-4 text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-charcoal">{p.name}</span>
                      <span className="font-semibold text-peacock tabular-nums">
                        Selling {formatINR(p.sellingPrice)} • Profit {formatINR(margin)} ({pct}%)
                      </span>
                    </div>
                    <div className="text-[11px] text-charcoal/75 tabular-nums">
                      Material: {p.estimatedUnitCost !== undefined ? formatINR(matCost) : 'Not entered'} •
                      Artisan Labour: {p.laborCostPerUnit !== undefined ? formatINR(labor) : 'Optional'} •
                      Packaging: {p.packagingCostPerUnit !== undefined ? formatINR(pack) : 'Optional'} •
                      Est. Make Time: {p.productionTimeMins} mins
                    </div>
                    {p.materialsRecipe.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {p.materialsRecipe.map((r) => {
                          const mat = state.materials.find((m) => m.id === r.materialId);
                          return (
                            <StatusBadge key={r.materialId} tone="outline">
                              {mat?.name.split('(')[0].trim()}: {r.quantityPerUnit} {mat?.unit}
                            </StatusBadge>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {activeTab === 'production' && (
          <Panel>
            <PanelHeader
              title="Production Batches"
              subtitle="Completing a batch automatically adds produced units to ready product stock"
            />
            <div className="divide-y divide-sand">
              {state.productionBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-charcoal">
                        {batch.quantity}x {batch.productName}
                      </span>
                      <StatusBadge
                        tone={
                          batch.status === 'At Risk'
                            ? 'terracotta'
                            : batch.status === 'Completed'
                              ? 'peacock'
                              : 'sand'
                        }
                      >
                        {batch.status}
                      </StatusBadge>
                    </div>
                    <div className="mt-0.5 text-[11px] text-charcoal/75">
                      Assigned: {batch.assignedTo} • Due {formatDateShort(batch.dueDate)}
                      {batch.notes ? ` • ${batch.notes}` : ''}
                    </div>
                  </div>
                  <select
                    value={batch.status}
                    onChange={(e) =>
                      updateBatchStatus(batch.id, e.target.value as typeof batch.status)
                    }
                    className="vs-input px-2.5 py-1 text-[11px] font-medium"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="At Risk">At Risk</option>
                    <option value="Completed">Completed (+Add to Stock)</option>
                  </select>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      {/* Add Product Modal (Costing optional!) */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title="Add New Product"
        subtitle="Costing details are optional—enter only what you know right now"
      >
        <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Product Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Terracotta Lotus Stud Earrings"
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Category</label>
              <select
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value as Product['category'])}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {['Earrings', 'Bracelets', 'Necklaces', 'Gift Sets', 'Custom Jewellery'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Business Mode</label>
              <select
                value={pMode}
                onChange={(e) => setPMode(e.target.value as BusinessMode)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="Manufacturer">Manufacturer (Made in-house)</option>
                <option value="Reseller">Reseller (Bought ready)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium">Selling Price (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Initial Stock</label>
              <input
                type="number"
                min={0}
                value={pStock}
                onChange={(e) => setPStock(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Est. Cost (Optional)</label>
              <input
                type="number"
                min={0}
                placeholder="Skip if unknown"
                value={pCostOptional}
                onChange={(e) => setPCostOptional(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={pCustomisable}
              onChange={(e) => setPCustomisable(e.target.checked)}
            />
            <span>Supports customer customisation requests</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Save Product
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Material Modal */}
      <Modal
        open={materialModalOpen}
        onClose={() => setMaterialModalOpen(false)}
        title="Add Raw Material / Packaging Item"
      >
        <form onSubmit={handleAddMaterial} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Material Name</label>
            <input
              type="text"
              required
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Category</label>
              <select
                value={mCategory}
                onChange={(e) => setMCategory(e.target.value as RawMaterial['category'])}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {['Beads & Pearls', 'Clay & Base', 'Findings & Hardware', 'Packaging & Labels'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Unit</label>
              <input
                type="text"
                value={mUnit}
                onChange={(e) => setMUnit(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium">Stock Qty</label>
              <input
                type="number"
                value={mStock}
                onChange={(e) => setMStock(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Reorder At</label>
              <input
                type="number"
                value={mReorder}
                onChange={(e) => setMReorder(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Unit Cost (₹)</label>
              <input
                type="number"
                value={mCost}
                onChange={(e) => setMCost(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMaterialModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Save Material
            </button>
          </div>
        </form>
      </Modal>

      {/* Schedule Production Batch Modal */}
      <Modal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title="Schedule Production Batch"
      >
        <form onSubmit={handleAddBatch} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Product</label>
            <select
              value={bProductId}
              onChange={(e) => setBProductId(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium">Quantity</label>
              <input
                type="number"
                min={1}
                value={bQty}
                onChange={(e) => setBQty(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Assigned Maker</label>
              <input
                type="text"
                value={bAssigned}
                onChange={(e) => setBAssigned(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Due Date</label>
              <input
                type="date"
                value={bDue}
                onChange={(e) => setBDue(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBatchModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Create Batch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
