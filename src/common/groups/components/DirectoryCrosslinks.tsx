import { Link } from 'react-router-dom';
import { ArrowRight, HandHelping, House, Users } from 'lucide-react';

export function DirectoryCrosslinks({
  departments,
  isPublicSite,
  portalPath,
}: {
  departments: boolean;
  isPublicSite: boolean;
  portalPath: (path: string) => string;
}) {
  if (!departments && !isPublicSite) return null;
  return (
    <div className="directory-crosslinks">
      {departments ? (
        <Link to={portalPath('/groups')} className="directory-crosslink">
          <span aria-hidden="true">
            <Users size={24} />
          </span>
          <span>
            <p className="directory-switch">Looking for fellowship?</p>
            <strong>See all groups</strong>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      ) : (
        <Link to="/departments" className="directory-crosslink">
          <span aria-hidden="true">
            <HandHelping size={24} />
          </span>
          <span>
            <p className="directory-switch">Looking for a place to serve?</p>
            <strong>See all departments</strong>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      )}
      {!departments && isPublicSite && (
        <Link to={portalPath('/fellowships')} className="directory-crosslink">
          <span aria-hidden="true">
            <House size={24} />
          </span>
          <span>
            <p className="directory-switch">Looking for a local gathering?</p>
            <strong>See all house fellowships</strong>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
