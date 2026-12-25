export interface ChoiceItem {
  id:string;
  columns:readonly string[];
  children?:readonly ChoiceItem[];
}
export interface ChoiceViewOptions {
  mode:'tree'|'grid'|'picker'|'dropdown';
  items:readonly ChoiceItem[];
  rowHeight:number;
  visibleRows:number;
  onSelect:(id:string)=>void;
}

/** Keyboard and pointer navigation over a windowed list. The viewport owns focus
 * while aria-activedescendant tracks visible rows through recycling. */
export function mountChoiceView(host:HTMLElement,options:ChoiceViewOptions){
  const {mode,items,rowHeight,visibleRows,onSelect}=options;
  if(!Number.isSafeInteger(visibleRows)||visibleRows<1||!Number.isFinite(rowHeight)||rowHeight<=0)
    throw Error('Invalid list viewport');
  const doc=host.ownerDocument,view=doc.createElement('div'),content=doc.createElement('div');
  const button=doc.createElement('button'),expanded=new Set<string>();
  const role=mode==='tree'?'tree':mode==='grid'?'grid':'listbox';
  const prefix='maverick-choice-'+(++instance)+'-';
  const ids=new Set<string>();
  function validate(list:readonly ChoiceItem[]){
    for(const item of list){
      if(!item.id||ids.has(item.id))throw Error('Duplicate choice ID');
      ids.add(item.id);
      if(item.children)validate(item.children);
    }
  }
  validate(items);
  const rows:{item:ChoiceItem;depth:number}[]=[];
  let index=0,selected:string|undefined;
  function flatten(list:readonly ChoiceItem[],depth:number){
    for(const item of list){
      rows.push({item,depth});
      if(item.children&&expanded.has(item.id))flatten(item.children,depth+1);
    }
  }
  view.tabIndex=0;
  view.setAttribute('role',role);
  view.style.cssText='overflow:auto;height:'+rowHeight*visibleRows+'px;';
  content.style.position='relative';
  view.append(content);
  const dropdown=mode==='dropdown';
  if(dropdown){
    button.type='button';button.textContent=items[0]?.columns[0]??'';
    button.setAttribute('aria-expanded','false');
    button.onclick=()=>toggle(view.hidden);
    host.append(button);
    view.hidden=true;
  }
  host.append(view);
  function toggle(open:boolean){
    view.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    if(open)view.focus();else button.focus();
  }
  function draw(){
    content.replaceChildren();
    const start=Math.max(0,Math.floor(view.scrollTop/rowHeight));
    const end=Math.min(rows.length,start+visibleRows*2);
    view.removeAttribute('aria-activedescendant');
    for(let i=start;i<end;i++){
      const {item,depth}=rows[i],row=doc.createElement('div');
      row.id=prefix+i;
      row.dataset.id=item.id;
      row.style.cssText='position:absolute;display:flex;inset-inline:0;top:'+i*rowHeight+'px;height:'+rowHeight+'px;padding-inline-start:'+depth+'em';
      row.setAttribute('role',mode==='tree'?'treeitem':mode==='grid'?'row':'option');
      row.setAttribute('aria-selected',String(selected===item.id));
      if(item.children)row.setAttribute('aria-expanded',String(expanded.has(item.id)));
      if(i===index){view.setAttribute('aria-activedescendant',row.id);row.style.outline='1px solid currentColor';}
      for(const text of item.columns){
        const cell=doc.createElement('span');
        if(mode==='grid')cell.setAttribute('role','gridcell');
        cell.style.flex='1';cell.textContent=text;row.append(cell);
      }
      row.onclick=()=>{view.focus();index=i;choose();};
      content.append(row);
    }
  }
  function rebuild(){
    rows.length=0;flatten(items,0);
    content.style.height=rows.length*rowHeight+'px';
    draw();
  }
  function expand(open:boolean){
    const item=rows[index]?.item;
    if(!item?.children)return;
    if(open)expanded.add(item.id);else expanded.delete(item.id);
    rebuild();
  }
  function choose(){
    const item=rows[index]?.item;
    if(!item)return;
    if(item.children){expand(!expanded.has(item.id));return;}
    selected=item.id;
    if(dropdown){button.textContent=item.columns[0];toggle(false);}
    draw();
    onSelect(item.id);
  }
  view.onscroll=draw;
  view.onkeydown=e=>{
    if(e.isComposing||!rows.length)return;
    switch(e.key){
      case 'ArrowDown':index++;break;
      case 'ArrowUp':index--;break;
      case 'Home':index=0;break;
      case 'End':index=rows.length-1;break;
      case 'ArrowRight':expand(true);break;
      case 'ArrowLeft':expand(false);break;
      case 'Enter':case ' ':choose();break;
      case 'Escape':if(dropdown)toggle(false);else return;break;
      default:return;
    }
    e.preventDefault();e.stopPropagation();
    index=Math.max(0,Math.min(rows.length-1,index));
    view.scrollTop=Math.max((index+1-visibleRows)*rowHeight,Math.min(index*rowHeight,view.scrollTop));
    draw();
  };
  rebuild();
  return {view,button,get selected(){return selected;},dispose(){view.remove();button.remove();}};
}
let instance=0;
