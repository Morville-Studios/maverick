import {bindComposedText} from '../../src/ComposedText'
import {mountRichText} from '../../src/RichText'
import {mountChoiceView} from '../../src/ChoiceView'
import {bindPointerDrag} from '../../src/PointerDrag'
import {bindUIDirection,directionalLayout} from '../../src/DirectionalUI'

function check(ok,why){if(!ok)throw Error(why)}
const dispatch=(el,event)=>el.dispatchEvent(event)
const key=(el,key)=>dispatch(el,new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
const make=(tag,host=document.body)=>host.appendChild(document.createElement(tag))
function composition(root){
  const field=make('textarea',root)
  field.style.cssText='width:400px;height:130px;padding:0;border:none;font:16px/20px monospace;resize:none'
  const commits=[]
  let actions=0,maxError=0
  root.onkeydown=()=>actions++
  const binding=bindComposedText(field,value=>commits.push(value))
  field.focus()
  for(let i=0;i<50;i++){
    const text=(i%2?'日本語':'汉字')+i
    binding.sync('abc\nreplace')
    binding.select(4,11)
    check(field.selectionStart===4&&field.selectionEnd===11,'IME selection')
    dispatch(field,new CompositionEvent('compositionstart'))
    field.setRangeText(text,4,11,'end')
    dispatch(field,new InputEvent('input',{isComposing:true}))
    key(field,'Enter')
    binding.sync('stale')
    dispatch(field,new CompositionEvent('compositionend',{data:text}))
    dispatch(field,new InputEvent('input'))
    check(commits[i]==='abc\n'+text&&commits.length===i+1&&actions===0,'IME commit')
    const caret=binding.caret(),box=field.getBoundingClientRect(),reference=make('span',root)
    reference.style.cssText='position:fixed;white-space:pre;font:16px/20px monospace;left:'+box.left+'px;top:'+box.top+'px'
    reference.textContent=field.value
    const range=document.createRange()
    range.selectNodeContents(reference.firstChild)
    range.collapse(false)
    const expected=range.getBoundingClientRect()
    maxError=Math.max(maxError,Math.abs(caret.x-expected.x),Math.abs(caret.y-expected.y))
    reference.remove()
  }
  check(maxError<=2,'IME caret '+maxError)
  binding.dispose();field.remove();root.onkeydown=null
  return maxError
}
function rich(root){
  let hits=0
  for(let i=0;i<30;i++){
    root.style.width=(140+i*4)+'px'
    const text='<img onerror="window.bad=true">'
    const mount=mountRichText(root,[{id:'parent',bold:true,children:[text,
      {id:'link',link:'open',italic:true,children:['read '+i+' more information']},
      {id:'icon',image:'icon',alt:'item',width:i+8,height:12}]}],{
        image:()=> 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',
        activate:id=>{if(id==='open')hits++}
      })
    const link=root.querySelector('[role=link]'),rects=link.getClientRects()
    const measured=mount.measure('link')
    check(measured.length===rects.length&&rects.length,'span count')
    measured.forEach((r,k)=>{
      check(r.width===rects[k].width&&r.left===rects[k].left,'span geometry')
      check(mount.hit(r.left+.25,r.top+.25)==='open','hit')
      check(!mount.hit(r.right+.25,r.top+.25),'miss')
    })
    link.click()
    check(root.textContent.includes(text)&&root.querySelectorAll('img').length===1&&!window.bad,'markup')
    check(mount.measure('icon')[0].width===8+i,'icon size')
    mount.dispose()
  }
  root.style.width=''
  check(hits===30,'link activation')
}
function choices(root){
  const items=Array.from({length:10000},(_,i)=>({id:String(i),columns:['row '+i,String(i)]}))
  const selections=[]
  for(const mode of ['tree','grid','picker','dropdown']){
    const widget=mountChoiceView(root,{mode,rowHeight:22,visibleRows:8,onSelect:id=>selections.push(id),
      items:mode==='tree'?[{id:'root',columns:['open'],children:items}]:items})
    const {view,button}=widget
    view.focus()
    if(mode==='tree')key(view,'ArrowRight')
    for(let i=0;i<25;i++){
      if(mode==='dropdown')button.click()
      const atEnd=i%2===0
      key(view,atEnd?'End':'Home')
      if(!atEnd&&mode==='tree')key(view,'ArrowDown')
      check(view.querySelectorAll('[data-id]').length<=16,'viewport')
      const active=document.getElementById(view.getAttribute('aria-activedescendant'))
      check(document.activeElement===view&&active,'focus')
      if(i%3)key(view,'Enter');else active.click()
      check(widget.selected===String(atEnd?9999:0),'selection '+mode+i)
    }
    widget.dispose()
  }
  check(selections.length===100,'choice count')
}
function drag(root){
  root.style.display='flex'
  const source=make('div',root),dest=make('div',root)
  for(const el of [source,dest])el.style.cssText='width:50px;height:50px;touch-action:none'
  let preview,commits=0,expected=0
  const bind=bindPointerDrag(root,{pick:el=>el===source?'item':undefined,destination:(_,el)=>el===dest?'ok':undefined,
    preview:(_item,x,y,area)=>{preview=area},clear:()=>{preview=undefined},commit:()=>commits++})
  for(let i=0;i<50;i++){
    const send=(type,el)=>{
      const box=el.getBoundingClientRect()
      dispatch(el,new PointerEvent(type,{pointerId:i+1,pointerType:i%2?'mouse':'touch',
        clientX:box.left+4,clientY:box.top+4,bubbles:true}))
    }
    const target=i%3===0?source:dest
    send('pointerdown',source);send('pointermove',target)
    check(preview===(target===source?undefined:'ok'),'preview')
    send(i%3===1?'pointercancel':'pointerup',target)
    send('pointerup',target)
    if(i%3===2)expected++
    check(!preview&&commits===expected,'drop')
  }
  bind.dispose();source.remove();dest.remove()
}
function bidi(root){
  for(let i=0;i<30;i++)for(const scale of [1,1.5]){
    const direction=i%3?'rtl':'ltr'
    const release=bindUIDirection(root,direction,['en','ar','he'][i%3])
    root.style.cssText='position:relative;width:700px;display:flex;gap:8px'
    const nodes=[]
    let x=0
    for(const text of ['عربي '+i,'עברית '+i,'Latin '+i,'2026']){
      const button=make('button',root)
      button.style.cssText='font-size:'+16*scale+'px;width:160px;min-height:48px'
      button.textContent=text
      nodes.push({id:text,type:'button',bounds:{x,y:0,width:160,height:48}})
      x+=168
    }
    const layout=directionalLayout({schemaVersion:1,id:'menu',nodes},700,direction)
    const controls=[...root.querySelectorAll('button')]
    controls.forEach((button,k)=>{
      button.focus()
      check(document.activeElement===button&&button.tabIndex===0&&button.textContent===nodes[k].id,'logical order')
      const left=button.getBoundingClientRect().left-root.getBoundingClientRect().left
      check(Math.abs(layout.nodes[k].bounds.x-left)<=1,'anchor')
      check(button.scrollWidth<=button.clientWidth&&button.scrollHeight<=button.clientHeight,'clipping')
      check(getComputedStyle(button).direction===direction,'reading direction')
    })
    root.replaceChildren()
    release()
  }
}

export async function run(){
  const root=make('section')
  const caret=composition(root)
  rich(root);choices(root);drag(root);bidi(root)
  root.remove()
  return {caret,composition:50,rich:30,selections:100,drags:50,mixedDirections:60,agent:navigator.userAgent}
}
