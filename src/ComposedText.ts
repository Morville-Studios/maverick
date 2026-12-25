type TextField=HTMLInputElement|HTMLTextAreaElement;

/** Bind the browser's own IME, selection, multiline and candidate UI. */
export function bindComposedText(field:TextField,onCommit:(value:string)=>void) {
  let composing=false,previous=field.value;
  const begin=()=>{composing=true;};
  const input=()=>{
    if(!composing&&field.value!==previous){previous=field.value;onCommit(previous);}
  };
  const end=()=>{composing=false;input();};
  const key=(event:Event)=>{
    if(!(event instanceof KeyboardEvent))return;
    if(composing||event.isComposing||event.keyCode===229)event.stopPropagation();
  };
  field.addEventListener('compositionstart',begin);
  field.addEventListener('compositionend',end);
  field.addEventListener('input',input);
  field.addEventListener('keydown',key);
  field.addEventListener('keyup',key);
  return {
    get composing(){return composing;},
    sync(value:string){
      if(!composing&&value!==field.value){field.value=value;previous=field.value;}
    },
    select(start:number,end=start){field.setSelectionRange(start,end);},
    /** Viewport CSS pixels for host-owned completion hints. */
    caret(){
      const doc=field.ownerDocument,box=field.getBoundingClientRect();
      const mirror=doc.createElement('div'),style=doc.defaultView!.getComputedStyle(field);
      const index=field.selectionDirection==='backward'?field.selectionStart:field.selectionEnd;
      for(const key of ['font','line-height','text-align','letter-spacing','word-spacing','direction','padding','tab-size','text-indent'])
        mirror.style.setProperty(key,style.getPropertyValue(key));
      Object.assign(mirror.style,{position:'fixed',visibility:'hidden',boxSizing:'border-box',
        left:box.left+field.clientLeft-field.scrollLeft+'px',top:box.top+field.clientTop-field.scrollTop+'px',
        whiteSpace:field.tagName==='INPUT'?'pre':'pre-wrap',overflowWrap:'break-word',width:field.clientWidth+'px'});
      const marker=doc.createElement('span');
      marker.textContent='\u200b';
      mirror.append(field.value.slice(0,index??0),marker,field.value.slice(index??0));
      doc.body.append(mirror);
      try{return marker.getBoundingClientRect();}finally{mirror.remove();}
    },
    dispose(){
      field.removeEventListener('compositionstart',begin);
      field.removeEventListener('compositionend',end);
      field.removeEventListener('input',input);
      field.removeEventListener('keydown',key);
      field.removeEventListener('keyup',key);
    }
  };
}
