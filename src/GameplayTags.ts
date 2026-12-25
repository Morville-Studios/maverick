import { dependencyOrder } from './DependencyOrder';
import { copyJsonData } from './JsonData';

export interface TagDefinition { id:string; parents?:readonly string[] }
export type TagCondition = string | {all:readonly TagCondition[]} | {any:readonly TagCondition[]} | {not:TagCondition};

/** Explicit parent edges support multiple classifications without parsing game-specific names. */
export class GameplayTags {
  private readonly ancestors = new Map<string,Set<string>>();
  private readonly definitions:readonly TagDefinition[];

  constructor(tags:readonly TagDefinition[]) {
    this.definitions = copyJsonData(tags);
    const {order} = dependencyOrder(this.definitions,t=>t.id,t=>t.parents??[]);
    for (const {id,parents} of order) {
      const closure = new Set([id]);
      for (const parent of parents??[]) this.ancestors.get(parent)!.forEach(name=>closure.add(name));
      this.ancestors.set(id,closure);
    }
  }

  matches(tags:readonly string[], condition:TagCondition) {
    const has = new Set<string>();
    for (const tag of tags) {
      const closure = this.ancestors.get(tag);
      if (!closure) throw Error('Unknown gameplay tag ' + tag);
      closure.forEach(name=>has.add(name));
    }
    function test(query:TagCondition):boolean {
      if (typeof query === 'string') return has.has(query);
      if ('all' in query) return query.all.every(test);
      if ('any' in query) return query.any.some(test);
      return !test(query.not);
    }
    return test(condition);
  }

  toJSON() { return copyJsonData(this.definitions); }
}
