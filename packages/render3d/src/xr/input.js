/** Attach before headset.start so each controller's connection is observed. */
export function attachXRInput(headset,{press,up,turn,canSqueeze,tracked,sources=new Map()}={}){
  const slots=[],remove=[]
  function listen(target,type,fn){
    target.addEventListener(type,fn)
    remove.push(()=>target.removeEventListener(type,fn))
  }
  for(let i=0;i<2;i++){
    const pointer=headset.getController(i),hand=headset.getHand(i)
    const held=new Set()
    let latched=false
    // A pinch can also fire select. Only the final release ends the press.
    function begin(kind){
      if(!sources.has(pointer)||held.has(kind))return
      held.add(kind)
      if(held.size===1)press?.(pointer)
    }
    function end(kind){
      if(held.delete(kind)&&!held.size)up?.(pointer)
    }
    function cancel(){
      latched=false
      if(!held.size)return
      held.clear()
      up?.(pointer)
    }
    function disconnect(){
      sources.delete(pointer)
      cancel()
    }
    listen(pointer,'connected',event=>{
      if(sources.has(pointer)&&sources.get(pointer)!==event.data)cancel()
      sources.set(pointer,event.data)
    })
    listen(pointer,'disconnected',disconnect)
    listen(pointer,'selectstart',()=>begin('select'))
    listen(pointer,'selectend',()=>end('select'))
    listen(pointer,'squeezestart',()=>{
      if(!canSqueeze||canSqueeze(pointer))begin('squeeze')
    })
    listen(pointer,'squeezeend',()=>end('squeeze'))
    listen(hand,'pinchstart',()=>begin('pinch'))
    listen(hand,'pinchend',()=>end('pinch'))
    slots.push({disconnect,update(){
      const source=sources.get(pointer)
      if(!source||!pointer.visible){cancel();return}
      const axes=source.gamepad?.axes
      const x=axes?.[2]??axes?.[0]??0
      if(Math.abs(x)<.35)latched=false
      if(!latched&&Math.abs(x)>.75){
        latched=true
        turn?.(x>0?-1:1)
      }
      tracked?.(pointer,hand,source,i)
    }})
  }
  return {
    update(){for(const slot of slots)slot.update()},
    dispose(){
      for(const off of remove.splice(0))off()
      for(const slot of slots.splice(0))slot.disconnect()
    }
  }
}
