// The same function is evaluated by a game, a preview, or a frame-indexed timeline.
export function sceneAt(t, ortho=false, shadows=true){
  const position=[3.6,2.5,5],target=[0,1,0]
  const angle=t*Math.PI/5
  const navy=0x263957, gold=0xf69e44, ice=0xbcefee, ivory=0xf3efe5
  return {
    camera:ortho?{kind:'orthographic',height:3.55,position,target}:
      {kind:'perspective',fov:.56,position,target},
    background:0x182437,ambient:1.35,sun:{position:[3,6,3],intensity:2.7,shadows},
    nodes:[
      {id:'base',shape:'box',position:[0,-.12,0],scale:[4.4,.24,3.6],color:0x556d83},
      {id:'pivot',shape:'group',position:[0,.84+.09*Math.sin(angle*3),0],rotation:[0,angle+.45+Math.PI,.05*Math.cos(angle)]},
      {id:'pod',parent:'pivot',shape:'sphere',scale:[1.32,1.18,1.22],color:ivory},
      {id:'visor',parent:'pivot',shape:'sphere',position:[0,.09,.36],scale:[1.1,.65,.65],color:navy},
      {id:'stem',parent:'pivot',shape:'box',position:[0,.7,0],scale:[.04,.38,.04],color:navy},
      {id:'beacon',parent:'pivot',shape:'sphere',position:[0,.96,0],scale:[.23,.23,.23],color:gold},
      ...[-1,1].flatMap(side=>[
        {id:'lamp'+side,parent:'pivot',shape:'sphere',position:[side*.18,.11,.66],scale:[.11,.17,.09],color:ice},
        {id:'wing'+side,parent:'pivot',shape:'box',position:[side*.85,0,0],rotation:[0,0,side*.25*Math.sin(5*angle)],scale:[.52,.11,.38],color:gold}
      ])
    ]
  }
}
