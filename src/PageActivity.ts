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
