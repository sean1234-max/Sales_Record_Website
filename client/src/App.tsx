import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import RecordsTable from "./pages/RecordsTable";
import CreateRecord from "./pages/CreateRecord";
import InvoiceDetail from "./pages/InvoiceDetail";
import DepositPage from "./pages/DepositPage";
import PendingDeliveryPage from "./pages/PendingDeliveryPage";
import FullPaymentPage from "./pages/FullPaymentPage";
import DonePage from "./pages/DonePage";
import EditRecord from "./pages/EditRecord";

/**
 * Modern Enterprise Sales Record Manager
 * Design: Professional, data-focused, with warm accents
 * Color Palette: Deep slate blue (#1e3a5f), Warm amber (#f59e0b)
 * Typography: Poppins for headers, Inter for body
 */

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path={"/"} component={Dashboard} />
        <Route path={"/records"} component={RecordsTable} />
        <Route path={"/create"} component={CreateRecord} />
        <Route path={"/edit/:id"} component={EditRecord} />
        <Route path={"/invoice/:id"} component={InvoiceDetail} />
        <Route path={"/deposit"} component={DepositPage} />
        <Route path={"/pending-delivery"} component={PendingDeliveryPage} />
        <Route path={"/full-payment"} component={FullPaymentPage} />
        <Route path={"/done"} component={DonePage} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
