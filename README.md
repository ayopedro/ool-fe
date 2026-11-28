# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Frontend placeholders

The website and portals show sample data from `src/content/seed.ts` until services are connected. Articles, pastor’s messages, devotionals and monthly messages can be managed in Sanity Studio as described below; other content editors and livestream settings remain previews without saving or publishing. Earlier browser-local demo content is not read or modified. The devotional page links to the Open Heavens app listed on the RCCG website and UCB Word For Today rather than reproducing their text; only publish content you have permission to share.

## Sanity editorial setup

The Studio dependency currently requires Node.js 22.22.2 or newer in the Node 22 release line.

1. Create a Sanity project and public dataset in Sanity. Copy `.env.example` to `.env.local`, set `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET`, and restart Vite. These values are public configuration; never put tokens or secrets in `VITE_` variables.
2. Add the site’s local and production origins in the Sanity project’s CORS settings, enabling credentials for Studio. Ensure hosting serves the app for `/studio/*` and other client-side routes.
3. Open `/studio` or choose **Open editor** in the admin content preview. Editors sign in with Sanity; this is separate from the website’s future account system. Configure Sanity project roles and dataset permissions before granting access.
4. Create an editorial document, select Article, Pastor’s message or Devotional, generate its slug, and publish it. For monthly messages, create a Monthly message document. The site reads only published content, including Portable Text and cover images. Once configured, an empty dataset produces empty editorial lists rather than sample content. Existing sample entries are not imported automatically.

The Studio schemas are in `src/studio/`. Sample content remains visible only when neither Sanity setting is provided; incomplete settings or a failed request show an error instead. Dataset content is public: do not put member records, private requests, credentials or other sensitive information in Sanity. A project and appropriate access are still required; this integration does not create one.

Sign-in is disabled, including the Google sign-in preview. The single sign-in, sign-up and password recovery previews use fictional, read-only details; no email or verification code is sent or checked, no account is created and no password is changed. The member dashboard shows an example profile-completion prompt and a temporary profile preview. Profile-photo upload is disabled; profile visibility and notification preferences are illustrative and are not saved or enforced. Notifications are fictional, and their read state is temporary and not delivered or saved. Member and admin portals are openly accessible previews with sample data, not protected areas. Before real use, connect authentication and photo storage and enforce authorization on the backend. The prayer wall is a sample of a prayer-team-only workflow; it does not contain real requests or provide privacy. The prayer page directs visitors to call the church; the testimony page offers email and phone links.

The `/live` page is designed to embed a YouTube video or livestream when enabled by backend-provided settings. YouTube must allow embedding; the frontend displays its player and does not originate the broadcast. Giving currently directs visitors to contact the church, not an online payment service. Fellowship groups and serving departments have separate content collections and directories. Groups can be marked open, closed (approval required), or information-only (no membership); these labels are display-only until membership, approvals and access control are implemented by the backend. Blessed Generation is information-only; other group types are unspecified until the church confirms them. Department descriptions and activities are examples to be confirmed.

Member group walls show sample updates and cannot accept posts. They are public previews until the backend supplies membership, group-specific content and authorization.

Group banners are illustrative stock photos from Pexels, not photos of these church groups: [men](https://www.pexels.com/photo/men-standing-and-praying-at-gathering-17026872/), [women](https://www.pexels.com/photo/women-sitting-on-bed-while-praying-together-6860493/), [youth](https://www.pexels.com/photo/positive-multiracial-friends-near-building-6140652/), [children](https://www.pexels.com/photo/kids-studying-on-the-table-5621962/), and [sports](https://www.pexels.com/photo/positive-ethnic-male-friends-playing-football-in-park-5553089/).

Sunday School lessons are public sample content. Practice quizzes are intended for members but currently accessible in the public portal preview; answers are checked locally and never saved. Lesson and quiz administration is a disabled preview. Module access shows sample per-module view, create, edit and delete permissions; it does not enforce them or read a JWT. A future backend must authenticate users, validate credentials or tokens, and enforce each permission independently of the frontend.

The admin overview, member directory and demographic insights use the same fictional member records, including example contact details, last-login dates, gender and age bands. The member directory uses TanStack Table for local search, filtering and sorting. Role setup and member-role assignment/removal are temporary examples; no access or profile settings are saved or enforced. The backend must authenticate users, restrict role assignment to super admins, enforce access to each module and insight, and return only data the user is authorized to see.

Admins can add temporary event previews directly in the Events area, with an optional image URL and description. They disappear when leaving the page and are not saved, published or shared; publishing and image uploads require backend integration and authorization.

The Help Bank shows sample item, service and room offers and temporary interest previews. Room examples include rent frequency, availability and a general location; the listing photographs are illustrative Pexels stock photos ([bedroom](https://www.pexels.com/photo/room-with-bed-and-wooden-floor-1743229/), [dining room](https://www.pexels.com/photo/black-kettle-beside-condiment-shakers-and-green-fruits-and-plants-on-tray-on-brown-wooden-table-1080696/), [tableware](https://www.pexels.com/photo/close-up-photo-of-dinnerware-set-on-top-of-table-with-glass-cups-1395967/)). Offers, photos and details must be reviewed and approved before publication; sample pending offers appear only in the admin preview. My activity shows fictional offer and request statuses, and review decisions are temporary selections only. Offers, photo uploads, decisions, interest and help requests are not sent or stored; the forms cannot accept real information. The backend must enforce approval before any offer is published and restrict help requests to designated Help Bank administrators and the pastor, including all request content and notifications.

The newcomer guide uses confirmed contact and service details but asks visitors to contact the church about access, transport and children’s provision. The media library searches published sample articles; recordings are not connected. Event registration and calendar links appear only when supplied in event content. Wall bookmarks are stored only in the current browser. Reactions, replies and messages on fictional member walls are temporary previews: they are never sent or shared. Real prayer interactions and community posting require authenticated backend services, permissions and privacy controls. The care page links to existing contact routes and does not claim that privacy or safeguarding policies are available online. The church should confirm current details, policies and consent for images before launch.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
