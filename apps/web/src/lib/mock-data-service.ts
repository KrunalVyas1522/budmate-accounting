// Mock Data Service with CRUD Operations
// This simulates API calls with local state management

import {
  Invoice, InvoiceStatus, PaymentStatus,
  Contact, ContactType, 
  Expense, ExpenseStatus,
  Purchase, 
  Employee, 
  Payslip, 
  Payment, PaymentMethod,
  BankAccount,
  
  CRMLead, 
  TeamMember, 
  
  ScannedDocument
  ,
} from '@/types';

// Import initial mock data
import {
  mockInvoices as initialInvoices,
  mockContacts as initialContacts,
  mockExpenses as initialExpenses,
  mockPurchases as initialPurchases,
  mockEmployees as initialEmployees,
  mockPayslips as initialPayslips,
  mockPayments as initialPayments,
  mockBankAccounts as initialBankAccounts,
  mockCRMLeads as initialCRMLeads,
  mockTeamMembers as initialTeamMembers,
  mockScannedDocuments as initialScannedDocuments,
} from './mock-data';

// ============================================================================
// INVOICE SERVICE
// ============================================================================
class InvoiceService {
  private invoices: Invoice[] = [...initialInvoices];
  private listeners: (() => void)[] = [];

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  getAll(): Invoice[] {
    return [...this.invoices];
  }

  getById(id: string): Invoice | undefined {
    return this.invoices.find((inv) => inv.id === id);
  }

  create(invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>): Invoice {
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.invoices.unshift(newInvoice);
    this.notify();
    return newInvoice;
  }

