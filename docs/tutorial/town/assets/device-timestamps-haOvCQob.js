const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./GLTFLoader-DC_lubjI.js","./PropertyBinding-CJ12tAYg.js","./DirectionalLight-KvCt4M7O.js","./PointLight-3gSg-cLi.js","./SkeletonUtils-8jk-3055.js","./SkeletonHelper-COomamLi.js"])))=>i.map(i=>d[i]);
import{$ as e,$t as t,A as n,At as r,Bt as i,C as a,Ct as o,D as s,Dt as c,Et as l,F as u,Ft as d,G as f,Gt as p,Ht as m,It as h,J as g,Jt as _,Kt as v,Lt as y,M as b,Mt as x,N as S,Nt as C,O as w,Ot as T,P as E,Pt as D,Qt as O,R as k,Rt as A,S as j,St as M,T as N,Tt as P,U as F,Ut as ee,Vt as I,Wt as te,X as ne,Xt as L,Y as R,Yt as z,Z as re,Zt as B,_ as V,_n as ie,_t as ae,an as oe,b as se,bt as ce,c as le,cn as H,ct as U,d as ue,dn as de,en as fe,et as W,f as G,fn as K,g as q,gn as pe,gt as me,h as he,hn as ge,ht as J,in as _e,j as et,jt as tt,k as nt,kt as rt,lt as it,m as at,mn as ot,mt as st,nn as ct,nt as lt,on as ut,ot as dt,p as ft,pn as pt,q as mt,qt as ht,rn as gt,rt as _t,sn as en,st as tn,t as nn,tn as rn,tt as an,u as on,un as sn,ut as cn,v as ln,vn as un,w as dn,wt as fn,x as pn,xt as mn,y as hn,yn as gn,yt as _n,zt as er}from"./PropertyBinding-CJ12tAYg.js";import{C as tr,E as nr,S as Y,T as rr,_ as ir,b as ar,c as or,d as sr,f as cr,g as lr,h as ur,i as dr,m as fr,n as pr,o as mr,p as hr,s as gr,t as _r,u as ei,v as ti,w as ni,x as ri,y as ii}from"./DirectionalLight-KvCt4M7O.js";import{n as ai,t as oi}from"./SkeletonHelper-COomamLi.js";var si=class extends F{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ni(0,0,e,t),this.scissorTest=!1,this.viewport=new ni(0,0,e,t);let r={width:e,height:t,depth:n.depth},i=new rr(r);this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:dt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new nr(n)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},ci=class extends si{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},li=class extends rr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=J,this.minFilter=J,this.wrapR=R,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ui=class extends rr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=J,this.minFilter=J,this.wrapR=R,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},di=class e extends ue{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new ft(c,3)),this.setAttribute(`normal`,new ft(l,3)),this.setAttribute(`uv`,new ft(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,C=m/2,w=h+1,T=g+1,E=0,D=0,O=new S;for(let a=0;a<T;a++){let o=a*y-x;for(let s=0;s<w;s++)O[e]=(s*v-b)*r,O[t]=o*i,O[n]=C,c.push(O.x,O.y,O.z),O[e]=0,O[t]=0,O[n]=m>0?1:-1,l.push(O.x,O.y,O.z),u.push(s/h),u.push(1-a/g),E+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+w*e,r=d+t+w*(e+1),i=d+(t+1)+w*(e+1),a=d+(t+1)+w*e;s.push(n,r,a),s.push(r,i,a),D+=6}o.addGroup(f,D,_),f+=D,d+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function fi(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function pi(e){let t={};for(let n=0;n<e.length;n++){let r=fi(e[n]);for(let e in r)t[e]=r[e]}return t}function mi(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function hi(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:N.workingColorSpace}var gi={clone:fi,merge:pi},_i=`
void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,ea=`
void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}
`,ta=class extends q{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_i,this.fragmentShader=ea,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fi(e.uniforms),this.uniformsGroups=mi(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},na=-90,ra=1,ia=class extends ln{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ar(na,ra,e,t);r.layers=this.layers,this.add(r);let i=new ar(na,ra,e,t);i.layers=this.layers,this.add(i);let a=new ar(na,ra,e,t);a.layers=this.layers,this.add(a);let o=new ar(na,ra,e,t);o.layers=this.layers,this.add(o);let s=new ar(na,ra,e,t);s.layers=this.layers,this.add(s);let c=new ar(na,ra,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},aa=class extends rr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},oa=class extends ci{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new aa(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new di(5,5,5),i=new ta({name:`CubemapFromEquirect`,uniforms:fi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Y(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=dt),new ia(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},sa={type:`move`},ca=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ii,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ii,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new S,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new S),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ii,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new S,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new S),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1);o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(sa)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ii;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},la=class extends ln{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new se,this.environmentIntensity=1,this.environmentRotation=new se,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},ua=class extends rr{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=J,this.minFilter=J,this.generateMipmaps=!1,this.needsUpdate=!0}},da=class extends rr{constructor(e,t,n=ot,r,i,a,o=J,s=J,c,l=ne,u=1){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new nr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},fa=class extends rr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},pa=class e extends ue{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new ft(p,3)),this.setAttribute(`normal`,new ft(m,3)),this.setAttribute(`uv`,new ft(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ma=class e extends ue{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new S,d=new S,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new ft(p,3)),this.setAttribute(`normal`,new ft(m,3)),this.setAttribute(`uv`,new ft(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ha=class extends ta{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ga=class extends q{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=mt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},_a=class extends q{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},eo=class extends dr{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},to=class extends ue{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},no=class extends ar{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},ro=class extends ti{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},io=new pn,ao=class{constructor(e,t,n=0,r=1/0){this.ray=new j(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new hn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return io.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(io),this}intersectObject(e,t=!0,n=[]){return so(e,this,n,t),n.sort(oo),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)so(e[r],this,n,t);return n.sort(oo),n}};function oo(e,t){return e.distance-t.distance}function so(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)so(r[e],t,n,!0)}}function co(e,n,a,s){let u=lo(s);switch(a){case f:return e*n;case rn:case ct:return e*n/u.components*u.byteLength;case t:case fe:return e*n*2/u.components*u.byteLength;case p:return e*n*3/u.components*u.byteLength;case M:case o:return e*n*4/u.components*u.byteLength;case O:case m:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*8;case ee:case te:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*16;case L:case i:return Math.max(e,16)*Math.max(n,8)/4;case B:case I:return Math.max(e,8)*Math.max(n,8)/2;case _:case z:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*8;case er:case r:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*16;case tt:return Math.floor((e+4)/5)*Math.floor((n+3)/4)*16;case x:return Math.floor((e+4)/5)*Math.floor((n+4)/5)*16;case C:return Math.floor((e+5)/6)*Math.floor((n+4)/5)*16;case D:return Math.floor((e+5)/6)*Math.floor((n+5)/6)*16;case d:return Math.floor((e+7)/8)*Math.floor((n+4)/5)*16;case h:return Math.floor((e+7)/8)*Math.floor((n+5)/6)*16;case y:return Math.floor((e+7)/8)*Math.floor((n+7)/8)*16;case P:return Math.floor((e+9)/10)*Math.floor((n+4)/5)*16;case l:return Math.floor((e+9)/10)*Math.floor((n+5)/6)*16;case c:return Math.floor((e+9)/10)*Math.floor((n+7)/8)*16;case fn:return Math.floor((e+9)/10)*Math.floor((n+9)/10)*16;case T:return Math.floor((e+11)/12)*Math.floor((n+9)/10)*16;case rt:return Math.floor((e+11)/12)*Math.floor((n+11)/12)*16;case A:case v:case ht:return Math.ceil(e/4)*Math.ceil(n/4)*16;case ce:case oe:return Math.ceil(e/4)*Math.ceil(n/4)*8;case _n:case _e:return Math.ceil(e/4)*Math.ceil(n/4)*16}throw Error(`Unable to determine texture byte length for ${a} format.`)}function lo(e){switch(e){case sn:case g:return{byteLength:1,components:1};case ie:case H:case lt:return{byteLength:2,components:1};case ge:case pe:return{byteLength:2,components:4};case ot:case _t:case W:return{byteLength:4,components:1};case pt:case de:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}function uo(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function fo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var X={alphahash_fragment:`
#ifdef USE_ALPHAHASH

	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;

#endif
`,alphahash_pars_fragment:`
#ifdef USE_ALPHAHASH

	/**
	 * See: https://casual-effects.com/research/Wyman2017Hashed/index.html
	 */

	const float ALPHA_HASH_SCALE = 0.05; // Derived from trials only, and may be changed.

	float hash2D( vec2 value ) {

		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );

	}

	float hash3D( vec3 value ) {

		return hash2D( vec2( hash2D( value.xy ), value.z ) );

	}

	float getAlphaHashThreshold( vec3 position ) {

		// Find the discretized derivatives of our coordinates
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );

		// Find two nearest log-discretized noise scales
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);

		// Compute alpha thresholds at our two noise scales
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);

		// Factor to interpolate lerp with
		float lerpFactor = fract( log2( pixScale ) );

		// Interpolate alpha threshold from noise at two scales
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;

		// Pass into CDF to compute uniformly distrib threshold
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);

		// Find our final, uniformly distributed alpha threshold (ατ)
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;

		// Avoids ατ == 0. Could also do ατ =1-ατ
		return clamp( threshold , 1.0e-6, 1.0 );

	}

#endif
`,alphamap_fragment:`
#ifdef USE_ALPHAMAP

	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;

#endif
`,alphamap_pars_fragment:`
#ifdef USE_ALPHAMAP

	uniform sampler2D alphaMap;

#endif
`,alphatest_fragment:`
#ifdef USE_ALPHATEST

	#ifdef ALPHA_TO_COVERAGE

	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;

	#else

	if ( diffuseColor.a < alphaTest ) discard;

	#endif

#endif
`,alphatest_pars_fragment:`
#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif
`,aomap_fragment:`
#ifdef USE_AOMAP

	// reads channel R, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;

	reflectedLight.indirectDiffuse *= ambientOcclusion;

	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif

	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif

	#if defined( USE_ENVMAP ) && defined( STANDARD )

		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );

		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );

	#endif

#endif
`,aomap_pars_fragment:`
#ifdef USE_AOMAP

	uniform sampler2D aoMap;
	uniform float aoMapIntensity;

#endif
`,batching_pars_vertex:`
#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif

	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {

		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );

	}

	float getIndirectIndex( const in int i ) {

		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );

	}

#endif

#ifdef USE_BATCHING_COLOR

	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {

		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;

	}

#endif
`,batching_vertex:`
#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif
`,begin_vertex:`
vec3 transformed = vec3( position );

#ifdef USE_ALPHAHASH

	vPosition = vec3( position );

#endif
`,beginnormal_vertex:`
vec3 objectNormal = vec3( normal );

#ifdef USE_TANGENT

	vec3 objectTangent = vec3( tangent.xyz );

#endif
`,bsdfs:`

float G_BlinnPhong_Implicit( /* const in float dotNL, const in float dotNV */ ) {

	// geometry term is (n dot l)(n dot v) / 4(n dot l)(n dot v)
	return 0.25;

}

float D_BlinnPhong( const in float shininess, const in float dotNH ) {

	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );

}

vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {

	vec3 halfDir = normalize( lightDir + viewDir );

	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );

	vec3 F = F_Schlick( specularColor, 1.0, dotVH );

	float G = G_BlinnPhong_Implicit( /* dotNL, dotNV */ );

	float D = D_BlinnPhong( shininess, dotNH );

	return F * ( G * D );

} // validated

`,iridescence_fragment:`

#ifdef USE_IRIDESCENCE

	// XYZ to linear-sRGB color space
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);

	// Assume air interface for top
	// Note: We don't handle the case fresnel0 == 1
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {

		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );

	}

	// Conversion FO/IOR
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {

		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );

	}

	// ior is a value between 1.0 and 3.0. 1.0 is air interface
	float IorToFresnel0( float transmittedIor, float incidentIor ) {

		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));

	}

	// Fresnel equations for dielectric/dielectric interfaces.
	// Ref: https://belcour.github.io/blog/research/2017/05/01/brdf-thin-film.html
	// Evaluation XYZ sensitivity curves in Fourier space
	vec3 evalSensitivity( float OPD, vec3 shift ) {

		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );

		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;

		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;

	}

	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {

		vec3 I;

		// Force iridescenceIOR -> outsideIOR when thinFilmThickness -> 0.0
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		// Evaluate the cosTheta on the base layer (Snell law)
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );

		// Handle TIR:
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {

			return vec3( 1.0 );

		}

		float cosTheta2 = sqrt( cosTheta2Sq );

		// First interface
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;

		// Second interface
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) ); // guard against 1.0
		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;

		// Phase shift
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;

		// Compound terms
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );

		// Reflectance term for m = 0 (DC term amplitude)
		vec3 C0 = R12 + Rs;
		I = C0;

		// Reflectance term for m > 0 (pairs of diracs)
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {

			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;

		}

		// Since out of gamut colors might be produced, negative color values are clamped to 0.
		return max( I, vec3( 0.0 ) );

	}

#endif

`,bumpmap_pars_fragment:`
#ifdef USE_BUMPMAP

	uniform sampler2D bumpMap;
	uniform float bumpScale;

	// Bump Mapping Unparametrized Surfaces on the GPU by Morten S. Mikkelsen
	// https://mmikk.github.io/papers3d/mm_sfgrad_bump.pdf

	// Evaluate the derivative of the height w.r.t. screen-space using forward differencing (listing 2)

	vec2 dHdxy_fwd() {

		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );

		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;

		return vec2( dBx, dBy );

	}

	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {

		// normalize is done to ensure that the bump map looks the same regardless of the texture's scale
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm; // normalized

		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );

		float fDet = dot( vSigmaX, R1 ) * faceDirection;

		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );

	}

#endif
`,clipping_planes_fragment:`
#if NUM_CLIPPING_PLANES > 0

	vec4 plane;

	#ifdef ALPHA_TO_COVERAGE

		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;

		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {

			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );

			if ( clipOpacity == 0.0 ) discard;

		}
		#pragma unroll_loop_end

		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES

			float unionClipOpacity = 1.0;

			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {

				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );

			}
			#pragma unroll_loop_end

			clipOpacity *= 1.0 - unionClipOpacity;

		#endif

		diffuseColor.a *= clipOpacity;

		if ( diffuseColor.a == 0.0 ) discard;

	#else

		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {

			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;

		}
		#pragma unroll_loop_end

		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES

			bool clipped = true;

			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {

				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;

			}
			#pragma unroll_loop_end

			if ( clipped ) discard;

		#endif

	#endif

#endif
`,clipping_planes_pars_fragment:`
#if NUM_CLIPPING_PLANES > 0

	varying vec3 vClipPosition;

	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];

#endif
`,clipping_planes_pars_vertex:`
#if NUM_CLIPPING_PLANES > 0

	varying vec3 vClipPosition;

#endif
`,clipping_planes_vertex:`
#if NUM_CLIPPING_PLANES > 0

	vClipPosition = - mvPosition.xyz;

#endif
`,color_fragment:`
#if defined( USE_COLOR_ALPHA )

	diffuseColor *= vColor;

#elif defined( USE_COLOR )

	diffuseColor.rgb *= vColor;

#endif
`,color_pars_fragment:`
#if defined( USE_COLOR_ALPHA )

	varying vec4 vColor;

#elif defined( USE_COLOR )

	varying vec3 vColor;

#endif
`,color_pars_vertex:`
#if defined( USE_COLOR_ALPHA )

	varying vec4 vColor;

#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )

	varying vec3 vColor;

#endif
`,color_vertex:`
#if defined( USE_COLOR_ALPHA )

	vColor = vec4( 1.0 );

#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )

	vColor = vec3( 1.0 );

#endif

#ifdef USE_COLOR

	vColor *= color;

#endif

#ifdef USE_INSTANCING_COLOR

	vColor.xyz *= instanceColor.xyz;

#endif

#ifdef USE_BATCHING_COLOR

	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );

	vColor.xyz *= batchingColor.xyz;

#endif
`,common:`
#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6

#ifndef saturate
// <tonemapping_pars_fragment> may have defined saturate() already
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )

float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }

// expects values in the range of [0,1]x[0,1], returns values in the [0,1] range.
// do not collapse into a single function per: http://byteblacksmith.com/improvements-to-the-canonical-one-liner-glsl-rand-for-opengl-es-2-0/
highp float rand( const in vec2 uv ) {

	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );

	return fract( sin( sn ) * c );

}

#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif

struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};

struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};

#ifdef USE_ALPHAHASH

	varying vec3 vPosition;

#endif

vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

}

vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {

	// dir can be either a direction vector or a normal vector
	// upper-left 3x3 of matrix is assumed to be orthogonal

	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );

}

mat3 transposeMat3( const in mat3 m ) {

	mat3 tmp;

	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );

	return tmp;

}

bool isPerspectiveMatrix( mat4 m ) {

	return m[ 2 ][ 3 ] == - 1.0;

}

vec2 equirectUv( in vec3 dir ) {

	// dir is assumed to be unit length

	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;

	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;

	return vec2( u, v );

}

vec3 BRDF_Lambert( const in vec3 diffuseColor ) {

	return RECIPROCAL_PI * diffuseColor;

} // validated

vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {

	// Original approximation by Christophe Schlick '94
	// float fresnel = pow( 1.0 - dotVH, 5.0 );

	// Optimized variant (presented by Epic at SIGGRAPH '13)
	// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );

	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );

} // validated

float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {

	// Original approximation by Christophe Schlick '94
	// float fresnel = pow( 1.0 - dotVH, 5.0 );

	// Optimized variant (presented by Epic at SIGGRAPH '13)
	// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );

	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );

} // validated
`,cube_uv_reflection_fragment:`
#ifdef ENVMAP_TYPE_CUBE_UV

	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0

	// These shader functions convert between the UV coordinates of a single face of
	// a cubemap, the 0-5 integer index of a cube face, and the direction vector for
	// sampling a textureCube (not generally normalized ).

	float getFace( vec3 direction ) {

		vec3 absDirection = abs( direction );

		float face = - 1.0;

		if ( absDirection.x > absDirection.z ) {

			if ( absDirection.x > absDirection.y )

				face = direction.x > 0.0 ? 0.0 : 3.0;

			else

				face = direction.y > 0.0 ? 1.0 : 4.0;

		} else {

			if ( absDirection.z > absDirection.y )

				face = direction.z > 0.0 ? 2.0 : 5.0;

			else

				face = direction.y > 0.0 ? 1.0 : 4.0;

		}

		return face;

	}

	// RH coordinate system; PMREM face-indexing convention
	vec2 getUV( vec3 direction, float face ) {

		vec2 uv;

		if ( face == 0.0 ) {

			uv = vec2( direction.z, direction.y ) / abs( direction.x ); // pos x

		} else if ( face == 1.0 ) {

			uv = vec2( - direction.x, - direction.z ) / abs( direction.y ); // pos y

		} else if ( face == 2.0 ) {

			uv = vec2( - direction.x, direction.y ) / abs( direction.z ); // pos z

		} else if ( face == 3.0 ) {

			uv = vec2( - direction.z, direction.y ) / abs( direction.x ); // neg x

		} else if ( face == 4.0 ) {

			uv = vec2( - direction.x, direction.z ) / abs( direction.y ); // neg y

		} else {

			uv = vec2( direction.x, direction.y ) / abs( direction.z ); // neg z

		}

		return 0.5 * ( uv + 1.0 );

	}

	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {

		float face = getFace( direction );

		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );

		mipInt = max( mipInt, cubeUV_minMipLevel );

		float faceSize = exp2( mipInt );

		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0; // #25071

		if ( face > 2.0 ) {

			uv.y += faceSize;

			face -= 3.0;

		}

		uv.x += face * faceSize;

		uv.x += filterInt * 3.0 * cubeUV_minTileSize;

		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );

		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;

		#ifdef texture2DGradEXT

			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb; // disable anisotropic filtering

		#else

			return texture2D( envMap, uv ).rgb;

		#endif

	}

	// These defines must match with PMREMGenerator

	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0

	float roughnessToMip( float roughness ) {

		float mip = 0.0;

		if ( roughness >= cubeUV_r1 ) {

			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;

		} else if ( roughness >= cubeUV_r4 ) {

			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;

		} else if ( roughness >= cubeUV_r5 ) {

			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;

		} else if ( roughness >= cubeUV_r6 ) {

			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;

		} else {

			mip = - 2.0 * log2( 1.16 * roughness ); // 1.16 = 1.79^0.25
		}

		return mip;

	}

	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {

		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );

		float mipF = fract( mip );

		float mipInt = floor( mip );

		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );

		if ( mipF == 0.0 ) {

			return vec4( color0, 1.0 );

		} else {

			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );

			return vec4( mix( color0, color1, mipF ), 1.0 );

		}

	}

#endif
`,defaultnormal_vertex:`

vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT

	vec3 transformedTangent = objectTangent;

#endif

#ifdef USE_BATCHING

	// this is in lieu of a per-instance normal-matrix
	// shear transforms in the instance matrix are not supported

	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;

	#ifdef USE_TANGENT

		transformedTangent = bm * transformedTangent;

	#endif

#endif

#ifdef USE_INSTANCING

	// this is in lieu of a per-instance normal-matrix
	// shear transforms in the instance matrix are not supported

	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;

	#ifdef USE_TANGENT

		transformedTangent = im * transformedTangent;

	#endif

#endif

transformedNormal = normalMatrix * transformedNormal;

#ifdef FLIP_SIDED

	transformedNormal = - transformedNormal;

#endif

#ifdef USE_TANGENT

	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;

	#ifdef FLIP_SIDED

		transformedTangent = - transformedTangent;

	#endif

#endif
`,displacementmap_pars_vertex:`
#ifdef USE_DISPLACEMENTMAP

	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;

#endif
`,displacementmap_vertex:`
#ifdef USE_DISPLACEMENTMAP

	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );

#endif
`,emissivemap_fragment:`
#ifdef USE_EMISSIVEMAP

	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );

	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE

		// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)

		emissiveColor = sRGBTransferEOTF( emissiveColor );

	#endif

	totalEmissiveRadiance *= emissiveColor.rgb;

#endif
`,emissivemap_pars_fragment:`
#ifdef USE_EMISSIVEMAP

	uniform sampler2D emissiveMap;

#endif
`,colorspace_fragment:`
gl_FragColor = linearToOutputTexel( gl_FragColor );
`,colorspace_pars_fragment:`

vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}

vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}

vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}

`,envmap_fragment:`
#ifdef USE_ENVMAP

	#ifdef ENV_WORLDPOS

		vec3 cameraToFrag;

		if ( isOrthographic ) {

			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );

		} else {

			cameraToFrag = normalize( vWorldPosition - cameraPosition );

		}

		// Transforming Normal Vectors with the Inverse Transformation
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

		#ifdef ENVMAP_MODE_REFLECTION

			vec3 reflectVec = reflect( cameraToFrag, worldNormal );

		#else

			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );

		#endif

	#else

		vec3 reflectVec = vReflect;

	#endif

	#ifdef ENVMAP_TYPE_CUBE

		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );

	#else

		vec4 envColor = vec4( 0.0 );

	#endif

	#ifdef ENVMAP_BLENDING_MULTIPLY

		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );

	#elif defined( ENVMAP_BLENDING_MIX )

		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );

	#elif defined( ENVMAP_BLENDING_ADD )

		outgoingLight += envColor.xyz * specularStrength * reflectivity;

	#endif

#endif
`,envmap_common_pars_fragment:`
#ifdef USE_ENVMAP

	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;

	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif
`,envmap_pars_fragment:`
#ifdef USE_ENVMAP

	uniform float reflectivity;

	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )

		#define ENV_WORLDPOS

	#endif

	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif

#endif
`,envmap_pars_vertex:`
#ifdef USE_ENVMAP

	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )

		#define ENV_WORLDPOS

	#endif

	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;

	#else

		varying vec3 vReflect;
		uniform float refractionRatio;

	#endif

#endif
`,envmap_physical_pars_fragment:`
#ifdef USE_ENVMAP

	vec3 getIBLIrradiance( const in vec3 normal ) {

		#ifdef ENVMAP_TYPE_CUBE_UV

			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );

			return PI * envMapColor.rgb * envMapIntensity;

		#else

			return vec3( 0.0 );

		#endif

	}

	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {

		#ifdef ENVMAP_TYPE_CUBE_UV

			vec3 reflectVec = reflect( - viewDir, normal );

			// Mixing the reflection with the normal is more accurate and keeps rough objects from gathering light from behind their tangent plane.
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );

			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );

			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );

			return envMapColor.rgb * envMapIntensity;

		#else

			return vec3( 0.0 );

		#endif

	}

	#ifdef USE_ANISOTROPY

		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {

			#ifdef ENVMAP_TYPE_CUBE_UV

			  // https://google.github.io/filament/Filament.md.html#lighting/imagebasedlights/anisotropy
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );

				return getIBLRadiance( viewDir, bentNormal, roughness );

			#else

				return vec3( 0.0 );

			#endif

		}

	#endif

#endif
`,envmap_vertex:`
#ifdef USE_ENVMAP

	#ifdef ENV_WORLDPOS

		vWorldPosition = worldPosition.xyz;

	#else

		vec3 cameraToVertex;

		if ( isOrthographic ) {

			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );

		} else {

			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );

		}

		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );

		#ifdef ENVMAP_MODE_REFLECTION

			vReflect = reflect( cameraToVertex, worldNormal );

		#else

			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );

		#endif

	#endif

#endif
`,fog_vertex:`
#ifdef USE_FOG

	vFogDepth = - mvPosition.z;

#endif
`,fog_pars_vertex:`
#ifdef USE_FOG

	varying float vFogDepth;

#endif
`,fog_fragment:`
#ifdef USE_FOG

	#ifdef FOG_EXP2

		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );

	#else

		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );

	#endif

	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );

#endif
`,fog_pars_fragment:`
#ifdef USE_FOG

	uniform vec3 fogColor;
	varying float vFogDepth;

	#ifdef FOG_EXP2

		uniform float fogDensity;

	#else

		uniform float fogNear;
		uniform float fogFar;

	#endif

#endif
`,gradientmap_pars_fragment:`

#ifdef USE_GRADIENTMAP

	uniform sampler2D gradientMap;

#endif

vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {

	// dotNL will be from -1.0 to 1.0
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );

	#ifdef USE_GRADIENTMAP

		return vec3( texture2D( gradientMap, coord ).r );

	#else

		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );

	#endif

}
`,lightmap_pars_fragment:`
#ifdef USE_LIGHTMAP

	uniform sampler2D lightMap;
	uniform float lightMapIntensity;

#endif
`,lights_lambert_fragment:`
LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;
`,lights_lambert_pars_fragment:`
varying vec3 vViewPosition;

struct LambertMaterial {

	vec3 diffuseColor;
	float specularStrength;

};

void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert
`,lights_pars_begin:`
uniform bool receiveShadow;
uniform vec3 ambientLightColor;

#if defined( USE_LIGHT_PROBES )

	uniform vec3 lightProbe[ 9 ];

#endif

// get the irradiance (radiance convolved with cosine lobe) at the point 'normal' on the unit sphere
// source: https://graphics.stanford.edu/papers/envmap/envmap.pdf
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {

	// normal is assumed to have unit length

	float x = normal.x, y = normal.y, z = normal.z;

	// band 0
	vec3 result = shCoefficients[ 0 ] * 0.886227;

	// band 1
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;

	// band 2
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );

	return result;

}

vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {

	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );

	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );

	return irradiance;

}

vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {

	vec3 irradiance = ambientLightColor;

	return irradiance;

}

float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {

	// based upon Frostbite 3 Moving to Physically-based Rendering
	// page 32, equation 26: E[window1]
	// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );

	if ( cutoffDistance > 0.0 ) {

		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );

	}

	return distanceFalloff;

}

float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {

	return smoothstep( coneCosine, penumbraCosine, angleCosine );

}

#if NUM_DIR_LIGHTS > 0

	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};

	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];

	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {

		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;

	}

#endif


#if NUM_POINT_LIGHTS > 0

	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};

	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];

	// light is an out parameter as having it as a return value caused compiler errors on some devices
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {

		vec3 lVector = pointLight.position - geometryPosition;

		light.direction = normalize( lVector );

		float lightDistance = length( lVector );

		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );

	}

#endif


#if NUM_SPOT_LIGHTS > 0

	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};

	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];

	// light is an out parameter as having it as a return value caused compiler errors on some devices
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {

		vec3 lVector = spotLight.position - geometryPosition;

		light.direction = normalize( lVector );

		float angleCos = dot( light.direction, spotLight.direction );

		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );

		if ( spotAttenuation > 0.0 ) {

			float lightDistance = length( lVector );

			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );

		} else {

			light.color = vec3( 0.0 );
			light.visible = false;

		}

	}

#endif


#if NUM_RECT_AREA_LIGHTS > 0

	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};

	// Pre-computed values of LinearTransformedCosine approximation of BRDF
	// BRDF approximation Texture is 64x64
	uniform sampler2D ltc_1; // RGBA Float
	uniform sampler2D ltc_2; // RGBA Float

	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];

#endif


#if NUM_HEMI_LIGHTS > 0

	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};

	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];

	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {

		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;

		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );

		return irradiance;

	}

#endif
`,lights_toon_fragment:`
ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;
`,lights_toon_pars_fragment:`
varying vec3 vViewPosition;

struct ToonMaterial {

	vec3 diffuseColor;

};

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {

	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon
`,lights_phong_fragment:`
BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;
`,lights_phong_pars_fragment:`
varying vec3 vViewPosition;

struct BlinnPhongMaterial {

	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;

};

void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;

}

void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong
`,lights_physical_fragment:`
PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );

vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );

material.roughness = max( roughnessFactor, 0.0525 );// 0.0525 corresponds to the base mip of a 256 cubemap.
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );

#ifdef IOR

	material.ior = ior;

	#ifdef USE_SPECULAR

		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;

		#ifdef USE_SPECULAR_COLORMAP

			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;

		#endif

		#ifdef USE_SPECULAR_INTENSITYMAP

			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;

		#endif

		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );

	#else

		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;

	#endif

	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );

#else

	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;

#endif

#ifdef USE_CLEARCOAT

	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;

	#ifdef USE_CLEARCOATMAP

		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;

	#endif

	#ifdef USE_CLEARCOAT_ROUGHNESSMAP

		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;

	#endif

	material.clearcoat = saturate( material.clearcoat ); // Burley clearcoat model
	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );

#endif

#ifdef USE_DISPERSION

	material.dispersion = dispersion;

#endif

#ifdef USE_IRIDESCENCE

	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;

	#ifdef USE_IRIDESCENCEMAP

		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;

	#endif

	#ifdef USE_IRIDESCENCE_THICKNESSMAP

		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;

	#else

		material.iridescenceThickness = iridescenceThicknessMaximum;

	#endif

#endif

#ifdef USE_SHEEN

	material.sheenColor = sheenColor;

	#ifdef USE_SHEEN_COLORMAP

		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;

	#endif

	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );

	#ifdef USE_SHEEN_ROUGHNESSMAP

		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;

	#endif

#endif

#ifdef USE_ANISOTROPY

	#ifdef USE_ANISOTROPYMAP

		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;

	#else

		vec2 anisotropyV = anisotropyVector;

	#endif

	material.anisotropy = length( anisotropyV );

	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}

	// Roughness along the anisotropy bitangent is the material roughness, while the tangent roughness increases with anisotropy.
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );

	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;

#endif
`,lights_physical_pars_fragment:`

struct PhysicalMaterial {

	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;

	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif

	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif

	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif

	#ifdef IOR
		float ior;
	#endif

	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif

	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif

};

// temporary
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );

vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );

    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}

// Moving Frostbite to Physically Based Rendering 3.0 - page 12, listing 2
// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {

	float a2 = pow2( alpha );

	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );

	return 0.5 / max( gv + gl, EPSILON );

}

// Microfacet Models for Refraction through Rough Surfaces - equation (33)
// http://graphicrants.blogspot.com/2013/08/specular-brdf-reference.html
// alpha is "roughness squared" in Disney’s reparameterization
float D_GGX( const in float alpha, const in float dotNH ) {

	float a2 = pow2( alpha );

	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0; // avoid alpha = 0 with dotNH = 1

	return RECIPROCAL_PI * a2 / pow2( denom );

}

// https://google.github.io/filament/Filament.md.html#materialsystem/anisotropicmodel/anisotropicspecularbrdf
#ifdef USE_ANISOTROPY

	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {

		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );

		return saturate(v);

	}

	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {

		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;

		return RECIPROCAL_PI * a2 * pow2 ( w2 );

	}

#endif

#ifdef USE_CLEARCOAT

	// GGX Distribution, Schlick Fresnel, GGX_SmithCorrelated Visibility
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {

		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;

		float alpha = pow2( roughness ); // UE4's roughness

		vec3 halfDir = normalize( lightDir + viewDir );

		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );

		vec3 F = F_Schlick( f0, f90, dotVH );

		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );

		float D = D_GGX( alpha, dotNH );

		return F * ( V * D );

	}

#endif

vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {

	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;

	float alpha = pow2( roughness ); // UE4's roughness

	vec3 halfDir = normalize( lightDir + viewDir );

	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );

	vec3 F = F_Schlick( f0, f90, dotVH );

	#ifdef USE_IRIDESCENCE

		F = mix( F, material.iridescenceFresnel, material.iridescence );

	#endif

	#ifdef USE_ANISOTROPY

		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );

		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );

		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );

	#else

		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );

		float D = D_GGX( alpha, dotNH );

	#endif

	return F * ( V * D );

}

// Rect Area Light

// Real-Time Polygonal-Light Shading with Linearly Transformed Cosines
// by Eric Heitz, Jonathan Dupuy, Stephen Hill and David Neubelt
// code: https://github.com/selfshadow/ltc_code/

vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {

	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;

	float dotNV = saturate( dot( N, V ) );

	// texture parameterized by sqrt( GGX alpha ) and sqrt( 1 - cos( theta ) )
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );

	uv = uv * LUT_SCALE + LUT_BIAS;

	return uv;

}

float LTC_ClippedSphereFormFactor( const in vec3 f ) {

	// Real-Time Area Lighting: a Journey from Research to Production (p.102)
	// An approximation of the form factor of a horizon-clipped rectangle.

	float l = length( f );

	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );

}

vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {

	float x = dot( v1, v2 );

	float y = abs( x );

	// rational polynomial approximation to theta / sin( theta ) / 2PI
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;

	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;

	return cross( v1, v2 ) * theta_sintheta;

}

vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {

	// bail if point is on back side of plane of light
	// assumes ccw winding order of light vertices
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );

	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );

	// construct orthonormal basis around N
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 ); // negated from paper; possibly due to a different handedness of world coordinate system

	// compute transform
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );

	// transform rect
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );

	// project rect onto sphere
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );

	// calculate vector form factor
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );

	// adjust for horizon clipping
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );

/*
	// alternate method of adjusting for horizon clipping (see reference)
	// refactoring required
	float len = length( vectorFormFactor );
	float z = vectorFormFactor.z / len;

	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;

	// tabulated horizon-clipped sphere, apparently...
	vec2 uv = vec2( z * 0.5 + 0.5, len );
	uv = uv * LUT_SCALE + LUT_BIAS;

	float scale = texture2D( ltc_2, uv ).w;

	float result = len * scale;
*/

	return vec3( result );

}

// End Rect Area Light

#if defined( USE_SHEEN )

// https://github.com/google/filament/blob/master/shaders/src/brdf.fs
float D_Charlie( float roughness, float dotNH ) {

	float alpha = pow2( roughness );

	// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF"
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 ); // 2^(-14/2), so sin2h^2 > 0 in fp16

	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );

}

// https://github.com/google/filament/blob/master/shaders/src/brdf.fs
float V_Neubelt( float dotNV, float dotNL ) {

	// Neubelt and Pettineo 2013, "Crafting a Next-gen Material Pipeline for The Order: 1886"
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );

}

vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {

	vec3 halfDir = normalize( lightDir + viewDir );

	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );

	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );

	return sheenColor * ( D * V );

}

#endif

// This is a curve-fit approximation to the "Charlie sheen" BRDF integrated over the hemisphere from
// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF". The analysis can be found
// in the Sheen section of https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {

	float dotNV = saturate( dot( normal, viewDir ) );

	float r2 = roughness * roughness;

	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;

	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;

	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );

	return saturate( DG * RECIPROCAL_PI );

}

// Analytical approximation of the DFG LUT, one half of the
// split-sum approximation used in indirect specular lighting.
// via 'environmentBRDF' from "Physically Based Shading on Mobile"
// https://www.unrealengine.com/blog/physically-based-shading-on-mobile
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {

	float dotNV = saturate( dot( normal, viewDir ) );

	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );

	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );

	vec4 r = roughness * c0 + c1;

	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;

	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;

	return fab;

}

vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {

	vec2 fab = DFGApprox( normal, viewDir, roughness );

	return specularColor * fab.x + specularF90 * fab.y;

}

// Fdez-Agüera's "Multiple-Scattering Microfacet Model for Real-Time Image Based Lighting"
// Approximates multiscattering in order to preserve energy.
// http://www.jcgt.org/published/0008/01/03/
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif

	vec2 fab = DFGApprox( normal, viewDir, roughness );

	#ifdef USE_IRIDESCENCE

		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );

	#else

		vec3 Fr = specularColor;

	#endif

	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;

	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;

	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619; // 1/21
	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );

	singleScatter += FssEss;
	multiScatter += Fms * Ems;

}

#if NUM_RECT_AREA_LIGHTS > 0

	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;

		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight; // counterclockwise; light shines in local neg z direction
		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;

		vec2 uv = LTC_Uv( normal, viewDir, roughness );

		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );

		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);

		// LTC Fresnel Approximation by Stephen Hill
		// http://blog.selfshadow.com/publications/s2016-advances/s2016_ltc_fresnel.pdf
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );

		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );

		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );

	}

#endif

void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );

	vec3 irradiance = dotNL * directLight.color;

	#ifdef USE_CLEARCOAT

		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );

		vec3 ccIrradiance = dotNLcc * directLight.color;

		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );

	#endif

	#ifdef USE_SHEEN

		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

	#endif

	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );

	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}

void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

}

void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {

	#ifdef USE_CLEARCOAT

		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );

	#endif

	#ifdef USE_SHEEN

		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );

	#endif

	// Both indirect specular and indirect diffuse light accumulate here

	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;

	#ifdef USE_IRIDESCENCE

		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );

	#else

		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );

	#endif

	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );

	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;

	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;

}

#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical

// ref: https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {

	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );

}
`,lights_fragment_begin:`
/**
 * This is a template that can be used to light a material, it uses pluggable
 * RenderEquations (RE)for specific lighting scenarios.
 *
 * Instructions for use:
 * - Ensure that both RE_Direct, RE_IndirectDiffuse and RE_IndirectSpecular are defined
 * - Create a material parameter that is to be passed as the third parameter to your lighting functions.
 *
 * TODO:
 * - Add area light support.
 * - Add sphere light support.
 * - Add diffuse light probe (irradiance cubemap) support.
 */

vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

vec3 geometryClearcoatNormal = vec3( 0.0 );

#ifdef USE_CLEARCOAT

	geometryClearcoatNormal = clearcoatNormal;

#endif

#ifdef USE_IRIDESCENCE

	float dotNVi = saturate( dot( normal, geometryViewDir ) );

	if ( material.iridescenceThickness == 0.0 ) {

		material.iridescence = 0.0;

	} else {

		material.iridescence = saturate( material.iridescence );

	}

	if ( material.iridescence > 0.0 ) {

		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );

		// Iridescence F0 approximation
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );

	}

#endif

IncidentLight directLight;

#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

		pointLight = pointLights[ i ];

		getPointLightInfo( pointLight, geometryPosition, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;

	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

		spotLight = spotLights[ i ];

		getSpotLightInfo( spotLight, geometryPosition, directLight );

		// spot lights are ordered [shadows with maps, shadows without maps, maps without shadows, none]
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif

		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif

		#undef SPOT_LIGHT_MAP_INDEX

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )

	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

		directionalLight = directionalLights[ i ];

		getDirectionalLightInfo( directionalLight, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

	RectAreaLight rectAreaLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if defined( RE_IndirectDiffuse )

	vec3 iblIrradiance = vec3( 0.0 );

	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

	#if defined( USE_LIGHT_PROBES )

		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );

	#endif

	#if ( NUM_HEMI_LIGHTS > 0 )

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );

		}
		#pragma unroll_loop_end

	#endif

#endif

#if defined( RE_IndirectSpecular )

	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );

#endif
`,lights_fragment_maps:`
#if defined( RE_IndirectDiffuse )

	#ifdef USE_LIGHTMAP

		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;

		irradiance += lightMapIrradiance;

	#endif

	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )

		iblIrradiance += getIBLIrradiance( geometryNormal );

	#endif

#endif

#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )

	#ifdef USE_ANISOTROPY

		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );

	#else

		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );

	#endif

	#ifdef USE_CLEARCOAT

		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );

	#endif

#endif
`,lights_fragment_end:`
#if defined( RE_IndirectDiffuse )

	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

#endif

#if defined( RE_IndirectSpecular )

	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

#endif
`,logdepthbuf_fragment:`
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )

	// Doing a strict comparison with == 1.0 can cause noise artifacts
	// on some platforms. See issue #17623.
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;

#endif
`,logdepthbuf_pars_fragment:`
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )

	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;

#endif
`,logdepthbuf_pars_vertex:`
#ifdef USE_LOGARITHMIC_DEPTH_BUFFER

	varying float vFragDepth;
	varying float vIsPerspective;

#endif
`,logdepthbuf_vertex:`
#ifdef USE_LOGARITHMIC_DEPTH_BUFFER

	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );

#endif
`,map_fragment:`
#ifdef USE_MAP

	vec4 sampledDiffuseColor = texture2D( map, vMapUv );

	#ifdef DECODE_VIDEO_TEXTURE

		// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)

		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );

	#endif

	diffuseColor *= sampledDiffuseColor;

#endif
`,map_pars_fragment:`
#ifdef USE_MAP

	uniform sampler2D map;

#endif
`,map_particle_fragment:`
#if defined( USE_MAP ) || defined( USE_ALPHAMAP )

	#if defined( USE_POINTS_UV )

		vec2 uv = vUv;

	#else

		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;

	#endif

#endif

#ifdef USE_MAP

	diffuseColor *= texture2D( map, uv );

#endif

#ifdef USE_ALPHAMAP

	diffuseColor.a *= texture2D( alphaMap, uv ).g;

#endif
`,map_particle_pars_fragment:`
#if defined( USE_POINTS_UV )

	varying vec2 vUv;

#else

	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )

		uniform mat3 uvTransform;

	#endif

#endif

#ifdef USE_MAP

	uniform sampler2D map;

#endif

#ifdef USE_ALPHAMAP

	uniform sampler2D alphaMap;

#endif
`,metalnessmap_fragment:`
float metalnessFactor = metalness;

#ifdef USE_METALNESSMAP

	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );

	// reads channel B, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	metalnessFactor *= texelMetalness.b;

#endif
`,metalnessmap_pars_fragment:`
#ifdef USE_METALNESSMAP

	uniform sampler2D metalnessMap;

#endif
`,morphinstance_vertex:`
#ifdef USE_INSTANCING_MORPH

	float morphTargetInfluences[ MORPHTARGETS_COUNT ];

	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;

	}
#endif
`,morphcolor_vertex:`
#if defined( USE_MORPHCOLORS )

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	vColor *= morphTargetBaseInfluence;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		#if defined( USE_COLOR_ALPHA )

			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];

		#elif defined( USE_COLOR )

			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];

		#endif

	}

#endif
`,morphnormal_vertex:`
#ifdef USE_MORPHNORMALS

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	objectNormal *= morphTargetBaseInfluence;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];

	}

#endif
`,morphtarget_pars_vertex:`
#ifdef USE_MORPHTARGETS

	#ifndef USE_INSTANCING_MORPH

		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];

	#endif

	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;

	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {

		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;

		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );

	}

#endif
`,morphtarget_vertex:`
#ifdef USE_MORPHTARGETS

	// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:
	// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in position = sum((target - base) * influence)
	// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting
	transformed *= morphTargetBaseInfluence;

	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {

		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];

	}

#endif
`,normal_fragment_begin:`
float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;

#ifdef FLAT_SHADED

	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );

#else

	vec3 normal = normalize( vNormal );

	#ifdef DOUBLE_SIDED

		normal *= faceDirection;

	#endif

#endif

#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )

	#ifdef USE_TANGENT

		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

	#else

		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);

	#endif

	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;

	#endif

#endif

#ifdef USE_CLEARCOAT_NORMALMAP

	#ifdef USE_TANGENT

		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

	#else

		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );

	#endif

	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;

	#endif

#endif

// non perturbed normal for clearcoat among others

vec3 nonPerturbedNormal = normal;

`,normal_fragment_maps:`

#ifdef USE_NORMALMAP_OBJECTSPACE

	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

	#ifdef FLIP_SIDED

		normal = - normal;

	#endif

	#ifdef DOUBLE_SIDED

		normal = normal * faceDirection;

	#endif

	normal = normalize( normalMatrix * normal );

#elif defined( USE_NORMALMAP_TANGENTSPACE )

	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;

	normal = normalize( tbn * mapN );

#elif defined( USE_BUMPMAP )

	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );

#endif
`,normal_pars_fragment:`
#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif
`,normal_pars_vertex:`
#ifndef FLAT_SHADED

	varying vec3 vNormal;

	#ifdef USE_TANGENT

		varying vec3 vTangent;
		varying vec3 vBitangent;

	#endif

#endif
`,normal_vertex:`
#ifndef FLAT_SHADED // normal is computed with derivatives when FLAT_SHADED

	vNormal = normalize( transformedNormal );

	#ifdef USE_TANGENT

		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );

	#endif

#endif
`,normalmap_pars_fragment:`
#ifdef USE_NORMALMAP

	uniform sampler2D normalMap;
	uniform vec2 normalScale;

#endif

#ifdef USE_NORMALMAP_OBJECTSPACE

	uniform mat3 normalMatrix;

#endif

#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )

	// Normal Mapping Without Precomputed Tangents
	// http://www.thetenthplanet.de/archives/1180

	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {

		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );

		vec3 N = surf_norm; // normalized

		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );

		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;

		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );

		return mat3( T * scale, B * scale, N );

	}

#endif
`,clearcoat_normal_fragment_begin:`
#ifdef USE_CLEARCOAT

	vec3 clearcoatNormal = nonPerturbedNormal;

#endif
`,clearcoat_normal_fragment_maps:`
#ifdef USE_CLEARCOAT_NORMALMAP

	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;

	clearcoatNormal = normalize( tbn2 * clearcoatMapN );

#endif
`,clearcoat_pars_fragment:`

#ifdef USE_CLEARCOATMAP

	uniform sampler2D clearcoatMap;

#endif

#ifdef USE_CLEARCOAT_NORMALMAP

	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;

#endif

#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	uniform sampler2D clearcoatRoughnessMap;

#endif
`,iridescence_pars_fragment:`

#ifdef USE_IRIDESCENCEMAP

	uniform sampler2D iridescenceMap;

#endif

#ifdef USE_IRIDESCENCE_THICKNESSMAP

	uniform sampler2D iridescenceThicknessMap;

#endif
`,opaque_fragment:`
#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif

#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif

gl_FragColor = vec4( outgoingLight, diffuseColor.a );
`,packing:`
vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}

vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}

const float PackUpscale = 256. / 255.; // fraction -> 0..1 (including 1)
const float UnpackDownscale = 255. / 256.; // 0..1 -> fraction (excluding 1)
const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;

const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );

const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );

vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}

vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	// the 0.9999 tweak is unimportant, very tiny empirical improvement
	// return vec3( vuf * Inv255, gf * PackUpscale, bf * 0.9999 );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}

vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}

float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}

float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}

float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}

vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}

vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}

// NOTE: viewZ, the z-coordinate in camera space, is negative for points in front of the camera

float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	// -near maps to 0; -far maps to 1
	return ( viewZ + near ) / ( near - far );
}

float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	// maps orthographic depth in [ 0, 1 ] to viewZ
	return depth * ( near - far ) - near;
}

// NOTE: https://twitter.com/gonnavis/status/1377183786949959682

float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	// -near maps to 0; -far maps to 1
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}

float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	// maps perspective depth in [ 0, 1 ] to viewZ
	return ( near * far ) / ( ( far - near ) * depth - far );
}
`,premultiplied_alpha_fragment:`
#ifdef PREMULTIPLIED_ALPHA

	// Get normal blending with premultipled, use with CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation.
	gl_FragColor.rgb *= gl_FragColor.a;

#endif
`,project_vertex:`
vec4 mvPosition = vec4( transformed, 1.0 );

#ifdef USE_BATCHING

	mvPosition = batchingMatrix * mvPosition;

#endif

#ifdef USE_INSTANCING

	mvPosition = instanceMatrix * mvPosition;

#endif

mvPosition = modelViewMatrix * mvPosition;

gl_Position = projectionMatrix * mvPosition;
`,dithering_fragment:`
#ifdef DITHERING

	gl_FragColor.rgb = dithering( gl_FragColor.rgb );

#endif
`,dithering_pars_fragment:`
#ifdef DITHERING

	// based on https://www.shadertoy.com/view/MslGR8
	vec3 dithering( vec3 color ) {
		//Calculate grid position
		float grid_position = rand( gl_FragCoord.xy );

		//Shift the individual colors differently, thus making it even harder to see the dithering pattern
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );

		//modify shift according to grid position.
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );

		//shift the color by dither_shift
		return color + dither_shift_RGB;
	}

#endif
`,roughnessmap_fragment:`
float roughnessFactor = roughness;

#ifdef USE_ROUGHNESSMAP

	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );

	// reads channel G, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
	roughnessFactor *= texelRoughness.g;

#endif
`,roughnessmap_pars_fragment:`
#ifdef USE_ROUGHNESSMAP

	uniform sampler2D roughnessMap;

#endif
`,shadowmap_pars_fragment:`
#if NUM_SPOT_LIGHT_COORDS > 0

	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];

#endif

#if NUM_SPOT_LIGHT_MAPS > 0

	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];

#endif

#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];

		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];

		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];

		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};

		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];

	#endif

	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {

		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );

		#ifdef USE_REVERSED_DEPTH_BUFFER

			return step( depth, compare );

		#else

			return step( compare, depth );

		#endif

	}

	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {

		return unpackRGBATo2Half( texture2D( shadow, uv ) );

	}

	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {

		float occlusion = 1.0;

		vec2 distribution = texture2DDistribution( shadow, uv );

		#ifdef USE_REVERSED_DEPTH_BUFFER

			float hard_shadow = step( distribution.x, compare );

		#else

			float hard_shadow = step( compare, distribution.x );

		#endif

		if ( hard_shadow != 1.0 ) {

			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance ); // Chebeyshevs inequality
			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 ); // 0.3 reduces light bleed
			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );

		}
		return occlusion;

	}

	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {

		float shadow = 1.0;

		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;

		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;

		if ( frustumTest ) {

		#if defined( SHADOWMAP_TYPE_PCF )

			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;

			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;

			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );

		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )

			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;

			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;

			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );

		#elif defined( SHADOWMAP_TYPE_VSM )

			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );

		#else // no percentage-closer filtering:

			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );

		#endif

		}

		return mix( 1.0, shadow, shadowIntensity );

	}

	// cubeToUV() maps a 3D direction vector suitable for cube texture mapping to a 2D
	// vector suitable for 2D texture mapping. This code uses the following layout for the
	// 2D texture:
	//
	// xzXZ
	//  y Y
	//
	// Y - Positive y direction
	// y - Negative y direction
	// X - Positive x direction
	// x - Negative x direction
	// Z - Positive z direction
	// z - Negative z direction
	//
	// Source and test bed:
	// https://gist.github.com/tschw/da10c43c467ce8afd0c4

	vec2 cubeToUV( vec3 v, float texelSizeY ) {

		// Number of texels to avoid at the edge of each square

		vec3 absV = abs( v );

		// Intersect unit cube

		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;

		// Apply scale to avoid seams

		// two texels less per square (one texel will do for NEAREST)
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );

		// Unwrap

		// space: -1 ... 1 range for each square
		//
		// #X##		dim    := ( 4 , 2 )
		//  # #		center := ( 1 , 1 )

		vec2 planar = v.xy;

		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;

		if ( absV.z >= almostOne ) {

			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;

		} else if ( absV.x >= almostOne ) {

			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;

		} else if ( absV.y >= almostOne ) {

			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;

		}

		// Transform to UV space

		// scale := 0.5 / dim
		// translate := ( center + 0.5 ) / dim
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );

	}

	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {

		float shadow = 1.0;

		// for point lights, the uniform @vShadowCoord is re-purposed to hold
		// the vector from the light to the world-space position of the fragment.
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );

		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {

			// dp = normalized distance from light to fragment position
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear ); // need to clamp?
			dp += shadowBias;

			// bd3D = base direction 3D
			vec3 bd3D = normalize( lightToPosition );

			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );

			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )

				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;

				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );

			#else // no percentage-closer filtering

				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );

			#endif

		}

		return mix( 1.0, shadow, shadowIntensity );

	}

#endif
`,shadowmap_pars_vertex:`

#if NUM_SPOT_LIGHT_COORDS > 0

	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];

#endif

#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];

		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};

		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];

		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};

		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): uniforms for area light shadows

	#endif
	*/

#endif
`,shadowmap_vertex:`

#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )

	// Offsetting the position used for querying occlusion along the world normal can be used to reduce shadow acne.
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;

#endif

#if defined( USE_SHADOWMAP )

	#if NUM_DIR_LIGHT_SHADOWS > 0

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {

			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;

		}
		#pragma unroll_loop_end

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {

			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;

		}
		#pragma unroll_loop_end

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): update vAreaShadowCoord with area light info

	#endif
	*/

#endif

// spot lights can be evaluated without active shadow mapping (when SpotLight.map is used)

#if NUM_SPOT_LIGHT_COORDS > 0

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {

		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;

	}
	#pragma unroll_loop_end

#endif


`,shadowmask_pars_fragment:`
float getShadowMask() {

	float shadow = 1.0;

	#ifdef USE_SHADOWMAP

	#if NUM_DIR_LIGHT_SHADOWS > 0

	DirectionalLightShadow directionalLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {

		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0

	SpotLightShadow spotLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {

		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	#if NUM_POINT_LIGHT_SHADOWS > 0

	PointLightShadow pointLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {

		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;

	}
	#pragma unroll_loop_end

	#endif

	/*
	#if NUM_RECT_AREA_LIGHTS > 0

		// TODO (abelnation): update shadow for Area light

	#endif
	*/

	#endif

	return shadow;

}
`,skinbase_vertex:`
#ifdef USE_SKINNING

	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );

#endif
`,skinning_pars_vertex:`
#ifdef USE_SKINNING

	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;

	uniform highp sampler2D boneTexture;

	mat4 getBoneMatrix( const in float i ) {

		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );

		return mat4( v1, v2, v3, v4 );

	}

#endif
`,skinning_vertex:`
#ifdef USE_SKINNING

	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );

	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;

	transformed = ( bindMatrixInverse * skinned ).xyz;

#endif
`,skinnormal_vertex:`
#ifdef USE_SKINNING

	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;

	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;

	#ifdef USE_TANGENT

		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;

	#endif

#endif
`,specularmap_fragment:`
float specularStrength;

#ifdef USE_SPECULARMAP

	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;

#else

	specularStrength = 1.0;

#endif
`,specularmap_pars_fragment:`
#ifdef USE_SPECULARMAP

	uniform sampler2D specularMap;

#endif
`,tonemapping_fragment:`
#if defined( TONE_MAPPING )

	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );

#endif
`,tonemapping_pars_fragment:`
#ifndef saturate
// <common> may have defined saturate() already
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif

uniform float toneMappingExposure;

// exposure only
vec3 LinearToneMapping( vec3 color ) {

	return saturate( toneMappingExposure * color );

}

// source: https://www.cs.utah.edu/docs/techreports/2002/pdf/UUCS-02-001.pdf
vec3 ReinhardToneMapping( vec3 color ) {

	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );

}

// source: http://filmicworlds.com/blog/filmic-tonemapping-operators/
vec3 CineonToneMapping( vec3 color ) {

	// filmic operator by Jim Hejl and Richard Burgess-Dawson
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );

}

// source: https://github.com/selfshadow/ltc_code/blob/master/webgl/shaders/ltc/ltc_blit.fs
vec3 RRTAndODTFit( vec3 v ) {

	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;

}

// this implementation of ACES is modified to accommodate a brighter viewing environment.
// the scale factor of 1/0.6 is subjective. see discussion in #19621.

vec3 ACESFilmicToneMapping( vec3 color ) {

	// sRGB => XYZ => D65_2_D60 => AP1 => RRT_SAT
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ), // transposed from source
		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);

	// ODT_SAT => XYZ => D60_2_D65 => sRGB
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ), // transposed from source
		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);

	color *= toneMappingExposure / 0.6;

	color = ACESInputMat * color;

	// Apply RRT and ODT
	color = RRTAndODTFit( color );

	color = ACESOutputMat * color;

	// Clamp to [0, 1]
	return saturate( color );

}

// Matrices for rec 2020 <> rec 709 color space conversion
// matrix provided in row-major order so it has been transposed
// https://www.itu.int/pub/R-REP-BT.2407-2017
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);

const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);

// https://iolite-engine.com/blog_posts/minimal_agx_implementation
// Mean error^2: 3.6705141e-06
vec3 agxDefaultContrastApprox( vec3 x ) {

	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;

	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;

}

// AgX Tone Mapping implementation based on Filament, which in turn is based
// on Blender's implementation using rec 2020 primaries
// https://github.com/google/filament/pull/7236
// Inputs and outputs are encoded as Linear-sRGB.

vec3 AgXToneMapping( vec3 color ) {

	// AgX constants
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);

	// explicit AgXOutsetMatrix generated from Filaments AgXOutsetMatrixInv
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);

	// LOG2_MIN      = -10.0
	// LOG2_MAX      =  +6.5
	// MIDDLE_GRAY   =  0.18
	const float AgxMinEv = - 12.47393;  // log2( pow( 2, LOG2_MIN ) * MIDDLE_GRAY )
	const float AgxMaxEv = 4.026069;    // log2( pow( 2, LOG2_MAX ) * MIDDLE_GRAY )

	color *= toneMappingExposure;

	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;

	color = AgXInsetMatrix * color;

	// Log2 encoding
	color = max( color, 1e-10 ); // avoid 0 or negative numbers for log2
	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );

	color = clamp( color, 0.0, 1.0 );

	// Apply sigmoid
	color = agxDefaultContrastApprox( color );

	// Apply AgX look
	// v = agxLook(v, look);

	color = AgXOutsetMatrix * color;

	// Linearize
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );

	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;

	// Gamut mapping. Simple clamp for now.
	color = clamp( color, 0.0, 1.0 );

	return color;

}

// https://modelviewer.dev/examples/tone-mapping

vec3 NeutralToneMapping( vec3 color ) {

	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;

	color *= toneMappingExposure;

	float x = min( color.r, min( color.g, color.b ) );

	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;

	color -= offset;

	float peak = max( color.r, max( color.g, color.b ) );

	if ( peak < StartCompression ) return color;

	float d = 1. - StartCompression;

	float newPeak = 1. - d * d / ( peak + d - StartCompression );

	color *= newPeak / peak;

	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );

	return mix( color, vec3( newPeak ), g );

}

vec3 CustomToneMapping( vec3 color ) { return color; }
`,transmission_fragment:`
#ifdef USE_TRANSMISSION

	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;

	#ifdef USE_TRANSMISSIONMAP

		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;

	#endif

	#ifdef USE_THICKNESSMAP

		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;

	#endif

	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );

	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );

	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );

	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );

#endif
`,transmission_pars_fragment:`
#ifdef USE_TRANSMISSION

	// Transmission code is based on glTF-Sampler-Viewer
	// https://github.com/KhronosGroup/glTF-Sample-Viewer

	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;

	#ifdef USE_TRANSMISSIONMAP

		uniform sampler2D transmissionMap;

	#endif

	#ifdef USE_THICKNESSMAP

		uniform sampler2D thicknessMap;

	#endif

	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;

	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;

	varying vec3 vWorldPosition;

	// Mipped Bicubic Texture Filtering by N8
	// https://www.shadertoy.com/view/Dl2SDW

	float w0( float a ) {

		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );

	}

	float w1( float a ) {

		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );

	}

	float w2( float a ){

		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );

	}

	float w3( float a ) {

		return ( 1.0 / 6.0 ) * ( a * a * a );

	}

	// g0 and g1 are the two amplitude functions
	float g0( float a ) {

		return w0( a ) + w1( a );

	}

	float g1( float a ) {

		return w2( a ) + w3( a );

	}

	// h0 and h1 are the two offset functions
	float h0( float a ) {

		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );

	}

	float h1( float a ) {

		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );

	}

	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {

		uv = uv * texelSize.zw + 0.5;

		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );

		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );

		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;

		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );

	}

	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {

		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );

	}

	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {

		// Direction of refracted light.
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );

		// Compute rotation-independent scaling of the model matrix.
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );

		// The thickness is specified in local space.
		return normalize( refractionVector ) * thickness * modelScale;

	}

	float applyIorToRoughness( const in float roughness, const in float ior ) {

		// Scale roughness with IOR so that an IOR of 1.0 results in no microfacet refraction and
		// an IOR of 1.5 results in the default amount of microfacet refraction.
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );

	}

	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {

		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );

	}

	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {

		if ( isinf( attenuationDistance ) ) {

			// Attenuation distance is +∞, i.e. the transmitted color is not attenuated at all.
			return vec3( 1.0 );

		} else {

			// Compute light attenuation using Beer's law.
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance ); // Beer's law
			return transmittance;

		}

	}

	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {

		vec4 transmittedLight;
		vec3 transmittance;

		#ifdef USE_DISPERSION

			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );

			for ( int i = 0; i < 3; i ++ ) {

				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;

				// Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;

				// Sample framebuffer to get pixel the refracted ray hits.
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;

				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];

			}

			transmittedLight.a /= 3.0;

		#else

			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;

			// Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;

			// Sample framebuffer to get pixel the refracted ray hits.
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );

		#endif

		vec3 attenuatedColor = transmittance * transmittedLight.rgb;

		// Get the specular component.
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );

		// As less light is transmitted, the opacity should be increased. This simple approximation does a decent job
		// of modulating a CSS background, and has no effect when the buffer is opaque, due to a solid object or clear color.
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;

		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );

	}
#endif
`,uv_pars_fragment:`
#if defined( USE_UV ) || defined( USE_ANISOTROPY )

	varying vec2 vUv;

#endif
#ifdef USE_MAP

	varying vec2 vMapUv;

#endif
#ifdef USE_ALPHAMAP

	varying vec2 vAlphaMapUv;

#endif
#ifdef USE_LIGHTMAP

	varying vec2 vLightMapUv;

#endif
#ifdef USE_AOMAP

	varying vec2 vAoMapUv;

#endif
#ifdef USE_BUMPMAP

	varying vec2 vBumpMapUv;

#endif
#ifdef USE_NORMALMAP

	varying vec2 vNormalMapUv;

#endif
#ifdef USE_EMISSIVEMAP

	varying vec2 vEmissiveMapUv;

#endif
#ifdef USE_METALNESSMAP

	varying vec2 vMetalnessMapUv;

#endif
#ifdef USE_ROUGHNESSMAP

	varying vec2 vRoughnessMapUv;

#endif
#ifdef USE_ANISOTROPYMAP

	varying vec2 vAnisotropyMapUv;

#endif
#ifdef USE_CLEARCOATMAP

	varying vec2 vClearcoatMapUv;

#endif
#ifdef USE_CLEARCOAT_NORMALMAP

	varying vec2 vClearcoatNormalMapUv;

#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	varying vec2 vClearcoatRoughnessMapUv;

#endif
#ifdef USE_IRIDESCENCEMAP

	varying vec2 vIridescenceMapUv;

#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP

	varying vec2 vIridescenceThicknessMapUv;

#endif
#ifdef USE_SHEEN_COLORMAP

	varying vec2 vSheenColorMapUv;

#endif
#ifdef USE_SHEEN_ROUGHNESSMAP

	varying vec2 vSheenRoughnessMapUv;

#endif
#ifdef USE_SPECULARMAP

	varying vec2 vSpecularMapUv;

#endif
#ifdef USE_SPECULAR_COLORMAP

	varying vec2 vSpecularColorMapUv;

#endif
#ifdef USE_SPECULAR_INTENSITYMAP

	varying vec2 vSpecularIntensityMapUv;

#endif
#ifdef USE_TRANSMISSIONMAP

	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;

#endif
#ifdef USE_THICKNESSMAP

	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;

#endif
`,uv_pars_vertex:`
#if defined( USE_UV ) || defined( USE_ANISOTROPY )

	varying vec2 vUv;

#endif
#ifdef USE_MAP

	uniform mat3 mapTransform;
	varying vec2 vMapUv;

#endif
#ifdef USE_ALPHAMAP

	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;

#endif
#ifdef USE_LIGHTMAP

	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;

#endif
#ifdef USE_AOMAP

	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;

#endif
#ifdef USE_BUMPMAP

	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;

#endif
#ifdef USE_NORMALMAP

	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;

#endif
#ifdef USE_DISPLACEMENTMAP

	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;

#endif
#ifdef USE_EMISSIVEMAP

	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;

#endif
#ifdef USE_METALNESSMAP

	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;

#endif
#ifdef USE_ROUGHNESSMAP

	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;

#endif
#ifdef USE_ANISOTROPYMAP

	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;

#endif
#ifdef USE_CLEARCOATMAP

	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;

#endif
#ifdef USE_CLEARCOAT_NORMALMAP

	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;

#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;

#endif
#ifdef USE_SHEEN_COLORMAP

	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;

#endif
#ifdef USE_SHEEN_ROUGHNESSMAP

	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;

#endif
#ifdef USE_IRIDESCENCEMAP

	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;

#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP

	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;

#endif
#ifdef USE_SPECULARMAP

	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;

#endif
#ifdef USE_SPECULAR_COLORMAP

	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;

#endif
#ifdef USE_SPECULAR_INTENSITYMAP

	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;

#endif
#ifdef USE_TRANSMISSIONMAP

	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;

#endif
#ifdef USE_THICKNESSMAP

	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;

#endif
`,uv_vertex:`
#if defined( USE_UV ) || defined( USE_ANISOTROPY )

	vUv = vec3( uv, 1 ).xy;

#endif
#ifdef USE_MAP

	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;

#endif
#ifdef USE_ALPHAMAP

	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_LIGHTMAP

	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_AOMAP

	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_BUMPMAP

	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_NORMALMAP

	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_DISPLACEMENTMAP

	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_EMISSIVEMAP

	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_METALNESSMAP

	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_ROUGHNESSMAP

	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_ANISOTROPYMAP

	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_CLEARCOATMAP

	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_CLEARCOAT_NORMALMAP

	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP

	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_IRIDESCENCEMAP

	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP

	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SHEEN_COLORMAP

	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SHEEN_ROUGHNESSMAP

	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SPECULARMAP

	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SPECULAR_COLORMAP

	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_SPECULAR_INTENSITYMAP

	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_TRANSMISSIONMAP

	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;

#endif
#ifdef USE_THICKNESSMAP

	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;

#endif
`,worldpos_vertex:`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0

	vec4 worldPosition = vec4( transformed, 1.0 );

	#ifdef USE_BATCHING

		worldPosition = batchingMatrix * worldPosition;

	#endif

	#ifdef USE_INSTANCING

		worldPosition = instanceMatrix * worldPosition;

	#endif

	worldPosition = modelMatrix * worldPosition;

#endif
`,background_vert:`
varying vec2 vUv;
uniform mat3 uvTransform;

void main() {

	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;

	gl_Position = vec4( position.xy, 1.0, 1.0 );

}
`,background_frag:`
uniform sampler2D t2D;
uniform float backgroundIntensity;

varying vec2 vUv;

void main() {

	vec4 texColor = texture2D( t2D, vUv );

	#ifdef DECODE_VIDEO_TEXTURE

		// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures

		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );

	#endif

	texColor.rgb *= backgroundIntensity;

	gl_FragColor = texColor;

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,backgroundCube_vert:`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

	gl_Position.z = gl_Position.w; // set z to camera.far

}
`,backgroundCube_frag:`

#ifdef ENVMAP_TYPE_CUBE

	uniform samplerCube envMap;

#elif defined( ENVMAP_TYPE_CUBE_UV )

	uniform sampler2D envMap;

#endif

uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;

varying vec3 vWorldDirection;

#include <cube_uv_reflection_fragment>

void main() {

	#ifdef ENVMAP_TYPE_CUBE

		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );

	#elif defined( ENVMAP_TYPE_CUBE_UV )

		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );

	#else

		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );

	#endif

	texColor.rgb *= backgroundIntensity;

	gl_FragColor = texColor;

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,cube_vert:`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

	gl_Position.z = gl_Position.w; // set z to camera.far

}
`,cube_frag:`
uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;

varying vec3 vWorldDirection;

void main() {

	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );

	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,depth_vert:`
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

// This is used for computing an equivalent of gl_FragCoord.z that is as high precision as possible.
// Some platforms compute gl_FragCoord at a lower precision which makes the manually computed value better for
// depth-based postprocessing effects. Reproduced on iPad with A10 processor / iPadOS 13.3.1.
varying vec2 vHighPrecisionZW;

void main() {

	#include <uv_vertex>

	#include <batching_vertex>
	#include <skinbase_vertex>

	#include <morphinstance_vertex>

	#ifdef USE_DISPLACEMENTMAP

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vHighPrecisionZW = gl_Position.zw;

}
`,depth_frag:`
#if DEPTH_PACKING == 3200

	uniform float opacity;

#endif

#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

varying vec2 vHighPrecisionZW;

void main() {

	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>

	#if DEPTH_PACKING == 3200

		diffuseColor.a = opacity;

	#endif

	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	#include <logdepthbuf_fragment>

	// Higher precision equivalent of gl_FragCoord.z

	#ifdef USE_REVERSED_DEPTH_BUFFER

		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];

	#else

		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;

	#endif

	#if DEPTH_PACKING == 3200

		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );

	#elif DEPTH_PACKING == 3201

		gl_FragColor = packDepthToRGBA( fragCoordZ );

	#elif DEPTH_PACKING == 3202

		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );

	#elif DEPTH_PACKING == 3203

		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );

	#endif

}
`,distanceRGBA_vert:`
#define DISTANCE

varying vec3 vWorldPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	#include <batching_vertex>
	#include <skinbase_vertex>

	#include <morphinstance_vertex>

	#ifdef USE_DISPLACEMENTMAP

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>

	vWorldPosition = worldPosition.xyz;

}
`,distanceRGBA_frag:`
#define DISTANCE

uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;

#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>

void main () {

	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>

	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist ); // clamp to [ 0, 1 ]

	gl_FragColor = packDepthToRGBA( dist );

}
`,equirect_vert:`
varying vec3 vWorldDirection;

#include <common>

void main() {

	vWorldDirection = transformDirection( position, modelMatrix );

	#include <begin_vertex>
	#include <project_vertex>

}
`,equirect_frag:`
uniform sampler2D tEquirect;

varying vec3 vWorldDirection;

#include <common>

void main() {

	vec3 direction = normalize( vWorldDirection );

	vec2 sampleUV = equirectUv( direction );

	gl_FragColor = texture2D( tEquirect, sampleUV );

	#include <tonemapping_fragment>
	#include <colorspace_fragment>

}
`,linedashed_vert:`
uniform float scale;
attribute float lineDistance;

varying float vLineDistance;

#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	vLineDistance = scale * lineDistance;

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

}
`,linedashed_frag:`
uniform vec3 diffuse;
uniform float opacity;

uniform float dashSize;
uniform float totalSize;

varying float vLineDistance;

#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	if ( mod( vLineDistance, totalSize ) > dashSize ) {

		discard;

	}

	vec3 outgoingLight = vec3( 0.0 );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>

	outgoingLight = diffuseColor.rgb; // simple shader

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>

}
`,meshbasic_vert:`
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )

		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>

	#endif

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>

}
`,meshbasic_frag:`
uniform vec3 diffuse;
uniform float opacity;

#ifndef FLAT_SHADED

	varying vec3 vNormal;

#endif

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );

	// accumulation (baked indirect lighting only)
	#ifdef USE_LIGHTMAP

		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;

	#else

		reflectedLight.indirectDiffuse += vec3( 1.0 );

	#endif

	// modulation
	#include <aomap_fragment>

	reflectedLight.indirectDiffuse *= diffuseColor.rgb;

	vec3 outgoingLight = reflectedLight.indirectDiffuse;

	#include <envmap_fragment>

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshlambert_vert:`
#define LAMBERT

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,meshlambert_frag:`
#define LAMBERT

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshmatcap_vert:`
#define MATCAP

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>

#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

	vViewPosition = - mvPosition.xyz;

}
`,meshmatcap_frag:`
#define MATCAP

uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;

varying vec3 vViewPosition;

#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5; // 0.495 to remove artifacts caused by undersized matcap disks

	#ifdef USE_MATCAP

		vec4 matcapColor = texture2D( matcap, uv );

	#else

		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 ); // default if matcap is missing

	#endif

	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshnormal_vert:`
#define NORMAL

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )

	varying vec3 vViewPosition;

#endif

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )

	vViewPosition = - mvPosition.xyz;

#endif

}
`,meshnormal_frag:`
#define NORMAL

uniform float opacity;

#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )

	varying vec3 vViewPosition;

#endif

#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );

	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );

	#ifdef OPAQUE

		gl_FragColor.a = 1.0;

	#endif

}
`,meshphong_vert:`
#define PHONG

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,meshphong_frag:`
#define PHONG

uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshphysical_vert:`
#define STANDARD

varying vec3 vViewPosition;

#ifdef USE_TRANSMISSION

	varying vec3 vWorldPosition;

#endif

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

#ifdef USE_TRANSMISSION

	vWorldPosition = worldPosition.xyz;

#endif
}
`,meshphysical_frag:`
#define STANDARD

#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;

#ifdef IOR
	uniform float ior;
#endif

#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;

	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif

	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif

#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif

#ifdef USE_DISPERSION
	uniform float dispersion;
#endif

#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif

#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;

	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif

	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif

#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;

	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif

varying vec3 vViewPosition;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;

	#include <transmission_fragment>

	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;

	#ifdef USE_SHEEN

		// Sheen energy compensation approximation calculation can be found at the end of
		// https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );

		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;

	#endif

	#ifdef USE_CLEARCOAT

		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );

		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );

		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;

	#endif

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,meshtoon_vert:`
#define TOON

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,meshtoon_frag:`
#define TOON

uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

}
`,points_vert:`
uniform float size;
uniform float scale;

#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

#ifdef USE_POINTS_UV

	varying vec2 vUv;
	uniform mat3 uvTransform;

#endif

void main() {

	#ifdef USE_POINTS_UV

		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;

	#endif

	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>

	gl_PointSize = size;

	#ifdef USE_SIZEATTENUATION

		bool isPerspective = isPerspectiveMatrix( projectionMatrix );

		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );

	#endif

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>

}
`,points_frag:`
uniform vec3 diffuse;
uniform float opacity;

#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	vec3 outgoingLight = vec3( 0.0 );

	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	outgoingLight = diffuseColor.rgb;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>

}
`,shadow_vert:`
#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>

void main() {

	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

}
`,shadow_frag:`
uniform vec3 color;
uniform float opacity;

#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>

void main() {

	#include <logdepthbuf_fragment>

	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );

	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>

}
`,sprite_vert:`
uniform float rotation;
uniform vec2 center;

#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

void main() {

	#include <uv_vertex>

	vec4 mvPosition = modelViewMatrix[ 3 ];

	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );

	#ifndef USE_SIZEATTENUATION

		bool isPerspective = isPerspectiveMatrix( projectionMatrix );

		if ( isPerspective ) scale *= - mvPosition.z;

	#endif

	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;

	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;

	mvPosition.xy += rotatedPosition;

	gl_Position = projectionMatrix * mvPosition;

	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>

}
`,sprite_frag:`
uniform vec3 diffuse;
uniform float opacity;

#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>

	vec3 outgoingLight = vec3( 0.0 );

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>

	outgoingLight = diffuseColor.rgb;

	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>

}
`},Z={common:{diffuse:{value:new V(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new b},alphaMap:{value:null},alphaMapTransform:{value:new b},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new b}},envmap:{envMap:{value:null},envMapRotation:{value:new b},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new b}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new b}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new b},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new b},normalScale:{value:new u(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new b},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new b}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new b}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new b}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new V(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new V(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new b},alphaTest:{value:0},uvTransform:{value:new b}},sprite:{diffuse:{value:new V(0xffffff)},opacity:{value:1},center:{value:new u(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new b},alphaMap:{value:null},alphaMapTransform:{value:new b},alphaTest:{value:0}}},po={basic:{uniforms:pi([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:pi([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new V(0)}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:pi([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new V(0)},specular:{value:new V(1118481)},shininess:{value:30}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:pi([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new V(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:pi([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new V(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:pi([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:pi([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:pi([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:pi([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:pi([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:pi([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new b},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new b}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distanceRGBA:{uniforms:pi([Z.common,Z.displacementmap,{referencePosition:{value:new S},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distanceRGBA_vert,fragmentShader:X.distanceRGBA_frag},shadow:{uniforms:pi([Z.lights,Z.fog,{color:{value:new V(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};po.physical={uniforms:pi([po.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new b},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new b},clearcoatNormalScale:{value:new u(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new b},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new b},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new b},sheen:{value:0},sheenColor:{value:new V(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new b},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new b},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new b},transmissionSamplerSize:{value:new u},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new b},attenuationDistance:{value:0},attenuationColor:{value:new V(0)},specularColor:{value:new V(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new b},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new b},anisotropyVector:{value:new u},anisotropyMap:{value:null},anisotropyMapTransform:{value:new b}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var mo={r:0,b:0,g:0},ho=new se,go=new pn;function _o(e,t,n,r,i,a,o){let s=new V(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(mo,hi(e)),r.buffers.color.setClear(mo.r,mo.g,mo.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new Y(new di(1,1,1),new ta({name:`BackgroundCubeMaterial`,uniforms:fi(po.backgroundCube.uniforms),vertexShader:po.backgroundCube.vertexShader,fragmentShader:po.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),ho.copy(n.backgroundRotation),ho.x*=-1,ho.y*=-1,ho.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(ho.y*=-1,ho.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(go.makeRotationFromEuler(ho)),u.material.toneMapped=N.getTransfer(r.colorSpace)!==en,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new Y(new pa(2,2),new ta({name:`BackgroundMaterial`,uniforms:fi(po.background.uniforms),vertexShader:po.background.vertexShader,fragmentShader:po.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=N.getTransfer(r.colorSpace)!==en,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}}}function es(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function ts(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function ns(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function rs(e){let t=this,n=null,r=0,i=!1,a=!1,o=new sr,s=new b,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function is(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new oa(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var as=4,os=[.125,.215,.35,.446,.526,.582],ss=20,cs=new pr,ls=new V,us=null,ds=0,fs=0,ps=!1,ms=(1+Math.sqrt(5))/2,hs=1/ms,gs=[new S(-ms,hs,0),new S(ms,hs,0),new S(-hs,0,ms),new S(hs,0,ms),new S(0,ms,-hs),new S(0,ms,hs),new S(-1,1,-1),new S(1,1,-1),new S(-1,1,1),new S(1,1,1)],_s=new S,ec=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=_s}=i;us=this._renderer.getRenderTarget(),ds=this._renderer.getActiveCubeFace(),fs=this._renderer.getActiveMipmapLevel(),ps=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=oc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ac(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(us,ds,fs),this._renderer.xr.enabled=ps,e.scissorTest=!1,rc(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),us=this._renderer.getRenderTarget(),ds=this._renderer.getActiveCubeFace(),fs=this._renderer.getActiveMipmapLevel(),ps=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:dt,minFilter:dt,generateMipmaps:!1,type:lt,format:M,colorSpace:it,depthBuffer:!1},r=nc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=nc(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=tc(r)),this._blurMaterial=ic(r,e,t)}return r}_compileMaterial(e){let t=new Y(this._lodPlanes[0],e);this._renderer.compile(t,cs)}_sceneToCubeUV(e,t,n,r,i){let a=new ar(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(ls),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null));let d=new tr({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),f=new Y(new di,d),p=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,p=!0):(d.color.copy(ls),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;rc(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(f,a),c.render(e,a)}f.geometry.dispose(),f.material.dispose(),c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=oc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ac());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new Y(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;rc(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,cs)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=gs[(r-t-1)%gs.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new Y(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):ss;m>ss&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ss}`);let h=[],g=0;for(let e=0;e<ss;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];rc(t,3*v*(r>_-as?r-_+as:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,cs)}};function tc(e){let t=[],n=[],r=[],i=e,a=e-as+1+os.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-as?s=os[o-e+as-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new ue;h.setAttribute(`position`,new G(f,3)),h.setAttribute(`uv`,new G(p,2)),h.setAttribute(`faceIndex`,new G(m,1)),t.push(h),i>as&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function nc(e,t,n){let r=new ci(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function rc(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function ic(e,t,n){let r=new Float32Array(ss),i=new S(0,1,0);return new ta({name:`SphericalGaussianBlur`,defines:{n:ss,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:sc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ac(){return new ta({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:sc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function oc(){return new ta({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:sc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function sc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function cc(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new ec(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new ec(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function lc(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&et(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function uc(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function c(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let c=new(s(n)?he:at)(n,1);c.version=o;let l=a.get(e);l&&t.remove(l),a.set(e,c)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&c(e)}else c(e);return a.get(e)}}}function dc(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function fc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function pc(e,t,n){let r=new WeakMap,i=new ni;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=l===void 0?0:l.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new li(g,m,h,d);_.type=W,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],u=l[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new u(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function mc(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var hc=new rr,gc=new da(1,1),_c=new li,el=new ui,tl=new aa,nl=[],rl=[],il=new Float32Array(16),al=new Float32Array(9),ol=new Float32Array(4);function sl(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=nl[i];if(a===void 0&&(a=new Float32Array(i),nl[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function cl(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ll(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ul(e,t){let n=rl[t];n===void 0&&(n=new Int32Array(t),rl[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function dl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function fl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cl(n,t))return;e.uniform2fv(this.addr,t),ll(n,t)}}function pl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(cl(n,t))return;e.uniform3fv(this.addr,t),ll(n,t)}}function ml(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cl(n,t))return;e.uniform4fv(this.addr,t),ll(n,t)}}function hl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cl(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ll(n,t)}else{if(cl(n,r))return;ol.set(r),e.uniformMatrix2fv(this.addr,!1,ol),ll(n,r)}}function gl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cl(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ll(n,t)}else{if(cl(n,r))return;al.set(r),e.uniformMatrix3fv(this.addr,!1,al),ll(n,r)}}function _l(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cl(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ll(n,t)}else{if(cl(n,r))return;il.set(r),e.uniformMatrix4fv(this.addr,!1,il),ll(n,r)}}function eu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function tu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cl(n,t))return;e.uniform2iv(this.addr,t),ll(n,t)}}function nu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cl(n,t))return;e.uniform3iv(this.addr,t),ll(n,t)}}function ru(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cl(n,t))return;e.uniform4iv(this.addr,t),ll(n,t)}}function iu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function au(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cl(n,t))return;e.uniform2uiv(this.addr,t),ll(n,t)}}function ou(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cl(n,t))return;e.uniform3uiv(this.addr,t),ll(n,t)}}function su(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cl(n,t))return;e.uniform4uiv(this.addr,t),ll(n,t)}}function cu(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(gc.compareFunction=515,a=gc):a=hc,n.setTexture2D(t||a,i)}function lu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||el,i)}function uu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||tl,i)}function du(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||_c,i)}function fu(e){switch(e){case 5126:return dl;case 35664:return fl;case 35665:return pl;case 35666:return ml;case 35674:return hl;case 35675:return gl;case 35676:return _l;case 5124:case 35670:return eu;case 35667:case 35671:return tu;case 35668:case 35672:return nu;case 35669:case 35673:return ru;case 5125:return iu;case 36294:return au;case 36295:return ou;case 36296:return su;case 35678:case 36198:case 36298:case 36306:case 35682:return cu;case 35679:case 36299:case 36307:return lu;case 35680:case 36300:case 36308:case 36293:return uu;case 36289:case 36303:case 36311:case 36292:return du}}function pu(e,t){e.uniform1fv(this.addr,t)}function mu(e,t){let n=sl(t,this.size,2);e.uniform2fv(this.addr,n)}function hu(e,t){let n=sl(t,this.size,3);e.uniform3fv(this.addr,n)}function gu(e,t){let n=sl(t,this.size,4);e.uniform4fv(this.addr,n)}function _u(e,t){let n=sl(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ed(e,t){let n=sl(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function td(e,t){let n=sl(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function nd(e,t){e.uniform1iv(this.addr,t)}function rd(e,t){e.uniform2iv(this.addr,t)}function id(e,t){e.uniform3iv(this.addr,t)}function ad(e,t){e.uniform4iv(this.addr,t)}function od(e,t){e.uniform1uiv(this.addr,t)}function sd(e,t){e.uniform2uiv(this.addr,t)}function cd(e,t){e.uniform3uiv(this.addr,t)}function ld(e,t){e.uniform4uiv(this.addr,t)}function ud(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||hc,a[e])}function dd(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||el,a[e])}function fd(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||tl,a[e])}function pd(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||_c,a[e])}function md(e){switch(e){case 5126:return pu;case 35664:return mu;case 35665:return hu;case 35666:return gu;case 35674:return _u;case 35675:return ed;case 35676:return td;case 5124:case 35670:return nd;case 35667:case 35671:return rd;case 35668:case 35672:return id;case 35669:case 35673:return ad;case 5125:return od;case 36294:return sd;case 36295:return cd;case 36296:return ld;case 35678:case 36198:case 36298:case 36306:case 35682:return ud;case 35679:case 36299:case 36307:return dd;case 35680:case 36300:case 36308:case 36293:return fd;case 36289:case 36303:case 36311:case 36292:return pd}}var hd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=fu(t.type)}},gd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=md(t.type)}},_d=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ef=/(\w+)(\])?(\[|\.)?/g;function tf(e,t){e.seq.push(t),e.map[t.id]=t}function nf(e,t,n){let r=e.name,i=r.length;for(ef.lastIndex=0;;){let a=ef.exec(r),o=ef.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){tf(n,l===void 0?new hd(s,e,t):new gd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new _d(s),tf(n,e)),n=e}}}var rf=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);nf(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function af(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var of=37297,sf=0;function cf(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var lf=new b;function uf(e){N._getMatrix(lf,N.workingColorSpace,e);let t=`mat3( ${lf.elements.map(e=>e.toFixed(4))} )`;switch(N.getTransfer(e)){case cn:return[t,`LinearTransferOETF`];case en:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function df(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+cf(e.getShaderSource(t),r)}return i}function ff(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var pf=new S;function mf(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function hf(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function gf(e){return e!==``}function _f(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ep(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var tp=/^[ \t]*#include +<([\w\d./]+)>/gm;function np(e){return e.replace(tp,ip)}var rp=new Map;function ip(e,t){let n=X[t];if(n===void 0){let e=rp.get(t);if(e!==void 0)n=X[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return np(n)}var ap=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function op(e){return e.replace(ap,sp)}function sp(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function cp(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function lp(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function up(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function dp(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function fp(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function pp(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=lp(n),d=up(n),f=dp(n),p=fp(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(gf).join(`
`),h=mf(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(gf).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(gf).join(`
`)).length>0&&(v+=`
`)):(_=[cp(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(gf).join(`
`),v=[cp(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:ff(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,function(e,t){let n=uf(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(N.getLuminanceCoefficients(pf),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${pf.x.toFixed(4)}, ${pf.y.toFixed(4)}, ${pf.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(gf).join(`
`)),s=np(s),s=_f(s,n),s=ep(s,n),c=np(c),c=_f(c,n),c=ep(c,n),s=op(s),c=op(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=af(a,a.VERTEX_SHADER,b),C=af(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g)||``,r=a.getShaderInfoLog(S)||``,i=a.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=i.trim(),l=!0,u=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=df(a,S,`vertex`),n=df(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:_},fragmentShader:{log:c,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new rf(a,g),E=hf(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,of)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=sf++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var mp=0,hp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new gp(e),t.set(e,n)),n}},gp=class{constructor(e){this.id=mp++,this.code=e,this.usedTimes=0}};function _p(e,t,n,r,i,a,o){let s=new hn,c=new hp,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),t.gradientMap&&s.enable(22),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=po[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),P=_.isInstancedMesh===!0,F=_.isBatchedMesh===!0,ee=!!a.map,I=!!a.matcap,te=!!x,ne=!!a.aoMap,L=!!a.lightMap,R=!!a.bumpMap,z=!!a.normalMap,re=!!a.displacementMap,B=!!a.emissiveMap,V=!!a.metalnessMap,ie=!!a.roughnessMap,ae=a.anisotropy>0,oe=a.clearcoat>0,se=a.dispersion>0,ce=a.iridescence>0,le=a.sheen>0,H=a.transmission>0,U=ae&&!!a.anisotropyMap,ue=oe&&!!a.clearcoatMap,de=oe&&!!a.clearcoatNormalMap,fe=oe&&!!a.clearcoatRoughnessMap,W=ce&&!!a.iridescenceMap,G=ce&&!!a.iridescenceThicknessMap,K=le&&!!a.sheenColorMap,q=le&&!!a.sheenRoughnessMap,pe=!!a.specularMap,me=!!a.specularColorMap,he=!!a.specularIntensityMap,ge=H&&!!a.transmissionMap,J=H&&!!a.thicknessMap,_e=!!a.gradientMap,et=!!a.alphaMap,tt=a.alphaTest>0,nt=!!a.alphaHash,rt=!!a.extensions,at=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(at=e.toneMapping);let ot={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:F,batchingColor:F&&_._colorsTexture!==null,instancing:P,instancingColor:P&&_.instanceColor!==null,instancingMorph:P&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:it,alphaToCoverage:!!a.alphaToCoverage,map:ee,matcap:I,envMap:te,envMapMode:te&&x.mapping,envMapCubeUVHeight:S,aoMap:ne,lightMap:L,bumpMap:R,normalMap:z,displacementMap:f&&re,emissiveMap:B,normalMapObjectSpace:z&&a.normalMapType===1,normalMapTangentSpace:z&&a.normalMapType===0,metalnessMap:V,roughnessMap:ie,anisotropy:ae,anisotropyMap:U,clearcoat:oe,clearcoatMap:ue,clearcoatNormalMap:de,clearcoatRoughnessMap:fe,dispersion:se,iridescence:ce,iridescenceMap:W,iridescenceThicknessMap:G,sheen:le,sheenColorMap:K,sheenRoughnessMap:q,specularMap:pe,specularColorMap:me,specularIntensityMap:he,transmission:H,transmissionMap:ge,thicknessMap:J,gradientMap:_e,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:et,alphaTest:tt,alphaHash:nt,combine:a.combine,mapUv:ee&&h(a.map.channel),aoMapUv:ne&&h(a.aoMap.channel),lightMapUv:L&&h(a.lightMap.channel),bumpMapUv:R&&h(a.bumpMap.channel),normalMapUv:z&&h(a.normalMap.channel),displacementMapUv:re&&h(a.displacementMap.channel),emissiveMapUv:B&&h(a.emissiveMap.channel),metalnessMapUv:V&&h(a.metalnessMap.channel),roughnessMapUv:ie&&h(a.roughnessMap.channel),anisotropyMapUv:U&&h(a.anisotropyMap.channel),clearcoatMapUv:ue&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:de&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:fe&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:W&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:G&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:K&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:q&&h(a.sheenRoughnessMap.channel),specularMapUv:pe&&h(a.specularMap.channel),specularColorMapUv:me&&h(a.specularColorMap.channel),specularIntensityMapUv:he&&h(a.specularIntensityMap.channel),transmissionMapUv:ge&&h(a.transmissionMap.channel),thicknessMapUv:J&&h(a.thicknessMap.channel),alphaMapUv:et&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(z||ae),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(ee||et),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0&&a.wireframe===!1,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:at,decodeVideoTexture:ee&&a.map.isVideoTexture===!0&&N.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:B&&a.emissiveMap.isVideoTexture===!0&&N.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:rt&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(rt&&a.extensions.multiDraw===!0||F)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return ot.vertexUv1s=l.has(1),ot.vertexUv2s=l.has(2),ot.vertexUv3s=l.has(3),l.clear(),ot},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=po[t];n=gi.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new pp(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function em(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function tm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function nm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function rm(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||tm),r.length>1&&r.sort(t||nm),i.length>1&&i.sort(t||nm)}}}function im(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new rm,e.set(t,[i])):n>=r.length?(i=new rm,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function am(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new S,color:new V};break;case`SpotLight`:n={position:new S,direction:new S,color:new V,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new S,color:new V,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new S,skyColor:new V,groundColor:new V};break;case`RectAreaLight`:n={color:new V,position:new S,halfWidth:new S,halfHeight:new S}}return e[t.id]=n,n}}}function om(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new u};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new u,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var sm=0;function cm(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function lm(e){let t=new am,n=om(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new S);let i=new S,a=new pn,o=new pn;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(cm);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=sm++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function um(e){let t=new lm(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function dm(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new um(e),t.set(n,[a])):r>=i.length?(a=new um(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var fm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}
`,pm=`
uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;

#include <packing>

void main() {

	const float samples = float( VSM_SAMPLES );

	float mean = 0.0;
	float squared_mean = 0.0;

	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {

		float uvOffset = uvStart + i * uvStride;

		#ifdef HORIZONTAL_PASS

			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;

		#else

			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;

		#endif

	}

	mean = mean / samples;
	squared_mean = squared_mean / samples;

	float std_dev = sqrt( squared_mean - mean * mean );

	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );

}
`;function mm(e,t,n){let r=new ei,i=new u,a=new u,o=new ni,s=new ga({depthPacking:mn}),c=new _a,l={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new ta({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new u},radius:{value:4}},vertexShader:fm,fragmentShader:pm}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new ue;h.setAttribute(`position`,new G(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Y(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==3&&this.type===3,m=v===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],u=l.shadow;if(u===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(u.autoUpdate===!1&&u.needsUpdate===!1)continue;i.copy(u.mapSize);let h=u.getFrameExtents();if(i.multiply(h),a.copy(u.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(a.x=Math.floor(d/h.x),i.x=a.x*h.x,u.mapSize.x=a.x),i.y>d&&(a.y=Math.floor(d/h.y),i.y=a.y*h.y,u.mapSize.y=a.y)),u.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:J,magFilter:J};u.map!==null&&u.map.dispose(),u.map=new ci(i.x,i.y,e),u.map.texture.name=l.name+`.shadowMap`,u.camera.updateProjectionMatrix()}e.setRenderTarget(u.map),e.clear();let g=u.getViewportCount();for(let e=0;e<g;e++){let t=u.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),u.updateMatrices(l,e),r=u.getFrustum(),x(n,s,u.camera,l,this.type)}u.isPointLightShadow!==!0&&this.type===3&&y(u,s),u.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,u)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new ci(i.x,i.y)),p.uniforms.shadow_pass.value=n.map.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=b(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var hm={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function gm(e,t){let n=new function(){let t=!1,n=new ni,r=null,i=new ni(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?L(e.DEPTH_TEST):R(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=hm[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?L(e.STENCIL_TEST):R(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new V(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let M=null,N={},P=e.getParameter(e.SCISSOR_BOX),F=e.getParameter(e.VIEWPORT),ee=new ni().fromArray(P),I=new ni().fromArray(F);function te(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ne={};ne[e.TEXTURE_2D]=te(e.TEXTURE_2D,e.TEXTURE_2D,1),ne[e.TEXTURE_CUBE_MAP]=te(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[e.TEXTURE_2D_ARRAY]=te(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ne[e.TEXTURE_3D]=te(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),L(e.DEPTH_TEST),r.setFunc(3),ie(!1),ae(1),L(e.CULL_FACE),B(0);function L(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function R(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let z={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};z[103]=e.MIN,z[104]=e.MAX;let re={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function B(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(R(e.BLEND),f=!1);else if(f===!1&&(L(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:console.error(`THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:console.error(`THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(z[n],z[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(re[r],re[i],re[o],re[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function ie(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function ae(t){t===0?R(e.CULL_FACE):(L(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function oe(t,n,r){t?(L(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):R(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:L,disable:R,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:B,setMaterial:function(t,a){t.side===2?R(e.CULL_FACE):L(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ie(o),t.blending===1&&t.transparent===!1?B(0):B(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),oe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?L(e.SAMPLE_ALPHA_TO_COVERAGE):R(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ie,setCullFace:ae,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:oe,setScissorTest:function(t){t?L(e.SCISSOR_TEST):R(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+O-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ne[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){ee.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ee.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},M=null,N={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new V(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,ee.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function _m(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new u,d=new WeakMap,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):nt(`canvas`)}function g(e,t,n){let r=1,i=ue(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(t){e.generateMipmap(t)}function y(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function b(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(s=e.R11F_G11F_B10F)),r===e.RGBA){let t=o?cn:N.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function x(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function S(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&d.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function k(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function A(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{ne(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let j={[gt]:e.REPEAT,[R]:e.CLAMP_TO_EDGE,[st]:e.MIRRORED_REPEAT},M={[J]:e.NEAREST,[ae]:e.NEAREST_MIPMAP_NEAREST,[me]:e.NEAREST_MIPMAP_LINEAR,[dt]:e.LINEAR,[U]:e.LINEAR_MIPMAP_NEAREST,[tn]:e.LINEAR_MIPMAP_LINEAR},P={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function F(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,j[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,j[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,j[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,M[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,M[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,P[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ee(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=k(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function I(e,t,n){return Math.floor(Math.floor(e/n)/t)}function te(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=I(n.start,r.width,4),c=I(t.start,r.width,4);n.start<=i+1&&a===c&&I(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=e.getParameter(e.UNPACK_ROW_LENGTH),l=e.getParameter(e.UNPACK_SKIP_PIXELS),u=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;e.pixelStorei(e.UNPACK_SKIP_PIXELS,u),e.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,c),e.pixelStorei(e.UNPACK_SKIP_PIXELS,l),e.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ne(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ee(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=N.getPrimaries(N.workingColorSpace),r=o.colorSpace===``?null:N.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=g(o.image,!1,i.maxTextureSize);p=H(o,p);let m=a.convert(o.format,o.colorSpace),h=a.convert(o.type),y=b(o.internalFormat,m,h,o.colorSpace,o.isVideoTexture);F(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=S(o,p);if(o.isDepthTexture)y=x(o.format===re,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,y,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,y,p.width,p.height,0,m,h,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,h,C.data):n.texImage2D(e.TEXTURE_2D,t,y,C.width,C.height,0,m,h,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,y,p.width,p.height),D&&te(o,p,m,h)):n.texImage2D(e.TEXTURE_2D,0,y,p.width,p.height,0,m,h,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,y,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=co(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,y,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,h,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,y,C.width,C.height,p.depth,0,m,h,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,h,C.data):n.texImage2D(e.TEXTURE_2D,t,y,C.width,C.height,0,m,h,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,y,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,y,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=co(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,h,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,y,p.width,p.height,p.depth,0,m,h,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,y,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)):n.texImage3D(e.TEXTURE_3D,0,y,p.width,p.height,p.depth,0,m,h,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,y,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,y,t,r,0,m,h,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=ue(w[0]);n.texStorage2D(e.TEXTURE_2D,O,y,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,h,C):n.texImage2D(e.TEXTURE_2D,t,y,m,h,C);o.generateMipmaps=!1}else if(T){if(E){let t=ue(p);n.texStorage2D(e.TEXTURE_2D,O,y,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,h,p)}else n.texImage2D(e.TEXTURE_2D,0,y,m,h,p);_(o)&&v(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function L(t,o,s){if(o.image.length!==6)return;let c=ee(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=N.getPrimaries(N.workingColorSpace),r=o.colorSpace===``?null:N.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=H(o,m[e]);let h=m[0],y=a.convert(o.format,o.colorSpace),x=a.convert(o.type),C=b(o.internalFormat,y,x,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=S(o,h),O;if(F(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,y,x,i.data):y===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=ue(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,y,x,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,y,x,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,y,x,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,y,x,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,y,x,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,y,x,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,y,x,i.image[t])}}}_(o)&&v(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function z(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ce(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function B(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=x(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=ce(n);le(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,c,l,o.colorSpace),d=ce(n);r&&le(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):le(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function V(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),A(i.depthTexture,0);let o=a.__webglTexture,c=ce(i);if(i.depthTexture.format===1026)le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function ie(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);let e=t.texture.mipmaps;e&&e.length>0?V(i.__webglFramebuffer[0],t):V(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),B(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),B(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}let oe=[],se=[];function ce(e){return Math.min(i.maxSamples,e.samples)}function le(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function H(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(N.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function ue(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=O;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),O+=1,e},this.resetTextureUnits=function(){O=0},this.setTexture2D=A,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ne(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ne(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?L(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&z(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ie(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,w);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&le(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=b(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=ce(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),B(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),F(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)z(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else z(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);_(i)&&v(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),F(c,a),z(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),_(a)&&v(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),F(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)z(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else z(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);_(i)&&v(r),n.unbindTexture()}t.depthBuffer&&ie(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(_(a)){let t=y(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),v(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(le(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(oe.length=0,se.length=0,oe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(oe.push(l),se.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,se)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,oe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ie,this.setupFrameBufferTexture=z,this.useMultisampledRTT=le}function eh(e,t){return{convert:function(n,r=``){let i,a=N.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var th=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,nh=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,rh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new fa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ta({vertexShader:th,fragmentShader:nh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Y(new pa(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ih=class extends F{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,d=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,g=new rh,_={},v=t.getContextAttributes(),y=null,b=null,x=[],C=[],w=new u,T=null,E=new ar;E.viewport=new ni;let D=new ar;D.viewport=new ni;let O=[E,D],A=new no,j=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new ca,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new ca,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new ca,x[e]=t),t.getHandSpace()};function P(e){let t=C.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function F(){r.removeEventListener(`select`,P),r.removeEventListener(`selectstart`,P),r.removeEventListener(`selectend`,P),r.removeEventListener(`squeeze`,P),r.removeEventListener(`squeezestart`,P),r.removeEventListener(`squeezeend`,P),r.removeEventListener(`end`,F),r.removeEventListener(`inputsourceschange`,ee);for(let e=0;e<x.length;e++){let t=C[e];t!==null&&(C[e]=null,x[e].disconnect(t))}j=null,N=null,g.reset();for(let e in _)delete _[e];e.setRenderTarget(y),p=null,f=null,d=null,r=null,b=null,V.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(w.width,w.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&h&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,P),r.addEventListener(`selectstart`,P),r.addEventListener(`selectend`,P),r.addEventListener(`squeeze`,P),r.addEventListener(`squeezestart`,P),r.addEventListener(`squeezeend`,P),r.addEventListener(`end`,F),r.addEventListener(`inputsourceschange`,ee),v.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(w),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;v.depth&&(o=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=v.stencil?re:ne,a=v.stencil?K:ot);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),b=new ci(f.textureWidth,f.textureHeight,{format:M,type:sn,depthTexture:new da(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new ci(p.framebufferWidth,p.framebufferHeight,{format:M,type:sn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),V.setContext(r),V.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ee(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=C.indexOf(n);r>=0&&(C[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=C.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=C.length){C.push(n),r=e;break}else if(C[e]===null){C[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}let I=new S,te=new S;function L(e,t,n){I.setFromMatrixPosition(t.matrixWorld),te.setFromMatrixPosition(n.matrixWorld);let r=I.distanceTo(te),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function R(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;g.texture!==null&&(g.depthNear>0&&(t=g.depthNear),g.depthFar>0&&(n=g.depthFar)),A.near=D.near=E.near=t,A.far=D.far=E.far=n,(j!==A.near||N!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),j=A.near,N=A.far),A.layers.mask=e.layers.mask|6,E.layers.mask=A.layers.mask&3,D.layers.mask=A.layers.mask&5;let i=e.parent,a=A.cameras;R(A,i);for(let e=0;e<a.length;e++)R(a[e],i);a.length===2?L(A,E,D):A.projectionMatrix.copy(E.projectionMatrix),z(e,A,i)};function z(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=k*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(A)},this.getCameraTexture=function(e){return _[e]};let B=null,V=new uo;V.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==A.cameras.length&&(A.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=O[n];o===void 0&&(o=new ar,o.layers.enable(n),o.viewport=new ni,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(A.matrix.copy(o.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),i===!0&&A.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&g.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=_[n];e||(e=new fa,_[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=C[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}B&&B(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){B=e},this.dispose=function(){}}},ah=new se,oh=new pn;function sh(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,ah.copy(o),ah.x*=-1,ah.y*=-1,ah.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(ah.y*=-1,ah.z*=-1),e.envMapRotation.value.setFromMatrix4(oh.makeRotationFromEuler(ah)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,hi(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ch(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var lh=class{constructor(e={}){let{canvas:t=w(),context:r=null,depth:i=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(r!==null){if(typeof WebGLRenderingContext<`u`&&r instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=r.getContextAttributes().alpha}else p=o;let m=new Uint32Array(4),h=new Int32Array(4),g=null,_=null,v=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,x=!1;this._outputColorSpace=ut;let C=0,T=0,E=null,D=-1,O=null,k=new ni,A=new ni,j=null,M=new V(0),P=0,F=t.width,ee=t.height,I=1,te=null,ne=null,L=new ni(0,0,F,ee),R=new ni(0,0,F,ee),z=!1,re=new ei,B=!1,ie=!1,ae=new pn,oe=new S,se=new ni,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},le=!1;function H(){return E===null?I:1}let U=r;function ue(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:i,stencil:a,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r180`),t.addEventListener(`webglcontextlost`,en,!1),t.addEventListener(`webglcontextrestored`,nn,!1),t.addEventListener(`webglcontextcreationerror`,rn,!1),U===null){let t=`webgl2`;if((U=ue(t,e))===null)throw ue(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let de,fe,W,G,K,q,pe,me,he,ge,J,_e,tt,nt,rt,at,ot,st,ct,dt,ft,pt,mt,ht;function gt(){de=new lc(U),de.init(),pt=new eh(U,de),fe=new ns(U,de,e,pt),W=new gm(U,de),fe.reversedDepthBuffer&&f&&W.buffers.depth.setReversed(!0),G=new fc(U),K=new em,q=new _m(U,de,W,K,fe,pt,G),pe=new is(b),me=new cc(b),he=new fo(U),mt=new es(U,he),ge=new uc(U,he,G,mt),J=new mc(U,ge,he,G),ct=new pc(U,fe,q),at=new rs(K),_e=new _p(b,pe,me,de,fe,mt,at),tt=new sh(b,K),nt=new im,rt=new dm(de),st=new _o(b,pe,me,W,J,p,c),ot=new mm(b,J,fe),ht=new ch(U,G,fe,W),dt=new ts(U,de,G),ft=new dc(U,de,G),G.programs=_e.programs,b.capabilities=fe,b.extensions=de,b.properties=K,b.renderLists=nt,b.shadowMap=ot,b.state=W,b.info=G}gt();let _t=new ih(b,U);this.xr=_t,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let e=de.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=de.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return I},this.setPixelRatio=function(e){e!==void 0&&(I=e,this.setSize(F,ee,!1))},this.getSize=function(e){return e.set(F,ee)},this.setSize=function(e,n,r=!0){_t.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(F=e,ee=n,t.width=Math.floor(e*I),t.height=Math.floor(n*I),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(F*I,ee*I).floor()},this.setDrawingBufferSize=function(e,n,r){F=e,ee=n,I=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(k)},this.getViewport=function(e){return e.copy(L)},this.setViewport=function(e,t,n,r){e.isVector4?L.set(e.x,e.y,e.z,e.w):L.set(e,t,n,r),W.viewport(k.copy(L).multiplyScalar(I).round())},this.getScissor=function(e){return e.copy(R)},this.setScissor=function(e,t,n,r){e.isVector4?R.set(e.x,e.y,e.z,e.w):R.set(e,t,n,r),W.scissor(A.copy(R).multiplyScalar(I).round())},this.getScissorTest=function(){return z},this.setScissorTest=function(e){W.setScissorTest(z=e)},this.setOpaqueSort=function(e){te=e},this.setTransparentSort=function(e){ne=e},this.getClearColor=function(e){return e.copy(st.getClearColor())},this.setClearColor=function(){st.setClearColor(...arguments)},this.getClearAlpha=function(){return st.getClearAlpha()},this.setClearAlpha=function(){st.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(E!==null){let t=E.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=E.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=st.getClearColor(),r=st.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(m[0]=i,m[1]=a,m[2]=o,m[3]=r,U.clearBufferuiv(U.COLOR,0,m)):(h[0]=i,h[1]=a,h[2]=o,h[3]=r,U.clearBufferiv(U.COLOR,0,h))}else r|=U.COLOR_BUFFER_BIT}t&&(r|=U.DEPTH_BUFFER_BIT),n&&(r|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),U.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,en,!1),t.removeEventListener(`webglcontextrestored`,nn,!1),t.removeEventListener(`webglcontextcreationerror`,rn,!1),st.dispose(),nt.dispose(),rt.dispose(),K.dispose(),pe.dispose(),me.dispose(),J.dispose(),mt.dispose(),ht.dispose(),_e.dispose(),_t.dispose(),_t.removeEventListener(`sessionstart`,ln),_t.removeEventListener(`sessionend`,dn),fn.stop()};function en(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),x=!0}function nn(){console.log(`THREE.WebGLRenderer: Context Restored.`),x=!1;let e=G.autoReset,t=ot.enabled,n=ot.autoUpdate,r=ot.needsUpdate,i=ot.type;gt(),G.autoReset=e,ot.enabled=t,ot.autoUpdate=n,ot.needsUpdate=r,ot.type=i}function rn(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function an(e){let t=e.target;t.removeEventListener(`dispose`,an),function(e){(function(e){let t=K.get(e).programs;t!==void 0&&(t.forEach(function(e){_e.releaseProgram(e)}),e.isShaderMaterial&&_e.releaseShaderCache(e))})(e),K.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ce);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=rr(e,t,n,r,i);W.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ge.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;mt.setup(i,r,s,n,c);let h,g=dt;if(c!==null&&(h=he.get(c),(g=ft).setIndex(h)),i.isMesh)r.wireframe===!0?(W.setLineWidth(r.wireframeLinewidth*H()),g.setMode(U.LINES)):g.setMode(U.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),W.setLineWidth(e*H()),i.isLineSegments?g.setMode(U.LINES):i.isLineLoop?g.setMode(U.LINE_LOOP):g.setMode(U.LINE_STRIP)}else i.isPoints?g.setMode(U.POINTS):i.isSprite&&g.setMode(U.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)et(`THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(de.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?he.get(c).bytesPerElement:1,o=K.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(U,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function on(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,tr(e,t,n),e.side=0,e.needsUpdate=!0,tr(e,t,n),e.side=2):tr(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),_=rt.get(n),_.init(t),y.push(_),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(_.pushLight(e),e.castShadow&&_.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(_.pushLight(e),e.castShadow&&_.pushShadow(e))}),_.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];on(a,n,e),r.add(a)}else on(t,n,e),r.add(t)}}),_=y.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){K.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}de.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let cn=null;function ln(){fn.stop()}function dn(){fn.start()}let fn=new uo;fn.setAnimationLoop(function(e){cn&&cn(e)}),typeof self<`u`&&fn.setContext(self),this.setAnimationLoop=function(e){cn=e,_t.setAnimationLoop(e),e===null?fn.stop():fn.start()},_t.addEventListener(`sessionstart`,ln),_t.addEventListener(`sessionend`,dn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(x===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),_t.enabled===!0&&_t.isPresenting===!0&&(_t.cameraAutoUpdate===!0&&_t.updateCamera(t),t=_t.getCamera()),e.isScene===!0&&e.onBeforeRender(b,e,t,E),_=rt.get(e,y.length),_.init(t),y.push(_),ae.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),re.setFromProjectionMatrix(ae,un,t.reversedDepth),ie=this.localClippingEnabled,B=at.init(this.clippingPlanes,ie),g=nt.get(e,v.length),g.init(),v.push(g),_t.enabled===!0&&_t.isPresenting===!0){let e=b.xr.getDepthSensingMesh();e!==null&&mn(e,t,-1/0,b.sortObjects)}mn(e,t,0,b.sortObjects),g.finish(),b.sortObjects===!0&&g.sort(te,ne),(le=_t.enabled===!1||_t.isPresenting===!1||_t.hasDepthSensing()===!1)&&st.addToRenderList(g,e),this.info.render.frame++,B===!0&&at.beginShadows();let n=_.state.shadowsArray;ot.render(n,e,t),B===!0&&at.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=g.opaque,i=g.transmissive;if(_.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)gn(r,i,e,n[t]);le&&st.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];hn(g,e,r,r.viewport)}}else i.length>0&&gn(r,i,e,t),le&&st.render(e),hn(g,e,t);E!==null&&T===0&&(q.updateMultisampleRenderTarget(E),q.updateRenderTargetMipmap(E)),e.isScene===!0&&e.onAfterRender(b,e,t),mt.resetDefaultState(),D=-1,O=null,y.pop(),y.length>0?(_=y[y.length-1],B===!0&&at.setGlobalState(b.clippingPlanes,_.state.camera)):_=null,v.pop(),g=v.length>0?v[v.length-1]:null};function mn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)_.pushLight(e),e.castShadow&&_.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||re.intersectsSprite(e)){r&&se.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ae);let t=J.update(e),i=e.material;i.visible&&g.push(e,t,i,n,se.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||re.intersectsObject(e))){let t=J.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),se.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),se.copy(e.boundingSphere.center)),se.applyMatrix4(e.matrixWorld).applyMatrix4(ae)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&g.push(e,t,s,n,se.z,o)}}else i.visible&&g.push(e,t,i,n,se.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)mn(i[e],t,n,r)}function hn(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;_.setupLightsView(n),B===!0&&at.setGlobalState(b.clippingPlanes,n),r&&W.viewport(k.copy(r)),i.length>0&&_n(i,t,n),a.length>0&&_n(a,t,n),o.length>0&&_n(o,t,n),W.buffers.depth.setTest(!0),W.buffers.depth.setMask(!0),W.buffers.color.setMask(!0),W.setPolygonOffset(!1)}function gn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;_.state.transmissionRenderTarget[r.id]===void 0&&(_.state.transmissionRenderTarget[r.id]=new ci(1,1,{generateMipmaps:!0,type:de.has(`EXT_color_buffer_half_float`)||de.has(`EXT_color_buffer_float`)?lt:sn,minFilter:tn,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:N.workingColorSpace}));let i=_.state.transmissionRenderTarget[r.id],o=r.viewport||k;i.setSize(o.z*b.transmissionResolutionScale,o.w*b.transmissionResolutionScale);let s=b.getRenderTarget(),c=b.getActiveCubeFace(),l=b.getActiveMipmapLevel();b.setRenderTarget(i),b.getClearColor(M),(P=b.getClearAlpha())<1&&b.setClearColor(0xffffff,.5),b.clear(),le&&st.render(n);let u=b.toneMapping;b.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),_.setupLightsView(r),B===!0&&at.setGlobalState(b.clippingPlanes,r),_n(e,n,r),q.updateMultisampleRenderTarget(i),q.updateRenderTargetMipmap(i),de.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,er(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(q.updateMultisampleRenderTarget(i),q.updateRenderTargetMipmap(i))}b.setRenderTarget(s,c,l),b.setClearColor(M,P),d!==void 0&&(r.viewport=d),b.toneMapping=u}function _n(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=a.group,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&er(o,t,n,s,l,c)}}function er(e,t,n,r,i,a){e.onBeforeRender(b,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(b,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,b.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,b.renderBufferDirect(n,t,r,i,e,a),i.side=2):b.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(b,t,n,r,i,a)}function tr(e,t,n){t.isScene!==!0&&(t=ce);let r=K.get(e),i=_.state.lights,a=_.state.shadowsArray,o=i.state.version,s=_e.getParameters(e,i.state,a,t,n),c=_e.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?me:pe).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,an),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return Y(e,s),u}else s.uniforms=_e.getUniforms(e),e.onBeforeCompile(s,b),u=_e.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=at.uniform),Y(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function nr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=rf.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Y(e,t){let n=K.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function rr(e,t,n,r,i){t.isScene!==!0&&(t=ce),q.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=E===null?b.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:it,c=(r.isMeshStandardMaterial?me:pe).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(m=b.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,g=h===void 0?0:h.length,v=K.get(r),y=_.state.lights;if(B===!0&&(ie===!0||e!==O)){let t=e===O&&r.id===D;at.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==at.numPlanes||v.numIntersection!==at.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==g&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=tr(r,t,i));let C=!1,w=!1,T=!1,k=S.getUniforms(),A=v.uniforms;if(W.useProgram(S.program)&&(T=w=C=!0),r.id!==D&&(D=r.id,w=!0),C||O!==e){W.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(U,`projectionMatrix`,e.projectionMatrix),k.setValue(U,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(U,oe.setFromMatrixPosition(e.matrixWorld)),fe.logarithmicDepthBuffer&&k.setValue(U,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(U,`isOrthographic`,e.isOrthographicCamera===!0),O!==e&&(O=e,T=w=!0)}if(i.isSkinnedMesh){k.setOptional(U,i,`bindMatrix`),k.setOptional(U,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(U,`boneTexture`,e.boneTexture,q))}i.isBatchedMesh&&(k.setOptional(U,i,`batchingTexture`),k.setValue(U,`batchingTexture`,i._matricesTexture,q),k.setOptional(U,i,`batchingIdTexture`),k.setValue(U,`batchingIdTexture`,i._indirectTexture,q),k.setOptional(U,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(U,`batchingColorTexture`,i._colorsTexture,q));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&ct.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(U,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),w&&(k.setValue(U,`toneMappingExposure`,b.toneMappingExposure),v.needsLights&&ir(A,T),a&&r.fog===!0&&tt.refreshFogUniforms(A,a),tt.refreshMaterialUniforms(A,r,I,ee,_.state.transmissionRenderTarget[e.id]),rf.upload(U,nr(v),A,q)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(rf.upload(U,nr(v),A,q),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(U,`center`,i.center),k.setValue(U,`modelViewMatrix`,i.modelViewMatrix),k.setValue(U,`normalMatrix`,i.normalMatrix),k.setValue(U,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ht.update(n,S),ht.bind(n,S)}}return S}function ir(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(e,t,n){let r=K.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),K.get(e.texture).__webglTexture=t,K.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=K.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let ar=U.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){E=e,C=t,T=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=K.get(e);if(s.__useDefaultFramebuffer!==void 0)W.bindFramebuffer(U.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)q.setupRenderTarget(e);else if(s.__hasExternalTextures)q.rebindTextures(e,K.get(e.texture).__webglTexture,K.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&K.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);q.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=K.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&q.useMultisampledRTT(e)===!1?K.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,k.copy(e.viewport),A.copy(e.scissor),j=e.scissorTest}else k.copy(L).multiplyScalar(I).floor(),A.copy(R).multiplyScalar(I).floor(),j=z;if(n!==0&&(i=ar),W.bindFramebuffer(U.FRAMEBUFFER,i)&&r&&W.drawBuffers(e,i),W.viewport(k),W.scissor(A),W.setScissorTest(j),a){let r=K.get(e.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=t;for(let t=0;t<e.textures.length;t++){let i=K.get(e.textures[t]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=K.get(e.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,t.__webglTexture,n)}D=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=K.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){W.bindFramebuffer(U.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(!fe.textureFormatReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!fe.textureTypeReadable(l)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&(e.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+s),U.readPixels(t,n,r,i,pt.convert(c),pt.convert(l),a))}finally{let e=E===null?null:K.get(E).__webglFramebuffer;W.bindFramebuffer(U.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,r,i,a,o,s,c=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let l=K.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&s!==void 0&&(l=l[s]),l){if(t>=0&&t<=e.width-i&&r>=0&&r<=e.height-a){W.bindFramebuffer(U.FRAMEBUFFER,l);let s=e.textures[c],u=s.format,d=s.type;if(!fe.textureFormatReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!fe.textureTypeReadable(d))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,f),U.bufferData(U.PIXEL_PACK_BUFFER,o.byteLength,U.STREAM_READ),e.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+c),U.readPixels(t,r,i,a,pt.convert(u),pt.convert(d),0);let p=E===null?null:K.get(E).__webglFramebuffer;W.bindFramebuffer(U.FRAMEBUFFER,p);let m=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await n(U,m,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,f),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,o),U.deleteBuffer(f),U.deleteSync(m),o}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;q.setTexture2D(e,0),U.copyTexSubImage2D(U.TEXTURE_2D,n,0,0,o,s,i,a),W.unbindTexture()};let or=U.createFramebuffer(),sr=U.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){a===null&&(i===0?a=0:(et(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=pt.convert(t.format),_=pt.convert(t.type),v;t.isData3DTexture?(q.setTexture3D(t,0),v=U.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(q.setTexture2DArray(t,0),v=U.TEXTURE_2D_ARRAY):(q.setTexture2D(t,0),v=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,t.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,t.unpackAlignment);let y=U.getParameter(U.UNPACK_ROW_LENGTH),b=U.getParameter(U.UNPACK_IMAGE_HEIGHT),x=U.getParameter(U.UNPACK_SKIP_PIXELS),S=U.getParameter(U.UNPACK_SKIP_ROWS),C=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,h.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,h.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,l),U.pixelStorei(U.UNPACK_SKIP_ROWS,u),U.pixelStorei(U.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=K.get(e),r=K.get(t),h=K.get(n.__renderTarget),g=K.get(r.__renderTarget);W.bindFramebuffer(U.READ_FRAMEBUFFER,h.__webglFramebuffer),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,K.get(e).__webglTexture,i,d+n),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,K.get(t).__webglTexture,a,m+n)),U.blitFramebuffer(l,u,o,s,f,p,o,s,U.DEPTH_BUFFER_BIT,U.NEAREST);W.bindFramebuffer(U.READ_FRAMEBUFFER,null),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||K.has(e)){let n=K.get(e),r=K.get(t);W.bindFramebuffer(U.READ_FRAMEBUFFER,or),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,sr);for(let e=0;e<c;e++)w?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,n.__webglTexture,i),T?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,r.__webglTexture,a),i===0?T?U.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):U.copyTexSubImage2D(v,a,f,p,l,u,o,s):U.blitFramebuffer(l,u,o,s,f,p,o,s,U.COLOR_BUFFER_BIT,U.NEAREST);W.bindFramebuffer(U.READ_FRAMEBUFFER,null),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?U.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?U.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):U.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):U.texSubImage2D(U.TEXTURE_2D,a,f,p,o,s,g,_,h);U.pixelStorei(U.UNPACK_ROW_LENGTH,y),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,b),U.pixelStorei(U.UNPACK_SKIP_PIXELS,x),U.pixelStorei(U.UNPACK_SKIP_ROWS,S),U.pixelStorei(U.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&U.generateMipmap(v),W.unbindTexture()},this.initRenderTarget=function(e){K.get(e).__webglFramebuffer===void 0&&q.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?q.setTextureCube(e,0):e.isData3DTexture?q.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?q.setTexture2DArray(e,0):q.setTexture2D(e,0),W.unbindTexture()},this.resetState=function(){C=0,T=0,E=null,W.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=N._getDrawingBufferColorSpace(e),t.unpackColorSpace=N._getUnpackColorSpace()}},uh=[0,0,0],dh=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],fh=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],ph=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],mh=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],hh=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],gh=e=>Math.hypot(...e);function _h(e){let t=gh(e);if(!Number.isFinite(t)||!t)throw RangeError(`Invalid camera direction`);let n=ph(e,1/t);if(n[0]===0&&n[2]===0){let e=[0,n[1],-1e-4];n=ph(e,1/gh(e))}let r=hh(n,[0,1,0]),i=ph(r,1/gh(r));return{forward:n,right:i,up:hh(i,n)}}var eg=(e,t,n)=>Math.max(t,Math.min(n,e));function tg(e){if(e.length!==3||!e.every(Number.isFinite))throw RangeError(`Invalid physics vector`);return[e[0],e[1],e[2]]}var ng=e=>[-e[0],-e[1],-e[2],e[3]];function rg(e,t){let n=[e[0],e[1],e[2]],r=ph(hh(n,t),2);return dh(t,dh(ph(r,e[3]),hh(n,r)))}function ig(e,t,n){let{min:r,max:i,dimensions:a,values:o,regions:s}=e,c=a[0]*a[1]*a[2];if(o.length!==c*3||s&&s.length!==c||a.some((e,t)=>!Number.isSafeInteger(e)||e<2||!(i[t]>r[t])))throw RangeError(`Invalid vector grid`);let l=tg(t).map((e,t)=>eg((e-r[t])/(i[t]-r[t]),0,1)*(a[t]-1)),[u,d,f]=l.map(Math.floor),[p,m,h]=l.map((e,t)=>e-[u,d,f][t]);s&&n===void 0&&(n=s[Math.round(l[0])+a[0]*(Math.round(l[1])+a[1]*Math.round(l[2]))]);let g=0,_=0,v=0,y=0;for(let e=0;e<8;e++){let t=e&1,r=e>>1&1,i=e>>2,c=(t?p:1-p)*(r?m:1-m)*(i?h:1-h);if(!c)continue;let l=u+t+a[0]*(d+r+a[1]*(f+i));s&&n!==s[l]||(y+=c,g+=o[l*3]*c,_+=o[l*3+1]*c,v+=o[l*3+2]*c)}return y?[g/y,_/y,v/y]:[...uh]}function ag(e){let{lights:t=[],blockers:n=[],bounds:r,cloud:i,probes:a}=e,o=e=>Number.isFinite(e)&&e>0,s=e=>Number.isFinite(e)&&e>=0&&e<=1;if(t.length>256||n.length>16)throw RangeError(`Lighting budget exceeded`);for(let e of t){if(tg(e.color).some(e=>e<0)||!o(e.radius))throw RangeError(`Invalid light`);tg(e.position)}if(r){if(!o(r.radius))throw RangeError(`Invalid light bounds`);tg(r.center)}for(let e of n){let t=tg(e.max);if(tg(e.min).some((e,n)=>e>=t[n])||!s(e.transmission??0))throw RangeError(`Invalid light blocker`)}if(i&&(tg(i.center),!o(i.radius)||!s(i.opacity)||Math.abs(gh(tg(i.normal))-1)>1e-6))throw RangeError(`Invalid cloud projection`);a&&ig(a.grid,a.anchor,a.region)}function og(e,t){let n=new Float32Array(3072),r=new fr(n,256,3,M,W),i=()=>{r.dispose(),e.removeEventListener(`dispose`,i)};e.addEventListener(`dispose`,i);let a={lightTable:{value:r},lightCount:{value:0},blockCount:{value:0},cloudSphere:{value:[0,0,0,1]},cloudAxis:{value:[0,1,0,0]},localProbe:{value:[0,0,0]}},o=({lights:e=[],bounds:t,blockers:i=[],probes:o,cloud:s})=>{let c=0;for(let r of e)t&&gh(fh(r.position,t.center))>r.radius+t.radius||(n.set(r.position,c*4),n[c*4+3]=r.radius,n.set(r.color,1024+c*4),c++);for(let e=0;e<i.length;e++){let t=i[e];n.set(t.min,2048+e*8),n[2051+e*8]=t.transmission??0,n.set(t.max,2052+e*8)}a.lightCount.value=c,a.blockCount.value=i.length,a.cloudSphere.value=s?[...s.center,s.radius]:[0,0,0,1],a.cloudAxis.value=s?[...s.normal,s.opacity]:[0,1,0,0],a.localProbe.value=o?ig(o.grid,o.anchor,o.region):[0,0,0],(c||i.length)&&(r.needsUpdate=!0)};return o(t),{uniforms:a,update:o}}var sg=`
uniform highp sampler2D lightTable;
uniform int lightCount,blockCount;
uniform vec4 cloudSphere,cloudAxis;
uniform vec3 localProbe;
varying vec3 litWorld;
float transmissionAlong(vec3 delta){
if(blockCount==0)return 1.;
vec3 safeDelta=mix(delta,vec3(1.e-10),lessThan(abs(delta),vec3(1.e-10)));
float value=1.;
for(int j=0;j<blockCount;j++){
vec4 lo=texelFetch(lightTable,ivec2(2*j,2),0);
vec3 hi=texelFetch(lightTable,ivec2(2*j+1,2),0).xyz;
vec3 a=(lo.xyz-litWorld)/safeDelta,b=(hi-litWorld)/safeDelta;
vec3 entry=min(a,b),exitT=max(a,b);
if(max(.000001,max(entry.x,max(entry.y,entry.z)))<min(1.,min(exitT.x,min(exitT.y,exitT.z))))value*=lo.w;
}
return value;
}
vec3 localLighting(vec3 n){
vec3 sum=localProbe;
for(int i=0;i<lightCount;i++){
vec4 light=texelFetch(lightTable,ivec2(i,0),0);
vec3 delta=light.xyz-litWorld;
float d=length(delta);
if(d>=light.w||d<.000001)continue;
float a=1.-d/light.w;
sum+=texelFetch(lightTable,ivec2(i,1),0).rgb*(a*a*max(0.,dot(n,delta)/d)*transmissionAlong(delta));
}
return sum;
}
`,cg=`
vec3 shadowDelta=litWorld-cloudSphere.xyz;
float radial=length(shadowDelta-dot(shadowDelta,cloudAxis.xyz)*cloudAxis.xyz);
float visibility=1.-cloudAxis.w*(1.-smoothstep(0.,cloudSphere.w,radial));
reflectedLight.directDiffuse*=visibility;
reflectedLight.directSpecular*=visibility;
reflectedLight.indirectDiffuse+=localLighting(inverseTransformDirection(normal,viewMatrix))*diffuseColor.rgb;
`,lg=new WeakMap,ug={solid:`1.0`,stripes:`step(0.5, fract(vMavUv.x * F + P))`,checker:`mod(floor(vMavUv.x * F + P) + floor(vMavUv.y * F), 2.0)`,pulse:`(0.5 + 0.5 * sin(P))`};function dg(e){return(e.lighting?`lit:`:``)+e.layers.map(e=>e.op+`-`+(e.pattern??`solid`)).join(`,`)}function fg(e){if(e.lighting&&ag(e.lighting),e.opacity!==void 0&&(!Number.isFinite(e.opacity)||e.opacity<0||e.opacity>1))throw RangeError(`Invalid material opacity`);if(!Array.isArray(e.layers)||e.layers.length>16)throw RangeError(`Expected at most 16 material layers`);if(e.texture&&!lg.has(e.texture))throw Error(`Invalid or disposed material texture`);for(let t of e.layers)if(![`mix`,`multiply`,`add`].includes(t.op)||!Object.hasOwn(ug,t.pattern??`solid`)||!Number.isInteger(t.color)||t.color<0||t.color>0xffffff||!Number.isFinite(t.amount)||t.amount<0||t.amount>1||!Number.isFinite(t.frequency??1)||!Number.isFinite(t.phase??0)||Math.abs(t.frequency??1)>1e5||Math.abs(t.phase??0)>1e8)throw RangeError(`Invalid material operation or parameter`)}function pg(e){return{color:{value:new V(e.color)},amount:{value:e.amount},frequency:{value:e.frequency??1},phase:{value:e.phase??0}}}var mg=new WeakMap;function hg(e,t){let n=t?.enabled===!1?void 0:t,r=n?.texture?lg.get(n.texture)??null:null;e.map!==r&&(e.map=r,e.needsUpdate=!0);let i=mg.get(e),a=n?.opacity??1;if(e.opacity!==a&&(e.opacity=a,e.transparent=a<1,e.depthWrite=!e.transparent,e.needsUpdate=!0),!n?.layers.length&&!n?.lighting){i&&(e.dispose(),mg.delete(e),delete e.onBeforeCompile,delete e.customProgramCacheKey,e.needsUpdate=!0);return}let o=dg(n);if(i?.key===o){n.lighting&&i.lighting?.update(n.lighting),n.layers.forEach((e,t)=>{let n=i.values[t];n.color.value.setHex(e.color),n.amount.value=e.amount,n.frequency.value=e.frequency??1,n.phase.value=e.phase??0});return}i&&e.dispose();let s=n.layers.map(pg),c=n.layers.map((e,t)=>{let n=ug[e.pattern??`solid`].replaceAll(`F`,`mavF`+t).replaceAll(`P`,`mavP`+t);return`diffuseColor.rgb = mix(diffuseColor.rgb, `+(e.op===`mix`?``:e.op===`add`?`diffuseColor.rgb + `:`diffuseColor.rgb * `)+`mavC`+t+`, mavA`+t+` * `+n+`);`}).join(`
`),l=n.lighting?og(e,n.lighting):void 0;mg.set(e,{key:o,values:s,lighting:l}),e.customProgramCacheKey=()=>`mav-material:`+o,e.onBeforeCompile=e=>{l&&(Object.assign(e.uniforms,l.uniforms),e.vertexShader=`varying vec3 litWorld;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
litWorld=(modelMatrix*vec4(transformed,1.)).xyz;`),e.fragmentShader=sg+e.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
`+cg));let t=s.map((t,n)=>(e.uniforms[`mavC`+n]=t.color,e.uniforms[`mavA`+n]=t.amount,e.uniforms[`mavF`+n]=t.frequency,e.uniforms[`mavP`+n]=t.phase,`uniform vec3 mavC`+n+`; uniform float mavA`+n+`, mavF`+n+`, mavP`+n+`;`)).join(`
`),n=`varying vec2 vMavUv;
`;e.vertexShader=n+e.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
vMavUv=uv;`),e.fragmentShader=n+t+`
`+e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
`+c)},e.needsUpdate=!0}var gg=new Set([`sin`,`cos`,`abs`,`saturate`]),_g=new Set([`+`,`-`,`*`,`min`,`max`]),e_=[`r`,`g`,`b`];function t_(e,t=!1){if(e.deformation!==void 0&&![`shader`,`geometry`].includes(e.deformation))throw RangeError(`Invalid deformation mode`);let n=new Map,r={},i=[],a=e=>{if(typeof e!=`number`||!Number.isFinite(e)||Math.abs(e)>1e6)throw RangeError(`Invalid shader number`);let t=`mavScalar`+i.length;return i.push(`uniform float `+t+`;`),r[t]={value:e},t};for(let[t,r]of Object.entries(e.parameters??{}))n.set(`p`+t,a(r));let o=Object.entries(e.textures??{});if(o.length>4)throw RangeError(`Expected at most four shader textures`);for(let[e,t]of o){let a=lg.get(t);if(!a)throw Error(`Missing or disposed shader texture `+e);let o=`mavInput`+i.length;n.set(`t`+e,o),i.push(`uniform sampler2D `+o+`;`),r[o]={value:a}}let s=0,c=!1;function l(r,i,o){if(++s>96||o>12)throw RangeError(`Shader expression budget exceeded`);let u=i?`uv`:t?`uv0`:`mavGraphUv`;if(typeof r==`number`)return a(r);if(typeof r==`string`){if(r===`u`||r===`v`)return u+(r===`u`?`.x`:`.y`);if(i&&[`x`,`y`,`z`].includes(r))return`position.`+r;if(!i&&e_.includes(r))return(t?`color.`:`diffuseColor.`)+r;if(!i&&!t){if(r===`facing`||r===`lightFacing`)return c=!0,`max(0.,dot(normal,`+(r===`facing`?`mavView`:`mavLight`)+`))`;let e=/^(view|normal|light)\.([xyzrgb])$/.exec(r);if(e&&(e[1]===`light`||!e_.includes(e[2])))return c=!0,(e[1]===`normal`?`normal`:e[1]===`view`?`mavView`:e_.includes(e[2])?`mavIntensity`:`mavLight`)+`.`+e[2]}}else if(Array.isArray(r)){let[e,t,n]=r;if(r.length===2&&gg.has(e)){let n=l(t,i,o+1);return e===`saturate`?`clamp(`+n+`,0.,1.)`:e+`(`+n+`)`}if(r.length===3&&_g.has(e)){let r=l(t,i,o+1),a=l(n,i,o+1);return e===`max`||e===`min`?e+`(`+r+`,`+a+`)`:`(`+r+e+a+`)`}}else if(r&&typeof r==`object`){if(`parameter`in r&&typeof r.parameter==`string`){let e=n.get(`p`+r.parameter);if(e)return e}if(`texture`in r&&typeof r.texture==`string`&&[`r`,`g`,`b`,`a`].includes(r.channel)){if(i&&e.deformation===`geometry`)throw RangeError(`Geometry deformation cannot sample GPU-only textures`);let t=n.get(`t`+r.texture);if(t)return`textureLod(`+t+`,`+u+`,0.).`+r.channel}}throw TypeError(`Invalid `+(i?`vertex`:`RGB`)+` input or operation`)}function u(e,t){if(!Array.isArray(e)||e.length!==3)throw TypeError(`Expected three shader components`);return`vec3(`+[0,1,2].map(n=>l(e[n],t,0)).join(`,`)+`)`}if(t&&e.offset!==void 0)throw TypeError(`Panel post shaders do not accept vertex offsets`);let d=e.offset===void 0?``:u(e.offset,!0),f=e.rgb===void 0?``:u(e.rgb,!1);if(!d&&!f)throw TypeError(`Expected offset or rgb shader output`);if(i.length>48)throw RangeError(`Shader uniform budget exceeded`);let p=i.join(`
`)+`
`;return{header:p,offset:d,rgb:f,values:r,surface:c,key:p+`|`+d+`|`+f}}function n_(e,t=!1){if(e)try{return t_(e,t)}catch{}}var r_=`
bool insideScreenQuad(vec2 p,vec4 first,vec4 second){
vec2 corners[4]=vec2[4](first.xy,first.zw,second.xy,second.zw);
bool pos=false,neg=false;
for(int i=0;i<4;i++){
vec2 a=corners[i],b=corners[(i+1)%4];
float crossZ=(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
pos=pos||crossZ>0.;neg=neg||crossZ<0.;
}
return !(pos&&neg);
}
`,i_=Array.from({length:8},(e,t)=>t),a_=`
uniform sampler2D maskImages[8];
uniform vec4 maskBounds[8];
uniform vec4 maskModes[8];
uniform vec4 maskQuadA[8],maskQuadB[8];
uniform vec3 maskX[8],maskY[8];
uniform int maskCount;
`,o_=i_.map(e=>`
if(maskCount>${e}){
vec4 rect=maskBounds[${e}];
vec4 mode=maskModes[${e}];
vec3 pos=vec3(point,1.);
vec2 local=vec2(dot(maskX[${e}],pos),dot(maskY[${e}],pos))-rect.xy;
vec2 p=local/rect.zw;
bool inside=all(greaterThanEqual(p,vec2(0.)))&&all(lessThan(p,vec2(1.)));
float alpha=inside?1.:0.;
if(mode.y>1.){
if(!insideScreenQuad(local+rect.xy,maskQuadA[${e}],maskQuadB[${e}]))alpha=0.;
}else if(mode.y>0.){
float r=distance(p,vec2(.5));
alpha=clamp(.5+(.5-r)/max(fwidth(r),.0001),0.,1.);
}else if(mode.w>0.){
vec2 corner=abs(local-.5*rect.zw)-.5*rect.zw+mode.w;
float d=mode.w-length(max(corner,0.))-min(max(corner.x,corner.y),0.);
alpha=clamp(.5+d/max(fwidth(d),.0001),0.,1.);
}
if(mode.x>0.)alpha*=textureLod(maskImages[${e}],mode.x>1.?vec2(p.x,1.-p.y):p,0.).a;
diffuseColor.a*=mode.z>0.?1.-alpha:alpha;
}
`).join(``),s_=class{uniforms={maskCount:{value:0},maskBounds:{value:new Float32Array(32)},maskModes:{value:new Float32Array(32)},maskQuadA:{value:new Float32Array(32)},maskQuadB:{value:new Float32Array(32)},maskX:{value:new Float32Array(24)},maskY:{value:new Float32Array(24)},maskImages:{value:i_.map(()=>null)}};set(e,t){let{maskCount:n,maskBounds:r,maskModes:i,maskImages:a,maskX:o,maskY:s}=this.uniforms;n.value=e.length,a.value.fill(null);for(let n=0;n<e.length;n++){let c=e[n];r.value.set([c.x,c.y,c.width,c.height],4*n);let l=c.image?`kind`in c.image&&c.image.kind===`gpu-image`?2:1:0;i.value.set([l,c.polygon?2:Number(c.shape===`ellipse`),Number(!!c.inverted),c.radius??0],4*n),c.polygon&&(this.uniforms.maskQuadA.value.set(c.polygon.slice(0,4),4*n),this.uniforms.maskQuadB.value.set(c.polygon.slice(4),4*n));let[u,d,f,p,m,h]=c.inverse??[1,0,0,1,0,0];o.value.set([u,f,m],3*n),s.value.set([d,p,h],3*n),c.image&&(a.value[n]=t(c))}}};function Q(e,t){if(!e)throw RangeError(`Invalid 3D `+t)}function c_(e){Q(e.length===3&&e.every(Number.isFinite),`vector`)}function l_(e){Q(Number.isInteger(e)&&e>=0&&e<=0xffffff,`color`)}function u_(e){return`displayWidth`in e?e.displayWidth:`naturalWidth`in e?e.naturalWidth:e.width}function d_(e){return`displayHeight`in e?e.displayHeight:`naturalHeight`in e?e.naturalHeight:e.height}function f_(e,t){Q([e.width,e.height].every(e=>Number.isFinite(e)&&e>0&&e<=t),`screen dimensions`);let n=e.effects;if(n){for(let e of[n.darkness,n.vignette,n.glow])e!==void 0&&Q(Number.isFinite(e)&&e>=0&&e<=1,`effect strength`);if(l_(n.ambient??0),l_(n.tint??0xffffff),n.shadows)for(let e of n.shadows.blockers)for(let t of e)Q(Number.isFinite(t.x)&&Number.isFinite(t.y),`shadow blocker`);for(let e of n.lights??[])e.height!==void 0&&Q(Number.isFinite(e.height),`light height`),Q([e.x,e.y,e.radius,e.intensity].every(Number.isFinite)&&e.radius>0&&e.intensity>=0&&e.intensity<=1,`point light`),l_(e.color)}for(let n of e.items){if(n.gradient&&Q(!!n.image&&[4,6].includes(n.gradient.length)&&n.gradient.every(Number.isFinite),`gradient`),n.box&&Q(n.box.length===6&&n.box.every(Number.isFinite)&&n.box[2]>=0&&n.box[3]>=0&&n.box[4]>=-Math.min(n.box[2],n.box[3])&&n.box[5]>=0,`rounded box`),n.blur!==void 0&&Q(Number.isFinite(n.blur)&&n.blur>=0,`shadow blur`),n.adjust&&Q(n.adjust.length===2&&n.adjust.every(Number.isFinite)&&n.adjust[0]>=0&&n.adjust[0]<=1&&n.adjust[1]>=0,`color adjustment`),n.masks!==void 0){Q(Array.isArray(n.masks)&&n.masks.length<=8,`mask stack`);for(let e of n.masks){Q(!!e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.width)&&e.width>0&&Number.isFinite(e.height)&&e.height>0,`mask bounds`),Q(e.shape===void 0||e.shape===`rectangle`||e.shape===`ellipse`,`mask shape`),e.polygon&&Q(e.polygon.length===8&&e.polygon.every(Number.isFinite)&&!e.radius&&e.shape!==`ellipse`,`mask polygon`),e.radius!==void 0&&Q(Number.isFinite(e.radius)&&e.radius>=0,`mask radius`),e.inverse&&Q(e.inverse.length===6&&e.inverse.every(Number.isFinite),`mask transform`);for(let t of[e.inverted,e.smoothing,e.dynamic])Q(t===void 0||typeof t==`boolean`,`mask flag`);if(e.image!==void 0){Q(!!e.image&&typeof e.image==`object`,`mask image`);let n=u_(e.image),r=d_(e.image);Q(Number.isInteger(n)&&Number.isInteger(r)&&n>0&&r>0&&n<=t&&r<=t,`mask dimensions`)}}}if(n.circle&&Q(n.circle.length===4&&n.circle.every(Number.isFinite),`circle`),n.polygon){Q(n.polygon.length===8,`polygon`);for(let e=0;e<8;e++)Q(Number.isFinite(n.polygon[e]),`polygon`)}n.transform&&Q(n.transform.length===6&&n.transform.every(Number.isFinite),`transform`),n.blend!==void 0&&Q(n.blend===`normal`||n.blend===`additive`||n.blend===`multiply`,`blend`),Q(Number.isFinite(n.x)&&Number.isFinite(n.y)&&Number.isFinite(n.width)&&Number.isFinite(n.height)&&n.width>=0&&n.height>=0,`screen bounds`),l_(n.color??0xffffff);let e=n.opacity??1;if(Q(Number.isFinite(e)&&e>=0&&e<=1,`opacity`),Q(!(n.image&&n.text!==void 0),`ambiguous sprite`),n.image&&`displayWidth`in n.image&&Q(n.image.displayWidth>0&&n.image.displayHeight>0,`closed video frame`),n.text!==void 0&&Q(typeof n.text==`string`&&n.width<=t&&n.height<=t,`text`),n.clip&&Q(n.clip.length===4&&n.clip.every(Number.isFinite)&&n.clip[2]>=0&&n.clip[3]>=0,`clip`),n.crop){let[e,t,r,i]=n.crop;Q(!!n.image&&n.crop.every(Number.isFinite)&&e>=0&&t>=0&&r>0&&i>0&&e+r<=u_(n.image)&&t+i<=d_(n.image),`atlas crop`)}}}function p_(e,t=1/0){let n=e.camera;c_(n.position),c_(n.target),Q(n.position.some((e,t)=>e!==n.target[t]),`camera direction`);let r=n.near??.05,i=n.far??500;Q(r>0&&i>r&&Number.isFinite(i),`clip range`),Q(n.kind===`perspective`?n.fov>0&&n.fov<Math.PI:n.kind===`orthographic`&&n.height>0&&Number.isFinite(n.height),`projection`);let a=e.reflectionProbes??(e.reflectionProbe===void 0?[]:[e.reflectionProbe]),o;Q(Array.isArray(a)&&a.length<=4&&!(e.reflectionProbe&&e.reflectionProbes),`reflection probe count`);for(let n of a){if(e.reflectionProbes&&Q(Array.isArray(n?.receivers)&&!!n.receivers.length,`local probe receivers`),n?.receivers){Q(Array.isArray(n.receivers),`probe receivers`);for(let t of n.receivers)o??=new Set,Q(!o.has(t)&&e.nodes.some(e=>e.id===t&&e.shape!==`group`),`probe receiver`),o.add(t)}if(Q(n?.blur===void 0||typeof n.blur==`boolean`,`probe blur`),Q(!!n&&Array.isArray(n.position),`reflection probe`),c_(n.position),Q(n.refresh===void 0||typeof n.refresh==`boolean`,`reflection refresh`),n.contributors!==void 0){let t=n.contributors;Q(!!t&&typeof t==`object`&&!Array.isArray(t),`probe contributors`);let{actors:r,liveGroups:i,instances:a}=t;if(t.nodes&&Q(Array.isArray(t.nodes)&&t.nodes.every(e=>typeof e==`string`&&!!e),`probe nodes`),a!==void 0){let t=e.liveGroups??(e.live?[e.live]:[]);Q(Array.isArray(a)&&new Set(a.map(e=>e.group)).size===a.length,`probe instance groups`);for(let{group:e,indices:n}of a){let r=t[e]?.instances?.length;Q(Number.isSafeInteger(e)&&r!==void 0&&!i?.includes(e)&&Array.isArray(n)&&new Set(n).size===n.length&&n.every(e=>Number.isSafeInteger(e)&&e>=0&&e<r),`probe instances`)}}r!==void 0&&Q(Array.isArray(r)&&r.every(e=>typeof e==`string`&&e.length>0)&&new Set(r).size===r.length,`probe actors`),i!==void 0&&Q(Array.isArray(i)&&i.every(e=>Number.isSafeInteger(e)&&e>=0)&&new Set(i).size===i.length,`probe live groups`)}let r=n.size??64,i=n.intensity??.35;Q([32,64,128,256].includes(r)&&r<=t,`reflection resolution`),Q(Number.isFinite(i)&&i>=0,`reflection intensity`),n.surfaces!==void 0&&Q(Array.isArray(n.surfaces)&&n.surfaces.every(e=>[`eye`,`skin`,`hair`,`oral`,`fabric`,`standard`].includes(e)),`reflection surfaces`)}l_(e.background??0);let s=e.ambient??1;if(Q(Number.isFinite(s)&&s>=0,`ambient`),e.sun){Q([256,512,1024,2048].includes(e.sun.shadowSize??1024),`shadow size`);let t=e.sun.shadowFocus;t!==void 0&&(Q(!!t&&Array.isArray(t.center)&&Number.isFinite(t.size)&&t.size>0&&Number.isFinite(t.casterReach??0)&&(t.casterReach??0)>=0&&Number.isFinite(t.normalBias??0)&&(t.normalBias??0)>=0&&Number.isFinite(t.bias??0)&&Math.abs(t.bias??0)<=1,`shadow focus`),c_(t.center)),c_(e.sun.position),Q(e.sun.position.some(e=>e!==0)&&e.sun.intensity>=0&&Number.isFinite(e.sun.intensity),`sun`)}for(let t of e.actors??[])t.position&&c_(t.position),t.rotation&&c_(t.rotation),t.scale!==void 0&&Q(Number.isFinite(t.scale)&&t.scale>0,`actor scale`);Q(!(e.live&&e.liveGroups),`ambiguous live groups`),m_(e,t);for(let n of e.overlays??[])f_(n,t)}function m_(e,t){if(Array.isArray(e.nodes)&&e.nodes.length===0&&e.screens==null)return;let n=new Map,r=!1,i;for(let t of e.nodes){t.parent!==void 0&&(r=!0),Q(!!t.id&&!n.has(t.id),`node ID`),Q([`group`,`box`,`sphere`].includes(t.shape),`shape`),n.set(t.id,t),t.position&&c_(t.position),t.rotation&&c_(t.rotation),t.scale&&(c_(t.scale),Q(t.scale.every(e=>e>0),`scale`)),l_(t.color??0xffffff),t.emissive!==void 0&&Q(Number.isInteger(t.emissive)&&t.emissive>=0&&t.emissive<=0xffffff,`emissive`);for(let e of[t.roughness??1,t.metalness??0])Q(e>=0&&e<=1,`material`)}for(let r of e.screens??[])i??=new Set,Q(n.get(r.node)?.shape===`box`&&!i.has(r.node),`screen node`),i.add(r.node),f_(r,t),Q(Number.isInteger(r.width)&&Number.isInteger(r.height),`texture dimensions`);if(!r)return;let a=new Map;for(let t of e.nodes){let e=t;for(;e&&e.parent!==void 0;){let r=a.get(e.id);if(Q(r!==t,`parent cycle`),r)break;a.set(e.id,t),e=n.get(e.parent),Q(!!e,`missing parent`)}}}var h_=class extends Error{assetId;constructor(e,t,n){super(`GLB `+e+`: `+t,{cause:n}),this.assetId=e,this.name=`AssetError`}},g_=new WeakMap;function __(e){let t=g_.get(e);if(t)return t;if(!(`createInterpolant`in e)||typeof e.createInterpolant!=`function`)throw TypeError(`Unsupported animation track`);let n=e.createInterpolant();return g_.set(e,n),n}function e1(e,t){let n=e.meshes??[],r=typeof t.mesh==`number`?t.mesh:n.findIndex(e=>e.name===t.mesh);if(!Number.isSafeInteger(r)||!n[r]||!t.target||t.meshName!==void 0&&n[r].name!==t.meshName||typeof t.mesh==`string`&&(!t.mesh||n.some((e,n)=>n!==r&&e.name===t.mesh))||n[r].morphs.filter(e=>e===t.target).length!==1)throw new h_(e.id,`Missing or ambiguous morph `+t.mesh+`/`+t.target);return r}var t1=(e,t)=>e+`:`+t;function n1(e,t){let n=new Set,r=new Map;if(e.bakedMorphs===null)throw new h_(t.id,`Unresolved baked morph ownership`);if(!Array.isArray(e.bakedMorphs??[])||!Array.isArray(e.meshMorphs??[]))throw new h_(t.id,`Invalid morph channels`);for(let r of e.bakedMorphs??[]){let i=t1(e1(t,r),r.target);if(n.has(i)||Object.hasOwn(e.morphs??{},r.target)||Object.hasOwn(e.morphOffsets??{},r.target))throw new h_(t.id,`Conflicting baked morph `+i);n.add(i)}for(let i of e.meshMorphs??[]){let e=t1(e1(t,i),i.target),a=r.get(e)??[];if(!i.channel||typeof i.channel!=`string`||!i.layer||typeof i.layer!=`string`||!Number.isFinite(i.weight)||Math.abs(i.weight)>1||![`replace`,`add`].includes(i.mode??`replace`))throw new h_(t.id,`Invalid morph writer `+e);if(n.has(e)||a.some(e=>e.layer===i.layer&&e.channel===i.channel))throw new h_(t.id,`Conflicting morph writer `+e);a.push(i),r.set(e,a)}return{baked:n,groups:r}}function r1(e,t,n,r,i){if(!e.inspectMorphs&&!e.meshMorphs&&!e.morphs&&!e.morphOffsets)return;let{groups:a,baked:o}=n1(e,t),s=e.inspectMorphs?[]:void 0;return n.forEach((n,c)=>{let l=n.morphTargetInfluences;if(!l)return;let u=[];if(s)for(let[e,t]of r){let r=t.getEffectiveWeight();if(!r)continue;let i=t.getClip().tracks.find(e=>e.name===(n.name||n.uuid)+`.morphTargetInfluences`);i&&u.push({name:e,weight:r,values:__(i).evaluate(t.time)})}(s?t.meshes[c].morphs:new Set([...Object.keys(e.morphs??{}),...Object.keys(e.morphOffsets??{}),...(e.meshMorphs??[]).map(e=>e.target)])).forEach(r=>{let d=n.morphTargetDictionary[r];if(!Number.isInteger(d))return;let f=t1(c,r),p=a.get(f),m=e.morphs&&Object.hasOwn(e.morphs,r),h=e.morphOffsets&&Object.hasOwn(e.morphOffsets,r);if(!s&&!m&&!h&&!p)return;let g=l[d],_=[],v=u.map(({name:e,weight:t,values:n})=>({name:e,weight:t,contribution:t*n[d]})),y=g,b=0;s&&_.push({mode:`sample`,channel:r,layer:v.length?`mixer`:`rest`,delta:y,value:y});function x(e,t,n,r){let i=n===`add`?y+r:r;n===`replace`&&b++,s&&_.push({layer:e,channel:t,mode:n,value:i,delta:i-y}),y=i}m&&x(`morphs`,r,`replace`,e.morphs[r]);for(let e of p??[])e.mode!==`add`&&x(e.layer,e.channel,`replace`,e.weight);h&&x(`morphOffsets`,r,`add`,e.morphOffsets[r]);for(let e of p??[])e.mode===`add`&&x(e.layer,e.channel,`add`,e.weight);(m||h||p)&&(i.push(()=>{l[d]=g}),l[d]=Math.min(1,Math.max(-1,y))),s?.push({actor:e.id,asset:t.id,mesh:c,meshName:n.name,index:d,target:r,clips:v,writers:_,baked:o.has(f),conflict:b>1,final:l[d]})})}),s}var i1=new WeakMap;function a1(e,t){if((e.meshMorphs||e.bakedMorphs!==void 0)&&n1(e,t),e.clipLayers===void 0&&e.bakedJoints===void 0)return;let n=e=>{throw new h_(t.id,e)},r=new Set;e.bakedJoints!==void 0&&!Array.isArray(e.bakedJoints)&&n(`Invalid baked joints`);for(let i of e.bakedJoints??[])(!t.joints.includes(i)||r.has(i))&&n(`Invalid baked joint `+i),r.add(i);e.clipLayers!==void 0&&!Array.isArray(e.clipLayers)&&n(`Invalid clip layers`);for(let i of e.clipLayers??[]){i&&Number.isFinite(i.seconds)&&t.clips.some(e=>e.name===i.clip)&&i.mask&&!Array.isArray(i.mask)&&Object.keys(i.mask).length&&(i.weight===void 0||Number.isFinite(i.weight)&&i.weight>=0&&i.weight<=1)||n(`Invalid clip layer`);for(let[e,a]of Object.entries(i.mask))(!t.joints.includes(e)||i1.get(t)?.has(e)||typeof a!=`number`||!Number.isFinite(a)||a<0||a>1)&&n(`Invalid joint mask `+e),r.has(e)&&n(`Conflicting joint owner `+e),r.add(e)}for(let t of[...e.localPose?.joints??[],...Object.keys(e.jointOffsets??{})])r.has(t)&&n(`Conflicting joint owner `+t)}function $(e,t){if(!e)throw Error(`Invalid or unsupported GLB `+t)}function o1(e){return Number.isSafeInteger(e)&&e>=0}function s1(e,t,n){return $(Array.isArray(e)&&o1(t)&&t<e.length,n+` index `+t),e[t]}function c1(e){let t=new DataView(e),n=e=>t.getUint32(e,!0);$(e.byteLength>=32&&n(0)===0x46546c67&&n(4)===2,`header`),$(n(8)===e.byteLength,`file size`);let r=28+n(12);$(r<=e.byteLength&&r%4==0&&n(16)===0x4e4f534a,`JSON chunk`),$(n(r-4)===5130562&&r+n(r-8)===e.byteLength&&e.byteLength%4==0,`binary chunk`);let i=JSON.parse(new TextDecoder(`utf-8`,{fatal:!0}).decode(new Uint8Array(e,20,r-28)));return $(i?.asset?.version===`2.0`,`asset version`),{doc:i,bin:r,data:t}}function l1(e,{metadata:t=!1}={}){let{doc:n,bin:r,data:i}=c1(e);$(!n.extensionsRequired?.length,`required extensions `+n.extensionsRequired),$(n.buffers?.length===1&&n.buffers[0].uri===void 0,`external buffer`);let a=n.buffers[0].byteLength;$(o1(a)&&Math.ceil(a/4)*4===e.byteLength-r,`buffer size`);for(let e of n.bufferViews){let t=e.byteOffset??0;$(e.buffer===0&&o1(t)&&o1(e.byteLength)&&e.byteLength>0&&t+e.byteLength<=a,`buffer view bounds`)}let o=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),s=new Map([[`SCALAR`,1],[`VEC2`,2],[`VEC3`,3],[`VEC4`,4],[`MAT4`,16]]),c=new Map,l=new Set;for(let e of n.meshes)for(let t of e.primitives){for(let e of Object.values(t.attributes))l.add(e);t.indices!==void 0&&l.add(t.indices);for(let e of t.targets??[])for(let[r,i]of Object.entries(e)){$([`POSITION`,`NORMAL`].includes(r),`morph attribute`);let e=s1(n.accessors,i,`morph target`),a=s1(n.accessors,t.attributes.POSITION,`morph base`).count;$(e.count===a&&e.type===`VEC3`&&e.componentType===5126,`morph layout`),c.set(i,a)}}for(let e of n.animations??[])for(let t of e.samplers)l.add(t.input),l.add(t.output);let u=0,d=n.accessors.map((e,t)=>{if(e.sparse){let{count:a,indices:s,values:d}=e.sparse;$(!l.has(t)&&c.has(t)&&e.bufferView===void 0&&!e.byteOffset&&o1(a)&&a>0&&a<=e.count,`sparse morph layout`),u+=e.count*12,$(u<=536870912,`sparse expansion budget`);let f=(e,t,i)=>{let o=s1(n.bufferViews,e.bufferView,`sparse view`),s=e.byteOffset??0,c=r+(o.byteOffset??0)+s;return $(!o.byteStride&&o1(s)&&c%i===0&&s+t*a<=o.byteLength,`sparse bounds`),c},p=o.get(s.componentType);$(p&&[5121,5123,5125].includes(s.componentType),`sparse indices`);let m=f(s,p,p),h=f(d,12,4),g=-1;for(let t=0;t<a;t++){let n=m+t*p,r=p===1?i.getUint8(n):p===2?i.getUint16(n,!0):i.getUint32(n,!0);$(r>g&&r<e.count,`sparse index order`),g=r;for(let e=0;e<3;e++)$(Number.isFinite(i.getFloat32(h+12*t+4*e,!0)),`sparse delta`)}return{...e,start:0,stride:12,width:4}}let a=s1(n.bufferViews,e.bufferView,`accessor buffer view`),d=o.get(e.componentType),f=s.get(e.type);$(d&&f&&!e.sparse&&o1(e.count)&&e.count>0,`accessor layout`);let p=e.byteOffset??0,m=a.byteStride??d*f,h=r+(a.byteOffset??0)+p;if($(o1(p)&&h%d===0&&o1(m)&&m>=d*f&&m%d===0&&p+(e.count-1)*m+d*f<=a.byteLength,`accessor bounds`),c.has(t))for(let t=0;t<e.count;t++)for(let e=0;e<3;e++)$(Number.isFinite(i.getFloat32(h+m*t+4*e,!0)),`morph delta`);return{...e,start:h,stride:m,width:d}});for(let e of n.images??[])$(e.uri===void 0&&[`image/png`,`image/jpeg`].includes(e.mimeType),`external or unsupported image`),s1(n.bufferViews,e.bufferView,`image buffer view`);for(let e of n.textures??[])s1(n.images,e.source,`texture image`),e.sampler!==void 0&&s1(n.samplers,e.sampler,`texture sampler`);for(let e of n.materials??[]){let t=e.extensions;for(let r of[e,e.pbrMetallicRoughness??{},t?.KHR_materials_clearcoat??{},t?.KHR_materials_iridescence??{}])for(let[e,t]of Object.entries(r))e.endsWith(`Texture`)&&s1(n.textures,t?.index,e)}$(n.scenes.length===1,`multiple scenes`);let f=new Map;n.nodes.forEach((e,t)=>{for(let r of e.children??[])s1(n.nodes,r,`child`),$(!f.has(r),`multiple parents`),f.set(r,t)});let p=new Set,m=(e,t)=>{s1(n.nodes,e,`node`),$(t<256&&!p.has(e),`cyclic or deep hierarchy`),p.add(e);for(let r of n.nodes[e].children??[])m(r,t+1)};for(let e of s1(n.scenes,n.scene??0,`scene`).nodes)$(!f.has(e),`scene root`),m(e,0);$(p.size===n.nodes.length,`detached or cyclic hierarchy`);for(let e of n.skins??[]){$(e.joints.length&&new Set(e.joints).size===e.joints.length,`skin joints`);for(let t of e.joints)$(p.has(t),`skin joint node `+t);if(e.skeleton!==void 0&&$(p.has(e.skeleton),`skeleton root`),e.inverseBindMatrices!==void 0){let t=s1(d,e.inverseBindMatrices,`bind matrices`);$(t.type===`MAT4`&&t.componentType===5126&&t.count===e.joints.length,`bind matrices`)}}for(let e of n.nodes){let t=e.skin===void 0?void 0:s1(n.skins,e.skin,`skin`);if(e.mesh!==void 0)for(let r of s1(n.meshes,e.mesh,`mesh`).primitives){r.material!==void 0&&s1(n.materials,r.material,`material`),r.indices!==void 0&&s1(d,r.indices,`indices`);let e=s1(d,r.attributes.POSITION,`POSITION`).count;for(let[t,n]of Object.entries(r.attributes))$(s1(d,n,t).count===e,t+` count`);if(!t)continue;let a=s1(d,r.attributes.JOINTS_0,`JOINTS_0`),o=s1(d,r.attributes.WEIGHTS_0,`WEIGHTS_0`);$(o.type===`VEC4`&&a.type===`VEC4`&&!a.normalized&&[5121,5123].includes(a.componentType),`joint layout`);let s=o.componentType===5126;$(s?!o.normalized:o.normalized&&[5121,5123].includes(o.componentType),`weight layout`);for(let n=0;n<e;n++){let e=0;for(let r=0;r<4;r++){let c=a.start+n*a.stride+r*a.width;$((a.width===1?i.getUint8(c):i.getUint16(c,!0))<t.joints.length,`JOINTS_0 palette index`);let l=o.start+n*o.stride+r*o.width,u=s?i.getFloat32(l,!0):o.width===1?i.getUint8(l)/255:i.getUint16(l,!0)/65535;$(Number.isFinite(u)&&u>=0&&u<=1,`skin weight`),e+=u}$(Math.abs(e-1)<.01,`skin weight sum`)}}}for(let e of n.animations??[]){for(let t of e.samplers)s1(d,t.input,`animation input`),s1(d,t.output,`animation output`);for(let t of e.channels)s1(e.samplers,t.sampler,`animation sampler`),$(p.has(t.target.node),`animation target`)}let h=(n.animations??[]).map((e,t)=>e.name||`animation_`+t);$(new Set(h).size===h.length,`duplicate animation name`);let g=(n.skins??[]).map((e,t)=>{let r=e.joints.map(e=>n.nodes[e].name??null),i=e.extras?.avatarium;if(i!==void 0){let a=`skin `+t+` rig `;$(i&&typeof i.id==`string`&&i.id&&(typeof i.version==`string`?i.version:Number.isSafeInteger(i.version)),a+`identity`),$(Array.isArray(i.joints)&&i.joints.length>0&&i.joints.length<=r.length,a+`binding`);let o=new Set;for(let[t,s]of i.joints.entries()){let i=f.get(e.joints[t]);$(s&&typeof s.name==`string`&&s.name&&!o.has(s.name)&&s.name===r[t]&&(s.parent===null?i===void 0||!e.joints.includes(i):i!==void 0&&n.nodes[i].name===s.parent&&e.joints.includes(i)),a+`binding at `+t),o.add(s.name)}$(i.sockets&&typeof i.sockets==`object`&&!Array.isArray(i.sockets),a+`sockets`);for(let[e,t]of Object.entries(i.sockets))$(e&&typeof t==`string`&&r.includes(t),a+`socket `+e)}return{name:e.name,joints:r,rig:i}});if(!t)return{clips:h};let _=new Set;for(let e of n.meshes){let t=e.extras?.targetNames;if(t!==void 0){$(Array.isArray(t)&&t.every(e=>typeof e==`string`&&e)&&new Set(t).size===t.length&&e.primitives.every(e=>(e.targets?.length??0)===t.length),`morph names on `+e.name);for(let e of t)_.add(e)}}return{clips:h,metadata:{document:n,skins:g,morphs:[..._],json:{offset:20,length:r-28},binary:{offset:r,length:a}}}}var u1=new WeakMap;function d1(e){return{width:`naturalWidth`in e?e.naturalWidth:e.width,height:`naturalHeight`in e?e.naturalHeight:e.height}}function f1(e,t,n,r){let i=u1.get(e)??new WeakMap;u1.set(e,i);let a=new Map,o=new Set,s=new Set;function c(e,t){let{width:n,height:r}=d1(e);(n!==t.width||r!==t.height)&&(t.texture.dispose(),t.width=n,t.height=r),t.texture.needsUpdate=!0}function l(n){if(`kind`in n){if(n===t)throw Error(`Shader image cannot sample its own target`);return r(n,e)}let{width:l,height:u}=d1(n),d=e.capabilities.maxTextureSize;if(!Number.isInteger(l)||!Number.isInteger(u)||l<1||u<1||l>d||u>d)throw RangeError(`Invalid shader texture dimensions`);let f=i.get(n);if(f)(f.width!==l||f.height!==u)&&c(n,f);else{let e=new rr(n);e.flipY=!1,e.minFilter=dt,e.generateMipmaps=!1,e.needsUpdate=!0,f={texture:e,refs:0,width:l,height:u},i.set(n,f)}return a.has(n)||(a.set(n,f),s.add(n),f.refs++),o.add(n),f.texture}function u(e){if(typeof e==`boolean`)return e;if(typeof e==`number`){if(Number.isFinite(e))return e}else if(Array.isArray(e)||e instanceof Float32Array){let t=e.length;if(t===2||t===3||t===4||t===9||t===16){for(let n=0;n<t;n++)if(!Number.isFinite(e[n]))throw RangeError(`Invalid shader uniform`);return e}}else if(e&&typeof e==`object`&&(`kind`in e||`width`in e))return l(e);throw RangeError(`Invalid shader uniform`)}function d(e=!1){for(let[t,n]of a)(e?s.has(t):!o.has(t))&&(a.delete(t),--n.refs||(n.texture.dispose(),i.delete(t)));o.clear(),s.clear()}let f,p=[];return{invalidate(e){let t=i.get(e);t&&c(e,t)},prepare(t){if(!t.length)throw RangeError(`Expected at least one shader draw`);let r=f??Object.keys(t[0].uniforms);try{for(let i=0;i<t.length;i++){let{source:a,uniforms:o}=t[i];if(Object.hasOwn(o,n))throw Error(`Reserved shader sampler`);let s=0;for(let e in o)Object.hasOwn(o,e)&&s++;if(s!==r.length)throw Error(`Shader uniform names must match`);let c=p[i]??=Object.create(null),d=1;for(let e=0;e<r.length;e++){let t=r[e];if(!Object.prototype.propertyIsEnumerable.call(o,t))throw Error(`Shader uniform names must match`);(c[t]=u(o[t]))instanceof rr&&d++}if(d>e.capabilities.maxTextures)throw RangeError(`Too many shader textures`);c[n]=l(a)}return p.length=t.length,f=r,d(),p}catch(e){throw p.length=0,d(!0),e}},dispose(){p.length=0,d()}}}var p1=new WeakMap,m1=new WeakMap,h1=new WeakMap;function g1(e,t){let n=m1.get(e);if(n?.renderer!==t)throw Error(`Foreign or disposed GPU image`);return n.texture}var _1=new WeakMap;function e0(e,t,n,r,i){if(![t,n].every(t=>Number.isSafeInteger(t)&&t>0&&t<=e.capabilities.maxTextureSize))throw RangeError(`Invalid screen image dimensions`);let a=new ci(t,n,{depthBuffer:!1});a.texture.userData.screenLayer=!0;let o=Object.freeze({kind:`gpu-image`,width:t,height:n}),s={render(t){if(!i.has(s)||e.getContext().isContextLost())throw Error(`Screen image unavailable`);if(t.items.some(e=>e.image===o||e.masks?.some(e=>e.image===o)))throw Error(`Screen image cannot sample its own target`);if(r.layer(t,a),e.getContext().isContextLost())throw Error(`Context lost during screen image rendering`);return m1.set(o,{renderer:e,texture:a.texture}),o},dispose(){i.delete(s)&&(_1.delete(s),m1.delete(o),a.dispose(),r.dispose())}};return _1.set(s,{renderer:e,width:t,height:n}),i.add(s),s}function t0(e,t,n){let{width:r,height:i,count:a,sampler:o=`sheet`,samples:s=0,mipmaps:c=!1,nearest:l=!1,composite:u=!1}=t;if(![r,i,a].every(e=>Number.isSafeInteger(e)&&e>0)||a%3||a>0x7fffffff||Math.max(r,i)>e.capabilities.maxTextureSize||!Number.isInteger(s)||s<0||s>e.capabilities.maxSamples||typeof c!=`boolean`||typeof l!=`boolean`||l&&c||typeof u!=`boolean`)throw RangeError(`Invalid shader image dimensions, vertex count or sample count`);let d=new ci(r,i,{samples:s,generateMipmaps:c,minFilter:c?tn:l?J:dt,magFilter:l?J:dt});d.texture.userData.screenLayer=u;let f=Object.freeze({kind:`gpu-image`,width:r,height:i}),p=new ue;p.setDrawRange(0,a);let m=e=>e.replace(/^\s*#version\s+300\s+es\s*/,``),h=Object.create(null);h[o]={value:null};let g=new ha({glslVersion:an,vertexShader:m(t.vertex),fragmentShader:m(t.fragment),uniforms:h,side:2,forceSinglePass:!0,transparent:u,blending:+!!u}),_=new la,v=new ri,y=f1(e,f,o,g1),b=[],x;function S(e){let t=b[e];if(!x){x=Object.keys(t);for(let e of x)h[e]??={value:null}}for(let e=0;e<x.length;e++){let n=x[e];h[n].value=t[n]}g.uniformsNeedUpdate=!0}function C(){for(;_.children.length<b.length;){let e=new Y(p,g),t=_.children.length;e.frustumCulled=!1,e.renderOrder=t,t&&(e.onBeforeRender=()=>S(t)),_.add(e)}for(;_.children.length>b.length;)_.remove(_.children.at(-1));S(0)}let w=new V;function T(){if(!n.has(E)||e.getContext().isContextLost())throw Error(`Shader image unavailable`)}let E={invalidate(e){T(),y.invalidate(e)},render(e,t,n=1){return E.renderGroup([{source:e,uniforms:t}],n)},renderGroup(t,n=1){if(T(),!(n>0&&n<=1))throw RangeError(`Invalid shader image scale`);b=y.prepare(t),C(),d.viewport.set(r*(1-n)/2,i*(1-n)/2,r*n,i*n);let a=e.getRenderTarget(),o=e.getClearAlpha(),s=e.autoClear;e.getClearColor(w);try{if(e.autoClear=!1,e.setRenderTarget(d),e.setClearColor(0,0),e.clear(),e.render(_,v),e.getContext().isContextLost())throw Error(`Context lost during shader image rendering`);return m1.set(f,{renderer:e,texture:d.texture}),f}finally{e.setRenderTarget(a),e.setClearColor(w,o),e.autoClear=s}},dispose(){if(n.delete(E)){m1.delete(f),p1.delete(E),y.dispose(),_.clear(),b=[];for(let e of Object.keys(h))delete h[e];d.dispose(),g.dispose(),p.dispose()}}};return u&&p1.set(E,(t,n)=>{if(T(),e!==t||e.getRenderTarget())throw Error(`Expected the owning game surface`);let a=e.getContext();if(a.drawingBufferWidth!==r||a.drawingBufferHeight!==i)throw Error(`Resize the shader group to match the game surface`);b=y.prepare(n),C();let o=e.autoClear;try{if(e.autoClear=!1,e.clearDepth(),e.render(_,v),a.isContextLost())throw Error(`Context lost during shader submission`)}finally{e.autoClear=o}}),n.add(E),E}function n0(e,t,n,r,i){let{lineHeight:a,align:o=`left`,wrap:s=!0,overflow:c=`clip`}=r;if(![t,n,a].every(e=>Number.isFinite(e)&&e>0)||![`left`,`center`,`right`].includes(o)||![`clip`,`ellipsis`].includes(c))throw RangeError(`Invalid text layout`);let l=Math.floor(n/a),u=[],d=!1,f=!1,p;function m(e){return p??=new Intl.Segmenter(void 0,{granularity:`grapheme`}),Array.from(p.segment(e),e=>e.segment)}function h(e){if(i(e)<=t||(d=!0,c===`clip`))return e;let n=m(e),r=0,a=n.length;for(;r<a;){let e=Math.ceil((r+a)/2);i(n.slice(0,e).join(``)+`…`)<=t?r=e:a=e-1}return i(`…`)<=t?n.slice(0,r).join(``)+`…`:``}for(let n of e.split(/\r?\n/)){if(u.length>=l){f=!0;break}if(!s){u.push(h(n));continue}let e=``;for(let r of n.split(/\s+/)){if(!r)continue;let n=e?e+` `+r:r;if(i(n)<=t)e=n;else{if(e&&=(u.push(e),``),u.length>=l){f=!0;break}if(i(r)<=t)e=r;else{for(let n of m(r)){if(e&&i(e+n)>t&&(u.push(h(e)),e=``,u.length>=l)){f=!0;break}e+=n}if(u.length>=l)break}}}u.length<l&&u.push(h(e))}if(f&&c===`ellipsis`&&u.length){let e=u.length-1;u[e].endsWith(`…`)||(u[e]=h(u[e]+`…`))}return{truncated:d||f,height:u.length*a,lines:u.map((e,n)=>{let r=i(e);return{text:e,width:r,x:o===`right`?t-r:o===`center`?(t-r)/2:0,y:(n+.5)*a}})}}function r0(e,t,n,r,i){if(e.fillStyle=`#fff`,e.textBaseline=`middle`,!i){e.fillText(t,0,r/2,n);return}let a=n0(t,n,r,i,t=>e.measureText(t).width);if(i.shadow){let{color:t,blur:n,x:r,y:a}=i.shadow;if(![n,r,a].every(Number.isFinite)||n<0)throw RangeError(`Invalid text shadow`);e.shadowColor=t,e.shadowBlur=n,e.shadowOffsetX=r,e.shadowOffsetY=a}if(i.outline){if(!(Number.isFinite(i.outline.width)&&i.outline.width>0))throw RangeError(`Invalid text outline`);e.strokeStyle=i.outline.color,e.lineWidth=i.outline.width*2,e.lineJoin=`round`;for(let t of a.lines)e.strokeText(t.text,t.x,t.y);e.shadowColor=`transparent`}for(let t of a.lines)e.fillText(t.text,t.x,t.y)}var i0=new WeakMap;function a0(e,t){if(!t.some(e=>e.text!==void 0))return t;let n=[];for(let r of t){if(r.text===void 0){n.push(r);continue}let{text:t,textStyle:i,width:a,height:o,x:s,y:c,font:l=`16px sans-serif`,...u}=r;if(!t||!a||!o||!r.opacity&&r.opacity!==void 0)continue;if(i?.outline||i?.shadow||u.circle||u.box||u.blur!==void 0)throw Error(`Use Draw commands for styled atlas text`);let d={font:l,textAlign:`left`,textBaseline:`middle`,direction:`ltr`},f=i?n0(t,a,o,i,t=>s0(e,d,t).width).lines:[{text:t,x:0,y:o/2}],[p,m,h,g]=u.clip??[s,c,a,o],_=Math.max(s,p),v=Math.max(c,m),y=[_,v,Math.max(0,Math.min(s+a,p+h)-_),Math.max(0,Math.min(c+o,m+g)-v)];for(let t of f)s0(e,d,t.text,0,s+t.x,c+t.y,i?1/0:a,(e,t,r,i,a,o)=>n.push({...u,image:e,crop:t,x:r,y:i,width:a,height:o,clip:y}))}return n}var o0;function s0(e,t,n,r=0,i=0,a=0,o=1/0,s){let c=e.glyphs?.(t.font,r);if(!c)throw Error(`Missing glyph atlas for `+t.font);let{image:l,size:u,ascent:d,descent:f,glyphs:p}=c,m=Number(/(?:^|\s)([\d.]+)px\b/.exec(t.font)?.[1]),h=u_(l),g=d_(l);if(![h,g,m,u,d,f].every(Number.isFinite)||Math.min(h,g,m,u)<=0||Math.min(d,f)<0||!(d+f>0)||!(o>0))throw RangeError(`Invalid atlas, px font or text dimensions`);let _=m/u,v=d*_,y=f*_,b=t.direction===`rtl`,x=t.textAlign,S=t.textBaseline,C=S===`middle`?(v-y)/2:S===`top`?v:S===`hanging`?.8*v:S===`bottom`||S===`ideographic`?-y:0,w=Object.hasOwn(p,n);if(b&&!w&&n)throw Error(`Supply a shaped right-to-left run`);let T=w?[n]:Array.from((o0??=new Intl.Segmenter(void 0,{granularity:`grapheme`})).segment(n),e=>e.segment),E=0,D=1/0,O=1/0,k=-1/0,A=-1/0,j=T.map(e=>{if(!Object.hasOwn(p,e))throw Error(`Missing atlas glyph `+e);let t=p[e],n=E+(t.x??0),r=t.y??-d,i=t.crop;if(![n,r,t.advance].every(Number.isFinite)||t.advance<0)throw RangeError(`Invalid glyph metrics`);if(E+=t.advance,i){let[e,t,a,o]=i;if(i.length!==4||!i.every(Number.isFinite)||e<0||t<0||a<=0||o<=0||e+a>h||t+o>g)throw RangeError(`Invalid glyph crop`);D=Math.min(D,n),O=Math.min(O,r),k=Math.max(k,n+a),A=Math.max(A,r+o)}return{crop:i,dx:n,dy:r}}),M=Math.min(E*_,o),N=E?M/E:_,P=x===`center`?M/2:x===`right`||x===(b?`start`:`end`)?M:0;if(s)for(let{crop:e,dx:t,dy:n}of j)e&&s(l,e,i-P+t*N,a+C+n*_,e[2]*N,e[3]*_);let F=D!==1/0;return{width:M,actualBoundingBoxLeft:F?P-D*N:0,actualBoundingBoxRight:F?k*N-P:0,actualBoundingBoxAscent:F?-O*_-C:0,actualBoundingBoxDescent:F?A*_+C:0,fontBoundingBoxAscent:v-C,fontBoundingBoxDescent:y+C,emHeightAscent:v-C,emHeightDescent:y+C,alphabeticBaseline:-C,hangingBaseline:.8*v-C,ideographicBaseline:-y-C}}var c0=new WeakMap,l0=e=>e instanceof G&&e.array instanceof Float32Array&&e.itemSize===3&&!e.normalized;function u0(t){let n=t.geometry,r=n.attributes.position,i=n.morphAttributes.position;if(Object.values(n.attributes).some(e=>!(e instanceof G))||!n.morphTargetsRelative||!l0(r)||!i?.length||n.morphAttributes.normal||n.morphAttributes.color||i.length!==t.morphTargetInfluences?.length||!i.every(e=>l0(e)&&e.count===r.count))return;let a=new ue;for(let[e,t]of Object.entries(n.attributes))a.setAttribute(e,t.clone());n.index&&a.setIndex(n.index.clone());for(let e of n.groups)a.addGroup(e.start,e.count,e.materialIndex);a.setDrawRange(n.drawRange.start,n.drawRange.count);let o=a.getAttribute(`position`);o.setUsage(e);let s=i,c=new Float32Array(i.length);return{mesh:t,source:n,geometry:a,update:function(){let e=t.morphTargetInfluences;if(!c.some((t,n)=>t!==Math.fround(e[n])))return;c.set(e);let n=o.array;n.set(r.array);for(let e=0;e<c.length;e++){let t=c[e];if(!t)continue;let r=s[e].array;for(let e=0;e<n.length;e++)n[e]+=Math.fround(r[e]*t)}o.needsUpdate=!0}}}var d0=class{entries=new Map;constructor(e){c0.set(e,this)}sync(e){let t=0,n=0;for(let r of e){let e=r.geometry.attributes.position.count;t+=e,n+=e*r.morphTargetInfluences.length}if(t>131072||n>524288)this.dispose();else{for(let[t,n]of this.entries)e.includes(t)||(n.geometry.dispose(),this.entries.delete(t));for(let t of e)if(!this.entries.has(t)){let e=u0(t);e&&this.entries.set(t,e)}}}draw(e){try{for(let e of this.entries.values())e.update(),e.mesh.geometry=e.geometry;e()}finally{for(let e of this.entries.values())e.mesh.geometry=e.source}}dispose(){for(let e of this.entries.values())e.geometry.dispose();this.entries.clear()}},f0=new WeakMap,p0=new WeakSet;function m0(e,t){return(!t||p0.has(t))&&p0.add(e),e}function h0(e){let t=f0.get(e);t?t.add(e):e.dispose()}var g0=new WeakMap,_0=new WeakMap;function ev(e){return _0.get(e)?.()??null}function tv(e){g0.get(e)?.()}function nv(e,t){let n=new Set,r=new Set,i=rv();_0.set(e,()=>i.stats(n.size,r.size));function a(){for(let e of n)f0.delete(e);n.clear();for(let e of r)e.dispose();r.clear()}g0.set(e,function(){if(a(),e.xr.isPresenting)return;let i=new Set;t.traverseVisible(t=>{if(t instanceof lr)for(let a of Array.isArray(t.material)?t.material:[t.material]){if(n.size>=64||!p0.has(a)||f0.has(a))continue;let t=e.properties?.get?.(a);if(!t||typeof t!=`object`||!(`programs`in t)||!(t.programs instanceof Map))continue;let o=Array.from(t.programs.values(),e=>e?.id);if(!o.length||!o.every(Number.isInteger))continue;let s=o.sort().join(`,`);i.has(s)||(i.add(s),n.add(a),f0.set(a,r))}})});let o=e.renderBufferDirect,s=function(t,n,r,a,s,c){let l=e.getRenderTarget(),u=s instanceof lr&&a instanceof gr&&a.type===`MeshStandardMaterial`&&p0.has(a)&&!a.transparent&&e.toneMapping===0&&l?.texture.generateMipmaps&&!(`isWebGLCubeRenderTarget`in l);o.call(e,t,n,r,u?i.variant(a):a,s,c)};return{release:a,enter(){!e.xr.isPresenting&&e.renderBufferDirect===o&&(e.renderBufferDirect=s)},leave(){e.renderBufferDirect===s&&(e.renderBufferDirect=o)},reset(){a(),i.reset()}}}function rv(e=!1){let t=new Map,n=0,r=0,i=0,a=0;function o({target:e}){if(!(e instanceof gr))return;e.removeEventListener(`dispose`,o);let n=t.get(e);n&&(t.delete(e),i++,n.copy.dispose())}function s(e,t){`defines`in e&&e.defines&&typeof e.defines==`object`&&Object.assign(t,{defines:{...e.defines}})}return{variant:function(i,c){if(e&&!p0.has(i))return i;let l=t.get(i);if(l&&l.version!==i.version&&(o({target:i}),l=void 0),l)r++;else{if(t.size>=512)return i;let r=i.clone();if(s(i,r),r.onBeforeCompile=i.onBeforeCompile,r.customProgramCacheKey=i.customProgramCacheKey,t.set(i,l={copy:r,version:i.version,scope:c}),n++,a=Math.max(a,t.size),i.addEventListener(`dispose`,o),e)return r}let{copy:u}=l;return e?(c&&l.scope===c||(u.copy(i),s(i,u),l.scope=c),u):(u.color.copy(i.color),u.emissive.copy(i.emissive),u.emissiveIntensity=i.emissiveIntensity,u.side=i.side,u.opacity=i.opacity,u.alphaMap=i.alphaMap,u.alphaTest=i.alphaTest,u)},stats:(e,t)=>function(e,t,n,r,i,a){return{allocations:e,reuses:t,releases:n,resident:e-n,peak:r,held:i,pending:a}}(n,r,i,a,e,t),reset(){for(let e of t.keys())o({target:e})}}}function iv(e){let t=e.userData.surface;if(t===`skin`||t===`eye`||t===`hair`||t===`oral`||t===`fabric`||t===`standard`)return t;let n=e.name;return/^(bodySkin|paleSkin|headSkin)$/.test(n)?`skin`:n===`eyeBallMat`?`eye`:n===`teethMat`||n===`tongueMat`?`oral`:/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(n)?`hair`:/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(n)?`fabric`:`standard`}var av=new WeakMap;function ov(e){return av.get(e)}function sv(e,t){let n=e.clone(!1);n.name=``,n.position.set(0,0,0),n.quaternion.identity(),n.scale.setScalar(1),n.updateMatrix(),n.morphTargetInfluences=e.morphTargetInfluences,n.castShadow=!1,n.onBeforeRender=()=>{n.receiveShadow=e.receiveShadow};let r=t.clone();return r.transparent=!0,r.depthWrite=!1,r.forceSinglePass=!0,r.alphaTest=.05,r.color=t.color,cv(r,`hair`,!0),n.material=r,av.set(e,n),e.add(n),r}function cv(e,t,n=!1){!n&&t===`hair`&&e.alphaTest>0&&(e.alphaTest=.62),e.customProgramCacheKey=()=>`studio-1-`+t+(n?`-tips`:``),e.onBeforeCompile=e=>{let r=(t,n)=>{let r=`#include <`+t+`>`;if(!e.fragmentShader.includes(r))throw Error(`Missing studio hook `+t);e.fragmentShader=e.fragmentShader.replace(r,n+`
`+r)};n&&r(`roughnessmap_fragment`,`if (diffuseColor.a >= .62) discard; diffuseColor.a = .85*smoothstep(.05,.62,diffuseColor.a);`),r(`lights_physical_fragment`,`
#ifdef USE_ROUGHNESSMAP
vec3 packedMR = texture2D(roughnessMap, vRoughnessMapUv).rgb;
float cavity = ${t===`fabric`?`1.0`:`packedMR.r`};
${t===`fabric`?``:`roughnessFactor = roughness * (.55 + .9 * packedMR.g);`}
#else
float cavity = 1.0;
${t===`skin`?`roughnessFactor = .50;`:``}
#endif
${t===`hair`?`roughnessFactor = max(.78, roughnessFactor);`:``}
${t===`fabric`?`
roughnessFactor = max(.65, roughnessFactor);
#ifdef USE_MAP
// Weave relief from the existing albedo, in view-space metres.
vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
vec3 a = cross(dy,normal), b = cross(normal,dx);
float det = dot(dx,a);
float yarn = sampledDiffuseColor.r;
normal = normalize(normal - .00028 * sign(det) *
(a*dFdx(yarn) + b*dFdy(yarn)) / max(abs(det),1e-8));
#endif`:``}
`),r(`opaque_fragment`,`
vec3 nWorld = inverseTransformDirection(normal,viewMatrix);
vec3 reflection = inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
float facing = saturate(dot(normal,geometryViewDir));
float edge = 1.0-facing;
vec3 base = diffuseColor.rgb;
vec3 sky = mix(vec3(.12,.14,.20),vec3(.28,.36,.52),.5+.5*nWorld.y);
float fill = saturate(.48+.35*facing-.28*nWorld.y);
vec3 bounce = sky * (1.0-.45*metalnessFactor) * cavity
+ .23 * fill * vec3(.95,.98,1.02) * (1.0-metalnessFactor);
vec3 environment = mix(vec3(.04,.05,.08),vec3(.18,.28,.44),.5+.5*reflection.y);
bounce = base*bounce + environment * mix(vec3(.04),base,metalnessFactor) *
(.35+.65*edge*edge*edge*edge) * (1.1-.6*material.roughness) * cavity * ${t===`skin`?`.22`:t===`hair`?`.08`:t===`fabric`?`.17`:`1.0`};
outgoingLight += bounce * ambientLightColor - reflectedLight.indirectDiffuse
- (1.0-${t===`skin`?`.32`:t===`hair`?`.035`:t===`fabric`?`.09`:`.65`})*reflectedLight.directSpecular;
${t===`skin`?`
#if NUM_DIR_LIGHTS > 0
float key = dot(normal,directionalLights[0].direction);
float band = smoothstep(-.65,.15,key)*(1.0-smoothstep(.05,.70,key));
outgoingLight += base * (.11*saturate((key+.32)/1.32)+.08*band*vec3(.88,.34,.22))
* mix(directionalLights[0].color,directLight.color,.81);
#endif`:``}
${t===`eye`?`outgoingLight += ambientLightColor * 1.2 * pow(saturate(dot(reflection,normalize(vec3(-.48,.65,.69)))),280.0);`:``}
${t===`fabric`?`outgoingLight += ambientLightColor * sqrt(max(base,vec3(0.0))) * edge*edge*edge * .085;`:``}
${t===`oral`?`outgoingLight *= .45;`:``}
// A soft toe preserves detail in near-black hair and deep fabric dyes.
vec3 x = max(outgoingLight,vec3(0.0));
x += ambientLightColor * .005 / (1.0+20.0*x);
outgoingLight = saturate((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));
`)}}function lv(e){return`
vec2 pDx=dFdx(${e}),pDy=dFdy(${e});
vec2 pA=(3.*pDx+pDy)*.125,pB=(pDx-3.*pDy)*.125;
`}var uv=`
#if defined(USE_ALPHAMAP) && defined(USE_ALPHATEST) && defined(ALPHA_TO_COVERAGE)
{
${lv(`vAlphaMapUv`)}
vec4 pSamples=vec4(texture2D(alphaMap,vAlphaMapUv+pA).g,texture2D(alphaMap,vAlphaMapUv-pA).g,
texture2D(alphaMap,vAlphaMapUv+pB).g,texture2D(alphaMap,vAlphaMapUv-pB).g);
float pArea=dot(step(vec4(alphaTest),pSamples*diffuseColor.a),vec4(.25));
float pCenter=texture2D(alphaMap,vAlphaMapUv).g*diffuseColor.a;
float pBase=smoothstep(alphaTest,alphaTest+max(fwidth(pCenter),1e-5),pCenter);
diffuseColor.a=mix(pBase,pArea,pCoverageFilter);
if(diffuseColor.a==0.)discard;
}
#else
#include <alphamap_fragment>
#include <alphatest_fragment>
#endif
`,dv=`
vec3 pAxes[4];
vec3 pDirection(mat3 basis,vec2 uv0){
vec2 dir=texture2D(pFlow,uv0).rg*2.-1.;
return basis*vec3(dot(dir,dir)<.0001?vec2(0,1):normalize(dir),0.);
}
vec2 pLobes(float arc,float power){
vec2 a=vec2(arc,arc+.18);
return pow(max(vec2(0.),1.-a*a),vec2(power,24.));
}
`,fv=`
{
${lv(`pUv`)}
pAxes[0]=pDirection(pBasis,pUv+pA);
pAxes[1]=pDirection(pBasis,pUv-pA);
pAxes[2]=pDirection(pBasis,pUv+pB);
pAxes[3]=pDirection(pBasis,pUv-pB);
}
`,pv=`
float pPower=mix(12.,92.,pGloss);
vec2 pEnergy=vec2(0.);
for(int i=0;i<4;i++)pEnergy+=.25*pLobes(dot(pAxes[i],pHalf),pPower);
vec2 pFiltered=mix(pLobes(pArc,pPower),pEnergy,pSpecularFilter);
float pPrimary=pFiltered.x;
`,mv;function hv(){if(mv)return mv;let e=new Float32Array(96);for(let t=0;t<32;t++){let n=Math.acos(2*t/31-1);for(let[r,i]of[.36,.19,.11].entries()){let a=0,o=0;for(let e=-48;e<=48;e++){let t=e/32,r=Math.exp(-.5*(t/i)**2);a+=r*Math.max(0,Math.cos(n+t)),o+=r}e[t*3+r]=a/o}}return mv=e}function gv(e,t,n=!1){let r=t===`quality`,i=t===`performance`,a=`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`;return e===`skin`?i?a:`
vec3 pHalf=normalize(directLight.direction+geometryViewDir+vec3(0.,0.,1e-7));
float pFacing=saturate(dot(geometryNormal,pHalf));
float pCos=dot(geometryNormal,directLight.direction);
float pFresnel=.04+.96*pow(1.-saturate(dot(geometryViewDir,pHalf)),5.);
float pX=clamp((1.+pCos)*15.5,0.,31.);
int pI=min(int(pX),30);
vec3 pScatter=mix(pProfile[pI],pProfile[pI+1],pX-float(pI));
${r?`
vec3 pNarrow=vec3(.20,.10,.06);
pScatter=mix(pScatter,max(vec3(0.),vec3(pCos)+pNarrow)/((1.+pNarrow)*(1.+pNarrow)),.36);
pScatter+=.42*max(-pCos,0.)*exp(-pThickness*vec3(3.,7.,12.))*
(.4+.6*pow(saturate(dot(-directLight.direction,geometryViewDir)),3.));`:``}
reflectedLight.directDiffuse+=directLight.color*BRDF_Lambert(material.diffuseColor)*
mix(vec3(max(pCos,0.)),pScatter,pScattering);
reflectedLight.directSpecular+=irradiance*pFresnel*pGloss*
(.28*pow(pFacing,18.)+${r?`1.8*pow(pFacing,175.)`:`0.`});
`:e===`hair`&&!i?`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
vec3 pHalf=normalize(directLight.direction+geometryViewDir+vec3(0.,0.,1e-7));
float pFacing=saturate(dot(geometryNormal,pHalf));
float pCos=dot(geometryNormal,directLight.direction);
float pFresnel=.04+.96*pow(1.-saturate(dot(geometryViewDir,pHalf)),5.);
float pArc=dot(pTangent,pHalf);
${n?pv+`float pSecondary=`+(r?`pFiltered.y`:`0.`)+`;`:`
float pPrimary=pow(max(0.,1.-pArc*pArc),mix(12.,92.,pGloss));
float pShifted=pArc+.18;
float pSecondary=${r?`pow(max(0.,1.-pShifted*pShifted),24.)`:`0.`};
`}
reflectedLight.directSpecular+=irradiance*pGloss*(.3+.7*pStrand)*
(.28*pPrimary+material.diffuseColor*.32*pSecondary);
`:[`eye`,`tear`,`lip`,`oral`].includes(e)&&!i?`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
vec3 pHalf=normalize(directLight.direction+geometryViewDir+vec3(0.,0.,1e-7));
float pFacing=saturate(dot(geometryNormal,pHalf));
float pCos=dot(geometryNormal,directLight.direction);
float pFresnel=.04+.96*pow(1.-saturate(dot(geometryViewDir,pHalf)),5.);
reflectedLight.directSpecular+=irradiance*pMoisture*pFresnel*
(${e===`lip`||e===`oral`?`1.1*pow(pFacing,64.)`:`3.8*pow(pFacing,240.)`});
`:a}var _v=`
mat3 portraitFrame(vec3 n,vec3 position,vec2 st){
vec3 dx=dFdx(position),dy=dFdy(position);
vec2 u=dFdx(st),v=dFdy(st);
float hand=u.x*v.y-u.y*v.x<0.?-1.:1.;
vec3 t=(dx*v.y-dy*u.y)*hand;
t-=n*dot(t,n);
if(dot(t,t)<1e-20)t=cross(n,abs(n.z)<.95?vec3(0,0,1):vec3(0,1,0));
t=normalize(t);
return mat3(t,hand*cross(n,t),n);
}
`;function ey(e,t){return[e.role,t,!!e.flow,!!e.coverage,!!e.detail,!!e.poreNormal,!!e.wrinkleNormal,!!e.coverageFilter,!!e.specularFilter,...(e.layers??[]).map(e=>[!!e.mask,!!e.normal].join(`/`))].join(`:`)}function ty(e,t,n){function r(t,n){e[t]?e[t].value=n:e[t]={value:n}}function i(t,n){e[t]||r(t,new V),e[t].value.setHex(n??0xffffff)}r(`pGloss`,t.gloss??.55),t.coverageFilter&&r(`pCoverageFilter`,t.coverageFilter),t.specularFilter&&r(`pSpecularFilter`,t.specularFilter),r(`pScattering`,t.scattering??.75),r(`pMoisture`,t.moisture??.7),r(`pDepth`,t.irisDepth??.5),r(`pThicknessScale`,t.thickness??.6),r(`pExpression`,t.expression??0),r(`pTransition`,t.transition??.5),i(`pRoot`,t.rootColor),i(`pTip`,t.tipColor),i(`pTintA`,t.highlight),i(`pTintB`,t.secondaryHighlight);for(let[e,i]of Object.entries({pFlow:t.flow,pDetail:t.detail,pPores:t.poreNormal,pWrinkle:t.wrinkleNormal}))i&&r(e,n(i));t.layers?.forEach((e,t)=>{r(`pWeight`+t,e.strength??1),r(`pTinted`+t,e.color===void 0?0:1),r(`pRough`+t,e.roughness??-1),i(`pColor`+t,e.color),e.mask&&r(`pMask`+t,n(e.mask)),e.normal&&r(`pNormal`+t,n(e.normal))})}function ny(e,t,n){let r=t===`performance`,i=t===`quality`,a=e.role===`hair`,o=`vec4 pD=`+(e.detail?`texture2D(pDetail,pUv);`:`vec4(1.,.5,1.,0.);`)+`pThickness=pD.r*pThicknessScale;diffuseColor.rgb*=pD.b;
`,s=``,c=e.detail?`roughnessFactor*=.5+pD.g;`:``;a&&(o+=`vec4 pCard=texture2D(alphaMap,pUv);
vec4 pF=texture2D(pFlow,pUv);
pStrand=pCard.a;
float pBlend=smoothstep(max(0.,pTransition-.24),min(1.,pTransition+.24),pCard.b);
diffuseColor.rgb*=mix(pRoot,pTip,pBlend)*mix(vec3(1.),pTintA,pF.b)*mix(vec3(1.),pTintB,pF.a);
diffuseColor.rgb*=(.72+.28*pCard.r)*(.94+.12*pStrand);
`,s+=`vec2 pDir=pF.rg*2.-1.;pTangent=pBasis*vec3(dot(pDir,pDir)<.0001?vec2(0,1):normalize(pDir),0.);`,c+=`roughnessFactor=mix(.87,.42,pGloss);`),e.role===`skin`&&(c+=`roughnessFactor=max(.42,roughnessFactor);`,r||(o+=`diffuseColor.rgb*=1.-.18*pExpression*pD.a;`),e.poreNormal&&!r&&(s+=`normal=normalize(normal+pBasis[0]*(texture2D(pPores,pUv).x-.5)+pBasis[1]*(texture2D(pPores,pUv).y-.5));`),e.wrinkleNormal&&i&&(s+=`normal=normalize(normal+pBasis*vec3(texture2D(pWrinkle,pUv).xy*2.-1.,0.)*pExpression*pD.a);`)),[`eye`,`lip`,`oral`,`tear`].includes(e.role)&&(c+=`roughnessFactor=mix(roughnessFactor,.09,pMoisture);`),e.layers?.forEach((e,t)=>{let n=`pW`+t;o+=`float ${n}=pWeight${t}${e.mask?`*texture2D(pMask`+t+`,pUv).r`:``};
diffuseColor.rgb=mix(diffuseColor.rgb,pColor${t},${n}*pTinted${t});`,c+=`if(pRough${t}>=0.)roughnessFactor=mix(roughnessFactor,pRough${t},${n});`,e.normal&&(s+=`normal=normalize(normal+pBasis*vec3(texture2D(pNormal${t},pUv).xy*2.-1.,0.)*${n});`)});let l=e.role===`eye`&&i&&!n?`
#ifdef USE_MAP
#ifdef FLAT_SHADED
vec3 pN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
#else
vec3 pN=normalize(vNormal);
#endif
mat3 pEyeBasis=portraitFrame(pN,-vViewPosition,vMapUv);
vec3 incidentRay=isOrthographic?vec3(0.,0.,-1.):-normalize(vViewPosition);
vec3 pRay=refract(incidentRay,pN,1./1.376);
vec2 pOffset=vec2(dot(pRay,pEyeBasis[0]),dot(pRay,pEyeBasis[1]))*.035*pDepth;
vec4 sampledDiffuseColor=texture2D(map,clamp(vMapUv+pOffset,0.,1.));
diffuseColor*=sampledDiffuseColor;
#endif
`:`#include <map_fragment>`;return{color:o,eye:l,rough:c,normal:s?`mat3 pBasis=portraitFrame(normal,-vViewPosition,pUv);`+s:``}}var ry=e=>e.replace(`varying vec3 vColor;`,`centroid varying vec3 vColor;`),iy=ry(X.color_pars_vertex),ay=ry(X.color_pars_fragment);function oy(e,t,n=e=>e){let r={};ty(r,e,n);let i=Object.entries(r).map(([e,{value:t}])=>`uniform `+(typeof t==`number`?`float`:t instanceof V?`vec3`:`sampler2D`)+` `+e+`;`).join(`
`),a=e.role===`skin`&&t!==`performance`;a&&(r.pProfile={value:hv()});let o=ey(e,t),s=e.role;return{update:e=>ty(r,e,n),bind(n,c=!1){let l=n.onBeforeCompile,u=n.customProgramCacheKey(),{color:d,normal:f,rough:p,eye:m}=ny(e,t,c),h=!!e.specularFilter&&!c&&t!==`performance`;n.customProgramCacheKey=()=>u+`-portrait1-`+o,n.onBeforeCompile=function(o,c){l.call(this,o,c),s===`hair`&&n.vertexColors&&o.vertexShader.includes(`#include <color_pars_vertex>`)&&o.fragmentShader.includes(`#include <color_pars_fragment>`)&&(o.vertexShader=o.vertexShader.replace(`#include <color_pars_vertex>`,iy),o.fragmentShader=o.fragmentShader.replace(`#include <color_pars_fragment>`,ay)),Object.assign(o.uniforms,r),o.vertexShader=`varying vec2 pUv;
`+o.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
pUv=uv;`),e.coverageFilter&&(o.fragmentShader=o.fragmentShader.replace(`#include <alphatest_fragment>`,``).replace(`#include <alphamap_fragment>`,uv)),o.fragmentShader=i+(a?`
uniform vec3 pProfile[32];`:``)+`
varying vec2 pUv;float pThickness,pStrand;vec3 pTangent;
`+_v+(h?dv:``)+o.fragmentShader.replace(`#include <map_fragment>`,m).replace(`#include <color_fragment>`,`#include <color_fragment>
`+d+`
`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
`+p+`
`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
`+f+(h?fv:``)+`
`).replace(`#include <lights_physical_pars_fragment>`,X.lights_physical_pars_fragment.replace(`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`,gv(s,t,h)))}}}}var sy=new WeakMap;function cy(e,t,n=!1){let r=sy.get(e);r&&(sy.get(t)!==r&&(r.program.bind(t,n),sy.set(t,r)),t.alphaMap=e.alphaMap,t.alphaTest=e.alphaTest,n&&(t.opacity=e.opacity,t.depthWrite=e.depthWrite,t.alphaToCoverage=e.alphaToCoverage))}function ly(e){return sy.has(e)}function uy(e,t){if(!ly(e)||!e.alphaTest||!e.alphaMap)return t;let n=t.clone();return n.side=e.side,n.customProgramCacheKey=()=>`portrait-coverage-`+!!e.map,n.onBeforeCompile=t=>{t.uniforms.pCoverage={value:e.alphaMap},t.uniforms.pLimit={value:e.alphaTest/Math.max(1e-6,e.opacity)},e.map&&(t.uniforms.pAlpha={value:e.map});let n=/void main\s*\(\s*\)\s*\{/;t.vertexShader=`varying vec2 pUV;
`+t.vertexShader.replace(n,`void main(){pUV=uv;`),t.fragmentShader=`varying vec2 pUV;uniform sampler2D pCoverage,pAlpha;uniform float pLimit;
`+t.fragmentShader.replace(n,`void main(){if(texture2D(pCoverage,pUV).g`+(e.map?`*texture2D(pAlpha,pUV).a`:``)+`<pLimit)discard;`)},n}function dy(e){let t=new Map;function n(e){let n=e,r=t.get(n);return r?r.version!==n.version&&(r.local.copy(n),r.version=n.version):(r={local:n.clone(),version:n.version,used:!0},t.set(n,r)),r.used=!0,r.local}let r=new Map,i=new Map,a=new Map,o=new Set;function s(){for(let[e,t]of i)e.material=t;for(let[e,t]of a)e.visible=t;a.clear(),i.clear(),o.clear();for(let e of t.values())e.used=!1}function c(){for(let[e,n]of t)n.used||(n.local.dispose(),t.delete(e));for(let[e,t]of r)if(!o.has(e)){for(let e of t.values())h0(e.material);r.delete(e)}}return{reset:s,dispose(){s(),c()},apply(t){let s=t.quality??`balanced`;function l(e){let i=Object.hasOwn(t.materials,e.name)&&t.materials[e.name];if(!i||!(e instanceof gr)||i.role===`hair`&&(!i.coverage||!i.flow))return e;o.add(e);let a=ey(i,s),c=r.get(e);c||r.set(e,c=new Map);let l=c.get(s);if(!l||l.key!==a){l&&h0(l.material);let t=m0(e.clone(),e),r=oy(i,s,n);r.bind(t),l={key:a,program:r,material:t},sy.set(t,l),c.set(s,l)}else l.program.update(i);let u=l.material;return u.color.copy(e.color),u.opacity=e.opacity,i.coverage&&(u.alphaMap=n(i.coverage),u.alphaTest=e.alphaTest||.42,u.alphaToCoverage=!0),u}for(let t of e){let e=t.material,n=Array.isArray(e)?e.map(l):l(e);if(n!==e){let r=ov(t);r&&(a.set(r,r.visible),r.visible=!1),i.set(t,e),t.material=n}}c()}}}var fy=new WeakMap,py=new WeakSet;function my(e){if(py.has(e.object))return-1;let t=fy.get(e.object),n=e.material;return t&&n.type!==`MeshToonMaterial`&&ly(n)?t.rank+.5:t&&(n.type===`MeshToonMaterial`||t.slot?.base===n||t.slot?.tint===n||t.local===n||Array.isArray(t.local)&&t.local.includes(n))?t.rank:e.material.id}function hy(e,t){return e.groupOrder-t.groupOrder||e.renderOrder-t.renderOrder||my(e)-my(t)||e.material.id-t.material.id||e.z-t.z||e.id-t.id}function gy(e){e?.forEach(e=>e.dispose()),e?.clear()}function _y(e,t,n,r=!1){let i=new Set,a=new Map,o=[];function s(e){let n=e.clone();return r&&m0(n),t&&n instanceof gr&&cv(n,iv(n)),n}function c(e){let t=s(e);return i.add(t),t instanceof gr&&a.set(t,t.color.clone()),t}let l=n&&e.length?new q().id:0,u=0;for(let r of e){let a=l+u++/(2*e.length),d=r.material,f=t&&d instanceof gr&&d.alphaTest>0&&iv(d)===`hair`;if(n&&d instanceof gr&&d.type===`MeshStandardMaterial`&&!d.transparent&&d.depthWrite&&!f){let e=n.get(d);e||n.set(d,e=s(d)),r.material=e;let t={mesh:r,base:e};o.push(t),fy.set(r,{rank:a,slot:t})}else r.material=Array.isArray(d)?d.map(c):c(d),n&&fy.set(r,{rank:a,local:r.material}),f&&r.material instanceof gr&&i.add(m0(sv(r,r.material),r.material))}let d=!1;return{update(e,t=!1){for(let[t,n]of a){let r=e?.[t.name];typeof r==`number`?t.color.setHex(r):t.color.copy(n)}if(t||e||d){d=!1;for(let n of o){let r=e?.[n.base.name];t||typeof r==`number`?(n.tint||i.add(n.tint=s(n.base)),typeof r==`number`?n.tint.color.setHex(r):n.tint.color.copy(n.base.color),n.mesh.material=n.tint,d=!0):n.mesh.material=n.base}}},dispose(){if(i.forEach(h0),i.clear(),n)for(let t of e)fy.delete(t)}}}var e2=new WeakMap,t2=new WeakMap;function n2(e,t){let n=new Set(t),r=e=>n.has(e)&&e.children.every(r);t2.set(e,t.filter(e=>!(e.parent&&n.has(e.parent))&&r(e)));let i=()=>t2.delete(e);for(let e of t)e.addEventListener(`childadded`,i)}function r2(e){let t=[];for(let n of e.children){let e=t2.get(n);if(e)for(let n of e)n.visible&&(n.visible=!1,t.push(n))}return()=>{for(let e of t)e.visible=!0}}function i2(e){return e?e2.get(e):void 0}function a2(e,t,n){let r=e2.get(e);e2.set(e,t);try{return n()}finally{r?e2.set(e,r):e2.delete(e)}}function o2(e,t){let n=e.update.bind(e),r=new Float64Array(32*e.bones.length),i=!1,a=e.boneMatrices,o=e.boneTexture,s;e.update=()=>{let c=!i||a!==e.boneMatrices||o!==e.boneTexture,l=t&&i2(t);if(c||!l||l!==s){s=l;for(let t=0;t<e.bones.length;t++){let n=e.bones[t].matrixWorld.elements,i=e.boneInverses[t].elements,a=t*32;if(!c){for(let e=0;e<16;e++)if(n[e]!==r[a+e]||i[e]!==r[a+e+16]){c=!0;break}}c&&(r.set(n,a),r.set(i,a+16))}c&&(i=!1,n(),a=e.boneMatrices,o=e.boneTexture,i=!0)}}}var s2=new WeakMap;function c2(e){return s2.get(e)??0}function l2(e){let t=[];e.meshes.forEach((n,r)=>{if(!n)return;let{attributes:i,morphAttributes:a}=n.geometry,o=a.position;if(!o||o.length<3||o.length>16||a.normal||a.color||o.some(e=>e.itemSize!==3||e.count!==i.position.count))return;let s=[];for(let e=0;e<i.position.count;e++)o.some(t=>t.getX(e)!==0||t.getY(e)!==0||t.getZ(e)!==0)&&s.push(e);s.length<1024||t.push({mesh:n,offset:e.offsets[r],vertices:s})});let n=t.sort((e,t)=>t.vertices.length-e.vertices.length).slice(0,3);for(let{mesh:e,vertices:t}of n){let n=e.geometry.attributes.position.count;if(t.length*2>n)for(let e=0;e<n;e++)t[e]=e}return n}function u2(e,t,n){let r=l2(t),i=r.reduce((e,t)=>e+t.vertices.length,0),a=Math.max(0,...r.map(e=>e.mesh.geometry.morphAttributes.position.length));if(!i||Math.max(i,n)>e.capabilities.maxTextureSize)return;let o=r.reduce((e,t)=>e+t.mesh.geometry.attributes.position.count,0),s=i*(16*(n+a)+20)+4*o+8*t.count;if(s>50331648-c2(e))return;let c=new Float32Array(i*3),l=new Float32Array(i*2),u=new Float32Array(i*a*4),d=new Map,f=0;for(let{mesh:e,offset:t,vertices:n}of r){let r=e.geometry.attributes.position,a=e.geometry.morphAttributes.position,o=n.length===r.count?f:new Float32Array(r.count);for(let e of n)typeof o!=`number`&&(o[e]=f+1),c[f*3]=r.getX(e),c[f*3+1]=r.getY(e),c[f*3+2]=r.getZ(e),l[f*2]=t,l[f*2+1]=a.length,a.forEach((t,n)=>{let r=(n*i+f)*4;u[r]=t.getX(e),u[r+1]=t.getY(e),u[r+2]=t.getZ(e)}),f++;d.set(e,typeof o==`number`?o:new G(o,1))}let p=new fr(u,i,a,M,W);p.needsUpdate=!0;let m=new ci(i,n,{type:W,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,minFilter:J,magFilter:J}),h=new to,g=new cr(new Float32Array(t.count*2),2);h.setAttribute(`position`,new G(c,3)),h.setAttribute(`shapeInfo`,new G(l,2)),h.setAttribute(`job`,g);let _=0;for(let e of d.values())typeof e!=`number`&&h.setAttribute(`lookup`+_++,e);let v=new ta({depthTest:!1,depthWrite:!1,blending:0,uniforms:{delta:{value:p},poses:{value:t.poses.map}},vertexShader:`
attribute vec2 shapeInfo,job;
uniform highp sampler2D delta;
uniform highp sampler2DArray poses;
varying vec3 result;
void main(){
int row=int(job.x);
vec3 p=position;
for(int i=0;i<int(shapeInfo.y);++i){
int k=int(shapeInfo.x)+i;
float w=texelFetch(poses,ivec3(k/4,row%${t.layerHeight},row/${t.layerHeight}),0)[k%4];
if(w!=0.)p+=texelFetch(delta,ivec2(gl_VertexID,i),0).xyz*w;
}
result=p;
gl_Position=vec4((vec2(gl_VertexID,job.y)+.5)*2./vec2(${i}.,${n}.)-1.,0.,1.);
gl_PointSize=1.;
}`,fragmentShader:`varying vec3 result; void main(){gl_FragColor=vec4(result,1.);}`}),y=new la,b=new ri,x=new or(h,v);x.frustumCulled=!1,y.add(x),s2.set(e,c2(e)+s);let S=!1;return{indices:d,texture:m.texture,jobs:g,draw(t){if(!t)return;h.instanceCount=t,g.needsUpdate=!0;let n=e.getRenderTarget(),r=e.autoClear,i=e.getActiveCubeFace(),a=e.getActiveMipmapLevel();try{if(e.autoClear=!1,e.setRenderTarget(m),!S){let t=e.getContext();if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error(`Float framebuffer unavailable`);S=!0}e.render(y,b)}finally{e.setRenderTarget(n,i,a),e.autoClear=r}},dispose(){s2.set(e,c2(e)-s),m.dispose(),p.dispose(),v.dispose(),h.dispose()}}}var d2=new WeakMap;function f2(e){return d2.get(e)}var p2=class{#e=new Map;#t=[];constructor(e){for(let t=e-1;t>=0;t--)this.#t.push(t)}retain(e,t){for(let[n,r]of this.#e)!e.has(n)&&!t?.has(n)&&(this.#e.delete(n),this.#t.push(r))}slot(e,t){let n=this.#e.get(e);if(n!==void 0)return n;let r=this.#t.pop();if(r===void 0)throw Error(`Shape capacity exceeded`);return t(r),this.#e.set(e,r),r}},m2=class{#e=new Set;#t=new Set;#n;#r;#i=!1;#a=!1;#o=0;#s;#c=()=>this.dispose();update(e,t){if(this.#a)return;if(!t||!e.ordered||t.xr.isPresenting){this.#n&&this.dispose();return}let n=e.instances.data.length/e.count,r=new Set,i=0,a=0;for(let t=0;t<e.count;t++){let o=e.placements[e.instances.data[t*n+16]];this.#e.has(o)?i++:this.#t.has(o)&&a++,r.add(o)}let o=e.count*.75;try{if(this.#o=i+a<o?this.#o+1:0,this.#o){if(!this.#n)return;if(this.#o>2){this.dispose();return}}if(!this.#n){if(t.capabilities.maxVertexTextures<4||t.capabilities.maxAttributes<16||!t.extensions.has(`EXT_color_buffer_float`)){this.#a=!0;return}this.#i=i<o;let n=e.count*(this.#i?2:1);if(this.#n=u2(t,e,n),!this.#n){this.#a=!0;return}this.#s=t,t.domElement.addEventListener(`webglcontextlost`,this.#c),this.#r=new p2(n);for(let[e,t]of this.#n.indices)typeof t!=`number`&&e.geometry.setAttribute(`shapeIndex`,t),d2.set(e.material,{texture:this.#n.texture,start:typeof t==`number`?t:void 0}),e.material.needsUpdate=!0}let s=this.#n,c=this.#r;c.retain(r,this.#i?this.#e:void 0);let l=0;for(let t=0;t<e.count;t++){let r=e.instances.data[t*n+16],i=c.slot(e.placements[r],e=>s.jobs.setXY(l++,r,e));e.transforms.shape(t,i)}s.draw(l)}catch(e){this.dispose(),this.#a=!0,console.warn(`Maverick shape cache unavailable, using ordinary morphs`,e)}finally{this.#t=this.#e,this.#e=r}}dispose(){if(this.#s?.domElement.removeEventListener(`webglcontextlost`,this.#c),this.#s=void 0,this.#o=0,this.#n){for(let e of this.#n.indices.keys())d2.delete(e.material),e.material.dispose(),e.material.needsUpdate=!0,e.geometry.hasAttribute(`shapeIndex`)&&e.geometry.deleteAttribute(`shapeIndex`);this.#n.dispose()}this.#r=this.#n=void 0,this.#e=new Set,this.#t=new Set}};function h2(e,t){if(!t)return``;if(t>16)return`
for(int i=0;i<MORPHTARGETS_COUNT;i++){
int k=morphOffset+i;
morphTargetInfluences[i]=texelFetch(poseTable,poseCoord(k/4,poseRow),0)[k%4];
}`;let n=[],r=e%4;for(let e=0;e<t;e++){let t=Math.floor((r+e)/4),i=`xyzw`[(r+e)%4];e&&i!==`x`||n.push(`vec4 weights${t}=texelFetch(poseTable,poseCoord(morphOffset/4+${t},poseRow),0);`),n.push(`morphTargetInfluences[${e}]=weights${t}.${i};`)}return n.join(`
`)}function g2(e,t,n,r,i,a,o,s,c=!1,l=!1,u=!1,d){let f=s instanceof Int32Array,p=!u&&r.image.height<8,m=p&&d,h=s===void 0?`varying vec3 actorTint;`:``,g=f,_=o&&o<=16?o+`-`+i%4:`generic`,v=n.image.height+`-`+e.customProgramCacheKey()+`-`+_+(c?`-sparse`:``)+(u?`-affine`:p?`-full`:``);return t.customProgramCacheKey=()=>v+`-actor-batch-`+(f2(t)?.start??(f2(t)?`s`:`n`))+`-`+Number(g)+Number(l)+`-`+a+`-`+(f?`ordered`:s===void 0?`solid`:`single`),t.onBeforeCompile=(d,_)=>{e.onBeforeCompile.call(e,d,_),Object.assign(d.uniforms,{poseTable:{value:n},actorTable:{value:r},morphOffset:{value:i}});let v=g&&f2(t),y=X.morphtarget_pars_vertex.replace(`uniform float morphTargetBaseInfluence;`,``).replace(`uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];`,``);if(d.vertexShader=d.vertexShader.replace(`#include <morphtarget_pars_vertex>`,y).replace(`#include <skinbase_vertex>`,X.skinbase_vertex.replace(/getBoneMatrix\( skinIndex\.([xyzw]) \)/g,(e,t)=>a&1<<`xyzw`.indexOf(t)?e:`mat4(0.)`)).replace(`#include <skinning_pars_vertex>`,`
uniform highp sampler2D actorTable;
uniform highp sampler2DArray poseTable;
ivec3 poseCoord(int x,int row){
return ivec3(x,row%${n.image.height},row/${n.image.height});
}
uniform mat4 bindMatrix;
uniform int morphOffset;
${m?``:s===void 0?`attribute vec3 batchTint;`:f?`uniform int actorSlots[64];`:`uniform int actorSlot;`}
${f?``:g?`attribute vec4 shiftBind,shiftView;`:s===void 0?`
attribute vec4 cast0,cast1,cast2,cast3,cast4,cast5,cast6,cast7,cast8;
mat4 affineCast(vec4 a,vec4 b,vec4 c){
return mat4(vec4(a.xyz,0.),vec4(a.w,b.xy,0.),vec4(b.zw,c.x,0.),vec4(c.yzw,1.));
}`:`uniform mat4 bindMatrixInverse;`}
${h}
int poseRow;
vec4 actorVec(int x){return texelFetch(actorTable,ivec2(x,${f?`actorSlots[gl_InstanceID]`:s===void 0?`gl_InstanceID`:`actorSlot`}),0);}
mat4 actorMatrix(int x){return mat4(actorVec(x),actorVec(x+1),actorVec(x+2),actorVec(x+3));}
mat4 getBoneMatrix(float joint){
int start=int(joint)*3;
vec4 a=texelFetch(poseTable,poseCoord(start,poseRow),0);
vec4 b=texelFetch(poseTable,poseCoord(start+1,poseRow),0);
vec4 c=texelFetch(poseTable,poseCoord(start+2,poseRow),0);
return mat4(${u?`vec4(a.xyz,0.),vec4(b.xyz,0.),vec4(c.xyz,0.),vec4(a.w,b.w,c.w,1.)`:`a,b,c,`+(p?`actorVec(5+int(joint))`:`vec4(actorVec(5+int(joint)).xyz,1.)`)});
}
`).replace(`void main() {`,`void main() {
${m?`actorTint=vec3(float(gl_InstanceID));`:s===void 0?`actorTint=batchTint;`:``}
${f?`vec4 shiftView=actorVec(4); vec4 shiftBind=vec4(shiftView.x,-actorVec(3).xyz);`:``}
${g?`
poseRow=int(shiftBind.x);
mat4 castWorld=mat4(1.);
castWorld[3].xyz=-shiftBind.yzw;
mat4 castView=modelViewMatrix;
castView[3].xyz=shiftView.yzw;
#define modelMatrix castWorld
#define modelViewMatrix castView
`:s===void 0?`
poseRow=int(cast8.y);
mat4 castWorld=actorMatrix(0);
mat4 castInverse=affineCast(cast0,cast1,cast2);
mat4 castView=affineCast(cast3,cast4,cast5);
mat3 castNormal=mat3(cast6.xyz,vec3(cast6.w,cast7.xy),vec3(cast7.zw,cast8.x));
#define bindMatrixInverse castInverse
#define modelMatrix castWorld
#define modelViewMatrix castView
#define normalMatrix castNormal
`:`poseRow=int(actorVec(4).x);`}
#ifdef USE_MORPHTARGETS
float morphTargetBaseInfluence=1.;
float morphTargetInfluences[MORPHTARGETS_COUNT];
${v?``:h2(i,o)}
#endif
`),g){let e=X.skinning_vertex.replace(`bindMatrix * vec4`,`vec4`).replace(`( bindMatrixInverse * skinned ).xyz`,`skinned.xyz + shiftBind.yzw * skinned.w`),t=X.skinnormal_vertex.replace(`skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;`,``);if(l){let n=e=>e.replaceAll(`skinWeight.x`,`1.`).replace(/skinWeight\.[yzw]/g,`0.`);e=n(e),t=n(t)}d.vertexShader=d.vertexShader.replace(`#include <skinning_vertex>`,e).replace(`#include <skinnormal_vertex>`,t)}if(v){d.uniforms.localShapes={value:v.texture};let e=v.start===void 0,t=e?`int(shapeIndex)-1`:`gl_VertexID+`+v.start;d.vertexShader=(e?`attribute float shapeIndex; `:``)+`uniform highp sampler2D localShapes;
`+d.vertexShader.replace(`#include <morphtarget_vertex>`,(e?`if(shapeIndex>0.) `:``)+`transformed=texelFetch(localShapes,ivec2(`+t+`,int(shiftView.x)),0).xyz;`)}else if(c){d.vertexShader=`attribute float hasMorph;
`+d.vertexShader;for(let e of[`morphtarget_vertex`,`morphnormal_vertex`,`morphcolor_vertex`]){let t=`#include <`+e+`>`;d.vertexShader=d.vertexShader.replace(t,`if(hasMorph>0.){
`+t+`
}`)}}s===void 0?(m&&(d.uniforms.tints={value:m}),d.fragmentShader=h+(m?`uniform vec3 tints[7];`:``)+`
`+d.fragmentShader.replace(`vec4 diffuseColor = vec4( diffuse, opacity );`,`vec4 diffuseColor = vec4( `+(m?`tints[int(actorTint.x+.5)]`:`actorTint`)+`, opacity );`)):d.uniforms[f?`actorSlots`:`actorSlot`]={value:s}},e=>{e!==g&&(g=e,t.needsUpdate=!0)}}function _2(e){let t=e.getAttribute(`skinWeight`);if(!t||t.itemSize!==4)return 15;let n=0;for(let e=0;e<t.count&&n!==15;e++)for(let r=0;r<4;r++)t.getComponent(e,r)!==0&&(n|=1<<r);return n}function e4(e){let t=e.getAttribute(`skinWeight`);if(!t||t.itemSize!==4)return!1;for(let e=0;e<t.count;e++)if(t.getX(e)!==1||t.getY(e)!==0||t.getZ(e)!==0||t.getW(e)!==0)return!1;return!0}function t4(e){let t=e.elements;for(let e=0;e<12;e++)if(t[e]!==+(e%5==0))return!1;return t[15]===1}function n4(e,t=6){let n=e.morphAttributes;if(!e.morphTargetsRelative||Object.keys(e.attributes).length>=t||(n.position?.length??0)<4||e.attributes.color?.itemSize===4&&n.color?.some(e=>e.itemSize!==4))return;let r=new Uint8Array(e.attributes.position.count),i=r.length;for(let e of Object.values(n))for(let t of e??[]){if(t.count!==r.length)return;for(let e=0;e<r.length;e++)if(!r[e]){for(let n=0;n<t.itemSize;n++)if(t.getComponent(e,n)!==0){if(r[e]=1,!--i)return;break}}}return new G(r,1)}function r4(e,t,n,r){let i=n.elements,a=r.elements;for(let n=0;n<3;n++)e[t+n]=i[n]*a[12]+i[4+n]*a[13]+i[8+n]*a[14]+i[12+n]*a[15]}var i4=class{buffer;translations;constructor(e){this.translations=new ro(new Float32Array(8*e),8),this.buffer=new ro(new Float32Array(36*e),36)}attach(e){e.setAttribute(`shiftBind`,new ir(this.translations,4,0)),e.setAttribute(`shiftView`,new ir(this.translations,4,4));for(let t=0;t<9;t++)e.setAttribute(`cast`+t,new ir(this.buffer,4,t*4))}set(e,t,n,r,i){let a=this.buffer.array,o=e*36;for(let e=0;e<4;e++)for(let r=0;r<3;r++){let i=o+3*e+r;a[i]=t.elements[4*e+r],a[i+12]=n.elements[4*e+r]}r.toArray(a,o+24),a[o+33]=i}shift(e,t,n,r){let i=this.translations.array,a=e*8;i[a]=r;for(let e=0;e<3;e++)i[a+e+1]=t.elements[e+12],i[a+e+5]=n.elements[e+12]}shape(e,t){this.translations.array[e*8+4]=t}commit(e=!1){(e?this.translations:this.buffer).needsUpdate=!0}};function a4(e,t,n,r){for(let i=0;i<r*16;i+=16)for(let r=0;r<3;r++){let a=i+r*4;e[t++]=n[a],e[t++]=n[a+1],e[t++]=n[a+2],e[t++]=n[i+12+r]}return t}var o4=new pn,s4=new ni,c4=64,l4=class{batch;part;index;geometry=new to;runs=[];lanes;rigid;used=0;constructor(e,t,n){this.batch=e,this.part=t,this.index=n;let r=this.geometry,i=t.geometry;r.index=i.index,r.attributes={...i.attributes},r.morphAttributes=i.morphAttributes,r.morphTargetsRelative=!0,this.lanes=_2(r),this.rigid=e4(r)}create(){let{part:e,batch:t,index:n,geometry:r}=this,i=e.material.clone(),a=new Int32Array(c4);g2(e.material,i,t.poses.map,t.instances.map,t.offsets[n],this.lanes,e.morphTargetInfluences?.length??0,a,!1,this.rigid);let o=new lr(r,i);o.bind(e.skeleton,e.bindMatrix),o.frustumCulled=!1,o.boundingSphere=e.boundingSphere;let s={mesh:o,slots:a,size:0};return o.onBeforeRender=()=>{r.instanceCount=s.size},this.runs.push(s),s}draw(e,t,n){let r=this.runs[this.used++]??this.create();r.size=n-t;for(let i=t;i<n;i++)r.slots[i-t]=e[i].slot;return r.mesh.renderOrder=t+1,r.mesh.receiveShadow=this.part.receiveShadow,r.mesh}dispose(){this.geometry.dispose();for(let{mesh:e}of this.runs)e.material.dispose();this.runs.length=0}};function u4(e,t,n){let r=[];o4.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);for(let t of e){if(!t.ordered)return!1;for(let e of t.alpha){let n=t.originals[0][e],i=n.material;if(i.side===2&&!i.forceSinglePass)return!1;let a=t.layers.get(e);a||t.layers.set(e,a=new l4(t,n,e)),a.used=0;for(let o=0;o<t.count;o++){let s=t.originals[o][e];if(!s.boundingSphere||!s.material.color.equals(i.color)||s.receiveShadow!==n.receiveShadow)return!1;let{x:c,y:l,z:u}=s.boundingSphere.center;s4.set(c,l,u,1).applyMatrix4(s.matrixWorld).applyMatrix4(o4),r.push({layer:a,slot:o,z:s4.z,id:s.id})}}}r.sort((e,t)=>t.z-e.z||e.id-t.id);for(let e=0;e<r.length;){let{layer:t}=r[e],i=e;for(;e<r.length&&e-i<c4&&r[e].layer===t;)e++;n.push(t.draw(r,i,e))}return!0}function d4(e,t,n,r){let i=e.elements,a=t.elements;for(let e=0;e<3;e++)n[r+e]=i[e]*a[12]+i[4+e]*a[13]+i[8+e]*a[14]}var f4=class{world;steps;jointSteps;meshStep;positions;constructor(e,t){let{bones:n,boneInverses:r}=t.skeleton,i=new Map([[e,0]]),a=[];function o(e){let t=i.get(e);if(t!==void 0)return t;if(!e.parent)throw Error(`Detached actor joint`);o(e.parent);let n=a.push(e)*3;return i.set(e,n),n}this.world=t.matrixWorld.clone(),this.meshStep=o(t),this.jointSteps=new Float64Array(4*n.length);for(let e=0;e<n.length;e++){let t=n[e];this.jointSteps[4*e]=o(t),d4(t.matrixWorld,r[e],this.jointSteps,4*e+1)}this.steps=new Float64Array(4*a.length),this.positions=new Float64Array(3*(a.length+1)),a.forEach((e,t)=>{this.steps[t*4]=i.get(e.parent),d4(e.parent.matrixWorld,e.matrix,this.steps,4*t+1)})}place(e,t,n,r,i){let a=this.steps,o=this.positions,s=this.jointSteps;o[0]=e,o[1]=t,o[2]=n;for(let e=0,t=3;e<a.length;e+=4,t+=3){let n=a[e];o[t]=a[e+1]+o[n],o[t+1]=a[e+2]+o[n+1],o[t+2]=a[e+3]+o[n+2]}for(let e=0;e<s.length;e+=4){let t=s[e];r[i+e]=s[e+1]+o[t],r[i+e+1]=s[e+2]+o[t+1],r[i+e+2]=s[e+3]+o[t+2]}let c=this.meshStep;return this.world.setPosition(o[c],o[c+1],o[c+2])}};function p4(e,t,n){let r=e.map(e=>e.morphTargetInfluences?.length??0),i=r.map((e,t)=>t);if(n){let e=[[],[],[],[]];for(let t of i)e[r[t]%4].push(t);for(i.length=0,i.push(...e[0]);e[1].length&&e[3].length;)i.push(e[1].pop(),e[3].pop());i.push(...e[2],...e[1],...e[3])}let a=[];for(let e of i)a[e]=t,t+=r[e];return a}var m4=new pn,h4=new pn,g4=new b,_4=e=>e.clipLayers||e.clipOrder||e.jointOffsets||e.morphs||e.morphOffsets||e.meshMorphs||e.motions||e.blend?JSON.stringify([`layers`,e.rotation,e.scale,e.motion,e.clipOrder,e.clipLayers,e.jointOffsets,e.morphs,e.morphOffsets,e.meshMorphs,e.motions,e.blend]):JSON.stringify([e.rotation??null,e.scale??1,e.motion?.clip,e.motion?.seconds,e.motion?.loop!==!1]);function e3(e,t){let n=new Float32Array(e*t*4);return{map:new fr(n,e,t,M,W),data:n}}var t3=class{count;group=new ii;transforms;instances;layerHeight;poses;bones;rows=new Map;meshes=[];originals;offsets;transparent=new Map;placements=[];alpha=[];setTranslation=[];capacity;compact;packed;shapes=new m2;submitEarly=!1;layers=new Map;ordered=!1;ready=!1;#e;constructor(e,t,n=!1){this.count=e,this.originals=t.map(e=>e.parts);let r=this.originals[0];this.compact=e>=8&&t.every(({root:e,parts:t})=>{let n=new Set,r=!0;return e.traverse(e=>{n.add(e),e.visible&&e.renderOrder===0&&e.layers.mask===1&&e.isObject3D&&[`Object3D`,`Bone`,`Group`,`SkinnedMesh`].includes(e.type)||(r=!1)}),r&&t[0].skeleton.bones.every(e=>n.has(e))&&t.every(e=>e.bindMode===`attached`&&(!e.material.transparent||!e.children.length))}),this.bones=r[0].skeleton.bones.length,this.packed=e<64&&t.some(({spec:e})=>e.clipLayers?.length||e.jointOffsets||e.blend),this.layerHeight=this.packed?1:e<=256?2:e<=512?4:8,this.capacity=256*this.layerHeight;let i=r.reduce((e,t)=>e+(t.morphTargetInfluences?.length??0),12*this.bones),a=Math.ceil(i/4),o=new Float32Array(this.capacity*a*4),s=new li(o,a,this.layerHeight,256);if(s.type=W,this.poses={data:o,map:s},this.instances=e3(this.packed?5:5+this.bones,e),!this.packed&&e<8){let t=4*this.instances.map.image.width;for(let n=0;n<e*t;n+=t)for(let e=0;e<this.bones;e++)this.instances.data[n+20+4*e+3]=1}this.transforms=new i4(e),this.offsets=p4(r,12*this.bones,n);for(let[t,n]of r.entries()){let r=this.offsets[t];if(n.material.transparent){this.alpha.push(this.meshes.length),this.meshes.push(void 0);continue}let i=new to;i.instanceCount=e,i.index=n.geometry.index,i.attributes={...n.geometry.attributes},i.morphAttributes=n.geometry.morphAttributes,i.morphTargetsRelative=!0;let a=n4(i);a&&i.setAttribute(`hasMorph`,a);let o=new Float32Array(3*e);i.setAttribute(`batchTint`,new cr(o,3));let s=m0(n.material.clone(),n.material);s.color.setHex(0xffffff),this.setTranslation.push(g2(n.material,s,this.poses.map,this.instances.map,r,_2(i),n.morphTargetInfluences?.length??0,void 0,!!a,e4(i),this.packed,o));let c=new lr(i,s);c.frustumCulled=!1,c.bind(n.skeleton,n.bindMatrix),c.receiveShadow=n.receiveShadow,this.compact&&e>=64&&!this.group.children.length&&(c.onAfterRender=e=>{this.submitEarly&&(this.submitEarly=!1,e.getContext().flush())}),this.group.add(c),this.transforms.attach(i),this.meshes.push(c)}}prepare(e,t,n=!1,r,i){let a=e.map(e=>this.packed?_4(e.spec)+`@`+e.root.matrixWorld.elements.join(`,`):_4(e.spec)),o=new Set(a),s=this.rows,c=this.instances.data.length/e.length,l=this.poses.data.length/this.capacity,u=this.compact&&e[0].parts[0].bindMatrix.equals(m4);if(n){for(let t=0;t<e.length;t++)if(!s.has(a[t])&&(e[t].root.updateMatrixWorld(!0),!n3(e[t].parts)))return!1}let d=new Set;for(let t=0;t<e.length;t++){let{parts:r}=e[t],f=r[0],p=f.skeleton,m=a[t],h=s.get(m),g=h!==void 0,_=this.instances.data,v=t*c;if(n&&h!==void 0){let{x:n,y:i,z:a}=e[t].root.position,o=this.placements[h].place(n,i,a,_,v+20);f.matrixWorld.copy(o),f.bindMatrixInverse.copy(o).invert();for(let e of this.alpha)r[e].matrixWorld.copy(o),r[e].bindMatrixInverse.copy(f.bindMatrixInverse)}if(h===void 0){p.update();let n=p.boneMatrices;if((h=s.size)===this.capacity){for(let[e,t]of s)if(!o.has(e)){h=t,s.delete(e);break}}s.set(m,h),d.add(h),this.compact&&!this.packed&&(this.placements[h]=new f4(e[t].root,f));let i=this.poses.data,a=h*l;if(this.packed)a4(i,a,n,this.bones);else for(let e=0;e<this.bones;e++)for(let t=0;t<12;t++)i[a++]=n[e*16+t];for(let e=0;e<r.length;e++){let t=r[e].morphTargetInfluences;t&&i.set(t,h*l+this.offsets[e])}}if(u=u&&t4(f.matrixWorld)&&t4(f.bindMatrixInverse)&&f.bindMatrix.equals(m4),f.matrixWorld.toArray(_,v),_[v+16]=h,!((n||i&&i===this.#e)&&g)){if(!this.packed)for(let e=0;e<this.bones;e++){let t=v+20+4*e;if(g){r4(_,t,p.bones[e].matrixWorld,p.boneInverses[e]);continue}let n=p.boneMatrices;_[t]=n[e*16+12],_[t+1]=n[e*16+13],_[t+2]=n[e*16+14]}for(let e=0;e<r.length;e++){let n=this.meshes[e];if(!n)continue;t===0&&(n.receiveShadow=r[e].receiveShadow);let i=n.geometry.getAttribute(`batchTint`),a=r[e].material.color;(i.getX(t)!==Math.fround(a.r)||i.getY(t)!==Math.fround(a.g)||i.getZ(t)!==Math.fround(a.b))&&(i.setXYZ(t,a.r,a.g,a.b),i.needsUpdate=!0)}}}for(let n=0;n<e.length;n++){let r=e[n].parts[0],i=this.instances.data[n*c+16];if(h4.multiplyMatrices(t.matrixWorldInverse,r.matrixWorld),u){this.transforms.shift(n,r.bindMatrixInverse,h4,i);for(let e=0;e<3;e++)this.instances.data[n*c+17+e]=h4.elements[12+e]}else this.transforms.set(n,r.bindMatrixInverse,h4,g4.getNormalMatrix(h4),i)}for(let e of this.setTranslation)e(u);if(d.size){let e=this.poses.map;if(e.version)for(let t of d)e.addLayerUpdate(Math.floor(t/this.layerHeight));e.needsUpdate=!0}return this.ordered=n&&u&&this.count>=64,this.shapes.update(this,r),this.submitEarly=n,this.#e=i,this.transforms.commit(u),this.packed&&u&&!this.alpha.length||(this.instances.map.needsUpdate=!0),!0}hideSources(e,t){for(let[n,{parts:r}]of e.entries())for(let e=0;e<r.length;e++){let i=r[e];if(i.material.transparent){let r=i.material,a=this.transparent.get(i);a||(a=r.clone(),g2(r,a,this.poses.map,this.instances.map,this.offsets[e],_2(i.geometry),i.morphTargetInfluences?.length??0,n,!1,!1,this.packed),this.transparent.set(i,a)),a.color.copy(r.color),i.material=a,t.push(()=>{i.material=r})}else{i.boundingSphere===null&&i.computeBoundingSphere();let e=i.layers.mask;i.layers.mask=0,t.push(()=>{i.layers.mask=e})}}}submitAlpha(e,t,n){let r=e[0].parts[0].skeleton;for(let{parts:i}of e)for(let e of this.alpha){let a=i[e],o=a.material,s=a.skeleton;a.material=this.transparent.get(a),a.skeleton=r,t.push(a),n.push(()=>{a.material=o,a.skeleton=s})}}dispose(){this.shapes.dispose();for(let e of this.layers.values())e.dispose();this.layers.clear();for(let e of this.transparent.values())e.dispose();this.transparent.clear(),this.group.removeFromParent();for(let e of this.meshes)e&&(e.geometry.dispose(),e.material.dispose());this.poses.map.dispose(),this.instances.map.dispose()}};function n3(e){if(!e.length||e[0].skeleton.bones.length>256||e[0].skeleton.bones.some(e=>!e)||e.some(e=>e.morphTargetInfluences?.length&&!e.geometry.morphTargetsRelative))return!1;let t=e[0];return e.every(e=>e.skeleton===t.skeleton&&e.bindMatrix.equals(t.bindMatrix)&&e.matrixWorld.equals(t.matrixWorld)&&e.visible&&e.material instanceof gr)}var r3=new WeakMap,i3=e=>r3.get(e)?.sharedMaterials===!0,a3=e=>r3.get(e)?.releaseShared(),o3=new pn,s3=new WeakMap,c3=new WeakMap;function l3(e,t,n){let r=c3.get(e);c3.set(e,t);try{return n()}finally{r?c3.set(e,r):c3.delete(e)}}function u3(e,t,n){let r=e.render;try{return e.render=function(e,n,i){for(let[e,n]of t)e.layers.mask=n;try{r.call(this,e,n,i)}finally{for(let e of t.keys())e.layers.mask=0}},n()}finally{e.render=r}}function d3(e,t){t?s3.set(e,t):s3.delete(e)}function f3(e,t){e.fallbacks[t]=(e.fallbacks[t]??0)+1}var p3=class e{scene;sharedMaterials;partial;#e=new Map;#t=new Map;#n=new WeakMap;#r;#i=[];#a=new WeakMap;constructor(e,t=!1,n=!1){this.scene=e,this.sharedMaterials=t,this.partial=n,n||r3.set(e,this)}shared(){return this.#r||(this.#r=new e(this.scene,!0,!0),this.#r.sync(this.#i)),this.#r}sync(e){this.#i=e,this.#r?.sync(e),this.#t.clear();let t=new Map(e.map(e=>[e.id,e]));for(let e of this.scene.children){let n=t.get(e.userData.actorId);if(!n||n.attachedTo||n.animatedBounds||n.showSkeleton||n.localPose||n.shader||!this.partial&&n.portrait)continue;let r=this.#n.get(e);if(!r){let t=[],n=!0;e.traverse(e=>{e instanceof lr?(Object.keys(e.geometry.attributes).length>6&&(n=!1),t.push(e)):`isMesh`in e&&(n=!1)}),this.#n.set(e,r=n?t:[])}if(!r.length)continue;if(this.partial){let t=n.portrait?.materials,i=r.filter(e=>e.material instanceof gr&&!e.material.transparent&&e.material.depthWrite&&!t?.[e.material.name]);if(!i.length)continue;let a=this.#a.get(e);a&&a.length===i.length&&a.every((e,t)=>e===i[t])?r=a:this.#a.set(e,r=i)}let i=this.#t.get(n.asset)??[];i.push({root:e,spec:n,parts:r}),this.#t.set(n.asset,i)}for(let[e,t]of this.#e){let n=this.#t.get(e);(!n||n.length!==t.count||n.some((e,n)=>e.parts!==t.originals[n]))&&(t.dispose(),this.#e.delete(e))}}compactDraw(e,t,n){if(!this.#t.size||this.scene.overrideMaterial||!this.scene.matrixWorld.equals(o3))return!1;let r=new Set;for(let[e,t]of this.#t){let n=this.#e.get(e);if(!n?.ready)return!1;let i=new Set;for(let{root:e,parts:a,spec:o}of t){if(!e.visible||!e.matrixAutoUpdate||o.colors||!o.motion||o.clipOrder||o.clipLayers||o.blend||o.morphs||o.morphOffsets||o.meshMorphs||o.jointOffsets||e.parent!==this.scene||a.some((e,t)=>!e.visible||!(e.material instanceof gr)||n.meshes[t]&&e.receiveShadow!==n.meshes[t].receiveShadow))return!1;let t=e.position.toArray().join(`/`);if(i.has(t))return!1;i.add(t),r.add(e)}}let i=this.scene.children,a=this.scene.matrixWorldAutoUpdate,o=[];try{let a=this.scene.children=i.filter(e=>!r.has(e));e.updateMatrixWorld(),this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1;let s=a.every(e=>e.children.length===0&&!(`material`in e)),c=[];for(let[t,r]of this.#t){let i=this.#e.get(t);if(!i.prepare(r,e,!0,n))return i.ready=!1,!1;a.push(i.group),i.alpha.length&&c.push(i)}if(c.length&&(!s||!u4(c,e,a)))for(let[e,t]of this.#t)this.#e.get(e).submitAlpha(t,a,o);let l=s3.get(this.scene);if(l)for(let e of this.#t.values())l.submissions++,l.instances+=e.length;return t(),!0}finally{this.scene.matrixWorldAutoUpdate=a,this.scene.children=i;for(let e of o)e()}}draw(e,t,n=!1,r,i){if(n&&this.compactDraw(e,t,r))return;let a=s3.get(this.scene);if(a&&!this.#t.size&&f3(a,`unsupported`),!Array.from(this.#t.values()).some(e=>e.length>=2&&e.length<=1024&&e.every(e=>e.parts.every(e=>e.material instanceof gr))&&new Set(e.map(e=>e.root.position.toArray().join(`/`))).size===e.length)){if(a)for(let e of this.#t.values())f3(a,e.length<2||e.length>1024?`count`:e.some(e=>e.parts.some(e=>!(e.material instanceof gr)))?`materialOrRig`:`coincident`);return t()}let o=[],s=[],c=i?new Map:void 0,l=this.scene.matrixWorldAutoUpdate;try{e.updateMatrixWorld(),this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1;for(let[t,n]of this.#t){if(n.length<2||n.length>1024){a&&f3(a,`count`);continue}if(this.partial&&n.some(e=>e.parts.length!==n[0].parts.length||e.parts.some((e,t)=>e.geometry!==n[0].parts[t].geometry))||!n.every(e=>e.root.visible&&n3(e.parts)&&e.parts.every((e,t)=>e.receiveShadow===n[0].parts[t].receiveShadow))){a&&f3(a,`materialOrRig`);continue}if(new Set(n.map(e=>e.root.position.toArray().join(`/`))).size!==n.length){a&&f3(a,`coincident`);continue}let r=this.#e.get(t);if(!r&&(this.#e.set(t,r=new t3(n.length,n,this.partial)),this.partial))for(let e of r.meshes)e&&py.add(e);if(r.ready=!1,r.prepare(n,e,!1,void 0,this.partial?i2(this.scene):void 0),c)for(let{parts:e}of n)for(let t of e)t.material.transparent||c.set(t,t.layers.mask);r.hideSources(n,o),r.ready=!this.partial&&r.compact&&!r.packed&&n.every(({spec:e})=>!e.colors&&e.motion&&!e.morphs&&!e.morphOffsets&&!e.meshMorphs&&!e.clipLayers&&!e.clipOrder&&!e.jointOffsets&&!e.blend),this.scene.add(r.group),s.push(r.group),a&&(a.submissions++,a.instances+=n.length)}return i&&c?.size?u3(i,c,t):t()}finally{this.scene.matrixWorldAutoUpdate=l;for(let e of o)e();for(let e of s)e.removeFromParent()}}releaseShared(){this.#r?.dispose(),this.#r=void 0}dispose(){this.releaseShared(),this.#i=[];for(let e of this.#e.values())e.dispose();this.#e.clear(),this.#t.clear()}};function m3(e,t,n,r,i=!1){let a=n.shadowMap,o=a.enabled&&(a.autoUpdate||a.needsUpdate),s=c3.get(e),c=s===`shared`?r3.get(e)?.shared():s!==`jitter`&&(!o||s===`shadows`)&&r3.get(e);if(!c){let t=s3.get(e);return t&&f3(t,r3.has(e)?s===`jitter`?`jitter`:`shadows`:`disabled`),function(e,t){let n=c0.get(e);n?n.draw(t):t()}(e,r)}if(o)return c.draw(t,r,!1,n,a);if(!i||!n.info.autoReset)return c.draw(t,r,i,n);n.info.reset(),n.info.autoReset=!1;try{return c.draw(t,r,i,n)}finally{n.info.autoReset=!0}}function h3(e,t,n){let{position:r,uv:i,brushBox:a,brushShape:o,brushFx:s}=e.attributes,c=n.box,l=n.gradient,u=l?.length===6;for(let e=t;e<t+4;e++){let d=r.getX(e),f=r.getY(e);if(c?(a.setXYZW(e,d-c[0],f-c[1],c[2],c[3]),o.setXYZW(e,c[4],c[5],n.blur??-1,1)):(a.setXYZW(e,0,0,0,0),o.setXYZW(e,0,0,-1,0)),s.setXYZW(e,n.adjust?.[0]??0,n.adjust?.[1]??1,u?l[2]:0,u?l[5]-l[2]:0),n.image&&n.blur!==void 0&&c){let r=(i.getX(t)+i.getX(t+2))/2,a=(i.getY(t)+i.getY(t+2))/2,l=(i.getX(t+2)-i.getX(t))/(2*c[2]),u=(i.getY(t+2)-i.getY(t))/(2*c[3]);o.setXYZW(e,r,a,n.blur,1),s.setXYZW(e,0,1,l,u)}if(!l)continue;let p=d-l[0],m=f-l[1];if(u)i.setXY(e,p,m);else{let t=l[2]-l[0],n=l[3]-l[1];i.setXY(e,(p*t+m*n)/(t*t+n*n),.5)}}}var g3=`
attribute vec4 brushBox,brushShape,brushFx;
varying vec4 boxCoords;
flat out vec4 shapeParams,displayParams;
`,_3=`
varying vec4 boxCoords;
flat in vec4 shapeParams,displayParams;

// Signed distance to an axis-aligned rounded rectangle in local space.
// A blurred rectangle integrates a separable Gaussian over its support.
// This keeps even particle-sized highlights energy bounded.
float normalCdf(float x){
return .5+.5*tanh(.79788456*(x+.044715*x*x*x));
}
float boxAlpha(){
vec2 h=boxCoords.zw;
vec2 p=abs(boxCoords.xy);
float radius=shapeParams.x;
float line=shapeParams.y;
float blur=shapeParams.z;
vec2 q=p-h+radius;
float d=radius-length(max(q,0.))-min(max(q.x,q.y),0.);
if(radius<0.)d=min(d,((h.x-p.x)+(h.y-p.y)+radius)*.70710678);
if(blur>0.){
float s=2./blur;
// Integrate a stroke as the difference between outer and inner fills.
// A nearest-edge test gives even a hairline the glow of a solid shape.
// One branch avoids a failed ANGLE link on Windows with separate returns.
if(radius!=0.||line>0.)return normalCdf(d*s)-normalCdf((d-(line>0.?line:2.*min(h.x,h.y)))*s);
return (normalCdf((h.x-p.x)*s)-normalCdf((-h.x-p.x)*s))*
(normalCdf((h.y-p.y)*s)-normalCdf((-h.y-p.y)*s));
}
float pixelWidth=max(fwidth(d),.0001);
float edgeOpacity=clamp(.5+d/pixelWidth,0.,1.);
return line>0.?edgeOpacity-clamp(.5+(d-line)/pixelWidth,0.,1.):edgeOpacity;
}
#ifdef USE_MAP
float alphaShadow(sampler2D tex){
vec2 h=boxCoords.zw;
float blur=shapeParams.z;
float weight=0.,sum=0.;
for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
vec2 delta=vec2(i,j);
float w=exp(-.5*dot(delta,delta));
vec2 samplePoint=boxCoords.xy+delta*(.5*blur);
if(all(lessThanEqual(abs(samplePoint),h))){
vec2 tc=shapeParams.xy+samplePoint*displayParams.zw;
sum+=textureLod(tex,tc,0.).a*w;
}
weight+=w;
}
return sum/weight;
}
#endif
`,e6=`
#ifdef USE_MAP
if(shapeParams.z>=0.){
diffuseColor.a*=alphaShadow(map);
}else if(displayParams.w!=0.){
float offset=(length(vMapUv)-displayParams.z)/displayParams.w;
diffuseColor*=texture2D(map,vec2(offset,.5));
}else
#endif
`,t6=`
if(shapeParams.w>0.){
#ifdef USE_MAP
if(shapeParams.z<0.)
#endif
diffuseColor.a*=boxAlpha();
}
`,n6=`
if(displayParams.x>0.||displayParams.y!=1.){
float luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(luma),displayParams.x)*displayParams.y;
}
`;function r6(e,t){if(typeof e==`number`)return()=>e;if(typeof e==`string`)return t=>t[e];if(`parameter`in e)return()=>t[e.parameter];if(`texture`in e)throw RangeError(`Geometry deformation requires numeric or attribute inputs`);let n=r6(e[1],t);if(e.length===2)switch(e[0]){case`abs`:return e=>Math.abs(n(e));case`sin`:return e=>Math.sin(n(e));case`cos`:return e=>Math.cos(n(e));case`saturate`:return e=>Math.min(1,Math.max(0,n(e)))}let r=r6(e[2],t);switch(e[0]){case`+`:return e=>n(e)+r(e);case`-`:return e=>n(e)-r(e);case`*`:return e=>n(e)*r(e);case`min`:return e=>Math.min(n(e),r(e));case`max`:return e=>Math.max(n(e),r(e))}}var i6=new WeakMap;function a6(e,t){let n=i6.get(e);if(!t?.offset){n&&(e.geometry=n.source,n.shape.dispose(),i6.delete(e));return}let{source:r,shape:i}=n??{source:e.geometry,shape:e.geometry.clone()},[a,o,s]=t.offset.map(e=>r6(e,t.parameters)),{position:c,uv:l}=r.attributes,u=i.attributes.position,d={x:0,y:0,z:0,u:0,v:0};for(let e=0;e<c.count;e++)d.x=c.getX(e),d.y=c.getY(e),d.z=c.getZ(e),d.u=l?.getX(e)??0,d.v=l?.getY(e)??0,u.setXYZ(e,d.x+a(d),d.y+o(d),d.z+s(d));u.needsUpdate=!0,i.computeVertexNormals(),i.computeBoundingSphere(),i.computeBoundingBox(),e.geometry=i,i6.set(e,{source:r,shape:i}),e instanceof lr&&(e.computeBoundingBox(),e.computeBoundingSphere())}function o6(e,t,n,r=1/0){let i=eb.get(e)?.scene;if(!i)throw Error(`Expected a live Maverick viewport`);let a=new S(...tg(n));if(!a.lengthSq()||!(r>0))throw RangeError(`Invalid visual ray`);let o=new ao(new S(...tg(t)),a.normalize(),0,r);i.updateMatrixWorld(!0);let s;return i.traverseVisible(e=>{if(!(e instanceof Y))return;let t;for(let n=e;n&&!t;n=n.parent)t=n.userData.actorId??n.userData.frameNodeId;if(!t)return;e instanceof lr&&(e.computeBoundingSphere(),e.boundingBox&&e.computeBoundingBox());let n=o.intersectObject(e,!1)[0];if(!n?.face||s&&n.distance>=s.distance)return;let r=t=>e.getVertexPosition(t,new S).applyMatrix4(e.matrixWorld),i=r(n.face.a),a=r(n.face.b),c=r(n.face.c),l=a.sub(i).cross(c.sub(i)).normalize();s={id:t,distance:n.distance,position:n.point.toArray(),normal:l.toArray()}}),s}var s6=`
vec3 mavView=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
vec3 mavLight=vec3(0.),mavIntensity=vec3(0.);
#if NUM_DIR_LIGHTS > 0
mavLight=directionalLights[0].direction;
mavIntensity=directionalLights[0].color;
#endif
`;function c6(e,t,n,r){let i=t.customProgramCacheKey()+`|maverick|`+n.key,a=t.onBeforeCompile.bind(t);return e.customProgramCacheKey=()=>i,e.onBeforeCompile=(e,t)=>{a(e,t),Object.assign(e.uniforms,n.values);let i=n.rgb&&r?`varying vec2 mavGraphUv;
`:``;if(e.vertexShader=n.header+i+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+(i?`mavGraphUv=uv;`:``)+(n.offset?`transformed+=`+n.offset+`;`:``)),i){let t=n.surface?`#include <normal_fragment_maps>`:`#include <color_fragment>`;e.fragmentShader=n.header+i+e.fragmentShader.replace(t,t+`
`+(n.surface?s6:``)+`diffuseColor.rgb=`+n.rgb+`;`)}},e}function l6(e,t){let n=e.customDepthMaterial,r=e.customDistanceMaterial,i=e.frustumCulled,a=new Map;if(t.offset){e.frustumCulled=!1;let i=new ga({depthPacking:mn}),a=new _a;e.customDepthMaterial=c6(i,n??i,t,!1),e.customDistanceMaterial=c6(a,r??a,t,!1)}function o(e){let n=e.customProgramCacheKey(),r=a.get(e);if(r?.key===n&&r.hook===e.onBeforeCompile)return r.material.copy(e);if(r?.material.dispose(),a.size>=16){let e=a.keys().next().value;a.get(e).material.dispose(),a.delete(e)}let i=c6(e.clone(),e,t,e.type===`MeshStandardMaterial`||e.type===`MeshPhysicalMaterial`);return a.set(e,{key:n,material:i,hook:e.onBeforeCompile}),i}return{plan:t,swap(){let t=e.material;return e.material=Array.isArray(t)?t.map(o):o(t),()=>{e.material=t}},dispose(){for(let e of a.values())e.material.dispose();t.offset&&(e.customDepthMaterial?.dispose(),e.customDistanceMaterial?.dispose(),e.customDepthMaterial=n,e.customDistanceMaterial=r,e.frustumCulled=i)}}}var u6=new WeakMap;function d6(e,t,n){let r=u6.get(e),i=r?.get(t),a=n_(n),o=a&&n?.deformation===`geometry`;if(a6(t,o?n:void 0),o&&a&&(a=a.rgb?{...a,offset:``,key:a.key+`|geometry`}:void 0),i||a){if(i){if(a?.key===i.plan.key){for(let[e,t]of Object.entries(a.values))i.plan.values[e].value=t.value;return}i.dispose(),r.delete(t)}a&&(r||u6.set(e,r=new Map),r.set(t,l6(t,a)))}}function f6(e,t){let n=u6.get(e);if(!n?.size)return t();let r=[];try{for(let e of n.values())r.push(e.swap());t()}finally{for(let e of r)e()}}function p6(e,t,n){if(e&&e.texture.image.width===t&&e.texture.image.height===n)return e;e?.texture.dispose();let r=new Float32Array(4*t*n);return{data:r,texture:new fr(r,t,n,M,W)}}var m6=class{#e;#t;uniforms={shadowed:{value:!1},hasNormals:{value:!1},edgeCount:{value:0},blockers:{value:null},normals:{value:null}};set(e,t,n,r){let i=this.uniforms;i.shadowed.value=!!e,i.hasNormals.value=!!e?.normalAt;let a=e?.blockers.reduce((e,t)=>e+t.length,0)??0;if(a>r*r)throw RangeError(`Too many shadow edges`);if(i.edgeCount.value=a,a&&e){let t=Math.min(r,a),n=this.#e=p6(this.#e,t,Math.ceil(a/t)),o=0;for(let t of e.blockers)for(let e=0;e<t.length;e++){let r=t[e],i=t[(e+1)%t.length];n.data[o++]=r.x,n.data[o++]=r.y,n.data[o++]=i.x-r.x,n.data[o++]=i.y-r.y}n.texture.needsUpdate=!0,i.blockers.value=n.texture}if(e?.normalAt){let r=this.#t=p6(this.#t,Math.ceil(t),Math.ceil(n)),a=0;for(let i=0;i<n;i++)for(let n=0;n<t;n++){let[t,o,s]=e.normalAt(n+.5,i+.5);r.data[a++]=t,r.data[a++]=o,r.data[a++]=s,a++}r.texture.needsUpdate=!0,i.normals.value=r.texture}}dispose(){this.#e?.texture.dispose(),this.#t?.texture.dispose(),this.#e=this.#t=void 0,this.uniforms.blockers.value=this.uniforms.normals.value=null}};function h6(e,t){return e.set(t>>16,t>>8&255,t&255).divideScalar(255)}var g6=class{#e;#t;#n=new m6;#r=new la;#i=new ri;#a={...this.#n.uniforms,frame:{value:null},lights:{value:null},count:{value:0},size:{value:new u},ambient:{value:new S},tint:{value:new S},darkness:{value:0},glow:{value:0},vignette:{value:0},linearTarget:{value:!1}};#o=new Y(new pa(2,2),new ta({uniforms:this.#a,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }`,fragmentShader:`

uniform bool shadowed,hasNormals;
uniform int edgeCount;
uniform sampler2D blockers,normals;
float cross2(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
float visibility(vec2 p,vec2 light,float z){
vec2 ray=p-light;
int cols=textureSize(blockers,0).x;
for(int i=0;i<edgeCount;i++){
vec4 edge=texelFetch(blockers,ivec2(i%cols,i/cols),0);
float det=cross2(ray,edge.zw);
if(abs(det)<1e-9) continue;
vec2 q=edge.xy-light;
vec2 ts=vec2(cross2(q,edge.zw),cross2(q,ray))/det;
if(all(greaterThanEqual(ts,vec2(0.)))&&all(lessThanEqual(ts,vec2(1.))))return 0.;
}
if(!hasNormals)return 1.;
vec3 n=texelFetch(normals,ivec2(p),0).xyz;
vec3 v=vec3(-ray,z);
return clamp(dot(n,v)/max(length(n)*length(v),1e-9),0.,1.);
}

uniform sampler2D frame, lights;
uniform vec3 tint,ambient;
uniform float darkness,vignette,glow;
uniform vec2 size;
uniform int count;
uniform bool linearTarget;
varying vec2 coord;
void main(){
vec4 src=texture2D(frame,coord);
if(linearTarget) src=sRGBTransferOETF(src);
vec2 p=vec2(coord.x,1.-coord.y)*size;
float shade=darkness;
vec3 emission=vec3(0.);
for(int i=0;i<count;i++){
vec4 light=texelFetch(lights,ivec2(0,i),0);
float d=distance(p,light.xy)/light.z;
if(d>=1.)continue;
vec4 tintHeight=texelFetch(lights,ivec2(1,i),0);
float f=light.w*(1.-d);
if(shadowed) f*=visibility(p,light.xy,tintHeight.a);
shade*=1.-f;
if(shadowed||d<.65) emission+=tintHeight.rgb*.22*(shadowed?f:light.w);
}
float coverage=shadowed?min(1.,shade+max(emission.r,max(emission.g,emission.b))):shade;
vec3 c=clamp(src.rgb*(1.-coverage)+ambient*shade+emission,0.,1.);
float r=min(size.x,size.y);
float edge=clamp((length(p-.5*size)-.25*r)/(.72*max(size.x,size.y)-.25*r),0.,1.);
c=clamp(c*tint*(1.+glow),0.,1.)*(1.-.85*vignette*edge);
gl_FragColor=vec4(c,src.a);
if(linearTarget) gl_FragColor=sRGBTransferEOTF(gl_FragColor);
}`}));constructor(){this.#o.frustumCulled=!1,this.#r.add(this.#o)}draw(e,t){let n=t.effects,r=this.#a,i=e.getRenderTarget();if(!i&&e.getContext().getContextAttributes()?.alpha===!1)throw Error(`Screen effects require an RGBA WebGL2 context`);let{width:a,height:o}=i??e.domElement;this.#e&&this.#e.image.width===a&&this.#e.image.height===o||(this.#e?.dispose(),this.#e=new ua(a,o));let s=n.lights??[];if(s.length>e.capabilities.maxTextureSize)throw RangeError(`Too many lights`);if(!this.#t||this.#t.image.height<s.length){this.#t?.dispose();let e=Math.max(1,s.length);this.#t=new fr(new Float32Array(e*8),2,e,M,W),this.#t.needsUpdate=!0}let c=this.#t.image.data;this.#n.set(n.shadows,t.width,t.height,e.capabilities.maxTextureSize),s.forEach(({x:e,y:t,radius:n,intensity:r,color:i,height:a},o)=>{c.set([e,t,n,r,(i>>16)/255,(i>>8&255)/255,(i&255)/255,a??n/4],8*o)}),s.length&&(this.#t.needsUpdate=!0),r.linearTarget.value=!!i&&!i.texture.userData.screenLayer,r.frame.value=this.#e,r.lights.value=this.#t,r.count.value=s.length,r.size.value.set(t.width,t.height),h6(r.ambient.value,n.ambient??329748),h6(r.tint.value,n.tint??0xffffff),r.darkness.value=n.darkness??0,r.glow.value=n.glow??0,r.vignette.value=n.vignette??0,e.state.activeTexture(e.getContext().TEXTURE0),e.copyFramebufferToTexture(this.#e);let l=e.autoClear;e.autoClear=!1;try{e.render(this.#r,this.#i)}finally{e.autoClear=l}}dispose(){this.#n.dispose(),this.#e?.dispose(),this.#t?.dispose(),this.#o.geometry.dispose(),this.#o.material.dispose()}};function _6(e,t,n){let{render:r,memory:i}=e.info;return{status:t,draws:n?`drawCalls`in r?Number(r.drawCalls):r.calls:0,triangles:n?r.triangles:0,textures:i.textures,geometries:i.geometries}}var eb=new WeakMap,tb=new WeakMap,nb=new WeakMap;function rb(e,t,n,r=!1){let i=(i=n,a=t)=>f6(a,()=>m3(a,i,e,()=>e.render(a,i),r&&!e.present));e.present?e.present(t,n,i):(i(),nb.get(e)?.(n))}var ib=class{mesh=new Y(new ue,new tr({transparent:!0,vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2,forceSinglePass:!0}));#e=0;#t=0;#n=new V;#r;#i=!1;constructor(e){this.mesh.frustumCulled=!1,e&&Object.assign(this.mesh.material,{defines:{SCREEN_LAYER:1}}),this.mesh.material.onBeforeCompile=t=>{let n=!!t.defines?.SCREEN_BRUSH;t.vertexShader=(n?g3:``)+`attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
mask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;`+(n?`boxCoords=brushBox;shapeParams=brushShape;displayParams=brushFx;`:``)),this.#r&&Object.assign(t.uniforms,this.#r.uniforms);let r=!!t.defines?.SCREEN_MASKS;t.fragmentShader=r_+(n?_3:``)+(r?a_:``)+`flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;
`+t.fragmentShader.replace(`#include <colorspace_fragment>`,(e?`gl_FragColor=sRGBTransferOETF(gl_FragColor);
`:`#include <colorspace_fragment>
`)+(n?n6:``)).replace(`#include <map_fragment>`,`
${n?e6:``}
{
#ifdef CANVAS_UPLOAD
vec4 texel = texture2D(map, vMapUv);
#ifndef GPU_IMAGE
if (texel.a > 0.) texel.rgb /= texel.a;
#endif
diffuseColor *= sRGBTransferEOTF(texel);
#else
#include <map_fragment>
#endif
}
`).replace(`#include <opaque_fragment>`,`
${n?t6:``}
if(mask.z != 0.){
float r=length(mask.xy);
float d=abs(mask.z)-r;
float pixelWidth=max(fwidth(r),.0001);
float discAlpha=clamp(.5+d/pixelWidth,0.,1.);
if(mask.w>0.)discAlpha-=clamp(.5+(d-mask.w)/pixelWidth,0.,1.);
diffuseColor.a*=mask.z>0.?discAlpha:1.-discAlpha;
}
if(!insideScreenQuad(point,boundsA,boundsB))discard;
${r?o_:``}
#include <opaque_fragment>
`)}}blend;get detail(){return this.#i}begin(e,t,n,r,i,a){this.blend=n,this.#t=0,this.mesh.renderOrder=t;let o=this.mesh.material;!!o.map!=!!e&&(o.needsUpdate=!0),o.defines??={},this.#i!==a&&(this.#i=a,a?o.defines.SCREEN_BRUSH=1:delete o.defines.SCREEN_BRUSH,o.needsUpdate=!0),r?.length?(this.#r??=new s_,this.#r.set(r,i),o.defines.SCREEN_MASKS||(o.defines.SCREEN_MASKS=1,o.needsUpdate=!0)):o.defines.SCREEN_MASKS&&(delete o.defines.SCREEN_MASKS,this.#r.uniforms.maskImages.value.fill(null),o.needsUpdate=!0);let s=!!e?.isRenderTargetTexture&&e.colorSpace===``&&!e.userData.screenLayer;s!==!!o.defines.GPU_IMAGE&&(s?o.defines.GPU_IMAGE=1:delete o.defines.GPU_IMAGE,o.needsUpdate=!0);let c=e?.colorSpace===``;c!==!!o.defines.CANVAS_UPLOAD&&(c?o.defines.CANVAS_UPLOAD=1:delete o.defines.CANVAS_UPLOAD,o.needsUpdate=!0),o.map=e,o.blending=n===`multiply`?5:n===`additive`?2:1,o.blendSrc=208,o.blendDst=205,o.blendSrcAlpha=201,o.premultipliedAlpha!==(n===`multiply`)&&(o.premultipliedAlpha=n===`multiply`,o.needsUpdate=!0)}append(e){let{x:t,y:n,width:r,height:i,clip:a,crop:o,image:s}=e,c=(e.box||e.circle&&e.circle[2]>0)&&(!s||e.gradient)&&e.blur===void 0,l=c&&e.transform,u=l?1/Math.max(.01,Math.hypot(l[0],l[1])):+!!c,d=l?1/Math.max(.01,Math.hypot(l[2],l[3])):+!!c,f=a?Math.max(t-u,a[0]):t-u,p=a?Math.max(n-d,a[1]):n-d,m=a?Math.min(t+r+u,a[0]+a[2]):t+r+u,h=a?Math.min(n+i+d,a[1]+a[3]):n+i+d;if(f>=m||p>=h)return;this.#t===this.#e&&this.#o(),this.#i&&!this.mesh.geometry.attributes.brushBox&&this.#a(this.mesh.geometry);let{position:g,uv:_,color:v}=this.mesh.geometry.attributes,y=this.#t++*4;g.setXYZ(y,f,p,0),g.setXYZ(y+1,f,h,0),g.setXYZ(y+2,m,h,0),g.setXYZ(y+3,m,p,0);let{coverage:b,clipA:x,clipB:S}=this.mesh.geometry.attributes,C=e.polygon;for(let t=y;t<y+4;t++){C?(x.setXYZW(t,C[0],C[1],C[2],C[3]),S.setXYZW(t,C[4],C[5],C[6],C[7])):(x.setXYZW(t,0,0,0,0),S.setXYZW(t,0,0,0,0));let n=e.circle;n?b.setXYZW(t,g.getX(t)-n[0],g.getY(t)-n[1],n[2],n[3]):b.setXYZW(t,0,0,0,0)}let w=s?u_(s):1,T=s?d_(s):1,E=o?.[0]??0,D=o?.[1]??0,O=o?.[2]??w,k=o?.[3]??T,A=(E+(f-t)/r*O)/w,j=(E+(m-t)/r*O)/w,M=(D+(p-n)/i*k)/T,N=(D+(h-n)/i*k)/T;if(s&&`kind`in s&&s.kind===`gpu-image`?(_.setXY(y,A,1-M),_.setXY(y+1,A,1-N),_.setXY(y+2,j,1-N),_.setXY(y+3,j,1-M)):(_.setXY(y,A,M),_.setXY(y+1,A,N),_.setXY(y+2,j,N),_.setXY(y+3,j,M)),this.#i&&h3(this.mesh.geometry,y,e),e.transform){let t=e.transform,n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5];for(let e=y;e<y+4;e++){let t=g.getX(e),c=g.getY(e);g.setXY(e,n*t+i*c+o,r*t+a*c+s)}}this.#n.setHex(e.color??0xffffff);for(let t=y;t<y+4;t++)v.setXYZW(t,this.#n.r,this.#n.g,this.#n.b,e.opacity??1)}#a(t,n){for(let r of[`brushBox`,`brushShape`,`brushFx`]){let i=new Float32Array(this.#e*16);n?.attributes[r]&&i.set(n.attributes[r].array),t.setAttribute(r,new G(i,4).setUsage(e))}}#o(){this.#e=Math.max(2,this.#e*2);let t=new ue,n=this.mesh.geometry;this.#i&&this.#a(t,n);for(let[r,i]of[[`position`,3],[`color`,4],[`coverage`,4],[`clipA`,4],[`clipB`,4],[`uv`,2]]){let a=new Float32Array(4*i*this.#e);n.attributes[r]&&a.set(n.attributes[r].array),t.setAttribute(r,new G(a,i).setUsage(e))}let r=new Uint32Array(6*this.#e);for(let e=0;e<this.#e;e++){let t=4*e;r.set([t,t+1,t+2,t,t+2,t+3],6*e)}t.setIndex(new G(r,1)),this.mesh.geometry=t,n.dispose()}finish(){let e=this.mesh.geometry;if(this.mesh.visible=this.#t>0,e.setDrawRange(0,6*this.#t),!this.#t)return;let{position:t,color:n,coverage:r,uv:i,clipA:a,clipB:o}=e.attributes;if(this.#i){let{brushBox:t,brushShape:n,brushFx:r}=e.attributes;t.needsUpdate=n.needsUpdate=r.needsUpdate=!0}a.needsUpdate=o.needsUpdate=!0,t.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}},ab=class{renderer;#e=new la;#t=new pr(0,1,0,1,0,2);#n=[];#r=new WeakMap;#i=new WeakMap;#a=new Map;#o=new Set;#s=new Set;#c=new Map;#l=new Map;#u=new ao;#d;#f=0;#p=!1;#m;constructor(e){this.renderer=e,this.#t.position.z=1}#h=e=>{let t=e.image;if(t&&i0.has(this.renderer)){let e=this.renderer.capabilities.maxTextureSize;if(u_(t)>e||d_(t)>e)throw RangeError(`Image exceeds strict GPU texture limit`)}if(t&&`kind`in t){if(t.kind===`gpu-image`)return g1(t,this.renderer);if(!t.width||!t.height)throw Error(`Video frame unavailable`);t=t.source}if(!e.image&&e.text===void 0)return null;let n=e.image??JSON.stringify([e.text,e.font,e.width,e.height,e.smoothing,e.textStyle]),r=!!e.mipmaps&&!!e.smoothing&&!e.crop;if(e.image&&e.smoothing){let t=r?this.#i:this.#r;n=t.get(e.image)??{},t.set(e.image,n)}let i=e.dynamic&&!this.#s.has(n);i&&this.#s.add(n),this.#o.add(n);let a=this.#a.get(n);if(a){if(i&&e.image){let t=e.image;(a.userData.width!==u_(t)||a.userData.height!==d_(t))&&a.dispose(),`kind`in t&&t.kind===`video-image`&&(a.image=t.source),a.needsUpdate=!0}return e.image&&(a.userData.width=u_(e.image),a.userData.height=d_(e.image)),a}if(!t){if(i0.has(this.renderer))throw Error(`Strict GPU text requires an atlas`);let n=this.renderer.domElement.ownerDocument.createElement(`canvas`);n.width=Math.ceil(e.width),n.height=Math.ceil(e.height);let r=n.getContext(`2d`);if(!r)throw Error(`Cannot rasterize text`);r.font=e.font??`16px sans-serif`,r0(r,e.text,n.width,n.height,e.textStyle),t=n}let o=new rr(t);return o.userData.width=e.image?u_(e.image):e.width,o.userData.height=e.image?d_(e.image):e.height,o.flipY=!1,o.premultiplyAlpha=!!e.dynamic&&!e.smoothing||r,o.colorSpace=o.premultiplyAlpha?``:ut,o.generateMipmaps=r,o.magFilter=e.smoothing?dt:J,o.minFilter=r?tn:o.magFilter,o.needsUpdate=!0,this.#a.set(n,o),o};#g;layer(e,t){let n=this.renderer;f_(e,n.capabilities.maxTextureSize);let r=n.autoClear,i=n.getRenderTarget(),a=n.getClearColor(new V),o=n.getClearAlpha();try{n.autoClear=!1,n.setRenderTarget(t),n.setClearColor(0,0),n.clear(),this.#_(e)}finally{n.setRenderTarget(i),n.autoClear=r,n.setClearColor(a,o),this.#y()}}compose(e,t,n,r){let i=this.renderer,a=Array.isArray(r)?r:[r];for(let e of a)f_(e,i.capabilities.maxTextureSize);let o=i.getContext();if(e!==o.drawingBufferWidth||t!==o.drawingBufferHeight||n.length!==e*t*4)throw RangeError(`Exposure target resized`);let s=new Uint8Array(n.buffer,n.byteOffset,n.byteLength);!this.#g||this.#g.image.width!==e||this.#g.image.height!==t?(this.#g?.dispose(),this.#g=new fr(s,e,t),this.#g.colorSpace=ut):this.#g.image.data=s,this.#g.needsUpdate=!0;let c=i.autoClear,l=i.getClearColor(new V),u=i.getClearAlpha();try{i.autoClear=!1,i.setClearColor(0,0),i.clear(),this.#_({width:e,height:t,items:[{x:0,y:0,width:e,height:t}]},this.#g);for(let e of a)e.capture!==!1&&this.#_(e)}finally{i.autoClear=c,i.setClearColor(l,u),this.#y()}}#_(e,t,n=!1){let r=this.#f,i,a,o=i0.get(this.renderer);for(let n of o?a0(o,e.items):e.items){if(!n.width||!n.height||n.opacity===0)continue;let e=t??this.#h(n),r=!!(n.box||n.adjust||n.gradient);i&&i.detail===r&&i.mesh.material.map===e&&i.blend===(n.blend??`normal`)&&a===n.masks||(i=this.#n[this.#f]??=new ib(!!this.renderer.getRenderTarget()?.texture.userData.screenLayer),a=n.masks,i.begin(e,this.#f++,n.blend??`normal`,a,this.#h,r),this.#e.add(i.mesh)),i.append(n)}for(let e=r;e<this.#f;e++)this.#n[e].finish();this.#t.right=e.width,this.#t.top=n?e.height:0,this.#t.bottom=n?0:e.height,this.#t.updateProjectionMatrix();try{this.renderer.render(this.#e,this.#t)}finally{this.#e.clear()}e.effects&&(this.#m??=new g6).draw(this.renderer,e)}pick(e,t,n){if(!this.#d||!this.#l.size||!(e>=0&&e<=1&&t>=0&&t<=1))return null;this.#u.setFromCamera(new u(2*e-1,1-2*t),this.#d);let r=this.#u.intersectObjects(n.children,!0).find(e=>e.object instanceof Y&&e.object.visible);if(!r?.uv)return null;let i=this.#l.get(r.object);if(!i)return null;let a=this.#c.get(i);return{node:i,x:r.uv.x*a.width,y:(1-r.uv.y)*a.height}}#v(e,t){let n=this.#c.get(e.node);n||(n=new ci(e.width,e.height,{depthBuffer:!1,magFilter:J,minFilter:J}),this.#c.set(e.node,n)),n.setSize(e.width,e.height),this.#l.set(t,e.node),this.renderer.setRenderTarget(n),this.#_(e,void 0,`isWebGPURenderer`in this.renderer),this.renderer.setRenderTarget(null);let r=t.material;r.emissiveMap||(r.needsUpdate=!0),r.emissiveMap=n.texture,r.emissive.setHex(0xffffff),r.color.setHex(0)}render(e,t,n,r,i,a){this.#l.clear(),this.#d=t;let o=this.renderer;!a&&!n.overlays?.length&&!n.screens?.length?(this.dispose(),rb(o,e,t,!i&&!n.actors?.some(e=>e.attachedTo))):this.overlay(n.overlays,i,()=>{let i=new Set;for(let e of n.screens??[])i.add(e.node),this.#v(e,r(e.node));for(let[e,t]of this.#c)i.has(e)||(t.dispose(),this.#c.delete(e));a&&f6(e,()=>a.capture(o,e)),rb(o,e,t)})}overlay(e,t=!1,n){let r=this.renderer,i=r.autoClear,a=r.info.autoReset;r.info.autoReset=!1,a&&r.info.reset();try{n?.(),r.autoClear=!1,e?.length&&r.clearDepth();for(let n of e??[])t&&n.capture===!1||this.#_(n)}finally{r.setRenderTarget(null),r.autoClear=i,r.info.autoReset=a,this.#y()}}split(){this.#p=!0}finishSplit(){this.#p&&(this.#p=!1,this.#y())}#y(){if(this.#e.clear(),this.#s.clear(),!this.#p){for(;this.#n.length>this.#f;)this.#n.pop().dispose();this.#f=0;for(let[e,t]of this.#a)this.#o.has(e)||(t.dispose(),this.#a.delete(e));this.#o.clear()}}dispose(){this.#p=!1,this.#f=0,this.#o.clear(),this.#y();for(let e of this.#c.values())e.dispose();this.#c.clear(),this.#l.clear(),this.#g?.dispose(),this.#g=void 0,this.#m?.dispose(),this.#m=void 0,this.#d=void 0}};function ob(e,t){if(e.isContextLost())throw Error(`WebGL context lost during capture`);let n=e.drawingBufferWidth,r=e.drawingBufferHeight;if(t.length!==n*r*4)throw RangeError(`Invalid capture target`);if(e.readPixels(0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(t.buffer,t.byteOffset,t.byteLength)),e.getError()!==e.NO_ERROR||e.isContextLost())throw Error(`WebGL capture failed`);sb(t,n,r)}function sb(e,t,n){let r=t*4,i=new Uint8Array(r);for(let t=0;t<Math.floor(n/2);t++){let a=t*r,o=(n-1-t)*r;i.set(e.subarray(a,a+r)),e.copyWithin(a,o,o+r),e.set(i,o)}}function cb(e){for(let t=0;t<e.length;t+=4){let n=e[t+3];if(n===255)continue;let r=n?255/n:0;e[t]*=r,e[t+1]*=r,e[t+2]*=r}}function lb(e){let t=new ImageData(e.drawingBufferWidth,e.drawingBufferHeight);return ob(e,t.data),e.getContextAttributes()?.premultipliedAlpha&&cb(t.data),t}function ub(e,t,n,r,i){for(let a=0,o=0;o<t.length;a+=r,o+=n)if(t.set(e.subarray(a,a+n),o),i)for(let e=o;e<o+n;e+=4){let n=t[e];t[e]=t[e+2],t[e+2]=n}cb(t)}async function db(e,t){let n=t.getCurrentTexture(),{format:r,width:i,height:a}=n;if(r!==`bgra8unorm`&&r!==`rgba8unorm`)throw Error(`Capture requires an 8-bit display`);let o=i*4,s=Math.ceil(o/256)*256,c=s*a;if(c>e.limits.maxBufferSize)throw RangeError(`Capture exceeds GPU buffer size`);let l=e.createBuffer({size:c,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{let t=e.createCommandEncoder();t.copyTextureToBuffer({texture:n},{buffer:l,bytesPerRow:s},{width:i,height:a}),e.queue.submit([t.finish()]),await l.mapAsync(GPUMapMode.READ);let c=new ImageData(i,a);return ub(new Uint8Array(l.getMappedRange()),c.data,o,s,r===`bgra8unorm`),c}finally{l.mapState===`mapped`&&l.unmap(),l.destroy()}}var fb=new WeakMap,pb=new WeakMap;function mb(e,t){let n=pb.get(e);if(!t){n?.restore();return}let r=fb.get(e);if(r||(r={texture:{value:null},strength:{value:0},lod:{value:0}},fb.set(e,r)),r.texture.value=t.texture.value,r.strength.value=t.strength.value,r.lod.value=t.lod.value,n){n.binding=t;return}let i=e.onBeforeCompile,a=e.customProgramCacheKey,o=a.call(e);e.customProgramCacheKey=()=>o+`-scene-reflection`,e.onBeforeCompile=function(e,t){i.call(this,e,t),e.uniforms.maverickProbe=r.texture,e.uniforms.probeStrength=r.strength,e.uniforms.probeLod=r.lod,e.fragmentShader=`uniform samplerCube maverickProbe; uniform float probeStrength,probeLod;
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
vec3 probeView = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
vec3 probeRay = inverseTransformDirection(reflect(-probeView, normal), viewMatrix);
float probeWeight = probeStrength;
float blurLevel=0.;
#ifdef STANDARD
blurLevel=roughnessFactor*probeLod;
probeWeight *= (1.0 - roughnessFactor) * (1.0 - roughnessFactor);
#endif
outgoingLight += (probeLod>0.?textureLod(maverickProbe,probeRay,blurLevel):textureCube(maverickProbe,probeRay)).rgb * probeWeight;
#include <opaque_fragment>
`)},pb.set(e,{binding:t,restore(){e.customProgramCacheKey=a,e.onBeforeCompile=i,e.needsUpdate=!0,r.texture.value=null,pb.delete(e)}}),e.needsUpdate=!0}function hb(e,t){mb(t,pb.get(e)?.binding)}var gb=class{#e=new Map;#t=``;#n=!1;#r;#i=!0;#a=new Set;#o=new Set;#s;#c=new V(0);get colorBytes(){let e=this.#r?.renderTarget.width??0;return 6*e*e*4}setup(e,t,n){{let e=t.size??64;if(!this.#r||this.#r.renderTarget.width!==e||this.#r.renderTarget.texture.generateMipmaps!==!!t.blur){this.dispose();let n=new oa(e);t.blur&&(n.texture.generateMipmaps=!0,n.texture.minFilter=tn),this.#r=new ia(.001,500,n),this.#s={texture:{value:n.texture},strength:{value:0},lod:{value:t.blur?Math.log2(e)-1:0}}}let n=this.#r.position;this.#i||=t.refresh!==!1||n.x!==t.position[0]||n.y!==t.position[1]||n.z!==t.position[2],n.fromArray(t.position),this.#s.strength.value=t.intensity??.35}this.#e.clear(),this.#n=!!t.receivers||!!t.contributors?.nodes||!!n.size;let r=JSON.stringify([t.contributors,t.receivers]);this.#i||=r!==this.#t,this.#t=r;let i=new Set,a=new Set;for(let r of e.children){if(r instanceof dr)continue;let e=r.userData.frameNodeId;if(e&&!this.#n)continue;let o=t.contributors?.instances?.find(e=>r.userData.liveSlot===e.group);o&&this.#e.set(r,o.indices),o||t.contributors?.actors?.includes(r.userData.actorId)||t.contributors?.liveGroups?.includes(r.userData.liveSlot)||e&&!n.has(e)&&(!t.contributors?.nodes||t.contributors.nodes.includes(e))?i.add(r):(t.receivers?!t.receivers.includes(e):e)||r.traverse(n=>{if(!(!(n instanceof Y)||e&&n!==r))for(let e of Array.isArray(n.material)?n.material:[n.material])e instanceof gr&&(!t.surfaces||t.surfaces.includes(iv(e)))&&(a.add(e),mb(e,this.#s))})}for(let e of this.#a)a.has(e)||mb(e);this.#i||=i.size!==this.#o.size||[...i].some(e=>!this.#o.has(e)),this.#o=i,this.#a=a}capture(e,t){let n=this.#r;if(!n||!this.#i)return;let r=t.children.filter(e=>e.visible&&!this.#o.has(e)&&(this.#n||!e.userData.frameNodeId)&&!(e instanceof dr)),i=t.background,a=e.shadowMap.enabled,o=e.xr.enabled,s=e.getRenderTarget(),c=e.getActiveCubeFace(),l=e.getActiveMipmapLevel(),u=[];try{for(let[e,t]of this.#e)u.push(e.userData.selectInstances(t));for(let e of r)e.visible=!1;t.background=this.#c,e.shadowMap.enabled=!1,n.update(e,t),this.#i=!1}finally{for(let e of u)e();for(let e of r)e.visible=!0;e.setRenderTarget(s,c,l),e.xr.enabled=o,e.shadowMap.enabled=a,t.background=i}}dispose(){for(let e of this.#a)mb(e);this.#a.clear(),this.#e.clear(),this.#o.clear(),this.#r?.renderTarget.dispose(),this.#r=void 0,this.#i=!0,this.#s=void 0}},_b=class{#e=[];#t=``;get colorBytes(){return this.#e.reduce((e,t)=>e+t.colorBytes,0)}setup(e,t){let n=t?Array.isArray(t)?t:[t]:[],r=JSON.stringify(n.map(e=>e.receivers));r!==this.#t&&this.dispose(),this.#t=r;let i=new Set(n.flatMap(e=>e.receivers??[]));n.forEach((t,n)=>(this.#e[n]??=new gb).setup(e,t,i))}capture(e,t){for(let n of this.#e)n.capture(e,t)}dispose(){for(let e of this.#e)e.dispose();this.#e.length=0}},e8=new WeakMap;function t8(e){if(e?.aborted)throw new DOMException(`Preparation cancelled`,`AbortError`)}async function n8(e,t,n,r,i,a,o,s){let c=e.info.programs?.length??0;i?i.compile(t,n):m3(t,n,e,()=>e.compile(t,n)),s?.(),a?.compiled();let l=e.getContext(),u=l.getExtension(`KHR_parallel_shader_compile`),d=(e.info.programs??[]).map(e=>e.program);l.flush();let f=c>0&&c===d.length;do{if(f?await Promise.resolve():await new Promise(e=>setTimeout(e,0)),f=!1,r(),l.isContextLost())throw Error(`Context lost during shader preparation`);for(let e=d.length-1;e>=0;e--){let t=d[e];if(!u||l.getProgramParameter(t,u.COMPLETION_STATUS_KHR)){if(!l.getProgramParameter(t,l.LINK_STATUS)){let e=[l.getProgramInfoLog(t),...(l.getAttachedShaders(t)??[]).map(e=>l.getShaderInfoLog(e))];throw Error(`Shader link failed: `+e.filter(Boolean).join(`
`))}d.splice(e,1)}}}while(d.length);a?.linked(),o&&await o()}function r8(e,t,n){let r=new Map,i=new ii,a=[1,0,2],o=!1;t.traverseVisible(t=>{if(!(t instanceof Y)||!t.layers.test(n.layers))return;let s=t.material;if(s instanceof gr&&s.visible){if(`transmission`in s&&s.transmission)o=!0;else if(!s.transparent){if(t instanceof lr){if(i.add(new lr(t.geometry,s)),!t.castShadow||t.customDepthMaterial||!e.shadowMap.enabled)return;let n=t.geometry.morphAttributes,o=s.shadowSide??a[s.side],c=[o,s.alphaTest>0,n.position?.length,!!n.normal,!!n.color,!!s.displacementMap,!n.position&&!!s.map].join(`/`);if(r.has(c))return;let l=new ga({depthPacking:mn,side:o,map:s.map,alphaMap:s.alphaMap,alphaTest:s.alphaToCoverage?.5:s.alphaTest,displacementMap:s.displacementMap});r.set(c,l),i.add(new lr(t.geometry,l))}else t.type===`Mesh`&&i.add(new Y(t.geometry,s))}}});let s=()=>{for(let e of r.values())e.dispose()};if(!o){s();return}let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),d=new ci(1,1,{depthBuffer:!1});try{return e.setRenderTarget(d),e.compile(i,n,t),s}catch(e){throw s(),e}finally{e.setRenderTarget(c,l,u),d.dispose()}}function i8(e,t){if(typeof t.report!=`function`||t.readback!==void 0&&typeof t.readback!=`function`)throw TypeError(`Invalid preparation measurement`);let n=performance.now(),r=e.info.programs?.length??0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=n,f=()=>{let e=performance.now(),t=e-d;return d=e,t};return{setup(){i=f()},compiled(){a=f()},uploaded(e,t,n){c=e,l=t,u=n,s=f()},linked(){o=f()},presented(){let p=f(),m=null;t.readback&&(t.readback(),m=f()),t.report({setupMs:i,compileMs:a,linkWaitMs:o,textureUploadMs:s,texturesVisited:c,uploadSubmitMs:l,uploadYields:u,presentationMs:p,readbackMs:m,totalMs:d-n,newPrograms:Math.max(0,(e.info.programs?.length??0)-r)})}}}async function a8(e,t,n,r){let i=new Set;t.traverse(e=>{if(e instanceof Y)for(let t of Array.isArray(e.material)?e.material:[e.material])for(let e of Object.values(t))e instanceof rr&&!e.isRenderTargetTexture&&!(`isVideoTexture`in e)&&e.image&&i.add(e)});let a=performance.now(),o=0,s=0,c=0;for(let t of i){n();let r=performance.now();e.initTexture(t);let l=performance.now();o+=l-r,++c<i.size&&l-a>=4&&(s++,await new Promise(e=>setTimeout(e,0)),a=performance.now())}r?.uploaded(i.size,o,s)}var o8=class{slots=new Map;select(e,t){let n=this.slots.get(e);if(!t?.layers.length||t.enabled===!1||t.lighting||t.shader||t.texture||t.opacity!==void 0&&t.opacity!==1){this.release(e);return}let r=dg(t);if(!n){if(this.slots.size>=64)return;this.slots.set(e,n=new Map),n.set(r,e.material);return}let i=n.get(r);if(i&&n.delete(r),n.size>=4){let e=n.keys().next().value;n.get(e).dispose(),n.delete(e)}let a=i??new gr;n.set(r,a),e.material=a}release(e){let t=this.slots.get(e);if(t){for(let n of t.values())n!==e.material&&n.dispose();this.slots.delete(e)}}};function s8(e){if(!e.cacheLighting||e.actors?.length||e.live||e.liveGroups?.length||e.screens?.length||e.nodes.some(e=>e.materialProgram)||e.reflectionProbe?.refresh!==void 0||e.reflectionProbes?.some(e=>e.refresh!==void 0))return;let{ambient:t,background:n,sun:r,reflectionProbe:i,reflectionProbes:a}=e,o=e.nodes.map(e=>[e.id,e.shape,e.parent,e.position,e.rotation,e.scale,e.color,e.emissive,e.metalness,e.roughness,e.castShadow,e.receiveShadow]);return JSON.stringify([o,t,n,r,i,a])}var c8=new WeakMap;function l8(e){return c8.get(e)}var u8=`
mat4 liveTRS(int x,vec3 rows){
ivec2 a=ivec2(x,int(rows.x)),b=ivec2(x,int(rows.y));
float t=rows.z;
vec4 q=texelFetch(liveAnimation,a,0),r=texelFetch(liveAnimation,b,0);
if(dot(q,r)<0.)r=-r;
float angle=acos(clamp(dot(q,r),0.,1.));
q=normalize(angle<.001?mix(q,r,t):sin((1.-t)*angle)*q+sin(t*angle)*r);
vec3 p=mix(texelFetch(liveAnimation,a+ivec2(1,0),0),texelFetch(liveAnimation,b+ivec2(1,0),0),t).xyz;
vec3 s=mix(texelFetch(liveAnimation,a+ivec2(2,0),0),texelFetch(liveAnimation,b+ivec2(2,0),0),t).xyz;
vec3 v=q.xyz;
mat3 skew=mat3(0.,v.z,-v.y,-v.z,0.,v.x,v.y,-v.x,0.);
mat3 rot=mat3(1.)+2.*(q.w*skew+skew*skew);
return mat4(vec4(rot[0]*s.x,0.),vec4(rot[1]*s.y,0.),vec4(rot[2]*s.z,0.),vec4(p,1.));
}
`,d8=class{root;tracked=[];inverse=new pn;active=!1;constructor(e){this.root=e,e.traverse(e=>{e instanceof lr&&this.tracked.push({mesh:e,sphere:new a,previous:null})})}update(e,t){let n=e&&Number.isSafeInteger(t)&&t>=0&&t===e.revision&&e.center?.length===3&&e.center.every(Number.isFinite)&&Number.isFinite(e.radius)&&e.radius>0;if(n||this.active){n&&this.root.updateMatrixWorld(!0);for(let t of this.tracked){let{mesh:r,sphere:i}=t;if(this.active||(t.previous=r.boundingSphere),n){let t=r.matrixWorld,n=t.getMaxScaleOnAxis(),a=t.determinant();if(Number.isFinite(a)&&Math.abs(a)>1e-12&&Number.isFinite(n)&&n>0&&(i.center.fromArray(e.center).applyMatrix4(this.inverse.copy(t).invert()),i.radius=(e.radius+1e-5)/n,Number.isFinite(i.center.lengthSq())&&Number.isFinite(i.radius))){r.boundingSphere=i,r.frustumCulled=!0;continue}}r.frustumCulled=!1,r.boundingSphere=t.previous}this.active=!!n}}};function f8(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey(),i=e instanceof ga;e.customProgramCacheKey=()=>r+`-live-fit-1`,e.onBeforeCompile=(e,r)=>{n(e,r),e.uniforms.liveFit={value:t};let a=`uniform float liveFit[10];
`+(i?``:`varying vec3 beforeFit;
`),o=Array.from({length:10},(e,t)=>`attribute vec4 field`+t+`;`).join(`
`),s=Array.from({length:9},(e,t)=>`field`+t+`*liveFit[`+t+`]`).join(`+`),c=`#include <skinning_vertex>`;if(!e.vertexShader.includes(c))throw Error(`Missing fit skinning hook`);if(e.vertexShader=a+o+`
`+e.vertexShader.replace(c,`
${i?``:`mat4 originalSkin = boneMatX*skinWeight.x + boneMatY*skinWeight.y +
boneMatZ*skinWeight.z + boneMatW*skinWeight.w;
beforeFit = (modelViewMatrix*bindMatrixInverse*originalSkin*bindMatrix*vec4(transformed,1.)).xyz;`}
if(liveFit[9]>0.){
vec4 d = ${s};
float gap = d.w-dot(d.xyz,field9.xyz)-field9.w;
transformed += d.xyz+field9.xyz*max(0.,gap);
}
${c}
if(liveFit[9]>0.)transformed *= liveFit[9];
`),i)return;let l=`#include <normal_fragment_begin>`;if(!e.fragmentShader.includes(l))throw Error(`Missing fit normal hook`);e.fragmentShader=a+e.fragmentShader.replace(l,`
${l}
if(liveFit[9]>0.){
vec3 a=cross(dFdx(beforeFit),dFdy(beforeFit));
vec3 b=cross(dFdx(vViewPosition),dFdy(vViewPosition));
if(dot(a,a)>1e-22 && dot(b,b)>1e-22){
a=normalize(a); b=normalize(b);
vec3 axis=cross(a,b);
normal=normalize(normal+cross(axis,normal)+cross(axis,cross(axis,normal))/max(.001,1.+dot(a,b)));
}
}
`)}}var p8=class{atlas={value:null};poses={value:null};baked={value:!1};style={value:0};grayscale={value:!1};update(e,t){let{instances:n,palette:r,style:i=`material`}=e,a=[`material`,`cel`,`clay`].indexOf(i);if(a<0)throw RangeError(`Invalid live style`);if(!r.length||r.length%16||!r.every(Number.isFinite))throw RangeError(`Invalid skin palette`);if(n){let i=e.bakedMotion?.poses,a=n.length?l8(n[0].palette):void 0,o=a&&a.source===i?.data&&n.every(e=>l8(e.palette)?.table===a.table)?a.table:void 0,s=o??i?.data,c=i&&i.width===r.length/4&&i.width<=t&&Number.isInteger(i.height)&&i.height>0&&i.height<=t&&i.data.length===r.length*i.height&&n.length>0&&(o?.length===i.data.length||n.every(e=>e.palette.buffer===i.data.buffer&&e.palette.byteOffset>=i.data.byteOffset&&(e.palette.byteOffset-i.data.byteOffset)%r.byteLength===0&&e.palette.byteOffset+r.byteLength<=i.data.byteOffset+i.data.byteLength)),l=c?20:r.length+16;if(l/4>t||n.length>t)throw RangeError(`Live cast exceeds texture limit`);for(let e of n)if(e.model.length!==16||e.palette.length!==r.length||!e.model.every(Number.isFinite)||!e.palette.every(Number.isFinite))throw RangeError(`Invalid live actor matrix or palette`);if(this.baked.value=!!c,c&&this.poses.value?.image.data===s||(this.poses.value?.dispose(),this.poses.value=null,c&&(this.poses.value=new fr(s,i.width,i.height,M,W),this.poses.value.needsUpdate=!0)),n.length){let e=l/4,t=this.atlas.value;(!t||t.image.width!==e||t.image.height<n.length)&&(t?.dispose(),t=new fr(new Float32Array(l*n.length),e,n.length,M,W),this.atlas.value=t);let r=t.image.data;n.forEach(({model:e,palette:t},n)=>{if(r.set(e,n*l),c&&o){let{a:e,b:i,mix:a}=l8(t);r.set([e,i,a,1],n*l+16)}else c?r.set([(t.byteOffset-i.data.byteOffset)/t.byteLength,0,0,0],n*l+16):r.set(t,n*l+16)}),t.needsUpdate=!0}}else this.dispose();this.style.value=a,this.grayscale.value=!!e.grayscale}bind(e,t,n){let r=e.onBeforeCompile.bind(e),i=e.customProgramCacheKey()+(t?`-cast`:`-solo`);e.customProgramCacheKey=()=>i,e.onBeforeCompile=(i,a)=>{r(i,a),t&&(i.uniforms.liveAtlas=this.atlas,i.uniforms.liveAnimation=this.poses,i.uniforms.liveBaked=this.baked,i.vertexShader=i.vertexShader.replace(`#include <skinning_pars_vertex>`,`
uniform mat4 bindMatrix, bindMatrixInverse;
uniform highp sampler2D liveAtlas;
mat4 liveMatrix(int x) {
ivec2 p = ivec2(x, gl_InstanceID);
return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
}
uniform highp sampler2D liveAnimation;
uniform bool liveBaked;
${u8}
mat4 getBoneMatrix(float i) {
if(!liveBaked)return liveMatrix(0) * liveMatrix(4 + int(i)*4);
vec4 pair=texelFetch(liveAtlas,ivec2(4,gl_InstanceID),0);
if(pair.w>0.)return liveMatrix(0)*liveTRS(int(i)*4,pair.xyz);
int row=int(pair.x);
ivec2 p=ivec2(int(i)*4,row);
return liveMatrix(0)*mat4(texelFetch(liveAnimation,p,0),texelFetch(liveAnimation,p+ivec2(1,0),0),
texelFetch(liveAnimation,p+ivec2(2,0),0),texelFetch(liveAnimation,p+ivec2(3,0),0));
}
`)),e instanceof gr&&(i.uniforms.liveAlpha=n,i.uniforms.liveStyle=this.style,i.uniforms.liveGray=this.grayscale,i.fragmentShader=`uniform float liveAlpha; uniform int liveStyle; uniform bool liveGray;
`+i.fragmentShader.replace(`#include <opaque_fragment>`,`
if (liveStyle == 1) {
float shade = max(dot(outgoingLight,vec3(.2126,.7152,.0722)),.001);
outgoingLight *= (floor(min(shade,1.) * 4.) + .5) / (4. * shade);
}
if (liveStyle == 2) outgoingLight = vec3(.81,.70,.58) * (.22 + .78 * max(0.,dot(normal,normalize(vec3(.4,.6,1.)))));
if (liveGray) outgoingLight = vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)));
// Apply inspection after authored cutouts and feathering.
diffuseColor.a *= liveAlpha;
#include <opaque_fragment>
`))}}dispose(){this.atlas.value?.dispose(),this.atlas.value=null,this.poses.value?.dispose(),this.poses.value=null}},m8=class{studio;#e=new p8;#t;#n=!1;#r=new ii;#i=new Map;#a;#o;#s;#c=new Float32Array(10);#l=[];#u=[];#d=[];#f=[];constructor(e,t,n=0){this.studio=t,this.#r.userData.liveSlot=n,e.add(this.#r)}#p(t,n,r){if(!n||!Number.isInteger(n))throw RangeError(`Invalid skin palette`);for(let e of t){let t=e.positions.length/3;if(e.joints.some(e=>e>=n))throw RangeError(`Live joint outside palette`);if(e.fitField&&e.fitField.length!==t*40||!Number.isInteger(t)||e.normals.length!==t*3||e.uvs.length!==t*2||e.joints.length!==t*4||e.weights.length!==t*4||e.colors&&e.colors.length!==t*3)throw RangeError(`Inconsistent skin attributes`)}this.#m(),this.#n=r;let i=new Set,a=(e,t=!1)=>{if(!e)return null;i.add(e);let n=this.#i.get(e);return n||(n=new rr(e),n.flipY=!1,this.studio&&(n.wrapS=n.wrapT=gt),t&&(n.colorSpace=ut),n.needsUpdate=!0,this.#i.set(e,n)),n},o=new hr(Array.from({length:n},()=>new ur));this.#o=o;for(let n of t){let t=r?new to:new ue;t.setIndex(new G(n.indices,1)),t.setAttribute(`position`,new G(n.positions,3).setUsage(e)),t.setAttribute(`normal`,new G(n.normals,3).setUsage(e)),t.setAttribute(`uv`,new G(n.uvs,2)),t.setAttribute(`skinIndex`,new G(n.joints,4)),t.setAttribute(`skinWeight`,new G(n.weights,4)),n.colors&&t.setAttribute(`color`,new G(n.colors,3));let i=a(n.metalRough),s=new gr({vertexColors:!!n.colors,side:2,alphaTest:n.cutoff??0,roughness:n.roughness??.72,metalness:n.metallic??0,map:a(n.albedo,!0),normalMap:a(n.normal),metalnessMap:i,roughnessMap:i});n.color&&s.color.setRGB(...n.color),n.surface&&(s.userData.surface=n.surface),this.studio&&cv(s,iv(s));let c=new lr(t,s);c.bind(o,new pn),c.frustumCulled=!1,c.castShadow=c.receiveShadow=!0;let l=this.studio&&n.surface===`hair`&&s.alphaTest>0?sv(c,s):void 0;if(l&&this.#u.push(l),n.fitField){let e=new ti(n.fitField,40);for(let n=0;n<10;n++)t.setAttribute(`field`+n,new ir(e,4,4*n));f8(s,this.#c),l&&f8(l,this.#c)}let u={value:1};if(this.#d.push(u),s.userData.liveAlpha=u,l&&(l.userData.liveAlpha=u),r&&(c.userData.bindDataPass=e=>{n.fitField&&f8(e,this.#c),this.#e.bind(e,!0)}),this.#e.bind(s,r,u),l&&this.#e.bind(l,r,u),r||n.fitField){let e=new ga({depthPacking:mn});n.fitField&&f8(e,this.#c),this.#e.bind(e,r),c.customDepthMaterial=e}this.#r.add(c),this.#f.push(c)}for(let[e,t]of this.#i)i.has(e)||(t.dispose(),this.#i.delete(e));this.#a=t}sync(t,n,r){let{parts:i,palette:a,changed:o,segments:s}=t;if(s&&(s.length%6||!s.every(Number.isFinite)))throw RangeError(`Expected finite diagnostic line endpoint pairs`);let c=t.partOpacity;if(c&&(c.length>i.length||c.some(e=>e!==void 0&&(!Number.isFinite(e)||e<0||e>1))))throw RangeError(`Invalid live part opacity`);this.#e.update(t,n);let l=t.instances!==void 0;if(t.fitWeights){if(t.fitWeights.length!==10||!t.fitWeights.every(Number.isFinite)||t.fitWeights[9]<=0)throw RangeError(`Invalid fit weights`);this.#c.set(t.fitWeights)}else this.#c.fill(0);this.#r.userData.selectInstances=t.instances?e=>{let r=e=>{this.#e.update(e,n);for(let t of this.#f)t.geometry.instanceCount=e.instances.length};return r({...t,instances:e.map(e=>t.instances[e])}),()=>r(t)}:void 0;let u=a.length/16;(this.#a!==i||this.#o?.bones.length!==u||this.#n!==l)&&this.#p(i,u,l),this.#o.bones.forEach((e,t)=>e.matrixWorld.fromArray(a,t*16));for(let e of this.#u)e.visible=!t.wireframe;let d=o?.length?new Set(o):void 0;if(this.#f.forEach((e,n)=>{let r=this.#d[n].value=c?.[n]??1;e.visible=r>0&&t.instances?.length!==0,e.castShadow=r===1,e.material.transparent!==r<1&&(e.material.transparent=r<1,e.material.depthWrite=r===1,e.material.needsUpdate=!0),e.geometry instanceof to&&(e.geometry.instanceCount=t.instances.length,e.userData.liveInstances=t.instances),e.material.wireframe=!!t.wireframe,(!o||d?.has(n))&&(e.geometry.attributes.position.needsUpdate=!0,e.geometry.attributes.normal.needsUpdate=!0)}),(t.animatedBounds||this.#t)&&(this.#t??=new d8(this.#r),this.#t.update(t.animatedBounds,r)),s?.length){this.#s||(this.#s=new le(new ue,new on({color:6815707,depthTest:!1,depthWrite:!1,transparent:!0})),this.#s.renderOrder=100,this.#s.frustumCulled=!1,this.#r.add(this.#s));let t=this.#s.geometry.attributes.position;(!t||t.array.length<s.length)&&(this.#s.geometry.dispose(),this.#s.geometry=new ue,t=new G(new Float32Array(s.length),3).setUsage(e),this.#s.geometry.setAttribute(`position`,t)),this.#s.geometry.setDrawRange(0,s.length/3),t.array.set(s),t.needsUpdate=!0}this.#s&&(this.#s.visible=!!s?.length&&t.instances?.length!==0)}#m(){this.#t=void 0,this.#r.clear(),this.#l.push(...this.#u),this.#u=[];for(let e of this.#f)e.geometry.dispose(),this.#l.push(e.material),e.customDepthMaterial instanceof ga&&this.#l.push(e.customDepthMaterial);this.#d.length=0,this.#f=[],this.#o?.dispose(),this.#s?.geometry.dispose(),this.#s?.material.dispose(),this.#s=this.#o=this.#a=void 0}releaseRetired(){for(let e of this.#l)e.dispose();this.#l.length=0}dispose(){this.#r.removeFromParent(),this.#m(),this.#e.dispose(),this.releaseRetired();for(let e of this.#i.values())e.dispose();this.#i.clear()}},h8=[`hair`,`skin`,`eye`,`lash`,`tear`,`lip`,`oral`,`standard`],g8=[`rootColor`,`tipColor`,`highlight`,`secondaryHighlight`],_8=[`coverage`,`flow`,`detail`,`poreNormal`,`wrinkleNormal`],ex=[`transition`,`gloss`,`expression`,`scattering`,`thickness`,`moisture`,`irisDepth`,`coverageFilter`,`specularFilter`];function tx(e,t,n,r,i=[],a=!1){for(let[o,s]of Object.entries(e))if(!(t.includes(o)?Number.isInteger(s)&&s>=0&&s<=0xffffff:n.includes(o)?a?typeof s==`string`&&s.trim():s?.isTexture===!0&&typeof s.dispose==`function`&&s.source&&!s.isCubeTexture&&!s.isData3DTexture&&!s.channel&&(!s.colorSpace||s.colorSpace===`srgb-linear`):r.includes(o)?Number.isFinite(s)&&s>=0&&s<=1:i.includes(o)))throw RangeError(`Invalid portrait property `+o)}function nx(e,t,n){if(e?.version!==1||![`balanced`,`quality`,`performance`].includes(e.quality??`balanced`)||!e.materials||typeof e.materials!=`object`||Array.isArray(e.materials))throw TypeError(`Invalid portrait descriptor`);tx(e,[],[],[],[`version`,`quality`,`materials`]);let r=[];for(let[i,a]of Object.entries(e.materials)){if(!i||t&&!t.includes(i)||!h8.includes(a?.role))throw RangeError(`Invalid portrait surface `+i);if(tx(a,g8,_8,ex,[`role`,`layers`],n),a.role!==`hair`&&(a.coverageFilter!==void 0||a.specularFilter!==void 0))throw RangeError(`Strand filters require a hair surface`);if(a.layers!==void 0&&(!Array.isArray(a.layers)||a.layers.length>4))throw RangeError(`Invalid portrait layers`);let e=_8.filter(e=>e in a).length;for(let t of a.layers??[]){if(!t||typeof t!=`object`||Array.isArray(t))throw TypeError(`Invalid portrait layer`);tx(t,[`color`],[`mask`,`normal`],[`strength`,`roughness`],[],n),e+=Number(!!t.mask)+Number(!!t.normal)}if(e>8)throw RangeError(`Portrait texture budget exceeded`);a.role!==`hair`||a.coverage&&a.flow||r.push(i+`: missing hair coverage or flow`)}return r}function rx(e,t){if(a1(e,t),e.portrait!==void 0&&function(e,t){return nx(e,t,!1)}(e.portrait,t.materials),e.clipOrder!==void 0&&(!Array.isArray(e.clipOrder)||new Set(e.clipOrder).size!==e.clipOrder.length||e.clipOrder.some(e=>!t.clips.some(t=>t.name===e))))throw new h_(e.asset,`unknown or duplicate clip order`);if(e.blend&&(!e.motion||e.blend.clip===e.motion.clip||!(e.blend.weight>=0&&e.blend.weight<=1)))throw RangeError(`Invalid crossfade`);if(e.motions&&(e.motion||e.blend||!e.motions.length||new Set(e.motions.map(e=>e.clip)).size!==e.motions.length||e.motions.some(e=>!Number.isFinite(e.weight)||e.weight<0||e.weight>1)||Math.abs(e.motions.reduce((e,t)=>e+t.weight,0)-1)>1e-6))throw RangeError(`Invalid weighted motions`);for(let n of[...e.motions??[],e.motion,e.blend])if(n&&(!Number.isFinite(n.seconds)||!t.clips.some(e=>e.name===n.clip)))throw new h_(e.asset,`invalid clip or seconds for `+n.clip);if(e.localPose){let{joints:n,translations:r,rotations:i}=e.localPose;if(!Array.isArray(n)||new Set(n).size!==n.length||n.some(e=>!t.joints.includes(e))||!(r instanceof Float32Array)||r.length!==3*n.length||!r.every(Number.isFinite)||!(i instanceof Float32Array)||i.length!==4*n.length||n.some((e,t)=>Math.abs(new E().fromArray(i,t*4).lengthSq()-1)>1e-4)||!i.every(Number.isFinite))throw new h_(e.asset,`invalid local pose binding`)}for(let[n,r]of Object.entries(e.morphOffsets??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r))throw new h_(e.asset,`invalid morph offset `+n);for(let[n,r]of Object.entries(e.morphs??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r)||Math.abs(r)>1)throw new h_(e.asset,`invalid morph `+n);for(let[n,r]of Object.entries(e.jointOffsets??{}))if(!t.joints.includes(n)||!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite))throw new h_(e.asset,`invalid joint `+n);for(let[n,r]of Object.entries(e.colors??{}))if(!t.materials.includes(n)||!Number.isInteger(r)||r<0||r>0xffffff)throw new h_(e.asset,`invalid material override `+n)}function ix(e){let t=e.geometry,n=e.material;if(!(n instanceof gr)||t.morphAttributes.normal||t.morphAttributes.color||!t.morphAttributes.position||n.transparent||ov(e))return;let r=t.getAttribute(`position`);if(!r||r.normalized||r.itemSize!==3||!(r.array instanceof Float32Array))return;let i=n4(t,15);if(!i)return;let a=new dn,o=new S;for(let e=0;e<r.count;e++)i.getX(e)&&a.expandByPoint(o.fromBufferAttribute(r,e));if(a.isEmpty()||![...a.min.toArray(),...a.max.toArray()].every(Number.isFinite))return;let s=n.onBeforeCompile,c=n.customProgramCacheKey();n.customProgramCacheKey=()=>c+`-preview-bounds`,n.onBeforeCompile=function(e,t){s.call(this,e,t),e.uniforms.mavDeltaMin={value:a.min},e.uniforms.mavDeltaMax={value:a.max},e.vertexShader=`uniform vec3 mavDeltaMin,mavDeltaMax;
`+e.vertexShader.replace(`#include <morphtarget_vertex>`,`if(all(greaterThanEqual(position,mavDeltaMin))&&all(lessThanEqual(position,mavDeltaMax))){
#include <morphtarget_vertex>
}`)}}var ax=new WeakMap;function ox(e){let t=!1,n=!0,r=!1;return e.traverseVisible(i=>{if(i===e)return;let a=i.parent&&ov(i.parent)===i;a&&(t=!0);let o=i.material;o&&`transmission`in o&&o.transmission&&(r=!0),(i.castShadow&&`isLight`in i||!a&&i.onBeforeRender!==ln.prototype.onBeforeRender||i.onAfterRender!==ln.prototype.onAfterRender||o&&!(o instanceof gr))&&(n=!1)}),t&&n?{transmission:r}:void 0}function sx(e,t,n){let r=e.FRAMEBUFFER,i=e.RENDERBUFFER,a=e.COLOR_ATTACHMENT0,o=e.TEXTURE_2D,s=e.getExtension(`EXT_texture_norm16`)?.RGBA16_EXT;if(!s||t*n>1048576||e.getParameter(e.SAMPLES)!==4||!e.getInternalformatParameter(i,s,e.SAMPLES)?.includes(4))return;let c=e.createFramebuffer(),l=e.createFramebuffer(),u=e.createTexture(),d=e.createRenderbuffer(),f=e.createRenderbuffer();function p(){e.deleteFramebuffer(c),e.deleteFramebuffer(l),e.deleteTexture(u),e.deleteRenderbuffer(d),e.deleteRenderbuffer(f)}let m=e.getParameter(e.TEXTURE_BINDING_2D),h=e.getParameter(e.RENDERBUFFER_BINDING),g=!1;try{if(!c||!l||!u||!d||!f)return;e.bindFramebuffer(r,c);for(let[o,c,l]of[[d,s,a],[f,e.DEPTH_COMPONENT24,e.DEPTH_ATTACHMENT]])e.bindRenderbuffer(i,o),e.renderbufferStorageMultisample(i,4,c,t,n),e.framebufferRenderbuffer(r,l,i,o);return e.checkFramebufferStatus(r)!==e.FRAMEBUFFER_COMPLETE||e.getParameter(e.SAMPLES)!==4||(e.bindFramebuffer(r,l),e.bindTexture(o,u),e.texStorage2D(o,1,s,t,n),e.texParameteri(o,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(o,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(r,a,o,u,0),e.checkFramebufferStatus(r)!==e.FRAMEBUFFER_COMPLETE)?void 0:(g=!0,{src:c,out:l,texture:u,release:p})}finally{e.bindTexture(o,m),e.bindRenderbuffer(i,h),e.bindFramebuffer(r,null),g||p()}}function cx(e){let t=e.getContext(),n=new ri,r=new fa,i=new Y(new pa(2,2),new ta({uniforms:{image:{value:r}},blending:0,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform highp sampler2D image; void main(){gl_FragColor=texelFetch(image,ivec2(gl_FragCoord.xy),0);}`}));i.frustumCulled=!1;let a,o=!1,s=0,c=0,l={draws:0,restores:0,samples:0,bytes:0},u=e.setRenderTarget,d=function(n,r,i){u.call(e,n,r,i),!n&&a&&(t.bindFramebuffer(t.FRAMEBUFFER,a.src),l.restores++)};function f(){ax.delete(e.domElement),a?.release(),a=void 0,o=!1,l={draws:0,restores:0,samples:0,bytes:0},r.sourceTexture=null,i.geometry.dispose(),i.material.dispose()}function p(n){if(e.xr.isPresenting||e.getRenderTarget()||e.getScissorTest()||e.setRenderTarget!==u||!e.autoClear)return;let i=ox(n);if(!i||t.getParameter(t.READ_FRAMEBUFFER_BINDING)||t.getParameter(t.DRAW_FRAMEBUFFER_BINDING))return;let d=t.drawingBufferWidth,p=t.drawingBufferHeight;if(d&&p)return o&&(s!==d||c!==p)&&f(),o||(s=d,c=p,a=sx(t,d,p),o=!0,a&&(r.sourceTexture=a.texture,l.samples=4,l.bytes=d*p*56,ax.set(e.domElement,l))),a?i:void 0}function m(r,o){let f=p(r);if(!f||!a)return o();let m=e.info.autoReset;try{t.bindFramebuffer(t.FRAMEBUFFER,a.src),f.transmission&&(e.setRenderTarget=d);try{o()}finally{e.setRenderTarget=u,e.getRenderTarget()&&u.call(e,null)}t.bindFramebuffer(t.DRAW_FRAMEBUFFER,a.out),t.blitFramebuffer(0,0,s,c,0,0,s,c,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.FRAMEBUFFER,null),e.info.autoReset=!1,e.autoClear=!1,e.render(i,n),l.draws++}finally{t.bindFramebuffer(t.FRAMEBUFFER,null),e.autoClear=!0,e.info.autoReset=m}}return{dispose:f,prepare:function(t){p(t)&&e.compile(i,n)},render(e,t){let n=r2(e);try{return m(e,t)}finally{n()}}}}var lx=Object.freeze([]);function ux({parser:e,scene:t},n){let r=e.json,i=new Map;function a(r){let a=i.get(r),o;if(a)return a;try{o=nn.parseTrackName(r)}catch{return}if(o.objectName||!o.nodeName)return;let s=nn.findNode(t,o.nodeName),c=n.findIndex(e=>e===s),l=n[c];if(!l||!l.name||l.name!==o.nodeName||!l.morphTargetInfluences?.length)return;let u=e.associations.get(l)?.nodes??(l.parent&&e.associations.get(l.parent)?.nodes);if(u==null)return;let d=Object.entries(l.morphTargetDictionary??{}).sort((e,t)=>e[1]-t[1]);if(d.length!==l.morphTargetInfluences.length||d.some(([e,t],n)=>!e||n!==t))return;let f={node:u,rows:d.map(([e,t])=>Object.freeze({mesh:c,meshName:l.name,index:t,target:e}))};return i.set(r,f),f}return(e,t)=>{let n=r.animations?.[t]?.channels.filter(e=>e.target.path===`weights`);if(!n?.length)return lx;let i=e.tracks.filter(e=>e.name.endsWith(`.morphTargetInfluences`)),o=[],s=new Set,c=0;for(let{target:e,sampler:l}of n){let n=r.nodes[e.node].mesh;if(n===void 0)return null;let u=r.animations[t].samplers[l].interpolation===`CUBICSPLINE`;for(let t of r.meshes[n].primitives){let n=i[c++];if(!n)return null;let r=a(n.name);if(!r||r.node!==e.node||r.rows.length!==t.targets?.length||n.getValueSize()!==r.rows.length*(u?3:1))return null;let l=r.rows[0].mesh;if(s.has(l))return null;s.add(l),o.push(...r.rows)}}return c===i.length?Object.freeze(o):null}}var dx=new WeakMap;function fx(e,t,n){dx.set(e,t),i1.set(e,new Set(n.filter(e=>!(e.parent&&`isBone`in e.parent)).map(e=>e.name)))}function px(e,t){dx.set(e,dx.get(t)),i1.set(e,i1.get(t))}function mx(e){dx.delete(e),i1.delete(e)}function hx(e,t){return e.loop===!1?Math.min(t,Math.max(0,e.seconds)):(e.seconds%t+t)%t}function gx(e,t,n,r){let i=dx.get(t),a=new E,o=new S;for(let t of e.clipLayers){let e=i.find(e=>e.name===t.clip),s=hx(t,e.duration);for(let i of e.tracks){let e=i.name.lastIndexOf(`.`),c=i.name.slice(0,e);if(!Object.hasOwn(t.mask,c))continue;let l=t.mask[c]*(t.weight??1);if(!l)continue;let u=n.get(c),d=i.name.slice(e+1);if(d===`quaternion`){let e=u.quaternion.clone();r.push(()=>u.quaternion.copy(e)),u.quaternion.slerp(a.fromArray(__(i).evaluate(s)).normalize(),l).normalize()}else if(d===`position`||d===`scale`){let e=u[d],t=e.clone();r.push(()=>e.copy(t)),e.lerp(o.fromArray(__(i).evaluate(s)),l)}}}}function _x(e,t){if(!(e instanceof Float32Array)||e.length!==t)throw RangeError(`Wrong sample buffer size`)}function e5(e,t,n,r){if(!(n instanceof lr))throw RangeError(`Expected a skinned mesh at `+t+` on `+e);let{bones:i,boneInverses:a}=n.skeleton,o=i.length,s=r??{asset:e,mesh:t,joints:Object.freeze(i.map(e=>e.name)),translations:new Float32Array(o*3),rotations:new Float32Array(o*4),scales:new Float32Array(o*3),worldMatrices:new Float32Array(o*16),worldRotations:new Float32Array(o*4),inverseBindMatrices:new Float32Array(o*16),palette:new Float32Array(o*16)};if(s.asset!==e||s.mesh!==t||s.joints.length!==o||i.some((e,t)=>e.name!==s.joints[t]))throw Error(`Stale pose sample binding on `+e);_x(s.translations,o*3),_x(s.rotations,o*4),_x(s.scales,o*3),_x(s.worldMatrices,o*16),_x(s.worldRotations,o*4),_x(s.inverseBindMatrices,o*16),_x(s.palette,o*16);let c=new E;n.skeleton.update(),s.palette.set(n.skeleton.boneMatrices.subarray(0,o*16));for(let e=0;e<o;e++){let t=i[e];t.position.toArray(s.translations,e*3),t.quaternion.toArray(s.rotations,e*4),t.scale.toArray(s.scales,e*3),t.matrixWorld.toArray(s.worldMatrices,e*16),c.copy(t.quaternion);for(let e=t.parent;e;e=e.parent)c.premultiply(e.quaternion);c.normalize().toArray(s.worldRotations,e*4),a[e].toArray(s.inverseBindMatrices,e*16)}return s}function t5(e,t,n,r){if(!n)throw RangeError(`Missing mesh `+t+` on `+e);let i=n.geometry.getAttribute(`position`).count,a=n.geometry.getIndex(),o=n.morphTargetDictionary??{},s=n.morphTargetInfluences??[],c=r??{...a?{indices:new Uint32Array(a.count)}:{},asset:e,mesh:t,positions:new Float32Array(i*3),normals:new Float32Array(i*3),morphs:Object.freeze({...o}),weights:new Float32Array(s.length)};if(c.asset!==e||c.mesh!==t||Object.keys(o).some(e=>o[e]!==c.morphs[e]))throw Error(`Stale geometry sample binding on `+e);if(c.indices){if(!a||a.count!==c.indices.length)throw Error(`Stale geometry topology on `+e);c.indices.set(a.array)}_x(c.positions,i*3),_x(c.normals,i*3),_x(c.weights,s.length),c.weights.set(s);let l=new S;for(let e=0;e<i;e++)n.getVertexPosition(e,l).applyMatrix4(n.matrixWorld).toArray(c.positions,e*3);let u=new ue;return u.setIndex(a),u.setAttribute(`position`,new G(c.positions,3)),u.setAttribute(`normal`,new G(c.normals,3)),u.computeVertexNormals(),c}var n5=`modulepreload`,r5=function(e,t){return new URL(e,t).href},i5={},a5={},o5=function(e){return e.pathname.endsWith(`.css`)},s5=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},c5=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=r5(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=o5(i);return s5(i5,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?a5[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:n5,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete a5[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(a5[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};function l5(e,t=!1){let n=new Set,r=new Set,i=[],a=[],o=new Set;e.traverse(e=>{if(e instanceof ur&&a.push(e),e instanceof Y){i.push(e);for(let t of Array.isArray(e.material)?e.material:[e.material])n.add(t)}}),t&&f5(i);for(let e of i)e instanceof lr&&o.add(e.skeleton);for(let e of n)for(let t of Object.values(e))t instanceof rr&&r.add(t);return{meshes:i,bones:a,skins:o,materials:n,textures:r}}function u5(e,t){for(let n of e.scenes){let e=l5(n);for(let t of e.meshes)t.geometry.dispose();for(let t of e.materials)t.dispose();for(let t of e.skins)t.dispose();for(let n of e.textures)n.dispose(),t&&n.image?.close?.()}}function d5(e,t){return new Promise((n,r)=>{let i=()=>r(new DOMException(`Cancelled GLB decode`,`AbortError`));t.addEventListener(`abort`,i,{once:!0}),e().then(e=>{t.removeEventListener(`abort`,i),t.aborted?u5(e,!0):n(e)},e=>{t.removeEventListener(`abort`,i),r(e)})})}function f5(e){let t=new Map;for(let n of e){if(!(n instanceof lr))continue;let e=n.skeleton,r=t.get(e.boneInverses);r?r!==e&&r.bones.length===e.bones.length&&r.bones.every((t,n)=>t===e.bones[n])&&(n.skeleton=r):t.set(e.boneInverses,e)}}var p5=class extends ii{previousView;pending;resolvePose(){this.pending&&=(this.pending.update(0),void 0)}updateMatrixWorld(e){let t=i2(this.parent);(!t||t!==this.previousView||this.pending)&&(this.previousView=t,this.resolvePose(),super.updateMatrixWorld(e))}};function m5(e,t,n,r,i,a,o,s=!1){let c=e.clone(e.model.scene),l=new p5;l.add(c);let u=new ai(c),d=new Map,f,{meshes:p,bones:m,skins:h}=l5(c,!0);if((s||i&&e.pool)&&n2(l,m),r)for(let e of h)o2(e,t);let g,_,v=new Map(m.map(e=>[e.name,e])),y=p.findIndex(e=>e instanceof lr),b=p.filter(e=>e.morphTargetInfluences&&e.morphTargetDictionary),x=[];for(let e of p)e instanceof lr&&(e.frustumCulled=!1);let C,w=(a||i&&!!e.pool)&&!e.animatedMaterial,T=_y(p,n,e.pool,w);if(s&&!e.animatedMaterial)for(let e of p)ix(e);t.add(l);let D,O,k=[];function A(t){let n=d.get(t);return n||(n=u.clipAction(e.model.animations.find(e=>e.name===t)),d.set(t,n)),n.play(),n.paused=!0,n}function j(e){if(!(e.length===k.length&&e.every((e,t)=>e===k[t]))){u.stopAllAction(),k=[...e];for(let t of e)A(t)}}function M(e,t){let n=A(e.clip);n.time=hx(e,n.getClip().duration),n.setEffectiveWeight(t)}return{asset:e,morphs:b,readMorphs(){return structuredClone(f??[])},update(a,s,m=!1){l.userData.actorId=a.id,l.matrixAutoUpdate=!0,l.position.set(...a.position??h5),l.rotation.set(...a.rotation??h5),l.scale.setScalar(a.scale??1);let y=i&&a.motion&&!a.clipOrder&&!a.blend&&!a.motions&&!a.clipLayers&&!a.jointOffsets&&!a.morphs&&!a.morphOffsets&&!a.meshMorphs&&!a.inspectMorphs&&!a.localPose&&!a.colors&&!a.shader&&!a.portrait&&!C&&!a.showSkeleton&&!a.animatedBounds&&!D&&!a.attachedTo&&!e.animatedMaterial&&!m&&a.castShadow===void 0&&a.receiveShadow===void 0;if(y&&_===a.motion.clip&&!r){let e=d.get(_);e.time=hx(a.motion,e.getClip().duration),l.pending=u;return}if(l.resolvePose(),_=void 0,a.showSkeleton&&!O&&(O=new oi(c),O.setColors(new V(6422495),new V(0xffc468)),O.frustumCulled=!1,O.renderOrder=100,t.add(O)),O&&(O.visible=!!a.showSkeleton),o&&a.castShadow===!1&&p[0].castShadow)for(let e of h)o.add(e);for(let e of p){e.castShadow=a.castShadow??!0,e.receiveShadow=a.receiveShadow??!0;let t=n&&ov(e);t&&(t.receiveShadow=e.receiveShadow)}C?.reset(),T.update(a.colors,m),a.portrait?(C??=dy(p)).apply(a.portrait):C&&=(C.dispose(),void 0);for(let e=x.length-1;e>=0;e--)x[e]();x.length=0,a.clipOrder&&j(a.clipOrder);let b=r&&!a.clipOrder&&!a.blend&&!a.motions&&!a.clipLayers&&!a.jointOffsets&&!a.morphs&&!a.morphOffsets&&!a.meshMorphs&&!a.inspectMorphs&&!a.localPose?a.motion:void 0;if(!b||!g||b.clip!==g.clip||b.seconds!==g.seconds||b.loop!==g.loop){g=void 0;for(let e of d.values())e.setEffectiveWeight(0);if(a.motions)for(let e of a.motions)M(e,e.weight);else a.motion&&M(a.motion,1-(a.blend?.weight??0)),a.blend&&M(a.blend,a.blend.weight);u.update(0),b&&(g={clip:b.clip,seconds:b.seconds,loop:b.loop})}if(a.clipLayers?.length&&gx(a,e.info,v,x),f=r1(a,e.info,p,d,x),a.localPose){let{joints:e,translations:t,rotations:n}=a.localPose,r=new S,i=new E;e.forEach((e,a)=>{let o=v.get(e),s=o.position.clone(),c=o.quaternion.clone();x.push(()=>{o.position.copy(s),o.quaternion.copy(c)}),o.position.add(r.fromArray(t,a*3)),o.quaternion.multiply(i.fromArray(n,a*4)).normalize()})}for(let[e,t]of Object.entries(a.jointOffsets??{})){let n=v.get(e),r=n.quaternion.clone();x.push(()=>n.quaternion.copy(r)),n.rotateX(t[0]),n.rotateY(t[1]),n.rotateZ(t[2])}(a.animatedBounds||D)&&(D??=new d8(l)).update(a.shader?.offset?void 0:a.animatedBounds,s);for(let e of p)d6(t,e,a.shader);y&&(_=a.motion.clip)},joint(e){l.resolvePose();let t=v.get(e);if(!t)throw RangeError(`Missing attachment joint `+e);return t.updateWorldMatrix(!0,!1),t},follow(e){l.updateMatrix(),l.matrix.premultiply(e.matrixWorld),l.matrixAutoUpdate=!1},readPose(t=y,n){return l.updateMatrixWorld(!0),e5(e.info.id,t,p[t],n)},readGeometry(t,n){return l.updateMatrixWorld(!0),t5(e.info.id,t,p[t],n)},joints(){return l.updateMatrixWorld(!0),Object.fromEntries(m.map(e=>[e.name,new S().setFromMatrixPosition(e.matrixWorld).toArray()]))},dispose(e){O?.removeFromParent(),O?.dispose(),l.removeFromParent(),u.stopAllAction(),u.uncacheRoot(c);for(let e of p)d6(t,e);e?(C&&e.push(C.dispose),e.push(T.dispose)):(C?.dispose(),T.dispose());for(let e of h)o?.delete(e),e.dispose()}}}var h5=[0,0,0],g5=class{scene;studio;shareMaterials;cachePoses;cachePasses;stablePreview;#e=new Map;#t=new Map;#n=new Map;shadowExits;#r;releaseRetired(){if(this.#r?.length){for(let e of this.#r)e();this.#r.length=0}}#i;#a;constructor(e,t,n=!1,r=!1,i=!1,a=!1,o=!1,s=!1){this.scene=e,this.studio=t,this.shareMaterials=n,this.cachePoses=r,this.cachePasses=o,this.stablePreview=s,a&&(this.#r=[],this.shadowExits=new Set),i?this.#a=new p3(e,n):a&&!t&&(this.#i=new d0(e))}async load(e,t,n){if(!e||this.#t.has(e)||this.#e.has(e))throw new h_(e,`missing or duplicate ID`);let r=new AbortController;this.#t.set(e,r);let i=()=>r.abort(),a;n?.addEventListener(`abort`,i,{once:!0});try{n?.throwIfAborted();let i=t.slice(0);l1(i);let[{GLTFLoader:o},{clone:s}]=await Promise.all([c5(()=>import(`./GLTFLoader-DC_lubjI.js`),__vite__mapDeps([0,1,2,3]),import.meta.url),c5(()=>import(`./SkeletonUtils-8jk-3055.js`),__vite__mapDeps([4,1,5]),import.meta.url)]);r.signal.throwIfAborted();let c=new mr,l=!1;if(c.onError=()=>{l=!0},a=await d5(()=>new o(c).parseAsync(i,``),r.signal),r.signal.throwIfAborted(),l)throw Error(`texture decode failed`);let u=l5(a.scene);if(!u.meshes.length)throw Error(`empty scene`);let d=new Set,f=ux(a,u.meshes),p=a.animations.map((e,t)=>{if(!e.name||d.has(e.name)||!Number.isFinite(e.duration)||e.duration<=0||!e.validate())throw Error(`invalid animation `+e.name);return d.add(e.name),Object.freeze({name:e.name,duration:e.duration,morphBindings:f(e,t)})}),m=Object.freeze({id:e,clips:Object.freeze(p),textures:u.textures.size,morphs:Object.freeze([...new Set(u.meshes.flatMap(e=>Object.keys(e.morphTargetDictionary??{})))]),meshes:Object.freeze(u.meshes.map(e=>Object.freeze({name:e.name,skinned:e instanceof lr,vertices:e.geometry.getAttribute(`position`).count,triangles:Math.floor((e.geometry.index?.count??e.geometry.getAttribute(`position`).count)/3),morphs:Object.freeze(Object.keys(e.morphTargetDictionary??{}).sort((t,n)=>e.morphTargetDictionary[t]-e.morphTargetDictionary[n]))}))),joints:Object.freeze(u.bones.map(e=>e.name)),materials:Object.freeze(Array.from(u.materials,e=>e.name))}),h=a.animations.some(e=>e.tracks.some(e=>e.name.includes(`.material`))),g=this.shareMaterials&&!h?new Map:void 0;return fx(m,a.animations,u.bones),this.#e.set(e,{model:a,info:m,clone:s,pool:g,animatedMaterial:h}),m}catch(t){throw a&&u5(a,!0),r.signal.aborted||n?.aborted?new DOMException(`Cancelled GLB `+e,`AbortError`):new h_(e,t instanceof Error?t.message:`decode failed`,t)}finally{n?.removeEventListener(`abort`,i),this.#t.get(e)===r&&this.#t.delete(e)}}unload(e){this.releaseRetired(),this.#i?.dispose(),this.#a?.dispose(),this.#t.get(e)?.abort(),this.#t.delete(e);let t=this.#e.get(e);if(t){for(let[e,n]of this.#n)n.asset===t&&(n.dispose(),this.#n.delete(e));gy(t.pool),u5(t.model,!0),mx(t.info),this.#e.delete(e)}}sync(e,t,n){this.releaseRetired();let r=new Map;for(let t of e){let e=this.#e.get(t.asset);if(!e)throw new h_(t.asset,`not loaded`);if(!t.id||r.has(t.id))throw RangeError(`Duplicate or empty actor ID`);r.set(t.id,t),rx(t,e.info)}for(let t of e){if(!t.attachedTo)continue;let e=r.get(t.attachedTo.actor),n=t.attachedTo.joint;if(!e||e.attachedTo||!this.#e.get(e.asset).info.joints.includes(n))throw new h_(t.asset,`missing or cyclic joint attachment `+n);if(this.#e.get(t.asset).info.joints.length)throw new h_(t.asset,`joint attachments require a rigid prop`)}for(let[t,n]of this.#n)r.has(t)||(n.dispose(e.length?this.#r:void 0),this.#n.delete(t));for(let r of e){let e=this.#e.get(r.asset),i=this.#n.get(r.id);if(i?.asset!==e){let t=m5(e,this.scene,this.studio,this.cachePoses,!!this.#a,this.cachePasses,this.shadowExits,this.stablePreview);i?.dispose(this.#r),this.#n.set(r.id,t),i=t}i.update(r,t,n?.has(r.id))}if(this.#i){let t=!n&&e.length<=4&&!e.some(e=>e.shader||e.portrait);this.#i.sync(t?e.flatMap(e=>this.current(e.id).morphs.filter(e=>e instanceof lr)):[])}this.#a?.sync(n?[]:e.filter(e=>!this.#e.get(e.asset).animatedMaterial));for(let{id:t,attachedTo:n}of e)n&&this.current(t).follow(this.current(n.actor).joint(n.joint))}current(e){let t=this.#n.get(e);if(!t)throw RangeError(`Unknown actor `+e);return t}reset(e){this.releaseRetired(),this.#i?.dispose(),this.#a?.dispose();for(let e of this.#t.values())e.abort();this.#t.clear();for(let e of this.#n.values())e.dispose();this.#n.clear();for(let t of this.#e.values())gy(t.pool),e&&mx(t.info),u5(t.model,e);e&&this.#e.clear()}},_5=class extends Error{code;constructor(e,t){super(`Maverick 3D: `+e,t),this.code=e,this.name=`ViewportError`}},e7=new WeakSet;function t7(e,t,n){if(e7.has(e))throw new _5(`surface-busy`);let r;try{let n=e.getContext(`webgl2`,{antialias:!0,alpha:!0,preserveDrawingBuffer:t});if(!n||n.isContextLost())throw Error(`A working WebGL2 surface is required`);n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r=new lh({canvas:e,context:n,antialias:!0})}catch(e){throw new _5(`webgl2-unavailable`,{cause:e})}e7.add(e);let i=e.width,a=e.height,o=!1,s=!1;function c(){if(o)throw new _5(`disposed`)}function l(e){e.preventDefault(),s=!0,n()}function u(){!(s=r.getContext().isContextLost())&&i&&a&&r.setSize(i,a,!1)}return e.addEventListener(`webglcontextlost`,l),e.addEventListener(`webglcontextrestored`,u),{renderer:r,status:function(){return o?`disposed`:s?`lost`:i&&a?`ready`:`suspended`},ensureLive:c,get aspect(){return i/a},get lost(){return s},get disposed(){return o},resize(e,t,n=1){if(c(),![e,t,n].every(Number.isFinite)||e<0||t<0||n<=0)throw RangeError(`Invalid size`);let o=Math.floor(e*n),l=Math.floor(t*n);if(o>r.capabilities.maxTextureSize||l>r.capabilities.maxTextureSize)throw RangeError(`Size exceeds texture limit`);if(i!==o||a!==l)return i=o,a=l,!s&&o&&l&&r.setSize(o,l,!1),!0},dispose(t){if(!o){o=!0,e.removeEventListener(`webglcontextlost`,l),e.removeEventListener(`webglcontextrestored`,u);try{n(),t?.()}finally{r.dispose(),e7.delete(e)}}}}}async function n7(e,t,n,{signal:r,progress:i,clips:a=[]}={}){t8(r);let o=await r7(t,n,r,i).catch(e=>{throw t8(r),e});return t8(r),i7(e,t,o,r,a)}async function r7(e,t,n,r){let i=await fetch(t,{signal:n}),a;if(!i.ok)throw Error(`Failed to load `+e+` (`+i.status+`)`);if(i.body&&r){let e=new TransformStream({transform(e,t){e.byteLength&&r(),t8(n),t.enqueue(e)}});a=await new Response(i.body.pipeThrough(e,{signal:n})).arrayBuffer()}else a=await i.arrayBuffer();let o=new Uint8Array(a,0,Math.min(2,a.byteLength));if(o[0]===31&&o[1]===139){t8(n);let e=new Blob([a]).stream().pipeThrough(new DecompressionStream(`gzip`),{signal:n});return new Response(e).arrayBuffer()}return a}async function i7(e,t,n,r,i){let a=await e.loadGLB(t,n,r),o=!1,s=()=>{o||(o=!0,e.status!==`disposed`&&e.unloadGLB(t))};try{t8(r);for(let e of i)if(!a.clips.some(t=>t.name===e))throw Error(`Missing clip `+t+`/`+e);return{asset:a,release:s}}catch(e){throw s(),e}}function a7(e,t={}){return o7(e,t,t7)}function o7(e,{studio:t=!1,authoredCel:n=!1,retain2D:r=!1,strictGPU:i,glyphs:a,shareActorMaterials:o=!1,cacheActorPoses:s=!1,batchActorSkins:c=!1,cacheMaterialVariants:l=!1,prepareCharacterPasses:u=!1,stableStudioPreview:d=!1},f,p){let m=f(e,r,function(){{let e=h;for(let t of h1.get(e)??[])t.dispose();h1.delete(e)}for(let e of B)e.dispose();D?.dispose(),y?.reset(),w=T=void 0,re++,tb.get(H)?.releaseBank?.(m.disposed),j.shadow.dispose(),j.shadow.map=null,x.dispose(),b.dispose();for(let e of k)e.dispose();k.length=0,O.reset(m.disposed);for(let e of R.values())z(e);R.clear(),I?.dispose(),te?.dispose(),I=te=void 0}),{renderer:h,status:g,ensureLive:_}=m;i&&i0.set(h,{glyphs:a}),o&&h.setOpaqueSort(hy),p||(h.shadowMap.type=2);let v=new la;if(!p){let e=!1;v.onBeforeRender=()=>{let t=h.shadowMap.enabled,n=O.shadowExits;if(e&&!t&&v.traverseVisible(e=>{let t=e.skeleton;t&&n.add(t)}),n.size){if(e)for(let e of n)e.update();n.clear()}e=t}}let y=u&&!p?nv(h,v):void 0,b=new ab(h),x=new _b,C=!p&&l?new o8:void 0,w,T,E=!1,D=d&&t&&!p&&!r&&!o&&!c?cx(h):void 0,O=new g5(v,t,o,s,c,!p,!!y,!!D),k=[],A=new V;v.background=r?null:A,r&&h.setClearColor(0,0);let j=new _r;p&&(j.shadow.camera.coordinateSystem=gn,j.shadow.camera.updateProjectionMatrix()),j.shadow.mapSize.set(1024,1024),j.shadow.normalBias=.015,t&&(j.color.setRGB(1.84/1.88,1,1.94/1.88),j.shadow.intensity=.8,j.shadow.normalBias=.006,j.shadow.bias=-35e-5);let M=j.shadow.bias,N=j.shadow.normalBias,P=new S,F=!1,ee=new eo;v.add(j,ee);let I,te,ne=new ar,L=new pr,R=new Map;function z(e){e.object.removeFromParent(),e.object instanceof Y&&(C?.release(e.object),d6(v,e.object),e.object.material.dispose())}let re=0,B=new Set;function ie(e,t,n){if(!e.length&&!R.size)return;let r=new Set(e.map(e=>e.id));for(let[e,t]of R)r.has(e)||(z(t),R.delete(e));for(let t of e){let e=R.get(t.id);if(e?.shape===t.shape)continue;e&&z(e);let n=t.shape===`group`?new ii:new Y(t.shape===`box`?I??=new di:te??=new ma(.5,32,24),new gr);n.userData.frameNodeId=t.id,R.set(t.id,{shape:t.shape,object:n})}let i=e=>e.parent===void 0?v:R.get(e.parent).object;for(let t of e){let e=R.get(t.id).object;e.parent!==i(t)&&e.removeFromParent()}for(let r of e){let e=R.get(r.id).object;e.parent||i(r).add(e),e.matrixAutoUpdate=!0,e.position.set(...r.position??s7),e.rotation.set(...r.rotation??s7),e.scale.set(...r.scale??c7),e instanceof Y&&(C&&(n&&!e.material.emissiveMap?C.select(e,r.materialProgram):C.release(e)),e.material.emissiveMap&&!t?.some(e=>e.node===r.id)&&(e.material.emissiveMap=null,e.material.emissive.setHex(0),e.material.needsUpdate=!0),e.material.emissiveMap||e.material.emissive.setHex(r.emissive??0),hg(e.material,r.materialProgram),d6(v,e,r.materialProgram?.enabled===!1?void 0:r.materialProgram?.shader),e.material.color.setHex(r.color??0xffffff),e.material.roughness=r.roughness??.65,e.material.metalness=r.metalness??0,e.castShadow=r.castShadow??!0,e.receiveShadow=r.receiveShadow??!0)}}function ae(e){p?.check(e),p_(e,h.capabilities.maxTextureSize);for(let t of e.nodes)if(t.materialProgram){if(t.shape===`group`)throw Error(`Groups cannot carry materials`);fg(t.materialProgram)}tb.get(H)?.releaseBank?.(!1);let n=e.reflectionProbes?.flatMap(e=>e.contributors?.actors??[])??e.reflectionProbe?.contributors?.actors;O.sync(e.actors??[],e.boundsRevision,n?new Set(n):void 0);let i=e.liveGroups??(e.live?[e.live]:[]);for(;k.length>i.length;)k.pop().dispose();i.forEach((n,r)=>{(k[r]??=new m8(v,t,r)).sync(n,h.capabilities.maxTextureSize,e.boundsRevision)});let a=e.reflectionProbes??e.reflectionProbe;if(ie(e.nodes,e.screens,!a&&!e.screens?.length),T=!p&&e.cacheLighting&&!v.overrideMaterial&&!h.xr.isPresenting&&!eb.get(H)?.leases.size&&!tb.get(H)?.present?s8(e):void 0,E=T!==void 0&&w===T,w=void 0,x.setup(v,E?e.reflectionProbes?.map(e=>({...e,refresh:!1}))??(e.reflectionProbe?{...e.reflectionProbe,refresh:!1}:void 0):a),A.setHex(e.background??1382950),p&&A.convertLinearToSRGB(),r&&(v.background=e.background===void 0?null:A),ee.intensity=e.ambient??1,j.visible=!!e.sun,j.castShadow=h.shadowMap.enabled=!!e.sun?.shadows,e.sun){let t=e.sun.shadowSize??1024;t!==j.shadow.mapSize.x&&(j.shadow.map?.dispose(),j.shadow.map=null,j.shadow.mapSize.set(t,t)),j.position.set(...e.sun.position),j.intensity=e.sun.intensity;let n=e.sun.shadowFocus;if(n||F){let e=j.shadow.camera;if(n){e.position.copy(j.position),e.lookAt(j.target.position),e.worldToLocal(P.set(...n.center));let r=n.size/2;e.left=P.x-r,e.right=P.x+r,e.bottom=P.y-r,e.top=P.y+r,e.near=-P.z-r-(n.casterReach??0),e.far=-P.z+r,j.shadow.bias=n.bias??0,j.shadow.normalBias=n.normalBias??3*n.size/t}else e.left=e.bottom=-5,e.right=e.top=5,e.near=.5,e.far=500,j.shadow.bias=M,j.shadow.normalBias=N;e.updateProjectionMatrix(),F=!!n}}let o=e.camera,s=m.aspect,c=o.kind===`perspective`?ne:L;return o.kind===`perspective`?(ne.fov=o.fov*180/Math.PI,ne.aspect=s):(L.top=o.height/2,L.bottom=-L.top,L.right=L.top*s,L.left=-L.right),c.near=o.near??.05,c.far=o.far??500,c.position.set(...o.position),c.lookAt(...o.target),c.updateProjectionMatrix(),c}function oe(){O.releaseRetired();for(let e of k)e.releaseRetired()}function se(e,{capture:t=!1,clear:n=!0,evaluateOnly:r=!1}={}){if(_(),g()!==`ready`)return _6(h,g(),!1);re++;try{let i=ae(e);return r?_6(h,g(),!1):le(e,i,t,n)}finally{oe()}}function ce(e){return D&&!tb.get(H)?.present&&!e.reflectionProbe&&!e.reflectionProbes?.length&&!e.screens?.length&&!e.overlays?.length&&!e.nodes.length?D:void 0}function le(e,t,n,i){r&&(h.autoClear=i);let a=h.shadowMap,o=a.autoUpdate;E&&(a.autoUpdate=!1),y?.enter();try{let r=()=>b.render(v,t,e,e=>R.get(e).object,n,e.reflectionProbe||e.reflectionProbes?.length?x:void 0),i=ce(e);i?i.render(v,r):r(),w=T}finally{y?.leave(),y&&!tb.get(H)?.present&&y.release(),E&&(a.autoUpdate=o)}return _6(h,g(),!0)}let H={createScreenImage(e,t){if(_(),p)throw Error(`Screen images require WebGL2`);return e0(h,e,t,new ab(h),B)},createShaderImage(e){if(_(),p)throw Error(`Shader images require WebGL2`);return t0(h,e,B)},async loadGLB(e,t,n){if(_(),m.lost)throw Error(`Wait for WebGL restoration before loading`);return O.load(e,t,n)},unloadGLB(e){_(),y?.release(),O.unload(e),re++,tb.get(H)?.releaseBank?.(!1)},joints(e){return _(),O.current(e).joints()},readPose(e,t,n){return _(),O.current(e).readPose(t,n)},readMorphs(e){return _(),O.current(e).readMorphs()},readGeometry(e,t,n){return _(),O.current(e).readGeometry(t,n)},authoredCel:n,get status(){return g()},resize(e,t,n){m.resize(e,t,n)&&(re++,D?.dispose(),oe())},render:se,render2D(e,t=0){return se({nodes:[],background:t,overlays:[e],camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}})},pickScreen(e,t){return _(),g()===`ready`?b.pick(e,t,v):null},sample(e,t){if(_(),!Number.isFinite(e))throw RangeError(`Invalid time`);return g()===`ready`?se(t(e)):_6(h,g(),!1)},dispose(){m.dispose(()=>{for(let e of eb.get(H)?.observers??[])e.dispose();for(let e of eb.get(H)?.leases??[])e.dispose();e8.delete(H),i0.delete(h),eb.delete(H),v.clear(),tb.delete(H)})}};return e8.set(H,async(e,t,n,r)=>{t8(t);let i=++re;if(p&&(n||r))throw Error(`WebGL2 required for panel preparation or WebGL profiling`);let a=r?i8(h,r):void 0;function o(){if(t8(t),n?.check(),i!==re||g()!==`ready`)throw new DOMException(`Viewport preparation superseded`,`AbortError`)}let s;try{let t=ae(e);if(a?.setup(),p)await p.compile(v,t);else{let r=!!y&&!h.xr.isPresenting;r&&!n&&ce(e)?.prepare(v),await n8(h,v,t,o,n,a,()=>{if(r)for(let e of h.info.programs??[])e.getUniforms?.();return a8(h,v,o,a)},r&&(!n||n.character===`first`)?()=>{s=r8(h,v,t)}:void 0)}o();let r=()=>le(e,t,!!n?.capture,!0);n?.character&&y?.enter();let i=n?n.present(r):r();return a?.presented(),i}finally{n?.character&&y?.leave(),s?.(),i===re&&oe()}}),eb.set(H,{scene:v,passes:b,leases:new Set,reflection:x,jointMatrix:(e,t)=>O.current(e).joint(t).matrixWorld}),p||tb.set(H,h),H}var s7=[0,0,0],c7=[1,1,1],l7=new WeakMap;function u7(e,t,n){if(!t.features.has(`timestamp-query`)||!n||typeof n!=`object`||!(`trackTimestamp`in n)||!(`timestampQueryPool`in n))return;let r=n,i=!1;t.lost.then(()=>{i=!0,l7.delete(e)}),l7.set(e,()=>p7(t,r,()=>i||e.status!==`ready`))}function d7(e){return l7.get(e)?.()}function f7(e,t){let n=[];for(let[r,i]of t){if(r<0||i<=r||i>e.length||r%2||i%2)continue;let t=0n;for(let n=r;n<i;n+=2){let r=e[n],i=e[n+1];if(!r||i<r){t=-1n;break}t+=i-r}t>0n&&t<=BigInt(2**53-1)&&n.push(Number(t)/1e6)}return n.length>=30?n:[]}function p7(e,t,n){let r=[],i=()=>t.timestampQueryPool.render?.currentQueryIndex??0,a=t.trackTimestamp;return t.trackTimestamp=!0,{index:i,record(e){r.push([e,i()])},stop(){t.trackTimestamp=a},async resolve(){let a=t.timestampQueryPool.render;if(n()||!a||a.isDisposed||!a.querySet||r.length<30)return[];let o=i(),s=o*8,c,l;if(!o||o>=a.querySet.count)return[];try{c=e.createBuffer({size:s,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),l=e.createBuffer({size:s,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});let t=e.createCommandEncoder();return t.resolveQuerySet(a.querySet,0,o,c,0),t.copyBufferToBuffer(c,0,l,0,s),e.queue.submit([t.finish()]),await l.mapAsync(GPUMapMode.READ),n()||a.isDisposed?[]:f7(new BigUint64Array(l.getMappedRange()),r)}catch{return[]}finally{l?.mapState===`mapped`&&l.unmap(),l?.destroy(),c?.destroy()}}}}export{ga as $,cy as A,hh as B,m3 as C,r2 as D,a3 as E,rv as F,rg as G,ng as H,a1 as I,tg as J,fh as K,n_ as L,ov as M,tv as N,a2 as O,ev as P,ao as Q,dh as R,i3 as S,d3 as T,gh as U,mh as V,ph as W,Z as X,uh as Y,X as Z,ab as _,n7 as a,ta as at,eb as b,mx as c,ci as ct,t8 as d,ma as et,e8 as f,db as g,lb as h,a7 as i,ca as it,uy as j,ly as k,px as l,ob as m,d7 as n,da as nt,_5 as o,gi as ot,hb as p,_h as q,o7 as r,la as rt,c5 as s,di as st,u7 as t,pa as tt,rx as u,_6 as v,l3 as w,o6 as x,tb as y,eg as z};