import { lazy, Suspense } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { PageLoader } from './components/Loader'
import { useSite } from './context/SiteContext'
import Home from './pages/Home'
import ProjectPage from './pages/ProjectPage'
import NotFound from './pages/NotFound'

// The admin area is code-split: visitors never download it.
const AdminRoutes = lazy(() => import('./pages/admin/AdminRoutes'))

function PublicLayout() {
  const { loading, error } = useSite()
  const { pathname } = useLocation()
  if (loading) return <PageLoader />
  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded bg-rex px-4 py-2 font-semibold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Navbar />
      {error && pathname === '/' && (
        <div className="fixed inset-x-0 top-0 z-[60] bg-red-600 px-4 py-2 text-center text-xs text-white">
          Could not load the latest content ({error}). Showing what is available.
        </div>
      )}
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="work/:slug" element={<ProjectPage />} />
        </Route>
        <Route path="admin/*" element={<AdminRoutes />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
