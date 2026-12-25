import { dependencyOrder } from './DependencyOrder';
import { copyJsonData } from './JsonData';
import type { SerializedElement } from './SceneSerializer';

type Patch<T> = T extends readonly unknown[] ? T : T extends object ? {[K in keyof T]?:Patch<T[K]>} : T;
export interface PrefabVariant {
  id:string;
  base?:string;
  overrides:Patch<Omit<SerializedElement,'name'>>;
}

function record(value:unknown):value is Record<string,unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function merge(base:Record<string,unknown>, patch:Record<string,unknown>) {
  const result = copyJsonData(base);
  for(const key of Object.keys(patch)) {
    const value = patch[key];
    const inherited = Object.prototype.hasOwnProperty.call(result,key) ? result[key] : undefined;
    Object.defineProperty(result,key,{enumerable:true,configurable:true,writable:true,
      value:record(value) && record(inherited) ? merge(inherited,value) : value});
  }
  return result;
}

/** Resolve the entire hierarchy before passing elements to SceneSerializer.populate.
 * Keep the input as the save format. Arrays and null replace inherited values. */
export function resolvePrefabVariants(variants:readonly PrefabVariant[], instances:readonly PrefabVariant[]): SerializedElement[] {
  const definitions = new Map<string,Record<string,unknown>>();
  const {order} = dependencyOrder(copyJsonData(variants),v=>v.id,v=>v.base===undefined ? [] : [v.base]);
  function apply(v:PrefabVariant) {
    const parent = v.base===undefined ? {} : definitions.get(v.base);
    if(!parent || !record(v.overrides)) throw Error('Invalid prefab variant ' + v.id);
    return merge(parent,v.overrides);
  }
  for(const v of order) definitions.set(v.id,apply(v));
  const names = new Set<string>();
  return copyJsonData(instances).map(instance=>{
    const data = apply(instance);
    if(!instance.id || names.has(instance.id) || !data.type || !data.pos || !data.size || !Number.isFinite(data.zIndex))
      throw Error('Incomplete or duplicate prefab ' + instance.id);
    names.add(instance.id);
    return {...data,name:instance.id} as unknown as SerializedElement;
  });
}
