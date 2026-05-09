// Frontend Type Definitions

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  FULL = 'FULL',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export enum ContactType {
  CUSTOMER = 'CUSTOMER',
  VENDOR = 'VENDOR',
  BOTH = 'BOTH',
}

export enum ContactStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum UserRole {
  ADMIN = 'ADMIN',
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  ACCOUNTANT = 'ACCOUNTANT',
  SALES = 'SALES',
  CUSTOMER = 'CUSTOMER',
  AGENCY = 'AGENCY',
  VIEWER = 'VIEWER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING',
  SUSPENDED = 'SUSPENDED',
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  discountAmount?: number;
}

export interface TaxBreakup {
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  cess?: number;
}

export interface CustomerSnapshot {
  id: string;
  displayName: string;
  companyName?: string;
  gstin?: string;
  phone?: string;
  email?: string;
  billingAddress: Address;
  shippingAddress?: Address;
}

export interface Invoice {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  customerId: string;
  customer?: Contact;
  customerSnapshot: CustomerSnapshot;
  items: InvoiceItem[];
  subtotal: number;
  totalTaxAmount: number;
  totalAmount: number;
  discountAmount: number;
  amountPaid: number;
  balanceDue: number;
  taxBreakup: TaxBreakup;
  notes?: string;
  termsAndConditions?: string;
  status: InvoiceStatus;
  paymentStatus: PaymentStatus;
  cancellationReason?: string;
  irn?: string;
  qrCodeUrl?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
  viewedAt?: string;
  paidAt?: string;
  cess?: number;
  totalPaid?: number;
  paymentHistory?: Payment[];
}

