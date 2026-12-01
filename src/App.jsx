import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AdminLayout } from './components/layout/AdminLayout'
import { UserLayout } from './components/layout/UserLayout'
import { useApp } from './context/AppContext'
import { MANAGEMENT_ROLES, USER_ROLES } from './lib/constants'
import { Landing } from './pages/Landing'
import { Login, ManagementLogin } from './pages/Login'
import { NotFound } from './pages/NotFound'
import { UserDashboard } from './pages/user/Dashboard'
import { NewSubmission } from './pages/user/NewSubmission'
import { SubmissionSection } from './pages/user/SubmissionSection'
import { ComplaintForm } from './pages/user/forms/ComplaintForm'
import { FeedbackForm } from './pages/user/forms/FeedbackForm'
import { SuggestionForm } from './pages/user/forms/SuggestionForm'
import { MySubmissions } from './pages/user/MySubmissions'
import { UserSubmissionDetail } from './pages/user/SubmissionDetail'
import { UserNotifications } from './pages/user/Notifications'
import { Profile } from './pages/user/Profile'
import { AdminDashboard } from './pages/admin/Dashboard'
import { Inbox } from './pages/admin/Inbox'
import { AdminSubmissionDetail } from './pages/admin/SubmissionDetail'
import { Analytics } from './pages/admin/Analytics'
import { UsersPage } from './pages/admin/Users'
import { CollegesPage } from './pages/admin/Colleges'
import { DepartmentsPage } from './pages/admin/Departments'
import { AccountsPage } from './pages/admin/Accounts'
import { SettingsPage } from './pages/admin/Settings'
import { AdminNotifications } from './pages/admin/Notifications'

function RequireAuth({ roles, portal, children }) {
  const { currentUser } = useApp()
  const location = useLocation()

  if (!currentUser) {
    return (
      <Navigate
        to={portal === 'management' ? '/management/login' : '/login'}
        state={{ from: location }}
        replace
      />
    )
  }

  if (!roles.includes(currentUser.role)) {
    return (
      <Navigate to={MANAGEMENT_ROLES.includes(currentUser.role) ? '/admin' : '/app'} replace />
    )
  }

  return children
}

function AdminOnly({ children }) {
  const { currentUser } = useApp()
  if (currentUser?.role !== 'admin') return <Navigate to="/admin" replace />
  return children
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/management/login" element={<ManagementLogin />} />

        <Route
          path="/app"
          element={
            <RequireAuth roles={USER_ROLES} portal="user">
              <UserLayout />
            </RequireAuth>
          }
        >
          <Route index element={<UserDashboard />} />
          <Route path="new" element={<NewSubmission />} />
          <Route path="complaints" element={<SubmissionSection type="complaint" />} />
          <Route path="complaints/new" element={<ComplaintForm />} />
          <Route path="feedback" element={<SubmissionSection type="feedback" />} />
          <Route path="feedback/new" element={<FeedbackForm />} />
          <Route path="suggestions" element={<SubmissionSection type="suggestion" />} />
          <Route path="suggestions/new" element={<SuggestionForm />} />
          <Route path="submissions" element={<MySubmissions />} />
          <Route path="submissions/:id" element={<UserSubmissionDetail />} />
          <Route path="notifications" element={<UserNotifications />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RequireAuth roles={MANAGEMENT_ROLES} portal="management">
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path="complaints" element={<Inbox lockedType="complaint" />} />
          <Route path="feedback" element={<Inbox lockedType="feedback" />} />
          <Route path="suggestions" element={<Inbox lockedType="suggestion" />} />
          <Route path="inbox/:id" element={<AdminSubmissionDetail />} />
          <Route path="analytics" element={<Analytics />} />
          <Route
            path="colleges"
            element={
              <AdminOnly>
                <CollegesPage />
              </AdminOnly>
            }
          />
          <Route
            path="users"
            element={
              <AdminOnly>
                <UsersPage />
              </AdminOnly>
            }
          />
          <Route
            path="departments"
            element={
              <AdminOnly>
                <DepartmentsPage />
              </AdminOnly>
            }
          />
          <Route
            path="accounts"
            element={
              <AdminOnly>
                <AccountsPage />
              </AdminOnly>
            }
          />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="notifications" element={<AdminNotifications />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
