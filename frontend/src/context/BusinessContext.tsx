import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BusinessState, INITIAL_BUSINESS_STATE } from '../data/seedData';
import {
  BackendOwnerSummary,
  checkBackendHealth,
  createProductApi,
  fetchBusinessProfile,
  fetchCurrentSession,
  fetchProductsApi,
  getStoredAuthToken,
  loginOwner,
  mapBackendProductToUi,
  mapBackendProfileToUi,
  registerOwner,
  setStoredAuthToken,
  updateBusinessProfileApi,
} from '../api/apiClient';
import {
  BusinessMode,
  BusinessProfile,
  Campaign,
  Customer,
  DecisionStatus,
  DiscountOffer,
  Employee,
  ExhibitionOpportunity,
  ExpenseRecord,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  Product,
  ProductionBatch,
  PurchaseOrder,
  RawMaterial,
  RegistrationStatus,
  WorkTask,
} from '../types/business';
import { computeBusinessMetrics, DerivedMetrics } from '../utils/aiEngine';
import { generateId } from '../utils/formatters';

const STORAGE_KEY = 'vyapar_saathi_ai_state_v1';

interface CreateOrderInput {
  customerId?: string;
  customerLabel: string;
  isAnonymousWalkIn: boolean;
  channel: Order['channel'];
  items: Order['items'];
  customisationSummary?: string;
  fulfillmentType: Order['fulfillmentType'];
  deadlineDate: string;
  status: OrderStatus;
  paidAmount: number;
  paymentMethod?: PaymentMethod;
  notes?: string;
  sourceRef?: string;
}

interface RecordPaymentInput {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  type: PaymentRecord['type'];
  reference?: string;
}

interface BusinessContextValue {
  state: BusinessState;
  metrics: DerivedMetrics;
  backendReachable: boolean;
  databaseConnected: boolean;
  authenticatedOwner: BackendOwnerSummary | null;
  authBusy: boolean;
  authError: string | null;
  loginToBackend: (email: string, password: string) => Promise<void>;
  registerToBackend: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    businessName: string;
    businessCategory: string;
    businessModel: BusinessMode;
    registrationStatus: RegistrationStatus;
    employeeCount: number;
    preferredLanguage: string;
    location: string;
    seedSampleCatalogue?: boolean;
  }) => Promise<void>;
  logoutBackend: () => void;
  syncProfileToBackend: (patch?: Partial<BusinessProfile>) => Promise<BusinessProfile>;
  refreshBackendHealth: () => Promise<void>;
  updateProfile: (patch: Partial<BusinessProfile>) => void;
  createOrder: (input: CreateOrderInput) => Order;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  recordPayment: (input: RecordPaymentInput) => void;
  settlePendingPayment: (paymentId: string) => void;
  addExpense: (expense: Omit<ExpenseRecord, 'id'>) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  adjustProductStock: (productId: string, delta: number) => void;
  addMaterial: (material: Omit<RawMaterial, 'id' | 'lastUpdated'>) => void;
  adjustMaterialStock: (materialId: string, delta: number) => void;
  addProductionBatch: (batch: Omit<ProductionBatch, 'id'>) => void;
  updateBatchStatus: (batchId: string, status: ProductionBatch['status']) => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'joinedDate'>) => Customer;
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'poNumber'>) => void;
  approvePurchaseOrder: (poId: string) => void;
  receivePurchaseOrder: (poId: string) => void;
  payPurchaseOrder: (poId: string, method: PaymentMethod) => void;
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  removeEmployee: (empId: string) => void;
  updateEmployeeAttendance: (empId: string, status: Employee['attendanceStatus']) => void;
  addTask: (task: Omit<WorkTask, 'id'>) => void;
  toggleTaskStatus: (taskId: string) => void;
  createCampaign: (campaign: Omit<Campaign, 'id' | 'conversions' | 'revenueGenerated'>) => void;
  updateCampaignStatus: (campaignId: string, status: Campaign['status']) => void;
  createDiscount: (discount: Omit<DiscountOffer, 'id'>) => void;
  toggleDiscountStatus: (discountId: string) => void;
  updateExhibitionStatus: (exhibitionId: string, status: ExhibitionOpportunity['status']) => void;
  updateDecisionStatus: (decisionId: string, status: DecisionStatus) => void;
  approveWhatsAppDraft: (draftId: string, confirmImmediately: boolean) => Order | null;
  dismissWhatsAppDraft: (draftId: string) => void;
  resetDemoData: () => void;
}