export interface Contact {
  id: string;
  tenantId: string;
  type: ContactType;
  status: ContactStatus;
  displayName: string;
  companyName?: string;
  gstin?: string;
  pan?: string;
  phone?: string;
  email?: string;
  billingLine1?: string;
  billingLine2?: string;
  billingCity?: string;
  billingState?: string;
  billingPincode?: string;
  billingCountry?: string;
  shippingLine1?: string;
  shippingLine2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPincode?: string;
  shippingCountry?: string;
  paymentTermsDays?: number;
  notes?: string;
  openingBalance: number;
  currentBalance: number;
  leadScore?: number;
  totalInvoiced?: number;
  billingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  shippingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  tenantId: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface Tenant {
  id: string;
  gstin: string;
  tradeName: string;
  legalName?: string;
  address: Address;
  phone?: string;
  email?: string;
  pan?: string;
  state?: string;
  subscriptionTier: string;
  settings?: {
    invoice?: {
      prefix?: string;
      termsAndConditions?: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  totalCustomers: number;
  outstandingAmount: number;
  monthlyGrowth: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  expenses: number;
}

export interface InvoiceStatusDistribution {
  status: string;
  count: number;
  amount: number;
}

// Expense & Purchase Types
export enum ExpenseCategory {
  OFFICE_SUPPLIES = 'OFFICE_SUPPLIES',
  UTILITIES = 'UTILITIES',
  RENT = 'RENT',
  TRAVEL = 'TRAVEL',
  MEALS = 'MEALS',
  ENTERTAINMENT = 'ENTERTAINMENT',
  MAINTENANCE = 'MAINTENANCE',
  INSURANCE = 'INSURANCE',
  PROFESSIONAL_SERVICES = 'PROFESSIONAL_SERVICES',
  MARKETING = 'MARKETING',
  IT_SOFTWARE = 'IT_SOFTWARE',
  SALARIES = 'SALARIES',
  OTHER = 'OTHER',
}

export enum ExpenseStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REIMBURSED = 'REIMBURSED',
  PAID = 'PAID',
}

export interface Expense {
  id: string;
  tenantId: string;
  vendorId?: string;
  vendor?: Contact;
  category: ExpenseCategory;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  description: string;
  expenseDate: string;
  receiptUrl?: string;
  receiptData?: {
    ocrText?: string;
    extractedMerchant?: string;
    extractedAmount?: number;
    extractedDate?: string;
  };
  status: ExpenseStatus;
  approvedBy?: string;
  approvedAt?: string;
  paymentMethod?: string;
  referenceNumber?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseItem {
  id: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
}

export enum PurchaseStatus {
  DRAFT = 'DRAFT',
  ORDERED = 'ORDERED',
  RECEIVED = 'RECEIVED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}

export interface Purchase {
  id: string;
  tenantId: string;
  purchaseNumber: string;
  orderDate: string;
  dueDate?: string;
  receivedDate?: string;
  vendorId: string;
  vendor?: Contact;
  items: PurchaseItem[];
  subtotal: number;
  totalTaxAmount: number;
  totalAmount: number;
  discountAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: PurchaseStatus;
  notes?: string;
  termsAndConditions?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Employee & Payroll Types
export enum EmployeeStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  TERMINATED = 'TERMINATED',
}

export interface Employee {
  id: string;
  tenantId: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  department: string;
  designation: string;
  joiningDate: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  pan: string;
  aadhar?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankName?: string;
  basicSalary: number;
  allowances: {
    hra?: number;
    da?: number;
    conveyance?: number;
    medical?: number;
    special?: number;
    other?: number;
  };
  deductions: {
    pf?: number;
    tds?: number;
    professionalTax?: number;
    other?: number;
  };
  status: EmployeeStatus;
  address?: Address;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  createdAt: string;
  updatedAt: string;
}

export enum PayslipStatus {
  DRAFT = 'DRAFT',
  GENERATED = 'GENERATED',
  PAID = 'PAID',
}

export interface Payslip {
  id: string;
  tenantId: string;
  employeeId: string;
  employee?: Employee;
  month: number;
  year: number;
  payslipNumber: string;
  basicSalary: number;
  allowances: {
    hra: number;
    da: number;
    conveyance: number;
    medical: number;
    special: number;
    other: number;
  };
  grossSalary: number;
  deductions: {
    pf: number;
    tds: number;
    professionalTax: number;
    other: number;
  };
  totalDeductions: number;
  netSalary: number;
  workingDays: number;
  presentDays: number;
  leaveDays: number;
  status: PayslipStatus;
  paidAt?: string;
  paidBy?: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

// Payment & Transaction Types
export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  UPI = 'UPI',
  CHEQUE = 'CHEQUE',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  NEFT = 'NEFT',
  RTGS = 'RTGS',
  IMPS = 'IMPS',
  CARD = 'CARD',
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  INVOICE_PAYMENT = 'INVOICE_PAYMENT',
  PURCHASE_PAYMENT = 'PURCHASE_PAYMENT',
  EXPENSE_PAYMENT = 'EXPENSE_PAYMENT',
  SALARY_PAYMENT = 'SALARY_PAYMENT',
  REFUND = 'REFUND',
  ADJUSTMENT = 'ADJUSTMENT',
  TRANSFER = 'TRANSFER',
}

export interface Payment {
  id: string;
  tenantId: string;
  transactionNumber: string;
  transactionType: TransactionType;
  referenceId?: string;
  referenceType?: 'INVOICE' | 'PURCHASE' | 'EXPENSE' | 'PAYSLIP';
  contactId?: string;
  contact?: Contact;
  amount: number;
  method: PaymentMethod;
  bankAccount?: string;
  chequeNumber?: string;
  transactionId?: string;
  paymentDate: string;
  notes?: string;
  reference?: string;
  status: PaymentStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Transaction Types (for bank transactions)
export interface Transaction {
  id: string;
  tenantId: string;
  transactionDate: string;
  description: string;
  category: string;
  type: TransactionType;
  amount: number;
  balance: number;
  reference?: string;
  bankAccountId?: string;
  createdAt: string;
  updatedAt: string;
}

// Bank Account Types
export interface BankAccount {
  id: string;
  tenantId: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  branchName?: string;
  ifscCode: string;
  accountType: 'SAVINGS' | 'CURRENT' | 'OVERDRAFT';
  openingBalance: number;
  currentBalance: number;
  isDefault: boolean;
  upiId?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

// Compliance & GST Types
export enum GSTRType {
  GSTR1 = 'GSTR1',
  GSTR3B = 'GSTR3B',
  GSTR4 = 'GSTR4',
  GSTR9 = 'GSTR9',
  GSTR9C = 'GSTR9C',
  CMP08 =  'CMP08',
  IFF = 'IFF',
  QRMP = 'QRMP',
}

// Alias for compliance page compatibility
export const GstReturnType = GSTRType;
export type GstReturnType = GSTRType;

export enum FilingStatus {
  NOT_FILED = 'NOT_FILED',
  PENDING = 'PENDING',
  FILE_UPLOADED = 'FILE_UPLOADED',
  FILED = 'FILED',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  ERROR = 'ERROR',
}

// Alias for compliance page compatibility
export const GstReturnStatus = FilingStatus;
export type GstReturnStatus = FilingStatus;

export interface GSTReturn {
  id: string;
  tenantId: string;
  returnType: GSTRType;
  month?: number;
  quarter?: number;
  year: number;
  periodLabel: string;
  dueDate: string;
  filedDate?: string;
  status: FilingStatus;
  totalTaxableValue: number;
  totalTaxAmount: number;
  totalIgst: number;
  totalCgst: number;
  totalSgst: number;
  jsonFileUrl?: string;
  invoiceSummary?: {
    totalInvoices: number;
    b2bCount: number;
    b2cCount: number;
    exportCount: number;
    nilRatedCount: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceReminder {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  complianceType: 'GST' | 'TDS' | 'INCOME_TAX' | 'ROC' | 'PF' | 'ESI' | 'PT';
  dueDate: string;
  status: 'PENDING' | 'COMPLETED' | 'OVERDUE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  referenceNumber?: string;
  notes?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Alias for compliance page compatibility
export type ComplianceAlert = ComplianceReminder & {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
};

// CRM Types
export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  PROPOSAL = 'PROPOSAL',
  NEGOTIATION = 'NEGOTIATION',
  CONVERTED = 'CONVERTED',
  WON = 'WON',
  LOST = 'LOST',
}

export enum LeadSource {
  WEBSITE = 'WEBSITE',
  REFERRAL = 'REFERRAL',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  COLD_CALL = 'COLD_CALL',
  EMAIL = 'EMAIL',
  OTHER = 'OTHER',
}

export interface CRMLead {
  id: string;
  tenantId: string;
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  source: LeadSource;
  status: LeadStatus;
  estimatedValue?: number;
  probability?: number;
  expectedCloseDate?: string;
  assignedTo?: string;
  notes?: string;
  activities?: CRMActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface CRMActivity {
  id: string;
  leadId: string;
  type: 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE' | 'TASK';
  subject: string;
  description?: string;
  dueDate?: string;
  completedAt?: string;
  createdBy: string;
  createdAt: string;
}

export enum OpportunityStatus {
  NEW = 'NEW',
  QUALIFIED = 'QUALIFIED',
  PROPOSAL = 'PROPOSAL',
  NEGOTIATION = 'NEGOTIATION',
  WON = 'WON',
  LOST = 'LOST',
  CLOSED_WON = 'CLOSED_WON',
  CLOSED_LOST = 'CLOSED_LOST',
}

export interface Opportunity {
  id: string;
  tenantId: string;
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  source?: string;
  customerId?: string;
  value: number;
  status: OpportunityStatus;
  probability: number;
  expectedCloseDate: string;
  assignedTo?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export enum InteractionType {
  CALL = 'CALL',
  EMAIL = 'EMAIL',
  MEETING = 'MEETING',
  NOTE = 'NOTE',
  TASK = 'TASK',
}

export interface Interaction {
  id: string;
  opportunityId: string;
  type: InteractionType;
  subject: string;
  description?: string;
  dueDate?: string;
  contactId?: string;
  notes?: string;
  completedAt?: string;
  createdBy: string;
  createdAt: string;
}

// OCR & Document Types
export enum DocumentType {
  INVOICE = 'INVOICE',
  RECEIPT = 'RECEIPT',
  BILL = 'BILL',
  STATEMENT = 'STATEMENT',
  ID_PROOF = 'ID_PROOF',
  TAX_DOCUMENT = 'TAX_DOCUMENT',
  OTHER = 'OTHER',
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
  VERIFIED = 'VERIFIED',
}

export interface ScannedDocument {
  id: string;
  tenantId: string;
  documentType: DocumentType;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  status: DocumentStatus;
  extractedData?: {
    vendorName?: string;
    invoiceNumber?: string;
    invoiceDate?: string;
    dueDate?: string;
    totalAmount?: number;
    taxAmount?: number;
    items?: Array<{
      description: string;
      amount: number;
    }>;
    rawText?: string;
  };
  confidence?: number;
  matchedInvoiceId?: string;
  matchedExpenseId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Multi-user & Team Types
export enum Permission {
  VIEW_DASHBOARD = 'VIEW_DASHBOARD',
  MANAGE_INVOICES = 'MANAGE_INVOICES',
  MANAGE_EXPENSES = 'MANAGE_EXPENSES',
  MANAGE_PURCHASES = 'MANAGE_PURCHASES',
  MANAGE_CONTACTS = 'MANAGE_CONTACTS',
  MANAGE_PAYROLL = 'MANAGE_PAYROLL',
  MANAGE_PAYMENTS = 'MANAGE_PAYMENTS',
  MANAGE_COMPLIANCE = 'MANAGE_COMPLIANCE',
  MANAGE_REPORTS = 'MANAGE_REPORTS',
  MANAGE_SETTINGS = 'MANAGE_SETTINGS',
  MANAGE_USERS = 'MANAGE_USERS',
  VIEW_REPORTS = 'VIEW_REPORTS',
  APPROVE_EXPENSES = 'APPROVE_EXPENSES',
}

export interface TeamMember {
  id: string;
  tenantId: string;
  userId: string;
  user?: User;
  role: UserRole;
  permissions: Permission[];
  department?: string;
  reportingTo?: string;
  joinedAt: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

// Tax & Regional Settings
export interface TaxRate {
  id: string;
  tenantId: string;
  hsnCode: string;
  description: string;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate?: number;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
}

export interface RegionalSetting {
  id: string;
  tenantId: string;
  country: string;
  state: string;
  currency: string;
  currencySymbol: string;
  currencyFormat: string;
  dateFormat: string;
  timezone: string;
  fiscalYearStart: string;
  fiscalYearEnd: string;
  language: string;
  gstEnabled: boolean;
  tdsEnabled: boolean;
  vatEnabled: boolean;
  updatedAt: string;
}

// Settings Types
export interface AppSettings {
  tenantId: string;
  invoice: {
    prefix: string;
    startingNumber: number;
    termsAndConditions: string;
    defaultDueDays: number;
    enablePartialPayments: boolean;
    sendReminders: boolean;
    reminderDays: number[];
  };
  notifications: {
    emailEnabled: boolean;
    smsEnabled: boolean;
    whatsappEnabled: boolean;
    invoiceSent: boolean;
    paymentReceived: boolean;
    invoiceOverdue: boolean;
  };
  branding: {
    logo?: string;
    primaryColor?: string;
    accentColor?: string;
    fontFamily?: string;
    customFooter?: string;
  };
  integrations: {
    razorpayEnabled?: boolean;
    razorpayKeyId?: string;
    emailProvider?: 'SMTP' | 'SENDGRID' | 'SES';
    smsProvider?: 'TWILIO' | 'MSG91' | 'TEXTLOCAL';
  };
}

// Report Types
export enum ReportType {
  SALES_SUMMARY = 'SALES_SUMMARY',
  PURCHASES = 'PURCHASES',
  EXPENSES = 'EXPENSES',
  GST = 'GST',
  INVENTORY = 'INVENTORY',
  EXPENSE_SUMMARY = 'EXPENSE_SUMMARY',
  PROFIT_LOSS = 'PROFIT_LOSS',
  BALANCE_SHEET = 'BALANCE_SHEET',
  GST_REPORT = 'GST_REPORT',
  AGING_REPORT = 'AGING_REPORT',
  CUSTOMER_STATEMENT = 'CUSTOMER_STATEMENT',
  VENDOR_STATEMENT = 'VENDOR_STATEMENT',
}

export interface SavedReport {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  reportType: ReportType;
  filters: Record<string, unknown>;
  dateRange: {
    start: string;
    end: string;
  };

  createdBy: string;
  lastRunAt?: string;
  isScheduled: boolean;
  schedule?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';
    dayOfWeek?: number;
    dayOfMonth?: number;
    recipients: string[];
  };
  createdAt: string;
  updatedAt: string;
}

// OCR Types
export enum OcrStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  VERIFIED = 'VERIFIED',
}

export enum OcrDocumentType {
  INVOICE = 'INVOICE',
  RECEIPT = 'RECEIPT',
  BILL = 'BILL',
  EXPENSE = 'EXPENSE',
  PURCHASE_ORDER = 'PURCHASE_ORDER',
  OTHER = 'OTHER',
}

export interface OcrDocument {
  id: string;
  tenantId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  documentType: OcrDocumentType;
  status: OcrStatus;
  confidenceScore?: number;
  extractedData?: Record<string, unknown>;
  uploadedAt: string;
  processedAt?: string;
  verifiedAt?: string;
  uploadedBy: string;
}
