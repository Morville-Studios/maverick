import type {ManagedUILayoutData} from './ManagedUILayout';

/** Mirror physical anchors while preserving authored reading and tab order. */
export function directionalLayout(layout:ManagedUILayoutData,width:number,direction:'rtl'|'ltr'){
  if(!Number.isFinite(width)||width<=0)throw RangeError('Invalid layout width');
  const parents=new Map<string,number>();
  for(const node of layout.nodes)for(const child of node.children??[])parents.set(child,node.bounds.width);
  return {...layout,nodes:layout.nodes.map(node=>{
    if(direction==='ltr')return node;
    const {x,width:w}=node.bounds;
    const horizontal=node.anchors?.horizontal??'left';
    const anchor=horizontal==='left'?'right':horizontal==='right'?'left':horizontal;
    return {...node,bounds:{...node.bounds,x:(parents.get(node.id)??width)-x-w},
      anchors:{...node.anchors,horizontal:anchor}};
  })} as ManagedUILayoutData;
}

/** Apply browser bidi and logical CSS layout to the game UI host. */
export function bindUIDirection(host:HTMLElement,direction:'rtl'|'ltr',language:string){
  const previous=host.dir,lang=host.lang;
  host.dir=direction;
  host.lang=language;
  return ()=>{host.dir=previous;host.lang=lang;};
}
