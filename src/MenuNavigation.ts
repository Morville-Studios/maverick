import { MenuPadReader, type MenuCommand, type MenuNavigation } from './MenuPad';

function controls(dialog:HTMLDialogElement){
  return Array.from(dialog.querySelectorAll<HTMLElement>('button,input,select,textarea,[tabindex]'))
    .filter(el=>el.tabIndex>=0 && !el.matches(':disabled') && el.getClientRects().length>0 &&
      !el.closest('[hidden],[inert]'));
}

function move(dialog:HTMLDialogElement, command:MenuCommand) {
  const doc=dialog.ownerDocument, items=controls(dialog);
  if (!items.length) return;
  const i=items.findIndex(el=>el===doc.activeElement);
  if(i<0||command==='down'||command==='up'){
    items[i<0?0:(i+(command==='up'?-1:1)+items.length)%items.length].focus();
    return;
  }
  const el=items[i];
  const step=command==='left'?-1:1;
  function notify(name:string){
    const e=doc.createEvent('Event');
    e.initEvent(name,true,false);
    el.dispatchEvent(e);
  }
  if (el.tagName==='SELECT'){
    const select=el as HTMLSelectElement;
    for(let n=1;n<=select.length;n++){
      const next=(select.selectedIndex+step*n+select.length)%select.length;
      if(!select.options[next].matches(':disabled')){
        if(next!==select.selectedIndex){select.selectedIndex=next;notify('change');}
        break;
      }
    }
  }else if(el.tagName==='INPUT' && (el as HTMLInputElement).type==='range'){
    if(command==='confirm')return;
    const input=el as HTMLInputElement;
    const before=input.value;
    input.stepUp(step);
    if(input.value!==before){notify('input');notify('change');}
  }else if(command==='confirm')el.click();
}

export function mountMenuNavigation(root:HTMLElement, dialog:HTMLDialogElement,
  options:MenuNavigation, open:()=>void, back:()=>void) {
  const doc=root.ownerDocument, win=doc.defaultView;
  const reader=new MenuPadReader(options);
  if(!win)return;
  const hint=doc.createElement('small');
  const key=options.key??'F2';
  hint.textContent=key+' · Options';
  dialog.insertBefore(hint,dialog.children[1]??null);
  const ownsFocus=()=>dialog.open||root.contains(doc.activeElement)||
    (doc.activeElement===doc.body&&doc.querySelectorAll('[data-maverick-shell]').length===1);
  const held=new Set<string>();
  const release=(e:KeyboardEvent)=>{held.delete(e.code);};
  function keyboard(e:KeyboardEvent){
    if(!ownsFocus()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
    if(!dialog.open&&e.repeat&&held.has(e.code)){e.preventDefault();e.stopPropagation();return;}
    if(dialog.open)held.add(e.code);
    if(e.code===key){
      e.preventDefault();e.stopPropagation();
      if(!e.repeat){held.add(key);dialog.open?back():open();}
    }else if(dialog.open&&e.key==='Tab'){
      const items=controls(dialog);
      if(items.length){
        e.preventDefault();
        const i=items.findIndex(el=>el===doc.activeElement);
        items[i<0?0:(i+(e.shiftKey?-1:1)+items.length)%items.length].focus();
      }
    }
  }
  let frame=0,disposed=false;
  const poll=(now:number)=>{
    if(disposed)return;
    frame=win.requestAnimationFrame(poll);
    if(doc.hidden||!doc.hasFocus()||!ownsFocus()){reader.clear();return;}
    let pads: (Gamepad|null)[];
    try{pads=win.navigator.getGamepads?.()??[];}catch{reader.clear();return;}
    const event=reader.poll(pads,now);
    if(!event)return;
    const {map,command}=event;
    if(command!=='toggle'&&!dialog.open)return;
    const [confirm,cancel]=map.labels??['Button '+map.confirm,'Button '+map.back];
    hint.textContent=confirm+' · Select / '+cancel+' · Back / '+key+' · Options';
    if(command==='toggle'||command==='back')dialog.open?back():open();
    else move(dialog,command);
  };
  const reset=()=>{reader.clear();held.clear();};
  doc.addEventListener('keydown',keyboard,true);
  doc.addEventListener('keyup',release,true);
  win.addEventListener('blur',reset);
  frame=win.requestAnimationFrame(poll);
  return ()=>{
    disposed=true;
    win.cancelAnimationFrame(frame);
    win.removeEventListener('blur',reset);
    doc.removeEventListener('keydown',keyboard,true);
    doc.removeEventListener('keyup',release,true);
  };
}
