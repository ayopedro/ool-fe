export type Scope = {
  id: string;
  name: string;
  label: string;
  description: string;
  category: string;
  /** Names of scopes this one grants as well. */
  includes: string[];
  /** Gives access to private information. Confirm before granting. */
  sensitive: boolean;
};

export type ScopeGroup = { category: string; scopes: Scope[] };

/** Groups by category, keeping the API's display order for categories and scopes. */
export function groupScopes(scopes: Scope[]): ScopeGroup[] {
  const groups = new Map<string, Scope[]>();
  for (const scope of scopes)
    groups.set(scope.category, [...(groups.get(scope.category) ?? []), scope]);
  return [...groups.entries()].map(([category, scopes]) => ({
    category,
    scopes,
  }));
}

/** For each scope granted by a selected scope, the selected scopes that grant it. */
export function includedBy(scopes: Scope[], selected: ReadonlySet<string>): Map<string, Scope[]> {
  const result = new Map<string, Scope[]>();
  for (const scope of scopes) {
    if (!selected.has(scope.id)) continue;
    for (const name of scope.includes) result.set(name, [...(result.get(name) ?? []), scope]);
  }
  return result;
}

/** IDs of every scope the selection grants, including ones granted through others. */
export function effectiveScopeIds(scopes: Scope[], selected: ReadonlySet<string>): Set<string> {
  const included = includedBy(scopes, selected);
  return new Set(
    scopes
      .filter((scope) => selected.has(scope.id) || included.has(scope.name))
      .map((scope) => scope.id),
  );
}

/** The selection without scopes another selected scope already grants. */
export function scopeIdsToSave(scopes: Scope[], selected: ReadonlySet<string>): string[] {
  const included = includedBy(scopes, selected);
  const byId = new Map(scopes.map((scope) => [scope.id, scope]));
  return [...selected].filter((id) => {
    const scope = byId.get(id);
    return !scope || !included.has(scope.name);
  });
}

export function matchesScope(scope: Scope, term: string) {
  const query = term.trim().toLowerCase();
  return (
    !query ||
    [scope.label, scope.description, scope.name, scope.category].some((value) =>
      value.toLowerCase().includes(query),
    )
  );
}
