// A raised-cosine window bounds the sinc low-pass before downsampling.
function pitchSamples(input:Float32Array,ratio:number) {
  if(ratio===1)return input;
  const out=new Float32Array(Math.max(1,Math.round(input.length/ratio)));
  const cutoff=Math.min(1,1/ratio);
  for(let i=0;i<out.length;i++){
    const x=(i+.5)*ratio-.5;
    let total=0,weight=0;
    for(let j=Math.max(0,Math.ceil(x-12));j<=Math.min(input.length-1,x+12);j++){
      const t=Math.PI*(x-j);
      const w=(t===0?cutoff:Math.sin(t*cutoff)/t)*(1+Math.cos(t/12));
      total+=w*input[j];
      weight+=w;
    }
    out[i]=total/weight;
  }
  return out;
}

// Find one alignment for the whole channel group. Prefer the clock position on ties.
function align(inputs:Float32Array[],outputs:Float32Array[],pos:number,expected:number,window:number,radius:number) {
  let best=expected,score=-Infinity;
  const end=Math.min(expected+radius,inputs[0].length-window*2);
  let power=0,channel=0;
  for(let c=0;c<outputs.length;c++){
    let energy=0;
    for(let j=0;j<window;j+=4)energy+=outputs[c][pos+j]**2;
    if(energy>power){power=energy;channel=c;}
  }
  const src=inputs[channel],out=outputs[channel];
  if(!power)return best;
  for(let i=Math.max(0,expected-radius);i<=end;i++){
    let dot=0,energy=0;
    for(let j=0;j<window;j+=4){
      const x=src[i+j];
      dot+=out[pos+j]*x;
      energy+=x*x;
    }
    const value=dot/Math.sqrt(1e-24+energy*power)-1e-6*Math.abs(i-expected);
    if(value>score){score=value;best=i;}
  }
  return best;
}

/** Offline speech processing by resampling and waveform similarity overlap-add.
 * Tempo is a speed multiplier. Neutral settings return the original buffer.
 */
export function transformVoice(buffer:AudioBuffer,{semitones=0,tempo=1}:{semitones?:number;tempo?:number}={},signal?:AbortSignal) {
  signal?.throwIfAborted();
  if(!(tempo>=.5&&tempo<=2&&Math.abs(semitones)<=12))throw RangeError('Invalid voice transform');
  if(!semitones&&tempo===1)return buffer;
  const {sampleRate,numberOfChannels}=buffer;
  const length=Math.max(1,Math.round(buffer.length/tempo));
  const output=new AudioBuffer({sampleRate,numberOfChannels,length});
  const inputs=Array.from({length:numberOfChannels},(_,i)=>pitchSamples(buffer.getChannelData(i),2**(semitones/12)));
  const outputs=inputs.map((_,i)=>output.getChannelData(i));
  const n=inputs[0].length;
  const hop=Math.min(Math.round(sampleRate*.015),Math.floor(Math.min(n,length)/3));
  if(n===length||hop<2){
    inputs.forEach((src,c)=>{
      for(let i=0;i<length;i++)outputs[c][i]=src[Math.min(n-1,Math.floor(i*n/length))];
    });
    return output;
  }
  inputs.forEach((src,c)=>outputs[c].set(src.subarray(0,hop*2)));
  for(let pos=hop;pos<length;pos+=hop){
    signal?.throwIfAborted();
    const remaining=length-pos;
    const count=Math.min(remaining,hop*2);
    const expected=Math.min(n-count,Math.round(pos*n/length));
    const from=remaining<=hop*2?n-count:align(inputs,outputs,pos,expected,hop,Math.floor(hop/2));
    for(let j=0;j<count;j++){
      const w=j<hop ? .5-.5*Math.cos(Math.PI*j/(hop-1)):1;
      for(let c=0;c<numberOfChannels;c++){
        const out=outputs[c],i=pos+j;
        out[i]+=w*(inputs[c][from+j]-out[i]);
      }
    }
    if(remaining===count)break;
  }
  return output;
}
