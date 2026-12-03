import React, { useMemo, useState } from 'react';
import { Check, PackageCheck, Plus, Sparkles } from 'lucide-react';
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
import { formatDateShort, formatINR } from '../utils/formatters';

type VendorTab = 'directory' | 'procurement' | 'recommendations';

export function VendorsProcurementPage() {
  const {
    state,
    createPurchaseOrder,
    approvePurchaseOrder,
    receivePurchaseOrder,
    payPurchaseOrder,
  } = useBusiness();

  const [activeTab, setActiveTab] = useState<VendorTab>('directory');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('MAT-01');
  const [poModalOpen, setPoModalOpen] = useState(false);

  // PO Creation Form
  const [poVendorId, setPoVendorId] = useState(state.vendors[0]?.id ?? '');
  const [poMaterialId, setPoMaterialId] = useState(state.materials[0]?.id ?? '');
  const [poQty, setPoQty] = useState('100');

  const tabs: TabItem<VendorTab>[] = [
    { id: 'directory', label: 'Vendor Directory', count: state.vendors.length },
    {
      id: 'procurement',
      label: 'Purchases & Procurement',
      count: state.purchaseOrders.length,
    },
    { id: 'recommendations', label: 'AI Vendor Recommendations' },
  ];

  const quotesForMaterial = useMemo(() => {
    return state.vendorQuotes
      .filter((q) => q.materialId === selectedMaterialId)
      .map((q) => ({
        quote: q,
        vendor: state.vendors.find((v) => v.id === q.vendorId)!,
        landedForMinOrder: q.quotedUnitPrice * q.moq + q.transportFee,
      }))
      .filter((item) => Boolean(item.vendor))
      .sort((a, b) => a.quote.deliveryDays - b.quote.deliveryDays);
  }, [state.vendorQuotes, state.vendors, selectedMaterialId]);

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const vendor = state.vendors.find((v) => v.id === poVendorId);
    const mat = state.materials.find((m) => m.id === poMaterialId);
    const qty = Math.max(1, Number(poQty) || 1);
    if (!vendor || !mat) return;

    const totalCost = Math.round(qty * mat.unitCost + vendor.transportCostEstimate);
    createPurchaseOrder({
      vendorId: vendor.id,
      vendorName: vendor.name,
      materialId: mat.id,
      materialName: mat.name,
      quantity: qty,
      unit: mat.unit,
      unitPrice: mat.unitCost,
      transportCost: vendor.transportCostEstimate,
      totalCost,
      orderDate: '2026-12-03',
      expectedDate: '2026-12-06',
      status: 'Quotation Awaiting Approval',
      paymentStatus: 'Unpaid',
    });
    setPoModalOpen(false);
    setActiveTab('procurement');
  };

  return (
    <div>
      <PageHeader
        title="Vendors & Procurement"
        description="Supplier quotations, landed-cost comparisons, and purchase approvals that update raw material stock"
        primaryAction={
          <button
            type="button"
            onClick={() => setPoModalOpen(true)}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Purchase Order
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'directory' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.vendors.map((v) => (
              <Panel key={v.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-charcoal">{v.name}</h3>
                    <p className="text-[11px] text-charcoal/70">
                      {v.city} • Contact: {v.contactPerson} ({v.phone})
                    </p>
                  </div>
                  <StatusBadge tone="peacock">Reliability {v.reliabilityScore}%</StatusBadge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {v.materialsSupplied.map((m) => (
                    <StatusBadge key={m} tone="outline">
                      {m}
                    </StatusBadge>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 rounded border border-sand bg-sand/20 p-2.5 text-[11px]">
                  <div>
                    <strong>Quality:</strong> {v.qualityRating}/5
                  </div>
                  <div>
                    <strong>Lead Time:</strong> {v.avgDeliveryDays} days
                  </div>
                  <div>
                    <strong>MOQ:</strong> {v.minOrderQtyNote}
                  </div>
                  <div>
                    <strong>Est. Transport:</strong> {formatINR(v.transportCostEstimate)}
                  </div>
                  <div className="col-span-2">
                    <strong>Terms:</strong> {v.paymentTerms}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-charcoal/70">
                  <span>{v.availabilityNote}</span>
                  <span>Quoted {formatDateShort(v.lastQuotedDate)}</span>
                </div>
              </Panel>
            ))}
          </div>
        )}

        {activeTab === 'procurement' && (
          <Panel>
            <PanelHeader
              title="Purchase Orders & Quotations"
              subtitle="Approving confirms the PO; marking Received automatically increments Raw Material stock"
            />
            <div className="divide-y divide-sand">
              {state.purchaseOrders.map((po) => (
                <div
                  key={po.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 text-xs"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-peacock">{po.poNumber}</span>
                      <span className="font-semibold text-charcoal">{po.vendorName}</span>
                      <StatusBadge
                        tone={
                          po.status === 'Quotation Awaiting Approval'
                            ? 'terracotta'
                            : po.status === 'Received'
                              ? 'peacock'
                              : 'sand'
                        }
                      >
                        {po.status}
                      </StatusBadge>
                      <StatusBadge tone={po.paymentStatus === 'Paid' ? 'peacock' : 'outline'}>
                        {po.paymentStatus}
                      </StatusBadge>
                    </div>
                    <div className="text-charcoal/85">
                      {po.quantity} {po.unit} of <strong>{po.materialName}</strong> • Unit{' '}
                      {formatINR(po.unitPrice)} + Transport {formatINR(po.transportCost)} ={' '}
                      <strong className="tabular-nums">{formatINR(po.totalCost)}</strong>
                    </div>
                    {po.aiNote && (
                      <p className="text-[11px] text-terracotta font-medium">
                        AI Note: {po.aiNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {po.status === 'Quotation Awaiting Approval' && (
                      <button
                        type="button"
                        onClick={() => approvePurchaseOrder(po.id)}
                        className="vs-btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve Quotation
                      </button>
                    )}
                    {po.status === 'Ordered' && (
                      <button
                        type="button"
                        onClick={() => receivePurchaseOrder(po.id)}
                        className="vs-btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        <PackageCheck className="h-3.5 w-3.5" />
                        Mark Received (+Stock)
                      </button>
                    )}
                    {po.status !== 'Quotation Awaiting Approval' && po.paymentStatus === 'Unpaid' && (
                      <button
                        type="button"
                        onClick={() => payPurchaseOrder(po.id, 'Bank Transfer')}
                        className="vs-btn-secondary px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        Settle Bill
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-4">
            <Panel>
              <PanelHeader
                title="AI Supplier Comparison (Based on Recorded Quotes — Never Fabricated Live Prices)"
                subtitle="Compares unit price, MOQ cash lock-in, transport fee, delivery lead time, and reliability"
                action={
                  <select
                    value={selectedMaterialId}
                    onChange={(e) => setSelectedMaterialId(e.target.value)}
                    className="vs-input px-3 py-1.5 text-xs"
                  >
                    {state.materials
                      .filter((m) => state.vendorQuotes.some((q) => q.materialId === m.id))
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                }
              />
              <div className="p-4 space-y-3">
                {quotesForMaterial.map(({ quote, vendor, landedForMinOrder }, idx) => (
                  <div
                    key={`${quote.vendorId}-${quote.materialId}`}
                    className={`rounded-md border p-3.5 text-xs ${
                      idx === 0 ? 'border-peacock bg-peacock/5' : 'border-sand'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-charcoal">{vendor.name}</span>
                        {idx === 0 && (
                          <StatusBadge tone="peacock">
                            <Sparkles className="h-3 w-3" /> Recommended Choice
                          </StatusBadge>
                        )}
                      </div>
                      <span className="text-[11px] text-charcoal/70">
                        Quote dated {formatDateShort(quote.quoteDate)} • {quote.availability}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-charcoal/80">
                      <strong>Spec:</strong> {quote.materialSpec}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5 text-[11px] tabular-nums">
                      <div>
                        <span className="text-charcoal/70">Unit Price:</span>{' '}
                        <strong>{formatINR(quote.quotedUnitPrice)}</strong>
                      </div>
                      <div>
                        <span className="text-charcoal/70">MOQ:</span> <strong>{quote.moq}</strong>
                      </div>
                      <div>
                        <span className="text-charcoal/70">Transport:</span>{' '}
                        <strong>{formatINR(quote.transportFee)}</strong>
                      </div>
                      <div>
                        <span className="text-charcoal/70">Delivery:</span>{' '}
                        <strong>{quote.deliveryDays} days</strong>
                      </div>
                      <div>
                        <span className="text-charcoal/70">Min Cash Outlay:</span>{' '}
                        <strong className="text-peacock">{formatINR(landedForMinOrder)}</strong>
                      </div>
                    </div>
                    {idx === 0 && (
                      <p className="mt-2 rounded bg-sand/30 px-2.5 py-1.5 text-[11px] text-charcoal">
                        <strong>Why Vyapar Saathi prefers {vendor.name}:</strong> Fastest{' '}
                        {quote.deliveryDays}-day arrival protects upcoming order deadlines while
                        keeping minimum cash outlay at {formatINR(landedForMinOrder)} with{' '}
                        {vendor.reliabilityScore}% reliability ({vendor.paymentTerms}).
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}
      </div>

      <Modal
        open={poModalOpen}
        onClose={() => setPoModalOpen(false)}
        title="Draft New Purchase Order"
        subtitle="Creates a quotation awaiting owner approval before sending or committing cash"
      >
        <form onSubmit={handleCreatePO} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Vendor</label>
            <select
              value={poVendorId}
              onChange={(e) => setPoVendorId(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {state.vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Raw Material</label>
              <select
                value={poMaterialId}
                onChange={(e) => setPoMaterialId(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {state.materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Quantity</label>
              <input
                type="number"
                min={1}
                value={poQty}
                onChange={(e) => setPoQty(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPoModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Create PO Draft
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
