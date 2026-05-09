// GST types for shared package
export interface GSTReturn {
  id: string;
  tenantId: string;
  returnType: GSTRType;
  period: string;
  filingDate?: string;
  status: FilingStatus;
  totalTaxAmount: number;
  createdAt: string;
  updatedAt: string;
}

export enum GSTRType {
  GSTR1 = 'GSTR1',
  GSTR3B = 'GSTR3B',
  GSTR9 = 'GSTR9',
  GSTR4 = 'GSTR4',
  GSTR9C = 'GSTR9C',
  CMP08 = 'CMP08',
  IFF = 'IFF',
  QRMP = 'QRMP',
}

export enum FilingStatus {
  PENDING = 'PENDING',
  FILED = 'FILED',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}
