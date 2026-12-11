import type { Overview } from '../../../common/members/types';

export function OverviewDemographics({ gender, ageBands }: Pick<Overview, 'gender' | 'ageBands'>) {
  return (
    <section
      className="admin-panel admin-demographics-overview"
      aria-labelledby="community-demographics-heading"
    >
      <div className="admin-panel-heading">
        <div>
          <h2 id="community-demographics-heading">Community demographics</h2>
          <p>Age counts include every member who has added a date of birth.</p>
        </div>
      </div>
      <div className="admin-demographics-overview-grid">
        <section>
          <h3>Gender</h3>
          {gender.length ? (
            <ul>
              {gender.map((item) => (
                <li key={item.gender}>
                  <span>{item.gender.replaceAll('_', ' ')}</span>
                  <strong>{item._count._all}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p>No gender data available.</p>
          )}
        </section>
        <section>
          <h3>Age bands</h3>
          {ageBands.length ? (
            <ul>
              {ageBands.map((item) => (
                <li key={item.ageBand}>
                  <span>{item.ageBand.replaceAll('_', ' ')}</span>
                  <strong>{item._count._all}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p>No dates of birth added yet.</p>
          )}
        </section>
      </div>
    </section>
  );
}
