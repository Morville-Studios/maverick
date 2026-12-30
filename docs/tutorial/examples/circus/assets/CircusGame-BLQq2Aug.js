const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./GLTFLoader-BX6HVU9s.js","./three.core-mv8NlbZi.js","./SkeletonUtils-hn21FHT_.js"])))=>i.map(i=>d[i]);
import{$ as e,$n as t,A as n,An as r,At as i,Bn as a,C as o,Cn as s,Ct as c,D as l,Dn as u,E as d,Et as f,F as p,Fn as m,H as h,Hn as g,In as _,It as v,J as y,Jn as b,Kn as x,L as S,Ln as C,Lt as w,M as T,Nn as E,Nt as D,O,On as k,Ot as A,P as j,Q as M,Qn as N,R as P,Rn as F,S as ee,Sn as te,T as I,Tn as L,Tt as ne,U as R,X as re,Xn as ie,Zn as ae,_ as oe,_t as se,a as z,ar as ce,b as le,bt as ue,c as de,cr as fe,dt as pe,er as me,et as he,f as ge,ft as B,g as _e,gn as et,gt as V,h as tt,i as H,ir as nt,j as U,jn as W,jt as rt,kn as G,l as K,lr as it,lt as q,m as J,mt as at,n as ot,nr as st,nt as ct,o as lt,or as ut,ot as dt,p as ft,pt,q as mt,qn as Y,rr as ht,rt as gt,sr as _t,st as en,tr as tn,tt as nn,u as rn,ut as an,v as on,vt as sn,w as cn,wn as ln,wt as un,x as dn,y as fn,yn as pn,yt as mn,z as hn}from"./three.core-mv8NlbZi.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function gn(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function _n(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT )\x20
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN )\x20
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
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
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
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
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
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
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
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
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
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
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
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
			mip = - 2.0 * log2( 1.16 * roughness );		}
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
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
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
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
\t
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
\t\t
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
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
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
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
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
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
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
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
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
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
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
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
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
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
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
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
	float alpha = pow2( roughness );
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
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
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
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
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
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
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
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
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
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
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
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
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
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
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
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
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
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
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
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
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
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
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
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
\t\t
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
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
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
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
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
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
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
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
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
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
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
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
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
}`,distanceRGBA_vert:`#define DISTANCE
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
}`,distanceRGBA_frag:`#define DISTANCE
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
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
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
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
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
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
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
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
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
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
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
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},Z={common:{diffuse:{value:new J(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q}},envmap:{envMap:{value:null},envMapRotation:{value:new q},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q},normalScale:{value:new x(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new J(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new J(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0},uvTransform:{value:new q}},sprite:{diffuse:{value:new J(0xffffff)},opacity:{value:1},center:{value:new x(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}}},er={basic:{uniforms:_t([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:_t([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new J(0)}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:_t([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new J(0)},specular:{value:new J(1118481)},shininess:{value:30}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:_t([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new J(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:_t([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new J(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:_t([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:_t([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:_t([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:_t([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:_t([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:_t([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distanceRGBA:{uniforms:_t([Z.common,Z.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distanceRGBA_vert,fragmentShader:X.distanceRGBA_frag},shadow:{uniforms:_t([Z.lights,Z.fog,{color:{value:new J(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};er.physical={uniforms:_t([er.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q},clearcoatNormalScale:{value:new x(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q},sheen:{value:0},sheenColor:{value:new J(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q},transmissionSamplerSize:{value:new x},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q},attenuationDistance:{value:0},attenuationColor:{value:new J(0)},specularColor:{value:new J(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q},anisotropyVector:{value:new x},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var tr={r:0,b:0,g:0},nr=new d,rr=new an;function ir(e,t,n,r,i,a,o){let c=new J(0),l=a===!0?0:1,u,d,p=null,m=0,h=null;function g(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function _(t,n){t.getRGB(tr,ut(e)),r.buffers.color.setClear(tr.r,tr.g,tr.b,n,o)}return{getClearColor:function(){return c},setClearColor:function(e,t=1){c.set(e),l=t,_(c,l)},getClearAlpha:function(){return l},setClearAlpha:function(e){l=e,_(c,l)},render:function(t){let n=!1,i=g(t);i===null?_(c,l):i&&i.isColor&&(_(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=g(n);r&&(r.isCubeTexture||r.mapping===306)?(d===void 0&&(d=new pe(new de(1,1,1),new L({name:`BackgroundCubeMaterial`,uniforms:st(er.backgroundCube.uniforms),vertexShader:er.backgroundCube.vertexShader,fragmentShader:er.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute(`normal`),d.geometry.deleteAttribute(`uv`),d.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(d)),nr.copy(n.backgroundRotation),nr.x*=-1,nr.y*=-1,nr.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(nr.y*=-1,nr.z*=-1),d.material.uniforms.envMap.value=r,d.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(rr.makeRotationFromEuler(nr)),d.material.toneMapped=tt.getTransfer(r.colorSpace)!==s,(p!==r||m!==r.version||h!==e.toneMapping)&&(d.material.needsUpdate=!0,p=r,m=r.version,h=e.toneMapping),d.layers.enableAll(),t.unshift(d,d.geometry,d.material,0,0,null)):r&&r.isTexture&&(u===void 0&&(u=new pe(new f(2,2),new L({name:`BackgroundMaterial`,uniforms:st(er.background.uniforms),vertexShader:er.background.vertexShader,fragmentShader:er.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(u)),u.material.uniforms.t2D.value=r,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.toneMapped=tt.getTransfer(r.colorSpace)!==s,r.matrixAutoUpdate===!0&&r.updateMatrix(),u.material.uniforms.uvTransform.value.copy(r.matrix),(p!==r||m!==r.version||h!==e.toneMapping)&&(u.material.needsUpdate=!0,p=r,m=r.version,h=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null))},dispose:function(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0)}}}function ar(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function or(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function sr(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function cr(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ne,s=new q,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function lr(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new ae(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var ur=4,dr=[.125,.215,.35,.446,.526,.582],fr=20,pr=new c,mr=new J,hr=null,gr=0,_r=0,ei=!1,ti=(1+Math.sqrt(5))/2,ni=1/ti,ri=[new Y(-ti,ni,0),new Y(ti,ni,0),new Y(-ni,0,ti),new Y(ni,0,ti),new Y(0,ti,-ni),new Y(0,ti,ni),new Y(-1,1,-1),new Y(1,1,-1),new Y(-1,1,1),new Y(1,1,1)],ii=new Y,ai=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=ii}=i;hr=this._renderer.getRenderTarget(),gr=this._renderer.getActiveCubeFace(),_r=this._renderer.getActiveMipmapLevel(),ei=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=di(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ui(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(hr,gr,_r),this._renderer.xr.enabled=ei,e.scissorTest=!1,ci(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),hr=this._renderer.getRenderTarget(),gr=this._renderer.getActiveCubeFace(),_r=this._renderer.getActiveMipmapLevel(),ei=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),n=4*this._cubeSize,r={magFilter:e,minFilter:e,generateMipmaps:!1,type:p,format:w,colorSpace:ct,depthBuffer:!1},i=si(t,n,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==n){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=si(t,n,r);let{_lodMax:e}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=oi(e)),this._blurMaterial=li(e,t,n)}return i}_compileMaterial(e){let t=new pe(this._lodPlanes[0],e);this._renderer.compile(t,pr)}_sceneToCubeUV(e,t,n,r,i){let a=new un(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(mr),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null));let d=new B({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),f=new pe(new de,d),p=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,p=!0):(d.color.copy(mr),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;ci(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(f,a),c.render(e,a)}f.geometry.dispose(),f.material.dispose(),c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=di()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ui());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new pe(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;ci(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,pr)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=ri[(r-t-1)%ri.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new pe(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):fr;m>fr&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${fr}`);let h=[],g=0;for(let e=0;e<fr;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];ci(t,3*v*(r>_-ur?r-_+ur:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,pr)}};function oi(e){let t=[],n=[],r=[],i=e,a=e-ur+1+dr.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-ur?s=dr[o-e+ur-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new rn;h.setAttribute(`position`,new K(f,3)),h.setAttribute(`uv`,new K(p,2)),h.setAttribute(`faceIndex`,new K(m,1)),t.push(h),i>ur&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function si(e,t,n){let r=new N(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function ci(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function li(e,t,n){let r=new Float32Array(fr),i=new Y(0,1,0);return new L({name:`SphericalGaussianBlur`,defines:{n:fr,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:fi(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ui(){return new L({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:fi(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function di(){return new L({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fi(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function fi(){return`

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
	`}function pi(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new ai(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new ai(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function mi(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&it(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function hi(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(tn(n)?_:m)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function gi(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function _i(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function ea(e,t,r){let i=new WeakMap,a=new b;return{update:function(o,s,c){let l=o.morphTargetInfluences,u=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,d=u===void 0?0:u.length,f=i.get(s);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=s.morphAttributes.position!==void 0,r=s.morphAttributes.normal!==void 0,o=s.morphAttributes.color!==void 0,c=s.morphAttributes.position||[],l=s.morphAttributes.normal||[],u=s.morphAttributes.color||[],p=0;e===!0&&(p=1),r===!0&&(p=2),o===!0&&(p=3);let m=s.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new fn(g,m,h,d);_.type=n,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let n=c[t],i=l[t],s=u[t],d=m*h*4*t;for(let t=0;t<n.count;t++){let c=t*v;e===!0&&(a.fromBufferAttribute(n,t),g[d+c+0]=a.x,g[d+c+1]=a.y,g[d+c+2]=a.z,g[d+c+3]=0),r===!0&&(a.fromBufferAttribute(i,t),g[d+c+4]=a.x,g[d+c+5]=a.y,g[d+c+6]=a.z,g[d+c+7]=0),o===!0&&(a.fromBufferAttribute(s,t),g[d+c+8]=a.x,g[d+c+9]=a.y,g[d+c+10]=a.z,g[d+c+11]=s.itemSize===4?a.w:1)}}f={count:d,texture:_,size:new x(m,h)},i.set(s,f);function y(){_.dispose(),i.delete(s),s.removeEventListener(`dispose`,y)}s.addEventListener(`dispose`,y)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(e,`morphTexture`,o.morphTexture,r);else{let t=0;for(let e=0;e<l.length;e++)t+=l[e];let n=s.morphTargetsRelative?1:1-t;c.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),c.getUniforms().setValue(e,`morphTargetInfluences`,l)}c.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,r),c.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function ta(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var na=new E,ra=new o(1,1),ia=new fn,aa=new on,oa=new oe,sa=[],ca=[],la=new Float32Array(16),ua=new Float32Array(9),da=new Float32Array(4);function fa(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=sa[i];if(a===void 0&&(a=new Float32Array(i),sa[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function pa(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ma(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ha(e,t){let n=ca[t];n===void 0&&(n=new Int32Array(t),ca[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ga(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function _a(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(pa(n,t))return;e.uniform2fv(this.addr,t),ma(n,t)}}function eo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(pa(n,t))return;e.uniform3fv(this.addr,t),ma(n,t)}}function to(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(pa(n,t))return;e.uniform4fv(this.addr,t),ma(n,t)}}function no(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(pa(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ma(n,t)}else{if(pa(n,r))return;da.set(r),e.uniformMatrix2fv(this.addr,!1,da),ma(n,r)}}function ro(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(pa(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ma(n,t)}else{if(pa(n,r))return;ua.set(r),e.uniformMatrix3fv(this.addr,!1,ua),ma(n,r)}}function io(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(pa(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ma(n,t)}else{if(pa(n,r))return;la.set(r),e.uniformMatrix4fv(this.addr,!1,la),ma(n,r)}}function ao(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function oo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(pa(n,t))return;e.uniform2iv(this.addr,t),ma(n,t)}}function so(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(pa(n,t))return;e.uniform3iv(this.addr,t),ma(n,t)}}function co(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(pa(n,t))return;e.uniform4iv(this.addr,t),ma(n,t)}}function lo(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function uo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(pa(n,t))return;e.uniform2uiv(this.addr,t),ma(n,t)}}function fo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(pa(n,t))return;e.uniform3uiv(this.addr,t),ma(n,t)}}function po(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(pa(n,t))return;e.uniform4uiv(this.addr,t),ma(n,t)}}function mo(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(ra.compareFunction=515,a=ra):a=na,n.setTexture2D(t||a,i)}function ho(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||aa,i)}function go(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||oa,i)}function _o(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ia,i)}function es(e){switch(e){case 5126:return ga;case 35664:return _a;case 35665:return eo;case 35666:return to;case 35674:return no;case 35675:return ro;case 35676:return io;case 5124:case 35670:return ao;case 35667:case 35671:return oo;case 35668:case 35672:return so;case 35669:case 35673:return co;case 5125:return lo;case 36294:return uo;case 36295:return fo;case 36296:return po;case 35678:case 36198:case 36298:case 36306:case 35682:return mo;case 35679:case 36299:case 36307:return ho;case 35680:case 36300:case 36308:case 36293:return go;case 36289:case 36303:case 36311:case 36292:return _o}}function ts(e,t){e.uniform1fv(this.addr,t)}function ns(e,t){let n=fa(t,this.size,2);e.uniform2fv(this.addr,n)}function rs(e,t){let n=fa(t,this.size,3);e.uniform3fv(this.addr,n)}function is(e,t){let n=fa(t,this.size,4);e.uniform4fv(this.addr,n)}function as(e,t){let n=fa(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function os(e,t){let n=fa(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function ss(e,t){let n=fa(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function cs(e,t){e.uniform1iv(this.addr,t)}function ls(e,t){e.uniform2iv(this.addr,t)}function us(e,t){e.uniform3iv(this.addr,t)}function ds(e,t){e.uniform4iv(this.addr,t)}function fs(e,t){e.uniform1uiv(this.addr,t)}function ps(e,t){e.uniform2uiv(this.addr,t)}function ms(e,t){e.uniform3uiv(this.addr,t)}function hs(e,t){e.uniform4uiv(this.addr,t)}function gs(e,t,n){let r=this.cache,i=t.length,a=ha(n,i);pa(r,a)||(e.uniform1iv(this.addr,a),ma(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||na,a[e])}function _s(e,t,n){let r=this.cache,i=t.length,a=ha(n,i);pa(r,a)||(e.uniform1iv(this.addr,a),ma(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||aa,a[e])}function ec(e,t,n){let r=this.cache,i=t.length,a=ha(n,i);pa(r,a)||(e.uniform1iv(this.addr,a),ma(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||oa,a[e])}function tc(e,t,n){let r=this.cache,i=t.length,a=ha(n,i);pa(r,a)||(e.uniform1iv(this.addr,a),ma(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ia,a[e])}function nc(e){switch(e){case 5126:return ts;case 35664:return ns;case 35665:return rs;case 35666:return is;case 35674:return as;case 35675:return os;case 35676:return ss;case 5124:case 35670:return cs;case 35667:case 35671:return ls;case 35668:case 35672:return us;case 35669:case 35673:return ds;case 5125:return fs;case 36294:return ps;case 36295:return ms;case 36296:return hs;case 35678:case 36198:case 36298:case 36306:case 35682:return gs;case 35679:case 36299:case 36307:return _s;case 35680:case 36300:case 36308:case 36293:return ec;case 36289:case 36303:case 36311:case 36292:return tc}}var rc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=es(t.type)}},ic=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=nc(t.type)}},ac=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},oc=/(\w+)(\])?(\[|\.)?/g;function sc(e,t){e.seq.push(t),e.map[t.id]=t}function cc(e,t,n){let r=e.name,i=r.length;for(oc.lastIndex=0;;){let a=oc.exec(r),o=oc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){sc(n,l===void 0?new rc(s,e,t):new ic(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new ac(s),sc(n,e)),n=e}}}var lc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);cc(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function uc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var dc=37297,fc=0;function pc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var mc=new q;function hc(e){tt._getMatrix(mc,tt.workingColorSpace,e);let t=`mat3( ${mc.elements.map(e=>e.toFixed(4))} )`;switch(tt.getTransfer(e)){case gt:return[t,`LinearTransferOETF`];case s:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function gc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+pc(e.getShaderSource(t),r)}return i}function _c(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var el=new Y;function tl(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function nl(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function rl(e){return e!==``}function il(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function al(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ol=/^[ \t]*#include +<([\w\d./]+)>/gm;function sl(e){return e.replace(ol,ll)}var cl=new Map;function ll(e,t){let n=X[t];if(n===void 0){let e=cl.get(t);if(e!==void 0)n=X[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return sl(n)}var ul=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function dl(e){return e.replace(ul,fl)}function fl(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function pl(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}function ml(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function hl(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function gl(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function _l(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function eu(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=ml(n),d=hl(n),f=gl(n),p=_l(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(rl).join(`
`),h=tl(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(rl).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(rl).join(`
`)).length>0&&(v+=`
`)):(_=[pl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(rl).join(`
`),v=[pl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:_c(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,function(e,t){let n=hc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(tt.getLuminanceCoefficients(el),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${el.x.toFixed(4)}, ${el.y.toFixed(4)}, ${el.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(rl).join(`
`)),s=sl(s),s=il(s,n),s=al(s,n),c=sl(c),c=il(c,n),c=al(c,n),s=dl(s),c=dl(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=uc(a,a.VERTEX_SHADER,b),C=uc(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g)||``,r=a.getShaderInfoLog(S)||``,i=a.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=i.trim(),l=!0,u=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=gc(a,S,`vertex`),n=gc(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:_},fragmentShader:{log:c,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new lc(a,g),E=nl(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,dc)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=fc++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var tu=0,nu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ru(e),t.set(e,n)),n}},ru=class{constructor(e){this.id=tu++,this.code=e,this.usedTimes=0}};function iu(e,t,n,r,i,a,o){let s=new mt,c=new nu,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),t.gradientMap&&s.enable(22),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=er[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=_.isInstancedMesh===!0,P=_.isBatchedMesh===!0,F=!!a.map,ee=!!a.matcap,te=!!x,I=!!a.aoMap,L=!!a.lightMap,ne=!!a.bumpMap,R=!!a.normalMap,re=!!a.displacementMap,ie=!!a.emissiveMap,ae=!!a.metalnessMap,oe=!!a.roughnessMap,se=a.anisotropy>0,z=a.clearcoat>0,ce=a.dispersion>0,le=a.iridescence>0,ue=a.sheen>0,de=a.transmission>0,fe=se&&!!a.anisotropyMap,pe=z&&!!a.clearcoatMap,me=z&&!!a.clearcoatNormalMap,he=z&&!!a.clearcoatRoughnessMap,ge=le&&!!a.iridescenceMap,B=le&&!!a.iridescenceThicknessMap,_e=ue&&!!a.sheenColorMap,et=ue&&!!a.sheenRoughnessMap,V=!!a.specularMap,H=!!a.specularColorMap,nt=!!a.specularIntensityMap,U=de&&!!a.transmissionMap,W=de&&!!a.thicknessMap,rt=!!a.gradientMap,G=!!a.alphaMap,K=a.alphaTest>0,it=!!a.alphaHash,q=!!a.extensions,J=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(J=e.toneMapping);let at={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:P,batchingColor:P&&_._colorsTexture!==null,instancing:N,instancingColor:N&&_.instanceColor!==null,instancingMorph:N&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ct,alphaToCoverage:!!a.alphaToCoverage,map:F,matcap:ee,envMap:te,envMapMode:te&&x.mapping,envMapCubeUVHeight:S,aoMap:I,lightMap:L,bumpMap:ne,normalMap:R,displacementMap:f&&re,emissiveMap:ie,normalMapObjectSpace:R&&a.normalMapType===1,normalMapTangentSpace:R&&a.normalMapType===0,metalnessMap:ae,roughnessMap:oe,anisotropy:se,anisotropyMap:fe,clearcoat:z,clearcoatMap:pe,clearcoatNormalMap:me,clearcoatRoughnessMap:he,dispersion:ce,iridescence:le,iridescenceMap:ge,iridescenceThicknessMap:B,sheen:ue,sheenColorMap:_e,sheenRoughnessMap:et,specularMap:V,specularColorMap:H,specularIntensityMap:nt,transmission:de,transmissionMap:U,thicknessMap:W,gradientMap:rt,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:G,alphaTest:K,alphaHash:it,combine:a.combine,mapUv:F&&h(a.map.channel),aoMapUv:I&&h(a.aoMap.channel),lightMapUv:L&&h(a.lightMap.channel),bumpMapUv:ne&&h(a.bumpMap.channel),normalMapUv:R&&h(a.normalMap.channel),displacementMapUv:re&&h(a.displacementMap.channel),emissiveMapUv:ie&&h(a.emissiveMap.channel),metalnessMapUv:ae&&h(a.metalnessMap.channel),roughnessMapUv:oe&&h(a.roughnessMap.channel),anisotropyMapUv:fe&&h(a.anisotropyMap.channel),clearcoatMapUv:pe&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:me&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:ge&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:B&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:et&&h(a.sheenRoughnessMap.channel),specularMapUv:V&&h(a.specularMap.channel),specularColorMapUv:H&&h(a.specularColorMap.channel),specularIntensityMapUv:nt&&h(a.specularIntensityMap.channel),transmissionMapUv:U&&h(a.transmissionMap.channel),thicknessMapUv:W&&h(a.thicknessMap.channel),alphaMapUv:G&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(R||se),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(F||G),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0&&a.wireframe===!1,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:J,decodeVideoTexture:F&&a.map.isVideoTexture===!0&&tt.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&a.emissiveMap.isVideoTexture===!0&&tt.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:q&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(q&&a.extensions.multiDraw===!0||P)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return at.vertexUv1s=l.has(1),at.vertexUv2s=l.has(2),at.vertexUv3s=l.has(3),l.clear(),at},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=er[t];n=C.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new eu(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function au(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function ou(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function su(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function cu(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||ou),r.length>1&&r.sort(t||su),i.length>1&&i.sort(t||su)}}}function lu(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new cu,e.set(t,[i])):n>=r.length?(i=new cu,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function uu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new Y,color:new J};break;case`SpotLight`:n={position:new Y,direction:new Y,color:new J,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new Y,color:new J,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new Y,skyColor:new J,groundColor:new J};break;case`RectAreaLight`:n={color:new J,position:new Y,halfWidth:new Y,halfHeight:new Y}}return e[t.id]=n,n}}}function du(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new x};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new x,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var fu=0;function pu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function mu(e){let t=new uu,n=du(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new Y);let i=new Y,a=new an,o=new an;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(pu);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=fu++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function hu(e){let t=new mu(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function gu(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new hu(e),t.set(n,[a])):r>=i.length?(a=new hu(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var _u=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ed=`uniform sampler2D shadow_pass;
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
}`;function td(e,t,n){let r=new T,i=new x,a=new x,o=new b,s=new pt({depthPacking:v}),c=new at,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new L({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new x},radius:{value:4}},vertexShader:_u,fragmentShader:ed}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new rn;m.setAttribute(`position`,new K(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new pe(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==3&&this.type===3,m=_===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:sn,magFilter:sn};d.map!==null&&d.map.dispose(),d.map=new N(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),C(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&y(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function y(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new N(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function S(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,w)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function C(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=S(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=S(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)C(c[e],i,a,o,s)}function w(e){e.target.removeEventListener(`dispose`,w);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var nd={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function rd(e,t){let n=new function(){let t=!1,n=new b,r=null,i=new b(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?R(e.DEPTH_TEST):re(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=nd[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?R(e.STENCIL_TEST):re(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,x=new J(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},F=e.getParameter(e.SCISSOR_BOX),ee=e.getParameter(e.VIEWPORT),te=new b().fromArray(F),I=new b().fromArray(ee);function L(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ne={};ne[e.TEXTURE_2D]=L(e.TEXTURE_2D,e.TEXTURE_2D,1),ne[e.TEXTURE_CUBE_MAP]=L(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[e.TEXTURE_2D_ARRAY]=L(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ne[e.TEXTURE_3D]=L(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),R(e.DEPTH_TEST),r.setFunc(3),se(!1),z(1),R(e.CULL_FACE),oe(0);function R(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function re(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ie={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ie[103]=e.MIN,ie[104]=e.MAX;let ae={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function oe(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(re(e.BLEND),f=!1);else if(f===!1&&(R(e.BLEND),f=!0),t!==5){if(t!==p||u!==C){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:console.error(`THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:console.error(`THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,x.set(0,0,0),S=0,p=t,C=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(ie[n],ie[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(ae[r],ae[i],ae[o],ae[s]),h=r,g=i,v=o,y=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),p=t,C=!1}function se(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function z(t){t===0?re(e.CULL_FACE):(R(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ce(t,n,r){t?(R(e.POLYGON_OFFSET_FILL),(D!==n||O!==r)&&(e.polygonOffset(n,r),D=n,O=r)):re(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:R,disable:re,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:oe,setMaterial:function(t,a){t.side===2?re(e.CULL_FACE):R(e.CULL_FACE);let o=t.side===1;a&&(o=!o),se(o),t.blending===1&&t.transparent===!1?oe(0):oe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?R(e.SAMPLE_ALPHA_TO_COVERAGE):re(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:se,setCullFace:z,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ce,setScissorTest:function(t){t?R(e.SCISSOR_TEST):re(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||ne[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){te.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),te.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},N=null,P={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,x=new J(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,te.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function id(t,n,r,i,a,o,s){let c=n.has(`WEBGL_multisampled_render_to_texture`)?n.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new x,d=new WeakMap,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):nt(`canvas`)}function g(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(e){t.generateMipmap(e)}function y(e){return e.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?t.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function b(e,r,i,a,o=!1){if(e!==null){if(t[e]!==void 0)return t[e];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let s=r;if(r===t.RED&&(i===t.FLOAT&&(s=t.R32F),i===t.HALF_FLOAT&&(s=t.R16F),i===t.UNSIGNED_BYTE&&(s=t.R8)),r===t.RED_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.R8UI),i===t.UNSIGNED_SHORT&&(s=t.R16UI),i===t.UNSIGNED_INT&&(s=t.R32UI),i===t.BYTE&&(s=t.R8I),i===t.SHORT&&(s=t.R16I),i===t.INT&&(s=t.R32I)),r===t.RG&&(i===t.FLOAT&&(s=t.RG32F),i===t.HALF_FLOAT&&(s=t.RG16F),i===t.UNSIGNED_BYTE&&(s=t.RG8)),r===t.RG_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.RG8UI),i===t.UNSIGNED_SHORT&&(s=t.RG16UI),i===t.UNSIGNED_INT&&(s=t.RG32UI),i===t.BYTE&&(s=t.RG8I),i===t.SHORT&&(s=t.RG16I),i===t.INT&&(s=t.RG32I)),r===t.RGB_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.RGB8UI),i===t.UNSIGNED_SHORT&&(s=t.RGB16UI),i===t.UNSIGNED_INT&&(s=t.RGB32UI),i===t.BYTE&&(s=t.RGB8I),i===t.SHORT&&(s=t.RGB16I),i===t.INT&&(s=t.RGB32I)),r===t.RGBA_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.RGBA8UI),i===t.UNSIGNED_SHORT&&(s=t.RGBA16UI),i===t.UNSIGNED_INT&&(s=t.RGBA32UI),i===t.BYTE&&(s=t.RGBA8I),i===t.SHORT&&(s=t.RGBA16I),i===t.INT&&(s=t.RGBA32I)),r===t.RGB&&(i===t.UNSIGNED_INT_5_9_9_9_REV&&(s=t.RGB9_E5),i===t.UNSIGNED_INT_10F_11F_11F_REV&&(s=t.R11F_G11F_B10F)),r===t.RGBA){let e=o?gt:tt.getTransfer(a);i===t.FLOAT&&(s=t.RGBA32F),i===t.HALF_FLOAT&&(s=t.RGBA16F),i===t.UNSIGNED_BYTE&&(s=e===`srgb`?t.SRGB8_ALPHA8:t.RGBA8),i===t.UNSIGNED_SHORT_4_4_4_4&&(s=t.RGBA4),i===t.UNSIGNED_SHORT_5_5_5_1&&(s=t.RGB5_A1)}return(s===t.R16F||s===t.R32F||s===t.RG16F||s===t.RG32F||s===t.RGBA16F||s===t.RGBA32F)&&n.get(`EXT_color_buffer_float`),s}function S(e,n){let r;return e?n===null||n===1014||n===1020?r=t.DEPTH24_STENCIL8:n===1015?r=t.DEPTH32F_STENCIL8:n===1012&&(r=t.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=t.DEPTH_COMPONENT24:n===1015?r=t.DEPTH_COMPONENT32F:n===1012&&(r=t.DEPTH_COMPONENT16),r}function C(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),E(t),t.isVideoTexture&&d.delete(t)}function T(e){let t=e.target;t.removeEventListener(`dispose`,T),O(t)}function E(e){let t=i.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=p.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&D(e),Object.keys(r).length===0&&p.delete(n)}i.remove(e)}function D(e){let n=i.get(e);t.deleteTexture(n.__webglTexture);let r=e.source,a=p.get(r);delete a[n.__cacheKey],s.memory.textures--}function O(e){let n=i.get(e);if(e.depthTexture&&(e.depthTexture.dispose(),i.remove(e.depthTexture)),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(n.__webglFramebuffer[e]))for(let r=0;r<n.__webglFramebuffer[e].length;r++)t.deleteFramebuffer(n.__webglFramebuffer[e][r]);else t.deleteFramebuffer(n.__webglFramebuffer[e]);n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer[e])}else{if(Array.isArray(n.__webglFramebuffer))for(let e=0;e<n.__webglFramebuffer.length;e++)t.deleteFramebuffer(n.__webglFramebuffer[e]);else t.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&t.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let e=0;e<n.__webglColorRenderbuffer.length;e++)n.__webglColorRenderbuffer[e]&&t.deleteRenderbuffer(n.__webglColorRenderbuffer[e]);n.__webglDepthRenderbuffer&&t.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,n=r.length;e<n;e++){let n=i.get(r[e]);n.__webglTexture&&(t.deleteTexture(n.__webglTexture),s.memory.textures--),i.remove(r[e])}i.remove(e)}let k=0;function A(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function j(e,n){let a=i.get(e);if(e.isVideoTexture&&function(e){let t=s.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&a.__version!==e.version){let t=e.image;if(t===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(t.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{ne(a,e,n);return}}else e.isExternalTexture&&(a.__webglTexture=e.sourceTexture?e.sourceTexture:null);r.bindTexture(t.TEXTURE_2D,a.__webglTexture,t.TEXTURE0+n)}let M={[pn]:t.REPEAT,[ft]:t.CLAMP_TO_EDGE,[se]:t.MIRRORED_REPEAT},N={[sn]:t.NEAREST,[ue]:t.NEAREST_MIPMAP_NEAREST,[mn]:t.NEAREST_MIPMAP_LINEAR,[e]:t.LINEAR,[nn]:t.LINEAR_MIPMAP_NEAREST,[he]:t.LINEAR_MIPMAP_LINEAR},P={512:t.NEVER,519:t.ALWAYS,513:t.LESS,515:t.LEQUAL,514:t.EQUAL,518:t.GEQUAL,516:t.GREATER,517:t.NOTEQUAL};function F(e,r){if(r.type===1015&&n.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),t.texParameteri(e,t.TEXTURE_WRAP_S,M[r.wrapS]),t.texParameteri(e,t.TEXTURE_WRAP_T,M[r.wrapT]),(e===t.TEXTURE_3D||e===t.TEXTURE_2D_ARRAY)&&t.texParameteri(e,t.TEXTURE_WRAP_R,M[r.wrapR]),t.texParameteri(e,t.TEXTURE_MAG_FILTER,N[r.magFilter]),t.texParameteri(e,t.TEXTURE_MIN_FILTER,N[r.minFilter]),r.compareFunction&&(t.texParameteri(e,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(e,t.TEXTURE_COMPARE_FUNC,P[r.compareFunction])),n.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&n.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||i.get(r).__currentAnisotropy){let o=n.get(`EXT_texture_filter_anisotropic`);t.texParameterf(e,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,a.getMaxAnisotropy())),i.get(r).__currentAnisotropy=r.anisotropy}}}function te(e,n){let r=!1;e.__webglInit===void 0&&(e.__webglInit=!0,n.addEventListener(`dispose`,w));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let o=A(n);if(o!==e.__cacheKey){a[o]===void 0&&(a[o]={texture:t.createTexture(),usedTimes:0},s.memory.textures++,r=!0),a[o].usedTimes++;let i=a[e.__cacheKey];i!==void 0&&(a[e.__cacheKey].usedTimes--,i.usedTimes===0&&D(n)),e.__cacheKey=o,e.__webglTexture=a[o].texture}return r}function I(e,t,n){return Math.floor(Math.floor(e/n)/t)}function L(e,n,i,a){let o=e.updateRanges;if(o.length===0)r.texSubImage2D(t.TEXTURE_2D,0,0,0,n.width,n.height,i,a,n.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],r=o[e],i=t.start+t.count,a=I(r.start,n.width,4),c=I(t.start,n.width,4);r.start<=i+1&&a===c&&I(r.start+r.count-1,n.width,4)===a?t.count=Math.max(t.count,r.start+r.count-t.start):(++s,o[s]=r)}o.length=s+1;let c=t.getParameter(t.UNPACK_ROW_LENGTH),l=t.getParameter(t.UNPACK_SKIP_PIXELS),u=t.getParameter(t.UNPACK_SKIP_ROWS);t.pixelStorei(t.UNPACK_ROW_LENGTH,n.width);for(let e=0,s=o.length;e<s;e++){let s=o[e],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%n.width,d=Math.floor(c/n.width),f=l;t.pixelStorei(t.UNPACK_SKIP_PIXELS,u),t.pixelStorei(t.UNPACK_SKIP_ROWS,d),r.texSubImage2D(t.TEXTURE_2D,0,u,d,f,1,i,a,n.data)}e.clearUpdateRanges(),t.pixelStorei(t.UNPACK_ROW_LENGTH,c),t.pixelStorei(t.UNPACK_SKIP_PIXELS,l),t.pixelStorei(t.UNPACK_SKIP_ROWS,u)}}function ne(e,n,s){let c=t.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(c=t.TEXTURE_2D_ARRAY),n.isData3DTexture&&(c=t.TEXTURE_3D);let l=te(e,n),u=n.source;r.bindTexture(c,e.__webglTexture,t.TEXTURE0+s);let d=i.get(u);if(u.version!==d.__version||l===!0){r.activeTexture(t.TEXTURE0+s);let e=tt.getPrimaries(tt.workingColorSpace),i=n.colorSpace===``?null:tt.getPrimaries(n.colorSpace),f=n.colorSpace===``||e===i?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,n.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,n.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=g(n.image,!1,a.maxTextureSize);p=pe(n,p);let m=o.convert(n.format,n.colorSpace),h=o.convert(n.type),y=b(n.internalFormat,m,h,n.colorSpace,n.isVideoTexture);F(c,n);let x,w=n.mipmaps,T=n.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=C(n,p);if(n.isDepthTexture)y=S(n.format===ee,n.type),E&&(T?r.texStorage2D(t.TEXTURE_2D,1,y,p.width,p.height):r.texImage2D(t.TEXTURE_2D,0,y,p.width,p.height,0,m,h,null));else if(n.isDataTexture){if(w.length>0){T&&E&&r.texStorage2D(t.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let e=0,n=w.length;e<n;e++)x=w[e],T?D&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,x.width,x.height,m,h,x.data):r.texImage2D(t.TEXTURE_2D,e,y,x.width,x.height,0,m,h,x.data);n.generateMipmaps=!1}else T?(E&&r.texStorage2D(t.TEXTURE_2D,O,y,p.width,p.height),D&&L(n,p,m,h)):r.texImage2D(t.TEXTURE_2D,0,y,p.width,p.height,0,m,h,p.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){T&&E&&r.texStorage3D(t.TEXTURE_2D_ARRAY,O,y,w[0].width,w[0].height,p.depth);for(let e=0,i=w.length;e<i;e++)if(x=w[e],n.format!==1023){if(m!==null){if(T){if(D){if(n.layerUpdates.size>0){let i=ce(x.width,x.height,n.format,n.type);for(let a of n.layerUpdates){let n=x.data.subarray(a*i/x.data.BYTES_PER_ELEMENT,(a+1)*i/x.data.BYTES_PER_ELEMENT);r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,a,x.width,x.height,1,m,n)}n.clearLayerUpdates()}else r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,0,x.width,x.height,p.depth,m,x.data)}}else r.compressedTexImage3D(t.TEXTURE_2D_ARRAY,e,y,x.width,x.height,p.depth,0,x.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&r.texSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,0,x.width,x.height,p.depth,m,h,x.data):r.texImage3D(t.TEXTURE_2D_ARRAY,e,y,x.width,x.height,p.depth,0,m,h,x.data)}else{T&&E&&r.texStorage2D(t.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let e=0,i=w.length;e<i;e++)x=w[e],n.format===1023?T?D&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,x.width,x.height,m,h,x.data):r.texImage2D(t.TEXTURE_2D,e,y,x.width,x.height,0,m,h,x.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&r.compressedTexSubImage2D(t.TEXTURE_2D,e,0,0,x.width,x.height,m,x.data):r.compressedTexImage2D(t.TEXTURE_2D,e,y,x.width,x.height,0,x.data)}}else if(n.isDataArrayTexture){if(T){if(E&&r.texStorage3D(t.TEXTURE_2D_ARRAY,O,y,p.width,p.height,p.depth),D){if(n.layerUpdates.size>0){let e=ce(p.width,p.height,n.format,n.type);for(let i of n.layerUpdates){let n=p.data.subarray(i*e/p.data.BYTES_PER_ELEMENT,(i+1)*e/p.data.BYTES_PER_ELEMENT);r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,i,p.width,p.height,1,m,h,n)}n.clearLayerUpdates()}else r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)}}else r.texImage3D(t.TEXTURE_2D_ARRAY,0,y,p.width,p.height,p.depth,0,m,h,p.data)}else if(n.isData3DTexture)T?(E&&r.texStorage3D(t.TEXTURE_3D,O,y,p.width,p.height,p.depth),D&&r.texSubImage3D(t.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)):r.texImage3D(t.TEXTURE_3D,0,y,p.width,p.height,p.depth,0,m,h,p.data);else if(n.isFramebufferTexture){if(E){if(T)r.texStorage2D(t.TEXTURE_2D,O,y,p.width,p.height);else{let e=p.width,n=p.height;for(let i=0;i<O;i++)r.texImage2D(t.TEXTURE_2D,i,y,e,n,0,m,h,null),e>>=1,n>>=1}}}else if(w.length>0){if(T&&E){let e=me(w[0]);r.texStorage2D(t.TEXTURE_2D,O,y,e.width,e.height)}for(let e=0,n=w.length;e<n;e++)x=w[e],T?D&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,m,h,x):r.texImage2D(t.TEXTURE_2D,e,y,m,h,x);n.generateMipmaps=!1}else if(T){if(E){let e=me(p);r.texStorage2D(t.TEXTURE_2D,O,y,e.width,e.height)}D&&r.texSubImage2D(t.TEXTURE_2D,0,0,0,m,h,p)}else r.texImage2D(t.TEXTURE_2D,0,y,m,h,p);_(n)&&v(c),d.__version=u.version,n.onUpdate&&n.onUpdate(n)}e.__version=n.version}function R(e,n,s){if(n.image.length!==6)return;let c=te(e,n),l=n.source;r.bindTexture(t.TEXTURE_CUBE_MAP,e.__webglTexture,t.TEXTURE0+s);let u=i.get(l);if(l.version!==u.__version||c===!0){r.activeTexture(t.TEXTURE0+s);let e=tt.getPrimaries(tt.workingColorSpace),i=n.colorSpace===``?null:tt.getPrimaries(n.colorSpace),d=n.colorSpace===``||e===i?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,n.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,n.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=n.isCompressedTexture||n.image[0].isCompressedTexture,p=n.image[0]&&n.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(n.image[e],!0,a.maxCubemapSize):m[e]=p?n.image[e].image:n.image[e],m[e]=pe(n,m[e]);let h=m[0],y=o.convert(n.format,n.colorSpace),x=o.convert(n.type),S=b(n.internalFormat,y,x,n.colorSpace),w=n.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=C(n,h),O;if(F(t.TEXTURE_CUBE_MAP,n),f){w&&T&&r.texStorage2D(t.TEXTURE_CUBE_MAP,D,S,h.width,h.height);for(let e=0;e<6;e++){O=m[e].mipmaps;for(let i=0;i<O.length;i++){let a=O[i];n.format===1023?w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,0,0,a.width,a.height,y,x,a.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,S,a.width,a.height,0,y,x,a.data):y===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&r.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,0,0,a.width,a.height,y,a.data):r.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,S,a.width,a.height,0,a.data)}}}else{if(O=n.mipmaps,w&&T){O.length>0&&D++;let e=me(m[0]);r.texStorage2D(t.TEXTURE_CUBE_MAP,D,S,e.width,e.height)}for(let e=0;e<6;e++)if(p){w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,y,x,m[e].data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,S,m[e].width,m[e].height,0,y,x,m[e].data);for(let n=0;n<O.length;n++){let i=O[n].image[e].image;w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,i.width,i.height,y,x,i.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,S,i.width,i.height,0,y,x,i.data)}}else{w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,y,x,m[e]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,S,y,x,m[e]);for(let n=0;n<O.length;n++){let i=O[n];w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,y,x,i.image[e]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,S,y,x,i.image[e])}}}_(n)&&v(t.TEXTURE_CUBE_MAP),u.__version=l.version,n.onUpdate&&n.onUpdate(n)}e.__version=n.version}function re(e,n,a,s,l,u){let d=o.convert(a.format,a.colorSpace),f=o.convert(a.type),p=b(a.internalFormat,d,f,a.colorSpace),m=i.get(n),h=i.get(a);if(h.__renderTarget=n,!m.__hasExternalTextures){let e=Math.max(1,n.width>>u),i=Math.max(1,n.height>>u);l===t.TEXTURE_3D||l===t.TEXTURE_2D_ARRAY?r.texImage3D(l,u,p,e,i,n.depth,0,d,f,null):r.texImage2D(l,u,p,e,i,0,d,f,null)}r.bindFramebuffer(t.FRAMEBUFFER,e),fe(n)?c.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,s,l,h.__webglTexture,0,de(n)):(l===t.TEXTURE_2D||l>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,s,l,h.__webglTexture,u),r.bindFramebuffer(t.FRAMEBUFFER,null)}function ie(e,n,r){if(t.bindRenderbuffer(t.RENDERBUFFER,e),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=S(n.stencilBuffer,a),s=n.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,l=de(n);fe(n)?c.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,l,o,n.width,n.height):r?t.renderbufferStorageMultisample(t.RENDERBUFFER,l,o,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,o,n.width,n.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,s,t.RENDERBUFFER,e)}else{let e=n.textures;for(let i=0;i<e.length;i++){let a=e[i],s=o.convert(a.format,a.colorSpace),l=o.convert(a.type),u=b(a.internalFormat,s,l,a.colorSpace),d=de(n);r&&fe(n)===!1?t.renderbufferStorageMultisample(t.RENDERBUFFER,d,u,n.width,n.height):fe(n)?c.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,d,u,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,u,n.width,n.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function ae(e,n){if(n&&n.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(r.bindFramebuffer(t.FRAMEBUFFER,e),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=i.get(n.depthTexture);a.__renderTarget=n,a.__webglTexture&&n.depthTexture.image.width===n.width&&n.depthTexture.image.height===n.height||(n.depthTexture.image.width=n.width,n.depthTexture.image.height=n.height,n.depthTexture.needsUpdate=!0),j(n.depthTexture,0);let o=a.__webglTexture,s=de(n);if(n.depthTexture.format===1026)fe(n)?c.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,o,0,s):t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,o,0);else if(n.depthTexture.format===1027)fe(n)?c.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,o,0,s):t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function oe(e){let n=i.get(e),a=e.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==e.depthTexture){let t=e.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),t){let e=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,t.removeEventListener(`dispose`,e)};t.addEventListener(`dispose`,e),n.__depthDisposeCallback=e}n.__boundDepthTexture=t}if(e.depthTexture&&!n.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);let t=e.texture.mipmaps;t&&t.length>0?ae(n.__webglFramebuffer[0],e):ae(n.__webglFramebuffer,e)}else if(a){n.__webglDepthbuffer=[];for(let i=0;i<6;i++)if(r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[i]),n.__webglDepthbuffer[i]===void 0)n.__webglDepthbuffer[i]=t.createRenderbuffer(),ie(n.__webglDepthbuffer[i],e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[i];t.bindRenderbuffer(t.RENDERBUFFER,a),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,a)}}else{let i=e.texture.mipmaps;if(i&&i.length>0?r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[0]):r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=t.createRenderbuffer(),ie(n.__webglDepthbuffer,e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,i),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,i)}}r.bindFramebuffer(t.FRAMEBUFFER,null)}let z=[],le=[];function de(e){return Math.min(a.maxSamples,e.samples)}function fe(e){let t=i.get(e);return e.samples>0&&n.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(tt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=function(){let e=k;return e>=a.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+a.maxTextures),k+=1,e},this.resetTextureUnits=function(){k=0},this.setTexture2D=j,this.setTexture2DArray=function(e,n){let a=i.get(e);e.isRenderTargetTexture===!1&&e.version>0&&a.__version!==e.version?ne(a,e,n):r.bindTexture(t.TEXTURE_2D_ARRAY,a.__webglTexture,t.TEXTURE0+n)},this.setTexture3D=function(e,n){let a=i.get(e);e.isRenderTargetTexture===!1&&e.version>0&&a.__version!==e.version?ne(a,e,n):r.bindTexture(t.TEXTURE_3D,a.__webglTexture,t.TEXTURE0+n)},this.setTextureCube=function(e,n){let a=i.get(e);e.version>0&&a.__version!==e.version?R(a,e,n):r.bindTexture(t.TEXTURE_CUBE_MAP,a.__webglTexture,t.TEXTURE0+n)},this.rebindTextures=function(e,n,r){let a=i.get(e);n!==void 0&&re(a.__webglFramebuffer,e,e.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),r!==void 0&&oe(e)},this.setupRenderTarget=function(e){let n=e.texture,a=i.get(e),c=i.get(n);e.addEventListener(`dispose`,T);let l=e.textures,u=e.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=t.createTexture()),c.__version=n.version,s.memory.textures++),u){a.__webglFramebuffer=[];for(let e=0;e<6;e++)if(n.mipmaps&&n.mipmaps.length>0){a.__webglFramebuffer[e]=[];for(let r=0;r<n.mipmaps.length;r++)a.__webglFramebuffer[e][r]=t.createFramebuffer()}else a.__webglFramebuffer[e]=t.createFramebuffer()}else{if(n.mipmaps&&n.mipmaps.length>0){a.__webglFramebuffer=[];for(let e=0;e<n.mipmaps.length;e++)a.__webglFramebuffer[e]=t.createFramebuffer()}else a.__webglFramebuffer=t.createFramebuffer();if(d)for(let e=0,n=l.length;e<n;e++){let n=i.get(l[e]);n.__webglTexture===void 0&&(n.__webglTexture=t.createTexture(),s.memory.textures++)}if(e.samples>0&&fe(e)===!1){a.__webglMultisampledFramebuffer=t.createFramebuffer(),a.__webglColorRenderbuffer=[],r.bindFramebuffer(t.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];a.__webglColorRenderbuffer[n]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=o.convert(r.format,r.colorSpace),s=o.convert(r.type),c=b(r.internalFormat,i,s,r.colorSpace,e.isXRRenderTarget===!0),u=de(e);t.renderbufferStorageMultisample(t.RENDERBUFFER,u,c,e.width,e.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+n,t.RENDERBUFFER,a.__webglColorRenderbuffer[n])}t.bindRenderbuffer(t.RENDERBUFFER,null),e.depthBuffer&&(a.__webglDepthRenderbuffer=t.createRenderbuffer(),ie(a.__webglDepthRenderbuffer,e,!0)),r.bindFramebuffer(t.FRAMEBUFFER,null)}}if(u){r.bindTexture(t.TEXTURE_CUBE_MAP,c.__webglTexture),F(t.TEXTURE_CUBE_MAP,n);for(let r=0;r<6;r++)if(n.mipmaps&&n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)re(a.__webglFramebuffer[r][i],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else re(a.__webglFramebuffer[r],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);_(n)&&v(t.TEXTURE_CUBE_MAP),r.unbindTexture()}else if(d){for(let n=0,o=l.length;n<o;n++){let o=l[n],s=i.get(o),c=t.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(c=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(c,s.__webglTexture),F(c,o),re(a.__webglFramebuffer,e,o,t.COLOR_ATTACHMENT0+n,c,0),_(o)&&v(c)}r.unbindTexture()}else{let i=t.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(i,c.__webglTexture),F(i,n),n.mipmaps&&n.mipmaps.length>0)for(let r=0;r<n.mipmaps.length;r++)re(a.__webglFramebuffer[r],e,n,t.COLOR_ATTACHMENT0,i,r);else re(a.__webglFramebuffer,e,n,t.COLOR_ATTACHMENT0,i,0);_(n)&&v(i),r.unbindTexture()}e.depthBuffer&&oe(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,a=t.length;n<a;n++){let a=t[n];if(_(a)){let t=y(e),n=i.get(a).__webglTexture;r.bindTexture(t,n),v(t),r.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(fe(e)===!1){let n=e.textures,a=e.width,o=e.height,s=t.COLOR_BUFFER_BIT,c=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,u=i.get(e),d=n.length>1;if(d)for(let e=0;e<n.length;e++)r.bindFramebuffer(t.FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,null),r.bindFramebuffer(t.FRAMEBUFFER,u.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,null,0);r.bindFramebuffer(t.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=e.texture.mipmaps;f&&f.length>0?r.bindFramebuffer(t.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):r.bindFramebuffer(t.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let r=0;r<n.length;r++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(s|=t.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(s|=t.STENCIL_BUFFER_BIT)),d){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,u.__webglColorRenderbuffer[r]);let e=i.get(n[r]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0)}t.blitFramebuffer(0,0,a,o,0,0,a,o,s,t.NEAREST),l===!0&&(z.length=0,le.length=0,z.push(t.COLOR_ATTACHMENT0+r),e.depthBuffer&&e.resolveDepthBuffer===!1&&(z.push(c),le.push(c),t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,le)),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,z))}if(r.bindFramebuffer(t.READ_FRAMEBUFFER,null),r.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),d)for(let e=0;e<n.length;e++){r.bindFramebuffer(t.FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,u.__webglColorRenderbuffer[e]);let a=i.get(n[e]).__webglTexture;r.bindFramebuffer(t.FRAMEBUFFER,u.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,a,0)}r.bindFramebuffer(t.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.resolveDepthBuffer===!1&&l){let n=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=oe,this.setupFrameBufferTexture=re,this.useMultisampledRTT=fe}function ad(e,t){return{convert:function(n,r=``){let i,a=tt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var od=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sd=`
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

}`,cd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new O(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new L({vertexShader:od,fragmentShader:sd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pe(new f(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ld=class extends l{constructor(e,t){super();let n=this,r=null,i=1,s=null,c=`local-floor`,l=1,u=null,d=null,f=null,p=null,m=null,h=null,_=typeof XRWebGLBinding<`u`,v=new cd,y={},S=t.getContextAttributes(),C=null,T=null,E=[],k=[],A=new x,j=null,M=new un;M.viewport=new b;let P=new un;P.viewport=new b;let te=[M,P],I=new z,L=null,ne=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=E[e];return t===void 0&&(t=new me,E[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=E[e];return t===void 0&&(t=new me,E[e]=t),t.getGripSpace()},this.getHand=function(e){let t=E[e];return t===void 0&&(t=new me,E[e]=t),t.getHandSpace()};function R(e){let t=k.indexOf(e.inputSource);if(t===-1)return;let n=E[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||s),n.dispatchEvent({type:e.type,data:e.inputSource}))}function re(){r.removeEventListener(`select`,R),r.removeEventListener(`selectstart`,R),r.removeEventListener(`selectend`,R),r.removeEventListener(`squeeze`,R),r.removeEventListener(`squeezestart`,R),r.removeEventListener(`squeezeend`,R),r.removeEventListener(`end`,re),r.removeEventListener(`inputsourceschange`,ie);for(let e=0;e<E.length;e++){let t=k[e];t!==null&&(k[e]=null,E[e].disconnect(t))}L=null,ne=null,v.reset();for(let e in y)delete y[e];e.setRenderTarget(C),m=null,p=null,f=null,r=null,T=null,de.stop(),n.isPresenting=!1,e.setPixelRatio(j),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){c=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||s},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return p===null?m:p},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(d){if((r=d)!==null){if(C=e.getRenderTarget(),r.addEventListener(`select`,R),r.addEventListener(`selectstart`,R),r.addEventListener(`selectend`,R),r.addEventListener(`squeeze`,R),r.addEventListener(`squeezestart`,R),r.addEventListener(`squeezeend`,R),r.addEventListener(`end`,re),r.addEventListener(`inputsourceschange`,ie),S.xrCompatible!==!0&&await t.makeXRCompatible(),j=e.getPixelRatio(),e.getSize(A),_&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,s=null,c=null;S.depth&&(c=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=S.stencil?ee:dn,s=S.stencil?a:g);let l={colorFormat:t.RGBA8,depthFormat:c,scaleFactor:i};f=this.getBinding(),p=f.createProjectionLayer(l),r.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),T=new N(p.textureWidth,p.textureHeight,{format:w,type:F,depthTexture:new o(p.textureWidth,p.textureHeight,s,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{let n={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:i};m=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),T=new N(m.framebufferWidth,m.framebufferHeight,{format:w,type:F,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,s=await r.requestReferenceSpace(c),de.setContext(r),de.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function ie(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=k.indexOf(n);r>=0&&(k[r]=null,E[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=k.indexOf(n);if(r===-1){for(let e=0;e<E.length;e++)if(e>=k.length){k.push(n),r=e;break}else if(k[e]===null){k[e]=n,r=e;break}if(r===-1)break}let i=E[r];i&&i.connect(n)}}let ae=new Y,oe=new Y;function se(e,t,n){ae.setFromMatrixPosition(t.matrixWorld),oe.setFromMatrixPosition(n.matrixWorld);let r=ae.distanceTo(oe),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ce(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;v.texture!==null&&(v.depthNear>0&&(t=v.depthNear),v.depthFar>0&&(n=v.depthFar)),I.near=P.near=M.near=t,I.far=P.far=M.far=n,(L!==I.near||ne!==I.far)&&(r.updateRenderState({depthNear:I.near,depthFar:I.far}),L=I.near,ne=I.far),I.layers.mask=e.layers.mask|6,M.layers.mask=I.layers.mask&3,P.layers.mask=I.layers.mask&5;let i=e.parent,a=I.cameras;ce(I,i);for(let e=0;e<a.length;e++)ce(a[e],i);a.length===2?se(I,M,P):I.projectionMatrix.copy(M.projectionMatrix),le(e,I,i)};function le(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=D*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(p!==null||m!==null)return l},this.setFoveation=function(e){l=e,p!==null&&(p.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(I)},this.getCameraTexture=function(e){return y[e]};let ue=null,de=new gn;de.setAnimationLoop(function(t,i){if(d=i.getViewerPose(u||s),h=i,d!==null){let t=d.views;m!==null&&(e.setRenderTargetFramebuffer(T,m.framebuffer),e.setRenderTarget(T));let i=!1;t.length!==I.cameras.length&&(I.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(m!==null)a=m.getViewport(r);else{let t=f.getViewSubImage(p,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(T,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(T))}let o=te[n];o===void 0&&(o=new un,o.layers.enable(n),o.viewport=new b,te[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(I.matrix.copy(o.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),i===!0&&I.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&_){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&v.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&_){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=y[n];e||(e=new O,y[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<E.length;e++){let t=k[e],n=E[e];t!==null&&n!==void 0&&n.update(t,i,u||s)}ue&&ue(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}),this.setAnimationLoop=function(e){ue=e},this.dispose=function(){}}},ud=new d,dd=new an;function fd(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,ud.copy(o),ud.x*=-1,ud.y*=-1,ud.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(ud.y*=-1,ud.z*=-1),e.envMapRotation.value.setFromMatrix4(dd.makeRotationFromEuler(ud)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ut(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function pd(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var md=class{constructor(e={}){let{canvas:t=ht(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let m=new Uint32Array(4),h=new Int32Array(4),g=null,_=null,v=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,S=!1;this._outputColorSpace=te;let C=0,w=0,E=null,D=-1,O=null,k=new b,A=new b,j=null,M=new J(0),P=0,ee=t.width,I=t.height,L=1,ne=null,R=null,re=new b(0,0,ee,I),ae=new b(0,0,ee,I),oe=!1,se=new T,z=!1,ce=!1,le=new an,ue=new Y,de=new b,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},me=!1;function ge(){return E===null?L:1}let B=n;function _e(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r180`),t.addEventListener(`webglcontextlost`,sn,!1),t.addEventListener(`webglcontextrestored`,cn,!1),t.addEventListener(`webglcontextcreationerror`,ln,!1),B===null){let t=`webgl2`;if((B=_e(t,e))===null)throw _e(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let et,V,H,nt,U,W,rt,G,K,q,at,ot,st,lt,ut,dt,ft,pt,mt,gt,_t,en,tn,nn;function rn(){et=new mi(B),et.init(),en=new ad(B,et),V=new sr(B,et,e,en),H=new rd(B,et),V.reversedDepthBuffer&&d&&H.buffers.depth.setReversed(!0),nt=new _i(B),U=new au,W=new id(B,et,H,U,V,en,nt),rt=new lr(x),G=new pi(x),K=new _n(B),tn=new ar(B,K),q=new hi(B,K,nt,tn),at=new ta(B,q,K,nt),mt=new ea(B,V,W),dt=new cr(U),ot=new iu(x,rt,G,et,V,tn,dt),st=new fd(x,U),lt=new lu,ut=new gu(et),pt=new ir(x,rt,G,H,at,f,s),ft=new td(x,at,V),nn=new pd(B,nt,V,H),gt=new or(B,et,nt),_t=new gi(B,et,nt),nt.programs=ot.programs,x.capabilities=V,x.extensions=et,x.properties=U,x.renderLists=lt,x.shadowMap=ft,x.state=H,x.info=nt}rn();let on=new ld(x,B);this.xr=on,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=et.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=et.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(e){e!==void 0&&(L=e,this.setSize(ee,I,!1))},this.getSize=function(e){return e.set(ee,I)},this.setSize=function(e,n,r=!0){on.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(ee=e,I=n,t.width=Math.floor(e*L),t.height=Math.floor(n*L),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ee*L,I*L).floor()},this.setDrawingBufferSize=function(e,n,r){ee=e,I=n,L=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(k)},this.getViewport=function(e){return e.copy(re)},this.setViewport=function(e,t,n,r){e.isVector4?re.set(e.x,e.y,e.z,e.w):re.set(e,t,n,r),H.viewport(k.copy(re).multiplyScalar(L).round())},this.getScissor=function(e){return e.copy(ae)},this.setScissor=function(e,t,n,r){e.isVector4?ae.set(e.x,e.y,e.z,e.w):ae.set(e,t,n,r),H.scissor(A.copy(ae).multiplyScalar(L).round())},this.getScissorTest=function(){return oe},this.setScissorTest=function(e){H.setScissorTest(oe=e)},this.setOpaqueSort=function(e){ne=e},this.setTransparentSort=function(e){R=e},this.getClearColor=function(e){return e.copy(pt.getClearColor())},this.setClearColor=function(){pt.setClearColor(...arguments)},this.getClearAlpha=function(){return pt.getClearAlpha()},this.setClearAlpha=function(){pt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(E!==null){let t=E.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=E.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=pt.getClearColor(),r=pt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(m[0]=i,m[1]=a,m[2]=o,m[3]=r,B.clearBufferuiv(B.COLOR,0,m)):(h[0]=i,h[1]=a,h[2]=o,h[3]=r,B.clearBufferiv(B.COLOR,0,h))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,sn,!1),t.removeEventListener(`webglcontextrestored`,cn,!1),t.removeEventListener(`webglcontextcreationerror`,ln,!1),pt.dispose(),lt.dispose(),ut.dispose(),U.dispose(),rt.dispose(),G.dispose(),at.dispose(),tn.dispose(),nn.dispose(),ot.dispose(),on.dispose(),on.removeEventListener(`sessionstart`,pn),on.removeEventListener(`sessionend`,mn),hn.stop()};function sn(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),S=!0}function cn(){console.log(`THREE.WebGLRenderer: Context Restored.`),S=!1;let e=nt.autoReset,t=ft.enabled,n=ft.autoUpdate,r=ft.needsUpdate,i=ft.type;rn(),nt.autoReset=e,ft.enabled=t,ft.autoUpdate=n,ft.needsUpdate=r,ft.type=i}function ln(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function un(e){let t=e.target;t.removeEventListener(`dispose`,un),function(e){(function(e){let t=U.get(e).programs;t!==void 0&&(t.forEach(function(e){ot.releaseProgram(e)}),e.isShaderMaterial&&ot.releaseShaderCache(e))})(e),U.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=pe);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=fr(e,t,n,r,i);H.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=q.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;tn.setup(i,r,s,n,c);let h,g=gt;if(c!==null&&(h=K.get(c),(g=_t).setIndex(h)),i.isMesh)r.wireframe===!0?(H.setLineWidth(r.wireframeLinewidth*ge()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),H.setLineWidth(e*ge()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)it(`THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(et.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?K.get(c).bytesPerElement:1,o=U.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function dn(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,rr(e,t,n),e.side=0,e.needsUpdate=!0,rr(e,t,n),e.side=2):rr(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),_=ut.get(n),_.init(t),y.push(_),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(_.pushLight(e),e.castShadow&&_.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(_.pushLight(e),e.castShadow&&_.pushShadow(e))}),_.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];dn(a,n,e),r.add(a)}else dn(t,n,e),r.add(t)}}),_=y.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){U.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}et.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let fn=null;function pn(){hn.stop()}function mn(){hn.start()}let hn=new gn;hn.setAnimationLoop(function(e){fn&&fn(e)}),typeof self<`u`&&hn.setContext(self),this.setAnimationLoop=function(e){fn=e,on.setAnimationLoop(e),e===null?hn.stop():hn.start()},on.addEventListener(`sessionstart`,pn),on.addEventListener(`sessionend`,mn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(S===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),on.enabled===!0&&on.isPresenting===!0&&(on.cameraAutoUpdate===!0&&on.updateCamera(t),t=on.getCamera()),e.isScene===!0&&e.onBeforeRender(x,e,t,E),_=ut.get(e,y.length),_.init(t),y.push(_),le.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),se.setFromProjectionMatrix(le,ie,t.reversedDepth),ce=this.localClippingEnabled,z=dt.init(this.clippingPlanes,ce),g=lt.get(e,v.length),g.init(),v.push(g),on.enabled===!0&&on.isPresenting===!0){let e=x.xr.getDepthSensingMesh();e!==null&&X(e,t,-1/0,x.sortObjects)}X(e,t,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(ne,R),(me=on.enabled===!1||on.isPresenting===!1||on.hasDepthSensing()===!1)&&pt.addToRenderList(g,e),this.info.render.frame++,z===!0&&dt.beginShadows();let n=_.state.shadowsArray;ft.render(n,e,t),z===!0&&dt.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=g.opaque,i=g.transmissive;if(_.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)er(r,i,e,n[t]);me&&pt.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];Z(g,e,r,r.viewport)}}else i.length>0&&er(r,i,e,t),me&&pt.render(e),Z(g,e,t);E!==null&&w===0&&(W.updateMultisampleRenderTarget(E),W.updateRenderTargetMipmap(E)),e.isScene===!0&&e.onAfterRender(x,e,t),tn.resetDefaultState(),D=-1,O=null,y.pop(),y.length>0?(_=y[y.length-1],z===!0&&dt.setGlobalState(x.clippingPlanes,_.state.camera)):_=null,v.pop(),g=v.length>0?v[v.length-1]:null};function X(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)_.pushLight(e),e.castShadow&&_.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||se.intersectsSprite(e)){r&&de.setFromMatrixPosition(e.matrixWorld).applyMatrix4(le);let t=at.update(e),i=e.material;i.visible&&g.push(e,t,i,n,de.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||se.intersectsObject(e))){let t=at.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),de.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),de.copy(e.boundingSphere.center)),de.applyMatrix4(e.matrixWorld).applyMatrix4(le)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&g.push(e,t,s,n,de.z,o)}}else i.visible&&g.push(e,t,i,n,de.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)X(i[e],t,n,r)}function Z(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;_.setupLightsView(n),z===!0&&dt.setGlobalState(x.clippingPlanes,n),r&&H.viewport(k.copy(r)),i.length>0&&tr(i,t,n),a.length>0&&tr(a,t,n),o.length>0&&tr(o,t,n),H.buffers.depth.setTest(!0),H.buffers.depth.setMask(!0),H.buffers.color.setMask(!0),H.setPolygonOffset(!1)}function er(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;_.state.transmissionRenderTarget[r.id]===void 0&&(_.state.transmissionRenderTarget[r.id]=new N(1,1,{generateMipmaps:!0,type:et.has(`EXT_color_buffer_half_float`)||et.has(`EXT_color_buffer_float`)?p:F,minFilter:he,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:tt.workingColorSpace}));let a=_.state.transmissionRenderTarget[r.id],o=r.viewport||k;a.setSize(o.z*x.transmissionResolutionScale,o.w*x.transmissionResolutionScale);let s=x.getRenderTarget(),c=x.getActiveCubeFace(),l=x.getActiveMipmapLevel();x.setRenderTarget(a),x.getClearColor(M),(P=x.getClearAlpha())<1&&x.setClearColor(0xffffff,.5),x.clear(),me&&pt.render(n);let u=x.toneMapping;x.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),_.setupLightsView(r),z===!0&&dt.setGlobalState(x.clippingPlanes,r),tr(e,n,r),W.updateMultisampleRenderTarget(a),W.updateRenderTargetMipmap(a),et.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,nr(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(W.updateMultisampleRenderTarget(a),W.updateRenderTargetMipmap(a))}x.setRenderTarget(s,c,l),x.setClearColor(M,P),d!==void 0&&(r.viewport=d),x.toneMapping=u}function tr(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=a.group,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&nr(o,t,n,s,l,c)}}function nr(e,t,n,r,i,a){e.onBeforeRender(x,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(x,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,x.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,x.renderBufferDirect(n,t,r,i,e,a),i.side=2):x.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(x,t,n,r,i,a)}function rr(e,t,n){t.isScene!==!0&&(t=pe);let r=U.get(e),i=_.state.lights,a=_.state.shadowsArray,o=i.state.version,s=ot.getParameters(e,i.state,a,t,n),c=ot.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?G:rt).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,un),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return dr(e,s),u}else s.uniforms=ot.getUniforms(e),e.onBeforeCompile(s,x),u=ot.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=dt.uniform),dr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function ur(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=lc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function dr(e,t){let n=U.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function fr(e,t,n,r,i){t.isScene!==!0&&(t=pe),W.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=E===null?x.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:ct,c=(r.isMeshStandardMaterial?G:rt).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(m=x.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,g=h===void 0?0:h.length,v=U.get(r),y=_.state.lights;if(z===!0&&(ce===!0||e!==O)){let t=e===O&&r.id===D;dt.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==dt.numPlanes||v.numIntersection!==dt.numIntersection)?b=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==g&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;b===!0&&(S=rr(r,t,i));let C=!1,w=!1,T=!1,k=S.getUniforms(),A=v.uniforms;if(H.useProgram(S.program)&&(T=w=C=!0),r.id!==D&&(D=r.id,w=!0),C||O!==e){H.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(B,`projectionMatrix`,e.projectionMatrix),k.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(B,ue.setFromMatrixPosition(e.matrixWorld)),V.logarithmicDepthBuffer&&k.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),O!==e&&(O=e,T=w=!0)}if(i.isSkinnedMesh){k.setOptional(B,i,`bindMatrix`),k.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(B,`boneTexture`,e.boneTexture,W))}i.isBatchedMesh&&(k.setOptional(B,i,`batchingTexture`),k.setValue(B,`batchingTexture`,i._matricesTexture,W),k.setOptional(B,i,`batchingIdTexture`),k.setValue(B,`batchingIdTexture`,i._indirectTexture,W),k.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(B,`batchingColorTexture`,i._colorsTexture,W));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&mt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(B,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),w&&(k.setValue(B,`toneMappingExposure`,x.toneMappingExposure),v.needsLights&&pr(A,T),a&&r.fog===!0&&st.refreshFogUniforms(A,a),st.refreshMaterialUniforms(A,r,L,I,_.state.transmissionRenderTarget[e.id]),lc.upload(B,ur(v),A,W)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(lc.upload(B,ur(v),A,W),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(B,`center`,i.center),k.setValue(B,`modelViewMatrix`,i.modelViewMatrix),k.setValue(B,`normalMatrix`,i.normalMatrix),k.setValue(B,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];nn.update(n,S),nn.bind(n,S)}}return S}function pr(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(e,t,n){let r=U.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),U.get(e.texture).__webglTexture=t,U.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=U.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let mr=B.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){E=e,C=t,w=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=U.get(e);if(s.__useDefaultFramebuffer!==void 0)H.bindFramebuffer(B.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)W.setupRenderTarget(e);else if(s.__hasExternalTextures)W.rebindTextures(e,U.get(e.texture).__webglTexture,U.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&U.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);W.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=U.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&W.useMultisampledRTT(e)===!1?U.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,k.copy(e.viewport),A.copy(e.scissor),j=e.scissorTest}else k.copy(re).multiplyScalar(L).floor(),A.copy(ae).multiplyScalar(L).floor(),j=oe;if(n!==0&&(i=mr),H.bindFramebuffer(B.FRAMEBUFFER,i)&&r&&H.drawBuffers(e,i),H.viewport(k),H.scissor(A),H.setScissorTest(j),a){let r=U.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=t;for(let t=0;t<e.textures.length;t++){let i=U.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=U.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}D=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){H.bindFramebuffer(B.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(!V.textureFormatReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!V.textureTypeReadable(l)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&(e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s),B.readPixels(t,n,r,i,en.convert(c),en.convert(l),a))}finally{let e=E===null?null:U.get(E).__webglFramebuffer;H.bindFramebuffer(B.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){H.bindFramebuffer(B.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;if(!V.textureFormatReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!V.textureTypeReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let d=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,d),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s),B.readPixels(t,n,r,i,en.convert(l),en.convert(u),0);let f=E===null?null:U.get(E).__webglFramebuffer;H.bindFramebuffer(B.FRAMEBUFFER,f);let p=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await fe(B,p,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,d),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.deleteBuffer(d),B.deleteSync(p),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;W.setTexture2D(e,0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),H.unbindTexture()};let hr=B.createFramebuffer(),gr=B.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){a===null&&(i===0?a=0:(it(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=en.convert(t.format),_=en.convert(t.type),v;t.isData3DTexture?(W.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(W.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(W.setTexture2D(t,0),v=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=B.getParameter(B.UNPACK_ROW_LENGTH),b=B.getParameter(B.UNPACK_IMAGE_HEIGHT),x=B.getParameter(B.UNPACK_SKIP_PIXELS),S=B.getParameter(B.UNPACK_SKIP_ROWS),C=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,l),B.pixelStorei(B.UNPACK_SKIP_ROWS,u),B.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=U.get(e),r=U.get(t),h=U.get(n.__renderTarget),g=U.get(r.__renderTarget);H.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,U.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,U.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,o,s,f,p,o,s,B.DEPTH_BUFFER_BIT,B.NEAREST);H.bindFramebuffer(B.READ_FRAMEBUFFER,null),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||U.has(e)){let n=U.get(e),r=U.get(t);H.bindFramebuffer(B.READ_FRAMEBUFFER,hr),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,gr);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,o,s,f,p,o,s,B.COLOR_BUFFER_BIT,B.NEAREST);H.bindFramebuffer(B.READ_FRAMEBUFFER,null),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);B.pixelStorei(B.UNPACK_ROW_LENGTH,y),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),B.pixelStorei(B.UNPACK_SKIP_PIXELS,x),B.pixelStorei(B.UNPACK_SKIP_ROWS,S),B.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&B.generateMipmap(v),H.unbindTexture()},this.initRenderTarget=function(e){U.get(e).__webglFramebuffer===void 0&&W.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?W.setTextureCube(e,0):e.isData3DTexture?W.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?W.setTexture2DArray(e,0):W.setTexture2D(e,0),H.unbindTexture()},this.resetState=function(){C=0,w=0,E=null,H.reset(),tn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ie}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=tt._getUnpackColorSpace()}},hd=new WeakMap,gd=new WeakSet;function _d(e,t){return(!t||gd.has(t))&&gd.add(e),e}function ef(e){let t=hd.get(e);t?t.add(e):e.dispose()}var tf=new WeakMap,nf=new WeakMap;function rf(e,t){let n=new Set,r=new Set,i=new Map,a=0,o=0,s=0,c=0;nf.set(e,()=>function(e,t,n,r,i,a){return{allocations:e,reuses:t,releases:n,resident:e-n,peak:r,held:i,pending:a}}(a,o,s,c,n.size,r.size));function l(){for(let e of n)hd.delete(e);n.clear();for(let e of r)e.dispose();r.clear()}tf.set(e,function(){if(l(),e.xr.isPresenting)return;let i=new Set;t.traverseVisible(t=>{if(t instanceof G)for(let a of Array.isArray(t.material)?t.material:[t.material]){if(n.size>=64||!gd.has(a)||hd.has(a))continue;let t=e.properties?.get?.(a);if(!t||typeof t!=`object`||!(`programs`in t)||!(t.programs instanceof Map))continue;let o=Array.from(t.programs.values(),e=>e?.id);if(!o.length||!o.every(Number.isInteger))continue;let s=o.sort().join(`,`);i.has(s)||(i.add(s),n.add(a),hd.set(a,r))}})});function u({target:e}){if(!(e instanceof V))return;e.removeEventListener(`dispose`,u);let t=i.get(e);t&&(i.delete(e),s++,t.copy.dispose())}function d(e){let t=i.get(e);if(t&&t.version!==e.version&&(u({target:e}),t=void 0),t)o++;else{if(i.size>=512)return e;let n=e.clone();n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,i.set(e,t={copy:n,version:e.version}),a++,c=Math.max(c,i.size),e.addEventListener(`dispose`,u)}let{copy:n}=t;return n.color.copy(e.color),n.opacity=e.opacity,n.alphaMap=e.alphaMap,n.alphaTest=e.alphaTest,n}let f=e.renderBufferDirect,p=function(t,n,r,i,a,o){let s=e.getRenderTarget(),c=a instanceof G&&i instanceof V&&i.type===`MeshStandardMaterial`&&gd.has(i)&&!i.transparent&&e.toneMapping===0&&s?.texture.generateMipmaps&&!(`isWebGLCubeRenderTarget`in s);f.call(e,t,n,r,c?d(i):i,a,o)};return{release:l,enter(){!e.xr.isPresenting&&e.renderBufferDirect===f&&(e.renderBufferDirect=p)},leave(){e.renderBufferDirect===p&&(e.renderBufferDirect=f)},reset(){l();for(let e of i.keys())u({target:e})}}}function af(e,t,n){let r=new Map,i=new j,a=[1,0,2],o=!1;t.traverseVisible(t=>{if(!(t instanceof pe)||!t.layers.test(n.layers))return;let s=t.material;if(s instanceof V&&s.visible){if(`transmission`in s&&s.transmission)o=!0;else if(!s.transparent){if(t instanceof G){if(i.add(new G(t.geometry,s)),!t.castShadow||t.customDepthMaterial||!e.shadowMap.enabled)return;let n=t.geometry.morphAttributes,o=s.shadowSide??a[s.side],c=[o,s.alphaTest>0,n.position?.length,!!n.normal,!!n.color,!!s.displacementMap,!n.position&&!!s.map].join(`/`);if(r.has(c))return;let l=new pt({depthPacking:v,side:o,map:s.map,alphaMap:s.alphaMap,alphaTest:s.alphaToCoverage?.5:s.alphaTest,displacementMap:s.displacementMap});r.set(c,l),i.add(new G(t.geometry,l))}else t.type===`Mesh`&&i.add(new pe(t.geometry,s))}}});let s=()=>{for(let e of r.values())e.dispose()};if(!o){s();return}let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),d=new N(1,1,{depthBuffer:!1});try{return e.setRenderTarget(d),e.compile(i,n,t),s}catch(e){throw s(),e}finally{e.setRenderTarget(c,l,u),d.dispose()}}function of(e,t){if(typeof t.report!=`function`||t.readback!==void 0&&typeof t.readback!=`function`)throw TypeError(`Invalid preparation measurement`);let n=performance.now(),r=e.info.programs?.length??0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=n,f=()=>{let e=performance.now(),t=e-d;return d=e,t};return{setup(){i=f()},compiled(){a=f()},uploaded(e,t,n){c=e,l=t,u=n,s=f()},linked(){o=f()},presented(){let p=f(),m=null;t.readback&&(t.readback(),m=f()),t.report({setupMs:i,compileMs:a,linkWaitMs:o,textureUploadMs:s,texturesVisited:c,uploadSubmitMs:l,uploadYields:u,presentationMs:p,readbackMs:m,totalMs:d-n,newPrograms:Math.max(0,(e.info.programs?.length??0)-r)})}}}async function sf(e,t,n,r){let i=new Set;t.traverse(e=>{if(e instanceof pe)for(let t of Array.isArray(e.material)?e.material:[e.material])for(let e of Object.values(t))e instanceof E&&!e.isRenderTargetTexture&&!(`isVideoTexture`in e)&&e.image&&i.add(e)});let a=performance.now(),o=0,s=0,c=0;for(let t of i){n();let r=performance.now();e.initTexture(t);let l=performance.now();o+=l-r,++c<i.size&&l-a>=4&&(s++,await new Promise(e=>setTimeout(e,0)),a=performance.now())}r?.uploaded(i.size,o,s)}var cf=new WeakMap,lf=e=>e instanceof K&&e.array instanceof Float32Array&&e.itemSize===3&&!e.normalized;function uf(e){let t=e.geometry,n=t.attributes.position,r=t.morphAttributes.position;if(Object.values(t.attributes).some(e=>!(e instanceof K))||!t.morphTargetsRelative||!lf(n)||!r?.length||t.morphAttributes.normal||t.morphAttributes.color||r.length!==e.morphTargetInfluences?.length||!r.every(e=>lf(e)&&e.count===n.count))return;let i=new rn;for(let[e,n]of Object.entries(t.attributes))i.setAttribute(e,n.clone());t.index&&i.setIndex(t.index.clone());for(let e of t.groups)i.addGroup(e.start,e.count,e.materialIndex);i.setDrawRange(t.drawRange.start,t.drawRange.count);let a=i.getAttribute(`position`);a.setUsage(I);let o=r,s=new Float32Array(r.length);return{mesh:e,source:t,geometry:i,update:function(){let t=e.morphTargetInfluences;if(!s.some((e,n)=>e!==Math.fround(t[n])))return;s.set(t);let r=a.array;r.set(n.array);for(let e=0;e<s.length;e++){let t=s[e];if(!t)continue;let n=o[e].array;for(let e=0;e<r.length;e++)r[e]+=Math.fround(n[e]*t)}a.needsUpdate=!0}}}var df=class{entries=new Map;constructor(e){cf.set(e,this)}sync(e){let t=0,n=0;for(let r of e){let e=r.geometry.attributes.position.count;t+=e,n+=e*r.morphTargetInfluences.length}if(t>131072||n>524288)this.dispose();else{for(let[t,n]of this.entries)e.includes(t)||(n.geometry.dispose(),this.entries.delete(t));for(let t of e)if(!this.entries.has(t)){let e=uf(t);e&&this.entries.set(t,e)}}}draw(e){try{for(let e of this.entries.values())e.update(),e.mesh.geometry=e.geometry;e()}finally{for(let e of this.entries.values())e.mesh.geometry=e.source}}dispose(){for(let e of this.entries.values())e.geometry.dispose();this.entries.clear()}},ff=new WeakMap;function pf(e){return ff.get(e)??0}function mf(e){let t=[];e.meshes.forEach((n,r)=>{if(!n)return;let{attributes:i,morphAttributes:a}=n.geometry,o=a.position;if(!o||o.length<3||o.length>16||a.normal||a.color||o.some(e=>e.itemSize!==3||e.count!==i.position.count))return;let s=[];for(let e=0;e<i.position.count;e++)o.some(t=>t.getX(e)!==0||t.getY(e)!==0||t.getZ(e)!==0)&&s.push(e);s.length<1024||t.push({mesh:n,offset:e.offsets[r],vertices:s})});let n=t.sort((e,t)=>t.vertices.length-e.vertices.length).slice(0,3);for(let{mesh:e,vertices:t}of n){let n=e.geometry.attributes.position.count;if(t.length*2>n)for(let e=0;e<n;e++)t[e]=e}return n}function hf(e,t,r){let i=mf(t),a=i.reduce((e,t)=>e+t.vertices.length,0),o=Math.max(0,...i.map(e=>e.mesh.geometry.morphAttributes.position.length));if(!a||Math.max(a,r)>e.capabilities.maxTextureSize)return;let s=i.reduce((e,t)=>e+t.mesh.geometry.attributes.position.count,0),c=a*(16*(r+o)+20)+4*s+8*t.count;if(c>50331648-pf(e))return;let l=new Float32Array(a*3),u=new Float32Array(a*2),d=new Float32Array(a*o*4),f=new Map,p=0;for(let{mesh:e,offset:t,vertices:n}of i){let r=e.geometry.attributes.position,i=e.geometry.morphAttributes.position,o=n.length===r.count?p:new Float32Array(r.count);for(let e of n)typeof o!=`number`&&(o[e]=p+1),l[p*3]=r.getX(e),l[p*3+1]=r.getY(e),l[p*3+2]=r.getZ(e),u[p*2]=t,u[p*2+1]=i.length,i.forEach((t,n)=>{let r=(n*a+p)*4;d[r]=t.getX(e),d[r+1]=t.getY(e),d[r+2]=t.getZ(e)}),p++;f.set(e,typeof o==`number`?o:new K(o,1))}let m=new le(d,a,o,w,n);m.needsUpdate=!0;let h=new N(a,r,{type:n,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,minFilter:sn,magFilter:sn}),g=new P,_=new S(new Float32Array(t.count*2),2);g.setAttribute(`position`,new K(l,3)),g.setAttribute(`shapeInfo`,new K(u,2)),g.setAttribute(`job`,_);let v=0;for(let e of f.values())typeof e!=`number`&&g.setAttribute(`lookup`+v++,e);let y=new L({depthTest:!1,depthWrite:!1,blending:0,uniforms:{delta:{value:m},poses:{value:t.poses.map}},vertexShader:`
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
gl_Position=vec4((vec2(gl_VertexID,job.y)+.5)*2./vec2(${a}.,${r}.)-1.,0.,1.);
gl_PointSize=1.;
}`,fragmentShader:`varying vec3 result; void main(){gl_FragColor=vec4(result,1.);}`}),b=new ln,x=new ge,C=new A(g,y);C.frustumCulled=!1,b.add(C),ff.set(e,pf(e)+c);let T=!1;return{indices:f,texture:h.texture,jobs:_,draw(t){if(!t)return;g.instanceCount=t,_.needsUpdate=!0;let n=e.getRenderTarget(),r=e.autoClear,i=e.getActiveCubeFace(),a=e.getActiveMipmapLevel();try{if(e.autoClear=!1,e.setRenderTarget(h),!T){let t=e.getContext();if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error(`Float framebuffer unavailable`);T=!0}e.render(b,x)}finally{e.setRenderTarget(n,i,a),e.autoClear=r}},dispose(){ff.set(e,pf(e)-c),h.dispose(),m.dispose(),y.dispose(),g.dispose()}}}var gf=new WeakMap;function _f(e){return gf.get(e)}var ep=class{#e=new Map;#t=[];constructor(e){for(let t=e-1;t>=0;t--)this.#t.push(t)}retain(e,t){for(let[n,r]of this.#e)!e.has(n)&&!t?.has(n)&&(this.#e.delete(n),this.#t.push(r))}slot(e,t){let n=this.#e.get(e);if(n!==void 0)return n;let r=this.#t.pop();if(r===void 0)throw Error(`Shape capacity exceeded`);return t(r),this.#e.set(e,r),r}},tp=class{#e=new Set;#t=new Set;#n;#r;#i=!1;#a=!1;#o=0;#s;#c=()=>this.dispose();update(e,t){if(this.#a)return;if(!t||!e.ordered||t.xr.isPresenting){this.#n&&this.dispose();return}let n=e.instances.data.length/e.count,r=new Set,i=0,a=0;for(let t=0;t<e.count;t++){let o=e.placements[e.instances.data[t*n+16]];this.#e.has(o)?i++:this.#t.has(o)&&a++,r.add(o)}let o=e.count*.75;try{if(this.#o=i+a<o?this.#o+1:0,this.#o){if(!this.#n)return;if(this.#o>2){this.dispose();return}}if(!this.#n){if(t.capabilities.maxVertexTextures<4||t.capabilities.maxAttributes<16||!t.extensions.has(`EXT_color_buffer_float`)){this.#a=!0;return}this.#i=i<o;let n=e.count*(this.#i?2:1);if(this.#n=hf(t,e,n),!this.#n){this.#a=!0;return}this.#s=t,t.domElement.addEventListener(`webglcontextlost`,this.#c),this.#r=new ep(n);for(let[e,t]of this.#n.indices)typeof t!=`number`&&e.geometry.setAttribute(`shapeIndex`,t),gf.set(e.material,{texture:this.#n.texture,start:typeof t==`number`?t:void 0}),e.material.needsUpdate=!0}let s=this.#n,c=this.#r;c.retain(r,this.#i?this.#e:void 0);let l=0;for(let t=0;t<e.count;t++){let r=e.instances.data[t*n+16],i=c.slot(e.placements[r],e=>s.jobs.setXY(l++,r,e));e.transforms.shape(t,i)}s.draw(l)}catch(e){this.dispose(),this.#a=!0,console.warn(`Maverick shape cache unavailable, using ordinary morphs`,e)}finally{this.#t=this.#e,this.#e=r}}dispose(){if(this.#s?.domElement.removeEventListener(`webglcontextlost`,this.#c),this.#s=void 0,this.#o=0,this.#n){for(let e of this.#n.indices.keys())gf.delete(e.material),e.material.dispose(),e.material.needsUpdate=!0,e.geometry.hasAttribute(`shapeIndex`)&&e.geometry.deleteAttribute(`shapeIndex`);this.#n.dispose()}this.#r=this.#n=void 0,this.#e=new Set,this.#t=new Set}};function np(e,t){if(!t)return``;if(t>16)return`
for(int i=0;i<MORPHTARGETS_COUNT;i++){
int k=morphOffset+i;
morphTargetInfluences[i]=texelFetch(poseTable,poseCoord(k/4,poseRow),0)[k%4];
}`;let n=[],r=e%4;for(let e=0;e<t;e++){let t=Math.floor((r+e)/4),i=`xyzw`[(r+e)%4];e&&i!==`x`||n.push(`vec4 weights${t}=texelFetch(poseTable,poseCoord(morphOffset/4+${t},poseRow),0);`),n.push(`morphTargetInfluences[${e}]=weights${t}.${i};`)}return n.join(`
`)}function rp(e,t,n,r,i,a,o,s,c=!1,l=!1,u=!1){let d=s instanceof Int32Array,f=d,p=o&&o<=16?o+`-`+i%4:`generic`,m=n.image.height+`-`+e.customProgramCacheKey()+`-`+p+(c?`-sparse`:``)+(u?`-affine`:``);return t.customProgramCacheKey=()=>m+`-actor-batch-`+(_f(t)?.start??(_f(t)?`s`:`n`))+`-`+Number(f)+Number(l)+`-`+a+`-`+(d?`ordered`:s===void 0?`solid`:`single`),t.onBeforeCompile=(p,m)=>{e.onBeforeCompile.call(e,p,m),Object.assign(p.uniforms,{poseTable:{value:n},actorTable:{value:r},morphOffset:{value:i}});let h=f&&_f(t),g=X.morphtarget_pars_vertex.replace(`uniform float morphTargetBaseInfluence;`,``).replace(`uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];`,``);if(p.vertexShader=p.vertexShader.replace(`#include <morphtarget_pars_vertex>`,g).replace(`#include <skinbase_vertex>`,X.skinbase_vertex.replace(/getBoneMatrix\( skinIndex\.([xyzw]) \)/g,(e,t)=>a&1<<`xyzw`.indexOf(t)?e:`mat4(0.)`)).replace(`#include <skinning_pars_vertex>`,`
uniform highp sampler2D actorTable;
uniform highp sampler2DArray poseTable;
ivec3 poseCoord(int x,int row){
return ivec3(x,row%${n.image.height},row/${n.image.height});
}
uniform mat4 bindMatrix;
uniform int morphOffset;
attribute vec3 batchTint;
${f?`attribute vec4 shiftBind,shiftView;`:s===void 0?`
attribute vec4 cast0,cast1,cast2,cast3,cast4,cast5,cast6,cast7,cast8;
mat4 affineCast(vec4 a,vec4 b,vec4 c){
return mat4(vec4(a.xyz,0.),vec4(a.w,b.xy,0.),vec4(b.zw,c.x,0.),vec4(c.yzw,1.));
}`:`uniform mat4 bindMatrixInverse;`}
varying vec3 actorTint;
int poseRow;
vec4 actorVec(int x){return texelFetch(actorTable,ivec2(x,gl_InstanceID),0);}
mat4 actorMatrix(int x){return mat4(actorVec(x),actorVec(x+1),actorVec(x+2),actorVec(x+3));}
mat4 getBoneMatrix(float joint){
int start=int(joint)*3;
${u?`
vec4 a=texelFetch(poseTable,poseCoord(start,poseRow),0);
vec4 b=texelFetch(poseTable,poseCoord(start+1,poseRow),0);
vec4 c=texelFetch(poseTable,poseCoord(start+2,poseRow),0);
return mat4(vec4(a.xyz,0.),vec4(b.xyz,0.),vec4(c.xyz,0.),vec4(a.w,b.w,c.w,1.));`:`
vec3 translation=actorVec(5+int(joint)).xyz;
return mat4(texelFetch(poseTable,poseCoord(start,poseRow),0),
texelFetch(poseTable,poseCoord(start+1,poseRow),0),
texelFetch(poseTable,poseCoord(start+2,poseRow),0),vec4(translation,1.));`}
}
`).replace(`void main() {`,`void main() {
actorTint=batchTint;
${f?`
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
${h?``:np(i,o)}
#endif
`),f){let e=X.skinning_vertex.replace(`bindMatrix * vec4`,`vec4`).replace(`( bindMatrixInverse * skinned ).xyz`,`skinned.xyz + shiftBind.yzw * skinned.w`),t=X.skinnormal_vertex.replace(`skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;`,``);if(l){let n=e=>e.replaceAll(`skinWeight.x`,`1.`).replace(/skinWeight\.[yzw]/g,`0.`);e=n(e),t=n(t)}p.vertexShader=p.vertexShader.replace(`#include <skinning_vertex>`,e).replace(`#include <skinnormal_vertex>`,t)}if(h)p.uniforms.localShapes={value:h.texture},p.vertexShader=h.start===void 0?`attribute float shapeIndex; uniform highp sampler2D localShapes;
`+p.vertexShader.replace(`#include <morphtarget_vertex>`,`if(shapeIndex>0.) transformed=texelFetch(localShapes,ivec2(int(shapeIndex)-1,int(shiftView.x)),0).xyz;`):`uniform highp sampler2D localShapes;
`+p.vertexShader.replace(`#include <morphtarget_vertex>`,`transformed=texelFetch(localShapes,ivec2(gl_VertexID+`+h.start+`,int(shiftView.x)),0).xyz;`);else if(c){p.vertexShader=`attribute float hasMorph;
`+p.vertexShader;for(let e of[`morphtarget_vertex`,`morphnormal_vertex`,`morphcolor_vertex`]){let t=`#include <`+e+`>`;p.vertexShader=p.vertexShader.replace(t,`if(hasMorph>0.){
`+t+`
}`)}}d?(p.uniforms.actorSlots={value:s},p.vertexShader=p.vertexShader.replace(`attribute vec3 batchTint;`,`uniform int actorSlots[64];`).replace(`attribute vec4 shiftBind,shiftView;`,``).replace(`actorTint=batchTint;`,`actorTint=vec3(1.); vec4 shiftView=actorVec(4); vec4 shiftBind=vec4(shiftView.x,-actorVec(3).xyz);`).replace(`ivec2(x,gl_InstanceID)`,`ivec2(x,actorSlots[gl_InstanceID])`)):s===void 0?p.fragmentShader=`varying vec3 actorTint;
`+p.fragmentShader.replace(`vec4 diffuseColor = vec4( diffuse, opacity );`,`vec4 diffuseColor = vec4( actorTint, opacity );`):(p.uniforms.actorSlot={value:s},p.vertexShader=p.vertexShader.replaceAll(`gl_InstanceID`,`actorSlot`).replace(`attribute vec3 batchTint;`,`uniform int actorSlot;`).replace(`actorTint=batchTint;`,`actorTint=vec3(1.);`))},e=>{e!==f&&(f=e,t.needsUpdate=!0)}}function ip(e){let t=e.getAttribute(`skinWeight`);if(!t||t.itemSize!==4)return 15;let n=0;for(let e=0;e<t.count&&n!==15;e++)for(let r=0;r<4;r++)t.getComponent(e,r)!==0&&(n|=1<<r);return n}function ap(e){let t=e.getAttribute(`skinWeight`);if(!t||t.itemSize!==4)return!1;for(let e=0;e<t.count;e++)if(t.getX(e)!==1||t.getY(e)!==0||t.getZ(e)!==0||t.getW(e)!==0)return!1;return!0}function op(e){let t=e.elements;for(let e=0;e<12;e++)if(t[e]!==+(e%5==0))return!1;return t[15]===1}function sp(e){let t=e.morphAttributes;if(!e.morphTargetsRelative||Object.keys(e.attributes).length>=6||(t.position?.length??0)<4||e.attributes.color?.itemSize===4&&t.color?.some(e=>e.itemSize!==4))return;let n=new Uint8Array(e.attributes.position.count),r=n.length;for(let e of Object.values(t))for(let t of e??[]){if(t.count!==n.length)return;for(let e=0;e<n.length;e++)if(!n[e]){for(let i=0;i<t.itemSize;i++)if(t.getComponent(e,i)!==0){if(n[e]=1,!--r)return;break}}}return new K(n,1)}function cp(e,t,n,r){let i=n.elements,a=r.elements;for(let n=0;n<3;n++)e[t+n]=i[n]*a[12]+i[4+n]*a[13]+i[8+n]*a[14]+i[12+n]*a[15]}var lp=class{buffer;translations;constructor(e){this.translations=new hn(new Float32Array(8*e),8),this.buffer=new hn(new Float32Array(36*e),36)}attach(e){e.setAttribute(`shiftBind`,new R(this.translations,4,0)),e.setAttribute(`shiftView`,new R(this.translations,4,4));for(let t=0;t<9;t++)e.setAttribute(`cast`+t,new R(this.buffer,4,t*4))}set(e,t,n,r,i){let a=this.buffer.array,o=e*36;for(let e=0;e<4;e++)for(let r=0;r<3;r++){let i=o+3*e+r;a[i]=t.elements[4*e+r],a[i+12]=n.elements[4*e+r]}r.toArray(a,o+24),a[o+33]=i}shift(e,t,n,r){let i=this.translations.array,a=e*8;i[a]=r;for(let e=0;e<3;e++)i[a+e+1]=t.elements[e+12],i[a+e+5]=n.elements[e+12]}shape(e,t){this.translations.array[e*8+4]=t}commit(e=!1){(e?this.translations:this.buffer).needsUpdate=!0}};function up(e,t,n,r){for(let i=0;i<r*16;i+=16)for(let r=0;r<3;r++){let a=i+r*4;e[t++]=n[a],e[t++]=n[a+1],e[t++]=n[a+2],e[t++]=n[i+12+r]}return t}var dp=new an,fp=new b,pp=64,mp=class{batch;part;index;geometry=new P;runs=[];lanes;rigid;used=0;constructor(e,t,n){this.batch=e,this.part=t,this.index=n;let r=this.geometry,i=t.geometry;r.index=i.index,r.attributes={...i.attributes},r.morphAttributes=i.morphAttributes,r.morphTargetsRelative=!0,this.lanes=ip(r),this.rigid=ap(r)}create(){let{part:e,batch:t,index:n,geometry:r}=this,i=e.material.clone(),a=new Int32Array(pp);rp(e.material,i,t.poses.map,t.instances.map,t.offsets[n],this.lanes,e.morphTargetInfluences?.length??0,a,!1,this.rigid);let o=new G(r,i);o.bind(e.skeleton,e.bindMatrix),o.frustumCulled=!1,o.boundingSphere=e.boundingSphere;let s={mesh:o,slots:a,size:0};return o.onBeforeRender=()=>{r.instanceCount=s.size},this.runs.push(s),s}draw(e,t,n){let r=this.runs[this.used++]??this.create();r.size=n-t;for(let i=t;i<n;i++)r.slots[i-t]=e[i].slot;return r.mesh.renderOrder=t+1,r.mesh.receiveShadow=this.part.receiveShadow,r.mesh}dispose(){this.geometry.dispose();for(let{mesh:e}of this.runs)e.material.dispose();this.runs.length=0}};function hp(e,t,n){let r=[];dp.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);for(let t of e){if(!t.ordered)return!1;for(let e of t.alpha){let n=t.originals[0][e],i=n.material;if(i.side===2&&!i.forceSinglePass)return!1;let a=t.layers.get(e);a||t.layers.set(e,a=new mp(t,n,e)),a.used=0;for(let o=0;o<t.count;o++){let s=t.originals[o][e];if(!s.boundingSphere||!s.material.color.equals(i.color)||s.receiveShadow!==n.receiveShadow)return!1;let{x:c,y:l,z:u}=s.boundingSphere.center;fp.set(c,l,u,1).applyMatrix4(s.matrixWorld).applyMatrix4(dp),r.push({layer:a,slot:o,z:fp.z,id:s.id})}}}r.sort((e,t)=>t.z-e.z||e.id-t.id);for(let e=0;e<r.length;){let{layer:t}=r[e],i=e;for(;e<r.length&&e-i<pp&&r[e].layer===t;)e++;n.push(t.draw(r,i,e))}return!0}function gp(e,t,n,r){let i=e.elements,a=t.elements;for(let e=0;e<3;e++)n[r+e]=i[e]*a[12]+i[4+e]*a[13]+i[8+e]*a[14]}var _p=class{world;steps;jointSteps;meshStep;positions;constructor(e,t){let{bones:n,boneInverses:r}=t.skeleton,i=new Map([[e,0]]),a=[];function o(e){let t=i.get(e);if(t!==void 0)return t;if(!e.parent)throw Error(`Detached actor joint`);o(e.parent);let n=a.push(e)*3;return i.set(e,n),n}this.world=t.matrixWorld.clone(),this.meshStep=o(t),this.jointSteps=new Float64Array(4*n.length);for(let e=0;e<n.length;e++){let t=n[e];this.jointSteps[4*e]=o(t),gp(t.matrixWorld,r[e],this.jointSteps,4*e+1)}this.steps=new Float64Array(4*a.length),this.positions=new Float64Array(3*(a.length+1)),a.forEach((e,t)=>{this.steps[t*4]=i.get(e.parent),gp(e.parent.matrixWorld,e.matrix,this.steps,4*t+1)})}place(e,t,n,r,i){let a=this.steps,o=this.positions,s=this.jointSteps;o[0]=e,o[1]=t,o[2]=n;for(let e=0,t=3;e<a.length;e+=4,t+=3){let n=a[e];o[t]=a[e+1]+o[n],o[t+1]=a[e+2]+o[n+1],o[t+2]=a[e+3]+o[n+2]}for(let e=0;e<s.length;e+=4){let t=s[e];r[i+e]=s[e+1]+o[t],r[i+e+1]=s[e+2]+o[t+1],r[i+e+2]=s[e+3]+o[t+2]}let c=this.meshStep;return this.world.setPosition(o[c],o[c+1],o[c+2])}},em=new an,tm=new an,nm=new q,rm=e=>e.clipLayers||e.clipOrder||e.jointOffsets||e.morphs||e.morphOffsets||e.meshMorphs||e.motions||e.blend?JSON.stringify([`layers`,e.rotation,e.scale,e.motion,e.clipOrder,e.clipLayers,e.jointOffsets,e.morphs,e.morphOffsets,e.meshMorphs,e.motions,e.blend]):JSON.stringify([e.rotation??null,e.scale??1,e.motion?.clip,e.motion?.seconds,e.motion?.loop!==!1]);function im(e,t){let r=new Float32Array(e*t*4);return{map:new le(r,e,t,w,n),data:r}}var am=class{count;group=new j;transforms;instances;layerHeight;poses;bones;rows=new Map;meshes=[];originals;offsets=[];transparent=new Map;placements=[];alpha=[];setTranslation=[];capacity;compact;packed;shapes=new tp;submitEarly=!1;layers=new Map;ordered=!1;ready=!1;constructor(e,t){this.count=e,this.originals=t.map(e=>e.parts);let r=this.originals[0];this.compact=e>=8&&t.every(({root:e,parts:t})=>{let n=new Set,r=!0;return e.traverse(e=>{n.add(e),e.visible&&e.renderOrder===0&&e.layers.mask===1&&e.isObject3D&&[`Object3D`,`Bone`,`Group`,`SkinnedMesh`].includes(e.type)||(r=!1)}),r&&t[0].skeleton.bones.every(e=>n.has(e))&&t.every(e=>e.bindMode===`attached`&&(!e.material.transparent||!e.children.length))}),this.bones=r[0].skeleton.bones.length,this.packed=e<64&&t.some(({spec:e})=>e.clipLayers?.length||e.jointOffsets||e.blend),this.layerHeight=this.packed?1:e<=256?2:e<=512?4:8,this.capacity=256*this.layerHeight;let i=r.reduce((e,t)=>e+(t.morphTargetInfluences?.length??0),12*this.bones),a=Math.ceil(i/4),o=new Float32Array(this.capacity*a*4),s=new fn(o,a,this.layerHeight,256);s.type=n,this.poses={data:o,map:s},this.instances=im(this.packed?5:5+this.bones,e),this.transforms=new lp(e);let c=12*this.bones;for(let t of r){if(this.offsets.push(c),t.material.transparent){this.alpha.push(this.meshes.length),this.meshes.push(void 0),c+=t.morphTargetInfluences?.length??0;continue}let n=new P;n.instanceCount=e,n.index=t.geometry.index,n.attributes={...t.geometry.attributes},n.morphAttributes=t.geometry.morphAttributes,n.morphTargetsRelative=!0;let r=sp(n);r&&n.setAttribute(`hasMorph`,r),n.setAttribute(`batchTint`,new S(new Float32Array(3*e),3));let i=t.material.clone();i.color.setHex(0xffffff),this.setTranslation.push(rp(t.material,i,this.poses.map,this.instances.map,c,ip(n),t.morphTargetInfluences?.length??0,void 0,!!r,ap(n),this.packed));let a=new G(n,i);a.frustumCulled=!1,a.bind(t.skeleton,t.bindMatrix),a.receiveShadow=t.receiveShadow,this.compact&&e>=64&&!this.group.children.length&&(a.onAfterRender=e=>{this.submitEarly&&(this.submitEarly=!1,e.getContext().flush())}),this.group.add(a),this.transforms.attach(n),this.meshes.push(a),c+=t.morphTargetInfluences?.length??0}}prepare(e,t,n=!1,r){let i=e.map(e=>this.packed?rm(e.spec)+`@`+e.root.matrixWorld.elements.join(`,`):rm(e.spec)),a=new Set(i),o=this.rows,s=this.instances.data.length/e.length,c=this.poses.data.length/this.capacity,l=this.compact&&e[0].parts[0].bindMatrix.equals(em);if(n){for(let t=0;t<e.length;t++)if(!o.has(i[t])&&(e[t].root.updateMatrixWorld(!0),!om(e[t].parts)))return!1}let u=new Set;for(let t=0;t<e.length;t++){let{parts:r}=e[t],d=r[0],f=d.skeleton,p=i[t],m=o.get(p),h=m!==void 0,g=this.instances.data,_=t*s;if(n&&m!==void 0){let{x:n,y:i,z:a}=e[t].root.position,o=this.placements[m].place(n,i,a,g,_+20);d.matrixWorld.copy(o),d.bindMatrixInverse.copy(o).invert();for(let e of this.alpha)r[e].matrixWorld.copy(o),r[e].bindMatrixInverse.copy(d.bindMatrixInverse)}if(m===void 0){f.update();let n=f.boneMatrices;if((m=o.size)===this.capacity){for(let[e,t]of o)if(!a.has(e)){m=t,o.delete(e);break}}o.set(p,m),u.add(m),this.compact&&!this.packed&&(this.placements[m]=new _p(e[t].root,d));let i=this.poses.data,s=m*c;if(this.packed)s=up(i,s,n,this.bones);else for(let e=0;e<this.bones;e++)for(let t=0;t<12;t++)i[s++]=n[e*16+t];for(let e of r)e.morphTargetInfluences&&(i.set(e.morphTargetInfluences,s),s+=e.morphTargetInfluences.length)}if(l=l&&op(d.matrixWorld)&&op(d.bindMatrixInverse)&&d.bindMatrix.equals(em),d.matrixWorld.toArray(g,_),g[_+16]=m,!(n&&h)){if(!this.packed)for(let e=0;e<this.bones;e++){let t=_+20+4*e;if(h){cp(g,t,f.bones[e].matrixWorld,f.boneInverses[e]);continue}let n=f.boneMatrices;g[t]=n[e*16+12],g[t+1]=n[e*16+13],g[t+2]=n[e*16+14]}for(let e=0;e<r.length;e++){let n=this.meshes[e];if(!n)continue;t===0&&(n.receiveShadow=r[e].receiveShadow);let i=n.geometry.getAttribute(`batchTint`),a=r[e].material.color;(i.getX(t)!==Math.fround(a.r)||i.getY(t)!==Math.fround(a.g)||i.getZ(t)!==Math.fround(a.b))&&(i.setXYZ(t,a.r,a.g,a.b),i.needsUpdate=!0)}}}for(let n=0;n<e.length;n++){let r=e[n].parts[0],i=this.instances.data[n*s+16];if(tm.multiplyMatrices(t.matrixWorldInverse,r.matrixWorld),l){this.transforms.shift(n,r.bindMatrixInverse,tm,i);for(let e=0;e<3;e++)this.instances.data[n*s+17+e]=tm.elements[12+e]}else this.transforms.set(n,r.bindMatrixInverse,tm,nm.getNormalMatrix(tm),i)}for(let e of this.setTranslation)e(l);if(u.size){let e=this.poses.map;if(e.version)for(let t of u)e.addLayerUpdate(Math.floor(t/this.layerHeight));e.needsUpdate=!0}return this.ordered=n&&l&&this.count>=64,this.shapes.update(this,r),this.submitEarly=n,this.transforms.commit(l),this.packed&&l&&!this.alpha.length||(this.instances.map.needsUpdate=!0),!0}hideSources(e,t){for(let[n,{parts:r}]of e.entries())for(let e=0;e<r.length;e++){let i=r[e];if(i.material.transparent){let r=i.material,a=this.transparent.get(i);a||(a=r.clone(),rp(r,a,this.poses.map,this.instances.map,this.offsets[e],ip(i.geometry),i.morphTargetInfluences?.length??0,n,!1,!1,this.packed),this.transparent.set(i,a)),a.color.copy(r.color),i.material=a,t.push(()=>{i.material=r})}else{i.boundingSphere===null&&i.computeBoundingSphere();let e=i.layers.mask;i.layers.mask=0,t.push(()=>{i.layers.mask=e})}}}submitAlpha(e,t,n){let r=e[0].parts[0].skeleton;for(let{parts:i}of e)for(let e of this.alpha){let a=i[e],o=a.material,s=a.skeleton;a.material=this.transparent.get(a),a.skeleton=r,t.push(a),n.push(()=>{a.material=o,a.skeleton=s})}}dispose(){this.shapes.dispose();for(let e of this.layers.values())e.dispose();this.layers.clear();for(let e of this.transparent.values())e.dispose();this.transparent.clear(),this.group.removeFromParent();for(let e of this.meshes)e&&(e.geometry.dispose(),e.material.dispose());this.poses.map.dispose(),this.instances.map.dispose()}};function om(e){if(!e.length||e[0].skeleton.bones.length>256||e[0].skeleton.bones.some(e=>!e)||e.some(e=>e.morphTargetInfluences?.length&&!e.geometry.morphTargetsRelative))return!1;let t=e[0];return e.every(e=>e.skeleton===t.skeleton&&e.bindMatrix.equals(t.bindMatrix)&&e.matrixWorld.equals(t.matrixWorld)&&e.visible&&e.material instanceof V)}var sm=new WeakMap,cm=new an,lm=new WeakMap,um=new WeakMap;function dm(e,t,n){let r=e.render;try{return e.render=function(e,n,i){for(let[e,n]of t)e.layers.mask=n;try{r.call(this,e,n,i)}finally{for(let e of t.keys())e.layers.mask=0}},n()}finally{e.render=r}}function fm(e,t){e.fallbacks[t]=(e.fallbacks[t]??0)+1}var pm=class{scene;#e=new Map;#t=new Map;#n=new WeakMap;constructor(e){this.scene=e,sm.set(e,this)}sync(e){this.#t.clear();let t=new Map(e.map(e=>[e.id,e]));for(let e of this.scene.children){let n=t.get(e.userData.actorId);if(!n||n.attachedTo||n.animatedBounds||n.showSkeleton||n.localPose||n.shader||n.portrait)continue;let r=this.#n.get(e);if(!r){let t=[],n=!0;e.traverse(e=>{e instanceof G?(Object.keys(e.geometry.attributes).length>6&&(n=!1),t.push(e)):`isMesh`in e&&(n=!1)}),this.#n.set(e,r=n?t:[])}if(!r.length)continue;let i=this.#t.get(n.asset)??[];i.push({root:e,spec:n,parts:r}),this.#t.set(n.asset,i)}for(let[e,t]of this.#e){let n=this.#t.get(e);(!n||n.length!==t.count||n.some((e,n)=>e.parts!==t.originals[n]))&&(t.dispose(),this.#e.delete(e))}}compactDraw(e,t,n){if(!this.#t.size||this.scene.overrideMaterial||!this.scene.matrixWorld.equals(cm))return!1;let r=new Set;for(let[e,t]of this.#t){if(!this.#e.get(e)?.ready)return!1;let n=new Set;for(let{root:e,parts:i,spec:a}of t){if(!e.visible||!e.matrixAutoUpdate||a.colors||!a.motion||a.clipOrder||a.clipLayers||a.blend||a.morphs||a.morphOffsets||a.meshMorphs||a.jointOffsets||e.parent!==this.scene||i.some(e=>!e.visible||!(e.material instanceof V)))return!1;let t=e.position.toArray().join(`/`);if(n.has(t))return!1;n.add(t),r.add(e)}}let i=this.scene.children,a=this.scene.matrixWorldAutoUpdate,o=[];try{let a=this.scene.children=i.filter(e=>!r.has(e));e.updateMatrixWorld(),this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1;let s=a.every(e=>e.children.length===0&&!(`material`in e)),c=[];for(let[t,r]of this.#t){let i=this.#e.get(t);if(!i.prepare(r,e,!0,n))return i.ready=!1,!1;a.push(i.group),i.alpha.length&&c.push(i)}if(c.length&&(!s||!hp(c,e,a)))for(let[e,t]of this.#t)this.#e.get(e).submitAlpha(t,a,o);let l=lm.get(this.scene);if(l)for(let e of this.#t.values())l.submissions++,l.instances+=e.length;return t(),!0}finally{this.scene.matrixWorldAutoUpdate=a,this.scene.children=i;for(let e of o)e()}}draw(e,t,n=!1,r,i){if(n&&this.compactDraw(e,t,r))return;let a=lm.get(this.scene);if(a&&!this.#t.size&&fm(a,`unsupported`),!Array.from(this.#t.values()).some(e=>e.length>=2&&e.length<=1024&&e.every(e=>e.parts.every(e=>e.material instanceof V))&&new Set(e.map(e=>e.root.position.toArray().join(`/`))).size===e.length)){if(a)for(let e of this.#t.values())fm(a,e.length<2||e.length>1024?`count`:e.some(e=>e.parts.some(e=>!(e.material instanceof V)))?`materialOrRig`:`coincident`);return t()}let o=[],s=[],c=i?new Map:void 0,l=this.scene.matrixWorldAutoUpdate;try{e.updateMatrixWorld(),this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1;for(let[t,n]of this.#t){if(n.length<2||n.length>1024){a&&fm(a,`count`);continue}if(!n.every(e=>e.root.visible&&om(e.parts)&&e.parts.every((e,t)=>e.receiveShadow===n[0].parts[t].receiveShadow))){a&&fm(a,`materialOrRig`);continue}if(new Set(n.map(e=>e.root.position.toArray().join(`/`))).size!==n.length){a&&fm(a,`coincident`);continue}let r=this.#e.get(t);if(r||this.#e.set(t,r=new am(n.length,n)),r.ready=!1,r.prepare(n,e),c)for(let{parts:e}of n)for(let t of e)t.material.transparent||c.set(t,t.layers.mask);r.hideSources(n,o),r.ready=r.compact&&!r.packed&&n.every(({spec:e})=>!e.colors&&e.motion&&!e.morphs&&!e.morphOffsets&&!e.meshMorphs&&!e.clipLayers&&!e.clipOrder&&!e.jointOffsets&&!e.blend),this.scene.add(r.group),s.push(r.group),a&&(a.submissions++,a.instances+=n.length)}return i&&c?.size?dm(i,c,t):t()}finally{this.scene.matrixWorldAutoUpdate=l;for(let e of o)e();for(let e of s)e.removeFromParent()}}dispose(){for(let e of this.#e.values())e.dispose();this.#e.clear(),this.#t.clear()}};function mm(e,t,n,r,i=!1){let a=n.shadowMap,o=a.enabled&&(a.autoUpdate||a.needsUpdate),s=um.get(e),c=s!==`jitter`&&(!o||s===`shadows`)&&sm.get(e);if(!c){let t=lm.get(e);return t&&fm(t,sm.has(e)?s??`shadows`:`disabled`),function(e,t){let n=cf.get(e);n?n.draw(t):t()}(e,r)}if(o)return c.draw(t,r,!1,n,a);if(!i||!n.info.autoReset)return c.draw(t,r,i,n);n.info.reset(),n.info.autoReset=!1;try{return c.draw(t,r,i,n)}finally{n.info.autoReset=!0}}function hm(e,t){return e.set(t>>16,t>>8&255,t&255).divideScalar(255)}var gm=class{#e;#t;#n=new ln;#r=new ge;#i={frame:{value:null},lights:{value:null},count:{value:0},size:{value:new x},ambient:{value:new Y},tint:{value:new Y},darkness:{value:0},glow:{value:0},vignette:{value:0},linearTarget:{value:!1}};#a=new pe(new f(2,2),new L({uniforms:this.#i,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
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
}`}));constructor(){this.#a.frustumCulled=!1,this.#n.add(this.#a)}draw(e,t){let r=t.effects,i=this.#i,a=e.getRenderTarget();if(!a&&e.getContext().getContextAttributes()?.alpha===!1)throw Error(`Screen effects require an RGBA WebGL2 context`);let{width:o,height:s}=a??e.domElement;this.#e&&this.#e.image.width===o&&this.#e.image.height===s||(this.#e?.dispose(),this.#e=new U(o,s));let c=r.lights??[];if(c.length>e.capabilities.maxTextureSize)throw RangeError(`Too many lights`);if(!this.#t||this.#t.image.height<c.length){this.#t?.dispose();let e=Math.max(1,c.length);this.#t=new le(new Float32Array(e*8),2,e,w,n),this.#t.needsUpdate=!0}let l=this.#t.image.data;c.forEach(({x:e,y:t,radius:n,intensity:r,color:i},a)=>{l.set([e,t,n,r,(i>>16)/255,(i>>8&255)/255,(i&255)/255,1],8*a)}),c.length&&(this.#t.needsUpdate=!0),i.linearTarget.value=!!a,i.frame.value=this.#e,i.lights.value=this.#t,i.count.value=c.length,i.size.value.set(t.width,t.height),hm(i.ambient.value,r.ambient??329748),hm(i.tint.value,r.tint??0xffffff),i.darkness.value=r.darkness??0,i.glow.value=r.glow??0,i.vignette.value=r.vignette??0,e.state.activeTexture(e.getContext().TEXTURE0),e.copyFramebufferToTexture(this.#e);let u=e.autoClear;e.autoClear=!1;try{e.render(this.#n,this.#r)}finally{e.autoClear=u}}dispose(){this.#e?.dispose(),this.#t?.dispose(),this.#a.geometry.dispose(),this.#a.material.dispose()}},_m=Array.from({length:8},(e,t)=>t),eh=`
uniform sampler2D maskImages[8];
uniform vec4 maskBounds[8];
uniform vec3 maskModes[8];
uniform int maskCount;
`,th=_m.map(e=>`
if(maskCount>${e}){
vec4 rect=maskBounds[${e}];
vec3 mode=maskModes[${e}];
vec2 p=(point-rect.xy)/rect.zw;
bool inside=all(greaterThanEqual(p,vec2(0.)))&&all(lessThan(p,vec2(1.)));
if(mode.y>0.)inside=inside&&distance(p,vec2(.5))<=.5;
float alpha=inside?1.:0.;
if(mode.x>0.)alpha*=textureLod(maskImages[${e}],p,0.).a;
diffuseColor.a*=mode.z>0.?1.-alpha:alpha;
}
`).join(``),nh=class{uniforms={maskCount:{value:0},maskBounds:{value:new Float32Array(32)},maskModes:{value:new Float32Array(24)},maskImages:{value:_m.map(()=>null)}};set(e,t){let{maskCount:n,maskBounds:r,maskModes:i,maskImages:a}=this.uniforms;n.value=e.length,a.value.fill(null);for(let n=0;n<e.length;n++){let o=e[n];r.value.set([o.x,o.y,o.width,o.height],4*n),i.value.set([Number(!!o.image),Number(o.shape===`ellipse`),Number(!!o.inverted)],3*n),o.image&&(a.value[n]=t(o))}}};function rh(e,t,n,r,i){let{lineHeight:a,align:o=`left`,wrap:s=!0,overflow:c=`clip`}=r;if(![t,n,a].every(e=>Number.isFinite(e)&&e>0)||![`left`,`center`,`right`].includes(o)||![`clip`,`ellipsis`].includes(c))throw RangeError(`Invalid text layout`);let l=Math.floor(n/a),u=[],d=!1,f=!1,p;function m(e){return p??=new Intl.Segmenter(void 0,{granularity:`grapheme`}),Array.from(p.segment(e),e=>e.segment)}function h(e){if(i(e)<=t||(d=!0,c===`clip`))return e;let n=m(e),r=0,a=n.length;for(;r<a;){let e=Math.ceil((r+a)/2);i(n.slice(0,e).join(``)+`…`)<=t?r=e:a=e-1}return i(`…`)<=t?n.slice(0,r).join(``)+`…`:``}for(let n of e.split(/\r?\n/)){if(u.length>=l){f=!0;break}if(!s){u.push(h(n));continue}let e=``;for(let r of n.split(/\s+/)){if(!r)continue;let n=e?e+` `+r:r;if(i(n)<=t)e=n;else{if(e&&=(u.push(e),``),u.length>=l){f=!0;break}if(i(r)<=t)e=r;else{for(let n of m(r)){if(e&&i(e+n)>t&&(u.push(h(e)),e=``,u.length>=l)){f=!0;break}e+=n}if(u.length>=l)break}}}u.length<l&&u.push(h(e))}if(f&&c===`ellipsis`&&u.length){let e=u.length-1;u[e].endsWith(`…`)||(u[e]=h(u[e]+`…`))}return{truncated:d||f,height:u.length*a,lines:u.map((e,n)=>{let r=i(e);return{text:e,width:r,x:o===`right`?t-r:o===`center`?(t-r)/2:0,y:(n+.5)*a}})}}function ih(e,t,n,r,i){if(e.fillStyle=`#fff`,e.textBaseline=`middle`,!i){e.fillText(t,0,r/2,n);return}let a=rh(t,n,r,i,t=>e.measureText(t).width);if(i.shadow){let{color:t,blur:n,x:r,y:a}=i.shadow;if(![n,r,a].every(Number.isFinite)||n<0)throw RangeError(`Invalid text shadow`);e.shadowColor=t,e.shadowBlur=n,e.shadowOffsetX=r,e.shadowOffsetY=a}if(i.outline){if(!(Number.isFinite(i.outline.width)&&i.outline.width>0))throw RangeError(`Invalid text outline`);e.strokeStyle=i.outline.color,e.lineWidth=i.outline.width*2,e.lineJoin=`round`;for(let t of a.lines)e.strokeText(t.text,t.x,t.y);e.shadowColor=`transparent`}for(let t of a.lines)e.fillText(t.text,t.x,t.y)}function Q(e,t){if(!e)throw RangeError(`Invalid 3D `+t)}function ah(e){Q(e.length===3&&e.every(Number.isFinite),`vector`)}function oh(e){Q(Number.isInteger(e)&&e>=0&&e<=0xffffff,`color`)}function sh(e){return`displayWidth`in e?e.displayWidth:`naturalWidth`in e?e.naturalWidth:e.width}function ch(e){return`displayHeight`in e?e.displayHeight:`naturalHeight`in e?e.naturalHeight:e.height}function lh(e,t){Q([e.width,e.height].every(e=>Number.isFinite(e)&&e>0&&e<=t),`screen dimensions`);let n=e.effects;if(n){for(let e of[n.darkness,n.vignette,n.glow])e!==void 0&&Q(Number.isFinite(e)&&e>=0&&e<=1,`effect strength`);oh(n.ambient??0),oh(n.tint??0xffffff);for(let e of n.lights??[])Q([e.x,e.y,e.radius,e.intensity].every(Number.isFinite)&&e.radius>0&&e.intensity>=0&&e.intensity<=1,`point light`),oh(e.color)}for(let n of e.items){if(n.masks!==void 0){Q(Array.isArray(n.masks)&&n.masks.length<=8,`mask stack`);for(let e of n.masks){Q(!!e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.width)&&e.width>0&&Number.isFinite(e.height)&&e.height>0,`mask bounds`),Q(e.shape===void 0||e.shape===`rectangle`||e.shape===`ellipse`,`mask shape`);for(let t of[e.inverted,e.smoothing,e.dynamic])Q(t===void 0||typeof t==`boolean`,`mask flag`);if(e.image!==void 0){Q(!!e.image&&typeof e.image==`object`,`mask image`);let n=sh(e.image),r=ch(e.image);Q(Number.isInteger(n)&&Number.isInteger(r)&&n>0&&r>0&&n<=t&&r<=t,`mask dimensions`)}}}if(n.circle&&Q(n.circle.length===4&&n.circle.every(Number.isFinite),`circle`),n.polygon){Q(n.polygon.length===8,`polygon`);for(let e=0;e<8;e++)Q(Number.isFinite(n.polygon[e]),`polygon`)}n.transform&&Q(n.transform.length===6&&n.transform.every(Number.isFinite),`transform`),n.blend!==void 0&&Q(n.blend===`normal`||n.blend===`additive`||n.blend===`multiply`,`blend`),Q(Number.isFinite(n.x)&&Number.isFinite(n.y)&&Number.isFinite(n.width)&&Number.isFinite(n.height)&&n.width>=0&&n.height>=0,`screen bounds`),oh(n.color??0xffffff);let e=n.opacity??1;if(Q(Number.isFinite(e)&&e>=0&&e<=1,`opacity`),Q(!(n.image&&n.text!==void 0),`ambiguous sprite`),n.image&&`displayWidth`in n.image&&Q(n.image.displayWidth>0&&n.image.displayHeight>0,`closed video frame`),n.text!==void 0&&Q(typeof n.text==`string`&&n.width<=t&&n.height<=t,`text`),n.clip&&Q(n.clip.length===4&&n.clip.every(Number.isFinite)&&n.clip[2]>=0&&n.clip[3]>=0,`clip`),n.crop){let[e,t,r,i]=n.crop;Q(!!n.image&&n.crop.every(Number.isFinite)&&e>=0&&t>=0&&r>0&&i>0&&e+r<=sh(n.image)&&t+i<=ch(n.image),`atlas crop`)}}}function uh(e,t=1/0){let n=e.camera;ah(n.position),ah(n.target),Q(n.position.some((e,t)=>e!==n.target[t]),`camera direction`);let r=n.near??.05,i=n.far??500;Q(r>0&&i>r&&Number.isFinite(i),`clip range`),Q(n.kind===`perspective`?n.fov>0&&n.fov<Math.PI:n.kind===`orthographic`&&n.height>0&&Number.isFinite(n.height),`projection`);let a=e.reflectionProbes??(e.reflectionProbe===void 0?[]:[e.reflectionProbe]);Q(Array.isArray(a)&&a.length<=4&&!(e.reflectionProbe&&e.reflectionProbes),`reflection probe count`);let o=new Set;for(let n of a){if(e.reflectionProbes&&Q(Array.isArray(n?.receivers)&&!!n.receivers.length,`local probe receivers`),n?.receivers){Q(Array.isArray(n.receivers),`probe receivers`);for(let t of n.receivers)Q(!o.has(t)&&e.nodes.some(e=>e.id===t&&e.shape!==`group`),`probe receiver`),o.add(t)}if(Q(n?.blur===void 0||typeof n.blur==`boolean`,`probe blur`),Q(!!n&&Array.isArray(n.position),`reflection probe`),ah(n.position),Q(n.refresh===void 0||typeof n.refresh==`boolean`,`reflection refresh`),n.contributors!==void 0){let t=n.contributors;Q(!!t&&typeof t==`object`&&!Array.isArray(t),`probe contributors`);let{actors:r,liveGroups:i,instances:a}=t;if(t.nodes&&Q(Array.isArray(t.nodes)&&t.nodes.every(e=>typeof e==`string`&&!!e),`probe nodes`),a!==void 0){let t=e.liveGroups??(e.live?[e.live]:[]);Q(Array.isArray(a)&&new Set(a.map(e=>e.group)).size===a.length,`probe instance groups`);for(let{group:e,indices:n}of a){let r=t[e]?.instances?.length;Q(Number.isSafeInteger(e)&&r!==void 0&&!i?.includes(e)&&Array.isArray(n)&&new Set(n).size===n.length&&n.every(e=>Number.isSafeInteger(e)&&e>=0&&e<r),`probe instances`)}}r!==void 0&&Q(Array.isArray(r)&&r.every(e=>typeof e==`string`&&e.length>0)&&new Set(r).size===r.length,`probe actors`),i!==void 0&&Q(Array.isArray(i)&&i.every(e=>Number.isSafeInteger(e)&&e>=0)&&new Set(i).size===i.length,`probe live groups`)}let r=n.size??64,i=n.intensity??.35;Q([32,64,128,256].includes(r)&&r<=t,`reflection resolution`),Q(Number.isFinite(i)&&i>=0,`reflection intensity`),n.surfaces!==void 0&&Q(Array.isArray(n.surfaces)&&n.surfaces.every(e=>[`eye`,`skin`,`hair`,`oral`,`fabric`,`standard`].includes(e)),`reflection surfaces`)}oh(e.background??0);let s=e.ambient??1;if(Q(Number.isFinite(s)&&s>=0,`ambient`),e.sun){Q([256,512,1024,2048].includes(e.sun.shadowSize??1024),`shadow size`);let t=e.sun.shadowFocus;t!==void 0&&(Q(!!t&&Array.isArray(t.center)&&Number.isFinite(t.size)&&t.size>0&&Number.isFinite(t.casterReach??0)&&(t.casterReach??0)>=0&&Number.isFinite(t.normalBias??0)&&(t.normalBias??0)>=0&&Number.isFinite(t.bias??0)&&Math.abs(t.bias??0)<=1,`shadow focus`),ah(t.center)),ah(e.sun.position),Q(e.sun.position.some(e=>e!==0)&&e.sun.intensity>=0&&Number.isFinite(e.sun.intensity),`sun`)}for(let t of e.actors??[])t.position&&ah(t.position),t.rotation&&ah(t.rotation),t.scale!==void 0&&Q(Number.isFinite(t.scale)&&t.scale>0,`actor scale`);Q(!(e.live&&e.liveGroups),`ambiguous live groups`);let c=new Map;for(let t of e.nodes){Q(!!t.id&&!c.has(t.id),`node ID`),Q([`group`,`box`,`sphere`].includes(t.shape),`shape`),c.set(t.id,t),t.position&&ah(t.position),t.rotation&&ah(t.rotation),t.scale&&(ah(t.scale),Q(t.scale.every(e=>e>0),`scale`)),oh(t.color??0xffffff),t.emissive!==void 0&&Q(Number.isInteger(t.emissive)&&t.emissive>=0&&t.emissive<=0xffffff,`emissive`);for(let e of[t.roughness??1,t.metalness??0])Q(e>=0&&e<=1,`material`)}let l=new Set;for(let n of e.screens??[])Q(c.get(n.node)?.shape===`box`&&!l.has(n.node),`screen node`),l.add(n.node),lh(n,t),Q(Number.isInteger(n.width)&&Number.isInteger(n.height),`texture dimensions`);for(let n of e.overlays??[])lh(n,t);let u=new Set;for(let t of e.nodes){let e=new Set,n=t;for(;n&&!u.has(n.id)&&(Q(!e.has(n.id),`parent cycle`),e.add(n.id),n.parent!==void 0);)n=c.get(n.parent),Q(!!n,`missing parent`);for(let t of e)u.add(t)}}var dh=class extends Error{assetId;constructor(e,t,n){super(`GLB `+e+`: `+t,{cause:n}),this.assetId=e,this.name=`AssetError`}};function fh(e,t,n){let{render:r,memory:i}=e.info;return{status:t,draws:n?`drawCalls`in r?Number(r.drawCalls):r.calls:0,triangles:n?r.triangles:0,textures:i.textures,geometries:i.geometries}}var ph=new WeakMap,mh=new WeakMap,hh=new WeakMap;function gh(e,t,n,r=!1){let i=(i=n,a=t)=>f_(a,()=>mm(a,i,e,()=>e.render(a,i),r&&!e.present));e.present?e.present(t,n,i):(i(),hh.get(e)?.(n))}var _h=class{mesh=new pe(new rn,new B({transparent:!0,vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2,forceSinglePass:!0}));#e=0;#t=0;#n=new J;#r;constructor(){this.mesh.frustumCulled=!1,this.mesh.material.onBeforeCompile=e=>{e.vertexShader=`attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
mask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;`),this.#r&&Object.assign(e.uniforms,this.#r.uniforms);let t=!!e.defines?.SCREEN_MASKS;e.fragmentShader=(t?eh:``)+`flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;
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
${t?th:``}
#include <opaque_fragment>
`)}}blend;begin(e,t,n,r,i){this.blend=n,this.#t=0,this.mesh.renderOrder=t;let a=this.mesh.material;!!a.map!=!!e&&(a.needsUpdate=!0),a.defines??={},r?.length?(this.#r??=new nh,this.#r.set(r,i),a.defines.SCREEN_MASKS||(a.defines.SCREEN_MASKS=1,a.needsUpdate=!0)):a.defines.SCREEN_MASKS&&(delete a.defines.SCREEN_MASKS,this.#r.uniforms.maskImages.value.fill(null),a.needsUpdate=!0);let o=e?.colorSpace===``;o!==!!a.defines.CANVAS_UPLOAD&&(o?a.defines.CANVAS_UPLOAD=1:delete a.defines.CANVAS_UPLOAD,a.needsUpdate=!0),a.map=e,a.blending=n===`multiply`?5:n===`additive`?2:1,a.blendSrc=208,a.blendDst=205,a.blendSrcAlpha=201,a.premultipliedAlpha!==(n===`multiply`)&&(a.premultipliedAlpha=n===`multiply`,a.needsUpdate=!0)}append(e){let{x:t,y:n,width:r,height:i,clip:a,crop:o,image:s}=e,c=a?Math.max(t,a[0]):t,l=a?Math.max(n,a[1]):n,u=a?Math.min(t+r,a[0]+a[2]):t+r,d=a?Math.min(n+i,a[1]+a[3]):n+i;if(c>=u||l>=d)return;this.#t===this.#e&&this.#i();let{position:f,uv:p,color:m}=this.mesh.geometry.attributes,h=this.#t++*4;f.setXYZ(h,c,l,0),f.setXYZ(h+1,c,d,0),f.setXYZ(h+2,u,d,0),f.setXYZ(h+3,u,l,0);let{coverage:g,clipA:_,clipB:v}=this.mesh.geometry.attributes,y=e.polygon;for(let t=h;t<h+4;t++){y?(_.setXYZW(t,y[0],y[1],y[2],y[3]),v.setXYZW(t,y[4],y[5],y[6],y[7])):(_.setXYZW(t,0,0,0,0),v.setXYZW(t,0,0,0,0));let n=e.circle;n?g.setXYZW(t,f.getX(t)-n[0],f.getY(t)-n[1],n[2],n[3]):g.setXYZW(t,0,0,0,0)}if(e.transform){let t=e.transform,n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5];for(let e=h;e<h+4;e++){let t=f.getX(e),c=f.getY(e);f.setXY(e,n*t+i*c+o,r*t+a*c+s)}}let b=s?sh(s):1,x=s?ch(s):1,S=o?.[0]??0,C=o?.[1]??0,w=o?.[2]??b,T=o?.[3]??x,E=(S+(c-t)/r*w)/b,D=(S+(u-t)/r*w)/b,O=(C+(l-n)/i*T)/x,k=(C+(d-n)/i*T)/x;p.setXY(h,E,O),p.setXY(h+1,E,k),p.setXY(h+2,D,k),p.setXY(h+3,D,O),this.#n.setHex(e.color??0xffffff);for(let t=h;t<h+4;t++)m.setXYZW(t,this.#n.r,this.#n.g,this.#n.b,e.opacity??1)}#i(){this.#e=Math.max(2,this.#e*2);let e=new rn,t=this.mesh.geometry;for(let[n,r]of[[`position`,3],[`color`,4],[`coverage`,4],[`clipA`,4],[`clipB`,4],[`uv`,2]]){let i=new Float32Array(4*r*this.#e);t.attributes[n]&&i.set(t.attributes[n].array),e.setAttribute(n,new K(i,r).setUsage(I))}let n=new Uint32Array(6*this.#e);for(let e=0;e<this.#e;e++){let t=4*e;n.set([t,t+1,t+2,t,t+2,t+3],6*e)}e.setIndex(new K(n,1)),this.mesh.geometry=e,t.dispose()}finish(){let e=this.mesh.geometry;this.mesh.visible=this.#t>0,e.setDrawRange(0,6*this.#t);let{position:t,color:n,coverage:r,uv:i,clipA:a,clipB:o}=e.attributes;a.needsUpdate=o.needsUpdate=!0,t.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}},eg=class{renderer;#e=new ln;#t=new c(0,1,0,1,0,2);#n=[];#r=new WeakMap;#i=new Map;#a=new Set;#o=new Map;#s=new Map;#c=new et;#l;#u=0;#d;constructor(e){this.renderer=e,this.#t.position.z=1}#f=t=>{if(!t.image&&t.text===void 0)return null;let n=t.image??JSON.stringify([t.text,t.font,t.width,t.height,t.smoothing,t.textStyle]);t.image&&t.smoothing&&(n=this.#r.get(t.image)??{},this.#r.set(t.image,n));let r=!this.#a.has(n);this.#a.add(n);let i=this.#i.get(n);if(i){if(t.dynamic&&t.image&&r){let e=t.image;(i.userData.width!==sh(e)||i.userData.height!==ch(e))&&i.dispose(),i.needsUpdate=!0}return t.image&&(i.userData.width=sh(t.image),i.userData.height=ch(t.image)),i}let a=t.image;if(!a){let e=this.renderer.domElement.ownerDocument.createElement(`canvas`);e.width=Math.ceil(t.width),e.height=Math.ceil(t.height);let n=e.getContext(`2d`);if(!n)throw Error(`Cannot rasterize text`);n.font=t.font??`16px sans-serif`,ih(n,t.text,e.width,e.height,t.textStyle),a=e}let o=new E(a);return o.userData.width=sh(a),o.userData.height=ch(a),o.flipY=!1,o.premultiplyAlpha=!!t.dynamic&&!t.smoothing,o.colorSpace=o.premultiplyAlpha?``:te,o.generateMipmaps=!1,o.magFilter=o.minFilter=t.smoothing?e:sn,o.needsUpdate=!0,this.#i.set(n,o),o};#p;compose(e,t,n,r){let i=this.renderer,a=Array.isArray(r)?r:[r];for(let e of a)lh(e,i.capabilities.maxTextureSize);let o=i.getContext();if(e!==o.drawingBufferWidth||t!==o.drawingBufferHeight||n.length!==e*t*4)throw RangeError(`Exposure target resized`);let s=new Uint8Array(n.buffer,n.byteOffset,n.byteLength);!this.#p||this.#p.image.width!==e||this.#p.image.height!==t?(this.#p?.dispose(),this.#p=new le(s,e,t),this.#p.colorSpace=te):this.#p.image.data=s,this.#p.needsUpdate=!0;let c=i.autoClear,l=i.getClearColor(new J),u=i.getClearAlpha();try{i.autoClear=!1,i.setClearColor(0,0),i.clear(),this.#m({width:e,height:t,items:[{x:0,y:0,width:e,height:t}]},this.#p);for(let e of a)e.capture!==!1&&this.#m(e)}finally{i.autoClear=c,i.setClearColor(l,u),this.#g()}}#m(e,t,n=!1){let r=this.#u,i,a;for(let n of e.items){if(!n.width||!n.height||n.opacity===0)continue;let e=t??this.#f(n);i&&i.mesh.material.map===e&&i.blend===(n.blend??`normal`)&&a===n.masks||(i=this.#n[this.#u]??=new _h,a=n.masks,i.begin(e,this.#u++,n.blend??`normal`,a,this.#f),this.#e.add(i.mesh)),i.append(n)}for(let e=r;e<this.#u;e++)this.#n[e].finish();this.#t.right=e.width,this.#t.top=n?e.height:0,this.#t.bottom=n?0:e.height,this.#t.updateProjectionMatrix();try{this.renderer.render(this.#e,this.#t)}finally{this.#e.clear()}e.effects&&(this.#d??=new gm).draw(this.renderer,e)}pick(e,t,n){if(!this.#l||!this.#s.size||!(e>=0&&e<=1&&t>=0&&t<=1))return null;this.#c.setFromCamera(new x(2*e-1,1-2*t),this.#l);let r=this.#c.intersectObjects(n.children,!0).find(e=>e.object instanceof pe&&e.object.visible);if(!r?.uv)return null;let i=this.#s.get(r.object);if(!i)return null;let a=this.#o.get(i);return{node:i,x:r.uv.x*a.width,y:(1-r.uv.y)*a.height}}#h(e,t){let n=this.#o.get(e.node);n||(n=new N(e.width,e.height,{depthBuffer:!1,magFilter:sn,minFilter:sn}),this.#o.set(e.node,n)),n.setSize(e.width,e.height),this.#s.set(t,e.node),this.renderer.setRenderTarget(n),this.#m(e,void 0,`isWebGPURenderer`in this.renderer),this.renderer.setRenderTarget(null);let r=t.material;r.emissiveMap||(r.needsUpdate=!0),r.emissiveMap=n.texture,r.emissive.setHex(0xffffff),r.color.setHex(0)}render(e,t,n,r,i,a){this.#s.clear(),this.#l=t;let o=this.renderer;if(!a&&!n.overlays?.length&&!n.screens?.length){this.dispose(),gh(o,e,t,!i&&!n.actors?.some(e=>e.attachedTo));return}let s=o.autoClear,c=o.info.autoReset;o.info.autoReset=!1,c&&o.info.reset();try{let s=new Set;for(let e of n.screens??[])s.add(e.node),this.#h(e,r(e.node));for(let[e,t]of this.#o)s.has(e)||(t.dispose(),this.#o.delete(e));a&&f_(e,()=>a.capture(o,e)),gh(o,e,t),o.autoClear=!1,n.overlays?.length&&o.clearDepth();for(let e of n.overlays??[])i&&e.capture===!1||this.#m(e)}finally{o.setRenderTarget(null),o.autoClear=s,o.info.autoReset=c,this.#g()}}#g(){for(;this.#n.length>this.#u;)this.#n.pop().dispose();this.#u=0;for(let[e,t]of this.#i)this.#a.has(e)||(t.dispose(),this.#i.delete(e));this.#a.clear()}dispose(){this.#u=0,this.#a.clear(),this.#g();for(let e of this.#o.values())e.dispose();this.#o.clear(),this.#s.clear(),this.#p?.dispose(),this.#p=void 0,this.#d?.dispose(),this.#d=void 0,this.#l=void 0}},tg=[0,0,0],ng=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],rg=e=>Math.hypot(...e),ig=(e,t,n)=>Math.max(t,Math.min(n,e));function ag(e){if(e.length!==3||!e.every(Number.isFinite))throw RangeError(`Invalid physics vector`);return[e[0],e[1],e[2]]}function og(e,t){if(typeof e==`number`)return()=>e;if(typeof e==`string`)return t=>t[e];if(`parameter`in e)return()=>t[e.parameter];if(`texture`in e)throw RangeError(`Geometry deformation requires numeric or attribute inputs`);let n=og(e[1],t);if(e.length===2)switch(e[0]){case`abs`:return e=>Math.abs(n(e));case`sin`:return e=>Math.sin(n(e));case`cos`:return e=>Math.cos(n(e));case`saturate`:return e=>Math.min(1,Math.max(0,n(e)))}let r=og(e[2],t);switch(e[0]){case`+`:return e=>n(e)+r(e);case`-`:return e=>n(e)-r(e);case`*`:return e=>n(e)*r(e);case`min`:return e=>Math.min(n(e),r(e));case`max`:return e=>Math.max(n(e),r(e))}}var sg=new WeakMap;function cg(e,t){let n=sg.get(e);if(!t?.offset){n&&(e.geometry=n.source,n.shape.dispose(),sg.delete(e));return}let{source:r,shape:i}=n??{source:e.geometry,shape:e.geometry.clone()},[a,o,s]=t.offset.map(e=>og(e,t.parameters)),{position:c,uv:l}=r.attributes,u=i.attributes.position,d={x:0,y:0,z:0,u:0,v:0};for(let e=0;e<c.count;e++)d.x=c.getX(e),d.y=c.getY(e),d.z=c.getZ(e),d.u=l?.getX(e)??0,d.v=l?.getY(e)??0,u.setXYZ(e,d.x+a(d),d.y+o(d),d.z+s(d));u.needsUpdate=!0,i.computeVertexNormals(),i.computeBoundingSphere(),i.computeBoundingBox(),e.geometry=i,sg.set(e,{source:r,shape:i}),e instanceof G&&(e.computeBoundingBox(),e.computeBoundingSphere())}function lg(e,t,n){let{min:r,max:i,dimensions:a,values:o,regions:s}=e,c=a[0]*a[1]*a[2];if(o.length!==c*3||s&&s.length!==c||a.some((e,t)=>!Number.isSafeInteger(e)||e<2||!(i[t]>r[t])))throw RangeError(`Invalid vector grid`);let l=ag(t).map((e,t)=>ig((e-r[t])/(i[t]-r[t]),0,1)*(a[t]-1)),[u,d,f]=l.map(Math.floor),[p,m,h]=l.map((e,t)=>e-[u,d,f][t]);s&&n===void 0&&(n=s[Math.round(l[0])+a[0]*(Math.round(l[1])+a[1]*Math.round(l[2]))]);let g=0,_=0,v=0,y=0;for(let e=0;e<8;e++){let t=e&1,r=e>>1&1,i=e>>2,c=(t?p:1-p)*(r?m:1-m)*(i?h:1-h);if(!c)continue;let l=u+t+a[0]*(d+r+a[1]*(f+i));s&&n!==s[l]||(y+=c,g+=o[l*3]*c,_+=o[l*3+1]*c,v+=o[l*3+2]*c)}return y?[g/y,_/y,v/y]:[...tg]}function ug(e){let{lights:t=[],blockers:n=[],bounds:r,cloud:i,probes:a}=e,o=e=>Number.isFinite(e)&&e>0,s=e=>Number.isFinite(e)&&e>=0&&e<=1;if(t.length>256||n.length>16)throw RangeError(`Lighting budget exceeded`);for(let e of t){if(ag(e.color).some(e=>e<0)||!o(e.radius))throw RangeError(`Invalid light`);ag(e.position)}if(r){if(!o(r.radius))throw RangeError(`Invalid light bounds`);ag(r.center)}for(let e of n){let t=ag(e.max);if(ag(e.min).some((e,n)=>e>=t[n])||!s(e.transmission??0))throw RangeError(`Invalid light blocker`)}if(i&&(ag(i.center),!o(i.radius)||!s(i.opacity)||Math.abs(rg(ag(i.normal))-1)>1e-6))throw RangeError(`Invalid cloud projection`);a&&lg(a.grid,a.anchor,a.region)}function dg(e,t){let r=new Float32Array(3072),i=new le(r,256,3,w,n),a=()=>{i.dispose(),e.removeEventListener(`dispose`,a)};e.addEventListener(`dispose`,a);let o={lightTable:{value:i},lightCount:{value:0},blockCount:{value:0},cloudSphere:{value:[0,0,0,1]},cloudAxis:{value:[0,1,0,0]},localProbe:{value:[0,0,0]}},s=({lights:e=[],bounds:t,blockers:n=[],probes:a,cloud:s})=>{let c=0;for(let n of e)t&&rg(ng(n.position,t.center))>n.radius+t.radius||(r.set(n.position,c*4),r[c*4+3]=n.radius,r.set(n.color,1024+c*4),c++);for(let e=0;e<n.length;e++){let t=n[e];r.set(t.min,2048+e*8),r[2051+e*8]=t.transmission??0,r.set(t.max,2052+e*8)}o.lightCount.value=c,o.blockCount.value=n.length,o.cloudSphere.value=s?[...s.center,s.radius]:[0,0,0,1],o.cloudAxis.value=s?[...s.normal,s.opacity]:[0,1,0,0],o.localProbe.value=a?lg(a.grid,a.anchor,a.region):[0,0,0],(c||n.length)&&(i.needsUpdate=!0)};return s(t),{uniforms:o,update:s}}var fg=`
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
`,pg=`
vec3 shadowDelta=litWorld-cloudSphere.xyz;
float radial=length(shadowDelta-dot(shadowDelta,cloudAxis.xyz)*cloudAxis.xyz);
float visibility=1.-cloudAxis.w*(1.-smoothstep(0.,cloudSphere.w,radial));
reflectedLight.directDiffuse*=visibility;
reflectedLight.directSpecular*=visibility;
reflectedLight.indirectDiffuse+=localLighting(inverseTransformDirection(normal,viewMatrix))*diffuseColor.rgb;
`,mg=new WeakMap,hg={solid:`1.0`,stripes:`step(0.5, fract(vMavUv.x * F + P))`,checker:`mod(floor(vMavUv.x * F + P) + floor(vMavUv.y * F), 2.0)`,pulse:`(0.5 + 0.5 * sin(P))`};function gg(e){return(e.lighting?`lit:`:``)+e.layers.map(e=>e.op+`-`+(e.pattern??`solid`)).join(`,`)}function _g(e){if(e.lighting&&ug(e.lighting),e.opacity!==void 0&&(!Number.isFinite(e.opacity)||e.opacity<0||e.opacity>1))throw RangeError(`Invalid material opacity`);if(!Array.isArray(e.layers)||e.layers.length>16)throw RangeError(`Expected at most 16 material layers`);if(e.texture&&!mg.has(e.texture))throw Error(`Invalid or disposed material texture`);for(let t of e.layers)if(![`mix`,`multiply`,`add`].includes(t.op)||!Object.hasOwn(hg,t.pattern??`solid`)||!Number.isInteger(t.color)||t.color<0||t.color>0xffffff||!Number.isFinite(t.amount)||t.amount<0||t.amount>1||!Number.isFinite(t.frequency??1)||!Number.isFinite(t.phase??0)||Math.abs(t.frequency??1)>1e5||Math.abs(t.phase??0)>1e8)throw RangeError(`Invalid material operation or parameter`)}function e_(e){return{color:{value:new J(e.color)},amount:{value:e.amount},frequency:{value:e.frequency??1},phase:{value:e.phase??0}}}var t_=new WeakMap;function n_(e,t){let n=t?.enabled===!1?void 0:t,r=n?.texture?mg.get(n.texture)??null:null;e.map!==r&&(e.map=r,e.needsUpdate=!0);let i=t_.get(e),a=n?.opacity??1;if(e.opacity!==a&&(e.opacity=a,e.transparent=a<1,e.depthWrite=!e.transparent,e.needsUpdate=!0),!n?.layers.length&&!n?.lighting){i&&(e.dispose(),t_.delete(e),delete e.onBeforeCompile,delete e.customProgramCacheKey,e.needsUpdate=!0);return}let o=gg(n);if(i?.key===o){n.lighting&&i.lighting?.update(n.lighting),n.layers.forEach((e,t)=>{let n=i.values[t];n.color.value.setHex(e.color),n.amount.value=e.amount,n.frequency.value=e.frequency??1,n.phase.value=e.phase??0});return}i&&e.dispose();let s=n.layers.map(e_),c=n.layers.map((e,t)=>{let n=hg[e.pattern??`solid`].replaceAll(`F`,`mavF`+t).replaceAll(`P`,`mavP`+t);return`diffuseColor.rgb = mix(diffuseColor.rgb, `+(e.op===`mix`?``:e.op===`add`?`diffuseColor.rgb + `:`diffuseColor.rgb * `)+`mavC`+t+`, mavA`+t+` * `+n+`);`}).join(`
`),l=n.lighting?dg(e,n.lighting):void 0;t_.set(e,{key:o,values:s,lighting:l}),e.customProgramCacheKey=()=>`mav-material:`+o,e.onBeforeCompile=e=>{l&&(Object.assign(e.uniforms,l.uniforms),e.vertexShader=`varying vec3 litWorld;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
litWorld=(modelMatrix*vec4(transformed,1.)).xyz;`),e.fragmentShader=fg+e.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
`+pg));let t=s.map((t,n)=>(e.uniforms[`mavC`+n]=t.color,e.uniforms[`mavA`+n]=t.amount,e.uniforms[`mavF`+n]=t.frequency,e.uniforms[`mavP`+n]=t.phase,`uniform vec3 mavC`+n+`; uniform float mavA`+n+`, mavF`+n+`, mavP`+n+`;`)).join(`
`),n=`varying vec2 vMavUv;
`;e.vertexShader=n+e.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
vMavUv=uv;`),e.fragmentShader=n+t+`
`+e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
`+c)},e.needsUpdate=!0}var r_=new Set([`sin`,`cos`,`abs`,`saturate`]),i_=new Set([`+`,`-`,`*`,`min`,`max`]),a_=[`r`,`g`,`b`];function o_(e,t=!1){if(e.deformation!==void 0&&![`shader`,`geometry`].includes(e.deformation))throw RangeError(`Invalid deformation mode`);let n=new Map,r={},i=[],a=e=>{if(typeof e!=`number`||!Number.isFinite(e)||Math.abs(e)>1e6)throw RangeError(`Invalid shader number`);let t=`mavScalar`+i.length;return i.push(`uniform float `+t+`;`),r[t]={value:e},t};for(let[t,r]of Object.entries(e.parameters??{}))n.set(`p`+t,a(r));let o=Object.entries(e.textures??{});if(o.length>4)throw RangeError(`Expected at most four shader textures`);for(let[e,t]of o){let a=mg.get(t);if(!a)throw Error(`Missing or disposed shader texture `+e);let o=`mavInput`+i.length;n.set(`t`+e,o),i.push(`uniform sampler2D `+o+`;`),r[o]={value:a}}let s=0;function c(r,i,o){if(++s>96||o>12)throw RangeError(`Shader expression budget exceeded`);let l=i?`uv`:t?`uv0`:`mavGraphUv`;if(typeof r==`number`)return a(r);if(typeof r==`string`){if(r===`u`||r===`v`)return l+(r===`u`?`.x`:`.y`);if(i&&[`x`,`y`,`z`].includes(r))return`position.`+r;if(!i&&a_.includes(r))return(t?`color.`:`diffuseColor.`)+r}else if(Array.isArray(r)){let[e,t,n]=r;if(r.length===2&&r_.has(e)){let n=c(t,i,o+1);return e===`saturate`?`clamp(`+n+`,0.,1.)`:e+`(`+n+`)`}if(r.length===3&&i_.has(e)){let r=c(t,i,o+1),a=c(n,i,o+1);return e===`max`||e===`min`?e+`(`+r+`,`+a+`)`:`(`+r+e+a+`)`}}else if(r&&typeof r==`object`){if(`parameter`in r&&typeof r.parameter==`string`){let e=n.get(`p`+r.parameter);if(e)return e}if(`texture`in r&&typeof r.texture==`string`&&[`r`,`g`,`b`,`a`].includes(r.channel)){if(i&&e.deformation===`geometry`)throw RangeError(`Geometry deformation cannot sample GPU-only textures`);let t=n.get(`t`+r.texture);if(t)return`textureLod(`+t+`,`+l+`,0.).`+r.channel}}throw TypeError(`Invalid `+(i?`vertex`:`RGB`)+` input or operation`)}function l(e,t){if(!Array.isArray(e)||e.length!==3)throw TypeError(`Expected three shader components`);return`vec3(`+[0,1,2].map(n=>c(e[n],t,0)).join(`,`)+`)`}if(t&&e.offset!==void 0)throw TypeError(`Panel post shaders do not accept vertex offsets`);let u=e.offset===void 0?``:l(e.offset,!0),d=e.rgb===void 0?``:l(e.rgb,!1);if(!u&&!d)throw TypeError(`Expected offset or rgb shader output`);if(i.length>48)throw RangeError(`Shader uniform budget exceeded`);let f=i.join(`
`)+`
`;return{header:f,offset:u,rgb:d,values:r,key:f+`|`+u+`|`+d}}function s_(e,t=!1){if(e)try{return o_(e,t)}catch{}}function c_(e,t,n,r){let i=t.customProgramCacheKey()+`|maverick|`+n.key,a=t.onBeforeCompile.bind(t);return e.customProgramCacheKey=()=>i,e.onBeforeCompile=(e,t)=>{a(e,t),Object.assign(e.uniforms,n.values);let i=n.rgb&&r?`varying vec2 mavGraphUv;
`:``;e.vertexShader=n.header+i+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+(i?`mavGraphUv=uv;`:``)+(n.offset?`transformed+=`+n.offset+`;`:``)),i&&(e.fragmentShader=n.header+i+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb=`+n.rgb+`;`))},e}function l_(e,t){let n=e.customDepthMaterial,r=e.customDistanceMaterial,i=e.frustumCulled,a=new Map;if(t.offset){e.frustumCulled=!1;let i=new pt({depthPacking:v}),a=new at;e.customDepthMaterial=c_(i,n??i,t,!1),e.customDistanceMaterial=c_(a,r??a,t,!1)}function o(e){let n=e.customProgramCacheKey(),r=a.get(e);if(r?.key===n&&r.hook===e.onBeforeCompile)return r.material.copy(e);if(r?.material.dispose(),a.size>=16){let e=a.keys().next().value;a.get(e).material.dispose(),a.delete(e)}let i=c_(e.clone(),e,t,e.type===`MeshStandardMaterial`||e.type===`MeshPhysicalMaterial`);return a.set(e,{key:n,material:i,hook:e.onBeforeCompile}),i}return{plan:t,swap(){let t=e.material;return e.material=Array.isArray(t)?t.map(o):o(t),()=>{e.material=t}},dispose(){for(let e of a.values())e.material.dispose();t.offset&&(e.customDepthMaterial?.dispose(),e.customDistanceMaterial?.dispose(),e.customDepthMaterial=n,e.customDistanceMaterial=r,e.frustumCulled=i)}}}var u_=new WeakMap;function d_(e,t,n){let r=u_.get(e),i=r?.get(t),a=s_(n),o=a&&n?.deformation===`geometry`;if(cg(t,o?n:void 0),o&&a&&(a=a.rgb?{...a,offset:``,key:a.key+`|geometry`}:void 0),i||a){if(i){if(a?.key===i.plan.key){for(let[e,t]of Object.entries(a.values))i.plan.values[e].value=t.value;return}i.dispose(),r.delete(t)}a&&(r||u_.set(e,r=new Map),r.set(t,l_(t,a)))}}function f_(e,t){let n=u_.get(e);if(!n?.size)return t();let r=[];try{for(let e of n.values())r.push(e.swap());t()}finally{for(let e of r)e()}}var p_=new WeakMap;function m_(e){if(e?.aborted)throw new DOMException(`Preparation cancelled`,`AbortError`)}async function h_(e,t,n,r,i,a,o,s){let c=e.info.programs?.length??0;i?i.compile(t,n):mm(t,n,e,()=>e.compile(t,n)),s?.(),a?.compiled();let l=e.getContext(),u=l.getExtension(`KHR_parallel_shader_compile`),d=(e.info.programs??[]).map(e=>e.program);l.flush();let f=c>0&&c===d.length;do{if(f?await Promise.resolve():await new Promise(e=>setTimeout(e,0)),f=!1,r(),l.isContextLost())throw Error(`Context lost during shader preparation`);for(let e=d.length-1;e>=0;e--){let t=d[e];if(!u||l.getProgramParameter(t,u.COMPLETION_STATUS_KHR)){if(!l.getProgramParameter(t,l.LINK_STATUS)){let e=[l.getProgramInfoLog(t),...(l.getAttachedShaders(t)??[]).map(e=>l.getShaderInfoLog(e))];throw Error(`Shader link failed: `+e.filter(Boolean).join(`
`))}d.splice(e,1)}}}while(d.length);a?.linked(),o&&await o()}function g_(e){let t=e.userData.surface;if(t===`skin`||t===`eye`||t===`hair`||t===`oral`||t===`fabric`||t===`standard`)return t;let n=e.name;return/^(bodySkin|paleSkin|headSkin)$/.test(n)?`skin`:n===`eyeBallMat`?`eye`:n===`teethMat`||n===`tongueMat`?`oral`:/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(n)?`hair`:/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(n)?`fabric`:`standard`}var __=new WeakMap;function e1(e){return __.get(e)}function t1(e,t){let n=e.clone(!1);n.name=``,n.position.set(0,0,0),n.quaternion.identity(),n.scale.setScalar(1),n.updateMatrix(),n.morphTargetInfluences=e.morphTargetInfluences,n.castShadow=!1,n.onBeforeRender=()=>{n.receiveShadow=e.receiveShadow};let r=t.clone();return r.transparent=!0,r.depthWrite=!1,r.forceSinglePass=!0,r.alphaTest=.05,r.color=t.color,n1(r,`hair`,!0),n.material=r,__.set(e,n),e.add(n),r}function n1(e,t,n=!1){!n&&t===`hair`&&e.alphaTest>0&&(e.alphaTest=.62),e.customProgramCacheKey=()=>`studio-1-`+t+(n?`-tips`:``),e.onBeforeCompile=e=>{let r=(t,n)=>{let r=`#include <`+t+`>`;if(!e.fragmentShader.includes(r))throw Error(`Missing studio hook `+t);e.fragmentShader=e.fragmentShader.replace(r,n+`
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
`)}}var r1=new WeakMap,i1=new WeakMap;function a1(e,t){let n=i1.get(e);if(!t){n?.restore();return}let r=r1.get(e);if(r||(r={texture:{value:null},strength:{value:0},lod:{value:0}},r1.set(e,r)),r.texture.value=t.texture.value,r.strength.value=t.strength.value,r.lod.value=t.lod.value,n){n.binding=t;return}let i=e.onBeforeCompile,a=e.customProgramCacheKey,o=a.call(e);e.customProgramCacheKey=()=>o+`-scene-reflection`,e.onBeforeCompile=function(e,t){i.call(this,e,t),e.uniforms.maverickProbe=r.texture,e.uniforms.probeStrength=r.strength,e.uniforms.probeLod=r.lod,e.fragmentShader=`uniform samplerCube maverickProbe; uniform float probeStrength,probeLod;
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
`)},i1.set(e,{binding:t,restore(){e.customProgramCacheKey=a,e.onBeforeCompile=i,e.needsUpdate=!0,r.texture.value=null,i1.delete(e)}}),e.needsUpdate=!0}var o1=class{#e=new Map;#t=``;#n=!1;#r;#i=!0;#a=new Set;#o=new Set;#s;#c=new J(0);get colorBytes(){let e=this.#r?.renderTarget.width??0;return 6*e*e*4}setup(e,t,n){{let e=t.size??64;if(!this.#r||this.#r.renderTarget.width!==e||this.#r.renderTarget.texture.generateMipmaps!==!!t.blur){this.dispose();let n=new ae(e);t.blur&&(n.texture.generateMipmaps=!0,n.texture.minFilter=he),this.#r=new _e(.001,500,n),this.#s={texture:{value:n.texture},strength:{value:0},lod:{value:t.blur?Math.log2(e)-1:0}}}let n=this.#r.position;this.#i||=t.refresh!==!1||n.x!==t.position[0]||n.y!==t.position[1]||n.z!==t.position[2],n.fromArray(t.position),this.#s.strength.value=t.intensity??.35}this.#e.clear(),this.#n=!!t.receivers||!!t.contributors?.nodes||!!n.size;let r=JSON.stringify([t.contributors,t.receivers]);this.#i||=r!==this.#t,this.#t=r;let i=new Set,a=new Set;for(let r of e.children){if(r instanceof y)continue;let e=r.userData.frameNodeId;if(e&&!this.#n)continue;let o=t.contributors?.instances?.find(e=>r.userData.liveSlot===e.group);o&&this.#e.set(r,o.indices),o||t.contributors?.actors?.includes(r.userData.actorId)||t.contributors?.liveGroups?.includes(r.userData.liveSlot)||e&&!n.has(e)&&(!t.contributors?.nodes||t.contributors.nodes.includes(e))?i.add(r):(t.receivers?!t.receivers.includes(e):e)||r.traverse(n=>{if(!(!(n instanceof pe)||e&&n!==r))for(let e of Array.isArray(n.material)?n.material:[n.material])e instanceof V&&(!t.surfaces||t.surfaces.includes(g_(e)))&&(a.add(e),a1(e,this.#s))})}for(let e of this.#a)a.has(e)||a1(e);this.#i||=i.size!==this.#o.size||[...i].some(e=>!this.#o.has(e)),this.#o=i,this.#a=a}capture(e,t){let n=this.#r;if(!n||!this.#i)return;let r=t.children.filter(e=>e.visible&&!this.#o.has(e)&&(this.#n||!e.userData.frameNodeId)&&!(e instanceof y)),i=t.background,a=e.shadowMap.enabled,o=e.xr.enabled,s=e.getRenderTarget(),c=e.getActiveCubeFace(),l=e.getActiveMipmapLevel(),u=[];try{for(let[e,t]of this.#e)u.push(e.userData.selectInstances(t));for(let e of r)e.visible=!1;t.background=this.#c,e.shadowMap.enabled=!1,n.update(e,t),this.#i=!1}finally{for(let e of u)e();for(let e of r)e.visible=!0;e.setRenderTarget(s,c,l),e.xr.enabled=o,e.shadowMap.enabled=a,t.background=i}}dispose(){for(let e of this.#a)a1(e);this.#a.clear(),this.#e.clear(),this.#o.clear(),this.#r?.renderTarget.dispose(),this.#r=void 0,this.#i=!0,this.#s=void 0}},s1=class{#e=[];#t=``;get colorBytes(){return this.#e.reduce((e,t)=>e+t.colorBytes,0)}setup(e,t){let n=t?Array.isArray(t)?t:[t]:[],r=JSON.stringify(n.map(e=>e.receivers));r!==this.#t&&this.dispose(),this.#t=r;let i=new Set(n.flatMap(e=>e.receivers??[]));n.forEach((t,n)=>(this.#e[n]??=new o1).setup(e,t,i))}capture(e,t){for(let n of this.#e)n.capture(e,t)}dispose(){for(let e of this.#e)e.dispose();this.#e.length=0}},c1=class{slots=new Map;select(e,t){let n=this.slots.get(e);if(!t?.layers.length||t.enabled===!1||t.lighting||t.shader||t.texture||t.opacity!==void 0&&t.opacity!==1){this.release(e);return}let r=gg(t);if(!n){if(this.slots.size>=64)return;this.slots.set(e,n=new Map),n.set(r,e.material);return}let i=n.get(r);if(i&&n.delete(r),n.size>=4){let e=n.keys().next().value;n.get(e).dispose(),n.delete(e)}let a=i??new V;n.set(r,a),e.material=a}release(e){let t=this.slots.get(e);if(t){for(let n of t.values())n!==e.material&&n.dispose();this.slots.delete(e)}}};function l1(e){if(!e.cacheLighting||e.actors?.length||e.live||e.liveGroups?.length||e.screens?.length||e.nodes.some(e=>e.materialProgram)||e.reflectionProbe?.refresh!==void 0||e.reflectionProbes?.some(e=>e.refresh!==void 0))return;let{ambient:t,background:n,sun:r,reflectionProbe:i,reflectionProbes:a}=e,o=e.nodes.map(e=>[e.id,e.shape,e.parent,e.position,e.rotation,e.scale,e.color,e.emissive,e.metalness,e.roughness,e.castShadow,e.receiveShadow]);return JSON.stringify([o,t,n,r,i,a])}var u1=new WeakMap;function d1(e){return u1.get(e)}var f1=`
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
`,p1=class{root;tracked=[];inverse=new an;active=!1;constructor(e){this.root=e,e.traverse(e=>{e instanceof G&&this.tracked.push({mesh:e,sphere:new r,previous:null})})}update(e,t){let n=e&&Number.isSafeInteger(t)&&t>=0&&t===e.revision&&e.center?.length===3&&e.center.every(Number.isFinite)&&Number.isFinite(e.radius)&&e.radius>0;if(n||this.active){n&&this.root.updateMatrixWorld(!0);for(let t of this.tracked){let{mesh:r,sphere:i}=t;if(this.active||(t.previous=r.boundingSphere),n){let t=r.matrixWorld,n=t.getMaxScaleOnAxis(),a=t.determinant();if(Number.isFinite(a)&&Math.abs(a)>1e-12&&Number.isFinite(n)&&n>0&&(i.center.fromArray(e.center).applyMatrix4(this.inverse.copy(t).invert()),i.radius=(e.radius+1e-5)/n,Number.isFinite(i.center.lengthSq())&&Number.isFinite(i.radius))){r.boundingSphere=i,r.frustumCulled=!0;continue}}r.frustumCulled=!1,r.boundingSphere=t.previous}this.active=!!n}}};function m1(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey(),i=e instanceof pt;e.customProgramCacheKey=()=>r+`-live-fit-1`,e.onBeforeCompile=(e,r)=>{n(e,r),e.uniforms.liveFit={value:t};let a=`uniform float liveFit[10];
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
`)}}var h1=class{atlas={value:null};poses={value:null};baked={value:!1};style={value:0};grayscale={value:!1};update(e,t){let{instances:r,palette:i,style:a=`material`}=e,o=[`material`,`cel`,`clay`].indexOf(a);if(o<0)throw RangeError(`Invalid live style`);if(!i.length||i.length%16||!i.every(Number.isFinite))throw RangeError(`Invalid skin palette`);if(r){let a=e.bakedMotion?.poses,o=r.length?d1(r[0].palette):void 0,s=o&&o.source===a?.data&&r.every(e=>d1(e.palette)?.table===o.table)?o.table:void 0,c=s??a?.data,l=a&&a.width===i.length/4&&a.width<=t&&Number.isInteger(a.height)&&a.height>0&&a.height<=t&&a.data.length===i.length*a.height&&r.length>0&&(s?.length===a.data.length||r.every(e=>e.palette.buffer===a.data.buffer&&e.palette.byteOffset>=a.data.byteOffset&&(e.palette.byteOffset-a.data.byteOffset)%i.byteLength===0&&e.palette.byteOffset+i.byteLength<=a.data.byteOffset+a.data.byteLength)),u=l?20:i.length+16;if(u/4>t||r.length>t)throw RangeError(`Live cast exceeds texture limit`);for(let e of r)if(e.model.length!==16||e.palette.length!==i.length||!e.model.every(Number.isFinite)||!e.palette.every(Number.isFinite))throw RangeError(`Invalid live actor matrix or palette`);if(this.baked.value=!!l,l&&this.poses.value?.image.data===c||(this.poses.value?.dispose(),this.poses.value=null,l&&(this.poses.value=new le(c,a.width,a.height,w,n),this.poses.value.needsUpdate=!0)),r.length){let e=u/4,t=this.atlas.value;(!t||t.image.width!==e||t.image.height<r.length)&&(t?.dispose(),t=new le(new Float32Array(u*r.length),e,r.length,w,n),this.atlas.value=t);let i=t.image.data;r.forEach(({model:e,palette:t},n)=>{if(i.set(e,n*u),l&&s){let{a:e,b:r,mix:a}=d1(t);i.set([e,r,a,1],n*u+16)}else l?i.set([(t.byteOffset-a.data.byteOffset)/t.byteLength,0,0,0],n*u+16):i.set(t,n*u+16)}),t.needsUpdate=!0}}else this.dispose();this.style.value=o,this.grayscale.value=!!e.grayscale}bind(e,t,n){let r=e.onBeforeCompile.bind(e),i=e.customProgramCacheKey()+(t?`-cast`:`-solo`);e.customProgramCacheKey=()=>i,e.onBeforeCompile=(i,a)=>{r(i,a),t&&(i.uniforms.liveAtlas=this.atlas,i.uniforms.liveAnimation=this.poses,i.uniforms.liveBaked=this.baked,i.vertexShader=i.vertexShader.replace(`#include <skinning_pars_vertex>`,`
uniform mat4 bindMatrix, bindMatrixInverse;
uniform highp sampler2D liveAtlas;
mat4 liveMatrix(int x) {
ivec2 p = ivec2(x, gl_InstanceID);
return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
}
uniform highp sampler2D liveAnimation;
uniform bool liveBaked;
${f1}
mat4 getBoneMatrix(float i) {
if(!liveBaked)return liveMatrix(0) * liveMatrix(4 + int(i)*4);
vec4 pair=texelFetch(liveAtlas,ivec2(4,gl_InstanceID),0);
if(pair.w>0.)return liveMatrix(0)*liveTRS(int(i)*4,pair.xyz);
int row=int(pair.x);
ivec2 p=ivec2(int(i)*4,row);
return liveMatrix(0)*mat4(texelFetch(liveAnimation,p,0),texelFetch(liveAnimation,p+ivec2(1,0),0),
texelFetch(liveAnimation,p+ivec2(2,0),0),texelFetch(liveAnimation,p+ivec2(3,0),0));
}
`)),e instanceof V&&(i.uniforms.liveAlpha=n,i.uniforms.liveStyle=this.style,i.uniforms.liveGray=this.grayscale,i.fragmentShader=`uniform float liveAlpha; uniform int liveStyle; uniform bool liveGray;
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
`))}}dispose(){this.atlas.value?.dispose(),this.atlas.value=null,this.poses.value?.dispose(),this.poses.value=null}},g1=class{studio;#e=new h1;#t;#n=!1;#r=new j;#i=new Map;#a;#o;#s;#c=new Float32Array(10);#l=[];#u=[];#d=[];#f=[];constructor(e,t,n=0){this.studio=t,this.#r.userData.liveSlot=n,e.add(this.#r)}#p(e,t,n){if(!t||!Number.isInteger(t))throw RangeError(`Invalid skin palette`);for(let n of e){let e=n.positions.length/3;if(n.joints.some(e=>e>=t))throw RangeError(`Live joint outside palette`);if(n.fitField&&n.fitField.length!==e*40||!Number.isInteger(e)||n.normals.length!==e*3||n.uvs.length!==e*2||n.joints.length!==e*4||n.weights.length!==e*4||n.colors&&n.colors.length!==e*3)throw RangeError(`Inconsistent skin attributes`)}this.#m(),this.#n=n;let r=new Set,i=(e,t=!1)=>{if(!e)return null;r.add(e);let n=this.#i.get(e);return n||(n=new E(e),n.flipY=!1,this.studio&&(n.wrapS=n.wrapT=pn),t&&(n.colorSpace=te),n.needsUpdate=!0,this.#i.set(e,n)),n},a=new u(Array.from({length:t},()=>new lt));this.#o=a;for(let t of e){let e=n?new P:new rn;e.setIndex(new K(t.indices,1)),e.setAttribute(`position`,new K(t.positions,3).setUsage(I)),e.setAttribute(`normal`,new K(t.normals,3).setUsage(I)),e.setAttribute(`uv`,new K(t.uvs,2)),e.setAttribute(`skinIndex`,new K(t.joints,4)),e.setAttribute(`skinWeight`,new K(t.weights,4)),t.colors&&e.setAttribute(`color`,new K(t.colors,3));let r=i(t.metalRough),o=new V({vertexColors:!!t.colors,side:2,alphaTest:t.cutoff??0,roughness:t.roughness??.72,metalness:t.metallic??0,map:i(t.albedo,!0),normalMap:i(t.normal),metalnessMap:r,roughnessMap:r});t.color&&o.color.setRGB(...t.color),t.surface&&(o.userData.surface=t.surface),this.studio&&n1(o,g_(o));let s=new G(e,o);s.bind(a,new an),s.frustumCulled=!1,s.castShadow=s.receiveShadow=!0;let c=this.studio&&t.surface===`hair`&&o.alphaTest>0?t1(s,o):void 0;if(c&&this.#u.push(c),t.fitField){let n=new h(t.fitField,40);for(let t=0;t<10;t++)e.setAttribute(`field`+t,new R(n,4,4*t));m1(o,this.#c),c&&m1(c,this.#c)}let l={value:1};if(this.#d.push(l),o.userData.liveAlpha=l,c&&(c.userData.liveAlpha=l),n&&(s.userData.bindDataPass=e=>{t.fitField&&m1(e,this.#c),this.#e.bind(e,!0)}),this.#e.bind(o,n,l),c&&this.#e.bind(c,n,l),n||t.fitField){let e=new pt({depthPacking:v});t.fitField&&m1(e,this.#c),this.#e.bind(e,n),s.customDepthMaterial=e}this.#r.add(s),this.#f.push(s)}for(let[e,t]of this.#i)r.has(e)||(t.dispose(),this.#i.delete(e));this.#a=e}sync(e,t,n){let{parts:r,palette:i,changed:a,segments:o}=e;if(o&&(o.length%6||!o.every(Number.isFinite)))throw RangeError(`Expected finite diagnostic line endpoint pairs`);let s=e.partOpacity;if(s&&(s.length>r.length||s.some(e=>e!==void 0&&(!Number.isFinite(e)||e<0||e>1))))throw RangeError(`Invalid live part opacity`);this.#e.update(e,t);let c=e.instances!==void 0;if(e.fitWeights){if(e.fitWeights.length!==10||!e.fitWeights.every(Number.isFinite)||e.fitWeights[9]<=0)throw RangeError(`Invalid fit weights`);this.#c.set(e.fitWeights)}else this.#c.fill(0);this.#r.userData.selectInstances=e.instances?n=>{let r=e=>{this.#e.update(e,t);for(let t of this.#f)t.geometry.instanceCount=e.instances.length};return r({...e,instances:n.map(t=>e.instances[t])}),()=>r(e)}:void 0;let l=i.length/16;(this.#a!==r||this.#o?.bones.length!==l||this.#n!==c)&&this.#p(r,l,c),this.#o.bones.forEach((e,t)=>e.matrixWorld.fromArray(i,t*16));for(let t of this.#u)t.visible=!e.wireframe;let u=a?.length?new Set(a):void 0;if(this.#f.forEach((t,n)=>{let r=this.#d[n].value=s?.[n]??1;t.visible=r>0&&e.instances?.length!==0,t.castShadow=r===1,t.material.transparent!==r<1&&(t.material.transparent=r<1,t.material.depthWrite=r===1,t.material.needsUpdate=!0),t.geometry instanceof P&&(t.geometry.instanceCount=e.instances.length,t.userData.liveInstances=e.instances),t.material.wireframe=!!e.wireframe,(!a||u?.has(n))&&(t.geometry.attributes.position.needsUpdate=!0,t.geometry.attributes.normal.needsUpdate=!0)}),(e.animatedBounds||this.#t)&&(this.#t??=new p1(this.#r),this.#t.update(e.animatedBounds,n)),o?.length){this.#s||(this.#s=new M(new rn,new re({color:6815707,depthTest:!1,depthWrite:!1,transparent:!0})),this.#s.renderOrder=100,this.#s.frustumCulled=!1,this.#r.add(this.#s));let e=this.#s.geometry.attributes.position;(!e||e.array.length<o.length)&&(this.#s.geometry.dispose(),this.#s.geometry=new rn,e=new K(new Float32Array(o.length),3).setUsage(I),this.#s.geometry.setAttribute(`position`,e)),this.#s.geometry.setDrawRange(0,o.length/3),e.array.set(o),e.needsUpdate=!0}this.#s&&(this.#s.visible=!!o?.length&&e.instances?.length!==0)}#m(){this.#t=void 0,this.#r.clear(),this.#l.push(...this.#u),this.#u=[];for(let e of this.#f)e.geometry.dispose(),this.#l.push(e.material),e.customDepthMaterial instanceof pt&&this.#l.push(e.customDepthMaterial);this.#d.length=0,this.#f=[],this.#o?.dispose(),this.#s?.geometry.dispose(),this.#s?.material.dispose(),this.#s=this.#o=this.#a=void 0}releaseRetired(){for(let e of this.#l)e.dispose();this.#l.length=0}dispose(){this.#r.removeFromParent(),this.#m(),this.#e.dispose(),this.releaseRetired();for(let e of this.#i.values())e.dispose();this.#i.clear()}};function _1(e){return`
vec2 pDx=dFdx(${e}),pDy=dFdy(${e});
vec2 pA=(3.*pDx+pDy)*.125,pB=(pDx-3.*pDy)*.125;
`}var e0=`
#if defined(USE_ALPHAMAP) && defined(USE_ALPHATEST) && defined(ALPHA_TO_COVERAGE)
{
${_1(`vAlphaMapUv`)}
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
`,t0=`
vec3 pAxes[4];
vec3 pDirection(mat3 basis,vec2 uv0){
vec2 dir=texture2D(pFlow,uv0).rg*2.-1.;
return basis*vec3(dot(dir,dir)<.0001?vec2(0,1):normalize(dir),0.);
}
vec2 pLobes(float arc,float power){
vec2 a=vec2(arc,arc+.18);
return pow(max(vec2(0.),1.-a*a),vec2(power,24.));
}
`,n0=`
{
${_1(`pUv`)}
pAxes[0]=pDirection(pBasis,pUv+pA);
pAxes[1]=pDirection(pBasis,pUv-pA);
pAxes[2]=pDirection(pBasis,pUv+pB);
pAxes[3]=pDirection(pBasis,pUv-pB);
}
`,r0=`
float pPower=mix(12.,92.,pGloss);
vec2 pEnergy=vec2(0.);
for(int i=0;i<4;i++)pEnergy+=.25*pLobes(dot(pAxes[i],pHalf),pPower);
vec2 pFiltered=mix(pLobes(pArc,pPower),pEnergy,pSpecularFilter);
float pPrimary=pFiltered.x;
`,i0;function a0(){if(i0)return i0;let e=new Float32Array(96);for(let t=0;t<32;t++){let n=Math.acos(2*t/31-1);for(let[r,i]of[.36,.19,.11].entries()){let a=0,o=0;for(let e=-48;e<=48;e++){let t=e/32,r=Math.exp(-.5*(t/i)**2);a+=r*Math.max(0,Math.cos(n+t)),o+=r}e[t*3+r]=a/o}}return i0=e}function o0(e,t,n=!1){let r=t===`quality`,i=t===`performance`,a=`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`;return e===`skin`?i?a:`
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
${n?r0+`float pSecondary=`+(r?`pFiltered.y`:`0.`)+`;`:`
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
`:a}var s0=`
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
`;function c0(e,t){return[e.role,t,!!e.flow,!!e.coverage,!!e.detail,!!e.poreNormal,!!e.wrinkleNormal,!!e.coverageFilter,!!e.specularFilter,...(e.layers??[]).map(e=>[!!e.mask,!!e.normal].join(`/`))].join(`:`)}function l0(e,t,n){function r(t,n){e[t]?e[t].value=n:e[t]={value:n}}function i(t,n){e[t]||r(t,new J),e[t].value.setHex(n??0xffffff)}r(`pGloss`,t.gloss??.55),t.coverageFilter&&r(`pCoverageFilter`,t.coverageFilter),t.specularFilter&&r(`pSpecularFilter`,t.specularFilter),r(`pScattering`,t.scattering??.75),r(`pMoisture`,t.moisture??.7),r(`pDepth`,t.irisDepth??.5),r(`pThicknessScale`,t.thickness??.6),r(`pExpression`,t.expression??0),r(`pTransition`,t.transition??.5),i(`pRoot`,t.rootColor),i(`pTip`,t.tipColor),i(`pTintA`,t.highlight),i(`pTintB`,t.secondaryHighlight);for(let[e,i]of Object.entries({pFlow:t.flow,pDetail:t.detail,pPores:t.poreNormal,pWrinkle:t.wrinkleNormal}))i&&r(e,n(i));t.layers?.forEach((e,t)=>{r(`pWeight`+t,e.strength??1),r(`pTinted`+t,e.color===void 0?0:1),r(`pRough`+t,e.roughness??-1),i(`pColor`+t,e.color),e.mask&&r(`pMask`+t,n(e.mask)),e.normal&&r(`pNormal`+t,n(e.normal))})}function u0(e,t,n){let r=t===`performance`,i=t===`quality`,a=e.role===`hair`,o=`vec4 pD=`+(e.detail?`texture2D(pDetail,pUv);`:`vec4(1.,.5,1.,0.);`)+`pThickness=pD.r*pThicknessScale;diffuseColor.rgb*=pD.b;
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
`:`#include <map_fragment>`;return{color:o,eye:l,rough:c,normal:s?`mat3 pBasis=portraitFrame(normal,-vViewPosition,pUv);`+s:``}}function d0(e,t,n=e=>e){let r={};l0(r,e,n);let i=Object.entries(r).map(([e,{value:t}])=>`uniform `+(typeof t==`number`?`float`:t instanceof J?`vec3`:`sampler2D`)+` `+e+`;`).join(`
`),a=e.role===`skin`&&t!==`performance`;a&&(r.pProfile={value:a0()});let o=c0(e,t),s=e.role;return{update:e=>l0(r,e,n),bind(n,c=!1){let l=n.onBeforeCompile,u=n.customProgramCacheKey(),{color:d,normal:f,rough:p,eye:m}=u0(e,t,c),h=!!e.specularFilter&&!c&&t!==`performance`;n.customProgramCacheKey=()=>u+`-portrait1-`+o,n.onBeforeCompile=function(n,o){l.call(this,n,o),Object.assign(n.uniforms,r),n.vertexShader=`varying vec2 pUv;
`+n.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
pUv=uv;`),e.coverageFilter&&(n.fragmentShader=n.fragmentShader.replace(`#include <alphatest_fragment>`,``).replace(`#include <alphamap_fragment>`,e0)),n.fragmentShader=i+(a?`
uniform vec3 pProfile[32];`:``)+`
varying vec2 pUv;float pThickness,pStrand;vec3 pTangent;
`+s0+(h?t0:``)+n.fragmentShader.replace(`#include <map_fragment>`,m).replace(`#include <color_fragment>`,`#include <color_fragment>
`+d+`
`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
`+p+`
`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
`+f+(h?n0:``)+`
`).replace(`#include <lights_physical_pars_fragment>`,X.lights_physical_pars_fragment.replace(`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`,o0(s,t,h)))}}}}var f0=new WeakMap;function p0(e){let t=new Map;function n(e){let n=e,r=t.get(n);return r?r.version!==n.version&&(r.local.copy(n),r.version=n.version):(r={local:n.clone(),version:n.version,used:!0},t.set(n,r)),r.used=!0,r.local}let r=new Map,i=new Map,a=new Map,o=new Set;function s(){for(let[e,t]of i)e.material=t;for(let[e,t]of a)e.visible=t;a.clear(),i.clear(),o.clear();for(let e of t.values())e.used=!1}function c(){for(let[e,n]of t)n.used||(n.local.dispose(),t.delete(e));for(let[e,t]of r)if(!o.has(e)){for(let e of t.values())ef(e.material);r.delete(e)}}return{reset:s,dispose(){s(),c()},apply(t){let s=t.quality??`balanced`;function l(e){let i=Object.hasOwn(t.materials,e.name)&&t.materials[e.name];if(!i||!(e instanceof V)||i.role===`hair`&&(!i.coverage||!i.flow))return e;o.add(e);let a=c0(i,s),c=r.get(e);c||r.set(e,c=new Map);let l=c.get(s);if(!l||l.key!==a){l&&ef(l.material);let t=_d(e.clone(),e),r=d0(i,s,n);r.bind(t),l={key:a,program:r,material:t},f0.set(t,l),c.set(s,l)}else l.program.update(i);let u=l.material;return u.color.copy(e.color),u.opacity=e.opacity,i.coverage&&(u.alphaMap=n(i.coverage),u.alphaTest=e.alphaTest||.42,u.alphaToCoverage=!0),u}for(let t of e){let e=t.material,n=Array.isArray(e)?e.map(l):l(e);if(n!==e){let r=e1(t);r&&(a.set(r,r.visible),r.visible=!1),i.set(t,e),t.material=n}}c()}}}var m0=new WeakMap;function h0(e){let t=m0.get(e.object),n=e.material;return t&&n.type!==`MeshToonMaterial`&&function(e){return f0.has(e)}(n)?t.rank+.5:t&&(n.type===`MeshToonMaterial`||t.slot?.base===n||t.slot?.tint===n||t.local===n||Array.isArray(t.local)&&t.local.includes(n))?t.rank:e.material.id}function g0(e,t){return e.groupOrder-t.groupOrder||e.renderOrder-t.renderOrder||h0(e)-h0(t)||e.material.id-t.material.id||e.z-t.z||e.id-t.id}function _0(e){e?.forEach(e=>e.dispose()),e?.clear()}function ev(e,t,n,r=!1){let i=new Set,a=new Map,o=[];function s(e){let n=e.clone();return r&&_d(n),t&&n instanceof V&&n1(n,g_(n)),n}function c(e){let t=s(e);return i.add(t),t instanceof V&&a.set(t,t.color.clone()),t}let l=n&&e.length?new en().id:0,u=0;for(let r of e){let a=l+u++/(2*e.length),d=r.material,f=t&&d instanceof V&&d.alphaTest>0&&g_(d)===`hair`;if(n&&d instanceof V&&d.type===`MeshStandardMaterial`&&!d.transparent&&d.depthWrite&&!f){let e=n.get(d);e||n.set(d,e=s(d)),r.material=e;let t={mesh:r,base:e};o.push(t),m0.set(r,{rank:a,slot:t})}else r.material=Array.isArray(d)?d.map(c):c(d),n&&m0.set(r,{rank:a,local:r.material}),f&&r.material instanceof V&&i.add(_d(t1(r,r.material),r.material))}let d=!1;return{update(e,t=!1){for(let[t,n]of a){let r=e?.[t.name];typeof r==`number`?t.color.setHex(r):t.color.copy(n)}if(t||e||d){d=!1;for(let n of o){let r=e?.[n.base.name];t||typeof r==`number`?(n.tint||i.add(n.tint=s(n.base)),typeof r==`number`?n.tint.color.setHex(r):n.tint.color.copy(n.base.color),n.mesh.material=n.tint,d=!0):n.mesh.material=n.base}}},dispose(){if(i.forEach(ef),i.clear(),n)for(let t of e)m0.delete(t)}}}var tv=[`hair`,`skin`,`eye`,`lash`,`tear`,`lip`,`oral`,`standard`],nv=[`rootColor`,`tipColor`,`highlight`,`secondaryHighlight`],rv=[`coverage`,`flow`,`detail`,`poreNormal`,`wrinkleNormal`],iv=[`transition`,`gloss`,`expression`,`scattering`,`thickness`,`moisture`,`irisDepth`,`coverageFilter`,`specularFilter`];function av(e,t,n,r,i=[],a=!1){for(let[o,s]of Object.entries(e))if(!(t.includes(o)?Number.isInteger(s)&&s>=0&&s<=0xffffff:n.includes(o)?a?typeof s==`string`&&s.trim():s?.isTexture===!0&&typeof s.dispose==`function`&&s.source&&!s.isCubeTexture&&!s.isData3DTexture&&!s.channel&&(!s.colorSpace||s.colorSpace===`srgb-linear`):r.includes(o)?Number.isFinite(s)&&s>=0&&s<=1:i.includes(o)))throw RangeError(`Invalid portrait property `+o)}function ov(e,t,n){if(e?.version!==1||![`balanced`,`quality`,`performance`].includes(e.quality??`balanced`)||!e.materials||typeof e.materials!=`object`||Array.isArray(e.materials))throw TypeError(`Invalid portrait descriptor`);av(e,[],[],[],[`version`,`quality`,`materials`]);let r=[];for(let[i,a]of Object.entries(e.materials)){if(!i||t&&!t.includes(i)||!tv.includes(a?.role))throw RangeError(`Invalid portrait surface `+i);if(av(a,nv,rv,iv,[`role`,`layers`],n),a.role!==`hair`&&(a.coverageFilter!==void 0||a.specularFilter!==void 0))throw RangeError(`Strand filters require a hair surface`);if(a.layers!==void 0&&(!Array.isArray(a.layers)||a.layers.length>4))throw RangeError(`Invalid portrait layers`);let e=rv.filter(e=>e in a).length;for(let t of a.layers??[]){if(!t||typeof t!=`object`||Array.isArray(t))throw TypeError(`Invalid portrait layer`);av(t,[`color`],[`mask`,`normal`],[`strength`,`roughness`],[],n),e+=Number(!!t.mask)+Number(!!t.normal)}if(e>8)throw RangeError(`Portrait texture budget exceeded`);a.role!==`hair`||a.coverage&&a.flow||r.push(i+`: missing hair coverage or flow`)}return r}function sv(e){let t=e.update.bind(e),n=new Float64Array(32*e.bones.length),r=!1,i=e.boneMatrices,a=e.boneTexture;e.update=()=>{let o=!r||i!==e.boneMatrices||a!==e.boneTexture;for(let t=0;t<e.bones.length;t++){let r=e.bones[t].matrixWorld.elements,i=e.boneInverses[t].elements,a=t*32;if(!o){for(let e=0;e<16;e++)if(r[e]!==n[a+e]||i[e]!==n[a+e+16]){o=!0;break}}o&&(n.set(r,a),n.set(i,a+16))}o&&(r=!1,t(),i=e.boneMatrices,a=e.boneTexture,r=!0)}}var cv=new WeakMap;function lv(e){let t=cv.get(e);if(t)return t;if(!(`createInterpolant`in e)||typeof e.createInterpolant!=`function`)throw TypeError(`Unsupported animation track`);let n=e.createInterpolant();return cv.set(e,n),n}function uv(e,t){let n=e.meshes??[],r=typeof t.mesh==`number`?t.mesh:n.findIndex(e=>e.name===t.mesh);if(!Number.isSafeInteger(r)||!n[r]||!t.target||t.meshName!==void 0&&n[r].name!==t.meshName||typeof t.mesh==`string`&&(!t.mesh||n.some((e,n)=>n!==r&&e.name===t.mesh))||n[r].morphs.filter(e=>e===t.target).length!==1)throw new dh(e.id,`Missing or ambiguous morph `+t.mesh+`/`+t.target);return r}var dv=(e,t)=>e+`:`+t;function fv(e,t){let n=new Set,r=new Map;if(e.bakedMorphs===null)throw new dh(t.id,`Unresolved baked morph ownership`);if(!Array.isArray(e.bakedMorphs??[])||!Array.isArray(e.meshMorphs??[]))throw new dh(t.id,`Invalid morph channels`);for(let r of e.bakedMorphs??[]){let i=dv(uv(t,r),r.target);if(n.has(i)||Object.hasOwn(e.morphs??{},r.target)||Object.hasOwn(e.morphOffsets??{},r.target))throw new dh(t.id,`Conflicting baked morph `+i);n.add(i)}for(let i of e.meshMorphs??[]){let e=dv(uv(t,i),i.target),a=r.get(e)??[];if(!i.channel||typeof i.channel!=`string`||!i.layer||typeof i.layer!=`string`||!Number.isFinite(i.weight)||Math.abs(i.weight)>1||![`replace`,`add`].includes(i.mode??`replace`))throw new dh(t.id,`Invalid morph writer `+e);if(n.has(e)||a.some(e=>e.layer===i.layer&&e.channel===i.channel))throw new dh(t.id,`Conflicting morph writer `+e);a.push(i),r.set(e,a)}return{baked:n,groups:r}}function pv(e,t,n,r,i){if(!e.inspectMorphs&&!e.meshMorphs&&!e.morphs&&!e.morphOffsets)return;let{groups:a,baked:o}=fv(e,t),s=e.inspectMorphs?[]:void 0;return n.forEach((n,c)=>{let l=n.morphTargetInfluences;if(!l)return;let u=[];if(s)for(let[e,t]of r){let r=t.getEffectiveWeight();if(!r)continue;let i=t.getClip().tracks.find(e=>e.name===(n.name||n.uuid)+`.morphTargetInfluences`);i&&u.push({name:e,weight:r,values:lv(i).evaluate(t.time)})}(s?t.meshes[c].morphs:new Set([...Object.keys(e.morphs??{}),...Object.keys(e.morphOffsets??{}),...(e.meshMorphs??[]).map(e=>e.target)])).forEach(r=>{let d=n.morphTargetDictionary[r];if(!Number.isInteger(d))return;let f=dv(c,r),p=a.get(f),m=e.morphs&&Object.hasOwn(e.morphs,r),h=e.morphOffsets&&Object.hasOwn(e.morphOffsets,r);if(!s&&!m&&!h&&!p)return;let g=l[d],_=[],v=u.map(({name:e,weight:t,values:n})=>({name:e,weight:t,contribution:t*n[d]})),y=g,b=0;s&&_.push({mode:`sample`,channel:r,layer:v.length?`mixer`:`rest`,delta:y,value:y});function x(e,t,n,r){let i=n===`add`?y+r:r;n===`replace`&&b++,s&&_.push({layer:e,channel:t,mode:n,value:i,delta:i-y}),y=i}m&&x(`morphs`,r,`replace`,e.morphs[r]);for(let e of p??[])e.mode!==`add`&&x(e.layer,e.channel,`replace`,e.weight);h&&x(`morphOffsets`,r,`add`,e.morphOffsets[r]);for(let e of p??[])e.mode===`add`&&x(e.layer,e.channel,`add`,e.weight);(m||h||p)&&(i.push(()=>{l[d]=g}),l[d]=Math.min(1,Math.max(-1,y))),s?.push({actor:e.id,asset:t.id,mesh:c,meshName:n.name,index:d,target:r,clips:v,writers:_,baked:o.has(f),conflict:b>1,final:l[d]})})}),s}var mv=new WeakMap;function hv(e,t){if((e.meshMorphs||e.bakedMorphs!==void 0)&&fv(e,t),e.clipLayers===void 0&&e.bakedJoints===void 0)return;let n=e=>{throw new dh(t.id,e)},r=new Set;e.bakedJoints!==void 0&&!Array.isArray(e.bakedJoints)&&n(`Invalid baked joints`);for(let i of e.bakedJoints??[])(!t.joints.includes(i)||r.has(i))&&n(`Invalid baked joint `+i),r.add(i);e.clipLayers!==void 0&&!Array.isArray(e.clipLayers)&&n(`Invalid clip layers`);for(let i of e.clipLayers??[]){i&&Number.isFinite(i.seconds)&&t.clips.some(e=>e.name===i.clip)&&i.mask&&!Array.isArray(i.mask)&&Object.keys(i.mask).length&&(i.weight===void 0||Number.isFinite(i.weight)&&i.weight>=0&&i.weight<=1)||n(`Invalid clip layer`);for(let[e,a]of Object.entries(i.mask))(!t.joints.includes(e)||mv.get(t)?.has(e)||typeof a!=`number`||!Number.isFinite(a)||a<0||a>1)&&n(`Invalid joint mask `+e),r.has(e)&&n(`Conflicting joint owner `+e),r.add(e)}for(let t of[...e.localPose?.joints??[],...Object.keys(e.jointOffsets??{})])r.has(t)&&n(`Conflicting joint owner `+t)}var gv=Object.freeze([]);function _v({parser:e,scene:t},n){let r=e.json,a=new Map;function o(r){let o=a.get(r),s;if(o)return o;try{s=i.parseTrackName(r)}catch{return}if(s.objectName||!s.nodeName)return;let c=i.findNode(t,s.nodeName),l=n.findIndex(e=>e===c),u=n[l];if(!u||!u.name||u.name!==s.nodeName||!u.morphTargetInfluences?.length)return;let d=e.associations.get(u)?.nodes??(u.parent&&e.associations.get(u.parent)?.nodes);if(d==null)return;let f=Object.entries(u.morphTargetDictionary??{}).sort((e,t)=>e[1]-t[1]);if(f.length!==u.morphTargetInfluences.length||f.some(([e,t],n)=>!e||n!==t))return;let p={node:d,rows:f.map(([e,t])=>Object.freeze({mesh:l,meshName:u.name,index:t,target:e}))};return a.set(r,p),p}return(e,t)=>{let n=r.animations?.[t]?.channels.filter(e=>e.target.path===`weights`);if(!n?.length)return gv;let i=e.tracks.filter(e=>e.name.endsWith(`.morphTargetInfluences`)),a=[],s=new Set,c=0;for(let{target:e,sampler:l}of n){let n=r.nodes[e.node].mesh;if(n===void 0)return null;let u=r.animations[t].samplers[l].interpolation===`CUBICSPLINE`;for(let t of r.meshes[n].primitives){let n=i[c++];if(!n)return null;let r=o(n.name);if(!r||r.node!==e.node||r.rows.length!==t.targets?.length||n.getValueSize()!==r.rows.length*(u?3:1))return null;let l=r.rows[0].mesh;if(s.has(l))return null;s.add(l),a.push(...r.rows)}}return c===i.length?Object.freeze(a):null}}var ey=new WeakMap;function ty(e,t,n){ey.set(e,t),mv.set(e,new Set(n.filter(e=>!(e.parent&&`isBone`in e.parent)).map(e=>e.name)))}function ny(e){ey.delete(e),mv.delete(e)}function ry(e,t){return e.loop===!1?Math.min(t,Math.max(0,e.seconds)):(e.seconds%t+t)%t}function iy(e,t,n,r){let i=ey.get(t),a=new rt,o=new Y;for(let t of e.clipLayers){let e=i.find(e=>e.name===t.clip),s=ry(t,e.duration);for(let i of e.tracks){let e=i.name.lastIndexOf(`.`),c=i.name.slice(0,e);if(!Object.hasOwn(t.mask,c))continue;let l=t.mask[c]*(t.weight??1);if(!l)continue;let u=n.get(c),d=i.name.slice(e+1);if(d===`quaternion`){let e=u.quaternion.clone();r.push(()=>u.quaternion.copy(e)),u.quaternion.slerp(a.fromArray(lv(i).evaluate(s)).normalize(),l).normalize()}else if(d===`position`||d===`scale`){let e=u[d],t=e.clone();r.push(()=>e.copy(t)),e.lerp(o.fromArray(lv(i).evaluate(s)),l)}}}}function ay(e,t){if(!(e instanceof Float32Array)||e.length!==t)throw RangeError(`Wrong sample buffer size`)}function oy(e,t,n,r){if(!(n instanceof G))throw RangeError(`Expected a skinned mesh at `+t+` on `+e);let{bones:i,boneInverses:a}=n.skeleton,o=i.length,s=r??{asset:e,mesh:t,joints:Object.freeze(i.map(e=>e.name)),translations:new Float32Array(o*3),rotations:new Float32Array(o*4),scales:new Float32Array(o*3),worldMatrices:new Float32Array(o*16),worldRotations:new Float32Array(o*4),inverseBindMatrices:new Float32Array(o*16),palette:new Float32Array(o*16)};if(s.asset!==e||s.mesh!==t||s.joints.length!==o||i.some((e,t)=>e.name!==s.joints[t]))throw Error(`Stale pose sample binding on `+e);ay(s.translations,o*3),ay(s.rotations,o*4),ay(s.scales,o*3),ay(s.worldMatrices,o*16),ay(s.worldRotations,o*4),ay(s.inverseBindMatrices,o*16),ay(s.palette,o*16);let c=new rt;n.skeleton.update(),s.palette.set(n.skeleton.boneMatrices.subarray(0,o*16));for(let e=0;e<o;e++){let t=i[e];t.position.toArray(s.translations,e*3),t.quaternion.toArray(s.rotations,e*4),t.scale.toArray(s.scales,e*3),t.matrixWorld.toArray(s.worldMatrices,e*16),c.copy(t.quaternion);for(let e=t.parent;e;e=e.parent)c.premultiply(e.quaternion);c.normalize().toArray(s.worldRotations,e*4),a[e].toArray(s.inverseBindMatrices,e*16)}return s}function sy(e,t,n,r){if(!n)throw RangeError(`Missing mesh `+t+` on `+e);let i=n.geometry.getAttribute(`position`).count,a=n.geometry.getIndex(),o=n.morphTargetDictionary??{},s=n.morphTargetInfluences??[],c=r??{...a?{indices:new Uint32Array(a.count)}:{},asset:e,mesh:t,positions:new Float32Array(i*3),normals:new Float32Array(i*3),morphs:Object.freeze({...o}),weights:new Float32Array(s.length)};if(c.asset!==e||c.mesh!==t||Object.keys(o).some(e=>o[e]!==c.morphs[e]))throw Error(`Stale geometry sample binding on `+e);if(c.indices){if(!a||a.count!==c.indices.length)throw Error(`Stale geometry topology on `+e);c.indices.set(a.array)}ay(c.positions,i*3),ay(c.normals,i*3),ay(c.weights,s.length),c.weights.set(s);let l=new Y;for(let e=0;e<i;e++)n.getVertexPosition(e,l).applyMatrix4(n.matrixWorld).toArray(c.positions,e*3);let u=new rn;return u.setIndex(a),u.setAttribute(`position`,new K(c.positions,3)),u.setAttribute(`normal`,new K(c.normals,3)),u.computeVertexNormals(),c}function $(e,t){if(!e)throw Error(`Invalid or unsupported GLB `+t)}function cy(e){return Number.isSafeInteger(e)&&e>=0}function ly(e,t,n){return $(Array.isArray(e)&&cy(t)&&t<e.length,n+` index `+t),e[t]}function uy(e){let t=new DataView(e),n=e=>t.getUint32(e,!0);$(e.byteLength>=32&&n(0)===0x46546c67&&n(4)===2,`header`),$(n(8)===e.byteLength,`file size`);let r=28+n(12);$(r<=e.byteLength&&r%4==0&&n(16)===0x4e4f534a,`JSON chunk`),$(n(r-4)===5130562&&r+n(r-8)===e.byteLength&&e.byteLength%4==0,`binary chunk`);let i=JSON.parse(new TextDecoder(`utf-8`,{fatal:!0}).decode(new Uint8Array(e,20,r-28)));return $(i?.asset?.version===`2.0`,`asset version`),{doc:i,bin:r,data:t}}function dy(e,{metadata:t=!1}={}){let{doc:n,bin:r,data:i}=uy(e);$(!n.extensionsRequired?.length,`required extensions `+n.extensionsRequired),$(n.buffers?.length===1&&n.buffers[0].uri===void 0,`external buffer`);let a=n.buffers[0].byteLength;$(cy(a)&&Math.ceil(a/4)*4===e.byteLength-r,`buffer size`);for(let e of n.bufferViews){let t=e.byteOffset??0;$(e.buffer===0&&cy(t)&&cy(e.byteLength)&&e.byteLength>0&&t+e.byteLength<=a,`buffer view bounds`)}let o=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),s=new Map([[`SCALAR`,1],[`VEC2`,2],[`VEC3`,3],[`VEC4`,4],[`MAT4`,16]]),c=new Map,l=new Set;for(let e of n.meshes)for(let t of e.primitives){for(let e of Object.values(t.attributes))l.add(e);t.indices!==void 0&&l.add(t.indices);for(let e of t.targets??[])for(let[r,i]of Object.entries(e)){$([`POSITION`,`NORMAL`].includes(r),`morph attribute`);let e=ly(n.accessors,i,`morph target`),a=ly(n.accessors,t.attributes.POSITION,`morph base`).count;$(e.count===a&&e.type===`VEC3`&&e.componentType===5126,`morph layout`),c.set(i,a)}}for(let e of n.animations??[])for(let t of e.samplers)l.add(t.input),l.add(t.output);let u=0,d=n.accessors.map((e,t)=>{if(e.sparse){let{count:a,indices:s,values:d}=e.sparse;$(!l.has(t)&&c.has(t)&&e.bufferView===void 0&&!e.byteOffset&&cy(a)&&a>0&&a<=e.count,`sparse morph layout`),u+=e.count*12,$(u<=536870912,`sparse expansion budget`);let f=(e,t,i)=>{let o=ly(n.bufferViews,e.bufferView,`sparse view`),s=e.byteOffset??0,c=r+(o.byteOffset??0)+s;return $(!o.byteStride&&cy(s)&&c%i===0&&s+t*a<=o.byteLength,`sparse bounds`),c},p=o.get(s.componentType);$(p&&[5121,5123,5125].includes(s.componentType),`sparse indices`);let m=f(s,p,p),h=f(d,12,4),g=-1;for(let t=0;t<a;t++){let n=m+t*p,r=p===1?i.getUint8(n):p===2?i.getUint16(n,!0):i.getUint32(n,!0);$(r>g&&r<e.count,`sparse index order`),g=r;for(let e=0;e<3;e++)$(Number.isFinite(i.getFloat32(h+12*t+4*e,!0)),`sparse delta`)}return{...e,start:0,stride:12,width:4}}let a=ly(n.bufferViews,e.bufferView,`accessor buffer view`),d=o.get(e.componentType),f=s.get(e.type);$(d&&f&&!e.sparse&&cy(e.count)&&e.count>0,`accessor layout`);let p=e.byteOffset??0,m=a.byteStride??d*f,h=r+(a.byteOffset??0)+p;if($(cy(p)&&h%d===0&&cy(m)&&m>=d*f&&m%d===0&&p+(e.count-1)*m+d*f<=a.byteLength,`accessor bounds`),c.has(t))for(let t=0;t<e.count;t++)for(let e=0;e<3;e++)$(Number.isFinite(i.getFloat32(h+m*t+4*e,!0)),`morph delta`);return{...e,start:h,stride:m,width:d}});for(let e of n.images??[])$(e.uri===void 0&&[`image/png`,`image/jpeg`].includes(e.mimeType),`external or unsupported image`),ly(n.bufferViews,e.bufferView,`image buffer view`);for(let e of n.textures??[])ly(n.images,e.source,`texture image`),e.sampler!==void 0&&ly(n.samplers,e.sampler,`texture sampler`);for(let e of n.materials??[])for(let t of[e,e.pbrMetallicRoughness??{}])for(let[e,r]of Object.entries(t))e.endsWith(`Texture`)&&ly(n.textures,r?.index,e);$(n.scenes.length===1,`multiple scenes`);let f=new Map;n.nodes.forEach((e,t)=>{for(let r of e.children??[])ly(n.nodes,r,`child`),$(!f.has(r),`multiple parents`),f.set(r,t)});let p=new Set,m=(e,t)=>{ly(n.nodes,e,`node`),$(t<256&&!p.has(e),`cyclic or deep hierarchy`),p.add(e);for(let r of n.nodes[e].children??[])m(r,t+1)};for(let e of ly(n.scenes,n.scene??0,`scene`).nodes)$(!f.has(e),`scene root`),m(e,0);$(p.size===n.nodes.length,`detached or cyclic hierarchy`);for(let e of n.skins??[]){$(e.joints.length&&new Set(e.joints).size===e.joints.length,`skin joints`);for(let t of e.joints)$(p.has(t),`skin joint node `+t);if(e.skeleton!==void 0&&$(p.has(e.skeleton),`skeleton root`),e.inverseBindMatrices!==void 0){let t=ly(d,e.inverseBindMatrices,`bind matrices`);$(t.type===`MAT4`&&t.componentType===5126&&t.count===e.joints.length,`bind matrices`)}}for(let e of n.nodes){let t=e.skin===void 0?void 0:ly(n.skins,e.skin,`skin`);if(e.mesh!==void 0)for(let r of ly(n.meshes,e.mesh,`mesh`).primitives){r.material!==void 0&&ly(n.materials,r.material,`material`),r.indices!==void 0&&ly(d,r.indices,`indices`);let e=ly(d,r.attributes.POSITION,`POSITION`).count;for(let[t,n]of Object.entries(r.attributes))$(ly(d,n,t).count===e,t+` count`);if(!t)continue;let a=ly(d,r.attributes.JOINTS_0,`JOINTS_0`),o=ly(d,r.attributes.WEIGHTS_0,`WEIGHTS_0`);$(o.type===`VEC4`&&a.type===`VEC4`&&!a.normalized&&[5121,5123].includes(a.componentType),`joint layout`);let s=o.componentType===5126;$(s?!o.normalized:o.normalized&&[5121,5123].includes(o.componentType),`weight layout`);for(let n=0;n<e;n++){let e=0;for(let r=0;r<4;r++){let c=a.start+n*a.stride+r*a.width;$((a.width===1?i.getUint8(c):i.getUint16(c,!0))<t.joints.length,`JOINTS_0 palette index`);let l=o.start+n*o.stride+r*o.width,u=s?i.getFloat32(l,!0):o.width===1?i.getUint8(l)/255:i.getUint16(l,!0)/65535;$(Number.isFinite(u)&&u>=0&&u<=1,`skin weight`),e+=u}$(Math.abs(e-1)<.01,`skin weight sum`)}}}for(let e of n.animations??[]){for(let t of e.samplers)ly(d,t.input,`animation input`),ly(d,t.output,`animation output`);for(let t of e.channels)ly(e.samplers,t.sampler,`animation sampler`),$(p.has(t.target.node),`animation target`)}let h=(n.animations??[]).map((e,t)=>e.name||`animation_`+t);$(new Set(h).size===h.length,`duplicate animation name`);let g=(n.skins??[]).map((e,t)=>{let r=e.joints.map(e=>n.nodes[e].name??null),i=e.extras?.avatarium;if(i!==void 0){let a=`skin `+t+` rig `;$(i&&typeof i.id==`string`&&i.id&&(typeof i.version==`string`?i.version:Number.isSafeInteger(i.version)),a+`identity`),$(Array.isArray(i.joints)&&i.joints.length>0&&i.joints.length<=r.length,a+`binding`);let o=new Set;for(let[t,s]of i.joints.entries()){let i=f.get(e.joints[t]);$(s&&typeof s.name==`string`&&s.name&&!o.has(s.name)&&s.name===r[t]&&(s.parent===null?i===void 0||!e.joints.includes(i):i!==void 0&&n.nodes[i].name===s.parent&&e.joints.includes(i)),a+`binding at `+t),o.add(s.name)}$(i.sockets&&typeof i.sockets==`object`&&!Array.isArray(i.sockets),a+`sockets`);for(let[e,t]of Object.entries(i.sockets))$(e&&typeof t==`string`&&r.includes(t),a+`socket `+e)}return{name:e.name,joints:r,rig:i}});if(!t)return{clips:h};let _=new Set;for(let e of n.meshes){let t=e.extras?.targetNames;if(t!==void 0){$(Array.isArray(t)&&t.every(e=>typeof e==`string`&&e)&&new Set(t).size===t.length&&e.primitives.every(e=>(e.targets?.length??0)===t.length),`morph names on `+e.name);for(let e of t)_.add(e)}}return{clips:h,metadata:{document:n,skins:g,morphs:[..._],json:{offset:20,length:r-28},binary:{offset:r,length:a}}}}var fy=`modulepreload`,py=function(e,t){return new URL(e,t).href},my={},hy={},gy=function(e){return e.pathname.endsWith(`.css`)},_y=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},e2=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=py(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=gy(i);return _y(my,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?hy[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:fy,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete hy[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(hy[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};function t2(e,t){if(hv(e,t),e.portrait!==void 0&&function(e,t){return ov(e,t,!1)}(e.portrait,t.materials),e.clipOrder!==void 0&&(!Array.isArray(e.clipOrder)||new Set(e.clipOrder).size!==e.clipOrder.length||e.clipOrder.some(e=>!t.clips.some(t=>t.name===e))))throw new dh(e.asset,`unknown or duplicate clip order`);if(e.blend&&(!e.motion||e.blend.clip===e.motion.clip||!(e.blend.weight>=0&&e.blend.weight<=1)))throw RangeError(`Invalid crossfade`);if(e.motions&&(e.motion||e.blend||!e.motions.length||new Set(e.motions.map(e=>e.clip)).size!==e.motions.length||e.motions.some(e=>!Number.isFinite(e.weight)||e.weight<0||e.weight>1)||Math.abs(e.motions.reduce((e,t)=>e+t.weight,0)-1)>1e-6))throw RangeError(`Invalid weighted motions`);for(let n of[...e.motions??[],e.motion,e.blend])if(n&&(!Number.isFinite(n.seconds)||!t.clips.some(e=>e.name===n.clip)))throw new dh(e.asset,`invalid clip or seconds for `+n.clip);if(e.localPose){let{joints:n,translations:r,rotations:i}=e.localPose;if(!Array.isArray(n)||new Set(n).size!==n.length||n.some(e=>!t.joints.includes(e))||!(r instanceof Float32Array)||r.length!==3*n.length||!r.every(Number.isFinite)||!(i instanceof Float32Array)||i.length!==4*n.length||n.some((e,t)=>Math.abs(new rt().fromArray(i,t*4).lengthSq()-1)>1e-4)||!i.every(Number.isFinite))throw new dh(e.asset,`invalid local pose binding`)}for(let[n,r]of Object.entries(e.morphOffsets??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r))throw new dh(e.asset,`invalid morph offset `+n);for(let[n,r]of Object.entries(e.morphs??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r)||Math.abs(r)>1)throw new dh(e.asset,`invalid morph `+n);for(let[n,r]of Object.entries(e.jointOffsets??{}))if(!t.joints.includes(n)||!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite))throw new dh(e.asset,`invalid joint `+n);for(let[n,r]of Object.entries(e.colors??{}))if(!t.materials.includes(n)||!Number.isInteger(r)||r<0||r>0xffffff)throw new dh(e.asset,`invalid material override `+n)}function n2(e,t=!1){let n=new Set,r=new Set,i=[],a=[],o=new Set;e.traverse(e=>{if(e instanceof lt&&a.push(e),e instanceof pe){i.push(e);for(let t of Array.isArray(e.material)?e.material:[e.material])n.add(t)}}),t&&a2(i);for(let e of i)e instanceof G&&o.add(e.skeleton);for(let e of n)for(let t of Object.values(e))t instanceof E&&r.add(t);return{meshes:i,bones:a,skins:o,materials:n,textures:r}}function r2(e,t){for(let n of e.scenes){let e=n2(n);for(let t of e.meshes)t.geometry.dispose();for(let t of e.materials)t.dispose();for(let t of e.skins)t.dispose();for(let n of e.textures)n.dispose(),t&&n.image?.close?.()}}function i2(e,t){return new Promise((n,r)=>{let i=()=>r(new DOMException(`Cancelled GLB decode`,`AbortError`));t.addEventListener(`abort`,i,{once:!0}),e().then(e=>{t.removeEventListener(`abort`,i),t.aborted?r2(e,!0):n(e)},e=>{t.removeEventListener(`abort`,i),r(e)})})}function a2(e){let t=new Map;for(let n of e){if(!(n instanceof G))continue;let e=n.skeleton,r=t.get(e.boneInverses);r?r!==e&&r.bones.length===e.bones.length&&r.bones.every((t,n)=>t===e.bones[n])&&(n.skeleton=r):t.set(e.boneInverses,e)}}var o2=class extends j{pending;resolvePose(){this.pending&&=(this.pending.update(0),void 0)}updateMatrixWorld(e){this.resolvePose(),super.updateMatrixWorld(e)}};function s2(e,t,n,r,i,a){let o=e.clone(e.model.scene),s=new o2;s.add(o);let c=new H(o),l=new Map,u,{meshes:d,bones:f,skins:p}=n2(o,!0);if(r)for(let e of p)sv(e);let m,h,g=new Map(f.map(e=>[e.name,e])),_=d.findIndex(e=>e instanceof G),v=d.filter(e=>e.morphTargetInfluences&&e.morphTargetDictionary),y=[];for(let e of d)e instanceof G&&(e.frustumCulled=!1);let b,x=ev(d,n,e.pool,a&&!e.animatedMaterial);t.add(s);let S,C,w=[];function T(t){let n=l.get(t);return n||(n=c.clipAction(e.model.animations.find(e=>e.name===t)),l.set(t,n)),n.play(),n.paused=!0,n}function E(e){if(!(e.length===w.length&&e.every((e,t)=>e===w[t]))){c.stopAllAction(),w=[...e];for(let t of e)T(t)}}function D(e,t){let n=T(e.clip);n.time=ry(e,n.getClip().duration),n.setEffectiveWeight(t)}return{asset:e,morphs:v,readMorphs(){return structuredClone(u??[])},update(n,a,f=!1){s.userData.actorId=n.id,s.matrixAutoUpdate=!0,s.position.set(...n.position??c2),s.rotation.set(...n.rotation??c2),s.scale.setScalar(n.scale??1);let p=i&&n.motion&&!n.clipOrder&&!n.blend&&!n.motions&&!n.clipLayers&&!n.jointOffsets&&!n.morphs&&!n.morphOffsets&&!n.meshMorphs&&!n.inspectMorphs&&!n.localPose&&!n.colors&&!n.shader&&!n.portrait&&!b&&!n.showSkeleton&&!n.animatedBounds&&!S&&!n.attachedTo&&!e.animatedMaterial&&!f&&n.castShadow===void 0&&n.receiveShadow===void 0;if(p&&h===n.motion.clip&&!r){let e=l.get(h);e.time=ry(n.motion,e.getClip().duration),s.pending=c;return}s.resolvePose(),h=void 0,n.showSkeleton&&!C&&(C=new k(o),C.setColors(new J(6422495),new J(0xffc468)),C.frustumCulled=!1,C.renderOrder=100,t.add(C)),C&&(C.visible=!!n.showSkeleton);for(let e of d)e.castShadow=n.castShadow??!0,e.receiveShadow=n.receiveShadow??!0;b?.reset(),x.update(n.colors,f),n.portrait?(b??=p0(d)).apply(n.portrait):b&&=(b.dispose(),void 0);for(let e=y.length-1;e>=0;e--)y[e]();y.length=0,n.clipOrder&&E(n.clipOrder);let _=r&&!n.clipOrder&&!n.blend&&!n.motions&&!n.clipLayers&&!n.jointOffsets&&!n.morphs&&!n.morphOffsets&&!n.meshMorphs&&!n.inspectMorphs&&!n.localPose?n.motion:void 0;if(!_||!m||_.clip!==m.clip||_.seconds!==m.seconds||_.loop!==m.loop){m=void 0;for(let e of l.values())e.setEffectiveWeight(0);if(n.motions)for(let e of n.motions)D(e,e.weight);else n.motion&&D(n.motion,1-(n.blend?.weight??0)),n.blend&&D(n.blend,n.blend.weight);c.update(0),_&&(m={clip:_.clip,seconds:_.seconds,loop:_.loop})}if(n.clipLayers?.length&&iy(n,e.info,g,y),u=pv(n,e.info,d,l,y),n.localPose){let{joints:e,translations:t,rotations:r}=n.localPose,i=new Y,a=new rt;e.forEach((e,n)=>{let o=g.get(e),s=o.position.clone(),c=o.quaternion.clone();y.push(()=>{o.position.copy(s),o.quaternion.copy(c)}),o.position.add(i.fromArray(t,n*3)),o.quaternion.multiply(a.fromArray(r,n*4)).normalize()})}for(let[e,t]of Object.entries(n.jointOffsets??{})){let n=g.get(e),r=n.quaternion.clone();y.push(()=>n.quaternion.copy(r)),n.rotateX(t[0]),n.rotateY(t[1]),n.rotateZ(t[2])}(n.animatedBounds||S)&&(S??=new p1(s)).update(n.shader?.offset?void 0:n.animatedBounds,a);for(let e of d)d_(t,e,n.shader);p&&(h=n.motion.clip)},joint(e){s.resolvePose();let t=g.get(e);if(!t)throw RangeError(`Missing attachment joint `+e);return t.updateWorldMatrix(!0,!1),t},follow(e){s.updateMatrix(),s.matrix.premultiply(e.matrixWorld),s.matrixAutoUpdate=!1},readPose(t=_,n){return s.updateMatrixWorld(!0),oy(e.info.id,t,d[t],n)},readGeometry(t,n){return s.updateMatrixWorld(!0),sy(e.info.id,t,d[t],n)},joints(){return s.updateMatrixWorld(!0),Object.fromEntries(f.map(e=>[e.name,new Y().setFromMatrixPosition(e.matrixWorld).toArray()]))},dispose(e){C?.removeFromParent(),C?.dispose(),s.removeFromParent(),c.stopAllAction(),c.uncacheRoot(o);for(let e of d)d_(t,e);e?(b&&e.push(b.dispose),e.push(x.dispose)):(b?.dispose(),x.dispose());for(let e of p)e.dispose()}}}var c2=[0,0,0],l2=class{scene;studio;shareMaterials;cachePoses;cachePasses;#e=new Map;#t=new Map;#n=new Map;#r;releaseRetired(){if(this.#r?.length){for(let e of this.#r)e();this.#r.length=0}}#i;#a;constructor(e,t,n=!1,r=!1,i=!1,a=!1,o=!1){this.scene=e,this.studio=t,this.shareMaterials=n,this.cachePoses=r,this.cachePasses=o,a&&(this.#r=[]),i?this.#a=new pm(e):a&&!t&&(this.#i=new df(e))}async load(e,t,n){if(!e||this.#t.has(e)||this.#e.has(e))throw new dh(e,`missing or duplicate ID`);let r=new AbortController;this.#t.set(e,r);let i=()=>r.abort(),a;n?.addEventListener(`abort`,i,{once:!0});try{n?.throwIfAborted();let i=t.slice(0);dy(i);let[{GLTFLoader:o},{clone:s}]=await Promise.all([e2(()=>import(`./GLTFLoader-BX6HVU9s.js`),__vite__mapDeps([0,1]),import.meta.url),e2(()=>import(`./SkeletonUtils-hn21FHT_.js`),__vite__mapDeps([2,1]),import.meta.url)]);r.signal.throwIfAborted();let c=new dt,l=!1;if(c.onError=()=>{l=!0},a=await i2(()=>new o(c).parseAsync(i,``),r.signal),r.signal.throwIfAborted(),l)throw Error(`texture decode failed`);let u=n2(a.scene);if(!u.meshes.length)throw Error(`empty scene`);let d=new Set,f=_v(a,u.meshes),p=a.animations.map((e,t)=>{if(!e.name||d.has(e.name)||!Number.isFinite(e.duration)||e.duration<=0||!e.validate())throw Error(`invalid animation `+e.name);return d.add(e.name),Object.freeze({name:e.name,duration:e.duration,morphBindings:f(e,t)})}),m=Object.freeze({id:e,clips:Object.freeze(p),textures:u.textures.size,morphs:Object.freeze([...new Set(u.meshes.flatMap(e=>Object.keys(e.morphTargetDictionary??{})))]),meshes:Object.freeze(u.meshes.map(e=>Object.freeze({name:e.name,skinned:e instanceof G,vertices:e.geometry.getAttribute(`position`).count,triangles:Math.floor((e.geometry.index?.count??e.geometry.getAttribute(`position`).count)/3),morphs:Object.freeze(Object.keys(e.morphTargetDictionary??{}).sort((t,n)=>e.morphTargetDictionary[t]-e.morphTargetDictionary[n]))}))),joints:Object.freeze(u.bones.map(e=>e.name)),materials:Object.freeze(Array.from(u.materials,e=>e.name))}),h=a.animations.some(e=>e.tracks.some(e=>e.name.includes(`.material`))),g=this.shareMaterials&&!h?new Map:void 0;return ty(m,a.animations,u.bones),this.#e.set(e,{model:a,info:m,clone:s,pool:g,animatedMaterial:h}),m}catch(t){throw a&&r2(a,!0),r.signal.aborted||n?.aborted?new DOMException(`Cancelled GLB `+e,`AbortError`):new dh(e,t instanceof Error?t.message:`decode failed`,t)}finally{n?.removeEventListener(`abort`,i),this.#t.get(e)===r&&this.#t.delete(e)}}unload(e){this.releaseRetired(),this.#i?.dispose(),this.#a?.dispose(),this.#t.get(e)?.abort(),this.#t.delete(e);let t=this.#e.get(e);if(t){for(let[e,n]of this.#n)n.asset===t&&(n.dispose(),this.#n.delete(e));_0(t.pool),r2(t.model,!0),ny(t.info),this.#e.delete(e)}}sync(e,t,n){this.releaseRetired();let r=new Map;for(let t of e){let e=this.#e.get(t.asset);if(!e)throw new dh(t.asset,`not loaded`);if(!t.id||r.has(t.id))throw RangeError(`Duplicate or empty actor ID`);r.set(t.id,t),t2(t,e.info)}for(let t of e){if(!t.attachedTo)continue;let e=r.get(t.attachedTo.actor),n=t.attachedTo.joint;if(!e||e.attachedTo||!this.#e.get(e.asset).info.joints.includes(n))throw new dh(t.asset,`missing or cyclic joint attachment `+n);if(this.#e.get(t.asset).info.joints.length)throw new dh(t.asset,`joint attachments require a rigid prop`)}for(let[t,n]of this.#n)r.has(t)||(n.dispose(e.length?this.#r:void 0),this.#n.delete(t));for(let r of e){let e=this.#e.get(r.asset),i=this.#n.get(r.id);if(i?.asset!==e){let t=s2(e,this.scene,this.studio,this.cachePoses,!!this.#a,this.cachePasses);i?.dispose(this.#r),this.#n.set(r.id,t),i=t}i.update(r,t,n?.has(r.id))}if(this.#i){let t=!n&&e.length<=4&&!e.some(e=>e.shader||e.portrait);this.#i.sync(t?e.flatMap(e=>this.current(e.id).morphs.filter(e=>e instanceof G)):[])}this.#a?.sync(n?[]:e.filter(e=>!this.#e.get(e.asset).animatedMaterial));for(let{id:t,attachedTo:n}of e)n&&this.current(t).follow(this.current(n.actor).joint(n.joint))}current(e){let t=this.#n.get(e);if(!t)throw RangeError(`Unknown actor `+e);return t}reset(e){this.releaseRetired(),this.#i?.dispose(),this.#a?.dispose();for(let e of this.#t.values())e.abort();this.#t.clear();for(let e of this.#n.values())e.dispose();this.#n.clear();for(let t of this.#e.values())_0(t.pool),e&&ny(t.info),r2(t.model,e);e&&this.#e.clear()}},u2=class extends Error{code;constructor(e,t){super(`Maverick 3D: `+e,t),this.code=e,this.name=`ViewportError`}},d2=new WeakSet;function f2(e,t,n){if(d2.has(e))throw new u2(`surface-busy`);let r;try{let n=e.getContext(`webgl2`,{antialias:!0,alpha:!0,preserveDrawingBuffer:t});if(!n||n.isContextLost())throw Error(`A working WebGL2 surface is required`);r=new md({canvas:e,context:n,antialias:!0})}catch(e){throw new u2(`webgl2-unavailable`,{cause:e})}d2.add(e);let i=e.width,a=e.height,o=!1,s=!1;function c(){if(o)throw new u2(`disposed`)}function l(e){e.preventDefault(),s=!0,n()}function u(){!(s=r.getContext().isContextLost())&&i&&a&&r.setSize(i,a,!1)}return e.addEventListener(`webglcontextlost`,l),e.addEventListener(`webglcontextrestored`,u),{renderer:r,status:function(){return o?`disposed`:s?`lost`:i&&a?`ready`:`suspended`},ensureLive:c,get aspect(){return i/a},get lost(){return s},get disposed(){return o},resize(e,t,n=1){if(c(),![e,t,n].every(Number.isFinite)||e<0||t<0||n<=0)throw RangeError(`Invalid size`);let o=Math.floor(e*n),l=Math.floor(t*n);if(o>r.capabilities.maxTextureSize||l>r.capabilities.maxTextureSize)throw RangeError(`Size exceeds texture limit`);if(i!==o||a!==l)return i=o,a=l,!s&&o&&l&&r.setSize(o,l,!1),!0},dispose(t){if(!o){o=!0,e.removeEventListener(`webglcontextlost`,l),e.removeEventListener(`webglcontextrestored`,u);try{n(),t?.()}finally{r.dispose(),d2.delete(e)}}}}}function p2(e){let t=()=>e.ownerDocument.createElement(`canvas`),n=t();n.width=n.height=1;let r=n.getContext(`2d`);if(!r)throw Error(`Unable to measure text`);let i=m2(e,{retain2D:!0}),a,o=!0,s=1,c=1,l=1,u=[],d=[],f=[],p=[],m=0,h=0;function g(){a=void 0;for(let e=0;e<h;e++){let t=f[e];t.smoothing=t.dynamic=void 0,t.image=t.clip=t.polygon=t.crop=t.circle=t.transform=void 0}m=0,h=0,d.length&&(u=d[0].items),u.length=0,d.length=0}function _(e,t,n,r){let i=f[h];if(i)i.x=e,i.y=t,i.width=n,i.height=r;else{if(i={x:e,y:t,width:n,height:r},h>=4096)return i;f.push(i)}return h++,i}let v=new Map,y=new Set,b=new Map,x=r,S=[1,0,0,1,0,0],C=S,w=[];function T(){if(!C){let{a:e,b:t,c:n,d:r,e:i,f:a}=x.getTransform();C=e===1&&!t&&!n&&r===1&&!i&&!a?S:[e,t,n,r,i,a]}return C}let E={},D=[],O=new WeakMap,k=0,A,j,M=[];function N(e){let t=b.get(e);if(t!==void 0)return t;x.save(),x.resetTransform(),x.globalAlpha=1,x.globalCompositeOperation=`copy`,x.fillStyle=e,x.fillRect(0,0,1,1);let[n,r,i,a]=x.getImageData(0,0,1,1).data;x.restore();let o=(n*65536+r*256+i)*256+a;return b.size>=512&&b.clear(),b.set(e,o),o}function P(e){return N(e)>>>8}function F(e,n){if(!e.width||!e.height)return;if(n!==void 0&&typeof n!=`string`){let r=O.get(n);if(!r)throw Error(`Use the Canvas presenter for pattern fills`);let{axis:i,stops:a}=r,o=i[0]===i[2],s=i[1]===i[3],c=JSON.stringify([`gradient`,i,a,e.x,e.y,e.width,e.height,l]),u=v.get(c);if(!u){u=t(),u.width=o?1:Math.ceil(e.width*l),u.height=s?1:Math.ceil(e.height*l);let n=u.getContext(`2d`);n.scale(l,l),n.translate(-e.x,-e.y);let r=n.createLinearGradient(...i);for(let[e,t]of a)r.addColorStop(e,t);n.fillStyle=r,n.fillRect(e.x,e.y,e.width,e.height),v.set(c,u)}y.add(c),e.image=u,n=void 0}let r=n===void 0?0xffffffff:N(n),i=T(),a=i[0],o=i[1],d=i[2],f=i[3],p=i[4],m=i[5],h=x.globalCompositeOperation;if(h!==`lighter`&&h!==`multiply`&&h!==`source-over`)throw Error(`Unsupported native composite `+h);if(a>0&&o===0&&d===0&&f>0&&(a*e.x+p>=s||f*e.y+m>=c||a*(e.x+e.width)+p<=0||f*(e.y+e.height)+m<=0))return;let g=E;if(E.clip&&(o!==0||d!==0||a!==1||f!==1||p!==0||m!==0)){let[e,t,n,r]=E.clip;g=o===0&&d===0&&a&&f?{...E,clip:[Math.min((e-p)/a,(e+n-p)/a),Math.min((t-m)/f,(t+r-m)/f),Math.abs(n/a),Math.abs(r/f)]}:{polygon:[e,t,e+n,t,e+n,t+r,e,t+r]}}e.clip=g.clip,e.polygon=g.polygon,e.transform=i===S?void 0:i,e.color=r>>>8,e.blend=h===`lighter`?`additive`:h===`multiply`?`multiply`:`normal`,e.opacity=x.globalAlpha*(r&255)/255,u.push(e)}function ee(e,t,n,r,i=x.fillStyle){F(_(n<0?e+n:e,r<0?t+r:t,Math.abs(n),Math.abs(r)),i)}function te(e,t,n,r){let i=x.lineWidth,a=i/2,o=x.strokeStyle;ee(e-a,t-a,n+i,i,o),ee(e-a,t+r-a,n+i,i,o),ee(e-a,t+a,i,r-i,o),ee(e+n-a,t+a,i,r-i,o)}function I(e){let n=e?x.strokeStyle:x.fillStyle;if(j){let t=j[0],r=j[1],i=j[2],a=j[3],o=e?x.lineWidth:0,s=i+o/2;if(a&&A){if(!i){ee(...A);return}let e=_(...A);e.circle=[t,r,-i,0],F(e,n)}else{let e=_(t-s,r-s,s*2,s*2);e.circle=[t,r,s,o],F(e,n)}}else if(A&&k){let[r,i,a,o]=A,s=Math.ceil(x.lineWidth),c=JSON.stringify([`round`,a,o,k,e,x.lineWidth,n,l]),u=v.get(c);if(!u){u=t(),u.width=Math.ceil((a+2*s)*l),u.height=Math.ceil((o+2*s)*l);let r=u.getContext(`2d`);r.scale(l,l),r.lineWidth=x.lineWidth,r.fillStyle=r.strokeStyle=n,r.beginPath(),r.roundRect(s,s,a,o,k),e?r.stroke():r.fill(),v.set(c,u)}y.add(c);let d=_(r-s,i-s,u.width/l,u.height/l);d.image=u,F(d)}else if(A)e?te(...A):ee(...A);else if(e){let e=x.getLineDash(),t=e.reduce((e,t)=>e+t,0),r=x.lineDashOffset;for(let i=2;i<M.length;i+=2){let a=M[i-2],o=M[i-1],s=M[i]-a,c=M[i+1]-o,l=C;x.save();try{x.translate(a,o),x.rotate(Math.atan2(c,s)),C=void 0;let i=Math.hypot(s,c);if(!t)ee(0,-x.lineWidth/2,i,x.lineWidth,n);else{if(i/t*e.length>65536)throw RangeError(`Too many line segments`);let a=-((r%t+t)%t);for(let t=0;a<i;t++){let r=a+e[t%e.length];!(t%2)&&r>0&&ee(Math.max(0,a),-x.lineWidth/2,Math.min(i,r)-Math.max(0,a),x.lineWidth,n),a=r}r+=i}}finally{x.restore(),C=l}}}else if(M.length===6){let e=M[0],t=M[1],r=M[2],i=M[3],a=M[4],o=M[5],s=Math.min(e,r,a),c=Math.min(t,i,o),l=T(),u=p[m]??Array(8);m<4096&&(p[m++]=u);for(let e=0;e<6;e+=2){let t=M[e],n=M[e+1];u[e]=l[0]*t+l[2]*n+l[4],u[e+1]=l[1]*t+l[3]*n+l[5]}u[6]=u[4],u[7]=u[5];let d=_(s,c,Math.max(e,r,a)-s,Math.max(t,i,o)-c);F(d,n),d.polygon=u}else throw Error(`Use the Canvas presenter for arbitrary paths`)}function L(e,n,r,i,a){if(!e)return;let o=i?x.strokeStyle:x.fillStyle,s=JSON.stringify([e,x.font,x.textAlign,x.textBaseline,o,i,x.lineWidth,a,l]),c=x.measureText(e),u=Math.ceil(x.lineWidth+2),d=Math.ceil(c.actualBoundingBoxLeft)+u,f=Math.ceil(c.actualBoundingBoxAscent)+u,p=v.get(s);if(!p){p=t(),p.width=Math.ceil(Math.max(1,d+c.actualBoundingBoxRight+u)*l),p.height=Math.ceil(Math.max(1,f+c.actualBoundingBoxDescent+u)*l);let n=p.getContext(`2d`);n.scale(l,l),n.font=x.font,n.textAlign=x.textAlign,n.textBaseline=x.textBaseline,n.lineWidth=x.lineWidth,n.fillStyle=n.strokeStyle=o,i?n.strokeText(e,d,f,a):n.fillText(e,d,f,a),v.set(s,p)}y.add(s);let m=_(n-d,r-f,p.width/l,p.height/l);m.image=p,F(m)}let ne={createLinearGradient(...e){let t=x.createLinearGradient(...e),n=[];O.set(t,{axis:e,stops:n});let r=t.addColorStop.bind(t);return t.addColorStop=(e,t)=>{r(e,t),n.push([e,t])},t},roundRect(e,t,n,r,i){A=[e,t,n,r],k=i},canvas:e,save(){x.save(),D.push(E),w.push(C)},restore(){x.restore(),D.length&&(E=D.pop(),C=w.pop())},scale(e,t){x.scale(e,t),C=void 0},rotate(e){x.rotate(e),C=void 0},translate(e,t){x.translate(e,t),C=void 0},transform(e,t,n,r,i,a){x.transform(e,t,n,r,i,a),C=void 0},resetTransform(){x.resetTransform(),C=S},measureText:x.measureText.bind(x),setLineDash:x.setLineDash.bind(x),getLineDash:x.getLineDash.bind(x),getTransform:x.getTransform.bind(x),setTransform(e,t,n,r,i,a){x.setTransform(e/l,t/l,n/l,r/l,i/l,a/l),C=e===l&&!t&&!n&&r===l&&!i&&!a?S:void 0},clearRect(e,t,n,r){if(e||t||n!==s||r!==c)throw Error(`Native clear requires the whole view`);o=!0,g()},fillRect:ee,strokeRect:te,beginPath(){A=j=void 0,M.length=0,k=0},closePath(){},rect(...e){A=e},arc(e,t,n,r,i,a=!1){if(Math.abs(i-r)<Math.PI*2)throw Error(`Native arc requires a full circle`);j=[e,t,n,Number(a)]},moveTo(e,t){M.length=0,M.push(e,t)},lineTo(e,t){M.push(e,t)},fill(){I(!1)},stroke(){I(!0)},clip(){let e=x.getTransform();if(A){let[e,t,n,r]=A;M=[e,t,e+n,t,e+n,t+r,e,t+r]}if(M.length!==8)throw Error(`Native clip requires a convex quad`);let t=M.map((t,n)=>{let r=n&-2,i=M[r],a=M[r+1];return n%2?e.b*i+e.d*a+e.f:e.a*i+e.c*a+e.e});if(A&&e.b===0&&e.c===0&&e.a>=0&&e.d>=0){let[e,n,r,i]=E.clip??[0,0,s,c],a=Math.max(e,t[0]),o=Math.max(n,t[1]);E={...E,clip:[a,o,Math.max(0,Math.min(e+r,t[4])-a),Math.max(0,Math.min(n+i,t[5])-o)]}}else E={...E,polygon:t}},drawImage(e,t,n,r=sh(e),i=ch(e),a,o,s,c){let l=_(a??t,o??n,s??r,c??i);a!==void 0&&(l.crop=[t,n,r,i]),l.image=e,l.dynamic=`getContext`in e,l.smoothing=x.imageSmoothingEnabled,F(l)},fillText:(e,t,n,r)=>L(e,t,n,!1,r),strokeText:(e,t,n,r)=>L(e,t,n,!0,r)};function R(e){d.push({width:s,height:c,items:u,effects:e}),u=[]}return{context:new Proxy(x,{get(e,t){if(typeof t==`string`&&Object.hasOwn(ne,t))return ne[t];let n=Reflect.get(e,t,e);if(typeof n!=`function`)return n;throw Error(`Use the Canvas presenter for `+String(t))},set(e,t,n){return Reflect.set(e,t,n,e)}}),view:i,discard(){g(),o=!0,D.length=w.length=0,E={},C=S,A=j=void 0,k=0,M=[],n.width=1,y.clear(),v.clear()},draw3D(e){g(),a=e,o=!0},resize(e,t,n){s=e,c=t,l=n,i.resize(e,t,n)},lighting(e,t,n){R({ambient:P(e),darkness:t,lights:n.map(e=>({...e,color:P(e.color)}))})},flush({vignette:e,glow:t,tint:n}){let r=P(n);R(e||t||r!==0xffffff?{vignette:e,glow:t,tint:r}:void 0);try{return a?i.render({...a,background:a.background??1382950,overlays:[...a.overlays??[],...d]},{clear:o}):i.render({nodes:[],overlays:d,camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}},{clear:o})}finally{o=!1,g();for(let e of v.keys())y.has(e)||v.delete(e);y.clear()}},dispose(){g(),f.length=p.length=0,v.clear(),i.dispose()}}}function m2(e,t={}){return h2(e,t,f2)}function h2(e,{studio:n=!1,authoredCel:r=!1,retain2D:i=!1,shareActorMaterials:a=!1,cacheActorPoses:o=!1,batchActorSkins:s=!1,cacheMaterialVariants:l=!1,prepareCharacterPasses:u=!1},d,f){let p=d(e,i,function(){v?.reset(),S=C=void 0,R++,mh.get(z)?.releaseBank?.(p.disposed),O.shadow.dispose(),O.shadow.map=null,b.dispose(),y.dispose();for(let e of E)e.dispose();E.length=0,T.reset(p.disposed);for(let e of L.values())ne(e);L.clear(),F?.dispose(),ee?.dispose(),F=ee=void 0,O.shadow.dispose(),O.shadow.map=null}),{renderer:m,status:h,ensureLive:g}=p;a&&m.setOpaqueSort(g0),f||(m.shadowMap.type=2);let _=new ln;if(!f){let e=!1;_.onBeforeRender=()=>{let t=m.shadowMap.enabled;if(e&&!t){let e=new Set;_.traverseVisible(t=>{let n=t.skeleton;n&&e.add(n)});for(let t of e)t.update()}e=t}}let v=u&&!f?rf(m,_):void 0,y=new eg(m),b=new s1,x=!f&&l?new c1:void 0,S,C,w=!1,T=new l2(_,n,a,o,s,!f,!!v),E=[],D=new J;_.background=i?null:D,i&&m.setClearColor(0,0);let O=new cn;f&&(O.shadow.camera.coordinateSystem=t,O.shadow.camera.updateProjectionMatrix()),O.shadow.mapSize.set(1024,1024),O.shadow.normalBias=.015,n&&(O.color.setRGB(1.84/1.88,1,1.94/1.88),O.shadow.intensity=.8,O.shadow.normalBias=.006,O.shadow.bias=-35e-5);let k=O.shadow.bias,A=O.shadow.normalBias,M=new Y,N=!1,P=new ot;_.add(O,P);let F,ee,te=new un,I=new c,L=new Map;function ne(e){e.object.removeFromParent(),e.object instanceof pe&&(x?.release(e.object),d_(_,e.object),e.object.material.dispose())}let R=0;function re(e,t,n){let r=new Set(e.map(e=>e.id));for(let[e,t]of L)r.has(e)||(ne(t),L.delete(e));for(let t of e){let e=L.get(t.id);if(e?.shape===t.shape)continue;e&&ne(e);let n=t.shape===`group`?new j:new pe(t.shape===`box`?F??=new de:ee??=new W(.5,32,24),new V);n.userData.frameNodeId=t.id,L.set(t.id,{shape:t.shape,object:n})}let i=e=>e.parent===void 0?_:L.get(e.parent).object;for(let t of e){let e=L.get(t.id).object;e.parent!==i(t)&&e.removeFromParent()}for(let r of e){let e=L.get(r.id).object;e.parent||i(r).add(e),e.matrixAutoUpdate=!0,e.position.set(...r.position??g2),e.rotation.set(...r.rotation??g2),e.scale.set(...r.scale??_2),e instanceof pe&&(x&&(n&&!e.material.emissiveMap?x.select(e,r.materialProgram):x.release(e)),e.material.emissiveMap&&!t?.some(e=>e.node===r.id)&&(e.material.emissiveMap=null,e.material.emissive.setHex(0),e.material.needsUpdate=!0),e.material.emissiveMap||e.material.emissive.setHex(r.emissive??0),n_(e.material,r.materialProgram),d_(_,e,r.materialProgram?.enabled===!1?void 0:r.materialProgram?.shader),e.material.color.setHex(r.color??0xffffff),e.material.roughness=r.roughness??.65,e.material.metalness=r.metalness??0,e.castShadow=r.castShadow??!0,e.receiveShadow=r.receiveShadow??!0)}}function ie(e){f?.check(e),uh(e,m.capabilities.maxTextureSize);for(let t of e.nodes)if(t.materialProgram){if(t.shape===`group`)throw Error(`Groups cannot carry materials`);_g(t.materialProgram)}mh.get(z)?.releaseBank?.(!1);let t=e.reflectionProbes?.flatMap(e=>e.contributors?.actors??[])??e.reflectionProbe?.contributors?.actors;T.sync(e.actors??[],e.boundsRevision,t?new Set(t):void 0);let r=e.liveGroups??(e.live?[e.live]:[]);for(;E.length>r.length;)E.pop().dispose();r.forEach((t,r)=>{(E[r]??=new g1(_,n,r)).sync(t,m.capabilities.maxTextureSize,e.boundsRevision)});let a=e.reflectionProbes??e.reflectionProbe;if(re(e.nodes,e.screens,!a&&!e.screens?.length),C=!f&&e.cacheLighting&&!m.xr.isPresenting&&!ph.get(z)?.leases.size&&!mh.get(z)?.present?l1(e):void 0,w=C!==void 0&&S===C,S=void 0,b.setup(_,w?e.reflectionProbes?.map(e=>({...e,refresh:!1}))??(e.reflectionProbe?{...e.reflectionProbe,refresh:!1}:void 0):a),D.setHex(e.background??1382950),f&&D.convertLinearToSRGB(),i&&(_.background=e.background===void 0?null:D),P.intensity=e.ambient??1,O.visible=!!e.sun,O.castShadow=m.shadowMap.enabled=!!e.sun?.shadows,e.sun){let t=e.sun.shadowSize??1024;t!==O.shadow.mapSize.x&&(O.shadow.map?.dispose(),O.shadow.map=null,O.shadow.mapSize.set(t,t)),O.position.set(...e.sun.position),O.intensity=e.sun.intensity;let n=e.sun.shadowFocus;if(n||N){let e=O.shadow.camera;if(n){e.position.copy(O.position),e.lookAt(O.target.position),e.worldToLocal(M.set(...n.center));let r=n.size/2;e.left=M.x-r,e.right=M.x+r,e.bottom=M.y-r,e.top=M.y+r,e.near=-M.z-r-(n.casterReach??0),e.far=-M.z+r,O.shadow.bias=n.bias??0,O.shadow.normalBias=n.normalBias??3*n.size/t}else e.left=e.bottom=-5,e.right=e.top=5,e.near=.5,e.far=500,O.shadow.bias=k,O.shadow.normalBias=A;e.updateProjectionMatrix(),N=!!n}}let o=e.camera,s=p.aspect,c=o.kind===`perspective`?te:I;return o.kind===`perspective`?(te.fov=o.fov*180/Math.PI,te.aspect=s):(I.top=o.height/2,I.bottom=-I.top,I.right=I.top*s,I.left=-I.right),c.near=o.near??.05,c.far=o.far??500,c.position.set(...o.position),c.lookAt(...o.target),c.updateProjectionMatrix(),c}function ae(){T.releaseRetired();for(let e of E)e.releaseRetired()}function oe(e,{capture:t=!1,clear:n=!0}={}){if(g(),h()!==`ready`)return fh(m,h(),!1);R++;try{return se(e,ie(e),t,n)}finally{ae()}}function se(e,t,n,r){i&&(m.autoClear=r);let a=m.shadowMap,o=a.autoUpdate;w&&(a.autoUpdate=!1),v?.enter();try{y.render(_,t,e,e=>L.get(e).object,n,e.reflectionProbe||e.reflectionProbes?.length?b:void 0),S=C}finally{v?.leave(),v&&!mh.get(z)?.present&&v.release(),w&&(a.autoUpdate=o)}return fh(m,h(),!0)}let z={async loadGLB(e,t,n){if(g(),p.lost)throw Error(`Wait for WebGL restoration before loading`);return T.load(e,t,n)},unloadGLB(e){g(),v?.release(),T.unload(e),R++,mh.get(z)?.releaseBank?.(!1)},joints(e){return g(),T.current(e).joints()},readPose(e,t,n){return g(),T.current(e).readPose(t,n)},readMorphs(e){return g(),T.current(e).readMorphs()},readGeometry(e,t,n){return g(),T.current(e).readGeometry(t,n)},authoredCel:r,get status(){return h()},resize(e,t,n){p.resize(e,t,n)&&(R++,ae())},render:oe,render2D(e,t=0){return oe({nodes:[],background:t,overlays:[e],camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}})},pickScreen(e,t){return g(),h()===`ready`?y.pick(e,t,_):null},sample(e,t){if(g(),!Number.isFinite(e))throw RangeError(`Invalid time`);return h()===`ready`?oe(t(e)):fh(m,h(),!1)},dispose(){p.dispose(()=>{for(let e of ph.get(z)?.leases??[])e.dispose();p_.delete(z),ph.delete(z),_.clear(),mh.delete(z)})}};return p_.set(z,async(e,t,n,r)=>{m_(t);let i=++R;if(f&&(n||r))throw Error(`WebGL2 required for panel preparation or WebGL profiling`);let a=r?of(m,r):void 0;function o(){if(m_(t),n?.check(),i!==R||h()!==`ready`)throw new DOMException(`Viewport preparation superseded`,`AbortError`)}let s;try{let t=ie(e);if(a?.setup(),f)await f.compile(_,t);else{let e=!!v&&!m.xr.isPresenting;await h_(m,_,t,o,n,a,()=>{if(e)for(let e of m.info.programs??[])e.getUniforms?.();return sf(m,_,o,a)},e&&(!n||n.character===`first`)?()=>{s=af(m,_,t)}:void 0)}o();let r=()=>se(e,t,!!n?.capture,!0);n?.character&&v?.enter();let i=n?n.present(r):r();return a?.presented(),i}finally{n?.character&&v?.leave(),s?.(),i===R&&ae()}}),ph.set(z,{scene:_,leases:new Set,reflection:b,jointMatrix:(e,t)=>T.current(e).joint(t).matrixWorld}),f||mh.set(z,m),z}var g2=[0,0,0],_2=[1,1,1];function e4(e){return JSON.parse(JSON.stringify(e,function(e,t){let n=this[e];if(t===null&&n===null)return t;if(typeof t==`string`||typeof t==`boolean`||Number.isFinite(t)){if(t===n)return t}else if(t&&typeof t==`object`&&t===n&&(Array.isArray(t)||Object.getPrototypeOf(t)===Object.prototype||Object.getPrototypeOf(t)===null))return t;throw TypeError(`Expected plain JSON data`)}))}function t4(e){return typeof e==`number`&&Number.isSafeInteger(e)&&e>=0}function n4(e){if(typeof e==`string`&&e)return e;if(e&&typeof e==`object`&&!Array.isArray(e)){let t=Object.keys(e);if(`mouseButton`in e&&t.length===1&&t4(e.mouseButton)&&e.mouseButton>0&&e.mouseButton<=5)return{mouseButton:e.mouseButton};if(`gamepadButton`in e&&t.every(e=>e===`gamepadButton`||e===`gamepadIndex`)&&t4(e.gamepadButton)&&(e.gamepadIndex===void 0||t4(e.gamepadIndex)))return e.gamepadIndex===void 0?{gamepadButton:e.gamepadButton}:{gamepadButton:e.gamepadButton,gamepadIndex:e.gamepadIndex};if(`touchRect`in e&&t.length===1&&e.touchRect){let{x:t,y:n,width:r,height:i}=e.touchRect;if([t,n,r,i].every(Number.isFinite)&&r>0&&i>0)return{touchRect:{x:t,y:n,width:r,height:i}}}}throw RangeError(`Invalid action binding`)}function r4(e){let{actions:t,deadzone:n=.15,sensitivity:r=1,invertedAxes:i=[]}=e;if(!t||typeof t!=`object`||Array.isArray(t)||!Number.isFinite(n)||n<0||n>=1||!Number.isFinite(r)||r<=0||!Array.isArray(i)||!Array.from(i).every(t4))throw RangeError(`Invalid control profile`);let a=Object.create(null);for(let e of Object.keys(t)){if(!e.trim()||!Array.isArray(t[e]))throw RangeError(`Invalid action `+e);a[e]=Array.from(t[e],n4)}return{actions:a,deadzone:n,sensitivity:r,invertedAxes:Array.from(new Set(i))}}function i4(e){let t=e.controls;if(t!==void 0&&(!t||!Number.isSafeInteger(t.pad)||t.pad<0||!Array.isArray(t.indices)||t.indices.length!==e.axes.length||!t.indices.every(e=>Number.isSafeInteger(e)&&e>=0)||!t.values||typeof t.values!=`object`||Array.isArray(t.values)||!Object.values(t.values).every(e=>Number.isFinite(e)&&Math.abs(e)<=1)))throw TypeError(`Invalid replay control samples`);for(let t of[e.held,e.pressed,e.released])if(!Array.isArray(t)||!t.every(e=>typeof e==`string`))throw TypeError(`Invalid action frame`);if(!Array.isArray(e.axes)||!e.axes.every(e=>Number.isFinite(e)&&Math.abs(e)<=1)||!Array.isArray(e.touches)||!e.touches.every(e=>Number.isSafeInteger(e.id)&&[e.x,e.y,e.startX,e.startY].every(Number.isFinite)))throw TypeError(`Invalid analog frame`)}function a4(e,t){let n=e.ownerDocument,r=n.createElement(`fieldset`);r.style.cssText=`min-width:0;overflow-wrap:anywhere;margin:0 0 16px`;let i=n.createElement(`legend`);i.textContent=`Device Score`;let a=n.createElement(`p`);a.textContent=`The test increases workload and may briefly slow this device. Results never block play.`,t.runVR&&(a.textContent+=` In VR, face forward and use Select to cancel.`),r.append(i,a),e.appendChild(r);let o=[],s=[],c,l=!1,u=()=>c?.abort();function d(i,a,d){let f=n.createElement(`button`);f.type=`button`,f.style.whiteSpace=`normal`;let p=n.createElement(`p`);p.style.whiteSpace=`pre-line`,p.setAttribute(`role`,`status`),p.setAttribute(`aria-atomic`,`true`),o.push(f),s.push(p),r.append(f,p);let m=e=>{f.textContent=e,f.setAttribute(`aria-label`,e)};m(i),f.onclick=async()=>{if(l||!e.open)return;if(c){u();return}let n=new AbortController;c=n;for(let e of o)e.disabled=e!==f;m(`Cancel test`);let r=t=>{!l&&e.open&&c===n&&!n.signal.aborted&&(p.textContent=a+` · `+t)};n.signal.onabort=()=>{l||(p.textContent=a+` · Test cancelled.`)},r(`Starting…`);try{let e=await d.call(t,n.signal,r);r([e.summary,...e.details].join(`
`))}catch{r(`Unverified. The test could not finish. Try again.`)}finally{if(c=void 0,!l){m(i);for(let e of o)e.disabled=!1}}}}return d(`Test device`,`Screen`,t.run),t.runVR&&d(`Test in VR`,`VR`,t.runVR),{cancel:u,invalidate(){u();for(let e of s)e.textContent=``},dispose(){l=!0,u();for(let e of o)e.onclick=null}}}var o4={high:1,medium:.8,low:.65},s4={backend:[`auto`,`webgpu`,`webgl2`],profile:[`manual`,`performance`,`balanced`,`quality`,`auto`],shading:[`original`,`realistic`,`cel`,`anime`],renderScale:[o4.high,o4.medium,.75,o4.low,.5],shadows:[!0,!1],brightness:[85,100,115],filter:[`pixelated`,`auto`],subtitles:[!0,!1],uiScale:[1,1.25,1.5,2],reducedMotion:[!0,!1]},c4=e=>`maverick.graphics.`+e;function l4(e,t){if(e)try{let n=(t===void 0?window:t)?.localStorage.getItem(c4(e));if(!n)return;let r=JSON.parse(n);if(!r||typeof r!=`object`||Array.isArray(r))return;let i={};for(let e of Object.keys(s4)){let t=e===`renderScale`?`scale`:e,n=s4[e];Object.prototype.hasOwnProperty.call(r,t)&&n.includes(r[t])&&Object.assign(i,{[e]:r[t]})}return Object.keys(i).length?i:void 0}catch{}}var u4=`
[data-maverick-shell] {
  position:relative;display:flex;flex-direction:column;background:#080d15;color:#e9f4ff;
  box-sizing:border-box;width:100%;height:100%;border:1px solid #344457;border-radius:10px;
  font:500 14px/1.4 system-ui,sans-serif;overflow:hidden;color-scheme:dark;container-type:inline-size;
}
[data-maverick-shell][data-full] {position:fixed;inset:0;z-index:2147483646;border:none;border-radius:0;width:100%;height:100%}
[data-maverick-shell] [data-maverick-bar] {background:#172333;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 10px}
[data-maverick-shell][data-full] [data-maverick-bar]{display:none}
[data-maverick-shell] button,[data-maverick-shell] select {
  font:inherit;color:inherit;cursor:pointer;background:#223347;border:1px solid #44576b;
  padding:6px 10px;border-radius:6px;min-height:34px;white-space:nowrap
}
[data-maverick-shell] button:hover {background:#364b60}
[data-maverick-shell] :focus-visible{outline:2px solid #73ead6;outline-offset:2px}
[data-maverick-shell] [data-options]{position:absolute;z-index:10001;top:4px;left:6px;
  font-weight:750;color:#8af0db;background:#142932ed;border-color:#35635e}
[data-maverick-shell][data-full] [data-options]{left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top))}
[data-maverick-shell] [data-title]{margin-left:110px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-maverick-shell] [data-shortcut]{background:transparent;border-color:transparent;color:#c9d9e9}
[data-maverick-shell] [data-shortcut]:hover{background:#304057}
@container (max-width: 390px){[data-maverick-shell] [data-shortcut]{display:none}}
[data-maverick-shell] [data-stage]{flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;container-type:size}
[data-maverick-shell] [data-surface]{isolation:isolate;position:relative;overflow:hidden;width:100%;height:100%}
[data-maverick-shell] [data-surface]>canvas{display:block;border:none;box-sizing:border-box}
[data-maverick-shell] dialog {font:inherit;color:inherit;box-sizing:border-box;width:min(360px,94vw);
  max-height:90dvh;background:#142030;border:1px solid #42556d;border-radius:14px;padding:20px;
  box-shadow:0 12px 60px #0008;overflow:auto}
[data-maverick-shell] dialog::backdrop {background:#030912aa}
[data-maverick-shell] dialog label {display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px;margin:16px 0}
[data-maverick-shell] dialog input {grid-column:1/-1;width:100%;accent-color:#75e2cf;margin:0}
[data-maverick-shell] dialog output {color:#8af0db;font-variant-numeric:tabular-nums}
[data-maverick-shell] dialog strong {font-size:1.2857em}
[data-maverick-shell] dialog>strong {display:block}
[data-maverick-shell] dialog[data-large] label{grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere}
[data-maverick-shell] dialog[data-large] [data-row]{flex-wrap:wrap;overflow-wrap:anywhere}
[data-maverick-shell] dialog select{min-width:0;max-width:100%}
[data-maverick-shell] [data-subtitles]{position:absolute;z-index:10000;bottom:5%;left:50%;transform:translateX(-50%);
  background:#000e;color:#fff;text-align:center;white-space:pre-line;overflow-wrap:anywhere;max-width:92%;
  width:max-content;font-size:1.2em;line-height:1.35;padding:.2em .5em;border-radius:4px;pointer-events:none}
[data-maverick-shell][data-reduced-motion] :is(button,select,dialog){transition:none;animation:none}
[data-maverick-shell] [data-row]{display:flex;align-items:center;justify-content:space-between;gap:6px}
`;function d4(e,t={}){let n=e.ownerDocument,r=t.aspectRatio;if(r!==void 0&&(!Number.isFinite(r)||r<=0))throw RangeError(`Invalid aspect ratio`);let i=o4[t.initialResolution??`high`];if(!Number.isFinite(i))throw RangeError(`Invalid initial resolution`);let a={master:1,music:1,sfx:1,renderScale:i};for(let e of[`master`,`music`,`sfx`]){let n=t.volumes?.[e]??1;if(!Number.isFinite(n)||n<0||n>1)throw RangeError(`Invalid `+e+` volume`);a[e]=n}let o=n.createElement(`div`);o.dataset.maverickShell=``;let s=(e,t,r=``)=>{let i=n.createElement(t);return i.textContent=r,e.appendChild(i),i},c=(e,t,n,r)=>{let i=s(e,`button`,n);return i.type=`button`,i.setAttribute(`aria-label`,t),i.title=t,i.onclick=r,i};s(o,`style`,u4);let l=t.controls??{},u=c(o,`Maverick options`,`Maverick ▾`,I);u.dataset.options=``,u.setAttribute(`aria-haspopup`,`dialog`);let d=s(o,`div`);if(d.dataset.maverickBar=``,s(d,`span`,t.title??n.title).dataset.title=``,l.audio!==!1&&(c(d,`Audio settings`,`Audio`,()=>{I(),_.querySelector(`input`)?.focus()}).dataset.shortcut=``),l.graphics!==!1&&(c(d,`Graphics settings`,`Graphics`,()=>{I(),k?.focus()}).dataset.shortcut=``),l.display!==!1){let e=c(d,`Maximize`,``,ne);e.style.cssText=`width:42px;display:grid;place-items:center`,s(e,`span`).style.cssText=`border:1.5px solid currentColor;width:11px;height:10px`}let f=s(o,`div`);f.dataset.stage=``;let p=s(f,`div`);p.dataset.surface=``,r&&(p.style.setProperty(`--maverick-aspect`,String(r)),p.style.width=`min(100%, 100cqh * var(--maverick-aspect))`,p.style.height=`min(100%, 100cqw / var(--maverick-aspect))`);let m=``,h=t.accessibility?s(o,`div`):void 0;h&&(h.dataset.subtitles=``,h.setAttribute(`aria-live`,`polite`),h.setAttribute(`aria-atomic`,`true`));function g(e){if(m=e,!h)return;let t=a.subtitles?e:``;h.textContent!==t&&(h.textContent=t),h.hidden=!t}let _=s(o,`dialog`);_.setAttribute(`aria-label`,`Maverick options`);let v=s(_,`div`);v.dataset.row=``,s(v,`strong`,`Maverick options`),c(v,`Close options`,`×`,()=>_.close());let y=t.saves?.mount(_,l),b=(e,n)=>{a[e]=n,t.onSettings?.({...a})};if(l.audio!==!1)for(let e of[`master`,`music`,`sfx`]){let t={master:`Master volume`,music:`Music`,sfx:`Sound effects`}[e],n=s(_,`label`,t),r=s(n,`output`),i=s(n,`input`);i.type=`range`,i.setAttribute(`aria-label`,t),i.min=`0`,i.max=`100`,i.value=String(Math.round(a[e]*100)),r.value=i.value+`%`,i.oninput=()=>{r.value=i.value+`%`,b(e,i.valueAsNumber/100)}}let x=t.storageKey&&c4(t.storageKey),S=l4(t.storageKey??``,n.defaultView)??{},C=[],w;function T(e=!0){if(a.brightness!==void 0&&(p.style.filter=a.brightness===100?``:`brightness(`+a.brightness+`%)`),a.filter&&(p.style.imageRendering=a.filter),t.accessibility){let e=a.uiScale??1;o.style.setProperty(`--maverick-ui-scale`,String(e)),_.style.fontSize=14*e+`px`,h&&(h.style.fontSize=17*e+`px`),_.toggleAttribute(`data-large`,e>1.25),o.toggleAttribute(`data-reduced-motion`,!!a.reducedMotion),g(m)}if(e){if(w?.invalidate(),x){let{renderScale:e,backend:r,profile:i,shading:o,brightness:s,shadows:c,filter:u}=a,d=l.graphics===!1?{}:{scale:e,backend:r,profile:i,shading:o,brightness:s,shadows:c,filter:u},f=t.accessibility?{subtitles:a.subtitles,uiScale:a.uiScale,reducedMotion:a.reducedMotion}:{},{renderScale:p,...m}=S;try{n.defaultView?.localStorage.setItem(x,JSON.stringify({...m,scale:p,...d,...f}))}catch{}}t.onSettings?.({...a})}}function E(e,n,r,i,o){let c=s(s(_,`label`,e===`renderScale`?`Resolution`:e===`profile`?`Graphics quality`:n),`select`);c.setAttribute(`aria-label`,n),i.forEach((e,t)=>s(c,`option`,o[t]).value=String(e));let l=t=>{a[e]=t,c.value=String(t)},u=S[e];return l(i.find(e=>e===u)??r),e!==`subtitles`&&e!==`reducedMotion`&&e!==`uiScale`&&C.push(()=>l(r)),c.onchange=()=>{l(i[c.selectedIndex]??r),e===`renderScale`&&O&&!(t.independentResolution??t.initialResolution!==void 0)&&(a.profile=`manual`,O.value=`manual`),T()},c}let D,O,k;if(l.graphics!==!1){if(t.shading){let e=t.shading===`original`?s4.shading:s4.shading.slice(1);D=E(`shading`,`Shading`,t.shading,e,e.map(e=>e===`original`?`Original`:e===`anime`?`Anime`:e===`cel`?`Cel`:`Realistic`))}t.backend&&E(`backend`,`Graphics backend`,t.backend,s4.backend,[`Auto`,`WebGPU`,`WebGL2`]),O=t.profile&&E(`profile`,`Preview quality`,t.profile,s4.profile,[`Manual`,`Performance`,`Balanced`,`Quality`,`Auto`]),k=E(`renderScale`,`Render scale`,i,s4.renderScale,[`High · 100%`,`Medium · 80%`,`75%`,`Low · 65%`,`50%`]),t.shadows!==void 0&&E(`shadows`,`Shadows`,t.shadows,s4.shadows,[`On`,`Off`]),t.brightness!==void 0&&E(`brightness`,`Brightness`,t.brightness,s4.brightness,[`85%`,`100%`,`115%`]),t.filter&&E(`filter`,`Pixel filtering`,t.filter,s4.filter,[`Pixelated`,`Smooth`]),c(_,`Reset graphics`,`Reset graphics`,()=>{C.forEach(e=>e()),T()}).style.marginBottom=`16px`,t.deviceScore&&(w=a4(_,t.deviceScore))}else for(let e of[`backend`,`profile`,`shading`,`shadows`,`brightness`,`filter`])t[e]!==void 0&&Object.assign(a,{[e]:t[e]});if(t.accessibility){let{subtitles:e=!0,uiScale:r=1,reducedMotion:i}=t.accessibility,a=i??n.defaultView?.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1;s(_,`strong`,`Accessibility`),E(`subtitles`,`Subtitles`,e,s4.subtitles,[`On`,`Off`]),E(`uiScale`,`Interface size`,r,s4.uiScale,[`100%`,`125%`,`150%`,`200%`]),E(`reducedMotion`,`Reduced motion`,a,s4.reducedMotion,[`On`,`Off`])}if(T(!1),t.repair&&l.repair!==!1){let e=t.repair,n=c(_,`Repair game files`,`Repair game files`,async()=>{n.disabled=!0,r.textContent=`Checking game files…`;try{let t=await e();r.textContent=t===`deferred`?`Repair postponed.`:t===`current`?`Files are current.`:`Refreshing game files…`}catch{r.textContent=`Repair failed. Try again.`}finally{n.disabled=!1}}),r=s(_,`p`);r.setAttribute(`role`,`status`)}let A;if(l.display!==!1){let e=s(_,`div`);e.dataset.row=``,s(e,`span`,`Display mode`),A=c(e,`Fullscreen`,`Fullscreen`,ne)}let j=!1,M=!1,N=!1,P=!1,F=()=>n.fullscreenElement===o||j;function ee(){o.toggleAttribute(`data-full`,F()),A&&(A.textContent=F()?`Windowed`:`Fullscreen`,A.setAttribute(`aria-label`,A.textContent),A.title=A.textContent)}function te(){M||(p.querySelector(`canvas`)??u).focus({preventScroll:!0})}function I(){M||_.open||(y?.(),u.setAttribute(`aria-expanded`,`true`),_.showModal(),P=!0,t.onMenuChange?.(!0))}_.onclose=()=>{w?.cancel(),!_.open&&P&&(u.setAttribute(`aria-expanded`,`false`),P=!1,t.onMenuChange?.(!1),te())};async function L(e){if(!(M||N||e===F())){N=!0;try{if(_.open&&_.close(),e){try{await o.requestFullscreen()}catch{j=!M}M&&n.fullscreenElement===o&&await n.exitFullscreen()}else j=!1,n.fullscreenElement===o&&await n.exitFullscreen()}finally{N=!1,ee(),te()}}}function ne(){L(!F()).catch(ee)}let R=e=>{j&&!_.open&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),ne())};return n.addEventListener(`fullscreenchange`,ee),n.addEventListener(`keydown`,R,!0),e.appendChild(o),{surface:p,get settings(){return{...a}},get fullscreen(){return F()},setFullscreen:L,setSubtitle:g,cycleShading(){!M&&D&&(D.selectedIndex=(D.selectedIndex+1)%D.options.length,D.dispatchEvent(new Event(`change`)))},dispose(){M||(M=!0,w?.dispose(),n.removeEventListener(`fullscreenchange`,ee),n.removeEventListener(`keydown`,R,!0),j=!1,_.open&&_.close(),_.onclose=null,n.fullscreenElement===o&&n.exitFullscreen().catch(()=>{}),o.remove(),P&&t.onMenuChange?.(!1))}}}var f4=`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACIZSURBVHhe7Zt3XBbXtvf303novfdeBaQjvQsIUkR6ERCQIh0pGrFiw4IlGmONxt67sZeoiSb2HpWgRpNojMa6fjPvB2/u5ybknHvOPZ97zvt+zpvvf8+evWfWb81+1sxeew1jf/Inf/Inf/J/DX3GmAtjzI8x5s8Y688Ys2SMKfbt+O+GkrGR8Wc+voHPo2IS+MSUoXzCkHQ+fGA87+0X8NrK0uZbdXWV3L6D/p2o8fYZwF+5dpu/dutb/mb3d/ztnsfc+Rv3+K+v3uHHT5rOy2TSJ2pqahp9B/47oCQUCrtHtY3n73z/DCe/vo5TF27i9MVbOHjqAnYd+ZK27TsBZxd3XioVj+o7+O9A0LfhX4UKY2wIY8yk74HfIhYLq0zNrfgDR8/gzNW7OHDmEg6dvojDZy5i58HPsWbHIdp95EuMqKznRULRQ8aYrO85foM2YyyFMabV98C/mnATE7NrxcOreF//0MeMsaq+HRhj/RhjExhjT3Lyi3DxRjcdOXcVpy7ewukLN3Gk1wEHPseGXYdp2dpdNGveUujpGfKMsfW/Bsi+pOvqGd9LG5rH21jb3RMxlti3w78EBQWFejd3L75kRAM/cXIXrd+wgy8aXsGrqGkcYYx5iUSiaMbYXgNDU4oaGM8XlYzgd+w5RKfO36Azl27Rlds9uPPtI3zT/ZBOf32Ftuw7RtPnLqOJU+ehuLic/ANDeVsHF15RRfUoY2ywhoaSs0Ao2eLW35dfvnIdv//QaYyfPIt3cfXgpVLpmL72/VNRU1NbEBQcxZdVtfBpOWWIS8lFfctEOvb5Ocycs4DX1zfkTIzN+PqGVv6Lcxf4G3fv05HPv6I9h87QmUt3cKP7Me4/ekLfP/6RvuvpoatXbtChY2do8apt1DRmGuUOq6Sc/DKqbRrLDSuu5G1tnXgFuTKlpmbzJ06e406c/gqzFizD5M65aP5gMu83IIRXVlJe0tfOfwYiNTX11UPTc/kJHbO4IdmlGJiYhfiUPAzNLUfjuFk4cuo8rVu/jd+0fS/37aOn9Pz1Ozx/+RqHj5+hrplzaGJLG40vzKPFRRG0oyaADrWGYnu5P81JD6W27AyqLS1DcWEZFQyvoRHVLTRp+nzqmr+S65g6lz/95UXs2nuUFiz5FOOmz0dJTQuyS2tQ3TqBC4uI5dXV1Nf2hpu+Rv9vIdHT01+VOjSHnzh1LkZUN6O4oh5puaUYmjcCg1JzUVTRhNmLPsXmPcdx7NwVXLz1LY6eOotRraPh4+WNfrrqNMmV0cUPGD3fpU3ctRHEdS8g7rQ7PV3N6IsRDHnmAjhaWJB/2EAU14/F3KUbaPueIzhx+jy27jyEroWrqH3KPBSPbEHm8GoMyizC0PxSFJbVwdc/hLfQVvoy01ayr8BeeCTXTrh/iL1wW4CR6GNrZWGTiLFBfytY/1XkcunIgAFBfMuYycgrHknlta2ITUxFamoOsoZVI2t4DRWVN1Hr+Fn4+JPt2Lb3CJVWVkPH0BRiBRWYmlhgsI87pkYZYcMwHdpa5UwHJkfRoZkJ2FbjhU+Hm9HKdC3UBdnC2cEZqjrGkOoYwz0mmeZ8spmOn7qApZ9sRsesxShvmoCE/Cp4x+Uiq7CS/AaEUHxKDuXmlVKoiy2fYy3kO/2F/J4EEX9nmJD/sUrAX60U8ltyRHx7qPDnZCPB7r76/iYymSzf2NCITxuag7TsQmQNK4O9swc+238Mn65YTRERCTQ4oxSVjZPRNnYqnPt5kERBiQyMzMjBw4/sfYLIxtmNLO2dyM4njEILy6l6wQJM2bABSS1t5J+cTlaegTBxcIOlmy8cfUJg5uIDqZ4FBEb2lNU8EQtXbkRZ42T4Dq2EZWgelm8/Rrev3iB7GycKi0mimPAYzlhD5S1joiGMiZLM5IKp4brCa/P9RfybKgFxY4XEzxbxz+fLep8y/2OUlJVUetzdvfjMvBIKjoiFo7MHXbt+lziOo01rNyM0LA7BkQnQ1jEkDU1dsu/nSQ4e/qRr7UiKFg6kEBRL2q1TyXbvCfK9+wjNbzksIg5Jz17B7osrUJ27ipRyayB1DSQ1U3tYuAXAzi8KOhZOYEpacIjLgHvBeLjnd+Dg6asgcHT2i/Pk4tSfPH0CycvVjVdTlB7vY7dMJhJMaHAQcNQsBDoE4D4SoE+fvw+ZTDZFX0+Pj4xOgI1DP0pIGEpHT1+kM19dx8s3HC5dvoHIsHBiTEJmNs6wdHCDqp4JZM6+pJhSQvL6yaRS0w7lYRWkkVlEhmkF0M8ohMaQfCgOLYC0uB6yigkky20mqf9gkps7k5a5I3Rd/CEzciCmYE3RzR/izpNf8I7rvd5NLF25iZKTM8ncxIwsDA14FSV5dV+7GWNxlY5C7u00EdcrHhvYP+YAxpipXK7wwtLaltczNKOGxg9o0brd6FiwGg+++xEPfvgF3z99gTFjxkNVXRdKKprQdfKCVvRQUgqJI7GdC0n0zUhiYEliM0eSuPiT1D8aYkdvkpg7QWxoDaGRLYncgkghPIs0glJJbOFKTN2KmHMSjf70MDiOw9s3b/GOOCxbuRHN7Z0oLakmbSVFXltV+bVMJjP/jb36TjI2u8NfQD91iDhuvZhwVAF0We8fdoC1hqbmC//AEE5X14A65yympo55KGuehkMnv8aLV+/w/dOXvX8J7Nm1G45OrqSgbQZlcwdItQwhMbAimZ0HFL0jSR6WTIqpw0m9rBkKqUWQhAwmifMAkli7k1DPgoT6NiRxCCBmPAA6A6ux+XLP+/Ny9O69E+7e60F10yRUj5qE1rYOmBmZcoZ6+u9kMlGkHmNKMYbCDyYHCR53Nwl5fq2I5zZKQPuUQJ9rALes/jEHyGSytSHh0fyA4HCyt3ehj5ZvQEXrVDRMnIfOj9fjwXc/AODw9u1/GNl9r5tSh2SBCVUhNHaAzGkAZAEJpJRfR8q140i5fSbpL1lLKpMWkGL9BFLMrSFJYBKJ7PyJ6TsRU3TGgKoPcfa7X/DTk5/R3fMYPz9/BdA7fLJ6I6pHTUZ5/ThMmfYh+rt5w9bOiVdXVz9kJmeD0y2Er5dECfgD6UL+boWQo8kC0BwGWstAX4n+IQe4GJmYcelZhZyugQlSkzJo5fo9aJw0D+NnLcGcpRuwff8JPH78BK9fv8ODR0/f/yV+eslh+pyPILPxB+sfS5LEYhJlVJOoop1knctJe/0+Ek5ZDHHFOJIUNJAsu56Yawwx2wQqXbAPPc9e4cKl2zhx9jou3XyAnodPsHPnfkzt/BCjJ3ehrm0qOmYuRkJ8MlnZOMDZzp5XELKMXxdpAQYiNmOovvCXB3UCjlvNQPuE4M4o/88dIJVKP/EfEMoPjE8lJWV1TJk0HR+v2YHJc1ega+kGLF+/B1v2HsPxM5fom7sP8OjH57jR8xTX7z/DG46j3lWfS1wRWFAesdYuUt53mjy6H6P4+Rty6/mBFHefJFY9hVhEIWkOrMT8/efx47Ofcfv2PRz74irOXbuPG9/04OChY7Rw8WrMnrcMU2YvRtvE2Rg/dT7qymtIR0eXgry9eV0V+bnf2j5YT/Dg6VQhz+0VgDsjxs+TJfTb438PnsrKyq+ioxM4Z1cvMjc2w/bt+zB/2QZ0LVmHpet2Yeve4zjy+Xm63f2IuhYswZQZC/D46Ut8++QNbj96gRcchx+ev0bx9NXExq0g2ZnrZHqthwbceUw2V7tJ5dwtYnM3U//SKdh65Dy+OHsRR06ew6Wrt/Hto2f46usrKMzOp7179mHf/iNYuXoz5n/0CaZ0LkLHrI/x8dwFsDPUo0BPTziZGfU+55N6DTdnwsq9GQKeO8jAXZLQLwtF/GQb9ne9BxgwxgqNLax3+YVE/BIZE89HRsaTgaEJxQ/wo88Pn8S6rfuxav0ubNtzFMdPncfVG910t/s+JaemITEpG2PHTkP3wx/x0xsOd394hUcv8T42rNh/jrSWHKLgH37BxxxH+a/ektrhC5SyYDtt2HIAy1ZuwZJV27B++0FcvtWDL09/gbTYQeRq44B1a9ah+85dHD5wGJs3bcfijz55/zTYveoTinEyIxdrS4r2duNcrYxf2SlLd8/0Yz9xOwXg7qoRv0HGT3MTfO+hwn43Q/6Aqqp6mY9/4E/Dqhv4urEdfGPbRD49Zzh5ePtDS1OL2ouyadnsebR7zyEcPX4WJ059javXvsHrN++wfu16cnHpj5EjapGbOQx11a04f/EGfn73H07o/ukNiONw7eFThO+7DOvbP5DFubvUvPEg5s9fgaaxMzFhxkfonLcKh06ex+4t25E9MAYZEZEU5+eH3KxcvH7+DDcuXsDJw0exa8tu2rtjH+a1NWF08gB4GGlQdlB/ak0I5FcNlPJvNynw3I9+xG3V5hZ6C17KGfMM0Gc1fTX/DnV1rdN5xeX8sLIaRMYkwss3GD4DwsjNw5cstNXooxFJtLJrIU2ZOJ1OHj+Db3se4enTn8BxQGn+MDg69sPohmaMq2+h8txCVBVW4PiRU3hBHLqfvMbN71/i6RsOz1+8RtuJa2hYtA5N1W3IL21EWW07qlunY+O2g9iwZAmKYqOoPGEgdRYPRW50IOysHOjG5Yt4+fMT3LtxHRdPn8HM0a2YUV2KPU3RFGKiQMP7G9HeREbcIWPi3haA22HCfezDYCgUpvXqC9CV9AbJv4qinoFBd2j0IN4nIJyCwgdSQHAEfP2D4dDPk4Lt9WhFSSx9sf8ArflkI61YsoauXLn5fmqf/+IMRXp7QV9Xj3R19NA5bjwWTZ6E1opKtIyoxq4N2/Dkl3e4++QNrj98ge/fcPTkwUPkZRYhZWghsvIrkFvWjOWrtuKTmdNRGR+BDzKTaEtLIdUkeEJTRZmsrexp6qTJ798Jnj1+QLsWz8OcplocWLGILo4JpFp7Rsdz2Dvu6zDiMBZYb0Lb4xS4EMP3kd+xr9i/hJWlheWrQYlpfEBwRG9mhgKCwigwMAROTm40Kt6O9jRl0J5PVtHFr67Qxcs36cbNOwDeYWprMyK8PUlNVYMYE5KWnhE6RrfRptnTaX5bC2Y0NGLT8tX4/skL9DwjdD99R9dv3aPUIXlISMp6n1P4cOEKrJw4GqPT4jCnYAiOTSnDqOxgCIUCkogk5O/hSYnhEfT9/XvoOX+MPt+6Gmf3bcG13cvx3ThnfD+REfddPXGvptLLxVpYHCTHYFcruJrq8CpSNrCv2L+Et7WlFT8oMZkLCougoNAICg+PRHhoONyszLG+2InOzmzC9DHjseLDZfRDzwM8uHcPJw4cQFZcDDy8AomJZCSSqxITKZJM04TGjx5NX66eT1tmjMWy9iZsXjAXD3se4Nk7jm7dvU8JSZkUm5xPH85egBUt1ejMTcK6kVm4MK8C9blhYCIpCRVUiIkVKMDVCSHubrR77XJwrx7g5bNu/HjhEB7ODAY2WYF7MxXctyXoaWKYE6BGQz0sKdbbFW5WJrxcypL7iv1LhDjYWPI56alIiIulmOhoxEZGICooGCluhngwL4bOzGnD6MqRVFZSg/axHVi2eCW6pnTSoIgYMrd1JSZRJomaLkm0TIgp6xFTNkJjfR16dn2Es4vHYu+cMdj94Qw8+OYW3b3/mFIzh2NR52ysaanEshEZODCmAN+urKeqrDBiIjkJNAxJomUEJlclNytjSh7gjdktlbh5ZDt69i3Gq1UBoDNR4J63gvZ50MEUhtr+ukhyt6RYDwfE+3v13jxeKnqfSf6bhLnamvPjS4agJHkg5SdEUs6gSCT6e2FiohW4/Y20fnQ1cpKSkZVThPT8coxsbEddVQNioxOhoW1ITFmHpHrmJDbvD+GAHLB+0WBKxqisrsGb00vo8faJdHHVRDqxbBrdPneC1i9ciOV1JVhfPwxfdpbj0ZYWFKdHEVPQJOYcQiIbH5Ia20CqqUsm2ipUEtKPJmTF4dasLHq20hbc/Qxwd9LArTKm0+lqlGiihIFuloh0d6SA/q4YFB6GfrbWvQ5I6Cv2D4jFLMjJ0phfVBvDrW4eSF0lkdQ2NAqZnvbYWe8G7ngHJhTlIzk+kZJTMhE/OB3VtW3IKRwJz6BYEihqkEjbjGSmjiS28YMweyrkB+4Q6xdJTMuasmtb8Pb6Rrw7M52+OziXvvtyJw4umIxNY0bg8oI6+nH3GBSkRIApaJGkoIUkXTshsAmEzNqVNA2NoCFXxJhgI5xr1AX3pSe47xPB7XJD93hr7GhIoqVDfSjaUpU87G0oyNsHoUEhNDAkmLc0MuDFYrHnrzIV+sj+L9TUmIaWqtIJKz01PjvAmJ9T6EorqoJRN8CcvlkYSD1bxlNJUhJSEpIoZfAQJCUMQWNNCyLTS0i/nx8JlLRIYmBNEs9IEnomEotqg8t9QLljDTETN2KGLoipasXz706D69mH199+gS/XzMWdDR347sAsDEkIB9M0BLMOJb1j35Dyh1tJ5BJGOl4DyNlID6N8hHi0XAvcIxdwp5zxdLY1dpX6oWVILKoz0mhTbT5lOOuSnYUl+Tg7c44WZry2uuobZWXFWb/ZbMnpI/sPiMViYbmKRHxbV0mBXIzVqdpPk17tzaADM5upYFAssgcnI3twKsqz8tBc20zeAzNIzdACInV9iE2dIIvJIcW6GcS8R8J483XE3HkGFtdAAhsfYibu8B/xAT18cg/c20f46dw2XDuxlgIGxZNA14SYUzApV80lk+5fiKWPJO2AOKoaFo5zHWrgbhmD+9oYl5sVsSnXGZ15yagYHIOixHhU5ebRrglNNDXaFiYaqtBQlJGyTLxWSSLp3Zz5TwRS2e/XCv8dmnKx4I6VioybnGBC3MlazBtZjOLEOJSnpaIiLQ1zmurRWFYG5wHRJFZUh0TDABJzZ0gDkiEbs5wE4eUQ5CyksIdvYLL9LLGIMmLOgcQcgmBXOR0Pfn6By5fOwiwlD8zcmQTeMSTO+4Csb78kwdz15B/ihZ3jTcBdMQN30ww3Jiij3k2ANCcDpIX4ojItBbnx8RiWkoLKzCxsnDgWu8uC4Kwj5+UySe+OVF9iAkLi/661gKqNmnB7oqkYxhJGKxoD6O2BiZgyLBN1GckYk5+BScOysWFKO0amp8DRqR8J5aok1dDvzeyQ0MoTwrgiCJLLwLzSIBuzAW6vONgcvU6CtGZi/ilgflmwmrEVxvUzwXxiweILiY2aQ3ZXniBm5w7Ma7UH95kquMuauDtfHeMGSOCtLoa6RExeViYU4uuFEfn5KEgdgorMTLTk52Hd5PG4OzODS7aX94oM7iuKCaR75y/d+DcdoOulIzw120/Me+uIeTNFMV1bMxT3t07CtII0TCzMwNyKfGxuq8TuznZUxoXCTF+XFFS1SUnXhCTaxpAY2ULkGgzRpCUQD2sHC8iHuHoB3K59R+Y9P5P93nOk0rkKbNqnYDNXQenjLdA8ep3CLl2k5QdG4vkOxfdL13vrHNCZaoYgEw2YaqpBW12F1JXkZGliAg9Pn/ezr214McYWF6Kzogybpo3D008bMT1ah5cwVtBHl5utZxj37Je3/60DNPx1heeODxLw2VYingnEW5OcNJ+/u9jAfbW0DXNKs7CopghbWobT420z8NnUWlSEe0BZUQmq2oakbWYPRS0DkutbkMzKhaRxhZCuOkaivAZi/ROJpTRBad1RDHz4hIpfAxNecKh6yiHj5nlsPl4J7rgmuMMMtyZL0Vg7EI7FNdC3ticzA20y1FInDV19qGhoUe+izMfLnybU1WLdpHZ0VY/AitZaHOgai2cH5uN4oztvp8jW/FaYQKS8rGPZNv7i/Ud/NSEi6acmOHolR8B3+Qp5kUA0vTcX0JJoAe7xHO7zrmasrMvHgY5qurVxFj6eUI+JGaHIC7AhoViBNHUMyMjBA9qWztTrBGUzO1Kx6UfKcdmkMH4JiTtWQDi4hFjCCGIN80i2bA9qD6/FnkNDgANK4HYwnJ2kjNLBLtCrHguVlpnQ8/SHmpEZqekZkpq2HnRMbaCmbUAKCnIaFBqJ1OgYzG8fjcPzptD+aaNwfuUEPP9yHX5cm84PspZ09+7p9ApTZMxAzcrjRUDnRl6UNekvzwAjqeCjU3lC/kGhgLdTEl3pbdNkrHp9ewzPfb+Gzs2tp6urxtHZT2dQXX4mBTg5kJ2RAWmrqpCKsur7vQB9czuy8Y8hXTt3UtU2IF0bR6hZOpCCfxxJmmeTxoqD5LHkU6qYkEqnV1iA28aAtQwbx9th0JAoaKWVQ9w6D/IJc6AaMhCqxpakom9Cihq60HXsDwM7N9LQ1icFuRJpqavD1swMHo7OmFJTiju7FuGHA/Px/OIucBfGcQ0Rmr1CvXt1aCkoj1JIqOJZ5gc8c4r8owNEjKXODhXyXKeQa+8v6O0Q29vupCDcenH7JJ778TCeHF9MG2aNoaGhgeRtY0FGWuoQCwUw1jckRxsHUtPUIW09Y7L1CYPX8CZYhkaTmpYBSXQsYWhiibQAE6yZ60c440DcYWVwR/rjzIlJGHrkMFS2fQ7Zwo2k0bGQ1HPKSM3GCRoOrlC26Qe5lglp+w+EWdhg6Jnbvb+GqpoWqatrQi6TwdrYCD4OdhiZmYhbB1eBe3ET3ItdWFXnzCv9WrOgoWl0VWbg9KNA0WC+mIn/UHegmGgouP1mioB/0yLgkwwEN35tl0RZa915+egM/+z+ZeqoKqKBLg7kYmpASjIJ5BIxtNVUoK+pgYSYeHJxdCMDfSOytLAjt5RCRJY2IDXcHV1ZctzpEoPbJwK3ToAjDcpUVZlAEau2ofDSfYSfukhWC1eQTkkNaQwIJ3UrR1IzsYaSliHk/YOhM30RzNtmQd8jEHq9M0LLkNx9AuHi4g4VJWXIpBJoq6rA08YcGcE+2L9yHjjuGS5vLuZd5GxnrxC5qqqnEmN6v5f9KxqMZaxJFfLcWgFejhbyyQaC99O/t3StPiWUnty+wNemJJKvtRkZqCqRkkRIplpqZKKlDjNdbZgZGsHVzpma8oZRrKsThvtoYUmOInV/qEHcNhG4LQq42KGOiREyBNsYQNfWDSp+0aQZkwqVtEKoRaeQhnsAqTu4k4qVI6kaWZCKvhmp9POHetMMOH1+iVyHV5GxrTtUDSzJ2ScYqbnDYWRsDhNj0978A9RVVUhdrgB7YwM+vr8T1k4Zh7d31/GDnVQfMcaUf6tXlDiyt3jjv/BRFq240y7iuZ0C4hYLuI0JQr4/Y6N7S16mFGXwozLSyFBDjSRCUW82laRCGTnoaFGgsRZiLLVQ6qNLs5PV6eokHeLW64Bbw8AtZXSjTURzEjWoOH4AuXoFkIaTL2m4+UHHzQsa9v2g7OYLlcgEqPmEoFe8qo0zadi7k5aTN2n7RJB+UjFpJBeRduBAMolKJ3XPUPINT8TocTPg6uYNB8d+sLVzIGsbe7I2MyUNJTmvIBLwptpqfIi1Cb95xihuYl7YH94HRCm1i3/7mwWoibc9nijkueMiwiEJcVsZrjUyflEY4yf7ySnZmNEgA0aZtkIqchFSW4iQNhVL6fZ0OV4ul4DbJAC3juHpbAF9VinDjhpflHqYkaOWBpmaWJGRuQ0Zu3uTVVwaOQyrhkvrFHKZv5zCNu9GycmvMWDjDvLqnEue1c1wyy2HbXgSabsHkoaLD9Ts+kPR0o2kTv40uLEdk2fOh/+AcDg4ucPL2x/e3n7k5eZGelqavW9+25UVFIIVJII5qgqS1z4Wxnx5pCtvoqU27neC+2IiFJZtShHx3D4Rx91SI+5bO+K+9eb4uyE8d9oW3Alj4j7XJ+6kHsefVOW5EzJwOxXweJEcR0bKMX2gIjIdNSjMwhCexoYIc+2HxqIiCguOeB+xdcxsyNTRlZydXeDh5we/9AIkdi1G+5mz+OzhQzSePkXDuuZQbM4weAdHwNbNG3q2/aBp5QKZoTW0nbwpo24MdUyfRxFRg+DlHwz/oDB4+wYgNCwSFsZGvFwmPdG7g/2fmpSlUnsFiWi2ua7GS3MD3UO/V/xHxL6qghUfDxLzD+Yo8O/2G/H81348fymWf3eiP//zFmP+zhx1/lCtIr9siPinEf2ElGihSsEWxrDSN4apoSlsrG3h7+qEKB83RAUGIiYihprqm2h4aQV5+AaSqakFRbvY0ihvTawcLMaydB3srnDBha5EbKvyxMfpeliRqoAyN0242TuQnpkNGTv1h+/gdORVN1NsUgY5uHhSeHQsogYmIDQyBkEh4YiMjoeLSz9eKhat7CvqPVKpja6upm/f5r+IJmNRCZqCaSMd2ZY2T7b3g/5sR5UtW5quwcbFSFieFmOejAlzNJSUuFAXW7i79CNPTy/yCwhCRGQUYuMGYVBiCpKHZGJwWjalDM2lhlHj0LVgKdXUjUJGfDwmRprStVYh/bRagncnY8Ddmgx8EYtXWxXQPY5hQrAuIgKCkZSaRZmFZRSZkEYurj7k5OpJvgEhCI+OQ2RMPCKi4xAdOwix8YlISEjm9XR1X77fB/lnoyQVr4gL8OUzh6QhMCTiv4wYnIL0zBykZ2Yjp6CYaupaqW1sB9onzED9qDGor29GS00TFkzowOopHTjYOQqXPirDo70NuLOmBmdnlWLN6GrMGtOG6mEFiB44CP29/OHu6UfB4bEUHhWPmLjB7+9+3KBkxCemUHxCMmJiB6G4qBQxEVG8TCLq7Gvv/zpqSrJ2WwtzPn1oJp+TV0wJg9OQlp6NrKx85BUUo7GpmSZP7KCggGAkD07hpk3rxIRJ01BeUYvU1Cxkp2ViVEUVutrHYHXXTNqxcjkWTu/EpKZGjCwsxJDUdMRHRiEmPAq9AsPCo+Ds7Ias7GFUMqKaklLTkZqWicysXKSlZ6GgsAQZQzN4W3NzXklJqa6vvf8UxELhB/q6unzy4BS+srKB8gvKkF9QRmPbJ9HU8eMpwMePV5TLealUxpubW/OREdF8ako6CgvLkJdXjJKiEpSXlKG6tBz1I+tQWlyGwmHFKCgoRkHRCGRk5lN4cATn5u7J6+rqvT+XlbUDX11Vg7Fj2ik3rxAFhcWoGllDQ9LSeQMDfV4sFrb1tfOfikQoTFdVVn4WFhbJt7aN4+bO/ZBam0bB2d6BV1JShkQiGi8UCjOkUukeuVzxrVyuyPdzdUN17SgML63EiPJqVFRUo7KqBmVlFRgxohLlFdUoGT6CtLW0eRUVFV5RUfGCglTaIJdJxsvlcjI0MORLh5dS1+wutLa0ISYqmtdQV30mFArT+9r3L0EiYc5SqeRof3d3flhuLm9ibNpbtnpaLP5Dja+9SCRYqq2lw1dX16NxVBtqahtQNbIW1SPrUFVVg5rqBoz9YDwNTU3nJGLJi9465N9WgIvFYn8FBdkpHW1dPjUllffy9OJlUumx3uXK7y/1r0cgFgtHyaTSM4oKCk2MMWHfDr+iLpPKfs7Jzudnz+rqjRWobxiFuvom1NU1YvTosZg1s4u8PH14sVi0vO/gXxEpKiq2yGSyM2KxsLnvwf/nEYkEi318fPltW3Zg3vyFmDt3ARZ8uBBdXfOwbNlydHbO5nS0dXrT172f0vz70ZuX19PT41OTkviS4hK+srySr64ayRcOK+KHpqXzAf4DeDUVldN9x/1boaysXCoUCrdKJNLTMonsskQiuyaVyr4SCsWfScXihbq66r0fU/1/Q2+Q+6dVd//Jn/zJn/w1/g8uJtfIUQhaDwAAAABJRU5ErkJggg==`,p4=class{constructor(e){this.options=e,this.restorePosition=``,this.remaining=0,this.listening=!1,this.clock=()=>{let e=performance.now();this.visibleSince!==void 0&&(this.remaining=Math.max(0,this.remaining-(e-this.visibleSince))),this.visibleSince=document.hidden?void 0:e,clearTimeout(this.timer),this.remaining?document.hidden||(this.timer=setTimeout(this.clock,Math.ceil(this.remaining))):(this.update?.(),this.release?.(),this.release=void 0,this.stopClock())}}stopClock(){this.listening&&document.removeEventListener(`visibilitychange`,this.clock),this.listening=!1,this.frame!==void 0&&cancelAnimationFrame(this.frame),this.frame=void 0,this.visibleSince=void 0,clearTimeout(this.timer)}start(e,t,n){let r=this.options.target;if(!r||typeof document>`u`)return Promise.resolve();this.parent=r,this.release?.(),this.release=void 0,e||clearTimeout(this.timer);let i=r.querySelector(`:scope > [data-maverick-loading]`),a=Number(i?.dataset.started),o=i?.querySelector(`img`)?.src||i?.shadowRoot?.querySelector(`img`)?.src||f4;this.root||(this.restorePosition=r.style.position,getComputedStyle(r).position===`static`&&(r.style.position=`relative`));let s=this.root=i||document.createElement(`div`);s.dataset.maverickLoading=``,i||r.appendChild(s),s.style.cssText=`position:absolute;inset:0;z-index:2147483646;overflow:hidden;display:grid;place-items:center;color:#edfaff;font:14px system-ui;text-align:center;pointer-events:auto`,s.style.background=`radial-gradient(ellipse,#162f42,#050811 70%)`,this.options.background&&CSS.supports(`color`,this.options.background)&&(s.style.backgroundColor=this.options.background,s.style.backgroundImage=`none`);let c=this.options.accent;s.style.setProperty(`--accent`,c&&CSS.supports(`color`,c)?c:`#29e5ff`);let l=s.shadowRoot||s.attachShadow({mode:`open`});l.innerHTML=`<style>
      section{width:min(72%,440px);position:relative}
      section:before,section:after{content:"";position:absolute;top:-70vh;bottom:-70vh;width:3px;transform:skew(-24deg);background:var(--accent);left:-15%;box-shadow:-14px 0 0 9px #24c5ff22}
      section:after{left:115%;background:#ff9137;box-shadow:14px 0 0 9px #ff913722}
      img{max-width:100%;max-height:30vh;object-fit:contain}
      strong{font:italic 900 clamp(20px,4vw,42px) system-ui;letter-spacing:.08em}
      p{font:700 14px monospace;text-transform:uppercase;letter-spacing:.28em;overflow-wrap:anywhere}
      aside{height:5px;overflow:hidden;transform:skew(-24deg);background:#344653;margin-bottom:10px}
      i{display:block;width:35%;height:100%;background:linear-gradient(90deg,var(--accent),white,#ff9336);animation:slide 1.25s ease-in-out infinite alternate}
      @keyframes slide{to{transform:translateX(185%)}}
      @media(prefers-reduced-motion:reduce){i{animation:none;width:100%}}
      button{font:inherit;padding:9px 18px;margin:4px;color:white;background:#162b43;border:1px solid var(--accent);cursor:pointer}
    </style><section><img alt="Maverick"><strong hidden>MAVERICK</strong><p role="status"></p><aside><i></i></aside><span></span><div><button>Retry</button><button>Back</button></div></section>`;let u=l.querySelector(`img`),d=l.querySelector(`p`),f=l.querySelectorAll(`button`),p=l.querySelector(`div`);p.hidden=!0,s.replaceChildren(),f[0].onclick=t,f[1].onclick=n;let m=()=>{this.options.logo&&(u.hidden=!1,l.querySelector(`strong`).hidden=!0,u.alt=this.options.logoAlt||`Game logo`,u.src=this.options.logo)};return u.onerror=()=>{u.src===f4?(u.hidden=!0,l.querySelector(`strong`).hidden=!1):(u.src=f4,u.alt=`Maverick`)},u.src=o,s.style.visibility=e?`visible`:`hidden`,e||(this.timer=setTimeout(()=>{s.style.visibility=`visible`},150)),this.update=()=>{!this.remaining&&this.options.logo&&u.getAttribute(`src`)===o&&m();let t=this.current,n=t?.phase===`failed`;p.hidden=!n,f[1].hidden=e||t?.error?.stage===`commit`,n&&(s.style.visibility=`visible`,f[0].textContent=t?.error?.stage===`commit`?`Restart`:`Retry`),d.textContent=n?`Unable to load`:this.options.label||`Loading`,l.querySelector(`aside`).hidden=n,l.querySelector(`span`).textContent=n?t?.error?.assetId||`Please try again`:t?.total&&t.completed<t.total?t.completed+` / `+t.total:t?.phase===`preparing`?`Preparing`:``},e&&!this.options.quickPlay&&!this.remaining&&!this.current&&(this.remaining=5e3,Number.isFinite(a)&&a>=0&&a<=performance.now()&&!document.hidden&&(this.visibleSince=a),this.frame=requestAnimationFrame(()=>{this.listening=!0,document.addEventListener(`visibilitychange`,this.clock),this.clock()})),this.update(),this.remaining?new Promise(e=>{this.release=e}):Promise.resolve()}attach(e){this.options.target=e}hide(){clearTimeout(this.timer),this.root&&(this.root.style.visibility=`hidden`)}show(e){this.current=e,this.update?.()}close(){this.stopClock(),this.release?.(),this.release=void 0,this.remaining=0,this.root?.remove(),this.parent&&(this.parent.style.position=this.restorePosition),this.root=this.parent=this.update=void 0}},m4=class e extends Error{constructor(t,n,r){super(`Loading `+t+(n?` (`+n+`)`:``)),this.stage=t,this.assetId=n,this.reason=r,this.name=`LoadingError`,Object.setPrototypeOf(this,e.prototype)}},h4=class{constructor(e,t){this.add=e,this.scope=t}image(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`image`,scope:this.scope})}audio(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`audio`,scope:this.scope})}json(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`json`,scope:this.scope})}font(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`font`,scope:this.scope})}task(e,t,n=!1,r){this.add({id:e,url:``,kind:`task`,task:t,optional:n,dispose:r,scope:this.scope})}manifest(e){let t=t=>{if(!e.version||/^(data|blob):/.test(t))return t;let[n,r]=t.split(`#`);return n+(n.includes(`?`)?`&`:`?`)+encodeURIComponent(e.cacheBustParam||`v`)+`=`+encodeURIComponent(e.version)+(r?`#`+r:``)};for(let n of Object.keys(e.images||{}))this.image(n,t(e.images[n]));for(let n of Object.keys(e.sounds||{}))this.audio(n,t(e.sounds[n]))}},g4={phase:`idle`,target:``,stage:``,completed:0,total:0,requestId:0,warnings:[]},_4=``,e3=class{constructor(e={},t){if(this.options=e,this.adapter=t,this.state=g4,this.listeners=new Set,this.entries=new Map,this.next=0,this.boot=!0,this.disposed=!1,this.committed=!1,this.limit=e.concurrency??4,this.timeout=e.timeoutMs??3e4,!Number.isInteger(this.limit)||this.limit<1||this.limit>64||!Number.isFinite(this.timeout)||this.timeout<=0)throw RangeError(`Invalid loading budget`);this.screen=new p4(e)}attach(e){this.screen.attach(e)}revealTransition(){this.screen.hide()}get snapshot(){return this.state}get busy(){return!!this.pending}has(e){return this.entries.has(e)}get(e){let t=this.entries.get(e);if(!t)throw Error(`Asset unavailable: `+e);return t.value}subscribe(e){return this.listeners.add(e),e(this.state),()=>{this.listeners.delete(e)}}emit(e){let t=this.state=Object.freeze({...this.state,...e});this.screen.show(t),this.listeners.forEach(e=>{if(this.state===t)try{e(t)}catch(e){console.error(e)}})}release(e,t){e.kind===`task`?e.dispose?.(t):this.adapter?this.adapter.release(e.kind,e.id,t):e.kind===`font`&&document.fonts.delete(t)}drop(e,t){this.entries.delete(e);try{this.release(t.item,t.value)}catch(e){console.error(e)}}releaseScene(e){e&&this.entries.forEach((t,n)=>{t.scopes.delete(e)&&!t.scopes.size&&this.drop(n,t)})}async load(e,t,n){if(e.task)return e.task(t,n);if(this.adapter)return this.adapter.load(e.kind,e.id,e.url,t,n);if(e.kind===`font`){let n=await new FontFace(e.id,`url(`+JSON.stringify(e.url)+`)`).load();return t.aborted||document.fonts.add(n),n}if(e.kind===`image`){let t=new Image;return t.src=e.url,await t.decode(),t}let r=await fetch(e.url,{signal:t});if(!r.ok)throw Error(`HTTP `+r.status);return e.kind===`json`?r.json():r.arrayBuffer()}run(e,t,n=()=>{},r){if(this.disposed||!e||this.committed||this.state.phase===`ready`||this.state.error?.stage===`commit`)throw Error(`Invalid loading request`);let i=this.boot,a=this.abandon;this.pending?.abort(),a?.();let o=this.pending=new AbortController,s=o.signal,c=++this.next,l=()=>!s.aborted&&this.pending===o,u=()=>{if(!l())throw new m4(`cancelled`)},d=new Set;this.entries.forEach((e,t)=>{e.scopes.size||d.add(t)});let f=()=>d.forEach(e=>{let t=this.entries.get(e);t&&!t.scopes.size&&this.drop(e,t)});this.abandon=f;let p=()=>{l()&&!this.committed&&this.state.phase!==`ready`&&this.state.error?.stage!==`commit`&&(o.abort(),f(),this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`cancelled`,stage:`cancelled`}))},m=()=>{if(!l()||this.state.phase!==`failed`||this.state.error?.stage===`commit`)throw Error(`Request cannot retry`);return this.abandon=void 0,this.run(e,t,n,r)},h=this.screen.start(i,()=>{this.state.error?.stage===`commit`?location.reload():m()},p),g=new Map,_=new Map,v=!1,y=e=>{if(v||!e.id||!e.task&&!e.url)throw new m4(`declaration`,e.id);e.url&&(this.options.baseURL||typeof document<`u`)&&(e.url=new URL(e.url,this.options.baseURL||document.baseURI).href);let t=g.get(e.id)||this.entries.get(e.id)?.item;if(t&&(t.kind!==e.kind||t.url!==e.url||e.task&&t.scope!==e.scope))throw new m4(`conflict`,e.id);_.has(e.id)||_.set(e.id,new Set),_.get(e.id).add(e.scope),g.has(e.id)&&e.optional||g.set(e.id,e)};this.emit({...g4,target:e,requestId:c,phase:`loading`,stage:`declaration`});let b=Promise.resolve().then(async()=>{u();for(let[n,i]of[[r,_4],[t,e]]){let e=n?.(new h4(y,i));if(e&&typeof e.then==`function`)throw v=!0,Promise.resolve(e).catch(()=>{}),new m4(`asynchronous declaration`)}v=!0;let i=new Map;g.forEach(e=>{let t=e.kind+`:`+(e.kind===`task`||e.kind===`font`?e.id:e.url);i.has(t)||i.set(t,[]),i.get(t).push(e)});let a=Array.from(i.values());this.emit({total:a.length,stage:`assets`});let o=0,c=async()=>{for(;o<a.length;){u();let e=a[o++],t=e.find(e=>!e.optional)||e[0];if(t.url&&t.kind!==`font`&&!this.entries.has(t.id)){let e=Array.from(this.entries.values()).find(e=>e.item.kind===t.kind&&e.item.url===t.url);if(e){let n=this.adapter?.alias?this.adapter.alias(t.kind,e.item.id,t.id,e.value):e.value;this.entries.set(t.id,{item:t,value:n,scopes:new Set}),d.add(t.id)}}if(!this.entries.has(t.id)){let e=new AbortController,n,r=!1,i=()=>e.abort();s.addEventListener(`abort`,i);try{let a=await new Promise((a,o)=>{e.signal.addEventListener(`abort`,()=>o(new m4(s.aborted?`cancelled`:`timeout`,t.id)),{once:!0});let c=()=>{clearTimeout(n),!r&&!e.signal.aborted&&(n=setTimeout(i,this.timeout))};c(),this.load(t,e.signal,c).then(n=>{e.signal.aborted?this.release(t,n):a(n)},o)});l()||(this.release(t,a),u()),this.entries.set(t.id,{item:t,value:a,scopes:new Set}),d.add(t.id)}catch(e){if(u(),!t.optional)throw e instanceof m4?e:new m4(`asset`,t.id,e);this.emit({warnings:[...this.state.warnings,t.id]})}finally{r=!0,clearTimeout(n),s.removeEventListener(`abort`,i)}}u();let n=this.entries.get(t.id);for(let r of e){if(!n||this.entries.has(r.id))continue;let e=this.adapter?.alias?this.adapter.alias(r.kind,t.id,r.id,n.value):n.value;this.entries.set(r.id,{item:r,value:e,scopes:new Set}),d.add(r.id)}this.emit({completed:this.state.completed+1})}},f=await Promise.all(Array.from({length:Math.min(a.length,this.limit)},()=>c().then(()=>void 0,e=>e)));u();let p=f.find(Boolean);if(p)throw p;this.emit({phase:`preparing`,stage:`commit`}),u(),this.committed=!0;try{await n(s)}catch(e){throw new m4(`commit`,void 0,e)}finally{this.committed=!1}u(),_.forEach((e,t)=>e.forEach(e=>this.entries.get(t)?.scopes.add(e))),this.emit({phase:`ready`,stage:`presentation`}),await h,u(),this.boot=!1,this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`active`,stage:`active`})}).catch(e=>{u(),this.entries.forEach((e,t)=>{e.scopes.size||d.add(t)});let t=e instanceof m4?e:new m4(`declaration`,void 0,e);throw this.emit({phase:`failed`,stage:t.stage,error:t}),t});return b.catch(()=>{}),{ready:b,cancel:p,retry:m}}dispose(){this.disposed||(this.disposed=!0,this.pending?.abort(),this.pending&&this.emit({phase:`cancelled`,stage:`cancelled`}),this.pending=this.abandon=void 0,this.screen.close(),this.entries.forEach((e,t)=>this.drop(t,e)),this.listeners.clear())}};function t3(e,t,n=`v`){if(!t||/^(data|blob|about|javascript):/i.test(e))return e;let r=e.indexOf(`#`),i=r>=0?e.slice(0,r):e,a=r>=0?e.slice(r):``,o=i.indexOf(`?`),s=o>=0?i.slice(0,o):i,c=o>=0?i.slice(o+1):``,l=encodeURIComponent(n),u=encodeURIComponent(t);if(!c)return`${s}?${l}=${u}${a}`;let d=c.split(`&`).filter(e=>e.length>0),f=!1,p=d.map(e=>{let t=e.indexOf(`=`),r=t>=0?e.slice(0,t):e;return r===l||decodeURIComponent(r)===n?(f=!0,`${l}=${u}`):e});return f||p.push(`${l}=${u}`),`${s}?${p.join(`&`)}${a}`}var n3=class{constructor(e){this._shakeIntensity=0,this._shakeRemaining=0,this._shakeOffset={x:0,y:0},this.viewportWidth=e.viewportWidth,this.viewportHeight=e.viewportHeight,this.x=e.x??e.viewportWidth/2,this.y=e.y??e.viewportHeight/2,this.zoom=Math.max(.01,e.zoom??1),this.rotation=e.rotation??0,this.bounds=e.bounds,this.followLerp=Math.min(1,Math.max(0,e.followLerp??1)),this.clampToBounds()}get ShakeOffset(){return this._shakeOffset}shake(e,t){this._shakeIntensity=Math.max(0,e),this._shakeRemaining=Math.max(0,t)}update(e){if(this.followTarget){let t=this.followTarget.Config.pos?.x??0,n=this.followTarget.Config.pos?.y??0,r=this.followLerp>=1?1:1-(1-this.followLerp)**Math.max(1,e*60);this.x+=(t-this.x)*r,this.y+=(n-this.y)*r}this.clampToBounds(),this._shakeRemaining>0&&(this._shakeRemaining=Math.max(0,this._shakeRemaining-e),this._shakeOffset=this._shakeRemaining===0?{x:0,y:0}:{x:(Math.random()*2-1)*this._shakeIntensity,y:(Math.random()*2-1)*this._shakeIntensity})}clampToBounds(){if(!this.bounds)return;let e=this.viewportWidth/(2*this.zoom),t=this.viewportHeight/(2*this.zoom),n=this.bounds.x+e,r=this.bounds.x+this.bounds.width-e,i=this.bounds.y+t,a=this.bounds.y+this.bounds.height-t;this.x=n<=r?Math.min(r,Math.max(n,this.x)):this.bounds.x+this.bounds.width/2,this.y=i<=a?Math.min(a,Math.max(i,this.y)):this.bounds.y+this.bounds.height/2}worldToScreen(e){let t=e.x-(this.x+this._shakeOffset.x),n=e.y-(this.y+this._shakeOffset.y),r=Math.cos(this.rotation),i=Math.sin(this.rotation),a=t*r-n*i,o=t*i+n*r;return{x:a*this.zoom+this.viewportWidth/2,y:o*this.zoom+this.viewportHeight/2}}screenToWorld(e){let t=(e.x-this.viewportWidth/2)/this.zoom,n=(e.y-this.viewportHeight/2)/this.zoom,r=Math.cos(-this.rotation),i=Math.sin(-this.rotation);return{x:t*r-n*i+(this.x+this._shakeOffset.x),y:t*i+n*r+(this.y+this._shakeOffset.y)}}isVisible(e){let t=this.viewportWidth/(2*this.zoom),n=this.viewportHeight/(2*this.zoom),r=Math.abs(Math.cos(this.rotation)),i=Math.abs(Math.sin(this.rotation)),a=t*r+n*i,o=t*i+n*r,s=this.x+this._shakeOffset.x,c=this.y+this._shakeOffset.y,l=s-a,u=s+a,d=c-o,f=c+o;return e.x<=u&&e.x+e.width>=l&&e.y<=f&&e.y+e.height>=d}},r3={xOffset:0,yOffset:0,width:10,height:10,color:`#0f0`},i3=class{constructor(e,t){this.element=e,this.config={...r3,...t}}get XOffset(){return this.config.xOffset}get Color(){return this.config.color}get YOffset(){return this.config.yOffset}get Height(){return this.config.height}get Width(){return this.config.width}get XPos(){return this.element.getWorldPosition().x+this.config.xOffset}get X2Pos(){return this.element.getWorldPosition().x+this.config.xOffset+this.config.width}get YPos(){return this.element.getWorldPosition().y+this.config.yOffset}get Y2Pos(){return this.element.getWorldPosition().y+this.config.yOffset+this.config.height}get OneWay(){return!!this.config.oneWay}get Slope(){return this.config.slope}get Radius(){return this.config.radius}};function a3(e,t,n,r,i,a,o,s,c=`inclusive`){return c===`strict`?Math.max(e,i)<Math.min(n,o)&&Math.max(t,a)<Math.min(r,s):e<=o&&n>=i&&t<=s&&r>=a}function o3(e,t,n,r,i,a=`inclusive`){let o=(e-n)**2+(t-r)**2;return i>=0&&(a===`strict`?o<i**2:o<=i**2)}function s3(e,t){let n=e.Radius,r=t.Radius;return n!==void 0&&r!==void 0?o3(e.XPos+e.Width/2,e.YPos+e.Height/2,t.XPos+t.Width/2,t.YPos+t.Height/2,n+r):n===void 0?r===void 0?a3(e.XPos,e.YPos,e.X2Pos,e.Y2Pos,t.XPos,t.YPos,t.X2Pos,t.Y2Pos):c3(t.XPos+t.Width/2,t.YPos+t.Height/2,r,e):c3(e.XPos+e.Width/2,e.YPos+e.Height/2,n,t)}function c3(e,t,n,r){return o3(e,t,Math.max(r.XPos,Math.min(e,r.X2Pos)),Math.max(r.YPos,Math.min(t,r.Y2Pos)),n)}var l3=class{constructor(e=1,t=0xffffffff){this.ownedBoxes=new Map,this.boxes=[],this.isActive=!1,this.layer=e,this.mask=t}get Active(){return this.isActive}set Active(e){this.isActive=e}get Boxes(){return this.boxes}addBox(e){this.boxes.push(e)}replaceOwnedBoxes(e,t){let n=this.ownedBoxes.get(e)??[];for(let e of t)if(this.boxes.includes(e)&&!n.includes(e))throw Error(`Collision box is already owned by another source.`);for(let e of n){let t=this.boxes.indexOf(e);t>=0&&this.boxes.splice(t,1)}this.boxes.push(...t),t.length?this.ownedBoxes.set(e,[...t]):this.ownedBoxes.delete(e)}canCollideWith(e){return(this.layer&e.mask)!==0&&(e.layer&this.mask)!==0}collidesWithElement(e){let t=e.Config.collisions;if(!this.isActive||!t?.Active||!this.canCollideWith(t))return!1;let n=t.Boxes;for(let e=0;e<this.boxes.length;e++)for(let t=0;t<n.length;t++)if(s3(this.boxes[e],n[t]))return!0;return!1}},u3=class{constructor(e=64){this._cells=new Map,this._cellSize=Math.max(8,e)}clear(){this._cells.clear()}insert(e){let t=e.Config.collisions;if(t?.Active)for(let n=0;n<t.Boxes.length;n+=1){let r=t.Boxes[n],i=Math.floor(r.XPos/this._cellSize),a=Math.floor(r.X2Pos/this._cellSize),o=Math.floor(r.YPos/this._cellSize),s=Math.floor(r.Y2Pos/this._cellSize);for(let t=o;t<=s;t+=1)for(let n=i;n<=a;n+=1){let r=`${n},${t}`,i=this._cells.get(r);i||(i=new Set,this._cells.set(r,i)),i.add(e)}}}queryRect(e){let t=Math.floor(e.x/this._cellSize),n=Math.floor((e.x+e.width)/this._cellSize),r=Math.floor(e.y/this._cellSize),i=Math.floor((e.y+e.height)/this._cellSize),a=new Set;for(let e=r;e<=i;e+=1)for(let r=t;r<=n;r+=1){let t=this._cells.get(`${r},${e}`);if(t){let e=Array.from(t);for(let t=0;t<e.length;t+=1)a.add(e[t])}}return Array.from(a)}},d3={name:`Unnamed Element`,sprite:``,spriteScale:1,pos:{x:0,y:0},size:{width:10,height:10,scale:1},zIndex:0,rotation:0,flipX:!1,flipY:!1,alpha:1};function f3(e={}){return{...d3,...e,pos:{x:e.pos?.x??d3.pos.x,y:e.pos?.y??d3.pos.y},size:{width:e.size?.width??d3.size.width,height:e.size?.height??d3.size.height,scale:e.size?.scale??d3.size.scale}}}var p3=class{constructor(e,t=f3(),n={}){this._worldPosResolver=null,this._flashColor=`#ffffff`,this._flashRemaining=0,this._logger=e,this._config=f3(t),this._config.collisions=t.collisions??new l3,this.state={...n},this._logger.debug(`GameElement '${this.Config.name}' initialized.`)}get Config(){return this._config}setWorldPositionResolver(e){this._worldPosResolver=e}getWorldPosition(){return this._config.parent&&this._worldPosResolver?this._worldPosResolver(this):{x:this._config.pos?.x??0,y:this._config.pos?.y??0}}get State(){return this.state}get IsFlashing(){return this._flashRemaining>0}get FlashColor(){return this._flashColor}flash(e=`#ffffff`,t=.1){this._flashColor=e,this._flashRemaining=Math.max(0,t)}updateFlash(e){this._flashRemaining>0&&(this._flashRemaining=Math.max(0,this._flashRemaining-e))}},m3=class e extends p3{constructor(e,t,n,r={}){super(e,{name:t,pos:{x:n.x,y:n.y}});let i=this.Config.collisions;i.Active=!0,i.addBox(new i3(this,{xOffset:0,yOffset:0,color:`#0f0`,...r,width:n.width,height:n.height}))}static walls(t,{x:n,y:r,width:i,height:a}){return[new e(t,`left`,{x:n-1,y:r,width:1,height:a}),new e(t,`right`,{x:n+i,y:r,width:1,height:a}),new e(t,`top`,{x:n,y:r-1,width:i,height:1}),new e(t,`bottom`,{x:n,y:r+a,width:i,height:1})]}onUpdate(){}onDraw(){}},h3=class{constructor(e=64){this._activePairs=new Map,this._instanceIds=new WeakMap,this._nextId=1,this._spatial=new u3(e)}getElementId(e){let t=this._instanceIds.get(e);return t===void 0&&(t=this._nextId++,this._instanceIds.set(e,t)),t}pairKey(e,t){let n=this.getElementId(e),r=this.getElementId(t);return n<r?`${n} ${r}`:`${r} ${n}`}step(e){this._spatial.clear();for(let t=0;t<e.length;t+=1)this._spatial.insert(e[t]);let t=new Map,n=new Set;for(let r=0;r<e.length;r+=1){let i=e[r],a=i.Config.collisions;if(a?.Active&&a.Boxes.length!==0)for(let e=0;e<a.Boxes.length;e+=1){let r=a.Boxes[e],o=this._spatial.queryRect({x:r.XPos,y:r.YPos,width:r.Width,height:r.Height});for(let e=0;e<o.length;e+=1){let r=o[e];if(i===r)continue;let s=this.pairKey(i,r);n.has(s)||(n.add(s),a.collidesWithElement(r)&&(t.set(s,[i,r]),this._activePairs.has(s)?(i.Config.collisions?.onCollisionStay?.(r),r.Config.collisions?.onCollisionStay?.(i)):(i.Config.collisions?.onCollisionEnter?.(r),r.Config.collisions?.onCollisionEnter?.(i))))}}}let r=Array.from(this._activePairs.keys());for(let e=0;e<r.length;e+=1){let n=r[e];if(!t.has(n)){let e=this._activePairs.get(n);e[0].Config.collisions?.onCollisionExit?.(e[1]),e[1].Config.collisions?.onCollisionExit?.(e[0])}}this._activePairs=t}queryPoint(e,t,n,r=0xffffffff){let i=[];for(let a=0;a<e.length;a+=1){let o=e[a],s=o.Config.collisions;if(s?.Active&&(s.layer&r)!==0)for(let e=0;e<s.Boxes.length;e+=1){let r=s.Boxes[e];if(t>=r.XPos&&t<=r.X2Pos&&n>=r.YPos&&n<=r.Y2Pos){i.push(o);break}}}return i}queryRect(e,t,n=0xffffffff){let r=[],i=t.x+t.width,a=t.y+t.height;for(let o=0;o<e.length;o+=1){let s=e[o],c=s.Config.collisions;if(c?.Active&&(c.layer&n)!==0)for(let e=0;e<c.Boxes.length;e+=1){let n=c.Boxes[e];if(n.XPos<=i&&n.X2Pos>=t.x&&n.YPos<=a&&n.Y2Pos>=t.y){r.push(s);break}}}return r}raycast(e,t,n,r,i,a,o=0xffffffff){let s=Math.hypot(r,i);if(s===0)return null;let c=r/s,l=i/s,u=null;for(let r=0;r<e.length;r+=1){let i=e[r],s=i.Config.collisions;if(s?.Active&&(s.layer&o)!==0)for(let e=0;e<s.Boxes.length;e+=1){let r=s.Boxes[e],o=this.rayIntersectsAABB(t,n,c,l,r.XPos,r.YPos,r.X2Pos,r.Y2Pos);o!==null&&o>=0&&o<=a&&(!u||o<u.distance)&&(u={element:i,distance:o,x:t+c*o,y:n+l*o})}}return u}rayIntersectsAABB(e,t,n,r,i,a,o,s){let c=-1/0,l=1/0;if(n!==0){let t=(i-e)/n,r=(o-e)/n;c=Math.max(c,Math.min(t,r)),l=Math.min(l,Math.max(t,r))}else if(e<i||e>o)return null;if(r!==0){let e=(a-t)/r,n=(s-t)/r;c=Math.max(c,Math.min(e,n)),l=Math.min(l,Math.max(e,n))}else if(t<a||t>s)return null;return l>=Math.max(0,c)?c>=0?c:0:null}moveAndSlide(e,t,n,r,i={}){let a=e.Config.pos??(e.Config.pos={x:0,y:0}),o=e.Config.collisions,s=i.velocity?.vx??0,c=i.velocity?.vy??0,l=Math.max(0,Math.min(1,i.bounce??0)),u={x:a.x,y:a.y,vx:s,vy:c,onFloor:!1,onCeiling:!1,onWallLeft:!1,onWallRight:!1,colliders:[]};if(!o?.Active||o.Boxes.length===0)return a.x+=n,a.y+=r,u.x=a.x,u.y=a.y,u;let d=i.solidMask??o.mask,f=[];for(let n=0;n<t.length;n+=1){let r=t[n];if(r===e)continue;let i=r.Config.collisions;i?.Active&&i.Boxes.length>0&&(i.layer&d)!==0&&f.push(r)}let p=1/0;for(let e=0;e<o.Boxes.length;e+=1){let t=o.Boxes[e];t.Width>0&&(p=Math.min(p,t.Width)),t.Height>0&&(p=Math.min(p,t.Height))}let m=Number.isFinite(p)?Math.max(1,p*.5):Math.max(Math.abs(n),Math.abs(r),1),h=Math.max(1,Math.ceil(Math.max(Math.abs(n),Math.abs(r))/m)),g=n/h,_=r/h,v=new Set,y=e=>{v.has(e)||(v.add(e),u.colliders.push(e))};for(let e=0;e<h;e+=1){if(g!==0){a.x+=g;let e=this.resolveSlopes(o.Boxes,f,a,y,`x`,g);e.snapped&&(u.onFloor=!0),(this.resolveAxis(o.Boxes,f,a,`x`,g,y)||e.wall)&&(g>0?u.onWallRight=!0:u.onWallLeft=!0,s=l>0?-s*l:0,g=l>0?-g*l:0)}_!==0&&(a.y+=_,_>0&&this.resolveSlopes(o.Boxes,f,a,y,`y`,_).snapped?(u.onFloor=!0,_=c=0):this.resolveAxis(o.Boxes,f,a,`y`,_,y)&&(_>0?u.onFloor=!0:u.onCeiling=!0,c=l>0?-c*l:0,_=l>0?-_*l:0))}if(!u.onFloor&&!u.onCeiling&&r>=0&&n!==0){let e=Math.abs(n)+2;this.snapDownToSlope(o.Boxes,f,a,e,y)&&(u.onFloor=!0,c=0)}return i.velocity&&(i.velocity.vx=s,i.velocity.vy=c),u.x=a.x,u.y=a.y,u.vx=s,u.vy=c,u}resolveAxis(e,t,n,r,i,a){let o=!1;for(let s=0;s<t.length;s+=1){let c=t[s],l=c.Config.collisions.Boxes;for(let t=0;t<e.length;t+=1){let s=e[t];for(let e=0;e<l.length;e+=1){let t=l[e];t.Slope||t.OneWay&&(r!==`y`||i<=0||s.Y2Pos-i>t.YPos+.5)||s.XPos<t.X2Pos&&s.X2Pos>t.XPos&&s.YPos<t.Y2Pos&&s.Y2Pos>t.YPos&&(o=!0,a(c),r===`x`?n.x+=i>0?t.XPos-s.X2Pos:t.X2Pos-s.XPos:n.y+=i>0?t.YPos-s.Y2Pos:t.Y2Pos-s.YPos)}}}return o}resolveSlopes(e,t,n,r,i=`y`,a=0){let o=!1,s=!1;for(let c=0;c<t.length;c+=1){let l=t[c],u=l.Config.collisions.Boxes;for(let t=0;t<e.length;t+=1){let c=e[t];for(let e=0;e<u.length;e+=1){let t=u[e];if(!t.Slope||t.Width<=0||c.X2Pos<=t.XPos||c.XPos>=t.X2Pos||c.Y2Pos<=t.YPos||c.YPos>=t.Y2Pos)continue;let d=this.slopeSurfaceY(t,c.XPos,c.X2Pos),f=c.Y2Pos-d;f<=0||(i===`x`&&f>Math.abs(a)*(t.Height/t.Width)+4?(s=!0,r(l),t.Slope===`right`?n.x+=t.X2Pos-c.XPos:n.x+=t.XPos-c.X2Pos):(n.y-=f,o=!0,r(l)))}}}return{snapped:o,wall:s}}slopeSurfaceY(e,t,n){let r=((e.Slope===`right`?Math.min(n,e.X2Pos):Math.max(t,e.XPos))-e.XPos)/e.Width,i=Math.min(1,Math.max(0,e.Slope===`right`?r:1-r));return e.Y2Pos-i*e.Height}snapDownToSlope(e,t,n,r,i){let a=1/0,o=null;for(let n=0;n<t.length;n+=1){let i=t[n],s=i.Config.collisions.Boxes;for(let t=0;t<e.length;t+=1){let n=e[t];for(let e=0;e<s.length;e+=1){let t=s[e];if(!t.Slope||t.Width<=0||n.X2Pos<=t.XPos||n.XPos>=t.X2Pos)continue;let c=this.slopeSurfaceY(t,n.XPos,n.X2Pos)-n.Y2Pos;c>=0&&c<=r&&c<a&&(a=c,o=i)}}}return o&&a>0&&(n.y+=a),o&&i(o),o!==null}},g3=class{constructor(e={}){this.impulseVx=0,this.impulseVy=0,this.impulseDamping=10,this.vx=e.vx??0,this.vy=e.vy??0,this.gravityX=e.gravityX??0,this.gravityY=e.gravityY??0,this.frictionX=e.frictionX??0,this.frictionY=e.frictionY??0,this.bounce=e.bounce??0,this.maxSpeedX=e.maxSpeedX,this.maxSpeedY=e.maxSpeedY,this.solidMask=e.solidMask}step(e,t,n,r=new h3){if(this.vx+=this.gravityX*n,this.vy+=this.gravityY*n,this.frictionX>0&&this.vx!==0){let e=this.frictionX*n;this.vx=Math.abs(this.vx)<=e?0:this.vx-Math.sign(this.vx)*e}if(this.frictionY>0&&this.vy!==0){let e=this.frictionY*n;this.vy=Math.abs(this.vy)<=e?0:this.vy-Math.sign(this.vy)*e}this.maxSpeedX!==void 0&&(this.vx=Math.max(-this.maxSpeedX,Math.min(this.maxSpeedX,this.vx))),this.maxSpeedY!==void 0&&(this.vy=Math.max(-this.maxSpeedY,Math.min(this.maxSpeedY,this.vy)));let i=r.moveAndSlide(e,t,(this.vx+this.impulseVx)*n,(this.vy+this.impulseVy)*n,{solidMask:this.solidMask,bounce:this.bounce,velocity:this});return this.decayImpulse(n),i}applyImpulse(e,t){this.impulseVx+=e,this.impulseVy+=t}decayImpulse(e){let t=Math.exp(-Math.max(0,this.impulseDamping)*e);this.impulseVx=Math.abs(this.impulseVx*t)<.5?0:this.impulseVx*t,this.impulseVy=Math.abs(this.impulseVy*t)<.5?0:this.impulseVy*t}stepTopDown(e,t,n,r,i,a=new h3){this.vx=r,this.vy=i;let o=(this.vx+this.impulseVx)*n,s=(this.vy+this.impulseVy)*n,c=a.moveAndSlide(e,t,o,s,{solidMask:this.solidMask,bounce:this.bounce});return this.decayImpulse(n),c}};function _3(e){if(!e||typeof e!=`object`||Array.isArray(e))return!1;let t=Object.getPrototypeOf(e);return t!==Object.prototype&&t!==null?!1:Object.entries(e).every(([e,t])=>{if(!Number.isFinite(t))return!1;switch(e){case`vx`:case`vy`:case`gravityX`:case`gravityY`:return!0;case`frictionX`:case`frictionY`:case`maxSpeedX`:case`maxSpeedY`:return t>=0;case`bounce`:return t>=0&&t<=1;case`solidMask`:return Number.isSafeInteger(t)&&t>=0&&t<=0xffffffff;default:return!1}})}var e6=class{constructor(e,t,n){this.canvas=e,this.discard=t,this.notify=n,this.lost=!1,this.failures=0,this.disposed=!1,this.loss=e=>{e.preventDefault(),this.lost=!0,this.discard(),this.report({kind:`context-lost`,failures:this.failures,recovery:`Waiting for WebGL restoration. If the device stays unavailable, check hardware acceleration and remount the view.`})},this.restored=()=>{this.lost=!1,this.failures=0},e.addEventListener(`webglcontextlost`,this.loss),e.addEventListener(`webglcontextrestored`,this.restored)}get diagnostic(){return this.issue}report(e){let t=this.issue?.kind!==e.kind;if(this.issue=e,t||e.failures===120){if(this.notify)try{this.notify(e)}catch(e){console.error(`Maverick draw diagnostic callback failed`,e)}else console.warn(`Maverick`,e.kind,e.recovery,e.cause)}}attempt(e){if(this.lost||this.disposed||this.failures>=120)return!1;try{return e(),!this.lost&&(this.issue=void 0,this.failures=0,!0)}catch(e){return this.discard(),this.report({kind:`draw-failed`,cause:e,failures:++this.failures,recovery:this.failures<120?`Retrying drawing on the next frame without updating simulation.`:`Correct the draw error and call game.retryDraw() to resume.`}),!1}}draw(e){this.pending||this.attempt(e)}submit(e,t){return this.pending||this.disposed||t?.aborted?Promise.reject(Error(`View unavailable or busy`)):this.attempt(e)?Promise.resolve():new Promise((n,r)=>{let i=()=>{t?.removeEventListener(`abort`,a),this.pending=void 0},a=()=>{i(),r(new DOMException(`Draw cancelled`,`AbortError`))};this.pending={draw:e,cancel:a,done:()=>{i(),n()}},t?.addEventListener(`abort`,a,{once:!0}),(this.disposed||t?.aborted)&&a()})}resume(e){if(!this.issue&&!this.pending)return!1;let t=this.pending;return this.attempt(t?.draw??e)&&t?.done(),!0}retry(){this.failures=0}cancel(){this.pending?.cancel()}dispose(){this.disposed=!0,this.cancel(),this.canvas.removeEventListener(`webglcontextlost`,this.loss),this.canvas.removeEventListener(`webglcontextrestored`,this.restored)}};function t6(e){let t=!1,n=!1,r=!1,i=()=>{let i=!!document.hidden||t||n;r!==i&&(r=i,e(i))},a=()=>{t=!0,i()},o=()=>{t=!1,i()},s=()=>{n=!0,i()},c=()=>{n=!1,i()},l=document.defaultView;return document.addEventListener(`visibilitychange`,i),document.addEventListener(`freeze`,a),document.addEventListener(`resume`,o),l?.addEventListener(`pagehide`,s),l?.addEventListener(`pageshow`,c),i(),()=>{document.removeEventListener(`visibilitychange`,i),document.removeEventListener(`freeze`,a),document.removeEventListener(`resume`,o),l?.removeEventListener(`pagehide`,s),l?.removeEventListener(`pageshow`,c)}}var n6=class{constructor(e){this.isHovered=!1,this.isPressed=!1,this.isFocused=!1,this.id=e.id,this.bounds={...e.bounds},this.visible=e.visible??!0,this.enabled=e.enabled??!0,this.zIndex=e.zIndex??0,this.focusOrder=e.focusOrder,this.consumePointer=e.consumePointer??!0,this.ariaLabel=e.ariaLabel}containsPoint(e,t){return e>=this.bounds.x&&e<=this.bounds.x+this.bounds.width&&t>=this.bounds.y&&t<=this.bounds.y+this.bounds.height}},r6=class extends n6{constructor(e){super(e),this.label=e.label,this.font=e.font??{family:`sans-serif`,size:`14px`,weight:`bold`},this.colors={normal:e.colors?.normal??`#1e293b`,hover:e.colors?.hover??`#334155`,pressed:e.colors?.pressed??`#0f172a`,disabled:e.colors?.disabled??`#475569`,border:e.colors?.border??`#94a3b8`,text:e.colors?.text??`#f8fafc`,disabledText:e.colors?.disabledText??`#94a3b8`},e.onClick&&(this.onClick=e.onClick)}onKeyDown(e){return!this.visible||!this.enabled?!1:e===`Enter`||e===` `?(this.onClick?.(),!0):!1}draw(e){if(!this.visible)return;let t=e.Canvas2DContext,n=this.colors.normal;this.enabled?this.isPressed?n=this.colors.pressed:this.isHovered&&(n=this.colors.hover):n=this.colors.disabled,t.fillStyle=n,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#38bdf8`:this.colors.border,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),e.drawTextBlock(this.label,this.bounds,{...this.font,color:this.enabled?this.colors.text:this.colors.disabledText},{align:`center`,valign:`middle`,wrap:!1})}},i6=class extends n6{constructor(e){super({consumePointer:!1,...e}),this._value=Math.min(1,Math.max(0,e.value??0)),this.trackColor=e.trackColor??`#1e293b`,this.fillColor=e.fillColor??`#22c55e`,this.borderColor=e.borderColor??`#64748b`}get Value(){return this._value}set Value(e){this._value=Math.min(1,Math.max(0,e))}draw(e){if(!this.visible)return;let t=e.Canvas2DContext;t.fillStyle=this.trackColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);let n=Math.round(this.bounds.width*this._value);n>0&&(t.fillStyle=this.fillColor,t.fillRect(this.bounds.x,this.bounds.y,n,this.bounds.height)),t.strokeStyle=this.borderColor,t.lineWidth=1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height)}},a6=class extends n6{constructor(e){super({consumePointer:!1,...e}),this._children=[],this.direction=e.direction??`vertical`,this.spacing=e.spacing??8,this.padding=e.padding??0}get Children(){return this._children}addChild(e){this._children.push(e),this.layout()}layout(){let e=this.bounds.x+this.padding,t=this.bounds.y+this.padding;for(let n of this._children)n.bounds.x=e,n.bounds.y=t,this.direction===`vertical`?t+=n.bounds.height+this.spacing:e+=n.bounds.width+this.spacing}draw(e){if(this.visible)for(let t of this._children)t.draw(e)}},o6=class extends n6{constructor(e){super(e),this.value=e.value??``,this.placeholder=e.placeholder??``,this.maxLength=e.maxLength??64,this.onChange=e.onChange,this.onSubmit=e.onSubmit}onKeyDown(e){return e===`Backspace`?(this.value.length>0&&(this.value=this.value.slice(0,-1),this.onChange?.(this.value)),!0):e===`Enter`?(this.onSubmit?.(this.value),!0):e.length===1&&this.value.length<this.maxLength&&(this.value+=e,this.onChange?.(this.value),!0)}draw(e){if(!this.visible)return;let t=e.Canvas2DContext;t.fillStyle=`#0f172a`,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#00d4ff`:`#475569`,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);let n=this.value||this.placeholder,r=this.value?`#f8fafc`:`#64748b`;if(e.drawText(n,{x:this.bounds.x+8,y:this.bounds.y+8},{family:`sans-serif`,size:`14px`,color:r}),this.isFocused){let e=typeof t.measureText==`function`?t.measureText(this.value).width:this.value.length*8,n=Math.min(this.bounds.x+this.bounds.width-4,this.bounds.x+10+e);t.save(),t.fillStyle=`#facc15`,t.fillRect(n,this.bounds.y+4,2,Math.max(1,this.bounds.height-8)),t.restore()}}},s6=class extends n6{constructor(e){super({consumePointer:!1,...e}),this._scrollY=0,this._children=[],this.contentHeight=e.contentHeight??e.bounds.height}get ScrollY(){return this._scrollY}get Children(){return this._children}addChild(e){this._children.push(e)}scrollTo(e){let t=Math.max(0,this.contentHeight-this.bounds.height);this._scrollY=Math.min(t,Math.max(0,e))}scrollBy(e){this.scrollTo(this._scrollY+e)}draw(e){if(!this.visible)return;let t=e.Canvas2DContext;t.save(),t.beginPath(),t.rect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.clip(),t.translate(0,-this._scrollY);for(let t=0;t<this._children.length;t+=1)this._children[t].draw(e);t.restore()}},c6=class{constructor(e){this.onModalChange=e,this._nodes=new Map,this._focusedNode=null,this._modals=[]}get HasModal(){return this._modals.length>0}pushModal(e){if(!e.length||e.some(e=>this._nodes.get(e.id)!==e))throw Error(`Modal nodes must be registered UI roots.`);let t={nodes:new Set(e),previous:this._focusedNode};for(let e of this.getSortedNodesTopFirst())e.isPressed=!1,e.isHovered=!1;this._modals.push(t),this._modals.length===1&&this.onModalChange?.(!0),this.setFocus(null),this.focusNext();let n=!1;return()=>{if(n)return;n=!0;let e=this._modals.indexOf(t);if(e<0)return;let r=e===this._modals.length-1;if(this._modals.splice(e,1),this.HasModal||this.onModalChange?.(!1),!r){let n=this._modals[e];n&&(n.previous=t.previous)}else this.setFocus(t.previous&&this.isAvailable(t.previous)?t.previous:null),!this._focusedNode&&this.HasModal&&this.focusNext()}}inputRoots(){let e=this._modals[this._modals.length-1];return Array.from(this._nodes.values()).filter(t=>!e||e.nodes.has(t))}isAvailable(e){let t=n=>n.visible&&n.enabled&&(n===e||(n instanceof a6||n instanceof s6)&&n.Children.some(t));return this.inputRoots().some(t)}has(e){return this._nodes.has(e)}add(e){if(this._nodes.has(e.id))throw Error(`UI node '${e.id}' already exists.`);this._nodes.set(e.id,e)}get(e){let t=this._nodes.get(e);if(!t)throw Error(`UI node '${e}' not found.`);return t}remove(e){let t=this._nodes.get(e);if(!t)return!1;let n=e=>e===this._focusedNode||(e instanceof a6||e instanceof s6)&&e.Children.some(n);return n(t)&&this.setFocus(null),this._nodes.delete(e)}clear(){this._focusedNode&&(this._focusedNode.isFocused=!1),this._nodes.clear();let e=this.HasModal;this._modals=[],e&&this.onModalChange?.(!1),this._focusedNode=null}setFocus(e){if(!(e&&this.HasModal&&!this.isAvailable(e))){if(e)for(let t of this.inputRoots()){if(!(t instanceof s6)||!t.Children.includes(e))continue;let n=e.bounds.y-t.bounds.y,r=n+e.bounds.height;n<t.ScrollY?t.scrollTo(n):r>t.ScrollY+t.bounds.height&&t.scrollTo(r-t.bounds.height)}this._focusedNode&&this._focusedNode!==e&&(this._focusedNode.isFocused=!1),this._focusedNode=e,e&&(e.isFocused=!0)}}getSortedNodesTopFirst(){let e=[],t=this.inputRoots(),n=t=>{if(e.push(t),t instanceof a6)for(let e of t.Children)n(e)};for(let e of t)n(e);return e.sort((e,t)=>t.zIndex-e.zIndex)}handlePointerMove(e,t){let n=this.HasModal,r=this.getSortedNodesTopFirst(),i=!1;for(let n of r){let r=!i&&n.visible&&n.enabled&&n.containsPoint(e,t);r&&!n.isHovered?(n.isHovered=!0,n.onPointerEnter?.()):!r&&n.isHovered&&(n.isHovered=!1,n.onPointerLeave?.()),r&&n.onPointerMove?.(e,t),r&&n.consumePointer&&(i=!0)}return i||n||this.HasModal}handlePointerDown(e,t){let n=this.getSortedNodesTopFirst();for(let r of n)if(r.visible&&r.enabled&&r.containsPoint(e,t)&&r.consumePointer)return r.isPressed=!0,this.setFocus(r),r.onPointerDown?.(e,t),!0;return this.setFocus(null),this.HasModal}handlePointerUp(e,t){let n=this.HasModal,r=this.getSortedNodesTopFirst(),i=!1;for(let n of r){let r=n.isPressed;n.isPressed=!1,r&&n.visible&&n.enabled&&n.containsPoint(e,t)&&(n.onPointerUp?.(e,t),n.onClick?.(),n.consumePointer&&(i=!0))}return i||n||this.HasModal}cancelPointer(){for(let e of this.getSortedNodesTopFirst())e.isPressed=!1}focusNext(e=!1){let t=[],n=e=>{if(e.visible&&e.enabled&&(e.onKeyDown&&t.push(e),e instanceof a6||e instanceof s6))for(let t of e.Children)n(t)};for(let e of this.inputRoots())n(e);if(t.sort((e,t)=>(e.focusOrder??2**53-1)-(t.focusOrder??2**53-1)),!t.length)return this.setFocus(null),this.HasModal;let r=t.indexOf(this._focusedNode),i=r<0?e?t.length-1:0:(r+(e?-1:1)+t.length)%t.length;return this.setFocus(t[i]),!0}handleKeyDown(e,t=!1){let n=this.HasModal;return e===`Tab`?this.focusNext(t):(this._focusedNode&&!this.isAvailable(this._focusedNode)&&this.setFocus(null),this._focusedNode?!!this._focusedNode.onKeyDown?.(e)||n||this.HasModal:n||this.HasModal)}draw(e){let t=Array.from(this._nodes.values()).sort((e,t)=>e.zIndex-t.zIndex);for(let n of t)n.draw(e)}},l6=new WeakMap;function u6(e){for(let t of Array.from(l6.get(e)??[]))if(t.isConnected&&!t.inert&&t.querySelector(`button:not(:disabled),input:not(:disabled),[tabindex]`))return!0;return!1}var d6;{let e=d6||={};e[e.unknown=0]=`unknown`,e[e.left=1]=`left`,e[e.right=2]=`right`,e[e.middle=3]=`middle`,e[e.back=4]=`back`,e[e.forward=5]=`forward`}function f6(e,t,n,r){function i(t){let n=d6.unknown;t.button===0||t.buttons===1?n=d6.left:t.button===2||t.buttons===2?n=d6.right:t.button===1||t.buttons===4?n=d6.middle:t.button===3||t.buttons===8?n=d6.back:(t.button===4||t.buttons===16)&&(n=d6.forward);let r=e.Viewport.clientToLogical(t.clientX,t.clientY);return{button:n,withCtrlKey:t.ctrlKey,withAltKey:t.altKey,withMetaKey:t.metaKey,withShiftKey:t.shiftKey,x:Math.round(r.x),y:Math.round(r.y)}}function a(e){return{key:e.key,code:e.code,repeat:e.repeat,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey}}let o=!1,s=new Map,c=new Map,l=new Map,u=null,d=()=>{s.clear(),c.clear(),l.clear(),u=null,o=!1},f=t=>{if(e.IsLoading||e.IsReplaying)return;if(t.preventDefault(),o||e.Scenes.HasModal){o=!1;return}let n=e.Viewport.clientToLogical(t.clientX,t.clientY);e.UI.handlePointerMove(n.x,n.y)||(e.Logger.debug(`Mouse button ${t.button} clicked at x${t.clientX}:y${t.clientY}`),e.onMouseClick&&e.onMouseClick(i(t)))},p=e=>{e.preventDefault()},m=e=>{e.preventDefault()},h=()=>{r(!0),e.State.isPlaying=!0,e.Logger.debug(`Canvas gained focus`)},g=()=>{r(!1),e.Logger.debug(`Canvas lost focus`),n.clear(),e.Input.clearAll(),s.clear(),c.clear(),l.clear(),e.UI.setFocus(null),e.State.isPlaying=!1},_=t=>{if(e.IsLoading||e.IsReplaying)return;let n=e.Viewport.clientToLogical(t.clientX,t.clientY);e.Scenes.dispatchInput(t)||e.UI.handlePointerMove(n.x,n.y)},v=n=>{if(e.IsLoading||e.IsReplaying)return;n.preventDefault(),o=e.UI.HasModal,typeof t.focus==`function`&&t.focus({preventScroll:!0}),r(!0),e.Sounds.unlock();let a=i(n),s=e.Scenes.InputRevision;e.Scenes.dispatchInput(n)?(c.set(n.button,s),o=!0):e.UI.handlePointerDown(a.x,a.y)||(e.Input.setMouseButtonState(a.button,!0),e.Logger.debug(`Mouse button ${n.button} held down at x${n.clientX}:y${n.clientY}`),e.onMouseDown&&e.onMouseDown(a))},y=t=>{if(e.IsLoading||e.IsReplaying)return;t.preventDefault(),o||=e.UI.HasModal;let n=i(t);e.Input.setMouseButtonState(n.button,!1);let r=c.get(t.button);c.delete(t.button),r!==void 0&&r!==e.Scenes.InputRevision||e.Scenes.dispatchInput(t)||r!==void 0||e.UI.handlePointerUp(n.x,n.y)||(e.Logger.debug(`Mouse button ${t.button} released at x${t.clientX}:y${t.clientY}`),e.onMouseUp&&e.onMouseUp(n))},b=t=>{if(e.IsLoading||e.IsReplaying)return;e.Sounds.unlock();let r=t.code||t.key;if(s.has(r)&&t.repeat){t.preventDefault();return}e.Scenes.HasModal&&e.Input.setKeyState(t.key,!0);let i=e.Scenes.InputRevision;e.Scenes.dispatchInput(t)?(s.set(r,i),t.preventDefault()):e.UI.HasModal?(e.Input.setKeyState(t.key,!0),e.UI.handleKeyDown(t.key,t.shiftKey)&&t.key===`Tab`&&t.preventDefault()):t.key===`Tab`&&u6(e)||e.Input.isKeyBlocked(t.key)||(n.add(t.key),e.UI.handleKeyDown(t.key,t.shiftKey)?t.key===`Tab`&&t.preventDefault():(e.Input.setKeyState(t.key,!0),e.onKeyDown&&e.onKeyDown(a(t))))},x=t=>{if(n.delete(t.key),e.Input.setKeyState(t.key,!1),t.key.length===1){let r=t.key.toLowerCase(),i=t.key.toUpperCase();n.delete(r),n.delete(i),e.Input.setKeyState(r,!1),e.Input.setKeyState(i,!1)}},S=t=>{if(e.IsLoading||e.IsReplaying)return;x(t);let n=s.get(t.code||t.key),r=s.delete(t.code||t.key);r&&n!==e.Scenes.InputRevision||!e.Scenes.dispatchInput(t)&&!r&&!e.UI.HasModal&&e.onKeyUp&&e.onKeyUp(a(t))},C=t=>{e.IsLoading||e.IsReplaying||(s.delete(t.code||t.key),x(t))};r(typeof document<`u`&&document.activeElement===t),t.style&&(t.style.touchAction=`none`);let w=t=>{if(e.IsLoading||e.IsReplaying)return;let n=e.Scenes.InputRevision;if(e.Scenes.dispatchInput(t)){for(let e=0;e<t.changedTouches.length;++e)l.set(t.changedTouches[e].identifier,n);t.preventDefault()}else{t.preventDefault(),e.Sounds.unlock();for(let n=0;n<t.changedTouches.length;n+=1){let r=t.changedTouches[n],i=e.Viewport.clientToLogical(r.clientX,r.clientY);u===null&&e.UI.handlePointerDown(i.x,i.y)?(u=r.identifier,e.UI.HasModal&&e.Input.setTouchPoint(r.identifier,i.x,i.y,!0)):e.Input.setTouchPoint(r.identifier,i.x,i.y,!0)}}},T=t=>{for(let n=0;n<t.changedTouches.length;++n){let r=l.get(t.changedTouches[n].identifier);if(r!==void 0&&r!==e.Scenes.InputRevision)return!0}return!1},E=t=>{if(!(e.IsLoading||e.IsReplaying)){if(T(t)||e.Scenes.dispatchInput(t))t.preventDefault();else{t.preventDefault();for(let n=0;n<t.changedTouches.length;n+=1){let r=t.changedTouches[n],i=e.Viewport.clientToLogical(r.clientX,r.clientY);l.has(r.identifier)||(r.identifier===u?e.UI.handlePointerMove(i.x,i.y):e.Input.setTouchPoint(r.identifier,i.x,i.y,!0))}}}},D=t=>{if(e.IsLoading||e.IsReplaying)return;t.type===`touchend`&&e.Sounds.unlock();let n=T(t)||e.Scenes.dispatchInput(t);t.preventDefault();for(let r=0;r<t.changedTouches.length;r+=1){let i=t.changedTouches[r],a=e.Viewport.clientToLogical(i.clientX,i.clientY);l.delete(i.identifier),e.Input.setTouchPoint(i.identifier,a.x,a.y,!1),i.identifier===u&&(u=null,n||t.type===`touchcancel`?e.UI.cancelPointer():e.UI.handlePointerUp(a.x,a.y))}};return t.addEventListener(`click`,f),t.addEventListener(`contextmenu`,p),t.addEventListener(`dblclick`,m),t.addEventListener(`focus`,h),t.addEventListener(`blur`,g),t.addEventListener(`mousemove`,_),t.addEventListener(`mousedown`,v),t.addEventListener(`mouseup`,y),t.addEventListener(`keydown`,b),t.addEventListener(`keyup`,S),t.addEventListener(`touchstart`,w,{passive:!1}),t.addEventListener(`touchmove`,E,{passive:!1}),t.addEventListener(`touchend`,D,{passive:!1}),t.addEventListener(`touchcancel`,D,{passive:!1}),typeof window<`u`&&(window.addEventListener(`blur`,g),window.addEventListener(`keyup`,C)),{clearCaptured:d,dispose:function(){r(!1),typeof window<`u`&&(window.removeEventListener(`blur`,g),window.removeEventListener(`keyup`,C)),t.removeEventListener(`click`,f),t.removeEventListener(`contextmenu`,p),t.removeEventListener(`dblclick`,m),t.removeEventListener(`focus`,h),t.removeEventListener(`blur`,g),t.removeEventListener(`mousemove`,_),t.removeEventListener(`mousedown`,v),t.removeEventListener(`mouseup`,y),t.removeEventListener(`keydown`,b),t.removeEventListener(`keyup`,S),t.removeEventListener(`touchstart`,w),t.removeEventListener(`touchmove`,E),t.removeEventListener(`touchend`,D),t.removeEventListener(`touchcancel`,D)}}}function p6(e){return{async load(t,n,r,i,a){if(t===`image`){if(e.Sprites.hasSource(n))throw Error(`Duplicate sprite source`);let t=e.Sprites.addSource(n,r),o=()=>{e.Sprites.hasSource(n)&&e.Sprites.unload(n)};i.addEventListener(`abort`,o);try{return await e.Sprites.preload(n),a(),await t.image?.decode?.(),t.image}catch(e){throw i.aborted||o(),e}finally{i.removeEventListener(`abort`,o)}}if(t===`audio`){if(e.Sounds.getSourceRegistration(n))throw Error(`Duplicate sound source`);e.Sounds.addSource(n,r);let t=e.Sounds.getSourceRegistration(n),a=()=>{t===e.Sounds.getSourceRegistration(n)&&e.Sounds.unload(n)};i.addEventListener(`abort`,a);try{return await e.Sounds.preload(n,i),t}catch(e){throw a(),e}finally{i.removeEventListener(`abort`,a)}}if(t===`font`){if(e.Fonts.has(n))throw Error(`Duplicate font`);let t=await new FontFace(n,`url(`+JSON.stringify(r)+`)`).load();return i.aborted||(document.fonts.add(t),e.Fonts.add(n,{family:n})),t}let o=await fetch(r,{signal:i});if(!o.ok)throw Error(`HTTP `+o.status);return a(),o.json()},alias(t,n,r,i){return t===`audio`?e.Sounds.aliasLoaded(n,r):(t===`image`&&e.Sprites.aliasLoaded(n,r),i)},release(t,n,r){t===`image`&&e.Sprites.hasSource(n)&&e.Sprites.getSource(n)===r&&e.Sprites.unload(n),t===`audio`&&e.Sounds.getSourceRegistration(n)===r&&e.Sounds.unload(n),t===`font`&&document.fonts.delete(r)&&e.Fonts.remove(n)}}}function m6(e={}){return{vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`}}function h6(e,t=1){if(typeof e==`string`&&e.startsWith(`#`)){let n=e.slice(1);if(n.length===3)return[parseInt(n[0]+n[0],16)/255,parseInt(n[1]+n[1],16)/255,parseInt(n[2]+n[2],16)/255,t];if(n.length===6)return[parseInt(n.slice(0,2),16)/255,parseInt(n.slice(2,4),16)/255,parseInt(n.slice(4,6),16)/255,t]}return[1,1,1,t]}function g6(e){let[t,n,r]=h6(e);return Math.round(t*255)<<16|Math.round(n*255)<<8|Math.round(r*255)}var _6={kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]},eb=class e{constructor(e,t,n,r=2048){this.logicalWidth=t,this.logicalHeight=n,this.maxQuads=r,this.items=[],this.updated=new WeakSet,this.blend=`normal`,this._postProcess=m6(),this.canvas=e.canvas,this.view=m2(this.canvas,{retain2D:!0})}static tryCreate(t,n,r){try{let i=t.getContext(`webgl2`,{alpha:!0,antialias:!0,preserveDrawingBuffer:!0});return i?new e(i,n,r):null}catch{return null}}resize(e,t){this.logicalWidth=e,this.logicalHeight=t,this.view.resize(this.canvas.width,this.canvas.height)}clear(e=`#000000`){this.items.length=0,this.view.render({camera:_6,nodes:[],background:g6(e)})}setBlendMode(e){this.blend=e}append(e){if(e.width&&e.height){if(this.items.length>=this.maxQuads&&this.submit(!1),e.blend=this.blend,e.width<0||e.height<0){let{x:t,y:n,width:r,height:i}=e;e.transform=[Math.sign(r),0,0,Math.sign(i),t,n],e.x=e.y=0,e.width=Math.abs(r),e.height=Math.abs(i)}this.items.push(e)}}drawRect(e,t,n,r,i,a=1){this.append({x:e,y:t,width:n,height:r,color:g6(i),opacity:Math.min(1,Math.max(0,a))})}drawImageQuad(e,t,n,r,i,a,o,s,c,l=1,u=`#ffffff`){r&&i&&this.append({image:e,crop:[t,n,r,i],x:a,y:o,width:s,height:c,opacity:Math.min(1,Math.max(0,l)),color:g6(u),dynamic:this.updated.has(e)||`getContext`in e||`videoWidth`in e})}uploadTexture(e){this.updated.add(e);for(let t of this.items)t.image===e&&(t.dynamic=!0)}submit(e){if(!this.items.length)return;let{vignette:t,glow:n,tint:r}=this._postProcess,i=e&&(t||n||r!==`#ffffff`)?{vignette:t,glow:n,tint:g6(r)}:void 0;try{this.view.render({camera:_6,nodes:[],overlays:[{width:this.logicalWidth,height:this.logicalHeight,items:this.items,effects:i}]},{clear:!1})}finally{this.items.length=0}}flush(){this.submit(!0)}setPostProcess(e){this._postProcess=m6(e)}get PostProcess(){return{...this._postProcess}}dispose(){this.items.length=0,this.view.dispose()}};function tb(e){let t=e.ownerDocument.createElement(`canvas`),n=t.getContext(`2d`);if(!n)throw Error(`Unable to create a drawing texture.`);let r=m2(e,{retain2D:!0}),i=1,a=1,o;return{view:r,context:n,discard(){o=void 0,t.width=t.width,n.setTransform(t.width/i,0,0,t.height/a,0,0)},resize(e,o,s){i=e,a=o,t.width=Math.round(e*s),t.height=Math.round(o*s),n.setTransform(s,0,0,s,0,0),r.resize(e,o,s)},draw3D(e){o=e,n.save(),n.resetTransform(),n.clearRect(0,0,t.width,t.height),n.restore()},flush({vignette:e,glow:n,tint:s}){let c=o;o=void 0;let[l,u,d]=h6(s),f=Math.round(255*l)<<16|Math.round(255*u)<<8|Math.round(255*d),p={width:i,height:a,items:[{x:0,y:0,width:i,height:a,image:t,dynamic:!0}],effects:e||n||f!==0xffffff?{vignette:e,glow:n,tint:f}:void 0};c?r.render({...c,overlays:[...c.overlays??[],p]}):r.render2D(p)},dispose(){r.dispose()}}}var nb={renderer:`three`,showCollisions:!1,showPerfStats:!1,fps:60,width:360,height:270},rb=class{get NativeSurface(){return this._native}get Three(){return this._native?.view??this._glRenderer?.view??null}draw3D(e){if(this._glRenderer)this._glRenderer.flush(),this._glRenderer.view.render(e),this._canvas2DCtx?.clearRect(0,0,this._config.width,this._config.height);else{if(!this._native?.draw3D)throw Error(`A mounted Three.js viewport is required.`);this._native.draw3D(e)}}constructor(e,t,n=nb){this._native=null,this._overlayCanvas=null,this._glRenderer=null,this._activeRenderer=`canvas2d`,this._postProcess=m6(),this._resizeParticipants=new Set,this._id=Math.round(Math.random()*1e3),this._config={...nb,...n},this._canvas=null,this._canvas2DCtx=null,this._logger=t,this._sprites=e,this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),this._logger.debug(`GameViewport id#${this._id} created`)}get Config(){return this._config}get DevicePixelRatio(){return this._dpr}get Canvas(){return this._canvas}get ActiveRenderer(){return this._activeRenderer}get WebGL2(){return this._glRenderer}onResize(e){return this._resizeParticipants.add(e),()=>this._resizeParticipants.delete(e)}setRenderScale(e){if(!Number.isFinite(e)||e<=0||e>1)throw RangeError(`Invalid render scale`);let t=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio||1);this._dpr!==t*e&&(this._dpr=t*e,this.sizeBuffers(this._config.width??360,this._config.height??270))}resize(e,t){if(![e,t].every(Number.isFinite)||e<=0||t<=0)throw Error(`Viewport dimensions must be positive finite numbers.`);let n=Array.from(this._resizeParticipants,n=>n({width:e,height:t}));this._config.width=e,this._config.height=t,this.sizeBuffers(e,t);for(let e of n)e()}sizeBuffers(e,t){this._canvas&&!this._native&&this._activeRenderer!==`external`&&(this._canvas.width=Math.round(e*this._dpr),this._canvas.height=Math.round(t*this._dpr)),this._overlayCanvas&&(this._overlayCanvas.width=Math.round(e*this._dpr),this._overlayCanvas.height=Math.round(t*this._dpr)),this._native?.resize(e,t,this._dpr),this._glRenderer?.resize(e,t),this._canvas2DCtx?.setTransform?.(this._dpr,0,0,this._dpr,0,0)}attachCanvas(e){if(this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio||1),this._canvas&&this.detachCanvas(),e.ownerDocument&&this._config.renderer!==`external`&&this._config.renderer!==`webgl2`){let t=this._config.renderer===`canvas2d`?tb(e):p2(e);try{t.resize(this._config.width??360,this._config.height??270,this._dpr)}catch(e){throw t.dispose(),e}this._canvas=e,this._native=t,this._canvas2DCtx=t.context,this._activeRenderer=`three`;return}if(this._config.renderer===`external`){if(this._canvas=e,this._activeRenderer=`external`,this._config.native2D){if(this._config.present2D)throw Error(`Choose one external presenter.`);this._native=this._config.native2D(e),this._native.resize(this._config.width??360,this._config.height??270,this._dpr),this._canvas2DCtx=this._native.context}else if(this._config.present2D){let t=e.ownerDocument.createElement(`canvas`);t.width=Math.round((this._config.width??360)*this._dpr),t.height=Math.round((this._config.height??270)*this._dpr);let n=t.getContext(`2d`);if(!n)throw Error(`Cannot create compatibility drawing context.`);n.setTransform(this._dpr,0,0,this._dpr,0,0),this._overlayCanvas=t,this._canvas2DCtx=n}return}this._canvas=e;let t=this._config.width??(e.width||360),n=this._config.height??(e.height||270);if(e.width=Math.round(t*this._dpr),e.height=Math.round(n*this._dpr),this._glRenderer?.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._config.renderer===`webgl2`){let r=eb.tryCreate(e,t,n);if(r){if(this._glRenderer=r,r.setPostProcess(this._postProcess),this._activeRenderer=`three`,typeof document<`u`){let t=document.createElement(`canvas`);t.width=e.width,t.height=e.height,this._overlayCanvas=t,this._canvas2DCtx=t.getContext(`2d`)}}else if(e.ownerDocument)throw this.detachCanvas(),Error(`The legacy WebGL2 renderer requires a working WebGL2 context.`)}this._activeRenderer===`canvas2d`&&(this._canvas2DCtx=e.getContext(`2d`)),this._canvas2DCtx&&typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._logger.debug(`Canvas attached to GameViewport id#${this._id} (${this._activeRenderer})`)}detachCanvas(){this._native?.dispose(),this._native=null,this._glRenderer?.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._canvas=null,this._canvas2DCtx=null,this._logger.debug(`Canvas detached from GameViewport id#${this._id}`)}get Canvas2DContext(){if(this._activeRenderer===`external`&&!this._canvas2DCtx)throw Error(`External renderer owns the canvas context.`);if(this._canvas&&!this._canvas2DCtx&&(this._canvas2DCtx=this._canvas.getContext(`2d`)),!this._canvas2DCtx)throw Error(`Canvas context being accessed but is not available.`);return this._canvas2DCtx}clear(){let e=this._config.width||0,t=this._config.height||0;if(this._glRenderer){let n=typeof this._config.bgColor==`string`?this._config.bgColor:`#000000`;this._glRenderer.clear(n),this._canvas2DCtx&&(typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._canvas2DCtx.clearRect(0,0,e,t));return}let n=this.Canvas2DContext;typeof n.setTransform==`function`&&n.setTransform(this._dpr,0,0,this._dpr,0,0),n.clearRect(0,0,e,t),n.fillStyle=this._config.bgColor||`blue`,n.fillRect(0,0,e,t)}setBlendMode(e){if(this._glRenderer){this._glRenderer.setBlendMode(e);return}let t=this.Canvas2DContext;t.globalCompositeOperation=e===`additive`?`lighter`:e===`multiply`?`multiply`:`source-over`}drawRect(e,t,n,r,i,a,o=1){if(this._glRenderer){this._glRenderer.drawRect(e,t,n,r,i),a&&this._canvas2DCtx&&(this._canvas2DCtx.strokeStyle=a,this._canvas2DCtx.lineWidth=o,this._canvas2DCtx.strokeRect(e,t,n,r));return}let s=this.Canvas2DContext;s.fillStyle=i,s.fillRect(e,t,n,r),a&&(s.strokeStyle=a,s.lineWidth=o,s.strokeRect(e,t,n,r))}drawCircle(e,t,n,r,i,a=1){let o=this.Canvas2DContext;o.beginPath(),o.arc(e,t,n,0,Math.PI*2),o.fillStyle=r,o.fill(),i&&(o.strokeStyle=i,o.lineWidth=a,o.stroke())}drawLine(e,t,n,r,i,a=1){let o=this.Canvas2DContext;o.beginPath(),o.moveTo(e,t),o.lineTo(n,r),o.strokeStyle=i,o.lineWidth=a,o.stroke()}setPostProcess(e){this._postProcess=m6(e),this._glRenderer?.setPostProcess(this._postProcess)}get PostProcess(){return{...this._postProcess}}flush(){if(this._native)this._native.flush(this.PostProcess);else if(this._glRenderer){if(this._overlayCanvas){let e=this._config.width||360,t=this._config.height||270;this._glRenderer.setBlendMode(`normal`),this._glRenderer.drawImageQuad(this._overlayCanvas,0,0,this._overlayCanvas.width,this._overlayCanvas.height,0,0,e,t)}this._glRenderer.flush()}else{if(this._postProcess.vignette>0&&this._canvas2DCtx&&typeof this._canvas2DCtx.createRadialGradient==`function`){let e=this._config.width||360,t=this._config.height||270,n=this._canvas2DCtx;n.save();let r=n.createRadialGradient(e/2,t/2,Math.min(e,t)*.25,e/2,t/2,Math.max(e,t)*.72);r.addColorStop(0,`rgba(0,0,0,0)`),r.addColorStop(1,`rgba(0,0,0,${this._postProcess.vignette*.85})`),n.fillStyle=r,n.fillRect(0,0,e,t),n.restore()}this._activeRenderer===`external`&&this._overlayCanvas&&this._canvas&&this._config.present2D?.(this._overlayCanvas,this._canvas)}}beginCamera(e){let t=this.Canvas2DContext;t.save(),t.translate(e.viewportWidth/2,e.viewportHeight/2),t.scale(e.zoom,e.zoom),e.rotation!==0&&t.rotate(e.rotation),t.translate(-(e.x+e.ShakeOffset.x),-(e.y+e.ShakeOffset.y))}endCamera(){this.Canvas2DContext.restore()}get PagePosition(){let e=this._canvas?.getBoundingClientRect();return{left:e?.left||0,top:e?.top||0,width:e?.width||this._config.width||0,height:e?.height||this._config.height||0}}clientToLogical(e,t){let n=this.PagePosition,r=this._config.width||1,i=this._config.height||1,a=n.width>0?r/n.width:1,o=n.height>0?i/n.height:1;return{x:(e-n.left)*a,y:(t-n.top)*o}}drawElement(e,t){let n=this.Canvas2DContext,r=t??e.getWorldPosition(),i=e.Config.rotation??0,a=e.Config.flipX??!1,o=e.Config.flipY??!1,s=e.Config.alpha??1,c=i!==0||a||o||s!==1,l=e.Config.sprite;if(l){c&&typeof n.save==`function`&&(n.save(),n.globalAlpha*=s,n.translate(r.x,r.y),i!==0&&n.rotate(i),a||o)&&n.scale(a?-1:1,o?-1:1);let t=c?0:r.x,u=c?0:r.y;if(this._sprites.hasSprite(l)){let r=this._sprites.getSprite(l),i=this._sprites.getSource(r.source);if(i){let{x:a,y:o,width:s,height:c}=r.spriteCoordinates,l=e.Config.spriteScale??1,d=(r.scale??1)*l,f=t+r.renderOffset.x*l,p=u+r.renderOffset.y*l;n.drawImage(i,a,o,s,c,f,p,s*d,c*d)}}else{let e=this._sprites.getSource(l);e&&n.drawImage(e,t,u)}c&&typeof n.restore==`function`&&n.restore()}if(this._config.showCollisions&&e.Config.collisions?.Active)for(let t of e.Config.collisions.Boxes)n.beginPath(),n.strokeStyle=t.Color,n.rect(t.XPos,t.YPos,t.Width,t.Height),n.stroke()}drawText(e,t,n){let r=this.Canvas2DContext;t||={x:0,y:0};let i=n.style||`normal`,a=n.variant||`normal`,o=n.weight||`normal`,s=n.size||`10px`,c=n.family||`Arial`,l=n.color||`#000`;r.font=`${i} ${a} ${o} ${s} ${c}`,r.textBaseline=`top`,r.fillStyle=l,r.fillText(e,t.x,t.y),n.stroke_width&&(r.strokeStyle=n.stroke_color||`#fff`,r.lineWidth=n.stroke_width,r.strokeText(e,t.x,t.y))}applyFontString(e){let t=e.style||`normal`,n=e.variant||`normal`,r=e.weight||`normal`,i=e.size||`10px`,a=e.family||`Arial`;this._canvas2DCtx&&(this._canvas2DCtx.font=`${t} ${n} ${r} ${i} ${a}`);let o=parseFloat(i);return Number.isFinite(o)&&o>0?o:10}measureLineWidth(e,t){return this._canvas2DCtx&&typeof this._canvas2DCtx.measureText==`function`?this._canvas2DCtx.measureText(e).width:e.length*t*.6}measureText(e,t,n,r={}){let i=this.applyFontString(t),a=r.lineHeight??Math.ceil(i*1.25),o=r.wrap!==!1&&n!==void 0&&n>0,s=e.split(`
`),c=[];for(let e of s){if(!o){c.push(e);continue}if(e===``){c.push(``);continue}let t=e.split(/\s+/),r=``;for(let e of t){let t=r?`${r} ${e}`:e;r&&this.measureLineWidth(t,i)>n?(c.push(r),r=e):r=t}r&&c.push(r)}let l=0;for(let e of c)l=Math.max(l,this.measureLineWidth(e,i));return{width:l,height:c.length*a,lines:c,lineHeight:a}}drawTextBlock(e,t,n,r={}){let i=this.Canvas2DContext,a=this.measureText(e,n,t.width,r),o=this.applyFontString(n),s=r.align??`left`,c=r.valign??`top`,l=t.y;c===`middle`?l=t.y+(t.height-a.height)/2:c===`bottom`&&(l=t.y+t.height-a.height),i.textBaseline=`top`,i.fillStyle=n.color||`#000`;for(let e=0;e<a.lines.length;e+=1){let r=a.lines[e],c=this.measureLineWidth(r,o),u=t.x;s===`center`?u=t.x+(t.width-c)/2:s===`right`&&(u=t.x+t.width-c);let d=l+e*a.lineHeight;i.fillText(r,u,d),n.stroke_width&&(i.strokeStyle=n.stroke_color||`#fff`,i.lineWidth=n.stroke_width,i.strokeText(r,u,d))}}},ib={source:``,spriteCoordinates:{x:0,y:0,width:20,height:20},renderOffset:{x:0,y:0},scale:1},ab=class{aliasLoaded(e,t){if(this.hasSource(t)||!this.getSource(e))throw Error(`Invalid image alias`);this.sources[t]=this.sources[e],this._loadPromises[t]=Promise.resolve()}constructor(e){this._cacheBustToken=null,this._cacheBustParam=`v`,this.sources=Object.create(null),this.sprites=Object.create(null),this._logger=e,this._loadPromises=Object.create(null)}setCacheBust(e,t=`v`){this._cacheBustToken=e,this._cacheBustParam=t}addSource(e,t,n={}){let r=t3(t,n.cacheBust===!1?null:n.cacheBust??this._cacheBustToken,n.cacheBustParam??this._cacheBustParam);if(typeof Image>`u`){let t={path:r,image:null,state:`error`,error:`Image constructor is not available in this environment.`};return this.sources[e]=t,this._loadPromises[e]=Promise.reject(Error(t.error)),this._logger.warn(`Sprite source '${e}' could not load: Image API unavailable.`),t}let i=new Image,a={path:r,image:i,state:`loading`};return this.sources[e]=a,this._loadPromises[e]=new Promise((t,n)=>{i.onload=()=>{a.state=`ready`,this._logger.debug(`Sprite image source '${e}' is ready.`),t()},i.onerror=()=>{let t=`Failed to load sprite image source '${e}' from '${r}'.`;a.state=`error`,a.error=t,this._logger.warn(t),n(Error(t))},i.src=r,i.complete&&i.naturalWidth>0&&(a.state=`ready`,t())}),this._logger.debug(`Added Sprite image source '${e}'.`),a}getSource(e){let t=this.sources[e];return!t||!t.image?null:t.state===`ready`||t.image.complete&&t.image.naturalWidth>0?t.image:null}hasSource(e){return!!this.sources[e]}getSourceState(e){if(!this.sources[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this.sources[e].state}async preload(e){if(e!==void 0){if(!this._loadPromises[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this._loadPromises[e]}await Promise.all(Object.values(this._loadPromises))}addSprite(e,t,n){if(!this.sources[t])throw Error(`Sprite source ID '${t}' does not exist`);this.sprites[e]={...ib,...n},this._logger.debug(`Generated new Sprite ID#'${e}'.`)}hasSprite(e){return!!this.sprites[e]}getSprite(e){if(!this.sprites[e])throw Error(`Sprite '${e}' does not exist.`);return this.sprites[e]}removeSprite(e){return this.sprites[e]?(delete this.sprites[e],!0):!1}unload(e){if(!this.sources[e])return!1;delete this.sources[e],delete this._loadPromises[e];let t=Object.keys(this.sprites);for(let n=0;n<t.length;n+=1){let r=t[n];this.sprites[r].source===e&&delete this.sprites[r]}return this._logger.debug(`Unloaded Sprite source '${e}'.`),!0}unloadAll(){this.sources=Object.create(null),this.sprites=Object.create(null),this._loadPromises=Object.create(null)}},ob=class{constructor(e){this._elements=Object.create(null),this._elementIndex=[],this._logger=e}add(e){let t=e.Config.name;if(this._elements[t])throw Error(`Element '${t}' already exists`);this._elements[t]=e,this._elementIndex.push(e),e.setWorldPositionResolver(e=>this.getWorldPosition(e)),this._logger.debug(`Added GameElement '${t}' to manager.`)}has(e){return!!this._elements[e]}get(e){if(!this._elements[e])throw Error(`Element ${e} not found`);return this._elements[e]}remove(e){let t=this._elements[e];return t?(delete this._elements[e],this._elementIndex=this._elementIndex.filter(e=>e!==t),t.setWorldPositionResolver(null),this._logger.debug(`Removed GameElement '${e}' from manager.`),!0):!1}clear(){for(let e=0;e<this._elementIndex.length;e+=1)this._elementIndex[e].setWorldPositionResolver(null);this._elements=Object.create(null),this._elementIndex=[],this._logger.debug(`Cleared all GameElements from manager.`)}get All(){return this._elementIndex}getWorldPosition(e){let t=typeof e==`string`?this.get(e):e,n=0,r=0,i=new Set;for(;t;){let e=t.Config.name;if(i.has(e))throw Error(`Cyclic parent hierarchy detected at element '${e}'.`);i.add(e),n+=t.Config.pos?.x??0,r+=t.Config.pos?.y??0,t=t.Config.parent?this.get(t.Config.parent):void 0}return{x:n,y:r}}update(e,t){for(let n=0;n<this._elementIndex.length;n+=1)if(this._elementIndex[n].onUpdate&&typeof this._elementIndex[n].onUpdate==`function`){let r=this._elementIndex[n];this.diagnostics?this.diagnostics.time(`update`,r.Config.name,()=>r.onUpdate(e,t)):r.onUpdate(e,t)}}drawElement(e,t,n){this.diagnostics?this.diagnostics.time(`draw`,e.Config.name,()=>e.onDraw(t,n)):e.onDraw(t,n)}redraw(e,t){for(let n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onDraw&&typeof this._elementIndex[n].onDraw==`function`&&this.drawElement(this._elementIndex[n],e,t)}redrawSorted(e,t){let n=[...this._elementIndex].sort((e,t)=>{let n=(e.Config.zIndex??0)-(t.Config.zIndex??0);return n===0?(e.Config.pos?.y??0)-(t.Config.pos?.y??0):n});for(let r=0;r<n.length;r+=1)n[r].onDraw&&typeof n[r].onDraw==`function`&&this.drawElement(n[r],e,t)}},sb={family:`Arial`,size:`10px`,color:`black`,style:`normal`,variant:`normal`,weight:`normal`},cb=class{constructor(e){this._logger=e,this._fonts={},this.add(`default`)}add(e,t={}){if(this._fonts[e])throw Error(`Font '${e}' already set`);this._fonts[e]={...sb,...t},this._logger.debug(`Added font '${e}'`)}get(e){if(!this._fonts[e])throw Error(`Font '${e}' not set`);return this._fonts[e]}has(e){return!!this._fonts[e]}remove(e){if(e==="default")return!1;let t=this.has(e);return delete this._fonts[e],t}};function lb(e,t,n){let r=new Map,i=new Map,a=[];for(let o of e){let e=t(o),s=n(o);if(!e||r.has(e)||s.length!==new Set(s).size)throw Error(`Invalid or duplicate dependency ID `+e);r.set(e,s.length),s.length||a.push(o);for(let e of s){let t=i.get(e)??[];t.push(o),i.set(e,t)}}i.forEach((e,t)=>{if(!r.has(t))throw Error(`Unknown dependency `+t)});for(let e=0;e<a.length;e++)for(let n of i.get(t(a[e]))??[]){let e=t(n),i=r.get(e)-1;r.set(e,i),i||a.push(n)}if(a.length!==e.length)throw Error(`Dependency cycle`);return{order:a,followers:i}}function ub(e,t,n){if(!(Number.isFinite(e)&&e>=t&&e<=n))throw RangeError(`Invalid mixer parameter`);return e}function db(e,t,n=e.destination){let{order:r}=lb(t,e=>e.id,e=>[...e.destination===void 0?[]:[e.destination],...(e.sends??[]).map(e=>e.to)]),i=new Map,a=[],o=e=>(a.push(e),e),s=e=>{let t=i.get(e);if(!t)throw Error(`Unknown or disposed mixer bus `+e);return t};function c(){a.splice(0).forEach(e=>e.disconnect()),i.clear()}function l(t){switch(t.kind){case`eq`:{let n=o(e.createBiquadFilter());return n.type=`peaking`,n.frequency.value=ub(t.hz,1,e.sampleRate/2),n.gain.value=ub(t.db,-40,40),n}case`delay`:{let n=o(e.createDelay(10));return n.delayTime.value=ub(t.seconds,0,10),n}case`reverb`:{let n=o(e.createConvolver());return n.normalize=!1,n.buffer=t.impulse,n}case`compressor`:case`limiter`:{let n=o(e.createDynamicsCompressor());return n.threshold.value=ub(t.threshold,-100,0),n.ratio.value=t.kind===`limiter`?20:ub(t.ratio??4,1,20),n.knee.value=0,n.attack.value=ub(t.attack??.003,0,1),n.release.value=ub(t.release??.25,0,1),n}default:throw Error(`Unknown mixer stage`)}}try{for(let t of r){let r=o(e.createGain()),a=o(e.createGain()),c=o(e.createGain()),u=r;for(let e of t.effects??[])u=u.connect(l(e));u.connect(a).connect(c).connect(t.destination===void 0?n:s(t.destination).input);for(let n of t.sends??[]){let t=o(e.createGain());t.gain.value=ub(n.gain,0,1),c.connect(t).connect(s(n.to).input)}i.set(t.id,{input:r,level:a,duck:c})}}catch(e){throw c(),e}let u=new WeakMap;function d(e,t,n,r){let i=u.get(e);i&&i.time>n?e.cancelAndHoldAtTime(n):e.setValueAtTime(i?.value??1,n),u.set(e,{time:n+r,value:t}),r?e.linearRampToValueAtTime(t,n+r):e.setValueAtTime(t,n)}return{input:e=>s(e).input,snapshot(t,n,r=e.currentTime){ub(r,0,1/0),ub(n,0,1/0),Object.entries(t).map(([e,t])=>({gain:s(e).level.gain,target:ub(t,0,1)})).forEach(e=>d(e.gain,e.target,r,n))},duck(t,n,r,i,a,o=e.currentTime){[o,r,i,a].forEach(e=>ub(e,0,1/0));let c=s(t).duck.gain;d(c,ub(n,0,1),o,r),c.setValueAtTime(n,o+r+i),c.linearRampToValueAtTime(1,o+r+i+a),u.set(c,{time:o+r+i+a,value:1})},dispose:c}}function fb(e){if(!Array.isArray(e)||e.length!==3||!Number.isFinite(e[0])||!Number.isFinite(e[1])||!Number.isFinite(e[2]))throw RangeError(`Invalid audio vector`)}function pb(e){fb(e);let t=Math.hypot(...e);if(!Number.isFinite(t)||t===0)throw RangeError(`Invalid audio orientation`);return[e[0]/t,e[1]/t,e[2]/t]}function mb(e,t,n,r){e.value=r[0],t.value=r[1],n.value=r[2]}function hb(e,t){fb(t.position);let n=pb(t.forward??[0,0,-1]),r=pb(t.up??[0,1,0]),i=n[0]*r[0]+n[1]*r[1]+n[2]*r[2];if(Math.abs(i)>.999999)throw RangeError(`Audio listener up parallel to forward`);if(!e.positionX||!e.forwardX){if(!e.setPosition||!e.setOrientation)return!1;e.setPosition(...t.position),e.setOrientation(...n,...r)}else mb(e.positionX,e.positionY,e.positionZ,t.position),mb(e.forwardX,e.forwardY,e.forwardZ,n),mb(e.upX,e.upY,e.upZ,r);return!0}function gb(e){let{gain:t=1,lowpassHz:n=2e4}=e;if(!Number.isFinite(t)||t<0||t>1||!Number.isFinite(n)||n<=0)throw RangeError(`Invalid acoustic zone`)}function _b(e,t,n,r,i,a){let{near:o=1,far:s=50,volume:c=1,rate:l=1,panning:u=`equalpower`,environment:d={}}=i;if(fb(r),gb(d),![o,s,c,l].every(Number.isFinite)||o<=0||s<=o||c<0||c>1||l<=0||![`HRTF`,`equalpower`].includes(u))throw RangeError(`Invalid spatial sound options`);let f=e.createBufferSource(),p=e.createPanner(),m=e.createGain(),h=e.createBiquadFilter(),g=!0;function _(e){if(g){g=!1,a.delete(v),f.onended=null;try{e&&f.stop()}finally{f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect()}}}let v={get active(){return g},move(e){g&&(fb(e),p.positionX?mb(p.positionX,p.positionY,p.positionZ,e):p.setPosition(...e))},setDoppler(e,t,n){g&&(f.playbackRate.value=l*e8(e,t,n))},setEnvironment(t){g&&(gb(t),m.gain.value=c*(t.gain??1),h.frequency.value=Math.min(e.sampleRate/2,t.lowpassHz??2e4))},stop(){_(!0)}};try{f.buffer=t,f.loop=!!i.loop,f.playbackRate.value=l,p.panningModel=u,p.distanceModel=`linear`,p.refDistance=o,p.maxDistance=s,p.rolloffFactor=1,h.type=`lowpass`,h.Q.value=-3,v.move(r),v.setEnvironment(d),f.connect(h),h.connect(p),p.connect(m),m.connect(n),f.onended=()=>_(!1),a.add(v),f.start()}catch(e){throw _(!1),e}return v}function e8(e,t,n=!1,r=343){if(n)return 1;if(![e,t,r].every(Number.isFinite)||r<=0)throw RangeError(`Invalid velocity`);return Math.max(.125,Math.min(8,(r+Math.max(-.99*r,t))/(r+Math.max(-.99*r,e))))}var t8=class{setVolume(e){this.audio&&(this.audio.volume=Math.max(0,Math.min(1,e)))}constructor(){this.status=`ready`,typeof Audio<`u`?(this.audio=new Audio,this.audio.onplay=()=>{this.status=`playing`},this.audio.onplaying=()=>{this.status=`playing`},this.audio.onwaiting=()=>{this.status=`ready`},this.audio.onpause=()=>{this.status===`playing`&&(this.status=`paused`)},this.audio.onended=()=>{this.status=`ready`}):this.audio=null}get Status(){return this.status}get Source(){return this.audio?.src??``}set Source(e){this.audio&&(this.audio.src=e)}async play(){if(typeof window>`u`||!this.audio)return!1;try{return await this.audio.play(),this.status=`playing`,!0}catch{return this.status=`ready`,!1}}pause(){typeof window<`u`&&this.audio&&this.audio.pause()}stop(){if(typeof window<`u`&&this.audio){this.audio.pause();try{this.audio.currentTime=0}catch{}}this.status=`ready`}mute(){typeof window<`u`&&this.audio&&(this.audio.muted=!0)}unmute(){typeof window<`u`&&this.audio&&(this.audio.muted=!1)}},n8=class e{constructor(e,t=10){this.routes=new Map,this.spatialVoices=new Set,this.scheduled=new Set,this.activeMusicGain=null,this.cacheBustToken=null,this.cacheBustParam=`v`,this.loading=!1,this.pageSuspended=!1,this.resumeContext=!1,this.pausedChannels=new Set,this.outputs=new Map,this.logger=e,this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={},this.channels=[],this.buses={},this.activeWebSources=new Set,this.activeMusicSource=null,this.audioCtx=this.createAudioContext(),this.initBus(`master`,1),this.initBus(`sfx`,1),this.initBus(`music`,1),this.logger.info(`Initiating ${t} Audio Channels...`);for(let e=0;e<t;e+=1)this.channels[e]=new t8,this.channels[e].mute()}routeBuffer(e,t,n,r){let i=e.createBufferSource();i.buffer=t,i.loop=!!r.loop,r.rate!==void 0&&(i.playbackRate.value=r.rate);let a=e.createGain();a.gain.value=Math.min(1,Math.max(0,r.volume??1)),i.connect(a);let o=this.buses[n].gainNode??e.destination;if(r.pan!==void 0&&typeof e.createStereoPanner==`function`){let t=e.createStereoPanner();t.pan.value=Math.min(1,Math.max(-1,r.pan)),a.connect(t),t.connect(o)}else a.connect(o);return i}setListener3D(e){let t=this.audioCtx;return!!t?.listener&&t.state!==`closed`&&hb(t.listener,e)}playSpatial3D(e,t,n={}){let r=this.audioCtx,i=n.bus??`sfx`;if(!Object.prototype.hasOwnProperty.call(this.sources,e))throw Error(`Unknown audio source `+e);if(!r||r.state!==`running`||this.loading||!this.buffers[e]||!r.createPanner||!r.createBiquadFilter)return null;Object.prototype.hasOwnProperty.call(this.buses,i)||this.initBus(i,1);let a=this.buses[i].gainNode;return a?_b(r,this.buffers[e],a,t,n,this.spatialVoices):null}get audioTime(){return this.audioCtx?.currentTime??null}schedule(e,t={}){let n=this.audioCtx;if(!n||n.state===`closed`)return null;let r=t.bus??`sfx`,i=t.rate??1,a=t.at??n.currentTime;if(!Number.isFinite(a)||a<0||!Number.isFinite(i)||i<=0||!Number.isFinite(e.duration)||e.duration<=0)throw RangeError(`Invalid sound timing`);Object.prototype.hasOwnProperty.call(this.buses,r)||this.initBus(r,1);let o=this.routeBuffer(n,e,r,{...t,loop:!1}),s=Math.max(n.currentTime,a),c,l=new Promise(e=>{c=e}),u=()=>Math.min(e.duration,Math.max(0,n.currentTime-s)*i),d,f=t=>{d===void 0&&(d=t?u():e.duration,this.scheduled.delete(p),o.onended=null,t&&o.stop(),o.disconnect(),c(t&&d<e.duration?`cancelled`:`ended`))},p={startTime:s,finished:l,get elapsed(){return d??u()},cancel:()=>f(!0)};o.onended=()=>f(!1),this.scheduled.add(p);try{o.start(s)}catch(e){throw this.scheduled.delete(p),o.disconnect(),e}return p}createAudioContext(){if(typeof window>`u`)return null;let e=window.AudioContext??window.webkitAudioContext??globalThis.AudioContext;if(typeof e!=`function`)return null;try{return new e}catch{return null}}initBus(e,t){let n=null;if(this.audioCtx&&typeof this.audioCtx.createGain==`function`){if(n=this.audioCtx.createGain(),n.gain.value=t,e===`master`)n.connect(this.audioCtx.destination);else{let e=this.buses.master?.gainNode;e?n.connect(e):n.connect(this.audioCtx.destination)}}this.buses[e]={volume:t,muted:!1,gainNode:n}}aliasLoaded(e,t){if(this.sources[t]||this.sourceStates[e]!==`ready`)throw Error(`Invalid sound alias`);return this.sources[t]=this.sources[e],this.sourceStates[t]=`ready`,this.buffers[e]&&(this.buffers[t]=this.buffers[e]),this.sourceRegistrations[t]={}}setPageSuspended(e){if(this.pageSuspended===e)return;this.pageSuspended=e;let t=this.audioCtx;if(e){t?.state===`running`&&typeof t.suspend==`function`&&(this.resumeContext=!0,t.suspend().catch(()=>{}));for(let e of this.channels)e.Status===`playing`&&(this.pausedChannels.add(e),e.pause())}else this.resumeContext&&t&&typeof t.resume==`function`&&t.resume().catch(()=>{}),this.resumeContext=!1,this.pausedChannels.forEach(e=>{e.Status!==`ready`&&(this.loading||e.unmute(),e.play())}),this.pausedChannels.clear()}setLoading(e){this.loading=e;for(let t of this.channels)t.Status===`playing`&&(e?t.mute():t.unmute());for(let e of Object.keys(this.buses))this.applyBusGain(e)}applyBusGain(e){this.routes.forEach(({bus:t,gain:n},r)=>{if(e!==`master`&&e!==t)return;let i=this.isBusMuted(`master`)||this.isBusMuted(t),a=t===`master`?1:this.getBusVolume(`master`);r.setVolume(i?0:a*this.getBusVolume(t)*n)});let t=this.buses[e];if(!t||!t.gainNode)return;let n=this.loading||t.muted?0:t.volume;t.gainNode.gain.value=n,this.audioCtx&&typeof t.gainNode.gain.setValueAtTime==`function`&&t.gainNode.gain.setValueAtTime(n,this.audioCtx.currentTime)}async unlock(){if(!this.pageSuspended&&this.audioCtx&&this.audioCtx.state===`suspended`&&typeof this.audioCtx.resume==`function`)try{await this.audioCtx.resume()}catch{}}setBusVolume(e,t){let n=Math.min(1,Math.max(0,t));this.buses[e]?(this.buses[e].volume=n,this.applyBusGain(e)):this.initBus(e,n)}getBusVolume(e){return this.buses[e]?.volume??1}setBusMuted(e,t){this.buses[e]||this.initBus(e,1),this.buses[e].muted=t,this.applyBusGain(e)}isBusMuted(e){return!!this.buses[e]?.muted}getSourceState(e){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return this.sourceStates[e]??`idle`}getSourceRegistration(e){return this.sourceRegistrations[e]??null}getNextAvailableChannel(){let e=this.channels.findIndex(e=>e.Status===`ready`);if(e<0)throw Error(`Too much audio playing at once`);return e}setCacheBust(e,t=`v`,n){this.cacheBustToken=e,this.cacheBustParam=t,this.fetchCacheMode=n}addSource(e,t,n={}){if(this.sources[e])throw Error(`Sound source '${e}' already exists`);let r=t3(t,n.cacheBust===!1?null:n.cacheBust??this.cacheBustToken,n.cacheBustParam??this.cacheBustParam);this.sources[e]=r,this.sourceRegistrations[e]=Object.freeze({url:r}),this.sourceStates[e]=`idle`,this.logger.debug(`Added sound '${e}' with source '${r}'`)}async preload(e,t){let n=e===void 0?Object.keys(this.sources):[e];for(let e of n){let n=this.sources[e];if(!n)throw Error(`Sound source '${e}' does not exist`);if(!this.buffers[e]){if(!this.audioCtx||typeof fetch!=`function`){if(t&&typeof fetch==`function`){let e=await fetch(n,{signal:t});if(!e.ok)throw Error(`Audio unavailable`);if(await e.arrayBuffer(),t.aborted)return}this.sourceStates[e]=`ready`}else{this.sourceStates[e]=`loading`;try{let r=t?await fetch(n,{cache:this.fetchCacheMode,signal:t}):this.fetchCacheMode?await fetch(n,{cache:this.fetchCacheMode}):await fetch(n);if(r.ok===!1)throw Error(`Audio unavailable`);let i=await r.arrayBuffer(),a=await this.audioCtx.decodeAudioData(i);if(t?.aborted)return;this.buffers[e]=a,this.sourceStates[e]=`ready`}catch(r){if(t?.aborted)return;throw this.sourceStates[e]=`error`,this.logger.warn(`Failed to preload sound '${e}' from '${n}'.`),r}}}}}async play(e,t={}){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);if(typeof window>`u`||this.loading||this.pageSuspended)return!1;let n=t.bus??`sfx`;if(this.buses[n]||this.initBus(n,1),this.buses.master?.muted||this.buses[n]?.muted)return!1;if(this.audioCtx&&this.buffers[e]){await this.unlock();let r=this.routeBuffer(this.audioCtx,this.buffers[e],n,t);return this.activeWebSources.add(r),r.onended=()=>{this.activeWebSources.delete(r)},r.start(0),!0}if(this.buses.master?.muted||this.buses[n]?.muted)return!1;let r=this.getNextAvailableChannel();this.logger.debug(`Playing ${e} on channel#${r}`),this.channels[r].Source=this.sources[e],this.routes.set(this.channels[r],{bus:n,gain:Math.min(1,Math.max(0,t.volume??1))}),this.applyBusGain(n),this.channels[r].unmute();let i=await this.channels[r].play();return i||(this.channels[r].mute(),this.logger.warn(`Failed to play sound '${e}' on channel#${r}`)),i}async playMusic(e,t={}){if(this.stopMusic(),typeof window>`u`)return!1;if(this.audioCtx&&this.buffers[e]){await this.unlock();let n=this.audioCtx.createBufferSource();n.buffer=this.buffers[e],n.loop=t.loop??!0;let r=this.audioCtx.createGain();return r.gain.value=Math.min(1,Math.max(0,t.volume??1)),this.startMusicSource(n,r,this.audioCtx.destination),!0}return this.play(e,{...t,bus:`music`})}static computeSpatialMix(e,t,n=600,r=1,i=n*.6){let a=e.x-t.x,o=e.y-t.y,s=Math.hypot(a,o);if(n<=0||s>=n)return{volume:0,pan:0};let c=Math.max(0,1-s/n),l=Math.min(1,Math.max(-1,a/Math.max(1,i)));return{volume:Math.min(1,Math.max(0,r*c)),pan:l}}async playSpatial(t,n,r,i={}){if(!this.sources[t])throw Error(`Sound source '${t}' does not exist`);let a=i.maxDistance??600,o=e.computeSpatialMix(n,r,a,i.volume??1,i.panRange??a*.6);return o.volume<=0?!1:this.play(t,{...i,volume:o.volume,pan:o.pan})}async crossfadeMusic(e,t=1,n={}){if(typeof window>`u`)return!1;if(!this.audioCtx||!this.buffers[e]||t<=0)return this.playMusic(e,n);await this.unlock();let r=this.audioCtx.currentTime,i=Math.max(.02,t),a=this.activeMusicSource,o=this.activeMusicGain;if(a&&o)try{o.gain.setValueAtTime(o.gain.value,r),o.gain.linearRampToValueAtTime(0,r+i),a.stop(r+i+.02)}catch{}let s=this.audioCtx.createBufferSource();s.buffer=this.buffers[e],s.loop=n.loop??!0;let c=Math.min(1,Math.max(0,n.volume??1)),l=this.audioCtx.createGain();return l.gain.setValueAtTime(0,r),l.gain.linearRampToValueAtTime(c,r+i),this.startMusicSource(s,l,this.audioCtx.destination),!0}startMusicSource(e,t,n){e.connect(t),t.connect(this.buses.music?.gainNode??n),this.activeMusicSource=e,this.activeMusicGain=t,this.activeWebSources.add(e),e.onended=()=>{this.activeWebSources.delete(e),this.activeMusicSource===e&&(this.activeMusicSource=null,this.activeMusicGain=null)},e.start(0)}stopMusic(){if(this.activeMusicSource){try{this.activeMusicSource.stop()}catch{}this.activeWebSources.delete(this.activeMusicSource),this.activeMusicSource=null,this.activeMusicGain=null}}stopAll(){this.pageSuspended=this.resumeContext=!1,this.pausedChannels.clear(),this.logger.info(`Stopping audio channels`),this.stopMusic();for(let e of Array.from(this.spatialVoices))e.stop();for(let e of Array.from(this.scheduled))e.cancel();let e=Array.from(this.activeWebSources);for(let t=0;t<e.length;t+=1)try{e[t].stop()}catch{}this.activeWebSources.clear();for(let e of this.channels)e.stop(),e.mute();this.audioCtx&&typeof this.audioCtx.suspend==`function`&&this.audioCtx.state===`running`&&this.audioCtx.suspend().catch(()=>{})}get outputContext(){return this.audioCtx}connectOutput(e){let t=this.audioCtx,n=this.buses.master?.gainNode;if(!t||!n||t.state===`closed`)throw Error(`Mixer unavailable`);if(e.context!==t||e===t.destination||!e.numberOfInputs)throw TypeError(`Expected a separate destination on the mixer context`);let r=this.outputs.get(e);if(r)return r;let i=t.createGain();i.channelCount=2,i.channelCountMode=`explicit`,i.connect(e);try{n.connect(i)}catch(e){throw i.disconnect(),e}let a=()=>{this.outputs.get(e)===a&&(this.outputs.delete(e),n.disconnect(i),i.disconnect())};return this.outputs.set(e,a),a}routeEffects(e){let t=this.audioCtx,n=this.buses.master.gainNode;if(!t||!n||this.removeGraph)throw Error(`Mixer unavailable or graph already connected`);if(e.some(e=>e.id===`master`||e.id in Object.prototype))throw Error(`Reserved mixer bus`);let r=db(t,e,n),i=[],a=()=>{this.removeGraph===a&&(this.removeGraph=void 0,i.forEach(e=>{e.disconnect(),e.connect(n)}),r.dispose())};this.removeGraph=a;try{for(let{id:t}of e){this.buses[t]||this.initBus(t,1);let e=this.buses[t].gainNode;i.push(e),e.disconnect(),e.connect(r.input(t))}return{...r,dispose:a}}catch(e){throw a(),e}}dispose(){this.outputs.forEach(e=>e()),this.removeGraph?.(),this.stopAll(),this.audioCtx&&typeof this.audioCtx.close==`function`&&this.audioCtx.state!==`closed`&&this.audioCtx.close().catch(()=>{}),this.audioCtx=null}reopen(){if(this.audioCtx)return;let e=Object.entries(this.buses).map(([e,t])=>({id:e,volume:t.volume,muted:t.muted}));if(this.audioCtx=this.createAudioContext(),this.audioCtx){this.buses={};for(let{id:t,volume:n,muted:r}of e.sort((e,t)=>Number(t.id===`master`)-Number(e.id===`master`)))this.initBus(t,n),this.setBusMuted(t,r)}}unload(e){let t=!!this.sources[e];return delete this.sources[e],delete this.sourceRegistrations[e],delete this.sourceStates[e],delete this.buffers[e],t}unloadAll(){this.stopAll(),this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={}}},r8;{let e=r8||={};e[e.warn=0]=`warn`,e[e.info=1]=`info`,e[e.debug=2]=`debug`}var i8=class{constructor(e,t){this.logLevel=t,this.gameId=e}debug(e){this.logLevel==r8.debug&&console.log(`[GID${this.gameId}][DEBUG] ${e}`)}info(e){this.logLevel>=r8.info&&console.log(`[GID${this.gameId}][INFO] ${e}`)}warn(e){this.logLevel>=r8.warn&&console.log(`[GID${this.gameId}][WARN] ${e}`)}},a8={priority:-1/0,actions:{}};function o8(e,t,n){return t>=e.x&&t<=e.x+e.width&&n>=e.y&&n<=e.y+e.height}var s8=class{constructor(e,t){this.actions=new Map,this.keys=new Map,this.buttons=new Map,this.gamepads=new Map,this.touchAreas=[],this.owners=new Map;for(let e of[...t].reverse().sort((e,t)=>t.priority-e.priority))for(let t of Object.keys(e.actions))this.add(t,e.actions[t],e);e.forEach((e,t)=>this.add(t,e,a8))}add(e,t,n){this.actions.has(e)||(this.owners.set(e,n),this.actions.set(e,t.filter(e=>typeof e==`string`?this.claim(this.keys,e,n):`mouseButton`in e?this.claim(this.buttons,e.mouseButton,n):`gamepadButton`in e?this.claim(this.gamepads,(e.gamepadIndex??0)+`:`+e.gamepadButton,n):(this.touchAreas.push({rect:e.touchRect,owner:n}),!0))))}claim(e,t,n){return e.has(t)||e.set(t,n),e.get(t)===n}touchOwner(e,t){return this.touchAreas.find(n=>o8(n.rect,e,t))?.owner}acceptsTouch(e,t,n){return this.touchOwner(t,n)===this.owners.get(e)}},c8=class{constructor(){this.layers=[],this.composites=new Map,this._bindings=new Map,this._currentDevice=null,this._activeAxes=new Set,this._sensitivity=1,this._deadzone=.15,this._invertedAxes=new Set,this._keysDown=new Set,this._mouseDown=new Set,this._polledButtonCounts=new Map,this._gamepadDown=new Map,this._touches=new Map,this._prevActions=new Set,this._currActions=new Set,this._suppressed=!1,this._blockedKeys=new Set,this._blockedMouse=new Set,this._blockedGamepad=new Set,this._blockedAxes=new Set,this._blockedTouches=new Set,this._pads=[]}get activeBindings(){return this.contexts?.actions??this._bindings}pushContext(e,t=0){if(!Number.isFinite(t))throw RangeError(`Invalid input context priority`);let n={priority:t,actions:r4({actions:e}).actions};for(let e of Object.keys(n.actions))if(this.composites.has(e))throw RangeError(`Context shadows composite `+e);return this.layers.push(n),this.refreshContexts(),()=>{let e=this.layers.indexOf(n);e<0||(this.layers.splice(e,1),this.refreshContexts())}}refreshContexts(){if(!this.contexts&&!this.layers.length)return;let e=this.contexts??new s8(this._bindings,[]),t=new s8(this._bindings,this.layers);this._keysDown.forEach(n=>{e.keys.get(n)!==t.keys.get(n)&&(this._blockedKeys.add(n),this._keysDown.delete(n))}),this._mouseDown.forEach(n=>{e.buttons.get(n)!==t.buttons.get(n)&&(this._blockedMouse.add(n),this._mouseDown.delete(n))}),this._gamepadDown.forEach((n,r)=>n.forEach(n=>{let i=r+`:`+n;e.gamepads.get(i)!==t.gamepads.get(i)&&this.captureGamepadButton(n,r)})),this._touches.forEach(({x:n,y:r},i)=>{e.touchOwner(n,r)!==t.touchOwner(n,r)&&(this._blockedTouches.add(i),this._touches.delete(i))}),this.contexts=this.layers.length?t:void 0}resetComposites(){this.composites.forEach((e,t)=>{e.ticks=e.value=0,this._currActions.delete(t),this._prevActions.delete(t)})}bindComposite(e,t){let{holdTicks:n=1,all:r=[],axis:i}=t,a=[...r,i?.positive,i?.negative].filter(e=>e!==void 0);if(!e||this.activeBindings.has(e)||!Number.isInteger(n)||n<1||!a.length&&i?.stick===void 0||a.some(e=>!this.activeBindings.has(e))||i?.stick!==void 0&&(!Number.isInteger(i.stick)||i.stick<0))throw RangeError(`Invalid composite control `+e);this._prevActions.delete(e),this._currActions.delete(e),this.composites.set(e,{spec:structuredClone(t),ticks:0,value:0})}actionValue(e){return this.composites.get(e)?.value??Number(this.isActionPressed(e))}get currentDevice(){return this._currentDevice}applyProfile(e){let t=r4(e);this._suppressed||(this.setSuppressed(!0),this.setSuppressed(!1)),this._bindings.clear();for(let e of Object.keys(t.actions))this.composites.delete(e),this._bindings.set(e,[...t.actions[e]]);this.refreshContexts(),this._sensitivity=t.sensitivity,this._deadzone=t.deadzone,this._pads.forEach((e,t)=>{e.connected!==!1&&this.pollAxes(e,e.index??t,!0)}),this._invertedAxes=new Set(t.invertedAxes)}getProfile(){let e=Object.create(null);return this._bindings.forEach((t,n)=>{e[n]=t}),r4({actions:e,deadzone:this._deadzone,sensitivity:this._sensitivity,invertedAxes:Array.from(this._invertedAxes)})}applyRecordedFrame(e,t){if(this.clearAll(),this.replayInput=e,this._suppressed)return;!e.controls&&e.axes.length&&t.push(`legacy-axis-layout`);let n=this.activeBindings;for(let r of[...e.held,...e.released]){let i=this.composites.get(r);if(!i&&!n.get(r)?.length)t.push(`unbound:`+r);else if(e.released.includes(r))this._prevActions.add(r);else if(this._currActions.add(r),e.pressed.includes(r)||this._prevActions.add(r),i){let n=e.controls?.values[r];typeof n!=`number`&&t.push(`composite:`+r),i.value=typeof n==`number`?n:1}}for(let t of e.touches)this._touches.set(t.id,{...t})}isKeyBlocked(e){return this._suppressed||this._blockedKeys.has(e)}setSuppressed(e){if(e!==this._suppressed){if(e){for(let e of Array.from(this._keysDown))this._blockedKeys.add(e);for(let e of Array.from(this._mouseDown))this._blockedMouse.add(e);for(let[e,t]of Array.from(this._gamepadDown))for(let n of Array.from(t))this._blockedGamepad.add(`${e}:${n}`);for(let e of Array.from(this._touches.keys()))this._blockedTouches.add(e);this._activeAxes.forEach(e=>this._blockedAxes.add(e)),this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this.resetComposites()}this._suppressed=e}}bindAction(e,t){this._bindings.has(e)&&this.resetComposites(),this.composites.delete(e),this._bindings.set(e,[...t]),this.refreshContexts()}hasAction(e){return this.activeBindings.has(e)||this.composites.has(e)}unbindAction(e){this.resetComposites(),this.composites.delete(e),this._bindings.delete(e),this.refreshContexts()}setKeyState(e,t){t||this._blockedKeys.delete(e),t&&this._suppressed&&this._blockedKeys.add(e),t&&(this._suppressed||this._blockedKeys.has(e))||(t?(this._keysDown.has(e)||(this._currentDevice=`keyboard`),this._keysDown.add(e)):this._keysDown.delete(e))}setMouseButtonState(e,t){t||this._blockedMouse.delete(e),t&&this._suppressed&&this._blockedMouse.add(e),t&&(this._suppressed||this._blockedMouse.has(e))||(t?(this._mouseDown.has(e)||(this._currentDevice=`mouse`),this._mouseDown.add(e)):this._mouseDown.delete(e))}setGamepadButtonState(e,t,n=0){let r=`${n}:${e}`;if(t||this._blockedGamepad.delete(r),t&&this._suppressed&&this._blockedGamepad.add(r),t&&(this._suppressed||this._blockedGamepad.has(r)))return;let i=this._gamepadDown.get(n);i||(i=new Set,this._gamepadDown.set(n,i)),t?(i.has(e)||(this._currentDevice=`gamepad`),i.add(e)):i.delete(e)}captureGamepadButton(e,t=0){this._blockedGamepad.add(`${t}:${e}`),this._gamepadDown.get(t)?.delete(e)}get Gamepads(){return this._pads}pollGamepads(){let e=typeof navigator>`u`?[]:navigator.getGamepads?.()??[];this._pads=Array.from(e).filter(e=>!!e&&e.connected!==!1),this._polledButtonCounts.forEach((t,n)=>{let r=e[n],i=r&&r.connected!==!1?r.buttons.length:0;for(let e=i;e<t;e++)this.setGamepadButtonState(e,!1,n);if(!r||r.connected===!1){this._polledButtonCounts.delete(n);for(let e of[this._blockedAxes,this._activeAxes])e.forEach(t=>{t.startsWith(n+`:`)&&e.delete(t)})}});for(let t=0;t<e.length;t+=1){let n=e[t];if(n&&n.connected!==!1){this._polledButtonCounts.set(n.index??t,n.buttons.length);for(let e=0;e<n.buttons.length;e+=1)this.setGamepadButtonState(e,!!n.buttons[e]?.pressed,n.index??t);this.pollAxes(n,n.index??t,this._suppressed)}}}pollAxes(e,t,n){for(let r=0;r<e.axes.length;r++){let i=`${t}:${r}`;!e.axes[r]||Math.abs(e.axes[r])<this._deadzone?(this._blockedAxes.delete(i),this._activeAxes.delete(i)):(n?this._blockedAxes.add(i):!this._blockedAxes.has(i)&&!this._activeAxes.has(i)&&(this._currentDevice=`gamepad`),this._activeAxes.add(i))}}getGamepadAxis(e,t=0,n=this._deadzone){if(this.replayInput){let{controls:n,axes:r}=this.replayInput;return this._suppressed||t!==(n?.pad??0)?0:r[n?n.indices.indexOf(e):e]??0}if(typeof navigator>`u`||typeof navigator.getGamepads!=`function`)return 0;let r=navigator.getGamepads()?.[t],i=r?.connected===!1?0:r?.axes?.[e]??0,a=`${t}:${e}`;if(!i||Math.abs(i)<this._deadzone?this._blockedAxes.delete(a):this._suppressed&&this._blockedAxes.add(a),this._suppressed||this._blockedAxes.has(a)||!i||Math.abs(i)<n)return 0;let o=this._invertedAxes.has(e)?-i:i;return Math.max(-1,Math.min(1,o*this._sensitivity))}setTouchPoint(e,t,n,r){if(r||this._blockedTouches.delete(e),this._suppressed&&r&&this._blockedTouches.add(e),r&&(this._suppressed||this._blockedTouches.has(e)))return;if(!r){this._touches.delete(e);return}let i=this._touches.get(e);i?(i.x=t,i.y=n):(this._currentDevice=`touch`,this._touches.set(e,{id:e,x:t,y:n,startX:t,startY:n}))}get ActiveTouches(){return Array.from(this._touches.values())}getVirtualStick(e,t,n,r=.15){let i=Math.max(1,n),a=Array.from(this._touches.values());for(let n=0;n<a.length;n+=1){let o=a[n];if(Math.hypot(o.startX-e,o.startY-t)<=i*1.25){let n=o.x-e,a=o.y-t,s=Math.hypot(n,a);if(s===0)return{x:0,y:0,active:!0};let c=Math.min(1,s/i);return c<r?{x:0,y:0,active:!0}:{x:n/s*c,y:a/s*c,active:!0}}}return{x:0,y:0,active:!1}}clearAll(){this.replayInput=void 0,this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._polledButtonCounts.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this.resetComposites(),this._pads=[],this._currentDevice=null,this._activeAxes.clear(),this._blockedKeys.clear(),this._blockedMouse.clear(),this._blockedGamepad.clear(),this._blockedAxes.clear(),this._blockedTouches.clear()}evaluateAction(e){let t=this.activeBindings.get(e);if(!t)return!1;for(let n=0;n<t.length;n+=1){let r=t[n];if(typeof r==`string`){if(this._keysDown.has(r))return!0}else if(`mouseButton`in r){if(this._mouseDown.has(r.mouseButton))return!0}else if(`gamepadButton`in r){let e=r.gamepadIndex??0;if(this._gamepadDown.get(e)?.has(r.gamepadButton))return!0}else{let t=Array.from(this._touches.values());for(let n=0;n<t.length;n+=1){let i=t[n];if(o8(r.touchRect,i.x,i.y)&&(!this.contexts||this.contexts.acceptsTouch(e,i.x,i.y)))return!0}}}return!1}update(){if(this._suppressed){this._prevActions.clear(),this._currActions.clear();return}this._prevActions=new Set(this._currActions),this._currActions.clear();let e=Array.from(this.activeBindings.keys());for(let t=0;t<e.length;t+=1)this.evaluateAction(e[t])&&this._currActions.add(e[t]);this.composites.forEach((e,t)=>{let{all:n=[],axis:r,holdTicks:i=1}=e.spec,a=e=>e!==void 0&&this.activeBindings.has(e)&&this._currActions.has(e),o=1;r&&(o=Number(a(r.positive))-Number(a(r.negative))||(r.stick===void 0?0:this.getGamepadAxis(r.stick,r.gamepadIndex))),e.ticks=o&&n.every(a)?e.ticks+1:0,e.value=e.ticks>=i?o:0,e.value&&this._currActions.add(t)})}isActionPressed(e){return this._currActions.has(e)}isActionJustPressed(e){return this._currActions.has(e)&&!this._prevActions.has(e)}isActionJustReleased(e){return!this._currActions.has(e)&&this._prevActions.has(e)}getActionStates(){return[...Array.from(this.activeBindings.keys()),...Array.from(this.composites.keys())].map(e=>({action:e,pressed:this.isActionPressed(e),justPressed:this.isActionJustPressed(e),justReleased:this.isActionJustReleased(e)}))}};function l8(e,t,n,r,i){if(t?.throwIfAborted(),!Array.isArray(e)||!e.length||e.length>36e3)throw RangeError(`Expected 1 to 36000 replay frames`);let a=e4(e);for(let e of a){i4(e);let t=new Set(e.held);if(e.pressed.some(e=>!t.has(e))||e.released.some(e=>t.has(e)))throw TypeError(`Inconsistent action edges`)}let o=0,s=!1,c,l,u=e=>({...e,unsupported:[...e.unsupported]}),d=e=>{c||(c=e,t?.removeEventListener(`abort`,f),i())},f=()=>d(`cancelled`);return t?.addEventListener(`abort`,f,{once:!0}),{get closed(){return!!c},get last(){return l&&u(l)},cancel:f,next(){if(s)throw Error(`Nested playback step`);let e={tick:o,scene:n(),phase:`none`,consumed:!1,status:`blocked`,unsupported:[]};if(c)return{...e,status:`closed`,reason:c};s=!0;try{try{r(a[o],e)}catch(t){throw e.status=`interrupted`,e.reason=`interrupted`,t}finally{e.consumed&&(e.tick=++o),e.scene=n(),l=u(e)}return e.status===`interrupted`?d(`interrupted`):o===a.length&&d(`finished`),e}catch(e){throw d(`interrupted`),e}finally{s=!1}}}}var u8=class{constructor(e){this._scenes=Object.create(null),this._current=null,this._activeGame=null,this._transition=null,this.layers=[],this.pending=[],this.visiting=!1,this.inputRevision=0,this._logger=e}get InputRevision(){return this.inputRevision}get LayerIds(){return this.layers.map(e=>e.scene.Id)}get HasModal(){return this.layers.some(e=>!!e.modal||!!e.pauseBelow)}visit(e){if(this.visiting)return e();this.visiting=!0;try{let t=e();for(let e=0;e<this.pending.length;++e)this.pending[e]();return t}finally{this.pending.length=0,this.visiting=!1}}mutate(e){this.visiting?this.pending.push(e):this.visit(e)}validateLayer(e,t){if(!Number.isFinite(e.drawOrder??0)||!Number.isFinite(e.updateOrder??0))throw RangeError(`Invalid layer order`);for(let n of this.layers)if(n!==t){if(n.scene===e.scene)throw Error(`Scene is already on the stack`);if(e.worldId!==void 0&&e.worldId===n.worldId&&e.active!==!1&&n.active!==!1)throw Error(`World already has an update owner`)}}refreshLayers(){this.inputRevision++,this._activeGame?.setSceneInputSuppressed?.(this.HasModal);let e=!1;for(let t=this.layers.length-1;t>=0;--t){let n=this.layers[t],r=!e&&n.active!==!1;n.running!==r&&(n.running=r,r?n.onResume?.():n.onSuspend?.()),n.pauseBelow&&(e=!0)}}exitLayer(e){let[t]=this.layers.splice(e,1);try{t.scene.onExit(this._activeGame)}finally{t.scene.clearClocks(),t.scene.deactivateVisualBehaviors()}}enterLayer(e,t,n){let r=this._activeGame;if(!r||!this._current)throw Error(`Switch to a base scene first`);if(n&&this.layers.length<2)throw Error(`No overlay to replace`);r.assertPrepared?.(e);let i={...t,scene:this.get(e),running:!0};this.validateLayer(i,n?this.layers[this.layers.length-1]:void 0);try{n&&this.exitLayer(this.layers.length-1),this.layers.push(i);try{i.scene.onEnter(r),i.scene.activateVisualBehaviors()}catch(e){throw this.exitLayer(this.layers.length-1),e}}finally{this.refreshLayers()}}loadTo(e,t,n={}){if(t.Scenes!==this)throw Error(`Scene manager belongs to another game`);return t.prepareScene(e,n)}pushLayer(e,t={}){this.mutate(()=>this.enterLayer(e,t,!1))}replaceLayer(e,t={}){this.mutate(()=>this.enterLayer(e,t,!0))}popLayer(){this.mutate(()=>{if(this.layers.length<2||this._activeGame?.IsLoading)return;let e=this.layers[this.layers.length-1].scene.Id;try{this.exitLayer(this.layers.length-1),this._activeGame?.Loading?.releaseScene(e)}finally{this.refreshLayers()}})}setLayer(e,t){this.mutate(()=>{let n=this.layers.find(t=>t.scene.Id===e);if(!n)throw Error(`Scene is not on the stack`);this.validateLayer({...n,...t},n),Object.assign(n,t),this.refreshLayers()})}disposeLayers(){this.mutate(()=>{this._transition=null;let e;for(;this.layers.length;)try{this.exitLayer(this.layers.length-1)}catch(t){e??=t}if(this.refreshLayers(),this._current=null,this._activeGame=null,e)throw e})}dispatchInput(e){return this._activeGame?.IsLoading?!0:this.visit(()=>{let t=this.drawOrder();for(let n=t.length-1;n>=0;--n){let r=t[n];if((r.inputEnabled??r.running)&&r.onInput?.(e)||r.modal||r.pauseBelow)return!0}return!1})}drawOrder(){return this.layers.slice().sort((e,t)=>(e.drawOrder??0)-(t.drawOrder??0))}forRunning(e){this.layers.length&&(this.layers.length===1?this.layers[0].running&&this.visit(()=>e(this.layers[0].scene)):this.visit(()=>{let t=this.layers.filter(e=>e.running).sort((e,t)=>(e.updateOrder??0)-(t.updateOrder??0));for(let n of t)e(n.scene)}))}get Current(){return this._current}get IsTransitioning(){return this._transition!==null}add(e){if(this._scenes[e.Id])throw Error(`Scene '${e.Id}' already exists.`);this._scenes[e.Id]=e,this._logger.debug(`Added Scene '${e.Id}'.`)}has(e){return!!this._scenes[e]}get(e){if(!this._scenes[e])throw Error(`Scene '${e}' not found.`);return this._scenes[e]}remove(e,t){return this._scenes[e]?this.visiting?(this.pending.push(()=>this.removeNow(e,t)),!0):this.visit(()=>this.removeNow(e,t)):!1}removeNow(e,t){if(!this._scenes[e])return!1;let n=this._activeGame?.Loading,r=this.LayerIds,i=this.layers.findIndex(t=>t.scene.Id===e);if(i>0)try{this.exitLayer(i)}finally{this.refreshLayers()}if(this._transition?.targetId===e&&(this._transition=null),this._current?.Id===e){this.clearOverlays(),this.layers.length=0;let e=t??this._activeGame;if(e)try{this._current.onExit(e)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}this._current=null,this._activeGame=null}this._scenes[e].disposeVisualBehaviors(),delete this._scenes[e];for(let e of r)this.LayerIds.includes(e)||n?.releaseScene(e);return!0}switchTo(e,t,n){t.assertPrepared?.(e);let r=this.get(e);return this.visiting?(this.pending.push(()=>this.switchNow(e,t,n)),r):this.switchNow(e,t,n)}clearOverlays(){if(this.inputRevision++,!(this.layers.length<2&&!this.HasModal)){for(;this.layers.length>1;)this.exitLayer(this.layers.length-1);this._activeGame?.setSceneInputSuppressed?.(!1)}}switchNow(e,t,n){let r=this.get(e);if(n&&(n.duration??.4)>0)return this._transition={targetId:e,game:t,type:n.type??`fade`,halfDuration:Math.max(.01,(n.duration??.4)/2),color:n.color??`#000000`,phase:`out`,elapsed:0},r;if(this._transition=null,this.clearOverlays(),this._current)try{this._current.onExit(t)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}return this._current=r,this.layers=[{scene:r,running:!0}],this._activeGame=t,this._current.onEnter(t),this._current===r&&r.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${e}'.`),r}update(e,t){e.IsLoading||(this.advanceTransition(t),this.forRunning(n=>{e.IsLoading||(n.Timers.update(t),e.IsLoading||n.Tweens.update(t),e.IsLoading||n.onUpdate(e,t))}))}advanceTransition(e,t=!1){if(this._transition&&(t||this.layers[0]?.running!==!1)){let t=this._transition;if(t.elapsed+=e,t.phase===`out`&&t.elapsed>=t.halfDuration){this.clearOverlays();let e=t.elapsed-t.halfDuration;if(this._current)try{this._current.onExit(t.game)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}let n=this.get(t.targetId);this._current=n,this.layers=[{scene:n,running:!0}],this._activeGame=t.game,this._current.onEnter(t.game),this._current===n&&n.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${t.targetId}'.`),t.phase=`in`,t.elapsed=e}t.phase===`in`&&t.elapsed>=t.halfDuration&&(this._transition=null)}}updateVisualBehaviors(e){this.forRunning(t=>t.tickVisualBehaviors(e))}captureVisualContacts(){this.forRunning(e=>e.captureVisualContacts())}clearClocks(){for(let e of this.layers)e.scene.clearClocks()}deactivateVisualBehaviors(){this.visit(()=>this.layers.forEach(e=>e.scene.deactivateVisualBehaviors()))}activateVisualBehaviors(){this.visit(()=>this.layers.forEach(e=>e.scene.activateVisualBehaviors()))}draw(e,t=0,n=!1){if(this.visit(()=>{for(let r of this.drawOrder())r.visible===!1||n&&r.capture===!1||r.scene.onDraw(e,r.running?t:0)}),!this._transition||e.Viewport.ActiveRenderer===`external`&&!e.Viewport.Config.present2D&&!e.Viewport.NativeSurface)return;let r=e.Viewport.Canvas2DContext;if(!r)return;let i=this._transition,a=e.Viewport.Config.width??360,o=e.Viewport.Config.height??360,s=Math.min(1,Math.max(0,i.elapsed/i.halfDuration)),c=i.phase===`out`?s:1-s;if(r.save(),i.type===`fade`)r.globalAlpha=c,r.fillStyle=i.color,r.fillRect(0,0,a,o);else if(i.type===`wipe`){if(r.fillStyle=i.color,i.phase===`out`)r.fillRect(0,0,a*c,o);else{let e=a*(1-c);r.fillRect(e,0,a-e,o)}}else{let e=Math.hypot(a/2,o/2)*(1-c);r.fillStyle=i.color,r.beginPath(),r.rect(0,0,a,o),r.arc(a/2,o/2,Math.max(0,e),0,Math.PI*2,!0),r.fill()}r.restore()}},d8=class{constructor(){this._handlers=new Set}connect(e){return this._handlers.add(e),()=>this.disconnect(e)}disconnect(e){this._handlers.delete(e)}clear(){this._handlers.clear()}emit(e){let t=Array.from(this._handlers);for(let n=0;n<t.length;n+=1)t[n](e)}},f8=class{constructor(){this._nextId=1,this._timers=[]}after(e,t){let n=this._nextId++;return this._timers.push({id:n,interval:Math.max(0,e),remaining:Math.max(0,e),repeat:!1,callback:t}),n}every(e,t){let n=this._nextId++,r=Math.max(.001,e);return this._timers.push({id:n,interval:r,remaining:r,repeat:!0,callback:t}),n}cancel(e){let t=this._timers.length;return this._timers=this._timers.filter(t=>t.id!==e),this._timers.length!==t}clear(){this._timers=[]}update(e){if(e<=0||this._timers.length===0)return;let t=new Set,n=[...this._timers];for(let r=0;r<n.length;r+=1){let i=n[r];if(this._timers.includes(i)&&(i.remaining-=e,i.remaining<=0)){if(i.repeat)for(;i.remaining<=0&&this._timers.includes(i);)i.remaining+=i.interval,i.callback();else t.add(i.id),i.callback()}}t.size>0&&(this._timers=this._timers.filter(e=>!t.has(e.id)))}},p8={linear:e=>e,easeInQuad:e=>e*e,easeOutQuad:e=>e*(2-e),easeInOutQuad:e=>e<.5?2*e*e:-1+(4-2*e)*e},m8=class{constructor(){this._nextId=1,this._tweens=[]}to(e,t,n,r=p8.linear,i){let a=this._nextId++,o={},s=Object.keys(t);for(let t=0;t<s.length;t+=1){let n=s[t];o[n]=typeof e[n]==`number`?e[n]:0}return this._tweens.push({id:a,target:e,startValues:o,endValues:{...t},duration:Math.max(1e-4,n),elapsed:0,easing:r,onComplete:i}),a}cancel(e){let t=this._tweens.length;return this._tweens=this._tweens.filter(t=>t.id!==e),this._tweens.length!==t}clear(){this._tweens=[]}update(e){if(e<=0||this._tweens.length===0)return;let t=new Set,n=[...this._tweens];for(let r=0;r<n.length;r+=1){let i=n[r];if(!this._tweens.includes(i))continue;i.elapsed=Math.min(i.duration,i.elapsed+e);let a=i.elapsed/i.duration,o=i.easing(a);if(!this._tweens.includes(i))continue;let s=Object.keys(i.endValues);for(let e=0;e<s.length;e+=1){let t=s[e],n=i.startValues[t],r=i.endValues[t];i.target[t]=n+(r-n)*o}i.elapsed>=i.duration&&(t.add(i.id),i.onComplete?.())}t.size>0&&(this._tweens=this._tweens.filter(e=>!t.has(e.id)))}},h8={name:`Unnamed Game`,logLevel:r8.info},g8=.25,_8=5,ex=class{get DrawIssue(){return this.recovery?.diagnostic}retryDraw(){this.recovery?.retry()}async captureFrame(e){let t=this._mountedCanvas;if(!t||!this._isRunning||this.IsLoading)throw Error(`Capture requires an active mounted game`);let n=()=>this.repaint();return this.recovery?await this.recovery.submit(n,e):n(),e?.throwIfAborted(),new Promise((e,n)=>t.toBlob(t=>t?e(t):n(Error(`Frame encoding failed`)),`image/png`))}repaint(){let e=this.Viewport.Config.fps??60;this.paintFrame(0,{frameCurrent:1,frameMax:e,fps:e})}get Shell(){return this.shell}constructor(e=h8,t={}){this._uiGamepadButtons=new Set,this._resetFrameTime=!1,this.optionsOpen=!1,this._isFocused=!1,this._timeScale=1,this.detached=!1,this.launchPause=!1,this._config={...h8,...e},this.timeScale=e.timeScale??1,this.instanceID=Math.round(Math.random()*1e3),this._logger=new i8(this.instanceID.toString(),this._config.logLevel??r8.info),this._logger.info(`Initializing game instance...`),this._state=t,this._sprites=new ab(this._logger),this._viewport=new rb(this._sprites,this._logger,e.viewport),this._elements=new ob(this._logger),this._scenes=new u8(this._logger),this._input=new c8,this._ui=new c6(e=>{this._input.setSuppressed(e||this._scenes.HasModal),e&&this._pressedKeys.clear()}),this._timers=new f8,this._tweens=new m8,this._fonts=new cb(this._logger),this._sounds=new n8(this._logger),this._isPaused=!0,this._isRunning=!1,this._mountedCanvas=null,this._ownsCanvas=!1,this._cleanupListeners=[],this._cleanupVisibility=null,this._pressedKeys=new Set,this._rafId=null,this._timeoutId=null,this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this._loopGeneration=0}get IsLoopActive(){return this._isRunning&&(this._rafId!==null||this._timeoutId!==null)}get timeScale(){return this._timeScale}set timeScale(e){if(!Number.isFinite(e)||e<0)throw RangeError(`Invalid simulation speed`);this._timeScale=e}get IsPaused(){return this._isPaused}get IsReplaying(){return!!this.playback}isKeyDown(e){return this._pressedKeys.has(e)}mount(e,t={}){this._mountedCanvas&&this.unmount();let n;if(typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement){if(t.shell)throw Error(`Mount the game shell in a container element.`);n=e,this._ownsCanvas=!1}else{if(typeof document>`u`)throw Error(`Cannot mount Game without a DOM document.`);if(n=document.createElement(`canvas`),n.id=`${t.id??this._config.name}:${this.instanceID}`,t.className&&(n.className=t.className),n.style.width=`100%`,n.style.height=`100%`,n.tabIndex=0,t.shell){let r=t.shell===!0?{}:t.shell,{width:i=360,height:a=270}=this._viewport.Config,o={master:this.Sounds.getBusVolume(`master`),music:this.Sounds.getBusVolume(`music`),sfx:this.Sounds.getBusVolume(`sfx`)};this.shell=d4(e,{...r,title:r.title??this._config.name,aspectRatio:i/a,volumes:o,onSettings:e=>{for(let t of[`master`,`music`,`sfx`])o[t]!==e[t]&&this.Sounds.setBusVolume(t,o[t]=e[t]);let t=this.Viewport.DevicePixelRatio;if(this.Viewport.setRenderScale(e.renderScale),r.onSettings?.(e),this._mountedCanvas===n&&this._isRunning&&!this.IsLoading&&t!==this.Viewport.DevicePixelRatio){let e=this.Viewport.Config.fps||60;this.drawFrame(0,{frameCurrent:this._frameCounter%e+1,frameMax:e,fps:this._measuredFps||e})}},onMenuChange:e=>{this.optionsOpen=e,this._pressedKeys.clear(),this._input.clearAll(),this.clearCaptured?.(),this._resetFrameTime=!0,r.onMenuChange?.(e)}});let s=this.shell.surface;this._cleanupListeners.push(this.Viewport.onResize(({width:e,height:t})=>()=>{s.style.setProperty(`--maverick-aspect`,String(e/t))}));let c=e.querySelector(`[data-maverick-loading]`);c&&this.shell.surface.appendChild(c)}(this.shell?.surface??e).appendChild(n),this._ownsCanvas=!0}this._mountedCanvas=n;try{if(this._viewport.attachCanvas(n),this._viewport.Three&&this._config.recoverDraws!==!1){let e=this.recovery=new e6(n,()=>this.Viewport.NativeSurface?.discard?.(),this._config.onDrawIssue);this._cleanupListeners.push(()=>{e.dispose(),this.recovery=void 0})}this.shell&&this.Viewport.setRenderScale(this.shell.settings.renderScale);let e=f6(this,n,this._pressedKeys,e=>{this._isFocused=e});this.clearCaptured=e.clearCaptured,this._cleanupListeners.push(()=>{this.clearCaptured=void 0,e.dispose()}),this.detached&&this.managed?(this.detached=!1,n.parentElement&&this.managed.attach(n.parentElement),this._sounds.reopen(),this._resetFrameTime=!0,this._isRunning&&this.startGameLoop()):t.deferStart||this.start()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this.cleanupMountResources(),e}return n}unmount(){this.playback?.cancel(),this.managed&&!this.IsLoading&&this._isRunning?(this.detached=!0,this.stopLoop()):this.terminate(),this.cleanupMountResources()}cleanupMountResources(){for(let e of this._cleanupListeners.splice(0))e();this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._sounds.dispose(),this._viewport.detachCanvas(),this._ownsCanvas&&this._mountedCanvas?.parentNode&&this._mountedCanvas.parentNode.removeChild(this._mountedCanvas),this._mountedCanvas=null,this._ownsCanvas=!1;let e=this.shell;this.shell=void 0,e?.dispose()}get Loading(){return this.managed}get Assets(){if(!this.managed)throw Error(`Use Game.launch before accessing managed assets`);return this.managed}get IsLoading(){return!!this.managed?.busy}launch(e,t={}){if(this.managed||this._isRunning)throw Error(`Terminate the active game before launch`);this.Scenes.get(e),this._sounds.reopen(),this.launchPause=!1;let n=this.managed=new e3({target:this._mountedCanvas?.parentElement??void 0,...t},p6(this)),r=``;return n.subscribe(e=>{r&&r!==e.target&&this.Scenes.has(r)&&this.Scenes.get(r).setLoading({...e,target:r,phase:`cancelled`,stage:`cancelled`}),r=n.busy?e.target:``,this.Scenes.has(e.target)&&this.Scenes.get(e.target).setLoading(e),e.phase!==`idle`&&(e.phase===`loading`&&e.stage===`declaration`&&(this.clearCaptured?.(),this._input.clearAll(),this._pressedKeys.clear(),this._uiGamepadButtons.clear(),this._sounds.setLoading(!0)),n.busy||(this._sounds.setLoading(!1),this._resetFrameTime=!0,this._accumulator=0))}),this.prepareScene(e,{},!0)}prepareScene(e,t,n=!1){let r=this.Scenes.get(e),i=this.Assets;if(!n&&!this._isRunning)throw Error(`Await game launch before changing scenes`);if(t.transition?.duration!==void 0&&!Number.isFinite(t.transition.duration))throw RangeError(`Invalid transition duration`);let a=this.Scenes.LayerIds,o=i.run(e,e=>r.onPreload?.(e),async a=>{if(this.Scenes.get(e)!==r)throw Error(`Scene registration changed`);if(n&&(this.startInternal(),this.launchPause&&(this._isPaused=!0)),a.aborted)return;this.allowCommit=e;try{t.mode===`push`?this.Scenes.pushLayer(e,t.layer):t.mode===`replace`?this.Scenes.replaceLayer(e,t.layer):this.Scenes.switchTo(e,this,t.transition)}finally{this.allowCommit=void 0}if(a.aborted)return;let o=this.Viewport.Config.fps||60,s=()=>{this.onDraw(0,{frameCurrent:1,frameMax:o,fps:o}),this.Viewport.flush()};if(t.transition&&this.Scenes.IsTransitioning){i.revealTransition();let e=performance.now();for(;this.Scenes.IsTransitioning&&!a.aborted;){if(typeof requestAnimationFrame>`u`)this.Scenes.advanceTransition(Number.MAX_VALUE,!0);else{let t=await new Promise(t=>{let n=requestAnimationFrame(e=>{a.removeEventListener(`abort`,r),t(e)}),r=()=>{cancelAnimationFrame(n),t(e)};a.addEventListener(`abort`,r,{once:!0})});if(a.aborted)return;this.Scenes.advanceTransition(Math.max(0,t-e)/1e3,!0),e=t}this.recovery?await this.recovery.submit(s,a):s()}}else this.recovery?await this.recovery.submit(s,a):s()},n?e=>this.onPreload?.(e):void 0),s;return s=i.subscribe(e=>{if(e.phase===`active`||e.phase===`cancelled`){for(let e of a)this.Scenes.LayerIds.includes(e)||i.releaseScene(e);s?.()}}),o}assertPrepared(e){if(this.managed){if(this.allowCommit===e)this.allowCommit=void 0;else if(this.IsLoading||this.Scenes.get(e).onPreload)throw Error(`Use Scenes.loadTo for managed scenes`)}}start(){if(this.managed)throw Error(`Terminate the managed game before starting again`);this.startInternal()}startInternal(){this._logger.info(`Game is starting...`),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._timers.clear(),this._tweens.clear(),this._sounds.reopen(),this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0;let e=this._loopGeneration;try{this.onReady()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._timers.clear(),this._tweens.clear(),this.stopLoop(),e}e===this._loopGeneration&&(this._scenes.activateVisualBehaviors(),this._isPaused=!1,this._isRunning=!0,this.attachVisibilityListener(),this.startGameLoop(),this._logger.info(`Game has started!`))}pause(){if(this.playback){let e=this._isPaused;if(this.playback.cancel(),!e)return}this.IsLoading&&!this._isRunning?this.launchPause=!this.launchPause:(this._isPaused=!this._isPaused,this._logger.info(`Game is ${this._isPaused?`paused`:`unpaused`}.`))}terminate(){this.recovery?.cancel();let e;if(this.managed){let t=this.managed;this.managed=void 0,this.detached=!1,this._sounds.setLoading(!1);try{this.Scenes.disposeLayers()}catch(t){e=t}finally{t.dispose()}}this._logger.info(`Game is terminating...`),this.cleanupRunResources(!0);let t=this._loopGeneration;try{this.onDisengaged()}finally{let e=this._loopGeneration!==t||this._isRunning||!this._isPaused;this.cleanupRunResources(e)}if(e)throw e;this._logger.info(`Game is terminated!`)}cleanupRunResources(e){this.playback?.cancel(),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._timers.clear(),this._tweens.clear(),this._scenes.deactivateVisualBehaviors(),this._scenes.clearClocks(),e&&this._sounds.stopAll()}step(e){return this.playback?0:this.advanceClock(e,this.timeScale)}advanceClock(e,t,n){if(this.recovery?.resume(()=>this.repaint())||this.optionsOpen||this._isPaused||this.IsLoading||this.detached)return 0;let r=this._loopGeneration,i=Math.max(1,this._viewport.Config.fps??60),a=1/i,o=Math.min(Math.max(0,e),g8);n||(this._accumulator+=o*t);let s=0;for(;n?s===0:this._accumulator>=a&&s<_8;)if(n?(this._input.applyRecordedFrame(n.frame,n.receipt.unsupported),n.receipt.consumed=!0,n.receipt.phase=`input`):(this._accumulator-=a,this._input.pollGamepads(),this.pollModalGamepad(),this._input.update()),this._timers.update(a),n&&(n.receipt.phase=`timers`),this.isStepInterrupted(r)||(this._tweens.update(a),n&&(n.receipt.phase=`tweens`),this.isStepInterrupted(r))||(this._scenes.updateVisualBehaviors(a),n&&(n.receipt.phase=`behaviors`),this.isStepInterrupted(r))||(this.onUpdate(a),n&&(n.receipt.phase=`update`),s+=1,this.isStepInterrupted(r))||(this._scenes.captureVisualContacts(),n&&(n.receipt.phase=`contacts`),this.isStepInterrupted(r)))return s;s===_8&&this._accumulator>=a&&(this._accumulator=0),this._frameCounter+=1,this._fpsElapsed+=o,this._fpsElapsed>=1&&(this._measuredFps=Math.round(this._frameCounter/this._fpsElapsed),this._frameCounter=0,this._fpsElapsed=0);let c={frameCurrent:this._frameCounter%i+1,frameMax:i,fps:this._measuredFps||i};return this.isStepInterrupted(r)||this.drawFrame(o,c),s}drawFrame(e,t){this.recovery?this.recovery.draw(()=>this.paintFrame(e,t)):this.paintFrame(e,t)}paintFrame(e,t){this.onDraw(e,t),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showPerfStats&&this._viewport.Canvas&&this._viewport.drawText(`FPS: ${t.fps} (${t.frameCurrent}/${t.frameMax})`,{x:8,y:8},{family:`monospace`,size:`12px`,color:`#0f0`}),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showFocusIndicator!==!1&&this._viewport.Canvas&&this.drawFocusIndicator(),this._viewport.flush()}beginReplay(e,t){if(this.playback||!this._isRunning||!this._isPaused)throw Error(`Playback requires a running, paused game with no active replay`);let n=l8(e,t,()=>this._scenes.Current?.Id??null,(e,t)=>{if(this._isRunning?this.detached?t.reason=`detached`:this.IsLoading?t.reason=`loading`:(this.optionsOpen||this._ui.HasModal||this._scenes.HasModal)&&(t.reason=`modal`):t.reason=`stopped`,t.reason)return;let n=this._loopGeneration;this._isPaused=!1;try{this.advanceClock(1/Math.max(1,this._viewport.Config.fps??60),1,{frame:e,receipt:t}),t.consumed?t.phase===`contacts`&&!this.isStepInterrupted(n)?t.status=`completed`:(t.status=`interrupted`,t.reason=this._isRunning?this.IsLoading?`loading`:this.optionsOpen?`modal`:this.playback?`interrupted`:`cancelled`:`stopped`):t.reason=`recovery`}finally{this._isRunning&&n===this._loopGeneration&&(this._isPaused=!0)}},()=>{this.playback=void 0,this._isPaused=!0,this.clearLiveInput()});return this.clearLiveInput(),this.playback=n,n}stepOnce(e){if(this.playback)throw Error(`Use the active replay session`);if(this.IsLoading)return 0;if(!this._isRunning||!this._isPaused)throw Error(`Single-step requires a running, paused game.`);let t=this._loopGeneration;this._isPaused=!1;try{return this.advanceClock(e,1)}finally{this._isRunning&&this._loopGeneration===t&&(this._isPaused=!0)}}get IsFocused(){return this._isFocused}get Config(){return this._config}get Elements(){return this._elements}get Scenes(){return this._scenes}get UI(){return this._ui}get Input(){return this._input}setSceneInputSuppressed(e){this._input.setSuppressed(e||this._ui.HasModal),e&&(this._pressedKeys.clear(),this._ui.cancelPointer())}pollModalGamepad(){let e=new Set;for(let t of this._input.Gamepads)if(t)for(let n=0;n<t.buttons.length;n++){let r=`${t.index}:${n}`;t.buttons[n]?.pressed&&(e.add(r),this._uiGamepadButtons.has(r)||(this._scenes.dispatchInput({type:`gamepad`,button:n,index:t.index})?this._input.captureGamepadButton(n,t.index):this._ui.HasModal&&[0,12,13,14,15].includes(n)&&(n===12||n===13?this._ui.focusNext(n===12):this._ui.handleKeyDown(n===0?`Enter`:n===14?`ArrowLeft`:`ArrowRight`))))}this._uiGamepadButtons.clear();for(let t of Array.from(e))this._uiGamepadButtons.add(t)}get Timers(){return this._timers}get Tweens(){return this._tweens}get Fonts(){return this._fonts}get Logger(){return this._logger}get Sounds(){return this._sounds}get Sprites(){return this._sprites}get State(){return this._state}get Viewport(){return this._viewport}onDraw(e,t){this._scenes.draw(this,e)}onUpdate(e){this._scenes.update(this,e)}clearLiveInput(){this._pressedKeys.clear(),this._uiGamepadButtons.clear(),this._ui.cancelPointer(),this.clearCaptured?.(),this._input.clearAll()}attachVisibilityListener(){if(typeof document>`u`||this._cleanupVisibility)return;let e=!1;this._cleanupVisibility=t6(t=>{this.playback||this.clearLiveInput(),this._sounds.setPageSuspended(t),this._resetFrameTime=!0,t?(e=!this._isPaused,this._isPaused=!0,this.Logger.info(`Game is paused as it is not in focus`)):e&&this._config.autoResumeOnFocus&&!this.playback&&(e=!1,this._isPaused=!1,this.Logger.info(`Game resumed as tab returned to focus`))})}drawFocusIndicator(){let e=this._viewport.Canvas;if(!e)return;let t=null;try{t=this._viewport.Canvas2DContext}catch{t=e.getContext(`2d`)}if(!t||typeof t.save!=`function`)return;let n=this._viewport.Config.width??360,r=this._viewport.Config.height??270,i=this._isFocused?`● FOCUSED`:`○ CLICK CANVAS TO FOCUS`,a=this._isFocused?84:176,o=n-a-8;t.save(),t.lineWidth=2,t.strokeStyle=this._isFocused?`rgba(52, 211, 153, 0.55)`:`rgba(251, 191, 36, 0.75)`,t.strokeRect(1,1,n-2,r-2),t.fillStyle=this._isFocused?`rgba(6, 78, 59, 0.8)`:`rgba(120, 53, 15, 0.85)`,t.fillRect(o,8,a,20),t.strokeStyle=this._isFocused?`#34d399`:`#fbbf24`,t.lineWidth=1,t.strokeRect(o,8,a,20),t.fillStyle=this._isFocused?`#6ee7b7`:`#fde68a`,t.font=`bold 10px monospace`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(i,o+a/2,18.5),t.restore()}stopLoop(){this._loopGeneration+=1,this._rafId!==null&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(this._rafId),this._rafId=null,this._timeoutId!==null&&(clearTimeout(this._timeoutId),this._timeoutId=null)}startGameLoop(){let e=++this._loopGeneration,t=()=>typeof performance<`u`?performance.now():Date.now(),n=t(),r=n,i=()=>{if(typeof requestAnimationFrame==`function`){this._rafId=requestAnimationFrame(a);return}let e=t();r=Math.max(r+16.666666666666668,e),this._timeoutId=setTimeout(()=>a(t()),Math.ceil(r-e))},a=t=>{if(!this._isRunning||e!==this._loopGeneration)return;this._rafId=null,this._timeoutId=null;let r=this._resetFrameTime?0:(t-n)/1e3;this._resetFrameTime=!1,n=t,this.step(r),this._isRunning&&e===this._loopGeneration&&i()};i()}isStepInterrupted(e){return this.optionsOpen||this.IsLoading||this._isPaused||!this._isRunning||e!==this._loopGeneration}onMouseClick(e){}onMouseDown(e){}onMouseUp(e){}onKeyDown(e){}onKeyUp(e){}},tx=class{constructor(){this._clips=Object.create(null),this._currentClipId=null,this._frameIndex=0,this._elapsed=0,this._isPlaying=!1,this._direction=`default`}addClip(e){if(this._clips[e.id])throw Error(`Animation clip '${e.id}' is already registered.`);if(!e.frames.length||e.directions&&Object.values(e.directions).some(e=>!e.length))throw Error(`Animation clip '${e.id}' must contain at least one frame.`);if(!Number.isFinite(e.fps)||e.fps<=0)throw Error(`Animation clip '${e.id}' fps must be greater than 0.`);for(let[t,n]of Object.entries(e.directions??{}))if(!/^[a-z][a-z0-9-]*$/.test(t)||t==="default"||!Array.isArray(n)||!n.length)throw Error(`Animation clip '${e.id}' has invalid direction '${t}'.`);let t=[e.frames.length,...Object.values(e.directions??{}).map(e=>e.length)],n=new Set;for(let r of e.events??[]){if(!/^[a-z][a-z0-9-]*$/.test(r.id)||n.has(r.id)||!Number.isInteger(r.startFrame)||!Number.isInteger(r.endFrame)||r.startFrame<0||r.endFrame<r.startFrame||t.some(e=>r.endFrame>=e))throw Error(`Animation clip '${e.id}' has invalid event window '${r.id}'.`);n.add(r.id)}this._clips[e.id]={loop:!0,...e}}play(e,t=!1,n=`default`){if(!this._clips[e])throw Error(`Animation clip '${e}' does not exist.`);if(n!=="default"&&!this._clips[e].directions?.[n])throw Error(`Animation clip '${e}' has no direction '${n}'.`);(this._currentClipId!==e||t||this._direction!==n)&&(this._currentClipId=e,this._direction=n,this._frameIndex=0,this._elapsed=0,this._isPlaying=!0,this.emitFrameEvents()),this._isPlaying=!0}setDirection(e){if(!this._currentClipId)throw Error(`Play a clip before selecting a direction.`);this.play(this._currentClipId,!0,e)}stop(){this._isPlaying=!1}get CurrentClipId(){return this._currentClipId}get FrameIndex(){return this._frameIndex}get CurrentDirection(){return this._direction}get ActiveEvents(){return this._currentClipId?(this._clips[this._currentClipId].events??[]).filter(e=>this._frameIndex>=e.startFrame&&this._frameIndex<=e.endFrame):[]}get CurrentFrame(){return this._currentClipId?this.activeFrames(this._clips[this._currentClipId])[this._frameIndex]??null:null}get IsPlaying(){return this._isPlaying}update(e){if(!this._isPlaying||!this._currentClipId||e<=0)return;let t=this._clips[this._currentClipId],n=this.activeFrames(t),r=1/t.fps;for(this._elapsed+=e;this._elapsed>=r;)if(this._elapsed-=r,this._frameIndex+1<n.length)this._frameIndex+=1,this.emitFrameEvents();else if(t.loop!==!1)this._frameIndex=0,this.emitFrameEvents();else{this._isPlaying=!1,this._elapsed=0,this.onComplete?.(t.id);break}}activeFrames(e){return this._direction==="default"?e.frames:e.directions[this._direction]}emitFrameEvents(){if(!this._currentClipId)return;let e=this._clips[this._currentClipId];for(let t of e.events??[])t.startFrame===this._frameIndex&&this.onEvent?.(e.id,t,this._direction)}};function nx(e,t,n,r){if((e.Config.rotation??0)!==0)throw Error(`Frame regions do not support rotation on '${e.Config.name}'.`);return rx(e.getWorldPosition(),t,n,r,{flipX:e.Config.flipX,flipY:e.Config.flipY,spriteScale:e.Config.spriteScale})}function rx(e,t,n,r,i={}){let a=i.spriteScale??1;if(!Number.isFinite(t.renderScale)||t.renderScale<=0||!Number.isFinite(a)||a<=0)throw Error(`Invalid sprite scale for frame '${t.id}/${n.id}'.`);let o=t.renderScale*a;return{...r,frameId:`${t.id}/${n.id}`,x:e.x+(i.flipX?n.pivot.x-r.x-r.width:r.x-n.pivot.x)*o,y:e.y+(i.flipY?n.pivot.y-r.y-r.height:r.y-n.pivot.y)*o,width:r.width*o,height:r.height*o}}var ix=class{constructor(e,t,n){this.element=e,this.Sheet=t,this.Player=new tx,this.owner=Symbol(`frame-body`),this.frames=new Map,this.currentFrame=null,this.disposed=!1,this.initialSprite=e.Config.sprite;for(let e of t.frames)this.frames.set(`${t.id}/${e.id}`,e);for(let e of n){if([e.frames,...Object.values(e.directions??{})].some(e=>e.some(e=>!this.frames.has(e))))throw Error(`Animation clip '${e.id}' references a frame outside sheet '${t.id}'.`);this.Player.addClip(e)}}play(e,t=!1,n=`default`){this.ensureActive(),this.Player.play(e,t,n),this.syncFrame()}update(e){this.ensureActive(),this.Player.update(e),this.syncFrame()}get CurrentFrameId(){return this.Player.CurrentFrame}get FrameIndex(){return this.Player.FrameIndex}get CurrentDirection(){return this.Player.CurrentDirection}get ActiveEventIds(){return this.Player.ActiveEvents.map(e=>e.id)}set onEvent(e){this.Player.onEvent=e}setDirection(e){this.ensureActive(),this.Player.setDirection(e),this.syncFrame()}get WorldRegions(){return this.ensureActive(),this.currentFrame?this.currentFrame.regions.filter(e=>e.enabled!==!1).map(e=>nx(this.element,this.Sheet,this.currentFrame,e)):[]}dispose(){this.disposed||=(this.element.Config.collisions?.replaceOwnedBoxes(this.owner,[]),this.element.Config.sprite===this.Player.CurrentFrame&&(this.element.Config.sprite=this.initialSprite),this.Player.stop(),this.currentFrame=null,!0)}ensureActive(){if(this.disposed)throw Error(`FrameAnimationController is disposed.`)}syncFrame(){let e=this.Player.CurrentFrame;if(!e)return;let t=this.frames.get(e);if(!t)throw Error(`Unknown managed sprite frame '${e}'.`);let n=t.regions.filter(e=>e.role===`body`&&e.enabled!==!1).map(e=>{let n=nx(this.element,this.Sheet,t,e),r=this.element.getWorldPosition();return new i3(this.element,{xOffset:n.x-r.x,yOffset:n.y-r.y,width:n.width,height:n.height,color:`#22c55e`})});this.element.Config.collisions?.replaceOwnedBoxes(this.owner,n),this.element.Config.sprite=e,this.currentFrame=t}},ax=class{constructor(e,t){if(this.onTransition=new d8,this._states=new Map,this._current=null,this._elapsed=0,this._context=e,t)for(let e of Object.keys(t)){let n=t[e];n&&this._states.set(e,n)}}get Current(){return this._current}get StateElapsed(){return this._elapsed}get Context(){return this._context}addState(e,t){return this._states.set(e,t),this}setState(e,t=!1){let n=this._states.get(e);if(!n)throw Error(`State '${e}' is not registered in StateMachine.`);if(!t&&this._current===e||!t&&n.canEnter&&!n.canEnter(this._current,this._context))return!1;let r=this._current;return r!==null&&this._states.get(r)?.onExit?.(e,this._context),this._current=e,this._elapsed=0,n.onEnter?.(r,this._context),this.onTransition.emit({from:r,to:e}),!0}update(e){this._current!==null&&(this._elapsed+=e,this._states.get(this._current)?.onUpdate?.(e,this._context,this._elapsed))}},ox=class{constructor(e){this._free=[],this._active=new Set,this._create=e.create,this._reset=e.reset,this._maxSize=e.maxSize??1/0;let t=Math.min(e.initialSize??0,this._maxSize);for(let e=0;e<t;e+=1)this._free.push(this._create())}get ActiveCount(){return this._active.size}get AvailableCount(){return this._free.length}acquire(){let e;if(this._free.length>0)e=this._free.pop();else if(this._active.size+this._free.length<this._maxSize)e=this._create();else return null;return this._reset?.(e),this._active.add(e),e}release(e){return this._active.delete(e)?(this._reset?.(e),this._free.push(e),!0):!1}releaseAll(){for(let e of Array.from(this._active))this.release(e)}forEachActive(e){this._active.forEach(t=>e(t))}},sx=class{constructor(e){this.onChange=new d8,this._data=new Map,this._watchers=new Map,e&&this.fromJSON(e)}get(e,t){return this._data.has(e)?this._data.get(e):t}has(e){return this._data.has(e)}set(e,t){let n=this._data.get(e);return this._data.set(e,t),Object.is(n,t)||this.notify(e,t,n),t}increment(e,t=1){let n=this.get(e,0),r=(typeof n==`number`?n:0)+t;return this.set(e,r)}delete(e){if(!this._data.has(e))return!1;let t=this._data.get(e);return this._data.delete(e),this.notify(e,void 0,t),!0}watch(e,t){let n=this._watchers.get(e);return n||(n=new Set,this._watchers.set(e,n)),n.add(t),()=>{n?.delete(t)}}toJSON(){let e={};return this._data.forEach((t,n)=>{e[n]=t}),e}fromJSON(e){this._data.clear();for(let[t,n]of Object.entries(e))this._data.set(t,n)}notify(e,t,n){this.onChange.emit({key:e,value:t,previous:n});let r=this._watchers.get(e);r&&r.forEach(e=>e(t,n))}},cx=class{constructor(e={}){this._driftX=0,this._driftY=0,this.scrollFactorX=e.scrollFactorX??.5,this.scrollFactorY=e.scrollFactorY??.5,this.autoScrollX=e.autoScrollX??0,this.autoScrollY=e.autoScrollY??0,this.tileWidth=e.tileWidth??256,this.tileHeight=e.tileHeight??256,this.repeatX=e.repeatX??!0,this.repeatY=e.repeatY??!1,this.sourceId=e.sourceId,this.onDrawTile=e.onDrawTile}update(e){this._driftX+=this.autoScrollX*e,this._driftY+=this.autoScrollY*e}computeOffset(e,t=this.tileWidth,n=this.tileHeight){let r=e?e.x-e.viewportWidth/2:0,i=e?e.y-e.viewportHeight/2:0,a=-r*this.scrollFactorX+this._driftX,o=-i*this.scrollFactorY+this._driftY,s=(e,t)=>t>0?(e%t+t)%t-t:e;return{x:this.repeatX?s(a,t):a,y:this.repeatY?s(o,n):o}}draw(e,t,n){let r=e.Canvas2DContext;if(!r)return;let i=this.sourceId&&n?n.getSource(this.sourceId):null,a=i&&i.naturalWidth||this.tileWidth,o=i&&i.naturalHeight||this.tileHeight;if(a<=0||o<=0)return;let{x:s,y:c}=this.computeOffset(t,a,o),l=e.Config.width??360,u=e.Config.height??360,d=this.repeatX?l:s+a,f=this.repeatY?u:c+o;for(let e=c;e<f;e+=o){for(let t=s;t<d&&(i?r.drawImage(i,t,e,a,o):this.onDrawTile&&this.onDrawTile(r,t,e,a,o),this.repeatX);t+=a);if(!this.repeatY)break}}};function lx(e,t,n){let r=typeof e.version==`number`?e.version:0,i=e.data;for(;r<t;){let e=n[r];if(!e)throw Error(`No save migration found for version ${r}.`);i=e(i),r++}if(r>t)throw Error(`Unsupported save version ${r}.`);return{version:t,savedAt:e.savedAt,data:i}}function ux(e){return{ok:!1,reason:e}}function dx(e){return ux(e?.name===`QuotaExceededError`?`quota`:`storage`)}function fx(e,t=new Set){if(e===null||typeof e==`string`||typeof e==`boolean`||Number.isFinite(e))return;if(!e||typeof e!=`object`||t.has(e))throw TypeError(`Expected JSON data`);let n=Object.getPrototypeOf(e),r=Array.isArray(e),i=Object.keys(e);if((r?n!==Array.prototype||i.length!==e.length||i.some((e,t)=>e!==String(t)):n!==null&&n!==Object.prototype)||Reflect.ownKeys(e).length!==i.length+ +!!r)throw TypeError(`Expected plain JSON data`);t.add(e);for(let n of i){let r=Object.getOwnPropertyDescriptor(e,n);if(!r||!(`value`in r))throw TypeError(`Expected JSON data properties`);fx(r.value,t)}t.delete(e)}var px=class{constructor(e,t,n,r){if(this.namespace=e,this.version=t,this.storage=n,!e.trim()||!Number.isSafeInteger(t)||t<0)throw RangeError(`Invalid save namespace or version`);let{manual:i=[]}=r;if(typeof i==`number`&&(!Number.isSafeInteger(i)||i<0))throw RangeError(`Invalid slot count`);let a=typeof i==`number`?Array.from({length:i},(e,t)=>String(t+1)):i.slice();if(new Set(a).size!==a.length||a.some(e=>!e.trim()||e.includes(`:`)))throw RangeError(`Use distinct nonempty slot names without colons`);let o=a.slice();r.autosave&&o.push(Object.freeze({kind:`autosave`})),r.checkpoint&&o.push(Object.freeze({kind:`checkpoint`})),this.slots=Object.freeze(o),this.policy=Object.freeze({...r,migrations:{...r.migrations}})}allows(e,t){return this.policy[e]===!1||e===`delete`&&this.policy.write===!1?!1:this.slots.some(e=>typeof e==`string`?e===t:typeof t==`object`&&t?.kind===e.kind)}key(e){return typeof e==`string`?this.namespace+`:save:`+e:this.namespace+`:automatic:`+e.kind}read(e){try{return{ok:!0,value:this.storage.getItem(e)}}catch(e){return dx(e)}}decode(e){if(e===null)return ux(`missing`);let t;try{t=JSON.parse(e)}catch{return ux(`corrupt`)}if(!t||!Number.isSafeInteger(t.version)||t.version<0||typeof t.savedAt!=`string`||!Number.isFinite(Date.parse(t.savedAt))||!Object.prototype.hasOwnProperty.call(t,`data`))return ux(`corrupt`);let{version:n}=t;try{let e=lx(t,this.version,this.policy.migrations);if(fx(e.data),this.policy.validate(e.data))return{ok:!0,value:{envelope:e,version:n}}}catch{}return ux(n===this.version?`corrupt`:`migration`)}load(e){if(!this.allows(`load`,e))return ux(`forbidden`);let t=this.read(this.key(e));if(!t.ok)return t;let n=this.decode(t.value);return n.ok?{ok:!0,value:n.value.envelope}:n}metadata(e){if(!this.allows(`load`,e))return ux(`forbidden`);let t=this.read(this.key(e));if(!t.ok)return t;let n=this.decode(t.value);if(!n.ok)return n;let{version:r,envelope:i}=n.value;return{ok:!0,value:{slot:e,version:r,savedAt:i.savedAt}}}list(){return this.slots.map(e=>({slot:e,result:this.metadata(e)}))}change(e,t,n){let r=this.key(e),i=this.read(r);if(!i.ok)return i;let a=t===null;if(i.value===null&&a)return ux(`missing`);if(i.value!==null){let t=this.decode(i.value);if(!t.ok)return t;if(a?this.policy.confirmDelete:this.policy.confirmOverwrite){let{envelope:r,version:i}=t.value;if(n?.(a?`delete`:`overwrite`,{slot:e,savedAt:r.savedAt,version:i})!==!0)return ux(`confirmation`)}let o=this.read(r);if(!o.ok)return o;if(o.value!==i.value)return ux(`changed`)}try{return t===null?this.storage.removeItem(r):this.storage.setItem(r,t),{ok:!0,value:void 0}}catch(e){return dx(e)}}save(e,t,n){if(!this.allows(`write`,e))return ux(`forbidden`);let r;try{fx(t),r=JSON.stringify({version:this.version,savedAt:new Date().toISOString(),data:t})}catch{return ux(`invalid`)}let i=this.decode(r);if(!i.ok)return ux(`invalid`);let a=this.change(e,r,n);return a.ok?{ok:!0,value:i.value.envelope}:a}delete(e,t){return this.allows(`delete`,e)?this.change(e,null,t):ux(`forbidden`)}},mx=class{static async load(e,t,n,r){let i=Object.entries(e.images??{}),a=Object.entries(e.sounds??{}),o=i.length+a.length,s=0,c=()=>{let e={loaded:s,total:o,progress:o===0?1:s/o};return r?.(e),e};if(o===0)return c();let l=[],u=e.version?{cacheBust:e.version,cacheBustParam:e.cacheBustParam}:void 0;for(let e=0;e<i.length;e+=1){let[n,r]=i[e];t.addSource(n,r,u),l.push(t.preload(n).then(()=>{s+=1,c()}))}for(let e=0;e<a.length;e+=1){let[t,r]=a[e];n.addSource(t,r,u),l.push(n.preload(t).then(()=>{s+=1,c()}))}return await Promise.all(l),{loaded:s,total:o,progress:s/o}}},hx=class{constructor(e,t=1,n){this.namespace=e,this._memoryFallback=new Map,this._prefix=`${e}:save:`,this._schemaVersion=t,this._storage=n||(typeof window<`u`&&`localStorage`in window?{getItem:e=>window.localStorage.getItem(e),setItem:(e,t)=>window.localStorage.setItem(e,t),removeItem:e=>window.localStorage.removeItem(e)}:{getItem:e=>this._memoryFallback.get(e)??null,setItem:(e,t)=>{this._memoryFallback.set(e,t)},removeItem:e=>{this._memoryFallback.delete(e)}})}slots(e){return new px(this.namespace,this._schemaVersion,this._storage,e)}save(e,t){let n={version:this._schemaVersion,savedAt:new Date().toISOString(),data:t};return this._storage.setItem(`${this._prefix}${e}`,JSON.stringify(n)),n}load(e,t={}){let n=this._storage.getItem(`${this._prefix}${e}`);return n?lx(JSON.parse(n),this._schemaVersion,t):null}delete(e){this._storage.removeItem(`${this._prefix}${e}`)}};function gx(e,t,n){if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||![0,1,2,3].includes(n))throw Error(`Invalid footprint offset or quarter-turn.`);switch(n){case 0:return{dx:e,dy:t};case 1:return{dx:-t||0,dy:e};case 2:return{dx:-e||0,dy:-t||0};case 3:return{dx:t,dy:-e||0}}}function _x(e,t,n){if(!Number.isSafeInteger(e.col)||!Number.isSafeInteger(e.row)||!Array.isArray(t)||!t.length)throw Error(`Invalid footprint anchor or cells.`);let r=new Set;return t.map(t=>{if(!t||typeof t.solid!=`boolean`||typeof t.interaction!=`boolean`)throw Error(`Invalid footprint cell flags.`);let i=gx(t.dx,t.dy,n),a=e.col+i.dx,o=e.row+i.dy;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(o)||r.has(`${a},${o}`))throw Error(`Duplicate or unsafe rotated footprint cell.`);return r.add(`${a},${o}`),{col:a,row:o,solid:t.solid,interaction:t.interaction}})}var e5=class extends p3{constructor(e,t,n={}){super(e,t,n),this.animation=null,this.staticBodyOwner=Symbol(`managed-static-body`),this.frameSheets=new Map,this.staticFrameKey=null}onUpdate(e,t){this.animation?this.animation.update(t):this.syncStaticBody()}configureManagedFrames(e){this.frameSheets=new Map(e.map(e=>[e.id,e])),this.staticFrameKey=null,this.animation||this.syncStaticBody()}playManagedAnimation(e,t,n=!1,r=`default`){this.animation?.Sheet.id===e.id&&this.animation.Player.CurrentClipId===t.id?this.animation.play(t.id,n,r):(this.animation?.dispose(),this.Config.collisions?.replaceOwnedBoxes(this.staticBodyOwner,[]),this.staticFrameKey=null,this.animation=new ix(this,e,[t]),this.animation.onEvent=(e,t)=>this.onAnimationEvent?.(t.id),this.animation.play(t.id,!1,r),this.Config.collisions.Active=!0)}setManagedFrame(e){this.animation?.dispose(),this.animation=null,this.Config.sprite=e,this.staticFrameKey=null,this.syncStaticBody()}get CurrentManagedClipId(){return this.animation?.Player.CurrentClipId??null}syncStaticBody(){let e=this.Config.sprite??``,t=`${e}|${this.Config.spriteScale??1}|${this.Config.flipX??!1}|${this.Config.flipY??!1}`;if(t===this.staticFrameKey)return;let n=e.indexOf(`/`),r=this.frameSheets.get(e.slice(0,n)),i=r?.frames.find(t=>t.id===e.slice(n+1)),a=this.getWorldPosition(),o=r&&i?i.regions.filter(e=>e.role===`body`&&e.enabled!==!1).map(e=>{let t=nx(this,r,i,e);return new i3(this,{xOffset:t.x-a.x,yOffset:t.y-a.y,width:t.width,height:t.height,color:`#22c55e`})}):[];this.Config.collisions?.replaceOwnedBoxes(this.staticBodyOwner,o),o.length&&(this.Config.collisions.Active=!0),this.staticFrameKey=t}onDraw(e,t){if(this.Config.sprite)return e.Viewport.drawElement(this);let n=this.getWorldPosition(),r=this.Config.size,i=typeof this.State.color==`string`?this.State.color:`#38bdf8`;e.Viewport.drawRect(n.x,n.y,r.width*r.scale,r.height*r.scale,i)}},t5=class{constructor(){this._factories=Object.create(null)}register(e,t){if(this._factories[e])throw Error(`Prefab '${e}' is already registered.`);this._factories[e]=t}has(e){return!!this._factories[e]}create(e,t,n,r={}){let i=this._factories[e];if(!i)throw Error(`Prefab '${e}' is not registered.`);return i(t,{...n,type:e},r)}},n5=class{get Loading(){return this.loadingState}setLoading(e){this.loadingState=e}clearClocks(){this.Timers.clear(),this.Tweens.clear()}constructor(e,t){this.Timers=new f8,this.Tweens=new m8,this._map=null,this._camera=null,this._objectDefinitions=new Map,this._visualBehaviors=new Map,this._objectVisualBehaviors=new Map,this._visualPhysics=new Map,this._visualCollision=new h3,this._visualBehaviorsActive=!1,this._logger=e,this._config={depthSort:!1,...t},this._elements=new ob(e)}get Id(){return this._config.id}get Config(){return this._config}get Elements(){return this._elements}get Logger(){return this._logger}addVisualBehavior(e){if(this._visualBehaviors.has(e.Id)||e.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${e.Id}' in scene '${this.Id}'.`);this._visualBehaviors.set(e.Id,e),this._visualBehaviorsActive&&e.enter()}getVisualBehavior(e){return this._visualBehaviors.get(e)}emitVisualSignal(e,t){if(this._visualBehaviorsActive){for(let t of Array.from(this._visualBehaviors.values()))t.emit(e);if(t){this.pruneObjectVisualBehaviors();for(let{runner:n}of Array.from(this._objectVisualBehaviors.get(t)?.values()??[]))n.emit(e)}}}addObjectVisualBehavior(e,t){let n=this._elements.get(e),r=this._objectVisualBehaviors.get(e)??new Map;if(r.has(t.Id)||t.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${t.Id}' on '${e}'.`);r.set(t.Id,{element:n,runner:t}),this._objectVisualBehaviors.set(e,r),this._visualBehaviorsActive&&t.enter()}getObjectVisualBehavior(e,t){return this.pruneObjectVisualBehaviors(),this._objectVisualBehaviors.get(e)?.get(t)?.runner}addVisualPhysics(e,t){let n=this._elements.get(e);if(!(n instanceof e5)||this._visualPhysics.has(e)||!_3(t))throw Error(`Scene '${this.Id}': invalid visual physics owner '${e}'.`);this._visualPhysics.set(e,{element:n,body:new g3(t),onFloor:!1})}setVisualVelocity(e,t,n){this.pruneVisualPhysics();let r=this._visualPhysics.get(e)?.body;if(!r||t===void 0&&n===void 0||t!==void 0&&!Number.isFinite(t)||n!==void 0&&!Number.isFinite(n))throw Error(`Scene '${this.Id}': unavailable visual body '${e}'.`);t!==void 0&&(r.vx=t),n!==void 0&&(r.vy=n)}jumpVisualObject(e,t){this.pruneVisualPhysics();let n=this._visualPhysics.get(e);if(!n||!Number.isFinite(t)||t<=0)throw Error(`Scene '${this.Id}': unavailable jump body '${e}'.`);return n.onFloor?(n.body.vy=-t,n.onFloor=!1,!0):!1}getVisualPhysics(e){this.pruneVisualPhysics();let t=this._visualPhysics.get(e);return t?{vx:t.body.vx,vy:t.body.vy,onFloor:t.onFloor}:void 0}pruneVisualPhysics(){for(let[e,t]of Array.from(this._visualPhysics))this._elements.has(e)&&this._elements.get(e)===t.element||this._visualPhysics.delete(e)}pruneObjectVisualBehaviors(){for(let[e,t]of Array.from(this._objectVisualBehaviors)){let n=this._elements.has(e)?this._elements.get(e):null;for(let[e,r]of Array.from(t))n!==r.element&&(r.runner.dispose(),t.delete(e));t.size||this._objectVisualBehaviors.delete(e)}}activateVisualBehaviors(){if(!this._visualBehaviorsActive){this._visualBehaviorsActive=!0;for(let e of Array.from(this._visualBehaviors.values()))e.enter();this.pruneObjectVisualBehaviors();for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values()))t.enter()}}deactivateVisualBehaviors(){this._visualBehaviorsActive=!1;for(let e of Array.from(this._visualBehaviors.values()))e.leave();for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values()))t.leave()}tickVisualBehaviors(e){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(let t of Array.from(this._visualBehaviors.values())){if(!this._visualBehaviorsActive)break;this._elements.diagnostics?this._elements.diagnostics.time(`script`,t.Id,()=>t.tick(e)):t.tick(e)}for(let t of Array.from(this._objectVisualBehaviors.values()))for(let{runner:n}of Array.from(t.values())){if(!this._visualBehaviorsActive)return;this._elements.diagnostics?this._elements.diagnostics.time(`script`,n.Id,()=>n.tick(e)):n.tick(e)}}}captureVisualContacts(){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(let e of Array.from(this._visualBehaviors.values())){if(!this._visualBehaviorsActive)break;e.captureContacts()}for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values())){if(!this._visualBehaviorsActive)return;t.captureContacts()}}}disposeVisualBehaviors(){this.deactivateVisualBehaviors();for(let e of Array.from(this._visualBehaviors.values()))e.dispose();this._visualBehaviors.clear();for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values()))t.dispose();this._objectVisualBehaviors.clear(),this._visualPhysics.clear()}get Map(){return this._map}setMap(e){this._map&&this._map!==e&&this._map.dispose(),this._map=e}get Camera(){return this._camera}setCamera(e){this._camera=e}pickMapSurface(e,t){if(!this._map)return null;let n=this._camera?.screenToWorld({x:e,y:t})??{x:e,y:t};return this._map.pickSurface(n.x,n.y)}registerObjectDefinition(e){if(e.schemaVersion!==1||this._objectDefinitions.has(e.id)||!e.footprint.length)throw Error(`Invalid or duplicate managed object definition '${e.id}'.`);this._objectDefinitions.set(e.id,{...e,footprint:e.footprint.map(e=>({...e}))})}getObjectDefinition(e){return this._objectDefinitions.get(e)}occupantsAt(e,t){let n=[];for(let r of this._elements.All){let i=r.Config.gridPlacement,a=this._objectDefinitions.get(r.Config.type??``);if(i&&a)for(let o of _x(i,a.footprint,i.quarterTurns))o.col===e&&o.row===t&&n.push({name:r.Config.name,solid:o.solid,interaction:o.interaction})}return n}isCellTraversable(e,t,n){return!!this._map?.isWalkable(e,t)&&!this.occupantsAt(e,t).some(e=>e.solid&&e.name!==n)}tryMoveGridObject(e,t,n){let r=this._elements.get(e),i=r.Config.gridPlacement,a=this._objectDefinitions.get(r.Config.type??``);if(!this._map||!i||!a||!Number.isSafeInteger(t)||!Number.isSafeInteger(n))throw Error(`Grid movement needs a mapped, placed object and integer cell offset: ${e}`);let o={col:i.col+t,row:i.row+n,quarterTurns:i.quarterTurns};return!_x(o,a.footprint,o.quarterTurns).some(t=>!this.isCellTraversable(t.col,t.row,e))&&(r.Config.gridPlacement=o,r.Config.pos=this._map.groundAnchor(o.col,o.row),!0)}canInteractGrid(e,t){if(!this._map)throw Error(`Grid interaction needs a mapped scene.`);let n=this._elements.get(e),r=this._elements.get(t),i=n.Config.gridPlacement,a=r.Config.gridPlacement,o=this._objectDefinitions.get(n.Config.type??``),s=this._objectDefinitions.get(r.Config.type??``);if(!i||!a||!o||!s)throw Error(`Grid interaction needs placed managed objects: ${e}, ${t}`);let c=_x(i,o.footprint,i.quarterTurns),l=_x(a,s.footprint,a.quarterTurns).filter(e=>e.interaction);return c.some(e=>l.some(t=>Math.abs(e.col-t.col)+Math.abs(e.row-t.row)<=1))}onEnter(e){}onExit(e){}onUpdate(e,t){this._elements.update(e,t),this.pruneVisualPhysics();for(let[e,n]of Array.from(this._visualPhysics)){if(!this._elements.has(e)||this._elements.get(e)!==n.element){this._visualPhysics.delete(e);continue}let r=this._elements.All.filter(e=>e!==n.element&&e.Config.collisions?.Active);n.onFloor=n.body.step(n.element,r,t,this._visualCollision).onFloor}this._camera?.update(t)}onDraw(e,t){this._camera&&e.Viewport.beginCamera(this._camera);try{this.drawWorld(e,t)}finally{this._camera&&e.Viewport.endCamera()}}drawWorld(e,t){if(this._map?.IsElevated){let n=this._map,r=[];for(let t=0;t<n.Rows;t++)for(let i=0;i<n.Columns;i++)r.push({y:n.groundAnchor(i,t).y,rank:0,id:`${t.toString().padStart(8,`0`)}:${i.toString().padStart(8,`0`)}`,draw:()=>n.drawGroundCell(i,t,e.Viewport,e.Sprites)});for(let i of this._elements.All)r.push({y:i.Config.gridPlacement?n.groundAnchor(i.Config.gridPlacement.col,i.Config.gridPlacement.row).y:i.Config.pos?.y??0,rank:1+(i.Config.zIndex??0),id:i.Config.name,draw:()=>this._elements.drawElement(i,e,t)});r.sort((e,t)=>e.y-t.y||e.rank-t.rank||e.id.localeCompare(t.id));for(let e of r)e.draw();n.drawForeground(e.Viewport,e.Sprites)}else this._map?.draw(e.Viewport,e.Sprites),this._config.depthSort?this._elements.redrawSorted(e,t):this._elements.redraw(e,t)}},r5={0:e=>({version:1,id:e.id??`untitled`,depthSort:!!e.depthSort,metadata:e.metadata,elements:Array.isArray(e.elements)?e.elements.map(e=>({name:e.name??`Unnamed Element`,type:e.type??`default`,parent:e.parent,sprite:e.sprite,pos:{x:e.pos?.x??0,y:e.pos?.y??0},size:{width:e.size?.width??10,height:e.size?.height??10,scale:e.size?.scale??1},zIndex:e.zIndex??0,state:e.state??{}})):[]}),1:e=>({...e,version:2})},i5=class e{static populate(t,n,r){if(!n||![1,2].includes(n.version))throw Error(`Scene '${t.Id}': authored data must use SceneSerializer v1 or v2.`);let i=e.migrate(n);if(i.id!==t.Id||!Array.isArray(i.elements))throw Error(`Scene '${t.Id}': authored data must have matching id and elements.`);let a=new Set(t.Elements.All.map(e=>e.Config.name)),o=new Map;for(let e of t.Elements.All)o.set(e.Config.name,e.Config.parent);for(let e of i.elements){if(!e||typeof e.name!=`string`||!e.name||typeof e.type!=`string`||!e.type)throw Error(`Scene '${t.Id}': element requires a name and prefab type.`);if(a.has(e.name))throw Error(`Scene '${t.Id}': duplicate element '${e.name}'.`);if(!r.has(e.type))throw Error(`Scene '${t.Id}': prefab '${e.type}' is not registered for '${e.name}'.`);if(e.behaviorIds!==void 0&&(!Array.isArray(e.behaviorIds)||e.behaviorIds.some(e=>typeof e!=`string`||!/^[a-z][a-z0-9-]*$/.test(e))||new Set(e.behaviorIds).size!==e.behaviorIds.length))throw Error(`Scene '${t.Id}': invalid behavior IDs for '${e.name}'.`);if(e.visualPhysics!==void 0&&!_3(e.visualPhysics))throw Error(`Scene '${t.Id}': invalid visual physics for '${e.name}'.`);if(!e.pos||!Number.isFinite(e.pos.x)||!Number.isFinite(e.pos.y)||!e.size||!Number.isFinite(e.size.width)||!Number.isFinite(e.size.height)||!Number.isFinite(e.size.scale))throw Error(`Scene '${t.Id}': invalid transform for '${e.name}'.`);if(e.spriteScale!==void 0&&(!Number.isFinite(e.spriteScale)||e.spriteScale<=0))throw Error(`Scene '${t.Id}': invalid sprite scale for '${e.name}'.`);if(e.gridPlacement!==void 0){let n=e.gridPlacement,r=t.getObjectDefinition(e.type);if(!t.Map||!Number.isSafeInteger(n?.col)||!Number.isSafeInteger(n?.row)||![0,1,2,3].includes(n?.quarterTurns)||n.col<0||n.row<0||n.col>=t.Map.Columns||n.row>=t.Map.Rows||(e.rotation??0)!==0||!r)throw Error(`Scene '${t.Id}': invalid grid placement for '${e.name}'.`);if(_x(n,r.footprint,n.quarterTurns).some(e=>e.col<0||e.row<0||e.col>=t.Map.Columns||e.row>=t.Map.Rows))throw Error(`Scene '${t.Id}': footprint for '${e.name}' extends outside the map.`)}a.add(e.name),o.set(e.name,e.parent)}for(let e of Array.from(a)){let n=new Set,r=e;for(;r;){if(!a.has(r))throw Error(`Scene '${t.Id}': missing parent '${r}' for '${e}'.`);if(n.has(r))throw Error(`Scene '${t.Id}': cyclic parent chain at '${r}'.`);n.add(r),r=o.get(r)}}let s=i.elements.map(e=>r.create(e.type,t.Logger,{name:e.name,type:e.type,parent:e.parent,behaviorIds:e.behaviorIds?[...e.behaviorIds]:void 0,visualPhysics:e.visualPhysics?{...e.visualPhysics}:void 0,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement?t.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):{...e.pos},gridPlacement:e.gridPlacement?{...e.gridPlacement}:void 0,size:{...e.size},rotation:e.rotation,flipX:e.flipX,flipY:e.flipY,alpha:e.alpha,zIndex:e.zIndex},e.state??{}));s.forEach((e,n)=>{let r=i.elements[n];if(!(e instanceof p3)||e.Config.name!==r.name||e.Config.type!==r.type||e.Config.parent!==r.parent)throw Error(`Scene '${t.Id}': prefab '${r.type}' returned an incompatible element for '${r.name}'.`)});let c=[];try{for(let e of s)t.Elements.add(e),c.push(e.Config.name);t.Config.depthSort=i.depthSort??t.Config.depthSort,t.Config.metadata=i.metadata??t.Config.metadata}catch(e){for(let e of c.reverse())t.Elements.remove(e);throw e}}static serialize(e){return{version:2,id:e.Id,depthSort:!!e.Config.depthSort,...e.Config.metadata?{metadata:e.Config.metadata}:{},elements:e.Elements.All.map(e=>({name:e.Config.name,type:e.Config.type??`default`,...e.Config.parent?{parent:e.Config.parent}:{},...e.Config.behaviorIds?.length?{behaviorIds:[...e.Config.behaviorIds]}:{},...e.Config.visualPhysics?{visualPhysics:{...e.Config.visualPhysics}}:{},...e.Config.sprite?{sprite:e.Config.sprite}:{},...e.Config.spriteScale!==void 0&&e.Config.spriteScale!==1?{spriteScale:e.Config.spriteScale}:{},pos:{x:e.Config.pos?.x??0,y:e.Config.pos?.y??0},size:{width:e.Config.size?.width??10,height:e.Config.size?.height??10,scale:e.Config.size?.scale??1},...e.Config.rotation!==void 0&&e.Config.rotation!==0?{rotation:e.Config.rotation}:{},...e.Config.flipX?{flipX:!0}:{},...e.Config.flipY?{flipY:!0}:{},...e.Config.alpha!==void 0&&e.Config.alpha!==1?{alpha:e.Config.alpha}:{},zIndex:e.Config.zIndex??0,...e.Config.gridPlacement?{gridPlacement:{...e.Config.gridPlacement}}:{},state:{...e.State}}))}}static migrate(e,t={}){let n={...r5,...t},r={...e},i=typeof r.version==`number`?r.version:0;for(;i<2;){let e=n[i];if(!e)throw Error(`No scene migration found for version ${i}.`);r=e(r),i=typeof r.version==`number`?r.version:i+1}if(i>2)throw Error(`Unsupported scene schema version ${i}.`);return r}static deserialize(t,n,r,i={}){let a=e.migrate(t,i),o=new n5(n,{id:a.id,depthSort:a.depthSort,metadata:a.metadata});for(let e of a.elements){let t={name:e.name,type:e.type,parent:e.parent,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement&&o.Map?o.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):{x:e.pos.x,y:e.pos.y},gridPlacement:e.gridPlacement?{...e.gridPlacement}:void 0,size:{width:e.size.width,height:e.size.height,scale:e.size.scale},...e.rotation===void 0?{}:{rotation:e.rotation},...e.flipX===void 0?{}:{flipX:e.flipX},...e.flipY===void 0?{}:{flipY:e.flipY},...e.alpha===void 0?{}:{alpha:e.alpha},zIndex:e.zIndex},i=r.create(e.type,n,t,e.state??{});o.Elements.add(i)}return o}};function a5(){return{version:`0.8.31`,images:{logo:new URL(new URL(`logo-Nvghn4I7.png`,import.meta.url).href,``+import.meta.url).href,performer:new URL(new URL(`performer-C8j7w3-X.png`,import.meta.url).href,``+import.meta.url).href,lionOnly:new URL(new URL(`lion_only-CxmgE84Y.png`,import.meta.url).href,``+import.meta.url).href,walker:new URL(new URL(`walker-qcX-372Q.png`,import.meta.url).href,``+import.meta.url).href,trapeze:new URL(new URL(`trapeze-Bt7og9lY.png`,import.meta.url).href,``+import.meta.url).href,monkey:new URL(new URL(`monkey-B5iBumEV.png`,import.meta.url).href,``+import.meta.url).href,monkeyPink:new URL(new URL(`monkey_pink-DpbWWhQM.png`,import.meta.url).href,``+import.meta.url).href,obstacles:new URL(new URL(`obstacles-D9d46Et_.png`,import.meta.url).href,``+import.meta.url).href,pedestal:new URL(new URL(`pedestal-B6Ltr5Th.png`,import.meta.url).href,``+import.meta.url).href,hoop:new URL(new URL(`hoop-CZbiR8lg.png`,import.meta.url).href,``+import.meta.url).href,hoopSmall:new URL(new URL(`hoop_small-CJYNWiWU.png`,import.meta.url).href,``+import.meta.url).href,bag:new URL(new URL(`bag-CpOY4bJ_.png`,import.meta.url).href,``+import.meta.url).href,spring:new URL(new URL(`spring-CJdBst3z.png`,import.meta.url).href,``+import.meta.url).href,crowd:new URL(new URL(`crowd-CFsCyReb.png`,import.meta.url).href,``+import.meta.url).href,ball:new URL(new URL(`ball-CqgbrvyE.png`,import.meta.url).href,``+import.meta.url).href,horse:new URL(new URL(`horse-DM72r4Zh.png`,import.meta.url).href,``+import.meta.url).href,horseOnly:new URL(new URL(`horse_only-B0wg4oGG.png`,import.meta.url).href,``+import.meta.url).href,wave:new URL(new URL(`wave-BBp1-t56.png`,import.meta.url).href,``+import.meta.url).href},sounds:{bgm:new URL(new URL(`bgm-DxvFyPjm.wav`,import.meta.url).href,``+import.meta.url).href,bgm_stage2:new URL(new URL(`bgm_stage2-DysH7GcR.wav`,import.meta.url).href,``+import.meta.url).href,bgm_stage5:new URL(new URL(`bgm_stage5-0MHmYSsN.wav`,import.meta.url).href,``+import.meta.url).href,jump:new URL(new URL(`jump-6Xi4trVG.wav`,import.meta.url).href,``+import.meta.url).href,score:new URL(new URL(`score-HzEGHTA_.wav`,import.meta.url).href,``+import.meta.url).href,hurt:new URL(new URL(`hurt-BPSdxLxP.wav`,import.meta.url).href,``+import.meta.url).href,clear:new URL(new URL(`clear-BWUMHnfJ.wav`,import.meta.url).href,``+import.meta.url).href,gameover:new URL(new URL(`gameover-C_AOHLKl.wav`,import.meta.url).href,``+import.meta.url).href}}}var o5=3160,s5={schemaVersion:1,id:`logo-managed`,image:{width:896,height:252},renderScale:1,frames:[{id:`full`,rect:{x:0,y:0,width:896,height:252},pivot:{x:0,y:0},regions:[]}]},c5={schemaVersion:1,id:`managed-title`,referenceSize:{width:256,height:240},nodes:[{id:`start`,type:`button`,bounds:{x:28,y:201,width:200,height:18},text:`START / RESTART`,command:`start-run`}]},l5=class extends n5{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`title`}),this.game=t?e:null,this.blink=0,this.top10=[],this.starting=!1,this.startButton=new r6({id:`circus-start`,bounds:c5.nodes[0].bounds,label:c5.nodes[0].text,font:{family:`monospace`,size:`10px`,weight:`bold`},ariaLabel:`Start Circus game`,onClick:()=>this.startRun()})}startRun(){this.starting||(this.starting=!0,this.game.restartRun())}onEnter(e){e&&(this.game=e),this.game.Sounds.stopMusic(),this.blink=0,this.starting=!1,this.game.UI.add(this.startButton),this.top10=this.game.getTop10(),this.top10[0]&&this.top10[0].score>this.game.store.get(`hiScore`,0)&&this.game.store.set(`hiScore`,this.top10[0].score)}onExit(){this.game.UI.remove(this.startButton.id)}onUpdate(e,t){this.blink+=t;let n=this.game.Input;(n.isActionJustPressed(`jump`)||n.isActionJustPressed(`confirm`)||n.isActionJustPressed(`menu`))&&this.startRun()}onDraw(){let e=this.game.Viewport,t=e.Canvas2DContext;e.clear();let n=(e,n,{size:r=`9px`,weight:i=`normal`,color:a=`#f8fafc`}={})=>{t.save(),t.font=`${i} ${r} monospace`,t.textAlign=`center`,t.textBaseline=`top`,t.fillStyle=a,t.fillText(e,128,n),t.restore()},r=s5.frames[0],i=this.game.Sprites.getSource(`logo`);if(i){let e=r.rect;t.drawImage(i,e.x,e.y,e.width,e.height,16,4,224,63)}else e.drawRect(18,12,220,30,`#7f1d1d`,`#fbbf24`,2),n(`CIRCUS CHARLIE`,19,{size:`14px`,weight:`bold`,color:`#fde047`});if(n(`TOP 10 HIGH SCORES`,71,{size:`9px`,weight:`bold`,color:`#38bdf8`}),e.drawRect(18,82,220,118,`#020617`,`#334155`,1),this.top10.length===0)n(`NO SCORES RECORDED YET`,136,{size:`9px`,color:`#94a3b8`});else for(let e=0;e<this.top10.length;e++){let t=this.top10[e],r=String(e+1).padStart(2,` `),i=t.name.padEnd(10,` `),a=String(Math.floor(t.score)).padStart(6,`0`),o=e===0?`#fde047`:e<3?`#f472b6`:`#f8fafc`;n(`${r}. ${i} ${a}`,87+e*11,{size:`9px`,weight:`bold`,color:o})}n(`ORIGINAL GAME BY KONAMI`,220,{size:`8px`,weight:`bold`,color:`#fde047`}),n(`MAVERICK ENGINE SHOWCASE`,230,{size:`8px`,color:`#94a3b8`}),this.game.UI.draw(e)}},u5={schemaVersion:1,id:`managed-stage-select`,referenceSize:{width:256,height:240},nodes:[{id:`heading`,type:`label`,bounds:{x:24,y:44,width:208,height:14},text:`SELECT STAGE`},{id:`stage-1`,type:`button`,bounds:{x:24,y:74,width:208,height:22},text:`STAGE 1: LION & HOOPS`,command:`start-stage-1`},{id:`stage-2`,type:`button`,bounds:{x:24,y:102,width:208,height:22},text:`STAGE 2: TIGHTROPE`,command:`start-stage-2`},{id:`stage-3`,type:`button`,bounds:{x:24,y:130,width:208,height:22},text:`STAGE 3: ROLLING BALL`,command:`start-stage-3`},{id:`stage-4`,type:`button`,bounds:{x:24,y:158,width:208,height:22},text:`STAGE 4: VAULTING HORSE`,command:`start-stage-4`},{id:`stage-5`,type:`button`,bounds:{x:24,y:186,width:208,height:22},text:`STAGE 5: TRAPEZE`,command:`start-stage-5`}]},d5=e=>{let t=u5.nodes.find(t=>t.id===e);if(!t)throw Error(`Missing managed stage-select node: ${e}`);return t},f5=[1,2,3,4,5].map(e=>{let t=d5(`stage-${e}`);return{num:e,title:t.text,bounds:t.bounds}}),p5=class extends n5{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`stage-select`}),this.game=t?e:null,this.entering=!1,this.selectedIndex=0,this.stageButtons=f5.map((e,t)=>new r6({id:`circus-stage-${e.num}`,bounds:e.bounds,label:e.title,font:{family:`monospace`,size:`9px`,weight:`bold`},colors:{normal:`#0f172a`,hover:`#2563eb`,pressed:`#1d4ed8`,disabled:`#1e293b`,border:`#475569`,text:`#cbd5e1`,disabledText:`#64748b`},ariaLabel:`Select ${e.title}`,onClick:()=>{this.chooseStage(e.num)}})),this.stageButtons.forEach((e,t)=>{e.onPointerEnter=()=>{e.enabled&&this.game&&(this.selectedIndex=t,this.game.UI.setFocus(e))}})}async chooseStage(e){if(this.entering||!this.game||this.game.isStageCompleted(e))return!1;this.entering=!0;try{let t=await this.game.startStage(e,!1);return t||(this.entering=!1),!!t}catch{return this.entering=!1,!1}}syncButtonStyles(){for(let e of this.stageButtons){if(!e.enabled){e.isFocused=!1,e.isHovered=!1,e.isPressed=!1,e.colors.border=`#475569`;continue}let t=e.isFocused||e.isHovered;e.colors.normal=t?`#1d4ed8`:`#0f172a`,e.colors.border=t?`#fbbf24`:`#475569`,e.colors.text=t?`#fde047`:`#cbd5e1`}}refreshButtons(){let e=-1;for(let t=0;t<f5.length;t++){let n=f5[t],r=this.stageButtons[t],i=this.game.isStageCompleted(n.num);r.enabled=!i,r.label=i?`${n.title} [DONE]`:n.title,i&&(r.isFocused=!1,r.isHovered=!1,r.isPressed=!1),!i&&e===-1&&(e=t)}e===-1?this.game.UI.setFocus(null):(this.game.isStageCompleted(f5[this.selectedIndex].num)&&(this.selectedIndex=e),this.game.UI.setFocus(this.stageButtons[this.selectedIndex])),this.syncButtonStyles()}moveFocus(e){let t=this.stageButtons.length;for(let n=1;n<=t;n++){let r=(this.selectedIndex+e*n+t)%t;if(this.stageButtons[r].enabled)return this.selectedIndex=r,this.game.UI.setFocus(this.stageButtons[r]),!0}return!1}handleKeyDown(e){return e===`ArrowUp`||e===`w`||e===`W`||e===`ArrowLeft`||e===`a`||e===`A`?this.moveFocus(-1):e===`ArrowDown`||e===`s`||e===`S`||e===`ArrowRight`||e===`d`||e===`D`?this.moveFocus(1):!1}onEnter(e){e&&(this.game=e),this.entering=!1,this.game.Sounds.stopMusic(),this.game.resetControls(),this.stickDirection=0,this.selectedIndex=0;for(let e of this.stageButtons)this.game.UI.add(e);this.refreshButtons();let t=f5.filter(e=>!this.game.isStageCompleted(e.num)).length;this.game.onStatus?.(`Select a stage (${t} of 5 remaining) — D-pad or stick, A / Cross to play. Keyboard arrows + Enter or click.`)}onUpdate(){if(this.entering)return;let e=this.game.Input,t=e.getGamepadAxis(0,0,.5),n=e.getGamepadAxis(1,0,.5),r=Math.sign(Math.abs(n)>=Math.abs(t)?n:t),i=r===this.stickDirection?0:r;this.stickDirection=r,e.isActionJustPressed(`previous`)?this.moveFocus(-1):e.isActionJustPressed(`next`)?this.moveFocus(1):i&&this.moveFocus(i),(e.isActionJustPressed(`confirm`)||e.isActionJustPressed(`menu`))&&this.chooseStage(f5[this.selectedIndex].num)}onExit(){for(let e of this.stageButtons)e.isFocused=!1,e.isHovered=!1,e.isPressed=!1,this.game.UI.remove(e.id)}onDraw(){this.syncButtonStyles();let e=this.game.Viewport,t=e.Canvas2DContext;e.clear(),this.game.drawHud(),t.save(),t.textAlign=`center`,t.textBaseline=`top`,t.font=`bold 12px monospace`,t.fillStyle=`#fde047`;let n=d5(`heading`);t.fillText(n.text,128,n.bounds.y),t.font=`9px monospace`,t.fillStyle=`#94a3b8`;let r=f5.filter(e=>this.game.isStageCompleted(e.num)).length;t.fillText(`COMPLETED: ${r} / 5`,128,59),t.restore(),this.game.UI.draw(e),t.save(),t.textAlign=`center`,t.textBaseline=`top`,t.font=`8px monospace`,t.fillStyle=`#cbd5e1`,t.fillText(`ARROWS / CLICK TO CHOOSE · ENTER / SPACE TO PLAY`,128,222),t.fillText(`D-PAD UP/DOWN OR STICK + A / CROSS`,128,231),t.restore()}},m5=class extends p3{constructor(e,t,n,r,i){let a=e&&typeof e==`object`&&`Logger`in e?e.Logger:e;super(a,{name:`charlie`,pos:{x:t,y:n}}),this.body=new g3({gravityY:i}),this.Config.collisions.Active=!0,this.Config.collisions.addBox(new i3(this,{xOffset:0,yOffset:0,width:24,height:r,color:`#0f0`})),this.onFloor=!0,this.timer=0,this.hurtHandled=!1,this.clearedOnce=!1}get vx(){return this.body.vx}set vx(e){this.body.vx=e}get vy(){return this.body.vy}set vy(e){this.body.vy=e}get x(){return this.Config.pos.x}set x(e){this.Config.pos.x=e}get y(){return this.Config.pos.y}set y(e){this.Config.pos.y=e}onUpdate(e,t){this.updateFlash(t)}onDraw(e){e.Viewport.drawElement(this)}},h5=class extends n5{constructor(e,{id:t,stageNum:n,bgmKey:r,title:i,grassY:a=172,groundY:o=204,playerH:s=24}){let c=e&&typeof e==`object`&&`Logger`in e;super(c?e.Logger:e,{id:t}),this.game=c?e:null,this.stageNum=n,this.bgmKey=r,this.stageTitle=i,this.grassY=a,this.groundY=o,this.playerH=s,this.cam=new n3({viewportWidth:256,viewportHeight:240,bounds:{x:0,y:0,width:o5+160,height:240},x:128,y:120}),this.crowdAnim=new tx,this.crowdAnim.addClip({id:`cheer`,frames:[`crowd_0`,`crowd_1`],fps:2}),this.paused=!1,this.crowdAnim.play(`cheer`),this.crowdLayer=new cx({tileWidth:128,tileHeight:48,scrollFactorX:.45,scrollFactorY:0,repeatX:!0,repeatY:!1,onDrawTile:(e,t,n,r,i)=>{let a=this.game.Sprites.getSource(`crowd`);if(!a)return;let o=this.game.Sprites.getSprite(this.crowdAnim.CurrentFrame).spriteCoordinates;e.drawImage(a,o.x,o.y,o.width,o.height,t,n,r,i)}}),this.obsPool=new ox({initialSize:18,maxSize:24,create:()=>({x:0,y:0,w:32,vx:0,vy:0,kind:`hoop`,scored:!1,hasBag:!1,bagCollected:!1,variant:`blue`,jumpCd:0})}),this.anim=new tx,this.setupAnimations(this.anim),this.physics=new h3,this.runWalls=m3.walls(this.Logger,{x:16,y:-240,width:o5+88,height:720}),this.prop=new m3(this.Logger,`prop`,{x:0,y:0,width:24,height:24}),this.propBody=new g3,this.floor=[new m3(this.Logger,`floor`,{x:0,y:o,width:o5+512,height:32},{oneWay:!0})],this.player=new m5(e,40,o-s,s,560),this.Elements.add(this.player),this.flameClock=0,this.spawnTimer=.8,this.spawnCount=0,this.fsm=new ax(this.player).addState(`run`,{onEnter:()=>this.anim.play(`run`),onUpdate:(e,t)=>this.handleRunUpdate(e,t)}).addState(`jump`,{onEnter:()=>this.anim.play(`jump`),onUpdate:(e,t)=>this.handleJumpUpdate(e,t)}).addState(`hurt`,{onEnter:(e,t)=>{this.anim.play(`hurt`),t.hurtHandled=!1,t.timer=2.9,this.onHurtEnter(t),this.game.Sounds.stopMusic(),this.game.Sounds.play(`hurt`,{bus:`sfx`,volume:.8}).catch(()=>{}),this.game.Sounds.play(`gameover`,{bus:`sfx`,volume:.75}).catch(()=>{})},onUpdate:(e,t)=>{if(this.onHurtUpdate(e,t),!t.hurtHandled&&(t.timer-=e,t.timer<=0)){if(t.hurtHandled=!0,this.game.store.increment(`lives`,-1)<=0)this.game.Scenes.switchTo(`gameover`,this.game,{type:`fade`,duration:.4});else{t.x=Math.max(40,t.x-40),t.vy=0,t.onFloor=!0,this.onRespawn(t);let e=[];this.obsPool.forEachActive(n=>{n!==this.getProtectedObstacle()&&n.x>=t.x-48&&n.x<=t.x+140&&e.push(n)}),e.forEach(e=>this.obsPool.release(e)),this.spawnTimer=1.6,this.game.resetControls(),this.game.Sounds.playMusic(this.bgmKey,{volume:.45}).catch(()=>{}),this.fsm.setState(`run`)}}}}).addState(`clear`,{onEnter:(e,t)=>{t.clearedOnce=!1,this.onClearEnter(t),t.x=o5,t.y=this.groundY-46,t.vx=0,t.vy=0,t.timer=2,this.obsPool.releaseAll(),this.game.Sounds.stopMusic(),this.game.Sounds.play(`clear`,{bus:`sfx`,volume:.85}).catch(()=>{}),this.game.onStatus?.(`STAGE ${this.stageNum} CLEAR! Tallying bonus...`)},onUpdate:(e,t)=>{t.timer-=e,this.onClearUpdate(e,t);let n=this.game.store.get(`bonus`,0);if(n>0){let t=Math.min(n,Math.ceil(3500*e));this.game.store.set(`bonus`,n-t),this.game.addScore(t)}if(t.timer<=0&&!t.clearedOnce){t.clearedOnce=!0;let e=this.game.store.get(`bonus`,0);e>0&&!this.game.isStageCompleted(this.stageNum)&&(this.game.store.set(`bonus`,0),this.game.addScore(e)),this.game.completeStage(this.stageNum)&&(this.game.areAllStagesCompleted()?this.game.Scenes.switchTo(`gameover`,this.game,{type:`iris`,duration:.5}):this.game.Scenes.switchTo(`stage-select`,this.game,{type:`fade`,duration:.35}))}}})}onEnter(e){e&&(this.game=e),this.crowdAnim.play(`cheer`,!0),this.game.store.set(`stage`,this.stageNum),this.player.x=40,this.player.y=this.groundY-this.playerH,this.player.vx=0,this.player.vy=0,this.player.onFloor=!0,this.cam.x=128,this.spawnTimer=.8,this.spawnCount=0,this.obsPool.releaseAll(),this.onStageEnter(this.player),this.fsm.setState(`run`,!0),this.game.onStatus?.(this.stageTitle)}onUpdate(e,t){if(!this.game.Scenes.IsTransitioning&&this.game.Input.isActionJustPressed(`restart`))this.game.restartRun();else if(this.game.Input.isActionJustPressed(`menu`)&&(this.paused=!this.paused),!this.paused&&(super.onUpdate(e,t),this.flameClock+=t,this.crowdAnim.update(t),this.onStageTick(t),this.anim.update(t),this.fsm.update(t),this.cam.x=this.player.x+68,this.cam.update(t),this.fsm.Current===`run`||this.fsm.Current===`jump`)){let e=Math.max(0,this.game.store.get(`bonus`,0)-t*60);this.game.store.set(`bonus`,e),this.onActiveUpdate(t);let{px1:n,py1:r,px2:i,py2:a}=this.getPlayerHitbox(this.player),o=[];this.obsPool.forEachActive(e=>{e!==this.getProtectedObstacle()&&this.moveProp(e,e.vx,t),e.x<this.cam.x-128-40?o.push(e):this.onObstacleUpdate(e,t,n,r,i,a)}),o.forEach(e=>this.obsPool.release(e))}}movement(){let e=this.game.Input,t=e.getGamepadAxis(0,0,.25);return{left:e.isActionPressed(`left`)||t<0,right:e.isActionPressed(`right`)||t>0}}jumpPressed(){return this.game.Input.isActionJustPressed(`jump`)||this.game.Input.isActionJustPressed(`confirm`)}moveProp(e,t,n){this.prop.Config.pos=e,this.propBody.stepTopDown(this.prop,[],n,t,0,this.physics)}handleRunUpdate(e,t,n=-255,r=!1){let{left:i,right:a}=this.movement(),o=t.x;t.body.stepTopDown(t,this.runWalls,e,a?95:i?-75:0,0,this.physics),r&&this.anim.play(t.x===o?`idle`:`run`),this.jumpPressed()&&t.onFloor&&(t.vy=n,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}advanceJump(e,t,n=[]){let r=t.body.step(t,n,e,this.physics);return t.x=Math.max(16,Math.min(o5+16,t.x)),r}reachedGoal(e,t){let n=e.y+t;return e.vy>=0&&e.x+22>3160&&e.x+4<3192&&n>=this.groundY-26&&n<=this.groundY-12}handleJumpUpdate(e,t){let n=this.advanceJump(e,t,this.floor);this.reachedGoal(t,this.getFootHeight())?(t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`)):n.onFloor&&(t.onFloor=!0,this.fsm.setState(`run`))}onDraw(){this.game.Viewport.clear();let e=this.game.Viewport.Canvas2DContext,t=e.createLinearGradient(0,38,0,this.grassY-32);t.addColorStop(0,`#020617`),t.addColorStop(.65,`#0f172a`),t.addColorStop(1,`#1e1b4b`),e.fillStyle=t,e.fillRect(0,38,256,this.grassY-70),e.save(),e.fillStyle=`rgba(253, 224, 71, 0.04)`,e.beginPath(),e.moveTo(48,38),e.lineTo(14,this.grassY-32),e.lineTo(86,this.grassY-32),e.closePath(),e.fill(),e.beginPath(),e.moveTo(208,38),e.lineTo(170,this.grassY-32),e.lineTo(242,this.grassY-32),e.closePath(),e.fill(),e.restore(),e.save(),e.beginPath(),e.rect(0,this.grassY-48,256,48),e.clip(),e.translate(0,this.grassY-48),this.crowdLayer.draw(this.game.Viewport,this.cam,this.game.Sprites),this.fsm.Current===`clear`&&Math.floor(this.flameClock*10)%2==0&&(e.fillStyle=`rgba(255, 224, 102, 0.28)`,e.fillRect(0,0,256,48)),e.restore();let n=e.createLinearGradient(0,this.grassY,0,240);n.addColorStop(0,`#16a34a`),n.addColorStop(.45,`#15803d`),n.addColorStop(1,`#14532d`),e.fillStyle=n,e.fillRect(0,this.grassY,256,240-this.grassY),e.fillStyle=`#4ade80`,e.fillRect(0,this.grassY,256,1),[this.grassY+12,this.grassY+24,this.grassY+38,this.grassY+54].forEach(e=>{e<240&&this.game.Viewport.drawRect(0,e,256,1.5,`rgba(5, 46, 22, 0.55)`)}),this.game.Viewport.beginCamera(this.cam),this.onDrawStageWorld(e);for(let t=0;t<=20;t++){let n=40+(o5-40)*t/20,r=(20-t)*10;e.save(),e.fillStyle=`#0f172a`,e.strokeStyle=`#f59e0b`,e.lineWidth=1.25,e.beginPath(),e.roundRect(n-14,214,28,13,3),e.fill(),e.stroke(),e.font=`bold 8px monospace`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#f8fafc`,e.fillText(`${r}M`,n,220.5),e.restore()}let r=this.game.Sprites.getSource(`pedestal`);if(r&&e.drawImage(r,0,22,r.width,r.height-22,o5,this.groundY-24,32,24),this.obsPool.forEachActive(t=>this.onDrawObstacle(e,t)),this.onDrawBeforePlayer(e),this.fsm.Current===`clear`){this.onClearDraw(e);let t=this.game.Sprites.getSource(`wave`),n=Math.floor(this.flameClock*6)%2;t&&this.drawFrame(e,t,n*24,0,24,24,o5+4,this.groundY-46,24,24)}else(this.fsm.Current!==`hurt`||Math.floor(this.flameClock*16)%2!=0)&&this.onDrawPlayer(e,this.player);this.onDrawForeground(e),this.game.Viewport.endCamera(),this.game.drawHud(),this.paused&&(this.game.Viewport.drawRect(24,92,208,56,`#020617`,`#fbbf24`,2),e.save(),e.textAlign=`center`,e.fillStyle=`#fde047`,e.font=`bold 12px monospace`,e.fillText(`PAUSED`,128,108),e.fillStyle=`#f8fafc`,e.font=`9px monospace`,e.fillText(`MENU / OPTIONS / P TO RESUME`,128,124),e.fillText(`VIEW / CREATE FOR NEW RUN`,128,138),e.restore())}drawFrame(e,t,n,r,i,a,o,s,c,l){e.drawImage(t,n*4,r*4,i*4,a*4,o,s,c,l)}setupAnimations(){}onStageEnter(){}onStageTick(){}onActiveUpdate(){}onObstacleUpdate(){}onHurtEnter(){}onHurtUpdate(){}onRespawn(e){e.y=this.groundY-this.playerH}onClearEnter(){}onClearUpdate(){}onClearDraw(){}onDrawStageWorld(){}onDrawObstacle(){}onDrawBeforePlayer(){}onDrawPlayer(){}onDrawForeground(){}getProtectedObstacle(){return null}getFootHeight(){return this.playerH}getPlayerHitbox(e){return{px1:e.x+5,py1:e.y+4,px2:e.x+21,py2:e.y+this.playerH-2}}},g5={version:1,id:`stage1`,depthSort:!1,elements:[{name:`pot-1`,type:`managed-stage-hazard`,pos:{x:310,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-2`,type:`managed-stage-hazard`,pos:{x:620,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-3`,type:`managed-stage-hazard`,pos:{x:930,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-4`,type:`managed-stage-hazard`,pos:{x:1240,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-5`,type:`managed-stage-hazard`,pos:{x:1550,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-6`,type:`managed-stage-hazard`,pos:{x:1860,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-7`,type:`managed-stage-hazard`,pos:{x:2170,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-8`,type:`managed-stage-hazard`,pos:{x:2480,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-9`,type:`managed-stage-hazard`,pos:{x:2790,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-10`,type:`managed-stage-hazard`,pos:{x:3020,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}}]},_5=class extends h5{constructor(e){super(e,{id:`stage1`,stageNum:1,bgmKey:`bgm`,title:`Stage 1: Lion & Fire Hoops — Jump through the center of the rings!`,grassY:172,groundY:204,playerH:32}),this.lionClearX=40}setupAnimations(e){e.addClip({id:`idle`,frames:[`perf_0`],fps:1,loop:!0}),e.addClip({id:`run`,frames:[`perf_0`,`perf_1`],fps:8,loop:!0}),e.addClip({id:`jump`,frames:[`perf_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`perf_3`],fps:1,loop:!1})}getPlayerHitbox(e){return{px1:e.x+5,py1:e.y+4,px2:e.x+27,py2:e.y+30}}onStageEnter(){g5.elements.filter(e=>e.type===`managed-stage-hazard`&&e.state.kind===`pot`).forEach(({pos:e})=>{let t=this.obsPool.acquire();t&&(t.x=e.x,t.y=e.y,t.vx=0,t.kind=`pot`,t.scored=!1)})}handleRunUpdate(e,t){super.handleRunUpdate(e,t,-250,!0)}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=2.2;let e=this.obsPool.acquire();if(e){this.spawnCount+=1;let t=this.spawnCount%3==0;e.x=this.cam.x+128+24,e.y=this.groundY-94,e.vx=t?-62:-46,e.kind=`hoop`,e.hasBag=t,e.bagCollected=!1,e.scored=!1}}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind===`hoop`){let t=e.x+9,o=e.x+15,s=e.hasBag?e.y+48:e.y+66,c=e.hasBag?e.y+56:e.y+76;if(a3(n,r,i,a,t,-1/0,o,1/0,`strict`)){let l=a3(n,r,i,a,t,e.y,o,e.y+8,`strict`),u=a3(n,r,i,a,t,s+2,o,c,`strict`);if(l||u)this.fsm.setState(`hurt`);else if(!e.scored&&r>=e.y+4&&a<=s+4){e.scored=!0;let t=e.hasBag&&!e.bagCollected?600:100;e.hasBag&&(e.bagCollected=!0),this.game.addScore(t),this.game.Sounds.playSpatial(`score`,{x:e.x,y:0},{x:this.player.x,y:0},{maxDistance:300}).catch(()=>{})}}}else e.kind===`pot`&&(a3(n,r,i,a,e.x+6,e.y+12,e.x+18,1/0,`strict`)?this.fsm.setState(`hurt`):!e.scored&&n>e.x+20&&(e.scored=!0,this.game.addScore(50)))}onClearEnter(e){this.lionClearX=e.x}onClearUpdate(e){this.lionClearX+=95*e}onClearDraw(e){let t=this.game.Sprites.getSource(`lionOnly`),n=Math.floor(this.flameClock*8)%2;t&&this.drawFrame(e,t,n*32,0,32,16,this.lionClearX,this.groundY-16,32,16)}onDrawObstacle(e,t){let n=Math.floor(this.flameClock*8)%2;if(t.kind===`hoop`){this.game.Viewport.drawLine(t.x+12,38,t.x+12,t.y-6,`#94a3b8`,1);let r=this.game.Sprites.getSource(t.hasBag?`hoopSmall`:`hoop`),i=this.game.Sprites.getSource(`bag`),a=t.hasBag?64:80;r&&this.drawFrame(e,r,n*32,0,16,a,t.x-4,t.y-8,16,a),t.hasBag&&!t.bagCollected&&i&&e.drawImage(i,t.x+4,t.y+12,16,16)}else if(t.kind===`pot`){let r=this.game.Sprites.getSource(`obstacles`);r&&this.drawFrame(e,r,n*24,0,24,48,t.x,t.y-16,24,48)}}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`perf_0`,t.onDraw(this.game)}onDrawForeground(e){let t=Math.floor(this.flameClock*8)%2;this.obsPool.forEachActive(n=>{if(n.kind===`hoop`){let r=this.game.Sprites.getSource(n.hasBag?`hoopSmall`:`hoop`),i=n.hasBag?64:80;r&&this.drawFrame(e,r,t*32+16,0,16,i,n.x+12,n.y-8,16,i)}})}},e7={version:1,id:`stage2`,depthSort:!1,elements:[{name:`monkey-spawn`,type:`managed-stage-hazard`,pos:{x:24,y:110},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`monkey-spawn`,interval:1.7,spacing:24}}]},t7=e7.elements.find(e=>e.state.kind===`monkey-spawn`);if(!t7)throw Error(`Managed Stage 2 is missing its monkey spawn.`);var n7=class extends h5{constructor(e){super(e,{id:`stage2`,stageNum:2,bgmKey:`bgm_stage2`,title:`Stage 2: Tightrope — Leap over the Monkeys!`,grassY:196,groundY:132,playerH:24}),this.monkey=new m3(this.Logger,`monkey`,{x:0,y:0,width:24,height:22}),this.monkeyBody=new g3({gravityY:420})}setupAnimations(e){e.addClip({id:`run`,frames:[`walk_0`,`walk_1`],fps:7,loop:!0}),e.addClip({id:`jump`,frames:[`walk_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`walk_3`],fps:1,loop:!1})}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=t7.state.interval;let e=this.obsPool.acquire();if(e){this.spawnCount+=1;let t=this.spawnCount%3;if(e.x=this.cam.x+128+t7.pos.x,e.y=t7.pos.y,e.vx=-65,e.vy=0,e.kind=`monkey`,e.variant=`blue`,e.scored=!1,e.jumpCd=.8,t===1){let t=this.obsPool.acquire();t&&(t.x=e.x+t7.state.spacing,t.y=t7.pos.y,t.vx=-65,t.vy=0,t.kind=`monkey`,t.variant=`blue`,t.scored=!1,t.jumpCd=0)}else if(t===2){let t=this.obsPool.acquire();t&&(t.x=e.x-t7.state.spacing,t.y=t7.pos.y,t.vx=-82,t.vy=-225,t.kind=`monkey`,t.variant=`pink`,t.scored=!1,t.jumpCd=1.1)}}}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind===`monkey`){if(e.variant===`pink`){e.jumpCd-=t,this.monkey.Config.pos=e,this.monkeyBody.vy=e.vy;let n=this.monkeyBody.step(this.monkey,this.floor,t,this.physics);if(e.vy=this.monkeyBody.vy,n.onFloor){let t=!1;this.obsPool.forEachActive(n=>{n!==e&&n.kind===`monkey`&&n.variant===`blue`&&n.x<e.x&&e.x-n.x<34&&(t=!0)}),(t||e.jumpCd<=0)&&(e.vy=-225,e.jumpCd=1.25)}}a3(n,r,i,a,e.x+5,e.y+4,e.x+19,e.y+20,`strict`)?this.fsm.setState(`hurt`):!e.scored&&n>e.x+20&&(e.scored=!0,this.game.addScore(e.variant===`pink`?300:150),this.game.Sounds.playSpatial(`score`,{x:e.x,y:0},{x:this.player.x,y:0},{maxDistance:300}).catch(()=>{}))}}onDrawStageWorld(){this.game.Viewport.drawRect(0,this.groundY,o5+180,2,`#f8fafc`)}onDrawObstacle(e,t){if(t.kind!==`monkey`)return;let n=Math.floor(this.flameClock*8)%3,r=this.game.Sprites.getSource(t.variant===`pink`?`monkeyPink`:`monkey`);r&&this.drawFrame(e,r,n*24,0,24,24,t.x,t.y,24,24)}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`walk_0`,t.onDraw(this.game)}},r7={version:1,id:`stage3`,depthSort:!1,elements:[{name:`start-ball`,type:`managed-stage-hazard`,pos:{x:40,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-22,scored:!0}},{name:`ball-1`,type:`managed-stage-hazard`,pos:{x:150,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-2`,type:`managed-stage-hazard`,pos:{x:270,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-3`,type:`managed-stage-hazard`,pos:{x:390,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}}]},i7=r7.elements.find(e=>e.name===`start-ball`);if(!i7)throw Error(`Managed Stage 3 is missing its start ball.`);var a7=class extends h5{constructor(e){super(e,{id:`stage3`,stageNum:3,bgmKey:`bgm_stage2`,title:`Stage 3: Ball Balancing — Jump from ball to ball!`,grassY:172,groundY:204,playerH:24}),this.ridingBall=null}setupAnimations(e){e.addClip({id:`run`,frames:[`walk_0`,`walk_1`],fps:7,loop:!0}),e.addClip({id:`jump`,frames:[`walk_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`walk_3`],fps:1,loop:!1})}getProtectedObstacle(){return this.ridingBall}onStageEnter(e){this.ridingBall=null;let t=this.obsPool.acquire();t&&(t.x=i7.pos.x,t.y=i7.pos.y,t.vx=i7.state.vx,t.kind=`ball`,t.scored=!0,this.ridingBall=t,e.y=t.y-22),r7.elements.filter(e=>e.name!==`start-ball`&&e.state.kind===`ball`).forEach(({pos:e,state:t})=>{let n=this.obsPool.acquire();n&&(n.x=e.x,n.y=e.y,n.vx=t.vx,n.kind=`ball`,n.scored=t.scored)})}onRespawn(e){let t=null;this.obsPool.forEachActive(n=>{!t&&n.kind===`ball`&&n.x>=e.x-10&&(t=n)}),t||(t=this.obsPool.acquire())&&(t.x=e.x,t.y=this.groundY-24,t.vx=-36,t.kind=`ball`,t.scored=!0),this.ridingBall=t,e.y=t?t.y-22:this.groundY-46}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();this.ridingBall&&(this.moveProp(this.ridingBall,r?65:n?-45:0,e),t.x=Math.max(16,Math.min(o5+80,this.ridingBall.x)),t.y=this.ridingBall.y-22),this.jumpPressed()&&t.onFloor&&(this.ridingBall&&(this.ridingBall.vx=-95),this.ridingBall=null,t.vy=-225,t.vx=r?78:n?-45:0,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}handleJumpUpdate(e,t){let{left:n,right:r}=this.movement();if(t.vx=r?78:n?-45:t.vx*.92,this.advanceJump(e,t),this.reachedGoal(t,24))t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){let e=null;if(this.obsPool.forEachActive(n=>{!e&&n.kind===`ball`&&Math.abs(t.x+12-(n.x+12))<16&&t.y+22>=n.y&&t.y+22<=n.y+14&&(e=n)}),e){this.ridingBall=e,t.y=e.y-22,t.vy=0,t.onFloor=!0,e.scored||(e.scored=!0,this.game.addScore(150),this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{})),this.fsm.setState(`run`);return}}t.y+22>=this.groundY&&this.fsm.setState(`hurt`)}}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=1.5;let e=this.obsPool.acquire();if(e){let t=this.cam.x+128+24;this.obsPool.forEachActive(n=>{n!==e&&n.kind===`ball`&&Math.abs(n.x-t)<56&&(t=Math.max(t,n.x+64))}),e.x=t,e.y=this.groundY-24,e.vx=-44,e.kind=`ball`,e.scored=!1}}}onObstacleUpdate(e,t,n,r,i,a){e.kind===`ball`&&(e!==this.ridingBall&&this.obsPool.forEachActive(t=>{t!==e&&t!==this.ridingBall&&t.kind===`ball`&&Math.abs(e.x-t.x)<26&&(e.x<=t.x?(e.x=t.x-26,e.vx>t.vx&&(e.vx=t.vx)):(e.x=t.x+26,e.vx<t.vx&&(e.vx=t.vx)))}),this.ridingBall&&e!==this.ridingBall&&Math.abs(e.x-this.ridingBall.x)<20?(this.ridingBall.vx=-65,e.vx=65,this.ridingBall=null,this.fsm.setState(`hurt`)):!this.ridingBall&&this.fsm.Current===`run`&&a3(n,r,i,a,e.x+4,e.y,e.x+20,1/0,`strict`)&&this.fsm.setState(`hurt`))}onDrawObstacle(e,t){if(t.kind!==`ball`)return;let n=this.game.Sprites.getSource(`ball`),r=Math.floor(this.flameClock*10)%4;n&&this.drawFrame(e,n,r*24,0,24,24,t.x,t.y,24,24)}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`walk_0`,t.onDraw(this.game)}},o7={version:1,id:`stage4`,depthSort:!1,elements:[{name:`spring-1`,type:`managed-stage-hazard`,pos:{x:240,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-2`,type:`managed-stage-hazard`,pos:{x:460,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-3`,type:`managed-stage-hazard`,pos:{x:545,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-4`,type:`managed-stage-hazard`,pos:{x:760,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-5`,type:`managed-stage-hazard`,pos:{x:980,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-6`,type:`managed-stage-hazard`,pos:{x:1180,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-7`,type:`managed-stage-hazard`,pos:{x:1265,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-8`,type:`managed-stage-hazard`,pos:{x:1460,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-9`,type:`managed-stage-hazard`,pos:{x:1700,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-10`,type:`managed-stage-hazard`,pos:{x:1785,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-11`,type:`managed-stage-hazard`,pos:{x:2020,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-12`,type:`managed-stage-hazard`,pos:{x:2260,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-13`,type:`managed-stage-hazard`,pos:{x:2480,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-14`,type:`managed-stage-hazard`,pos:{x:2565,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-15`,type:`managed-stage-hazard`,pos:{x:2780,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-16`,type:`managed-stage-hazard`,pos:{x:2980,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}}]},s7=class extends h5{constructor(e){super(e,{id:`stage4`,stageNum:4,bgmKey:`bgm`,title:`Stage 4: Horse Vaulting — Jump off the horse & bounce on trampolines!`,grassY:172,groundY:204,playerH:32}),this.horse={x:40,y:this.groundY-32,vx:105},this.ridingHorse=!0,this.bounceChain=0}setupAnimations(e){e.addClip({id:`run`,frames:[`horse_0`,`horse_1`,`horse_2`],fps:10,loop:!0}),e.addClip({id:`jump`,frames:[`horse_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`horse_3`],fps:1,loop:!1})}getPlayerHitbox(e){return this.ridingHorse?{px1:e.x+5,py1:e.y+4,px2:e.x+27,py2:e.y+30}:{px1:e.x+6,py1:e.y+4,px2:e.x+18,py2:e.y+22}}onStageEnter(){this.horse.x=40,this.horse.y=this.groundY-32,this.horse.vx=105,this.ridingHorse=!0,this.bounceChain=0,o7.elements.filter(e=>e.state.kind===`spring`).forEach(({pos:e,size:t})=>{let n=this.obsPool.acquire();n&&(n.x=e.x,n.y=e.y,n.w=t.width,n.vx=0,n.kind=`spring`,n.scored=!1)})}onHurtEnter(){this.ridingHorse=!1}onHurtUpdate(e){this.ridingHorse||this.moveProp(this.horse,this.horse.vx,e)}onRespawn(e){this.horse.x=e.x,this.horse.y=this.groundY-32,this.horse.vx=105,this.ridingHorse=!0,this.bounceChain=0,e.x=this.horse.x+4,e.y=this.horse.y}onClearUpdate(e){this.moveProp(this.horse,this.horse.vx,e)}advanceHorse(e){let{left:t,right:n}=this.movement();n?this.horse.vx=Math.min(185,this.horse.vx+110*e):t&&(this.horse.vx=Math.max(60,this.horse.vx-130*e)),this.moveProp(this.horse,this.horse.vx,e),this.horse.x=Math.min(o5+120,this.horse.x)}handleRunUpdate(e,t){this.advanceHorse(e),t.x=this.horse.x+4,t.y=this.horse.y,this.jumpPressed()&&t.onFloor&&(this.ridingHorse=!1,t.vy=-268,t.vx=this.horse.vx,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}handleJumpUpdate(e,t){if(this.advanceHorse(e),t.vx=this.horse.vx,this.advanceJump(e,t),this.reachedGoal(t,32))t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){let e=!1;if(this.obsPool.forEachActive(n=>{let r=n.w||32;if(!e&&n.kind===`spring`&&t.x+18>n.x&&t.x+6<n.x+r&&t.y+24>=n.y-5&&t.y+24<=n.y+8){e=!0,t.vy=-265,this.bounceChain+=1;let n=this.bounceChain===1?100:this.bounceChain===2?300:500;this.game.addScore(n),this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.bounceChain>=2&&this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{})}}),e)return;if(Math.abs(t.x+12-(this.horse.x+20))<18&&t.y+24>=this.horse.y-2&&t.y+24<=this.horse.y+18){this.ridingHorse=!0,this.bounceChain=0,t.onFloor=!0,t.x=this.horse.x+4,t.y=this.horse.y,t.vy=0,this.fsm.setState(`run`);return}}t.y+24>=this.groundY&&this.fsm.setState(`hurt`)}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind!==`spring`)return;let o=e.w||32;if(this.ridingHorse){let t=this.horse.x+8,n=this.horse.x+24;a3(t,this.horse.y-16,n,this.horse.y+8,e.x+2,e.y-4,e.x+o-2,e.y+12,`strict`)&&this.fsm.setState(`hurt`)}else a3(n,r,i,a,e.x+3,e.y+8,e.x+o-3,e.y+11,`strict`)&&this.fsm.setState(`hurt`)}onDrawObstacle(e,t){if(t.kind!==`spring`)return;let n=this.game.Sprites.getSource(`spring`),r=t.w||32;n&&(r>=64?(this.drawFrame(e,n,0,0,16,16,t.x,t.y-4,16,16),this.drawFrame(e,n,8,0,16,16,t.x+16,t.y-4,16,16),this.drawFrame(e,n,8,0,16,16,t.x+32,t.y-4,16,16),this.drawFrame(e,n,16,0,16,16,t.x+48,t.y-4,16,16)):(this.drawFrame(e,n,0,0,16,16,t.x,t.y-4,16,16),this.drawFrame(e,n,16,0,16,16,t.x+16,t.y-4,16,16)))}onDrawBeforePlayer(e){if(this.fsm.Current!==`clear`&&!this.ridingHorse){let t=this.game.Sprites.getSource(`horseOnly`),n=Math.floor(this.flameClock*10)%3;t&&this.drawFrame(e,t,n*48,0,48,36,this.horse.x-4,this.horse.y-4,48,36)}}onClearDraw(e){let t=this.game.Sprites.getSource(`horseOnly`),n=Math.floor(this.flameClock*10)%3;t&&this.drawFrame(e,t,n*48,0,48,36,this.horse.x-4,this.horse.y-4,48,36)}onDrawPlayer(e,t){this.ridingHorse?t.Config.sprite=this.anim.CurrentFrame||`horse_0`:t.Config.sprite=this.fsm.Current===`hurt`?`walk_3`:`walk_2`,t.onDraw(this.game)}},c7={version:1,id:`stage5`,depthSort:!1,elements:[{name:`rope-1`,type:`managed-stage-hazard`,pos:{x:110,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:0,amplitude:.62}},{name:`rope-2`,type:`managed-stage-hazard`,pos:{x:265,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:.9,amplitude:.62}},{name:`rope-3`,type:`managed-stage-hazard`,pos:{x:420,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:1.8,amplitude:.62}},{name:`rope-4`,type:`managed-stage-hazard`,pos:{x:575,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:2.7,amplitude:.62}},{name:`rope-5`,type:`managed-stage-hazard`,pos:{x:730,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:3.6,amplitude:.62}},{name:`rope-6`,type:`managed-stage-hazard`,pos:{x:885,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:4.5,amplitude:.62}},{name:`rope-7`,type:`managed-stage-hazard`,pos:{x:1040,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:5.4,amplitude:.62}},{name:`rope-8`,type:`managed-stage-hazard`,pos:{x:1195,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:6.3,amplitude:.62}},{name:`rope-9`,type:`managed-stage-hazard`,pos:{x:1350,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:7.2,amplitude:.62}},{name:`rope-10`,type:`managed-stage-hazard`,pos:{x:1505,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:8.1,amplitude:.62}},{name:`rope-11`,type:`managed-stage-hazard`,pos:{x:1660,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9,amplitude:.62}},{name:`rope-12`,type:`managed-stage-hazard`,pos:{x:1815,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9.9,amplitude:.62}},{name:`rope-13`,type:`managed-stage-hazard`,pos:{x:1970,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:10.8,amplitude:.62}},{name:`rope-14`,type:`managed-stage-hazard`,pos:{x:2125,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:11.700000000000001,amplitude:.62}},{name:`rope-15`,type:`managed-stage-hazard`,pos:{x:2280,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:12.6,amplitude:.62}},{name:`rope-16`,type:`managed-stage-hazard`,pos:{x:2435,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:13.5,amplitude:.62}},{name:`rope-17`,type:`managed-stage-hazard`,pos:{x:2590,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:14.4,amplitude:.62}},{name:`rope-18`,type:`managed-stage-hazard`,pos:{x:2745,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:15.3,amplitude:.62}},{name:`rope-19`,type:`managed-stage-hazard`,pos:{x:2900,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:16.2,amplitude:.62}},{name:`rope-20`,type:`managed-stage-hazard`,pos:{x:3055,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:17.1,amplitude:.62}}]},l7=class extends h5{constructor(e){super(e,{id:`stage5`,stageNum:5,bgmKey:`bgm_stage5`,title:`Stage 5: Trapeze — Press Space to swing rope-to-rope!`,grassY:172,groundY:204,playerH:24}),this.ropes=c7.elements.filter(e=>e.state.kind===`rope`).map(({pos:e,state:t})=>({anchorX:e.x,anchorY:e.y,len:t.length,swingT:t.phase,amp:t.amplitude,initialPhase:t.phase,initialAmplitude:t.amplitude,cooldown:0})),this.ropeIdx=0}setupAnimations(e){e.addClip({id:`run`,frames:[`trap_0`,`trap_1`,`trap_2`,`trap_1`],fps:6,loop:!0}),e.addClip({id:`jump`,frames:[`trap_3`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`trap_4`],fps:1,loop:!1})}onStageEnter(){this.ropeIdx=0,this.ropes.forEach(e=>{e.swingT=e.initialPhase,e.amp=e.initialAmplitude,e.cooldown=0})}onRespawn(){this.ropeIdx=0}onStageTick(e){for(let t=0;t<this.ropes.length;t++)this.ropes[t].swingT+=2.4*e,this.ropes[t].cooldown>0&&(this.ropes[t].cooldown=Math.max(0,this.ropes[t].cooldown-e))}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();if(this.ropeIdx>=0){let i=this.ropes[this.ropeIdx],a=Math.cos(i.swingT);r&&a>.15||n&&a<-.15?i.amp=Math.min(1.05,i.amp+.48*e):(n&&a>.15||r&&a<-.15)&&(i.amp=Math.max(.25,i.amp-.55*e));let o=Math.sin(i.swingT)*i.amp;t.x=i.anchorX+Math.sin(o)*i.len-12,t.y=i.anchorY+Math.cos(o)*i.len-12,this.jumpPressed()&&(i.cooldown=1,this.ropeIdx=-1,t.vx=Math.cos(i.swingT)*i.amp*2.4*i.len*.72,t.vy=-215-Math.abs(o)*50,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}}handleJumpUpdate(e,t){this.advanceJump(e,t);for(let e=0;e<this.ropes.length;e++){let n=this.ropes[e],r=Math.sin(n.swingT)*n.amp,i=n.anchorX+Math.sin(r)*n.len-12,a=n.anchorY+Math.cos(r)*n.len-12;if(n.cooldown<=0&&t.vy>-60&&o3(t.x,t.y,i,a,22,`strict`)){this.ropeIdx=e,t.vy=0,this.game.addScore(100),this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{}),this.fsm.setState(`run`);return}}if(t.x>=3132&&t.y>=this.groundY-24)t.y=this.groundY-24,t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){for(let e=180;e<o5;e+=310)if(t.x+20>e&&t.x+4<e+44&&t.y+24>=this.grassY+14&&t.y+24<=this.grassY+28){t.y=this.grassY+14-24,t.vy=-275,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{});return}}t.y>224&&this.fsm.setState(`hurt`)}}onDrawStageWorld(e){this.game.Viewport.drawRect(0,46,o5+180,4,`#94a3b8`);for(let t=180;t<o5;t+=310){e.fillStyle=`#dc2626`,e.fillRect(t,this.grassY+18,44,10),e.fillStyle=`#f8fafc`;for(let n=4;n<40;n+=10)e.beginPath(),e.moveTo(t+n,this.grassY+28),e.lineTo(t+n+4,this.grassY+19),e.lineTo(t+n+8,this.grassY+28),e.closePath(),e.fill();e.fillStyle=`#f8fafc`,e.fillRect(t-2,this.grassY+14,48,5),e.strokeStyle=`#991b1b`,e.lineWidth=1,e.strokeRect(t-2,this.grassY+14,48,5)}this.ropes.forEach(e=>{let t=Math.sin(e.swingT)*e.amp,n=e.anchorX+Math.sin(t)*e.len,r=e.anchorY+Math.cos(t)*e.len;this.game.Viewport.drawLine(e.anchorX,e.anchorY,n,r,`#fbbf24`,2),this.game.Viewport.drawRect(n-5,r-2,10,4,`#f8fafc`)})}onDrawPlayer(e,t){let n=Number((this.anim.CurrentFrame||`trap_0`).split(`_`)[1]??0);if(this.fsm.Current===`run`&&this.ropeIdx>=0){let e=Math.cos(this.ropes[this.ropeIdx].swingT);n=e>.25?2:e<-.25?0:1}t.Config.sprite=`trap_${n}`,t.onDraw(this.game)}},u7={schemaVersion:1,id:`managed-results`,referenceSize:{width:256,height:240},nodes:[{id:`name`,type:`text-input`,bounds:{x:52,y:138,width:152,height:22},command:`save-name`,maxLength:10},{id:`continue`,type:`button`,bounds:{x:47,y:168,width:162,height:20},text:`CONTINUE`,command:`continue`}]},d7={schemaVersion:1,id:`managed-stage-clear`,role:`sfx`,volume:.8,loop:!1},f7=e=>{let t=u7.nodes.find(t=>t.id===e);if(!t)throw Error(`Missing managed results node: ${e}`);return t},p7=class extends n5{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`gameover`}),this.game=t?e:null,this.timer=5,this.enteringName=!1,this.returning=!1,this.nameInput=new o6({id:`circus-name`,bounds:f7(`name`).bounds,maxLength:f7(`name`).maxLength,ariaLabel:`High score name`,onChange:e=>{this.nameInput.value=e.toUpperCase().replace(/[^A-Z0-9 _-]/g,``)},onSubmit:()=>this.submitName()}),this.continueButton=new r6({id:`circus-continue`,bounds:f7(`continue`).bounds,label:f7(`continue`).text,font:{family:`monospace`,size:`9px`,weight:`bold`},onClick:()=>this.leave()})}submitName(){this.enteringName&&!this.returning&&(this.enteringName=!1,this.returning=!0,this.game.saveTop10Entry(this.nameInput.value,this.game.store.get(`score`,0)),this.game.Scenes.switchTo(`title`,this.game,{type:`fade`,duration:.35}))}leave(){if(this.enteringName)return this.submitName();this.returning||(this.returning=!0,this.game.Scenes.switchTo(`title`,this.game,{type:`fade`,duration:.4}))}onEnter(e){e&&(this.game=e),this.game.Sounds.stopMusic(),this.game.resetControls();let t=!!this.game.store.get(`runWon`,!1)&&this.game.areAllStagesCompleted(),n=Math.floor(this.game.store.get(`score`,0));this.enteringName=this.game.qualifiesTop10(n),this.returning=!1,this.nameInput.value=``,this.timer=5,this.continueButton.label=this.enteringName?`SAVE SCORE`:f7(`continue`).text,this.game.UI.add(this.continueButton),t&&this.game.Sounds.play(`clear`,{bus:`sfx`,volume:d7.volume}).catch(()=>{}),this.enteringName?(this.game.onStatus?.(`NEW TOP 10 SCORE! Type up to 10 characters and press Enter, or press A / Cross to save.`),this.game.UI.add(this.nameInput),this.game.UI.setFocus(this.nameInput)):this.game.onStatus?.(t?`Congratulations! All 5 stages cleared! Did not make Top 10.`:`GAME OVER — Did not make Top 10.`)}onExit(){this.game.UI.remove(this.nameInput.id),this.game.UI.remove(this.continueButton.id)}onUpdate(e,t){if(!this.returning){if(this.game.Input.isActionJustPressed(`confirm`)||this.game.Input.isActionJustPressed(`menu`))return this.leave();this.enteringName||(this.timer-=t,(this.timer<=0||this.game.Input.isActionJustPressed(`jump`))&&this.leave())}}onDraw(){let e=this.game.Viewport,t=e.Canvas2DContext;e.clear(),this.game.drawHud();let n=(e,n,{size:r=`9px`,weight:i=`normal`,color:a=`#f8fafc`}={})=>{t.save(),t.font=`${i} ${r} monospace`,t.textAlign=`center`,t.textBaseline=`top`,t.fillStyle=a,t.fillText(e,128,n),t.restore()},r=!!this.game.store.get(`runWon`,!1)&&this.game.areAllStagesCompleted(),i=Math.floor(this.game.store.get(`score`,0));e.drawRect(18,68,220,128,`#000000`,r?`#fbbf24`:`#ef4444`,2),n(r?`CONGRATULATIONS!`:`GAME OVER`,76,{size:`13px`,weight:`bold`,color:r?`#fde047`:`#f87171`}),r&&n(`ALL 5 STAGES CLEAR!`,92,{size:`9px`,weight:`bold`,color:`#38bdf8`}),n(`SCORE: ${i}`,r?105:102,{size:`11px`,color:`#f8fafc`}),this.enteringName?n(`TOP 10! ENTER NAME (10 MAX):`,124,{size:`9px`,weight:`bold`,color:`#38bdf8`}):(n(`SADLY YOU DID NOT MAKE`,128,{size:`10px`,color:`#cbd5e1`}),n(`THE TOP 10. TRY AGAIN!`,144,{size:`10px`,color:`#fb7185`})),this.game.UI.draw(e)}},m7={version:1,id:`managed-stage-preview`,depthSort:!1,elements:[{name:`managed-stage-hazard`,type:`managed-stage-hazard`,pos:{x:128,y:160},size:{width:32,height:48,scale:1},zIndex:0,state:{}}]},h7=(e,t,n)=>new g7(e,t,n),g7=class extends p3{onUpdate(){}onDraw(e){let t=this.Config.pos??{x:0,y:0},n=this.Config.size??{width:32,height:32,scale:1};e.Viewport.drawRect(t.x,t.y,n.width,n.height,`#00d4ff`)}},_7={schemaVersion:1,id:`performer-managed`,image:{width:512,height:160},renderScale:.25,frames:[{id:`pose-0`,rect:{x:0,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]},{id:`pose-1`,rect:{x:128,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`hit`,role:`hit`,x:88,y:54,width:52,height:42}]},{id:`pose-2`,rect:{x:256,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`landing-trigger`,role:`trigger`,x:76,y:112,width:40,height:30}]},{id:`pose-3`,rect:{x:384,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]}]},e9={schemaVersion:1,id:`crowd-managed`,image:{width:1024,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]},{id:`frame-1`,rect:{x:512,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]}]},t9={schemaVersion:1,id:`walker-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},n9={schemaVersion:1,id:`ball-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},r9={schemaVersion:1,id:`horse-managed`,image:{width:768,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-1`,rect:{x:192,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-2`,rect:{x:384,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-3`,rect:{x:576,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]}]},i9={schemaVersion:1,id:`monkey-managed`,image:{width:288,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},a9={schemaVersion:1,id:`trapeze-managed`,image:{width:480,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-4`,rect:{x:384,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},o9=new URL(`clear-BWUMHnfJ.wav`,import.meta.url).href,s9=new WeakSet,c9=new WeakMap,l9=new WeakMap;function u9(e){let t=new t5,n=h7;t.register(`managed-stage-hazard`,n);let r=[];if(e.Scenes.has(`title`)){if(!s9.has(e.Scenes.get(`title`)))throw Error(`Conflicting scene registration: title`)}else{let t=new l5(e.Logger);if(t.Id!==`title`)throw Error(`Scene ID mismatch for title: `+t.Id);r.push(t)}if(e.Scenes.has(`stage-select`)){if(!s9.has(e.Scenes.get(`stage-select`)))throw Error(`Conflicting scene registration: stage-select`)}else{let t=new p5(e.Logger);if(t.Id!==`stage-select`)throw Error(`Scene ID mismatch for stage-select: `+t.Id);r.push(t)}if(e.Scenes.has(`stage1`)){if(!s9.has(e.Scenes.get(`stage1`)))throw Error(`Conflicting scene registration: stage1`)}else{let n=new _5(e.Logger);if(n.Id!==`stage1`)throw Error(`Scene ID mismatch for stage1: `+n.Id);i5.populate(n,g5,t),r.push(n)}if(e.Scenes.has(`stage2`)){if(!s9.has(e.Scenes.get(`stage2`)))throw Error(`Conflicting scene registration: stage2`)}else{let n=new n7(e.Logger);if(n.Id!==`stage2`)throw Error(`Scene ID mismatch for stage2: `+n.Id);i5.populate(n,e7,t),r.push(n)}if(e.Scenes.has(`stage3`)){if(!s9.has(e.Scenes.get(`stage3`)))throw Error(`Conflicting scene registration: stage3`)}else{let n=new a7(e.Logger);if(n.Id!==`stage3`)throw Error(`Scene ID mismatch for stage3: `+n.Id);i5.populate(n,r7,t),r.push(n)}if(e.Scenes.has(`stage4`)){if(!s9.has(e.Scenes.get(`stage4`)))throw Error(`Conflicting scene registration: stage4`)}else{let n=new s7(e.Logger);if(n.Id!==`stage4`)throw Error(`Scene ID mismatch for stage4: `+n.Id);i5.populate(n,o7,t),r.push(n)}if(e.Scenes.has(`stage5`)){if(!s9.has(e.Scenes.get(`stage5`)))throw Error(`Conflicting scene registration: stage5`)}else{let n=new l7(e.Logger);if(n.Id!==`stage5`)throw Error(`Scene ID mismatch for stage5: `+n.Id);i5.populate(n,c7,t),r.push(n)}if(e.Scenes.has(`gameover`)){if(!s9.has(e.Scenes.get(`gameover`)))throw Error(`Conflicting scene registration: gameover`)}else{let t=new p7(e.Logger);if(t.Id!==`gameover`)throw Error(`Scene ID mismatch for gameover: `+t.Id);r.push(t)}if(e.Scenes.has(`managed-stage-preview`)){if(!s9.has(e.Scenes.get(`managed-stage-preview`)))throw Error(`Conflicting scene registration: managed-stage-preview`)}else{let n=new n5(e.Logger,{id:`managed-stage-preview`});if(n.Id!==`managed-stage-preview`)throw Error(`Scene ID mismatch for managed-stage-preview: `+n.Id);i5.populate(n,m7,t),r.push(n)}let i=c9.get(e)??{sources:new Map,sprites:new Map};if(e.Sprites.hasSource(`logo-managed`)&&i.sources.get(`logo-managed`)!==e.Sprites.sources[`logo-managed`])throw Error(`Conflicting sprite source: logo-managed`);for(let t of s5.frames){let n=`logo-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`performer-managed`)&&i.sources.get(`performer-managed`)!==e.Sprites.sources[`performer-managed`])throw Error(`Conflicting sprite source: performer-managed`);for(let t of _7.frames){let n=`performer-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`crowd-managed`)&&i.sources.get(`crowd-managed`)!==e.Sprites.sources[`crowd-managed`])throw Error(`Conflicting sprite source: crowd-managed`);for(let t of e9.frames){let n=`crowd-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`walker-managed`)&&i.sources.get(`walker-managed`)!==e.Sprites.sources[`walker-managed`])throw Error(`Conflicting sprite source: walker-managed`);for(let t of t9.frames){let n=`walker-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`ball-managed`)&&i.sources.get(`ball-managed`)!==e.Sprites.sources[`ball-managed`])throw Error(`Conflicting sprite source: ball-managed`);for(let t of n9.frames){let n=`ball-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`horse-managed`)&&i.sources.get(`horse-managed`)!==e.Sprites.sources[`horse-managed`])throw Error(`Conflicting sprite source: horse-managed`);for(let t of r9.frames){let n=`horse-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`monkey-managed`)&&i.sources.get(`monkey-managed`)!==e.Sprites.sources[`monkey-managed`])throw Error(`Conflicting sprite source: monkey-managed`);for(let t of i9.frames){let n=`monkey-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`trapeze-managed`)&&i.sources.get(`trapeze-managed`)!==e.Sprites.sources[`trapeze-managed`])throw Error(`Conflicting sprite source: trapeze-managed`);for(let t of a9.frames){let n=`trapeze-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}let a=[],o=[],s=l9.get(e)??new Map;if(e.Sounds.getSourceRegistration(`managed-stage-clear`)&&s.get(`managed-stage-clear`)!==e.Sounds.getSourceRegistration(`managed-stage-clear`))throw Error(`Conflicting sound source: managed-stage-clear`);let c=[],l=[];try{if(e.managedLaunch||e.Sounds.getSourceRegistration(`managed-stage-clear`)||(e.Sounds.addSource(`managed-stage-clear`,o9),c.push(`managed-stage-clear`)),!e.managedLaunch){e.Sprites.hasSource(`logo-managed`)||(e.Sprites.addSource(`logo-managed`,new URL(new URL(`logo-Nvghn4I7.png`,import.meta.url).href,``+import.meta.url).href),a.push(`logo-managed`));for(let t of s5.frames){let n=`logo-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`logo-managed`,{source:`logo-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*s5.renderScale,y:-t.pivot.y*s5.renderScale},scale:s5.renderScale}),o.push(n))}e.Sprites.hasSource(`performer-managed`)||(e.Sprites.addSource(`performer-managed`,new URL(new URL(`performer-C8j7w3-X.png`,import.meta.url).href,``+import.meta.url).href),a.push(`performer-managed`));for(let t of _7.frames){let n=`performer-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`performer-managed`,{source:`performer-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*_7.renderScale,y:-t.pivot.y*_7.renderScale},scale:_7.renderScale}),o.push(n))}e.Sprites.hasSource(`crowd-managed`)||(e.Sprites.addSource(`crowd-managed`,new URL(new URL(`crowd-CFsCyReb.png`,import.meta.url).href,``+import.meta.url).href),a.push(`crowd-managed`));for(let t of e9.frames){let n=`crowd-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`crowd-managed`,{source:`crowd-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*e9.renderScale,y:-t.pivot.y*e9.renderScale},scale:e9.renderScale}),o.push(n))}e.Sprites.hasSource(`walker-managed`)||(e.Sprites.addSource(`walker-managed`,new URL(new URL(`walker-qcX-372Q.png`,import.meta.url).href,``+import.meta.url).href),a.push(`walker-managed`));for(let t of t9.frames){let n=`walker-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`walker-managed`,{source:`walker-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*t9.renderScale,y:-t.pivot.y*t9.renderScale},scale:t9.renderScale}),o.push(n))}e.Sprites.hasSource(`ball-managed`)||(e.Sprites.addSource(`ball-managed`,new URL(new URL(`ball-CqgbrvyE.png`,import.meta.url).href,``+import.meta.url).href),a.push(`ball-managed`));for(let t of n9.frames){let n=`ball-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`ball-managed`,{source:`ball-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*n9.renderScale,y:-t.pivot.y*n9.renderScale},scale:n9.renderScale}),o.push(n))}e.Sprites.hasSource(`horse-managed`)||(e.Sprites.addSource(`horse-managed`,new URL(new URL(`horse-DM72r4Zh.png`,import.meta.url).href,``+import.meta.url).href),a.push(`horse-managed`));for(let t of r9.frames){let n=`horse-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`horse-managed`,{source:`horse-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*r9.renderScale,y:-t.pivot.y*r9.renderScale},scale:r9.renderScale}),o.push(n))}e.Sprites.hasSource(`monkey-managed`)||(e.Sprites.addSource(`monkey-managed`,new URL(new URL(`monkey-B5iBumEV.png`,import.meta.url).href,``+import.meta.url).href),a.push(`monkey-managed`));for(let t of i9.frames){let n=`monkey-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`monkey-managed`,{source:`monkey-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*i9.renderScale,y:-t.pivot.y*i9.renderScale},scale:i9.renderScale}),o.push(n))}e.Sprites.hasSource(`trapeze-managed`)||(e.Sprites.addSource(`trapeze-managed`,new URL(new URL(`trapeze-Bt7og9lY.png`,import.meta.url).href,``+import.meta.url).href),a.push(`trapeze-managed`));for(let t of a9.frames){let n=`trapeze-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`trapeze-managed`,{source:`trapeze-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*a9.renderScale,y:-t.pivot.y*a9.renderScale},scale:a9.renderScale}),o.push(n))}}for(let t of r)e.Scenes.add(t),l.push(t)}catch(t){for(let t of l.reverse())e.Scenes.remove(t.Id);for(let t of o.reverse())e.Sprites.removeSprite(t);for(let t of a.reverse())e.Sprites.unload(t);for(let t of c.reverse())e.Sounds.unload(t);throw t}for(let e of l)s9.add(e);i.sources.set(`logo-managed`,e.Sprites.sources[`logo-managed`]);for(let t of s5.frames){let n=`logo-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`performer-managed`,e.Sprites.sources[`performer-managed`]);for(let t of _7.frames){let n=`performer-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`crowd-managed`,e.Sprites.sources[`crowd-managed`]);for(let t of e9.frames){let n=`crowd-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`walker-managed`,e.Sprites.sources[`walker-managed`]);for(let t of t9.frames){let n=`walker-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`ball-managed`,e.Sprites.sources[`ball-managed`]);for(let t of n9.frames){let n=`ball-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`horse-managed`,e.Sprites.sources[`horse-managed`]);for(let t of r9.frames){let n=`horse-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`monkey-managed`,e.Sprites.sources[`monkey-managed`]);for(let t of i9.frames){let n=`monkey-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`trapeze-managed`,e.Sprites.sources[`trapeze-managed`]);for(let t of a9.frames){let n=`trapeze-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}c9.set(e,i),s.set(`managed-stage-clear`,e.Sounds.getSourceRegistration(`managed-stage-clear`)),l9.set(e,s)}var d9=class extends ex{constructor(e){super({name:`CircusMaverick`,viewport:{renderer:`three`,width:256,height:240,dpr:4,fps:60,bgColor:`#090d16`,showFocusIndicator:!1}}),this.onStatus=e,this.saves=new hx(`maverick_circus`,1);let t=this.getTop10(),n=Math.max(this.saves.load(`hiscore`)?.data?.hiScore??0,t[0]?.score??0);this.store=new sx({score:0,hiScore:n,lives:3,stage:1,bonus:5e3,muted:!1,completedStages:[!1,!1,!1,!1,!1],runWon:!1}),this.assetsReady=!1,this.loading=null,this.bonusBar=new i6({id:`bonus-bar`,bounds:{x:43,y:24.5,width:90,height:5},value:1,trackColor:`#1e293b`,fillColor:`#fbbf24`,borderColor:`#ec4899`})}getTop10(){let e=this.saves.load(`top10`)?.data?.entries;return Array.isArray(e)?e.filter(e=>e&&typeof e.name==`string`&&typeof e.score==`number`).sort((e,t)=>t.score-e.score).slice(0,10):[]}qualifiesTop10(e){if(e<=0)return!1;let t=this.getTop10();return t.length<10||e>t[t.length-1].score}saveTop10Entry(e,t){let n=(e||``).trim().toUpperCase().slice(0,10)||`PLAYER`,r=[...this.getTop10(),{name:n,score:t}].sort((e,t)=>t.score-e.score).slice(0,10);return this.saves.save(`top10`,{entries:r}),r[0]&&r[0].score>this.store.get(`hiScore`,0)&&(this.store.set(`hiScore`,r[0].score),this.saves.save(`hiscore`,{hiScore:r[0].score})),r}registerScenes(){u9(this)}manifest(){return a5()}onPreload(e){e.manifest(this.manifest());for(let t of Object.keys(this.Sprites.sources))e.task(`sheet:`+t,()=>this.Sprites.preload(t));e.task(`cue:managed-stage-clear`,()=>this.Sounds.preload(`managed-stage-clear`))}launchCircus(e,t){this.managedBoot=!0,this.registerScenes(),this.mount(e,{deferStart:!0,shell:{title:`Circus Charlie`,filter:`pixelated`,brightness:100,storageKey:`circus`}});let n=this.launch(`title`),r=this.Assets.subscribe(e=>{e.phase===`active`&&(r(),this.onStatus?.(`Title screen ready — press A / Cross, Space or click to play!`),t?.(this.Viewport.Canvas))});return n}initialize(){return this.loading||=(this.onStatus?.(`Loading sprites and 8-bit audio...`),mx.load(this.manifest(),this.Sprites,this.Sounds).then(()=>{this.registerSprites(),this.assetsReady=!0}).catch(e=>{throw this.onStatus?.(`Could not load Circus assets: ${e.message||e}`),e})),this.loading}onReady(){if(this.managedBoot&&!this.assetsReady&&(this.registerSprites(),this.assetsReady=!0),!this.assetsReady)throw Error(`Call and await initialize() before mounting Circus.`);this.Input.bindAction(`left`,[`ArrowLeft`,`a`,`A`,{gamepadButton:14}]),this.Input.bindAction(`right`,[`ArrowRight`,`d`,`D`,{gamepadButton:15}]),this.Input.bindAction(`jump`,[` `,`ArrowUp`,`w`,`W`,`z`,`Z`]),this.Input.bindAction(`confirm`,[{gamepadButton:0}]),this.Input.bindAction(`menu`,[`p`,`P`,{gamepadButton:9}]),this.Input.bindAction(`restart`,[{gamepadButton:8}]),this.Input.bindAction(`previous`,[{gamepadButton:12}]),this.Input.bindAction(`next`,[{gamepadButton:13}]),this.managedBoot||(this.registerScenes(),this.Scenes.switchTo(`title`,this)),this.managedBoot||this.onStatus?.(`Title screen ready — press A / Cross, Space or click to play!`)}resetControls(){this.Input.setSuppressed(!0),this.Input.setSuppressed(!1)}onDisengaged(){this.UI.clear()}onKeyDown(e){let t=this.Scenes.Current;t?.Id===`stage-select`&&typeof t.handleKeyDown==`function`&&t.handleKeyDown(e.key)||e.key!==`m`&&e.key!==`M`||t?.Id===`gameover`&&t.enteringName||this.toggleMute()}registerSprites(){let e=(e,t,n)=>{e.frames.forEach((r,i)=>this.Sprites.addSprite(`${n}_${i}`,t,{source:t,spriteCoordinates:r.rect,renderOffset:{x:-r.pivot.x*e.renderScale,y:-r.pivot.y*e.renderScale},scale:e.renderScale}))};e(e9,`crowd`,`crowd`),e(_7,`performer`,`perf`),e(t9,`walker`,`walk`),e(n9,`ball`,`ball`),e(r9,`horse`,`horse`),e(i9,`monkey`,`monkey`),e(a9,`trapeze`,`trap`)}addScore(e){let t=this.store.increment(`score`,e);t>this.store.get(`hiScore`,0)&&(this.store.set(`hiScore`,t),this.saves.save(`hiscore`,{hiScore:t}))}toggleMute(){let e=!this.store.get(`muted`,!1);return this.store.set(`muted`,e),this.Sounds.setBusMuted(`master`,e),e}resetRunState(){this.store.set(`score`,0),this.store.set(`lives`,3),this.store.set(`stage`,1),this.store.set(`bonus`,5e3),this.store.set(`completedStages`,[!1,!1,!1,!1,!1]),this.store.set(`runWon`,!1)}isStageCompleted(e){return!!this.store.get(`completedStages`,[])[e-1]}areAllStagesCompleted(){let e=this.store.get(`completedStages`,[]);return[0,1,2,3,4].every(t=>!!e[t])}completeStage(e){if(e<1||e>5||this.isStageCompleted(e))return!1;let t=[...this.store.get(`completedStages`,[!1,!1,!1,!1,!1])];return t[e-1]=!0,this.store.set(`completedStages`,t),this.areAllStagesCompleted()&&this.store.set(`runWon`,!0),!0}async startStage(e=1,t=!1){if(this.isStageCompleted(e))return!1;t&&this.resetRunState(),this.store.set(`stage`,e),this.store.set(`bonus`,5e3),this.resetControls();let n=e===2||e===3?`bgm_stage2`:e===5?`bgm_stage5`:`bgm`;return this.Sounds.playMusic(n,{volume:.45}).catch(()=>{}),this.Scenes.switchTo(`stage${e}`,this,{type:`fade`,duration:.35}),!0}restartRun(){this.resetRunState(),this.resetControls(),this.Scenes.switchTo(`stage-select`,this,{type:`fade`,duration:.35})}drawHud(){let e=this.Viewport.Canvas2DContext;e.save();let t=e.createLinearGradient(0,0,0,38);t.addColorStop(0,`#0f172a`),t.addColorStop(1,`#020617`),e.fillStyle=t,e.fillRect(0,0,256,38),e.fillStyle=`#f59e0b`,e.fillRect(0,36,256,1.5),e.fillStyle=`rgba(251, 191, 36, 0.2)`,e.fillRect(0,34,256,2);let n=(t,n,r,i,a)=>{e.fillStyle=`rgba(15, 23, 42, 0.9)`,e.beginPath(),e.roundRect(t,n,r,i,4),e.fill(),e.strokeStyle=a,e.lineWidth=1,e.stroke()},r=e=>String(Math.floor(e)).padStart(6,`0`),i=r(this.store.get(`score`,0)),a=r(this.store.get(`hiScore`,0)),o=String(this.store.get(`stage`,1)).padStart(2,`0`),s=Math.max(0,Math.floor(this.store.get(`bonus`,0))),c=String(s).padStart(4,`0`),l=Math.max(0,this.store.get(`lives`,0));n(6,4,82,15,`rgba(56, 189, 248, 0.45)`),n(92,4,82,15,`rgba(251, 191, 36, 0.45)`),n(178,4,72,15,`rgba(244, 114, 182, 0.45)`),e.textBaseline=`middle`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#38bdf8`,e.fillText(`SCR`,10,11.5),e.fillStyle=`#fbbf24`,e.fillText(`HI`,97,11.5),e.fillStyle=`#f472b6`,e.fillText(`STG`,183,11.5),e.font=`bold 9px monospace`,e.textAlign=`right`,e.fillStyle=`#f8fafc`,e.fillText(i,84,12),e.fillStyle=`#fde047`,e.fillText(a,170,12),e.fillStyle=`#f8fafc`,e.fillText(o,245,12),n(6,21,168,12,`rgba(236, 72, 153, 0.35)`),e.textAlign=`left`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#f472b6`,e.fillText(`BONUS`,11,27.5),this.bonusBar.Value=s/5e3,this.bonusBar.draw(this.Viewport),e.textAlign=`right`,e.font=`bold 8px monospace`,e.fillStyle=`#fbcfe8`,e.fillText(c,169,27.5),n(178,21,72,12,`rgba(251, 113, 133, 0.45)`);let u=(t,n)=>{e.fillStyle=`#f43f5e`,e.fillRect(t+1,n,2,1),e.fillRect(t+4,n,2,1),e.fillRect(t,n+1,7,2),e.fillRect(t+1,n+3,5,1),e.fillRect(t+2,n+4,3,1),e.fillRect(t+3,n+5,1,1),e.fillStyle=`#ffe4e6`,e.fillRect(t+1,n+1,1,1)},d=Math.min(l,5);for(let e=0;e<d;e++)u(184+e*10,24);l>5?(e.textAlign=`right`,e.font=`bold 8px monospace`,e.fillStyle=`#fda4af`,e.fillText(`+${l-5}`,246,27.5)):l===0&&(e.textAlign=`center`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#94a3b8`,e.fillText(`LAST`,214,27.5)),e.restore()}};export{d9 as t};