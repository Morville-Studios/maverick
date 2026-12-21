  const bank = createCameraBank(view, getSurface(surface));
  return {
    draw(f: Film, t: number, shot: Film["shots"][number]) {
      const d = Math.min(devicePixelRatio, 2),
        w = output?.width ?? Math.max(1, Math.round(canvas.clientWidth * d)),
        h = output?.height ?? Math.max(1, Math.round(canvas.clientHeight * d));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      if (surface.width !== w || surface.height !== h) view.resize(w,h,1);
      const sample=performanceAt(f,t);
      const data=frame(f,t,shot,sample);
      const cameras=shot.second?[shot,panelShot(shot)]:[shot];
      const panels=cameras.map((angle,i)=>{
        const lens=i?frame(f,t,angle,sample).camera:data.camera;
        const rect=!shot.second?[0,0,1,1]:h>w?[0,(1-i)/2,1,.5]:[i/2,0,.5,1];
        const settings=angle.cinema;
        const duration=(f.shots.find(s=>s.start>shot.start)?.start??f.duration)-shot.start;
        const u=Math.min(1,Math.max(0,(t-shot.start)/Math.max(duration,.001)));
        const focus=settings?.focus??3;
        return {...lens,id:String(i),rect,look:settings?.look,
          settings:settings?{...settings,focus:focus+((settings.focusEnd??focus)-focus)*u}:undefined,
          // Keep the original centre crop in a portrait split.
          fov:2*Math.atan(Math.tan(lens.fov/2)*rect[3]*(settings?.sensorHeight??20.25)/20.25)};
      });
      const grip=!f.original&&!f.bedtime&&data.actors.some(a=>a.id==="Leo"&&a.asset==="Leo");
      const stats=bank.render(data,panels,{capture:!!output||!!f.bedtime,
        attachment:grip?{actor:"Leo",joint:"middle_1_l",scale:data.nodes[data.mug].scale[0],children:data.nodes.filter(n=>n.parent===data.nodes[data.mug].id).length,offset:[-.106,.025,.05]}:undefined});
      if(stats.status!=="ready")throw Error("Viewport "+stats.status);
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(surface,0,0);
      composite(ctx,f.graphics,t);
    },
    get evaluations(){return bank.evaluations},
    joints:(id:string)=>view.joints(id),
    dispose(){bank.dispose();view.dispose()}
  };
}
