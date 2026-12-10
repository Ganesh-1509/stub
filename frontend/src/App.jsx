import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import EventsPage from './pages/EventsPage'
import MyBookingsPage from './pages/MyBookingsPage'
import NotFoundPage from './pages/NotFoundPage'

/** Sends logged-out visitors to /login, remembering where they were going. */
function RequireAuth({ children, admin = false }) {
  const { user, isAdmin } = useAuth()
  const location = useLocation()
  if (!user) {
    // Logged-out visitors to the home page see the public landing page (a static page in public/home).
    if (location.pathname === '/') {
      window.location.replace('/home/index.html')
      return null
    }
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (admin && !isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<EventsPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route
          path="admin"
          element={
            <RequireAuth admin>
              <AdminPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
