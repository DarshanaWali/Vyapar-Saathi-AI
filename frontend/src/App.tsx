import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BusinessProvider } from './context/BusinessContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { FinancePage } from './pages/FinancePage';
import { SalesOrdersPage } from './pages/SalesOrdersPage';
import { ProductsInventoryPage } from './pages/ProductsInventoryPage';
import { CustomersPage } from './pages/CustomersPage';
import { VendorsProcurementPage } from './pages/VendorsProcurementPage';
import { EmployeesWorkloadPage } from './pages/EmployeesWorkloadPage';
import { MarketingGrowthPage } from './pages/MarketingGrowthPage';
import { VyaparSaathiAiPage } from './pages/VyaparSaathiAiPage';

export function App() {
  return (
    <BusinessProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/sales-orders" element={<SalesOrdersPage />} />
            <Route path="/products-inventory" element={<ProductsInventoryPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/vendors-procurement" element={<VendorsProcurementPage />} />
            <Route path="/employees-workload" element={<EmployeesWorkloadPage />} />
            <Route path="/marketing-growth" element={<MarketingGrowthPage />} />
            <Route path="/vyapar-saathi-ai" element={<VyaparSaathiAiPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </BusinessProvider>
  );
}

export default App;
