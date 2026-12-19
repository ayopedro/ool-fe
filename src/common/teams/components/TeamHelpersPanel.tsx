import { Loading } from '../../components/Loading';
import { useLoad } from '../../hooks/useLoad';
import { getTeamHelpers, PERMISSION_LABELS, type HelperTeamKind } from '../helpers';
import { TeamHelperRow } from './TeamHelperRow';
import './TeamHelpersPanel.css';

/**
 * For the leader (or an admin who runs the team): choose which members can help with events, the
 * rota, join requests and the wall. Leaving the team takes it all away.
 */
export function TeamHelpersPanel({
  kind,
  teamId,
  noun,
}: {
  kind: HelperTeamKind;
  teamId: string;
  noun: string;
}) {
  const helpers = useLoad(
    ['team-helpers', kind, teamId],
    () => getTeamHelpers(kind, teamId),
    'Helpers could not be loaded.',
  );
  const data = helpers.data;

  return (
    <section className="team-helpers" aria-labelledby="team-helpers-title">
      <h2 id="team-helpers-title">Helpers</h2>
      <p className="dept-wall-note">
        Choose who in this {noun} can help you run it. They keep these only while they’re in the{' '}
        {noun}.
      </p>
      {data && (
        <dl className="team-helpers-key">
          {data.available.map((permission) => (
            <div key={permission}>
              <dt>{PERMISSION_LABELS[permission].label}</dt>
              <dd>{PERMISSION_LABELS[permission].hint}</dd>
            </div>
          ))}
        </dl>
      )}
      {helpers.error ? (
        <p className="dept-wall-note" role="alert">
          {helpers.error}{' '}
          <button type="button" className="dept-roster-link" onClick={helpers.reload}>
            Try again
          </button>
        </p>
      ) : !data ? (
        <Loading>Loading helpers…</Loading>
      ) : data.members.length === 0 ? (
        <p className="dept-wall-note">No one else is in this {noun} yet.</p>
      ) : (
        <ul className="team-helpers-list">
          {data.members.map((helper) => (
            <TeamHelperRow
              key={helper.memberId}
              kind={kind}
              teamId={teamId}
              helper={helper}
              available={data.available}
              onSaved={(saved) =>
                helpers.setData((current) =>
                  current
                    ? {
                        ...current,
                        members: current.members.map((item) =>
                          item.memberId === saved.memberId ? saved : item,
                        ),
                      }
                    : current,
                )
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}
