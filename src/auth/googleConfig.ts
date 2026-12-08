export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
export const googleSignInEnabled =
  import.meta.env.VITE_GOOGLE_SIGN_IN_ENABLED === 'true' && Boolean(googleClientId);
