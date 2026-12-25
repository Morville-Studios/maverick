export type RichTextRun = string |
  {id:string;image:string;alt:string;width:number;height:number} |
  {id:string;children:readonly RichTextRun[];bold?:boolean;italic?:boolean;color?:string;link?:string};

/** Structured inline content. Links dispatch game commands. The host resolves image IDs. */
export function mountRichText(host:HTMLElement,runs:readonly RichTextRun[],options:{
  image:(asset:string)=>string;activate:(command:string)=>void
}){
  const doc=host.ownerDocument,root=doc.createElement('span');
  const elements=new Map<string,HTMLElement>(),links=new Map<string,string>();
  function append(parent:HTMLElement,run:RichTextRun,linked=false){
    if(typeof run==='string'){parent.append(run);return;}
    if(!run.id||elements.has(run.id))throw Error('Invalid rich text ID');
    if('image' in run){
      if(!Number.isFinite(run.width)||!Number.isFinite(run.height)||run.width<=0||run.height<=0)
        throw Error('Invalid inline size');
      const image=doc.createElement('img');
      image.alt=run.alt;image.width=run.width;image.height=run.height;
      image.src=options.image(run.image);
      elements.set(run.id,image);
      parent.append(image);
      return;
    }
    const span=doc.createElement('span');
    elements.set(run.id,span);
    if(run.bold)span.style.fontWeight='bold';
    if(run.italic)span.style.fontStyle='italic';
    if(run.color)span.style.color=run.color;
    if(run.link){
      if(linked)throw Error('Nested rich links');
      const command=run.link;
      links.set(run.id,command);
      span.setAttribute('role','link');span.tabIndex=0;
      span.style.textDecoration='underline';
      span.addEventListener('click',()=>options.activate(command));
      span.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&!event.repeat)options.activate(command);
      });
    }
    for(const child of run.children)append(span,child,linked||!!run.link);
    parent.append(span);
  }
  for(const run of runs)append(root,run);
  host.append(root);
  const measure=(id:string)=>Array.from(elements.get(id)?.getClientRects()??[]);
  return {
    measure,
    hit(x:number,y:number){
      for(const [id,command] of Array.from(links))
        if(measure(id).some(r=>x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom))return command;
    },
    dispose(){root.remove();elements.clear();links.clear();}
  };
}
