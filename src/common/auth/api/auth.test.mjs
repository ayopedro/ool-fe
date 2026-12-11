import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let authRequest;
let getMe;
let apiRequest;
let eventEntry;
let applyServerErrors;
let serverFieldMessage;
let formErrorMessage;
let formSchemas;
const originalFetch = globalThis.fetch;

before(async () => {
  process.env.VITE_API_URL = 'http://localhost:3000';
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  });
  ({ authRequest, getMe, apiRequest } = await server.ssrLoadModule('/src/common/auth/api/auth.ts'));
  ({ eventEntry } = await server.ssrLoadModule('/src/common/content/community.ts'));
  ({ applyServerErrors, serverFieldMessage, formErrorMessage } = await server.ssrLoadModule(
    '/src/common/auth/formErrors.ts',
  ));
  formSchemas = await server.ssrLoadModule('/src/common/auth/formSchemas.ts');
});

test('member requests use the documented paths, methods and fields', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ message: 'Success', data: null }), {
      status: 200,
    });
  };
  await apiRequest('members?page=2&search=Test', { token: 'access' });
  await apiRequest('members/me', {
    method: 'PATCH',
    body: { dateOfBirth: '1990-02-20', ageVisible: true },
    token: 'access',
  });
  assert.equal(requests[0].url, 'http://localhost:3000/members?page=2&search=Test');
  assert.equal(requests[0].headers.Authorization, 'Bearer access');
  assert.equal(requests[1].method, 'PATCH');
  assert.deepEqual(JSON.parse(requests[1].body), {
    dateOfBirth: '1990-02-20',
    ageVisible: true,
  });
});

test('image uploads send multipart data without setting a JSON content type', async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, ...options };
    return new Response(
      JSON.stringify({
        message: 'Success',
        data: { url: 'https://example.com/image.png' },
      }),
      { status: 201 },
    );
  };
  const form = new FormData();
  form.append('file', new Blob(['image'], { type: 'image/png' }), 'image.png');
  assert.deepEqual(
    await apiRequest('uploads/images', {
      method: 'POST',
      body: form,
      token: 'access',
    }),
    { url: 'https://example.com/image.png' },
  );
  assert.equal(request.body, form);
  assert.equal(request.headers.Authorization, 'Bearer access');
  assert.equal(request.headers['Content-Type'], undefined);
});

test('public event fields map to the existing event display and handle optional fields', () => {
  const entry = eventEntry({
    id: 'event-1',
    title: 'Gathering',
    date: '2027-01-15',
    times: '10am',
    location: 'Main hall',
    description: null,
    imageUrl: 'https://example.com/image.png',
    imageAlt: 'Artwork',
    calendarUrl: null,
    registrationUrl: 'https://example.com/register',
  });
  assert.equal(entry.location, 'Main hall');
  assert.equal(entry.description, '');
  assert.equal(entry.image, 'https://example.com/image.png');
  assert.equal(entry.imageAlt, 'Artwork');
  assert.equal(entry.calendarUrl, '');
  assert.equal(entry.registrationUrl, 'https://example.com/register');
});

after(async () => {
  globalThis.fetch = originalFetch;
  await server?.close();
});

test('auth requests use the documented methods, envelope and bearer tokens', async () => {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...options });
    return new Response(JSON.stringify({ message: 'Success', data: { id: 'user' } }), {
      status: 200,
    });
  };
  assert.deepEqual(await getMe('access'), { id: 'user' });
  await authRequest('refresh', undefined, 'refresh');
  await authRequest('login', {
    email: 'user@example.com',
    password: 'password',
  });
  assert.equal(requests[0].method, 'GET');
  assert.equal(requests[0].headers.Authorization, 'Bearer access');
  assert.equal(requests[1].method, 'POST');
  assert.equal(requests[1].headers.Authorization, 'Bearer refresh');
  assert.equal(requests[2].url, 'http://localhost:3000/auth/login');
  assert.deepEqual(JSON.parse(requests[2].body), {
    email: 'user@example.com',
    password: 'password',
  });
});

test('auth requests report backend and network errors without treating them as success', async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: 'Invalid or expired code' } }), {
      status: 401,
    });
  await assert.rejects(authRequest('password/verify', {}), {
    message: 'Invalid or expired code',
    status: 401,
  });
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  await assert.rejects(authRequest('login', {}), /Could not reach the server/);
  globalThis.fetch = async () => new Response('{}', { status: 200 });
  await assert.rejects(authRequest('login', {}), /unexpected response/);
});

test('validation responses retain field and root details for forms', async () => {
  const errors = {
    email: ['Enter a valid email', 'Use a different email'],
    'items.0.name': ['Required'],
    $: ['Check your input'],
  };
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: ['Validation failed'], errors } }), {
      status: 400,
    });
  let failure;
  try {
    await authRequest('signup', {});
  } catch (error) {
    failure = error;
  }
  assert.equal(failure.status, 400);
  assert.equal(failure.message, 'Validation failed Check your input');
  assert.deepEqual(failure.errors, errors);
  assert.equal(serverFieldMessage(failure, 'items.0.name'), 'Required');
  assert.equal(
    formErrorMessage(failure, 'Failed', ['email']),
    'Validation failed Check your input Required',
  );
  const received = [];
  assert.equal(
    applyServerErrors(failure, ['email', 'missing'], (name, error) => received.push([name, error])),
    true,
  );
  assert.deepEqual(received, [
    ['email', { type: 'server', message: 'Enter a valid email Use a different email' }],
  ]);
  assert.equal(
    applyServerErrors(new Error('offline'), ['email'], () => {}),
    false,
  );
});

test('authentication validation covers whitespace, codes and password boundaries', () => {
  assert.equal(
    formSchemas.firstNameField.safeParse('   ').error.issues[0].message,
    'First name is required.',
  );
  assert.equal(
    formSchemas.lastNameField.safeParse('   ').error.issues[0].message,
    'Last name is required.',
  );
  assert.equal(formSchemas.emailField.safeParse('not-an-email').success, false);
  assert.equal(formSchemas.emailField.parse(' user@example.com '), 'user@example.com');
  assert.equal(formSchemas.codeField.safeParse('12345a').success, false);
  assert.equal(formSchemas.codeField.safeParse('123456').success, true);
  const password = (value) => formSchemas.newPasswordField.safeParse(value).success;
  assert.equal(password('abcdef1'), false);
  assert.equal(password('12345678'), false);
  assert.equal(password('abcdefgh'), false);
  assert.equal(password('abcdefg1'), true);
  assert.equal(password('café 2 ü'), true);
  assert.equal(password('🙂🙂🙂🙂🙂🙂a1'), true);
  assert.equal(password('🙂🙂🙂a1'), false);
  assert.equal(
    formSchemas.newPasswordField.safeParse('short1').error.issues[0].message,
    formSchemas.PASSWORD_HINT,
  );
});
