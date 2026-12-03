import { BusinessState } from '../data/seedData';
import { formatINR } from './formatters';

export interface DerivedMetrics {
  totalSales: number;
  totalCollected: number;
  settledCashInflows: number;
  pendingSettlements: number;
  totalExpenses: number;
  estimatedOrderCogs: number;
  netProfit: number;
  availableCash: number;
  customerReceivables: number;
  vendorPaymentsDue: number;
  ordersReceivedCount: number;
  ordersCompletedCount: number;
  pendingOrdersCount: number;
  lowStockProductsCount: number;
  outOfStockProductsCount: number;
  rawMaterialShortagesCount: number;
  slowMovingCount: number;
  totalWeeklyCapacityHours: number;
  committedHours: number;
  capacityUtilizationPct: number;
  pendingDecisionsCount: number;
  pendingWhatsAppDraftsCount: number;
}

export function computeBusinessMetrics(state: BusinessState): DerivedMetrics {
  const activeOrders = state.orders.filter((o) => o.status !== 'Cancelled');
  const totalSales = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const netPayments = state.payments.reduce(
    (sum, p) => sum + (p.type === 'Refund' ? -p.amount : p.amount),
    0
  );
  const settledCashInflows = state.payments
    .filter((p) => p.settlementStatus === 'Settled')
    .reduce((sum, p) => sum + (p.type === 'Refund' ? -p.amount : p.amount), 0);
  const pendingSettlements = state.payments
    .filter((p) => p.settlementStatus === 'Pending Settlement')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalExpenses = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const paidExpenses = state.expenses
    .filter((e) => e.status === 'Paid')
    .reduce((sum, e) => sum + e.amount, 0);

  const productCostMap = new Map(
    state.products.map((p) => [
      p.id,
      (p.estimatedUnitCost ?? 0) + (p.laborCostPerUnit ?? 0) + (p.packagingCostPerUnit ?? 0),
    ])
  );

  const estimatedOrderCogs = activeOrders.reduce((sum, order) => {
    const orderCost = order.items.reduce(
      (iSum, item) => iSum + (productCostMap.get(item.productId) ?? item.unitPrice * 0.35) * item.quantity,
      0
    );
    return sum + orderCost;
  }, 0);

  // Net Profit reflects accrual revenue minus direct product COGS and non-material operating expenses
  const nonMaterialExpenses = state.expenses
    .filter((e) => e.category !== 'Raw Materials' && e.category !== 'Packaging')
    .reduce((sum, e) => sum + e.amount, 0);
  const netProfit = Math.round(totalSales - estimatedOrderCogs - nonMaterialExpenses);

  const availableCash = Math.round(state.openingCashBalance + settledCashInflows - paidExpenses);

  const customerReceivables = activeOrders.reduce(
    (sum, o) => sum + Math.max(0, o.totalAmount - o.paidAmount),
    0
  );

  const vendorPaymentsDue = state.purchaseOrders
    .filter((po) => po.paymentStatus === 'Unpaid' && po.status !== 'Quotation Awaiting Approval')
    .reduce((sum, po) => sum + po.totalCost, 0);

  const ordersReceivedCount = activeOrders.length;
  const ordersCompletedCount = activeOrders.filter((o) => o.status === 'Delivered').length;
  const pendingOrdersCount = activeOrders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;

  const lowStockProductsCount = state.products.filter((p) => {
    const available = p.stockQty - p.reservedQty;
    return available > 0 && available <= p.reorderPoint;
  }).length;

  const outOfStockProductsCount = state.products.filter((p) => p.stockQty - p.reservedQty <= 0).length;

  const rawMaterialShortagesCount = state.materials.filter(
    (m) => m.stockQty <= m.reorderPoint
  ).length;

  const slowMovingCount = state.products.filter((p) => p.isSlowMoving).length;

  const employeeCapacity = state.profile.zeroEmployeeMode
    ? 0
    : state.employees.reduce((sum, e) => sum + e.weeklyCapacityHours, 0);
  const totalWeeklyCapacityHours = state.profile.ownerWeeklyHoursAvailable + employeeCapacity;

  const employeeCommitted = state.profile.zeroEmployeeMode
    ? 0
    : state.employees.reduce((sum, e) => sum + e.assignedHoursThisWeek, 0);
  const taskExtraHours = state.profile.zeroEmployeeMode
    ? state.tasks.filter((t) => t.status !== 'Completed').reduce((s, t) => s + t.estimatedHours, 0)
    : 0;
  const committedHours = Math.min(
    totalWeeklyCapacityHours + 12,
    state.profile.ownerHoursCommitted + employeeCommitted + taskExtraHours
  );

  const capacityUtilizationPct =
    totalWeeklyCapacityHours > 0
      ? Math.round((committedHours / totalWeeklyCapacityHours) * 100)
      : 100;

  const pendingDecisionsCount = state.decisions.filter((d) => d.status === 'Pending').length;
  const pendingWhatsAppDraftsCount = state.whatsappDrafts.filter(
    (w) => w.status === 'Pending Owner Review'
  ).length;

  return {
    totalSales,
    totalCollected: netPayments,
    settledCashInflows,
    pendingSettlements,
    totalExpenses,
    estimatedOrderCogs,
    netProfit,
    availableCash,
    customerReceivables,
    vendorPaymentsDue,
    ordersReceivedCount,
    ordersCompletedCount,
    pendingOrdersCount,
    lowStockProductsCount,
    outOfStockProductsCount,
    rawMaterialShortagesCount,
    slowMovingCount,
    totalWeeklyCapacityHours,
    committedHours,
    capacityUtilizationPct,
    pendingDecisionsCount,
    pendingWhatsAppDraftsCount,
  };
}

