# RCCG Oasis of Life Southampton

The church website and member and admin portals, built with React, TypeScript and Vite.

## Getting started

Use Node.js 24.15.0 or newer in the Node 24 release line, or Node.js 26 or
newer. Node.js 25 is not supported by some dependencies.

```sh
pnpm install
pnpm dev
```

Run `pnpm build` for a production build and `pnpm lint` to check the code.
Configure your host to serve the app for client-side routes, including `/studio/*`.

## Content

To connect the content editor, create a Sanity project and public dataset, copy
`.env.example` to `.env.local`, and set `VITE_SANITY_PROJECT_ID` and
`VITE_SANITY_DATASET`. Add your local and production origins to the project's
CORS settings with credentials enabled. Editors can sign in at `/studio`;
configure their project roles and dataset permissions in Sanity.

Without configuration, the site displays existing church information and
empty states where content is unavailable. Only published editorial content is
fetched when connected. The dataset is public: never put
secrets, member records or private requests in it or in `VITE_` variables.

## Integration

Set `VITE_API_URL` in `.env.local` to the backend origin (for example
`http://localhost:3000`). HTTPS is required except for localhost. Email sign-in,
sign-up, verification and password recovery use the backend. Tokens are stored
in the browser's session storage for the current tab; they are accessible to
JavaScript and are cleared when the tab closes. Google sign-in is off by default,
even if a client ID is configured. To enable it, set
`VITE_GOOGLE_SIGN_IN_ENABLED=true` and `VITE_GOOGLE_CLIENT_ID` to the same Google
client ID configured on the backend, and authorize the frontend origin in Google
Cloud. Restart the dev server or rebuild the app after changing these Vite
variables. Both settings are required; a blank client ID keeps Google hidden.
This only controls the frontend, not the backend authentication endpoint.
Existing email accounts are not automatically linked to Google accounts.

### Browser telemetry

Browser telemetry is off by default. To enable it for all visitors, set
`VITE_TELEMETRY_ENABLED=true` and `VITE_FARO_RECEIVER_URL` to a separate,
public Faro-compatible HTTP collector endpoint, and set `VITE_FARO_ENVIRONMENT`
explicitly to `development`, `staging`, or `production`. This is not the OTLP endpoint
or the existing backend `/telemetry/browser` endpoint. The URL must use HTTPS
(HTTP is allowed only for localhost), with no credentials, query or fragment.
Vite variables and URL paths are public: never put a private secret or
authorization token in them. A public collector's ingestion identifier in its
path is visible to anyone and must not be treated as an authentication secret.
The browser sends directly to the collector without authorization credentials;
any private upstream authorization must remain server-side.
