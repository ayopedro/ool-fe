import { Navigate, useLocation, useParams } from 'react-router-dom';

/** Old recognition links now open in the portal. */
export function RecognitionRedirect() {
  const { id = '' } = useParams();
  return <Navigate to={`/portal/recognitions/${encodeURIComponent(id)}`} replace />;
}

/** Pages that moved out of the portal to the public site. */
export function PublicPortalRedirect() {
  const { pathname, search, hash } = useLocation();
  const publicPath =
    pathname === '/portal/care/counselling' ? '/counselling' : pathname.slice('/portal'.length);
  return <Navigate to={`${publicPath}${search}${hash}`} replace />;
}
