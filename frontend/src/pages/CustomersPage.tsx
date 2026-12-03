import React, { useMemo, useState } from 'react';
import { Plus, Search, UserCheck } from 'lucide-react';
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
import { PaymentMethod, SalesChannel } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type CustomerTab = 'profiles' | 'payments-dues';

export function CustomersPage() {
  const { state, addCustomer, recordPayment } = useBusiness();
  const [activeTab, setActiveTab] = useState<CustomerTab>('profiles');
  const [search, setSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    state.customers[0]?.id ?? ''
  );
  const [addOpen, setAddOpen] = useState(false);

  // Add Customer Form
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cCity, setCCity] = useState('Pune');
  const [cChannel, setCChannel] = useState<SalesChannel>('WhatsApp');
  const [cNotes, setCNotes] = useState('');

  const tabs: TabItem<CustomerTab>[] = [
    { id: 'profiles', label: 'Customer Profiles', count: state.customers.length },
    { id: 'payments-dues', label: 'Payments & Dues', count: state.payments.length },
  ];

  const customerStats = useMemo(() => {
    return state.customers.map((c) => {
      const custOrders = state.orders.filter(
        (o) => o.customerId === c.id && o.status !== 'Cancelled'
      );
      const totalPurchases = custOrders.reduce((s, o) => s + o.totalAmount, 0);
      const totalPaid = custOrders.reduce((s, o) => s + o.paidAmount, 0);
      const outstanding = Math.max(0, totalPurchases - totalPaid);
      const productsPurchased = Array.from(
        new Set(custOrders.flatMap((o) => o.items.map((i) => i.productName)))
      );
      const custPayments = state.payments.filter((p) => p.customerId === c.id);
      return {
        customer: c,
        orders: custOrders,
        orderCount: custOrders.length,
        totalPurchases,
        outstanding,
        productsPurchased,
        payments: custPayments,
      };
    });
  }, [state.customers, state.orders, state.payments]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customerStats;
    return customerStats.filter(
      (s) =>
        s.customer.name.toLowerCase().includes(q) ||
        s.customer.city.toLowerCase().includes(q) ||
        s.customer.phone.includes(q)
    );
  }, [customerStats, search]);

  const activeDetail =
    customerStats.find((s) => s.customer.id === selectedCustomerId) ?? customerStats[0];

  const walkInOrders = state.orders.filter((o) => o.isAnonymousWalkIn);

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) return;
    const created = addCustomer({
      name: cName.trim(),
      phone: cPhone.trim(),
      city: cCity.trim() || 'Pune',
      preferredChannel: cChannel,
      notes: cNotes.trim() || undefined,
      tags: ['New Customer'],
    });
    setSelectedCustomerId(created.id);
    setCName('');
    setCPhone('');
    setCNotes('');
    setAddOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Profiles, order history, purchase frequency, and dues — while keeping exhibition walk-ins optional"
        primaryAction={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Customer
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'profiles' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel className="lg:col-span-7">
              <PanelHeader
                title="Saved Customer Directory"
                subtitle={`${walkInOrders.length} anonymous exhibition/walk-in sales recorded separately without requiring profiles`}
                action={
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-charcoal/60" />
                    <input
                      type="text"
                      placeholder="Search name, city, phone..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="vs-input pl-8 pr-3 py-1.5 text-xs w-48"
                    />
                  </div>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-sand bg-sand/30 text-[11px] font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Customer</th>
                      <th className="px-4 py-2.5">Channel</th>
                      <th className="px-4 py-2.5 text-right">Orders</th>
                      <th className="px-4 py-2.5 text-right">Total Purchases</th>
                      <th className="px-4 py-2.5 text-right">Dues</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {filteredCustomers.map((row) => {
                      const isSel = row.customer.id === activeDetail?.customer.id;
                      return (
                        <tr
                          key={row.customer.id}
                          onClick={() => setSelectedCustomerId(row.customer.id)}
                          className={`cursor-pointer transition-colors ${
                            isSel ? 'bg-sand/40' : 'hover:bg-sand/15'
                          }`}
                        >
                          <td className="px-4 py-2.5">
                            <div className="font-semibold text-charcoal">{row.customer.name}</div>
                            <div className="text-[11px] text-charcoal/70">
                              {row.customer.city} • {row.customer.phone}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <StatusBadge tone="outline">{row.customer.preferredChannel}</StatusBadge>
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">{row.orderCount}</td>
                          <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                            {formatINR(row.totalPurchases)}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">
                            {row.outstanding > 0 ? (
                              <span className="font-semibold text-terracotta">
                                {formatINR(row.outstanding)}
                              </span>
                            ) : (
                              <span className="text-peacock">Clear</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel className="lg:col-span-5">
              <PanelHeader
                title={activeDetail ? activeDetail.customer.name : 'Customer Detail'}
                subtitle={
                  activeDetail
                    ? `${activeDetail.customer.phone} • ${activeDetail.customer.city}`
                    : 'Select a customer to view full purchase history'
                }
              />
              {activeDetail && (
                <div className="p-4 space-y-4 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {activeDetail.customer.tags.map((t) => (
                      <StatusBadge key={t} tone="sand">
                        {t}
                      </StatusBadge>
                    ))}
                  </div>
                  {activeDetail.customer.notes && (
                    <p className="rounded border border-sand bg-sand/20 p-2.5 text-[11px] text-charcoal/85">
                      {activeDetail.customer.notes}
                    </p>
                  )}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded border border-sand p-2">
                      <div className="text-[10px] text-charcoal/70">Frequency</div>
                      <div className="font-semibold tabular-nums">{activeDetail.orderCount} orders</div>
                    </div>
                    <div className="rounded border border-sand p-2">
                      <div className="text-[10px] text-charcoal/70">Lifetime Spend</div>
                      <div className="font-semibold text-peacock tabular-nums">
                        {formatINR(activeDetail.totalPurchases)}
                      </div>
                    </div>
                    <div className="rounded border border-sand p-2">
                      <div className="text-[10px] text-charcoal/70">Outstanding</div>
                      <div className="font-semibold text-terracotta tabular-nums">
                        {formatINR(activeDetail.outstanding)}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 font-semibold text-charcoal">Products Purchased</div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDetail.productsPurchased.map((prod) => (
                        <StatusBadge key={prod} tone="outline">
                          {prod}
                        </StatusBadge>
                      ))}
                      {activeDetail.productsPurchased.length === 0 && (
                        <span className="text-[11px] text-charcoal/70">No orders yet.</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 font-semibold text-charcoal">Order History</div>
                    <div className="divide-y divide-sand rounded border border-sand">
                      {activeDetail.orders.map((ord) => (
                        <div key={ord.id} className="flex items-center justify-between px-3 py-2">
                          <div>
                            <span className="font-semibold text-peacock">{ord.orderNumber}</span>
                            <span className="ml-2 text-[11px] text-charcoal/70">
                              {formatDateShort(ord.orderDate)} • {ord.status}
                            </span>
                          </div>
                          <span className="font-semibold tabular-nums">
                            {formatINR(ord.totalAmount)}
                          </span>
                        </div>
                      ))}
                      {activeDetail.orders.length === 0 && (
                        <div className="p-3 text-[11px] text-charcoal/70">No orders recorded.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </Panel>
          </div>
        )}

        {activeTab === 'payments-dues' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Panel>
              <PanelHeader
                title="Customers with Outstanding Dues"
                subtitle="Connected directly to Sales & Orders and Finance"
              />
              <div className="divide-y divide-sand">
                {customerStats
                  .filter((s) => s.outstanding > 0)
                  .map((s) => {
                    const unpaidOrder = s.orders.find((o) => o.totalAmount > o.paidAmount);
                    return (
                      <div
                        key={s.customer.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-charcoal">{s.customer.name}</div>
                          <div className="text-[11px] text-charcoal/75">
                            {s.customer.phone} • Order {unpaidOrder?.orderNumber}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-terracotta tabular-nums">
                            {formatINR(s.outstanding)}
                          </span>
                          {unpaidOrder && (
                            <button
                              type="button"
                              onClick={() =>
                                recordPayment({
                                  orderId: unpaidOrder.id,
                                  amount: unpaidOrder.totalAmount - unpaidOrder.paidAmount,
                                  method: 'UPI' as PaymentMethod,
                                  type: 'Payment',
                                })
                              }
                              className="vs-btn-primary px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                            >
                              Mark Paid (UPI)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                {customerStats.every((s) => s.outstanding === 0) && (
                  <div className="flex items-center justify-center gap-2 p-6 text-xs text-peacock">
                    <UserCheck className="h-4 w-4" />
                    All saved customers have zero outstanding dues.
                  </div>
                )}
              </div>
            </Panel>

            <Panel>
              <PanelHeader
                title="Recent Customer Payment History"
                subtitle="Includes walk-in / exhibition stall transactions"
              />
              <div className="divide-y divide-sand">
                {state.payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium text-charcoal">{pay.customerLabel}</div>
                      <div className="text-[11px] text-charcoal/70">
                        {pay.orderNumber} • {formatDateShort(pay.date)} • {pay.method}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-semibold text-peacock">{formatINR(pay.amount)}</div>
                      <div className="text-[10px] text-charcoal/70">{pay.settlementStatus}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Customer Profile">
        <form onSubmit={handleAddCustomer} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Customer Name</label>
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Phone / WhatsApp</label>
              <input
                type="text"
                required
                placeholder="+91 ..."
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">City</label>
              <input
                type="text"
                value={cCity}
                onChange={(e) => setCCity(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Preferred Channel</label>
              <select
                value={cChannel}
                onChange={(e) => setCChannel(e.target.value as SalesChannel)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                {['WhatsApp', 'Instagram', 'Phone', 'Direct Sales', 'Website', 'Other'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium">Style / Customisation Notes</label>
            <textarea
              rows={2}
              value={cNotes}
              onChange={(e) => setCNotes(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Save Customer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
