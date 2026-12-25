/** Validate a dependency graph before work starts. Iterative for long chains. */
export function dependencyOrder<T>(items: readonly T[], key: (item:T)=>string, dependencies: (item:T)=>readonly string[]) {
  const pending = new Map<string,number>(), followers = new Map<string,T[]>(), ready:T[] = [];
  for (const item of items) {
    const id = key(item), deps = dependencies(item);
    if (!id || pending.has(id) || deps.length !== new Set(deps).size) throw Error('Invalid or duplicate dependency ID ' + id);
    pending.set(id,deps.length);
    if (!deps.length) ready.push(item);
    for (const parent of deps) {
      const list = followers.get(parent) ?? [];
      list.push(item);
      followers.set(parent,list);
    }
  }
  followers.forEach((_,id)=>{ if(!pending.has(id)) throw Error('Unknown dependency ' + id); });
  for (let i=0; i<ready.length; i++) {
    for (const item of followers.get(key(ready[i])) ?? []) {
      const id = key(item), remaining = pending.get(id)! - 1;
      pending.set(id,remaining);
      if (!remaining) ready.push(item);
    }
  }
  if (ready.length !== items.length) throw Error('Dependency cycle');
  return {order:ready,followers};
}
