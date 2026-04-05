import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  Search,
  Edit,
  Trash2,
  Eye,
  Plus,
  Download,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getAllRecords,
  deleteRecord,
  searchRecords,
  exportToCSV,
} from "@/lib/store";
import { SalesRecord } from "@/lib/types";
import { toast } from "sonner";

/**
 * Records Table Page
 * Display all records with search, filters, and CRUD operations
 * Design: Modern Enterprise - Clean table with hover effects
 */

export default function RecordsTable() {
  const [, navigate] = useLocation();
  const [records, setRecords] = useState<SalesRecord[]>(getAllRecords());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMonth, setFilterMonth] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCaseType, setFilterCaseType] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterBoss, setFilterBoss] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");

  const filteredRecords = useMemo(() => {
    let result = searchQuery ? searchRecords(searchQuery) : records;

    if (filterMonth) {
      const [year, month] = filterMonth.split("-");
      result = result.filter((r) => {
        const date = new Date(r.date);
        return (
          date.getFullYear() === parseInt(year) &&
          date.getMonth() === parseInt(month)
        );
      });
    }

    if (filterStatus) {
      result = result.filter((r) => r.status === filterStatus);
    }

    if (filterCaseType) {
      result = result.filter((r) => r.caseType === filterCaseType);
    }

    if (filterCompany) {
      result = result.filter((r) =>
        r.companyName.toLowerCase().includes(filterCompany.toLowerCase())
      );
    }

    if (filterBoss) {
      result = result.filter((r) =>
        r.bossName.toLowerCase().includes(filterBoss.toLowerCase())
      );
    }

    // Sort
    if (sortBy === "date-desc") {
      result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortBy === "date-asc") {
      result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortBy === "commission-desc") {
      result.sort((a, b) => b.commission - a.commission);
    }

    return result;
  }, [records, searchQuery, filterMonth, filterStatus, filterCaseType, filterCompany, filterBoss, sortBy]);

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      if (deleteRecord(id)) {
        setRecords(getAllRecords());
        toast.success("Record deleted successfully");
      }
    }
  };

  const handleExport = () => {
    const csv = exportToCSV(filteredRecords);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-records-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Records exported successfully");
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "deposit":
        return "status-pending";
      case "full_payment":
        return "status-success";
      case "balance_paid":
      case "delivery_pending":
        return "status-processing";
      case "done":
        return "status-error";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">All Records</h1>
          <p className="text-muted-foreground mt-1">
            {filteredRecords.length} record(s) found
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={filteredRecords.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button
            onClick={() => navigate("/create")}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Record
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by invoice, worker, passport, boss, or company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-10"
        />
      </div>



      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        {filteredRecords.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">
                    Invoice
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">
                    Workers
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">
                    Boss
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">
                    Company
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">
                    Sales
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">
                    Commission
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="table-row-hover border-b border-border">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {record.invoiceNumber}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {record.workers.length}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {record.bossName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {record.companyName}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-foreground">
                      RM {(record.salesAmount * record.workers.length).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-accent">
                      RM {record.commission.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`status-badge ${getStatusBadgeClass(record.status)}`}>
                        {record.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          onClick={() => navigate(`/invoice/${record.id}`)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => navigate(`/edit/${record.id}`)}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(record.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No records found</p>
            <Button
              onClick={() => navigate("/create")}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Create First Record
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
