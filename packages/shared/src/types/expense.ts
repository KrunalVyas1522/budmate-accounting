// Expense types for shared package
export interface Expense {
  id: string;
  tenantId: string;
  expenseNumber: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  expenseDate: string;
  status: ExpenseStatus;
  createdAt: string;
  updatedAt: string;
}

export enum ExpenseCategory {
  OFFICE_SUPPLIES = 'OFFICE_SUPPLIES',
  UTILITIES = 'UTILITIES',
  RENT = 'RENT',
  TRAVEL = 'TRAVEL',
  MEALS = 'MEALS',
  SOFTWARE = 'SOFTWARE',
  HARDWARE = 'HARDWARE',
  PROFESSIONAL_SERVICES = 'PROFESSIONAL_SERVICES',
  MARKETING = 'MARKETING',
  OTHER = 'OTHER',
}

export enum ExpenseStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REIMBURSED = 'REIMBURSED',
}
