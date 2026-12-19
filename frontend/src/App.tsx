import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from './lib/api'
import { AppLayout } from './components/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { PropertiesPage } from './pages/PropertiesPage'
import { PropertyFormPage } from './pages/PropertyFormPage'
import { PropertyDetailPage } from './pages/PropertyDetailPage'

function RequireAuth() {
  const me = useQuery({ queryKey: ['me'], queryFn: () => api.get<{ username: string }>('/api/auth/me'), retry: false })
  if (me.isPending) return null
  if (me.isError) return <Navigate to="/login" replace />
  return <Outlet />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="biens" element={<PropertiesPage />} />
            <Route path="biens/nouveau" element={<PropertyFormPage />} />
            <Route path="biens/:id" element={<PropertyDetailPage />} />
            <Route path="biens/:id/modifier" element={<PropertyFormPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