  update(id: string, updates: Partial<Invoice>): Invoice | undefined {
    const index = this.invoices.findIndex((inv) => inv.id === id);
    if (index === -1) return undefined;
    
    this.invoices[index] = {
      ...this.invoices[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.notify();
    return this.invoices[index];
  }

  delete(id: string): boolean {
    const index = this.invoices.findIndex((inv) => inv.id === id);
    if (index === -1) return false;
    this.invoices.splice(index, 1);
    this.notify();
    return true;
  }

  recordPayment(id: string, amount: number, _method: PaymentMethod, _reference?: string): Invoice | undefined {
    const invoice = this.getById(id);
    if (!invoice) return undefined;

    const newPaid = invoice.amountPaid + amount;
    const newBalance = invoice.totalAmount - newPaid;
    
    const paymentStatus: PaymentStatus = newBalance <= 0 ? PaymentStatus.FULL : 
      newPaid > 0 ? PaymentStatus.PARTIAL : PaymentStatus.PENDING;
    
    const status: InvoiceStatus = newBalance <= 0 ? InvoiceStatus.PAID : invoice.status;

    return this.update(id, {
      amountPaid: newPaid,
      balanceDue: newBalance,
      paymentStatus,
      status,
      paidAt: newBalance <= 0 ? new Date().toISOString() : invoice.paidAt,
    });
  }
}

// ============================================================================
// CONTACT SERVICE
// ============================================================================
class ContactService {
  private contacts: Contact[] = [...initialContacts];
  private listeners: (() => void)[] = [];

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  getAll(): Contact[] {
    return [...this.contacts];
  }

  getById(id: string): Contact | undefined {
    return this.contacts.find((c) => c.id === id);
  }

  getCustomers(): Contact[] {
    return this.contacts.filter((c) => c.type === ContactType.CUSTOMER || c.type === ContactType.BOTH);
  }

  getVendors(): Contact[] {
    return this.contacts.filter((c) => c.type === ContactType.VENDOR || c.type === ContactType.BOTH);
  }

  create(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>): Contact {
    const newContact: Contact = {
      ...contact,
      id: `contact-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.contacts.unshift(newContact);
    this.notify();
    return newContact;
  }

  update(id: string, updates: Partial<Contact>): Contact | undefined {
    const index = this.contacts.findIndex((c) => c.id === id);
    if (index === -1) return undefined;
    
    this.contacts[index] = {
      ...this.contacts[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.notify();
    return this.contacts[index];
  }

  delete(id: string): boolean {
    const index = this.contacts.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.contacts.splice(index, 1);
    this.notify();
    return true;
  }
}

// ============================================================================
// EXPENSE SERVICE
// ============================================================================
class ExpenseService {
  private expenses: Expense[] = [...initialExpenses];

  getAll(): Expense[] {
    return [...this.expenses];
  }

  getById(id: string): Expense | undefined {
    return this.expenses.find((e) => e.id === id);
  }

  create(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Expense {
    const newExpense: Expense = {
      ...expense,
      id: `exp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.expenses.unshift(newExpense);
    return newExpense;
  }

  update(id: string, updates: Partial<Expense>): Expense | undefined {
    const index = this.expenses.findIndex((e) => e.id === id);
    if (index === -1) return undefined;
    
    this.expenses[index] = {
      ...this.expenses[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.expenses[index];
  }

  delete(id: string): boolean {
    const index = this.expenses.findIndex((e) => e.id === id);
    if (index === -1) return false;
    this.expenses.splice(index, 1);
    return true;
  }

  getStats() {
    return {
      totalExpenses: this.expenses.length,
      totalAmount: this.expenses.reduce((sum, e) => sum + e.totalAmount, 0),
      pendingCount: this.expenses.filter((e) => e.status === ExpenseStatus.PENDING).length,
      pendingAmount: this.expenses
        .filter((e) => e.status === ExpenseStatus.PENDING)
        .reduce((sum, e) => sum + e.totalAmount, 0),
    };
  }
}

// ============================================================================
// PURCHASE SERVICE
// ============================================================================
class PurchaseService {
  private purchases: Purchase[] = [...initialPurchases];

  getAll(): Purchase[] {
    return [...this.purchases];
  }

  getById(id: string): Purchase | undefined {
    return this.purchases.find((p) => p.id === id);
  }

  create(purchase: Omit<Purchase, 'id' | 'createdAt' | 'updatedAt'>): Purchase {
    const newPurchase: Purchase = {
      ...purchase,
      id: `pur-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.purchases.unshift(newPurchase);
    return newPurchase;
  }

  update(id: string, updates: Partial<Purchase>): Purchase | undefined {
    const index = this.purchases.findIndex((p) => p.id === id);
    if (index === -1) return undefined;
    
    this.purchases[index] = {
      ...this.purchases[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.purchases[index];
  }

  delete(id: string): boolean {
    const index = this.purchases.findIndex((p) => p.id === id);
    if (index === -1) return false;
    this.purchases.splice(index, 1);
    return true;
  }
}

// ============================================================================
// EMPLOYEE & PAYROLL SERVICE
// ============================================================================
class EmployeeService {
  private employees: Employee[] = [...initialEmployees];
  private payslips: Payslip[] = [...initialPayslips];

  getAll(): Employee[] {
    return [...this.employees];
  }

  getById(id: string): Employee | undefined {
    return this.employees.find((e) => e.id === id);
  }

  create(employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>): Employee {
    const newEmployee: Employee = {
      ...employee,
      id: `emp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.employees.unshift(newEmployee);
    return newEmployee;
  }

  update(id: string, updates: Partial<Employee>): Employee | undefined {
    const index = this.employees.findIndex((e) => e.id === id);
    if (index === -1) return undefined;
    
    this.employees[index] = {
      ...this.employees[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.employees[index];
  }

  delete(id: string): boolean {
    const index = this.employees.findIndex((e) => e.id === id);
    if (index === -1) return false;
    this.employees.splice(index, 1);
    return true;
  }

  getPayslips(employeeId?: string): Payslip[] {
    if (employeeId) {
      return this.payslips.filter((p) => p.employeeId === employeeId);
    }
    return [...this.payslips];
  }

  createPayslip(payslip: Omit<Payslip, 'id' | 'createdAt' | 'updatedAt'>): Payslip {
    const newPayslip: Payslip = {
      ...payslip,
      id: `pay-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.payslips.unshift(newPayslip);
    return newPayslip;
  }
}

// ============================================================================
// PAYMENT SERVICE
// ============================================================================
class PaymentService {
  private payments: Payment[] = [...initialPayments];
  private bankAccounts: BankAccount[] = [...initialBankAccounts];

  getAll(): Payment[] {
    return [...this.payments];
  }

  getById(id: string): Payment | undefined {
    return this.payments.find((p) => p.id === id);
  }

  create(payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>): Payment {
    const newPayment: Payment = {
      ...payment,
      id: `pay-tr-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.payments.unshift(newPayment);
    return newPayment;
  }

  update(id: string, updates: Partial<Payment>): Payment | undefined {
    const index = this.payments.findIndex((p) => p.id === id);
    if (index === -1) return undefined;
    
    this.payments[index] = {
      ...this.payments[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.payments[index];
  }

  delete(id: string): boolean {
    const index = this.payments.findIndex((p) => p.id === id);
    if (index === -1) return false;
    this.payments.splice(index, 1);
    return true;
  }

  getBankAccounts(): BankAccount[] {
    return [...this.bankAccounts];
  }
}

// ============================================================================
// CRM SERVICE
// ============================================================================
class CRMService {
  private leads: CRMLead[] = [...initialCRMLeads];

  getAll(): CRMLead[] {
    return [...this.leads];
  }

  getById(id: string): CRMLead | undefined {
    return this.leads.find((l) => l.id === id);
  }

  create(lead: Omit<CRMLead, 'id' | 'createdAt' | 'updatedAt'>): CRMLead {
    const newLead: CRMLead = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.leads.unshift(newLead);
    return newLead;
  }

  update(id: string, updates: Partial<CRMLead>): CRMLead | undefined {
    const index = this.leads.findIndex((l) => l.id === id);
    if (index === -1) return undefined;
    
    this.leads[index] = {
      ...this.leads[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.leads[index];
  }

  delete(id: string): boolean {
    const index = this.leads.findIndex((l) => l.id === id);
    if (index === -1) return false;
    this.leads.splice(index, 1);
    return true;
  }
}

// ============================================================================
// DOCUMENT SCANNING SERVICE
// ============================================================================
class DocumentService {
  private documents: ScannedDocument[] = [...initialScannedDocuments];

  getAll(): ScannedDocument[] {
    return [...this.documents];
  }

  getById(id: string): ScannedDocument | undefined {
    return this.documents.find((d) => d.id === id);
  }

  create(document: Omit<ScannedDocument, 'id' | 'createdAt' | 'updatedAt'>): ScannedDocument {
    const newDocument: ScannedDocument = {
      ...document,
      id: `doc-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.documents.unshift(newDocument);
    return newDocument;
  }

  update(id: string, updates: Partial<ScannedDocument>): ScannedDocument | undefined {
    const index = this.documents.findIndex((d) => d.id === id);
    if (index === -1) return undefined;
    
    this.documents[index] = {
      ...this.documents[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.documents[index];
  }

  delete(id: string): boolean {
    const index = this.documents.findIndex((d) => d.id === id);
    if (index === -1) return false;
    this.documents.splice(index, 1);
    return true;
  }
}

// ============================================================================
// TEAM SERVICE
// ============================================================================
class TeamService {
  private members: TeamMember[] = [...initialTeamMembers];

  getAll(): TeamMember[] {
    return [...this.members];
  }

  getById(id: string): TeamMember | undefined {
    return this.members.find((m) => m.id === id);
  }

  create(member: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>): TeamMember {
    const newMember: TeamMember = {
      ...member,
      id: `tm-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.members.unshift(newMember);
    return newMember;
  }

  update(id: string, updates: Partial<TeamMember>): TeamMember | undefined {
    const index = this.members.findIndex((m) => m.id === id);
    if (index === -1) return undefined;
    
    this.members[index] = {
      ...this.members[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.members[index];
  }

  delete(id: string): boolean {
    const index = this.members.findIndex((m) => m.id === id);
    if (index === -1) return false;
    this.members.splice(index, 1);
    return true;
  }
}
 

// ============================================================================
// EXPORT MOCK DATA
// ============================================================================
export { mockPayslips } from './mock-data';

// ============================================================================
// EXPORT SINGLETON INSTANCES
// ============================================================================
export const invoiceService = new InvoiceService();
export const contactService = new ContactService();
export const expenseService = new ExpenseService();
export const purchaseService = new PurchaseService();
export const employeeService = new EmployeeService();
export const paymentService = new PaymentService();
export const crmService = new CRMService();
export const documentService = new DocumentService();
export const teamService = new TeamService();

// For components that need reactive state, we'll use React state with these services
// This allows us to trigger re-renders when data changes
let listeners: (() => void)[] = [];

export function subscribe(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

export function notifyListeners() {
  listeners.forEach((listener) => listener());
}
