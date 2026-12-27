import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import { LanguageProvider } from './context/LanguageContext.tsx'
import { StoreProvider } from './context/StoreContext.tsx'
import { CreditPage } from './pages/CreditPage.tsx'
import { CustomersPage } from './pages/CustomersPage.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { ExpensesPage } from './pages/ExpensesPage.tsx'
import { ReportsPage } from './pages/ReportsPage.tsx'
import { SalesPage } from './pages/SalesPage.tsx'

export default function App() {
  return (
    <LanguageProvider>
      <StoreProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="credit" element={<CreditPage />} />
              <Route path="sales" element={<SalesPage />} />
              <Route path="expenses" element={<ExpensesPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </LanguageProvider>
  )
}
