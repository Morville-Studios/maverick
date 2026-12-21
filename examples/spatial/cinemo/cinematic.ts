// The integration step disables these controls for pre-anime renderer pins.
export const animeEnabled=true
export const paints={
 inkColor:['Ink color',0x19152c],shadowTint:['Shadow tint',0x8785d9]
} as const
export const animeRanges={
 bands:['Paint bands',2,8,1,4],ink:['Ink strength',0,1,.05,.85],
 inkWidth:['Ink width (px)',0,5,.1,1.5],brush:['Brush texture',0,1,.05,.35]
} as const
export const ranges = {
 ...animeRanges,
 environment:['Environment',0,2,.05,0],hour:['Sun hour',0,24,.25,12],
 volume:['Spotlight mist',0,.3,.005,0],distortion:['Lens distortion',-.5,.5,.01,0],
 breathing:['Focus breathing',0,.2,.005,0],squeeze:['Bokeh width',.5,2,.05,1],
 halation:['Halation',0,2,.05,0],
 lamp:['Lamp',0,18,.25,0],window:['Window',0,15,.25,0],
 key:['Spotlight',0,32,.5,0],fill:['Sky bounce',0,3,.05,0],
 contacts:['Contact shading',0,1,.05,0],
 sensorHeight:['Sensor height (mm)',8,40,.25,20.25],
 roll:['Roll °',-45,45,.5,0],shift:['Horizontal shift',-.5,.5,.01,0],rise:['Vertical shift',-.5,.5,.01,0],
 focus:['Focus start (m)',.2,20,.05,3],focusEnd:['Focus end (m)',.2,20,.05,3],
 aperture:['Aperture (0 off)',0,16,.2,0],
 exposure:['Exposure EV',-4,4,.1,0],temperature:['White balance K',2400,9600,100,6500],
 tint:['Tint',-.5,.5,.01,0],contrast:['Contrast',0,2,.05,1],saturation:['Saturation',0,2,.05,1],
 rolloff:['Highlight roll-off',0,1,.05,0],bloom:['Bloom',0,2,.05,0],fog:['Haze',0,.25,.005,0],
 grain:['Grain',0,.15,.005,0],vignette:['Vignette',0,1,.05,0],outline:['Edge ink',0,1,.05,0]
} as const
export function validCinema(value:unknown){
 if(value===undefined)return true
 if(!value||typeof value!=='object'||Array.isArray(value))return false
 return Object.entries(value).every(([key,n])=>{
   if(key==='cascades'||key==='detail')return typeof n==='boolean'
   if(key==='look')return n==='cel'||n==='realistic'||(animeEnabled&&n==='anime')
   if(Object.hasOwn(paints,key))return animeEnabled&&typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=0xffffff
   if(Object.hasOwn(animeRanges,key)&&(!animeEnabled||(key==='bands'&&!Number.isInteger(n))))return false
   if(!Object.hasOwn(ranges,key)||typeof n!=='number'||!Number.isFinite(n))return false
   const [,min,max]=ranges[key as keyof typeof ranges]
   return n>=min&&n<=max
 })
}
