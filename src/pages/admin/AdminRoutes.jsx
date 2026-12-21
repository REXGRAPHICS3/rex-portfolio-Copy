import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isConfigured } from '../../lib/supabase'
import { PageLoader } from '../../components/Loader'
import { useSeo } from '../../lib/useSeo'
import AdminLayout from './AdminLayout'
import Login from './Login'
import ResetPassword from './ResetPassword'
import Dashboard from './Dashboard'
import Projects from './Projects'
import ProjectForm from './ProjectForm'
import ProfilePage from './ProfilePage'
import ServicesPage from './ServicesPage'
import SkillsPage from './SkillsPage'
import MessagesPage from './MessagesPage'
import SettingsPage from './SettingsPage'
import NotFound from '../NotFound'

/** Route guard: only a signed-in user whose profile has role = 'admin' gets through. */
function RequireAdmin() {
  const { loading, isAdmin, user } = useAuth()
  const location = useLocation()
  if (!isConfigured) return <Navigate to="/admin/login" replace />
  if (loading) return <PageLoader label="Checking access" />
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export default function AdminRoutes() {
  useSeo({ title: 'Admin | REX', description: 'REX administration', noindex: true })
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="reset" element={<ResetPassword />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectForm />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
