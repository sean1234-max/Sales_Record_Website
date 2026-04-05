import { SalesRecord, Worker, CaseType } from "./types";

const STORAGE_KEY = "sales_records";

/**
 * Commission calculation logic based on case type and number of workers
 */
export function calculateCommission(
  caseType: CaseType,
  salesAmount: number,
  workerCount: number = 1
): number {
  let baseCommission = 0;

  switch (caseType) {
    case "new":
      // Base = RM3500, Commission = RM350
      // If sales > RM3500: Commission = RM350 + (Sales - RM3500)
      if (salesAmount > 3500) {
        baseCommission = 350 + (salesAmount - 3500);
      } else {
        baseCommission = 350;
      }
      break;

    case "renew":
      // Base = RM1750, Commission = RM150
      // If sales > RM1750: Commission = RM150 + (Sales - RM1750)
      if (salesAmount > 1750) {
        baseCommission = 150 + (salesAmount - 1750);
      } else {
        baseCommission = 150;
      }
      break;

    case "replacement":
      // Fixed = RM500
      baseCommission = 500;
      break;

    default:
      return 0;
  }

  // Multiply commission by number of workers
  return baseCommission * workerCount;
}

/**
 * Get all records from localStorage
 */
export function getAllRecords(): SalesRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading records:", error);
    return [];
  }
}

/**
 * Get record by ID
 */
export function getRecordById(id: string): SalesRecord | null {
  const records = getAllRecords();
  return records.find((r) => r.id === id) || null;
}

/**
 * Save a new record
 */
export function saveRecord(record: Omit<SalesRecord, "id" | "createdAt" | "updatedAt">): SalesRecord {
  const records = getAllRecords();
  const newRecord: SalesRecord = {
    ...record,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  records.push(newRecord);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  return newRecord;
}

/**
 * Update an existing record
 */
export function updateRecord(id: string, updates: Partial<SalesRecord>): SalesRecord | null {
  const records = getAllRecords();
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) return null;

  records[index] = {
    ...records[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  return records[index];
}

/**
 * Delete a record
 */
export function deleteRecord(id: string): boolean {
  const records = getAllRecords();
  const filtered = records.filter((r) => r.id !== id);
  if (filtered.length === records.length) return false;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

/**
 * Get records by month and year
 */
export function getRecordsByMonth(year: number, month: number): SalesRecord[] {
  const records = getAllRecords();
  return records.filter((r) => {
    const date = new Date(r.date);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

/**
 * Get records by status
 */
export function getRecordsByStatus(status: string): SalesRecord[] {
  const records = getAllRecords();
  return records.filter((r) => r.status === status);
}

/**
 * Get records by case type
 */
export function getRecordsByCaseType(caseType: CaseType): SalesRecord[] {
  const records = getAllRecords();
  return records.filter((r) => r.caseType === caseType);
}

/**
 * Search records by multiple fields
 */
export function searchRecords(query: string): SalesRecord[] {
  const records = getAllRecords();
  const lowerQuery = query.toLowerCase();

  return records.filter((r) => {
    return (
      r.invoiceNumber.toLowerCase().includes(lowerQuery) ||
      r.bossName.toLowerCase().includes(lowerQuery) ||
      r.companyName.toLowerCase().includes(lowerQuery) ||
      r.workers.some(
        (w) =>
          w.name.toLowerCase().includes(lowerQuery) ||
          w.passportNumber.toLowerCase().includes(lowerQuery)
      )
    );
  });
}

/**
 * Calculate dashboard metrics for a specific month
 */
export function calculateMetrics(year: number, month: number) {
  const records = getRecordsByMonth(year, month);

  const totalMonthlySales = records.reduce((sum, r) => sum + r.salesAmount, 0);
  const totalMonthlyCommission = records.reduce((sum, r) => sum + r.commission, 0);
  const totalInvoices = records.length;
  const totalWorkers = records.reduce((sum, r) => sum + r.workers.length, 0);
  const depositCases = records.filter((r) => r.status === "deposit").length;
  const fullPaymentCases = records.filter((r) => r.status === "full_payment").length;
  const doneCases = records.filter((r) => r.status === "done").length;

  return {
    totalMonthlySales,
    totalMonthlyCommission,
    totalInvoices,
    totalWorkers,
    depositCases,
    fullPaymentCases,
    doneCases,
  };
}

/**
 * Export records to CSV format
 */
export function exportToCSV(records: SalesRecord[]): string {
  const headers = [
    "Date",
    "Invoice Number",
    "Worker Name",
    "Passport Number",
    "Nationality",
    "Boss Name",
    "Boss Phone",
    "Company Name",
    "Sales Amount",
    "Commission",
  ];

  const rows: string[] = [];

  records.forEach((record) => {
    // Calculate per-worker commission (divide total commission by number of workers)
    const perWorkerCommission = record.commission / record.workers.length;
    
    record.workers.forEach((worker) => {
      const row = [
        record.date,
        record.invoiceNumber,
        worker.name,
        worker.passportNumber,
        worker.nationality,
        record.bossName,
        record.bossPhone,
        record.companyName,
        record.salesAmount.toString(),
        perWorkerCommission.toString(),
      ];
      rows.push(row.map((cell) => `"${cell}"`).join(","));
    });
  });

  // Add summary row with total commission
  const totalCommission = records.reduce((sum, r) => sum + r.commission, 0);
  rows.push("");
  rows.push(`"Total Commission","","","","","","","","","${totalCommission}"`);

  return [headers.join(","), ...rows].join("\n");
}
