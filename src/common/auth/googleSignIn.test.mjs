import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from '../test/render.mjs';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

test('Google sign-in requires an explicit opt-in and a client ID on both auth pages', async () => {
  const originalFlag = process.env.VITE_GOOGLE_SIGN_IN_ENABLED;
  const originalClientId = process.env.VITE_GOOGLE_CLIENT_ID;
  try {
    for (const [flag, clientId, enabled] of [
      [undefined, 'configured-id', false],
      ['false', 'configured-id', false],
      ['TRUE', 'configured-id', false],
      ['true', '  ', false],
      ['true', ' configured-id ', true],
    ]) {
      if (flag === undefined) delete process.env.VITE_GOOGLE_SIGN_IN_ENABLED;
      else process.env.VITE_GOOGLE_SIGN_IN_ENABLED = flag;
      process.env.VITE_GOOGLE_CLIENT_ID = clientId;
      const server = await createServer({
        envDir: false,
        server: { middlewareMode: true, hmr: false },
        appType: 'custom',
      });
      try {
        const { Login } = await server.ssrLoadModule('/src/connect/auth/pages/Login.tsx');
        const { SignUp } = await server.ssrLoadModule('/src/connect/auth/pages/SignUp.tsx');
        const { AuthContext } = await server.ssrLoadModule('/src/common/auth/useAuth.ts');
        const { GoogleSignIn } = await server.ssrLoadModule(
          '/src/connect/auth/components/GoogleSignIn.tsx',
        );
        const { googleSignInEnabled } = await server.ssrLoadModule(
          '/src/connect/auth/googleConfig.ts',
        );
        const auth = {
          user: null,
          loading: false,
          error: null,
          login() {},
          googleLogin() {},
          logout() {},
        };
        const render = (component, path, authState = auth) =>
          renderToStaticMarkup(
            React.createElement(
              MemoryRouter,
              { initialEntries: [path] },
              React.createElement(
                AuthContext.Provider,
                { value: authState },
                React.createElement(component),
              ),
            ),
          );
        assert.equal(googleSignInEnabled, enabled);
        const login = render(Login, '/login');
        const signup = render(SignUp, '/signup');
        assert.equal(login.includes('class="auth-separator"'), enabled);
        assert.equal(signup.includes('class="auth-separator"'), enabled);
        assert.equal(login.includes('aria-busy="false"'), enabled);
        assert.equal(signup.includes('aria-busy="false"'), enabled);
        assert.match(login, /Email address/);
        assert.match(signup, /Email address/);
        assert.equal(render(SignUp, '/signup?verify=1').includes('aria-busy="false"'), false);
        for (const authState of [
          { ...auth, loading: true },
          {
            ...auth,
            user: {
              id: '1',
              email: 'member@example.com',
              role: 'member',
              scopes: [],
              profile: null,
            },
          },
        ]) {
          const signup = render(SignUp, '/signup', authState);
          assert.doesNotMatch(signup, /aria-busy="false"|class="auth-separator"/);
          assert.match(signup, /Email address/);
        }
        if (!enabled) assert.equal(render(GoogleSignIn, '/login'), '');
      } finally {
        await server.close();
      }
    }
  } finally {
    if (originalFlag === undefined) delete process.env.VITE_GOOGLE_SIGN_IN_ENABLED;
    else process.env.VITE_GOOGLE_SIGN_IN_ENABLED = originalFlag;
    if (originalClientId === undefined) delete process.env.VITE_GOOGLE_CLIENT_ID;
    else process.env.VITE_GOOGLE_CLIENT_ID = originalClientId;
  }
});
