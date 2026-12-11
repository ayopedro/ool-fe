# Source layout

Code is grouped by where it's used: the public website, Oasis Connect (the member portal) or the admin area. Code that more than one of them uses lives in `common/`. Inside each of those, files are grouped by feature.

```
src/
  main.tsx, App.tsx, index.css, redirects.tsx   the app's entry, its routes and global styles
  website/                   the public site (routes.tsx, website.css)
  connect/                   Oasis Connect, the member portal (routes.tsx, connect.css)
  admin/                     the admin area and the content editor (routes.tsx, studio/, dashboard/)
  common/                    anything two or more of the above use
    components/              shared UI (Loading, Pagination, Modal, Confirmation)
    hooks/                   shared hooks (useLoad, usePagedList)
    lib/                     non-React helpers (errors, dates, queryClient)
    auth/                    the session, permissions and RequireAuth
    test/                    test helpers
```

A feature sits in every area that uses it, with the same name and the same shape in each:

```
<area>/<feature>/            e.g. website/fellowships, admin/fellowships, common/fellowships
  api/
    <name>.ts                request functions only: build the URL, call the server, parse the reply
    types.ts                 the feature's types (server shapes and enums)
    <name>.test.mjs          tests for the request functions
  queries.ts                 cache keys (`<feature>Keys`) and the hooks that read data (useQuery, usePagedList, useLoad)
  mutations.ts               hooks that change data (useMutation), and update or invalidate the cache
  components/                pieces of UI used by this feature's pages
  pages/                     route components, one per route, with their CSS
```

A feature's `api/`, `queries.ts` and `mutations.ts` usually sit in `common/<feature>`, because pages in more than one area call them. A page that both the website and Connect route to (such as `Fellowships.tsx`) sits in `common/` too.

**Where a new file goes:** put it in the one area that uses it. Once a second area needs it, move it to `common/`. Tests sit next to the module they test.

## Rules

- **200 lines at most per file.** When a file grows past that, split out components, option lists and helpers. A page file holds the page's state and layout. Repeated markup goes in `components/`.
- **Components never call `api/` directly.** They use hooks from `queries.ts` and `mutations.ts`, so every cache key and every cache update stays in one place.
- **Cache keys come from the feature's key object** (`notificationKeys.list(userId, status)`), never inline arrays, so mutations and invalidations can't drift from the queries.
- **Types are imported from `api/types.ts`**, not re-exported through other modules.
- **Component files export only components** (oxlint `only-export-components`). Put constants and helpers in a `.ts` file next to them.
- **No barrel `index.ts` files.** Import from the file that defines the thing. Barrels hide circular imports and slow down fast refresh.
- **Tests load modules by path.** When you move a file, run `grep -rn "<old path>" src` and update the `ssrLoadModule(...)` calls.
