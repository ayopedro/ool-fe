import { ShieldCheck } from 'lucide-react';
import { sampleMembers, type SampleMember } from '../data/adminMembers';
import './AdminDemographics.css';

const genders: SampleMember['gender'][] = ['Men', 'Women', 'Unspecified'];
const ageBands: SampleMember['ageBand'][] = [
  'Under 18',
  '18–24',
  '25–34',
  '35–44',
  '45–54',
  '55+',
  'Not provided',
];

function Distribution({
  title,
  field,
  categories,
}: {
  title: string;
  field: 'gender' | 'ageBand';
  categories: string[];
}) {
  return (
    <article className="admin-panel demographic-panel">
      <h3>{title}</h3>
      <p>Based on {sampleMembers.length} example members</p>
      <ul className="demographic-list">
        {categories.map((category) => {
          const count = sampleMembers.filter((member) => member[field] === category).length;
          const percent = sampleMembers.length
            ? Math.round((count / sampleMembers.length) * 100)
            : 0;
          return (
            <li key={category}>
              <div>
                <span>{category}</span>{' '}
                <strong>
                  {count} <small>({percent}%)</small>
                </strong>
              </div>
              <span className="demographic-track" aria-hidden="true">
                <span style={{ width: `${percent}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function AdminDemographics() {
  return (
    <section className="admin-demographics" aria-labelledby="demographics-heading">
      <div className="demographics-heading">
        <div>
          <h2 id="demographics-heading">Community demographics</h2>
          <p>Example insights from the sample directory.</p>
        </div>
        <p>
          <ShieldCheck size={16} aria-hidden="true" /> Visibility will depend on assigned
          permissions.
        </p>
      </div>
      <div className="demographics-grid">
        <Distribution title="Gender distribution" field="gender" categories={genders} />
        <Distribution title="Age distribution" field="ageBand" categories={ageBands} />
      </div>
    </section>
  );
}
