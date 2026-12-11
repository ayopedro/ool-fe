import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/help-bank/pages/HelpBank.css';
import { OfferReview } from '../components/OfferReview';
import { RequestReview } from '../components/RequestReview';

export function AdminHelpBank() {
  const [tab, setTab] = useState<'offers' | 'requests'>('offers');
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="COMMUNITY"
        title="Help Bank"
        description="Review offers before they appear publicly, and follow up private requests for help."
        actions={
          <Link className="admin-outline-button" to="/help-bank">
            <ExternalLink size={16} aria-hidden="true" />
            View Help Bank
          </Link>
        }
      />
      <div
        className="directory-filters help-admin-tabs"
        role="tablist"
        aria-label="Help Bank sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'offers'}
          aria-pressed={tab === 'offers'}
          onClick={() => setTab('offers')}
        >
          Offers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'requests'}
          aria-pressed={tab === 'requests'}
          onClick={() => setTab('requests')}
        >
          Requests for help
        </button>
      </div>
      {tab === 'offers' ? <OfferReview /> : <RequestReview />}
    </div>
  );
}
