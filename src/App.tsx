import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { SiteLayout } from './components/SiteLayout'
import { PortalLayout } from './components/PortalLayout'
import { Home } from './pages/Home'
import { GroupDetail, Groups } from './pages/Groups'
import { Login } from './pages/Login'
import {
  AdminEvents, AdminGroups, AdminMembers, AdminOverview,
  MemberDashboard, MemberGiving, MemberGroups,
} from './pages/Portal'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="groups" element={<Groups />} />
            <Route path="groups/:slug" element={<GroupDetail />} />
          </Route>
          <Route path="login" element={<Login role="member" />} />
          <Route path="admin/login" element={<Login role="admin" />} />
          <Route path="portal" element={<PortalLayout role="member" />}>
            <Route index element={<MemberDashboard />} />
            <Route path="groups" element={<MemberGroups />} />
            <Route path="giving" element={<MemberGiving />} />
          </Route>
          <Route path="admin" element={<PortalLayout role="admin" />}>
            <Route index element={<AdminOverview />} />
            <Route path="members" element={<AdminMembers />} />
            <Route path="groups" element={<AdminGroups />} />
            <Route path="events" element={<AdminEvents />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
