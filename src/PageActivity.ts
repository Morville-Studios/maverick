/** A page may receive overlapping visibility, page cache and freeze events. */
export function watchPageActivity(change:(suspended:boolean)=>void):()=>void {
  let frozen=false,away=false,suspended=false;
  const update=()=>{
    const next=!!document.hidden || frozen || away;
    if (suspended===next) return;
    suspended=next;
    change(next);
  };
  const freeze=()=>{frozen=true;update();};
  const resume=()=>{frozen=false;update();};
  const hide=()=>{away=true;update();};
  const show=()=>{away=false;update();};
  const view=document.defaultView;
  document.addEventListener('visibilitychange',update);
  document.addEventListener('freeze',freeze);
  document.addEventListener('resume',resume);
  view?.addEventListener('pagehide',hide);
  view?.addEventListener('pageshow',show);
  update();
  return ()=>{
    document.removeEventListener('visibilitychange',update);
    document.removeEventListener('freeze',freeze);
    document.removeEventListener('resume',resume);
    view?.removeEventListener('pagehide',hide);
    view?.removeEventListener('pageshow',show);
  };
}

/** One activity subscription per managed request, shared by its parallel workers. */
export function loadingActivity(signal: AbortSignal) {
  let paused = false;
  const timers = new Set<(hidden:boolean)=>void>();
  let resume: (()=>void) | undefined;
  let waiting: Promise<void> | undefined;
  const stop = typeof document === 'undefined' || !document.addEventListener ? undefined :
    watchPageActivity(hidden => {
      paused = hidden;
      timers.forEach(toggle => toggle(hidden));
      if (!hidden) {
        resume?.();
        resume = waiting = undefined;
      }
    });
  const wake = () => resume?.();
  signal.addEventListener('abort',wake);
  return {
    get paused() { return paused; },
    // The caller checks cancellation immediately after waking.
    wait() {
      if (paused && !signal.aborted) return waiting ??= new Promise<void>(resolve => { resume = resolve; });
    },
    deadline(timeout:number, expire:()=>void) {
      let remaining = timeout, start = 0;
      let timer:ReturnType<typeof setTimeout> | undefined;
      const arm = () => {
        start = performance.now();
        timer = setTimeout(expire,remaining);
      };
      const toggle = (hidden:boolean) => {
        if (hidden) {
          clearTimeout(timer);
          remaining = Math.max(0, remaining - (performance.now()-start));
        } else arm();
      };
      timers.add(toggle);
      if (!paused) arm();
      return {
        pulse() {
          if (!timers.has(toggle)) return;
          clearTimeout(timer);
          remaining = timeout;
          if (!paused) arm();
        },
        dispose() {
          timers.delete(toggle);
          clearTimeout(timer);
        }
      };
    },
    release() {
      signal.removeEventListener('abort',wake);
      stop?.();
    }
  };
}
