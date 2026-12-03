import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Wallet } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PageHeader } from '../components/layout/AppShell';
import {
  Modal,
  Panel,
  PanelHeader,
  SectionTabs,
  StatTile,
  StatusBadge,
  TabItem,
} from '../components/ui/Primitives';
import { ExpenseRecord, PaymentMethod, PaymentRecord } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type FinanceTab = 'transactions' | 'expenses' | 'cashflow' | 'dues' | 'profitability';

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Paytm'];

export function FinancePage() {
  const { state, metrics, addExpense, recordPayment, settlePendingPayment, payPurchaseOrder } =
    useBusiness();
  const [activeTab, setActiveTab] = useState<FinanceTab>('transactions');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [paymentModalOrderId, setPaymentModalOrderId] = useState<string | null>(null);

  // Expense Form State
  const [expCategory, setExpCategory] = useState<ExpenseRecord['category']>('Raw Materials');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expMethod, setExpMethod] = useState<PaymentMethod>('UPI');

  // Payment Form State
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payType, setPayType] = useState<PaymentRecord['type']>('Payment');
  const [payRef, setPayRef] = useState('');

  const tabs: TabItem<FinanceTab>[] = [
    { id: 'transactions', label: 'Transactions & Settlements', count: state.payments.length },
    { id: 'expenses', label: 'Expenses', count: state.expenses.length },
    { id: 'cashflow', label: 'Cash Flow' },
    {
      id: 'dues',
      label: 'Dues & Receivables',
      count:
        state.orders.filter((o) => o.status !== 'Cancelled' && o.totalAmount > o.paidAmount).length +
        state.purchaseOrders.filter((p) => p.paymentStatus === 'Unpaid' && p.status !== 'Quotation Awaiting Approval').length,
    },
    { id: 'profitability', label: 'Profitability' },
  ];

  const filteredPayments = useMemo(
    () =>
      methodFilter === 'All'
        ? state.payments
        : state.payments.filter((p) => p.method === methodFilter),
    [state.payments, methodFilter]
  );

  const unpaidCustomerOrders = state.orders.filter(
    (o) => o.status !== 'Cancelled' && o.totalAmount - o.paidAmount > 0
  );

  const unpaidPurchaseOrders = state.purchaseOrders.filter(
    (po) => po.paymentStatus === 'Unpaid' && po.status !== 'Quotation Awaiting Approval'
  );

  const expensesByCategory = useMemo(() => {
    const map = new Map<string, number>();
    state.expenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [state.expenses]);

  const methodBreakdown = useMemo(() => {
    const map = new Map<PaymentMethod, number>();
    PAYMENT_METHODS.forEach((m) => map.set(m, 0));
    state.payments.forEach((p) => {
      const sign = p.type === 'Refund' ? -1 : 1;
      map.set(p.method, (map.get(p.method) ?? 0) + sign * p.amount);
    });
    return Array.from(map.entries());
  }, [state.payments]);

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(expAmount);
    if (!expDesc.trim() || !numeric || numeric <= 0) return;
    addExpense({
      date: '2026-12-03',
      category: expCategory,
      description: expDesc.trim(),
      amount: numeric,
      paymentMethod: expMethod,
      status: 'Paid',
    });
    setExpDesc('');
    setExpAmount('');
    setExpenseModalOpen(false);
  };

  const openPaymentModal = (orderId: string, defaultDue: number) => {
    setPaymentModalOrderId(orderId);
    setPayAmount(String(defaultDue));
    setPayType('Payment');
    setPayMethod('UPI');
    setPayRef('');
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrderId) return;
    const amt = Number(payAmount);
    if (!amt || amt <= 0) return;
    recordPayment({
      orderId: paymentModalOrderId,
      amount: amt,
      method: payMethod,
      type: payType,
      reference: payRef.trim() || undefined,
    });
    setPaymentModalOrderId(null);
  };

  return (
    <div>
      <PageHeader
        title="Finance"
        description="Settlements, expenses, receivables, supplier dues, and profit vs available cash"
        primaryAction={
          <button
            type="button"
            onClick={() => setExpenseModalOpen(true)}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Record Expense
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile
            label="Available Cash (Liquid)"
            value={formatINR(metrics.availableCash)}
            hint="Settled cash, UPI & bank"
            tone="peacock"
            icon={<Wallet className="h-4 w-4" />}
          />
          <StatTile
            label="Net Profit (Accrual)"
            value={formatINR(metrics.netProfit)}
            hint="Distinct from cash in hand"
            tone="peacock"
          />
          <StatTile
            label="Customer Receivables"
            value={formatINR(metrics.customerReceivables)}
            hint={`${unpaidCustomerOrders.length} orders with balance`}
            tone={metrics.customerReceivables > 0 ? 'terracotta' : 'neutral'}
          />
          <StatTile
            label="Pending Settlements"
            value={formatINR(metrics.pendingSettlements)}
            hint="Paytm & Card clearing"
          />
        </div>

        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'transactions' && (
          <Panel>
            <PanelHeader
              title="Transactions & Settlements"
              subtitle="Supports Cash, UPI, Bank Transfer, Cards, and Paytm (Demo settlement toggle)"
              action={
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="vs-input px-2.5 py-1.5 text-xs"
                >
                  <option value="All">All Payment Methods</option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold text-charcoal">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Order</th>
                    <th className="px-4 py-2.5">Customer</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5">Settlement</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {filteredPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-sand/15">
                      <td className="px-4 py-2.5 whitespace-nowrap">{formatDateShort(pay.date)}</td>
                      <td className="px-4 py-2.5 font-medium text-peacock">{pay.orderNumber}</td>
                      <td className="px-4 py-2.5">{pay.customerLabel}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge tone={pay.type === 'Refund' ? 'terracotta' : 'outline'}>
                          {pay.type}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-2.5">{pay.method}</td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                        {pay.type === 'Refund' ? `-${formatINR(pay.amount)}` : formatINR(pay.amount)}
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge
                          tone={pay.settlementStatus === 'Settled' ? 'peacock' : 'terracotta'}
                        >
                          {pay.settlementStatus}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {pay.settlementStatus === 'Pending Settlement' ? (
                          <button
                            type="button"
                            onClick={() => settlePendingPayment(pay.id)}
                            className="vs-btn-secondary px-2 py-1 text-[11px] font-medium cursor-pointer"
                          >
                            Mark Settled
                          </button>
                        ) : (
                          <span className="text-[11px] text-charcoal/60">
                            {pay.reference ?? 'Cleared'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {activeTab === 'expenses' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel className="lg:col-span-8">
              <PanelHeader
                title="Recorded Expenses"
                subtitle={`Total recorded expenses: ${formatINR(metrics.totalExpenses)}`}
              />
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Category</th>
                      <th className="px-4 py-2.5">Description</th>
                      <th className="px-4 py-2.5">Method</th>
                      <th className="px-4 py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {state.expenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-sand/15">
                        <td className="px-4 py-2.5 whitespace-nowrap">{formatDateShort(exp.date)}</td>
                        <td className="px-4 py-2.5">
                          <StatusBadge tone="sand">{exp.category}</StatusBadge>
                        </td>
                        <td className="px-4 py-2.5">{exp.description}</td>
                        <td className="px-4 py-2.5">{exp.paymentMethod}</td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                          {formatINR(exp.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel className="lg:col-span-4">
              <PanelHeader title="Expense Categories" subtitle="Distribution across studio operations" />
              <div className="p-4 space-y-3">
                {expensesByCategory.map(([cat, amt]) => {
                  const pct = Math.round((amt / Math.max(1, metrics.totalExpenses)) * 100);
                  return (
                    <div key={cat} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-medium text-charcoal">{cat}</span>
                        <span className="tabular-nums text-charcoal/80">
                          {formatINR(amt)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded bg-sand/50">
                        <div
                          className="h-1.5 rounded bg-peacock"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'cashflow' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel className="lg:col-span-7">
              <PanelHeader
                title="Profit vs Available Cash Bridge"
                subtitle="Why accrual profit differs from money actually available in your bank & wallet"
              />
              <div className="p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-sand pb-2">
                  <span>Opening Cash Balance (Nov Start)</span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(state.openingCashBalance)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-sand pb-2">
                  <span>+ Settled Customer Inflows (Cash, UPI, Bank, Cleared Paytm/Card)</span>
                  <span className="font-semibold text-peacock tabular-nums">
                    +{formatINR(metrics.settledCashInflows)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-sand pb-2">
                  <span>− Paid Operating & Material Expenses</span>
                  <span className="font-semibold text-terracotta tabular-nums">
                    −{formatINR(metrics.totalExpenses)}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded bg-sand/30 px-3 py-2.5 font-semibold">
                  <span>= Available Liquid Cash</span>
                  <span className="text-sm text-peacock tabular-nums">
                    {formatINR(metrics.availableCash)}
                  </span>
                </div>

                <div className="mt-3 rounded border border-sand p-3 space-y-1.5 bg-sand/15">
                  <div className="font-semibold text-charcoal">Cash Not Yet in Bank / Locked Capital</div>
                  <div className="flex justify-between text-[11px]">
                    <span>Paytm / Card Settlements in Transit</span>
                    <span className="font-medium tabular-nums">{formatINR(metrics.pendingSettlements)}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Unpaid Customer Receivables</span>
                    <span className="font-medium tabular-nums">{formatINR(metrics.customerReceivables)}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Upcoming Confirmed Vendor Dues</span>
                    <span className="font-medium tabular-nums">{formatINR(metrics.vendorPaymentsDue)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] pt-1 border-t border-sand">
                    <span>Accrual Net Profit (Sales − Product COGS − OpEx)</span>
                    <span className="font-semibold text-peacock tabular-nums">
                      {formatINR(metrics.netProfit)}
                    </span>
                  </div>
                </div>
              </div>
            </Panel>

            <Panel className="lg:col-span-5">
              <PanelHeader
                title="Collections by Payment Method"
                subtitle="Net receipts across supported channels"
              />
              <div className="p-4 space-y-3 text-xs">
                {methodBreakdown.map(([method, amt]) => (
                  <div
                    key={method}
                    className="flex items-center justify-between rounded border border-sand px-3 py-2"
                  >
                    <span className="font-medium text-charcoal">{method}</span>
                    <span className="font-semibold tabular-nums text-peacock">
                      {formatINR(amt)}
                    </span>
                  </div>
                ))}
                <p className="text-[11px] text-charcoal/70">
                  Paytm settlement sync is simulated in Phase 1; live settlement webhooks connect via Spring Boot in Phase 2.
                </p>
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'dues' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Panel>
              <PanelHeader
                title="Customer Outstanding Balances"
                subtitle={`Total receivable: ${formatINR(metrics.customerReceivables)}`}
              />
              <div className="divide-y divide-sand">
                {unpaidCustomerOrders.map((ord) => {
                  const balance = ord.totalAmount - ord.paidAmount;
                  return (
                    <div key={ord.id} className="flex items-center justify-between gap-3 p-4 text-xs">
                      <div>
                        <div className="font-semibold text-charcoal">
                          {ord.customerLabel}{' '}
                          <span className="text-peacock">({ord.orderNumber})</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-charcoal/75">
                          Total {formatINR(ord.totalAmount)} • Paid {formatINR(ord.paidAmount)} • Due{' '}
                          <strong className="text-charcoal">{formatINR(balance)}</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openPaymentModal(ord.id, balance)}
                        className="vs-btn-primary shrink-0 px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                      >
                        Record Payment
                      </button>
                    </div>
                  );
                })}
                {unpaidCustomerOrders.length === 0 && (
                  <div className="p-6 text-center text-xs text-charcoal/70">
                    No outstanding customer dues.
                  </div>
                )}
              </div>
            </Panel>

            <Panel>
              <PanelHeader
                title="Supplier Dues & Unpaid Purchase Orders"
                subtitle={`Confirmed payables due: ${formatINR(metrics.vendorPaymentsDue)}`}
              />
              <div className="divide-y divide-sand">
                {unpaidPurchaseOrders.map((po) => (
                  <div key={po.id} className="flex items-center justify-between gap-3 p-4 text-xs">
                    <div>
                      <div className="font-semibold text-charcoal">
                        {po.vendorName} <span className="text-peacock">({po.poNumber})</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-charcoal/75">
                        {po.materialName} ({po.quantity} {po.unit}) • Due{' '}
                        <strong className="text-charcoal">{formatINR(po.totalCost)}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => payPurchaseOrder(po.id, 'Bank Transfer')}
                      className="vs-btn-secondary shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-peacock" />
                      Mark Paid (NEFT)
                    </button>
                  </div>
                ))}
                {unpaidPurchaseOrders.length === 0 && (
                  <div className="p-6 text-center text-xs text-charcoal/70">
                    All approved supplier bills are settled.
                  </div>
                )}
              </div>
            </Panel>
          </div>
        )}

        {activeTab === 'profitability' && (
          <Panel>
            <PanelHeader
              title="Product & Studio Profitability Analysis"
              subtitle="Unit economics factoring material, artisan labour, packaging, and studio hours"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5 text-right">Selling Price</th>
                    <th className="px-4 py-2.5 text-right">Est. Total Cost</th>
                    <th className="px-4 py-2.5 text-right">Net Profit / Unit</th>
                    <th className="px-4 py-2.5 text-right">Net Margin</th>
                    <th className="px-4 py-2.5 text-right">Profit / Studio Hr</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {state.products.map((p) => {
                    const totalCost =
                      (p.estimatedUnitCost ?? 0) +
                      (p.laborCostPerUnit ?? 0) +
                      (p.packagingCostPerUnit ?? 0);
                    const profit = p.sellingPrice - totalCost;
                    const margin = Math.round((profit / p.sellingPrice) * 100);
                    const perHour = Math.round((profit / Math.max(1, p.productionTimeMins)) * 60);
                    return (
                      <tr key={p.id} className="hover:bg-sand/15">
                        <td className="px-4 py-2.5 font-medium text-charcoal">{p.name}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {formatINR(p.sellingPrice)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-charcoal/80">
                          {formatINR(totalCost)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-peacock tabular-nums">
                          {formatINR(profit)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{margin}%</td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                          {formatINR(perHour)}/hr
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </div>

      {/* Add Expense Modal */}
      <Modal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title="Record Studio Expense"
        subtitle="Automatically updates cash flow and expense category totals"
      >
        <form onSubmit={handleSaveExpense} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Category</label>
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as ExpenseRecord['category'])}
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {[
                'Raw Materials',
                'Packaging',
                'Exhibition & Stall',
                'Shipping & Courier',
                'Marketing',
                'Artisan Wages',
                'Studio & Utilities',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium">Description</label>
            <input
              type="text"
              required
              placeholder="e.g., Gold brass jump rings & packaging tape"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Amount (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Payment Method</label>
              <select
                value={expMethod}
                onChange={(e) => setExpMethod(e.target.value as PaymentMethod)}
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
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setExpenseModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Save Expense
            </button>
          </div>
        </form>
      </Modal>

      {/* Record Payment / Refund Modal */}
      <Modal
        open={Boolean(paymentModalOrderId)}
        onClose={() => setPaymentModalOrderId(null)}
        title="Record Order Payment or Refund"
        subtitle="Updates order balance, customer profile, and Finance settlement records"
      >
        <form onSubmit={handleSavePayment} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Entry Type</label>
              <select
                value={payType}
                onChange={(e) => setPayType(e.target.value as PaymentRecord['type'])}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="Payment">Full / Final Payment</option>
                <option value="Partial Payment">Partial Payment</option>
                <option value="Refund">Refund</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Amount (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Reference ID (Optional)</label>
              <input
                type="text"
                placeholder="UPI / Paytm / Ref"
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPaymentModalOrderId(null)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Confirm Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