export interface AiQueryResponse {
  headline: string;
  answer: string;
  constraintsChecked: string[];
  supportingFacts: string[];
  recommendedAction: string;
  linkedRoute?: string;
  linkedLabel?: string;
}

export function answerVyaparSaathiQuery(query: string, state: BusinessState): AiQueryResponse {
  const q = query.toLowerCase();
  const metrics = computeBusinessMetrics(state);
  const freeHours = Math.max(0, metrics.totalWeeklyCapacityHours - metrics.committedHours);

  if (q.includes('15') || q.includes('accept') || q.includes('more orders') || q.includes('capacity')) {
    const avgHoursPerCustomOrder = 1.1;
    const maxSafeNewOrders = Math.floor(freeHours / avgHoursPerCustomOrder);
    const shortMaterials = state.materials.filter((m) => m.stockQty <= m.reorderPoint);
    return {
      headline:
        maxSafeNewOrders >= 15
          ? `Yes, with limits — up to ${maxSafeNewOrders} standard orders fit this week`
          : `Not all 15 custom orders — safe capacity is ~${Math.max(2, maxSafeNewOrders)} new orders this week`,
      answer: `Based on your current studio schedule (${metrics.committedHours} hrs committed out of ${metrics.totalWeeklyCapacityHours} hrs/week; ${metrics.capacityUtilizationPct}% utilised), you have ${freeHours} free production hours remaining this week. Ready-to-ship stock (14 Clay Earrings, 24 Boho Jhumkas, 9 Gift Sets) can fulfill immediate orders without extra studio hours, whereas Customised Charm Bracelets have 0 unreserved stock and ${shortMaterials.length} raw materials below reorder point.`,
      constraintsChecked: [
        `Studio Capacity: ${freeHours} hrs free (${state.profile.zeroEmployeeMode ? 'Solo Owner Mode' : `${state.employees.length} active artisans + Owner`})`,
        `Owner Priority: ${state.profile.primaryPriority} & ${state.profile.secondaryPriority}`,
        `Material Bottleneck: ${shortMaterials.map((m) => m.name.split('(')[0].trim()).join(', ') || 'None'}`,
      ],
      supportingFacts: [
        `${metrics.pendingOrdersCount} active orders already in pipeline`,
        `Customised Charm Bracelet available stock: ${Math.max(0, (state.products.find((p) => p.id === 'PRD-104')?.stockQty ?? 0) - (state.products.find((p) => p.id === 'PRD-104')?.reservedQty ?? 0))} units`,
        `Boho Clay Jhumkas ready stock: ${state.products.find((p) => p.id === 'PRD-106')?.stockQty ?? 0} units`,
      ],
      recommendedAction:
        'Accept ready-to-ship Clay Earring & Gift Set orders up to stock limits; set a 10 Dec dispatch timeline on any new custom charm orders until PO-402 is received.',
      linkedRoute: '/products-inventory',
      linkedLabel: 'Inspect Stock & Production Capacity',
    };
  }

  if (q.includes('margin') || q.includes('profit') || q.includes('highest')) {
    const ranked = [...state.products]
      .map((p) => {
        const totalCost =
          (p.estimatedUnitCost ?? p.sellingPrice * 0.35) +
          (p.laborCostPerUnit ?? 0) +
          (p.packagingCostPerUnit ?? 0);
        const profit = p.sellingPrice - totalCost;
        const marginPct = Math.round((profit / p.sellingPrice) * 100);
        const profitPerHour = Math.round((profit / p.productionTimeMins) * 60);
        return { p, profit, marginPct, profitPerHour };
      })
      .sort((a, b) => b.profitPerHour - a.profitPerHour);

    const top = ranked[0];
    const second = ranked[1];
    return {
      headline: `${top.p.name} leads on margin per studio hour (${formatINR(top.profitPerHour)}/hr)`,
      answer: `By unit profit percentage, ${top.p.name} earns ${formatINR(top.profit)} per unit (${Math.round(((top.p.sellingPrice - (top.p.estimatedUnitCost ?? 0)) / top.p.sellingPrice) * 100)}% gross material margin, ${top.marginPct}% after labour & packaging). ${second.p.name} follows at ${formatINR(second.profit)}/unit (${second.marginPct}% net contribution).`,
      constraintsChecked: [
        `Factoring material + artisan labour + packaging costs`,
        `Weighted by production minutes per unit (${top.p.productionTimeMins} mins)`,
      ],
      supportingFacts: ranked.slice(0, 4).map(
        (r) => `${r.p.name}: ${formatINR(r.profit)} net/unit (${r.marginPct}% margin, ~${formatINR(r.profitPerHour)}/hr)`
      ),
      recommendedAction:
        'Prioritise Gift Sets & Clay Earrings in WhatsApp broadcasts while keeping custom charm slots priced for the extra design back-and-forth.',
      linkedRoute: '/products-inventory',
      linkedLabel: 'View Costing & Pricing Breakdown',
    };
  }

  if (q.includes('reorder') || q.includes('material') || q.includes('shortage') || q.includes('stock')) {
    const urgentMaterials = state.materials.filter((m) => m.stockQty <= m.reorderPoint);
    return {
      headline: `${urgentMaterials.length} raw materials are at or below reorder threshold`,
      answer: `${urgentMaterials.map((m) => `${m.name} (${m.stockQty} ${m.unit} vs ${m.reorderPoint} min)`).join('; ')} need attention. Two draft Purchase Orders (PO-401 for Seed Beads at ₹825 and PO-402 for Custom Charms at ₹2,140) are already queued for your approval.`,
      constraintsChecked: [
        `Available cash: ${formatINR(metrics.availableCash)} vs Cash reserve target ${formatINR(state.profile.cashReserveTarget)}`,
        `Pending PO outflow for urgent items: ₹2,965`,
      ],
      supportingFacts: urgentMaterials.map(
        (m) => `${m.name}: ${m.stockQty} ${m.unit} left (Reorder at ${m.reorderPoint} ${m.unit})`
      ),
      recommendedAction:
        'Approve PO-401 (Zaveri Craft Findings) and PO-402 (Surat Charm Co.) today so beads & charms arrive before 06 Dec deadlines.',
      linkedRoute: '/vendors-procurement',
      linkedLabel: 'Open Procurement & Quotations',
    };
  }

  if (q.includes('outstanding') || q.includes('receivable') || q.includes('due') || q.includes('payment')) {
    const unpaidOrders = state.orders.filter(
      (o) => o.status !== 'Cancelled' && o.totalAmount - o.paidAmount > 0
    );
    return {
      headline: `${formatINR(metrics.customerReceivables)} total customer dues across ${unpaidOrders.length} orders`,
      answer: `Your highest-priority receivable is ${unpaidOrders[0]?.customerLabel ?? 'Meera Patel'} (${formatINR((unpaidOrders[0]?.totalAmount ?? 0) - (unpaidOrders[0]?.paidAmount ?? 0))} overdue on delivered order ${unpaidOrders[0]?.orderNumber ?? 'VS-1041'}). Remaining balances are advance-paid custom/active orders awaiting completion.`,
      constraintsChecked: [
        `Available Cash: ${formatINR(metrics.availableCash)} (excludes ${formatINR(metrics.pendingSettlements)} pending Paytm/Card settlement)`,
        `Upcoming Vendor Dues: ${formatINR(metrics.vendorPaymentsDue)}`,
      ],
      supportingFacts: unpaidOrders.map(
        (o) => `${o.orderNumber} (${o.customerLabel}): ${formatINR(o.totalAmount - o.paidAmount)} due — Status: ${o.status}`
      ),
      recommendedAction:
        'Approve the gentle WhatsApp payment reminder to Meera Patel first; collect remaining balances on VS-1042 and VS-1044 upon ready-to-dispatch photos.',
      linkedRoute: '/finance',
      linkedLabel: 'Review Dues & Receivables',
    };
  }

  if (q.includes('discount') || q.includes('campaign') || q.includes('marketing') || q.includes('promo')) {
    const slowStock = state.products.filter((p) => p.isSlowMoving);
    const slowValue = slowStock.reduce((s, p) => s + p.stockQty * p.sellingPrice, 0);
    return {
      headline: 'Only profitable on ready/slow-moving stock — avoid discounting custom jewellery',
      answer: `With studio capacity at ${metrics.capacityUtilizationPct}% and custom charm materials short, a store-wide discount will create unfulfillable custom orders and compress cash. However, a targeted 15% offer on slow-moving Boho Clay Jhumkas (${slowStock.reduce((s, p) => s + p.stockQty, 0)} ready units worth ${formatINR(slowValue)}) keeps net margin above 50% and unlocks cash with zero extra production hours.`,
      constraintsChecked: [
        `Capacity check: ${metrics.capacityUtilizationPct}% utilised (${freeHours} hrs free)`,
        `Cash target check: ${formatINR(metrics.availableCash)} cash vs ${formatINR(state.profile.cashReserveTarget)} reserve floor`,
        `Slow-moving inventory: ${slowStock.map((p) => p.name).join(', ')}`,
      ],
      supportingFacts: [
        'Boho Clay Jhumkas: 24 units sitting ready, only 4 sold in 30 days',
        '15% off ₹720 = ₹612 selling price vs ₹345 full cost -> ₹267 net profit/pair',
        'Custom Charm Bracelets: 0 unreserved units available',
      ],
      recommendedAction:
        'Approve CMP-01 (Slow-Stock Boho Jhumka Push) & BOHO15 offer, and hold off any new discount on custom bracelets.',
      linkedRoute: '/marketing-growth',
      linkedLabel: 'Open Marketing & Margin Check',
    };
  }

  return {
    headline: `Studio Snapshot: ${formatINR(metrics.totalSales)} sales, ${formatINR(metrics.availableCash)} available cash`,
    answer: `Right now ${state.profile.businessName} has ${metrics.pendingOrdersCount} active orders, ${metrics.pendingDecisionsCount} overlooked decisions requiring owner sign-off, and ${metrics.pendingWhatsAppDraftsCount} WhatsApp drafts awaiting review. Studio workload is at ${metrics.capacityUtilizationPct}% (${freeHours} free hours this week).`,
    constraintsChecked: [
      `Priority focus: ${state.profile.primaryPriority} & ${state.profile.secondaryPriority}`,
      `Cash reserve buffer: ${formatINR(metrics.availableCash - state.profile.cashReserveTarget)} above target`,
    ],
    supportingFacts: [
      `Customer receivables: ${formatINR(metrics.customerReceivables)}`,
      `Raw material shortages: ${metrics.rawMaterialShortagesCount} items below reorder point`,
      `Pending vendor bills: ${formatINR(metrics.vendorPaymentsDue)}`,
    ],
    recommendedAction:
      'Review the high-urgency decisions first: approve PO-401/PO-402 for beads & charms and confirm Sneha Joshi’s clasp choice on VS-1044.',
    linkedRoute: '/vyapar-saathi-ai',
    linkedLabel: 'See All Action Plans',
  };
}
