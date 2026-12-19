import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let form;
let profileServices;
let fallbackProfile;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  form = await server.ssrLoadModule('/src/admin/settings/churchProfileForm.ts');
  ({ profileServices } = await server.ssrLoadModule('/src/common/content/profileServices.ts'));
  ({ fallbackProfile } = await server.ssrLoadModule('/src/common/data/site.ts'));
});

after(async () => {
  await server?.close();
});

test('a loaded profile round-trips through the form', () => {
  const values = form.profileToForm(fallbackProfile);
  assert.equal(
    values.mapUrl,
    '',
    'a map link made from the address is not shown as the admin’s own',
  );
  assert.equal(values.services[0].times, '9:00am - 10:45am\n11:00am - 1:00pm');
  assert.ok(form.churchProfileSchema.safeParse(values).success);
  const saved = form.formToProfile({ ...values, postcode: 'so14 6qs', venueName: '' });
  assert.equal(saved.postcode, 'SO14 6QS');
  assert.equal(saved.venueName, null);
  assert.equal(saved.mapUrl, null);
  assert.equal(saved.foundedYear, 2006);
  assert.deepEqual(saved.services[0].times, ['9:00am - 10:45am', '11:00am - 1:00pm']);
});

test('the form refuses services without times, bad links and odd years', () => {
  const values = form.profileToForm(fallbackProfile);
  const bad = {
    ...values,
    mapUrl: 'http://maps.example',
    foundedYear: '206',
    services: [{ ...values.services[0], times: ' \n ' }],
  };
  const result = form.churchProfileSchema.safeParse(bad);
  assert.equal(result.success, false);
  const paths = result.error.issues.map((issue) => issue.path.join('.'));
  assert.deepEqual(paths.sort(), ['foundedYear', 'mapUrl', 'services.0.times']);
});

test('service cards say where the church meets, not "church premises"', () => {
  const [sunday] = profileServices(fallbackProfile);
  assert.equal(sunday.where, 'Oasis of Life Centre, 118-120 Lodge Road');
  assert.equal(sunday.online, 'Livestream on our website');
  const offline = profileServices({
    ...fallbackProfile,
    venueName: null,
    services: [{ name: 'Vigil', day: 'Fridays', times: ['10pm'], online: false, note: 'Monthly' }],
  });
  assert.deepEqual(offline[0], {
    id: 'service-1',
    name: 'Vigil',
    day: 'Fridays',
    times: '10pm',
    where: '118-120 Lodge Road',
    online: '',
    exception: 'Monthly',
  });
});
