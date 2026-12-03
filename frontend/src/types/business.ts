export type BusinessMode = 'Manufacturer' | 'Reseller';

export type OwnerPriority =
  | 'Profitability'
  | 'Stability'
  | 'Growth'
  | 'Reduced Workload'
  | 'Cash Preservation';

export type SalesChannel =
  | 'WhatsApp'
  | 'Instagram'
  | 'Direct Sales'
  | 'Phone'
  | 'Exhibitions & Stalls'
  | 'Website'
  | 'Other';

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Paytm';

export type OrderStatus =
  | 'Draft'
  | 'Awaiting Confirmation'
  | 'Confirmed'
  | 'In Production'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled';

export type DecisionStatus = 'Pending' | 'Approved' | 'Rejected' | 'Postponed' | 'Resolved';

export type DecisionCategory =
  | 'Supplier Quotation'
  | 'Customer Customisation'
  | 'Exhibition Deadline'
  | 'Overdue Payment'
  | 'Campaign Approval'
  | 'Material Replenishment'
  | 'Production Risk';

export type RegistrationStatus = 'Registered' | 'Unregistered' | 'Not sure';

export interface BusinessProfile {
  id: string;
  businessName: string;
  tagline: string;
  category: string;
  ownerName: string;
  ownerRole: string;
  location: string;
  businessMode: BusinessMode;
  registrationStatus: RegistrationStatus;
  employeeCount: number;
  preferredLanguage: string;
  ownerWeeklyHoursAvailable: number;
  ownerHoursCommitted: number;
  primaryPriority: OwnerPriority;
  secondaryPriority: OwnerPriority;
  cashReserveTarget: number;
  zeroEmployeeMode: boolean;
  integrations: {
    backendMode: 'Sample Data (Local Store)' | 'Spring Boot API';
    geminiMode: 'Simulated Decision Engine' | 'Live Gemini API';
    whatsappMode: 'Simulated Meta Cloud API' | 'Live Meta Cloud API';
    paytmMode: 'Available (Demo Settlement)' | 'Not Configured';
  };
}

export interface MaterialUsage {
  materialId: string;
  quantityPerUnit: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: 'Earrings' | 'Bracelets' | 'Necklaces' | 'Gift Sets' | 'Custom Jewellery';
  description: string;
  sellingPrice: number;
  estimatedUnitCost?: number; // Optional so owner is never forced to enter all costs on creation
  laborCostPerUnit?: number;
  packagingCostPerUnit?: number;
  stockQty: number;
  reservedQty: number;
  reorderPoint: number;
  productionTimeMins: number;
  isCustomisable: boolean;
  isSlowMoving: boolean;
  unitsSoldLast30Days: number;
  mode: BusinessMode;
  materialsRecipe: MaterialUsage[];
}

export interface RawMaterial {
  id: string;
  name: string;
  category: 'Beads & Pearls' | 'Clay & Base' | 'Findings & Hardware' | 'Packaging & Labels';
  unit: string;
  stockQty: number;
  reorderPoint: number;
  unitCost: number;
  preferredVendorId: string;
  lastUpdated: string;
}

export interface ProductionBatch {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  assignedTo: string;
  dueDate: string;
  status: 'Planned' | 'In Progress' | 'Completed' | 'At Risk';
  linkedOrderId?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  preferredChannel: SalesChannel;
  notes?: string;
  tags: string[];
  joinedDate: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  customisationNote?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string; // Optional for walk-in / exhibition sales
  customerLabel: string; // Customer name or "Walk-in / Exhibition Visitor"
  isAnonymousWalkIn: boolean;
  channel: SalesChannel;
  items: OrderItem[];
  customisationSummary?: string;
  fulfillmentType: 'Delivery' | 'Pickup' | 'Exhibition Stall';
  orderDate: string;
  deadlineDate: string;
  status: OrderStatus;
  totalAmount: number;
  paidAmount: number;
  paymentMethod?: PaymentMethod;
  notes?: string;
  sourceRef?: string; // e.g. WhatsApp draft ID
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId?: string;
  customerLabel: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  type: 'Payment' | 'Partial Payment' | 'Refund';
  settlementStatus: 'Settled' | 'Pending Settlement';
  reference?: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category:
    | 'Raw Materials'
    | 'Packaging'
    | 'Exhibition & Stall'
    | 'Shipping & Courier'
    | 'Marketing'
    | 'Artisan Wages'
    | 'Studio & Utilities';
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  vendorId?: string;
  status: 'Paid' | 'Due';
}

