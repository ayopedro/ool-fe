import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { TestimonyReview } from '../components/TestimonyReview';

export function AdminTestimonies() {
  return (
    <div className="admin-page testimony-workspace">
      <AdminPageHeader
        eyebrow="Communications"
        title="Testimonies"
        description="Review member stories before they are published. Rejected stories are not published."
      />
      <AccessGate
        scope="testimonies:moderate"
        denied="Administrator access and the testimonies:moderate permission are required."
      >
        <TestimonyReview />
      </AccessGate>
    </div>
  );
}
