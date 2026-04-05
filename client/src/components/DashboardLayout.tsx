import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  BarChart3,
  FileText,
  Plus,
  LogOut,
  Menu,
  X,
  TrendingUp,
  CheckCircle,
  DollarSign,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [location] = useLocation();

  const navItems = [
    {
      label: "Dashboard",
      href: "/",
      icon: BarChart3,
      description: "Overview & metrics",
    },
    {
      label: "All Records",
      href: "/records",
      icon: FileText,
      description: "View all invoices",
    },
    {
      label: "Create Record",
      href: "/create",
      icon: Plus,
      description: "New invoice",
    },
    {
      label: "Deposit Cases",
      href: "/deposit",
      icon: DollarSign,
      description: "Pending deposits",
    },
    {
      label: "Pending Delivery",
      href: "/pending-delivery",
      icon: Truck,
      description: "Awaiting delivery",
    },
    {
      label: "Full Payment",
      href: "/full-payment",
      icon: TrendingUp,
      description: "Full payments",
    },
    {
      label: "Completed",
      href: "/done",
      icon: CheckCircle,
      description: "Done cases",
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") {
      return location === "/";
    }
    return location.startsWith(href);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300 flex flex-col overflow-hidden`}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-lg text-primary">SalesRM</h1>
                <p className="text-xs text-muted-foreground">Record Manager</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all duration-200 ${
                  active
                    ? "nav-item-active bg-accent/10 border-l-4 border-accent"
                    : "hover:bg-sidebar-accent text-sidebar-foreground"
                }`}
                title={item.description}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && (
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {item.description}
                    </p>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2"
            onClick={() => {
              // Handle logout
              localStorage.clear();
              window.location.reload();
            }}
          >
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-card border-b border-border shadow-sm px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-foreground"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
            <h1 className="text-2xl font-bold text-primary">
              Sales Record Manager
            </h1>
          </div>
          <div className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
