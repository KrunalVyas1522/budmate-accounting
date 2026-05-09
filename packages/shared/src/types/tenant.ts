import { Address, SubscriptionTier } from './common';

export interface Tenant {
  id: string;
  tradeName: string;
  legalName?: string;
  gstin: string;
  pan?: string;
  address: Address;
  phone: string;
  email: string;
  logoUrl?: string;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt?: Date;
  settings: TenantSettings;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantSettings {
  invoice: InvoiceSettings;
  gst: GSTSettings;
  notifications: NotificationSettings;
}

export interface InvoiceSettings {
  defaultPaymentTerms: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  termsAndConditions: string;
  template: string;
}

export interface GSTSettings {
  defaultTaxRate: number;
  authorizedSignatory: string;
  digitalSignatureConfigured: boolean;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  gstReminders: boolean;
  paymentAlerts: boolean;
  invoiceAlerts: boolean;
  dailyDigest: boolean;
}

export interface CreateTenantData {
  tradeName: string;
  legalName?: string;
  gstin: string;
  pan?: string;
  address: Address;
  phone: string;
  email: string;
}
