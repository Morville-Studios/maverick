// Grade warmth is a red/blue exposure offset in stops. It is distinct from
// the spectrum of a real lamp (kelvin), and never changes a saved setting.
export function temperatureFromWarmth(stops){
  if(!Number.isFinite(stops)||Math.abs(stops)>1)throw RangeError('Invalid grade warmth')
  return 6500+6000*stops
}

// IRIDAS .cube, red index fastest. Keep the data in working space.
export function parseCubeData(text){
  let size,lo=[0,0,0],hi=[1,1,1]
  const rows=[]
  const vector=fields=>{
    if(fields.length!==3||!fields.map(Number).every(Number.isFinite))throw Error('Expected three finite LUT components')
    return fields.map(Number)
  }
  for(const raw of text.split(/\r?\n/)){
    const line=raw.replace(/#.*/,'').trim()
    if(!line)continue
    const [key,...rest]=line.split(/\s+/)
    if(key==='TITLE')continue
    if(key==='LUT_3D_SIZE'){
      if(size||rest.length!==1||!Number.isInteger(+rest[0])||+rest[0]<2||+rest[0]>65)throw Error('Unsupported 3D LUT size')
      size=+rest[0]
    }else if(key==='DOMAIN_MIN')lo=vector(rest)
    else if(key==='DOMAIN_MAX')hi=vector(rest)
    else{
      if(!size||rows.length>=4*size**3)throw Error('Invalid 3D LUT length')
      rows.push(...vector([key,...rest]),1)
    }
  }
  if(!size||rows.length!==4*size**3||lo.some((x,i)=>x>=hi[i]))throw Error('Invalid LUT size or domain')
  return {data:Float32Array.from(rows),size,lo,hi}
}

export function scopes({rgba,width,height},columns=256){
  if(!Number.isSafeInteger(columns)||columns<1||columns>4096||width*height*4!==rgba.length)throw RangeError('Invalid scope dimensions')
  const histogram=new Uint32Array(256),waveform=new Uint32Array(columns*256)
  const falseColor=new Uint8ClampedArray(rgba.length)
  let highlights=0,shadows=0
  for(let i=0;i<rgba.length;i+=4){
    if(!rgba[i+3])continue
    const r=rgba[i],g=rgba[i+1],b=rgba[i+2]
    const y=Math.round(.2126*r+.7152*g+.0722*b)
    const x=Math.floor(((i/4)%width)*columns/width)
    histogram[y]++;waveform[x+columns*(255-y)]++
    if(Math.max(r,g,b)===255)highlights++
    if(Math.max(r,g,b)===0)shadows++
    falseColor.set(y<8?[42,45,230,255]:y>246?[255,42,0,255]:y>=110&&y<=122?[15,205,100,255]:[y,y,y,255],i)
  }
  return {histogram,waveform,falseColor,highlights,shadows}
}

export function safeAreas(width,height,aspect=width/height){
  if(![width,height,aspect].every(n=>Number.isFinite(n)&&n>0))throw RangeError('Invalid image size')
  const w=Math.min(width,height*aspect),h=w/aspect
  const rect=f=>[(width-w*f)/2,(height-h*f)/2,w*f,h*f]
  return {image:rect(1),action:rect(.9),title:rect(.8)}
}

export function kelvinSRGB(k){
  const t=Math.min(40000,Math.max(1000,k))/100
  const rgb=[t<=66?255:329.6987*(t-60)**-.1332,
    t<=66?99.4708*Math.log(t)-161.1196:288.1222*(t-60)**-.0755,
    t>=66?255:t<=19?0:138.5177*Math.log(t-10)-305.0448]
  return rgb.map(v=>Math.min(1,Math.max(0,v/255)))
}
