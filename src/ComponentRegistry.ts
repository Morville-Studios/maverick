import { copyJsonData } from './JsonData';
import type { RuntimeDiagnostics } from './RuntimeDiagnostics';

/** Ordered entries in prefab state or scene metadata. References must appear first. */
export interface ComponentSpec {
  id: string;
  type: string;
  data: unknown;
  requires?: readonly string[];
}

export interface ComponentDefinition<Owner, Data> {
  /** Pure guard for the registered component's own data contract. */
  accepts(value: unknown): value is Data;
  /** Connect to existing engine systems and return the disposer for this attachment. */
  attach(owner: Owner, data: Data, id: string): () => void;
}

export interface ComponentIssue {
  path: string;
  message: string;
}

const validName = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

/**
 * Assemble existing behavior using authored data. No eval, second scene graph
 * or separate update loop. The game supplies trusted, typed component factories.
 */
export class ComponentRegistry<Owner> {
  private definitions = new Map<string, ComponentDefinition<Owner, unknown>>();

  register<Data>(type: string, definition: ComponentDefinition<Owner, Data>): void {
    if (!validName(type) || this.definitions.has(type)) throw new Error('Invalid or duplicate component type ' + type);
    this.definitions.set(type, definition);
  }

  private check(specs: unknown) {
    const issues: ComponentIssue[] = [], entries: ComponentSpec[] = [];
    const issue = (path: string, message: string) => issues.push({path,message});
    if (!Array.isArray(specs)) {
      issue('components','Expected an array');
      return {entries,issues};
    }
    const prior = new Set<string>();
    for (let i = 0; i < specs.length; i++) {
      const path = 'components[' + i + ']';
      let spec: ComponentSpec;
      try { spec = copyJsonData(specs[i]); }
      catch { issue(path,'Expected plain JSON data'); continue; }
      if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
        issue(path,'Expected a component object'); continue;
      }
      if (!validName(spec.id) || prior.has(spec.id)) issue(path+'.id','Expected a unique nonempty ID');
      if (spec.requires !== undefined && (!Array.isArray(spec.requires) ||
          new Set(spec.requires).size !== spec.requires.length ||
          spec.requires.some(id=>!prior.has(id)))) {
        issue(path+'.requires','Expected unique references to earlier components');
      }
      const definition = this.definitions.get(spec.type);
      if (!definition) issue(path+'.type','Unknown component type');
      else {
        try {
          if (!definition.accepts(spec.data)) issue(path+'.data','Invalid data for ' + spec.type);
        } catch { issue(path+'.data','Validation failed for ' + spec.type); }
      }
      prior.add(spec.id);
      entries.push(spec);
    }
    return {entries,issues};
  }

  validate(specs: unknown): ComponentIssue[] { return this.check(specs).issues; }

  /** Validate before mutation. On failure unwind completed attachments in reverse order. */
  mount(owner: Owner, specs: unknown, diagnostics?: RuntimeDiagnostics): () => void {
    const {entries,issues} = this.check(specs);
    if (issues.length) throw new Error(issues.map(i=>i.path+' '+i.message).join('\n'));
    const cleanup: (()=>void)[] = [];
    function dispose() {
      let failure: unknown, failed = false;
      while (cleanup.length) {
        try { cleanup.pop()!(); }
        catch (error) { if (!failed) failure = error; failed = true; }
      }
      if (failed) throw failure;
    }
    try {
      for (const entry of entries) {
        const definition = this.definitions.get(entry.type)!;
        const attach = () => definition.attach(owner, entry.data, entry.id);
        const stop = diagnostics ? diagnostics.time('script',entry.type,attach) : attach();
        if (typeof stop !== 'function') throw Error('Missing component cleanup for '+entry.id);
        const release = diagnostics?.acquire('component',entry.id);
        cleanup.push(()=>{ stop(); release?.(); });
      }
      return dispose;
    } catch (error) {
      try { dispose(); } catch (cleanupError) {
        throw Object.assign(new Error('Component mount and rollback failed'),{cause:error,cleanupError});
      }
      throw error;
    }
  }
}
