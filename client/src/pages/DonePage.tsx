import { useState, useMemo } from "react";
import { Link } from "wouter";
import {
  Eye,
  Edit,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getAllRecords,
  deleteRecord,
} from "@/lib/store";
import { SalesRecord } from "@/lib/types";
import { toast } from "sonner";

/**
 * Done Page
 * Display all completed records
 */

export default function DonePage() {
  const [records, setRecords] = useState<SalesRecord[]>(getAllRecords());
  const [searchQuery, setSearchQuery] = useState("");

  const doneRecords = useMemo(() => {
    let result = records.filter((r) => r.status === "done");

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

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      if (deleteRecord(id)) {
        setRecords(getAllRecords());
        toast.success("Record deleted successfully");
      }
    }
  };

  const totalCommission = doneRecords.reduce((sum, r) => sum + r.commission, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-primary">Completed Cases</h1>
        <p className="text-muted-foreground mt-1">
          All records marked as done
        </p>
      </div>

      {/* Summary Card */}
      {doneRecords.length > 0 && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 mb-1">Total Completed Cases</p>
              <p className="text-3xl font-bold text-green-900">
                {doneRecords.length}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-green-700 mb-1">Total Commission</p>
              <p className="text-3xl font-bold text-green-900">
                RM {totalCommission.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search by invoice, boss, or company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-10"
        />
        <CheckCircle className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
      </div>

      {/* Records */}
      <div className="space-y-4">
        {doneRecords.length > 0 ? (
          doneRecords.map((record) => (
            <div
              key={record.id}
              className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow opacity-80"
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
                <span className="status-badge status-error">
                  DONE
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

              <div className="flex flex-wrap gap-2">
                <Link href={`/invoice/${record.id}`}>
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </Link>
                <Link href={`/edit/${record.id}`}>
                  <Button size="sm" variant="outline">
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                </Link>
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
            <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No completed cases yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
