import { Link } from 'react-router-dom';
import { HandHelping, House, Users } from 'lucide-react';

/** The website's tabs between groups, departments and house fellowships. */
export function DirectoryTabs({ current }: { current: 'groups' | 'departments' | 'fellowships' }) {
  const here = (tab: typeof current) => (tab === current ? 'page' : undefined);
  return (
    <nav className="directory-tabs" aria-label="Ways to connect">
      <Link to="/groups" aria-current={here('groups')}>
        <Users size={16} aria-hidden="true" />
        Groups
      </Link>
      <Link to="/departments" aria-current={here('departments')}>
        <HandHelping size={16} aria-hidden="true" />
        Departments
      </Link>
      <Link to="/fellowships" aria-current={here('fellowships')}>
        <House size={16} aria-hidden="true" />
        House fellowships
      </Link>
    </nav>
  );
}
