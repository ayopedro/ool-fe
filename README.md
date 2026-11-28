# RCCG Oasis of Life Southampton

The church website and member and admin portals, built with React, TypeScript and Vite.

## Getting started

Use Node.js 22.22.2 or newer in the Node 22 release line.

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

Without configuration, the site displays sample content. Only published
editorial content is fetched when connected. The dataset is public: never put
secrets, member records or private requests in it or in `VITE_` variables.

## Integration

Authentication, authorization, uploads and private member workflows require a
backend. The portals currently use sample data and are not protected; do not
enter real personal information. Before launch, enforce permissions and privacy
server-side, including Help Bank approval and access to private requests.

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
