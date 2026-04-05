import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRecordById, deleteRecord, updateRecord } from "@/lib/store";
import { SalesRecord, PaymentStatus } from "@/lib/types";
import { toast } from "sonner";

/**
 * Invoice Detail Page
 * Display full invoice details with status update buttons
 * Design: Modern Enterprise - Clean detail view with action buttons
 */

export default function InvoiceDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<SalesRecord | null>(null);

  useEffect(() => {
    if (params.id) {
      const foundRecord = getRecordById(params.id);
      if (foundRecord) {
        setRecord(foundRecord);
      } else {
        toast.error("Record not found");
        navigate("/records");
      }
      setLoading(false);
    }
  }, [params.id, navigate]);

  const handleStatusUpdate = (newStatus: PaymentStatus) => {
    if (!record) return;

    updateRecord(record.id, { status: newStatus });
    setRecord({ ...record, status: newStatus });
    toast.success(`Status updated to ${newStatus.replace(/_/g, " ")}`);
  };

  const handleDelete = () => {
    if (!record) return;

    if (confirm("Are you sure you want to delete this record?")) {
      if (deleteRecord(record.id)) {
        toast.success("Record deleted successfully");
        navigate("/records");
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "deposit":
        return "text-yellow-600";
      case "balance_paid":
      case "delivery_pending":
        return "text-blue-600";
      case "full_payment":
        return "text-green-600";
      case "done":
        return "text-gray-600";
      default:
        return "text-gray-600";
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/records")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-primary">
              {record.invoiceNumber}
            </h1>
            <p className="text-muted-foreground mt-1">
              {new Date(record.date).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/edit/${record.id}`)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Current Status</p>
            <p className={`text-2xl font-bold ${getStatusColor(record.status)}`}>
              {record.status.replace(/_/g, " ").toUpperCase()}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-1">
              Delivery Method
            </p>
            <p className="text-lg font-semibold text-foreground">
              {record.deliveryMethod === "courier" ? "Courier" : "Meet up"}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Status Update Buttons */}
      {record.status !== "done" && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {record.status === "deposit" && (
              <>
                <Button
                  onClick={() => handleStatusUpdate("balance_paid")}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark Balance Paid
                </Button>
                <Button
                  onClick={() => handleStatusUpdate("delivery_pending")}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Truck className="w-4 h-4 mr-2" />
                  Proceed to Delivery
                </Button>
              </>
            )}
            {record.status === "balance_paid" && (
              <Button
                onClick={() => handleStatusUpdate("delivery_pending")}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Truck className="w-4 h-4 mr-2" />
                Proceed to Delivery
              </Button>
            )}
            {record.status === "full_payment" && (
              <Button
                onClick={() => handleStatusUpdate("delivery_pending")}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Truck className="w-4 h-4 mr-2" />
                Proceed to Delivery
              </Button>
            )}
            {(record.status === "delivery_pending" ||
              record.status === "balance_paid" ||
              record.status === "full_payment") && (
              <Button
                onClick={() => handleStatusUpdate("done")}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Mark Done
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Boss Information */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Boss Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Boss Name</p>
            <p className="text-lg font-medium text-foreground">
              {record.bossName}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Boss Phone</p>
            <p className="text-lg font-medium text-foreground">
              {record.bossPhone}
            </p>
          </div>
        </div>
      </div>

      {/* Company Information */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Company Information
        </h2>
        <p className="text-lg font-medium text-foreground">
          {record.companyName}
        </p>
      </div>

      {/* Workers */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Workers ({record.workers.length})
        </h2>
        <div className="space-y-3">
          {record.workers.map((worker, index) => (
            <div
              key={worker.id}
              className="border border-border rounded-lg p-4"
            >
              <p className="font-medium text-foreground mb-2">
                Worker {index + 1}: {worker.name}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Passport Number</p>
                  <p className="font-medium text-foreground">
                    {worker.passportNumber}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Nationality</p>
                  <p className="font-medium text-foreground">
                    {worker.nationality}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Information */}
      <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-lg border border-primary/10 p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Financial Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Case Type</p>
            <p className="text-lg font-bold text-primary capitalize">
              {record.caseType}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
            <p className="text-lg font-bold text-foreground">
              RM {(record.salesAmount * record.workers.length).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Commission</p>
            <p className="text-lg font-bold text-accent">
              RM {record.commission.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Deposit</p>
            <p className="text-lg font-bold text-primary">RM 1,000</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Balance</p>
            <p className={`text-lg font-bold ${record.balance >= 0 ? "text-green-600" : "text-red-600"}`}>
              RM {record.balance.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Notes */}
      {record.notes && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Notes
          </h2>
          <p className="text-foreground whitespace-pre-wrap">{record.notes}</p>
        </div>
      )}

      {/* Record Metadata */}
      <div className="text-xs text-muted-foreground space-y-1 p-4 bg-muted/30 rounded-lg">
        <p>Created: {new Date(record.createdAt).toLocaleString()}</p>
        <p>Last Updated: {new Date(record.updatedAt).toLocaleString()}</p>
      </div>
    </div>
  );
}