export interface Vendor {
  id: string;
  name: string;
  city: string;
  contactPerson: string;
  phone: string;
  materialsSupplied: string[];
  qualityRating: number; // 1-5
  reliabilityScore: number; // 0-100
  avgDeliveryDays: number;
  minOrderQtyNote: string;
  transportCostEstimate: number;
  paymentTerms: string;
  availabilityNote: string;
  lastQuotedDate: string;
  isQuoteVerified: boolean;
}

export interface VendorQuoteItem {
  vendorId: string;
  materialId: string;
  quotedUnitPrice: number;
  moq: number;
  deliveryDays: number;
  transportFee: number;
  materialSpec: string;
  availability: 'In Stock (Quoted)' | 'Made to Order' | 'Limited Stock';
  quoteDate: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  transportCost: number;
  totalCost: number;
  orderDate: string;
  expectedDate: string;
  status: 'Quotation Awaiting Approval' | 'Approved' | 'Ordered' | 'Received';
  paymentStatus: 'Unpaid' | 'Paid';
  aiNote?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  employmentType: 'Part-time Artisan' | 'Contract Helper' | 'Studio Assistant';
  phone: string;
  weeklyCapacityHours: number;
  assignedHoursThisWeek: number;
  attendanceStatus: 'Present' | 'Half-Day' | 'Leave' | 'Flexible';
  hourlyRate: number;
  skills: string[];
}

export interface WorkTask {
  id: string;
  title: string;
  assignedEmployeeId?: string; // Unassigned or Owner if zero-employee mode
  assignedLabel: string;
  linkedOrderNumber?: string;
  dueDate: string;
  estimatedHours: number;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'High' | 'Normal';
}

export interface Campaign {
  id: string;
  name: string;
  channel: 'Instagram' | 'WhatsApp Broadcast' | 'Exhibition Push' | 'Website';
  status: 'Awaiting Approval' | 'Active' | 'Paused' | 'Completed';
  targetProductIds: string[];
  budget: number;
  estimatedReach: string;
  startDate: string;
  endDate: string;
  conversions: number;
  revenueGenerated: number;
  aiCapacityCheck: string;
}

export interface DiscountOffer {
  id: string;
  title: string;
  code: string;
  discountPercent: number;
  applicableCategory: string;
  minOrderValue: number;
  status: 'Draft' | 'Active' | 'Paused';
  marginImpactNote: string;
}

export interface ExhibitionOpportunity {
  id: string;
  name: string;
  city: string;
  dates: string;
  applicationDeadline: string;
  stallFee: number;
  expectedFootfall: string;
  fitScore: number;
  status: 'Open for Application' | 'Applied' | 'Confirmed' | 'Skipped';
  notes: string;
}

export interface OverlookedDecision {
  id: string;
  title: string;
  category: DecisionCategory;
  whyItMatters: string;
  deadline: string;
  supportingInfo: string;
  consequencesOfDelay: string;
  options: string[];
  status: DecisionStatus;
  linkedRoute: string;
  linkedEntityId?: string;
  urgency: 'High' | 'Medium' | 'Low';
}

export interface BusinessInsight {
  id: string;
  title: string;
  category: 'Sales Trend' | 'Expense Watch' | 'Slow Stock' | 'Cash Flow' | 'Capacity Bottleneck' | 'Opportunity';
  whatHappened: string;
  whyItMatters: string;
  supportingInfo: string;
  suggestedNextStep: string;
  linkedRoute: string;
  ownerConstraintTag: string;
}

export interface WhatsAppDraft {
  id: string;
  customerPhone: string;
  identifiedCustomerId?: string;
  customerName: string;
  receivedAt: string;
  rawMessage: string;
  extractedIntent: 'New Order Enquiry' | 'Customisation Request' | 'Payment Update' | 'Delivery Check';
  draftOrderItems: OrderItem[];
  draftCustomisationNote: string;
  draftDeadline: string;
  suggestedReply: string;
  status: 'Pending Owner Review' | 'Approved & Converted' | 'Dismissed';
  outgoingReplyStatus: 'Awaiting Approval' | 'Approved to Send (Simulated)' | 'Not Needed';
}

export interface ActivityEvent {
  id: string;
  title: string;
  type: 'Delivery' | 'Production' | 'Exhibition' | 'Campaign' | 'Task';
  date: string;
  detail: string;
  linkedRoute: string;
}
