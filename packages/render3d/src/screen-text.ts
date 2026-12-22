export interface ScreenTextStyle {
  lineHeight: number
  wrap?: boolean
  align?: 'left'|'center'|'right'
  overflow?: 'clip'|'ellipsis'
  outline?: {width:number;color:string}
  shadow?: {blur:number;color:string;x:number;y:number}
}

/** Use the same font and logical units for measurement and the screen pass. */
export function layoutScreenText(text:string, width:number, height:number, style:ScreenTextStyle,
  measure:(text:string)=>number) {
  const {lineHeight,align='left',wrap=true,overflow='clip'}=style
  if (![width,height,lineHeight].every(n=>Number.isFinite(n)&&n>0) ||
      !['left','center','right'].includes(align)||!['clip','ellipsis'].includes(overflow))
    throw RangeError('Invalid text layout')
  const capacity=Math.floor(height/lineHeight)
  const lines:string[]=[]
  let truncated=false,hiddenLines=false
  let segmenter:Intl.Segmenter|undefined
  function glyphs(run:string){
    segmenter??=new Intl.Segmenter(undefined,{granularity:'grapheme'})
    return Array.from(segmenter.segment(run),entry=>entry.segment)
  }
  function fit(s:string){
    if(measure(s)<=width)return s
    truncated=true
    if(overflow==='clip')return s
    const chars=glyphs(s)
    let low=0,high=chars.length
    while(low<high){
      const mid=Math.ceil((low+high)/2)
      if(measure(chars.slice(0,mid).join('')+'…')<=width)low=mid
      else high=mid-1
    }
    return measure('…')<=width?chars.slice(0,low).join('')+'…':''
  }
  for(const paragraph of text.split(/\r?\n/)){
    if(lines.length>=capacity){hiddenLines=true;break}
    if(!wrap){lines.push(fit(paragraph));continue}
    let line=''
    for(const word of paragraph.split(/\s+/)){
      if(!word)continue
      const joined=line?line+' '+word:word
      if(measure(joined)<=width){line=joined;continue}
      if(line){lines.push(line);line=''}
      if(lines.length>=capacity){hiddenLines=true;break}
      if(measure(word)<=width){line=word;continue}
      for(const glyph of glyphs(word)){
        if(line&&measure(line+glyph)>width){
          lines.push(fit(line))
          line=''
          if(lines.length>=capacity){hiddenLines=true;break}
        }
        line+=glyph
      }
      if(lines.length>=capacity)break
    }
    if(lines.length<capacity)lines.push(fit(line))
  }
  if(hiddenLines&&overflow==='ellipsis'&&lines.length){
    const last=lines.length-1
    if(!lines[last].endsWith('…'))lines[last]=fit(lines[last]+'…')
  }
  return {truncated:truncated||hiddenLines, height:lines.length*lineHeight,lines:lines.map((value,i)=>{
    const size=measure(value)
    return {text:value,width:size,x:align==='right'?width-size:align==='center'?(width-size)/2:0,y:(i+.5)*lineHeight}
  })}
}

export function drawLabel(ctx:CanvasRenderingContext2D,text:string,width:number,height:number,style?:ScreenTextStyle){
  ctx.fillStyle='#fff'
  ctx.textBaseline='middle'
  if(!style){ctx.fillText(text,0,height/2,width);return}
  const layout=layoutScreenText(text,width,height,style,s=>ctx.measureText(s).width)
  if(style.shadow){
    const {color,blur,x,y}=style.shadow
    if(![blur,x,y].every(Number.isFinite)||blur<0)throw RangeError('Invalid text shadow')
    ctx.shadowColor=color
    ctx.shadowBlur=blur
    ctx.shadowOffsetX=x
    ctx.shadowOffsetY=y
  }
  if(style.outline){
    if(!(Number.isFinite(style.outline.width)&&style.outline.width>0))throw RangeError('Invalid text outline')
    ctx.strokeStyle=style.outline.color
    ctx.lineWidth=style.outline.width*2
    ctx.lineJoin='round'
    for(const line of layout.lines)ctx.strokeText(line.text,line.x,line.y)
    ctx.shadowColor='transparent'
  }
  for(const line of layout.lines)ctx.fillText(line.text,line.x,line.y)
}
