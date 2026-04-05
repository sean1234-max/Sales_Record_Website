import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRecordById, updateRecord, calculateCommission } from "@/lib/store";
import { CaseType, Worker, PaymentStatus, SalesRecord } from "@/lib/types";
import { toast } from "sonner";

/**
 * Edit Record Page
 * Form for editing existing sales records
 * Design: Modern Enterprise - Similar to CreateRecord with pre-filled data
 */

export default function EditRecord() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<SalesRecord | null>(null);

  const [date, setDate] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [bossName, setBossName] = useState("");
  const [bossPhone, setBossPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [caseType, setCaseType] = useState<CaseType>("new");
  const [salesAmount, setSalesAmount] = useState(0);
  const [status, setStatus] = useState<PaymentStatus>("deposit");
  const [deliveryMethod, setDeliveryMethod] = useState<"courier" | "meetup">(
    "courier"
  );
  const [notes, setNotes] = useState("");
  const [workers, setWorkers] = useState<Worker[]>([]);

  useEffect(() => {
    if (params.id) {
      const foundRecord = getRecordById(params.id);
      if (foundRecord) {
        setRecord(foundRecord);
        setDate(foundRecord.date);
        setInvoiceNumber(foundRecord.invoiceNumber);
        setBossName(foundRecord.bossName);
        setBossPhone(foundRecord.bossPhone);
        setCompanyName(foundRecord.companyName);
        setCaseType(foundRecord.caseType);
        setSalesAmount(foundRecord.salesAmount);
        setStatus(foundRecord.status);
        setDeliveryMethod(foundRecord.deliveryMethod || "courier");
        setNotes(foundRecord.notes || "");
        setWorkers(foundRecord.workers);
      } else {
        toast.error("Record not found");
        navigate("/records");
      }
      setLoading(false);
    }
  }, [params.id, navigate]);

  const commission = calculateCommission(caseType, salesAmount, workers.length);
  const totalSales = salesAmount * workers.length;
  const depositAmount = 1000 * workers.length;
  const balance = totalSales - depositAmount;

  const nationalities = [
    "Myanmar",
    "Pakistan",
    "Bangladesh",
    "Indonesia",
    "Nepal",
    "India",
    "Others",
  ];

  const handleAddWorker = () => {
    const newWorker: Worker = {
      id: Date.now().toString(),
      name: "",
      passportNumber: "",
      nationality: "",
    };
    setWorkers([...workers, newWorker]);
  };

  const handleRemoveWorker = (id: string) => {
    if (workers.length > 1) {
      setWorkers(workers.filter((w) => w.id !== id));
    }
  };

  const handleWorkerChange = (
    id: string,
    field: keyof Worker,
    value: string
  ) => {
    setWorkers(
      workers.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  };

  const validateForm = () => {
    if (!invoiceNumber.trim()) {
      toast.error("Invoice number is required");
      return false;
    }
    if (!bossName.trim()) {
      toast.error("Boss name is required");
      return false;
    }
    if (!bossPhone.trim()) {
      toast.error("Boss phone is required");
      return false;
    }
    if (!companyName.trim()) {
      toast.error("Company name is required");
      return false;
    }
    if (salesAmount <= 0) {
      toast.error("Sales amount must be greater than 0");
      return false;
    }

    for (const worker of workers) {
      if (!worker.name.trim()) {
        toast.error("All worker names are required");
        return false;
      }
      if (!worker.passportNumber.trim()) {
        toast.error("All passport numbers are required");
        return false;
      }
      if (!worker.nationality.trim()) {
        toast.error("All nationalities are required");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validateForm() || !record) return;

    try {
      updateRecord(params.id!, {
        date,
        invoiceNumber,
        bossName,
        bossPhone,
        companyName,
        caseType,
        salesAmount,
        commission,
        deposit: depositAmount,
        balance,
        status,
        notes,
        workers,
      });

      toast.success("Record updated successfully");
      navigate("/records");
    } catch (error) {
      toast.error("Failed to update record");
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Record not found</p>
        <Button variant="outline" onClick={() => navigate("/records")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Records
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/records")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-primary">Edit Record</h1>
          <p className="text-muted-foreground mt-1">
            Invoice: {invoiceNumber}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card rounded-lg border border-border p-6 space-y-6">
        {/* Basic Information */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Invoice Number *
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Boss Name *
              </label>
              <input
                type="text"
                value={bossName}
                onChange={(e) => setBossName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Boss Phone *
              </label>
              <input
                type="tel"
                value={bossPhone}
                onChange={(e) => setBossPhone(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Case & Sales Information */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Case & Sales Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Case Type *
              </label>
              <select
                value={caseType}
                onChange={(e) => setCaseType(e.target.value as CaseType)}
                className="input-field"
              >
                <option value="new">New Case</option>
                <option value="renew">Renew Case</option>
                <option value="replacement">Replacement Case</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Sales Amount (RM) *
              </label>
              <input
                type="number"
                value={salesAmount}
                onChange={(e) => setSalesAmount(Number(e.target.value))}
                min="0"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Calculated Fields */}
        <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-lg p-4 border border-primary/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
              <p className="text-2xl font-bold text-foreground">
                RM {totalSales.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Commission</p>
              <p className="text-2xl font-bold text-accent">
                RM {commission.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Deposit</p>
              <p className="text-2xl font-bold text-primary">RM {depositAmount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Balance</p>
              <p className={`text-2xl font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                RM {balance.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Workers */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              Workers *
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddWorker}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Worker
            </Button>
          </div>

          <div className="space-y-4">
            {workers.map((worker, index) => (
              <div
                key={worker.id}
                className="border border-border rounded-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="font-medium text-foreground">
                    Worker {index + 1}
                  </p>
                  {workers.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleRemoveWorker(worker.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      value={worker.name}
                      onChange={(e) =>
                        handleWorkerChange(worker.id, "name", e.target.value)
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Passport Number *
                    </label>
                    <input
                      type="text"
                      value={worker.passportNumber}
                      onChange={(e) =>
                        handleWorkerChange(
                          worker.id,
                          "passportNumber",
                          e.target.value
                        )
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">
                      Nationality *
                    </label>
                    <select
                      value={worker.nationality}
                      onChange={(e) =>
                        handleWorkerChange(
                          worker.id,
                          "nationality",
                          e.target.value
                        )
                      }
                      className="input-field"
                    >
                      <option value="">Select nationality</option>
                      {nationalities.map((nat) => (
                        <option key={nat} value={nat}>
                          {nat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Delivery */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Payment & Delivery
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PaymentStatus)}
                className="input-field"
              >
                <option value="deposit">Deposit</option>
                <option value="balance_paid">Balance Paid</option>
                <option value="delivery_pending">Delivery Pending</option>
                <option value="full_payment">Full Payment</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Delivery Method
              </label>
              <select
                value={deliveryMethod}
                onChange={(e) =>
                  setDeliveryMethod(e.target.value as "courier" | "meetup")
                }
                className="input-field"
              >
                <option value="courier">Courier</option>
                <option value="meetup">Meet up</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Notes / Remarks
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any additional notes..."
            rows={3}
            className="input-field resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={handleSubmit}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Update Record
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/records")}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
