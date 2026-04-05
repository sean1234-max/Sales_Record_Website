import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import {
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getAllRecords,
  deleteRecord,
  updateRecord,
} from "@/lib/store";
import { SalesRecord, PaymentStatus } from "@/lib/types";
import { toast } from "sonner";

/**
 * Pending Delivery Page
 * Display records awaiting delivery after balance payment
 * Users can select delivery method (Courier or Meet Up) here
 * Workflow: Balance Paid → Delivery Pending → Done
 */

export default function PendingDeliveryPage() {
  const [, navigate] = useLocation();
  const [records, setRecords] = useState<SalesRecord[]>(getAllRecords());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState<{
    [key: string]: "courier" | "meetup";
  }>({});

  const pendingDeliveryRecords = useMemo(() => {
    let result = records.filter((r) => r.status === "delivery_pending");

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.invoiceNumber.toLowerCase().includes(query) ||
          r.bossName.toLowerCase().includes(query) ||
          r.companyName.toLowerCase().includes(query)
      );
    }

    return result.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [records, searchQuery]);

  const handleDeliveryMethodChange = (recordId: string, method: "courier" | "meetup") => {
    setSelectedDeliveryMethod({
      ...selectedDeliveryMethod,
      [recordId]: method,
    });
  };

  const handleStatusUpdate = (id: string, newStatus: PaymentStatus) => {
    const deliveryMethod = selectedDeliveryMethod[id] || "courier";
    updateRecord(id, { status: newStatus, deliveryMethod });
    setRecords(getAllRecords());
    toast.success(`Status updated to ${newStatus.replace(/_/g, " ")}`);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      if (deleteRecord(id)) {
        setRecords(getAllRecords());
        toast.success("Record deleted successfully");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-primary">Pending Delivery</h1>
        <p className="text-muted-foreground mt-1">
          Records awaiting delivery after balance payment
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search by invoice, boss, or company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-10"
        />
        <Truck className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
      </div>

      {/* Records */}
      <div className="space-y-4">
        {pendingDeliveryRecords.length > 0 ? (
          pendingDeliveryRecords.map((record) => (
            <div
              key={record.id}
              className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-primary">
                    {record.invoiceNumber}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {record.companyName} • {record.bossName}
                  </p>
                </div>
                <span className="status-badge status-info">
                  DELIVERY PENDING
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Date</p>
                  <p className="font-medium text-foreground">
                    {new Date(record.date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Sales</p>
                  <p className="font-medium text-foreground">
                    RM {(record.salesAmount * record.workers.length).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Commission</p>
                  <p className="font-bold text-accent">
                    RM {record.commission.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Workers</p>
                  <p className="font-medium text-foreground">
                    {record.workers.length}
                  </p>
                </div>
              </div>

              {/* Delivery Method Selection */}
              <div className="mb-4 p-3 bg-muted/30 rounded-lg border border-border">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Select Delivery Method *
                </label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`delivery-${record.id}`}
                      value="courier"
                      checked={
                        selectedDeliveryMethod[record.id] === "courier" ||
                        (!selectedDeliveryMethod[record.id] && record.deliveryMethod === "courier")
                      }
                      onChange={() =>
                        handleDeliveryMethodChange(record.id, "courier")
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-foreground">Courier</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`delivery-${record.id}`}
                      value="meetup"
                      checked={
                        selectedDeliveryMethod[record.id] === "meetup" ||
                        (!selectedDeliveryMethod[record.id] && record.deliveryMethod === "meetup")
                      }
                      onChange={() =>
                        handleDeliveryMethodChange(record.id, "meetup")
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-foreground">Meet up</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => handleStatusUpdate(record.id, "done")}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Mark Done
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate(`/invoice/${record.id}`)}
                  variant="outline"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate(`/edit/${record.id}`)}
                  variant="outline"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDelete(record.id)}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <Truck className="w-12 h-12 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No pending deliveries</p>
          </div>
        )}
      </div>
    </div>
  );
}
