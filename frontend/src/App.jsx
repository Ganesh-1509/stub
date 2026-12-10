import { Navigate, Outlet, useLocation } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import Layout from './components/Layout'
import { ToastProvider } from './components/Toast'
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

function Providers() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </AuthProvider>
  )
}

/**
 * The route table, used by createBrowserRouter in main.jsx. These must be data
 * routes (not a <Routes> tree): React Router only runs <Link viewTransition>
 * page animations for navigation between data routes.
 */
export const routes = [
  {
    element: <Providers />,
    children: [
      { path: 'login', element: <AuthPage mode="login" /> },
      { path: 'register', element: <AuthPage mode="register" /> },
      {
        element: (
          <RequireAuth>
            <Layout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <EventsPage /> },
          { path: 'bookings', element: <MyBookingsPage /> },
          {
            path: 'admin',
            element: (
              <RequireAuth admin>
                <AdminPage />
              </RequireAuth>
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
