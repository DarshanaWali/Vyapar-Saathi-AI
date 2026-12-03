import React, { useMemo, useState } from 'react';
import { Check, MessageSquare, Plus, Search, X } from 'lucide-react';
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
import { OrderStatus, PaymentMethod, SalesChannel } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type SalesTab = 'orders' | 'sales-records' | 'payment-details';

const CHANNELS: SalesChannel[] = [
  'WhatsApp',
  'Instagram',
  'Direct Sales',
  'Phone',
  'Exhibitions & Stalls',
  'Website',
  'Other',
];

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Paytm'];

const ORDER_STATUSES: OrderStatus[] = [
  'Draft',
  'Awaiting Confirmation',
  'Confirmed',
  'In Production',
  'Ready',
  'Delivered',
  'Cancelled',
];

export function SalesOrdersPage() {
  const {
    state,
    createOrder,
    updateOrderStatus,
    recordPayment,
    approveWhatsAppDraft,
    dismissWhatsAppDraft,
  } = useBusiness();

  const [activeTab, setActiveTab] = useState<SalesTab>('orders');
  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  // Order creation form state
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(state.customers[0]?.id ?? '');
  const [walkInLabel, setWalkInLabel] = useState('Exhibition Stall Walk-in');
  const [channel, setChannel] = useState<SalesChannel>('WhatsApp');
  const [productId, setProductId] = useState(state.products[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [customisation, setCustomisation] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'Delivery' | 'Pickup' | 'Exhibition Stall'>('Delivery');
  const [deadlineDate, setDeadlineDate] = useState('2026-12-09');
  const [initialStatus, setInitialStatus] = useState<OrderStatus>('Confirmed');
  const [paidNow, setPaidNow] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');

  const pendingDrafts = state.whatsappDrafts.filter((w) => w.status === 'Pending Owner Review');

  const tabs: TabItem<SalesTab>[] = [
    { id: 'orders', label: 'Orders', count: state.orders.length },
    { id: 'sales-records', label: 'Sales Records' },
    { id: 'payment-details', label: 'Payment Details', count: state.payments.length },
  ];

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (channelFilter !== 'All' && o.channel !== channelFilter) return false;
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerLabel.toLowerCase().includes(q) ||
        o.items.some((i) => i.productName.toLowerCase().includes(q))
      );
    });
  }, [state.orders, search, channelFilter, statusFilter]);

  const selectedProd = state.products.find((p) => p.id === productId) ?? state.products[0];
  const orderPreviewTotal = (selectedProd?.sellingPrice ?? 0) * Math.max(1, quantity);

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProd) return;
    const customer = state.customers.find((c) => c.id === selectedCustomerId);
    const label = isWalkIn
      ? walkInLabel.trim() || 'Exhibition / Walk-in Visitor'
      : customer?.name ?? 'Customer';

    createOrder({
      customerId: isWalkIn ? undefined : customer?.id,
      customerLabel: label,
      isAnonymousWalkIn: isWalkIn,
      channel,
      items: [
        {
          productId: selectedProd.id,
          productName: selectedProd.name,
          quantity: Math.max(1, quantity),
          unitPrice: selectedProd.sellingPrice,
          customisationNote: customisation.trim() || undefined,
        },
      ],
      customisationSummary: customisation.trim() || undefined,
      fulfillmentType,
      deadlineDate,
      status: initialStatus,
      paidAmount: Number(paidNow) || 0,
      paymentMethod: Number(paidNow) > 0 ? paymentMethod : undefined,
    });

    setCustomisation('');
    setPaidNow('');
    setQuantity(1);
    setNewOrderOpen(false);
  };

  const salesByChannel = useMemo(() => {
    const map = new Map<SalesChannel, { orders: number; total: number; collected: number }>();
    CHANNELS.forEach((c) => map.set(c, { orders: 0, total: 0, collected: 0 }));
    state.orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        const curr = map.get(o.channel)!;
        map.set(o.channel, {
          orders: curr.orders + 1,
          total: curr.total + o.totalAmount,
          collected: curr.collected + o.paidAmount,
        });
      });
    return Array.from(map.entries());
  }, [state.orders]);

  return (
    <div>
      <PageHeader
        title="Sales & Orders"
        description="Unified order pipeline, customisation tracking, exhibition walk-in sales, and WhatsApp draft review"
        primaryAction={
          <button
            type="button"
            onClick={() => setNewOrderOpen(true)}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Order
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'orders' && (
          <div className="space-y-5">
            {/* WhatsApp Draft Inbox (Simulated Meta WhatsApp Cloud API) */}
            <Panel>
              <PanelHeader
                title={`WhatsApp Enquiry & Draft Inbox (${pendingDrafts.length} pending)`}
                subtitle="AI-extracted orders & customisations stay as drafts until the owner reviews and approves"
                action={<StatusBadge tone="terracotta">Simulated Meta Cloud API</StatusBadge>}
              />
              <div className="p-4 space-y-3">
                <DataOriginBanner
                  mode="simulated-wa"
                  detail="Live Meta WhatsApp credentials are not configured; incoming enquiries and outgoing confirmations run in owner-approved simulation."
                />
                {pendingDrafts.length === 0 ? (
                  <p className="py-2 text-xs text-charcoal/70">
                    All WhatsApp enquiry drafts have been reviewed.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {pendingDrafts.map((draft) => (
                      <div
                        key={draft.id}
                        className="rounded-md border border-sand bg-sand/20 p-3.5 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-semibold text-charcoal">
                            <MessageSquare className="h-3.5 w-3.5 text-peacock" />
                            <span>{draft.customerName}</span>
                            <span className="text-[11px] font-normal text-charcoal/70">
                              {draft.customerPhone}
                            </span>
                          </div>
                          <StatusBadge tone="outline">{draft.extractedIntent}</StatusBadge>
                        </div>
                        <p className="rounded border border-sand bg-ivory p-2 text-[11px] italic text-charcoal/85">
                          “{draft.rawMessage}”
                        </p>
                        <div className="space-y-1 text-[11px]">
                          <div>
                            <strong>Extracted Draft:</strong>{' '}
                            {draft.draftOrderItems
                              .map((i) => `${i.quantity}x ${i.productName}`)
                              .join(', ')}{' '}
                            • Due {formatDateShort(draft.draftDeadline)}
                          </div>
                          <div>
                            <strong>Customisation:</strong> {draft.draftCustomisationNote}
                          </div>
                          <div className="rounded border border-sand bg-sand/30 p-2">
                            <strong>Suggested Outgoing Reply:</strong> {draft.suggestedReply}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => approveWhatsAppDraft(draft.id, true)}
                            className="vs-btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                            Approve Order & Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => approveWhatsAppDraft(draft.id, false)}
                            className="vs-btn-secondary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                          >
                            Save as Awaiting Confirmation
                          </button>
                          <button
                            type="button"
                            onClick={() => dismissWhatsAppDraft(draft.id)}
                            className="inline-flex items-center gap-1 rounded border border-sand px-2 py-1 text-[11px] text-charcoal/75 hover:bg-sand/30 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                            Dismiss
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Panel>

            {/* Orders Table */}
            <Panel>
              <PanelHeader
                title="All Orders"
                subtitle="Confirming an order automatically reserves product inventory"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-charcoal/60" />
                      <input
                        type="text"
                        placeholder="Search order, customer, item..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="vs-input pl-8 pr-3 py-1.5 text-xs w-48"
                      />
                    </div>
                    <select
                      value={channelFilter}
                      onChange={(e) => setChannelFilter(e.target.value)}
                      className="vs-input px-2.5 py-1.5 text-xs"
                    >
                      <option value="All">All Channels</option>
                      {CHANNELS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="vs-input px-2.5 py-1.5 text-xs"
                    >
                      <option value="All">All Statuses</option>
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Order</th>
                      <th className="px-4 py-2.5">Customer / Walk-in</th>
                      <th className="px-4 py-2.5">Items & Customisation</th>
                      <th className="px-4 py-2.5">Channel</th>
                      <th className="px-4 py-2.5">Deadline</th>
                      <th className="px-4 py-2.5 text-right">Total / Paid</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {filteredOrders.map((order) => {
                      const due = order.totalAmount - order.paidAmount;
                      return (
                        <tr key={order.id} className="hover:bg-sand/15 align-top">
                          <td className="px-4 py-3 font-semibold text-peacock whitespace-nowrap">
                            {order.orderNumber}
                            <div className="text-[10px] font-normal text-charcoal/70">
                              {order.fulfillmentType}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-charcoal">{order.customerLabel}</div>
                            {order.isAnonymousWalkIn && (
                              <StatusBadge tone="outline" className="mt-1">
                                No Profile Needed
                              </StatusBadge>
                            )}
                          </td>
                          <td className="px-4 py-3 max-w-xs">
                            <div className="space-y-0.5">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="text-charcoal">
                                  {item.quantity}x {item.productName}
                                </div>
                              ))}
                            </div>
                            {order.customisationSummary && (
                              <p className="mt-1 text-[11px] text-terracotta font-medium">
                                Custom: {order.customisationSummary}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <StatusBadge tone="sand">{order.channel}</StatusBadge>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {formatDateShort(order.deadlineDate)}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                            <div className="font-semibold text-charcoal">
                              {formatINR(order.totalAmount)}
                            </div>
                            <div className="text-[11px] text-charcoal/70">
                              Paid {formatINR(order.paidAmount)}
                              {due > 0 && (
                                <span className="ml-1 font-semibold text-terracotta">
                                  (Due {formatINR(due)})
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value as OrderStatus)
                              }
                              className="vs-input px-2 py-1 text-[11px] font-medium"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'sales-records' && (
          <Panel>
            <PanelHeader
              title="Sales Records by Channel"
              subtitle="Sales channels are tracked independently from payment methods (Cash, UPI, Bank, Card, Paytm)"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Sales Channel</th>
                    <th className="px-4 py-2.5 text-right">Orders</th>
                    <th className="px-4 py-2.5 text-right">Order Value</th>
                    <th className="px-4 py-2.5 text-right">Collected</th>
                    <th className="px-4 py-2.5 text-right">Pending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {salesByChannel.map(([ch, stats]) => (
                    <tr key={ch} className="hover:bg-sand/15">
                      <td className="px-4 py-2.5 font-medium text-charcoal">{ch}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{stats.orders}</td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                        {formatINR(stats.total)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-peacock tabular-nums">
                        {formatINR(stats.collected)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatINR(Math.max(0, stats.total - stats.collected))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === 'payment-details' && (
          <Panel>
            <PanelHeader
              title="Order Payment Details"
              subtitle="Quick-collect remaining balances across active orders"
            />
            <div className="divide-y divide-sand">
              {state.orders
                .filter((o) => o.status !== 'Cancelled')
                .map((o) => {
                  const balance = Math.max(0, o.totalAmount - o.paidAmount);
                  return (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-peacock">{o.orderNumber}</span>
                        <span className="mx-2 text-charcoal/50">•</span>
                        <span className="font-medium text-charcoal">{o.customerLabel}</span>
                        <span className="ml-2 text-[11px] text-charcoal/70">
                          Channel: {o.channel} | Method: {o.paymentMethod ?? 'Not paid yet'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span>Total: {formatINR(o.totalAmount)}</span>
                        <span className="text-peacock">Paid: {formatINR(o.paidAmount)}</span>
                        {balance > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              recordPayment({
                                orderId: o.id,
                                amount: balance,
                                method: o.paymentMethod ?? 'UPI',
                                type: 'Payment',
                              })
                            }
                            className="vs-btn-primary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                          >
                            Collect {formatINR(balance)} (UPI)
                          </button>
                        ) : (
                          <StatusBadge tone="peacock">Fully Paid</StatusBadge>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </Panel>
        )}
      </div>

      {/* Create Order Modal */}
      <Modal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        title="Create New Order"
        subtitle="Supports both saved customer profiles and anonymous exhibition / walk-in sales"
      >
        <form onSubmit={handleCreateOrder} className="space-y-3.5 text-xs">
          <div className="vs-surface-tinted flex items-center justify-between p-2.5">
            <div>
              <div className="font-semibold text-charcoal">Walk-in / Exhibition Sale</div>
              <div className="text-[11px] text-charcoal/75">
                Skip requiring a customer profile for stall or walk-in purchases
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsWalkIn((v) => !v)}
              className={`rounded border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                isWalkIn
                  ? 'bg-peacock text-ivory border-peacock'
                  : 'bg-ivory text-charcoal border-sand'
              }`}
            >
              {isWalkIn ? 'Walk-in Mode ON' : 'Saved Customer'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {isWalkIn ? (
              <div>
                <label className="mb-1 block font-medium">Walk-in / Stall Label</label>
                <input
                  type="text"
                  value={walkInLabel}
                  onChange={(e) => setWalkInLabel(e.target.value)}
                  className="vs-input w-full px-3 py-2 text-xs"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block font-medium">Customer</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="vs-input w-full px-3 py-2 text-xs"
                >
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block font-medium">Sales Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as SalesChannel)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block font-medium">Product</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {state.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatINR(p.sellingPrice)} (Avail: {Math.max(0, p.stockQty - p.reservedQty)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Quantity</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium">Customisation Request (Optional)</label>
            <input
              type="text"
              placeholder="e.g., Engraved initial 'M', custom bracelet length 6.5 in, gift note"
              value={customisation}
              onChange={(e) => setCustomisation(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-medium">Fulfillment</label>
              <select
                value={fulfillmentType}
                onChange={(e) =>
                  setFulfillmentType(e.target.value as 'Delivery' | 'Pickup' | 'Exhibition Stall')
                }
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="Delivery">Delivery</option>
                <option value="Pickup">Studio Pickup</option>
                <option value="Exhibition Stall">Exhibition Stall</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Order Deadline</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Initial Status</label>
              <select
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value as OrderStatus)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="Confirmed">Confirmed (Reserves Stock)</option>
                <option value="Awaiting Confirmation">Awaiting Confirmation</option>
                <option value="Delivered">Delivered (Instant Stall Sale)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium">
                Advance / Payment Received (Total: {formatINR(orderPreviewTotal)})
              </label>
              <input
                type="number"
                min={0}
                max={orderPreviewTotal}
                placeholder="0"
                value={paidNow}
                onChange={(e) => setPaidNow(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Payment Method (Separate from Channel)</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-sand pt-3">
            <button
              type="button"
              onClick={() => setNewOrderOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Create Order ({formatINR(orderPreviewTotal)})
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
