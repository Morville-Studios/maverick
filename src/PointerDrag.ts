export interface DragRules<T> {
  pick:(target:Element)=>T|undefined;
  destination:(item:T,target:Element)=>string|undefined;
  preview:(item:T,x:number,y:number,area:string|undefined)=>void;
  clear:()=>void;
  commit:(item:T,area:string)=>void;
}

/** Pure previews and legal destinations. Commit is the only mutation callback.
 * Set touch-action:none on draggable handles before a touch starts. */
export function bindPointerDrag<T>(host:HTMLElement,rules:DragRules<T>){
  let drag:{id:number;item:T}|undefined;
  const doc=host.ownerDocument;
  function update(e:PointerEvent){
    if(!drag||drag.id!==e.pointerId)return;
    const target=doc.elementFromPoint(e.clientX,e.clientY);
    const area=target&&host.contains(target)?rules.destination(drag.item,target):undefined;
    rules.preview(drag.item,e.clientX,e.clientY,area);
    return area;
  }
  function cancel(){
    if(!drag)return;
    const id=drag.id;
    drag=undefined;
    if(host.hasPointerCapture(id))host.releasePointerCapture(id);
    rules.clear();
  }
  function down(e:PointerEvent){
    if(drag||e.button!==0||!(e.target instanceof Element))return;
    const item=rules.pick(e.target);
    if(item===undefined)return;
    drag={item,id:e.pointerId};
    if(e.isTrusted)host.setPointerCapture(e.pointerId);
    update(e);
  }
  function up(e:PointerEvent){
    if(!drag||drag.id!==e.pointerId)return;
    const {item}=drag;
    const area=update(e);
    cancel();
    if(area!==undefined)rules.commit(item,area);
  }
  function lost(e:PointerEvent){if(e.pointerId===drag?.id)cancel();}
  host.addEventListener('pointerdown',down);
  host.addEventListener('pointermove',update);
  host.addEventListener('pointerup',up);
  host.addEventListener('pointercancel',lost);
  host.addEventListener('lostpointercapture',lost);
  return {cancel,dispose(){
    cancel();
    host.removeEventListener('pointerdown',down);
    host.removeEventListener('pointermove',update);
    host.removeEventListener('pointerup',up);
    host.removeEventListener('pointercancel',lost);
    host.removeEventListener('lostpointercapture',lost);
  }};
}
