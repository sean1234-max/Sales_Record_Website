import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  TrendingUp,
  Users,
  FileText,
  DollarSign,
  Package,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateMetrics, getAllRecords } from "@/lib/store";
import { SalesRecord } from "@/lib/types";

/**
 * Dashboard Page
 * Displays monthly summary and key metrics
 * Design: Modern Enterprise - Data-focused with metric cards
 */

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [metrics, setMetrics] = useState({
    totalMonthlySales: 0,
    totalMonthlyCommission: 0,
    totalInvoices: 0,
    totalWorkers: 0,
    depositCases: 0,
    fullPaymentCases: 0,
    doneCases: 0,
  });
  const [recentRecords, setRecentRecords] = useState<SalesRecord[]>([]);

  useEffect(() => {
    const newMetrics = calculateMetrics(year, month);
    setMetrics(newMetrics);

    const allRecords = getAllRecords();
    const sorted = [...allRecords]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
    setRecentRecords(sorted);
  }, [year, month]);

  const monthName = new Date(year, month).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const MetricCard = ({
    icon: Icon,
    label,
    value,
    subtext,
    highlight = false,
  }: {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    subtext?: string;
    highlight?: boolean;
  }) => (
    <div
      className={`metric-card ${
        highlight ? "ring-2 ring-accent border-accent" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">
            {label}
          </p>
          <p className={`${highlight ? "text-3xl" : "text-2xl"} font-bold text-primary`}>
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
          )}
        </div>
        <div className="p-3 bg-accent/10 rounded-lg text-accent">
          {Icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monthly summary and key metrics
          </p>
        </div>
        <Button
          onClick={() => navigate("/create")}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Record
        </Button>
      </div>

      {/* Month Selector */}
      <div className="bg-card rounded-lg border border-border p-4 flex items-center justify-between">
        <Button variant="outline" onClick={handlePrevMonth}>
          ← Previous
        </Button>
        <h2 className="text-lg font-semibold text-primary">{monthName}</h2>
        <Button variant="outline" onClick={handleNextMonth}>
          Next →
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<DollarSign className="w-6 h-6" />}
          label="Total Monthly Sales"
          value={`RM ${metrics.totalMonthlySales.toLocaleString()}`}
          subtext={`${metrics.totalInvoices} invoices`}
        />
        <MetricCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Total Monthly Commission"
          value={`RM ${metrics.totalMonthlyCommission.toLocaleString()}`}
          subtext="Commission earned"
          highlight={true}
        />
        <MetricCard
          icon={<FileText className="w-6 h-6" />}
          label="Total Invoices"
          value={metrics.totalInvoices}
          subtext="This month"
        />
        <MetricCard
          icon={<Users className="w-6 h-6" />}
          label="Total Workers"
          value={metrics.totalWorkers}
          subtext="Across invoices"
        />
      </div>

      {/* Payment Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="metric-card border-l-4 border-yellow-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Deposit Cases
              </p>
              <p className="text-2xl font-bold text-yellow-600 mt-1">
                {metrics.depositCases}
              </p>
            </div>
            <Package className="w-8 h-8 text-yellow-400" />
          </div>
        </div>

        <div className="metric-card border-l-4 border-green-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Full Payment Cases
              </p>
              <p className="text-2xl font-bold text-green-600 mt-1">
                {metrics.fullPaymentCases}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="metric-card border-l-4 border-blue-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Done Cases
              </p>
              <p className="text-2xl font-bold text-blue-600 mt-1">
                {metrics.doneCases}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-blue-400" />
          </div>
        </div>
      </div>

      {/* Recent Records */}
      <div className="metric-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-primary">Recent Records</h2>
          <Button
            onClick={() => navigate("/records")}
            variant="ghost"
            size="sm"
            className="text-accent"
          >
            View All <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {recentRecords.length > 0 ? (
          <div className="space-y-3">
            {recentRecords.map((record) => (
              <div
                key={record.id}
                onClick={() => navigate(`/invoice/${record.id}`)}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {record.invoiceNumber}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {record.companyName} • {record.workers.length} worker(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary">
                    RM {record.commission.toLocaleString()}
                  </p>
                  <span className={`status-badge status-${record.status}`}>
                    {record.status.replace("_", " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No records yet</p>
            <Button
              onClick={() => navigate("/create")}
              variant="outline"
              size="sm"
              className="mt-4"
            >
              Create First Record
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// Import Plus icon
import { Plus } from "lucide-react";
