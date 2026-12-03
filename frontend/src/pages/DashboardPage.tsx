import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  IndianRupee,
  MessageSquare,
  Plus,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PageHeader } from '../components/layout/AppShell';
import {
  DataOriginBanner,
  Panel,
  PanelHeader,
  StatTile,
  StatusBadge,
} from '../components/ui/Primitives';
import { formatDateCompact, formatINR } from '../utils/formatters';

export function DashboardPage() {
  const { state, metrics, updateDecisionStatus } = useBusiness();
  const navigate = useNavigate();

  const pendingDecisions = state.decisions.filter((d) => d.status === 'Pending');
  const pendingDrafts = state.whatsappDrafts.filter((w) => w.status === 'Pending Owner Review');

  const channelStats = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    state.orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        const curr = map.get(o.channel) ?? { count: 0, revenue: 0 };
        map.set(o.channel, { count: curr.count + 1, revenue: curr.revenue + o.totalAmount });
      });
    return Array.from(map.entries())
      .map(([channel, stats]) => ({ channel, ...stats }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [state.orders]);

  const dailySalesTrend = useMemo(() => {
    const map = new Map<string, number>();
    state.orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        map.set(o.orderDate, (map.get(o.orderDate) ?? 0) + o.totalAmount);
      });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);
  }, [state.orders]);

  const maxDailySale = Math.max(1, ...dailySalesTrend.map(([, val]) => val));

  const bestSellers = useMemo(
    () => [...state.products].sort((a, b) => b.unitsSoldLast30Days - a.unitsSoldLast30Days).slice(0, 4),
    [state.products]
  );

  const lowStockProducts = state.products.filter((p) => {
    const avail = p.stockQty - p.reservedQty;
    return avail > 0 && avail <= p.reorderPoint;
  });
  const outOfStockProducts = state.products.filter((p) => p.stockQty - p.reservedQty <= 0);
  const shortMaterials = state.materials.filter((m) => m.stockQty <= m.reorderPoint);
  const slowProducts = state.products.filter((p) => p.isSlowMoving);

  return (
    <div>
      <PageHeader
        title="Business Dashboard"
        description={`${state.profile.businessName} • Priority: ${state.profile.primaryPriority} & ${state.profile.secondaryPriority}`}
        primaryAction={
          <button
            type="button"
            onClick={() => navigate('/sales-orders')}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Order</span>
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <DataOriginBanner
          mode="sample"
          detail="Showing sample handmade jewellery data for Mitti & Moti Studio. Actions update shared records across all 9 portals."
        />

        {/* 1. Business Overview */}
        <section aria-labelledby="biz-overview-heading">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 id="biz-overview-heading" className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">
              Business Overview
            </h2>
            <span className="text-[11px] text-charcoal/70">
              Studio Capacity: <strong className="text-charcoal tabular-nums">{metrics.capacityUtilizationPct}%</strong> ({metrics.committedHours}/{metrics.totalWeeklyCapacityHours} hrs/wk)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <StatTile
              label="Total Sales"
              value={formatINR(metrics.totalSales)}
              hint={`${metrics.ordersReceivedCount} active orders`}
              tone="peacock"
              icon={<TrendingUp className="h-4 w-4" />}
            />
            <StatTile
              label="Total Expenses"
              value={formatINR(metrics.totalExpenses)}
              hint="Materials, wages & ops"
            />
            <StatTile
              label="Net Profit (Est.)"
              value={formatINR(metrics.netProfit)}
              hint="Accrual after COGS & ops"
              tone="peacock"
            />
            <StatTile
              label="Available Cash"
              value={formatINR(metrics.availableCash)}
              hint={`Excludes ${formatINR(metrics.pendingSettlements)} settling`}
              tone={metrics.availableCash < state.profile.cashReserveTarget ? 'terracotta' : 'peacock'}
              icon={<IndianRupee className="h-4 w-4" />}
            />
            <StatTile
              label="Customer Receivables"
              value={formatINR(metrics.customerReceivables)}
              hint="Unpaid order balances"
              tone={metrics.customerReceivables > 0 ? 'terracotta' : 'neutral'}
            />
            <StatTile
              label="Vendor Payments Due"
              value={formatINR(metrics.vendorPaymentsDue)}
              hint="Confirmed unpaid POs"
            />
          </div>
        </section>

        {/* 2. Pending Actions & Overlooked Decisions + WhatsApp Drafts */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel className="lg:col-span-7">
            <PanelHeader
              title={`Pending Actions & Decisions (${pendingDecisions.length})`}
              subtitle="Overlooked approvals, overdue balances, and production deadlines needing owner sign-off"
              action={
                <button
                  type="button"
                  onClick={() => navigate('/vyapar-saathi-ai')}
                  className="text-xs font-medium text-peacock hover:underline cursor-pointer"
                >
                  Open Decision Hub →
                </button>
              }
            />
            <div className="divide-y divide-sand">
              {pendingDrafts.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-terracotta/10 px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                    <div>
                      <div className="text-xs font-semibold text-charcoal">
                        {pendingDrafts.length} WhatsApp Enquiries Awaiting Owner Approval
                      </div>
                      <p className="mt-0.5 text-[11px] text-charcoal/75">
                        AI extracted order drafts from {pendingDrafts.map((d) => d.customerName).join(', ')} (Simulated Meta Cloud API)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/sales-orders')}
                    className="vs-btn-primary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                  >
                    Review Drafts
                  </button>
                </div>
              )}

              {pendingDecisions.slice(0, 5).map((decision) => (
                <div key={decision.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge tone={decision.urgency === 'High' ? 'terracotta' : 'sand'}>
                          {decision.category}
                        </StatusBadge>
                        <span className="inline-flex items-center gap-1 text-[11px] text-charcoal/70">
                          <Clock className="h-3 w-3" /> Due {formatDateCompact(decision.deadline)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-xs font-semibold text-charcoal">
                        {decision.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-charcoal/75">
                        {decision.whyItMatters}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateDecisionStatus(decision.id, 'Approved')}
                        className="vs-btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                      >
                        <Check className="h-3 w-3" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDecisionStatus(decision.id, 'Postponed')}
                        className="vs-btn-secondary px-2 py-1 text-[11px] font-medium cursor-pointer"
                      >
                        Postpone
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(decision.linkedRoute)}
                        className="rounded border border-sand px-2 py-1 text-[11px] font-medium text-peacock hover:bg-sand/30 cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {pendingDecisions.length === 0 && (
                <div className="px-4 py-6 text-center text-xs text-charcoal/70">
                  All tracked decisions are resolved or postponed.
                </div>
              )}
            </div>
          </Panel>

          {/* 3. Vyapar Saathi Insights */}
          <Panel className="lg:col-span-5">
            <PanelHeader
              title="Vyapar Saathi Insights"
              subtitle="Owner-aware guidance factoring cash, studio hours, and stock"
              action={
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-terracotta">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Decision Layer
                </span>
              }
            />
            <div className="divide-y divide-sand">
              {state.insights.map((ins) => (
                <div key={ins.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="outline">{ins.category}</StatusBadge>
                    <span className="text-[10px] font-medium text-peacock">
                      {ins.ownerConstraintTag}
                    </span>
                  </div>
                  <h3 className="text-xs font-semibold text-charcoal">{ins.title}</h3>
                  <p className="text-[11px] text-charcoal/80">
                    <strong className="text-charcoal">What happened:</strong> {ins.whatHappened}
                  </p>
                  <p className="text-[11px] text-charcoal/80">
                    <strong className="text-charcoal">Why it matters:</strong> {ins.whyItMatters}
                  </p>
                  <p className="text-[11px] text-charcoal/75">
                    <strong className="text-charcoal">Data:</strong> {ins.supportingInfo}
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded border border-sand bg-sand/25 px-2.5 py-1.5 text-[11px]">
                    <span>
                      <strong className="text-peacock">Next step:</strong> {ins.suggestedNextStep}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(ins.linkedRoute)}
                      className="shrink-0 font-semibold text-peacock hover:underline cursor-pointer"
                    >
                      Act →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* 4. Sales Overview & Inventory Overview */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Panel className="lg:col-span-7">
            <PanelHeader
              title="Sales Overview"
              subtitle={`${metrics.ordersReceivedCount} total orders • ${metrics.ordersCompletedCount} completed • ${metrics.pendingOrdersCount} in progress`}
              action={
                <button
                  type="button"
                  onClick={() => navigate('/sales-orders')}
                  className="text-xs font-medium text-peacock hover:underline cursor-pointer"
                >
                  View All Orders →
                </button>
              }
            />
            <div className="p-4 space-y-4">
              {/* Real data sales trend bar strip */}
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-charcoal">Recent Order Value by Date</span>
                  <span className="text-[11px] text-charcoal/70 tabular-nums">
                    Avg Order: {formatINR(Math.round(metrics.totalSales / Math.max(1, metrics.ordersReceivedCount)))}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2 items-end h-24 rounded-md border border-sand bg-sand/20 p-3">
                  {dailySalesTrend.map(([date, amount]) => {
                    const heightPct = Math.max(14, Math.round((amount / maxDailySale) * 100));
                    return (
                      <div key={date} className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="text-[10px] font-medium text-charcoal tabular-nums">
                          {formatINR(amount)}
                        </span>
                        <div
                          className="w-full max-w-8 rounded-t bg-peacock transition-all"
                          style={{ height: `${heightPct}%` }}
                          title={`${date}: ${formatINR(amount)}`}
                        />
                        <span className="text-[10px] text-charcoal/70">{formatDateCompact(date)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Best-selling products */}
                <div className="rounded-md border border-sand p-3">
                  <div className="mb-2 text-xs font-semibold text-charcoal">
                    Best-Selling Products (30d)
                  </div>
                  <div className="space-y-2">
                    {bestSellers.map((prod) => (
                      <div key={prod.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-charcoal/85">{prod.name}</span>
                        <span className="shrink-0 font-semibold text-peacock tabular-nums">
                          {prod.unitsSoldLast30Days} sold
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sales by channel */}
                <div className="rounded-md border border-sand p-3">
                  <div className="mb-2 text-xs font-semibold text-charcoal">Sales by Channel</div>
                  <div className="space-y-2">
                    {channelStats.map((ch) => (
                      <div key={ch.channel} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-charcoal/85">
                          {ch.channel}{' '}
                          <span className="text-[11px] text-charcoal/60">({ch.count})</span>
                        </span>
                        <span className="font-semibold text-charcoal tabular-nums">
                          {formatINR(ch.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Panel>

          {/* 5. Inventory Overview & Upcoming Activities */}
          <div className="space-y-5 lg:col-span-5">
            <Panel>
              <PanelHeader
                title="Inventory Overview"
                subtitle="Stock alerts factoring reserved orders & raw materials"
                action={
                  <button
                    type="button"
                    onClick={() => navigate('/products-inventory')}
                    className="text-xs font-medium text-peacock hover:underline cursor-pointer"
                  >
                    Manage Stock →
                  </button>
                }
              />
              <div className="p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded border border-sand bg-sand/25 p-2.5">
                    <div className="text-[11px] text-charcoal/70">Low-Stock Products</div>
                    <div className="mt-0.5 text-base font-semibold text-charcoal tabular-nums">
                      {lowStockProducts.length}
                    </div>
                    <div className="mt-1 truncate text-[10px] text-charcoal/75">
                      {lowStockProducts.map((p) => p.name.split(' ')[0]).join(', ') || 'None'}
                    </div>
                  </div>
                  <div className="rounded border border-terracotta/60 bg-terracotta/10 p-2.5">
                    <div className="text-[11px] text-charcoal/70">0 Available Stock</div>
                    <div className="mt-0.5 text-base font-semibold text-charcoal tabular-nums">
                      {outOfStockProducts.length}
                    </div>
                    <div className="mt-1 truncate text-[10px] text-charcoal/80">
                      {outOfStockProducts.map((p) => p.name).join(', ') || 'None'}
                    </div>
                  </div>
                </div>

                <div className="rounded border border-sand p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-charcoal">
                      <AlertTriangle className="h-3.5 w-3.5 text-terracotta" />
                      Raw Material Shortages ({shortMaterials.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/vendors-procurement')}
                      className="text-[11px] font-medium text-peacock hover:underline cursor-pointer"
                    >
                      Reorder →
                    </button>
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {shortMaterials.slice(0, 4).map((m) => (
                      <li key={m.id} className="flex justify-between text-[11px] text-charcoal/80">
                        <span className="truncate">{m.name}</span>
                        <span className="shrink-0 font-medium tabular-nums">
                          {m.stockQty} / {m.reorderPoint} {m.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between rounded border border-sand bg-sand/20 px-3 py-2">
                  <div>
                    <span className="font-semibold text-charcoal">Slow-Moving Stock: </span>
                    <span className="text-charcoal/80">
                      {slowProducts.map((p) => `${p.name} (${p.stockQty} units)`).join(', ')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/marketing-growth')}
                    className="shrink-0 text-[11px] font-semibold text-peacock hover:underline cursor-pointer"
                  >
                    Promote →
                  </button>
                </div>
              </div>
            </Panel>

            <Panel>
              <PanelHeader
                title="Upcoming Activities"
                subtitle="Deliveries, production deadlines, exhibitions & campaigns"
              />
              <div className="divide-y divide-sand">
                {state.activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="h-3.5 w-3.5 shrink-0 text-peacock" />
                        <span className="truncate font-medium text-charcoal">{act.title}</span>
                      </div>
                      <p className="mt-0.5 truncate pl-5 text-[11px] text-charcoal/70">
                        {act.detail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(act.linkedRoute)}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-sand px-2 py-1 text-[11px] font-medium text-charcoal hover:bg-sand/30 cursor-pointer"
                    >
                      <span>{formatDateCompact(act.date)}</span>
                      <ArrowRight className="h-3 w-3 text-peacock" />
                    </button>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
