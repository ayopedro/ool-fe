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
import { Login } from './connect/auth/pages/Login';
import { SignUp } from './connect/auth/pages/SignUp';
import { PasswordRecovery } from './connect/auth/pages/PasswordRecovery';
import { Welcome } from './connect/auth/pages/Welcome';
import { StudioRoute } from './admin/studio/StudioRoute';
import { NotFound } from './common/errors/pages/NotFound';
import { AppError } from './common/errors/pages/AppError';
import { ContentProvider } from './common/content/ContentContext';
import { AuthProvider } from './common/auth/AuthContext';
import { ConfirmationProvider } from './common/components/Confirmation';
import { ScrollUpAfterSubmit } from './common/components/ScrollUpAfterSubmit';
import { siteRoutes } from './website/routes';
import { portalRoutes } from './connect/routes';
import { adminRoutes } from './admin/routes';
import { PublicPortalRedirect, RecognitionRedirect } from './redirects';

export default function App() {
  const [router] = useState(() =>
    createBrowserRouter(
      createRoutesFromElements(<Route errorElement={<AppError />}>{routeElements()}</Route>),
    ),
  );
  return (
    <AuthProvider>
      <ContentProvider>
        <ConfirmationProvider>
          <RouterProvider router={router} />
          <Toaster position="bottom-right" richColors closeButton />
          <ScrollUpAfterSubmit />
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
