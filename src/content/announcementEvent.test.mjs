import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { announcementEventPath } from './announcementEvent.ts';

test('links an announcement to its visible event', () => {
  assert.equal(announcementEventPath('event/id', [{ id: 'event/id' }]), '/events/event%2Fid');
  assert.equal(announcementEventPath(null, [{ id: 'event/id' }]), null);
  assert.equal(announcementEventPath('unpublished', [{ id: 'event/id' }]), null);
  assert.equal(announcementEventPath('event/id', []), null);
});
