# Source layout

Code is grouped by feature. Everything a feature needs lives in one folder under `src/`, and only code that several features share sits outside one.

```
src/
  <feature>/                 e.g. notifications, feed, fellowships, help-bank
    api/
      <name>.ts              request functions only: build the URL, call the server, parse the reply
      types.ts               the feature's types (server shapes and enums)
      <name>.test.mjs        tests for the request functions
    queries.ts               cache keys (`<feature>Keys`) and the hooks that read data (useQuery, usePagedList, useLoad)
    mutations.ts             hooks that change data (useMutation), and update or invalidate the cache
    components/              pieces of UI used by this feature's pages
    pages/                   route components, one per route, with their CSS
  components/                UI shared across features (Loading, Pagination, Confirmation, layouts)
  hooks/                     hooks shared across features (useLoad, usePagedList, useDebouncedValue)
  lib/                       non-React helpers (errors, dates, queryClient)
```

`src/notifications/` is the worked example.

## Rules

- **200 lines at most per file.** When a file grows past that, split out components, option lists and helpers. A page file holds the page's state and layout. Repeated markup goes in `components/`.
- **Components never call `api/` directly.** They use hooks from `queries.ts` and `mutations.ts`, so every cache key and every cache update stays in one place.
- **Cache keys come from the feature's key object** (`notificationKeys.list(userId, status)`), never inline arrays, so mutations and invalidations can't drift from the queries.
- **Types are imported from `api/types.ts`**, not re-exported through other modules.
- **Component files export only components** (oxlint `only-export-components`). Put constants and helpers in a `.ts` file next to them.
- **No barrel `index.ts` files.** Import from the file that defines the thing. Barrels hide circular imports and slow down fast refresh.
- **Tests load modules by path.** When you move a file, run `grep -rn "<old path>" src` and update the `ssrLoadModule(...)` calls.

## Rollout

Move one feature per commit, smallest first, and run `pnpm exec tsc -b`, `pnpm lint`, the tests and `pnpm build` after each:

1. Features that already have an `api.ts`: counselling, prayer, testimonies, trivia, quizzes, questions, safety, newcomers, newsletter, bulletins, bible, help-bank, calendar, groups, fellowships, feed, access, auth.
2. Features whose pages sit in `src/pages/` with no folder of their own yet: members, departments, admin pages, church content pages.
3. The largest files, which need splitting rather than moving: `AdminAccess.tsx` (1,224 lines), `admin/activityActions.ts` (975), `Fellowships.tsx` (924), `DepartmentWall.tsx` (867), `LiveAdminMembers.tsx` (863), `AdminGroups.tsx` (839), `MemberFeed.tsx` (828).

`src/pages/` should be empty when the rollout is done.
