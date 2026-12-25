import {prepareGLB} from '@morvillestudios/maverick/render3d'

// The gallery supplies the same Celia bytes precompressed. Standalone games ship the GLB.
export const models=['rowan','amara','celia']
export function loadModels(loading,view){
  return loading.run('boot',batch=>{
    for(const id of models){
      const url=id==='celia'&&document.documentElement.dataset.celia || './'+id+'.glb'
      batch.task(id,(signal,progress)=>prepareGLB(view,id,url,{signal,progress,clips:['idle','walk']}),false,lease=>lease.release())
    }
  }).ready
}
