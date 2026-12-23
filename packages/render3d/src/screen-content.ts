/** Measure with the loaded font used to draw the ticker. Widths are logical screen units.
 * Runs are split only at grapheme boundaries. A single oversized cluster is an error. */
export function screenTextRuns(text:string, measure:(value:string)=>number,
  {maxWidth=2046,maxGraphemes=256}={}) {
  if(!Number.isFinite(maxWidth)||maxWidth<=0||!Number.isSafeInteger(maxGraphemes)||maxGraphemes<1)
    throw RangeError('Invalid screen run limits')
  const clusters = new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text)
  const parts = Array.from(clusters,part=>part.segment)
  const runs:{text:string;width:number}[]=[]
  for(let start=0;start<parts.length;){
    let count=Math.min(maxGraphemes,parts.length-start)
    while(true){
      const value=parts.slice(start,start+count).join('')
      const width=measure(value)
      if(!Number.isFinite(width)||width<0)throw RangeError('Invalid measured text width')
      if(width<=maxWidth){
        runs.push({text:value,width})
        start+=count
        break
      }
      if(count===1)throw RangeError('A grapheme exceeds maxWidth')
      count=Math.floor(count/2)
    }
  }
  return runs
}

/** Snapshot a borrowed image before a decoder can recycle it. The receiver must
 * close the bitmap after the final draw. The source remains owned by the caller. */
export async function snapshotScreenImage(source:ImageBitmapSource,signal?:AbortSignal):Promise<ImageBitmap>{
  signal?.throwIfAborted()
  const image=await createImageBitmap(source)
  if(signal?.aborted){
    image.close()
    signal.throwIfAborted()
  }
  return image
}
