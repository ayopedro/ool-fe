import { CheckCircle2 } from 'lucide-react';

export function PrayerSent({ onAgain }: { onAgain: () => void }) {
  return (
    <div className="prayer-sent" role="status">
      <span aria-hidden="true">
        <CheckCircle2 size={30} />
      </span>
      <h3>Thank you. We&rsquo;re praying with you.</h3>
      <p>Your request has been shared with our Intercessors.</p>
      <p className="prayer-verse">
        “Cast all your anxiety on him because he cares for you.” <cite>1 Peter 5:7</cite>
      </p>
      <button className="btn btn-ghost btn-small" type="button" onClick={onAgain}>
        Share another request
      </button>
    </div>
  );
}
