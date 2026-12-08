import { useState } from 'react';
import { Toaster } from 'sonner';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
  Routes,
} from 'react-router-dom';
import { Login } from './auth/pages/Login';
import { SignUp } from './auth/pages/SignUp';
import { PasswordRecovery } from './auth/pages/PasswordRecovery';
import { Welcome } from './auth/pages/Welcome';
import { StudioRoute } from './studio/StudioRoute';
import { NotFound } from './errors/pages/NotFound';
import { ContentProvider } from './content/ContentContext';
import { AuthProvider } from './auth/AuthContext';
import { ConfirmationProvider } from './components/Confirmation';
import { siteRoutes } from './routes/siteRoutes';
import { portalRoutes } from './routes/portalRoutes';
import { adminRoutes } from './routes/adminRoutes';
import { PublicPortalRedirect, RecognitionRedirect } from './routes/redirects';

export default function App() {
  const [router] = useState(() => createBrowserRouter(createRoutesFromElements(routeElements())));
  return (
    <AuthProvider>
      <ContentProvider>
        <ConfirmationProvider>
          <RouterProvider router={router} />
          <Toaster position="bottom-right" />
        </ConfirmationProvider>
      </ContentProvider>
    </AuthProvider>
  );
}

export function AppRoutes() {
  return (
    <ConfirmationProvider>
      <Routes>{routeElements()}</Routes>
    </ConfirmationProvider>
  );
}

function routeElements() {
  return (
    <>
      {siteRoutes()}
      <Route path="login" element={<Login />} />
      <Route path="signup" element={<SignUp />} />
      <Route path="forgot-password" element={<PasswordRecovery />} />
      <Route path="welcome/:token" element={<Welcome />} />
      <Route path="studio/*" element={<StudioRoute />} />
      <Route path="admin/login" element={<Navigate to="/login" replace />} />
      <Route
        path="recognition-feedback"
        element={<Navigate to="/portal/recognition-feedback" replace />}
      />
      <Route path="recognitions/:id" element={<RecognitionRedirect />} />
      {[
        'events/*',
        'announcements/*',
        'newsletter',
        'pastors-desk/*',
        'fellowship-manual/*',
        'sunday-school/manual/*',
        'care/counselling',
      ].map((path) => (
        <Route key={path} path={`portal/${path}`} element={<PublicPortalRedirect />} />
      ))}
      {portalRoutes()}
      {adminRoutes()}
      <Route path="*" element={<NotFound />} />
    </>
  );
}
