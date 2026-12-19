import test from 'node:test';
import assert from 'node:assert/strict';
import { actionName } from './activityActions.ts';
import { pageName } from './activityPages.ts';

test('pages read as places, not paths', () => {
  assert.equal(pageName('/portal/departments'), 'Departments');
  assert.equal(pageName('/portal/departments/choir'), 'the choir page in Departments');
  assert.equal(pageName('/portal/help-bank/offer'), 'the Help Bank');
  assert.equal(pageName('/portal'), 'the home page');
  assert.equal(pageName('/admin'), 'Admin: the overview');
  assert.equal(pageName('/admin/members'), 'Admin: Members');
  assert.equal(pageName('/portal/groups/young%20couples'), 'the young couples page in Groups');
});

test('every action has a readable name for the filter', () => {
  assert.equal(actionName('department_join_request'), 'Asked to join a department');
  assert.equal(actionName('login_failed'), 'Couldn’t sign in');
  assert.equal(actionName('member_dates_view'), 'Looked up a member’s date of birth');
  assert.equal(actionName('children_admin_view'), 'Viewed children’s details');
  assert.equal(actionName('something_new'), 'Something new');
});
