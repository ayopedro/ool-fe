import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, Users } from 'lucide-react';
import { defineConfig, Studio } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from '../../common/content/sanity';
import { editorialSchema } from './editorialSchema';
import { monthlyMessageSchema } from './monthlyMessageSchema';
import { recordingSchema } from './recordingSchema';
import { csrInitiativeSchema } from './csrInitiativeSchema';
import { newsletterSchema } from './newsletterSchema';
import { manualLessonSchema } from './manualLessonSchema';
import { useAuth } from '../../common/auth/useAuth';
import { adminLandingPath } from '../../common/layouts/adminNavigation';
import './StudioPage.css';

export default function StudioPage() {
  const config = defineConfig({
    name: 'church-editorial',
    title: 'Oasis of Life editorial',
    projectId,
    dataset,
    basePath: '/studio',
    plugins: [structureTool()],
    schema: {
      types: [
        editorialSchema,
        monthlyMessageSchema,
        manualLessonSchema,
        recordingSchema,
        csrInitiativeSchema,
        newsletterSchema,
      ],
    },
  });
  return (
    <div className="studio-shell">
      <StudioBar />
      <div className="studio-container">
        <Studio config={config} />
      </div>
    </div>
  );
}

/** A way out of the editor: back to the website, Oasis Connect, or the church workspace. */
function StudioBar() {
  const { user } = useAuth();
  const workspace = adminLandingPath(user);
  return (
    <nav className="studio-bar" aria-label="Leave the content editor">
      <Link to="/" className="studio-bar-back">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to the website
      </Link>
      <span className="studio-bar-title">Content editor</span>
      <span className="studio-bar-links">
        {user && (
          <Link to="/portal" aria-label="Oasis Connect" title="Oasis Connect">
            <Users size={15} aria-hidden="true" />
            <span>Oasis Connect</span>
          </Link>
        )}
        {workspace && (
          <Link to={workspace} aria-label="Church workspace" title="Church workspace">
            <LayoutDashboard size={15} aria-hidden="true" />
            <span>Church workspace</span>
          </Link>
        )}
      </span>
    </nav>
  );
}
