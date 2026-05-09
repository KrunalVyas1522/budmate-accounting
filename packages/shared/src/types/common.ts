// Common types used across the application

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export type UserRole = 'OWNER' | 'ACCOUNTANT' | 'CUSTOMER' | 'AGENCY';

export type SubscriptionTier = 'STARTER' | 'GROWTH' | 'AGENCY';

export type NotificationType = 
  | 'INVOICE_SENT'
  | 'INVOICE_PAID'
  | 'PAYMENT_RECEIVED'
  | 'GST_DUE'
  | 'GST_FILED'
  | 'ITC_MISMATCH'
  | 'LOW_STOCK'
  | 'USER_INVITED';

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'WHATSAPP';

export interface TaxBreakdown {
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
}
