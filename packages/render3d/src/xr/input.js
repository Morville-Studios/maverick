/** Attach before headset.start so each controller's connection is observed. */
export function attachXRInput(headset,{press,up,turn,canSqueeze,tracked,grab,release,cancel:lost,menu,sources=new Map()}={}){
  const slots=[],remove=[]
  let enabled=true
  function listen(target,type,fn){
    target.addEventListener(type,fn)
    remove.push(()=>target.removeEventListener(type,fn))
  }
  for(let i=0;i<2;i++){
    const pointer=headset.getController(i),hand=headset.getHand(i)
    const held=new Set()
    let latched=false,button=false,gripping=false,active=false
    // A pinch can also fire select. Only the final release ends the press.
    let pendingPinch=false
    function begin(kind){
      if(!enabled||!sources.has(pointer)||held.has(kind)||!pointer.visible)return
      if(kind==='squeeze'&&(gripping||(canSqueeze&&!canSqueeze(pointer))))return
      if(kind==='squeeze'&&grab){
        gripping=true;grab(pointer)
        return
      }
      held.add(kind)
      if(held.size===1)press?.(pointer,sources.get(pointer).hand?'pinch':kind)
    }
    function end(kind){
      if(kind==='squeeze'&&gripping){gripping=false;release?.(pointer);return}
      if(held.delete(kind)&&!held.size)up?.(pointer)
    }
    function cancel(){
      // Keep physical edge latches across tracking or focus loss until neutral.
      pendingPinch=false
      if((active||held.size||gripping)&&lost)lost(pointer)
      active=false
      if(gripping){gripping=false;if(!lost)release?.(pointer)}
      if(!held.size)return
      held.clear()
      up?.(pointer)
    }
    function disconnect(){
      latched=button=false
      sources.delete(pointer)
      cancel()
    }
    listen(pointer,'connected',event=>{
      if(sources.has(pointer)&&sources.get(pointer)!==event.data)disconnect()
      sources.set(pointer,event.data)
    })
    listen(pointer,'disconnected',disconnect)
    listen(pointer,'selectstart',()=>{
      if(pendingPinch){pendingPinch=false;begin('pinch')}
      begin('select')
    })
    listen(pointer,'selectend',()=>end('select'))
    listen(pointer,'squeezestart',()=>begin('squeeze'))
    listen(pointer,'squeezeend',()=>end('squeeze'))
    // Three emits pinch events before updating the ray for this frame.
    listen(hand,'pinchstart',()=>{pendingPinch=enabled})
    listen(hand,'pinchend',()=>{pendingPinch=false;end('pinch')})
    slots.push({disconnect,cancel,update(){
      const source=sources.get(pointer)
      if(!source||!pointer.visible){cancel();return}
      active=true
      const down=!!source.gamepad?.buttons?.[4]?.pressed
      if(down&&!button)menu?.(pointer)
      button=down
      const axes=source.gamepad?.axes
      const x=axes?.[2]??axes?.[0]??0
      if(Math.abs(x)<.35)latched=false
      if(!latched&&Math.abs(x)>.75){
        latched=true
        turn?.(x>0?-1:1)
      }
      tracked?.(pointer,hand,source,i)
      if(pendingPinch){pendingPinch=false;begin('pinch')}
    }})
  }
  return {
    setEnabled(value){
      enabled=value
      if(!enabled)for(const slot of slots)slot.cancel()
    },
    update(){if(enabled)for(const slot of slots)slot.update()},
    dispose(){
      for(const off of remove.splice(0))off()
      for(const slot of slots.splice(0))slot.disconnect()
    }
  }
}
