import React, { useMemo, useState } from 'react';
import { Calendar, Copy, Plus, Sparkles, Check } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PageHeader } from '../components/layout/AppShell';
import {
  DataOriginBanner,
  Modal,
  Panel,
  PanelHeader,
  SectionTabs,
  StatusBadge,
  TabItem,
} from '../components/ui/Primitives';
import { Campaign } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type MarketingTab =
  | 'campaigns'
  | 'offers'
  | 'engagement'
  | 'ai-growth'
  | 'exhibitions'
  | 'social-content';

export function MarketingGrowthPage() {
  const {
    state,
    metrics,
    createCampaign,
    updateCampaignStatus,
    createDiscount,
    toggleDiscountStatus,
    updateExhibitionStatus,
  } = useBusiness();

  const [activeTab, setActiveTab] = useState<MarketingTab>('campaigns');
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);

  // Campaign Form
  const [cmpName, setCmpName] = useState('');
  const [cmpChannel, setCmpChannel] = useState<Campaign['channel']>('Instagram');
  const [cmpProductId, setCmpProductId] = useState('PRD-106');
  const [cmpBudget, setCmpBudget] = useState('800');

  // Discount Simulator & Form
  const [simProdId, setSimProdId] = useState('PRD-106');
  const [simDiscountPct, setSimDiscountPct] = useState(15);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCode, setOfferCode] = useState('');

  // Social Content Generator
  const [contentProdId, setContentProdId] = useState('PRD-106');
  const [contentFormat, setContentFormat] = useState<
    'Instagram Caption' | 'WhatsApp Broadcast' | 'Product Description'
  >('Instagram Caption');
  const [copiedFlag, setCopiedFlag] = useState(false);

  const tabs: TabItem<MarketingTab>[] = [
    { id: 'campaigns', label: 'Campaign Management', count: state.campaigns.length },
    { id: 'offers', label: 'Offers & Discounts', count: state.discounts.length },
    { id: 'engagement', label: 'Customer Engagement' },
    { id: 'ai-growth', label: 'AI Growth Recommendations' },
    { id: 'exhibitions', label: 'Exhibitions & Opportunities', count: state.exhibitions.length },
    { id: 'social-content', label: 'Social Media Content' },
  ];

  const simProduct = state.products.find((p) => p.id === simProdId) ?? state.products[0];
  const simCalc = useMemo(() => {
    if (!simProduct) return { discountedPrice: 0, totalCost: 0, netProfit: 0, marginPct: 0, avail: 0 };
    const discountedPrice = Math.round(simProduct.sellingPrice * (1 - simDiscountPct / 100));
    const totalCost =
      (simProduct.estimatedUnitCost ?? simProduct.sellingPrice * 0.35) +
      (simProduct.laborCostPerUnit ?? 0) +
      (simProduct.packagingCostPerUnit ?? 0);
    const netProfit = discountedPrice - totalCost;
    const marginPct = Math.round((netProfit / Math.max(1, discountedPrice)) * 100);
    const avail = Math.max(0, simProduct.stockQty - simProduct.reservedQty);
    return { discountedPrice, totalCost, netProfit, marginPct, avail };
  }, [simProduct, simDiscountPct]);

  const contentProduct = state.products.find((p) => p.id === contentProdId) ?? state.products[0];
  const generatedCopy = useMemo(() => {
    if (!contentProduct) return '';
    const avail = Math.max(0, contentProduct.stockQty - contentProduct.reservedQty);
    if (contentFormat === 'Instagram Caption') {
      return `Handcrafted in small batches at ${state.profile.businessName} — meet our ${contentProduct.name} (${formatINR(contentProduct.sellingPrice)}).\n\n${contentProduct.description}\n\n${avail > 0 ? `Ready to ship: ${avail} pieces available this week.` : 'Custom slots open for next week dispatch.'} DM or tap the link to reserve yours.`;
    }
    if (contentFormat === 'WhatsApp Broadcast') {
      return `Hi! Ananya from ${state.profile.businessName} here. We have ${avail} freshly finished pieces of ${contentProduct.name} (${formatINR(contentProduct.sellingPrice)}) ready for dispatch this week. Reply with "RESERVE" if you’d like me to set one aside for you!`;
    }
    return `${contentProduct.name} — Artisan handmade by ${state.profile.businessName}. Crafted in ${state.profile.location} using skin-friendly brass findings and studio-finished components. Price: ${formatINR(contentProduct.sellingPrice)}.`;
  }, [contentProduct, contentFormat, state.profile]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmpName.trim()) return;
    const targetProd = state.products.find((p) => p.id === cmpProductId);
    const avail = targetProd ? Math.max(0, targetProd.stockQty - targetProd.reservedQty) : 0;
    const capacityNote =
      avail === 0
        ? 'Caution: 0 ready stock — requires new production hours before launching.'
        : `Safe: ${avail} unreserved units ready to fulfill immediate orders.`;

    createCampaign({
      name: cmpName.trim(),
      channel: cmpChannel,
      status: 'Awaiting Approval',
      targetProductIds: [cmpProductId],
      budget: Math.max(0, Number(cmpBudget) || 0),
      estimatedReach: '2,000+ targeted shoppers',
      startDate: '2026-12-06',
      endDate: '2026-12-15',
      aiCapacityCheck: capacityNote,
    });
    setCmpName('');
    setCampaignModalOpen(false);
  };

  const handleCreateDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim() || !offerCode.trim() || !simProduct) return;
    createDiscount({
      title: offerTitle.trim(),
      code: offerCode.trim().toUpperCase(),
      discountPercent: simDiscountPct,
      applicableCategory: simProduct.name,
      minOrderValue: simCalc.discountedPrice,
      status: 'Draft',
      marginImpactNote: `Retains ${simCalc.marginPct}% net margin (${formatINR(simCalc.netProfit)}/unit); ${simCalc.avail} ready units in stock.`,
    });
    setOfferTitle('');
    setOfferCode('');
  };

  return (
    <div>
      <PageHeader
        title="Marketing & Growth"
        description="Capacity-aware campaigns, margin-checked offers, exhibitions, and owner-reviewed copy"
        primaryAction={
          <button
            type="button"
            onClick={() => setCampaignModalOpen(true)}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Campaign
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'campaigns' && (
          <Panel>
            <PanelHeader
              title="Campaign Management"
              subtitle="Every campaign is checked against ready stock and studio production capacity"
            />
            <div className="divide-y divide-sand">
              {state.campaigns.map((cmp) => (
                <div
                  key={cmp.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 text-xs"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-charcoal">{cmp.name}</span>
                      <StatusBadge tone="outline">{cmp.channel}</StatusBadge>
                      <StatusBadge
                        tone={
                          cmp.status === 'Active'
                            ? 'peacock'
                            : cmp.status === 'Awaiting Approval'
                              ? 'terracotta'
                              : 'sand'
                        }
                      >
                        {cmp.status}
                      </StatusBadge>
                    </div>
                    <div className="text-[11px] text-charcoal/75">
                      Budget {formatINR(cmp.budget)} • Reach: {cmp.estimatedReach} • Conversions:{' '}
                      {cmp.conversions} ({formatINR(cmp.revenueGenerated)})
                    </div>
                    <div className="text-[11px] font-medium text-peacock">
                      Capacity Check: {cmp.aiCapacityCheck}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {cmp.status === 'Awaiting Approval' && (
                      <button
                        type="button"
                        onClick={() => updateCampaignStatus(cmp.id, 'Active')}
                        className="vs-btn-primary px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        Approve & Launch
                      </button>
                    )}
                    {cmp.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => updateCampaignStatus(cmp.id, 'Paused')}
                        className="vs-btn-secondary px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        Pause
                      </button>
                    )}
                    {cmp.status === 'Paused' && (
                      <button
                        type="button"
                        onClick={() => updateCampaignStatus(cmp.id, 'Active')}
                        className="vs-btn-primary px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        Resume
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'offers' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel className="lg:col-span-5">
              <PanelHeader
                title="Discount Profitability & Capacity Checker"
                subtitle="Verify margin & stock safety before creating any offer"
              />
              <form onSubmit={handleCreateDiscount} className="p-4 space-y-3 text-xs">
                <div>
                  <label className="mb-1 block font-medium">Target Product</label>
                  <select
                    value={simProdId}
                    onChange={(e) => setSimProdId(e.target.value)}
                    className="vs-input w-full px-3 py-2 text-xs"
                  >
                    {state.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({Math.max(0, p.stockQty - p.reservedQty)} ready)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">
                    Discount Percentage: {simDiscountPct}%
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={40}
                    step={5}
                    value={simDiscountPct}
                    onChange={(e) => setSimDiscountPct(Number(e.target.value))}
                    className="w-full accent-peacock"
                  />
                </div>
                <div className="rounded border border-sand bg-sand/25 p-3 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Offer Price:</span>
                    <strong className="tabular-nums">{formatINR(simCalc.discountedPrice)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Net Profit After Cost:</span>
                    <strong className="text-peacock tabular-nums">
                      {formatINR(simCalc.netProfit)} ({simCalc.marginPct}%)
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Unreserved Ready Stock:</span>
                    <strong className="tabular-nums">{simCalc.avail} units</strong>
                  </div>
                  {simCalc.avail <= 2 && (
                    <p className="pt-1 font-semibold text-terracotta">
                      Warning: Ready stock is near zero — avoid discounting this item right now.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Offer Title"
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="CODE (e.g. CLAY15)"
                    value={offerCode}
                    onChange={(e) => setOfferCode(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="vs-btn-primary w-full py-2 text-xs font-medium cursor-pointer"
                >
                  Save Draft Offer
                </button>
              </form>
            </Panel>

            <Panel className="lg:col-span-7">
              <PanelHeader title="Active & Draft Offers" />
              <div className="divide-y divide-sand">
                {state.discounts.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="space-y-1 max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-charcoal">{d.title}</span>
                        <StatusBadge tone="peacock">{d.code}</StatusBadge>
                        <StatusBadge tone={d.status === 'Active' ? 'sand' : 'outline'}>
                          {d.status}
                        </StatusBadge>
                      </div>
                      <div className="text-[11px] text-charcoal/75">
                        {d.discountPercent}% off on {d.applicableCategory} (Min {formatINR(d.minOrderValue)})
                      </div>
                      <div className="text-[11px] text-peacock">{d.marginImpactNote}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDiscountStatus(d.id)}
                      className="vs-btn-secondary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                    >
                      {d.status === 'Active' ? 'Pause' : 'Activate'}
                    </button>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'engagement' && (
          <Panel>
            <PanelHeader
              title="Customer Follow-Up Suggestions"
              subtitle="Grounded in purchase history, delivery timing, and repeat-buyer cadence"
            />
            <div className="divide-y divide-sand">
              {state.customers.slice(0, 4).map((cust) => (
                <div
                  key={cust.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-charcoal">
                      {cust.name} <span className="text-[11px] font-normal text-charcoal/70">({cust.preferredChannel})</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-charcoal/75">
                      {cust.id === 'CUST-01'
                        ? 'Thank for Festive Gift Set repeat purchase + share engagement tag preview for new enquiry.'
                        : cust.id === 'CUST-02'
                          ? 'Send mid-production photo of bridesmaid charm bracelets ahead of 06 Dec dispatch.'
                          : 'Share care instructions for clay & pearl pieces and preview Boho Clay Jhumkas ready stock.'}
                    </p>
                  </div>
                  <StatusBadge tone="outline">{cust.tags[0] ?? 'Follow-up'}</StatusBadge>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === 'ai-growth' && (
          <Panel>
            <PanelHeader
              title="Owner-Aware AI Growth Recommendations"
              subtitle={`Calibrated for ${metrics.capacityUtilizationPct}% studio utilisation, ${formatINR(metrics.availableCash)} cash, and ${state.profile.primaryPriority} priority`}
            />
            <div className="p-4 space-y-3 text-xs">
              <div className="rounded-md border border-terracotta/70 bg-terracotta/10 p-3.5 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-charcoal">
                  <Sparkles className="h-4 w-4 text-terracotta" />
                  <span>Hold Custom Bracelet Promotions Until 08 Dec</span>
                </div>
                <p className="text-charcoal/85">
                  Customised Charm Bracelets have 0 unreserved units and require 60 mins of owner/artisan customisation each. Pushing paid ads for custom pieces now would overload your {metrics.totalWeeklyCapacityHours} hrs/week capacity.
                </p>
              </div>
              <div className="rounded-md border border-peacock/50 bg-peacock/5 p-3.5 space-y-1">
                <div className="font-semibold text-peacock">
                  Recommended Growth Play: Clear 24 Ready-Stock Boho Clay Jhumkas
                </div>
                <p className="text-charcoal/85">
                  Zero extra production time needed. Running BOHO15 (15% off) retains 53% net margin and can convert ₹14,688 in idle inventory into liquid cash before the Koregaon Park exhibition.
                </p>
              </div>
            </div>
          </Panel>
        )}

        {activeTab === 'exhibitions' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.exhibitions.map((ex) => (
              <Panel key={ex.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-charcoal">{ex.name}</h3>
                    <p className="text-[11px] text-charcoal/75">
                      {ex.city} • {ex.dates}
                    </p>
                  </div>
                  <StatusBadge tone="peacock">Fit {ex.fitScore}%</StatusBadge>
                </div>
                <div className="grid grid-cols-2 gap-2 rounded border border-sand bg-sand/20 p-2.5 text-[11px]">
                  <div>
                    <strong>Stall Fee:</strong> {formatINR(ex.stallFee)}
                  </div>
                  <div>
                    <strong>Footfall:</strong> {ex.expectedFootfall}
                  </div>
                  <div className="col-span-2 flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-peacock" />
                    <span>Apply before: {formatDateShort(ex.applicationDeadline)}</span>
                  </div>
                </div>
                <p className="text-[11px] text-charcoal/80">{ex.notes}</p>
                <div className="flex items-center justify-between pt-1">
                  <StatusBadge tone={ex.status === 'Applied' ? 'peacock' : 'sand'}>
                    {ex.status}
                  </StatusBadge>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateExhibitionStatus(ex.id, 'Applied')}
                      className="vs-btn-primary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                    >
                      Mark Applied
                    </button>
                    <button
                      type="button"
                      onClick={() => updateExhibitionStatus(ex.id, 'Skipped')}
                      className="vs-btn-secondary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              </Panel>
            ))}
          </div>
        )}

        {activeTab === 'social-content' && (
          <Panel>
            <PanelHeader
              title="Social Media & Product Copy Studio"
              subtitle="Drafts captions and product descriptions grounded in actual ready stock"
            />
            <div className="p-4 space-y-4 text-xs">
              <DataOriginBanner
                mode="simulated-ai"
                detail="Simulated Gemini copy draft—review and edit before posting to Instagram or WhatsApp."
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium">Product</label>
                  <select
                    value={contentProdId}
                    onChange={(e) => setContentProdId(e.target.value)}
                    className="vs-input w-full px-3 py-2 text-xs"
                  >
                    {state.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({Math.max(0, p.stockQty - p.reservedQty)} ready)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium">Content Format</label>
                  <select
                    value={contentFormat}
                    onChange={(e) =>
                      setContentFormat(
                        e.target.value as
                          | 'Instagram Caption'
                          | 'WhatsApp Broadcast'
                          | 'Product Description'
                      )
                    }
                    className="vs-input w-full px-3 py-2 text-xs"
                  >
                    <option value="Instagram Caption">Instagram Caption</option>
                    <option value="WhatsApp Broadcast">WhatsApp Broadcast</option>
                    <option value="Product Description">Product Description</option>
                  </select>
                </div>
              </div>

              <div className="rounded-md border border-sand bg-sand/20 p-3.5 whitespace-pre-line text-xs text-charcoal">
                {generatedCopy}
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(generatedCopy);
                  setCopiedFlag(true);
                  setTimeout(() => setCopiedFlag(false), 1800);
                }}
                className="vs-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {copiedFlag ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedFlag ? 'Copied Draft' : 'Copy Draft Text'}</span>
              </button>
            </div>
          </Panel>
        )}
      </div>

      <Modal
        open={campaignModalOpen}
        onClose={() => setCampaignModalOpen(false)}
        title="Create Marketing Campaign"
        subtitle="Automatically checks ready inventory before scheduling"
      >
        <form onSubmit={handleCreateCampaign} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Campaign Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Weekend Clay Earring Showcase"
              value={cmpName}
              onChange={(e) => setCmpName(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Channel</label>
              <select
                value={cmpChannel}
                onChange={(e) => setCmpChannel(e.target.value as Campaign['channel'])}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="Instagram">Instagram</option>
                <option value="WhatsApp Broadcast">WhatsApp Broadcast</option>
                <option value="Exhibition Push">Exhibition Push</option>
                <option value="Website">Website</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Budget (₹)</label>
              <input
                type="number"
                min={0}
                value={cmpBudget}
                onChange={(e) => setCmpBudget(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium">Featured Product</label>
            <select
              value={cmpProductId}
              onChange={(e) => setCmpProductId(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({Math.max(0, p.stockQty - p.reservedQty)} available)
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCampaignModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Save for Approval
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
