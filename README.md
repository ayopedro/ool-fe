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

The Faro SDK's default instrumentations and metadata are disabled. An
allowlisting transport sends only page-load duration, first-contentful-paint
duration when available, and at most ten generic runtime-error or
unhandled-rejection events per page. It reconstructs the payload rather than
forwarding SDK metadata, error messages, stacks, user content, URLs, user/session
identifiers, or traces. Durations are rounded and capped at 60 seconds. There
is no automatic request instrumentation or browser-to-API trace correlation:
trace identifiers would introduce linkable identifiers. Cookies, referrers
and authorization headers are omitted. A failed export disables telemetry for
that page without affecting application requests. Errors contain only their
generic category, so source maps are not generated or uploaded and would not
provide additional detail for these events.

Before rollout, configure the collector to accept cross-origin JSON POSTs and
preflight requests from the frontend origin; CORS is not authentication. Since
the public endpoint can be abused or receive forged telemetry, enforce
server-side rate, size and ingestion limits, and do not rely on a browser
secret. Check payload compatibility with the chosen Faro collector and monitor
it in a test environment before enabling it in production. The application
name is `ool-fe`; the custom measurements and generic events may require
queries or dashboards rather than Grafana's standard error and Web Vitals views.
Network
infrastructure can still see client IP addresses, origin, and user-agent
headers: configure appropriate IP handling and retention, and assess applicable
consent and privacy-notice requirements. Disabling the flag stops browser
collection on the next frontend build/deployment.

Administrators with the `email-settings:manage` scope can configure separate
delivery settings for authentication emails and newsletters at
`/admin/email-settings`. Authentication supports Resend or SMTP; newsletters
support SendGrid, Resend or SMTP. Railway Hobby restricts SMTP connections, so
an HTTPS provider may be needed. Until settings are saved, the backend uses its environment
configuration. API keys are write-only. A key is required for the first saved
configuration; leave it blank on later edits to keep the saved key. SMTP
usernames and passwords are also write-only and can be preserved individually on
same-provider edits. Changing providers requires new credentials. Existing SMTP
authentication settings require reconfiguration with new credentials;
they do not fall back to environment settings or send email until replaced.
Saved settings do not fall back to the environment if delivery fails.
The backend must enforce the permission and provide both email settings APIs.
Newsletter settings changes may be blocked while a campaign has unresolved deliveries.
An administrator with either `email-settings:manage` or `newsletter:send` can
confirm cancellation of remaining deliveries. Accepted messages cannot be
recalled, and unknown outcomes remain recorded. In-flight deliveries must finish
before cancellation can succeed.

House fellowships and the shared house fellowship and Sunday school manuals use
the backend. Their pages and walls are public, while posting requires approved
membership and meeting addresses require sign-in. Manual editing requires an
administrator with the `manuals:manage` scope, which must be granted explicitly.
Manual lessons are grouped by ministry year, from September through August.

Sunday bulletins are public at `/bulletins`, including previous Sundays.
Administrators with `bulletins:write` can upload a PDF of up to 10 MiB for
each Sunday or replace an existing PDF at `/admin/bulletins`. The backend
enforces access and the one bulletin per Sunday limit.

The public group and department directories use the backend. All active
departments appear in the directory; their walls and member lists remain private.
Seed the backend to populate
the existing directory entries and preserve their URLs. Department creation
requires the backend's eligible-leaders endpoint and an active administrator
selected as the leader.

Administrators can manage groups at `/admin/groups`. Creating, editing and
archiving groups requires `groups:write`; viewing members requires
`groups:members:read`, and adding members or handling requests requires
`groups:members:write`.

The member portal lists group and fellowship memberships and pending requests
at `/portal/community`. Members can join open groups, while workers can request
to join departments and approval-required groups and plan rotas for teams they
belong to. Password changes are available in profile settings
and require signing in again.

Administrators can use `/admin/access` to manage permission profiles and user
roles (`access:read` to view and `access:manage` to search accounts and change
them), and `/admin/audit` to view audit events (`audit:read`). Access managers can
search accounts by name or email.
Department management actions require their respective `departments:*` scopes;
viewing all departments and archived departments requires `departments:view`.
Member editing and suspension require `member:edit` or `member:manage`.

Public counselling requests are available at `/counselling` when the backend
counselling API is deployed.
Requests are available at `/portal/counselling` only to administrators explicitly
granted the backend's `counselling:read` permission. The backend must enforce
that permission; the frontend navigation is not an authorization boundary.

Newsletter subscriptions are public and require email confirmation. The links
in confirmation and newsletter emails open `/newsletter/confirm` and
`/newsletter/unsubscribe`; configure the backend to use this frontend's origin.
Sending from `/admin/newsletter` requires an administrator account with the
`newsletter:send` permission. Write and publish newsletters in `/studio`, then
select and review the published version before sending it. Publishing does not
send email. Newsletters in the public Sanity dataset are public; do not include
private information. The backend must use the same Sanity project and dataset.
Sending starts a background campaign. This browser retains campaign request IDs
for recovery after an interruption; clearing site data removes that tracking.
Unknown delivery outcomes require an explicit retry and may produce duplicates.
Email delivery and subscription management require the configured backend.

The member directory, profile page and admin member overview and directory use
the backend member API. Admin directory access requires the backend's member
scopes. Profile phone numbers are optional; UK national and valid international
numbers are accepted. The backend phone validation update is required to validate
and store submitted numbers in international E.164 format.

Signed-in members can see their personal feed at `/portal`, including church
announcements, recognition, posts from joined fellowships and member posts.
Reading the feed and sharing a text post require a member profile; authors can
delete their own posts. These features require the backend feed API, which enforces access and
ownership.

Public events and published announcements, and the admin event and announcement
draft workflows, use the backend events and announcements API and image storage. Managing
events and announcements requires their respective backend write scopes. Image
uploads are publicly accessible before the announcement is published.
Events can optionally include an exact start time and IANA time zone for timed
reminders; events without an exact start cannot receive them.

Member testimony submissions, the admin review queue and approved public stories
use the backend testimony API.
Members need a profile to submit. Review requires an administrator with the
explicitly granted `testimonies:moderate` scope. Anonymous attribution hides
the member's name publicly, but the review team can see who submitted it.

These features are visible without feature flags; their operations require the
corresponding backend endpoints and permissions. Missing or unavailable APIs
are reported in the interface.

## Images

Group and Help Bank photos are illustrative stock imagery from Pexels:
[men](https://www.pexels.com/photo/men-standing-and-praying-at-gathering-17026872/),
[women](https://www.pexels.com/photo/women-sitting-on-bed-while-praying-together-6860493/),
[youth](https://www.pexels.com/photo/positive-multiracial-friends-near-building-6140652/),
[children](https://www.pexels.com/photo/kids-studying-on-the-table-5621962/),
[sports](https://www.pexels.com/photo/positive-ethnic-male-friends-playing-football-in-park-5553089/),
[bedroom](https://www.pexels.com/photo/room-with-bed-and-wooden-floor-1743229/),
[dining room](https://www.pexels.com/photo/black-kettle-beside-condiment-shakers-and-green-fruits-and-plants-on-tray-on-brown-wooden-table-1080696/),
and [tableware](https://www.pexels.com/photo/close-up-photo-of-dinnerware-set-on-top-of-table-with-glass-cups-1395967/).
