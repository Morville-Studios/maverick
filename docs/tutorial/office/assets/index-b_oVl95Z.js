const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./GLTFLoader-Bi0ypGvo.js","./PropertyBinding-CJ12tAYg.js","./DirectionalLight-BSYDJA8_.js","./SkeletonUtils-8jk-3055.js","./SkeletonHelper-COomamLi.js"])))=>i.map(i=>d[i]);
import{$ as e,$t as t,A as n,At as r,Bt as i,Ct as a,D as o,Dt as s,Et as c,F as l,Ft as u,G as d,Gt as f,Ht as p,It as m,J as h,Jt as g,Kt as _,Lt as v,M as y,Mt as b,N as x,Nt as S,O as C,Ot as w,Pt as T,Qt as E,Rt as D,S as O,St as k,T as A,Tt as j,U as M,Ut as ee,Vt as te,Wt as N,X as ne,Xt as P,Y as re,Yt as ie,Z as F,Zt as I,_ as L,_n as ae,_t as oe,an as R,b as se,bt as ce,c as le,cn as ue,ct as de,d as z,dn as fe,en as B,et as pe,f as V,g as me,gn as H,gt as he,h as U,hn as W,ht as G,in as ge,j as _e,jt as et,k as tt,kt as nt,lt as rt,m as it,mn as at,mt as ot,nn as st,nt as ct,on as lt,ot as ut,p as dt,pn as ft,q as pt,qt as mt,rn as ht,rt as gt,sn as _t,st as en,tn,u as nn,un as rn,ut as an,v as on,vn as sn,wt as cn,x as ln,xt as un,y as dn,yt as fn,zt as pn}from"./PropertyBinding-CJ12tAYg.js";import{C as mn,S as hn,_ as gn,b as _n,c as er,d as tr,f as nr,g as rr,h as ir,i as ar,l as or,m as sr,n as cr,o as lr,p as ur,s as dr,t as fr,u as pr,v as mr,x as hr,y as gr}from"./DirectionalLight-BSYDJA8_.js";import{n as _r,t as ei}from"./SkeletonHelper-COomamLi.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function ti({canvas:e,key:t,settings:n,onChange:r,mount:i=document.body}){let a={filter:`pixelated`,brightness:100,scale:1,shadows:!0},o=`maverick.graphics.`+t,s={filter:[`pixelated`,`auto`],brightness:[85,100,115],scale:[.65,.8,1],shadows:[!0,!1]},c={filter:`Pixel filtering`,brightness:`Brightness`,scale:`Render scale`,shadows:`Shadows`},l={...a};try{let e=JSON.parse(localStorage.getItem(o));for(let t of n)s[t].includes(e?.[t])&&(l[t]=e[t])}catch{}let u=document.createElement(`dialog`),d=document.createElement(`button`);d.type=`button`,d.textContent=`Graphics`,d.style.cssText=`position:fixed;right:12px;bottom:8px;z-index:10;background:#122936;color:white;border:1px solid #89b4b9;border-radius:8px;padding:7px;cursor:pointer`,u.style.cssText=`background:#122936;color:#fff;border:1px solid #89b4b9;padding:24px;border-radius:16px;font:16px system-ui`,u.setAttribute(`aria-label`,`Graphics settings`);let f=new Map;function p(){n.includes(`filter`)&&(e.style.imageRendering=l.filter),e.style.filter=l.brightness===100?``:`brightness(`+l.brightness+`%)`,r?.({...l});for(let[e,t]of f)t.selectedIndex=s[e].indexOf(l[e]);try{localStorage.setItem(o,JSON.stringify(l))}catch{}}for(let e of n){let t=document.createElement(`label`),n=document.createElement(`select`);t.style.cssText=`display:flex;gap:26px;justify-content:space-between;margin:12px`,t.textContent=c[e];for(let t of s[e]){let r=typeof t==`number`?Math.round(t*(e===`scale`?100:1))+`%`:typeof t==`boolean`?t?`On`:`Off`:t;n.add(new Option(r))}n.onchange=()=>{l[e]=s[e][n.selectedIndex],p()},f.set(e,n),t.append(n),u.append(t)}for(let[e,t]of[[`Reset`,()=>{Object.assign(l,a),p()}],[`Done`,()=>u.close()]]){let n=document.createElement(`button`);n.type=`button`,n.textContent=e,n.onclick=t,n.style.margin=`8px`,u.append(n)}return d.onclick=()=>u.showModal(),u.onkeydown=e=>e.stopPropagation(),u.onkeyup=e=>e.stopPropagation(),u.onclose=()=>e.focus(),i.append(d,u),p(),()=>{u.remove(),d.remove()}}function ni(e,t,n){if(n===void 0&&(n=`v`),!t||/^(data|blob|about|javascript):/i.test(e))return e;var r=e.indexOf(`#`),i=r>=0?e.slice(0,r):e,a=r>=0?e.slice(r):``,o=i.indexOf(`?`),s=o>=0?i.slice(0,o):i,c=o>=0?i.slice(o+1):``,l=encodeURIComponent(n),u=encodeURIComponent(t);if(!c)return`${s}?${l}=${u}${a}`;var d=c.split(`&`).filter(function(e){return e.length>0}),f=!1,p=d.map(function(e){var t=e.indexOf(`=`),r=t>=0?e.slice(0,t):e;return r===l||decodeURIComponent(r)===n?(f=!0,`${l}=${u}`):e});return f||p.push(`${l}=${u}`),`${s}?${p.join(`&`)}${a}`}(function(){function e(e){this._shakeIntensity=0,this._shakeRemaining=0,this._shakeOffset={x:0,y:0},this.viewportWidth=e.viewportWidth,this.viewportHeight=e.viewportHeight,this.x=e.x??e.viewportWidth/2,this.y=e.y??e.viewportHeight/2,this.zoom=Math.max(.01,e.zoom??1),this.rotation=e.rotation??0,this.bounds=e.bounds,this.followLerp=Math.min(1,Math.max(0,e.followLerp??1)),this.clampToBounds()}return Object.defineProperty(e.prototype,"ShakeOffset",{get:function(){return this._shakeOffset},enumerable:!1,configurable:!0}),e.prototype.shake=function(e,t){this._shakeIntensity=Math.max(0,e),this._shakeRemaining=Math.max(0,t)},e.prototype.update=function(e){if(this.followTarget){var t=this.followTarget.Config.pos?.x??0,n=this.followTarget.Config.pos?.y??0,r=this.followLerp>=1?1:1-(1-this.followLerp)**Math.max(1,e*60);this.x+=(t-this.x)*r,this.y+=(n-this.y)*r}this.clampToBounds(),this._shakeRemaining>0&&(this._shakeRemaining=Math.max(0,this._shakeRemaining-e),this._shakeOffset=this._shakeRemaining===0?{x:0,y:0}:{x:(Math.random()*2-1)*this._shakeIntensity,y:(Math.random()*2-1)*this._shakeIntensity})},e.prototype.clampToBounds=function(){if(this.bounds){var e=this.viewportWidth/(2*this.zoom),t=this.viewportHeight/(2*this.zoom),n=this.bounds.x+e,r=this.bounds.x+this.bounds.width-e,i=this.bounds.y+t,a=this.bounds.y+this.bounds.height-t;this.x=n<=r?Math.min(r,Math.max(n,this.x)):this.bounds.x+this.bounds.width/2,this.y=i<=a?Math.min(a,Math.max(i,this.y)):this.bounds.y+this.bounds.height/2}},e.prototype.worldToScreen=function(e){var t=e.x-(this.x+this._shakeOffset.x),n=e.y-(this.y+this._shakeOffset.y),r=Math.cos(this.rotation),i=Math.sin(this.rotation),a=t*r-n*i,o=t*i+n*r;return{x:a*this.zoom+this.viewportWidth/2,y:o*this.zoom+this.viewportHeight/2}},e.prototype.screenToWorld=function(e){var t=(e.x-this.viewportWidth/2)/this.zoom,n=(e.y-this.viewportHeight/2)/this.zoom,r=Math.cos(-this.rotation),i=Math.sin(-this.rotation);return{x:t*r-n*i+(this.x+this._shakeOffset.x),y:t*i+n*r+(this.y+this._shakeOffset.y)}},e.prototype.isVisible=function(e){var t=this.viewportWidth/(2*this.zoom),n=this.viewportHeight/(2*this.zoom),r=Math.abs(Math.cos(this.rotation)),i=Math.abs(Math.sin(this.rotation)),a=t*r+n*i,o=t*i+n*r,s=this.x+this._shakeOffset.x,c=this.y+this._shakeOffset.y,l=s-a,u=s+a,d=c-o,f=c+o;return e.x<=u&&e.x+e.width>=l&&e.y<=f&&e.y+e.height>=d},e})();var ri=function(e,t){return ri=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(e[n]=t[n])},ri(e,t)};function ii(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Class extends value `+String(t)+` is not a constructor or null`);ri(e,t);function n(){this.constructor=e}e.prototype=t===null?Object.create(t):(n.prototype=t.prototype,new n)}var K=function(){return(K=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n])Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e}).apply(this,arguments)};function ai(e,t,n,r){return new(n||=Promise)(function(i,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?i(e.value):function(e){return e instanceof n?e:new n(function(t){t(e)})}(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function oi(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(s){if(r)throw TypeError(`Generator is already executing.`);for(;o&&(o=0,s[0]&&(n=0)),n;)try{if(r=1,i&&(a=s[0]&2?i.return:s[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,s[1])).done)return a;switch(i=0,a&&(s=[s[0]&2,a.value]),s[0]){case 0:case 1:a=s;break;case 4:return n.label++,{value:s[1],done:!1};case 5:n.label++,i=s[1],s=[0];continue;case 7:s=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(s[0]===6||s[0]===2)){n=0;continue}if(s[0]===3&&(!a||s[1]>a[0]&&s[1]<a[3])){n.label=s[1];break}if(s[0]===6&&n.label<a[1]){n.label=a[1],a=s;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(s);break}a[2]&&n.ops.pop(),n.trys.pop();continue}s=t.call(e,n)}catch(e){s=[6,e],i=0}finally{r=a=0}if(s[0]&5)throw s[1];return{value:s[0]?s[1]:void 0,done:!0}}}function si(e,t,n){if(n||arguments.length===2)for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}var ci={xOffset:0,yOffset:0,width:10,height:10,color:`#0f0`},li=function(){function e(e,t){this.element=e,this.config=K(K({},ci),t)}return Object.defineProperty(e.prototype,"XOffset",{get:function(){return this.config.xOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Color",{get:function(){return this.config.color},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"YOffset",{get:function(){return this.config.yOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Height",{get:function(){return this.config.height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Width",{get:function(){return this.config.width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"XPos",{get:function(){return this.element.getWorldPosition().x+this.config.xOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"X2Pos",{get:function(){return this.element.getWorldPosition().x+this.config.xOffset+this.config.width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"YPos",{get:function(){return this.element.getWorldPosition().y+this.config.yOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Y2Pos",{get:function(){return this.element.getWorldPosition().y+this.config.yOffset+this.config.height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"OneWay",{get:function(){return!!this.config.oneWay},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Slope",{get:function(){return this.config.slope},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Radius",{get:function(){return this.config.radius},enumerable:!1,configurable:!0}),e}();function ui(e,t){var n=e.Radius,r=t.Radius;if(n!==void 0&&r!==void 0){var i=e.XPos+e.Width/2,a=e.YPos+e.Height/2,o=t.XPos+t.Width/2,s=t.YPos+t.Height/2,c=i-o,l=a-s,u=n+r;return c*c+l*l<=u*u}return n===void 0?r===void 0?e.XPos<=t.X2Pos&&e.X2Pos>=t.XPos&&e.YPos<=t.Y2Pos&&e.Y2Pos>=t.YPos:di(t.XPos+t.Width/2,t.YPos+t.Height/2,r,e):di(e.XPos+e.Width/2,e.YPos+e.Height/2,n,t)}function di(e,t,n,r){var i=Math.max(r.XPos,Math.min(e,r.X2Pos)),a=Math.max(r.YPos,Math.min(t,r.Y2Pos)),o=e-i,s=t-a;return o*o+s*s<=n*n}var fi=function(){function e(e,t){e===void 0&&(e=1),t===void 0&&(t=0xffffffff),this.ownedBoxes=new Map,this.boxes=[],this.isActive=!1,this.layer=e,this.mask=t}return Object.defineProperty(e.prototype,"Active",{get:function(){return this.isActive},set:function(e){this.isActive=e},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Boxes",{get:function(){return this.boxes},enumerable:!1,configurable:!0}),e.prototype.addBox=function(e){this.boxes.push(e)},e.prototype.replaceOwnedBoxes=function(e,t){for(var n,r=this.ownedBoxes.get(e)??[],i=0,a=t;i<a.length;i++){var o=a[i];if(this.boxes.includes(o)&&!r.includes(o))throw Error(`Collision box is already owned by another source.`)}for(var s=0,c=r;s<c.length;s++){var o=c[s],l=this.boxes.indexOf(o);l>=0&&this.boxes.splice(l,1)}(n=this.boxes).push.apply(n,t),t.length?this.ownedBoxes.set(e,si([],t,!0)):this.ownedBoxes.delete(e)},e.prototype.canCollideWith=function(e){return(this.layer&e.mask)!==0&&(e.layer&this.mask)!==0},e.prototype.collidesWithElement=function(e){var t=e.Config.collisions;if(!this.isActive||!t?.Active||!this.canCollideWith(t))return!1;for(var n=t.Boxes,r=0;r<this.boxes.length;r++)for(var i=0;i<n.length;i++)if(ui(this.boxes[r],n[i]))return!0;return!1},e}(),pi=function(){function e(e){e===void 0&&(e=64),this._cells=new Map,this._cellSize=Math.max(8,e)}return e.prototype.clear=function(){this._cells.clear()},e.prototype.insert=function(e){var t=e.Config.collisions;if(t?.Active)for(var n=0;n<t.Boxes.length;n+=1)for(var r=t.Boxes[n],i=Math.floor(r.XPos/this._cellSize),a=Math.floor(r.X2Pos/this._cellSize),o=Math.floor(r.YPos/this._cellSize),s=Math.floor(r.Y2Pos/this._cellSize),c=o;c<=s;c+=1)for(var l=i;l<=a;l+=1){var u=`${l},${c}`,d=this._cells.get(u);d||(d=new Set,this._cells.set(u,d)),d.add(e)}},e.prototype.queryRect=function(e){for(var t=Math.floor(e.x/this._cellSize),n=Math.floor((e.x+e.width)/this._cellSize),r=Math.floor(e.y/this._cellSize),i=Math.floor((e.y+e.height)/this._cellSize),a=new Set,o=r;o<=i;o+=1)for(var s=t;s<=n;s+=1){var c=this._cells.get(`${s},${o}`);if(c)for(var l=Array.from(c),u=0;u<l.length;u+=1)a.add(l[u])}return Array.from(a)},e}(),mi=function(){function e(e){e===void 0&&(e=64),this._activePairs=new Map,this._instanceIds=new WeakMap,this._nextId=1,this._spatial=new pi(e)}return e.prototype.getElementId=function(e){var t=this._instanceIds.get(e);return t===void 0&&(t=this._nextId++,this._instanceIds.set(e,t)),t},e.prototype.pairKey=function(e,t){var n=this.getElementId(e),r=this.getElementId(t);return n<r?`${n} ${r}`:`${r} ${n}`},e.prototype.step=function(e){var t,n,r,i,a,o,s,c,l,u,d,f;this._spatial.clear();for(var p=0;p<e.length;p+=1)this._spatial.insert(e[p]);for(var m=new Map,h=new Set,p=0;p<e.length;p+=1){var g=e[p],_=g.Config.collisions;if(_?.Active&&_.Boxes.length!==0)for(var v=0;v<_.Boxes.length;v+=1)for(var y=_.Boxes[v],b=this._spatial.queryRect({x:y.XPos,y:y.YPos,width:y.Width,height:y.Height}),x=0;x<b.length;x+=1){var S=b[x];if(g!==S){var C=this.pairKey(g,S);h.has(C)||(h.add(C),_.collidesWithElement(S)&&(m.set(C,[g,S]),this._activePairs.has(C)?((n=(t=g.Config.collisions)?.onCollisionStay)==null||n.call(t,S),(i=(r=S.Config.collisions)?.onCollisionStay)==null||i.call(r,g)):((o=(a=g.Config.collisions)?.onCollisionEnter)==null||o.call(a,S),(c=(s=S.Config.collisions)?.onCollisionEnter)==null||c.call(s,g))))}}}for(var w=Array.from(this._activePairs.keys()),p=0;p<w.length;p+=1){var C=w[p];if(!m.has(C)){var T=this._activePairs.get(C);(u=(l=T[0].Config.collisions)?.onCollisionExit)==null||u.call(l,T[1]),(f=(d=T[1].Config.collisions)?.onCollisionExit)==null||f.call(d,T[0])}}this._activePairs=m},e.prototype.queryPoint=function(e,t,n,r){r===void 0&&(r=0xffffffff);for(var i=[],a=0;a<e.length;a+=1){var o=e[a],s=o.Config.collisions;if(s?.Active&&(s.layer&r)!==0)for(var c=0;c<s.Boxes.length;c+=1){var l=s.Boxes[c];if(t>=l.XPos&&t<=l.X2Pos&&n>=l.YPos&&n<=l.Y2Pos){i.push(o);break}}}return i},e.prototype.queryRect=function(e,t,n){n===void 0&&(n=0xffffffff);for(var r=[],i=t.x+t.width,a=t.y+t.height,o=0;o<e.length;o+=1){var s=e[o],c=s.Config.collisions;if(c?.Active&&(c.layer&n)!==0)for(var l=0;l<c.Boxes.length;l+=1){var u=c.Boxes[l];if(u.XPos<=i&&u.X2Pos>=t.x&&u.YPos<=a&&u.Y2Pos>=t.y){r.push(s);break}}}return r},e.prototype.raycast=function(e,t,n,r,i,a,o){o===void 0&&(o=0xffffffff);var s=Math.hypot(r,i);if(s===0)return null;for(var c=r/s,l=i/s,u=null,d=0;d<e.length;d+=1){var f=e[d],p=f.Config.collisions;if(p?.Active&&(p.layer&o)!==0)for(var m=0;m<p.Boxes.length;m+=1){var h=p.Boxes[m],g=this.rayIntersectsAABB(t,n,c,l,h.XPos,h.YPos,h.X2Pos,h.Y2Pos);g!==null&&g>=0&&g<=a&&(!u||g<u.distance)&&(u={element:f,distance:g,x:t+c*g,y:n+l*g})}}return u},e.prototype.rayIntersectsAABB=function(e,t,n,r,i,a,o,s){var c=-1/0,l=1/0;if(n!==0){var u=(i-e)/n,d=(o-e)/n;c=Math.max(c,Math.min(u,d)),l=Math.min(l,Math.max(u,d))}else if(e<i||e>o)return null;if(r!==0){var f=(a-t)/r,p=(s-t)/r;c=Math.max(c,Math.min(f,p)),l=Math.min(l,Math.max(f,p))}else if(t<a||t>s)return null;return l>=Math.max(0,c)?c>=0?c:0:null},e.prototype.moveAndSlide=function(e,t,n,r,i){i===void 0&&(i={});var a=e.Config.pos??(e.Config.pos={x:0,y:0}),o=e.Config.collisions,s=i.velocity?.vx??0,c=i.velocity?.vy??0,l=Math.max(0,Math.min(1,i.bounce??0)),u={x:a.x,y:a.y,vx:s,vy:c,onFloor:!1,onCeiling:!1,onWallLeft:!1,onWallRight:!1,colliders:[]};if(!o?.Active||o.Boxes.length===0)return a.x+=n,a.y+=r,u.x=a.x,u.y=a.y,u;for(var d=i.solidMask??o.mask,f=[],p=0;p<t.length;p+=1){var m=t[p];if(m!==e){var h=m.Config.collisions;h?.Active&&h.Boxes.length>0&&(h.layer&d)!==0&&f.push(m)}}for(var g=1/0,p=0;p<o.Boxes.length;p+=1){var _=o.Boxes[p];_.Width>0&&(g=Math.min(g,_.Width)),_.Height>0&&(g=Math.min(g,_.Height))}for(var v=Number.isFinite(g)?Math.max(1,g*.5):Math.max(Math.abs(n),Math.abs(r),1),y=Math.max(1,Math.ceil(Math.max(Math.abs(n),Math.abs(r))/v)),b=n/y,x=r/y,S=new Set,C=function(e){S.has(e)||(S.add(e),u.colliders.push(e))},w=0;w<y;w+=1){if(b!==0){a.x+=b;var T=this.resolveSlopes(o.Boxes,f,a,C,`x`,b);T.snapped&&(u.onFloor=!0);var E=this.resolveAxis(o.Boxes,f,a,`x`,b,C)||T.wall;E&&(b>0?u.onWallRight=!0:u.onWallLeft=!0,s=l>0?-s*l:0,b=l>0?-b*l:0)}if(x!==0){if(a.y+=x,x>0&&this.resolveSlopes(o.Boxes,f,a,C,`y`,x).snapped)u.onFloor=!0,x=c=0;else{var E=this.resolveAxis(o.Boxes,f,a,`y`,x,C);E&&(x>0?u.onFloor=!0:u.onCeiling=!0,c=l>0?-c*l:0,x=l>0?-x*l:0)}}}if(!u.onFloor&&!u.onCeiling&&r>=0&&n!==0){var D=Math.abs(n)+2;this.snapDownToSlope(o.Boxes,f,a,D,C)&&(u.onFloor=!0,c=0)}return i.velocity&&(i.velocity.vx=s,i.velocity.vy=c),u.x=a.x,u.y=a.y,u.vx=s,u.vy=c,u},e.prototype.resolveAxis=function(e,t,n,r,i,a){for(var o=!1,s=0;s<t.length;s+=1)for(var c=t[s],l=c.Config.collisions.Boxes,u=0;u<e.length;u+=1)for(var d=e[u],f=0;f<l.length;f+=1){var p=l[f];p.Slope||p.OneWay&&(r!==`y`||i<=0||d.Y2Pos-i>p.YPos+.5)||d.XPos<p.X2Pos&&d.X2Pos>p.XPos&&d.YPos<p.Y2Pos&&d.Y2Pos>p.YPos&&(o=!0,a(c),r===`x`?n.x+=i>0?p.XPos-d.X2Pos:p.X2Pos-d.XPos:n.y+=i>0?p.YPos-d.Y2Pos:p.Y2Pos-d.YPos)}return o},e.prototype.resolveSlopes=function(e,t,n,r,i,a){i===void 0&&(i=`y`),a===void 0&&(a=0);for(var o=!1,s=!1,c=0;c<t.length;c+=1)for(var l=t[c],u=l.Config.collisions.Boxes,d=0;d<e.length;d+=1)for(var f=e[d],p=0;p<u.length;p+=1){var m=u[p];if(!(!m.Slope||m.Width<=0)&&!(f.X2Pos<=m.XPos||f.XPos>=m.X2Pos||f.Y2Pos<=m.YPos||f.YPos>=m.Y2Pos)){var h=this.slopeSurfaceY(m,f.XPos,f.X2Pos),g=f.Y2Pos-h;g<=0||(i===`x`&&g>Math.abs(a)*(m.Height/m.Width)+4?(s=!0,r(l),m.Slope===`right`?n.x+=m.X2Pos-f.XPos:n.x+=m.XPos-f.X2Pos):(n.y-=g,o=!0,r(l)))}}return{snapped:o,wall:s}},e.prototype.slopeSurfaceY=function(e,t,n){var r=((e.Slope===`right`?Math.min(n,e.X2Pos):Math.max(t,e.XPos))-e.XPos)/e.Width,i=Math.min(1,Math.max(0,e.Slope===`right`?r:1-r));return e.Y2Pos-i*e.Height},e.prototype.snapDownToSlope=function(e,t,n,r,i){for(var a=1/0,o=null,s=0;s<t.length;s+=1)for(var c=t[s],l=c.Config.collisions.Boxes,u=0;u<e.length;u+=1)for(var d=e[u],f=0;f<l.length;f+=1){var p=l[f];if(!(!p.Slope||p.Width<=0)&&!(d.X2Pos<=p.XPos||d.XPos>=p.X2Pos)){var m=this.slopeSurfaceY(p,d.XPos,d.X2Pos)-d.Y2Pos;m>=0&&m<=r&&m<a&&(a=m,o=c)}}return o&&a>0&&(n.y+=a),o&&i(o),o!==null},e}(),hi=function(){function e(e){e===void 0&&(e={}),this.impulseVx=0,this.impulseVy=0,this.impulseDamping=10,this.vx=e.vx??0,this.vy=e.vy??0,this.gravityX=e.gravityX??0,this.gravityY=e.gravityY??0,this.frictionX=e.frictionX??0,this.frictionY=e.frictionY??0,this.bounce=e.bounce??0,this.maxSpeedX=e.maxSpeedX,this.maxSpeedY=e.maxSpeedY,this.solidMask=e.solidMask}return e.prototype.step=function(e,t,n,r){if(r===void 0&&(r=new mi),this.vx+=this.gravityX*n,this.vy+=this.gravityY*n,this.frictionX>0&&this.vx!==0){var i=this.frictionX*n;this.vx=Math.abs(this.vx)<=i?0:this.vx-Math.sign(this.vx)*i}if(this.frictionY>0&&this.vy!==0){var i=this.frictionY*n;this.vy=Math.abs(this.vy)<=i?0:this.vy-Math.sign(this.vy)*i}this.maxSpeedX!==void 0&&(this.vx=Math.max(-this.maxSpeedX,Math.min(this.maxSpeedX,this.vx))),this.maxSpeedY!==void 0&&(this.vy=Math.max(-this.maxSpeedY,Math.min(this.maxSpeedY,this.vy)));var a=r.moveAndSlide(e,t,(this.vx+this.impulseVx)*n,(this.vy+this.impulseVy)*n,{solidMask:this.solidMask,bounce:this.bounce,velocity:this});return this.decayImpulse(n),a},e.prototype.applyImpulse=function(e,t){this.impulseVx+=e,this.impulseVy+=t},e.prototype.decayImpulse=function(e){var t=Math.exp(-Math.max(0,this.impulseDamping)*e);this.impulseVx=Math.abs(this.impulseVx*t)<.5?0:this.impulseVx*t,this.impulseVy=Math.abs(this.impulseVy*t)<.5?0:this.impulseVy*t},e.prototype.stepTopDown=function(e,t,n,r,i,a){a===void 0&&(a=new mi),this.vx=r,this.vy=i;var o=(this.vx+this.impulseVx)*n,s=(this.vy+this.impulseVy)*n,c=a.moveAndSlide(e,t,o,s,{solidMask:this.solidMask,bounce:this.bounce});return this.decayImpulse(n),c},e}(),gi=`#version 300 es
precision mediump float;
layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 a_color;
uniform vec2 u_resolution;
out vec2 v_uv;
out vec4 v_color;
void main() {
  vec2 clip = (a_pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_color = a_color;
}`,_i=`#version 300 es
precision mediump float;
in vec2 v_uv;
in vec4 v_color;
uniform sampler2D u_tex;
uniform float u_useTex;
out vec4 outColor;
void main() {
  vec4 texColor = u_useTex > 0.5 ? texture(u_tex, v_uv) : vec4(1.0);
  outColor = texColor * v_color;
}`,ea=8,ta=6;function na(e,t){if(t===void 0&&(t=1),typeof e==`string`&&e.startsWith(`#`)){var n=e.slice(1);if(n.length===3){var r=parseInt(n[0]+n[0],16)/255,i=parseInt(n[1]+n[1],16)/255,a=parseInt(n[2]+n[2],16)/255;return[r,i,a,t]}if(n.length===6){var r=parseInt(n.slice(0,2),16)/255,i=parseInt(n.slice(2,4),16)/255,a=parseInt(n.slice(4,6),16)/255;return[r,i,a,t]}}return[1,1,1,t]}var ra=function(){function e(e,t,n,r){r===void 0&&(r=2048),this._quadCount=0,this._currentTexture=null,this._currentUseTex=!1,this._currentBlend=`normal`,this._textures=new Map,this._postProcess={vignette:0,glow:0,tint:`#ffffff`},this._gl=e,this._maxQuads=r,this._width=t,this._height=n,this._buffer=new Float32Array(r*ta*ea);var i=this.compileShader(e.VERTEX_SHADER,gi),a=this.compileShader(e.FRAGMENT_SHADER,_i),o=e.createProgram();if(!o)throw Error(`Failed to create WebGL2 program.`);if(e.attachShader(o,i),e.attachShader(o,a),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(`WebGL2 link error: ${e.getProgramInfoLog(o)??`unknown`}`);e.deleteShader(i),e.deleteShader(a),this._program=o,this._uResolution=e.getUniformLocation(o,`u_resolution`),this._uTex=e.getUniformLocation(o,`u_tex`),this._uUseTex=e.getUniformLocation(o,`u_useTex`);var s=e.createVertexArray(),c=e.createBuffer();if(!s||!c)throw Error(`Failed to allocate WebGL2 buffers.`);this._vao=s,this._vbo=c,e.bindVertexArray(s),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,this._buffer.byteLength,e.DYNAMIC_DRAW);var l=ea*4;e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,l,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,2,e.FLOAT,!1,l,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,l,16),e.enable(e.BLEND),this.applyBlendMode(`normal`)}return e.tryCreate=function(t,n,r){try{var i=t.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!1});return!i||typeof i.createProgram!=`function`?null:new e(i,n,r)}catch{return null}},e.prototype.compileShader=function(e,t){var n=this._gl.createShader(e);if(!n)throw Error(`Failed to create WebGL2 shader.`);if(this._gl.shaderSource(n,t),this._gl.compileShader(n),!this._gl.getShaderParameter(n,this._gl.COMPILE_STATUS))throw Error(`WebGL2 shader error: ${this._gl.getShaderInfoLog(n)??`unknown`}`);return n},e.prototype.resize=function(e,t){this._width=e,this._height=t},e.prototype.clear=function(e){e===void 0&&(e=`#000000`);var t=na(e,1),n=t[0],r=t[1],i=t[2],a=t[3];this._gl.viewport(0,0,this._gl.drawingBufferWidth,this._gl.drawingBufferHeight),this._gl.clearColor(n,r,i,a),this._gl.clear(this._gl.COLOR_BUFFER_BIT)},e.prototype.setBlendMode=function(e){e!==this._currentBlend&&(this.flush(),this._currentBlend=e,this.applyBlendMode(e))},e.prototype.applyBlendMode=function(e){var t=this._gl;e===`additive`?t.blendFunc(t.SRC_ALPHA,t.ONE):e===`multiply`?t.blendFunc(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA):t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA)},e.prototype.drawRect=function(e,t,n,r,i,a){a===void 0&&(a=1),(this._currentUseTex||this._quadCount>=this._maxQuads)&&this.flush(),this._currentUseTex=!1,this._currentTexture=null;var o=na(i,a),s=o[0],c=o[1],l=o[2],u=o[3];this.pushQuad(e,t,e+n,t+r,0,0,0,0,s,c,l,u)},e.prototype.drawImageQuad=function(e,t,n,r,i,a,o,s,c,l,u){l===void 0&&(l=1),u===void 0&&(u=`#ffffff`);var d=this.getOrCreateTexture(e);(!this._currentUseTex||this._currentTexture!==d||this._quadCount>=this._maxQuads)&&this.flush(),this._currentUseTex=!0,this._currentTexture=d;var f=Math.max(1,e.width),p=Math.max(1,e.height),m=t/f,h=n/p,g=(t+r)/f,_=(n+i)/p,v=na(u,l),y=v[0],b=v[1],x=v[2],S=v[3];this.pushQuad(a,o,a+s,o+c,m,h,g,_,y,b,x,S)},e.prototype.uploadTexture=function(e){var t=this.getOrCreateTexture(e);this._gl.bindTexture(this._gl.TEXTURE_2D,t),this._gl.texImage2D(this._gl.TEXTURE_2D,0,this._gl.RGBA,this._gl.RGBA,this._gl.UNSIGNED_BYTE,e)},e.prototype.getOrCreateTexture=function(e){var t=this._textures.get(e);if(t)return t;var n=this._gl;return t=n.createTexture(),n.bindTexture(n.TEXTURE_2D,t),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),this._textures.set(e,t),t},e.prototype.pushQuad=function(e,t,n,r,i,a,o,s,c,l,u,d){var f=this._quadCount*ta*ea,p=this._buffer;p[f++]=e,p[f++]=t,p[f++]=i,p[f++]=a,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=n,p[f++]=t,p[f++]=o,p[f++]=a,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=n,p[f++]=r,p[f++]=o,p[f++]=s,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=e,p[f++]=t,p[f++]=i,p[f++]=a,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=n,p[f++]=r,p[f++]=o,p[f++]=s,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,p[f++]=e,p[f++]=r,p[f++]=i,p[f++]=s,p[f++]=c,p[f++]=l,p[f++]=u,p[f++]=d,this._quadCount+=1},e.prototype.flush=function(){if(this._quadCount!==0){var e=this._gl;e.useProgram(this._program),e.uniform2f(this._uResolution,this._width,this._height),e.uniform1f(this._uUseTex,+!!this._currentUseTex),this._currentUseTex&&this._currentTexture&&(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this._currentTexture),e.uniform1i(this._uTex,0)),e.bindVertexArray(this._vao),e.bindBuffer(e.ARRAY_BUFFER,this._vbo);var t=this._quadCount*ta;e.bufferSubData(e.ARRAY_BUFFER,0,this._buffer.subarray(0,t*ea)),e.drawArrays(e.TRIANGLES,0,t),this._quadCount=0}},e.prototype.setPostProcess=function(e){this._postProcess={vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`}},Object.defineProperty(e.prototype,"PostProcess",{get:function(){return K({},this._postProcess)},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){for(var e=this._gl,t=Array.from(this._textures.values()),n=0;n<t.length;n+=1)e.deleteTexture(t[n]);this._textures.clear(),e.deleteBuffer(this._vbo),e.deleteVertexArray(this._vao),e.deleteProgram(this._program)},e}(),ia={showCollisions:!1,showPerfStats:!1,fps:60,width:360,height:270};function aa(e,t,n,r){return n===void 0&&(n=0),r===void 0&&(r={tileWidth:64,tileHeight:32}),{x:(e-t)*(r.tileWidth/2),y:(e+t)*(r.tileHeight/2)-n}}var oa=function(){function e(e,t,n){n===void 0&&(n=ia),this._native=null,this._overlayCanvas=null,this._glRenderer=null,this._activeRenderer=`canvas2d`,this._postProcess={vignette:0,glow:0,tint:`#ffffff`},this._resizeParticipants=new Set,this._id=Math.round(Math.random()*1e3),this._config=K(K({},ia),n),this._canvas=null,this._canvas2DCtx=null,this._logger=t,this._sprites=e,this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),this._logger.debug(`GameViewport id#${this._id} created`)}return Object.defineProperty(e.prototype,"NativeSurface",{get:function(){return this._native},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"DevicePixelRatio",{get:function(){return this._dpr},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Canvas",{get:function(){return this._canvas},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveRenderer",{get:function(){return this._activeRenderer},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"WebGL2",{get:function(){return this._glRenderer},enumerable:!1,configurable:!0}),e.prototype.onResize=function(e){var t=this;return this._resizeParticipants.add(e),function(){return t._resizeParticipants.delete(e)}},e.prototype.resize=function(e,t){var n,r,i,a;if(![e,t].every(Number.isFinite)||e<=0||t<=0)throw Error(`Viewport dimensions must be positive finite numbers.`);var o=Array.from(this._resizeParticipants,function(n){return n({width:e,height:t})});this._config.width=e,this._config.height=t,this._canvas&&this._activeRenderer!==`external`&&(this._canvas.width=Math.round(e*this._dpr),this._canvas.height=Math.round(t*this._dpr)),this._overlayCanvas&&(this._overlayCanvas.width=Math.round(e*this._dpr),this._overlayCanvas.height=Math.round(t*this._dpr)),(n=this._native)==null||n.resize(e,t,this._dpr),(r=this._glRenderer)==null||r.resize(e,t),(a=(i=this._canvas2DCtx)?.setTransform)==null||a.call(i,this._dpr,0,0,this._dpr,0,0);for(var s=0,c=o;s<c.length;s++)(0,c[s])()},e.prototype.attachCanvas=function(e){var t;if(this._config.renderer===`external`){if(this.detachCanvas(),this._canvas=e,this._activeRenderer=`external`,this._config.native2D){if(this._config.present2D)throw Error(`Choose one external presenter.`);this._native=this._config.native2D(e),this._native.resize(this._config.width??360,this._config.height??270,this._dpr),this._canvas2DCtx=this._native.context}else if(this._config.present2D){var n=e.ownerDocument.createElement(`canvas`);n.width=Math.round((this._config.width??360)*this._dpr),n.height=Math.round((this._config.height??270)*this._dpr);var r=n.getContext(`2d`);if(!r)throw Error(`Cannot create compatibility drawing context.`);r.setTransform(this._dpr,0,0,this._dpr,0,0),this._overlayCanvas=n,this._canvas2DCtx=r}}else{this._canvas=e;var i=this._config.width??(e.width||360),a=this._config.height??(e.height||270);if(this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),e.width=Math.round(i*this._dpr),e.height=Math.round(a*this._dpr),(t=this._glRenderer)==null||t.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._config.renderer===`webgl2`){var o=ra.tryCreate(e,i,a);if(o){if(this._glRenderer=o,this._activeRenderer=`webgl2`,typeof document<`u`){var s=document.createElement(`canvas`);s.width=e.width,s.height=e.height,this._overlayCanvas=s,this._canvas2DCtx=s.getContext(`2d`)}}else this._logger.warn(`WebGL2 requested but unavailable; falling back to Canvas 2D.`)}this._activeRenderer===`canvas2d`&&(this._canvas2DCtx=e.getContext(`2d`)),this._canvas2DCtx&&typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._logger.debug(`Canvas attached to GameViewport id#${this._id} (${this._activeRenderer})`)}},e.prototype.detachCanvas=function(){var e,t;(e=this._native)==null||e.dispose(),this._native=null,(t=this._glRenderer)==null||t.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._canvas=null,this._canvas2DCtx=null,this._logger.debug(`Canvas detached from GameViewport id#${this._id}`)},Object.defineProperty(e.prototype,"Canvas2DContext",{get:function(){if(this._activeRenderer===`external`&&!this._canvas2DCtx)throw Error(`External renderer owns the canvas context.`);if(this._canvas&&!this._canvas2DCtx&&(this._canvas2DCtx=this._canvas.getContext(`2d`)),!this._canvas2DCtx)throw Error(`Canvas context being accessed but is not available.`);return this._canvas2DCtx},enumerable:!1,configurable:!0}),e.prototype.clear=function(){var e=this._config.width||0,t=this._config.height||0;if(this._glRenderer){var n=typeof this._config.bgColor==`string`?this._config.bgColor:`#000000`;this._glRenderer.clear(n),this._canvas2DCtx&&(typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._canvas2DCtx.clearRect(0,0,e,t))}else{var r=this.Canvas2DContext;typeof r.setTransform==`function`&&r.setTransform(this._dpr,0,0,this._dpr,0,0),r.clearRect(0,0,e,t),r.fillStyle=this._config.bgColor||`blue`,r.fillRect(0,0,e,t)}},e.prototype.setBlendMode=function(e){if(this._glRenderer)this._glRenderer.setBlendMode(e);else{var t=this.Canvas2DContext;t.globalCompositeOperation=e===`additive`?`lighter`:e===`multiply`?`multiply`:`source-over`}},e.prototype.drawRect=function(e,t,n,r,i,a,o){if(o===void 0&&(o=1),this._glRenderer)this._glRenderer.drawRect(e,t,n,r,i),a&&this._canvas2DCtx&&(this._canvas2DCtx.strokeStyle=a,this._canvas2DCtx.lineWidth=o,this._canvas2DCtx.strokeRect(e,t,n,r));else{var s=this.Canvas2DContext;s.fillStyle=i,s.fillRect(e,t,n,r),a&&(s.strokeStyle=a,s.lineWidth=o,s.strokeRect(e,t,n,r))}},e.prototype.drawCircle=function(e,t,n,r,i,a){a===void 0&&(a=1);var o=this.Canvas2DContext;o.beginPath(),o.arc(e,t,n,0,Math.PI*2),o.fillStyle=r,o.fill(),i&&(o.strokeStyle=i,o.lineWidth=a,o.stroke())},e.prototype.drawLine=function(e,t,n,r,i,a){a===void 0&&(a=1);var o=this.Canvas2DContext;o.beginPath(),o.moveTo(e,t),o.lineTo(n,r),o.strokeStyle=i,o.lineWidth=a,o.stroke()},e.prototype.setPostProcess=function(e){var t;this._postProcess={vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`},(t=this._glRenderer)==null||t.setPostProcess(this._postProcess)},Object.defineProperty(e.prototype,"PostProcess",{get:function(){return K({},this._postProcess)},enumerable:!1,configurable:!0}),e.prototype.flush=function(){var e,t;if(this._native)this._native.flush(this.PostProcess);else if(!this._glRenderer){if(this._postProcess.vignette>0&&this._canvas2DCtx&&typeof this._canvas2DCtx.createRadialGradient==`function`){var n=this._config.width||360,r=this._config.height||270,i=this._canvas2DCtx;i.save();var a=i.createRadialGradient(n/2,r/2,Math.min(n,r)*.25,n/2,r/2,Math.max(n,r)*.72);a.addColorStop(0,`rgba(0,0,0,0)`),a.addColorStop(1,`rgba(0,0,0,${this._postProcess.vignette*.85})`),i.fillStyle=a,i.fillRect(0,0,n,r),i.restore()}this._activeRenderer===`external`&&this._overlayCanvas&&this._canvas&&((t=(e=this._config).present2D)==null||t.call(e,this._overlayCanvas,this._canvas))}else if(this._glRenderer.flush(),this._overlayCanvas){var n=this._config.width||360,r=this._config.height||270;this._glRenderer.setBlendMode(`normal`),this._glRenderer.uploadTexture(this._overlayCanvas),this._glRenderer.drawImageQuad(this._overlayCanvas,0,0,this._overlayCanvas.width,this._overlayCanvas.height,0,0,n,r),this._glRenderer.flush()}},e.prototype.beginCamera=function(e){var t=this.Canvas2DContext;t.save(),t.translate(e.viewportWidth/2,e.viewportHeight/2),t.scale(e.zoom,e.zoom),e.rotation!==0&&t.rotate(e.rotation),t.translate(-(e.x+e.ShakeOffset.x),-(e.y+e.ShakeOffset.y))},e.prototype.endCamera=function(){this.Canvas2DContext.restore()},Object.defineProperty(e.prototype,"PagePosition",{get:function(){var e=this._canvas?.getBoundingClientRect();return{left:e?.left||0,top:e?.top||0,width:e?.width||this._config.width||0,height:e?.height||this._config.height||0}},enumerable:!1,configurable:!0}),e.prototype.clientToLogical=function(e,t){var n=this.PagePosition,r=this._config.width||1,i=this._config.height||1,a=n.width>0?r/n.width:1,o=n.height>0?i/n.height:1;return{x:(e-n.left)*a,y:(t-n.top)*o}},e.prototype.drawElement=function(e,t){var n=this.Canvas2DContext,r=t??e.getWorldPosition(),i=e.Config.rotation??0,a=e.Config.flipX??!1,o=e.Config.flipY??!1,s=e.Config.alpha??1,c=i!==0||a||o||s!==1,l=e.Config.sprite;if(l){c&&typeof n.save==`function`&&(n.save(),n.globalAlpha*=s,n.translate(r.x,r.y),i!==0&&n.rotate(i),a||o)&&n.scale(a?-1:1,o?-1:1);var u=c?0:r.x,d=c?0:r.y;if(this._sprites.hasSprite(l)){var f=this._sprites.getSprite(l),p=this._sprites.getSource(f.source);if(p){var m=f.spriteCoordinates,h=m.x,g=m.y,_=m.width,v=m.height,y=e.Config.spriteScale??1,b=(f.scale??1)*y,x=u+f.renderOffset.x*y,S=d+f.renderOffset.y*y;n.drawImage(p,h,g,_,v,x,S,_*b,v*b)}}else{var p=this._sprites.getSource(l);p&&n.drawImage(p,u,d)}c&&typeof n.restore==`function`&&n.restore()}if(this._config.showCollisions&&e.Config.collisions?.Active)for(var C=0,w=e.Config.collisions.Boxes;C<w.length;C++){var T=w[C];n.beginPath(),n.strokeStyle=T.Color,n.rect(T.XPos,T.YPos,T.Width,T.Height),n.stroke()}},e.prototype.drawText=function(e,t,n){var r=this.Canvas2DContext;t||={x:0,y:0};var i=n.style||`normal`,a=n.variant||`normal`,o=n.weight||`normal`,s=n.size||`10px`,c=n.family||`Arial`,l=n.color||`#000`;r.font=`${i} ${a} ${o} ${s} ${c}`,r.textBaseline=`top`,r.fillStyle=l,r.fillText(e,t.x,t.y),n.stroke_width&&(r.strokeStyle=n.stroke_color||`#fff`,r.lineWidth=n.stroke_width,r.strokeText(e,t.x,t.y))},e.prototype.applyFontString=function(e){var t=e.style||`normal`,n=e.variant||`normal`,r=e.weight||`normal`,i=e.size||`10px`,a=e.family||`Arial`;this._canvas2DCtx&&(this._canvas2DCtx.font=`${t} ${n} ${r} ${i} ${a}`);var o=parseFloat(i);return Number.isFinite(o)&&o>0?o:10},e.prototype.measureLineWidth=function(e,t){return this._canvas2DCtx&&typeof this._canvas2DCtx.measureText==`function`?this._canvas2DCtx.measureText(e).width:e.length*t*.6},e.prototype.measureText=function(e,t,n,r){r===void 0&&(r={});for(var i=this.applyFontString(t),a=r.lineHeight??Math.ceil(i*1.25),o=r.wrap!==!1&&n!==void 0&&n>0,s=e.split(`
`),c=[],l=0,u=s;l<u.length;l++){var d=u[l];if(!o)c.push(d);else if(d===``)c.push(``);else{for(var f=d.split(/\s+/),p=``,m=0,h=f;m<h.length;m++){var g=h[m],_=p?`${p} ${g}`:g;p&&this.measureLineWidth(_,i)>n?(c.push(p),p=g):p=_}p&&c.push(p)}}for(var v=0,y=0,b=c;y<b.length;y++){var x=b[y];v=Math.max(v,this.measureLineWidth(x,i))}return{width:v,height:c.length*a,lines:c,lineHeight:a}},e.prototype.drawTextBlock=function(e,t,n,r){r===void 0&&(r={});var i=this.Canvas2DContext,a=this.measureText(e,n,t.width,r),o=this.applyFontString(n),s=r.align??`left`,c=r.valign??`top`,l=t.y;c===`middle`?l=t.y+(t.height-a.height)/2:c===`bottom`&&(l=t.y+t.height-a.height),i.textBaseline=`top`,i.fillStyle=n.color||`#000`;for(var u=0;u<a.lines.length;u+=1){var d=a.lines[u],f=this.measureLineWidth(d,o),p=t.x;s===`center`?p=t.x+(t.width-f)/2:s===`right`&&(p=t.x+t.width-f);var m=l+u*a.lineHeight;i.fillText(d,p,m),n.stroke_width&&(i.strokeStyle=n.stroke_color||`#fff`,i.lineWidth=n.stroke_width,i.strokeText(d,p,m))}},e}(),sa={source:``,spriteCoordinates:{x:0,y:0,width:20,height:20},renderOffset:{x:0,y:0},scale:1},ca=function(){function e(e){this._cacheBustToken=null,this._cacheBustParam=`v`,this.sources=Object.create(null),this.sprites=Object.create(null),this._logger=e,this._loadPromises=Object.create(null)}return e.prototype.setCacheBust=function(e,t){t===void 0&&(t=`v`),this._cacheBustToken=e,this._cacheBustParam=t},e.prototype.addSource=function(e,t,n){var r=this;n===void 0&&(n={});var i=ni(t,n.cacheBust===!1?null:n.cacheBust??this._cacheBustToken,n.cacheBustParam??this._cacheBustParam);if(typeof Image>`u`){var a={path:i,image:null,state:`error`,error:`Image constructor is not available in this environment.`};return this.sources[e]=a,this._loadPromises[e]=Promise.reject(Error(a.error)),this._logger.warn(`Sprite source '${e}' could not load: Image API unavailable.`),a}var o=new Image,s={path:i,image:o,state:`loading`};return this.sources[e]=s,this._loadPromises[e]=new Promise(function(t,n){o.onload=function(){s.state=`ready`,r._logger.debug(`Sprite image source '${e}' is ready.`),t()},o.onerror=function(){var t=`Failed to load sprite image source '${e}' from '${i}'.`;s.state=`error`,s.error=t,r._logger.warn(t),n(Error(t))},o.src=i,o.complete&&o.naturalWidth>0&&(s.state=`ready`,t())}),this._logger.debug(`Added Sprite image source '${e}'.`),s},e.prototype.getSource=function(e){var t=this.sources[e];return!t||!t.image?null:t.state===`ready`||t.image.complete&&t.image.naturalWidth>0?t.image:null},e.prototype.hasSource=function(e){return!!this.sources[e]},e.prototype.getSourceState=function(e){if(!this.sources[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this.sources[e].state},e.prototype.preload=function(e){return ai(this,void 0,void 0,function(){return oi(this,function(t){switch(t.label){case 0:if(e!==void 0){if(!this._loadPromises[e])throw Error(`Sprite source ID '${e}' does not exist.`);return[2,this._loadPromises[e]]}return[4,Promise.all(Object.values(this._loadPromises))];case 1:return t.sent(),[2]}})})},e.prototype.addSprite=function(e,t,n){if(!this.sources[t])throw Error(`Sprite source ID '${t}' does not exist`);this.sprites[e]=K(K({},sa),n),this._logger.debug(`Generated new Sprite ID#'${e}'.`)},e.prototype.hasSprite=function(e){return!!this.sprites[e]},e.prototype.getSprite=function(e){if(!this.sprites[e])throw Error(`Sprite '${e}' does not exist.`);return this.sprites[e]},e.prototype.removeSprite=function(e){return this.sprites[e]?(delete this.sprites[e],!0):!1},e.prototype.unload=function(e){if(!this.sources[e])return!1;delete this.sources[e],delete this._loadPromises[e];for(var t=Object.keys(this.sprites),n=0;n<t.length;n+=1){var r=t[n];this.sprites[r].source===e&&delete this.sprites[r]}return this._logger.debug(`Unloaded Sprite source '${e}'.`),!0},e.prototype.unloadAll=function(){this.sources=Object.create(null),this.sprites=Object.create(null),this._loadPromises=Object.create(null)},e}(),la=function(){function e(e){this._elements=Object.create(null),this._elementIndex=[],this._logger=e}return e.prototype.add=function(e){var t=this,n=e.Config.name;if(this._elements[n])throw Error(`Element '${n}' already exists`);this._elements[n]=e,this._elementIndex.push(e),e.setWorldPositionResolver(function(e){return t.getWorldPosition(e)}),this._logger.debug(`Added GameElement '${n}' to manager.`)},e.prototype.has=function(e){return!!this._elements[e]},e.prototype.get=function(e){if(!this._elements[e])throw Error(`Element ${e} not found`);return this._elements[e]},e.prototype.remove=function(e){var t=this._elements[e];return t?(delete this._elements[e],this._elementIndex=this._elementIndex.filter(function(e){return e!==t}),t.setWorldPositionResolver(null),this._logger.debug(`Removed GameElement '${e}' from manager.`),!0):!1},e.prototype.clear=function(){for(var e=0;e<this._elementIndex.length;e+=1)this._elementIndex[e].setWorldPositionResolver(null);this._elements=Object.create(null),this._elementIndex=[],this._logger.debug(`Cleared all GameElements from manager.`)},Object.defineProperty(e.prototype,"All",{get:function(){return this._elementIndex},enumerable:!1,configurable:!0}),e.prototype.getWorldPosition=function(e){for(var t=typeof e==`string`?this.get(e):e,n=0,r=0,i=new Set;t;){var a=t.Config.name;if(i.has(a))throw Error(`Cyclic parent hierarchy detected at element '${a}'.`);i.add(a),n+=t.Config.pos?.x??0,r+=t.Config.pos?.y??0,t=t.Config.parent?this.get(t.Config.parent):void 0}return{x:n,y:r}},e.prototype.update=function(e,t){for(var n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onUpdate&&typeof this._elementIndex[n].onUpdate==`function`&&this._elementIndex[n].onUpdate(e,t)},e.prototype.redraw=function(e,t){for(var n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onDraw&&typeof this._elementIndex[n].onDraw==`function`&&this._elementIndex[n].onDraw(e,t)},e.prototype.redrawSorted=function(e,t){for(var n=si([],this._elementIndex,!0).sort(function(e,t){var n=(e.Config.zIndex??0)-(t.Config.zIndex??0);return n===0?(e.Config.pos?.y??0)-(t.Config.pos?.y??0):n}),r=0;r<n.length;r+=1)n[r].onDraw&&typeof n[r].onDraw==`function`&&n[r].onDraw(e,t)},e}(),ua={family:`Arial`,size:`10px`,color:`black`,style:`normal`,variant:`normal`,weight:`normal`},da=function(){function e(e){this._logger=e,this._fonts={},this.add(`default`)}return e.prototype.add=function(e,t){if(t===void 0&&(t={}),this._fonts[e])throw Error(`Font '${e}' already set`);this._fonts[e]=K(K({},ua),t),this._logger.debug(`Added font '${e}'`)},e.prototype.get=function(e){if(!this._fonts[e])throw Error(`Font '${e}' not set`);return this._fonts[e]},e.prototype.has=function(e){return!!this._fonts[e]},e.prototype.remove=function(e){if(e==="default")return!1;var t=this.has(e);return delete this._fonts[e],t},e}(),fa=function(){function e(){var e=this;this.status=`ready`,typeof Audio<`u`?(this.audio=new Audio,this.audio.onplay=function(){e.status=`playing`},this.audio.onplaying=function(){e.status=`playing`},this.audio.onwaiting=function(){e.status=`ready`},this.audio.onpause=function(){e.status===`playing`&&(e.status=`paused`)},this.audio.onended=function(){e.status=`ready`}):this.audio=null}return Object.defineProperty(e.prototype,"Status",{get:function(){return this.status},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Source",{get:function(){return this.audio?.src??``},set:function(e){this.audio&&(this.audio.src=e)},enumerable:!1,configurable:!0}),e.prototype.play=function(){return ai(this,void 0,void 0,function(){return oi(this,function(e){switch(e.label){case 0:if(typeof window>`u`||!this.audio)return[2,!1];e.label=1;case 1:return e.trys.push([1,3,,4]),[4,this.audio.play()];case 2:return e.sent(),this.status=`playing`,[2,!0];case 3:return e.sent(),this.status=`ready`,[2,!1];case 4:return[2]}})})},e.prototype.pause=function(){typeof window<`u`&&this.audio&&this.audio.pause()},e.prototype.stop=function(){if(typeof window<`u`&&this.audio){this.audio.pause();try{this.audio.currentTime=0}catch{}}this.status=`ready`},e.prototype.mute=function(){typeof window<`u`&&this.audio&&(this.audio.muted=!0)},e.prototype.unmute=function(){typeof window<`u`&&this.audio&&(this.audio.muted=!1)},e}(),pa=function(){function e(e,t){t===void 0&&(t=10),this.activeMusicGain=null,this.cacheBustToken=null,this.cacheBustParam=`v`,this.logger=e,this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={},this.channels=[],this.buses={},this.activeWebSources=new Set,this.activeMusicSource=null,this.audioCtx=this.createAudioContext(),this.initBus(`master`,1),this.initBus(`sfx`,1),this.initBus(`music`,1),this.logger.info(`Initiating ${t} Audio Channels...`);for(var n=0;n<t;n+=1)this.channels[n]=new fa,this.channels[n].mute()}return e.prototype.createAudioContext=function(){if(typeof window>`u`)return null;var e=window.AudioContext??window.webkitAudioContext??globalThis.AudioContext;if(typeof e!=`function`)return null;try{return new e}catch{return null}},e.prototype.initBus=function(e,t){var n=null;if(this.audioCtx&&typeof this.audioCtx.createGain==`function`){if(n=this.audioCtx.createGain(),n.gain.value=t,e===`master`)n.connect(this.audioCtx.destination);else{var r=this.buses.master?.gainNode;r?n.connect(r):n.connect(this.audioCtx.destination)}}this.buses[e]={volume:t,muted:!1,gainNode:n}},e.prototype.applyBusGain=function(e){var t=this.buses[e];if(t&&t.gainNode){var n=t.muted?0:t.volume;t.gainNode.gain.value=n,this.audioCtx&&typeof t.gainNode.gain.setValueAtTime==`function`&&t.gainNode.gain.setValueAtTime(n,this.audioCtx.currentTime)}},e.prototype.unlock=function(){return ai(this,void 0,void 0,function(){return oi(this,function(e){switch(e.label){case 0:if(!(this.audioCtx&&this.audioCtx.state===`suspended`&&typeof this.audioCtx.resume==`function`))return[3,4];e.label=1;case 1:return e.trys.push([1,3,,4]),[4,this.audioCtx.resume()];case 2:case 3:return e.sent(),[3,4];case 4:return[2]}})})},e.prototype.setBusVolume=function(e,t){var n=Math.min(1,Math.max(0,t));this.buses[e]?(this.buses[e].volume=n,this.applyBusGain(e)):this.initBus(e,n)},e.prototype.getBusVolume=function(e){return this.buses[e]?.volume??1},e.prototype.setBusMuted=function(e,t){this.buses[e]||this.initBus(e,1),this.buses[e].muted=t,this.applyBusGain(e)},e.prototype.isBusMuted=function(e){return!!this.buses[e]?.muted},e.prototype.getSourceState=function(e){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return this.sourceStates[e]??`idle`},e.prototype.getSourceRegistration=function(e){return this.sourceRegistrations[e]??null},e.prototype.getNextAvailableChannel=function(){var e=this.channels.findIndex(function(e){return e.Status===`ready`});if(e<0)throw Error(`Too much audio playing at once`);return e},e.prototype.setCacheBust=function(e,t,n){t===void 0&&(t=`v`),this.cacheBustToken=e,this.cacheBustParam=t,this.fetchCacheMode=n},e.prototype.addSource=function(e,t,n){if(n===void 0&&(n={}),this.sources[e])throw Error(`Sound source '${e}' already exists`);var r=ni(t,n.cacheBust===!1?null:n.cacheBust??this.cacheBustToken,n.cacheBustParam??this.cacheBustParam);this.sources[e]=r,this.sourceRegistrations[e]=Object.freeze({url:r}),this.sourceStates[e]=`idle`,this.logger.debug(`Added sound '${e}' with source '${r}'`)},e.prototype.preload=function(e){return ai(this,void 0,void 0,function(){var t,n,r,i,a,o,s,c,l,u,d;return oi(this,function(f){switch(f.label){case 0:t=e===void 0?Object.keys(this.sources):[e],n=0,r=t,f.label=1;case 1:if(!(n<r.length))return[3,11];if(i=r[n],!(a=this.sources[i]))throw Error(`Sound source '${i}' does not exist`);if(this.buffers[i])return[3,10];if(!this.audioCtx||typeof fetch!=`function`)return this.sourceStates[i]=`ready`,[3,10];this.sourceStates[i]=`loading`,f.label=2;case 2:return f.trys.push([2,9,,10]),this.fetchCacheMode?[4,fetch(a,{cache:this.fetchCacheMode})]:[3,4];case 3:return s=f.sent(),[3,6];case 4:return[4,fetch(a)];case 5:s=f.sent(),f.label=6;case 6:return o=s,[4,o.arrayBuffer()];case 7:return c=f.sent(),l=this.buffers,u=i,[4,this.audioCtx.decodeAudioData(c)];case 8:return l[u]=f.sent(),this.sourceStates[i]=`ready`,[3,10];case 9:throw d=f.sent(),this.sourceStates[i]=`error`,this.logger.warn(`Failed to preload sound '${i}' from '${a}'.`),d;case 10:return n++,[3,1];case 11:return[2]}})})},e.prototype.play=function(e,t){return t===void 0&&(t={}),ai(this,void 0,void 0,function(){var n,r,i,a,o,s,c,l,u=this;return oi(this,function(d){switch(d.label){case 0:if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return typeof window>`u`||(n=t.bus??`sfx`,this.buses[n]||this.initBus(n,1),this.buses.master?.muted||this.buses[n]?.muted)?[2,!1]:this.audioCtx&&this.buffers[e]?[4,this.unlock()]:[3,2];case 1:return d.sent(),r=this.audioCtx.createBufferSource(),r.buffer=this.buffers[e],r.loop=!!t.loop,t.rate!==void 0&&(r.playbackRate.value=t.rate),i=this.audioCtx.createGain(),i.gain.value=Math.min(1,Math.max(0,t.volume??1)),r.connect(i),a=this.buses[n].gainNode,o=a??this.audioCtx.destination,t.pan!==void 0&&typeof this.audioCtx.createStereoPanner==`function`?(s=this.audioCtx.createStereoPanner(),s.pan.value=Math.min(1,Math.max(-1,t.pan)),i.connect(s),s.connect(o)):i.connect(o),this.activeWebSources.add(r),r.onended=function(){u.activeWebSources.delete(r)},r.start(0),[2,!0];case 2:return this.buses.master?.muted||this.buses[n]?.muted?[2,!1]:(c=this.getNextAvailableChannel(),this.logger.debug(`Playing ${e} on channel#${c}`),this.channels[c].Source=this.sources[e],this.channels[c].unmute(),[4,this.channels[c].play()]);case 3:return(l=d.sent())||(this.channels[c].mute(),this.logger.warn(`Failed to play sound '${e}' on channel#${c}`)),[2,l]}})})},e.prototype.playMusic=function(e,t){return t===void 0&&(t={}),ai(this,void 0,void 0,function(){var n,r,i,a=this;return oi(this,function(o){switch(o.label){case 0:return this.stopMusic(),typeof window>`u`?[2,!1]:this.audioCtx&&this.buffers[e]?[4,this.unlock()]:[3,2];case 1:return o.sent(),n=this.audioCtx.createBufferSource(),n.buffer=this.buffers[e],n.loop=t.loop??!0,r=this.audioCtx.createGain(),r.gain.value=Math.min(1,Math.max(0,t.volume??1)),n.connect(r),(i=this.buses.music?.gainNode)?r.connect(i):r.connect(this.audioCtx.destination),this.activeMusicSource=n,this.activeMusicGain=r,this.activeWebSources.add(n),n.onended=function(){a.activeWebSources.delete(n),a.activeMusicSource===n&&(a.activeMusicSource=null)},n.start(0),[2,!0];case 2:return[2,this.play(e,K(K({},t),{bus:`music`}))]}})})},e.computeSpatialMix=function(e,t,n,r,i){n===void 0&&(n=600),r===void 0&&(r=1),i===void 0&&(i=n*.6);var a=e.x-t.x,o=e.y-t.y,s=Math.hypot(a,o);if(n<=0||s>=n)return{volume:0,pan:0};var c=Math.max(0,1-s/n),l=Math.min(1,Math.max(-1,a/Math.max(1,i)));return{volume:Math.min(1,Math.max(0,r*c)),pan:l}},e.prototype.playSpatial=function(t,n,r,i){return i===void 0&&(i={}),ai(this,void 0,void 0,function(){var a,o;return oi(this,function(s){if(!this.sources[t])throw Error(`Sound source '${t}' does not exist`);return a=i.maxDistance??600,(o=e.computeSpatialMix(n,r,a,i.volume??1,i.panRange??a*.6)).volume<=0?[2,!1]:[2,this.play(t,K(K({},i),{volume:o.volume,pan:o.pan}))]})})},e.prototype.crossfadeMusic=function(e,t,n){return t===void 0&&(t=1),n===void 0&&(n={}),ai(this,void 0,void 0,function(){var r,i,a,o,s,c,l,u,d=this;return oi(this,function(f){switch(f.label){case 0:return typeof window>`u`?[2,!1]:!this.audioCtx||!this.buffers[e]||t<=0?[2,this.playMusic(e,n)]:[4,this.unlock()];case 1:if(f.sent(),r=this.audioCtx.currentTime,i=Math.max(.02,t),a=this.activeMusicSource,o=this.activeMusicGain,a&&o)try{o.gain.setValueAtTime(o.gain.value,r),o.gain.linearRampToValueAtTime(0,r+i),a.stop(r+i+.02)}catch{}return s=this.audioCtx.createBufferSource(),s.buffer=this.buffers[e],s.loop=n.loop??!0,c=Math.min(1,Math.max(0,n.volume??1)),(l=this.audioCtx.createGain()).gain.setValueAtTime(0,r),l.gain.linearRampToValueAtTime(c,r+i),s.connect(l),u=this.buses.music?.gainNode,l.connect(u??this.audioCtx.destination),this.activeMusicSource=s,this.activeMusicGain=l,this.activeWebSources.add(s),s.onended=function(){d.activeWebSources.delete(s),d.activeMusicSource===s&&(d.activeMusicSource=null,d.activeMusicGain=null)},s.start(0),[2,!0]}})})},e.prototype.stopMusic=function(){if(this.activeMusicSource){try{this.activeMusicSource.stop()}catch{}this.activeWebSources.delete(this.activeMusicSource),this.activeMusicSource=null,this.activeMusicGain=null}},e.prototype.stopAll=function(){this.logger.info(`Stopping audio channels`),this.stopMusic();for(var e=Array.from(this.activeWebSources),t=0;t<e.length;t+=1)try{e[t].stop()}catch{}this.activeWebSources.clear();for(var n=0,r=this.channels;n<r.length;n++){var i=r[n];i.stop(),i.mute()}this.audioCtx&&typeof this.audioCtx.suspend==`function`&&this.audioCtx.state===`running`&&this.audioCtx.suspend().catch(function(){})},e.prototype.dispose=function(){this.stopAll(),this.audioCtx&&typeof this.audioCtx.close==`function`&&this.audioCtx.state!==`closed`&&this.audioCtx.close().catch(function(){}),this.audioCtx=null},e.prototype.reopen=function(){if(!this.audioCtx){var e=Object.entries(this.buses).map(function(e){var t=e[0],n=e[1];return{id:t,volume:n.volume,muted:n.muted}});if(this.audioCtx=this.createAudioContext(),this.audioCtx){this.buses={};for(var t=0,n=e.sort(function(e,t){return Number(t.id===`master`)-Number(e.id===`master`)});t<n.length;t++){var r=n[t],i=r.id,a=r.volume,o=r.muted;this.initBus(i,a),this.setBusMuted(i,o)}}}},e.prototype.unload=function(e){var t=!!this.sources[e];return delete this.sources[e],delete this.sourceRegistrations[e],delete this.sourceStates[e],delete this.buffers[e],t},e.prototype.unloadAll=function(){this.stopAll(),this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={}},e}(),ma;{let e=ma||={};e[e.warn=0]=`warn`,e[e.info=1]=`info`,e[e.debug=2]=`debug`}var ha=function(){function e(e,t){this.logLevel=t,this.gameId=e}return e.prototype.debug=function(e){this.logLevel==ma.debug&&console.log(`[GID${this.gameId}][DEBUG] ${e}`)},e.prototype.info=function(e){this.logLevel>=ma.info&&console.log(`[GID${this.gameId}][INFO] ${e}`)},e.prototype.warn=function(e){this.logLevel>=ma.warn&&console.log(`[GID${this.gameId}][WARN] ${e}`)},e}(),ga=function(){function e(){this._bindings=new Map,this._keysDown=new Set,this._mouseDown=new Set,this._gamepadDown=new Map,this._touches=new Map,this._prevActions=new Set,this._currActions=new Set,this._suppressed=!1,this._blockedKeys=new Set,this._blockedMouse=new Set,this._blockedGamepad=new Set,this._blockedAxes=new Set,this._blockedTouches=new Set}return e.prototype.isKeyBlocked=function(e){return this._suppressed||this._blockedKeys.has(e)},e.prototype.setSuppressed=function(e){if(e!==this._suppressed){if(e){for(var t=0,n=Array.from(this._keysDown);t<n.length;t++){var r=n[t];this._blockedKeys.add(r)}for(var i=0,a=Array.from(this._mouseDown);i<a.length;i++){var o=a[i];this._blockedMouse.add(o)}for(var s=0,c=Array.from(this._gamepadDown);s<c.length;s++)for(var l=c[s],u=l[0],d=l[1],f=0,p=Array.from(d);f<p.length;f++){var o=p[f];this._blockedGamepad.add(`${u}:${o}`)}for(var m=0,h=Array.from(this._touches.keys());m<h.length;m++){var g=h[m];this._blockedTouches.add(g)}this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear()}this._suppressed=e}},e.prototype.bindAction=function(e,t){this._bindings.set(e,si([],t,!0))},e.prototype.hasAction=function(e){return this._bindings.has(e)},e.prototype.unbindAction=function(e){this._bindings.delete(e)},e.prototype.setKeyState=function(e,t){t||this._blockedKeys.delete(e),t&&this._suppressed&&this._blockedKeys.add(e),t&&(this._suppressed||this._blockedKeys.has(e))||(t?this._keysDown.add(e):this._keysDown.delete(e))},e.prototype.setMouseButtonState=function(e,t){t||this._blockedMouse.delete(e),t&&this._suppressed&&this._blockedMouse.add(e),t&&(this._suppressed||this._blockedMouse.has(e))||(t?this._mouseDown.add(e):this._mouseDown.delete(e))},e.prototype.setGamepadButtonState=function(e,t,n){n===void 0&&(n=0);var r=`${n}:${e}`;if(t||this._blockedGamepad.delete(r),t&&this._suppressed&&this._blockedGamepad.add(r),!(t&&(this._suppressed||this._blockedGamepad.has(r)))){var i=this._gamepadDown.get(n);i||(i=new Set,this._gamepadDown.set(n,i)),t?i.add(e):i.delete(e)}},e.prototype.captureGamepadButton=function(e,t){var n;t===void 0&&(t=0),this._blockedGamepad.add(`${t}:${e}`),(n=this._gamepadDown.get(t))==null||n.delete(e)},e.prototype.pollGamepads=function(){if(typeof navigator<`u`&&typeof navigator.getGamepads==`function`){var e=navigator.getGamepads();if(e)for(var t=0;t<e.length;t+=1){var n=e[t];if(n){for(var r=0;r<n.buttons.length;r+=1)this.setGamepadButtonState(r,!!n.buttons[r]?.pressed,n.index??t);if(this._suppressed)for(var i=0;i<n.axes.length;i++)Math.abs(n.axes[i])>=.15&&this._blockedAxes.add(`${n.index??t}:${i}`)}}}},e.prototype.getGamepadAxis=function(e,t,n){if(t===void 0&&(t=0),n===void 0&&(n=.15),typeof navigator>`u`||typeof navigator.getGamepads!=`function`)return 0;var r=navigator.getGamepads()?.[t]?.axes?.[e]??0,i=`${t}:${e}`;return Math.abs(r)<n?this._blockedAxes.delete(i):this._suppressed&&this._blockedAxes.add(i),this._suppressed||this._blockedAxes.has(i)||Math.abs(r)<n?0:r},e.prototype.setTouchPoint=function(e,t,n,r){if(r||this._blockedTouches.delete(e),this._suppressed&&r&&this._blockedTouches.add(e),!(r&&(this._suppressed||this._blockedTouches.has(e)))){if(!r)this._touches.delete(e);else{var i=this._touches.get(e);i?(i.x=t,i.y=n):this._touches.set(e,{id:e,x:t,y:n,startX:t,startY:n})}}},Object.defineProperty(e.prototype,"ActiveTouches",{get:function(){return Array.from(this._touches.values())},enumerable:!1,configurable:!0}),e.prototype.getVirtualStick=function(e,t,n,r){r===void 0&&(r=.15);for(var i=Math.max(1,n),a=Array.from(this._touches.values()),o=0;o<a.length;o+=1){var s=a[o];if(Math.hypot(s.startX-e,s.startY-t)<=i*1.25){var c=s.x-e,l=s.y-t,u=Math.hypot(c,l);if(u===0)return{x:0,y:0,active:!0};var d=Math.min(1,u/i);return d<r?{x:0,y:0,active:!0}:{x:c/u*d,y:l/u*d,active:!0}}}return{x:0,y:0,active:!1}},e.prototype.clearAll=function(){this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this._blockedKeys.clear(),this._blockedMouse.clear(),this._blockedGamepad.clear(),this._blockedAxes.clear(),this._blockedTouches.clear()},e.prototype.evaluateAction=function(e){var t=this._bindings.get(e);if(!t)return!1;for(var n=0;n<t.length;n+=1){var r=t[n];if(typeof r==`string`){if(this._keysDown.has(r))return!0}else if(`mouseButton`in r){if(this._mouseDown.has(r.mouseButton))return!0}else if(`gamepadButton`in r){var i=r.gamepadIndex??0;if(this._gamepadDown.get(i)?.has(r.gamepadButton))return!0}else for(var a=r.touchRect,o=a.x,s=a.y,c=a.width,l=a.height,u=Array.from(this._touches.values()),d=0;d<u.length;d+=1){var f=u[d];if(f.x>=o&&f.x<=o+c&&f.y>=s&&f.y<=s+l)return!0}}return!1},e.prototype.update=function(){if(this._suppressed)this._prevActions.clear(),this._currActions.clear();else{this._prevActions=new Set(this._currActions),this._currActions.clear();for(var e=Array.from(this._bindings.keys()),t=0;t<e.length;t+=1)this.evaluateAction(e[t])&&this._currActions.add(e[t])}},e.prototype.isActionPressed=function(e){return this._currActions.has(e)},e.prototype.isActionJustPressed=function(e){return this._currActions.has(e)&&!this._prevActions.has(e)},e.prototype.isActionJustReleased=function(e){return!this._currActions.has(e)&&this._prevActions.has(e)},e.prototype.getActionStates=function(){var e=this;return Array.from(this._bindings.keys(),function(t){return{action:t,pressed:e.isActionPressed(t),justPressed:e.isActionJustPressed(t),justReleased:e.isActionJustReleased(t)}})},e}(),_a=function(){function e(e){this._scenes=Object.create(null),this._current=null,this._activeGame=null,this._transition=null,this.layers=[],this.pending=[],this.visiting=!1,this.inputRevision=0,this._logger=e}return Object.defineProperty(e.prototype,"InputRevision",{get:function(){return this.inputRevision},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"LayerIds",{get:function(){return this.layers.map(function(e){return e.scene.Id})},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"HasModal",{get:function(){return this.layers.some(function(e){return!!e.modal||!!e.pauseBelow})},enumerable:!1,configurable:!0}),e.prototype.visit=function(e){if(this.visiting)return e();this.visiting=!0;try{for(var t=e(),n=0;n<this.pending.length;++n)this.pending[n]();return t}finally{this.pending.length=0,this.visiting=!1}},e.prototype.mutate=function(e){this.visiting?this.pending.push(e):this.visit(e)},e.prototype.validateLayer=function(e,t){if(!Number.isFinite(e.drawOrder??0)||!Number.isFinite(e.updateOrder??0))throw RangeError(`Invalid layer order`);for(var n=0,r=this.layers;n<r.length;n++){var i=r[n];if(i!==t){if(i.scene===e.scene)throw Error(`Scene is already on the stack`);if(e.worldId!==void 0&&e.worldId===i.worldId&&e.active!==!1&&i.active!==!1)throw Error(`World already has an update owner`)}}},e.prototype.refreshLayers=function(){var e,t,n;this.inputRevision++;var r=this._activeGame;(e=r?.setSceneInputSuppressed)==null||e.call(r,this.HasModal);for(var i=!1,a=this.layers.length-1;a>=0;--a){var o=this.layers[a],s=!i&&o.active!==!1;o.running!==s&&(o.running=s,s?(t=o.onResume)==null||t.call(o):(n=o.onSuspend)==null||n.call(o)),o.pauseBelow&&(i=!0)}},e.prototype.exitLayer=function(e){var t=this.layers.splice(e,1)[0];try{t.scene.onExit(this._activeGame)}finally{t.scene.clearClocks(),t.scene.deactivateVisualBehaviors()}},e.prototype.enterLayer=function(e,t,n){var r=this._activeGame;if(!r||!this._current)throw Error(`Switch to a base scene first`);if(n&&this.layers.length<2)throw Error(`No overlay to replace`);var i=K(K({},t),{scene:this.get(e),running:!0});this.validateLayer(i,n?this.layers[this.layers.length-1]:void 0);try{n&&this.exitLayer(this.layers.length-1),this.layers.push(i);try{i.scene.onEnter(r),i.scene.activateVisualBehaviors()}catch(e){throw this.exitLayer(this.layers.length-1),e}}finally{this.refreshLayers()}},e.prototype.pushLayer=function(e,t){var n=this;t===void 0&&(t={}),this.mutate(function(){return n.enterLayer(e,t,!1)})},e.prototype.replaceLayer=function(e,t){var n=this;t===void 0&&(t={}),this.mutate(function(){return n.enterLayer(e,t,!0)})},e.prototype.popLayer=function(){var e=this;this.mutate(function(){if(!(e.layers.length<2))try{e.exitLayer(e.layers.length-1)}finally{e.refreshLayers()}})},e.prototype.setLayer=function(e,t){var n=this;this.mutate(function(){var r=n.layers.find(function(t){return t.scene.Id===e});if(!r)throw Error(`Scene is not on the stack`);n.validateLayer(K(K({},r),t),r),Object.assign(r,t),n.refreshLayers()})},e.prototype.disposeLayers=function(){var e=this;this.mutate(function(){e._transition=null;for(var t;e.layers.length;)try{e.exitLayer(e.layers.length-1)}catch(e){t??=e}if(e.refreshLayers(),e._current=null,e._activeGame=null,t)throw t})},e.prototype.dispatchInput=function(e){var t=this;return this.visit(function(){for(var n=t.drawOrder(),r=n.length-1;r>=0;--r){var i=n[r];if((i.inputEnabled??i.running)&&i.onInput?.call(i,e)||i.modal||i.pauseBelow)return!0}return!1})},e.prototype.drawOrder=function(){return this.layers.slice().sort(function(e,t){return(e.drawOrder??0)-(t.drawOrder??0)})},e.prototype.forRunning=function(e){var t=this;this.layers.length&&(this.layers.length===1?this.layers[0].running&&this.visit(function(){return e(t.layers[0].scene)}):this.visit(function(){for(var n=t.layers.filter(function(e){return e.running}).sort(function(e,t){return(e.updateOrder??0)-(t.updateOrder??0)}),r=0,i=n;r<i.length;r++)e(i[r].scene)}))},Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsTransitioning",{get:function(){return this._transition!==null},enumerable:!1,configurable:!0}),e.prototype.add=function(e){if(this._scenes[e.Id])throw Error(`Scene '${e.Id}' already exists.`);this._scenes[e.Id]=e,this._logger.debug(`Added Scene '${e.Id}'.`)},e.prototype.has=function(e){return!!this._scenes[e]},e.prototype.get=function(e){if(!this._scenes[e])throw Error(`Scene '${e}' not found.`);return this._scenes[e]},e.prototype.remove=function(e,t){var n=this;return this._scenes[e]?this.visiting?(this.pending.push(function(){return n.removeNow(e,t)}),!0):this.visit(function(){return n.removeNow(e,t)}):!1},e.prototype.removeNow=function(e,t){if(!this._scenes[e])return!1;var n=this.layers.findIndex(function(t){return t.scene.Id===e});if(n>0)try{this.exitLayer(n)}finally{this.refreshLayers()}if(this._transition?.targetId===e&&(this._transition=null),this._current?.Id===e){this.clearOverlays(),this.layers.length=0;var r=t??this._activeGame;if(r)try{this._current.onExit(r)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}this._current=null,this._activeGame=null}return this._scenes[e].disposeVisualBehaviors(),delete this._scenes[e],!0},e.prototype.switchTo=function(e,t,n){var r=this,i=this.get(e);return this.visiting?(this.pending.push(function(){return r.switchNow(e,t,n)}),i):this.switchNow(e,t,n)},e.prototype.clearOverlays=function(){var e,t;if(this.inputRevision++,!(this.layers.length<2&&!this.HasModal)){for(;this.layers.length>1;)this.exitLayer(this.layers.length-1);(t=(e=this._activeGame)?.setSceneInputSuppressed)==null||t.call(e,!1)}},e.prototype.switchNow=function(e,t,n){var r=this.get(e);if(n&&(n.duration??.4)>0)return this._transition={targetId:e,game:t,type:n.type??`fade`,halfDuration:Math.max(.01,(n.duration??.4)/2),color:n.color??`#000000`,phase:`out`,elapsed:0},r;if(this._transition=null,this.clearOverlays(),this._current)try{this._current.onExit(t)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}return this._current=r,this.layers=[{scene:r,running:!0}],this._activeGame=t,this._current.onEnter(t),this._current===r&&r.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${e}'.`),r},e.prototype.update=function(e,t){if(this._transition&&this.layers[0]?.running!==!1){var n=this._transition;if(n.elapsed+=t,n.phase===`out`&&n.elapsed>=n.halfDuration){this.clearOverlays();var r=n.elapsed-n.halfDuration;if(this._current)try{this._current.onExit(n.game)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}var i=this.get(n.targetId);this._current=i,this.layers=[{scene:i,running:!0}],this._activeGame=n.game,this._current.onEnter(n.game),this._current===i&&i.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${n.targetId}'.`),n.phase=`in`,n.elapsed=r}n.phase===`in`&&n.elapsed>=n.halfDuration&&(this._transition=null)}this.forRunning(function(n){n.Timers.update(t),n.Tweens.update(t),n.onUpdate(e,t)})},e.prototype.updateVisualBehaviors=function(e){this.forRunning(function(t){return t.tickVisualBehaviors(e)})},e.prototype.captureVisualContacts=function(){this.forRunning(function(e){return e.captureVisualContacts()})},e.prototype.clearClocks=function(){for(var e=0,t=this.layers;e<t.length;e++)t[e].scene.clearClocks()},e.prototype.deactivateVisualBehaviors=function(){var e=this;this.visit(function(){return e.layers.forEach(function(e){return e.scene.deactivateVisualBehaviors()})})},e.prototype.activateVisualBehaviors=function(){var e=this;this.visit(function(){return e.layers.forEach(function(e){return e.scene.activateVisualBehaviors()})})},e.prototype.draw=function(e,t,n){var r=this;if(t===void 0&&(t=0),n===void 0&&(n=!1),this.visit(function(){for(var i=0,a=r.drawOrder();i<a.length;i++){var o=a[i];o.visible===!1||n&&o.capture===!1||o.scene.onDraw(e,o.running?t:0)}}),this._transition&&(e.Viewport.ActiveRenderer!==`external`||e.Viewport.Config.present2D||e.Viewport.NativeSurface)){var i=e.Viewport.Canvas2DContext;if(i){var a=this._transition,o=e.Viewport.Config.width??360,s=e.Viewport.Config.height??360,c=Math.min(1,Math.max(0,a.elapsed/a.halfDuration)),l=a.phase===`out`?c:1-c;if(i.save(),a.type===`fade`)i.globalAlpha=l,i.fillStyle=a.color,i.fillRect(0,0,o,s);else if(a.type===`wipe`){if(i.fillStyle=a.color,a.phase===`out`)i.fillRect(0,0,o*l,s);else{var u=o*(1-l);i.fillRect(u,0,o-u,s)}}else{var d=Math.hypot(o/2,s/2)*(1-l);i.fillStyle=a.color,i.beginPath(),i.rect(0,0,o,s),i.arc(o/2,s/2,Math.max(0,d),0,Math.PI*2,!0),i.fill()}i.restore()}}},e}(),eo=function(){function e(){this._handlers=new Set}return e.prototype.connect=function(e){var t=this;return this._handlers.add(e),function(){return t.disconnect(e)}},e.prototype.disconnect=function(e){this._handlers.delete(e)},e.prototype.clear=function(){this._handlers.clear()},e.prototype.emit=function(e){for(var t=Array.from(this._handlers),n=0;n<t.length;n+=1)t[n](e)},e}(),to=function(){function e(){this._nextId=1,this._timers=[]}return e.prototype.after=function(e,t){var n=this._nextId++;return this._timers.push({id:n,interval:Math.max(0,e),remaining:Math.max(0,e),repeat:!1,callback:t}),n},e.prototype.every=function(e,t){var n=this._nextId++,r=Math.max(.001,e);return this._timers.push({id:n,interval:r,remaining:r,repeat:!0,callback:t}),n},e.prototype.cancel=function(e){var t=this._timers.length;return this._timers=this._timers.filter(function(t){return t.id!==e}),this._timers.length!==t},e.prototype.clear=function(){this._timers=[]},e.prototype.update=function(e){if(!(e<=0||this._timers.length===0)){for(var t=new Set,n=si([],this._timers,!0),r=0;r<n.length;r+=1){var i=n[r];if(this._timers.includes(i)&&(i.remaining-=e,i.remaining<=0)){if(i.repeat)for(;i.remaining<=0&&this._timers.includes(i);)i.remaining+=i.interval,i.callback();else t.add(i.id),i.callback()}}t.size>0&&(this._timers=this._timers.filter(function(e){return!t.has(e.id)}))}},e}(),no={linear:function(e){return e},easeInQuad:function(e){return e*e},easeOutQuad:function(e){return e*(2-e)},easeInOutQuad:function(e){return e<.5?2*e*e:-1+(4-2*e)*e}},ro=function(){function e(){this._nextId=1,this._tweens=[]}return e.prototype.to=function(e,t,n,r,i){r===void 0&&(r=no.linear);for(var a=this._nextId++,o={},s=Object.keys(t),c=0;c<s.length;c+=1){var l=s[c];o[l]=typeof e[l]==`number`?e[l]:0}return this._tweens.push({id:a,target:e,startValues:o,endValues:K({},t),duration:Math.max(1e-4,n),elapsed:0,easing:r,onComplete:i}),a},e.prototype.cancel=function(e){var t=this._tweens.length;return this._tweens=this._tweens.filter(function(t){return t.id!==e}),this._tweens.length!==t},e.prototype.clear=function(){this._tweens=[]},e.prototype.update=function(e){var t;if(!(e<=0||this._tweens.length===0)){for(var n=new Set,r=si([],this._tweens,!0),i=0;i<r.length;i+=1){var a=r[i];if(this._tweens.includes(a)){a.elapsed=Math.min(a.duration,a.elapsed+e);var o=a.elapsed/a.duration,s=a.easing(o);if(this._tweens.includes(a)){for(var c=Object.keys(a.endValues),l=0;l<c.length;l+=1){var u=c[l],d=a.startValues[u],f=a.endValues[u];a.target[u]=d+(f-d)*s}a.elapsed>=a.duration&&(n.add(a.id),(t=a.onComplete)==null||t.call(a))}}}n.size>0&&(this._tweens=this._tweens.filter(function(e){return!n.has(e.id)}))}},e}(),io=function(){function e(e){this.isHovered=!1,this.isPressed=!1,this.isFocused=!1,this.id=e.id,this.bounds=K({},e.bounds),this.visible=e.visible??!0,this.enabled=e.enabled??!0,this.zIndex=e.zIndex??0,this.focusOrder=e.focusOrder,this.consumePointer=e.consumePointer??!0,this.ariaLabel=e.ariaLabel}return e.prototype.containsPoint=function(e,t){return e>=this.bounds.x&&e<=this.bounds.x+this.bounds.width&&t>=this.bounds.y&&t<=this.bounds.y+this.bounds.height},e}(),ao=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.backgroundColor=t.backgroundColor??`rgba(15, 23, 42, 0.9)`,n.borderColor=t.borderColor,n.borderWidth=t.borderWidth??1,n}return t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.backgroundColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),this.borderColor&&this.borderWidth>0&&(t.strokeStyle=this.borderColor,t.lineWidth=this.borderWidth,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height))}},t}(io),oo=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,K({consumePointer:!1},t))||this,n.text=t.text,n.font=t.font??{family:`sans-serif`,size:`14px`,color:`#f8fafc`},n.textOptions=t.textOptions??{align:`left`,valign:`top`,wrap:!0},n}return t.prototype.draw=function(e){this.visible&&e.drawTextBlock(this.text,this.bounds,this.font,this.textOptions)},t}(io),so=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.label=t.label,n.font=t.font??{family:`sans-serif`,size:`14px`,weight:`bold`},n.colors={normal:t.colors?.normal??`#1e293b`,hover:t.colors?.hover??`#334155`,pressed:t.colors?.pressed??`#0f172a`,disabled:t.colors?.disabled??`#475569`,border:t.colors?.border??`#94a3b8`,text:t.colors?.text??`#f8fafc`,disabledText:t.colors?.disabledText??`#94a3b8`},t.onClick&&(n.onClick=t.onClick),n}return t.prototype.onKeyDown=function(e){var t;return!this.visible||!this.enabled?!1:e===`Enter`||e===` `?((t=this.onClick)==null||t.call(this),!0):!1},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=this.colors.normal;this.enabled?this.isPressed?n=this.colors.pressed:this.isHovered&&(n=this.colors.hover):n=this.colors.disabled,t.fillStyle=n,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#38bdf8`:this.colors.border,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),e.drawTextBlock(this.label,this.bounds,K(K({},this.font),{color:this.enabled?this.colors.text:this.colors.disabledText}),{align:`center`,valign:`middle`,wrap:!1})}},t}(io),co=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,K({consumePointer:!1},t))||this,n._value=Math.min(1,Math.max(0,t.value??0)),n.trackColor=t.trackColor??`#1e293b`,n.fillColor=t.fillColor??`#22c55e`,n.borderColor=t.borderColor??`#64748b`,n}return Object.defineProperty(t.prototype,"Value",{get:function(){return this._value},set:function(e){this._value=Math.min(1,Math.max(0,e))},enumerable:!1,configurable:!0}),t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.trackColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=Math.round(this.bounds.width*this._value);n>0&&(t.fillStyle=this.fillColor,t.fillRect(this.bounds.x,this.bounds.y,n,this.bounds.height)),t.strokeStyle=this.borderColor,t.lineWidth=1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height)}},t}(io),lo=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,K({consumePointer:!1},t))||this,n._children=[],n.direction=t.direction??`vertical`,n.spacing=t.spacing??8,n.padding=t.padding??0,n}return Object.defineProperty(t.prototype,"Children",{get:function(){return this._children},enumerable:!1,configurable:!0}),t.prototype.addChild=function(e){this._children.push(e),this.layout()},t.prototype.layout=function(){for(var e=this.bounds.x+this.padding,t=this.bounds.y+this.padding,n=0,r=this._children;n<r.length;n++){var i=r[n];i.bounds.x=e,i.bounds.y=t,this.direction===`vertical`?t+=i.bounds.height+this.spacing:e+=i.bounds.width+this.spacing}},t.prototype.draw=function(e){if(this.visible)for(var t=0,n=this._children;t<n.length;t++)n[t].draw(e)},t}(io),uo=function(){function e(e){this.onModalChange=e,this._nodes=new Map,this._focusedNode=null,this._modals=[]}return Object.defineProperty(e.prototype,"HasModal",{get:function(){return this._modals.length>0},enumerable:!1,configurable:!0}),e.prototype.pushModal=function(e){var t=this,n;if(!e.length||e.some(function(e){return t._nodes.get(e.id)!==e}))throw Error(`Modal nodes must be registered UI roots.`);for(var r={nodes:new Set(e),previous:this._focusedNode},i=0,a=this.getSortedNodesTopFirst();i<a.length;i++){var o=a[i];o.isPressed=!1,o.isHovered=!1}this._modals.push(r),this._modals.length===1&&((n=this.onModalChange)==null||n.call(this,!0)),this.setFocus(null),this.focusNext();var s=!1;return function(){var e;if(!s){s=!0;var n=t._modals.indexOf(r);if(!(n<0)){var i=n===t._modals.length-1;if(t._modals.splice(n,1),t.HasModal||(e=t.onModalChange)==null||e.call(t,!1),!i){var a=t._modals[n];a&&(a.previous=r.previous)}else{var o=t.inputRoots().flatMap(function(e){return t.flatten(e)});t.setFocus(r.previous&&o.includes(r.previous)&&r.previous.visible&&r.previous.enabled?r.previous:null),!t._focusedNode&&t.HasModal&&t.focusNext()}}}}},e.prototype.inputRoots=function(){var e=this._modals[this._modals.length-1];return Array.from(this._nodes.values()).filter(function(t){return!e||e.nodes.has(t)})},e.prototype.flatten=function(e){var t=this;return si([e],e instanceof lo||e instanceof go?e.Children.flatMap(function(e){return t.flatten(e)}):[],!0)},e.prototype.has=function(e){return this._nodes.has(e)},e.prototype.add=function(e){if(this._nodes.has(e.id))throw Error(`UI node '${e.id}' already exists.`);this._nodes.set(e.id,e)},e.prototype.get=function(e){var t=this._nodes.get(e);if(!t)throw Error(`UI node '${e}' not found.`);return t},e.prototype.remove=function(e){var t=this,n=this._nodes.get(e);if(!n)return!1;var r=function(e){return e===t._focusedNode||(e instanceof lo||e instanceof go)&&e.Children.some(r)};return r(n)&&this.setFocus(null),this._nodes.delete(e)},e.prototype.clear=function(){var e;this._focusedNode&&(this._focusedNode.isFocused=!1),this._nodes.clear();var t=this.HasModal;this._modals=[],t&&((e=this.onModalChange)==null||e.call(this,!1)),this._focusedNode=null},e.prototype.setFocus=function(e){var t=this;e&&this.HasModal&&!this.inputRoots().some(function(n){return t.flatten(n).includes(e)})||(this._focusedNode&&this._focusedNode!==e&&(this._focusedNode.isFocused=!1),this._focusedNode=e,e&&(e.isFocused=!0))},e.prototype.getSortedNodesTopFirst=function(){for(var e=[],t=this.inputRoots(),n=function(t){if(e.push(t),t instanceof lo)for(var r=0,i=t.Children;r<i.length;r++)n(i[r])},r=0,i=t;r<i.length;r++)n(i[r]);return e.sort(function(e,t){return t.zIndex-e.zIndex})},e.prototype.handlePointerMove=function(e,t){for(var n,r,i,a=this.HasModal,o=this.getSortedNodesTopFirst(),s=!1,c=0,l=o;c<l.length;c++){var u=l[c],d=!s&&u.visible&&u.enabled&&u.containsPoint(e,t);d&&!u.isHovered?(u.isHovered=!0,(n=u.onPointerEnter)==null||n.call(u)):!d&&u.isHovered&&(u.isHovered=!1,(r=u.onPointerLeave)==null||r.call(u)),d&&((i=u.onPointerMove)==null||i.call(u,e,t)),d&&u.consumePointer&&(s=!0)}return s||a||this.HasModal},e.prototype.handlePointerDown=function(e,t){for(var n,r=this.getSortedNodesTopFirst(),i=0,a=r;i<a.length;i++){var o=a[i];if(o.visible&&o.enabled&&o.containsPoint(e,t)&&o.consumePointer)return o.isPressed=!0,this.setFocus(o),(n=o.onPointerDown)==null||n.call(o,e,t),!0}return this.setFocus(null),this.HasModal},e.prototype.handlePointerUp=function(e,t){for(var n,r,i=this.HasModal,a=this.getSortedNodesTopFirst(),o=!1,s=0,c=a;s<c.length;s++){var l=c[s],u=l.isPressed;l.isPressed=!1,u&&l.visible&&l.enabled&&l.containsPoint(e,t)&&((n=l.onPointerUp)==null||n.call(l,e,t),(r=l.onClick)==null||r.call(l),l.consumePointer&&(o=!0))}return o||i||this.HasModal},e.prototype.cancelPointer=function(){for(var e=0,t=this.getSortedNodesTopFirst();e<t.length;e++){var n=t[e];n.isPressed=!1}},e.prototype.focusNext=function(e){e===void 0&&(e=!1);for(var t=[],n=function(e){if(e.visible&&e.enabled&&(e.onKeyDown&&t.push(e),e instanceof lo))for(var r=0,i=e.Children;r<i.length;r++)n(i[r])},r=0,i=this.inputRoots();r<i.length;r++)n(i[r]);if(t.sort(function(e,t){return(e.focusOrder??2**53-1)-(t.focusOrder??2**53-1)}),!t.length)return this.setFocus(null),this.HasModal;var a=t.indexOf(this._focusedNode),o=a<0?e?t.length-1:0:(a+(e?-1:1)+t.length)%t.length;return this.setFocus(t[o]),!0},e.prototype.handleKeyDown=function(e,t){var n=this,r;t===void 0&&(t=!1);var i=this.HasModal;if(e===`Tab`)return this.focusNext(t);var a=function(e){return e.visible&&e.enabled&&(e===n._focusedNode||(e instanceof lo||e instanceof go)&&e.Children.some(a))};return this._focusedNode&&!this.inputRoots().some(a)&&this.setFocus(null),this._focusedNode?!!(r=this._focusedNode).onKeyDown?.call(r,e)||i||this.HasModal:i||this.HasModal},e.prototype.draw=function(e){for(var t=Array.from(this._nodes.values()).sort(function(e,t){return e.zIndex-t.zIndex}),n=0,r=t;n<r.length;n++)r[n].draw(e)},e}();function fo(e,t,n){var r=t.image,i=t.border,a=t.source?.x??0,o=t.source?.y??0,s=t.source?.width??r.width,c=t.source?.height??r.height,l=Math.max(1,Math.min(i,Math.floor(s/2),Math.floor(c/2))),u=Math.min(l,Math.floor(n.width/2),Math.floor(n.height/2)),d=Math.max(0,s-l*2),f=Math.max(0,c-l*2),p=Math.max(0,n.width-u*2),m=Math.max(0,n.height-u*2),h=n.x,g=n.y,_=n.width,v=n.height;e.drawImage(r,a,o,l,l,h,g,u,u),e.drawImage(r,a+s-l,o,l,l,h+_-u,g,u,u),e.drawImage(r,a,o+c-l,l,l,h,g+v-u,u,u),e.drawImage(r,a+s-l,o+c-l,l,l,h+_-u,g+v-u,u,u),p>0&&(e.drawImage(r,a+l,o,d,l,h+u,g,p,u),e.drawImage(r,a+l,o+c-l,d,l,h+u,g+v-u,p,u)),m>0&&(e.drawImage(r,a,o+l,l,f,h,g+u,u,m),e.drawImage(r,a+s-l,o+l,l,f,h+_-u,g+u,u,m)),p>0&&m>0&&e.drawImage(r,a+l,o+l,d,f,h+u,g+u,p,m)}var po=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.min=t.min??0,n.max=t.max??1,n.step=t.step??0,n._value=n.clampAndSnap(t.value??n.min),n.onChange=t.onChange,n}return Object.defineProperty(t.prototype,"Value",{get:function(){return this._value},set:function(e){var t,n=this.clampAndSnap(e);n!==this._value&&(this._value=n,(t=this.onChange)==null||t.call(this,this._value))},enumerable:!1,configurable:!0}),t.prototype.clampAndSnap=function(e){var t=Math.min(this.max,Math.max(this.min,e));return this.step>0?Math.min(this.max,Math.max(this.min,Math.round((t-this.min)/this.step)*this.step+this.min)):t},t.prototype.onPointerDown=function(e){this.updateFromPointer(e)},t.prototype.onPointerMove=function(e){this.isPressed&&this.updateFromPointer(e)},t.prototype.updateFromPointer=function(e){var t=this.bounds.width>0?(e-this.bounds.x)/this.bounds.width:0;this.Value=this.min+Math.min(1,Math.max(0,t))*(this.max-this.min)},t.prototype.onKeyDown=function(e){var t=this.step>0?this.step:(this.max-this.min)*.1;return e===`ArrowRight`?(this.Value=this._value+t,!0):e===`ArrowLeft`&&(this.Value=this._value-t,!0)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=this.bounds.y+this.bounds.height/2;t.fillStyle=`#1e293b`,t.fillRect(this.bounds.x,n-3,this.bounds.width,6);var r=this.max>this.min?(this._value-this.min)/(this.max-this.min):0,i=Math.round(this.bounds.width*r);t.fillStyle=`#00d4ff`,t.fillRect(this.bounds.x,n-3,i,6),t.beginPath(),t.arc(this.bounds.x+i,n,7,0,Math.PI*2),t.fillStyle=this.isFocused?`#ff8c1a`:`#f8fafc`,t.fill()}},t}(io),mo=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.label=t.label??``,n.checked=!!t.checked,n.onChange=t.onChange,n}return t.prototype.onClick=function(){var e;this.enabled&&(this.checked=!this.checked,(e=this.onChange)==null||e.call(this,this.checked))},t.prototype.onKeyDown=function(e){return e===`Enter`||e===` `?(this.onClick(),!0):!1},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=Math.min(20,this.bounds.height),r=this.bounds.x,i=this.bounds.y+(this.bounds.height-n)/2;t.fillStyle=this.checked?`#00d4ff`:`#1e293b`,t.fillRect(r,i,n,n),t.strokeStyle=this.isFocused?`#ff8c1a`:`#94a3b8`,t.lineWidth=1.5,t.strokeRect(r,i,n,n),this.label&&e.drawText(this.label,{x:r+n+8,y:i+2},{family:`sans-serif`,size:`14px`,color:`#f8fafc`})}},t}(io),ho=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.value=t.value??``,n.placeholder=t.placeholder??``,n.maxLength=t.maxLength??64,n.onChange=t.onChange,n.onSubmit=t.onSubmit,n}return t.prototype.onKeyDown=function(e){var t,n,r;return e===`Backspace`?(this.value.length>0&&(this.value=this.value.slice(0,-1),(t=this.onChange)==null||t.call(this,this.value)),!0):e===`Enter`?((n=this.onSubmit)==null||n.call(this,this.value),!0):e.length===1&&this.value.length<this.maxLength&&(this.value+=e,(r=this.onChange)==null||r.call(this,this.value),!0)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=`#0f172a`,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#00d4ff`:`#475569`,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=this.value||this.placeholder,r=this.value?`#f8fafc`:`#64748b`;if(e.drawText(n,{x:this.bounds.x+8,y:this.bounds.y+8},{family:`sans-serif`,size:`14px`,color:r}),this.isFocused){var i=typeof t.measureText==`function`?t.measureText(this.value).width:this.value.length*8,a=Math.min(this.bounds.x+this.bounds.width-4,this.bounds.x+10+i);t.save(),t.fillStyle=`#facc15`,t.fillRect(a,this.bounds.y+4,2,Math.max(1,this.bounds.height-8)),t.restore()}}},t}(io),go=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,K({consumePointer:!1},t))||this,n._scrollY=0,n._children=[],n.contentHeight=t.contentHeight??t.bounds.height,n}return Object.defineProperty(t.prototype,"ScrollY",{get:function(){return this._scrollY},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"Children",{get:function(){return this._children},enumerable:!1,configurable:!0}),t.prototype.addChild=function(e){this._children.push(e)},t.prototype.scrollTo=function(e){var t=Math.max(0,this.contentHeight-this.bounds.height);this._scrollY=Math.min(t,Math.max(0,e))},t.prototype.scrollBy=function(e){this.scrollTo(this._scrollY+e)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.save(),t.beginPath(),t.rect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.clip(),t.translate(0,-this._scrollY);for(var n=0;n<this._children.length;n+=1)this._children[n].draw(e);t.restore()}},t}(io),_o=function(e){ii(t,e);function t(t){var n=this;return n=e.call(this,t)||this,n.speaker=``,n.choices=[],n._fullText=``,n._revealedChars=0,n._hoveredChoice=-1,n._selectedChoice=0,n.charsPerSecond=Math.max(1,t.charsPerSecond??40),n.backgroundColor=t.backgroundColor??`rgba(7, 11, 18, 0.94)`,n.borderColor=t.borderColor??`#00d4ff`,n.font=t.font??{family:`sans-serif`,size:`14px`,color:`#f8fafc`},n.onAdvance=t.onAdvance,n}return Object.defineProperty(t.prototype,"FullText",{get:function(){return this._fullText},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"VisibleText",{get:function(){return this._fullText.slice(0,Math.floor(this._revealedChars))},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"IsTyping",{get:function(){return Math.floor(this._revealedChars)<this._fullText.length},enumerable:!1,configurable:!0}),t.prototype.show=function(e,t,n){t===void 0&&(t=``),n===void 0&&(n=[]),this._fullText=e,this.speaker=t,this.choices=n,this._revealedChars=0,this._hoveredChoice=-1,this._selectedChoice=0,this.visible=!0},t.prototype.update=function(e){!this.visible||e<=0||!this.IsTyping||(this._revealedChars=Math.min(this._fullText.length,this._revealedChars+this.charsPerSecond*e))},t.prototype.skipOrAdvance=function(){var e;this.IsTyping?this._revealedChars=this._fullText.length:this.choices.length===0&&((e=this.onAdvance)==null||e.call(this))},t.prototype.selectChoice=function(e){var t,n;return this.IsTyping||e<0||e>=this.choices.length?!1:((n=(t=this.choices[e]).onSelect)==null||n.call(t),!0)},t.prototype.getChoiceRect=function(e){var t=this.bounds.y+this.bounds.height-8-(this.choices.length-e)*20;return{x:this.bounds.x+12,y:t,width:Math.max(20,this.bounds.width-24),height:18}},t.prototype.getChoiceIndexAt=function(e,t){if(this.IsTyping||this.choices.length===0)return-1;for(var n=0;n<this.choices.length;n+=1){var r=this.getChoiceRect(n);if(e>=r.x&&e<=r.x+r.width&&t>=r.y&&t<=r.y+r.height)return n}return-1},t.prototype.onPointerMove=function(e,t){this._hoveredChoice=this.getChoiceIndexAt(e,t),this._hoveredChoice>=0&&(this._selectedChoice=this._hoveredChoice)},t.prototype.onPointerLeave=function(){this._hoveredChoice=-1},t.prototype.onPointerUp=function(e,t){if(this.IsTyping||this.choices.length===0)this.skipOrAdvance();else{var n=this.getChoiceIndexAt(e,t);n>=0&&this.selectChoice(n)}},t.prototype.onKeyDown=function(e){if(e===`ArrowUp`&&this.choices.length>0)return this._selectedChoice=(this._selectedChoice-1+this.choices.length)%this.choices.length,!0;if(e===`ArrowDown`&&this.choices.length>0)return this._selectedChoice=(this._selectedChoice+1)%this.choices.length,!0;if(e===`Enter`||e===` `)return this.IsTyping||this.choices.length===0?this.skipOrAdvance():this.selectChoice(this._selectedChoice),!0;var t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=this.choices.length&&this.selectChoice(t-1)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.backgroundColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.borderColor,t.lineWidth=2,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=this.bounds.y+12;if(this.speaker&&(e.drawText(this.speaker,{x:this.bounds.x+14,y:n},{family:this.font.family,size:`13px`,weight:`bold`,color:`#ff8c1a`}),n+=20),e.drawTextBlock(this.VisibleText,{x:this.bounds.x+14,y:n,width:Math.max(20,this.bounds.width-28),height:Math.max(20,this.bounds.height-32)},this.font),!this.IsTyping&&this.choices.length>0)for(var r=this._hoveredChoice>=0?this._hoveredChoice:this._selectedChoice,i=0;i<this.choices.length;i+=1){var a=this.getChoiceRect(i),o=i===r;o&&(t.fillStyle=this._hoveredChoice===i?`rgba(0, 212, 255, 0.22)`:`rgba(0, 212, 255, 0.1)`,t.fillRect(a.x,a.y,a.width,a.height),t.strokeStyle=`#00d4ff`,t.lineWidth=1,t.strokeRect(a.x,a.y,a.width,a.height));var s=o?`› `:`  `;e.drawText(`${s}[${i+1}] ${this.choices[i].label}`,{x:a.x+6,y:a.y+3},{family:this.font.family,size:`12px`,weight:o?`bold`:`normal`,color:o?`#fde047`:`#38bdf8`})}}},t}(io);(function(){function e(e,t){t===void 0&&(t=[]);var n=this;this._nodes=new Map,this._current=null,this._box=e;for(var r=0;r<t.length;r+=1)this._nodes.set(t[r].id,t[r]);this._box.onAdvance=function(){return n.next()}}return Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),e.prototype.start=function(e){var t=this,n=this._nodes.get(e);if(!n)throw Error(`Dialog node '${e}' not found.`);this._current=n;var r=(n.choices??[]).map(function(e){return K(K({},e),{onSelect:function(){var n;(n=e.onSelect)==null||n.call(e),e.nextId?t.start(e.nextId):t.end()}})});this._box.show(n.text,n.speaker??``,r)},e.prototype.next=function(){this._current&&(this._current.nextId?this.start(this._current.nextId):this.end())},e.prototype.end=function(){var e;this._current=null,this._box.visible=!1,(e=this.onEnd)==null||e.call(this)},e})();var es;{let e=es||={};e[e.unknown=0]=`unknown`,e[e.left=1]=`left`,e[e.right=2]=`right`,e[e.middle=3]=`middle`,e[e.back=4]=`back`,e[e.forward=5]=`forward`}var ts={name:`Unnamed Game`,logLevel:ma.info},ns=.25,rs=5,is=function(){function e(e,t){e===void 0&&(e=ts),t===void 0&&(t={});var n=this;this._uiGamepadButtons=new Set,this._resetFrameTime=!1,this._isFocused=!1,this._config=K(K({},ts),e),this.instanceID=Math.round(Math.random()*1e3),this._logger=new ha(this.instanceID.toString(),this._config.logLevel??ma.info),this._logger.info(`Initializing game instance...`),this._state=t,this._sprites=new ca(this._logger),this._viewport=new oa(this._sprites,this._logger,e.viewport),this._elements=new la(this._logger),this._scenes=new _a(this._logger),this._input=new ga,this._ui=new uo(function(e){n._input.setSuppressed(e||n._scenes.HasModal),e&&n._pressedKeys.clear()}),this._timers=new to,this._tweens=new ro,this._fonts=new da(this._logger),this._sounds=new pa(this._logger),this._isPaused=!0,this._isRunning=!1,this._mountedCanvas=null,this._ownsCanvas=!1,this._cleanupListeners=[],this._cleanupVisibility=null,this._pressedKeys=new Set,this._rafId=null,this._timeoutId=null,this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this._loopGeneration=0}return Object.defineProperty(e.prototype,"IsLoopActive",{get:function(){return this._isRunning&&(this._rafId!==null||this._timeoutId!==null)},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPaused",{get:function(){return this._isPaused},enumerable:!1,configurable:!0}),e.prototype.isKeyDown=function(e){return this._pressedKeys.has(e)},e.prototype.mount=function(e,t){t===void 0&&(t={}),this._mountedCanvas&&this.unmount();var n;if(typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement)n=e,this._ownsCanvas=!1;else{if(typeof document>`u`)throw Error(`Cannot mount Game without a DOM document.`);n=document.createElement(`canvas`),n.id=`${t.id??this._config.name}:${this.instanceID}`,t.className&&(n.className=t.className),n.style.width=`100%`,n.style.height=`100%`,n.tabIndex=0,e.appendChild(n),this._ownsCanvas=!0}this._mountedCanvas=n;try{this._viewport.attachCanvas(n),this.bindCanvasEvents(n),this.start()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this.cleanupMountResources(),e}return n},e.prototype.unmount=function(){this.terminate(),this.cleanupMountResources()},e.prototype.cleanupMountResources=function(){for(var e=0,t=this._cleanupListeners.splice(0);e<t.length;e++)(0,t[e])();this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._sounds.dispose(),this._viewport.detachCanvas(),this._ownsCanvas&&this._mountedCanvas?.parentNode&&this._mountedCanvas.parentNode.removeChild(this._mountedCanvas),this._mountedCanvas=null,this._ownsCanvas=!1},e.prototype.start=function(){this._logger.info(`Game is starting...`),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._timers.clear(),this._tweens.clear(),this._sounds.reopen(),this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this.attachVisibilityListener();var e=this._loopGeneration;try{this.onReady()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._timers.clear(),this._tweens.clear(),this.stopLoop(),e}e===this._loopGeneration&&(this._scenes.activateVisualBehaviors(),this._isPaused=!1,this._isRunning=!0,this.startGameLoop(),this._logger.info(`Game has started!`))},e.prototype.pause=function(){this._isPaused=!this._isPaused,this._logger.info(`Game is ${this._isPaused?`paused`:`unpaused`}.`)},e.prototype.terminate=function(){this._logger.info(`Game is terminating...`),this.cleanupRunResources(!0);var e=this._loopGeneration;try{this.onDisengaged()}finally{var t=this._loopGeneration!==e||this._isRunning||!this._isPaused;this.cleanupRunResources(t)}this._logger.info(`Game is terminated!`)},e.prototype.cleanupRunResources=function(e){this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._timers.clear(),this._tweens.clear(),this._scenes.deactivateVisualBehaviors(),this._scenes.clearClocks(),e&&this._sounds.stopAll()},e.prototype.step=function(e){if(this._isPaused)return 0;var t=this._loopGeneration,n=Math.max(1,this._viewport.Config.fps??60),r=1/n,i=Math.min(Math.max(0,e),ns);this._accumulator+=i;for(var a=0;this._accumulator>=r&&a<rs;)if(this._accumulator-=r,this._input.pollGamepads(),this.pollModalGamepad(),this._input.update(),this._timers.update(r),this.isStepInterrupted(t)||(this._tweens.update(r),this.isStepInterrupted(t))||(this._scenes.updateVisualBehaviors(r),this.isStepInterrupted(t))||(this.onUpdate(r),a+=1,this.isStepInterrupted(t))||(this._scenes.captureVisualContacts(),this.isStepInterrupted(t)))return a;a===rs&&this._accumulator>=r&&(this._accumulator=0),this._frameCounter+=1,this._fpsElapsed+=i,this._fpsElapsed>=1&&(this._measuredFps=Math.round(this._frameCounter/this._fpsElapsed),this._frameCounter=0,this._fpsElapsed=0);var o={frameCurrent:this._frameCounter%n+1,frameMax:n,fps:this._measuredFps||n};return this.isStepInterrupted(t)||(this.onDraw(i,o),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showPerfStats&&this._viewport.Canvas&&this._viewport.drawText(`FPS: ${o.fps} (${o.frameCurrent}/${o.frameMax})`,{x:8,y:8},{family:`monospace`,size:`12px`,color:`#0f0`}),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showFocusIndicator!==!1&&this._viewport.Canvas&&this.drawFocusIndicator(),this._viewport.flush()),a},e.prototype.stepOnce=function(e){if(!this._isRunning||!this._isPaused)throw Error(`Single-step requires a running, paused game.`);var t=this._loopGeneration;this._isPaused=!1;try{return this.step(e)}finally{this._isRunning&&this._loopGeneration===t&&(this._isPaused=!0)}},Object.defineProperty(e.prototype,"IsFocused",{get:function(){return this._isFocused},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Elements",{get:function(){return this._elements},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Scenes",{get:function(){return this._scenes},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"UI",{get:function(){return this._ui},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Input",{get:function(){return this._input},enumerable:!1,configurable:!0}),e.prototype.setSceneInputSuppressed=function(e){this._input.setSuppressed(e||this._ui.HasModal),e&&(this._pressedKeys.clear(),this._ui.cancelPointer())},e.prototype.pollModalGamepad=function(){if(typeof navigator<`u`&&typeof navigator.getGamepads==`function`){for(var e=new Set,t=0,n=Array.from(navigator.getGamepads()??[]);t<n.length;t++){var r=n[t];if(r)for(var i=0;i<r.buttons.length;i++){var a=`${r.index}:${i}`;r.buttons[i]?.pressed&&(e.add(a),this._uiGamepadButtons.has(a)||(this._scenes.dispatchInput({type:`gamepad`,button:i,index:r.index})?this._input.captureGamepadButton(i,r.index):this._ui.HasModal&&[0,12,13,14,15].includes(i)&&(i===12||i===13?this._ui.focusNext(i===12):this._ui.handleKeyDown(i===0?`Enter`:i===14?`ArrowLeft`:`ArrowRight`))))}}this._uiGamepadButtons.clear();for(var o=0,s=Array.from(e);o<s.length;o++){var a=s[o];this._uiGamepadButtons.add(a)}}},Object.defineProperty(e.prototype,"Timers",{get:function(){return this._timers},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Tweens",{get:function(){return this._tweens},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Fonts",{get:function(){return this._fonts},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Logger",{get:function(){return this._logger},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Sounds",{get:function(){return this._sounds},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Sprites",{get:function(){return this._sprites},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"State",{get:function(){return this._state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Viewport",{get:function(){return this._viewport},enumerable:!1,configurable:!0}),e.prototype.onDraw=function(e,t){this._scenes.draw(this,e)},e.prototype.onUpdate=function(e){this._scenes.update(this,e)},e.prototype.attachVisibilityListener=function(){var e=this;if(!(typeof document>`u`||this._cleanupVisibility)){var t=!1,n=function(){!e._isPaused&&document.hidden?(e._isPaused=!0,t=!0,e.Logger.info(`Game is paused as it is not in focus`)):t&&!document.hidden&&e._config.autoResumeOnFocus&&(t=!1,e._resetFrameTime=!0,e._isPaused=!1,e.Logger.info(`Game resumed as tab returned to focus`))};document.addEventListener(`visibilitychange`,n),this._cleanupVisibility=function(){document.removeEventListener(`visibilitychange`,n)}}},e.prototype.generateCanvasMouseEvent=function(e){var t=es.unknown;e.button===0||e.buttons===1?t=es.left:e.button===2||e.buttons===2?t=es.right:e.button===1||e.buttons===4?t=es.middle:e.button===3||e.buttons===8?t=es.back:(e.button===4||e.buttons===16)&&(t=es.forward);var n=this._viewport.clientToLogical(e.clientX,e.clientY);return{button:t,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey,x:Math.round(n.x),y:Math.round(n.y)}},e.prototype.generateKeyEvent=function(e){return{key:e.key,code:e.code,repeat:e.repeat,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey}},e.prototype.bindCanvasEvents=function(e){var t=this,n=!1,r=new Map,i=new Map,a=new Map,o=null,s=function(e){if(e.preventDefault(),n||t._scenes.HasModal)n=!1;else{var r=t._viewport.clientToLogical(e.clientX,e.clientY);t._ui.handlePointerMove(r.x,r.y)||(t._logger.debug(`Mouse button ${e.button} clicked at x${e.clientX}:y${e.clientY}`),t.onMouseClick&&t.onMouseClick(t.generateCanvasMouseEvent(e)))}},c=function(e){e.preventDefault()},l=function(e){e.preventDefault()},u=function(){t._isFocused=!0,t._state.isPlaying=!0,t._logger.debug(`Canvas gained focus`)},d=function(){t._isFocused=!1,t._logger.debug(`Canvas lost focus`),t._pressedKeys.clear(),t._input.clearAll(),r.clear(),i.clear(),a.clear(),t._ui.setFocus(null),t._state.isPlaying=!1},f=function(e){var n=t._viewport.clientToLogical(e.clientX,e.clientY);t._scenes.dispatchInput(e)||t._ui.handlePointerMove(n.x,n.y)},p=function(r){r.preventDefault(),n=t._ui.HasModal,typeof e.focus==`function`&&e.focus(),t._isFocused=!0,t._sounds.unlock();var a=t.generateCanvasMouseEvent(r),o=t._scenes.InputRevision;t._scenes.dispatchInput(r)?(i.set(r.button,o),n=!0):t._ui.handlePointerDown(a.x,a.y)||(t._input.setMouseButtonState(a.button,!0),t._logger.debug(`Mouse button ${r.button} held down at x${r.clientX}:y${r.clientY}`),t.onMouseDown&&t.onMouseDown(a))},m=function(e){e.preventDefault(),n||=t._ui.HasModal;var r=t.generateCanvasMouseEvent(e);t._input.setMouseButtonState(r.button,!1);var a=i.get(e.button);i.delete(e.button),a!==void 0&&a!==t._scenes.InputRevision||t._scenes.dispatchInput(e)||a!==void 0||t._ui.handlePointerUp(r.x,r.y)||(t._logger.debug(`Mouse button ${e.button} released at x${e.clientX}:y${e.clientY}`),t.onMouseUp&&t.onMouseUp(r))},h=function(e){t._sounds.unlock();var n=e.code||e.key;if(r.has(n)&&e.repeat)e.preventDefault();else{t._scenes.HasModal&&t._input.setKeyState(e.key,!0);var i=t._scenes.InputRevision;t._scenes.dispatchInput(e)?(r.set(n,i),e.preventDefault()):t._ui.HasModal?(t._input.setKeyState(e.key,!0),t._ui.handleKeyDown(e.key,e.shiftKey)&&e.key===`Tab`&&e.preventDefault()):t._input.isKeyBlocked(e.key)||(t._pressedKeys.add(e.key),t._ui.handleKeyDown(e.key,e.shiftKey)?e.key===`Tab`&&e.preventDefault():(t._input.setKeyState(e.key,!0),t.onKeyDown&&t.onKeyDown(t.generateKeyEvent(e))))}},g=function(e){if(t._pressedKeys.delete(e.key),t._input.setKeyState(e.key,!1),e.key.length===1){var n=e.key.toLowerCase(),i=e.key.toUpperCase();t._pressedKeys.delete(n),t._pressedKeys.delete(i),t._input.setKeyState(n,!1),t._input.setKeyState(i,!1)}var a=r.get(e.code||e.key),o=r.delete(e.code||e.key);o&&a!==t._scenes.InputRevision||!t._scenes.dispatchInput(e)&&!o&&!t._ui.HasModal&&t.onKeyUp&&t.onKeyUp(t.generateKeyEvent(e))},_=function(e){if(r.delete(e.code||e.key),t._pressedKeys.delete(e.key),t._input.setKeyState(e.key,!1),e.key.length===1){var n=e.key.toLowerCase(),i=e.key.toUpperCase();t._pressedKeys.delete(n),t._pressedKeys.delete(i),t._input.setKeyState(n,!1),t._input.setKeyState(i,!1)}};this._isFocused=typeof document<`u`&&document.activeElement===e,e.style&&(e.style.touchAction=`none`);var v=function(e){var n=t._scenes.InputRevision;if(t._scenes.dispatchInput(e)){for(var r=0;r<e.changedTouches.length;++r)a.set(e.changedTouches[r].identifier,n);e.preventDefault()}else{e.preventDefault(),t._sounds.unlock();for(var r=0;r<e.changedTouches.length;r+=1){var i=e.changedTouches[r],s=t._viewport.clientToLogical(i.clientX,i.clientY);o===null&&t._ui.handlePointerDown(s.x,s.y)?(o=i.identifier,t._ui.HasModal&&t._input.setTouchPoint(i.identifier,s.x,s.y,!0)):t._input.setTouchPoint(i.identifier,s.x,s.y,!0)}}},y=function(e){for(var n=0;n<e.changedTouches.length;++n){var r=a.get(e.changedTouches[n].identifier);if(r!==void 0&&r!==t._scenes.InputRevision)return!0}return!1},b=function(e){if(y(e)||t._scenes.dispatchInput(e))e.preventDefault();else{e.preventDefault();for(var n=0;n<e.changedTouches.length;n+=1){var r=e.changedTouches[n],i=t._viewport.clientToLogical(r.clientX,r.clientY);a.has(r.identifier)||(r.identifier===o?t._ui.handlePointerMove(i.x,i.y):t._input.setTouchPoint(r.identifier,i.x,i.y,!0))}}},x=function(e){var n=y(e)||t._scenes.dispatchInput(e);e.preventDefault();for(var r=0;r<e.changedTouches.length;r+=1){var i=e.changedTouches[r],s=t._viewport.clientToLogical(i.clientX,i.clientY);a.delete(i.identifier),t._input.setTouchPoint(i.identifier,s.x,s.y,!1),i.identifier===o&&(o=null,n||e.type===`touchcancel`?t._ui.cancelPointer():t._ui.handlePointerUp(s.x,s.y))}};e.addEventListener(`click`,s),e.addEventListener(`contextmenu`,c),e.addEventListener(`dblclick`,l),e.addEventListener(`focus`,u),e.addEventListener(`blur`,d),e.addEventListener(`mousemove`,f),e.addEventListener(`mousedown`,p),e.addEventListener(`mouseup`,m),e.addEventListener(`keydown`,h),e.addEventListener(`keyup`,g),e.addEventListener(`touchstart`,v,{passive:!1}),e.addEventListener(`touchmove`,b,{passive:!1}),e.addEventListener(`touchend`,x,{passive:!1}),e.addEventListener(`touchcancel`,x,{passive:!1}),typeof window<`u`&&(window.addEventListener(`blur`,d),window.addEventListener(`keyup`,_)),this._cleanupListeners.push(function(){t._isFocused=!1,typeof window<`u`&&(window.removeEventListener(`blur`,d),window.removeEventListener(`keyup`,_)),e.removeEventListener(`click`,s),e.removeEventListener(`contextmenu`,c),e.removeEventListener(`dblclick`,l),e.removeEventListener(`focus`,u),e.removeEventListener(`blur`,d),e.removeEventListener(`mousemove`,f),e.removeEventListener(`mousedown`,p),e.removeEventListener(`mouseup`,m),e.removeEventListener(`keydown`,h),e.removeEventListener(`keyup`,g),e.removeEventListener(`touchstart`,v),e.removeEventListener(`touchmove`,b),e.removeEventListener(`touchend`,x),e.removeEventListener(`touchcancel`,x)})},e.prototype.drawFocusIndicator=function(){var e=this._viewport.Canvas;if(e){var t=null;try{t=this._viewport.Canvas2DContext}catch{t=e.getContext(`2d`)}if(t&&typeof t.save==`function`){var n=this._viewport.Config.width??360,r=this._viewport.Config.height??270,i=this._isFocused?`● FOCUSED`:`○ CLICK CANVAS TO FOCUS`,a=this._isFocused?84:176,o=n-a-8;t.save(),t.lineWidth=2,t.strokeStyle=this._isFocused?`rgba(52, 211, 153, 0.55)`:`rgba(251, 191, 36, 0.75)`,t.strokeRect(1,1,n-2,r-2),t.fillStyle=this._isFocused?`rgba(6, 78, 59, 0.8)`:`rgba(120, 53, 15, 0.85)`,t.fillRect(o,8,a,20),t.strokeStyle=this._isFocused?`#34d399`:`#fbbf24`,t.lineWidth=1,t.strokeRect(o,8,a,20),t.fillStyle=this._isFocused?`#6ee7b7`:`#fde68a`,t.font=`bold 10px monospace`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(i,o+a/2,18.5),t.restore()}}},e.prototype.stopLoop=function(){this._loopGeneration+=1,this._rafId!==null&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(this._rafId),this._rafId=null,this._timeoutId!==null&&(clearTimeout(this._timeoutId),this._timeoutId=null)},e.prototype.startGameLoop=function(){var e=this,t=++this._loopGeneration,n=typeof performance<`u`?performance.now():Date.now(),r=function(i){if(e._isRunning&&t===e._loopGeneration){e._rafId=null,e._timeoutId=null;var a=e._resetFrameTime?0:(i-n)/1e3;e._resetFrameTime=!1,n=i,e.step(a),e._isRunning&&t===e._loopGeneration&&(typeof requestAnimationFrame==`function`?e._rafId=requestAnimationFrame(r):e._timeoutId=setTimeout(function(){return r(Date.now())},16))}};typeof requestAnimationFrame==`function`?this._rafId=requestAnimationFrame(r):this._timeoutId=setTimeout(function(){return r(Date.now())},16)},e.prototype.isStepInterrupted=function(e){return this._isPaused||!this._isRunning||e!==this._loopGeneration},e.prototype.onMouseClick=function(e){},e.prototype.onMouseDown=function(e){},e.prototype.onMouseUp=function(e){},e.prototype.onKeyDown=function(e){},e.prototype.onKeyUp=function(e){},e}(),as={name:`Unnamed Element`,sprite:``,spriteScale:1,pos:{x:0,y:0},size:{width:10,height:10,scale:1},zIndex:0,rotation:0,flipX:!1,flipY:!1,alpha:1};function os(e){return e===void 0&&(e={}),K(K(K({},as),e),{pos:{x:e.pos?.x??as.pos.x,y:e.pos?.y??as.pos.y},size:{width:e.size?.width??as.size.width,height:e.size?.height??as.size.height,scale:e.size?.scale??as.size.scale}})}var ss=function(){function e(e,t,n){t===void 0&&(t=os()),n===void 0&&(n={}),this._worldPosResolver=null,this._flashColor=`#ffffff`,this._flashRemaining=0,this._logger=e,this._config=os(t),this._config.collisions=t.collisions??new fi,this.state=K({},n),this._logger.debug(`GameElement '${this.Config.name}' initialized.`)}return Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),e.prototype.setWorldPositionResolver=function(e){this._worldPosResolver=e},e.prototype.getWorldPosition=function(){return this._config.parent&&this._worldPosResolver?this._worldPosResolver(this):{x:this._config.pos?.x??0,y:this._config.pos?.y??0}},Object.defineProperty(e.prototype,"State",{get:function(){return this.state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsFlashing",{get:function(){return this._flashRemaining>0},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FlashColor",{get:function(){return this._flashColor},enumerable:!1,configurable:!0}),e.prototype.flash=function(e,t){e===void 0&&(e=`#ffffff`),t===void 0&&(t=.1),this._flashColor=e,this._flashRemaining=Math.max(0,t)},e.prototype.updateFlash=function(e){this._flashRemaining>0&&(this._flashRemaining=Math.max(0,this._flashRemaining-e))},e}(),cs=function(){function e(){this._clips=Object.create(null),this._currentClipId=null,this._frameIndex=0,this._elapsed=0,this._isPlaying=!1,this._direction=`default`}return e.prototype.addClip=function(e){if(this._clips[e.id])throw Error(`Animation clip '${e.id}' is already registered.`);if(!e.frames.length||e.directions&&Object.values(e.directions).some(function(e){return!e.length}))throw Error(`Animation clip '${e.id}' must contain at least one frame.`);if(!Number.isFinite(e.fps)||e.fps<=0)throw Error(`Animation clip '${e.id}' fps must be greater than 0.`);for(var t=0,n=Object.entries(e.directions??{});t<n.length;t++){var r=n[t],i=r[0],a=r[1];if(!/^[a-z][a-z0-9-]*$/.test(i)||i==="default"||!Array.isArray(a)||!a.length)throw Error(`Animation clip '${e.id}' has invalid direction '${i}'.`)}for(var o=si([e.frames.length],Object.values(e.directions??{}).map(function(e){return e.length}),!0),s=new Set,c=function(t){if(!/^[a-z][a-z0-9-]*$/.test(t.id)||s.has(t.id)||!Number.isInteger(t.startFrame)||!Number.isInteger(t.endFrame)||t.startFrame<0||t.endFrame<t.startFrame||o.some(function(e){return t.endFrame>=e}))throw Error(`Animation clip '${e.id}' has invalid event window '${t.id}'.`);s.add(t.id)},l=0,u=e.events??[];l<u.length;l++)c(u[l]);this._clips[e.id]=K({loop:!0},e)},e.prototype.play=function(e,t,n){if(t===void 0&&(t=!1),n===void 0&&(n=`default`),!this._clips[e])throw Error(`Animation clip '${e}' does not exist.`);if(n!=="default"&&!this._clips[e].directions?.[n])throw Error(`Animation clip '${e}' has no direction '${n}'.`);(this._currentClipId!==e||t||this._direction!==n)&&(this._currentClipId=e,this._direction=n,this._frameIndex=0,this._elapsed=0,this._isPlaying=!0,this.emitFrameEvents()),this._isPlaying=!0},e.prototype.setDirection=function(e){if(!this._currentClipId)throw Error(`Play a clip before selecting a direction.`);this.play(this._currentClipId,!0,e)},e.prototype.stop=function(){this._isPlaying=!1},Object.defineProperty(e.prototype,"CurrentClipId",{get:function(){return this._currentClipId},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FrameIndex",{get:function(){return this._frameIndex},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentDirection",{get:function(){return this._direction},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveEvents",{get:function(){var e=this;return this._currentClipId?(this._clips[this._currentClipId].events??[]).filter(function(t){return e._frameIndex>=t.startFrame&&e._frameIndex<=t.endFrame}):[]},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentFrame",{get:function(){return this._currentClipId?this.activeFrames(this._clips[this._currentClipId])[this._frameIndex]??null:null},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPlaying",{get:function(){return this._isPlaying},enumerable:!1,configurable:!0}),e.prototype.update=function(e){var t;if(!(!this._isPlaying||!this._currentClipId||e<=0)){var n=this._clips[this._currentClipId],r=this.activeFrames(n),i=1/n.fps;for(this._elapsed+=e;this._elapsed>=i;)if(this._elapsed-=i,this._frameIndex+1<r.length)this._frameIndex+=1,this.emitFrameEvents();else if(n.loop!==!1)this._frameIndex=0,this.emitFrameEvents();else{this._isPlaying=!1,this._elapsed=0,(t=this.onComplete)==null||t.call(this,n.id);break}}},e.prototype.activeFrames=function(e){return this._direction==="default"?e.frames:e.directions[this._direction]},e.prototype.emitFrameEvents=function(){var e;if(this._currentClipId)for(var t=this._clips[this._currentClipId],n=0,r=t.events??[];n<r.length;n++){var i=r[n];i.startFrame===this._frameIndex&&((e=this.onEvent)==null||e.call(this,t.id,i,this._direction))}},e}(),ls=function(){function e(e,t){t===void 0&&(t=!1),this._tracks=[],this._cues=[],this._firedCues=new Set,this._elapsed=0,this._isPlaying=!1,this._duration=Math.max(1e-4,e),this._loop=t}return Object.defineProperty(e.prototype,"Elapsed",{get:function(){return this._elapsed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPlaying",{get:function(){return this._isPlaying},enumerable:!1,configurable:!0}),e.prototype.addTrack=function(e){var t=si([],e.keyframes,!0).sort(function(e,t){return e.time-t.time});this._tracks.push(K(K({},e),{keyframes:t}))},e.prototype.addCue=function(e,t){this._cues.push({time:e,callback:t})},e.prototype.play=function(e){e===void 0&&(e=!0),e&&(this._elapsed=0,this._firedCues.clear()),this._isPlaying=!0},e.prototype.stop=function(){this._isPlaying=!1},e.prototype.update=function(e){var t;if(!(!this._isPlaying||e<=0)){var n=this._elapsed;this._elapsed=Math.min(this._duration,this._elapsed+e);for(var r=0;r<this._tracks.length;r+=1){var i=this._tracks[r];i.keyframes.length!==0&&(i.target[i.property]=this.sampleTrack(i.keyframes,this._elapsed))}for(var r=0;r<this._cues.length;r+=1){var a=this._cues[r];!this._firedCues.has(r)&&a.time>=n&&a.time<=this._elapsed&&(this._firedCues.add(r),a.callback())}this._elapsed>=this._duration&&(this._loop?(this._elapsed=0,this._firedCues.clear()):(this._isPlaying=!1,(t=this.onComplete)==null||t.call(this)))}},e.prototype.sampleTrack=function(e,t){if(t<=e[0].time)return e[0].value;var n=e[e.length-1];if(t>=n.time)return n.value;for(var r=0;r<e.length-1;r+=1){var i=e[r],a=e[r+1];if(t>=i.time&&t<=a.time){var o=Math.max(1e-6,a.time-i.time),s=(t-i.time)/o;return i.value+(a.value-i.value)*s}}return n.value},e}();function us(e,t,n,r){if((e.Config.rotation??0)!==0)throw Error(`Frame regions do not support rotation on '${e.Config.name}'.`);return ds(e.getWorldPosition(),t,n,r,{flipX:e.Config.flipX,flipY:e.Config.flipY,spriteScale:e.Config.spriteScale})}function ds(e,t,n,r,i){i===void 0&&(i={});var a=i.spriteScale??1;if(!Number.isFinite(t.renderScale)||t.renderScale<=0||!Number.isFinite(a)||a<=0)throw Error(`Invalid sprite scale for frame '${t.id}/${n.id}'.`);var o=t.renderScale*a;return K(K({},r),{frameId:`${t.id}/${n.id}`,x:e.x+(i.flipX?n.pivot.x-r.x-r.width:r.x-n.pivot.x)*o,y:e.y+(i.flipY?n.pivot.y-r.y-r.height:r.y-n.pivot.y)*o,width:r.width*o,height:r.height*o})}var fs=function(){function e(e,t,n){var r=this;this.element=e,this.Sheet=t,this.Player=new cs,this.owner=Symbol(`frame-body`),this.frames=new Map,this.currentFrame=null,this.disposed=!1,this.initialSprite=e.Config.sprite;for(var i=0,a=t.frames;i<a.length;i++){var o=a[i];this.frames.set(`${t.id}/${o.id}`,o)}for(var s=0,c=n;s<c.length;s++){var l=c[s];if(si([l.frames],Object.values(l.directions??{}),!0).some(function(e){return e.some(function(e){return!r.frames.has(e)})}))throw Error(`Animation clip '${l.id}' references a frame outside sheet '${t.id}'.`);this.Player.addClip(l)}}return e.prototype.play=function(e,t,n){t===void 0&&(t=!1),n===void 0&&(n=`default`),this.ensureActive(),this.Player.play(e,t,n),this.syncFrame()},e.prototype.update=function(e){this.ensureActive(),this.Player.update(e),this.syncFrame()},Object.defineProperty(e.prototype,"CurrentFrameId",{get:function(){return this.Player.CurrentFrame},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FrameIndex",{get:function(){return this.Player.FrameIndex},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentDirection",{get:function(){return this.Player.CurrentDirection},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveEventIds",{get:function(){return this.Player.ActiveEvents.map(function(e){return e.id})},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"onEvent",{set:function(e){this.Player.onEvent=e},enumerable:!1,configurable:!0}),e.prototype.setDirection=function(e){this.ensureActive(),this.Player.setDirection(e),this.syncFrame()},Object.defineProperty(e.prototype,"WorldRegions",{get:function(){var e=this;return this.ensureActive(),this.currentFrame?this.currentFrame.regions.filter(function(e){return e.enabled!==!1}).map(function(t){return us(e.element,e.Sheet,e.currentFrame,t)}):[]},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){var e;this.disposed||=((e=this.element.Config.collisions)==null||e.replaceOwnedBoxes(this.owner,[]),this.element.Config.sprite===this.Player.CurrentFrame&&(this.element.Config.sprite=this.initialSprite),this.Player.stop(),this.currentFrame=null,!0)},e.prototype.ensureActive=function(){if(this.disposed)throw Error(`FrameAnimationController is disposed.`)},e.prototype.syncFrame=function(){var e=this,t,n=this.Player.CurrentFrame;if(n){var r=this.frames.get(n);if(!r)throw Error(`Unknown managed sprite frame '${n}'.`);var i=r.regions.filter(function(e){return e.role===`body`&&e.enabled!==!1}).map(function(t){var n=us(e.element,e.Sheet,r,t),i=e.element.getWorldPosition();return new li(e.element,{xOffset:n.x-i.x,yOffset:n.y-i.y,width:n.width,height:n.height,color:`#22c55e`})});(t=this.element.Config.collisions)==null||t.replaceOwnedBoxes(this.owner,i),this.element.Config.sprite=n,this.currentFrame=r}},e}();(function(){function e(e,t){if(this.onTransition=new eo,this._states=new Map,this._current=null,this._elapsed=0,this._context=e,t)for(var n=0,r=Object.keys(t);n<r.length;n++){var i=r[n],a=t[i];a&&this._states.set(i,a)}}return Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"StateElapsed",{get:function(){return this._elapsed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Context",{get:function(){return this._context},enumerable:!1,configurable:!0}),e.prototype.addState=function(e,t){return this._states.set(e,t),this},e.prototype.setState=function(e,t){var n,r,i;t===void 0&&(t=!1);var a=this._states.get(e);if(!a)throw Error(`State '${e}' is not registered in StateMachine.`);if(!t&&this._current===e||!t&&a.canEnter&&!a.canEnter(this._current,this._context))return!1;var o=this._current;return o!==null&&((r=(n=this._states.get(o))?.onExit)==null||r.call(n,e,this._context)),this._current=e,this._elapsed=0,(i=a.onEnter)==null||i.call(a,o,this._context),this.onTransition.emit({from:o,to:e}),!0},e.prototype.update=function(e){var t,n;this._current!==null&&(this._elapsed+=e,(n=(t=this._states.get(this._current))?.onUpdate)==null||n.call(t,e,this._context,this._elapsed))},e})(),function(){function e(e){this._free=[],this._active=new Set,this._create=e.create,this._reset=e.reset,this._maxSize=e.maxSize??1/0;for(var t=Math.min(e.initialSize??0,this._maxSize),n=0;n<t;n+=1)this._free.push(this._create())}return Object.defineProperty(e.prototype,"ActiveCount",{get:function(){return this._active.size},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"AvailableCount",{get:function(){return this._free.length},enumerable:!1,configurable:!0}),e.prototype.acquire=function(){var e,t;if(this._free.length>0)t=this._free.pop();else if(this._active.size+this._free.length<this._maxSize)t=this._create();else return null;return(e=this._reset)==null||e.call(this,t),this._active.add(t),t},e.prototype.release=function(e){var t;return this._active.delete(e)?((t=this._reset)==null||t.call(this,e),this._free.push(e),!0):!1},e.prototype.releaseAll=function(){for(var e=0,t=Array.from(this._active);e<t.length;e++){var n=t[e];this.release(n)}},e.prototype.forEachActive=function(e){this._active.forEach(function(t){return e(t)})},e}(),function(){function e(e){this.onChange=new eo,this._data=new Map,this._watchers=new Map,e&&this.fromJSON(e)}return e.prototype.get=function(e,t){return this._data.has(e)?this._data.get(e):t},e.prototype.has=function(e){return this._data.has(e)},e.prototype.set=function(e,t){var n=this._data.get(e);return this._data.set(e,t),Object.is(n,t)||this.notify(e,t,n),t},e.prototype.increment=function(e,t){t===void 0&&(t=1);var n=this.get(e,0),r=(typeof n==`number`?n:0)+t;return this.set(e,r)},e.prototype.delete=function(e){if(!this._data.has(e))return!1;var t=this._data.get(e);return this._data.delete(e),this.notify(e,void 0,t),!0},e.prototype.watch=function(e,t){var n=this._watchers.get(e);return n||(n=new Set,this._watchers.set(e,n)),n.add(t),function(){n?.delete(t)}},e.prototype.toJSON=function(){var e={};return this._data.forEach(function(t,n){e[n]=t}),e},e.prototype.fromJSON=function(e){this._data.clear();for(var t=0,n=Object.entries(e);t<n.length;t++){var r=n[t],i=r[0],a=r[1];this._data.set(i,a)}},e.prototype.notify=function(e,t,n){this.onChange.emit({key:e,value:t,previous:n});var r=this._watchers.get(e);r&&r.forEach(function(e){return e(t,n)})},e}(),function(){function e(e){e===void 0&&(e={}),this._lights=new Map,this._lightmap=null,this.ambientColor=e.ambientColor??`#050814`,this.ambientAlpha=Math.min(1,Math.max(0,e.ambientAlpha??.7))}return e.prototype.addLight=function(e){var t=K({color:`#ffaa44`,intensity:1,enabled:!0},e);return this._lights.set(t.id,t),t},e.prototype.getLight=function(e){return this._lights.get(e)},e.prototype.removeLight=function(e){return this._lights.delete(e)},e.prototype.clear=function(){this._lights.clear()},Object.defineProperty(e.prototype,"Lights",{get:function(){return Array.from(this._lights.values())},enumerable:!1,configurable:!0}),e.prototype.draw=function(e,t){var n=e.Config.width??360,r=e.Config.height??270;if(e.NativeSurface){var i=Array.from(this._lights.values()).filter(function(e){return e.enabled!==!1&&e.radius>0}).map(function(e){var n=t?t.worldToScreen(e):e;return{x:n.x,y:n.y,radius:e.radius*(t?.zoom??1),intensity:Math.min(1,Math.max(0,e.intensity??1)),color:e.color||`#000000`}});e.NativeSurface.lighting(this.ambientColor,this.ambientAlpha,i)}else{var a=e.Canvas2DContext;if(typeof document<`u`&&typeof document.createElement==`function`){this._lightmap||=document.createElement(`canvas`),this._lightmap.width!==n&&(this._lightmap.width=n),this._lightmap.height!==r&&(this._lightmap.height=r);var o=this._lightmap.getContext(`2d`);if(o){o.clearRect(0,0,n,r),o.globalCompositeOperation=`source-over`,o.globalAlpha=this.ambientAlpha,o.fillStyle=this.ambientColor,o.fillRect(0,0,n,r),o.globalCompositeOperation=`destination-out`,o.globalAlpha=1;for(var i=Array.from(this._lights.values()),s=0;s<i.length;s+=1){var c=i[s];if(!(c.enabled===!1||c.radius<=0)&&(!t||t.isVisible({x:c.x-c.radius,y:c.y-c.radius,width:c.radius*2,height:c.radius*2}))){var l=t?t.worldToScreen({x:c.x,y:c.y}):{x:c.x,y:c.y},u=t?c.radius*t.zoom:c.radius,d=Math.min(1,Math.max(0,c.intensity??1)),f=o.createRadialGradient(l.x,l.y,0,l.x,l.y,u);f.addColorStop(0,`rgba(0,0,0,${d})`),f.addColorStop(1,`rgba(0,0,0,0)`),o.fillStyle=f,o.beginPath(),o.arc(l.x,l.y,u,0,Math.PI*2),o.fill()}}a.save(),a.drawImage(this._lightmap,0,0,n,r),e.setBlendMode(`additive`);for(var s=0;s<i.length;s+=1){var c=i[s];if(!(c.enabled===!1||c.radius<=0||!c.color)&&(!t||t.isVisible({x:c.x-c.radius,y:c.y-c.radius,width:c.radius*2,height:c.radius*2}))){var p=t?t.worldToScreen({x:c.x,y:c.y}):{x:c.x,y:c.y},u=t?c.radius*t.zoom:c.radius;a.globalAlpha=.22*(c.intensity??1),a.fillStyle=c.color,a.beginPath(),a.arc(p.x,p.y,u*.65,0,Math.PI*2),a.fill()}}e.setBlendMode(`normal`),a.restore();return}}a.save(),a.globalAlpha=this.ambientAlpha,a.fillStyle=this.ambientColor,a.fillRect(0,0,n,r),a.restore()}},e.prototype.dispose=function(){this._lightmap=null,this._lights.clear()},e}(),function(){function e(e,t){e===void 0&&(e=`en`),t===void 0&&(t=`en`),this._locales=new Map,this._currentLocale=`en`,this._fallbackLocale=`en`,this._currentLocale=e,this._fallbackLocale=t}return Object.defineProperty(e.prototype,"Locale",{get:function(){return this._currentLocale},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FallbackLocale",{get:function(){return this._fallbackLocale},enumerable:!1,configurable:!0}),e.prototype.loadLocale=function(e,t){var n=this._locales.get(e)??{};this._locales.set(e,K(K({},n),t))},e.prototype.setLocale=function(e){this._currentLocale=e},e.prototype.setFallbackLocale=function(e){this._fallbackLocale=e},e.prototype.has=function(e){return this.resolve(this._currentLocale,e)!==null||this.resolve(this._fallbackLocale,e)!==null},e.prototype.t=function(e,t){return t===void 0&&(t={}),(this.resolve(this._currentLocale,e)??this.resolve(this._fallbackLocale,e)??e).replace(/\{(\w+)\}/g,function(e,n){return t[n]===void 0?`{${n}}`:String(t[n])})},e.prototype.resolve=function(e,t){var n=this._locales.get(e);if(!n)return null;if(typeof n[t]==`string`)return n[t];for(var r=t.split(`.`),i=n,a=0;a<r.length;a+=1){if(!i||typeof i==`string`)return null;i=i[r[a]]}return typeof i==`string`?i:null},e}(),function(){function e(e){e===void 0&&(e={}),this._driftX=0,this._driftY=0,this.scrollFactorX=e.scrollFactorX??.5,this.scrollFactorY=e.scrollFactorY??.5,this.autoScrollX=e.autoScrollX??0,this.autoScrollY=e.autoScrollY??0,this.tileWidth=e.tileWidth??256,this.tileHeight=e.tileHeight??256,this.repeatX=e.repeatX??!0,this.repeatY=e.repeatY??!1,this.sourceId=e.sourceId,this.onDrawTile=e.onDrawTile}return e.prototype.update=function(e){this._driftX+=this.autoScrollX*e,this._driftY+=this.autoScrollY*e},e.prototype.computeOffset=function(e,t,n){t===void 0&&(t=this.tileWidth),n===void 0&&(n=this.tileHeight);var r=e?e.x-e.viewportWidth/2:0,i=e?e.y-e.viewportHeight/2:0,a=-r*this.scrollFactorX+this._driftX,o=-i*this.scrollFactorY+this._driftY,s=function(e,t){return t>0?(e%t+t)%t-t:e};return{x:this.repeatX?s(a,t):a,y:this.repeatY?s(o,n):o}},e.prototype.draw=function(e,t,n){var r=e.Canvas2DContext;if(r){var i=this.sourceId&&n?n.getSource(this.sourceId):null,a=i&&i.naturalWidth||this.tileWidth,o=i&&i.naturalHeight||this.tileHeight;if(!(a<=0||o<=0))for(var s=this.computeOffset(t,a,o),c=s.x,l=s.y,u=e.Config.width??360,d=e.Config.height??360,f=this.repeatX?u:c+a,p=this.repeatY?d:l+o,m=l;m<p;m+=o){for(var h=c;h<f&&(i?r.drawImage(i,h,m,a,o):this.onDrawTile&&this.onDrawTile(r,h,m,a,o),this.repeatX);h+=a);if(!this.repeatY)break}}},e}(),function(){function e(e){e===void 0&&(e={});var t=this;this._config={maxParticles:Math.max(1,e.maxParticles??100),lifetime:Math.max(.01,e.lifetime??.5),minSpeed:e.minSpeed??40,maxSpeed:e.maxSpeed??120,gravityY:e.gravityY??0,size:e.size??4,color:e.color??`#fbbf24`},this._pool=Array.from({length:this._config.maxParticles},function(){return{active:!1,x:0,y:0,vx:0,vy:0,age:0,lifetime:t._config.lifetime}})}return Object.defineProperty(e.prototype,"ActiveCount",{get:function(){for(var e=0,t=0;t<this._pool.length;t+=1)this._pool[t].active&&(e+=1);return e},enumerable:!1,configurable:!0}),e.prototype.emit=function(e,t,n){n===void 0&&(n=10);for(var r=0,i=0;i<this._pool.length&&r<n;i+=1){var a=this._pool[i];if(!a.active){var o=Math.random()*Math.PI*2,s=this._config.minSpeed+Math.random()*(this._config.maxSpeed-this._config.minSpeed);a.active=!0,a.x=e,a.y=t,a.vx=Math.cos(o)*s,a.vy=Math.sin(o)*s,a.age=0,a.lifetime=this._config.lifetime,r+=1}}},e.prototype.update=function(e){if(!(e<=0))for(var t=0;t<this._pool.length;t+=1){var n=this._pool[t];n.active&&(n.age+=e,n.age>=n.lifetime?n.active=!1:(n.vy+=this._config.gravityY*e,n.x+=n.vx*e,n.y+=n.vy*e))}},e.prototype.draw=function(e){var t=e.Canvas2DContext,n=t.globalAlpha;t.fillStyle=this._config.color;for(var r=this._config.size/2,i=0;i<this._pool.length;i+=1){var a=this._pool[i];a.active&&(t.globalAlpha=Math.max(0,1-a.age/a.lifetime),t.fillRect(a.x-r,a.y-r,this._config.size,this._config.size))}t.globalAlpha=n},e}(),function(){function e(){}return e.findPath=function(e,t,n){var r=n.columns,i=n.rows,a=n.isWalkable,o=n.allowDiagonal,s=o!==void 0&&o,c=function(e,t){return e>=0&&e<r&&t>=0&&t<i};if(!c(e.x,e.y)||!c(t.x,t.y)||!a(t.x,t.y))return[];for(var l=function(e,t){return`${e},${t}`},u=new Set([l(e.x,e.y)]),d=new Map,f=new Map([[l(e.x,e.y),0]]),p=new Map([[l(e.x,e.y),Math.abs(t.x-e.x)+Math.abs(t.y-e.y)]]),m=new Map([[l(e.x,e.y),K({},e)]]),h=s?[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1},{x:1,y:1},{x:1,y:-1},{x:-1,y:1},{x:-1,y:-1}]:[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];u.size>0;){for(var g=``,_=1/0,v=Array.from(u),y=0;y<v.length;y+=1){var b=v[y],x=p.get(b)??1/0;x<_&&(_=x,g=b)}var S=m.get(g);if(S.x===t.x&&S.y===t.y){for(var C=[S],w=g;d.has(w);){var T=d.get(w);C.unshift(T),w=l(T.x,T.y)}return C}u.delete(g);for(var E=f.get(g)??1/0,y=0;y<h.length;y+=1){var D=S.x+h[y].x,O=S.y+h[y].y;if(c(D,O)&&a(D,O)){var k=h[y].x!==0&&h[y].y!==0?Math.SQRT2:1,A=l(D,O),j=E+k;j<(f.get(A)??1/0)&&(d.set(A,S),m.set(A,{x:D,y:O}),f.set(A,j),p.set(A,j+Math.hypot(t.x-D,t.y-O)),u.add(A))}}}return[]},e}(),function(){function e(){}return e.load=function(e,t,n,r){return ai(this,void 0,void 0,function(){var i,a,o,s,c,l,u,d,f,p,m,d,h,p,m;return oi(this,function(g){switch(g.label){case 0:if(i=Object.entries(e.images??{}),a=Object.entries(e.sounds??{}),o=i.length+a.length,s=0,c=function(){var e={loaded:s,total:o,progress:o===0?1:s/o};return r?.(e),e},o===0)return[2,c()];for(l=[],u=e.version?{cacheBust:e.version,cacheBustParam:e.cacheBustParam}:void 0,d=0;d<i.length;d+=1)f=i[d],p=f[0],m=f[1],t.addSource(p,m,u),l.push(t.preload(p).then(function(){s+=1,c()}));for(d=0;d<a.length;d+=1)h=a[d],p=h[0],m=h[1],n.addSource(p,m,u),l.push(n.preload(p).then(function(){s+=1,c()}));return[4,Promise.all(l)];case 1:return g.sent(),[2,{loaded:s,total:o,progress:s/o}]}})})},e}(),function(){function e(e,t,n){t===void 0&&(t=1);var r=this;this._memoryFallback=new Map,this._prefix=`${e}:save:`,this._schemaVersion=t,this._storage=n||(typeof window<`u`&&window.localStorage?window.localStorage:{getItem:function(e){return r._memoryFallback.get(e)??null},setItem:function(e,t){r._memoryFallback.set(e,t)},removeItem:function(e){r._memoryFallback.delete(e)}})}return e.prototype.save=function(e,t){var n={version:this._schemaVersion,savedAt:new Date().toISOString(),data:t};return this._storage.setItem(`${this._prefix}${e}`,JSON.stringify(n)),n},e.prototype.load=function(e,t){t===void 0&&(t={});var n=this._storage.getItem(`${this._prefix}${e}`);if(!n)return null;for(var r=JSON.parse(n),i=typeof r.version==`number`?r.version:0,a=r.data;i<this._schemaVersion;){var o=t[i];if(!o)throw Error(`No save migration found for version ${i}.`);a=o(a),i+=1}if(i>this._schemaVersion)throw Error(`Unsupported save version ${i}.`);return{version:this._schemaVersion,savedAt:r.savedAt,data:a}},e.prototype.delete=function(e){this._storage.removeItem(`${this._prefix}${e}`)},e}(),function(){function e(e){this.onUpdate=new eo,this._timerId=null,this._latestResult=null,this.currentVersion=e.currentVersion,this.versionUrl=e.versionUrl??`./version.json`,this.pollIntervalMs=e.pollIntervalMs??0,this._onUpdateAvailable=e.onUpdateAvailable,this._fetcher=e.fetcher??(typeof fetch==`function`?fetch.bind(globalThis):null)}return Object.defineProperty(e.prototype,"LatestResult",{get:function(){return this._latestResult},enumerable:!1,configurable:!0}),e.prototype.check=function(){var e;return ai(this,void 0,void 0,function(){var t,n,r,i;return oi(this,function(a){switch(a.label){case 0:if(!this._fetcher)throw Error(`fetch API is not available in this environment.`);return t=ni(this.versionUrl,String(Date.now()),`_t`),[4,this._fetcher(t,{cache:`no-store`,headers:{"Cache-Control":`no-cache`}})];case 1:if(!(n=a.sent()).ok)throw Error(`Failed to check version from '${this.versionUrl}' (HTTP ${n.status}).`);return[4,n.json()];case 2:if(!(r=a.sent())||typeof r.version!=`string`||r.version.length===0)throw Error(`Invalid version payload from '${this.versionUrl}': missing string 'version'.`);return i={updateAvailable:r.version!==this.currentVersion,currentVersion:this.currentVersion,latestVersion:r.version,info:r},this._latestResult=i,i.updateAvailable&&((e=this._onUpdateAvailable)==null||e.call(this,i),this.onUpdate.emit(i)),[2,i]}})})},e.prototype.start=function(e){var t=this;e===void 0&&(e=!1),e&&this.check().catch(function(){}),this.pollIntervalMs>0&&this._timerId===null&&(this._timerId=setInterval(function(){t.check().catch(function(){})},this.pollIntervalMs))},e.prototype.stop=function(){this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null)},e.prototype.dispose=function(){this.stop(),this.onUpdate.clear()},e.reloadApp=function(e){return e===void 0&&(e=!0),ai(this,void 0,void 0,function(){var t;return oi(this,function(n){switch(n.label){case 0:if(typeof window>`u`)return[2];if(!(e&&`caches`in window&&window.caches))return[3,5];n.label=1;case 1:return n.trys.push([1,4,,5]),[4,window.caches.keys()];case 2:return t=n.sent(),[4,Promise.all(t.map(function(e){return window.caches.delete(e)}))];case 3:case 4:return n.sent(),[3,5];case 5:return window.location.reload(),[2]}})})},e}();function ps(e){if(!e||![`orthogonal`,`isometric`].includes(e.orientation)||!Number.isSafeInteger(e.columns)||e.columns<=0||!Number.isSafeInteger(e.rows)||e.rows<=0||!Number.isSafeInteger(e.columns*e.rows)||!Number.isSafeInteger(e.tileWidth)||e.tileWidth<=0||!Number.isSafeInteger(e.tileHeight)||e.tileHeight<=0||!Number.isFinite(e.origin?.x)||!Number.isFinite(e.origin?.y)||!Number.isSafeInteger(e.elevationStepPixels)||e.elevationStepPixels<=0||!Array.isArray(e.elevationSteps)||e.elevationSteps.length!==e.columns*e.rows||e.elevationSteps.some(function(e){return!Number.isSafeInteger(e)||e<0})||e.orientation===`isometric`&&e.tileWidth!==2*e.tileHeight)throw Error(`Invalid elevated grid geometry.`)}function ms(e,t,n){if(!Number.isInteger(t)||!Number.isInteger(n)||t<0||n<0||t>=e.columns||n>=e.rows)throw RangeError(`Grid cell (${t}, ${n}) is out of bounds.`);return e.elevationSteps[n*e.columns+t]}function hs(e,t,n){var r=ms(e,t,n)*e.elevationStepPixels;return e.orientation===`isometric`?{x:e.origin.x+(t-n)*e.tileWidth/2,y:e.origin.y+(t+n)*e.tileHeight/2-r}:{x:e.origin.x+t*e.tileWidth,y:e.origin.y+n*e.tileHeight-r}}function gs(e,t,n){var r=hs(e,t,n);return{x:r.x+(e.orientation===`orthogonal`?e.tileWidth/2:0),y:r.y+e.tileHeight/2}}function _s(e,t,n){if(e.orientation===`orthogonal`)return{col:Math.floor((t-e.origin.x)/e.tileWidth),row:Math.floor((n-e.origin.y)/e.tileHeight)};var r=(t-e.origin.x)/(e.tileWidth/2),i=(n-e.origin.y)/(e.tileHeight/2);return{col:Math.floor((r+i)/2),row:Math.floor((i-r)/2)}}function ec(e,t,n){if(!Number.isFinite(t)||!Number.isFinite(n))throw Error(`Pick coordinates must be finite world pixels.`);ps(e);for(var r=_s(e,t,n),i=[],a=1e-9,o=0;o<e.rows;o++)for(var s=0;s<e.columns;s++){var c=hs(e,s,o);(e.orientation===`orthogonal`?t>=c.x-a&&t<=c.x+e.tileWidth+a&&n>=c.y-a&&n<=c.y+e.tileHeight+a:Math.abs((t-c.x)/(e.tileWidth/2))+Math.abs((n-c.y-e.tileHeight/2)/(e.tileHeight/2))<=1+a)&&i.push({cell:{col:s,row:o,elevationSteps:ms(e,s,o),surface:`top`},depth:gs(e,s,o).y})}if(!i.length)return null;if(i.every(function(e){return e.cell.elevationSteps===i[0].cell.elevationSteps})){var l=i.find(function(e){return e.cell.col===r.col&&e.cell.row===r.row});if(l)return l.cell}return i.sort(function(e,t){return t.depth-e.depth||t.cell.row-e.cell.row||t.cell.col-e.cell.col}),i[0].cell}function tc(e,t,n){var r=ec(e,t,n),i=[];if(r&&i.push({pick:r,depth:gs(e,r.col,r.row).y,rank:1}),e.orientation===`isometric`)for(var a=0;a<e.rows;a++)for(var o=0;o<e.columns;o++)for(var s=ms(e,o,a),c=hs(e,o,a),l=0,u=[[`west`,o-1,a],[`east`,o,a+1]];l<u.length;l++){var d=u[l],f=d[0],p=d[1],m=d[2],h=(s-(p<0||m>=e.rows?0:ms(e,p,m)))*e.elevationStepPixels;if(!(h<=0)){var g=f===`west`?{x:c.x-e.tileWidth/2,y:c.y+e.tileHeight/2}:{x:c.x,y:c.y+e.tileHeight},_=f===`west`?{x:c.x,y:c.y+e.tileHeight}:{x:c.x+e.tileWidth/2,y:c.y+e.tileHeight/2},v=function(e,t,n,r){return(r.x-n.x)*(t-n.y)-(r.y-n.y)*(e-n.x)},y=v(t,n,g,_),b=v(t,n,{x:g.x,y:g.y+h},{x:_.x,y:_.y+h});t>=Math.min(g.x,_.x)-1e-9&&t<=Math.max(g.x,_.x)+1e-9&&y>=-1e-9&&b<=1e-9&&i.push({pick:{col:o,row:a,elevationSteps:s,surface:f},depth:gs(e,o,a).y,rank:0})}}return i.sort(function(e,t){return t.depth-e.depth||t.rank-e.rank||t.pick.row-e.pick.row||t.pick.col-e.pick.col}),i[0]?.pick??null}function nc(e,t,n){if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||![0,1,2,3].includes(n))throw Error(`Invalid footprint offset or quarter-turn.`);switch(n){case 0:return{dx:e,dy:t};case 1:return{dx:-t||0,dy:e};case 2:return{dx:-e||0,dy:-t||0};case 3:return{dx:t,dy:-e||0}}}function rc(e,t,n){if(!Number.isSafeInteger(e.col)||!Number.isSafeInteger(e.row)||!Array.isArray(t)||!t.length)throw Error(`Invalid footprint anchor or cells.`);var r=new Set;return t.map(function(t){if(!t||typeof t.solid!=`boolean`||typeof t.interaction!=`boolean`)throw Error(`Invalid footprint cell flags.`);var i=nc(t.dx,t.dy,n),a=e.col+i.dx,o=e.row+i.dy;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(o)||r.has(`${a},${o}`))throw Error(`Duplicate or unsafe rotated footprint cell.`);return r.add(`${a},${o}`),{col:a,row:o,solid:t.solid,interaction:t.interaction}})}var ic=function(e){ii(t,e);function t(t,n,r){r===void 0&&(r={});var i=e.call(this,t,n,r)||this;return i.animation=null,i.staticBodyOwner=Symbol(`managed-static-body`),i.frameSheets=new Map,i.staticFrameKey=null,i}return t.prototype.onUpdate=function(e,t){this.animation?this.animation.update(t):this.syncStaticBody()},t.prototype.configureManagedFrames=function(e){this.frameSheets=new Map(e.map(function(e){return[e.id,e]})),this.staticFrameKey=null,this.animation||this.syncStaticBody()},t.prototype.playManagedAnimation=function(e,t,n,r){var i=this,a,o;n===void 0&&(n=!1),r===void 0&&(r=`default`),this.animation?.Sheet.id===e.id&&this.animation.Player.CurrentClipId===t.id?this.animation.play(t.id,n,r):((a=this.animation)==null||a.dispose(),(o=this.Config.collisions)==null||o.replaceOwnedBoxes(this.staticBodyOwner,[]),this.staticFrameKey=null,this.animation=new fs(this,e,[t]),this.animation.onEvent=function(e,t){return i.onAnimationEvent?.call(i,t.id)},this.animation.play(t.id,!1,r),this.Config.collisions.Active=!0)},t.prototype.setManagedFrame=function(e){var t;(t=this.animation)==null||t.dispose(),this.animation=null,this.Config.sprite=e,this.staticFrameKey=null,this.syncStaticBody()},Object.defineProperty(t.prototype,"CurrentManagedClipId",{get:function(){return this.animation?.Player.CurrentClipId??null},enumerable:!1,configurable:!0}),t.prototype.syncStaticBody=function(){var e=this,t,n=this.Config.sprite??``,r=`${n}|${this.Config.spriteScale??1}|${this.Config.flipX??!1}|${this.Config.flipY??!1}`;if(r!==this.staticFrameKey){var i=n.indexOf(`/`),a=this.frameSheets.get(n.slice(0,i)),o=a?.frames.find(function(e){return e.id===n.slice(i+1)}),s=this.getWorldPosition(),c=a&&o?o.regions.filter(function(e){return e.role===`body`&&e.enabled!==!1}).map(function(t){var n=us(e,a,o,t);return new li(e,{xOffset:n.x-s.x,yOffset:n.y-s.y,width:n.width,height:n.height,color:`#22c55e`})}):[];(t=this.Config.collisions)==null||t.replaceOwnedBoxes(this.staticBodyOwner,c),c.length&&(this.Config.collisions.Active=!0),this.staticFrameKey=r}},t.prototype.onDraw=function(e,t){if(this.Config.sprite)return e.Viewport.drawElement(this);var n=this.getWorldPosition(),r=this.Config.size,i=typeof this.State.color==`string`?this.State.color:`#38bdf8`;e.Viewport.drawRect(n.x,n.y,r.width*r.scale,r.height*r.scale,i)},t}(ss);(function(){function e(){this._factories=Object.create(null)}return e.prototype.register=function(e,t){if(this._factories[e])throw Error(`Prefab '${e}' is already registered.`);this._factories[e]=t},e.prototype.has=function(e){return!!this._factories[e]},e.prototype.create=function(e,t,n,r){r===void 0&&(r={});var i=this._factories[e];if(!i)throw Error(`Prefab '${e}' is not registered.`);return i(t,K(K({},n),{type:e}),r)},e})();var ac=function(){function e(e,t){this.Timers=new to,this.Tweens=new ro,this._map=null,this._camera=null,this._objectDefinitions=new Map,this._visualBehaviors=new Map,this._objectVisualBehaviors=new Map,this._visualPhysics=new Map,this._visualCollision=new mi,this._visualBehaviorsActive=!1,this._logger=e,this._config=K({depthSort:!1},t),this._elements=new la(e)}return e.prototype.clearClocks=function(){this.Timers.clear(),this.Tweens.clear()},Object.defineProperty(e.prototype,"Id",{get:function(){return this._config.id},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Elements",{get:function(){return this._elements},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Logger",{get:function(){return this._logger},enumerable:!1,configurable:!0}),e.prototype.addVisualBehavior=function(e){if(this._visualBehaviors.has(e.Id)||e.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${e.Id}' in scene '${this.Id}'.`);this._visualBehaviors.set(e.Id,e),this._visualBehaviorsActive&&e.enter()},e.prototype.getVisualBehavior=function(e){return this._visualBehaviors.get(e)},e.prototype.emitVisualSignal=function(e,t){if(this._visualBehaviorsActive){for(var n=0,r=Array.from(this._visualBehaviors.values());n<r.length;n++){var i=r[n];i.emit(e)}if(t){this.pruneObjectVisualBehaviors();for(var a=0,o=Array.from(this._objectVisualBehaviors.get(t)?.values()??[]);a<o.length;a++){var i=o[a].runner;i.emit(e)}}}},e.prototype.addObjectVisualBehavior=function(e,t){var n=this._elements.get(e),r=this._objectVisualBehaviors.get(e)??new Map;if(r.has(t.Id)||t.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${t.Id}' on '${e}'.`);r.set(t.Id,{element:n,runner:t}),this._objectVisualBehaviors.set(e,r),this._visualBehaviorsActive&&t.enter()},e.prototype.getObjectVisualBehavior=function(e,t){return this.pruneObjectVisualBehaviors(),this._objectVisualBehaviors.get(e)?.get(t)?.runner},e.prototype.addVisualPhysics=function(e,t){var n=this._elements.get(e);if(!(n instanceof ic)||this._visualPhysics.has(e)||!t||Object.entries(t).some(function(e){var t=e[0],n=e[1];return![`vx`,`vy`,`gravityX`,`gravityY`,`frictionX`,`frictionY`,`bounce`,`maxSpeedX`,`maxSpeedY`,`solidMask`].includes(t)||typeof n!=`number`||!Number.isFinite(n)})||[`frictionX`,`frictionY`,`maxSpeedX`,`maxSpeedY`].some(function(e){return t[e]!==void 0&&t[e]<0})||t.bounce!==void 0&&(t.bounce<0||t.bounce>1)||t.solidMask!==void 0&&(!Number.isSafeInteger(t.solidMask)||t.solidMask<0||t.solidMask>0xffffffff))throw Error(`Scene '${this.Id}': invalid visual physics owner '${e}'.`);this._visualPhysics.set(e,{element:n,body:new hi(t),onFloor:!1})},e.prototype.setVisualVelocity=function(e,t,n){this.pruneVisualPhysics();var r=this._visualPhysics.get(e)?.body;if(!r||t===void 0&&n===void 0||t!==void 0&&!Number.isFinite(t)||n!==void 0&&!Number.isFinite(n))throw Error(`Scene '${this.Id}': unavailable visual body '${e}'.`);t!==void 0&&(r.vx=t),n!==void 0&&(r.vy=n)},e.prototype.jumpVisualObject=function(e,t){this.pruneVisualPhysics();var n=this._visualPhysics.get(e);if(!n||!Number.isFinite(t)||t<=0)throw Error(`Scene '${this.Id}': unavailable jump body '${e}'.`);return n.onFloor?(n.body.vy=-t,n.onFloor=!1,!0):!1},e.prototype.getVisualPhysics=function(e){this.pruneVisualPhysics();var t=this._visualPhysics.get(e);return t?{vx:t.body.vx,vy:t.body.vy,onFloor:t.onFloor}:void 0},e.prototype.pruneVisualPhysics=function(){for(var e=0,t=Array.from(this._visualPhysics);e<t.length;e++){var n=t[e],r=n[0],i=n[1];this._elements.has(r)&&this._elements.get(r)===i.element||this._visualPhysics.delete(r)}},e.prototype.pruneObjectVisualBehaviors=function(){for(var e=0,t=Array.from(this._objectVisualBehaviors);e<t.length;e++){for(var n=t[e],r=n[0],i=n[1],a=this._elements.has(r)?this._elements.get(r):null,o=0,s=Array.from(i);o<s.length;o++){var c=s[o],l=c[0],u=c[1];a!==u.element&&(u.runner.dispose(),i.delete(l))}i.size||this._objectVisualBehaviors.delete(r)}},e.prototype.activateVisualBehaviors=function(){if(!this._visualBehaviorsActive){this._visualBehaviorsActive=!0;for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.enter()}this.pruneObjectVisualBehaviors();for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.enter()}}},e.prototype.deactivateVisualBehaviors=function(){this._visualBehaviorsActive=!1;for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.leave()}for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.leave()}},e.prototype.tickVisualBehaviors=function(e){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(var t=0,n=Array.from(this._visualBehaviors.values());t<n.length;t++){var r=n[t];if(!this._visualBehaviorsActive)break;r.tick(e)}for(var i=0,a=Array.from(this._objectVisualBehaviors.values());i<a.length;i++)for(var o=a[i],s=0,c=Array.from(o.values());s<c.length;s++){var r=c[s].runner;if(!this._visualBehaviorsActive)return;r.tick(e)}}},e.prototype.captureVisualContacts=function(){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];if(!this._visualBehaviorsActive)break;n.captureContacts()}for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;if(!this._visualBehaviorsActive)return;n.captureContacts()}}},e.prototype.disposeVisualBehaviors=function(){this.deactivateVisualBehaviors();for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.dispose()}this._visualBehaviors.clear();for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.dispose()}this._objectVisualBehaviors.clear(),this._visualPhysics.clear()},Object.defineProperty(e.prototype,"Map",{get:function(){return this._map},enumerable:!1,configurable:!0}),e.prototype.setMap=function(e){this._map&&this._map!==e&&this._map.dispose(),this._map=e},Object.defineProperty(e.prototype,"Camera",{get:function(){return this._camera},enumerable:!1,configurable:!0}),e.prototype.setCamera=function(e){this._camera=e},e.prototype.pickMapSurface=function(e,t){if(!this._map)return null;var n=this._camera?.screenToWorld({x:e,y:t})??{x:e,y:t};return this._map.pickSurface(n.x,n.y)},e.prototype.registerObjectDefinition=function(e){if(e.schemaVersion!==1||this._objectDefinitions.has(e.id)||!e.footprint.length)throw Error(`Invalid or duplicate managed object definition '${e.id}'.`);this._objectDefinitions.set(e.id,K(K({},e),{footprint:e.footprint.map(function(e){return K({},e)})}))},e.prototype.getObjectDefinition=function(e){return this._objectDefinitions.get(e)},e.prototype.occupantsAt=function(e,t){for(var n=[],r=0,i=this._elements.All;r<i.length;r++){var a=i[r],o=a.Config.gridPlacement,s=this._objectDefinitions.get(a.Config.type??``);if(o&&s)for(var c=0,l=rc(o,s.footprint,o.quarterTurns);c<l.length;c++){var u=l[c];u.col===e&&u.row===t&&n.push({name:a.Config.name,solid:u.solid,interaction:u.interaction})}}return n},e.prototype.isCellTraversable=function(e,t,n){return!!this._map?.isWalkable(e,t)&&!this.occupantsAt(e,t).some(function(e){return e.solid&&e.name!==n})},e.prototype.tryMoveGridObject=function(e,t,n){var r=this,i=this._elements.get(e),a=i.Config.gridPlacement,o=this._objectDefinitions.get(i.Config.type??``);if(!this._map||!a||!o||!Number.isSafeInteger(t)||!Number.isSafeInteger(n))throw Error(`Grid movement needs a mapped, placed object and integer cell offset: ${e}`);var s={col:a.col+t,row:a.row+n,quarterTurns:a.quarterTurns};return!rc(s,o.footprint,s.quarterTurns).some(function(t){return!r.isCellTraversable(t.col,t.row,e)})&&(i.Config.gridPlacement=s,i.Config.pos=this._map.groundAnchor(s.col,s.row),!0)},e.prototype.canInteractGrid=function(e,t){if(!this._map)throw Error(`Grid interaction needs a mapped scene.`);var n=this._elements.get(e),r=this._elements.get(t),i=n.Config.gridPlacement,a=r.Config.gridPlacement,o=this._objectDefinitions.get(n.Config.type??``),s=this._objectDefinitions.get(r.Config.type??``);if(!i||!a||!o||!s)throw Error(`Grid interaction needs placed managed objects: ${e}, ${t}`);var c=rc(i,o.footprint,i.quarterTurns),l=rc(a,s.footprint,a.quarterTurns).filter(function(e){return e.interaction});return c.some(function(e){return l.some(function(t){return Math.abs(e.col-t.col)+Math.abs(e.row-t.row)<=1})})},e.prototype.onEnter=function(e){},e.prototype.onExit=function(e){},e.prototype.onUpdate=function(e,t){var n;this._elements.update(e,t),this.pruneVisualPhysics();for(var r=function(e,n){if(!i._elements.has(e)||i._elements.get(e)!==n.element)return i._visualPhysics.delete(e),`continue`;var r=i._elements.All.filter(function(e){return e!==n.element&&e.Config.collisions?.Active});n.onFloor=n.body.step(n.element,r,t,i._visualCollision).onFloor},i=this,a=0,o=Array.from(this._visualPhysics);a<o.length;a++){var s=o[a];r(s[0],s[1])}(n=this._camera)==null||n.update(t)},e.prototype.onDraw=function(e,t){this._camera&&e.Viewport.beginCamera(this._camera);try{this.drawWorld(e,t)}finally{this._camera&&e.Viewport.endCamera()}},e.prototype.drawWorld=function(e,t){var n;if(this._map?.IsElevated){for(var r=this._map,i=[],a=function(t){for(var n=function(n){i.push({y:r.groundAnchor(n,t).y,rank:0,id:`${t.toString().padStart(8,`0`)}:${n.toString().padStart(8,`0`)}`,draw:function(){return r.drawGroundCell(n,t,e.Viewport,e.Sprites)}})},a=0;a<r.Columns;a++)n(a)},o=0;o<r.Rows;o++)a(o);for(var s=function(n){i.push({y:n.Config.gridPlacement?r.groundAnchor(n.Config.gridPlacement.col,n.Config.gridPlacement.row).y:n.Config.pos?.y??0,rank:1+(n.Config.zIndex??0),id:n.Config.name,draw:function(){return n.onDraw(e,t)}})},c=0,l=this._elements.All;c<l.length;c++)s(l[c]);i.sort(function(e,t){return e.y-t.y||e.rank-t.rank||e.id.localeCompare(t.id)});for(var u=0,d=i;u<d.length;u++)d[u].draw();r.drawForeground(e.Viewport,e.Sprites)}else(n=this._map)==null||n.draw(e.Viewport,e.Sprites),this._config.depthSort?this._elements.redrawSorted(e,t):this._elements.redraw(e,t)},e}(),oc={0:function(e){return{version:1,id:e.id??`untitled`,depthSort:!!e.depthSort,metadata:e.metadata,elements:Array.isArray(e.elements)?e.elements.map(function(e){return{name:e.name??`Unnamed Element`,type:e.type??`default`,parent:e.parent,sprite:e.sprite,pos:{x:e.pos?.x??0,y:e.pos?.y??0},size:{width:e.size?.width??10,height:e.size?.height??10,scale:e.size?.scale??1},zIndex:e.zIndex??0,state:e.state??{}}}):[]}},1:function(e){return K(K({},e),{version:2})}};(function(){function e(){}return e.populate=function(t,n,r){if(!n||![1,2].includes(n.version))throw Error(`Scene '${t.Id}': authored data must use SceneSerializer v1 or v2.`);var i=e.migrate(n);if(i.id!==t.Id||!Array.isArray(i.elements))throw Error(`Scene '${t.Id}': authored data must have matching id and elements.`);for(var a=new Set(t.Elements.All.map(function(e){return e.Config.name})),o=new Map,s=0,c=t.Elements.All;s<c.length;s++){var l=c[s];o.set(l.Config.name,l.Config.parent)}for(var u=function(e){if(!e||typeof e.name!=`string`||!e.name||typeof e.type!=`string`||!e.type)throw Error(`Scene '${t.Id}': element requires a name and prefab type.`);if(a.has(e.name))throw Error(`Scene '${t.Id}': duplicate element '${e.name}'.`);if(!r.has(e.type))throw Error(`Scene '${t.Id}': prefab '${e.type}' is not registered for '${e.name}'.`);if(e.behaviorIds!==void 0&&(!Array.isArray(e.behaviorIds)||e.behaviorIds.some(function(e){return typeof e!=`string`||!/^[a-z][a-z0-9-]*$/.test(e)})||new Set(e.behaviorIds).size!==e.behaviorIds.length))throw Error(`Scene '${t.Id}': invalid behavior IDs for '${e.name}'.`);if(e.visualPhysics!==void 0&&(!e.visualPhysics||typeof e.visualPhysics!=`object`||Array.isArray(e.visualPhysics)||Object.entries(e.visualPhysics).some(function(e){var t=e[0],n=e[1];return![`vx`,`vy`,`gravityX`,`gravityY`,`frictionX`,`frictionY`,`bounce`,`maxSpeedX`,`maxSpeedY`,`solidMask`].includes(t)||typeof n!=`number`||!Number.isFinite(n)})||[`frictionX`,`frictionY`,`maxSpeedX`,`maxSpeedY`].some(function(t){return e.visualPhysics?.[t]!==void 0&&e.visualPhysics[t]<0})||e.visualPhysics.bounce!==void 0&&(e.visualPhysics.bounce<0||e.visualPhysics.bounce>1)||e.visualPhysics.solidMask!==void 0&&(!Number.isSafeInteger(e.visualPhysics.solidMask)||e.visualPhysics.solidMask<0||e.visualPhysics.solidMask>0xffffffff)))throw Error(`Scene '${t.Id}': invalid visual physics for '${e.name}'.`);if(!e.pos||!Number.isFinite(e.pos.x)||!Number.isFinite(e.pos.y)||!e.size||!Number.isFinite(e.size.width)||!Number.isFinite(e.size.height)||!Number.isFinite(e.size.scale))throw Error(`Scene '${t.Id}': invalid transform for '${e.name}'.`);if(e.spriteScale!==void 0&&(!Number.isFinite(e.spriteScale)||e.spriteScale<=0))throw Error(`Scene '${t.Id}': invalid sprite scale for '${e.name}'.`);if(e.gridPlacement!==void 0){var n=e.gridPlacement,i=t.getObjectDefinition(e.type);if(!t.Map||!Number.isSafeInteger(n?.col)||!Number.isSafeInteger(n?.row)||![0,1,2,3].includes(n?.quarterTurns)||n.col<0||n.row<0||n.col>=t.Map.Columns||n.row>=t.Map.Rows||(e.rotation??0)!==0||!i)throw Error(`Scene '${t.Id}': invalid grid placement for '${e.name}'.`);if(rc(n,i.footprint,n.quarterTurns).some(function(e){return e.col<0||e.row<0||e.col>=t.Map.Columns||e.row>=t.Map.Rows}))throw Error(`Scene '${t.Id}': footprint for '${e.name}' extends outside the map.`)}a.add(e.name),o.set(e.name,e.parent)},d=0,f=i.elements;d<f.length;d++)u(f[d]);for(var p=0,m=Array.from(a);p<m.length;p++)for(var h=m[p],g=new Set,_=h;_;){if(!a.has(_))throw Error(`Scene '${t.Id}': missing parent '${_}' for '${h}'.`);if(g.has(_))throw Error(`Scene '${t.Id}': cyclic parent chain at '${_}'.`);g.add(_),_=o.get(_)}var v=i.elements.map(function(e){return r.create(e.type,t.Logger,{name:e.name,type:e.type,parent:e.parent,behaviorIds:e.behaviorIds?si([],e.behaviorIds,!0):void 0,visualPhysics:e.visualPhysics?K({},e.visualPhysics):void 0,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement?t.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):K({},e.pos),gridPlacement:e.gridPlacement?K({},e.gridPlacement):void 0,size:K({},e.size),rotation:e.rotation,flipX:e.flipX,flipY:e.flipY,alpha:e.alpha,zIndex:e.zIndex},e.state??{})});v.forEach(function(e,n){var r=i.elements[n];if(!(e instanceof ss)||e.Config.name!==r.name||e.Config.type!==r.type||e.Config.parent!==r.parent)throw Error(`Scene '${t.Id}': prefab '${r.type}' returned an incompatible element for '${r.name}'.`)});var y=[];try{for(var b=0,x=v;b<x.length;b++){var l=x[b];t.Elements.add(l),y.push(l.Config.name)}t.Config.depthSort=i.depthSort??t.Config.depthSort,t.Config.metadata=i.metadata??t.Config.metadata}catch(e){for(var S=0,C=y.reverse();S<C.length;S++){var w=C[S];t.Elements.remove(w)}throw e}},e.serialize=function(e){return K(K({version:2,id:e.Id,depthSort:!!e.Config.depthSort},e.Config.metadata?{metadata:e.Config.metadata}:{}),{elements:e.Elements.All.map(function(e){return K(K(K(K(K(K(K(K(K(K(K(K(K({name:e.Config.name,type:e.Config.type??`default`},e.Config.parent?{parent:e.Config.parent}:{}),e.Config.behaviorIds?.length?{behaviorIds:si([],e.Config.behaviorIds,!0)}:{}),e.Config.visualPhysics?{visualPhysics:K({},e.Config.visualPhysics)}:{}),e.Config.sprite?{sprite:e.Config.sprite}:{}),e.Config.spriteScale!==void 0&&e.Config.spriteScale!==1?{spriteScale:e.Config.spriteScale}:{}),{pos:{x:e.Config.pos?.x??0,y:e.Config.pos?.y??0},size:{width:e.Config.size?.width??10,height:e.Config.size?.height??10,scale:e.Config.size?.scale??1}}),e.Config.rotation!==void 0&&e.Config.rotation!==0?{rotation:e.Config.rotation}:{}),e.Config.flipX?{flipX:!0}:{}),e.Config.flipY?{flipY:!0}:{}),e.Config.alpha!==void 0&&e.Config.alpha!==1?{alpha:e.Config.alpha}:{}),{zIndex:e.Config.zIndex??0}),e.Config.gridPlacement?{gridPlacement:K({},e.Config.gridPlacement)}:{}),{state:K({},e.State)})})})},e.migrate=function(e,t){t===void 0&&(t={});for(var n=K(K({},oc),t),r=K({},e),i=typeof r.version==`number`?r.version:0;i<2;){var a=n[i];if(!a)throw Error(`No scene migration found for version ${i}.`);r=a(r),i=typeof r.version==`number`?r.version:i+1}if(i>2)throw Error(`Unsupported scene schema version ${i}.`);return r},e.deserialize=function(t,n,r,i){i===void 0&&(i={});for(var a=e.migrate(t,i),o=new ac(n,{id:a.id,depthSort:a.depthSort,metadata:a.metadata}),s=0,c=a.elements;s<c.length;s++){var l=c[s],u=K(K(K(K(K({name:l.name,type:l.type,parent:l.parent,sprite:l.sprite,spriteScale:l.spriteScale,pos:l.gridPlacement&&o.Map?o.Map.groundAnchor(l.gridPlacement.col,l.gridPlacement.row):{x:l.pos.x,y:l.pos.y},gridPlacement:l.gridPlacement?K({},l.gridPlacement):void 0,size:{width:l.size.width,height:l.size.height,scale:l.size.scale}},l.rotation===void 0?{}:{rotation:l.rotation}),l.flipX===void 0?{}:{flipX:l.flipX}),l.flipY===void 0?{}:{flipY:l.flipY}),l.alpha===void 0?{}:{alpha:l.alpha}),{zIndex:l.zIndex}),d=r.create(l.type,n,u,l.state??{});o.Elements.add(d)}return o},e})();var sc=function(){function e(e){this._layers=new Map,this._dirtyChunks=new Set,this._chunkCache=new Map,this._config={columns:e.columns,rows:e.rows,tileWidth:e.tileWidth,tileHeight:e.tileHeight,orientation:e.orientation??`orthogonal`,chunkSize:Math.max(1,e.chunkSize??16),tilePalette:K({},e.tilePalette??{}),origin:{x:e.origin?.x??0,y:e.origin?.y??0}}}return Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),e.prototype.addLayer=function(e){if(this._layers.has(e.name))throw Error(`Tile layer '${e.name}' already exists.`);var t=this._config.columns*this._config.rows;if(e.data.length!==t)throw Error(`Tile layer '${e.name}' expected ${t} cells, got ${e.data.length}.`);this._layers.set(e.name,K(K({visible:!0,alpha:1},e),{data:si([],e.data,!0)})),this.invalidateAllChunks()},e.prototype.setTile=function(e,t,n,r){var i=this._layers.get(e);if(!i)throw Error(`Tile layer '${e}' does not exist.`);if(t<0||t>=this._config.columns||n<0||n>=this._config.rows)throw RangeError(`Tile coordinate (${t}, ${n}) is out of bounds.`);i.data[n*this._config.columns+t]=r;var a=Math.floor(t/this._config.chunkSize),o=Math.floor(n/this._config.chunkSize);this._dirtyChunks.add(`${e}:${a}:${o}`)},e.prototype.getTile=function(e,t,n){var r=this._layers.get(e);if(!r)throw Error(`Tile layer '${e}' does not exist.`);return t<0||t>=this._config.columns||n<0||n>=this._config.rows?null:r.data[n*this._config.columns+t]??null},e.prototype.tileToWorld=function(e,t){if(this._config.orientation===`isometric`){var n=aa(e,t,0,{tileWidth:this._config.tileWidth,tileHeight:this._config.tileHeight});return{x:n.x+this._config.origin.x,y:n.y+this._config.origin.y}}return{x:this._config.origin.x+e*this._config.tileWidth,y:this._config.origin.y+t*this._config.tileHeight}},e.prototype.worldToTile=function(e,t){if(this._config.orientation===`isometric`){var n=function(e,t,n){n===void 0&&(n={tileWidth:64,tileHeight:32});var r=n.tileWidth/2,i=n.tileHeight/2;return{x:(e/r+t/i)/2,y:(t/i-e/r)/2}}(e-this._config.origin.x,t-this._config.origin.y,{tileWidth:this._config.tileWidth,tileHeight:this._config.tileHeight});return{x:Math.floor(n.x),y:Math.floor(n.y)}}return{x:Math.floor((e-this._config.origin.x)/this._config.tileWidth),y:Math.floor((t-this._config.origin.y)/this._config.tileHeight)}},e.prototype.invalidateAllChunks=function(){this._chunkCache.clear(),this._dirtyChunks.clear()},e.prototype.draw=function(e,t,n){for(var r=e.Canvas2DContext,i=Array.from(this._layers.values()),a=0;a<i.length;a+=1){var o=i[a];if(o.visible!==!1){var s=r.globalAlpha;r.globalAlpha=o.alpha??1,!e.NativeSurface&&this._config.orientation===`orthogonal`&&typeof document<`u`?this.drawOrthogonalChunked(r,o,t,n):this.drawDirect(r,o,t,n),r.globalAlpha=s}}},e.prototype.drawTileToContext=function(e,t,n,r,i){if(t===null||t===0||t===``)return!0;var a=this._config.tilePalette[String(t)]??String(t);if(i.hasSprite(a)){var o=i.getSprite(a),s=i.getSource(o.source);if(s){var c=o.spriteCoordinates,l=c.x,u=c.y,d=c.width,f=c.height,p=o.scale??1;return e.drawImage(s,l,u,d,f,n+o.renderOffset.x,r+o.renderOffset.y,d*p,f*p),!0}return!1}var m=i.getSource(a);return m?(e.drawImage(m,n,r,this._config.tileWidth,this._config.tileHeight),!0):!1},e.prototype.drawDirect=function(e,t,n,r){for(var i=0;i<this._config.rows;i+=1)for(var a=0;a<this._config.columns;a+=1){var o=t.data[i*this._config.columns+a];if(o!==null&&o!==0&&o!==``){var s=this.tileToWorld(a,i),c=this._config.orientation===`isometric`?s.x-this._config.tileWidth/2:s.x;(!r||r.isVisible({x:c,y:s.y,width:this._config.tileWidth,height:this._config.tileHeight}))&&this.drawTileToContext(e,o,c,s.y,n)}}},e.prototype.drawOrthogonalChunked=function(e,t,n,r){for(var i=this._config.chunkSize,a=Math.ceil(this._config.columns/i),o=Math.ceil(this._config.rows/i),s=i*this._config.tileWidth,c=i*this._config.tileHeight,l=0;l<o;l+=1)for(var u=0;u<a;u+=1){var d=this._config.origin.x+u*s,f=this._config.origin.y+l*c;if(!r||r.isVisible({x:d,y:f,width:s,height:c})){var p=`${t.name}:${u}:${l}`,m=this._chunkCache.get(p);if(!m||this._dirtyChunks.has(p)){m??=document.createElement(`canvas`),m.width=s,m.height=c;var h=m.getContext(`2d`),g=!0;if(h){h.clearRect(0,0,s,c);for(var _=u*i,v=l*i,y=Math.min(this._config.columns,_+i),b=Math.min(this._config.rows,v+i),x=v;x<b;x+=1)for(var S=_;S<y;S+=1){var C=t.data[x*this._config.columns+S];this.drawTileToContext(h,C,(S-_)*this._config.tileWidth,(x-v)*this._config.tileHeight,n)||(g=!1)}}g&&(this._chunkCache.set(p,m),this._dirtyChunks.delete(p))}e.drawImage(m,d,f)}}},e.prototype.isWalkable=function(e,t,n,r){r===void 0&&(r=[1]);var i=this.getTile(e,t,n);return i===null||i===0||i===``||!r.includes(i)},e.fromTiled=function(t,n){n===void 0&&(n={});var r=Number(t.width??0),i=Number(t.height??0),a=Number(t.tilewidth??32),o=Number(t.tileheight??32);if(r<=0||i<=0||a<=0||o<=0)throw Error(`Invalid Tiled JSON: positive width, height, tilewidth, and tileheight are required.`);for(var s=new e({columns:r,rows:i,tileWidth:a,tileHeight:o,orientation:t.orientation===`isometric`?`isometric`:`orthogonal`,tilePalette:n}),c=Array.isArray(t.layers)?t.layers:[],l=0;l<c.length;l+=1){var u=c[l];u?.type===`tilelayer`&&Array.isArray(u.data)&&s.addLayer({name:String(u.name??`layer_${l}`),data:u.data.map(function(e){return typeof e==`number`?e:0}),visible:u.visible!==!1,alpha:typeof u.opacity==`number`?u.opacity:1})}return s},e.fromLDtk=function(t,n){n===void 0&&(n={});for(var r=si([],Array.isArray(t.layerInstances)?t.layerInstances:[],!0).reverse(),i=r.find(function(e){return e?.__cWid>0&&e?.__cHei>0&&e?.__gridSize>0}),a=Number(i?.__gridSize??16),o=Number(i?.__cWid??Math.max(1,Math.floor(Number(t.pxWid??a)/a))),s=Number(i?.__cHei??Math.max(1,Math.floor(Number(t.pxHei??a)/a))),c=new e({columns:o,rows:s,tileWidth:a,tileHeight:a,orientation:`orthogonal`,tilePalette:n}),l=0;l<r.length;l+=1){var u=r[l];if(u){var d=Number(u.__cWid??o),f=Number(u.__cHei??s),p=Number(u.__gridSize??a),m=Array(o*s).fill(0);if(Array.isArray(u.gridTiles)&&u.gridTiles.length>0)for(var h=0;h<u.gridTiles.length;h+=1){var g=u.gridTiles[h];if(Array.isArray(g?.px)){var _=Math.floor(g.px[0]/p),v=Math.floor(g.px[1]/p);_>=0&&_<o&&v>=0&&v<s&&(m[v*o+_]=typeof g.t==`number`?g.t+1:1)}}else if(Array.isArray(u.intGridCsv)&&u.intGridCsv.length>0)for(var y=0;y<Math.min(s,f);y+=1)for(var b=0;b<Math.min(o,d);b+=1)m[y*o+b]=Number(u.intGridCsv[y*d+b]??0);else continue;c.addLayer({name:String(u.__identifier??`layer_${l}`),data:m,visible:u.visible!==!1,alpha:typeof u.opacity==`number`?u.opacity:1})}}return c},e}();(function(){function e(e){if(this.definitions=new Map,![1,2].includes(e.schemaVersion)||!Number.isInteger(e.columns)||e.columns<=0||!Number.isInteger(e.rows)||e.rows<=0||!Number.isFinite(e.origin?.x)||!Number.isFinite(e.origin?.y))throw Error(`Invalid managed map '${e.id}'.`);e.schemaVersion===2&&ps(e),this.Id=e.id,this.elevated=e.schemaVersion===2?K(K({},e),{elevationSteps:si([],e.elevationSteps,!0)}):null,this.layers=e.layers.map(function(e){return K(K({},e),{data:si([],e.data,!0)})});for(var t=Object.create(null),n=0,r=e.palette;n<r.length;n++){var i=r[n];if(this.definitions.has(i.id))throw Error(`Map '${e.id}' has duplicate tile '${i.id}'.`);this.definitions.set(i.id,K({},i)),t[i.id]=i.sprite}this.TileMap=new sc({columns:e.columns,rows:e.rows,tileWidth:e.tileWidth,tileHeight:e.tileHeight,orientation:e.orientation,origin:e.origin,tilePalette:t});for(var a=0,o=this.layers;a<o.length;a++){var s=o[a];this.TileMap.addLayer({name:s.id,data:s.data,visible:s.visible,alpha:s.alpha})}}return e.prototype.tileToWorld=function(e,t){return this.elevated?hs(this.elevated,e,t):this.TileMap.tileToWorld(e,t)},e.prototype.worldToTile=function(e,t){var n=this.elevated?ec(this.elevated,e,t):null;return n?{x:n.col,y:n.row}:this.TileMap.worldToTile(e,t)},e.prototype.pickTopCell=function(e,t){return this.elevated?ec(this.elevated,e,t):null},e.prototype.pickSurface=function(e,t){return this.elevated?tc(this.elevated,e,t):null},e.prototype.groundAnchor=function(e,t){if(this.elevated)return gs(this.elevated,e,t);var n=this.TileMap.tileToWorld(e,t);return{x:n.x+(this.TileMap.Config.orientation===`orthogonal`?this.TileMap.Config.tileWidth/2:0),y:n.y+this.TileMap.Config.tileHeight/2}},Object.defineProperty(e.prototype,"IsElevated",{get:function(){return this.elevated!==null},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Columns",{get:function(){return this.TileMap.Config.columns},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Rows",{get:function(){return this.TileMap.Config.rows},enumerable:!1,configurable:!0}),e.prototype.getTile=function(e,t,n){var r=this.TileMap.getTile(e,t,n);return typeof r==`string`?r:null},e.prototype.isWalkable=function(e,t){var n=this;return!Number.isInteger(e)||!Number.isInteger(t)||e<0||t<0||e>=this.TileMap.Config.columns||t>=this.TileMap.Config.rows?!1:!this.layers.some(function(r){return r.collisionEnabled&&n.definitions.get(n.getTile(r.id,e,t)??``)?.solid===!0})},e.prototype.draw=function(e,t,n){if(!this.elevated)this.TileMap.draw(e,t,n);else{for(var r=0;r<this.Rows;r++)for(var i=0;i<this.Columns;i++)this.drawGroundCell(i,r,e,t);this.drawForeground(e,t)}},e.prototype.drawGroundCell=function(e,t,n,r){if(this.elevated){var i=hs(this.elevated,e,t),a=n.Canvas2DContext,o=this.elevated,s=o.tileWidth,c=o.tileHeight,l=o.orientation,u=i.x-(l===`isometric`?s/2:0);this.drawFaces(e,t,n,r);for(var d=0,f=this.layers;d<f.length;d++){var p=f[d];if(p.visible&&p.pass!==`foreground`){var m=this.definitions.get(p.data[t*this.Columns+e]??``);if(m){var h=a.globalAlpha;a.globalAlpha*=p.alpha,this.drawSprite(m.sprite,u,i.y,s,c,a,r),a.globalAlpha=h}}}}},e.prototype.drawForeground=function(e,t){if(this.elevated)for(var n=e.Canvas2DContext,r=0,i=this.layers;r<i.length;r++){var a=i[r];if(a.visible&&a.pass===`foreground`){var o=n.globalAlpha;n.globalAlpha*=a.alpha;for(var s=0;s<this.Rows;s++)for(var c=0;c<this.Columns;c++){var l=this.definitions.get(a.data[s*this.Columns+c]??``);if(l){var u=hs(this.elevated,c,s);this.drawSprite(l.sprite,u.x-(this.elevated.orientation===`isometric`?this.elevated.tileWidth/2:0),u.y,this.elevated.tileWidth,this.elevated.tileHeight,n,t)}}n.globalAlpha=o}}},e.prototype.drawFaces=function(e,t,n,r){var i=this.elevated;if(i&&i.orientation===`isometric`&&i.cliffFaceFrames)for(var a=hs(i,e,t),o=i.elevationSteps[t*i.columns+e],s=n.Canvas2DContext,c=0,l=[[`west`,e-1,t],[`east`,e,t+1]];c<l.length;c++){var u=l[c],d=u[0],f=u[1],p=u[2],m=i.cliffFaceFrames[d];if(m){var h=(o-(f<0||p>=i.rows?0:i.elevationSteps[p*i.columns+f]))*i.elevationStepPixels;if(!(h<=0)){var g=d===`west`?a.x-i.tileWidth/2:a.x,_=d===`west`?a.y+i.tileHeight/2:a.y+i.tileHeight,v=d===`west`?a.y+i.tileHeight:a.y+i.tileHeight/2;s.save(),s.beginPath(),s.moveTo(g,_),s.lineTo(g+i.tileWidth/2,v),s.lineTo(g+i.tileWidth/2,v+h),s.lineTo(g,_+h),s.closePath(),s.clip(),this.drawSprite(m,g,Math.min(_,v),i.tileWidth/2,i.tileHeight/2+h,s,r),s.restore()}}}},e.prototype.drawSprite=function(e,t,n,r,i,a,o){if(o.hasSprite(e)){var s=o.getSprite(e),c=o.getSource(s.source);if(!c)return;var l=s.spriteCoordinates,u=l.x,d=l.y,f=l.width,p=l.height;a.drawImage(c,u,d,f,p,t+s.renderOffset.x,n+s.renderOffset.y,f*(s.scale??1),p*(s.scale??1))}else{var m=o.getSource(e);m&&a.drawImage(m,t,n,r,i)}},e.prototype.dispose=function(){this.TileMap.invalidateAllChunks()},e})();var cc=new WeakMap;function lc(e,t,n){var r=cc.get(e);r||(r={roots:[],original:new Map},cc.set(e,r)),n?r.roots.push(t):r.roots=r.roots.filter(function(e){return e!==t});for(var i=0,a=Array.from(e.children);i<a.length;i++){var o=a[i];r.original.has(o)||r.original.set(o,o.inert),o.inert=r.roots.length?o!==r.roots[r.roots.length-1]:r.original.get(o)}r.roots.length||cc.delete(e)}function uc(e,t,n,r){var i=r.ownerDocument,a=i.createElement(`section`);a.setAttribute(`aria-label`,t.id),t.modal&&(a.setAttribute(`role`,`dialog`),a.setAttribute(`aria-modal`,`true`));for(var o=new Map,s=i.activeElement instanceof(i.defaultView?.HTMLElement??HTMLElement)?i.activeElement:null,c=new Set(t.nodes.filter(function(e){return e.type===`scroll`}).flatMap(function(e){return e.children??[]})),l=function(r){var a=t.nodes.find(function(e){return e.id===r}),s=n.nodes.get(r),c;if(s instanceof so){var u=i.createElement(`button`);u.type=`button`,u.addEventListener(`click`,function(){var e;s.enabled&&s.visible&&((e=s.onClick)==null||e.call(s))}),c=u}else if(s instanceof mo){var d=i.createElement(`input`);d.type=`checkbox`,d.addEventListener(`change`,function(){s.enabled&&s.visible&&d.checked!==s.checked&&s.onClick()}),c=d}else if(s instanceof po){var f=i.createElement(`input`);f.type=`range`,f.addEventListener(`input`,function(){s.enabled&&s.visible&&(s.Value=Number(f.value))}),c=f}else if(s instanceof ho){var p=i.createElement(`input`);p.type=`text`,p.addEventListener(`input`,function(){var e;s.enabled&&s.visible&&s.value!==p.value&&(s.value=p.value.slice(0,s.maxLength),(e=s.onChange)==null||e.call(s,s.value))}),c=p}else if(s instanceof co)c=i.createElement(`progress`);else if(s instanceof _o){var m=i.createElement(`div`);m.setAttribute(`role`,`group`);var h=i.createElement(`p`);h.dataset.dialogText=`true`,m.append(h);var g=i.createElement(`button`);g.type=`button`,g.textContent=`Continue`,g.addEventListener(`click`,function(){s.visible&&s.enabled&&s.skipOrAdvance()}),m.append(g),s.choices.forEach(function(e,t){var n=i.createElement(`button`);n.type=`button`,n.textContent=e.label,n.addEventListener(`click`,function(){s.visible&&s.enabled&&s.selectChoice(t)}),m.append(n)}),c=m}else if(s instanceof oo)c=i.createElement(`p`);else if(c=i.createElement(`div`),s instanceof go){c.setAttribute(`role`,`region`),c.tabIndex=0;for(var _=0,v=a.children??[];_<v.length;_++){var y=v[_];c.append(l(y))}}return o.set(r,c),c.dataset.maverickNode=r,a.focusOrder!==void 0&&(s instanceof so||s instanceof mo||s instanceof po||s instanceof ho||s instanceof go)&&(c.tabIndex=a.focusOrder+1),c.addEventListener(`focus`,function(){return e.UI.setFocus(s)}),c},u=0,d=t.nodes;u<d.length;u++){var f=d[u];c.has(f.id)||a.append(l(f.id))}r.append(a),t.modal?lc(r,a,!0):cc.has(r)&&(cc.get(r).original.set(a,a.inert),a.inert=!0);var p=function(e){if(t.modal&&e.key===`Tab`){var n=Array.from(a.querySelectorAll(`button:not([disabled]),input:not([disabled]),[tabindex]`)).filter(function(e){return e.tabIndex>=0&&!e.hidden&&!e.closest(`[hidden]`)});if(n.sort(function(e,t){return(e.tabIndex>0?e.tabIndex:2**53-1)-(t.tabIndex>0?t.tabIndex:2**53-1)}),!n.length)e.preventDefault();else{var r=n.indexOf(i.activeElement),o=r<0?e.shiftKey?n.length-1:0:(r+(e.shiftKey?-1:1)+n.length)%n.length;e.preventDefault(),n[o].focus()}}};a.addEventListener(`keydown`,p);var m=!1,h=function(){if(!m){for(var e=function(e){var t=n.nodes.get(e.id),r=o.get(e.id);r.hidden=!t.visible;var a=t.ariaLabel||(t instanceof so||t instanceof mo?t.label:t instanceof oo?t.text:``)||e.text||e.id;if(r.setAttribute(`aria-label`,a),(t instanceof so||t instanceof mo||t instanceof po||t instanceof ho)&&(r.disabled=!t.enabled),t instanceof so)r.textContent=t.label;else if(t instanceof oo)r.textContent=t.text;else if(t instanceof mo)r.checked=t.checked;else if(t instanceof po){var s=r;s.min=String(t.min),s.max=String(t.max),s.step=t.step?String(t.step):`any`,s.value=String(t.Value)}else if(t instanceof ho){var s=r;s.maxLength=t.maxLength,s.placeholder=t.placeholder,s.value!==t.value&&(s.value=t.value)}else if(t instanceof co){var c=r;c.max=1,c.value=t.Value}else if(t instanceof _o){var l=r.querySelector(`[data-dialog-text]`);l&&(l.textContent=[t.speaker,t.VisibleText].filter(Boolean).join(`: `));for(var u=r.querySelectorAll(`button`),d=function(){var e=u.length-1,n=i.createElement(`button`);n.type=`button`,n.addEventListener(`click`,function(){t.visible&&t.enabled&&t.selectChoice(e)}),r.append(n),u=r.querySelectorAll(`button`)};u.length<t.choices.length+1;)d();u.forEach(function(e,n){e.disabled=!t.enabled||n>0&&t.IsTyping,n===0?e.hidden=!t.IsTyping&&t.choices.length>0:(e.hidden=n>t.choices.length,t.choices[n-1]&&(e.textContent=t.choices[n-1].label))})}},r=0,s=t.nodes;r<s.length;r++)e(s[r]);if(a.contains(i.activeElement)){var c=t.nodes.find(function(e){return n.nodes.get(e.id)?.isFocused}),l=c&&o.get(c.id);l&&l!==i.activeElement&&l.tabIndex>=0&&!l.hidden&&l.focus()}}},g=function(){m||(m=!0,a.removeEventListener(`keydown`,p),a.remove(),t.modal&&lc(r,a,!1),t.modal&&s?.isConnected&&!s.closest(`[inert]`)&&s.focus())};try{h()}catch(e){throw g(),e}return{sync:h,dispose:g}}var dc=/^[a-z][a-z0-9-]*$/,fc=/^[a-z][a-z0-9.-]*$/,pc=new Set([`panel`,`label`,`button`,`progress`,`slider`,`checkbox`,`text-input`,`scroll`,`dialog`]),mc=new Set([`button`,`slider`,`checkbox`,`text-input`,`scroll`,`dialog`]);function hc(e){var t=e;if(!t||t.schemaVersion!==1||!dc.test(t.id)||!Array.isArray(t.nodes)||!t.nodes.length)throw Error(`Managed UI layout requires schema v1, a lowercase ID and at least one node.`);if(t.referenceSize!==void 0&&(!t.referenceSize||![t.referenceSize.width,t.referenceSize.height].every(Number.isFinite)||t.referenceSize.width<=0||t.referenceSize.height<=0))throw Error(`ui:${t.id}: invalid referenceSize`);if(t.modal!==void 0&&typeof t.modal!=`boolean`)throw Error(`ui:${t.id}: invalid modal flag`);for(var n=new Set,r=0,i=t.nodes;r<i.length;r++){var a=i[r],o=`ui:${t.id}:${String(a?.id)}`;if(!a||!dc.test(a.id)||n.has(a.id)||!pc.has(a.type))throw Error(`${o}: invalid or duplicate widget ID/type`);n.add(a.id);var s=a.bounds;if(!s||![s.x,s.y,s.width,s.height].every(Number.isFinite)||s.width<=0||s.height<=0)throw Error(`${o}: invalid bounds`);if(a.anchors!==void 0){var c=a.anchors;if(!t.referenceSize||!c||typeof c!=`object`||Array.isArray(c)||Object.keys(c).some(function(e){return![`horizontal`,`vertical`].includes(e)})||c.horizontal!==void 0&&![`left`,`center`,`right`,`stretch`].includes(c.horizontal)||c.vertical!==void 0&&![`top`,`center`,`bottom`,`stretch`].includes(c.vertical))throw Error(`${o}: invalid anchors or missing referenceSize`)}if(a.zIndex!==void 0&&!Number.isFinite(a.zIndex))throw Error(`${o}: invalid zIndex`);if(a.focusOrder!==void 0&&(!mc.has(a.type)||!Number.isSafeInteger(a.focusOrder)||a.focusOrder<0))throw Error(`${o}: focusOrder requires an interactive widget and a nonnegative integer`);if(a.visible!==void 0&&typeof a.visible!=`boolean`)throw Error(`${o}: invalid visible flag`);if(a.enabled!==void 0&&typeof a.enabled!=`boolean`)throw Error(`${o}: invalid enabled flag`);if(a.ariaLabel!==void 0&&typeof a.ariaLabel!=`string`)throw Error(`${o}: invalid accessibility label`);if(a.text!==void 0&&typeof a.text!=`string`)throw Error(`${o}: invalid text`);if(a.variableBinding!==void 0&&(a.type!==`label`||typeof a.variableBinding!=`string`||!/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(a.variableBinding)||a.text===void 0))throw Error(`${o}: variableBinding needs a label text prefix and behavior.variable ID`);if(a.textKey!==void 0&&(typeof a.textKey!=`string`||!fc.test(a.textKey)))throw Error(`${o}: invalid localization key`);if(a.text!==void 0&&a.textKey!==void 0)throw Error(`${o}: use text or textKey, not both`);if(a.fontId!==void 0&&(typeof a.fontId!=`string`||!dc.test(a.fontId)||![`label`,`button`,`dialog`].includes(a.type)))throw Error(`${o}: invalid font ID`);if(a.color!==void 0&&(typeof a.color!=`string`||!/^#[0-9a-fA-F]{6}$/.test(a.color)||![`panel`,`progress`].includes(a.type)))throw Error(`${o}: invalid color`);if([`button`,`slider`,`checkbox`,`text-input`].includes(a.type)&&(typeof a.command!=`string`||!dc.test(a.command)))throw Error(`${o}: interactive widget requires a command ID`);if(![`button`,`slider`,`checkbox`,`text-input`,`dialog`].includes(a.type)&&a.command!==void 0)throw Error(`${o}: command is not supported on ${a.type}`);if(a.type===`dialog`&&a.command!==void 0&&(typeof a.command!=`string`||!dc.test(a.command)))throw Error(`${o}: invalid dialog advance command`);if([`label`,`button`,`dialog`].includes(a.type)&&a.text===void 0&&a.textKey===void 0)throw Error(`${o}: text or textKey is required`);if(a.type===`slider`&&(a.min!==void 0&&!Number.isFinite(a.min)||a.max!==void 0&&!Number.isFinite(a.max)||a.step!==void 0&&(!Number.isFinite(a.step)||a.step<0)||a.value!==void 0&&(typeof a.value!=`number`||!Number.isFinite(a.value))||(a.min??0)>=(a.max??1)))throw Error(`${o}: invalid slider range`);if(a.type===`progress`&&a.value!==void 0&&(typeof a.value!=`number`||!Number.isFinite(a.value)||a.value<0||a.value>1))throw Error(`${o}: progress value must be 0..1`);if(a.type===`checkbox`&&a.checked!==void 0&&typeof a.checked!=`boolean`)throw Error(`${o}: invalid checked flag`);if(a.type===`text-input`&&(a.value!==void 0&&typeof a.value!=`string`||a.placeholder!==void 0&&typeof a.placeholder!=`string`||a.maxLength!==void 0&&(!Number.isInteger(a.maxLength)||a.maxLength<1||a.maxLength>1024)))throw Error(`${o}: invalid text input`);if(a.type===`scroll`&&(!Array.isArray(a.children)||a.children.length===0||a.children.some(function(e){return typeof e!=`string`||!dc.test(e)})||!Number.isFinite(a.contentHeight)||a.contentHeight<s.height))throw Error(`${o}: scroll needs child IDs and contentHeight at least its height`);if(a.type!==`scroll`&&(a.children!==void 0||a.contentHeight!==void 0))throw Error(`${o}: scroll fields require a scroll widget`);if(a.type===`dialog`&&(a.speaker!==void 0&&typeof a.speaker!=`string`||a.charsPerSecond!==void 0&&(!Number.isFinite(a.charsPerSecond)||a.charsPerSecond<=0)||!Array.isArray(a.choices)||a.choices.length>6||a.choices.some(function(e){return!e||typeof e.label!=`string`||!e.label.trim()||typeof e.command!=`string`||!dc.test(e.command)})||!a.choices.length&&!a.command))throw Error(`${o}: dialog needs valid choices or an advance command`);if(a.type!==`dialog`&&(a.speaker!==void 0||a.charsPerSecond!==void 0||a.choices!==void 0))throw Error(`${o}: dialog fields require a dialog widget`);if(a.nineSlice!==void 0&&(a.type!==`panel`||!a.nineSlice||typeof a.nineSlice.frame!=`string`||!/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(a.nineSlice.frame)||!Number.isSafeInteger(a.nineSlice.border)||a.nineSlice.border<1))throw Error(`${o}: invalid nine-slice frame or border`)}for(var l=new Set,u=0,d=t.nodes;u<d.length;u++){var a=d[u];if(a.type===`scroll`)for(var f=function(e){var n=t.nodes.find(function(t){return t.id===e});if(!n||n.type===`scroll`||e===a.id||l.has(e))throw Error(`ui:${t.id}:${a.id}: invalid or multiply owned scroll child ${e}`);l.add(e)},p=0,m=a.children;p<m.length;p++)f(m[p])}return t}function gc(e,t){if(!t||![t.width,t.height].every(Number.isFinite)||t.width<=0||t.height<=0)throw Error(`ui:${e.id}: invalid target viewport`);for(var n=new Map,r=0,i=e.nodes;r<i.length;r++){var a=i[r],o=K({},a.bounds);if(a.anchors){var s=t.width-e.referenceSize.width,c=t.height-e.referenceSize.height,l=a.anchors.horizontal??`left`,u=a.anchors.vertical??`top`;if(l===`center`&&(o.x+=s/2),l===`right`&&(o.x+=s),l===`stretch`&&(o.width+=s),u===`center`&&(o.y+=c/2),u===`bottom`&&(o.y+=c),u===`stretch`&&(o.height+=c),![o.x,o.y,o.width,o.height].every(Number.isFinite)||o.width<=0||o.height<=0)throw Error(`ui:${e.id}:${a.id}: anchors resolve to invalid or nonpositive bounds`)}n.set(a.id,o)}return n}function _c(e,t,n){var r=hc(t),i=gc(r,{width:e.Viewport.Config.width??360,height:e.Viewport.Config.height??270});if(!n||!n.commands||typeof n.commands!=`object`)throw Error(`ui:${r.id}: command bindings are required`);for(var a=new Map,o=0,s=r.nodes;o<s.length;o++){var c=s[o],l=`ui:${r.id}:${c.id}`,u=`${r.id}/${c.id}`;if(e.UI.has(u))throw Error(`${l}: widget ID already registered`);if(c.command&&typeof n.commands[c.command]!=`function`)throw Error(`${l}: missing command ${c.command}`);for(var d=0,f=c.choices??[];d<f.length;d++){var p=f[d];if(typeof n.commands[p.command]!=`function`)throw Error(`${l}: missing choice command ${p.command}`)}if(c.textKey&&typeof n.resolveText!=`function`)throw Error(`${l}: missing text resolver for ${c.textKey}`);if(c.fontId&&!e.Fonts.has(c.fontId))throw Error(`${l}: unknown font ${c.fontId}`);if(c.nineSlice){if(!e.Sprites.hasSprite(c.nineSlice.frame))throw Error(`${l}: unknown nine-slice frame ${c.nineSlice.frame}`);var m=e.Sprites.getSprite(c.nineSlice.frame).spriteCoordinates;if(c.nineSlice.border*2>=Math.min(m.width,m.height))throw Error(`${l}: nine-slice border exceeds frame center`)}}for(var h=function(e){return e.textKey?n.resolveText(e.textKey):e.text??``},g=function(t){var o={id:`${r.id}/${t.id}`,bounds:i.get(t.id),zIndex:t.zIndex,focusOrder:t.focusOrder,visible:t.visible,enabled:t.enabled,ariaLabel:t.ariaLabel},s=function(e){return n.commands[t.command](e,t.id)},c=t.fontId?e.Fonts.get(t.fontId):void 0,l=void 0;switch(t.type){case`panel`:if(!t.nineSlice)l=new ao(K(K({},o),{consumePointer:!1,backgroundColor:t.color}));else{var u=t.nineSlice;l=new(function(t){ii(n,t);function n(){return t!==null&&t.apply(this,arguments)||this}return n.prototype.draw=function(n){if(this.visible){var r=e.Sprites.getSprite(u.frame),i=e.Sprites.getSource(r.source);i?fo(n.Canvas2DContext,{image:i,border:u.border,source:r.spriteCoordinates},this.bounds):t.prototype.draw.call(this,n)}},n}(ao))(K(K({},o),{consumePointer:!1,backgroundColor:t.color}))}break;case`label`:l=new oo(K(K({},o),{text:h(t),font:c}));break;case`button`:l=new so(K(K({},o),{label:h(t),font:c,onClick:function(){return s(void 0)}}));break;case`progress`:l=new co(K(K({},o),{value:t.value,fillColor:t.color}));break;case`slider`:l=new po(K(K({},o),{min:t.min,max:t.max,step:t.step,value:t.value,onChange:s}));break;case`checkbox`:l=new mo(K(K({},o),{label:h(t),checked:t.checked,onChange:s}));break;case`text-input`:l=new ho(K(K({},o),{value:t.value,placeholder:t.placeholder,maxLength:t.maxLength,onChange:s}));break;case`scroll`:l=new go(K(K({},o),{consumePointer:!0,contentHeight:t.contentHeight}));break;case`dialog`:var d=new _o(K(K({},o),{charsPerSecond:t.charsPerSecond,font:c,onAdvance:t.command?function(){return s(void 0)}:void 0}));d.show(h(t),t.speaker??``,t.choices.map(function(e){return{label:e.label,onSelect:function(){return n.commands[e.command](void 0,t.id)}}})),l=d}a.set(t.id,l)},_=0,v=r.nodes;_<v.length;_++){var c=v[_];g(c)}for(var y=new Set(r.nodes.filter(function(e){return e.type===`scroll`}).flatMap(function(e){return e.children??[]})),b=function(e){if(e.type===`scroll`){for(var t=a.get(e.id),n=e.children.map(function(e){return a.get(e)}),r=0,i=n;r<i.length;r++){var o=i[r];t.addChild(o)}var s=null,c=0,l=!1,u=-1,d=n.filter(function(e){return e.consumePointer&&e.enabled&&e.visible}),f=function(e,r){return n.slice().reverse().find(function(n){return n.visible&&n.enabled&&n.containsPoint(e,r+t.ScrollY)})??null};t.onPointerDown=function(e,n){var r;c=n,l=!1,s=f(e,n),(r=s?.onPointerDown)==null||r.call(s,e,n+t.ScrollY)},t.onPointerMove=function(e,n){var r,i;t.isPressed?(Math.abs(n-c)>2&&(l=!0),l&&t.scrollBy(c-n),c=n):(i=(r=f(e,n))?.onPointerMove)==null||i.call(r,e,n+t.ScrollY)},t.onPointerUp=function(e,n){var r,i,a=f(e,n);!l&&a&&a===s&&((r=a.onPointerUp)==null||r.call(a,e,n+t.ScrollY),(i=a.onClick)==null||i.call(a)),s=null,l=!1},t.onKeyDown=function(e){var n;if(e===`PageDown`||e===`PageUp`)return t.scrollBy((e===`PageDown`?1:-1)*t.bounds.height*.8),!0;if((e===`ArrowDown`||e===`ArrowUp`)&&d.length){u=(u+(e===`ArrowDown`?1:-1)+d.length)%d.length;var r=d[u];return r.bounds.y<t.bounds.y+t.ScrollY&&t.scrollTo(r.bounds.y-t.bounds.y),r.bounds.y+r.bounds.height>t.bounds.y+t.ScrollY+t.bounds.height&&t.scrollTo(r.bounds.y+r.bounds.height-t.bounds.y-t.bounds.height),!0}if((e===`Enter`||e===` `)&&u>=0){var r=d[u];return r.onKeyDown?.call(r,e)||(n=r.onClick)==null||n.call(r),!0}return!1}}},x=0,S=r.nodes;x<S.length;x++){var c=S[x];b(c)}var C=[];try{for(var w=0,T=Array.from(a);w<T.length;w++){var E=T[w],u=E[0],D=E[1];y.has(u)||(e.UI.add(D),C.push(D.id))}}catch(t){for(var O=0,k=C.reverse();O<k.length;O++){var u=k[O];e.UI.remove(u)}throw t}var A=r.modal?e.UI.pushModal(C.map(function(t){return e.UI.get(t)})):void 0,j;try{n.accessibilityHost&&(j=uc(e,r,{nodes:a},n.accessibilityHost))}catch(t){A?.();for(var M=0,ee=C.reverse();M<ee.length;M++){var u=ee[M];e.UI.remove(u)}throw t}var te=!1,N=function(e){var t=gc(r,e);return function(){for(var e=0,n=Array.from(a);e<n.length;e++){var r=n[e],i=r[0],o=r[1];o.bounds=t.get(i)}for(var s=0,c=Array.from(a.values());s<c.length;s++){var o=c[s];o instanceof go&&o.scrollTo(o.ScrollY)}j?.sync()}},ne=e.Viewport.onResize(N);return{nodes:a,reflow:function(e){if(te)throw Error(`ui:${r.id}: cannot reflow a disposed layout`);N(e)()},update:function(e){for(var t=0,n=Array.from(a.values());t<n.length;t++){var r=n[t];r instanceof _o&&r.update(e)}j?.sync()},dispose:function(){if(!te){te=!0,ne(),j?.dispose(),A?.();for(var t=0,n=Array.from(a);t<n.length;t++){var r=n[t],i=r[0],o=r[1];!y.has(i)&&e.UI.has(o.id)&&e.UI.get(o.id)===o&&e.UI.remove(o.id)}}}}}var el=/^[a-z][a-z0-9-]*$/,tl=128,nl=512;function q(e){throw Error(`Visual behavior: ${e}`)}function rl(e){return typeof e==`string`?`string`:typeof e==`boolean`?`boolean`:typeof e==`number`&&Number.isFinite(e)?`number`:null}function J(e,t){typeof e==`string`&&el.test(e)||q(`${t} must be a stable lowercase ID`)}function il(e,t,n){rl(t)!==e.type&&q(`${n} must be ${e.type}`)}function al(e,t){t===void 0&&(t={}),e&&e.schemaVersion===1||q(`unsupported program schema`),J(e.id,`Program ID`),Array.isArray(e.variables)&&Array.isArray(e.rules)||q(`${e.id}: variables and rules must be arrays`);var n=new Map;if(e.requiredExtensions!==void 0){Array.isArray(e.requiredExtensions)||q(`${e.id}: requiredExtensions must be an array`);for(var r=0,i=e.requiredExtensions;r<i.length;r++){var a=i[r];J(a?.id,`${e.id} extension ID`),(n.has(a.id)||!a.parameters||typeof a.parameters!=`object`||Array.isArray(a.parameters))&&q(`${e.id}: invalid extension declaration ${String(a?.id)}`);for(var o=0,s=Object.entries(a.parameters);o<s.length;o++){var c=s[o],l=c[0],u=c[1];J(l,`${e.id}/${a.id} parameter ID`),[`string`,`number`,`boolean`].includes(u)||q(`${e.id}/${a.id}: invalid parameter type ${l}`)}n.set(a.id,a.parameters);var d=t[a.id];d&&typeof d.run==`function`&&JSON.stringify(Object.entries(d.parameters??{}).sort())===JSON.stringify(Object.entries(a.parameters).sort())||q(`${e.id}: missing or incompatible extension ${a.id}`)}}for(var f=new Map,p=0,m=e.variables;p<m.length;p++){var h=m[p];J(h?.id,`${e.id} variable ID`),f.has(h.id)&&q(`${e.id}: duplicate variable ${h.id}`),[`string`,`number`,`boolean`].includes(h.type)&&[`scene`,`save`].includes(h.scope)||q(`${e.id}: invalid variable ${h.id}`),il(h,h.initial,`${e.id} variable ${h.id} initial value`),f.set(h.id,h)}var g=new Set;if(e.timelines!==void 0){Array.isArray(e.timelines)||q(`${e.id}: timelines must be an array`);for(var _=0,v=e.timelines;_<v.length;_++){var y=v[_];J(y?.id,`${e.id} timeline ID`),(g.has(y.id)||!Number.isFinite(y.duration)||y.duration<=0||y.duration>3600||typeof y.loop!=`boolean`||!Array.isArray(y.tracks)||!Array.isArray(y.cues)||!y.tracks.length&&!y.cues.length||y.tracks.length>64||y.cues.length>128)&&q(`${e.id}: invalid timeline ${y.id}`),g.add(y.id);for(var b=new Set,x=0,S=y.tracks;x<S.length;x++){var C=S[x];J(C?.object,`${e.id}/${y.id} track object`);var w=`${C.object}/${C.property}`;(![`x`,`y`,`alpha`,`rotation`,`scale`].includes(C.property)||b.has(w)||!Array.isArray(C.keyframes)||!C.keyframes.length||C.keyframes.length>128)&&q(`${e.id}/${y.id}: invalid or duplicate track ${w}`),b.add(w);for(var T=-1,E=0,D=C.keyframes;E<D.length;E++){var O=D[E];(!Number.isFinite(O?.time)||!Number.isFinite(O?.value)||O.time<0||O.time>y.duration||O.time<=T||T<0&&O.time!==0||C.property===`alpha`&&(O.value<0||O.value>1)||C.property===`scale`&&O.value<=0)&&q(`${e.id}/${y.id}: invalid keyframe for ${w}`),T=O.time}}for(var k=0,A=y.cues;k<A.length;k++){var j=A[k];(!Number.isFinite(j?.time)||j.time<0||j.time>y.duration)&&q(`${e.id}/${y.id}: invalid cue time`),J(j.signal,`${e.id}/${y.id} cue signal`)}}}for(var M=new Set,ee=new Map,te=new Set,N=0,ne=e.rules;N<ne.length;N++){var P=ne[N];P?.event?.kind===`timer`&&(J(P.event.id,`${e.id}/${P.id} timer ID`),(te.has(P.event.id)||!Number.isFinite(P.event.seconds)||P.event.seconds<=0||typeof P.event.repeat!=`boolean`||P.event.autostart!==void 0&&typeof P.event.autostart!=`boolean`)&&q(`${e.id}/${P.id}: invalid or duplicate timer`),te.add(P.event.id))}for(var re=0,ie=e.rules;re<ie.length;re++){var P=ie[re];J(P?.id,`${e.id} rule ID`),M.has(P.id)&&q(`${e.id}: duplicate rule ${P.id}`),M.add(P.id),P.event&&[`enter`,`exit`,`tick`,`signal`,`input`,`contact`,`timer`].includes(P.event.kind)||q(`${e.id}/${P.id}: invalid event`),P.event.kind===`signal`&&J(P.event.id,`${e.id}/${P.id} signal ID`),P.event.kind===`input`&&(J(P.event.action,`${e.id}/${P.id} input action`),[`pressed`,`just-pressed`,`just-released`].includes(P.event.phase)||q(`${e.id}/${P.id}: invalid input phase`)),P.event.kind===`contact`&&(J(P.event.left,`${e.id}/${P.id} contact left object`),J(P.event.right,`${e.id}/${P.id} contact right object`),P.event.left!==P.event.right&&[`body`,`hurt`,`hit`,`trigger`,`interaction`].includes(P.event.leftRole)&&[`body`,`hurt`,`hit`,`trigger`,`interaction`].includes(P.event.rightRole)&&[`enter`,`stay`,`exit`].includes(P.event.phase)||q(`${e.id}/${P.id}: invalid contact event`)),Array.isArray(P.conditions)&&Array.isArray(P.actions)||q(`${e.id}/${P.id}: conditions and actions must be arrays`);for(var F=0,I=P.conditions;F<I.length;F++){var L=I[F],h=f.get(L?.variable);h||q(`${e.id}/${P.id}: unknown condition variable ${String(L?.variable)}`),[`eq`,`ne`,`lt`,`lte`,`gt`,`gte`].includes(L.operator)||q(`${e.id}/${P.id}: invalid condition operator`),il(h,L.value,`${e.id}/${P.id} condition value`),![`eq`,`ne`].includes(L.operator)&&h.type!==`number`&&q(`${e.id}/${P.id}: ordered comparison requires a number`)}for(var ae=0,oe=P.actions;ae<oe.length;ae++){var R=oe[ae];if(P.event.kind===`exit`&&R?.kind===`switch-scene`&&q(`${e.id}/${P.id}: exit cannot switch scenes`),R?.kind===`set`||R?.kind===`add`){var h=f.get(R.variable);h||q(`${e.id}/${P.id}: unknown action variable ${String(R.variable)}`),R.kind===`set`?il(h,R.value,`${e.id}/${P.id} set value`):h.type===`number`&&Number.isFinite(R.value)||q(`${e.id}/${P.id}: add requires a finite numeric variable and value`)}else if(R?.kind===`emit`){if(J(R.signal,`${e.id}/${P.id} emitted signal`),P.event.kind===`signal`){var se=ee.get(P.event.id)??new Set;se.add(R.signal),ee.set(P.event.id,se)}}else if(R?.kind===`move-object`)J(R.object,`${e.id}/${P.id} object name`),Number.isFinite(R.vx)&&Number.isFinite(R.vy)||q(`${e.id}/${P.id}: move-object needs finite speeds`);else if(R?.kind===`move-grid-object`)J(R.object,`${e.id}/${P.id} grid object`),Number.isSafeInteger(R.dc)&&Number.isSafeInteger(R.dr)&&Math.abs(R.dc)+Math.abs(R.dr)===1||q(`${e.id}/${P.id}: move-grid-object needs one cardinal cell`);else if(R?.kind===`interact-grid`){if(J(R.actor,`${e.id}/${P.id} grid actor`),J(R.target,`${e.id}/${P.id} grid target`),J(R.signal,`${e.id}/${P.id} interaction signal`),P.event.kind===`signal`){var se=ee.get(P.event.id)??new Set;se.add(R.signal),ee.set(P.event.id,se)}}else if(R?.kind===`switch-scene`)J(R.scene,`${e.id}/${P.id} scene ID`);else if(R?.kind===`play-sound`)J(R.sound,`${e.id}/${P.id} sound ID`);else if(R?.kind===`set-sprite`)J(R.object,`${e.id}/${P.id} sprite object`),typeof R.frame==`string`&&/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(R.frame)||q(`${e.id}/${P.id}: invalid managed frame ID`);else if(R?.kind===`play-animation`)J(R.object,`${e.id}/${P.id} animation object`),J(R.clip,`${e.id}/${P.id} animation clip`),R.restart!==void 0&&typeof R.restart!=`boolean`&&q(`${e.id}/${P.id}: restart must be boolean`);else if(R?.kind===`set-velocity`)J(R.object,`${e.id}/${P.id} velocity object`),[`x`,`y`].includes(R.axis)&&Number.isFinite(R.value)||q(`${e.id}/${P.id}: invalid set-velocity action`);else if(R?.kind===`jump-object`)J(R.object,`${e.id}/${P.id} jump object`),(!Number.isFinite(R.speed)||R.speed<=0)&&q(`${e.id}/${P.id}: jump speed must be positive`);else if(R?.kind===`start-timer`)J(R.timer,`${e.id}/${P.id} timer`),(!te.has(R.timer)||R.restart!==void 0&&typeof R.restart!=`boolean`)&&q(`${e.id}/${P.id}: unknown or invalid timer ${R.timer}`);else if(R?.kind===`stop-timer`)J(R.timer,`${e.id}/${P.id} timer`),te.has(R.timer)||q(`${e.id}/${P.id}: unknown timer ${R.timer}`);else if(R?.kind===`save-state`||R?.kind===`load-state`)J(R.slot,`${e.id}/${P.id} save slot`);else if(R?.kind===`play-timeline`||R?.kind===`stop-timeline`)J(R.timeline,`${e.id}/${P.id} timeline ID`),(!g.has(R.timeline)||R.kind===`play-timeline`&&R.restart!==void 0&&typeof R.restart!=`boolean`)&&q(`${e.id}/${P.id}: unknown or invalid timeline ${R.timeline}`);else if(R?.kind===`extension`){J(R.id,`${e.id}/${P.id} extension ID`),e.requiredExtensions!==void 0&&!n.has(R.id)&&q(`${e.id}/${P.id}: undeclared extension ${R.id}`);var ce=t[R.id];ce&&typeof ce.run==`function`&&ce.parameters&&typeof ce.parameters==`object`||q(`${e.id}/${P.id}: missing extension ${R.id}`);var le=Object.keys(ce.parameters).sort(),ue=R.args&&typeof R.args==`object`?Object.keys(R.args).sort():[];le.join(`|`)!==ue.join(`|`)&&q(`${e.id}/${P.id}: extension ${R.id} arguments do not match its contract`);for(var de=0,z=le;de<z.length;de++){var w=z[de];rl(R.args[w])!==ce.parameters[w]&&q(`${e.id}/${P.id}: extension ${R.id}.${w} has the wrong type`)}}else q(`${e.id}/${P.id}: unknown action kind`)}}for(var fe=new Set,B=new Set,pe=function(t){if(B.has(t)&&q(`${e.id}: signal cycle involving ${t}`),!fe.has(t)){B.add(t);for(var n=0,r=Array.from(ee.get(t)??[]);n<r.length;n++)pe(r[n]);B.delete(t),fe.add(t)}},V=0,me=Array.from(ee.keys());V<me.length;V++)pe(me[V])}(function(){function e(e,t,n){t===void 0&&(t={}),n===void 0&&(n={}),this.values=new Map,this.queue=[],this.contactState=new Map,this.timerState=new Map,this.timelineState=new Map,this.active=!1,this.disposed=!1,al(e,t),e.rules.some(function(e){return e.event.kind===`input`})&&!n.input&&q(`${e.id}: input rules need an input host`);for(var r=0,i=e.rules;r<i.length;r++){var a=i[r];a.event.kind===`input`&&n.input?.hasAction&&!n.input.hasAction(a.event.action)&&q(`${e.id}/${a.id}: input action ${a.event.action} is not bound`)}for(var o=0,s=e.rules;o<s.length;o++)for(var a=s[o],c=0,l=a.actions;c<l.length;c++){var u=l[c];u.kind===`move-object`&&!n.moveObject&&q(`${e.id}: move-object needs a scene host`),u.kind===`move-grid-object`&&!n.moveGridObject&&q(`${e.id}: move-grid-object needs a map host`),u.kind===`interact-grid`&&!n.interactGrid&&q(`${e.id}: interact-grid needs a map host`),u.kind===`switch-scene`&&!n.switchScene&&q(`${e.id}: switch-scene needs a scene host`),u.kind===`play-sound`&&!n.playSound&&q(`${e.id}: play-sound needs an audio host`),u.kind===`set-sprite`&&!n.setSprite&&q(`${e.id}: set-sprite needs a scene host`),u.kind===`play-animation`&&!n.playAnimation&&q(`${e.id}: play-animation needs an animation host`),u.kind===`set-velocity`&&!n.setVelocity&&q(`${e.id}: set-velocity needs a kinematic host`),u.kind===`jump-object`&&!n.jumpObject&&q(`${e.id}: jump-object needs a kinematic host`),u.kind===`save-state`&&!n.saveState&&q(`${e.id}: save-state needs a persistence host`),u.kind===`load-state`&&!n.loadState&&q(`${e.id}: load-state needs a persistence host`)}e.rules.some(function(e){return e.event.kind===`contact`})&&!n.contact&&q(`${e.id}: contact rules need a frame-region host`),e.timelines?.length&&!n.setTimelineProperty&&q(`${e.id}: timelines need an object property host`),this.program=structuredClone(e),this.extensions=K({},t),this.host=n,this.definitions=new Map(this.program.variables.map(function(e){return[e.id,e]}));for(var d=0,f=this.program.variables;d<f.length;d++){var p=f[d];this.values.set(p.id,p.initial)}}return Object.defineProperty(e.prototype,"Id",{get:function(){return this.program.id},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsActive",{get:function(){return this.active},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsDisposed",{get:function(){return this.disposed},enumerable:!1,configurable:!0}),e.prototype.enter=function(){if(this.disposed&&q(`${this.Id}: cannot enter a disposed runner`),!this.active){for(var e=0,t=this.program.variables;e<t.length;e++){var n=t[e];n.scope===`scene`&&this.values.set(n.id,n.initial)}this.queue.length=0,this.contactState.clear(),this.timerState.clear(),this.timelineState.clear();for(var r=0,i=this.program.rules;r<i.length;r++){var a=i[r];a.event.kind===`timer`&&this.timerState.set(a.event.id,{remaining:a.event.seconds,active:a.event.autostart!==!1})}this.active=!0,this.queue.push({event:{kind:`enter`},deltaSeconds:0})}},e.prototype.leave=function(){var e=this,t;if(this.active)try{for(var n={kind:`exit`},r=0,i=this.program.rules;r<i.length;r++){var a=i[r];if(a.event.kind===`exit`&&a.conditions.every(function(t){return e.check(t)})){(t=this.onTrace)==null||t.call(this,a.id,n);for(var o=0,s=a.actions;o<s.length;o++){var c=s[o];this.run(c,0)}}}}finally{this.clearActive()}else this.clearActive()},e.prototype.clearActive=function(){this.active=!1,this.queue.length=0,this.contactState.clear(),this.timerState.clear();for(var e=0,t=Array.from(this.timelineState.values());e<t.length;e++)t[e].stop();this.timelineState.clear()},e.prototype.dispose=function(){this.leave(),this.disposed=!0,this.onTrace=void 0},e.prototype.get=function(e){return this.definitions.has(e)||q(`${this.Id}: unknown variable ${e}`),this.values.get(e)},e.prototype.set=function(e,t){var n=this.definitions.get(e);n||q(`${this.Id}: unknown variable ${e}`),il(n,t,`${this.Id} variable ${e}`),this.values.set(e,t)},e.prototype.emit=function(e){J(e,`${this.Id} signal ID`),this.active&&(this.queue.length>=tl&&(this.clearActive(),q(`${this.Id}: signal queue budget exceeded`)),this.queue.push({event:{kind:`signal`,id:e},deltaSeconds:0}))},e.prototype.captureContacts=function(){if(this.active&&!this.disposed){for(var e=new Map,t=0,n=this.program.rules;t<n.length;t++){var r=n[t];if(r.event.kind===`contact`){var i=r.event,a=[i.left,i.right,i.leftRole,i.rightRole].join(`|`);e.has(a)||e.set(a,{event:i,touching:this.host.contact(i.left,i.right,i.leftRole,i.rightRole)})}}for(var o=function(e,t){var n=s.contactState.get(e)??!1,r=t.touching?n?`stay`:`enter`:n?`exit`:null;if(s.contactState.set(e,t.touching),!r)return`continue`;var i=K(K({},t.event),{phase:r});if(!s.program.rules.some(function(e){return e.event.kind===`contact`&&e.event.left===i.left&&e.event.right===i.right&&e.event.leftRole===i.leftRole&&e.event.rightRole===i.rightRole&&e.event.phase===r}))return`continue`;s.queue.length>=tl&&(s.clearActive(),q(`${s.Id}: contact queue budget exceeded`)),s.queue.push({event:i,deltaSeconds:0})},s=this,c=0,l=Array.from(e.entries());c<l.length;c++){var u=l[c],a=u[0];o(a,u[1])}}},e.prototype.tick=function(e){var t=this,n;if(this.active&&!this.disposed){(!Number.isFinite(e)||e<0)&&q(`${this.Id}: invalid fixed delta`);for(var r=this.queue.splice(0),i=function(t){if(t.event.kind===`input`){var n=t.event,i=n.action,o=n.phase,s=a.host.input;(o===`pressed`?s.isActionPressed(i):o===`just-pressed`?s.isActionJustPressed(i):s.isActionJustReleased(i))&&!r.some(function(e){return e.event.kind===`input`&&e.event.action===i&&e.event.phase===o})&&r.push({event:t.event,deltaSeconds:e})}},a=this,o=0,s=this.program.rules;o<s.length;o++){var c=s[o];i(c)}for(var l=0,u=this.program.rules;l<u.length;l++){var c=u[l];if(c.event.kind===`timer`){var d=this.timerState.get(c.event.id);if(!d.active||(d.remaining-=e,d.remaining>0))continue;r.push({event:c.event,deltaSeconds:e}),c.event.repeat?d.remaining=c.event.seconds- -d.remaining%c.event.seconds:d.active=!1}}r.push({event:{kind:`tick`},deltaSeconds:e});var f=0,p=0;try{for(var m=0,h=Array.from(this.timelineState.values());m<h.length;m++)h[m].update(e);for(var g=0,_=r;g<_.length;g++){var v=_[g];if(!this.active)break;++f>tl&&q(`${this.Id}: event budget exceeded`);for(var y=0,b=this.program.rules;y<b.length;y++){var c=b[y];if(!this.active)break;if(!(c.event.kind!==v.event.kind||c.event.kind===`signal`&&c.event.id!==v.event.id||c.event.kind===`input`&&(c.event.action!==v.event.action||c.event.phase!==v.event.phase)||c.event.kind===`timer`&&c.event.id!==v.event.id||c.event.kind===`contact`&&(c.event.left!==v.event.left||c.event.right!==v.event.right||c.event.leftRole!==v.event.leftRole||c.event.rightRole!==v.event.rightRole||c.event.phase!==v.event.phase))&&c.conditions.every(function(e){return t.check(e)})){(n=this.onTrace)==null||n.call(this,c.id,v.event);for(var x=0,S=c.actions;x<S.length;x++){var C=S[x];if(!this.active)break;++p>nl&&q(`${this.Id}: action budget exceeded at ${c.id}`);try{this.run(C,v.deltaSeconds)}catch(e){throw Error(`${this.Id}/${c.id}: ${e instanceof Error?e.message:String(e)}`)}}}}}}catch(e){throw this.clearActive(),e}}},e.prototype.snapshot=function(){for(var e={},t=0,n=this.program.variables;t<n.length;t++){var r=n[t];r.scope===`save`&&(e[r.id]=this.get(r.id))}return{schemaVersion:1,programId:this.Id,variables:e}},e.prototype.restore=function(e){e?.schemaVersion===1&&e.programId===this.Id&&e.variables&&typeof e.variables==`object`||q(`${this.Id}: incompatible saved state`);var t=this.program.variables.filter(function(e){return e.scope===`save`});Object.keys(e.variables).sort().join(`|`)!==t.map(function(e){return e.id}).sort().join(`|`)&&q(`${this.Id}: saved variable set changed`);for(var n=0,r=t;n<r.length;n++){var i=r[n];il(i,e.variables[i.id],`${this.Id} saved ${i.id}`)}for(var a=0,o=t;a<o.length;a++){var i=o[a];this.values.set(i.id,e.variables[i.id])}},e.prototype.check=function(e){var t=this.get(e.variable),n=e.value;switch(e.operator){case`eq`:return t===n;case`ne`:return t!==n;case`lt`:return t<n;case`lte`:return t<=n;case`gt`:return t>n;case`gte`:return t>=n}},e.prototype.getTimeline=function(e){var t=this,n=this.timelineState.get(e);if(n)return n;for(var r=this.program.timelines.find(function(t){return t.id===e}),i=new ls(r.duration,r.loop),a=function(e){var n={};Object.defineProperty(n,"value",{set:function(n){return t.host.setTimelineProperty(e.object,e.property,n)}}),i.addTrack({target:n,property:`value`,keyframes:e.keyframes})},o=0,s=r.tracks;o<s.length;o++)a(s[o]);for(var c=function(e){i.addCue(e.time,function(){return t.emit(e.signal)})},l=0,u=r.cues;l<u.length;l++)c(u[l]);return this.timelineState.set(e,i),i},e.prototype.run=function(e,t){var n=this;if(e.kind===`set`)this.set(e.variable,e.value);else if(e.kind===`add`)this.set(e.variable,this.get(e.variable)+e.value);else if(e.kind===`emit`)this.emit(e.signal);else if(e.kind===`move-object`)this.host.moveObject(e.object,e.vx*t,e.vy*t);else if(e.kind===`move-grid-object`)this.host.moveGridObject(e.object,e.dc,e.dr);else if(e.kind===`interact-grid`)this.host.interactGrid(e.actor,e.target)&&this.emit(e.signal);else if(e.kind===`switch-scene`)this.host.switchScene(e.scene);else if(e.kind===`play-sound`)this.host.playSound(e.sound);else if(e.kind===`set-sprite`)this.host.setSprite(e.object,e.frame);else if(e.kind===`play-animation`)this.host.playAnimation(e.object,e.clip,e.restart??!1,e.direction);else if(e.kind===`set-velocity`)this.host.setVelocity(e.object,e.axis,e.value);else if(e.kind===`jump-object`)this.host.jumpObject(e.object,e.speed);else if(e.kind===`start-timer`){var r=this.timerState.get(e.timer);(!r.active||e.restart)&&(r.remaining=this.program.rules.find(function(t){return t.event.kind===`timer`&&t.event.id===e.timer}).event.seconds,r.active=!0)}else if(e.kind===`stop-timer`)this.timerState.get(e.timer).active=!1;else if(e.kind===`play-timeline`)this.getTimeline(e.timeline).play(e.restart??!0);else if(e.kind===`stop-timeline`)this.getTimeline(e.timeline).stop();else if(e.kind===`save-state`)this.host.saveState(e.slot,this.snapshot());else if(e.kind===`load-state`){var i=this.host.loadState(e.slot,this.Id);i||q(`${this.Id}: no saved state in slot ${e.slot}`),this.restore(i)}else this.extensions[e.id].run({deltaSeconds:t,get:function(e){return n.get(e)},set:function(e,t){return n.set(e,t)},emit:function(e){return n.emit(e)}},Object.freeze(K({},e.args)))},e})(),function(e){ii(t,e);function t(t,n,r,i,a){var o=e.call(this,t,{id:n})||this;return o.game=r,o.layout=i,o.behaviorIds=a,o.mountedUi=null,o}return t.prototype.activateVisualBehaviors=function(){var t=this;if(!this.mountedUi){e.prototype.activateVisualBehaviors.call(this);try{for(var n={},r=function(e){e.command&&(n[e.command]=function(){for(var n,r=0,i=t.behaviorIds;r<i.length;r++){var a=i[r];(n=t.getVisualBehavior(a))==null||n.emit(e.command)}})},i=0,a=this.layout.nodes;i<a.length;i++){var o=a[i];r(o)}for(var s=0,c=this.layout.nodes;s<c.length;s++)for(var o=c[s],l=function(e){n[e.command]=function(){for(var n,r=0,i=t.behaviorIds;r<i.length;r++){var a=i[r];(n=t.getVisualBehavior(a))==null||n.emit(e.command)}}},u=0,d=o.choices??[];u<d.length;u++)l(d[u]);this.mountedUi=_c(this.game,this.layout,{commands:n,accessibilityHost:this.game.Config.accessibilityHost})}catch(t){throw e.prototype.deactivateVisualBehaviors.call(this),t}}},t.prototype.deactivateVisualBehaviors=function(){var t;(t=this.mountedUi)==null||t.dispose(),this.mountedUi=null,e.prototype.deactivateVisualBehaviors.call(this)},t.prototype.onUpdate=function(t,n){var r;e.prototype.onUpdate.call(this,t,n),(r=this.mountedUi)==null||r.update(n)},t.prototype.onDraw=function(t,n){e.prototype.onDraw.call(this,t,n),this.refreshVisualLabels(),t.UI.draw(t.Viewport)},t.prototype.refreshVisualLabels=function(){for(var e=0,t=this.layout.nodes;e<t.length;e++){var n=t[e];if(n.variableBinding){var r=n.variableBinding.split(`.`),i=r[0],a=r[1],o=this.getVisualBehavior(i),s=this.mountedUi?.nodes.get(n.id);if(!o||!(s instanceof oo))throw Error(`Visual UI ${this.Id}/${n.id}: unavailable binding ${n.variableBinding}`);s.text=(n.text??``)+String(o.get(a))}}},t}(ac);var ol=class extends M{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ut,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new hr(0,0,e,t),this.scissorTest=!1,this.viewport=new hr(0,0,e,t);let r={width:e,height:t,depth:n.depth},i=new hn(r);this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:ut,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new mn(n)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},sl=class extends ol{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},cl=class extends hn{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=G,this.minFilter=G,this.wrapR=re,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ll=class extends hn{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=G,this.minFilter=G,this.wrapR=re,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ul=class e extends z{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new dt(c,3)),this.setAttribute(`normal`,new dt(l,3)),this.setAttribute(`uv`,new dt(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,S=p/2,C=m/2,w=h+1,T=g+1,E=0,D=0,O=new x;for(let a=0;a<T;a++){let o=a*y-S;for(let s=0;s<w;s++)O[e]=(s*v-b)*r,O[t]=o*i,O[n]=C,c.push(O.x,O.y,O.z),O[e]=0,O[t]=0,O[n]=m>0?1:-1,l.push(O.x,O.y,O.z),u.push(s/h),u.push(1-a/g),E+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+w*e,r=d+t+w*(e+1),i=d+(t+1)+w*(e+1),a=d+(t+1)+w*e;s.push(n,r,a),s.push(r,i,a),D+=6}o.addGroup(f,D,_),f+=D,d+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function dl(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function fl(e){let t={};for(let n=0;n<e.length;n++){let r=dl(e[n]);for(let e in r)t[e]=r[e]}return t}function pl(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ml(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:A.workingColorSpace}var hl={clone:dl,merge:fl},gl=`
void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,_l=`
void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}
`,eu=class extends me{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gl,this.fragmentShader=_l,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=dl(e.uniforms),this.uniformsGroups=pl(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},tu=-90,nu=1,ru=class extends on{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new gn(tu,nu,e,t);r.layers=this.layers,this.add(r);let i=new gn(tu,nu,e,t);i.layers=this.layers,this.add(i);let a=new gn(tu,nu,e,t);a.layers=this.layers,this.add(a);let o=new gn(tu,nu,e,t);o.layers=this.layers,this.add(o);let s=new gn(tu,nu,e,t);s.layers=this.layers,this.add(s);let c=new gn(tu,nu,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},iu=class extends hn{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},au=class extends sl{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new iu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ul(5,5,5),i=new eu({name:`CubemapFromEquirect`,uniforms:dl(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new gr(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ut),new ru(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},ou=class extends on{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new se,this.environmentIntensity=1,this.environmentRotation=new se,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},su=class extends hn{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=G,this.minFilter=G,this.generateMipmaps=!1,this.needsUpdate=!0}},cu=class extends hn{constructor(e,t,n=at,r,i,a,o=G,s=G,c,l=ne,u=1){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new mn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},lu=class e extends z{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new dt(p,3)),this.setAttribute(`normal`,new dt(m,3)),this.setAttribute(`uv`,new dt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},uu=class e extends z{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new x,d=new x,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new dt(p,3)),this.setAttribute(`normal`,new dt(m,3)),this.setAttribute(`uv`,new dt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},du=class extends me{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=pt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},fu=class extends me{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},pu=class extends ar{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},mu=class extends z{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},hu=new ln,gu=class{constructor(e,t,n=0,r=1/0){this.ray=new O(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new dn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return hu.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(hu),this}intersectObject(e,t=!0,n=[]){return ed(e,this,n,t),n.sort(_u),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)ed(e[r],this,n,t);return n.sort(_u),n}};function _u(e,t){return e.distance-t.distance}function ed(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)ed(r[e],t,n,!0)}}function td(e,n,o,l){let h=nd(l);switch(o){case d:return e*n;case tn:case st:return e*n/h.components*h.byteLength;case t:case B:return e*n*2/h.components*h.byteLength;case f:return e*n*3/h.components*h.byteLength;case k:case a:return e*n*4/h.components*h.byteLength;case E:case p:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*8;case ee:case N:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*16;case P:case i:return Math.max(e,16)*Math.max(n,8)/4;case I:case te:return Math.max(e,8)*Math.max(n,8)/2;case g:case ie:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*8;case pn:case r:return Math.floor((e+3)/4)*Math.floor((n+3)/4)*16;case et:return Math.floor((e+4)/5)*Math.floor((n+3)/4)*16;case b:return Math.floor((e+4)/5)*Math.floor((n+4)/5)*16;case S:return Math.floor((e+5)/6)*Math.floor((n+4)/5)*16;case T:return Math.floor((e+5)/6)*Math.floor((n+5)/6)*16;case u:return Math.floor((e+7)/8)*Math.floor((n+4)/5)*16;case m:return Math.floor((e+7)/8)*Math.floor((n+5)/6)*16;case v:return Math.floor((e+7)/8)*Math.floor((n+7)/8)*16;case j:return Math.floor((e+9)/10)*Math.floor((n+4)/5)*16;case c:return Math.floor((e+9)/10)*Math.floor((n+5)/6)*16;case s:return Math.floor((e+9)/10)*Math.floor((n+7)/8)*16;case cn:return Math.floor((e+9)/10)*Math.floor((n+9)/10)*16;case w:return Math.floor((e+11)/12)*Math.floor((n+9)/10)*16;case nt:return Math.floor((e+11)/12)*Math.floor((n+11)/12)*16;case D:case _:case mt:return Math.ceil(e/4)*Math.ceil(n/4)*16;case ce:case R:return Math.ceil(e/4)*Math.ceil(n/4)*8;case fn:case ge:return Math.ceil(e/4)*Math.ceil(n/4)*16}throw Error(`Unable to determine texture byte length for ${o} format.`)}function nd(e){switch(e){case rn:case h:return{byteLength:1,components:1};case ae:case ue:case ct:return{byteLength:2,components:1};case W:case H:return{byteLength:2,components:4};case at:case gt:case pe:return{byteLength:4,components:1};case ft:case fe:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}function rd(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function id(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Y={alphahash_fragment:`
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
`},X={common:{diffuse:{value:new L(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new y},alphaMap:{value:null},alphaMapTransform:{value:new y},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new y}},envmap:{envMap:{value:null},envMapRotation:{value:new y},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new y}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new y}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new y},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new y},normalScale:{value:new l(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new y},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new y}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new y}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new y}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new L(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new L(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new y},alphaTest:{value:0},uvTransform:{value:new y}},sprite:{diffuse:{value:new L(0xffffff)},opacity:{value:1},center:{value:new l(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new y},alphaMap:{value:null},alphaMapTransform:{value:new y},alphaTest:{value:0}}},ad={basic:{uniforms:fl([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.fog]),vertexShader:Y.meshbasic_vert,fragmentShader:Y.meshbasic_frag},lambert:{uniforms:fl([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new L(0)}}]),vertexShader:Y.meshlambert_vert,fragmentShader:Y.meshlambert_frag},phong:{uniforms:fl([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new L(0)},specular:{value:new L(1118481)},shininess:{value:30}}]),vertexShader:Y.meshphong_vert,fragmentShader:Y.meshphong_frag},standard:{uniforms:fl([X.common,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.roughnessmap,X.metalnessmap,X.fog,X.lights,{emissive:{value:new L(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Y.meshphysical_vert,fragmentShader:Y.meshphysical_frag},toon:{uniforms:fl([X.common,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.gradientmap,X.fog,X.lights,{emissive:{value:new L(0)}}]),vertexShader:Y.meshtoon_vert,fragmentShader:Y.meshtoon_frag},matcap:{uniforms:fl([X.common,X.bumpmap,X.normalmap,X.displacementmap,X.fog,{matcap:{value:null}}]),vertexShader:Y.meshmatcap_vert,fragmentShader:Y.meshmatcap_frag},points:{uniforms:fl([X.points,X.fog]),vertexShader:Y.points_vert,fragmentShader:Y.points_frag},dashed:{uniforms:fl([X.common,X.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Y.linedashed_vert,fragmentShader:Y.linedashed_frag},depth:{uniforms:fl([X.common,X.displacementmap]),vertexShader:Y.depth_vert,fragmentShader:Y.depth_frag},normal:{uniforms:fl([X.common,X.bumpmap,X.normalmap,X.displacementmap,{opacity:{value:1}}]),vertexShader:Y.meshnormal_vert,fragmentShader:Y.meshnormal_frag},sprite:{uniforms:fl([X.sprite,X.fog]),vertexShader:Y.sprite_vert,fragmentShader:Y.sprite_frag},background:{uniforms:{uvTransform:{value:new y},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Y.background_vert,fragmentShader:Y.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new y}},vertexShader:Y.backgroundCube_vert,fragmentShader:Y.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Y.cube_vert,fragmentShader:Y.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Y.equirect_vert,fragmentShader:Y.equirect_frag},distanceRGBA:{uniforms:fl([X.common,X.displacementmap,{referencePosition:{value:new x},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Y.distanceRGBA_vert,fragmentShader:Y.distanceRGBA_frag},shadow:{uniforms:fl([X.lights,X.fog,{color:{value:new L(0)},opacity:{value:1}}]),vertexShader:Y.shadow_vert,fragmentShader:Y.shadow_frag}};ad.physical={uniforms:fl([ad.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new y},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new y},clearcoatNormalScale:{value:new l(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new y},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new y},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new y},sheen:{value:0},sheenColor:{value:new L(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new y},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new y},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new y},transmissionSamplerSize:{value:new l},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new y},attenuationDistance:{value:0},attenuationColor:{value:new L(0)},specularColor:{value:new L(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new y},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new y},anisotropyVector:{value:new l},anisotropyMap:{value:null},anisotropyMapTransform:{value:new y}}]),vertexShader:Y.meshphysical_vert,fragmentShader:Y.meshphysical_frag};var od={r:0,b:0,g:0},sd=new se,cd=new ln;function ld(e,t,n,r,i,a,o){let s=new L(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(od,ml(e)),r.buffers.color.setClear(od.r,od.g,od.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new gr(new ul(1,1,1),new eu({name:`BackgroundCubeMaterial`,uniforms:dl(ad.backgroundCube.uniforms),vertexShader:ad.backgroundCube.vertexShader,fragmentShader:ad.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),sd.copy(n.backgroundRotation),sd.x*=-1,sd.y*=-1,sd.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(sd.y*=-1,sd.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(cd.makeRotationFromEuler(sd)),u.material.toneMapped=A.getTransfer(r.colorSpace)!==_t,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new gr(new lu(2,2),new eu({name:`BackgroundMaterial`,uniforms:dl(ad.background.uniforms),vertexShader:ad.background.vertexShader,fragmentShader:ad.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=A.getTransfer(r.colorSpace)!==_t,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}}}function ud(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function dd(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function fd(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function pd(e){let t=this,n=null,r=0,i=!1,a=!1,o=new or,s=new y,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function md(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new au(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var hd=4,gd=[.125,.215,.35,.446,.526,.582],_d=20,ef=new cr,tf=new L,nf=null,rf=0,af=0,of=!1,sf=(1+Math.sqrt(5))/2,cf=1/sf,lf=[new x(-sf,cf,0),new x(sf,cf,0),new x(-cf,0,sf),new x(cf,0,sf),new x(0,sf,-cf),new x(0,sf,cf),new x(-1,1,-1),new x(1,1,-1),new x(-1,1,1),new x(1,1,1)],uf=new x,df=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=uf}=i;nf=this._renderer.getRenderTarget(),rf=this._renderer.getActiveCubeFace(),af=this._renderer.getActiveMipmapLevel(),of=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_f(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(nf,rf,af),this._renderer.xr.enabled=of,e.scissorTest=!1,mf(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),nf=this._renderer.getRenderTarget(),rf=this._renderer.getActiveCubeFace(),af=this._renderer.getActiveMipmapLevel(),of=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:ut,minFilter:ut,generateMipmaps:!1,type:ct,format:k,colorSpace:rt,depthBuffer:!1},r=pf(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pf(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ff(r)),this._blurMaterial=hf(r,e,t)}return r}_compileMaterial(e){let t=new gr(this._lodPlanes[0],e);this._renderer.compile(t,ef)}_sceneToCubeUV(e,t,n,r,i){let a=new gn(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(tf),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null));let d=new _n({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),f=new gr(new ul,d),p=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,p=!0):(d.color.copy(tf),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;mf(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(f,a),c.render(e,a)}f.geometry.dispose(),f.material.dispose(),c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=_f()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=gf());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new gr(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;mf(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,ef)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=lf[(r-t-1)%lf.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new gr(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):_d;m>_d&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${_d}`);let h=[],g=0;for(let e=0;e<_d;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];mf(t,3*v*(r>_-hd?r-_+hd:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,ef)}};function ff(e){let t=[],n=[],r=[],i=e,a=e-hd+1+gd.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-hd?s=gd[o-e+hd-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new z;h.setAttribute(`position`,new V(f,3)),h.setAttribute(`uv`,new V(p,2)),h.setAttribute(`faceIndex`,new V(m,1)),t.push(h),i>hd&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function pf(e,t,n){let r=new sl(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function mf(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function hf(e,t,n){let r=new Float32Array(_d),i=new x(0,1,0);return new eu({name:`SphericalGaussianBlur`,defines:{n:_d,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ep(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function gf(){return new eu({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:ep(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function _f(){return new eu({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ep(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ep(){return`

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
	`}function tp(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new df(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new df(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function np(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&_e(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function rp(e,t,n,r){let i={},a=new WeakMap;function s(e){let o=e.target;o.index!==null&&t.remove(o.index);for(let e in o.attributes)t.remove(o.attributes[e]);o.removeEventListener(`dispose`,s),delete i[o.id];let c=a.get(o);c&&(t.remove(c),a.delete(o)),r.releaseStatesOfGeometry(o),o.isInstancedBufferGeometry===!0&&delete o._maxInstanceCount,n.memory.geometries--}function c(e){let n=[],r=e.index,i=e.attributes.position,s=0;if(r!==null){let e=r.array;s=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;s=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let c=new(o(n)?U:it)(n,1);c.version=s;let l=a.get(e);l&&t.remove(l),a.set(e,c)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,s),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&c(e)}else c(e);return a.get(e)}}}function ip(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function ap(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function op(e,t,n){let r=new WeakMap,i=new hr;return{update:function(a,o,s){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u===void 0?0:u.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],u=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new cl(g,m,h,d);_.type=pe,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],l=u[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(l,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=l.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new l(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function sp(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var cp=new hn,lp=new cu(1,1),up=new cl,dp=new ll,fp=new iu,pp=[],mp=[],hp=new Float32Array(16),gp=new Float32Array(9),_p=new Float32Array(4);function em(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=pp[i];if(a===void 0&&(a=new Float32Array(i),pp[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function tm(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function nm(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function rm(e,t){let n=mp[t];n===void 0&&(n=new Int32Array(t),mp[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function im(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function am(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(tm(n,t))return;e.uniform2fv(this.addr,t),nm(n,t)}}function om(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(tm(n,t))return;e.uniform3fv(this.addr,t),nm(n,t)}}function sm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(tm(n,t))return;e.uniform4fv(this.addr,t),nm(n,t)}}function cm(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(tm(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),nm(n,t)}else{if(tm(n,r))return;_p.set(r),e.uniformMatrix2fv(this.addr,!1,_p),nm(n,r)}}function lm(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(tm(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),nm(n,t)}else{if(tm(n,r))return;gp.set(r),e.uniformMatrix3fv(this.addr,!1,gp),nm(n,r)}}function um(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(tm(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),nm(n,t)}else{if(tm(n,r))return;hp.set(r),e.uniformMatrix4fv(this.addr,!1,hp),nm(n,r)}}function dm(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function fm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(tm(n,t))return;e.uniform2iv(this.addr,t),nm(n,t)}}function pm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(tm(n,t))return;e.uniform3iv(this.addr,t),nm(n,t)}}function mm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(tm(n,t))return;e.uniform4iv(this.addr,t),nm(n,t)}}function hm(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function gm(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(tm(n,t))return;e.uniform2uiv(this.addr,t),nm(n,t)}}function _m(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(tm(n,t))return;e.uniform3uiv(this.addr,t),nm(n,t)}}function eh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(tm(n,t))return;e.uniform4uiv(this.addr,t),nm(n,t)}}function th(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(lp.compareFunction=515,a=lp):a=cp,n.setTexture2D(t||a,i)}function nh(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||dp,i)}function rh(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||fp,i)}function ih(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||up,i)}function ah(e){switch(e){case 5126:return im;case 35664:return am;case 35665:return om;case 35666:return sm;case 35674:return cm;case 35675:return lm;case 35676:return um;case 5124:case 35670:return dm;case 35667:case 35671:return fm;case 35668:case 35672:return pm;case 35669:case 35673:return mm;case 5125:return hm;case 36294:return gm;case 36295:return _m;case 36296:return eh;case 35678:case 36198:case 36298:case 36306:case 35682:return th;case 35679:case 36299:case 36307:return nh;case 35680:case 36300:case 36308:case 36293:return rh;case 36289:case 36303:case 36311:case 36292:return ih}}function oh(e,t){e.uniform1fv(this.addr,t)}function sh(e,t){let n=em(t,this.size,2);e.uniform2fv(this.addr,n)}function ch(e,t){let n=em(t,this.size,3);e.uniform3fv(this.addr,n)}function lh(e,t){let n=em(t,this.size,4);e.uniform4fv(this.addr,n)}function uh(e,t){let n=em(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function dh(e,t){let n=em(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function fh(e,t){let n=em(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function ph(e,t){e.uniform1iv(this.addr,t)}function mh(e,t){e.uniform2iv(this.addr,t)}function hh(e,t){e.uniform3iv(this.addr,t)}function gh(e,t){e.uniform4iv(this.addr,t)}function _h(e,t){e.uniform1uiv(this.addr,t)}function eg(e,t){e.uniform2uiv(this.addr,t)}function tg(e,t){e.uniform3uiv(this.addr,t)}function ng(e,t){e.uniform4uiv(this.addr,t)}function rg(e,t,n){let r=this.cache,i=t.length,a=rm(n,i);tm(r,a)||(e.uniform1iv(this.addr,a),nm(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||cp,a[e])}function ig(e,t,n){let r=this.cache,i=t.length,a=rm(n,i);tm(r,a)||(e.uniform1iv(this.addr,a),nm(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||dp,a[e])}function ag(e,t,n){let r=this.cache,i=t.length,a=rm(n,i);tm(r,a)||(e.uniform1iv(this.addr,a),nm(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||fp,a[e])}function og(e,t,n){let r=this.cache,i=t.length,a=rm(n,i);tm(r,a)||(e.uniform1iv(this.addr,a),nm(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||up,a[e])}function sg(e){switch(e){case 5126:return oh;case 35664:return sh;case 35665:return ch;case 35666:return lh;case 35674:return uh;case 35675:return dh;case 35676:return fh;case 5124:case 35670:return ph;case 35667:case 35671:return mh;case 35668:case 35672:return hh;case 35669:case 35673:return gh;case 5125:return _h;case 36294:return eg;case 36295:return tg;case 36296:return ng;case 35678:case 36198:case 36298:case 36306:case 35682:return rg;case 35679:case 36299:case 36307:return ig;case 35680:case 36300:case 36308:case 36293:return ag;case 36289:case 36303:case 36311:case 36292:return og}}var cg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ah(t.type)}},lg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=sg(t.type)}},ug=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},dg=/(\w+)(\])?(\[|\.)?/g;function fg(e,t){e.seq.push(t),e.map[t.id]=t}function pg(e,t,n){let r=e.name,i=r.length;for(dg.lastIndex=0;;){let a=dg.exec(r),o=dg.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){fg(n,l===void 0?new cg(s,e,t):new lg(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new ug(s),fg(n,e)),n=e}}}var mg=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);pg(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function hg(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var gg=37297,_g=0;function e_(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var t_=new y;function n_(e){A._getMatrix(t_,A.workingColorSpace,e);let t=`mat3( ${t_.elements.map(e=>e.toFixed(4))} )`;switch(A.getTransfer(e)){case an:return[t,`LinearTransferOETF`];case _t:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function r_(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+e_(e.getShaderSource(t),r)}return i}function i_(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var a_=new x;function o_(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function s_(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function c_(e){return e!==``}function l_(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function u_(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var d_=/^[ \t]*#include +<([\w\d./]+)>/gm;function f_(e){return e.replace(d_,m_)}var p_=new Map;function m_(e,t){let n=Y[t];if(n===void 0){let e=p_.get(t);if(e!==void 0)n=Y[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return f_(n)}var h_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function g_(e){return e.replace(h_,__)}function __(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function e1(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}function t1(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function n1(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function r1(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function i1(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function a1(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=t1(n),d=n1(n),f=r1(n),p=i1(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(c_).join(`
`),h=o_(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(c_).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(c_).join(`
`)).length>0&&(v+=`
`)):(_=[e1(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(c_).join(`
`),v=[e1(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Y.tonemapping_pars_fragment,n.toneMapping===0?``:i_(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Y.colorspace_pars_fragment,function(e,t){let n=n_(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(A.getLuminanceCoefficients(a_),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${a_.x.toFixed(4)}, ${a_.y.toFixed(4)}, ${a_.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(c_).join(`
`)),s=f_(s),s=l_(s,n),s=u_(s,n),c=f_(c),c=l_(c,n),c=u_(c,n),s=g_(s),c=g_(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=hg(a,a.VERTEX_SHADER,b),C=hg(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g)||``,r=a.getShaderInfoLog(S)||``,i=a.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=i.trim(),l=!0,u=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=r_(a,S,`vertex`),n=r_(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:_},fragmentShader:{log:c,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new mg(a,g),E=s_(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,gg)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=_g++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var o1=0,s1=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new c1(e),t.set(e,n)),n}},c1=class{constructor(e){this.id=o1++,this.code=e,this.usedTimes=0}};function l1(e,t,n,r,i,a,o){let s=new dn,c=new s1,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),t.gradientMap&&s.enable(22),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,j;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=ad[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),j=c.getFragmentShaderID(a);let M=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),te=_.isInstancedMesh===!0,N=_.isBatchedMesh===!0,ne=!!a.map,P=!!a.matcap,re=!!x,ie=!!a.aoMap,F=!!a.lightMap,I=!!a.bumpMap,L=!!a.normalMap,ae=!!a.displacementMap,oe=!!a.emissiveMap,R=!!a.metalnessMap,se=!!a.roughnessMap,ce=a.anisotropy>0,le=a.clearcoat>0,ue=a.dispersion>0,de=a.iridescence>0,z=a.sheen>0,fe=a.transmission>0,B=ce&&!!a.anisotropyMap,pe=le&&!!a.clearcoatMap,V=le&&!!a.clearcoatNormalMap,me=le&&!!a.clearcoatRoughnessMap,H=de&&!!a.iridescenceMap,he=de&&!!a.iridescenceThicknessMap,U=z&&!!a.sheenColorMap,W=z&&!!a.sheenRoughnessMap,G=!!a.specularMap,ge=!!a.specularColorMap,_e=!!a.specularIntensityMap,et=fe&&!!a.transmissionMap,tt=fe&&!!a.thicknessMap,nt=!!a.gradientMap,it=!!a.alphaMap,at=a.alphaTest>0,ot=!!a.alphaHash,st=!!a.extensions,ct=0;a.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(ct=e.toneMapping);let lt={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:j,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:N,batchingColor:N&&_._colorsTexture!==null,instancing:te,instancingColor:te&&_.instanceColor!==null,instancingMorph:te&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:M===null?e.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:rt,alphaToCoverage:!!a.alphaToCoverage,map:ne,matcap:P,envMap:re,envMapMode:re&&x.mapping,envMapCubeUVHeight:S,aoMap:ie,lightMap:F,bumpMap:I,normalMap:L,displacementMap:f&&ae,emissiveMap:oe,normalMapObjectSpace:L&&a.normalMapType===1,normalMapTangentSpace:L&&a.normalMapType===0,metalnessMap:R,roughnessMap:se,anisotropy:ce,anisotropyMap:B,clearcoat:le,clearcoatMap:pe,clearcoatNormalMap:V,clearcoatRoughnessMap:me,dispersion:ue,iridescence:de,iridescenceMap:H,iridescenceThicknessMap:he,sheen:z,sheenColorMap:U,sheenRoughnessMap:W,specularMap:G,specularColorMap:ge,specularIntensityMap:_e,transmission:fe,transmissionMap:et,thicknessMap:tt,gradientMap:nt,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:it,alphaTest:at,alphaHash:ot,combine:a.combine,mapUv:ne&&h(a.map.channel),aoMapUv:ie&&h(a.aoMap.channel),lightMapUv:F&&h(a.lightMap.channel),bumpMapUv:I&&h(a.bumpMap.channel),normalMapUv:L&&h(a.normalMap.channel),displacementMapUv:ae&&h(a.displacementMap.channel),emissiveMapUv:oe&&h(a.emissiveMap.channel),metalnessMapUv:R&&h(a.metalnessMap.channel),roughnessMapUv:se&&h(a.roughnessMap.channel),anisotropyMapUv:B&&h(a.anisotropyMap.channel),clearcoatMapUv:pe&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:V&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:me&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:H&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:he&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:U&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:W&&h(a.sheenRoughnessMap.channel),specularMapUv:G&&h(a.specularMap.channel),specularColorMapUv:ge&&h(a.specularColorMap.channel),specularIntensityMapUv:_e&&h(a.specularIntensityMap.channel),transmissionMapUv:et&&h(a.transmissionMap.channel),thicknessMapUv:tt&&h(a.thicknessMap.channel),alphaMapUv:it&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(L||ce),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(ne||it),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0&&a.wireframe===!1,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:ct,decodeVideoTexture:ne&&a.map.isVideoTexture===!0&&A.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&a.emissiveMap.isVideoTexture===!0&&A.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:st&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&a.extensions.multiDraw===!0||N)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return lt.vertexUv1s=l.has(1),lt.vertexUv2s=l.has(2),lt.vertexUv3s=l.has(3),l.clear(),lt},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=ad[t];n=hl.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new a1(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function u1(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function d1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function f1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function p1(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||d1),r.length>1&&r.sort(t||f1),i.length>1&&i.sort(t||f1)}}}function m1(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new p1,e.set(t,[i])):n>=r.length?(i=new p1,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function h1(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new x,color:new L};break;case`SpotLight`:n={position:new x,direction:new x,color:new L,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new x,color:new L,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new x,skyColor:new L,groundColor:new L};break;case`RectAreaLight`:n={color:new L,position:new x,halfWidth:new x,halfHeight:new x}}return e[t.id]=n,n}}}function g1(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new l};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new l,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var _1=0;function e0(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function t0(e){let t=new h1,n=g1(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new x);let i=new x,a=new ln,o=new ln;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(e0);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=X.LTC_FLOAT_1,r.rectAreaLTC2=X.LTC_FLOAT_2):(r.rectAreaLTC1=X.LTC_HALF_1,r.rectAreaLTC2=X.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=_1++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function n0(e){let t=new t0(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function r0(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new n0(e),t.set(n,[a])):r>=i.length?(a=new n0(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var i0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}
`,a0=`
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
`;function o0(e,t,n){let r=new er,i=new l,a=new l,o=new hr,s=new du({depthPacking:un}),c=new fu,u={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new eu({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new l},radius:{value:4}},vertexShader:i0,fragmentShader:a0}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new z;h.setAttribute(`position`,new V(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new gr(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==3&&this.type===3,m=v===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],u=l.shadow;if(u===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(u.autoUpdate===!1&&u.needsUpdate===!1)continue;i.copy(u.mapSize);let h=u.getFrameExtents();if(i.multiply(h),a.copy(u.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(a.x=Math.floor(d/h.x),i.x=a.x*h.x,u.mapSize.x=a.x),i.y>d&&(a.y=Math.floor(d/h.y),i.y=a.y*h.y,u.mapSize.y=a.y)),u.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:G,magFilter:G};u.map!==null&&u.map.dispose(),u.map=new sl(i.x,i.y,e),u.map.texture.name=l.name+`.shadowMap`,u.camera.updateProjectionMatrix()}e.setRenderTarget(u.map),e.clear();let g=u.getViewportCount();for(let e=0;e<g;e++){let t=u.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),u.updateMatrices(l,e),r=u.getFrustum(),x(n,s,u.camera,l,this.type)}u.isPointLightShadow!==!0&&this.type===3&&y(u,s),u.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,u)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new sl(i.x,i.y)),p.uniforms.shadow_pass.value=n.map.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=b(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in u){let n=u[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var s0={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function c0(e,t){let n=new function(){let t=!1,n=new hr,r=null,i=new hr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?F(e.DEPTH_TEST):I(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=s0[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?F(e.STENCIL_TEST):I(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new L(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let M=null,ee={},te=e.getParameter(e.SCISSOR_BOX),N=e.getParameter(e.VIEWPORT),ne=new hr().fromArray(te),P=new hr().fromArray(N);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),F(e.DEPTH_TEST),r.setFunc(3),se(!1),ce(1),F(e.CULL_FACE),R(0);function F(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function I(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function R(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(I(e.BLEND),f=!1);else if(f===!1&&(F(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:console.error(`THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:console.error(`THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(ae[n],ae[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function se(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function ce(t){t===0?I(e.CULL_FACE):(F(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function le(t,n,r){t?(F(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):I(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:F,disable:I,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:R,setMaterial:function(t,a){t.side===2?I(e.CULL_FACE):F(e.CULL_FACE);let o=t.side===1;a&&(o=!o),se(o),t.blending===1&&t.transparent===!1?R(0):R(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),le(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?F(e.SAMPLE_ALPHA_TO_COVERAGE):I(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:se,setCullFace:ce,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:le,setScissorTest:function(t){t?F(e.SCISSOR_TEST):I(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+O-1:M);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ee[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){P.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),P.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},M=null,ee={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new L(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,ne.set(0,0,e.canvas.width,e.canvas.height),P.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function l0(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new l,d=new WeakMap,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):tt(`canvas`)}function g(e,t,n){let r=1,i=pe(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(t){e.generateMipmap(t)}function y(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function b(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(s=e.R11F_G11F_B10F)),r===e.RGBA){let t=o?an:A.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function x(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function S(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&d.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function k(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function j(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{I(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let M={[ht]:e.REPEAT,[re]:e.CLAMP_TO_EDGE,[ot]:e.MIRRORED_REPEAT},ee={[G]:e.NEAREST,[oe]:e.NEAREST_MIPMAP_NEAREST,[he]:e.NEAREST_MIPMAP_LINEAR,[ut]:e.LINEAR,[de]:e.LINEAR_MIPMAP_NEAREST,[en]:e.LINEAR_MIPMAP_LINEAR},te={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function N(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,M[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,M[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,M[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ee[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ee[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,te[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ne(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=k(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function P(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ie(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=P(n.start,r.width,4),c=P(t.start,r.width,4);n.start<=i+1&&a===c&&P(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=e.getParameter(e.UNPACK_ROW_LENGTH),l=e.getParameter(e.UNPACK_SKIP_PIXELS),u=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;e.pixelStorei(e.UNPACK_SKIP_PIXELS,u),e.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,c),e.pixelStorei(e.UNPACK_SKIP_PIXELS,l),e.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function I(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ne(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=A.getPrimaries(A.workingColorSpace),r=o.colorSpace===``?null:A.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=g(o.image,!1,i.maxTextureSize);p=B(o,p);let m=a.convert(o.format,o.colorSpace),h=a.convert(o.type),y=b(o.internalFormat,m,h,o.colorSpace,o.isVideoTexture);N(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=S(o,p);if(o.isDepthTexture)y=x(o.format===F,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,y,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,y,p.width,p.height,0,m,h,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,h,C.data):n.texImage2D(e.TEXTURE_2D,t,y,C.width,C.height,0,m,h,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,y,p.width,p.height),D&&ie(o,p,m,h)):n.texImage2D(e.TEXTURE_2D,0,y,p.width,p.height,0,m,h,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,y,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=td(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,y,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,h,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,y,C.width,C.height,p.depth,0,m,h,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,h,C.data):n.texImage2D(e.TEXTURE_2D,t,y,C.width,C.height,0,m,h,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,y,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,y,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=td(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,h,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,y,p.width,p.height,p.depth,0,m,h,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,y,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)):n.texImage3D(e.TEXTURE_3D,0,y,p.width,p.height,p.depth,0,m,h,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,y,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,y,t,r,0,m,h,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=pe(w[0]);n.texStorage2D(e.TEXTURE_2D,O,y,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,h,C):n.texImage2D(e.TEXTURE_2D,t,y,m,h,C);o.generateMipmaps=!1}else if(T){if(E){let t=pe(p);n.texStorage2D(e.TEXTURE_2D,O,y,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,h,p)}else n.texImage2D(e.TEXTURE_2D,0,y,m,h,p);_(o)&&v(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function L(t,o,s){if(o.image.length!==6)return;let c=ne(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=A.getPrimaries(A.workingColorSpace),r=o.colorSpace===``?null:A.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=B(o,m[e]);let h=m[0],y=a.convert(o.format,o.colorSpace),x=a.convert(o.type),C=b(o.internalFormat,y,x,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=S(o,h),O;if(N(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,y,x,i.data):y===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=pe(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,y,x,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,y,x,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,y,x,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,y,x,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,y,x,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,y,x,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,y,x,i.image[t])}}}_(o)&&v(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ae(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,z(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function R(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=x(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=z(n);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,c,l,o.colorSpace),d=z(n);r&&fe(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function se(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),j(i.depthTexture,0);let o=a.__webglTexture,c=z(i);if(i.depthTexture.format===1026)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function ce(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);let e=t.texture.mipmaps;e&&e.length>0?se(i.__webglFramebuffer[0],t):se(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),R(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),R(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}let le=[],ue=[];function z(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function B(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(A.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function pe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=function(){let e=O;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),O+=1,e},this.resetTextureUnits=function(){O=0},this.setTexture2D=j,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?I(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?I(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?L(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ae(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ce(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,w);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=b(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=z(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),R(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),N(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ae(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ae(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);_(i)&&v(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),N(c,a),ae(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),_(a)&&v(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),N(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ae(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ae(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);_(i)&&v(r),n.unbindTexture()}t.depthBuffer&&ce(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(_(a)){let t=y(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),v(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(le.length=0,ue.length=0,le.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(le.push(l),ue.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,ue)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,le))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=ae,this.useMultisampledRTT=fe}function u0(e,t){return{convert:function(n,r=``){let i,a=A.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var d0=class{enabled=!1;isPresenting=!1;addEventListener(){}removeEventListener(){}setAnimationLoop(){}getEnvironmentBlendMode(){return`opaque`}dispose(){}},f0=new se,p0=new ln;function m0(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,f0.copy(o),f0.x*=-1,f0.y*=-1,f0.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(f0.y*=-1,f0.z*=-1),e.envMapRotation.value.setFromMatrix4(p0.makeRotationFromEuler(f0)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ml(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function h0(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var g0=class{constructor(e={}){let{canvas:t=C(),context:r=null,depth:i=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(r!==null){if(typeof WebGLRenderingContext<`u`&&r instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=r.getContextAttributes().alpha}else p=o;let m=new Uint32Array(4),h=new Int32Array(4),g=null,_=null,v=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,S=!1;this._outputColorSpace=lt;let w=0,T=0,E=null,D=-1,O=null,k=new hr,j=new hr,M=null,ee=new L(0),te=0,N=t.width,ne=t.height,P=1,re=null,ie=null,F=new hr(0,0,N,ne),I=new hr(0,0,N,ne),ae=!1,oe=new er,R=!1,se=!1,ce=new ln,le=new x,ue=new hr,de={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},z=!1;function fe(){return E===null?P:1}let B=r;function pe(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:i,stencil:a,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r180`),t.addEventListener(`webglcontextlost`,on,!1),t.addEventListener(`webglcontextrestored`,cn,!1),t.addEventListener(`webglcontextcreationerror`,un,!1),B===null){let t=`webgl2`;if((B=pe(t,e))===null)throw pe(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let V,me,H,he,U,W,G,ge,et,tt,nt,it,at,ot,st,ut,dt,ft,pt,mt,ht,gt,_t,tn;function nn(){V=new np(B),V.init(),gt=new u0(B,V),me=new fd(B,V,e,gt),H=new c0(B,V),me.reversedDepthBuffer&&f&&H.buffers.depth.setReversed(!0),he=new ap(B),U=new u1,W=new l0(B,V,H,U,me,gt,he),G=new md(b),ge=new tp(b),et=new id(B),_t=new ud(B,et),tt=new rp(B,et,he,_t),nt=new sp(B,tt,et,he),pt=new op(B,me,W),ut=new pd(U),it=new l1(b,G,ge,V,me,_t,ut),at=new m0(b,U),ot=new m1,st=new r0(V),ft=new ld(b,G,ge,H,nt,p,c),dt=new o0(b,nt,me),tn=new h0(B,he,me,H),mt=new dd(B,V,he),ht=new ip(B,V,he),he.programs=it.programs,b.capabilities=me,b.extensions=V,b.properties=U,b.renderLists=ot,b.shadowMap=dt,b.state=H,b.info=he}nn();let an=new d0(b,B);this.xr=an,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=V.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=V.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return P},this.setPixelRatio=function(e){e!==void 0&&(P=e,this.setSize(N,ne,!1))},this.getSize=function(e){return e.set(N,ne)},this.setSize=function(e,n,r=!0){an.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(N=e,ne=n,t.width=Math.floor(e*P),t.height=Math.floor(n*P),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(N*P,ne*P).floor()},this.setDrawingBufferSize=function(e,n,r){N=e,ne=n,P=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(k)},this.getViewport=function(e){return e.copy(F)},this.setViewport=function(e,t,n,r){e.isVector4?F.set(e.x,e.y,e.z,e.w):F.set(e,t,n,r),H.viewport(k.copy(F).multiplyScalar(P).round())},this.getScissor=function(e){return e.copy(I)},this.setScissor=function(e,t,n,r){e.isVector4?I.set(e.x,e.y,e.z,e.w):I.set(e,t,n,r),H.scissor(j.copy(I).multiplyScalar(P).round())},this.getScissorTest=function(){return ae},this.setScissorTest=function(e){H.setScissorTest(ae=e)},this.setOpaqueSort=function(e){re=e},this.setTransparentSort=function(e){ie=e},this.getClearColor=function(e){return e.copy(ft.getClearColor())},this.setClearColor=function(){ft.setClearColor(...arguments)},this.getClearAlpha=function(){return ft.getClearAlpha()},this.setClearAlpha=function(){ft.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(E!==null){let t=E.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=E.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=ft.getClearColor(),r=ft.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(m[0]=i,m[1]=a,m[2]=o,m[3]=r,B.clearBufferuiv(B.COLOR,0,m)):(h[0]=i,h[1]=a,h[2]=o,h[3]=r,B.clearBufferiv(B.COLOR,0,h))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,on,!1),t.removeEventListener(`webglcontextrestored`,cn,!1),t.removeEventListener(`webglcontextcreationerror`,un,!1),ft.dispose(),ot.dispose(),st.dispose(),U.dispose(),G.dispose(),ge.dispose(),nt.dispose(),_t.dispose(),tn.dispose(),it.dispose(),an.dispose(),an.removeEventListener(`sessionstart`,mn),an.removeEventListener(`sessionend`,hn),gn.stop()};function on(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),S=!0}function cn(){console.log(`THREE.WebGLRenderer: Context Restored.`),S=!1;let e=he.autoReset,t=dt.enabled,n=dt.autoUpdate,r=dt.needsUpdate,i=dt.type;nn(),he.autoReset=e,dt.enabled=t,dt.autoUpdate=n,dt.needsUpdate=r,dt.type=i}function un(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function dn(e){let t=e.target;t.removeEventListener(`dispose`,dn),function(e){(function(e){let t=U.get(e).programs;t!==void 0&&(t.forEach(function(e){it.releaseProgram(e)}),e.isShaderMaterial&&it.releaseShaderCache(e))})(e),U.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=de);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=cr(e,t,n,r,i);H.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=tt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;_t.setup(i,r,s,n,c);let h,g=mt;if(c!==null&&(h=et.get(c),(g=ht).setIndex(h)),i.isMesh)r.wireframe===!0?(H.setLineWidth(r.wireframeLinewidth*fe()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),H.setLineWidth(e*fe()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)_e(`THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(V.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?et.get(c).bytesPerElement:1,o=U.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function fn(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ar(e,t,n),e.side=0,e.needsUpdate=!0,ar(e,t,n),e.side=2):ar(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),_=st.get(n),_.init(t),y.push(_),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(_.pushLight(e),e.castShadow&&_.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(_.pushLight(e),e.castShadow&&_.pushShadow(e))}),_.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];fn(a,n,e),r.add(a)}else fn(t,n,e),r.add(t)}}),_=y.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){U.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}V.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let pn=null;function mn(){gn.stop()}function hn(){gn.start()}let gn=new rd;gn.setAnimationLoop(function(e){pn&&pn(e)}),typeof self<`u`&&gn.setContext(self),this.setAnimationLoop=function(e){pn=e,an.setAnimationLoop(e),e===null?gn.stop():gn.start()},an.addEventListener(`sessionstart`,mn),an.addEventListener(`sessionend`,hn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(S===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),an.enabled===!0&&an.isPresenting===!0&&(an.cameraAutoUpdate===!0&&an.updateCamera(t),t=an.getCamera()),e.isScene===!0&&e.onBeforeRender(b,e,t,E),_=st.get(e,y.length),_.init(t),y.push(_),ce.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),oe.setFromProjectionMatrix(ce,sn,t.reversedDepth),se=this.localClippingEnabled,R=ut.init(this.clippingPlanes,se),g=ot.get(e,v.length),g.init(),v.push(g),an.enabled===!0&&an.isPresenting===!0){let e=b.xr.getDepthSensingMesh();e!==null&&_n(e,t,-1/0,b.sortObjects)}_n(e,t,0,b.sortObjects),g.finish(),b.sortObjects===!0&&g.sort(re,ie),(z=an.enabled===!1||an.isPresenting===!1||an.hasDepthSensing()===!1)&&ft.addToRenderList(g,e),this.info.render.frame++,R===!0&&ut.beginShadows();let n=_.state.shadowsArray;dt.render(n,e,t),R===!0&&ut.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=g.opaque,i=g.transmissive;if(_.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)nr(r,i,e,n[t]);z&&ft.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];tr(g,e,r,r.viewport)}}else i.length>0&&nr(r,i,e,t),z&&ft.render(e),tr(g,e,t);E!==null&&T===0&&(W.updateMultisampleRenderTarget(E),W.updateRenderTargetMipmap(E)),e.isScene===!0&&e.onAfterRender(b,e,t),_t.resetDefaultState(),D=-1,O=null,y.pop(),y.length>0?(_=y[y.length-1],R===!0&&ut.setGlobalState(b.clippingPlanes,_.state.camera)):_=null,v.pop(),g=v.length>0?v[v.length-1]:null};function _n(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)_.pushLight(e),e.castShadow&&_.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||oe.intersectsSprite(e)){r&&ue.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ce);let t=nt.update(e),i=e.material;i.visible&&g.push(e,t,i,n,ue.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||oe.intersectsObject(e))){let t=nt.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),ue.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ue.copy(e.boundingSphere.center)),ue.applyMatrix4(e.matrixWorld).applyMatrix4(ce)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&g.push(e,t,s,n,ue.z,o)}}else i.visible&&g.push(e,t,i,n,ue.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)_n(i[e],t,n,r)}function tr(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;_.setupLightsView(n),R===!0&&ut.setGlobalState(b.clippingPlanes,n),r&&H.viewport(k.copy(r)),i.length>0&&rr(i,t,n),a.length>0&&rr(a,t,n),o.length>0&&rr(o,t,n),H.buffers.depth.setTest(!0),H.buffers.depth.setMask(!0),H.buffers.color.setMask(!0),H.setPolygonOffset(!1)}function nr(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;_.state.transmissionRenderTarget[r.id]===void 0&&(_.state.transmissionRenderTarget[r.id]=new sl(1,1,{generateMipmaps:!0,type:V.has(`EXT_color_buffer_half_float`)||V.has(`EXT_color_buffer_float`)?ct:rn,minFilter:en,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:A.workingColorSpace}));let i=_.state.transmissionRenderTarget[r.id],o=r.viewport||k;i.setSize(o.z*b.transmissionResolutionScale,o.w*b.transmissionResolutionScale);let s=b.getRenderTarget(),c=b.getActiveCubeFace(),l=b.getActiveMipmapLevel();b.setRenderTarget(i),b.getClearColor(ee),(te=b.getClearAlpha())<1&&b.setClearColor(0xffffff,.5),b.clear(),z&&ft.render(n);let u=b.toneMapping;b.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),_.setupLightsView(r),R===!0&&ut.setGlobalState(b.clippingPlanes,r),rr(e,n,r),W.updateMultisampleRenderTarget(i),W.updateRenderTargetMipmap(i),V.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,ir(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(W.updateMultisampleRenderTarget(i),W.updateRenderTargetMipmap(i))}b.setRenderTarget(s,c,l),b.setClearColor(ee,te),d!==void 0&&(r.viewport=d),b.toneMapping=u}function rr(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=a.group,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&ir(o,t,n,s,l,c)}}function ir(e,t,n,r,i,a){e.onBeforeRender(b,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(b,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,b.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,b.renderBufferDirect(n,t,r,i,e,a),i.side=2):b.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(b,t,n,r,i,a)}function ar(e,t,n){t.isScene!==!0&&(t=de);let r=U.get(e),i=_.state.lights,a=_.state.shadowsArray,o=i.state.version,s=it.getParameters(e,i.state,a,t,n),c=it.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?ge:G).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,dn),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return sr(e,s),u}else s.uniforms=it.getUniforms(e),e.onBeforeCompile(s,b),u=it.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=ut.uniform),sr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function or(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=mg.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function sr(e,t){let n=U.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function cr(e,t,n,r,i){t.isScene!==!0&&(t=de),W.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=E===null?b.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:rt,c=(r.isMeshStandardMaterial?ge:G).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(m=b.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,g=h===void 0?0:h.length,v=U.get(r),y=_.state.lights;if(R===!0&&(se===!0||e!==O)){let t=e===O&&r.id===D;ut.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ut.numPlanes||v.numIntersection!==ut.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==g&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=ar(r,t,i));let C=!1,w=!1,T=!1,k=S.getUniforms(),A=v.uniforms;if(H.useProgram(S.program)&&(T=w=C=!0),r.id!==D&&(D=r.id,w=!0),C||O!==e){H.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(B,`projectionMatrix`,e.projectionMatrix),k.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(B,le.setFromMatrixPosition(e.matrixWorld)),me.logarithmicDepthBuffer&&k.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),O!==e&&(O=e,T=w=!0)}if(i.isSkinnedMesh){k.setOptional(B,i,`bindMatrix`),k.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(B,`boneTexture`,e.boneTexture,W))}i.isBatchedMesh&&(k.setOptional(B,i,`batchingTexture`),k.setValue(B,`batchingTexture`,i._matricesTexture,W),k.setOptional(B,i,`batchingIdTexture`),k.setValue(B,`batchingIdTexture`,i._indirectTexture,W),k.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(B,`batchingColorTexture`,i._colorsTexture,W));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&pt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(B,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),w&&(k.setValue(B,`toneMappingExposure`,b.toneMappingExposure),v.needsLights&&lr(A,T),a&&r.fog===!0&&at.refreshFogUniforms(A,a),at.refreshMaterialUniforms(A,r,P,ne,_.state.transmissionRenderTarget[e.id]),mg.upload(B,or(v),A,W)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(mg.upload(B,or(v),A,W),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(B,`center`,i.center),k.setValue(B,`modelViewMatrix`,i.modelViewMatrix),k.setValue(B,`normalMatrix`,i.normalMatrix),k.setValue(B,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];tn.update(n,S),tn.bind(n,S)}}return S}function lr(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(e,t,n){let r=U.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),U.get(e.texture).__webglTexture=t,U.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=U.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let ur=B.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){E=e,w=t,T=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=U.get(e);if(s.__useDefaultFramebuffer!==void 0)H.bindFramebuffer(B.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)W.setupRenderTarget(e);else if(s.__hasExternalTextures)W.rebindTextures(e,U.get(e.texture).__webglTexture,U.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&U.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);W.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=U.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&W.useMultisampledRTT(e)===!1?U.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,k.copy(e.viewport),j.copy(e.scissor),M=e.scissorTest}else k.copy(F).multiplyScalar(P).floor(),j.copy(I).multiplyScalar(P).floor(),M=ae;if(n!==0&&(i=ur),H.bindFramebuffer(B.FRAMEBUFFER,i)&&r&&H.drawBuffers(e,i),H.viewport(k),H.scissor(j),H.setScissorTest(M),a){let r=U.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=t;for(let t=0;t<e.textures.length;t++){let i=U.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=U.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}D=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){H.bindFramebuffer(B.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(!me.textureFormatReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!me.textureTypeReadable(l)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&(e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s),B.readPixels(t,n,r,i,gt.convert(c),gt.convert(l),a))}finally{let e=E===null?null:U.get(E).__webglFramebuffer;H.bindFramebuffer(B.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,r,i,a,o,s,c=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let l=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&s!==void 0&&(l=l[s]),l){if(t>=0&&t<=e.width-i&&r>=0&&r<=e.height-a){H.bindFramebuffer(B.FRAMEBUFFER,l);let s=e.textures[c],u=s.format,d=s.type;if(!me.textureFormatReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!me.textureTypeReadable(d))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,f),B.bufferData(B.PIXEL_PACK_BUFFER,o.byteLength,B.STREAM_READ),e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+c),B.readPixels(t,r,i,a,gt.convert(u),gt.convert(d),0);let p=E===null?null:U.get(E).__webglFramebuffer;H.bindFramebuffer(B.FRAMEBUFFER,p);let m=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await n(B,m,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,f),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,o),B.deleteBuffer(f),B.deleteSync(m),o}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;W.setTexture2D(e,0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),H.unbindTexture()};let dr=B.createFramebuffer(),fr=B.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){a===null&&(i===0?a=0:(_e(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=gt.convert(t.format),_=gt.convert(t.type),v;t.isData3DTexture?(W.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(W.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(W.setTexture2D(t,0),v=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=B.getParameter(B.UNPACK_ROW_LENGTH),b=B.getParameter(B.UNPACK_IMAGE_HEIGHT),x=B.getParameter(B.UNPACK_SKIP_PIXELS),S=B.getParameter(B.UNPACK_SKIP_ROWS),C=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,l),B.pixelStorei(B.UNPACK_SKIP_ROWS,u),B.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=U.get(e),r=U.get(t),h=U.get(n.__renderTarget),g=U.get(r.__renderTarget);H.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,U.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,U.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,o,s,f,p,o,s,B.DEPTH_BUFFER_BIT,B.NEAREST);H.bindFramebuffer(B.READ_FRAMEBUFFER,null),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||U.has(e)){let n=U.get(e),r=U.get(t);H.bindFramebuffer(B.READ_FRAMEBUFFER,dr),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,fr);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,o,s,f,p,o,s,B.COLOR_BUFFER_BIT,B.NEAREST);H.bindFramebuffer(B.READ_FRAMEBUFFER,null),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);B.pixelStorei(B.UNPACK_ROW_LENGTH,y),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),B.pixelStorei(B.UNPACK_SKIP_PIXELS,x),B.pixelStorei(B.UNPACK_SKIP_ROWS,S),B.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&B.generateMipmap(v),H.unbindTexture()},this.initRenderTarget=function(e){U.get(e).__webglFramebuffer===void 0&&W.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?W.setTextureCube(e,0):e.isData3DTexture?W.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?W.setTexture2DArray(e,0):W.setTexture2D(e,0),H.unbindTexture()},this.resetState=function(){w=0,T=0,E=null,H.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=A._getDrawingBufferColorSpace(e),t.unpackColorSpace=A._getUnpackColorSpace()}},_0=new WeakMap,ev=class extends g0{constructor(e){super(e),_0.set(e.canvas,this);let t=this.render.bind(this);this.render=(e,n)=>{if(!this.present)return t(e,n);this.present(e,n,(r=n)=>t(e,r))}}};function tv(e,t){return e.set(t>>16,t>>8&255,t&255).divideScalar(255)}var nv=class{source;lights;scene=new ou;camera=new mr;uniforms={frame:{value:null},lights:{value:null},count:{value:0},size:{value:new l},ambient:{value:new x},tint:{value:new x},darkness:{value:0},glow:{value:0},vignette:{value:0},linearTarget:{value:!1}};quad=new gr(new lu(2,2),new eu({uniforms:this.uniforms,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
      void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }`,fragmentShader:`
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
          shade*=1.-light.w*max(0.,1.-d);
          if(d<.65) emission+=texelFetch(lights,ivec2(1,i),0).rgb*.22*light.w;
        }
        vec3 c=clamp(mix(src.rgb,ambient,shade)+emission,0.,1.);
        float r=min(size.x,size.y);
        float edge=clamp((length(p-.5*size)-.25*r)/(.72*max(size.x,size.y)-.25*r),0.,1.);
        c=clamp(c*tint*(1.+glow),0.,1.)*(1.-.85*vignette*edge);
        gl_FragColor=vec4(c,src.a);
        if(linearTarget) gl_FragColor=sRGBTransferEOTF(gl_FragColor);
      }`}));constructor(){this.quad.frustumCulled=!1,this.scene.add(this.quad)}draw(e,t){let n=t.effects,r=this.uniforms,i=e.getRenderTarget();if(!i&&e.getContext().getContextAttributes()?.alpha===!1)throw Error(`Screen effects require an RGBA WebGL2 context`);let{width:a,height:o}=i??e.domElement;this.source&&this.source.image.width===a&&this.source.image.height===o||(this.source?.dispose(),this.source=new su(a,o));let s=n.lights??[];if(s.length>e.capabilities.maxTextureSize)throw RangeError(`Too many lights`);if(!this.lights||this.lights.image.height<s.length){this.lights?.dispose();let e=Math.max(1,s.length);this.lights=new tr(new Float32Array(e*8),2,e,k,pe),this.lights.needsUpdate=!0}let c=this.lights.image.data;s.forEach(({x:e,y:t,radius:n,intensity:r,color:i},a)=>{c.set([e,t,n,r,(i>>16)/255,(i>>8&255)/255,(i&255)/255,1],8*a)}),s.length&&(this.lights.needsUpdate=!0),r.linearTarget.value=!!i,r.frame.value=this.source,r.lights.value=this.lights,r.count.value=s.length,r.size.value.set(t.width,t.height),tv(r.ambient.value,n.ambient??329748),tv(r.tint.value,n.tint??0xffffff),r.darkness.value=n.darkness??0,r.glow.value=n.glow??0,r.vignette.value=n.vignette??0,e.state.activeTexture(e.getContext().TEXTURE0),e.copyFramebufferToTexture(this.source);let l=e.autoClear;e.autoClear=!1;try{e.render(this.scene,this.camera)}finally{e.autoClear=l}}dispose(){this.source?.dispose(),this.lights?.dispose(),this.quad.geometry.dispose(),this.quad.material.dispose()}},rv=class{mesh=new gr(new z,new _n({transparent:!0,vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2,forceSinglePass:!0}));capacity=0;count=0;tint=new L;constructor(){this.mesh.frustumCulled=!1,this.mesh.material.onBeforeCompile=e=>{e.vertexShader=`attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
mask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;`),e.fragmentShader=`flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
          #ifdef CANVAS_UPLOAD
            vec4 texel = texture2D(map, vMapUv);
            if (texel.a > 0.) texel.rgb /= texel.a;
            diffuseColor *= sRGBTransferEOTF(texel);
          #else
            #include <map_fragment>
          #endif
        `).replace(`#include <opaque_fragment>`,`
          if(mask.z != 0.){
            float r=length(mask.xy);
            float d=abs(mask.z)-r;
            if(mask.w>0.) d=min(d,mask.w-d);
            diffuseColor.a*=clamp(.5+sign(mask.z)*d/max(fwidth(r),.0001),0.,1.);
          }
          vec2 clipQuad[4]=vec2[4](boundsA.xy,boundsA.zw,boundsB.xy,boundsB.zw);
          bool pos=false,neg=false;
          for(int i=0;i<4;i++){
            vec2 a=clipQuad[i], b=clipQuad[(i+1)%4];
            float crossZ=(b.x-a.x)*(point.y-a.y)-(b.y-a.y)*(point.x-a.x);
            pos=pos||crossZ>0.; neg=neg||crossZ<0.;
          }
          if(pos&&neg) discard;
          #include <opaque_fragment>
        `)}}blend;begin(e,t,n){this.blend=n,this.count=0,this.mesh.renderOrder=t;let r=this.mesh.material;!!r.map!=!!e&&(r.needsUpdate=!0),r.defines??={};let i=e?.colorSpace===``;i!==!!r.defines.CANVAS_UPLOAD&&(i?r.defines.CANVAS_UPLOAD=1:delete r.defines.CANVAS_UPLOAD,r.needsUpdate=!0),r.map=e,r.blending=n===`multiply`?5:n===`additive`?2:1,r.blendSrc=208,r.blendDst=205,r.blendSrcAlpha=201,r.premultipliedAlpha!==(n===`multiply`)&&(r.premultipliedAlpha=n===`multiply`,r.needsUpdate=!0)}append(e){let{x:t,y:n,width:r,height:i,clip:a,crop:o,image:s}=e,c=a?Math.max(t,a[0]):t,l=a?Math.max(n,a[1]):n,u=a?Math.min(t+r,a[0]+a[2]):t+r,d=a?Math.min(n+i,a[1]+a[3]):n+i;if(c>=u||l>=d)return;this.count===this.capacity&&this.grow();let{position:f,uv:p,color:m}=this.mesh.geometry.attributes,h=this.count++*4;f.setXYZ(h,c,l,0),f.setXYZ(h+1,c,d,0),f.setXYZ(h+2,u,d,0),f.setXYZ(h+3,u,l,0);let{coverage:g,clipA:_,clipB:v}=this.mesh.geometry.attributes,y=e.polygon;for(let t=h;t<h+4;t++){y?(_.setXYZW(t,y[0],y[1],y[2],y[3]),v.setXYZW(t,y[4],y[5],y[6],y[7])):(_.setXYZW(t,0,0,0,0),v.setXYZW(t,0,0,0,0));let n=e.circle;n?g.setXYZW(t,f.getX(t)-n[0],f.getY(t)-n[1],n[2],n[3]):g.setXYZW(t,0,0,0,0)}if(e.transform){let t=e.transform,n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5];for(let e=h;e<h+4;e++){let t=f.getX(e),c=f.getY(e);f.setXY(e,n*t+i*c+o,r*t+a*c+s)}}let b=s&&`naturalWidth`in s?s.naturalWidth:s?.width??1,x=s&&`naturalHeight`in s?s.naturalHeight:s?.height??1,S=o?.[0]??0,C=o?.[1]??0,w=o?.[2]??b,T=o?.[3]??x,E=(S+(c-t)/r*w)/b,D=(S+(u-t)/r*w)/b,O=(C+(l-n)/i*T)/x,k=(C+(d-n)/i*T)/x;p.setXY(h,E,O),p.setXY(h+1,E,k),p.setXY(h+2,D,k),p.setXY(h+3,D,O),this.tint.setHex(e.color??0xffffff);for(let t=h;t<h+4;t++)m.setXYZW(t,this.tint.r,this.tint.g,this.tint.b,e.opacity??1)}grow(){this.capacity=Math.max(2,this.capacity*2);let t=new z,n=this.mesh.geometry;for(let[r,i]of[[`position`,3],[`color`,4],[`coverage`,4],[`clipA`,4],[`clipB`,4],[`uv`,2]]){let a=new Float32Array(4*i*this.capacity);n.attributes[r]&&a.set(n.attributes[r].array),t.setAttribute(r,new V(a,i).setUsage(e))}let r=new Uint32Array(6*this.capacity);for(let e=0;e<this.capacity;e++){let t=4*e;r.set([t,t+1,t+2,t,t+2,t+3],6*e)}t.setIndex(new V(r,1)),this.mesh.geometry=t,n.dispose()}finish(){let e=this.mesh.geometry;this.mesh.visible=this.count>0,e.setDrawRange(0,6*this.count);let{position:t,color:n,coverage:r,uv:i,clipA:a,clipB:o}=e.attributes;a.needsUpdate=o.needsUpdate=!0,t.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}},iv=class{renderer;scene=new ou;camera=new cr(0,1,0,1,0,2);batches=[];linearKeys=new WeakMap;textures=new Map;used=new Set;targets=new Map;surfaces=new Map;ray=new gu;worldCamera;cursor=0;effects;constructor(e){this.renderer=e,this.camera.position.z=1}texture(e){if(!e.image&&e.text===void 0)return null;let t=e.image??JSON.stringify([e.text,e.font,e.width,e.height,e.smoothing]);e.image&&e.smoothing&&(t=this.linearKeys.get(e.image)??{},this.linearKeys.set(e.image,t));let n=!this.used.has(t);this.used.add(t);let r=this.textures.get(t);if(r){if(e.dynamic&&e.image&&n){let t=e.image;(r.userData.width!==t.width||r.userData.height!==t.height)&&r.dispose(),r.needsUpdate=!0}return e.image&&(r.userData.width=e.image.width,r.userData.height=e.image.height),r}let i=e.image;if(!i){let t=this.renderer.domElement.ownerDocument.createElement(`canvas`);t.width=Math.ceil(e.width),t.height=Math.ceil(e.height);let n=t.getContext(`2d`);if(!n)throw Error(`Cannot rasterize text`);n.font=e.font??`16px sans-serif`,n.fillStyle=`#fff`,n.textBaseline=`middle`,n.fillText(e.text,0,t.height/2,t.width),i=t}let a=new hn(i);return a.userData.width=i.width,a.userData.height=i.height,a.flipY=!1,a.premultiplyAlpha=!!e.dynamic&&!e.smoothing,a.colorSpace=a.premultiplyAlpha?``:lt,a.generateMipmaps=!1,a.magFilter=a.minFilter=e.smoothing?ut:G,a.needsUpdate=!0,this.textures.set(t,a),a}draw(e){let t=this.cursor,n;for(let t of e.items){if(!t.width||!t.height||t.opacity===0)continue;let e=this.texture(t);n&&n.mesh.material.map===e&&n.blend===(t.blend??`normal`)||((n=this.batches[this.cursor]??=new rv).begin(e,this.cursor++,t.blend??`normal`),this.scene.add(n.mesh)),n.append(t)}for(let e=t;e<this.cursor;e++)this.batches[e].finish();this.camera.right=e.width,this.camera.bottom=e.height,this.camera.updateProjectionMatrix();try{this.renderer.render(this.scene,this.camera)}finally{this.scene.clear()}e.effects&&(this.effects??=new nv).draw(this.renderer,e)}pick(e,t,n){if(!this.worldCamera||!this.surfaces.size||!(e>=0&&e<=1&&t>=0&&t<=1))return null;this.ray.setFromCamera(new l(2*e-1,1-2*t),this.worldCamera);let r=this.ray.intersectObjects(n.children,!0).find(e=>e.object instanceof gr&&e.object.visible);if(!r?.uv)return null;let i=this.surfaces.get(r.object);if(!i)return null;let a=this.targets.get(i);return{node:i,x:r.uv.x*a.width,y:(1-r.uv.y)*a.height}}screen(e,t){let n=this.targets.get(e.node);n||(n=new sl(e.width,e.height,{depthBuffer:!1,magFilter:G,minFilter:G}),this.targets.set(e.node,n)),n.setSize(e.width,e.height),this.surfaces.set(t,e.node),this.renderer.setRenderTarget(n),this.draw(e),this.renderer.setRenderTarget(null);let r=t.material;r.emissiveMap||(r.needsUpdate=!0),r.emissiveMap=n.texture,r.emissive.setHex(0xffffff),r.color.setHex(0)}render(e,t,n,r,i){this.surfaces.clear(),this.worldCamera=t;let a=this.renderer;if(!n.overlays?.length&&!n.screens?.length){this.dispose(),a.render(e,t);return}let o=a.autoClear,s=a.info.autoReset;a.info.autoReset=!1,a.info.reset();try{let o=new Set;for(let e of n.screens??[])o.add(e.node),this.screen(e,r(e.node));for(let[e,t]of this.targets)o.has(e)||(t.dispose(),this.targets.delete(e));a.render(e,t),a.autoClear=!1,n.overlays?.length&&a.clearDepth();for(let e of n.overlays??[])i&&e.capture===!1||this.draw(e)}finally{a.setRenderTarget(null),a.autoClear=o,a.info.autoReset=s,this.end()}}end(){for(;this.batches.length>this.cursor;)this.batches.pop().dispose();this.cursor=0;for(let[e,t]of this.textures)this.used.has(e)||(t.dispose(),this.textures.delete(e));this.used.clear()}dispose(){this.cursor=0,this.used.clear(),this.end();for(let e of this.targets.values())e.dispose();this.targets.clear(),this.surfaces.clear(),this.effects?.dispose(),this.effects=void 0,this.worldCamera=void 0}};function av(e){let t=e.userData.surface;if(t===`skin`||t===`eye`||t===`hair`||t===`oral`||t===`fabric`||t===`standard`)return t;let n=e.name;return/^(bodySkin|paleSkin|headSkin)$/.test(n)?`skin`:n===`eyeBallMat`?`eye`:n===`teethMat`||n===`tongueMat`?`oral`:/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(n)?`hair`:/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(n)?`fabric`:`standard`}function ov(e,t){let n=e.clone(!1);n.name=``,n.position.set(0,0,0),n.quaternion.identity(),n.scale.setScalar(1),n.updateMatrix(),n.morphTargetInfluences=e.morphTargetInfluences,n.castShadow=!1,n.onBeforeRender=()=>{n.receiveShadow=e.receiveShadow};let r=t.clone();return r.transparent=!0,r.depthWrite=!1,r.forceSinglePass=!0,r.alphaTest=.05,r.color=t.color,sv(r,`hair`,!0),n.material=r,e.add(n),r}function sv(e,t,n=!1){!n&&t===`hair`&&e.alphaTest>0&&(e.alphaTest=.62),e.customProgramCacheKey=()=>`studio-1-`+t+(n?`-tips`:``),e.onBeforeCompile=e=>{let r=(t,n)=>{let r=`#include <`+t+`>`;if(!e.fragmentShader.includes(r))throw Error(`Missing studio hook `+t);e.fragmentShader=e.fragmentShader.replace(r,n+`
`+r)};n&&r(`roughnessmap_fragment`,`if (diffuseColor.a >= .62) discard; diffuseColor.a = .85*smoothstep(.05,.62,diffuseColor.a);`),r(`lights_physical_fragment`,`
      #ifdef USE_ROUGHNESSMAP
        vec3 packedMR = texture2D(roughnessMap, vRoughnessMapUv).rgb;
        float cavity = ${t===`fabric`?`1.0`:`packedMR.r`};
        ${t===`fabric`?``:`roughnessFactor = roughness * (.55 + .9 * packedMR.g);`}
      #else
        float cavity = 1.0;
      #endif
      ${t===`skin`?`roughnessFactor = .50;`:``}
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
    `)}}function cv(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey(),i=e instanceof du;e.customProgramCacheKey=()=>r+`-live-fit-1`,e.onBeforeCompile=(e,r)=>{n(e,r),e.uniforms.liveFit={value:t};let a=`uniform float liveFit[10];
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
    `)}}var lv=class{atlas={value:null};style={value:0};grayscale={value:!1};update(e,t){let{instances:n,palette:r,style:i=`material`}=e,a=[`material`,`cel`,`clay`].indexOf(i);if(a<0)throw RangeError(`Invalid live style`);if(!r.length||r.length%16||!r.every(Number.isFinite))throw RangeError(`Invalid skin palette`);if(n){let e=r.length+16;if(e/4>t||n.length>t)throw RangeError(`Live cast exceeds texture limit`);for(let e of n)if(e.model.length!==16||e.palette.length!==r.length||!e.model.every(Number.isFinite)||!e.palette.every(Number.isFinite))throw RangeError(`Invalid live actor matrix or palette`);if(n.length){let t=e/4,r=this.atlas.value;(!r||r.image.width!==t||r.image.height<n.length)&&(r?.dispose(),r=new tr(new Float32Array(e*n.length),t,n.length,k,pe),this.atlas.value=r);let i=r.image.data;n.forEach(({model:t,palette:n},r)=>{i.set(t,r*e),i.set(n,r*e+16)}),r.needsUpdate=!0}}else this.dispose();this.style.value=a,this.grayscale.value=!!e.grayscale}bind(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey()+(t?`-cast`:`-solo`);e.customProgramCacheKey=()=>r,e.onBeforeCompile=(r,i)=>{n(r,i),t&&(r.uniforms.liveAtlas=this.atlas,r.vertexShader=r.vertexShader.replace(`#include <skinning_pars_vertex>`,`
          uniform mat4 bindMatrix, bindMatrixInverse;
          uniform highp sampler2D liveAtlas;
          mat4 liveMatrix(int x) {
            ivec2 p = ivec2(x, gl_InstanceID);
            return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
              texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
          }
          mat4 getBoneMatrix(float i) { return liveMatrix(0) * liveMatrix(4 + int(i)*4); }
        `)),e instanceof du||(r.uniforms.liveStyle=this.style,r.uniforms.liveGray=this.grayscale,r.fragmentShader=`uniform int liveStyle; uniform bool liveGray;
`+r.fragmentShader.replace(`#include <opaque_fragment>`,`
          if (liveStyle == 1) {
            float shade = max(dot(outgoingLight,vec3(.2126,.7152,.0722)),.001);
            outgoingLight *= (floor(min(shade,1.) * 4.) + .5) / (4. * shade);
          }
          if (liveStyle == 2) outgoingLight = vec3(.81,.70,.58) * (.22 + .78 * max(0.,dot(normal,normalize(vec3(.4,.6,1.)))));
          if (liveGray) outgoingLight = vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)));
          #include <opaque_fragment>
        `))}}dispose(){this.atlas.value?.dispose(),this.atlas.value=null}},uv=class{studio;draw=new lv;crowd=!1;group=new rr;maps=new Map;parts;skeleton;lines;fit=new Float32Array(10);retired=[];tips=[];meshes=[];constructor(e,t){this.studio=t,e.add(this.group)}rebuild(t,n,r){if(!n||!Number.isInteger(n))throw RangeError(`Invalid skin palette`);for(let e of t){let t=e.positions.length/3;if(e.joints.some(e=>e>=n))throw RangeError(`Live joint outside palette`);if(e.fitField&&e.fitField.length!==t*40||!Number.isInteger(t)||e.normals.length!==t*3||e.uvs.length!==t*2||e.joints.length!==t*4||e.weights.length!==t*4||e.colors&&e.colors.length!==t*3)throw RangeError(`Inconsistent skin attributes`)}this.clearGeometry(),this.crowd=r;let i=new Set,a=(e,t=!1)=>{if(!e)return null;i.add(e);let n=this.maps.get(e);return n||(n=new hn(e),n.flipY=!1,this.studio&&(n.wrapS=n.wrapT=ht),t&&(n.colorSpace=lt),n.needsUpdate=!0,this.maps.set(e,n)),n},o=new pr(Array.from({length:n},()=>new nr));this.skeleton=o;for(let n of t){let t=r?new mu:new z;t.setIndex(new V(n.indices,1)),t.setAttribute(`position`,new V(n.positions,3).setUsage(e)),t.setAttribute(`normal`,new V(n.normals,3).setUsage(e)),t.setAttribute(`uv`,new V(n.uvs,2)),t.setAttribute(`skinIndex`,new V(n.joints,4)),t.setAttribute(`skinWeight`,new V(n.weights,4)),n.colors&&t.setAttribute(`color`,new V(n.colors,3));let i=a(n.metalRough),s=new dr({vertexColors:!!n.colors,side:2,alphaTest:n.cutoff??0,roughness:n.roughness??.72,metalness:n.metallic??0,map:a(n.albedo,!0),normalMap:a(n.normal),metalnessMap:i,roughnessMap:i});n.color&&s.color.setRGB(...n.color),this.studio&&sv(s,n.surface??av(s));let c=new ur(t,s);c.bind(o,new ln),c.frustumCulled=!1,c.castShadow=c.receiveShadow=!0;let l=this.studio&&n.surface===`hair`&&s.alphaTest>0?ov(c,s):void 0;if(l&&this.tips.push(l),n.fitField){let e=new ir(n.fitField,40);for(let n=0;n<10;n++)t.setAttribute(`field`+n,new sr(e,4,4*n));cv(s,this.fit),l&&cv(l,this.fit)}if(this.draw.bind(s,r),l&&this.draw.bind(l,r),r||n.fitField){let e=new du({depthPacking:un});n.fitField&&cv(e,this.fit),this.draw.bind(e,r),c.customDepthMaterial=e}this.group.add(c),this.meshes.push(c)}for(let[e,t]of this.maps)i.has(e)||(t.dispose(),this.maps.delete(e));this.parts=t}sync(t,n){let{parts:r,palette:i,changed:a,segments:o}=t;if(o&&(o.length%6||!o.every(Number.isFinite)))throw RangeError(`Expected finite diagnostic line endpoint pairs`);this.draw.update(t,n);let s=t.instances!==void 0;if(t.fitWeights){if(t.fitWeights.length!==10||!t.fitWeights.every(Number.isFinite)||t.fitWeights[9]<=0)throw RangeError(`Invalid fit weights`);this.fit.set(t.fitWeights)}else this.fit.fill(0);let c=i.length/16;(this.parts!==r||this.skeleton?.bones.length!==c||this.crowd!==s)&&this.rebuild(r,c,s),this.skeleton.bones.forEach((e,t)=>e.matrixWorld.fromArray(i,t*16));for(let e of this.tips)e.visible=!t.wireframe;if(this.meshes.forEach((e,n)=>{e.visible=t.instances?.length!==0,e.geometry instanceof mu&&(e.geometry.instanceCount=t.instances.length),e.material.wireframe=!!t.wireframe,(!a||a.includes(n))&&(e.geometry.attributes.position.needsUpdate=!0,e.geometry.attributes.normal.needsUpdate=!0)}),o?.length){this.lines||(this.lines=new le(new z,new nn({color:6815707,depthTest:!1,depthWrite:!1,transparent:!0})),this.lines.renderOrder=100,this.lines.frustumCulled=!1,this.group.add(this.lines));let t=this.lines.geometry.attributes.position;(!t||t.array.length<o.length)&&(this.lines.geometry.dispose(),this.lines.geometry=new z,t=new V(new Float32Array(o.length),3).setUsage(e),this.lines.geometry.setAttribute(`position`,t)),this.lines.geometry.setDrawRange(0,o.length/3),t.array.set(o),t.needsUpdate=!0}this.lines&&(this.lines.visible=!!o?.length&&t.instances?.length!==0)}clearGeometry(){this.group.clear(),this.retired.push(...this.tips),this.tips=[];for(let e of this.meshes)e.geometry.dispose(),this.retired.push(e.material),e.customDepthMaterial instanceof du&&this.retired.push(e.customDepthMaterial);this.meshes=[],this.skeleton?.dispose(),this.lines?.geometry.dispose(),this.lines?.material.dispose(),this.lines=this.skeleton=this.parts=void 0}releaseRetired(){for(let e of this.retired)e.dispose();this.retired.length=0}dispose(){this.group.removeFromParent(),this.clearGeometry(),this.draw.dispose(),this.releaseRetired();for(let e of this.maps.values())e.dispose();this.maps.clear()}};function Z(e,t){if(!e)throw Error(`Invalid or unsupported GLB `+t)}function dv(e){return Number.isSafeInteger(e)&&e>=0}function fv(e,t,n){return Z(Array.isArray(e)&&dv(t)&&t<e.length,n+` index `+t),e[t]}function pv(e){let t=new DataView(e),n=e=>t.getUint32(e,!0);Z(e.byteLength>=32&&n(0)===0x46546c67&&n(4)===2,`header`),Z(n(8)===e.byteLength,`file size`);let r=28+n(12);Z(r<=e.byteLength&&r%4==0&&n(16)===0x4e4f534a,`JSON chunk`),Z(n(r-4)===5130562&&r+n(r-8)===e.byteLength&&e.byteLength%4==0,`binary chunk`);let i=JSON.parse(new TextDecoder(`utf-8`,{fatal:!0}).decode(new Uint8Array(e,20,r-28)));Z(i?.asset?.version===`2.0`,`asset version`),Z(!i.extensionsRequired?.length,`required extensions `+i.extensionsRequired),Z(i.buffers?.length===1&&i.buffers[0].uri===void 0,`external buffer`);let a=i.buffers[0].byteLength;Z(dv(a)&&Math.ceil(a/4)*4===e.byteLength-r,`buffer size`);for(let e of i.bufferViews){let t=e.byteOffset??0;Z(e.buffer===0&&dv(t)&&dv(e.byteLength)&&e.byteLength>0&&t+e.byteLength<=a,`buffer view bounds`)}let o=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),s=new Map([[`SCALAR`,1],[`VEC2`,2],[`VEC3`,3],[`VEC4`,4],[`MAT4`,16]]),c=i.accessors.map(e=>{let t=fv(i.bufferViews,e.bufferView,`accessor buffer view`),n=o.get(e.componentType),a=s.get(e.type);Z(n&&a&&!e.sparse&&dv(e.count)&&e.count>0,`accessor layout`);let c=e.byteOffset??0,l=t.byteStride??n*a,u=r+(t.byteOffset??0)+c;return Z(dv(c)&&u%n===0&&dv(l)&&l>=n*a&&l%n===0&&c+(e.count-1)*l+n*a<=t.byteLength,`accessor bounds`),{...e,start:u,stride:l,width:n}});for(let e of i.images??[])Z(e.uri===void 0&&[`image/png`,`image/jpeg`].includes(e.mimeType),`external or unsupported image`),fv(i.bufferViews,e.bufferView,`image buffer view`);for(let e of i.textures??[])fv(i.images,e.source,`texture image`),e.sampler!==void 0&&fv(i.samplers,e.sampler,`texture sampler`);for(let e of i.materials??[])for(let t of[e,e.pbrMetallicRoughness??{}])for(let[e,n]of Object.entries(t))e.endsWith(`Texture`)&&fv(i.textures,n?.index,e);Z(i.scenes.length===1,`multiple scenes`);let l=new Map;i.nodes.forEach((e,t)=>{for(let n of e.children??[])fv(i.nodes,n,`child`),Z(!l.has(n),`multiple parents`),l.set(n,t)});let u=new Set,d=(e,t)=>{fv(i.nodes,e,`node`),Z(t<256&&!u.has(e),`cyclic or deep hierarchy`),u.add(e);for(let n of i.nodes[e].children??[])d(n,t+1)};for(let e of fv(i.scenes,i.scene??0,`scene`).nodes)Z(!l.has(e),`scene root`),d(e,0);Z(u.size===i.nodes.length,`detached or cyclic hierarchy`);for(let e of i.skins??[]){Z(e.joints.length&&new Set(e.joints).size===e.joints.length,`skin joints`);for(let t of e.joints)Z(u.has(t),`skin joint node `+t);if(e.skeleton!==void 0&&Z(u.has(e.skeleton),`skeleton root`),e.inverseBindMatrices!==void 0){let t=fv(c,e.inverseBindMatrices,`bind matrices`);Z(t.type===`MAT4`&&t.componentType===5126&&t.count===e.joints.length,`bind matrices`)}}for(let e of i.nodes){let n=e.skin===void 0?void 0:fv(i.skins,e.skin,`skin`);if(e.mesh!==void 0)for(let r of fv(i.meshes,e.mesh,`mesh`).primitives){r.material!==void 0&&fv(i.materials,r.material,`material`),r.indices!==void 0&&fv(c,r.indices,`indices`);let e=fv(c,r.attributes.POSITION,`POSITION`).count;for(let[t,n]of Object.entries(r.attributes))Z(fv(c,n,t).count===e,t+` count`);if(!n)continue;let a=fv(c,r.attributes.JOINTS_0,`JOINTS_0`),o=fv(c,r.attributes.WEIGHTS_0,`WEIGHTS_0`);Z(o.type===`VEC4`&&a.type===`VEC4`&&!a.normalized&&[5121,5123].includes(a.componentType),`joint layout`);let s=o.componentType===5126;Z(s?!o.normalized:o.normalized&&[5121,5123].includes(o.componentType),`weight layout`);for(let r=0;r<e;r++){let e=0;for(let i=0;i<4;i++){let c=a.start+r*a.stride+i*a.width;Z((a.width===1?t.getUint8(c):t.getUint16(c,!0))<n.joints.length,`JOINTS_0 palette index`);let l=o.start+r*o.stride+i*o.width,u=s?t.getFloat32(l,!0):o.width===1?t.getUint8(l)/255:t.getUint16(l,!0)/65535;Z(Number.isFinite(u)&&u>=0&&u<=1,`skin weight`),e+=u}Z(Math.abs(e-1)<.01,`skin weight sum`)}}}for(let e of i.animations??[]){for(let t of e.samplers)fv(c,t.input,`animation input`),fv(c,t.output,`animation output`);for(let t of e.channels)fv(e.samplers,t.sampler,`animation sampler`),Z(u.has(t.target.node),`animation target`)}}var mv=`modulepreload`,hv=function(e,t){return new URL(e,t).href},gv={},_v={},ey=function(e){return e.pathname.endsWith(`.css`)},ty=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},ny=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=hv(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=ey(i);return ty(gv,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?_v[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:mv,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete _v[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(_v[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},ry=class extends Error{assetId;constructor(e,t,n){super(`GLB `+e+`: `+t,{cause:n}),this.assetId=e,this.name=`AssetError`}};function iy(e){let t=new Set,n=new Set,r=[],i=[],a=new Set;e.traverse(e=>{if(e instanceof nr&&i.push(e),e instanceof ur&&a.add(e.skeleton),e instanceof gr){r.push(e);for(let n of Array.isArray(e.material)?e.material:[e.material])t.add(n)}});for(let e of t)for(let t of Object.values(e))t instanceof hn&&n.add(t);return{meshes:r,bones:i,skins:a,materials:t,textures:n}}function ay(e,t){for(let n of e.scenes){let e=iy(n);for(let t of e.meshes)t.geometry.dispose();for(let t of e.materials)t.dispose();for(let t of e.skins)t.dispose();for(let n of e.textures)n.dispose(),t&&n.image?.close?.()}}function oy(e,t,n){let r=e.clone(e.model.scene),i=new rr;i.add(r);let a=new _r(r),o=new Map,{meshes:s,bones:c,skins:l}=iy(r),u=new Map;function d(e){let t=e.clone();return n&&t instanceof dr&&sv(t,av(t)),t instanceof dr&&u.set(t,t.color.clone()),t}for(let e of s)e.material=Array.isArray(e.material)?e.material.map(d):d(e.material),e instanceof ur&&(e.frustumCulled=!1),n&&e.material instanceof dr&&e.material.alphaTest>0&&av(e.material)===`hair`&&ov(e,e.material);t.add(i);let f;function p(t,n){let r=o.get(t.clip);r||(r=a.clipAction(e.model.animations.find(e=>e.name===t.clip)),o.set(t.clip,r)),r.play(),r.paused=!0;let i=r.getClip().duration;r.time=t.loop===!1?Math.min(i,Math.max(0,t.seconds)):(t.seconds%i+i)%i,r.setEffectiveWeight(n)}return{asset:e,update(e){i.position.set(...e.position??sy),i.rotation.set(...e.rotation??sy),i.scale.setScalar(e.scale??1),e.showSkeleton&&!f&&(f=new ei(r),f.setColors(new L(6422495),new L(0xffc468)),f.frustumCulled=!1,f.renderOrder=100,t.add(f)),f&&(f.visible=!!e.showSkeleton);for(let t of s)t.castShadow=e.castShadow??!0,t.receiveShadow=e.receiveShadow??!0;for(let[t,n]of u){let r=e.colors?.[t.name];typeof r==`number`?t.color.setHex(r):t.color.copy(n)}for(let e of o.values())e.setEffectiveWeight(0);if(e.motions)for(let t of e.motions)p(t,t.weight);else e.motion&&p(e.motion,1-(e.blend?.weight??0)),e.blend&&p(e.blend,e.blend.weight);a.update(0)},joints(){return i.updateMatrixWorld(!0),Object.fromEntries(c.map(e=>[e.name,new x().setFromMatrixPosition(e.matrixWorld).toArray()]))},dispose(){f?.removeFromParent(),f?.dispose(),i.removeFromParent(),a.stopAllAction(),a.uncacheRoot(r);for(let e of iy(r).materials)e.dispose();for(let e of l)e.dispose()}}}var sy=[0,0,0],cy=class{scene;studio;assets=new Map;pending=new Map;actors=new Map;constructor(e,t){this.scene=e,this.studio=t}async load(e,t,n){if(!e||this.pending.has(e)||this.assets.has(e))throw new ry(e,`missing or duplicate ID`);let r=new AbortController;this.pending.set(e,r);let i=()=>r.abort(),a;n?.addEventListener(`abort`,i,{once:!0});try{n?.throwIfAborted();let i=t.slice(0);pv(i);let[{GLTFLoader:o},{clone:s}]=await Promise.all([ny(()=>import(`./GLTFLoader-Bi0ypGvo.js`),__vite__mapDeps([0,1,2]),import.meta.url),ny(()=>import(`./SkeletonUtils-8jk-3055.js`),__vite__mapDeps([3,1,4]),import.meta.url)]);r.signal.throwIfAborted();let c=new lr,l=!1;if(c.onError=()=>{l=!0},a=await new o(c).parseAsync(i,``),r.signal.throwIfAborted(),l)throw Error(`texture decode failed`);let u=iy(a.scene);if(!u.meshes.length)throw Error(`empty scene`);let d=new Set,f=a.animations.map(e=>{if(!e.name||d.has(e.name)||!Number.isFinite(e.duration)||e.duration<=0||!e.validate())throw Error(`invalid animation `+e.name);return d.add(e.name),Object.freeze({name:e.name,duration:e.duration})}),p=Object.freeze({id:e,clips:Object.freeze(f),textures:u.textures.size,joints:Object.freeze(u.bones.map(e=>e.name)),materials:Object.freeze(Array.from(u.materials,e=>e.name))});return this.assets.set(e,{model:a,info:p,clone:s}),p}catch(t){throw a&&ay(a,!0),r.signal.aborted||n?.aborted?new DOMException(`Cancelled GLB `+e,`AbortError`):new ry(e,t instanceof Error?t.message:`decode failed`,t)}finally{n?.removeEventListener(`abort`,i),this.pending.get(e)===r&&this.pending.delete(e)}}unload(e){this.pending.get(e)?.abort(),this.pending.delete(e);let t=this.assets.get(e);if(t){for(let[e,n]of this.actors)n.asset===t&&(n.dispose(),this.actors.delete(e));ay(t.model,!0),this.assets.delete(e)}}sync(e){let t=new Set;for(let n of e){let e=this.assets.get(n.asset);if(!e)throw new ry(n.asset,`not loaded`);if(!n.id||t.has(n.id))throw RangeError(`Duplicate or empty actor ID`);if(t.add(n.id),n.blend&&(!n.motion||n.blend.clip===n.motion.clip||!(n.blend.weight>=0&&n.blend.weight<=1)))throw RangeError(`Invalid crossfade`);if(n.motions&&(n.motion||n.blend||!n.motions.length||new Set(n.motions.map(e=>e.clip)).size!==n.motions.length||n.motions.some(e=>!Number.isFinite(e.weight)||e.weight<0||e.weight>1)||Math.abs(n.motions.reduce((e,t)=>e+t.weight,0)-1)>1e-6))throw RangeError(`Invalid weighted motions`);for(let t of[...n.motions??[],n.motion,n.blend])if(t&&(!Number.isFinite(t.seconds)||!e.info.clips.some(e=>e.name===t.clip)))throw new ry(n.asset,`invalid clip or seconds for `+t.clip);for(let[t,r]of Object.entries(n.colors??{}))if(!e.info.materials.includes(t)||!Number.isInteger(r)||r<0||r>0xffffff)throw new ry(n.asset,`invalid material override `+t)}for(let[e,n]of this.actors)t.has(e)||(n.dispose(),this.actors.delete(e));for(let t of e){let e=this.assets.get(t.asset),n=this.actors.get(t.id);if(n?.asset!==e){let r=oy(e,this.scene,this.studio);n?.dispose(),this.actors.set(t.id,r),n=r}n.update(t)}}joints(e){let t=this.actors.get(e);if(!t)throw RangeError(`Unknown actor `+e);return t.joints()}reset(e){for(let e of this.pending.values())e.abort();this.pending.clear();for(let e of this.actors.values())e.dispose();this.actors.clear();for(let t of this.assets.values())ay(t.model,e);e&&this.assets.clear()}};function Q(e,t){if(!e)throw RangeError(`Invalid 3D `+t)}function ly(e){Q(e.length===3&&e.every(Number.isFinite),`vector`)}function uy(e){Q(Number.isInteger(e)&&e>=0&&e<=0xffffff,`color`)}function dy(e,t){Q([e.width,e.height].every(e=>Number.isFinite(e)&&e>0&&e<=t),`screen dimensions`);let n=e.effects;if(n){for(let e of[n.darkness,n.vignette,n.glow])e!==void 0&&Q(Number.isFinite(e)&&e>=0&&e<=1,`effect strength`);uy(n.ambient??0),uy(n.tint??0xffffff);for(let e of n.lights??[])Q([e.x,e.y,e.radius,e.intensity].every(Number.isFinite)&&e.radius>0&&e.intensity>=0&&e.intensity<=1,`point light`),uy(e.color)}for(let n of e.items){if(n.circle&&Q(n.circle.length===4&&n.circle.every(Number.isFinite),`circle`),n.polygon){Q(n.polygon.length===8,`polygon`);for(let e=0;e<8;e++)Q(Number.isFinite(n.polygon[e]),`polygon`)}n.transform&&Q(n.transform.length===6&&n.transform.every(Number.isFinite),`transform`),n.blend!==void 0&&Q(n.blend===`normal`||n.blend===`additive`||n.blend===`multiply`,`blend`),Q(Number.isFinite(n.x)&&Number.isFinite(n.y)&&Number.isFinite(n.width)&&Number.isFinite(n.height)&&n.width>=0&&n.height>=0,`screen bounds`),uy(n.color??0xffffff);let e=n.opacity??1;if(Q(Number.isFinite(e)&&e>=0&&e<=1,`opacity`),Q(!(n.image&&n.text!==void 0),`ambiguous sprite`),n.text!==void 0&&Q(typeof n.text==`string`&&n.width<=t&&n.height<=t,`text`),n.clip&&Q(n.clip.length===4&&n.clip.every(Number.isFinite)&&n.clip[2]>=0&&n.clip[3]>=0,`clip`),n.crop){let[e,t,r,i]=n.crop;Q(!!n.image&&n.crop.every(Number.isFinite)&&e>=0&&t>=0&&r>0&&i>0&&e+r<=(`naturalWidth`in n.image?n.image.naturalWidth:n.image.width)&&t+i<=(`naturalHeight`in n.image?n.image.naturalHeight:n.image.height),`atlas crop`)}}}function fy(e,t=1/0){let n=e.camera;ly(n.position),ly(n.target),Q(n.position.some((e,t)=>e!==n.target[t]),`camera direction`);let r=n.near??.05,i=n.far??500;Q(r>0&&i>r&&Number.isFinite(i),`clip range`),Q(n.kind===`perspective`?n.fov>0&&n.fov<Math.PI:n.kind===`orthographic`&&n.height>0&&Number.isFinite(n.height),`projection`),uy(e.background??0);let a=e.ambient??1;Q(Number.isFinite(a)&&a>=0,`ambient`),e.sun&&(ly(e.sun.position),Q(e.sun.position.some(e=>e!==0)&&e.sun.intensity>=0&&Number.isFinite(e.sun.intensity),`sun`));for(let t of e.actors??[])t.position&&ly(t.position),t.rotation&&ly(t.rotation),t.scale!==void 0&&Q(Number.isFinite(t.scale)&&t.scale>0,`actor scale`);Q(!(e.live&&e.liveGroups),`ambiguous live groups`);let o=new Map;for(let t of e.nodes){Q(!!t.id&&!o.has(t.id),`node ID`),Q([`group`,`box`,`sphere`].includes(t.shape),`shape`),o.set(t.id,t),t.position&&ly(t.position),t.rotation&&ly(t.rotation),t.scale&&(ly(t.scale),Q(t.scale.every(e=>e>0),`scale`)),uy(t.color??0xffffff);for(let e of[t.roughness??1,t.metalness??0])Q(e>=0&&e<=1,`material`)}let s=new Set;for(let n of e.screens??[])Q(o.get(n.node)?.shape===`box`&&!s.has(n.node),`screen node`),s.add(n.node),dy(n,t),Q(Number.isInteger(n.width)&&Number.isInteger(n.height),`texture dimensions`);for(let n of e.overlays??[])dy(n,t);let c=new Set;for(let t of e.nodes){let e=new Set,n=t;for(;n&&!c.has(n.id)&&(Q(!e.has(n.id),`parent cycle`),e.add(n.id),n.parent!==void 0);)n=o.get(n.parent),Q(!!n,`missing parent`);for(let t of e)c.add(t)}}var py=1e-7,my=class{state;radius;height;walkSpeed;runSpeed;gravity;jumpSpeed;jumpHeld=!1;constructor(e={}){let{position:t=[0,0,0],radius:n=.25,height:r=1.8,walkSpeed:i=2.15,runSpeed:a=4,gravity:o=18,jumpSpeed:s=6}=e;if(t.length!==3||!t.every(Number.isFinite)||![n,r,i,a,o,s].every(e=>Number.isFinite(e)&&e>0))throw RangeError(`Invalid character controller options`);this.radius=n,this.height=r,this.walkSpeed=i,this.runSpeed=a,this.gravity=o,this.jumpSpeed=s,this.state={x:t[0],y:t[1],z:t[2],velocityY:0,heading:Math.PI,grounded:!1,moving:!1,running:!1,distance:0}}step(e,t,n){if(!Number.isFinite(e)||e<0||e>.25)throw RangeError(`Character step must be between 0 and 0.25 seconds`);let r=t.x??0,i=t.z??0;if(![r,i].every(Number.isFinite))throw RangeError(`Invalid character input`);for(let e of n)if(e.min.length!==3||e.max.length!==3||!e.min.every(Number.isFinite)||!e.max.every(Number.isFinite)||!e.min.every((t,n)=>t<e.max[n]))throw RangeError(`Invalid character obstacle`);let a=this.state,o=Math.hypot(r,i),s=o>1?1/o:1,c=t.run?this.runSpeed:this.walkSpeed;t.jump&&!this.jumpHeld&&a.grounded&&(a.velocityY=this.jumpSpeed,a.grounded=!1),this.jumpHeld=!!t.jump;let l=a.x,u=a.z;o>py&&(a.heading=Math.atan2(r,i));let d=e;for(;d>py;){let e=Math.min(d,1/120);d-=e,a.velocityY-=this.gravity*e;let t=[r*s*c*e,a.velocityY*e,i*s*c*e];a.grounded=!1;for(let e=0;e<4&&t.some(e=>Math.abs(e)>py);e++){let e=[a.x,a.y,a.z],r=1,i=-1;for(let a of n){let n=[a.min[0]-this.radius,a.min[1]-this.height,a.min[2]-this.radius],o=[a.max[0]+this.radius,a.max[1],a.max[2]+this.radius],s=-1/0,c=1/0,l=-1;for(let r=0;r<3;r++){if(Math.abs(t[r])<py){if(e[r]<=n[r]+py||e[r]>=o[r]-py){s=1/0;break}continue}let i=(n[r]-e[r])/t[r],a=(o[r]-e[r])/t[r],u=Math.min(i,a),d=Math.max(i,a);u>s&&(s=u,l=r),c=Math.min(c,d)}l>=0&&s>=-1e-7&&s<=c&&c>=0&&s<r&&(r=Math.max(0,s),i=l)}if(a.x+=t[0]*r,a.y+=t[1]*r,a.z+=t[2]*r,i<0)break;i===1&&(t[1]<0&&(a.grounded=!0),a.velocityY=0),t=t.map((e,t)=>t===i?0:e*(1-r))}}let f=Math.hypot(a.x-l,a.z-u);return a.moving=f>py,a.running=a.moving&&!!t.run,a.distance+=f,a}},hy=class{clips;fadeSeconds;current=`idle`;times={idle:0,walk:0,run:0,jump:0};weights={idle:1,walk:0,run:0,jump:0};start={...this.weights};elapsed=0;constructor(e,t=.16){if(this.clips=e,this.fadeSeconds=t,!Object.values(e).every(Boolean)||new Set(Object.values(e)).size!==4||!Number.isFinite(t)||t<=0)throw RangeError(`Invalid character animation configuration`)}step(e,t){if(!Number.isFinite(e)||e<0)throw RangeError(`Invalid animation step`);let n=t.grounded?t.running?`run`:t.moving?`walk`:`idle`:`jump`;n!==this.current&&(this.start={...this.weights},this.current=n,this.elapsed=0,n===`jump`&&(this.times.jump=0)),this.elapsed+=e;let r=Math.min(1,this.elapsed/this.fadeSeconds),i=Object.keys(this.clips);for(let t of i)this.weights[t]=this.start[t]*(1-r)+(t===this.current?r:0),this.weights[t]>0&&(this.times[t]+=e);return{motions:i.filter(e=>this.weights[e]>0).map(e=>({clip:this.clips[e],seconds:this.times[e],loop:e!==`jump`,weight:this.weights[e]}))}}},gy=class{heap=[];before(e,t){return e.priority<t.priority||e.priority===t.priority&&e.order<t.order}push(e){let t=this.heap,n=t.length;for(t.push(e);n>0;){let r=n-1>>1;if(!this.before(e,t[r]))break;t[n]=t[r],n=r}t[n]=e}pop(){let e=this.heap,t=e[0],n=e.pop();if(!n||!e.length)return t;let r=0;for(;r*2+1<e.length;){let t=r*2+1;if(t+1<e.length&&this.before(e[t+1],e[t])&&t++,!this.before(e[t],n))break;e[r]=e[t],r=t}return e[r]=n,t}},_y=class{columns;rows;options;constructor(e){let{minX:t,minZ:n,maxX:r,maxZ:i,cellSize:a,radius:o,height:s,groundY:c=0,obstacles:l}=e;if(![t,n,r,i,a,o,s,c].every(Number.isFinite)||r<=t||i<=n||a<=0||o<=0||s<=0||!Array.isArray(l))throw RangeError(`Invalid navigation grid`);if(this.columns=Math.floor((r-t)/a),this.rows=Math.floor((i-n)/a),!this.columns||!this.rows||this.columns*this.rows>25e4)throw RangeError(`Invalid navigation grid size`);this.options={...e,groundY:c,obstacles:[...l]},this.validateObstacles(l)}validateObstacles(e){for(let t of e)if(t.min.length!==3||t.max.length!==3||!t.min.every(Number.isFinite)||!t.max.every(Number.isFinite)||!t.min.every((e,n)=>e<t.max[n]))throw RangeError(`Invalid navigation obstacle`)}blocked(e,t){let{radius:n,height:r,groundY:i=0}=this.options;return t.some(t=>t.max[1]>i+1e-6&&t.min[1]<i+r&&e.x>t.min[0]-n&&e.x<t.max[0]+n&&e.z>t.min[2]-n&&e.z<t.max[2]+n)}clearSegment(e,t,n){let{radius:r,height:i,groundY:a=0}=this.options;return n.every(n=>{if(n.max[1]<=a+1e-6||n.min[1]>=a+i)return!0;let o=[n.min[0]-r,n.min[2]-r],s=[n.max[0]+r,n.max[2]+r],c=[e.x,e.z],l=[t.x-e.x,t.z-e.z],u=-1/0,d=1/0;for(let e=0;e<2;e++){if(Math.abs(l[e])<1e-9){if(c[e]<=o[e]+1e-7||c[e]>=s[e]-1e-7)return!0;continue}let t=(o[e]-c[e])/l[e],n=(s[e]-c[e])/l[e];u=Math.max(u,Math.min(t,n)),d=Math.min(d,Math.max(t,n))}return!(u>=-1e-7&&u<=d&&d>1e-7&&u<1-1e-7)})}findPath(e,t,n=[]){let r=this.findPathIncremental(e,t,n),i=r.next();for(;!i.done;)i=r.next();return i.value}*findPathIncremental(e,t,n=[],r=128){if(![e.x,e.z,t.x,t.z].every(Number.isFinite))throw RangeError(`Invalid navigation point`);if(!Number.isSafeInteger(r)||r<1||r>25e4)throw RangeError(`Invalid navigation search budget`);e={...e},t={...t},this.validateObstacles(n);let{minX:i,minZ:a,cellSize:o,obstacles:s}=this.options,c=e=>({x:Math.floor((e.x-i)/o),z:Math.floor((e.z-a)/o)}),l=(e,t)=>({x:i+(e+.5)*o,z:a+(t+.5)*o}),u=(e,t)=>e>=0&&t>=0&&e<this.columns&&t<this.rows,d=c(e),f=c(t),p=[...s,...n].map(e=>({min:[...e.min],max:[...e.max]}));if(!u(d.x,d.z)||!u(f.x,f.z)||this.blocked(e,s)||this.blocked(t,p))return[];let m=(e,t)=>{let n=[];for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){let a=t.x+i,o=t.z+r,s=l(a,o);u(a,o)&&!this.blocked(s,p)&&this.clearSegment(e,s,p)&&n.push({x:a,z:o,d:Math.hypot(e.x-s.x,e.z-s.z)})}return n.sort((e,t)=>e.d-t.d),n[0]},h=m(e,d),g=m(t,f);if(!h||!g)return[];let _=(e,t)=>t*this.columns+e,v=_(h.x,h.z),y=_(g.x,g.z),b=new gy,x=new Map([[v,0]]),S=new Map,C=e=>Math.abs(e%this.columns-g.x)+Math.abs(Math.floor(e/this.columns)-g.z),w=0;b.push({id:v,score:0,priority:C(v),order:w++});let T=Math.abs(g.x-h.x)>=Math.abs(g.z-h.z)?Math.sign(g.x-h.x)||1:0,E=T?0:Math.sign(g.z-h.z)||1,D=[[T,E],[-E,T],[E,-T],[-T,-E]],O=0;for(let e=b.pop();e;e=b.pop()){O===r&&(O=0,yield),O++;let n=e.id;if(e.score!==x.get(n))continue;if(n===y){let e=[];for(let t=y;e.push(l(t%this.columns,Math.floor(t/this.columns))),t!==v;t=S.get(t))O===r&&(O=0,yield),O++;return e.reverse(),e.push({...t}),e}let i=n%this.columns,a=Math.floor(n/this.columns);for(let[e,t]of D){let r=i+e,o=a+t,s=_(r,o);if(!u(r,o)||this.blocked(l(r,o),p)||!this.clearSegment(l(i,a),l(r,o),p))continue;let c=x.get(n)+1;c<(x.get(s)??1/0)&&(S.set(s,n),x.set(s,c),b.push({id:s,score:c,priority:c+C(s),order:w++}))}}return[]}},e2=class{grid;controller;retrySeconds;nodesPerStep;status=`idle`;goal;path=[];retry=0;stuck=0;search;constructor(e,t,n=.4,r=128){if(this.grid=e,this.controller=t,this.retrySeconds=n,this.nodesPerStep=r,!Number.isFinite(n)||n<=0||!Number.isSafeInteger(r)||r<1||r>25e4||t.radius!==e.options.radius||t.height!==e.options.height)throw RangeError(`Navigation agent clearance must match its controller`)}setGoal(e){if(e&&![e.x,e.z].every(Number.isFinite))throw RangeError(`Invalid navigation goal`);this.goal=e?{...e}:void 0,this.path=[],this.search=void 0,this.retry=0,this.stuck=0,this.status=e?`planning`:`idle`}*plan(e,t,n){let r=yield*this.grid.findPathIncremental(e,t,n,this.nodesPerStep);if(r.length||!n.length)return r;if(yield,!(yield*this.grid.findPathIncremental(e,t,[],this.nodesPerStep)).length)return[];let i=this.grid.options.cellSize;for(let a=2;a<=4;a++)for(let[o,s]of[[a,0],[0,a],[-a,0],[0,-a],[a,a],[-a,a],[-a,-a],[a,-a]]){let a={x:t.x+o*i,z:t.z+s*i};if(!(Math.hypot(a.x-e.x,a.z-e.z)<i*.75)&&(yield,(r=yield*this.grid.findPathIncremental(e,a,n,this.nodesPerStep)).length))return r}return[]}*detour(e,t,n){let r=t.x-e.x,i=t.z-e.z,a=Math.hypot(r,i);if(a<1e-6)return[];let o=Math.max(this.grid.options.cellSize*2,this.controller.radius*3);for(let t of[1,-1]){let s={x:e.x-i/a*o*t,z:e.z+r/a*o*t},c=yield*this.grid.findPathIncremental(e,s,n,this.nodesPerStep);if(c.length)return c;yield}return[]}step(e,t=[]){if(!Number.isFinite(e)||e<=0||e>.25)throw RangeError(`Invalid navigation step`);let n=this.controller.state,r=[...this.grid.options.obstacles,...t];if(!this.goal)return this.controller.step(e,{},r),this.status=`idle`;if(Math.hypot(this.goal.x-n.x,this.goal.z-n.z)<.04)return this.controller.step(e,{},r),this.path=[],this.search=void 0,this.status=`arrived`;if(this.retry-=e,!this.path.length&&(this.search||this.retry<=0)){this.search||=this.plan({x:n.x,z:n.z},{...this.goal},t);let e=this.search.next();e.done&&(this.search=void 0,this.path=e.value,this.retry=this.path.length?0:this.retrySeconds)}for(;this.path.length&&Math.hypot(this.path[0].x-n.x,this.path[0].z-n.z)<.025;)this.path.shift();let i=this.path[0];if(!i)return this.controller.step(e,{},r),this.status=this.search?`planning`:`blocked`;let a=i.x-n.x,o=i.z-n.z,s=Math.hypot(a,o),c=Math.min(1,s/(this.controller.walkSpeed*e));this.controller.step(e,{x:a/s*c,z:o/s*c},r);let l=s-Math.hypot(i.x-n.x,i.z-n.z);return this.stuck=l>e*.01?0:this.stuck+e,this.stuck>=.25?(this.path=[],this.retry=0,this.stuck=0,t.length&&(this.search=this.detour({x:n.x,z:n.z},{...this.goal},t)),this.status=this.search?`planning`:`blocked`):this.status=`moving`}},t2=class extends Error{code;constructor(e,t){super(`Maverick 3D: `+e,t),this.code=e,this.name=`ViewportError`}},n2=new WeakSet;function r2(e,{studio:t=!1,retain2D:n=!1}={}){if(n2.has(e))throw new t2(`surface-busy`);let r;try{let t=e.getContext(`webgl2`,{antialias:!0,alpha:!0,preserveDrawingBuffer:n});if(!t||t.isContextLost())throw Error(`A working WebGL2 surface is required`);r=new ev({canvas:e,context:t,antialias:!0})}catch(e){throw new t2(`webgl2-unavailable`,{cause:e})}n2.add(e),r.shadowMap.type=2;let i=new ou,a=new iv(r),o=new cy(i,t),s=[],c=new L;i.background=n?null:c,n&&r.setClearColor(0,0);let l=new fr;l.shadow.mapSize.set(1024,1024),l.shadow.normalBias=.015,t&&(l.color.setRGB(1.84/1.88,1,1.94/1.88),l.shadow.intensity=.8,l.shadow.normalBias=.006,l.shadow.bias=-35e-5);let u=new pu;i.add(l,u);let d,f,p=new gn,m=new cr,h=new Map,g=e.width,_=e.height,v=!1,y=!1;function b(){return v?`disposed`:y?`lost`:g&&_?`ready`:`suspended`}function x(){if(v)throw new t2(`disposed`)}function S(e){e.preventDefault(),y=!0,T()}function C(){!(y=r.getContext().isContextLost())&&g&&_&&r.setSize(g,_,!1)}e.addEventListener(`webglcontextlost`,S),e.addEventListener(`webglcontextrestored`,C);function w(e){e.object.removeFromParent(),e.object instanceof gr&&e.object.material.dispose()}function T(){a.dispose();for(let e of s)e.dispose();s.length=0,o.reset(v);for(let e of h.values())w(e);h.clear(),d?.dispose(),f?.dispose(),d=f=void 0,l.shadow.dispose(),l.shadow.map=null}function E(e,t){let n=new Set(e.map(e=>e.id));for(let[e,t]of h)n.has(e)||(w(t),h.delete(e));for(let t of e){let e=h.get(t.id);if(e?.shape===t.shape)continue;e&&w(e);let n=t.shape===`group`?new rr:new gr(t.shape===`box`?d??=new ul:f??=new uu(.5,32,24),new dr);h.set(t.id,{shape:t.shape,object:n})}let r=e=>e.parent===void 0?i:h.get(e.parent).object;for(let t of e){let e=h.get(t.id).object;e.parent!==r(t)&&e.removeFromParent()}for(let n of e){let e=h.get(n.id).object;e.parent||r(n).add(e),e.position.set(...n.position??i2),e.rotation.set(...n.rotation??i2),e.scale.set(...n.scale??a2),e instanceof gr&&(e.material.emissiveMap&&!t?.some(e=>e.node===n.id)&&(e.material.emissiveMap=null,e.material.emissive.setHex(0),e.material.needsUpdate=!0),e.material.color.setHex(n.color??0xffffff),e.material.roughness=n.roughness??.65,e.material.metalness=n.metalness??0,e.castShadow=n.castShadow??!0,e.receiveShadow=n.receiveShadow??!0)}}function D(e){let{render:t,memory:n}=r.info;return{status:b(),draws:e?t.calls:0,triangles:e?t.triangles:0,textures:n.textures,geometries:n.geometries}}function O(e,{capture:d=!1,clear:f=!0}={}){if(x(),b()!==`ready`)return D(!1);fy(e,r.capabilities.maxTextureSize),o.sync(e.actors??[]);let v=e.liveGroups??(e.live?[e.live]:[]);for(;s.length>v.length;)s.pop().dispose();v.forEach((e,n)=>{(s[n]??=new uv(i,t)).sync(e,r.capabilities.maxTextureSize)}),E(e.nodes,e.screens),c.setHex(e.background??1382950),u.intensity=e.ambient??1,l.visible=!!e.sun,l.castShadow=r.shadowMap.enabled=!!e.sun?.shadows,e.sun&&(l.position.set(...e.sun.position),l.intensity=e.sun.intensity);let y=e.camera,S=g/_,C=y.kind===`perspective`?p:m;y.kind===`perspective`?(p.fov=y.fov*180/Math.PI,p.aspect=S):(m.top=y.height/2,m.bottom=-m.top,m.right=m.top*S,m.left=-m.right),C.near=y.near??.05,C.far=y.far??500,C.position.set(...y.position),C.lookAt(...y.target),C.updateProjectionMatrix();try{n&&(r.autoClear=f),a.render(i,C,e,e=>h.get(e).object,d)}finally{for(let e of s)e.releaseRetired()}return D(!0)}return{async loadGLB(e,t,n){if(x(),y)throw Error(`Wait for WebGL restoration before loading`);return o.load(e,t,n)},unloadGLB(e){x(),o.unload(e)},joints(e){return x(),o.joints(e)},get status(){return b()},resize(e,t,n=1){if(x(),![e,t,n].every(Number.isFinite)||e<0||t<0||n<=0)throw RangeError(`Invalid size`);let i=Math.floor(e*n),a=Math.floor(t*n);if(i>r.capabilities.maxTextureSize||a>r.capabilities.maxTextureSize)throw RangeError(`Size exceeds texture limit`);(g!==i||_!==a)&&(g=i,_=a,!y&&i&&a&&r.setSize(i,a,!1))},render:O,render2D(e,t=0){return O({nodes:[],background:t,overlays:[e],camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}})},pickScreen(e,t){return x(),b()===`ready`?a.pick(e,t,i):null},sample(e,t){if(x(),!Number.isFinite(e))throw RangeError(`Invalid time`);return b()===`ready`?O(t(e)):D(!1)},dispose(){v||(v=!0,e.removeEventListener(`webglcontextlost`,S),e.removeEventListener(`webglcontextrestored`,C),T(),i.clear(),r.dispose(),n2.delete(e))}}}var i2=[0,0,0],a2=[1,1,1],o2=Object.freeze([{x:-2.6,z:-1.6},{x:2.6,z:-1.6},{x:-2.6,z:1.6},{x:2.6,z:1.6}]),s2=2.15,c2=4,l2=.8,u2=(e,t,n,r,i,a)=>({min:[e-r/2,t-i/2,n-a/2],max:[e+r/2,t+i/2,n+a/2]}),d2=[u2(0,-.09,0,13.2,.18,9.1),u2(-6.6,1.65,0,.16,3.3,9.1),u2(6.6,1.65,0,.16,3.3,9.1),u2(0,1.65,-4.55,13.2,3.3,.16),u2(0,1.65,4.55,13.2,3.3,.16),u2(-5.25,.48,-3.55,1,.96,.6),u2(5.75,.24,-3.7,.44,.48,.44),...o2.flatMap(({x:e,z:t})=>[u2(e,.42,t,1.9,.84,.96),u2(e,.55,t+1.05,.55,1.1,.65)])];function f2(e,t,n){if(!Number.isFinite(t)||t<=0)return;e.time+=t;let r=Number(!!n.right)-Number(!!n.left),i=Number(!!n.down)-Number(!!n.up),a=Number.isFinite(n.cameraYaw)?n.cameraYaw:0,o=r*Math.cos(a)+i*Math.sin(a),s=i*Math.cos(a)-r*Math.sin(a),c=e.people.map(e=>u2(e.x,.9,e.z,.5,1.8,.5));e.controller.step(t,{x:o,z:s,run:n.run,jump:n.jump},[...d2,...c]),e.playerMotion=e.animator.step(t,e.player);for(let n of e.people){let r=[e.player,...e.people.filter(e=>e!==n)].map(e=>u2(e.x,.9,e.z,.5,1.8,.5)),i=n.navigator.step(t,r),a=n.body.state;if(n.x=a.x,n.z=a.z,n.heading=a.heading,n.distance=a.distance,n.motion=n.animator.step(t,a),i===`arrived`){n.target=(n.target+1)%n.route.length;let[e,t]=n.route[n.target];n.navigator.setGoal({x:e,z:t})}}}var p2={scale:1,shadows:!0},m2,h2=document.getElementById(`hud`),g2=document.getElementById(`hud`),_2=document.getElementById(`status`),e4=new Set,t4=function(){let e=new my({position:[0,0,3.25],walkSpeed:s2,runSpeed:c2});e.step(1/120,{},d2);let t=new _y({minX:-6.3,minZ:-4.2,maxX:6.3,maxZ:4.2,cellSize:.35,radius:.25,height:1.8,obstacles:d2}),n=(e,n,r,i,a)=>{let o=new my({position:[r,0,i],walkSpeed:l2});o.step(1/120,{},d2);let s=new e2(t,o);return s.setGoal({x:a[0][0],z:a[0][1]}),{id:e,asset:n,x:r,z:i,heading:0,distance:0,target:0,route:a,body:o,navigator:s,animator:new hy({idle:`idle`,walk:`walk`,run:`run`,jump:`jump`}),motion:{motions:[{clip:`idle`,seconds:0,weight:1}]}}};return{time:0,controller:e,player:e.state,animator:new hy({idle:`idle`,walk:`walk`,run:`run`,jump:`jump`}),playerMotion:{motions:[{clip:`idle`,seconds:0,weight:1}]},people:[n(`colleague-1`,`amara`,-5.1,-3,[[5.1,-3],[-5.1,3]]),n(`colleague-2`,`rowan`,5.1,3,[[-5.1,3],[5.1,-3]]),n(`colleague-3`,`amara`,-.9,-3,[[5.1,3],[-.9,-3]]),n(`colleague-4`,`rowan`,.9,2.6,[[-5.1,3],[.9,-3]])]}}(),n4,r4=new Map,i4,a4,o4=new AbortController,s4=(e,t,n,r={})=>e.addEventListener(t,n,{...r,signal:o4.signal}),c4={yaw:0,pitch:Math.atan2(10.35,14.35),distance:Math.hypot(10.35,14.35)},l4=!1,u4=0,d4=0,f4=!1;function $(e,t,n,r,i={}){return{id:e,shape:`box`,position:t,scale:n,color:r,roughness:.75,...i}}var p4=[$(`floor`,[0,-.09,0],[13.2,.18,9.1],9018021,{receiveShadow:!0}),$(`back-wall`,[0,1.65,-4.55],[13.2,3.3,.16],0xe1e5e2),$(`left-wall`,[-6.6,1.65,0],[.16,3.3,9.1],0xcbd5d5),$(`right-wall`,[6.6,1.65,0],[.16,3.3,9.1],0xcbd5d5),$(`window-left`,[-3.6,2.05,-4.43],[3.3,1.55,.08],7973569,{metalness:.05}),$(`window-right`,[2.2,2.05,-4.43],[3.3,1.55,.08],7973569,{metalness:.05}),$(`window-frame-left`,[-3.6,2.05,-4.36],[.07,1.6,.08],0xeaf4f2),$(`window-frame-right`,[2.2,2.05,-4.36],[.07,1.6,.08],0xeaf4f2),$(`door`,[5.1,1.2,-4.42],[1.15,2.4,.1],7957080),$(`printer-cabinet`,[-5.25,.48,-3.55],[1,.96,.6],5926267),$(`printer`,[-5.25,1.04,-3.55],[.76,.3,.48],0xe0e5e3),$(`printer-output`,[-5.25,1.18,-3.34],[.54,.04,.22],0xf7faf6),$(`plant-pot`,[5.75,.24,-3.7],[.44,.48,.44],9993576),{id:`plant`,shape:`sphere`,position:[5.75,.86,-3.7],scale:[.9,1.1,.9],color:5407581}];for(let[e,t]of o2.entries()){let{x:n,z:r}=t,i=`desk-${e}`;p4.push($(`${i}-top`,[n,.78,r],[1.9,.1,.96],0xc4a17e),$(`${i}-leg-left`,[n-.82,.38,r],[.1,.76,.8],5595499),$(`${i}-leg-right`,[n+.82,.38,r],[.1,.76,.8],5595499),$(`${i}-monitor`,[n,1.14,r-.27],[.74,.44,.08],2636621),$(`${i}-screen`,[n,1.14,r-.22],[.64,.34,.02],e%2?9095105:8696529),$(`${i}-stand`,[n,.91,r-.27],[.08,.2,.08],4543583),$(`${i}-keyboard`,[n,.86,r+.18],[.66,.04,.2],0xdde3df),$(`${i}-phone`,[n+.67,.87,r+.04],[.22,.1,.26],3621969),$(`${i}-chair-seat`,[n,.46,r+1.02],[.55,.12,.55],4479337),$(`${i}-chair-back`,[n,.8,r+1.26],[.55,.65,.09],4479337),$(`${i}-chair-base`,[n,.23,r+1.02],[.09,.46,.09],3358280))}function m4(e,t,n){return{id:n,asset:t,position:[e.x,e.y??0,e.z],rotation:[0,e.heading,0],colors:{top:{player:0xd7a957,"colleague-1":6520222,"colleague-2":0x9d6c70,"colleague-3":7180919,"colleague-4":9271966}[n]},...n===`player`?t4.playerMotion:e.motion}}function h4(){let e=Math.cos(c4.pitch)*c4.distance;return{camera:{kind:`perspective`,position:[Math.sin(c4.yaw)*e,.35+Math.sin(c4.pitch)*c4.distance,-.15+Math.cos(c4.yaw)*e],target:[0,.35,-.15],fov:.72},background:2107958,ambient:1,sun:{position:[3.3,8,4],intensity:2,shadows:p2.shadows},nodes:[...p4,{id:`player-marker`,shape:`sphere`,position:[t4.player.x,t4.player.y+2.05,t4.player.z],scale:[.18,.18,.18],color:0xffd26a,castShadow:!1}],actors:[m4(t4.player,`rowan`,`player`),...t4.people.map(e=>m4(e,e.asset,e.id))]}}function g4(){let e=h2.getBoundingClientRect();n4.resize(e.width,e.height,Math.min(devicePixelRatio||1,2)*p2.scale)}var _4=`Welcome to the office. Tap the gold square on the monitor to score.`,e3={dialogue:0,score:0,muted:!1,target:12,menuTime:0},t3=(e,t,n,r,i,a=1)=>({x:e,y:t,width:n,height:r,color:i,opacity:a}),n3=(e,t,n,r,i,a=0xffffff)=>({x:e,y:t,width:n,height:r,text:i,color:a,font:`bold 24px sans-serif`}),r3=e=>({width:960,height:640,items:e}),i3=new URLSearchParams(location.search).has(`flat`),a3=[],o3,s3=window.speechSynthesis;function c3(){!s3||e3.muted||document.hidden||(o3=new SpeechSynthesisUtterance(_4),o3.lang=`en-US`,s3.speak(o3))}function l3(){o3&&s3.cancel(),o3=void 0}function u3(){e4.clear(),f4=l4=!1}function d3(){return{node:`desk-0-screen`,width:160,height:80,items:[t3(0,0,160,80,1122617),t3(0,65,160,2,5167802),t3(e3.target,30,30,30,0xffc443),n3(4,3,80,20,`Hits `+e3.score)]}}function f3(){let e=e3.dialogue%2.3<.12;return r3([t3(66,478,828,132,793901,.97),t3(66,478,6,132,6676166),t3(88,494,100,100,4948624),t3(106,507,64,66,0xf0b888),t3(102,502,72,18,3483194),t3(102,514,12,30,3483194),t3(121,535,6,e?2:8,3483194),t3(151,535,6,e?2:8,3483194),t3(132,556,14,e3.dialogue<4&&Math.sin(e3.dialogue*20)>0?8:3,9977673),t3(106,574,64,20,0xedd052),n3(210,496,80,22,`Rowan`,6676166),n3(210,530,655,24,_4),n3(210,568,254,18,`Enter to close   /   Esc to pause`,0xb6cddd)])}function p3(e){let t=.82+.15*Math.sin(e3.menuTime*4);return r3([t3(0,0,960,640,463390,.64),t3(302,196,356,248,1387326),n3(350,218,260,42,e?`Settings`:`Paused`),t3(334,282,292,54,2455144,t),n3(365,296,230,25,e?e3.muted?`Voice off  /  Enter`:`Voice on  /  Enter`:`Settings  /  Enter`),t3(334,350,292,54,3230816),n3(377,364,206,25,e?`Back  /  Esc`:`Resume  /  Esc`)])}var m3=class extends is{onReady(){this.Input.bindAction(`left`,[`ArrowLeft`,`a`,`A`,{gamepadButton:14}]),this.Input.bindAction(`right`,[`ArrowRight`,`d`,`D`,{gamepadButton:15}]),this.Input.bindAction(`up`,[`ArrowUp`,`w`,`W`,{gamepadButton:12}]),this.Input.bindAction(`down`,[`ArrowDown`,`s`,`S`,{gamepadButton:13}]);let e=this.Scenes,t=(t,n,r)=>{let i=new ac(this.Logger,{id:t});return i.onUpdate=(e,t)=>n?.(t),i.onDraw=()=>{r&&a3.push(r())},e.add(i),i};t(`office`,e=>{let t=Object.fromEntries([`left`,`right`,`up`,`down`].map(e=>[e,e4.has(e)||this.Input.isActionPressed(e)]));i3?t4.time+=e:f2(t4,e,{...t,run:e4.has(`run`),jump:f4,cameraYaw:c4.yaw}),f4=!1,e3.target=5+Math.floor(t4.time*35%120)}),t(`hud`,null,()=>r3([t3(20,20,220,44,1057841,.9),n3(36,31,188,22,`Talk   /   Enter`,0x99f7dc),t3(766,20,174,44,1057841,.9),n3(782,31,142,22,`Pause   /   Esc`)]));let n=t(`dialogue`,e=>e3.dialogue+=e,f3);n.onEnter=()=>{e3.dialogue=0,c3()},n.onExit=l3;for(let e of[`pause`,`settings`])t(e,e=>e3.menuTime+=e,()=>p3(e===`settings`));e.switchTo(`office`,this),e.setLayer(`office`,{worldId:`room`,onSuspend:u3});let r=t=>e.pushLayer(t,{modal:!0,pauseBelow:!0,onInput:i,onSuspend:()=>{t===`dialogue`&&o3&&s3.pause()},onResume:()=>{t===`dialogue`&&o3&&!document.hidden&&s3.resume()}}),i=t=>{if(t.repeat)return!1;let n=e.LayerIds.at(-1),i=t.type===`keydown`?t.key:t.type===`gamepad`?{0:`Enter`,1:`Escape`,9:`Escape`}[t.button]:null;if(t.type===`touchstart`||t.type===`mousedown`&&t.button===0){let e=t.changedTouches?.[0]??t,{x:r,y:a}=this.Viewport.clientToLogical(e.clientX,e.clientY);if(n===`hud`){if(a>=20&&a<=64&&r>=766&&r<=940)i=`Escape`;else if(a>=20&&a<=64&&r>=20&&r<=240)i=`Enter`;else{let e=i3?{x:(r-320)/2,y:(a-240)/2}:n4.pickScreen(r/960,a/640);e&&e.x>=e3.target&&e.x<e3.target+30&&e.y>=30&&e.y<60&&e3.score++}}else n===`dialogue`&&a>478?i=`Enter`:r>=334&&r<=626&&(a>=282&&a<=336&&(i=`Enter`),a>=350&&a<=404&&(i=`Escape`))}if(i===`Escape`)n===`hud`||n===`dialogue`?r(`pause`):e.popLayer();else if(i===`Enter`)n===`hud`?r(`dialogue`):n===`dialogue`?e.popLayer():n===`pause`?r(`settings`):(e3.muted=!e3.muted,e3.muted&&l3());else return!1;return g2.focus(),!0};e.pushLayer(`hud`,{onInput:i,capture:!1})}onDraw(e){if(a3=[],this.Scenes.draw(this,e),i3){let e=d3().items.map(e=>({...e,x:320+e.x*2,y:240+e.y*2,width:e.width*2,height:e.height*2}));return n4.render2D(r3([...e,...a3.flatMap(e=>e.items)]),2110795)}return n4.render({...h4(),screens:[d3()],overlays:a3})}onDisengaged(){o4.abort(),this.Scenes.disposeLayers(),u3(),a4?.disconnect(),m2?.(),n4.dispose()}};try{n4=r2(h2,{studio:!0}),_2.textContent=`Loading Avatarium characters…`;for(let e of i3?[]:[`rowan`,`amara`]){let t=await fetch(`./${e}.glb`);if(!t.ok)throw Error(`Character fixtures are missing. Generate them using the command in the office demo README.`);r4.set(e,await n4.loadGLB(e,await t.arrayBuffer()))}if(!i3&&![`idle`,`walk`,`run`,`jump`].every(e=>r4.get(`rowan`).clips.some(t=>t.name===e)))throw Error(`Office characters need updated animation fixtures. Regenerate them using the office demo README.`);g4(),(a4=new ResizeObserver(g4)).observe(h2),(i4=new m3({name:`Maverick Office`,autoResumeOnFocus:!0,viewport:{renderer:`external`,width:960,height:640,dpr:1,bgColor:`transparent`,showFocusIndicator:!1}})).mount(g2),m2=ti({canvas:g2,key:`office`,settings:[`scale`,`shadows`,`brightness`],onChange(e){p2=e,g4()}}),_2.textContent=i3?`Tap the gold square to score. Enter opens dialogue and Escape pauses.`:`Click the office to focus. Move the character under the gold marker with WASD or arrows; hold Shift to run, press Space to jump. Scroll to zoom and drag with the right mouse button to rotate.`;for(let e of document.querySelectorAll(`[data-direction]`)){let t=e.dataset.direction,n=()=>e4.delete(t);s4(e,`pointerdown`,n=>{n.preventDefault(),i4.Scenes.HasModal||(e.setPointerCapture(n.pointerId),e4.add(t))}),s4(e,`pointerup`,n),s4(e,`pointercancel`,n),s4(e,`lostpointercapture`,n),s4(e,`keydown`,e=>{i4.Scenes.HasModal||e.key!==` `&&e.key!==`Enter`||(e.preventDefault(),e4.add(t))}),s4(e,`keyup`,e=>{(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),n())}),s4(e,`blur`,n)}s4(g2,`keydown`,e=>{i4.Scenes.HasModal||e.repeat||([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,` `].includes(e.key)&&e.preventDefault(),e.key===`Shift`&&e4.add(`run`),e.code===`Space`&&!e.repeat&&(f4=!0))}),s4(g2,`keyup`,e=>{e.key===`Shift`&&e4.delete(`run`)}),s4(g2,`blur`,()=>{e4.delete(`run`),l4=f4=!1}),s4(g2,`contextmenu`,e=>e.preventDefault()),s4(g2,`pointerdown`,e=>{i4.Scenes.HasModal||e.button!==2||(e.preventDefault(),g2.focus(),l4=!0,u4=e.clientX,d4=e.clientY,g2.setPointerCapture(e.pointerId))}),s4(g2,`pointermove`,e=>{l4&&(c4.yaw-=(e.clientX-u4)*.008,c4.pitch=Math.max(.18,Math.min(1.35,c4.pitch+(e.clientY-d4)*.008)),u4=e.clientX,d4=e.clientY)});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])s4(g2,e,()=>{l4=!1});s4(g2,`wheel`,e=>{e.preventDefault(),i4.Scenes.HasModal||(c4.distance=Math.max(5,Math.min(27,c4.distance*Math.exp(e.deltaY*.001))))},{passive:!1}),s4(document,`visibilitychange`,()=>{o3&&(document.hidden?s3.pause():i4.Scenes.LayerIds.at(-1)===`dialogue`&&s3.resume())}),new URLSearchParams(location.search).has(`test`)&&(window.__officeTest={world:t4,game:i4,viewport:n4,camera:c4,frame:h4,state:e3})}catch(e){o4.abort(),a4?.disconnect(),n4?.dispose(),_2.textContent=e.message}s4(window,`pagehide`,()=>{i4?i4.unmount():(a4?.disconnect(),n4?.dispose())},{once:!0});