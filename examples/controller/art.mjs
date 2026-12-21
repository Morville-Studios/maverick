// Logical pixels in a 768 × 384 Maverick viewport. The game owns the clock.
export function paint(ctx,s){
  const {x,y,time:t,face,ground,crouch,shield,boost,pulse,trail}=s
  const ink='#102843',jade='#125362',mint='#7efada',ivory='#fff9da',coral='#ff503f'
  const {sin,cos,round}=Math
  function box(x,y,w,h,color){
    ctx.fillStyle=color
    ctx.fillRect(round(x),round(y),round(w),round(h))
  }
  function star(x,y,r,color){
    box(x-r,y-1,2*r,2,color)
    box(x-1,y-r,2,2*r,color)
  }
  function orbit(x,y,r,n,color){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n+t*.5
      box(x+r*cos(a)-2,y+r*sin(a)-2,4,4,color)
    }
  }
  ctx.save()
  // Far sky, low sun and bands of light on the water.
  const sky=ctx.createLinearGradient(0,0,0,286)
  sky.addColorStop(0,'#7565ab')
  sky.addColorStop(.27,'#f39b94')
  sky.addColorStop(.66,'#ffdc98')
  sky.addColorStop(1,'#fff0bc')
  box(0,0,768,286,sky)
  const pan=(x-384)/384
  const sun=498-pan*9
  for(let h=-48;h<48;h+=4){
    const w=4*round(Math.sqrt(48**2-(h+2)**2)/4)
    box(sun-w,110+h,2*w,4,'#fff5bc')
  }
  for(let i=0;i<8;i++){
    const a=((i*283+t*4)%970)-140-pan*14,b=33+(i*47)%108
    box(a,b,114,4,'#ffc39e')
    box(a+34,b-5,56,6,'#ffc39e')
    box(a+47,b-10,22,6,'#ffc39e')
    box(a+8,b,81,2,ivory)
    box(a+90,b+7,53,2,'#ffd7ad')
  }
  for(let i=0;i<5;i++){
    const a=410+((t*11+i*23)%205)-pan*17,b=91+sin(t+i)*5+i*8
    const flap=round(sin(6*t+i)*2)
    box(a,b,4,2,jade)
    for(const d of [-4,4])box(a+d,b+flap,4,2,jade)
  }
  // Terraced ridges move at different depths as the player traverses the ruins.
  for(let layer=0;layer<2;layer++){
    const base=layer?318:268
    for(let i=-8;i<106;i++){
      const u=i*8
      const d=Math.abs(u-(layer?480:520))
      const top=layer?290:242
      const h=6*round((top-Math.min(d*.31,layer?102:115)
        +sin(i*.16+layer)*31+sin(i*.47)*11+sin(i*1.5)*4)/6)
      const a=u-pan*(layer?37:19)
      box(a,h,8,Math.max(1,base-h),layer?'#377687':'#b68893')
      if(i%4===0)box(a,h+6,4,Math.max(1,(base-h)*.6),layer?'#438b93':'#cc9690')
      if(layer&&d>140&&i%3===0){
        const pine=19+Math.abs(i*29)%23
        for(let j=0;j<4;j++)box(a-j*3,h-pine+j*pine/4,4+j*6,pine/4+2,'#30667b')
      }
    }
    if(!layer){
      box(0,266,768,118,'#77c0b4')
      for(let i=0;i<15;i++){
        const w=32+(i*29)%73
        box(sun-w/2+sin(i*5+t*1.8)*29,267+5*i,w,2,'#ffe2a4')
      }
    }
  }
  // Weathered stone arches overlooking the lake.
  for(const left of [-30,666]){
    const a=left-pan*58
    for(let i=0;i<4;i++){
      const h=[142,128,106,80][i]
      box(a+37*i,348-h,18,h,jade)
      box(a+37*i+13,348-h,5,h,'#27878a')
      box(a+37*i-4,344-h,26,9,'#266479')
      if(i<3)box(a+37*i,360-h,42,13,jade)
    }
  }
  for(const {x:a,y:b,w} of s.platforms){
    const floor=b>=348
    box(a,b+1,w,floor?40:22,ink)
    box(a+5,b+15,w-10,12,ink)
    for(let i=0;i<w-10;i+=26){
      const u=a+i
      const depth=5+(i*7+round(a))%13
      box(u+3,b+10,Math.min(23,w-i-5),depth,jade)
      box(u+3,b+10,Math.min(9,w-i-5),4,'#217771')
      if(i%78===0){
        box(u+3,b+11,4,depth+14,'#149b81')
        box(u+7,b+15,4,depth,'#20c899')
      }
      if(i%104===0){
        box(u+3,b-6,3,7,'#068f78')
        box(u+7,b-10,3,11,'#068f78')
        box(u+6,b-12,5,4,'#fff5a0')
      }
    }
    box(a,b,w,9,'#117e72')
    box(a,b,w,6,'#27d7a2')
    box(a,b,w,2,mint)
    for(let i=3;i<w-6;i+=17)box(a+i,b+5,5,3,'#27d7a2')
  }
  s.coins.forEach(({x:a,y:b,taken},i)=>{
    if(taken)return
    const v=b+3*sin(3*t+i),w=3+round(5*Math.abs(cos(3*t+i)))
    box(a-w,v-9,2*w,18,'#a6572d')
    box(a-w+2,v-12,2*w-4,24,'#a6572d')
    box(a-w+1,v-8,2*w-2,16,'#ffa924')
    box(a-w+2,v-10,2*w-4,17,'#ffeb68')
    box(a-1,v-5,3,11,'#e48623')
    star(a-w+2,v-6,4,ivory)
    if(sin(t*5+i)>.45)star(a+12,v-11,3,ivory)
  })

  const moving=Math.abs(s.vx)>4
  const step=ground&&moving?round(4*sin(t*19)):0
  const head=y-(crouch?24:36)+(ground?round(sin(t*6)):0)
  const body=head+16
  if(ground)box(x-17,y-1,34,3,jade)
  if(trail||boost){
    for(let i=0;i<7;i++){
      const d=(i/7+t*4)%1
      box(x-face*(17+d*45)-4,y-6-(i%3)*7,12*(1-d)+2,3,i%2?mint:ivory)
    }
  }
  if(boost)box(x-5,y,10,round(boost*13),mint)
  // Fluttering scarf, boots, torso and ceramic visor.
  for(let j=0;j<7;j++)box(x-face*(9+j*4)-3,head+9+sin(j*.9-9*t)*3-j*.7,6,6,j>4?'#ffad46':coral)
  for(const d of [-1,1]){
    const u=x+d*(7+step)
    const v=y-(ground?(d*step>0?3:0):(d===face?5:1))
    box(u-5,v-10,10,10,ink)
    box(u-3,v-7,6,4,'#a8cbcf')
  }
  box(x-10,body-5,20,13,ink)
  box(x-7,body-3,14,8,ivory)
  box(x-3+face*2,body,6,4,'#009f9e')
  box(x-12,head+9,24,5,coral)
  box(x-9*face-1,head-7,3,10,ink)
  box(x-9*face-3,head-9,7,5,coral)
  box(x-14,head-2,28,13,ink)
  box(x-11,head-5,22,18,ink)
  box(x-12,head,24,9,'#afd7d5')
  box(x-10,head-3,20,13,ivory)
  box(x+3*face-9,head,18,9,ink)
  for(const d of [-4,4])box(x+3*face+d-1,head+2,3,t%3.6<.12?1:5,mint)
  if(shield)orbit(x,y-18,30,31,mint)
  if(pulse>0)orbit(x,y-18,19+58*(1-pulse),20,'#fff698')
  if(Math.hypot(s.aimX,s.aimY)>.15){
    const a=x+s.aimX*58,b=y-18+s.aimY*58
    star(a,b,8,ink)
    star(a,b,6,ivory)
    orbit(a,b,12,8,ivory)
  }
  if(s.paused){
    box(0,0,768,384,'#102843aa')
    for(const a of [362,391])box(a,166,15,52,ivory)
  }
  ctx.restore()
}