const BusinessContext = createContext<BusinessContextValue | null>(null);

function loadInitialState(): BusinessState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BUSINESS_STATE;
    const parsed = JSON.parse(raw) as BusinessState;
    if (!parsed?.profile || !Array.isArray(parsed.orders)) {
      return INITIAL_BUSINESS_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_BUSINESS_STATE;
  }
}

const RESERVING_STATUSES: OrderStatus[] = ['Confirmed', 'In Production', 'Ready'];

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BusinessState>(loadInitialState);
  const [backendReachable, setBackendReachable] = useState(false);
  const [databaseConnected, setDatabaseConnected] = useState(false);
  const [authenticatedOwner, setAuthenticatedOwner] = useState<BackendOwnerSummary | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshBackendHealth = async () => {
    try {
      const health = await checkBackendHealth();
      setBackendReachable(true);
      setDatabaseConnected(Boolean(health.databaseConnected));
    } catch {
      setBackendReachable(false);
      setDatabaseConnected(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const health = await checkBackendHealth();
        if (!active) return;
        setBackendReachable(true);
        setDatabaseConnected(Boolean(health.databaseConnected));
      } catch {
        if (!active) return;
        setBackendReachable(false);
        setDatabaseConnected(false);
        return;
      }

      const token = getStoredAuthToken();
      if (!token) return;

      try {
        const [session, profileDto, productsDto] = await Promise.all([
          fetchCurrentSession(),
          fetchBusinessProfile(),
          fetchProductsApi(),
        ]);
        if (!active) return;
        setAuthenticatedOwner(session.owner);
        setState((prev) => ({
          ...prev,
          profile: mapBackendProfileToUi(profileDto, prev.profile),
          products: productsDto.length > 0 ? productsDto.map(mapBackendProductToUi) : prev.products,
        }));
      } catch {
        if (!active) return;
        setStoredAuthToken(null);
        setAuthenticatedOwner(null);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [state]);

  const metrics = useMemo(() => computeBusinessMetrics(state), [state]);

  const loginToBackend = async (email: string, password: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await loginOwner(email, password);
      if (res.token) setStoredAuthToken(res.token);
      setAuthenticatedOwner(res.owner);
      const productsDto = await fetchProductsApi().catch(() => []);
      setState((prev) => ({
        ...prev,
        profile: mapBackendProfileToUi(res.businessProfile, prev.profile),
        products: productsDto.length > 0 ? productsDto.map(mapBackendProductToUi) : prev.products,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setAuthError(message);
      throw err;
    } finally {
      setAuthBusy(false);
    }
  };

  const registerToBackend = async (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    businessName: string;
    businessCategory: string;
    businessModel: BusinessMode;
    registrationStatus: RegistrationStatus;
    employeeCount: number;
    preferredLanguage: string;
    location: string;
    seedSampleCatalogue?: boolean;
  }) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await registerOwner(payload);
      if (res.token) setStoredAuthToken(res.token);
      setAuthenticatedOwner(res.owner);
      const productsDto = await fetchProductsApi().catch(() => []);
      setState((prev) => ({
        ...prev,
        profile: mapBackendProfileToUi(res.businessProfile, prev.profile),
        products: productsDto.length > 0 ? productsDto.map(mapBackendProductToUi) : prev.products,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setAuthError(message);
      throw err;
    } finally {
      setAuthBusy(false);
    }
  };

  const logoutBackend = () => {
    setStoredAuthToken(null);
    setAuthenticatedOwner(null);
    setAuthError(null);
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        integrations: {
          ...prev.profile.integrations,
          backendMode: 'Sample Data (Local Store)',
        },
      },
    }));
  };

  const syncProfileToBackend = async (patch?: Partial<BusinessProfile>): Promise<BusinessProfile> => {
    const merged: BusinessProfile = { ...state.profile, ...(patch ?? {}) };
    setState((prev) => ({ ...prev, profile: merged }));
    if (!authenticatedOwner || !getStoredAuthToken()) {
      return merged;
    }
    const updatedDto = await updateBusinessProfileApi(merged);
    const mapped = mapBackendProfileToUi(updatedDto, merged);
    setState((prev) => ({ ...prev, profile: mapped }));
    return mapped;
  };

  const updateProfile = (patch: Partial<BusinessProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const createOrder = (input: CreateOrderInput): Order => {
    const totalAmount = input.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const nextNum = 1049 + state.orders.length;
    const order: Order = {
      id: generateId('ORD'),
      orderNumber: `VS-${nextNum}`,
      customerId: input.customerId,
      customerLabel: input.customerLabel,
      isAnonymousWalkIn: input.isAnonymousWalkIn,
      channel: input.channel,
      items: input.items,
      customisationSummary: input.customisationSummary,
      fulfillmentType: input.fulfillmentType,
      orderDate: '2026-12-03',
      deadlineDate: input.deadlineDate,
      status: input.status,
      totalAmount,
      paidAmount: Math.min(totalAmount, Math.max(0, input.paidAmount)),
      paymentMethod: input.paymentMethod,
      notes: input.notes,
      sourceRef: input.sourceRef,
    };

    setState((prev) => {
      const shouldReserve = RESERVING_STATUSES.includes(order.status);
      const isAlreadyDelivered = order.status === 'Delivered';

      const updatedProducts = prev.products.map((prod) => {
        const line = order.items.find((i) => i.productId === prod.id);
        if (!line) return prod;
        if (isAlreadyDelivered) {
          return {
            ...prod,
            stockQty: Math.max(0, prod.stockQty - line.quantity),
            unitsSoldLast30Days: prod.unitsSoldLast30Days + line.quantity,
          };
        }
        if (shouldReserve) {
          return {
            ...prod,
            reservedQty: prod.reservedQty + line.quantity,
          };
        }
        return prod;
      });

      const nextPayments = [...prev.payments];
      if (order.paidAmount > 0 && order.paymentMethod) {
        nextPayments.unshift({
          id: generateId('PAY'),
          orderId: order.id,
          orderNumber: order.orderNumber,
          customerId: order.customerId,
          customerLabel: order.customerLabel,
          date: '2026-12-03',
          amount: order.paidAmount,
          method: order.paymentMethod,
          type: order.paidAmount < order.totalAmount ? 'Partial Payment' : 'Payment',
          settlementStatus:
            order.paymentMethod === 'Paytm' || order.paymentMethod === 'Card'
              ? 'Pending Settlement'
              : 'Settled',
        });
      }

      return {
        ...prev,
        orders: [order, ...prev.orders],
        products: updatedProducts,
        payments: nextPayments,
      };
    });

    return order;
  };

  const updateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target || target.status === nextStatus) return prev;

      const wasReserved = RESERVING_STATUSES.includes(target.status);
      const willReserve = RESERVING_STATUSES.includes(nextStatus);
      const wasDelivered = target.status === 'Delivered';
      const willDeliver = nextStatus === 'Delivered';

      const updatedProducts = prev.products.map((prod) => {
        const line = target.items.find((i) => i.productId === prod.id);
        if (!line) return prod;

        let stockQty = prod.stockQty;
        let reservedQty = prod.reservedQty;

        if (!wasReserved && willReserve) {
          reservedQty += line.quantity;
        } else if (wasReserved && !willReserve) {
          reservedQty = Math.max(0, reservedQty - line.quantity);
        }

        if (!wasDelivered && willDeliver) {
          stockQty = Math.max(0, stockQty - line.quantity);
        }

        return { ...prod, stockQty, reservedQty };
      });

      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
        products: updatedProducts,
      };
    });
  };

  const recordPayment = (input: RecordPaymentInput) => {
    setState((prev) => {
      const order = prev.orders.find((o) => o.id === input.orderId);
      if (!order || input.amount <= 0) return prev;

      const payment: PaymentRecord = {
        id: generateId('PAY'),
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        customerLabel: order.customerLabel,
        date: '2026-12-03',
        amount: input.amount,
        method: input.method,
        type: input.type,
        settlementStatus:
          input.method === 'Paytm' || input.method === 'Card' ? 'Pending Settlement' : 'Settled',
        reference: input.reference,
      };

      const updatedPaid =
        input.type === 'Refund'
          ? Math.max(0, order.paidAmount - input.amount)
          : Math.min(order.totalAmount, order.paidAmount + input.amount);

      return {
        ...prev,
        payments: [payment, ...prev.payments],
        orders: prev.orders.map((o) =>
          o.id === order.id ? { ...o, paidAmount: updatedPaid, paymentMethod: input.method } : o
        ),
      };
    });
  };

  const settlePendingPayment = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId ? { ...p, settlementStatus: 'Settled' } : p
      ),
    }));
  };

  const addExpense = (expense: Omit<ExpenseRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: generateId('EXP') }, ...prev.expenses],
    }));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const tempId = generateId('PRD');
    setState((prev) => ({
      ...prev,
      products: [{ ...product, id: tempId }, ...prev.products],
    }));

    if (authenticatedOwner && getStoredAuthToken()) {
      createProductApi(product)
        .then((savedDto) => {
          const mapped = mapBackendProductToUi(savedDto);
          setState((prev) => ({
            ...prev,
            products: prev.products.map((p) => (p.id === tempId ? mapped : p)),
          }));
        })
        .catch(() => {
          // Keep optimistic local item if backend call fails
        });
    }
  };

  const adjustProductStock = (productId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stockQty: Math.max(p.reservedQty, p.stockQty + delta) } : p
      ),
    }));
  };

  const addMaterial = (material: Omit<RawMaterial, 'id' | 'lastUpdated'>) => {
    setState((prev) => ({
      ...prev,
      materials: [
        { ...material, id: generateId('MAT'), lastUpdated: '2026-12-03' },
        ...prev.materials,
      ],
    }));
  };

  const adjustMaterialStock = (materialId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) =>
        m.id === materialId
          ? { ...m, stockQty: Math.max(0, m.stockQty + delta), lastUpdated: '2026-12-03' }
          : m
      ),
    }));
  };

  const addProductionBatch = (batch: Omit<ProductionBatch, 'id'>) => {
    setState((prev) => ({
      ...prev,
      productionBatches: [{ ...batch, id: generateId('BAT') }, ...prev.productionBatches],
    }));
  };

  const updateBatchStatus = (batchId: string, status: ProductionBatch['status']) => {
    setState((prev) => {
      const target = prev.productionBatches.find((b) => b.id === batchId);
      if (!target || target.status === status) return prev;
      const shouldIncrementProduct = target.status !== 'Completed' && status === 'Completed';
      return {
        ...prev,
        productionBatches: prev.productionBatches.map((b) =>
          b.id === batchId ? { ...b, status } : b
        ),
        products: shouldIncrementProduct
          ? prev.products.map((p) =>
              p.id === target.productId ? { ...p, stockQty: p.stockQty + target.quantity } : p
            )
          : prev.products,
      };
    });
  };

  const addCustomer = (customer: Omit<Customer, 'id' | 'joinedDate'>): Customer => {
    const newCustomer: Customer = {
      ...customer,
      id: generateId('CUST'),
      joinedDate: '2026-12-03',
    };
    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
    }));
    return newCustomer;
  };

  const createPurchaseOrder = (po: Omit<PurchaseOrder, 'id' | 'poNumber'>) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: [
        {
          ...po,
          id: generateId('PO'),
          poNumber: `PO-${404 + prev.purchaseOrders.length}`,
        },
        ...prev.purchaseOrders,
      ],
    }));
  };

  const approvePurchaseOrder = (poId: string) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((po) =>
        po.id === poId ? { ...po, status: 'Ordered' } : po
      ),
    }));
  };

  const receivePurchaseOrder = (poId: string) => {
    setState((prev) => {
      const target = prev.purchaseOrders.find((p) => p.id === poId);
      if (!target || target.status === 'Received') return prev;
      return {
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((po) =>
          po.id === poId ? { ...po, status: 'Received' } : po
        ),
        materials: prev.materials.map((m) =>
          m.id === target.materialId
            ? { ...m, stockQty: m.stockQty + target.quantity, lastUpdated: '2026-12-03' }
            : m
        ),
      };
    });
  };

  const payPurchaseOrder = (poId: string, method: PaymentMethod) => {
    setState((prev) => {
      const target = prev.purchaseOrders.find((p) => p.id === poId);
      if (!target || target.paymentStatus === 'Paid') return prev;
      return {
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((po) =>
          po.id === poId ? { ...po, paymentStatus: 'Paid' } : po
        ),
        expenses: [
          {
            id: generateId('EXP'),
            date: '2026-12-03',
            category: 'Raw Materials',
            description: `${target.poNumber} settlement — ${target.materialName} (${target.vendorName})`,
            amount: target.totalCost,
            paymentMethod: method,
            vendorId: target.vendorId,
            status: 'Paid',
          },
          ...prev.expenses,
        ],
      };
    });
  };

  const addEmployee = (emp: Omit<Employee, 'id'>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, zeroEmployeeMode: false },
      employees: [...prev.employees, { ...emp, id: generateId('EMP') }],
    }));
  };

  const removeEmployee = (empId: string) => {
    setState((prev) => {
      const remaining = prev.employees.filter((e) => e.id !== empId);
      return {
        ...prev,
        employees: remaining,
        profile: {
          ...prev.profile,
          zeroEmployeeMode: remaining.length === 0 ? true : prev.profile.zeroEmployeeMode,
        },
        tasks: prev.tasks.map((t) =>
          t.assignedEmployeeId === empId
            ? { ...t, assignedEmployeeId: undefined, assignedLabel: `${prev.profile.ownerName} (Owner)` }
            : t
        ),
      };
    });
  };

  const updateEmployeeAttendance = (empId: string, attendanceStatus: Employee['attendanceStatus']) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === empId ? { ...e, attendanceStatus } : e)),
    }));
  };

  const addTask = (task: Omit<WorkTask, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: generateId('TSK') }, ...prev.tasks],
    }));
  };

  const toggleTaskStatus = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const next: WorkTask['status'] =
          t.status === 'Pending' ? 'In Progress' : t.status === 'In Progress' ? 'Completed' : 'Pending';
        return { ...t, status: next };
      }),
    }));
  };

  const createCampaign = (campaign: Omit<Campaign, 'id' | 'conversions' | 'revenueGenerated'>) => {
    setState((prev) => ({
      ...prev,
      campaigns: [
        { ...campaign, id: generateId('CMP'), conversions: 0, revenueGenerated: 0 },
        ...prev.campaigns,
      ],
    }));
  };

  const updateCampaignStatus = (campaignId: string, status: Campaign['status']) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => (c.id === campaignId ? { ...c, status } : c)),
    }));
  };

  const createDiscount = (discount: Omit<DiscountOffer, 'id'>) => {
    setState((prev) => ({
      ...prev,
      discounts: [{ ...discount, id: generateId('DSC') }, ...prev.discounts],
    }));
  };

  const toggleDiscountStatus = (discountId: string) => {
    setState((prev) => ({
      ...prev,
      discounts: prev.discounts.map((d) =>
        d.id === discountId
          ? { ...d, status: d.status === 'Active' ? 'Paused' : 'Active' }
          : d
      ),
    }));
  };

  const updateExhibitionStatus = (
    exhibitionId: string,
    status: ExhibitionOpportunity['status']
  ) => {
    setState((prev) => ({
      ...prev,
      exhibitions: prev.exhibitions.map((ex) => (ex.id === exhibitionId ? { ...ex, status } : ex)),
    }));
  };

  const updateDecisionStatus = (decisionId: string, status: DecisionStatus) => {
    setState((prev) => {
      const target = prev.decisions.find((d) => d.id === decisionId);
      let nextPOs = prev.purchaseOrders;
      let nextCampaigns = prev.campaigns;
      let nextExhibitions = prev.exhibitions;

      if (target && status === 'Approved') {
        if (target.id === 'DEC-01') {
          nextPOs = nextPOs.map((po) =>
            po.status === 'Quotation Awaiting Approval' ? { ...po, status: 'Ordered' } : po
          );
        }
        if (target.id === 'DEC-04') {
          nextExhibitions = nextExhibitions.map((ex) =>
            ex.id === 'EXH-01' ? { ...ex, status: 'Applied' } : ex
          );
        }
        if (target.id === 'DEC-05') {
          nextCampaigns = nextCampaigns.map((c) =>
            c.id === 'CMP-01' ? { ...c, status: 'Active' } : c
          );
        }
      }

      return {
        ...prev,
        decisions: prev.decisions.map((d) => (d.id === decisionId ? { ...d, status } : d)),
        purchaseOrders: nextPOs,
        campaigns: nextCampaigns,
        exhibitions: nextExhibitions,
      };
    });
  };

  const approveWhatsAppDraft = (draftId: string, confirmImmediately: boolean): Order | null => {
    const draft = state.whatsappDrafts.find((w) => w.id === draftId);
    if (!draft || draft.status !== 'Pending Owner Review') return null;

    const created = createOrder({
      customerId: draft.identifiedCustomerId,
      customerLabel: draft.customerName,
      isAnonymousWalkIn: false,
      channel: 'WhatsApp',
      items: draft.draftOrderItems,
      customisationSummary: draft.draftCustomisationNote,
      fulfillmentType: 'Delivery',
      deadlineDate: draft.draftDeadline,
      status: confirmImmediately ? 'Confirmed' : 'Awaiting Confirmation',
      paidAmount: 0,
      paymentMethod: 'UPI',
      notes: `Created from WhatsApp draft ${draft.id} after owner approval.`,
      sourceRef: draft.id,
    });

    setState((prev) => ({
      ...prev,
      whatsappDrafts: prev.whatsappDrafts.map((w) =>
        w.id === draftId
          ? {
              ...w,
              status: 'Approved & Converted',
              outgoingReplyStatus: 'Approved to Send (Simulated)',
            }
          : w
      ),
    }));

    return created;
  };

  const dismissWhatsAppDraft = (draftId: string) => {
    setState((prev) => ({
      ...prev,
      whatsappDrafts: prev.whatsappDrafts.map((w) =>
        w.id === draftId ? { ...w, status: 'Dismissed', outgoingReplyStatus: 'Not Needed' } : w
      ),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_BUSINESS_STATE);
  };

  return (
    <BusinessContext.Provider
      value={{
        state,
        metrics,
        backendReachable,
        databaseConnected,
        authenticatedOwner,
        authBusy,
        authError,
        loginToBackend,
        registerToBackend,
        logoutBackend,
        syncProfileToBackend,
        refreshBackendHealth,
        updateProfile,
        createOrder,
        updateOrderStatus,
        recordPayment,
        settlePendingPayment,
        addExpense,
        addProduct,
        adjustProductStock,
        addMaterial,
        adjustMaterialStock,
        addProductionBatch,
        updateBatchStatus,
        addCustomer,
        createPurchaseOrder,
        approvePurchaseOrder,
        receivePurchaseOrder,
        payPurchaseOrder,
        addEmployee,
        removeEmployee,
        updateEmployeeAttendance,
        addTask,
        toggleTaskStatus,
        createCampaign,
        updateCampaignStatus,
        createDiscount,
        toggleDiscountStatus,
        updateExhibitionStatus,
        updateDecisionStatus,
        approveWhatsAppDraft,
        dismissWhatsAppDraft,
        resetDemoData,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusiness must be used inside BusinessProvider');
  return ctx;
}
