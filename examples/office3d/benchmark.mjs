import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Fresh document per sample. Keep the workload deterministic and independent
// of the character fixtures and the Office animation loop.
export async function benchmark({send,evaluate,profile,server,errors}){
  const profiling=process.argv.includes('--profile');
  if(profiling){
    await send('Network.enable');
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    await send('HeapProfiler.enable');
  }
  const output=process.env.OFFICE_REPORT ?? path.join(profile,'paired.json');
  console.log(output);
  const report={browser:await send('Browser.getVersion'),samples:[]};
  const modes=profiling?['rect','iso','mixed']:process.argv.includes('--matrix')?['iso','mixed']:['rect'];
  async function measure(backend,mode,profiling){
    const mixed=mode==='mixed',iso=mode==='iso';
    const started=performance.now();
    const canvas=document.createElement('canvas');
    canvas.width=640;canvas.height=360;
    document.body.replaceChildren(canvas);
    const {GameViewport,GameLog,SpriteManager,ManagedTileMap}=await import('/engine.js');
    let view,ctx;
    if(backend==='three'||mixed){
      const {createViewport}=await import('@morvillestudios/maverick-render3d');
      view=createViewport(canvas);
      if(backend==='stacked'){
        const layer=document.createElement('canvas');
        layer.width=640;layer.height=360;
        layer.style='position:absolute;top:0;left:0';
        document.body.append(layer);
        ctx=layer.getContext('2d');
      }
    }else{
      const log=new GameLog('baseline',0);
      view=new GameViewport(new SpriteManager(log),log,{renderer:backend,width:640,height:360,dpr:1,bgColor:'#142237'});
      view.attachCanvas(canvas);
      if(view.ActiveRenderer!==backend)throw Error('Unexpected fallback');
      ctx=view.Canvas2DContext;
    }
    const map=iso&&new ManagedTileMap({schemaVersion:2,id:'iso',orientation:'isometric',origin:{x:320,y:60},
      columns:8,rows:8,tileWidth:64,tileHeight:32,elevationStepPixels:8,elevationSteps:Array.from({length:64},(_,i)=>i%3),layers:[],palette:[]});
    const world=mixed&&{camera:{kind:'perspective',position:[0,0,4],target:[0,0,0],fov:1},
      nodes:Array.from({length:24},(_,i)=>({shape:'box',id:String(i),position:[(i%6-2.5)*.85,(Math.floor(i/6)-1.5)*.85,0],scale:[.75,.75,.75],color:0x869ec2}))};
    const items=Array.from({length:iso?64:mixed?32:1000},(_,i)=>({x:0,y:i*23%350,width:8,height:8,color:i%2?0x439383:0xa4cf87}));
    if(iso)for(const item of items){item.width=64;item.height=32;}
    const colors=['#a4cf87','#439383'];
    const gl=canvas.getContext('webgl2'),debug=gl?.getExtension('WEBGL_debug_renderer_info');
    const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
    const pass={width:640,height:360,items};
    const dt=[],cpu=[],update=[];
    let previous,peakHeap=0,stats;
    function draw(tick){
      const t=performance.now();
      for(let i=0;i<items.length;i++){
        if(iso){
          const {x,y}=map.tileToWorld(i%8,i>>3);
          items[i].x=x-32;items[i].y=y;
        }else items[i].x=(i*37+tick)%630;
      }
      if(mixed)world.camera.position[0]=Math.sin(tick/60);
      const u=performance.now();
      if(mixed){
        stats=view.render(backend==='three'?{...world,overlays:[pass]}:world);
        if(ctx){
          ctx.clearRect(0,0,640,360);
          items.forEach((item,i)=>{ctx.fillStyle=colors[i%2];ctx.fillRect(item.x,item.y,item.width,item.height)});
        }
      }else if(backend==='three')stats=view.render2D(pass,0x142237);
      else {
        view.clear();
        for(let i=0;i<items.length;i++)view.drawRect(items[i].x,items[i].y,items[i].width,items[i].height,colors[i%2]);
        view.flush();
      }
      return [u-t,performance.now()-u];
    }
    draw(0);
    const startup=performance.now()-started;
    const warm=performance.now()+(profiling?500:10000);
    const gpuTimes=[],latency=[],queries=[];
    const timer=profiling&&gl?.getExtension('EXT_disjoint_timer_query_webgl2');
    let pressed;
    if(profiling){
      addEventListener('keydown',e=>{if(e.key==='x')pressed=e.timeStamp});
      window.readyForInput=true;
    }
    let begin;
    for(let tick=0;;tick++){
      const now=await new Promise(requestAnimationFrame);
      if(timer&&tick%10===0){
        const query=gl.createQuery();
        gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
        queries.push(query);
      }
      const [sim,drawMs]=draw(tick);
      if(timer){
        if(tick%10===0)gl.endQuery(timer.TIME_ELAPSED_EXT);
        if(queries.length&&gl.getQueryParameter(queries[0],gl.QUERY_RESULT_AVAILABLE)){
          const query=queries.shift();
          if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpuTimes.push(gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6);
          gl.deleteQuery(query);
        }
      }
      if(pressed!==undefined){latency.push(performance.now()-pressed);pressed=undefined;}
      if(now>=warm){
        begin??=now;
        dt.push(now-previous);cpu.push(drawMs);update.push(sim);
        peakHeap=Math.max(peakHeap,performance.memory?.usedJSHeapSize??0);
        if(now-begin>=(profiling?3000:60000))break;
      }
      previous=now;
    }
    for(const query of queries)gl.deleteQuery(query);
    draw(120);
    const bytes=new Uint8Array(640*360*4);
    if(gl)gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    else {
      const image=ctx.getImageData(0,0,640,360).data;
      for(let row=0;row<360;row++)bytes.set(image.subarray(row*2560,(row+1)*2560),(359-row)*2560);
    }
    if(backend==='stacked'){
      const top=ctx.getImageData(0,0,640,360).data;
      for(let i=0;i<640*360;i++)if(top[4*i+3])bytes.set(top.subarray(i*4,i*4+4),((359-Math.floor(i/640))*640+i%640)*4);
    }
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('-');
    const metrics=values=>{
      const sorted=values.slice().sort((a,b)=>a-b);
      return [.5,.95,.99].map(p=>sorted[Math.floor(p*sorted.length)]);
    };
    const extras=profiling?{
      inputToDraw:metrics(latency),latency,gpuTimes,
      gpuMs:gpuTimes.length?metrics(gpuTimes):null,
      resources:performance.getEntriesByType('resource').map(r=>[new URL(r.name).pathname,r.decodedBodySize])
    }:{};
    return {...extras,mode,backend,gpu,startup,stats,peakHeap,digest,frame:metrics(dt),draw:metrics(cpu),update:metrics(update),misses:dt.filter(t=>t>16.67).length,dt,cpu};
  }
  for(const mode of modes)for(let pair=0;pair<(profiling?1:5);pair++)for(const backend of mode==='mixed'?['stacked','three']:['canvas2d','webgl2','three']){
    const url='http://127.0.0.1:'+server.address().port+'/?'+(profiling?'profile':'bench')+'='+mode+pair+backend;
    await send('Page.navigate',{url});
    for(let i=0;i<150&&!await evaluate('location.href==='+JSON.stringify(url)+'&&document.readyState==="complete"');i++)await new Promise(r=>setTimeout(r,50));
    if(profiling)await send('HeapProfiler.startSampling',{samplingInterval:32768,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
    const result=evaluate('('+measure.toString()+')('+JSON.stringify(backend)+','+JSON.stringify(mode)+','+profiling+')');
    if(profiling){
      for(let i=0;i<100&&!await evaluate('!!window.readyForInput');i++)await new Promise(r=>setTimeout(r,50));
      for(let i=0;i<20;i++){
        await new Promise(r=>setTimeout(r,120));
        for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:'x',code:'KeyX',windowsVirtualKeyCode:88});
      }
    }
    const sample=await result;
    if(profiling){
      const data=await send('HeapProfiler.stopSampling');
      sample.sampledBytes=data.result.profile.samples.reduce((sum,s)=>sum+s.size,0);
      assert.ok(sample.latency.length>0);
    }
    console.log(mode,pair,backend,sample.frame,sample.draw);
    report.samples.push({pair,...sample});
    fs.writeFileSync(output,JSON.stringify(report));
  }
  assert.deepEqual(errors,[]);
}
