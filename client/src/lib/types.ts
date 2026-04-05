/**
 * Sales Record Manager - Data Types
 * Defines all data structures for the application
 */

export type CaseType = "new" | "renew" | "replacement";
export type PaymentStatus =
  | "deposit"
  | "balance_paid"
  | "delivery_pending"
  | "done"
  | "full_payment";
export type DeliveryMethod = "courier" | "meetup";

export interface Worker {
  id: string;
  name: string;
  passportNumber: string;
  nationality: string;
}

export interface SalesRecord {
  id: string;
  date: string;
  invoiceNumber: string;
  bossName: string;
  bossPhone: string;
  companyName: string;
  caseType: CaseType;
  salesAmount: number;
  commission: number;
  deposit: number; // Always 1000
  balance: number;
  status: PaymentStatus;
  deliveryMethod?: DeliveryMethod;
  notes?: string;
  workers: Worker[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetrics {
  totalMonthlySales: number;
  totalMonthlyCommission: number;
  totalInvoices: number;
  totalWorkers: number;
  depositCases: number;
  fullPaymentCases: number;
  doneCases: number;
}
