# RCCG Oasis of Life Southampton

The church website and member and admin portals, built with React, TypeScript and Vite.

## Getting started

Use Node.js 24.15.0 or newer in the Node 24 release line, or Node.js 26 or
newer. Node.js 25 is not supported by some dependencies.

```sh
npm install
npm run dev
```

Run `npm run build` for a production build and `npm run lint` to check the code.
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
JavaScript and are cleared when the tab closes. To enable Google sign-in, set
`VITE_GOOGLE_CLIENT_ID` to the same Google client ID configured on the backend
and authorize the frontend origin in Google Cloud. Existing email accounts are
not automatically linked to Google accounts.

House fellowships and the shared house fellowship and Sunday school manuals use
the backend. Their pages and walls are public, while posting requires approved
membership and meeting addresses require sign-in. Manual editing requires an
administrator with the `manuals:manage` scope, which must be granted explicitly.
Manual lessons are grouped by ministry year, from September through August.

Once the counselling API and its staff permissions are deployed, set
`VITE_COUNSELLING_API_ENABLED=true` to enable public requests at `/counselling`.
Requests are available at `/portal/counselling` only to administrators explicitly
granted the backend's `counselling:read` permission. The backend must enforce
that permission; the frontend navigation is not an authorization boundary.
Until enabled, visitors are directed to contact the church instead.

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

Once the member directory API is deployed, set `VITE_MEMBERS_API_ENABLED=true`
to connect the member directory, profile page and admin member overview and
directory. These pages are unavailable while the flag is disabled. Admin
directory access requires the backend's member scopes.

Once the events and announcements API and image storage are deployed, set
`VITE_EVENTS_API_ENABLED=true` to connect public events and published
announcements, and the admin event and announcement draft workflows. Managing
events and announcements requires their respective backend write scopes. Image
uploads are publicly accessible before the announcement is published.
The admin event and announcement pages are unavailable while the flag is disabled.
Events can optionally include an exact start time and IANA time zone for timed
reminders; events without an exact start cannot receive them.

Once the testimony API is deployed, set `VITE_TESTIMONIES_API_ENABLED=true` to
enable member submissions, the admin review queue and approved public stories.
Members need a profile to submit. Review requires an administrator with the
explicitly granted `testimonies:moderate` scope. Anonymous attribution hides
the member's name publicly, but the review team can see who submitted it.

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
