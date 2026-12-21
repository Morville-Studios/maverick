const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./GLTFLoader-DrwATcFN.js","./three.core-CBczL7Uz.js","./SkeletonUtils-1j5eGMxE.js"])))=>i.map(i=>d[i]);
import{$ as e,$n as t,A as n,An as r,At as i,B as a,C as o,Ct as s,D as c,E as l,En as u,Fn as d,G as f,Gn as p,Jn as m,L as h,Ln as g,Mn as _,N as v,Nn as y,Nt as b,On as x,P as S,Pn as C,Pt as w,Q as T,Qn as E,S as D,Sn as O,St as k,T as A,Tn as j,Un as M,V as N,Wn as P,X as ee,Xn as F,Y as I,Yn as te,Z as ne,Zn as re,_ as L,_t as ie,a as ae,ar as oe,b as R,bn as se,bt as ce,c as le,ct as z,dt as ue,er as de,et as fe,f as pe,g as me,gn as he,gt as ge,h as _e,ht as B,i as et,ir as tt,j as nt,k as rt,l as V,lt as H,m as U,mt as it,n as W,nr as G,o as at,ot as K,p as ot,pn as st,pt as ct,q as lt,qn as ut,rr as dt,rt as ft,st as pt,tr as mt,u as ht,ut as gt,v as _t,w as en,wn as tn,x as nn,xn as rn,xt as an,y as on,yn as sn,zn as cn}from"./three.core-CBczL7Uz.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function ln(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function un(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var q={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},J={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new K},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new K}},envmap:{envMap:{value:null},envMapRotation:{value:new K},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new K}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new K}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new K},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new K},normalScale:{value:new M(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new K},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new K}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new K}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new K}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0},uvTransform:{value:new K}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new M(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new K},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0}}},dn={basic:{uniforms:dt([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:q.meshbasic_vert,fragmentShader:q.meshbasic_frag},lambert:{uniforms:dt([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new U(0)}}]),vertexShader:q.meshlambert_vert,fragmentShader:q.meshlambert_frag},phong:{uniforms:dt([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30}}]),vertexShader:q.meshphong_vert,fragmentShader:q.meshphong_frag},standard:{uniforms:dt([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag},toon:{uniforms:dt([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new U(0)}}]),vertexShader:q.meshtoon_vert,fragmentShader:q.meshtoon_frag},matcap:{uniforms:dt([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:q.meshmatcap_vert,fragmentShader:q.meshmatcap_frag},points:{uniforms:dt([J.points,J.fog]),vertexShader:q.points_vert,fragmentShader:q.points_frag},dashed:{uniforms:dt([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:q.linedashed_vert,fragmentShader:q.linedashed_frag},depth:{uniforms:dt([J.common,J.displacementmap]),vertexShader:q.depth_vert,fragmentShader:q.depth_frag},normal:{uniforms:dt([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:q.meshnormal_vert,fragmentShader:q.meshnormal_frag},sprite:{uniforms:dt([J.sprite,J.fog]),vertexShader:q.sprite_vert,fragmentShader:q.sprite_frag},background:{uniforms:{uvTransform:{value:new K},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:q.background_vert,fragmentShader:q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new K}},vertexShader:q.backgroundCube_vert,fragmentShader:q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:q.cube_vert,fragmentShader:q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:q.equirect_vert,fragmentShader:q.equirect_frag},distanceRGBA:{uniforms:dt([J.common,J.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:q.distanceRGBA_vert,fragmentShader:q.distanceRGBA_frag},shadow:{uniforms:dt([J.lights,J.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:q.shadow_vert,fragmentShader:q.shadow_frag}};dn.physical={uniforms:dt([dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new K},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new K},clearcoatNormalScale:{value:new M(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new K},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new K},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new K},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new K},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new K},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new K},transmissionSamplerSize:{value:new M},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new K},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new K},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new K},anisotropyVector:{value:new M},anisotropyMap:{value:null},anisotropyMapTransform:{value:new K}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag};var fn={r:0,b:0,g:0},pn=new A,mn=new pt;function hn(e,t,n,r,i,a,o){let c=new U(0),l=a===!0?0:1,u,d,f=null,p=0,m=null;function h(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function g(t,n){t.getRGB(fn,G(e)),r.buffers.color.setClear(fn.r,fn.g,fn.b,n,o)}return{getClearColor:function(){return c},setClearColor:function(e,t=1){c.set(e),l=t,g(c,l)},getClearAlpha:function(){return l},setClearAlpha:function(e){l=e,g(c,l)},render:function(t){let n=!1,i=h(t);i===null?g(c,l):i&&i.isColor&&(g(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=h(n);r&&(r.isCubeTexture||r.mapping===306)?(d===void 0&&(d=new z(new le(1,1,1),new O({name:`BackgroundCubeMaterial`,uniforms:E(dn.backgroundCube.uniforms),vertexShader:dn.backgroundCube.vertexShader,fragmentShader:dn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute(`normal`),d.geometry.deleteAttribute(`uv`),d.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(d)),pn.copy(n.backgroundRotation),pn.x*=-1,pn.y*=-1,pn.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(pn.y*=-1,pn.z*=-1),d.material.uniforms.envMap.value=r,d.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(mn.makeRotationFromEuler(pn)),d.material.toneMapped=_e.getTransfer(r.colorSpace)!==se,(f!==r||p!==r.version||m!==e.toneMapping)&&(d.material.needsUpdate=!0,f=r,p=r.version,m=e.toneMapping),d.layers.enableAll(),t.unshift(d,d.geometry,d.material,0,0,null)):r&&r.isTexture&&(u===void 0&&(u=new z(new s(2,2),new O({name:`BackgroundMaterial`,uniforms:E(dn.background.uniforms),vertexShader:dn.background.vertexShader,fragmentShader:dn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(u)),u.material.uniforms.t2D.value=r,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.toneMapped=_e.getTransfer(r.colorSpace)!==se,r.matrixAutoUpdate===!0&&r.updateMatrix(),u.material.uniforms.uvTransform.value.copy(r.matrix),(f!==r||p!==r.version||m!==e.toneMapping)&&(u.material.needsUpdate=!0,f=r,p=r.version,m=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null))},dispose:function(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0)}}}function gn(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function _n(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function er(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function tr(e){let t=this,n=null,r=0,i=!1,a=!1,o=new k,s=new K,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function nr(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new m(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var rr=4,ir=[.125,.215,.35,.446,.526,.582],ar=20,or=new ce,sr=new U,cr=null,lr=0,ur=0,dr=!1,fr=(1+Math.sqrt(5))/2,pr=1/fr,mr=[new P(-fr,pr,0),new P(fr,pr,0),new P(-pr,0,fr),new P(pr,0,fr),new P(0,fr,-pr),new P(0,fr,pr),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)],hr=new P,gr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=hr}=i;cr=this._renderer.getRenderTarget(),lr=this._renderer.getActiveCubeFace(),ur=this._renderer.getActiveMipmapLevel(),dr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ii(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ri(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(cr,lr,ur),this._renderer.xr.enabled=dr,e.scissorTest=!1,ti(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),cr=this._renderer.getRenderTarget(),lr=this._renderer.getActiveCubeFace(),ur=this._renderer.getActiveMipmapLevel(),dr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),n=4*this._cubeSize,r={magFilter:ee,minFilter:ee,generateMipmaps:!1,type:S,format:w,colorSpace:e,depthBuffer:!1},i=ei(t,n,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==n){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ei(t,n,r);let{_lodMax:e}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=_r(e)),this._blurMaterial=ni(e,t,n)}return i}_compileMaterial(e){let t=new z(this._lodPlanes[0],e);this._renderer.compile(t,or)}_sceneToCubeUV(e,t,n,r,i){let a=new an(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(sr),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null));let d=new H({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),f=new z(new le,d),p=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,p=!0):(d.color.copy(sr),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;ti(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(f,a),c.render(e,a)}f.geometry.dispose(),f.material.dispose(),c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=ii()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ri());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new z(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;ti(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,or)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=mr[(r-t-1)%mr.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new z(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):ar;m>ar&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ar}`);let h=[],g=0;for(let e=0;e<ar;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];ti(t,3*v*(r>_-rr?r-_+rr:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,or)}};function _r(e){let t=[],n=[],r=[],i=e,a=e-rr+1+ir.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-rr?s=ir[o-e+rr-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new ht;h.setAttribute(`position`,new V(f,3)),h.setAttribute(`uv`,new V(p,2)),h.setAttribute(`faceIndex`,new V(m,1)),t.push(h),i>rr&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function ei(e,t,n){let r=new te(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function ti(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function ni(e,t,n){let r=new Float32Array(ar),i=new P(0,1,0);return new O({name:`SphericalGaussianBlur`,defines:{n:ar,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ai(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ri(){return new O({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:ai(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function ii(){return new O({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ai(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ai(){return`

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
	`}function oi(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new gr(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new gr(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function si(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&oe(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function ci(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(re(n)?y:_)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function li(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function ui(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function di(e,t,n){let r=new WeakMap,i=new p;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new _t(h,p,m,u);g.type=rt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new M(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function fi(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var pi=new r,mi=new D(1,1),hi=new _t,gi=new L,_i=new me,ea=[],ta=[],na=new Float32Array(16),ra=new Float32Array(9),ia=new Float32Array(4);function aa(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ea[i];if(a===void 0&&(a=new Float32Array(i),ea[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function oa(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function sa(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ca(e,t){let n=ta[t];n===void 0&&(n=new Int32Array(t),ta[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function la(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function ua(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oa(n,t))return;e.uniform2fv(this.addr,t),sa(n,t)}}function da(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(oa(n,t))return;e.uniform3fv(this.addr,t),sa(n,t)}}function fa(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oa(n,t))return;e.uniform4fv(this.addr,t),sa(n,t)}}function pa(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oa(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),sa(n,t)}else{if(oa(n,r))return;ia.set(r),e.uniformMatrix2fv(this.addr,!1,ia),sa(n,r)}}function ma(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oa(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),sa(n,t)}else{if(oa(n,r))return;ra.set(r),e.uniformMatrix3fv(this.addr,!1,ra),sa(n,r)}}function ha(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oa(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),sa(n,t)}else{if(oa(n,r))return;na.set(r),e.uniformMatrix4fv(this.addr,!1,na),sa(n,r)}}function ga(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function _a(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oa(n,t))return;e.uniform2iv(this.addr,t),sa(n,t)}}function eo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oa(n,t))return;e.uniform3iv(this.addr,t),sa(n,t)}}function to(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oa(n,t))return;e.uniform4iv(this.addr,t),sa(n,t)}}function no(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ro(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oa(n,t))return;e.uniform2uiv(this.addr,t),sa(n,t)}}function io(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oa(n,t))return;e.uniform3uiv(this.addr,t),sa(n,t)}}function ao(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oa(n,t))return;e.uniform4uiv(this.addr,t),sa(n,t)}}function oo(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(mi.compareFunction=515,a=mi):a=pi,n.setTexture2D(t||a,i)}function so(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||gi,i)}function co(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||_i,i)}function lo(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||hi,i)}function uo(e){switch(e){case 5126:return la;case 35664:return ua;case 35665:return da;case 35666:return fa;case 35674:return pa;case 35675:return ma;case 35676:return ha;case 5124:case 35670:return ga;case 35667:case 35671:return _a;case 35668:case 35672:return eo;case 35669:case 35673:return to;case 5125:return no;case 36294:return ro;case 36295:return io;case 36296:return ao;case 35678:case 36198:case 36298:case 36306:case 35682:return oo;case 35679:case 36299:case 36307:return so;case 35680:case 36300:case 36308:case 36293:return co;case 36289:case 36303:case 36311:case 36292:return lo}}function fo(e,t){e.uniform1fv(this.addr,t)}function po(e,t){let n=aa(t,this.size,2);e.uniform2fv(this.addr,n)}function mo(e,t){let n=aa(t,this.size,3);e.uniform3fv(this.addr,n)}function ho(e,t){let n=aa(t,this.size,4);e.uniform4fv(this.addr,n)}function go(e,t){let n=aa(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function _o(e,t){let n=aa(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function es(e,t){let n=aa(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function ts(e,t){e.uniform1iv(this.addr,t)}function ns(e,t){e.uniform2iv(this.addr,t)}function rs(e,t){e.uniform3iv(this.addr,t)}function is(e,t){e.uniform4iv(this.addr,t)}function as(e,t){e.uniform1uiv(this.addr,t)}function os(e,t){e.uniform2uiv(this.addr,t)}function ss(e,t){e.uniform3uiv(this.addr,t)}function cs(e,t){e.uniform4uiv(this.addr,t)}function ls(e,t,n){let r=this.cache,i=t.length,a=ca(n,i);oa(r,a)||(e.uniform1iv(this.addr,a),sa(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||pi,a[e])}function us(e,t,n){let r=this.cache,i=t.length,a=ca(n,i);oa(r,a)||(e.uniform1iv(this.addr,a),sa(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||gi,a[e])}function ds(e,t,n){let r=this.cache,i=t.length,a=ca(n,i);oa(r,a)||(e.uniform1iv(this.addr,a),sa(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||_i,a[e])}function fs(e,t,n){let r=this.cache,i=t.length,a=ca(n,i);oa(r,a)||(e.uniform1iv(this.addr,a),sa(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||hi,a[e])}function ps(e){switch(e){case 5126:return fo;case 35664:return po;case 35665:return mo;case 35666:return ho;case 35674:return go;case 35675:return _o;case 35676:return es;case 5124:case 35670:return ts;case 35667:case 35671:return ns;case 35668:case 35672:return rs;case 35669:case 35673:return is;case 5125:return as;case 36294:return os;case 36295:return ss;case 36296:return cs;case 35678:case 36198:case 36298:case 36306:case 35682:return ls;case 35679:case 36299:case 36307:return us;case 35680:case 36300:case 36308:case 36293:return ds;case 36289:case 36303:case 36311:case 36292:return fs}}var ms=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=uo(t.type)}},hs=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ps(t.type)}},gs=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},_s=/(\w+)(\])?(\[|\.)?/g;function ec(e,t){e.seq.push(t),e.map[t.id]=t}function tc(e,t,n){let r=e.name,i=r.length;for(_s.lastIndex=0;;){let a=_s.exec(r),o=_s.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ec(n,l===void 0?new ms(s,e,t):new hs(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new gs(s),ec(n,e)),n=e}}}var nc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);tc(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function rc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ic=37297,ac=0;function oc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var sc=new K;function cc(e){_e._getMatrix(sc,_e.workingColorSpace,e);let t=`mat3( ${sc.elements.map(e=>e.toFixed(4))} )`;switch(_e.getTransfer(e)){case fe:return[t,`LinearTransferOETF`];case se:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function lc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+oc(e.getShaderSource(t),r)}return i}function uc(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var dc=new P;function fc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function pc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function mc(e){return e!==``}function hc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function gc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var _c=/^[ \t]*#include +<([\w\d./]+)>/gm;function el(e){return e.replace(_c,nl)}var tl=new Map;function nl(e,t){let n=q[t];if(n===void 0){let e=tl.get(t);if(e!==void 0)n=q[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return el(n)}var rl=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function il(e){return e.replace(rl,al)}function al(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function ol(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}function sl(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function cl(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function ll(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function ul(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function dl(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=sl(n),d=cl(n),f=ll(n),p=ul(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(mc).join(`
`),h=fc(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(mc).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(mc).join(`
`)).length>0&&(v+=`
`)):(_=[ol(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(mc).join(`
`),v=[ol(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:q.tonemapping_pars_fragment,n.toneMapping===0?``:uc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,q.colorspace_pars_fragment,function(e,t){let n=cc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(_e.getLuminanceCoefficients(dc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${dc.x.toFixed(4)}, ${dc.y.toFixed(4)}, ${dc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(mc).join(`
`)),s=el(s),s=hc(s,n),s=gc(s,n),c=el(c),c=hc(c,n),c=gc(c,n),s=il(s),c=il(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=rc(a,a.VERTEX_SHADER,b),C=rc(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g)||``,r=a.getShaderInfoLog(S)||``,i=a.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=i.trim(),l=!0,u=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=lc(a,S,`vertex`),n=lc(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:_},fragmentShader:{log:c,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new nc(a,g),E=pc(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,ic)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ac++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var fl=0,pl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ml(e),t.set(e,n)),n}},ml=class{constructor(e){this.id=fl++,this.code=e,this.usedTimes=0}};function hl(t,n,r,i,a,o,s){let c=new f,l=new pl,u=new Set,d=[],p=a.logarithmicDepthBuffer,m=a.vertexTextures,h=a.precision,g={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function _(e){return u.add(e),e===0?`uv`:`uv${e}`}function v(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function y(e,t){c.disableAll(),t.supportsVertexTextures&&c.enable(0),t.instancing&&c.enable(1),t.instancingColor&&c.enable(2),t.instancingMorph&&c.enable(3),t.matcap&&c.enable(4),t.envMap&&c.enable(5),t.normalMapObjectSpace&&c.enable(6),t.normalMapTangentSpace&&c.enable(7),t.clearcoat&&c.enable(8),t.iridescence&&c.enable(9),t.alphaTest&&c.enable(10),t.vertexColors&&c.enable(11),t.vertexAlphas&&c.enable(12),t.vertexUv1s&&c.enable(13),t.vertexUv2s&&c.enable(14),t.vertexUv3s&&c.enable(15),t.vertexTangents&&c.enable(16),t.anisotropy&&c.enable(17),t.alphaHash&&c.enable(18),t.batching&&c.enable(19),t.dispersion&&c.enable(20),t.batchingColor&&c.enable(21),t.gradientMap&&c.enable(22),e.push(c.mask),c.disableAll(),t.fog&&c.enable(0),t.useFog&&c.enable(1),t.flatShading&&c.enable(2),t.logarithmicDepthBuffer&&c.enable(3),t.reversedDepthBuffer&&c.enable(4),t.skinning&&c.enable(5),t.morphTargets&&c.enable(6),t.morphNormals&&c.enable(7),t.morphColors&&c.enable(8),t.premultipliedAlpha&&c.enable(9),t.shadowMapEnabled&&c.enable(10),t.doubleSided&&c.enable(11),t.flipSided&&c.enable(12),t.useDepthPacking&&c.enable(13),t.dithering&&c.enable(14),t.transmission&&c.enable(15),t.sheen&&c.enable(16),t.opaque&&c.enable(17),t.pointsUvs&&c.enable(18),t.decodeVideoTexture&&c.enable(19),t.decodeVideoTextureEmissive&&c.enable(20),t.alphaToCoverage&&c.enable(21),e.push(c.mask)}return{getParameters:function(o,c,d,f,v){let y=f.fog,b=v.geometry,x=o.isMeshStandardMaterial?f.environment:null,S=(o.isMeshStandardMaterial?r:n).get(o.envMap||x),C=S&&S.mapping===306?S.image.height:null,w=g[o.type];o.precision!==null&&(h=a.getMaxPrecision(o.precision))!==o.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,o.precision,`not supported, using`,h,`instead.`);let T=b.morphAttributes.position||b.morphAttributes.normal||b.morphAttributes.color,E=T===void 0?0:T.length,D=0,O,k,A,j;if(b.morphAttributes.position!==void 0&&(D=1),b.morphAttributes.normal!==void 0&&(D=2),b.morphAttributes.color!==void 0&&(D=3),w){let e=dn[w];O=e.vertexShader,k=e.fragmentShader}else O=o.vertexShader,k=o.fragmentShader,l.update(o),A=l.getVertexShaderID(o),j=l.getFragmentShaderID(o);let M=t.getRenderTarget(),N=t.state.buffers.depth.getReversed(),P=v.isInstancedMesh===!0,ee=v.isBatchedMesh===!0,F=!!o.map,I=!!o.matcap,te=!!S,ne=!!o.aoMap,re=!!o.lightMap,L=!!o.bumpMap,ie=!!o.normalMap,ae=!!o.displacementMap,oe=!!o.emissiveMap,R=!!o.metalnessMap,se=!!o.roughnessMap,ce=o.anisotropy>0,le=o.clearcoat>0,z=o.dispersion>0,ue=o.iridescence>0,de=o.sheen>0,fe=o.transmission>0,pe=ce&&!!o.anisotropyMap,me=le&&!!o.clearcoatMap,he=le&&!!o.clearcoatNormalMap,ge=le&&!!o.clearcoatRoughnessMap,B=ue&&!!o.iridescenceMap,et=ue&&!!o.iridescenceThicknessMap,tt=de&&!!o.sheenColorMap,nt=de&&!!o.sheenRoughnessMap,rt=!!o.specularMap,V=!!o.specularColorMap,H=!!o.specularIntensityMap,U=fe&&!!o.transmissionMap,it=fe&&!!o.thicknessMap,W=!!o.gradientMap,G=!!o.alphaMap,at=o.alphaTest>0,K=!!o.alphaHash,ot=!!o.extensions,st=0;o.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(st=t.toneMapping);let ct={shaderID:w,shaderType:o.type,shaderName:o.name,vertexShader:O,fragmentShader:k,defines:o.defines,customVertexShaderID:A,customFragmentShaderID:j,isRawShaderMaterial:o.isRawShaderMaterial===!0,glslVersion:o.glslVersion,precision:h,batching:ee,batchingColor:ee&&v._colorsTexture!==null,instancing:P,instancingColor:P&&v.instanceColor!==null,instancingMorph:P&&v.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:M===null?t.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:e,alphaToCoverage:!!o.alphaToCoverage,map:F,matcap:I,envMap:te,envMapMode:te&&S.mapping,envMapCubeUVHeight:C,aoMap:ne,lightMap:re,bumpMap:L,normalMap:ie,displacementMap:m&&ae,emissiveMap:oe,normalMapObjectSpace:ie&&o.normalMapType===1,normalMapTangentSpace:ie&&o.normalMapType===0,metalnessMap:R,roughnessMap:se,anisotropy:ce,anisotropyMap:pe,clearcoat:le,clearcoatMap:me,clearcoatNormalMap:he,clearcoatRoughnessMap:ge,dispersion:z,iridescence:ue,iridescenceMap:B,iridescenceThicknessMap:et,sheen:de,sheenColorMap:tt,sheenRoughnessMap:nt,specularMap:rt,specularColorMap:V,specularIntensityMap:H,transmission:fe,transmissionMap:U,thicknessMap:it,gradientMap:W,opaque:o.transparent===!1&&o.blending===1&&o.alphaToCoverage===!1,alphaMap:G,alphaTest:at,alphaHash:K,combine:o.combine,mapUv:F&&_(o.map.channel),aoMapUv:ne&&_(o.aoMap.channel),lightMapUv:re&&_(o.lightMap.channel),bumpMapUv:L&&_(o.bumpMap.channel),normalMapUv:ie&&_(o.normalMap.channel),displacementMapUv:ae&&_(o.displacementMap.channel),emissiveMapUv:oe&&_(o.emissiveMap.channel),metalnessMapUv:R&&_(o.metalnessMap.channel),roughnessMapUv:se&&_(o.roughnessMap.channel),anisotropyMapUv:pe&&_(o.anisotropyMap.channel),clearcoatMapUv:me&&_(o.clearcoatMap.channel),clearcoatNormalMapUv:he&&_(o.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ge&&_(o.clearcoatRoughnessMap.channel),iridescenceMapUv:B&&_(o.iridescenceMap.channel),iridescenceThicknessMapUv:et&&_(o.iridescenceThicknessMap.channel),sheenColorMapUv:tt&&_(o.sheenColorMap.channel),sheenRoughnessMapUv:nt&&_(o.sheenRoughnessMap.channel),specularMapUv:rt&&_(o.specularMap.channel),specularColorMapUv:V&&_(o.specularColorMap.channel),specularIntensityMapUv:H&&_(o.specularIntensityMap.channel),transmissionMapUv:U&&_(o.transmissionMap.channel),thicknessMapUv:it&&_(o.thicknessMap.channel),alphaMapUv:G&&_(o.alphaMap.channel),vertexTangents:!!b.attributes.tangent&&(ie||ce),vertexColors:o.vertexColors,vertexAlphas:o.vertexColors===!0&&!!b.attributes.color&&b.attributes.color.itemSize===4,pointsUvs:v.isPoints===!0&&!!b.attributes.uv&&(F||G),fog:!!y,useFog:o.fog===!0,fogExp2:!!y&&y.isFogExp2,flatShading:o.flatShading===!0&&o.wireframe===!1,sizeAttenuation:o.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:N,skinning:v.isSkinnedMesh===!0,morphTargets:b.morphAttributes.position!==void 0,morphNormals:b.morphAttributes.normal!==void 0,morphColors:b.morphAttributes.color!==void 0,morphTargetsCount:E,morphTextureStride:D,numDirLights:c.directional.length,numPointLights:c.point.length,numSpotLights:c.spot.length,numSpotLightMaps:c.spotLightMap.length,numRectAreaLights:c.rectArea.length,numHemiLights:c.hemi.length,numDirLightShadows:c.directionalShadowMap.length,numPointLightShadows:c.pointShadowMap.length,numSpotLightShadows:c.spotShadowMap.length,numSpotLightShadowsWithMaps:c.numSpotLightShadowsWithMaps,numLightProbes:c.numLightProbes,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:o.dithering,shadowMapEnabled:t.shadowMap.enabled&&d.length>0,shadowMapType:t.shadowMap.type,toneMapping:st,decodeVideoTexture:F&&o.map.isVideoTexture===!0&&_e.getTransfer(o.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&o.emissiveMap.isVideoTexture===!0&&_e.getTransfer(o.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:o.premultipliedAlpha,doubleSided:o.side===2,flipSided:o.side===1,useDepthPacking:o.depthPacking>=0,depthPacking:o.depthPacking||0,index0AttributeName:o.index0AttributeName,extensionClipCullDistance:ot&&o.extensions.clipCullDistance===!0&&i.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ot&&o.extensions.multiDraw===!0||ee)&&i.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:i.has(`KHR_parallel_shader_compile`),customProgramCacheKey:o.customProgramCacheKey()};return ct.vertexUv1s=u.has(1),ct.vertexUv2s=u.has(2),ct.vertexUv3s=u.has(3),u.clear(),ct},getProgramCacheKey:function(e){let n=[];if(e.shaderID?n.push(e.shaderID):(n.push(e.customVertexShaderID),n.push(e.customFragmentShaderID)),e.defines!==void 0)for(let t in e.defines)n.push(t),n.push(e.defines[t]);return e.isRawShaderMaterial===!1&&(v(n,e),y(n,e),n.push(t.outputColorSpace)),n.push(e.customProgramCacheKey),n.join()},getUniforms:function(e){let t=g[e.type],n;if(t){let e=dn[t];n=C.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(e,n){let r;for(let e=0,t=d.length;e<t;e++){let t=d[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new dl(t,n,e,o),d.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=d.indexOf(e);d[t]=d[d.length-1],d.pop(),e.destroy()}},releaseShaderCache:function(e){l.remove(e)},programs:d,dispose:function(){l.dispose()}}}function gl(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function _l(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function eu(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function tu(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||_l),r.length>1&&r.sort(t||eu),i.length>1&&i.sort(t||eu)}}}function nu(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new tu,e.set(t,[i])):n>=r.length?(i=new tu,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function ru(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new P,color:new U};break;case`SpotLight`:n={position:new P,direction:new P,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new P,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new P,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new P,halfWidth:new P,halfHeight:new P}}return e[t.id]=n,n}}}function iu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new M};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new M,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var au=0;function ou(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function su(e){let t=new ru,n=iu(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new P);let i=new P,a=new pt,o=new pt;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(ou);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=J.LTC_FLOAT_1,r.rectAreaLTC2=J.LTC_FLOAT_2):(r.rectAreaLTC1=J.LTC_HALF_1,r.rectAreaLTC2=J.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=au++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function cu(e){let t=new su(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function lu(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new cu(e),t.set(n,[a])):r>=i.length?(a=new cu(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var uu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,du=`uniform sampler2D shadow_pass;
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
}`;function fu(e,t,n){let r=new nt,i=new M,a=new M,o=new p,s=new gt({depthPacking:b}),c=new ue,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new O({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new M},radius:{value:4}},vertexShader:uu,fragmentShader:du}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let h=new ht;h.setAttribute(`position`,new V(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new z(h,f),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==3&&this.type===3,m=v===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:B,magFilter:B};d.map!==null&&d.map.dispose(),d.map=new te(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),S(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&y(d,s),d.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,d)};function y(n,r){let a=t.update(g);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new te(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=x(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)S(c[e],i,a,o,s)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var pu={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function mu(e,t){let n=new function(){let t=!1,n=new p,r=null,i=new p(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?L(e.DEPTH_TEST):ie(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=pu[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?L(e.STENCIL_TEST):ie(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},ee=e.getParameter(e.SCISSOR_BOX),F=e.getParameter(e.VIEWPORT),I=new p().fromArray(ee),te=new p().fromArray(F);function ne(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let re={};re[e.TEXTURE_2D]=ne(e.TEXTURE_2D,e.TEXTURE_2D,1),re[e.TEXTURE_CUBE_MAP]=ne(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[e.TEXTURE_2D_ARRAY]=ne(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),re[e.TEXTURE_3D]=ne(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),L(e.DEPTH_TEST),r.setFunc(3),se(!1),ce(1),L(e.CULL_FACE),R(0);function L(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ie(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function R(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(ie(e.BLEND),f=!1);else if(f===!1&&(L(e.BLEND),f=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:console.error(`THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:console.error(`THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ae[n],ae[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function se(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function ce(t){t===0?ie(e.CULL_FACE):(L(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function le(t,n,r){t?(L(e.POLYGON_OFFSET_FILL),(D!==n||O!==r)&&(e.polygonOffset(n,r),D=n,O=r)):ie(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:L,disable:ie,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:R,setMaterial:function(t,a){t.side===2?ie(e.CULL_FACE):L(e.CULL_FACE);let o=t.side===1;a&&(o=!o),se(o),t.blending===1&&t.transparent===!1?R(0):R(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),le(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?L(e.SAMPLE_ALPHA_TO_COVERAGE):ie(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:se,setCullFace:ce,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:le,setScissorTest:function(t){t?L(e.SCISSOR_TEST):ie(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||re[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){I.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),I.copy(t))},viewport:function(t){te.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),te.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},N=null,P={},c={},l=new WeakMap,u=[],d=null,f=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,I.set(0,0,e.canvas.width,e.canvas.height),te.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function hu(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new M,u=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function m(e,t){return p?new OffscreenCanvas(e,t):de(`canvas`)}function h(e,t,n){let r=1,i=et(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);d===void 0&&(d=m(n,a));let o=t?m(n,a):d;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function g(e){return e.generateMipmaps}function _(t){e.generateMipmap(t)}function v(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function y(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(s=e.R11F_G11F_B10F)),r===e.RGBA){let t=o?fe:_e.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function b(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function x(e,t){return g(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function S(e){let t=e.target;t.removeEventListener(`dispose`,S),w(t),t.isVideoTexture&&u.delete(t)}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),D(t)}function w(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function k(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function A(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{L(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let j={[he]:e.REPEAT,[ot]:e.CLAMP_TO_EDGE,[it]:e.MIRRORED_REPEAT},N={[B]:e.NEAREST,[ie]:e.NEAREST_MIPMAP_NEAREST,[ge]:e.NEAREST_MIPMAP_LINEAR,[ee]:e.LINEAR,[T]:e.LINEAR_MIPMAP_NEAREST,[ne]:e.LINEAR_MIPMAP_LINEAR},P={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function F(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,j[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,j[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,j[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,N[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,N[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,P[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function I(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,S));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=k(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function te(e,t,n){return Math.floor(Math.floor(e/n)/t)}function re(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=te(n.start,r.width,4),c=te(t.start,r.width,4);n.start<=i+1&&a===c&&te(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=e.getParameter(e.UNPACK_ROW_LENGTH),l=e.getParameter(e.UNPACK_SKIP_PIXELS),u=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;e.pixelStorei(e.UNPACK_SKIP_PIXELS,u),e.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,c),e.pixelStorei(e.UNPACK_SKIP_PIXELS,l),e.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function L(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=I(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=_e.getPrimaries(_e.workingColorSpace),r=o.colorSpace===``?null:_e.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=h(o.image,!1,i.maxTextureSize);p=me(o,p);let m=a.convert(o.format,o.colorSpace),v=a.convert(o.type),S=y(o.internalFormat,m,v,o.colorSpace,o.isVideoTexture);F(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=x(o,p);if(o.isDepthTexture)S=b(o.format===nn,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,S,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height),D&&re(o,p,m,v)):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=mt(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,v,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,m,v,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=mt(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,v,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,S,p.width,p.height,p.depth,0,m,v,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,S,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)):n.texImage3D(e.TEXTURE_3D,0,S,p.width,p.height,p.depth,0,m,v,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,S,t,r,0,m,v,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=et(w[0]);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,v,C):n.texImage2D(e.TEXTURE_2D,t,S,m,v,C);o.generateMipmaps=!1}else if(T){if(E){let t=et(p);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,v,p)}else n.texImage2D(e.TEXTURE_2D,0,S,m,v,p);g(o)&&_(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ae(t,o,s){if(o.image.length!==6)return;let c=I(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=_e.getPrimaries(_e.workingColorSpace),r=o.colorSpace===``?null:_e.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=h(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=me(o,m[e]);let v=m[0],b=a.convert(o.format,o.colorSpace),S=a.convert(o.type),C=y(o.internalFormat,b,S,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=x(o,v),O;if(F(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,v.width,v.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,b,S,i.data):b===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=et(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,b,S,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,b,S,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,b,S,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,b,S,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,b,S,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,b,S,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,b,S,i.image[t])}}}g(o)&&_(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=y(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ue(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function R(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=b(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=ue(n);pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=y(o.internalFormat,c,l,o.colorSpace),d=ue(n);r&&pe(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function se(t,i){if(i&&i.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=r.get(i.depthTexture);a.__renderTarget=i,a.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),A(i.depthTexture,0);let o=a.__webglTexture,c=ue(i);if(i.depthTexture.format===1026)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,o,0);else if(i.depthTexture.format===1027)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function ce(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);let e=t.texture.mipmaps;e&&e.length>0?se(i.__webglFramebuffer[0],t):se(i.__webglFramebuffer,t)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),R(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),R(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}let le=[],z=[];function ue(e){return Math.min(i.maxSamples,e.samples)}function pe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(_e.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function et(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=O;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),O+=1,e},this.resetTextureUnits=function(){O=0},this.setTexture2D=A,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?L(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?L(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&oe(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ce(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,C);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&pe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=y(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=ue(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),R(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),F(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)oe(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else oe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);g(i)&&_(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),F(c,a),oe(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),g(a)&&_(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),F(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)oe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else oe(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);g(i)&&_(r),n.unbindTexture()}t.depthBuffer&&ce(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(g(a)){let t=v(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),_(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(pe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(le.length=0,z.length=0,le.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(le.push(l),z.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,z)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,le))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=pe}function gu(e,t){return{convert:function(n,r=``){let i,a=_e.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var _u=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ed=`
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

}`,td=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new c(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new O({vertexShader:_u,fragmentShader:ed,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new z(new s(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},nd=class extends l{constructor(e,t){super();let n=this,r=null,a=1,o=null,s=`local-floor`,l=1,u=null,f=null,m=null,h=null,_=null,v=null,y=typeof XRWebGLBinding<`u`,b=new td,x={},S=t.getContextAttributes(),C=null,T=null,E=[],O=[],k=new M,A=null,j=new an;j.viewport=new p;let N=new an;N.viewport=new p;let ee=[j,N],I=new ae,ne=null,re=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=E[e];return t===void 0&&(t=new F,E[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=E[e];return t===void 0&&(t=new F,E[e]=t),t.getGripSpace()},this.getHand=function(e){let t=E[e];return t===void 0&&(t=new F,E[e]=t),t.getHandSpace()};function L(e){let t=O.indexOf(e.inputSource);if(t===-1)return;let n=E[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||o),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,L),r.removeEventListener(`selectstart`,L),r.removeEventListener(`selectend`,L),r.removeEventListener(`squeeze`,L),r.removeEventListener(`squeezestart`,L),r.removeEventListener(`squeezeend`,L),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<E.length;e++){let t=O[e];t!==null&&(O[e]=null,E[e].disconnect(t))}ne=null,re=null,b.reset();for(let e in x)delete x[e];e.setRenderTarget(C),_=null,h=null,m=null,r=null,T=null,fe.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(k.width,k.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){a=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||o},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return h===null?_:h},this.getBinding=function(){return m===null&&y&&(m=new XRWebGLBinding(r,t)),m},this.getFrame=function(){return v},this.getSession=function(){return r},this.setSession=async function(i){if((r=i)!==null){if(C=e.getRenderTarget(),r.addEventListener(`select`,L),r.addEventListener(`selectstart`,L),r.addEventListener(`selectend`,L),r.addEventListener(`squeeze`,L),r.addEventListener(`squeezestart`,L),r.addEventListener(`squeezeend`,L),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,oe),S.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(k),y&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,i=null,o=null;S.depth&&(o=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=S.stencil?nn:R,i=S.stencil?g:cn);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:a};m=this.getBinding(),h=m.createProjectionLayer(s),r.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),T=new te(h.textureWidth,h.textureHeight,{format:w,type:d,depthTexture:new D(h.textureWidth,h.textureHeight,i,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{let n={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:a};_=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:_}),e.setPixelRatio(1),e.setSize(_.framebufferWidth,_.framebufferHeight,!1),T=new te(_.framebufferWidth,_.framebufferHeight,{format:w,type:d,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,o=await r.requestReferenceSpace(s),fe.setContext(r),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return b.getDepthTexture()};function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=O.indexOf(n);r>=0&&(O[r]=null,E[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=O.indexOf(n);if(r===-1){for(let e=0;e<E.length;e++)if(e>=O.length){O.push(n),r=e;break}else if(O[e]===null){O[e]=n,r=e;break}if(r===-1)break}let i=E[r];i&&i.connect(n)}}let se=new P,ce=new P;function le(e,t,n){se.setFromMatrixPosition(t.matrixWorld),ce.setFromMatrixPosition(n.matrixWorld);let r=se.distanceTo(ce),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function z(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;b.texture!==null&&(b.depthNear>0&&(t=b.depthNear),b.depthFar>0&&(n=b.depthFar)),I.near=N.near=j.near=t,I.far=N.far=j.far=n,(ne!==I.near||re!==I.far)&&(r.updateRenderState({depthNear:I.near,depthFar:I.far}),ne=I.near,re=I.far),I.layers.mask=e.layers.mask|6,j.layers.mask=I.layers.mask&3,N.layers.mask=I.layers.mask&5;let i=e.parent,a=I.cameras;z(I,i);for(let e=0;e<a.length;e++)z(a[e],i);a.length===2?le(I,j,N):I.projectionMatrix.copy(j.projectionMatrix),ue(e,I,i)};function ue(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=i*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(h!==null||_!==null)return l},this.setFoveation=function(e){l=e,h!==null&&(h.fixedFoveation=e),_!==null&&_.fixedFoveation!==void 0&&(_.fixedFoveation=e)},this.hasDepthSensing=function(){return b.texture!==null},this.getDepthSensingMesh=function(){return b.getMesh(I)},this.getCameraTexture=function(e){return x[e]};let de=null,fe=new ln;fe.setAnimationLoop(function(t,i){if(f=i.getViewerPose(u||o),v=i,f!==null){let t=f.views;_!==null&&(e.setRenderTargetFramebuffer(T,_.framebuffer),e.setRenderTarget(T));let i=!1;t.length!==I.cameras.length&&(I.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(_!==null)a=_.getViewport(r);else{let t=m.getViewSubImage(h,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(T,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(T))}let o=ee[n];o===void 0&&(o=new an,o.layers.enable(n),o.viewport=new p,ee[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(I.matrix.copy(o.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),i===!0&&I.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&y){m=n.getBinding();let e=m.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&b.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&y){e.state.unbindTexture(),m=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=x[n];e||(e=new c,x[n]=e);let t=m.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<E.length;e++){let t=O[e],n=E[e];t!==null&&n!==void 0&&n.update(t,i,u||o)}de&&de(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),v=null}),this.setAnimationLoop=function(e){de=e},this.dispose=function(){}}},rd=new A,id=new pt;function ad(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,rd.copy(o),rd.x*=-1,rd.y*=-1,rd.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(rd.y*=-1,rd.z*=-1),e.envMapRotation.value.setFromMatrix4(id.makeRotationFromEuler(rd)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,G(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function od(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var sd=class{constructor(n={}){let{canvas:r=t(),context:i=null,depth:a=!0,stencil:o=!1,alpha:s=!1,antialias:c=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:u=!1,powerPreference:f=`default`,failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:h=!1}=n;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<`u`&&i instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);g=i.getContextAttributes().alpha}else g=s;let _=new Uint32Array(4),v=new Int32Array(4),y=null,b=null,x=[],C=[];this.domElement=r,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,T=!1;this._outputColorSpace=sn;let E=0,D=0,O=null,k=-1,A=null,j=new p,M=new p,N=null,ee=new U(0),F=0,I=r.width,re=r.height,L=1,ie=null,ae=null,R=new p(0,0,I,re),se=new p(0,0,I,re),ce=!1,le=new nt,z=!1,ue=!1,de=new pt,fe=new P,pe=new p,me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},he=!1;function ge(){return O===null?L:1}let B=i;function et(e,t){return r.getContext(e,t)}try{let e={alpha:!0,depth:a,stencil:o,antialias:c,premultipliedAlpha:l,preserveDrawingBuffer:u,powerPreference:f,failIfMajorPerformanceCaveat:m};if(`setAttribute`in r&&r.setAttribute(`data-engine`,`three.js r180`),r.addEventListener(`webglcontextlost`,J,!1),r.addEventListener(`webglcontextrestored`,dn,!1),r.addEventListener(`webglcontextcreationerror`,fn,!1),B===null){let t=`webgl2`;if((B=et(t,e))===null)throw et(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let rt,V,H,it,W,G,at,K,ot,st,ct,lt,dt,ft,mt,ht,gt,_t,en,tn,nn,rn,an,on;function cn(){rt=new si(B),rt.init(),rn=new gu(B,rt),V=new er(B,rt,n,rn),H=new mu(B,rt),V.reversedDepthBuffer&&h&&H.buffers.depth.setReversed(!0),it=new ui(B),W=new gl,G=new hu(B,rt,H,W,V,rn,it),at=new nr(w),K=new oi(w),ot=new un(B),an=new gn(B,ot),st=new ci(B,ot,it,an),ct=new fi(B,st,ot,it),en=new di(B,V,G),ht=new tr(W),lt=new hl(w,at,K,rt,V,an,ht),dt=new ad(w,W),ft=new nu,mt=new lu(rt),_t=new hn(w,at,K,H,ct,g,l),gt=new fu(w,ct,V),on=new od(B,it,V,H),tn=new _n(B,rt,it),nn=new li(B,rt,it),it.programs=lt.programs,w.capabilities=V,w.extensions=rt,w.properties=W,w.renderLists=ft,w.shadowMap=gt,w.state=H,w.info=it}cn();let q=new nd(w,B);this.xr=q,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=rt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=rt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return L},this.setPixelRatio=function(e){e!==void 0&&(L=e,this.setSize(I,re,!1))},this.getSize=function(e){return e.set(I,re)},this.setSize=function(e,t,n=!0){q.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(I=e,re=t,r.width=Math.floor(e*L),r.height=Math.floor(t*L),n===!0&&(r.style.width=e+`px`,r.style.height=t+`px`),this.setViewport(0,0,e,t))},this.getDrawingBufferSize=function(e){return e.set(I*L,re*L).floor()},this.setDrawingBufferSize=function(e,t,n){I=e,re=t,L=n,r.width=Math.floor(e*n),r.height=Math.floor(t*n),this.setViewport(0,0,e,t)},this.getCurrentViewport=function(e){return e.copy(j)},this.getViewport=function(e){return e.copy(R)},this.setViewport=function(e,t,n,r){e.isVector4?R.set(e.x,e.y,e.z,e.w):R.set(e,t,n,r),H.viewport(j.copy(R).multiplyScalar(L).round())},this.getScissor=function(e){return e.copy(se)},this.setScissor=function(e,t,n,r){e.isVector4?se.set(e.x,e.y,e.z,e.w):se.set(e,t,n,r),H.scissor(M.copy(se).multiplyScalar(L).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(e){H.setScissorTest(ce=e)},this.setOpaqueSort=function(e){ie=e},this.setTransparentSort=function(e){ae=e},this.getClearColor=function(e){return e.copy(_t.getClearColor())},this.setClearColor=function(){_t.setClearColor(...arguments)},this.getClearAlpha=function(){return _t.getClearAlpha()},this.setClearAlpha=function(){_t.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(O!==null){let t=O.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=O.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=_t.getClearColor(),r=_t.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,B.clearBufferuiv(B.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,B.clearBufferiv(B.COLOR,0,v))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){r.removeEventListener(`webglcontextlost`,J,!1),r.removeEventListener(`webglcontextrestored`,dn,!1),r.removeEventListener(`webglcontextcreationerror`,fn,!1),_t.dispose(),ft.dispose(),mt.dispose(),W.dispose(),at.dispose(),K.dispose(),ct.dispose(),an.dispose(),on.dispose(),lt.dispose(),q.dispose(),q.removeEventListener(`sessionstart`,ir),q.removeEventListener(`sessionend`,ar),or.stop()};function J(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),T=!0}function dn(){console.log(`THREE.WebGLRenderer: Context Restored.`),T=!1;let e=it.autoReset,t=gt.enabled,n=gt.autoUpdate,r=gt.needsUpdate,i=gt.type;cn(),it.autoReset=e,gt.enabled=t,gt.autoUpdate=n,gt.needsUpdate=r,gt.type=i}function fn(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function pn(e){let t=e.target;t.removeEventListener(`dispose`,pn),function(e){(function(e){let t=W.get(e).programs;t!==void 0&&(t.forEach(function(e){lt.releaseProgram(e)}),e.isShaderMaterial&&lt.releaseShaderCache(e))})(e),W.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=me);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=hr(e,t,n,r,i);H.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=st.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;an.setup(i,r,s,n,c);let h,g=tn;if(c!==null&&(h=ot.get(c),(g=nn).setIndex(h)),i.isMesh)r.wireframe===!0?(H.setLineWidth(r.wireframeLinewidth*ge()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),H.setLineWidth(e*ge()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)oe(`THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(rt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ot.get(c).bytesPerElement:1,o=W.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function mn(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,fr(e,t,n),e.side=0,e.needsUpdate=!0,fr(e,t,n),e.side=2):fr(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),b=mt.get(n),b.init(t),C.push(b),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(b.pushLight(e),e.castShadow&&b.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(b.pushLight(e),e.castShadow&&b.pushShadow(e))}),b.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];mn(a,n,e),r.add(a)}else mn(t,n,e),r.add(t)}}),b=C.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){W.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}rt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let rr=null;function ir(){or.stop()}function ar(){or.start()}let or=new ln;or.setAnimationLoop(function(e){rr&&rr(e)}),typeof self<`u`&&or.setContext(self),this.setAnimationLoop=function(e){rr=e,q.setAnimationLoop(e),e===null?or.stop():or.start()},q.addEventListener(`sessionstart`,ir),q.addEventListener(`sessionend`,ar),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(T===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(t),t=q.getCamera()),e.isScene===!0&&e.onBeforeRender(w,e,t,O),b=mt.get(e,C.length),b.init(t),C.push(b),de.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),le.setFromProjectionMatrix(de,ut,t.reversedDepth),ue=this.localClippingEnabled,z=ht.init(this.clippingPlanes,ue),y=ft.get(e,x.length),y.init(),x.push(y),q.enabled===!0&&q.isPresenting===!0){let e=w.xr.getDepthSensingMesh();e!==null&&sr(e,t,-1/0,w.sortObjects)}sr(e,t,0,w.sortObjects),y.finish(),w.sortObjects===!0&&y.sort(ie,ae),(he=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1)&&_t.addToRenderList(y,e),this.info.render.frame++,z===!0&&ht.beginShadows();let n=b.state.shadowsArray;gt.render(n,e,t),z===!0&&ht.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=y.opaque,i=y.transmissive;if(b.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)lr(r,i,e,n[t]);he&&_t.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];cr(y,e,r,r.viewport)}}else i.length>0&&lr(r,i,e,t),he&&_t.render(e),cr(y,e,t);O!==null&&D===0&&(G.updateMultisampleRenderTarget(O),G.updateRenderTargetMipmap(O)),e.isScene===!0&&e.onAfterRender(w,e,t),an.resetDefaultState(),k=-1,A=null,C.pop(),C.length>0?(b=C[C.length-1],z===!0&&ht.setGlobalState(w.clippingPlanes,b.state.camera)):b=null,x.pop(),y=x.length>0?x[x.length-1]:null};function sr(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)b.pushLight(e),e.castShadow&&b.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||le.intersectsSprite(e)){r&&pe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(de);let t=ct.update(e),i=e.material;i.visible&&y.push(e,t,i,n,pe.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||le.intersectsObject(e))){let t=ct.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),pe.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),pe.copy(e.boundingSphere.center)),pe.applyMatrix4(e.matrixWorld).applyMatrix4(de)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&y.push(e,t,s,n,pe.z,o)}}else i.visible&&y.push(e,t,i,n,pe.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)sr(i[e],t,n,r)}function cr(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;b.setupLightsView(n),z===!0&&ht.setGlobalState(w.clippingPlanes,n),r&&H.viewport(j.copy(r)),i.length>0&&ur(i,t,n),a.length>0&&ur(a,t,n),o.length>0&&ur(o,t,n),H.buffers.depth.setTest(!0),H.buffers.depth.setMask(!0),H.buffers.color.setMask(!0),H.setPolygonOffset(!1)}function lr(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;b.state.transmissionRenderTarget[r.id]===void 0&&(b.state.transmissionRenderTarget[r.id]=new te(1,1,{generateMipmaps:!0,type:rt.has(`EXT_color_buffer_half_float`)||rt.has(`EXT_color_buffer_float`)?S:d,minFilter:ne,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:_e.workingColorSpace}));let i=b.state.transmissionRenderTarget[r.id],a=r.viewport||j;i.setSize(a.z*w.transmissionResolutionScale,a.w*w.transmissionResolutionScale);let s=w.getRenderTarget(),c=w.getActiveCubeFace(),l=w.getActiveMipmapLevel();w.setRenderTarget(i),w.getClearColor(ee),(F=w.getClearAlpha())<1&&w.setClearColor(0xffffff,.5),w.clear(),he&&_t.render(n);let u=w.toneMapping;w.toneMapping=0;let f=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),b.setupLightsView(r),z===!0&&ht.setGlobalState(w.clippingPlanes,r),ur(e,n,r),G.updateMultisampleRenderTarget(i),G.updateRenderTargetMipmap(i),rt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,dr(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(G.updateMultisampleRenderTarget(i),G.updateRenderTargetMipmap(i))}w.setRenderTarget(s,c,l),w.setClearColor(ee,F),f!==void 0&&(r.viewport=f),w.toneMapping=u}function ur(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=a.group,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&dr(o,t,n,s,l,c)}}function dr(e,t,n,r,i,a){e.onBeforeRender(w,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(w,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,w.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,w.renderBufferDirect(n,t,r,i,e,a),i.side=2):w.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(w,t,n,r,i,a)}function fr(e,t,n){t.isScene!==!0&&(t=me);let r=W.get(e),i=b.state.lights,a=b.state.shadowsArray,o=i.state.version,s=lt.getParameters(e,i.state,a,t,n),c=lt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?K:at).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,pn),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return mr(e,s),u}else s.uniforms=lt.getUniforms(e),e.onBeforeCompile(s,w),u=lt.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=ht.uniform),mr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function pr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=nc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function mr(e,t){let n=W.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function hr(t,n,r,i,a){n.isScene!==!0&&(n=me),G.resetTextureUnits();let o=n.fog,s=i.isMeshStandardMaterial?n.environment:null,c=O===null?w.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:e,l=(i.isMeshStandardMaterial?K:at).get(i.envMap||s),u=i.vertexColors===!0&&!!r.attributes.color&&r.attributes.color.itemSize===4,d=!!r.attributes.tangent&&(!!i.normalMap||i.anisotropy>0),f=!!r.morphAttributes.position,p=!!r.morphAttributes.normal,m=!!r.morphAttributes.color,h=0;i.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(h=w.toneMapping);let g=r.morphAttributes.position||r.morphAttributes.normal||r.morphAttributes.color,_=g===void 0?0:g.length,v=W.get(i),y=b.state.lights;if(z===!0&&(ue===!0||t!==A)){let e=t===A&&i.id===k;ht.setState(i,t,e)}let x=!1;i.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?x=!0:v.outputColorSpace===c?a.isBatchedMesh&&v.batching===!1||!a.isBatchedMesh&&v.batching===!0||a.isBatchedMesh&&v.batchingColor===!0&&a.colorTexture===null||a.isBatchedMesh&&v.batchingColor===!1&&a.colorTexture!==null||a.isInstancedMesh&&v.instancing===!1||!a.isInstancedMesh&&v.instancing===!0||a.isSkinnedMesh&&v.skinning===!1||!a.isSkinnedMesh&&v.skinning===!0||a.isInstancedMesh&&v.instancingColor===!0&&a.instanceColor===null||a.isInstancedMesh&&v.instancingColor===!1&&a.instanceColor!==null||a.isInstancedMesh&&v.instancingMorph===!0&&a.morphTexture===null||a.isInstancedMesh&&v.instancingMorph===!1&&a.morphTexture!==null?x=!0:v.envMap===l?i.fog===!0&&v.fog!==o||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ht.numPlanes||v.numIntersection!==ht.numIntersection)?x=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h?v.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=i.version);let S=v.currentProgram;x===!0&&(S=fr(i,n,a));let C=!1,T=!1,E=!1,D=S.getUniforms(),j=v.uniforms;if(H.useProgram(S.program)&&(E=T=C=!0),i.id!==k&&(k=i.id,T=!0),C||A!==t){H.buffers.depth.getReversed()&&t.reversedDepth!==!0&&(t._reversedDepth=!0,t.updateProjectionMatrix()),D.setValue(B,`projectionMatrix`,t.projectionMatrix),D.setValue(B,`viewMatrix`,t.matrixWorldInverse);let e=D.map.cameraPosition;e!==void 0&&e.setValue(B,fe.setFromMatrixPosition(t.matrixWorld)),V.logarithmicDepthBuffer&&D.setValue(B,`logDepthBufFC`,2/(Math.log(t.far+1)/Math.LN2)),(i.isMeshPhongMaterial||i.isMeshToonMaterial||i.isMeshLambertMaterial||i.isMeshBasicMaterial||i.isMeshStandardMaterial||i.isShaderMaterial)&&D.setValue(B,`isOrthographic`,t.isOrthographicCamera===!0),A!==t&&(A=t,E=T=!0)}if(a.isSkinnedMesh){D.setOptional(B,a,`bindMatrix`),D.setOptional(B,a,`bindMatrixInverse`);let e=a.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),D.setValue(B,`boneTexture`,e.boneTexture,G))}a.isBatchedMesh&&(D.setOptional(B,a,`batchingTexture`),D.setValue(B,`batchingTexture`,a._matricesTexture,G),D.setOptional(B,a,`batchingIdTexture`),D.setValue(B,`batchingIdTexture`,a._indirectTexture,G),D.setOptional(B,a,`batchingColorTexture`),a._colorsTexture!==null&&D.setValue(B,`batchingColorTexture`,a._colorsTexture,G));let M=r.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&en.update(a,r,S),(T||v.receiveShadow!==a.receiveShadow)&&(v.receiveShadow=a.receiveShadow,D.setValue(B,`receiveShadow`,a.receiveShadow)),i.isMeshGouraudMaterial&&i.envMap!==null&&(j.envMap.value=l,j.flipEnvMap.value=l.isCubeTexture&&l.isRenderTargetTexture===!1?-1:1),i.isMeshStandardMaterial&&i.envMap===null&&n.environment!==null&&(j.envMapIntensity.value=n.environmentIntensity),T&&(D.setValue(B,`toneMappingExposure`,w.toneMappingExposure),v.needsLights&&gr(j,E),o&&i.fog===!0&&dt.refreshFogUniforms(j,o),dt.refreshMaterialUniforms(j,i,L,re,b.state.transmissionRenderTarget[t.id]),nc.upload(B,pr(v),j,G)),i.isShaderMaterial&&i.uniformsNeedUpdate===!0&&(nc.upload(B,pr(v),j,G),i.uniformsNeedUpdate=!1),i.isSpriteMaterial&&D.setValue(B,`center`,a.center),D.setValue(B,`modelViewMatrix`,a.modelViewMatrix),D.setValue(B,`normalMatrix`,a.normalMatrix),D.setValue(B,`modelMatrix`,a.matrixWorld),i.isShaderMaterial||i.isRawShaderMaterial){let e=i.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];on.update(n,S),on.bind(n,S)}}return S}function gr(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return D},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(e,t,n){let r=W.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),W.get(e.texture).__webglTexture=t,W.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=W.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let _r=B.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){O=e,E=t,D=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=W.get(e);if(s.__useDefaultFramebuffer!==void 0)H.bindFramebuffer(B.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)G.setupRenderTarget(e);else if(s.__hasExternalTextures)G.rebindTextures(e,W.get(e.texture).__webglTexture,W.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&W.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);G.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=W.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&G.useMultisampledRTT(e)===!1?W.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,j.copy(e.viewport),M.copy(e.scissor),N=e.scissorTest}else j.copy(R).multiplyScalar(L).floor(),M.copy(se).multiplyScalar(L).floor(),N=ce;if(n!==0&&(i=_r),H.bindFramebuffer(B.FRAMEBUFFER,i)&&r&&H.drawBuffers(e,i),H.viewport(j),H.scissor(M),H.setScissorTest(N),a){let r=W.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=t;for(let t=0;t<e.textures.length;t++){let i=W.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=W.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}k=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=W.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){H.bindFramebuffer(B.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(!V.textureFormatReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!V.textureTypeReadable(l)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&(e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s),B.readPixels(t,n,r,i,rn.convert(c),rn.convert(l),a))}finally{let e=O===null?null:W.get(O).__webglFramebuffer;H.bindFramebuffer(B.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=W.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){H.bindFramebuffer(B.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;if(!V.textureFormatReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!V.textureTypeReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let d=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,d),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s),B.readPixels(t,n,r,i,rn.convert(l),rn.convert(u),0);let f=O===null?null:W.get(O).__webglFramebuffer;H.bindFramebuffer(B.FRAMEBUFFER,f);let p=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await tt(B,p,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,d),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.deleteBuffer(d),B.deleteSync(p),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;G.setTexture2D(e,0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),H.unbindTexture()};let ei=B.createFramebuffer(),ti=B.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){a===null&&(i===0?a=0:(oe(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=rn.convert(t.format),_=rn.convert(t.type),v;t.isData3DTexture?(G.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(G.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(G.setTexture2D(t,0),v=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=B.getParameter(B.UNPACK_ROW_LENGTH),b=B.getParameter(B.UNPACK_IMAGE_HEIGHT),x=B.getParameter(B.UNPACK_SKIP_PIXELS),S=B.getParameter(B.UNPACK_SKIP_ROWS),C=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,l),B.pixelStorei(B.UNPACK_SKIP_ROWS,u),B.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=W.get(e),r=W.get(t),h=W.get(n.__renderTarget),g=W.get(r.__renderTarget);H.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,W.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,W.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,o,s,f,p,o,s,B.DEPTH_BUFFER_BIT,B.NEAREST);H.bindFramebuffer(B.READ_FRAMEBUFFER,null),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||W.has(e)){let n=W.get(e),r=W.get(t);H.bindFramebuffer(B.READ_FRAMEBUFFER,ei),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,ti);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,o,s,f,p,o,s,B.COLOR_BUFFER_BIT,B.NEAREST);H.bindFramebuffer(B.READ_FRAMEBUFFER,null),H.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);B.pixelStorei(B.UNPACK_ROW_LENGTH,y),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),B.pixelStorei(B.UNPACK_SKIP_PIXELS,x),B.pixelStorei(B.UNPACK_SKIP_ROWS,S),B.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&B.generateMipmap(v),H.unbindTexture()},this.initRenderTarget=function(e){W.get(e).__webglFramebuffer===void 0&&G.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?G.setTextureCube(e,0):e.isData3DTexture?G.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?G.setTexture2DArray(e,0):G.setTexture2D(e,0),H.unbindTexture()},this.resetState=function(){E=0,D=0,O=null,H.reset(),an.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ut}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=_e._getDrawingBufferColorSpace(e),t.unpackColorSpace=_e._getUnpackColorSpace()}};function cd(e,t){return e.set(t>>16,t>>8&255,t&255).divideScalar(255)}var ld=class{source;lights;scene=new rn;camera=new pe;uniforms={frame:{value:null},lights:{value:null},count:{value:0},size:{value:new M},ambient:{value:new P},tint:{value:new P},darkness:{value:0},glow:{value:0},vignette:{value:0},linearTarget:{value:!1}};quad=new z(new s(2,2),new O({uniforms:this.uniforms,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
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
      }`}));constructor(){this.quad.frustumCulled=!1,this.scene.add(this.quad)}draw(e,t){let r=t.effects,i=this.uniforms,a=e.getRenderTarget();if(!a&&e.getContext().getContextAttributes()?.alpha===!1)throw Error(`Screen effects require an RGBA WebGL2 context`);let{width:o,height:s}=a??e.domElement;this.source&&this.source.image.width===o&&this.source.image.height===s||(this.source?.dispose(),this.source=new n(o,s));let c=r.lights??[];if(c.length>e.capabilities.maxTextureSize)throw RangeError(`Too many lights`);if(!this.lights||this.lights.image.height<c.length){this.lights?.dispose();let e=Math.max(1,c.length);this.lights=new on(new Float32Array(e*8),2,e,w,rt),this.lights.needsUpdate=!0}let l=this.lights.image.data;c.forEach(({x:e,y:t,radius:n,intensity:r,color:i},a)=>{l.set([e,t,n,r,(i>>16)/255,(i>>8&255)/255,(i&255)/255,1],8*a)}),c.length&&(this.lights.needsUpdate=!0),i.linearTarget.value=!!a,i.frame.value=this.source,i.lights.value=this.lights,i.count.value=c.length,i.size.value.set(t.width,t.height),cd(i.ambient.value,r.ambient??329748),cd(i.tint.value,r.tint??0xffffff),i.darkness.value=r.darkness??0,i.glow.value=r.glow??0,i.vignette.value=r.vignette??0,e.state.activeTexture(e.getContext().TEXTURE0),e.copyFramebufferToTexture(this.source);let u=e.autoClear;e.autoClear=!1;try{e.render(this.scene,this.camera)}finally{e.autoClear=u}}dispose(){this.source?.dispose(),this.lights?.dispose(),this.quad.geometry.dispose(),this.quad.material.dispose()}},ud=new WeakMap,dd=new WeakMap;function fd(e,t,n){e.present?e.present(t,n,(r=n,i=t)=>e.render(i,r)):e.render(t,n)}var pd=class{mesh=new z(new ht,new H({transparent:!0,vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2,forceSinglePass:!0}));capacity=0;count=0;tint=new U;constructor(){this.mesh.frustumCulled=!1,this.mesh.material.onBeforeCompile=e=>{e.vertexShader=`attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;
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
        `)}}blend;begin(e,t,n){this.blend=n,this.count=0,this.mesh.renderOrder=t;let r=this.mesh.material;!!r.map!=!!e&&(r.needsUpdate=!0),r.defines??={};let i=e?.colorSpace===``;i!==!!r.defines.CANVAS_UPLOAD&&(i?r.defines.CANVAS_UPLOAD=1:delete r.defines.CANVAS_UPLOAD,r.needsUpdate=!0),r.map=e,r.blending=n===`multiply`?5:n===`additive`?2:1,r.blendSrc=208,r.blendDst=205,r.blendSrcAlpha=201,r.premultipliedAlpha!==(n===`multiply`)&&(r.premultipliedAlpha=n===`multiply`,r.needsUpdate=!0)}append(e){let{x:t,y:n,width:r,height:i,clip:a,crop:o,image:s}=e,c=a?Math.max(t,a[0]):t,l=a?Math.max(n,a[1]):n,u=a?Math.min(t+r,a[0]+a[2]):t+r,d=a?Math.min(n+i,a[1]+a[3]):n+i;if(c>=u||l>=d)return;this.count===this.capacity&&this.grow();let{position:f,uv:p,color:m}=this.mesh.geometry.attributes,h=this.count++*4;f.setXYZ(h,c,l,0),f.setXYZ(h+1,c,d,0),f.setXYZ(h+2,u,d,0),f.setXYZ(h+3,u,l,0);let{coverage:g,clipA:_,clipB:v}=this.mesh.geometry.attributes,y=e.polygon;for(let t=h;t<h+4;t++){y?(_.setXYZW(t,y[0],y[1],y[2],y[3]),v.setXYZW(t,y[4],y[5],y[6],y[7])):(_.setXYZW(t,0,0,0,0),v.setXYZW(t,0,0,0,0));let n=e.circle;n?g.setXYZW(t,f.getX(t)-n[0],f.getY(t)-n[1],n[2],n[3]):g.setXYZW(t,0,0,0,0)}if(e.transform){let t=e.transform,n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5];for(let e=h;e<h+4;e++){let t=f.getX(e),c=f.getY(e);f.setXY(e,n*t+i*c+o,r*t+a*c+s)}}let b=s&&`naturalWidth`in s?s.naturalWidth:s?.width??1,x=s&&`naturalHeight`in s?s.naturalHeight:s?.height??1,S=o?.[0]??0,C=o?.[1]??0,w=o?.[2]??b,T=o?.[3]??x,E=(S+(c-t)/r*w)/b,D=(S+(u-t)/r*w)/b,O=(C+(l-n)/i*T)/x,k=(C+(d-n)/i*T)/x;p.setXY(h,E,O),p.setXY(h+1,E,k),p.setXY(h+2,D,k),p.setXY(h+3,D,O),this.tint.setHex(e.color??0xffffff);for(let t=h;t<h+4;t++)m.setXYZW(t,this.tint.r,this.tint.g,this.tint.b,e.opacity??1)}grow(){this.capacity=Math.max(2,this.capacity*2);let e=new ht,t=this.mesh.geometry;for(let[n,r]of[[`position`,3],[`color`,4],[`coverage`,4],[`clipA`,4],[`clipB`,4],[`uv`,2]]){let i=new Float32Array(4*r*this.capacity);t.attributes[n]&&i.set(t.attributes[n].array),e.setAttribute(n,new V(i,r).setUsage(en))}let n=new Uint32Array(6*this.capacity);for(let e=0;e<this.capacity;e++){let t=4*e;n.set([t,t+1,t+2,t,t+2,t+3],6*e)}e.setIndex(new V(n,1)),this.mesh.geometry=e,t.dispose()}finish(){let e=this.mesh.geometry;this.mesh.visible=this.count>0,e.setDrawRange(0,6*this.count);let{position:t,color:n,coverage:r,uv:i,clipA:a,clipB:o}=e.attributes;a.needsUpdate=o.needsUpdate=!0,t.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}},md=class{renderer;scene=new rn;camera=new ce(0,1,0,1,0,2);batches=[];linearKeys=new WeakMap;textures=new Map;used=new Set;targets=new Map;surfaces=new Map;ray=new st;worldCamera;cursor=0;effects;constructor(e){this.renderer=e,this.camera.position.z=1}texture(e){if(!e.image&&e.text===void 0)return null;let t=e.image??JSON.stringify([e.text,e.font,e.width,e.height,e.smoothing]);e.image&&e.smoothing&&(t=this.linearKeys.get(e.image)??{},this.linearKeys.set(e.image,t));let n=!this.used.has(t);this.used.add(t);let i=this.textures.get(t);if(i){if(e.dynamic&&e.image&&n){let t=e.image;(i.userData.width!==t.width||i.userData.height!==t.height)&&i.dispose(),i.needsUpdate=!0}return e.image&&(i.userData.width=e.image.width,i.userData.height=e.image.height),i}let a=e.image;if(!a){let t=this.renderer.domElement.ownerDocument.createElement(`canvas`);t.width=Math.ceil(e.width),t.height=Math.ceil(e.height);let n=t.getContext(`2d`);if(!n)throw Error(`Cannot rasterize text`);n.font=e.font??`16px sans-serif`,n.fillStyle=`#fff`,n.textBaseline=`middle`,n.fillText(e.text,0,t.height/2,t.width),a=t}let o=new r(a);return o.userData.width=a.width,o.userData.height=a.height,o.flipY=!1,o.premultiplyAlpha=!!e.dynamic&&!e.smoothing,o.colorSpace=o.premultiplyAlpha?``:sn,o.generateMipmaps=!1,o.magFilter=o.minFilter=e.smoothing?ee:B,o.needsUpdate=!0,this.textures.set(t,o),o}draw(e){let t=this.cursor,n;for(let t of e.items){if(!t.width||!t.height||t.opacity===0)continue;let e=this.texture(t);n&&n.mesh.material.map===e&&n.blend===(t.blend??`normal`)||((n=this.batches[this.cursor]??=new pd).begin(e,this.cursor++,t.blend??`normal`),this.scene.add(n.mesh)),n.append(t)}for(let e=t;e<this.cursor;e++)this.batches[e].finish();this.camera.right=e.width,this.camera.bottom=e.height,this.camera.updateProjectionMatrix();try{this.renderer.render(this.scene,this.camera)}finally{this.scene.clear()}e.effects&&(this.effects??=new ld).draw(this.renderer,e)}pick(e,t,n){if(!this.worldCamera||!this.surfaces.size||!(e>=0&&e<=1&&t>=0&&t<=1))return null;this.ray.setFromCamera(new M(2*e-1,1-2*t),this.worldCamera);let r=this.ray.intersectObjects(n.children,!0).find(e=>e.object instanceof z&&e.object.visible);if(!r?.uv)return null;let i=this.surfaces.get(r.object);if(!i)return null;let a=this.targets.get(i);return{node:i,x:r.uv.x*a.width,y:(1-r.uv.y)*a.height}}screen(e,t){let n=this.targets.get(e.node);n||(n=new te(e.width,e.height,{depthBuffer:!1,magFilter:B,minFilter:B}),this.targets.set(e.node,n)),n.setSize(e.width,e.height),this.surfaces.set(t,e.node),this.renderer.setRenderTarget(n),this.draw(e),this.renderer.setRenderTarget(null);let r=t.material;r.emissiveMap||(r.needsUpdate=!0),r.emissiveMap=n.texture,r.emissive.setHex(0xffffff),r.color.setHex(0)}render(e,t,n,r,i){this.surfaces.clear(),this.worldCamera=t;let a=this.renderer;if(!n.overlays?.length&&!n.screens?.length){this.dispose(),fd(a,e,t);return}let o=a.autoClear,s=a.info.autoReset;a.info.autoReset=!1,a.info.reset();try{let o=new Set;for(let e of n.screens??[])o.add(e.node),this.screen(e,r(e.node));for(let[e,t]of this.targets)o.has(e)||(t.dispose(),this.targets.delete(e));fd(a,e,t),a.autoClear=!1,n.overlays?.length&&a.clearDepth();for(let e of n.overlays??[])i&&e.capture===!1||this.draw(e)}finally{a.setRenderTarget(null),a.autoClear=o,a.info.autoReset=s,this.end()}}end(){for(;this.batches.length>this.cursor;)this.batches.pop().dispose();this.cursor=0;for(let[e,t]of this.textures)this.used.has(e)||(t.dispose(),this.textures.delete(e));this.used.clear()}dispose(){this.cursor=0,this.used.clear(),this.end();for(let e of this.targets.values())e.dispose();this.targets.clear(),this.surfaces.clear(),this.effects?.dispose(),this.effects=void 0,this.worldCamera=void 0}};function hd(e){let t=e.userData.surface;if(t===`skin`||t===`eye`||t===`hair`||t===`oral`||t===`fabric`||t===`standard`)return t;let n=e.name;return/^(bodySkin|paleSkin|headSkin)$/.test(n)?`skin`:n===`eyeBallMat`?`eye`:n===`teethMat`||n===`tongueMat`?`oral`:/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(n)?`hair`:/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(n)?`fabric`:`standard`}function gd(e,t){let n=e.clone(!1);n.name=``,n.position.set(0,0,0),n.quaternion.identity(),n.scale.setScalar(1),n.updateMatrix(),n.morphTargetInfluences=e.morphTargetInfluences,n.castShadow=!1,n.onBeforeRender=()=>{n.receiveShadow=e.receiveShadow};let r=t.clone();return r.transparent=!0,r.depthWrite=!1,r.forceSinglePass=!0,r.alphaTest=.05,r.color=t.color,_d(r,`hair`,!0),n.material=r,e.add(n),r}function _d(e,t,n=!1){!n&&t===`hair`&&e.alphaTest>0&&(e.alphaTest=.62),e.customProgramCacheKey=()=>`studio-1-`+t+(n?`-tips`:``),e.onBeforeCompile=e=>{let r=(t,n)=>{let r=`#include <`+t+`>`;if(!e.fragmentShader.includes(r))throw Error(`Missing studio hook `+t);e.fragmentShader=e.fragmentShader.replace(r,n+`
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
    `)}}function ef(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey(),i=e instanceof gt;e.customProgramCacheKey=()=>r+`-live-fit-1`,e.onBeforeCompile=(e,r)=>{n(e,r),e.uniforms.liveFit={value:t};let a=`uniform float liveFit[10];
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
    `)}}var tf=class{atlas={value:null};style={value:0};grayscale={value:!1};update(e,t){let{instances:n,palette:r,style:i=`material`}=e,a=[`material`,`cel`,`clay`].indexOf(i);if(a<0)throw RangeError(`Invalid live style`);if(!r.length||r.length%16||!r.every(Number.isFinite))throw RangeError(`Invalid skin palette`);if(n){let e=r.length+16;if(e/4>t||n.length>t)throw RangeError(`Live cast exceeds texture limit`);for(let e of n)if(e.model.length!==16||e.palette.length!==r.length||!e.model.every(Number.isFinite)||!e.palette.every(Number.isFinite))throw RangeError(`Invalid live actor matrix or palette`);if(n.length){let t=e/4,r=this.atlas.value;(!r||r.image.width!==t||r.image.height<n.length)&&(r?.dispose(),r=new on(new Float32Array(e*n.length),t,n.length,w,rt),this.atlas.value=r);let i=r.image.data;n.forEach(({model:t,palette:n},r)=>{i.set(t,r*e),i.set(n,r*e+16)}),r.needsUpdate=!0}}else this.dispose();this.style.value=a,this.grayscale.value=!!e.grayscale}bind(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey()+(t?`-cast`:`-solo`);e.customProgramCacheKey=()=>r,e.onBeforeCompile=(r,i)=>{n(r,i),t&&(r.uniforms.liveAtlas=this.atlas,r.vertexShader=r.vertexShader.replace(`#include <skinning_pars_vertex>`,`
          uniform mat4 bindMatrix, bindMatrixInverse;
          uniform highp sampler2D liveAtlas;
          mat4 liveMatrix(int x) {
            ivec2 p = ivec2(x, gl_InstanceID);
            return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
              texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
          }
          mat4 getBoneMatrix(float i) { return liveMatrix(0) * liveMatrix(4 + int(i)*4); }
        `)),e instanceof gt||(r.uniforms.liveStyle=this.style,r.uniforms.liveGray=this.grayscale,r.fragmentShader=`uniform int liveStyle; uniform bool liveGray;
`+r.fragmentShader.replace(`#include <opaque_fragment>`,`
          if (liveStyle == 1) {
            float shade = max(dot(outgoingLight,vec3(.2126,.7152,.0722)),.001);
            outgoingLight *= (floor(min(shade,1.) * 4.) + .5) / (4. * shade);
          }
          if (liveStyle == 2) outgoingLight = vec3(.81,.70,.58) * (.22 + .78 * max(0.,dot(normal,normalize(vec3(.4,.6,1.)))));
          if (liveGray) outgoingLight = vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)));
          #include <opaque_fragment>
        `))}}dispose(){this.atlas.value?.dispose(),this.atlas.value=null}},nf=class{studio;draw=new tf;crowd=!1;group=new v;maps=new Map;parts;skeleton;lines;fit=new Float32Array(10);retired=[];tips=[];meshes=[];constructor(e,t){this.studio=t,e.add(this.group)}rebuild(e,t,n){if(!t||!Number.isInteger(t))throw RangeError(`Invalid skin palette`);for(let n of e){let e=n.positions.length/3;if(n.joints.some(e=>e>=t))throw RangeError(`Live joint outside palette`);if(n.fitField&&n.fitField.length!==e*40||!Number.isInteger(e)||n.normals.length!==e*3||n.uvs.length!==e*2||n.joints.length!==e*4||n.weights.length!==e*4||n.colors&&n.colors.length!==e*3)throw RangeError(`Inconsistent skin attributes`)}this.clearGeometry(),this.crowd=n;let i=new Set,o=(e,t=!1)=>{if(!e)return null;i.add(e);let n=this.maps.get(e);return n||(n=new r(e),n.flipY=!1,this.studio&&(n.wrapS=n.wrapT=he),t&&(n.colorSpace=sn),n.needsUpdate=!0,this.maps.set(e,n)),n},s=new tn(Array.from({length:t},()=>new at));this.skeleton=s;for(let t of e){let e=n?new h:new ht;e.setIndex(new V(t.indices,1)),e.setAttribute(`position`,new V(t.positions,3).setUsage(en)),e.setAttribute(`normal`,new V(t.normals,3).setUsage(en)),e.setAttribute(`uv`,new V(t.uvs,2)),e.setAttribute(`skinIndex`,new V(t.joints,4)),e.setAttribute(`skinWeight`,new V(t.weights,4)),t.colors&&e.setAttribute(`color`,new V(t.colors,3));let r=o(t.metalRough),i=new ct({vertexColors:!!t.colors,side:2,alphaTest:t.cutoff??0,roughness:t.roughness??.72,metalness:t.metallic??0,map:o(t.albedo,!0),normalMap:o(t.normal),metalnessMap:r,roughnessMap:r});t.color&&i.color.setRGB(...t.color),this.studio&&_d(i,t.surface??hd(i));let c=new u(e,i);c.bind(s,new pt),c.frustumCulled=!1,c.castShadow=c.receiveShadow=!0;let l=this.studio&&t.surface===`hair`&&i.alphaTest>0?gd(c,i):void 0;if(l&&this.tips.push(l),t.fitField){let n=new a(t.fitField,40);for(let t=0;t<10;t++)e.setAttribute(`field`+t,new N(n,4,4*t));ef(i,this.fit),l&&ef(l,this.fit)}if(this.draw.bind(i,n),l&&this.draw.bind(l,n),n||t.fitField){let e=new gt({depthPacking:b});t.fitField&&ef(e,this.fit),this.draw.bind(e,n),c.customDepthMaterial=e}this.group.add(c),this.meshes.push(c)}for(let[e,t]of this.maps)i.has(e)||(t.dispose(),this.maps.delete(e));this.parts=e}sync(e,t){let{parts:n,palette:r,changed:i,segments:a}=e;if(a&&(a.length%6||!a.every(Number.isFinite)))throw RangeError(`Expected finite diagnostic line endpoint pairs`);this.draw.update(e,t);let o=e.instances!==void 0;if(e.fitWeights){if(e.fitWeights.length!==10||!e.fitWeights.every(Number.isFinite)||e.fitWeights[9]<=0)throw RangeError(`Invalid fit weights`);this.fit.set(e.fitWeights)}else this.fit.fill(0);let s=r.length/16;(this.parts!==n||this.skeleton?.bones.length!==s||this.crowd!==o)&&this.rebuild(n,s,o),this.skeleton.bones.forEach((e,t)=>e.matrixWorld.fromArray(r,t*16));for(let t of this.tips)t.visible=!e.wireframe;if(this.meshes.forEach((t,n)=>{t.visible=e.instances?.length!==0,t.geometry instanceof h&&(t.geometry.instanceCount=e.instances.length),t.material.wireframe=!!e.wireframe,(!i||i.includes(n))&&(t.geometry.attributes.position.needsUpdate=!0,t.geometry.attributes.normal.needsUpdate=!0)}),a?.length){this.lines||(this.lines=new I(new ht,new lt({color:6815707,depthTest:!1,depthWrite:!1,transparent:!0})),this.lines.renderOrder=100,this.lines.frustumCulled=!1,this.group.add(this.lines));let e=this.lines.geometry.attributes.position;(!e||e.array.length<a.length)&&(this.lines.geometry.dispose(),this.lines.geometry=new ht,e=new V(new Float32Array(a.length),3).setUsage(en),this.lines.geometry.setAttribute(`position`,e)),this.lines.geometry.setDrawRange(0,a.length/3),e.array.set(a),e.needsUpdate=!0}this.lines&&(this.lines.visible=!!a?.length&&e.instances?.length!==0)}clearGeometry(){this.group.clear(),this.retired.push(...this.tips),this.tips=[];for(let e of this.meshes)e.geometry.dispose(),this.retired.push(e.material),e.customDepthMaterial instanceof gt&&this.retired.push(e.customDepthMaterial);this.meshes=[],this.skeleton?.dispose(),this.lines?.geometry.dispose(),this.lines?.material.dispose(),this.lines=this.skeleton=this.parts=void 0}releaseRetired(){for(let e of this.retired)e.dispose();this.retired.length=0}dispose(){this.group.removeFromParent(),this.clearGeometry(),this.draw.dispose(),this.releaseRetired();for(let e of this.maps.values())e.dispose();this.maps.clear()}};function Y(e,t){if(!e)throw Error(`Invalid or unsupported GLB `+t)}function rf(e){return Number.isSafeInteger(e)&&e>=0}function af(e,t,n){return Y(Array.isArray(e)&&rf(t)&&t<e.length,n+` index `+t),e[t]}function of(e){let t=new DataView(e),n=e=>t.getUint32(e,!0);Y(e.byteLength>=32&&n(0)===0x46546c67&&n(4)===2,`header`),Y(n(8)===e.byteLength,`file size`);let r=28+n(12);Y(r<=e.byteLength&&r%4==0&&n(16)===0x4e4f534a,`JSON chunk`),Y(n(r-4)===5130562&&r+n(r-8)===e.byteLength&&e.byteLength%4==0,`binary chunk`);let i=JSON.parse(new TextDecoder(`utf-8`,{fatal:!0}).decode(new Uint8Array(e,20,r-28)));return Y(i?.asset?.version===`2.0`,`asset version`),{doc:i,bin:r,data:t}}function sf(e){let{doc:t,bin:n,data:r}=of(e);Y(!t.extensionsRequired?.length,`required extensions `+t.extensionsRequired),Y(t.buffers?.length===1&&t.buffers[0].uri===void 0,`external buffer`);let i=t.buffers[0].byteLength;Y(rf(i)&&Math.ceil(i/4)*4===e.byteLength-n,`buffer size`);for(let e of t.bufferViews){let t=e.byteOffset??0;Y(e.buffer===0&&rf(t)&&rf(e.byteLength)&&e.byteLength>0&&t+e.byteLength<=i,`buffer view bounds`)}let a=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),o=new Map([[`SCALAR`,1],[`VEC2`,2],[`VEC3`,3],[`VEC4`,4],[`MAT4`,16]]),s=new Map,c=new Set;for(let e of t.meshes)for(let n of e.primitives){for(let e of Object.values(n.attributes))c.add(e);n.indices!==void 0&&c.add(n.indices);for(let e of n.targets??[])for(let[r,i]of Object.entries(e)){Y([`POSITION`,`NORMAL`].includes(r),`morph attribute`);let e=af(t.accessors,i,`morph target`),a=af(t.accessors,n.attributes.POSITION,`morph base`).count;Y(e.count===a&&e.type===`VEC3`&&e.componentType===5126,`morph layout`),s.set(i,a)}}for(let e of t.animations??[])for(let t of e.samplers)c.add(t.input),c.add(t.output);let l=0,u=t.accessors.map((e,i)=>{if(e.sparse){let{count:o,indices:u,values:d}=e.sparse;Y(!c.has(i)&&s.has(i)&&e.bufferView===void 0&&!e.byteOffset&&rf(o)&&o>0&&o<=e.count,`sparse morph layout`),l+=e.count*12,Y(l<=536870912,`sparse expansion budget`);let f=(e,r,i)=>{let a=af(t.bufferViews,e.bufferView,`sparse view`),s=e.byteOffset??0,c=n+(a.byteOffset??0)+s;return Y(!a.byteStride&&rf(s)&&c%i===0&&s+r*o<=a.byteLength,`sparse bounds`),c},p=a.get(u.componentType);Y(p&&[5121,5123,5125].includes(u.componentType),`sparse indices`);let m=f(u,p,p),h=f(d,12,4),g=-1;for(let t=0;t<o;t++){let n=m+t*p,i=p===1?r.getUint8(n):p===2?r.getUint16(n,!0):r.getUint32(n,!0);Y(i>g&&i<e.count,`sparse index order`),g=i;for(let e=0;e<3;e++)Y(Number.isFinite(r.getFloat32(h+12*t+4*e,!0)),`sparse delta`)}return{...e,start:0,stride:12,width:4}}let u=af(t.bufferViews,e.bufferView,`accessor buffer view`),d=a.get(e.componentType),f=o.get(e.type);Y(d&&f&&!e.sparse&&rf(e.count)&&e.count>0,`accessor layout`);let p=e.byteOffset??0,m=u.byteStride??d*f,h=n+(u.byteOffset??0)+p;if(Y(rf(p)&&h%d===0&&rf(m)&&m>=d*f&&m%d===0&&p+(e.count-1)*m+d*f<=u.byteLength,`accessor bounds`),s.has(i))for(let t=0;t<e.count;t++)for(let e=0;e<3;e++)Y(Number.isFinite(r.getFloat32(h+m*t+4*e,!0)),`morph delta`);return{...e,start:h,stride:m,width:d}});for(let e of t.images??[])Y(e.uri===void 0&&[`image/png`,`image/jpeg`].includes(e.mimeType),`external or unsupported image`),af(t.bufferViews,e.bufferView,`image buffer view`);for(let e of t.textures??[])af(t.images,e.source,`texture image`),e.sampler!==void 0&&af(t.samplers,e.sampler,`texture sampler`);for(let e of t.materials??[])for(let n of[e,e.pbrMetallicRoughness??{}])for(let[e,r]of Object.entries(n))e.endsWith(`Texture`)&&af(t.textures,r?.index,e);Y(t.scenes.length===1,`multiple scenes`);let d=new Map;t.nodes.forEach((e,n)=>{for(let r of e.children??[])af(t.nodes,r,`child`),Y(!d.has(r),`multiple parents`),d.set(r,n)});let f=new Set,p=(e,n)=>{af(t.nodes,e,`node`),Y(n<256&&!f.has(e),`cyclic or deep hierarchy`),f.add(e);for(let r of t.nodes[e].children??[])p(r,n+1)};for(let e of af(t.scenes,t.scene??0,`scene`).nodes)Y(!d.has(e),`scene root`),p(e,0);Y(f.size===t.nodes.length,`detached or cyclic hierarchy`);for(let e of t.skins??[]){Y(e.joints.length&&new Set(e.joints).size===e.joints.length,`skin joints`);for(let t of e.joints)Y(f.has(t),`skin joint node `+t);if(e.skeleton!==void 0&&Y(f.has(e.skeleton),`skeleton root`),e.inverseBindMatrices!==void 0){let t=af(u,e.inverseBindMatrices,`bind matrices`);Y(t.type===`MAT4`&&t.componentType===5126&&t.count===e.joints.length,`bind matrices`)}}for(let e of t.nodes){let n=e.skin===void 0?void 0:af(t.skins,e.skin,`skin`);if(e.mesh!==void 0)for(let i of af(t.meshes,e.mesh,`mesh`).primitives){i.material!==void 0&&af(t.materials,i.material,`material`),i.indices!==void 0&&af(u,i.indices,`indices`);let e=af(u,i.attributes.POSITION,`POSITION`).count;for(let[t,n]of Object.entries(i.attributes))Y(af(u,n,t).count===e,t+` count`);if(!n)continue;let a=af(u,i.attributes.JOINTS_0,`JOINTS_0`),o=af(u,i.attributes.WEIGHTS_0,`WEIGHTS_0`);Y(o.type===`VEC4`&&a.type===`VEC4`&&!a.normalized&&[5121,5123].includes(a.componentType),`joint layout`);let s=o.componentType===5126;Y(s?!o.normalized:o.normalized&&[5121,5123].includes(o.componentType),`weight layout`);for(let t=0;t<e;t++){let e=0;for(let i=0;i<4;i++){let c=a.start+t*a.stride+i*a.width;Y((a.width===1?r.getUint8(c):r.getUint16(c,!0))<n.joints.length,`JOINTS_0 palette index`);let l=o.start+t*o.stride+i*o.width,u=s?r.getFloat32(l,!0):o.width===1?r.getUint8(l)/255:r.getUint16(l,!0)/65535;Y(Number.isFinite(u)&&u>=0&&u<=1,`skin weight`),e+=u}Y(Math.abs(e-1)<.01,`skin weight sum`)}}}for(let e of t.animations??[]){for(let t of e.samplers)af(u,t.input,`animation input`),af(u,t.output,`animation output`);for(let t of e.channels)af(e.samplers,t.sampler,`animation sampler`),Y(f.has(t.target.node),`animation target`)}return{clips:(t.animations??[]).map((e,t)=>e.name||`animation_`+t)}}function X(e,t){if(!e)throw RangeError(`Invalid 3D `+t)}function cf(e){X(e.length===3&&e.every(Number.isFinite),`vector`)}function lf(e){X(Number.isInteger(e)&&e>=0&&e<=0xffffff,`color`)}function uf(e,t){X([e.width,e.height].every(e=>Number.isFinite(e)&&e>0&&e<=t),`screen dimensions`);let n=e.effects;if(n){for(let e of[n.darkness,n.vignette,n.glow])e!==void 0&&X(Number.isFinite(e)&&e>=0&&e<=1,`effect strength`);lf(n.ambient??0),lf(n.tint??0xffffff);for(let e of n.lights??[])X([e.x,e.y,e.radius,e.intensity].every(Number.isFinite)&&e.radius>0&&e.intensity>=0&&e.intensity<=1,`point light`),lf(e.color)}for(let n of e.items){if(n.circle&&X(n.circle.length===4&&n.circle.every(Number.isFinite),`circle`),n.polygon){X(n.polygon.length===8,`polygon`);for(let e=0;e<8;e++)X(Number.isFinite(n.polygon[e]),`polygon`)}n.transform&&X(n.transform.length===6&&n.transform.every(Number.isFinite),`transform`),n.blend!==void 0&&X(n.blend===`normal`||n.blend===`additive`||n.blend===`multiply`,`blend`),X(Number.isFinite(n.x)&&Number.isFinite(n.y)&&Number.isFinite(n.width)&&Number.isFinite(n.height)&&n.width>=0&&n.height>=0,`screen bounds`),lf(n.color??0xffffff);let e=n.opacity??1;if(X(Number.isFinite(e)&&e>=0&&e<=1,`opacity`),X(!(n.image&&n.text!==void 0),`ambiguous sprite`),n.text!==void 0&&X(typeof n.text==`string`&&n.width<=t&&n.height<=t,`text`),n.clip&&X(n.clip.length===4&&n.clip.every(Number.isFinite)&&n.clip[2]>=0&&n.clip[3]>=0,`clip`),n.crop){let[e,t,r,i]=n.crop;X(!!n.image&&n.crop.every(Number.isFinite)&&e>=0&&t>=0&&r>0&&i>0&&e+r<=(`naturalWidth`in n.image?n.image.naturalWidth:n.image.width)&&t+i<=(`naturalHeight`in n.image?n.image.naturalHeight:n.image.height),`atlas crop`)}}}function df(e,t=1/0){let n=e.camera;cf(n.position),cf(n.target),X(n.position.some((e,t)=>e!==n.target[t]),`camera direction`);let r=n.near??.05,i=n.far??500;X(r>0&&i>r&&Number.isFinite(i),`clip range`),X(n.kind===`perspective`?n.fov>0&&n.fov<Math.PI:n.kind===`orthographic`&&n.height>0&&Number.isFinite(n.height),`projection`),lf(e.background??0);let a=e.ambient??1;X(Number.isFinite(a)&&a>=0,`ambient`),e.sun&&(cf(e.sun.position),X(e.sun.position.some(e=>e!==0)&&e.sun.intensity>=0&&Number.isFinite(e.sun.intensity),`sun`));for(let t of e.actors??[])t.position&&cf(t.position),t.rotation&&cf(t.rotation),t.scale!==void 0&&X(Number.isFinite(t.scale)&&t.scale>0,`actor scale`);X(!(e.live&&e.liveGroups),`ambiguous live groups`);let o=new Map;for(let t of e.nodes){X(!!t.id&&!o.has(t.id),`node ID`),X([`group`,`box`,`sphere`].includes(t.shape),`shape`),o.set(t.id,t),t.position&&cf(t.position),t.rotation&&cf(t.rotation),t.scale&&(cf(t.scale),X(t.scale.every(e=>e>0),`scale`)),lf(t.color??0xffffff);for(let e of[t.roughness??1,t.metalness??0])X(e>=0&&e<=1,`material`)}let s=new Set;for(let n of e.screens??[])X(o.get(n.node)?.shape===`box`&&!s.has(n.node),`screen node`),s.add(n.node),uf(n,t),X(Number.isInteger(n.width)&&Number.isInteger(n.height),`texture dimensions`);for(let n of e.overlays??[])uf(n,t);let c=new Set;for(let t of e.nodes){let e=new Set,n=t;for(;n&&!c.has(n.id)&&(X(!e.has(n.id),`parent cycle`),e.add(n.id),n.parent!==void 0);)n=o.get(n.parent),X(!!n,`missing parent`);for(let t of e)c.add(t)}}var ff=class extends Error{assetId;constructor(e,t,n){super(`GLB `+e+`: `+t,{cause:n}),this.assetId=e,this.name=`AssetError`}},pf=`modulepreload`,mf=function(e,t){return new URL(e,t).href},hf={},gf={},_f=function(e){return e.pathname.endsWith(`.css`)},ep=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},tp=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=mf(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=_f(i);return ep(hf,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?gf[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:pf,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete gf[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(gf[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};function np(e,t){if(e.blend&&(!e.motion||e.blend.clip===e.motion.clip||!(e.blend.weight>=0&&e.blend.weight<=1)))throw RangeError(`Invalid crossfade`);if(e.motions&&(e.motion||e.blend||!e.motions.length||new Set(e.motions.map(e=>e.clip)).size!==e.motions.length||e.motions.some(e=>!Number.isFinite(e.weight)||e.weight<0||e.weight>1)||Math.abs(e.motions.reduce((e,t)=>e+t.weight,0)-1)>1e-6))throw RangeError(`Invalid weighted motions`);for(let n of[...e.motions??[],e.motion,e.blend])if(n&&(!Number.isFinite(n.seconds)||!t.clips.some(e=>e.name===n.clip)))throw new ff(e.asset,`invalid clip or seconds for `+n.clip);for(let[n,r]of Object.entries(e.morphs??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r)||Math.abs(r)>1)throw new ff(e.asset,`invalid morph `+n);for(let[n,r]of Object.entries(e.jointOffsets??{}))if(!t.joints.includes(n)||!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite))throw new ff(e.asset,`invalid joint `+n);for(let[n,r]of Object.entries(e.colors??{}))if(!t.materials.includes(n)||!Number.isInteger(r)||r<0||r>0xffffff)throw new ff(e.asset,`invalid material override `+n)}function rp(e){let t=new Set,n=new Set,i=[],a=[],o=new Set;e.traverse(e=>{if(e instanceof at&&a.push(e),e instanceof u&&o.add(e.skeleton),e instanceof z){i.push(e);for(let n of Array.isArray(e.material)?e.material:[e.material])t.add(n)}});for(let e of t)for(let t of Object.values(e))t instanceof r&&n.add(t);return{meshes:i,bones:a,skins:o,materials:t,textures:n}}function ip(e,t){for(let n of e.scenes){let e=rp(n);for(let t of e.meshes)t.geometry.dispose();for(let t of e.materials)t.dispose();for(let t of e.skins)t.dispose();for(let n of e.textures)n.dispose(),t&&n.image?.close?.()}}function ap(e,t,n){let r=e.clone(e.model.scene),i=new v;i.add(r);let a=new et(r),o=new Map,{meshes:s,bones:c,skins:l}=rp(r),d=s.filter(e=>e.morphTargetInfluences&&e.morphTargetDictionary),f=[],p=new Map;function m(e){let t=e.clone();return n&&t instanceof ct&&_d(t,hd(t)),t instanceof ct&&p.set(t,t.color.clone()),t}for(let e of s)e.material=Array.isArray(e.material)?e.material.map(m):m(e.material),e instanceof u&&(e.frustumCulled=!1),n&&e.material instanceof ct&&e.material.alphaTest>0&&hd(e.material)===`hair`&&gd(e,e.material);t.add(i);let h;function g(t,n){let r=o.get(t.clip);r||(r=a.clipAction(e.model.animations.find(e=>e.name===t.clip)),o.set(t.clip,r)),r.play(),r.paused=!0;let i=r.getClip().duration;r.time=t.loop===!1?Math.min(i,Math.max(0,t.seconds)):(t.seconds%i+i)%i,r.setEffectiveWeight(n)}return{asset:e,update(e){i.position.set(...e.position??op),i.rotation.set(...e.rotation??op),i.scale.setScalar(e.scale??1),e.showSkeleton&&!h&&(h=new j(r),h.setColors(new U(6422495),new U(0xffc468)),h.frustumCulled=!1,h.renderOrder=100,t.add(h)),h&&(h.visible=!!e.showSkeleton);for(let t of s)t.castShadow=e.castShadow??!0,t.receiveShadow=e.receiveShadow??!0;for(let[t,n]of p){let r=e.colors?.[t.name];typeof r==`number`?t.color.setHex(r):t.color.copy(n)}for(let e of f)e();f.length=0;for(let e of o.values())e.setEffectiveWeight(0);if(e.motions)for(let t of e.motions)g(t,t.weight);else e.motion&&g(e.motion,1-(e.blend?.weight??0)),e.blend&&g(e.blend,e.blend.weight);a.update(0);for(let[t,n]of Object.entries(e.morphs??{}))for(let e of d){let r=e.morphTargetDictionary[t];if(!Number.isInteger(r))continue;let i=e.morphTargetInfluences,a=i[r];f.push(()=>{i[r]=a}),i[r]=n}for(let[t,n]of Object.entries(e.jointOffsets??{})){let e=c.find(e=>e.name===t),r=e.quaternion.clone();f.push(()=>e.quaternion.copy(r)),e.rotateX(n[0]),e.rotateY(n[1]),e.rotateZ(n[2])}},joints(){return i.updateMatrixWorld(!0),Object.fromEntries(c.map(e=>[e.name,new P().setFromMatrixPosition(e.matrixWorld).toArray()]))},dispose(){h?.removeFromParent(),h?.dispose(),i.removeFromParent(),a.stopAllAction(),a.uncacheRoot(r);for(let e of rp(r).materials)e.dispose();for(let e of l)e.dispose()}}}var op=[0,0,0],sp=class{scene;studio;assets=new Map;pending=new Map;actors=new Map;constructor(e,t){this.scene=e,this.studio=t}async load(e,t,n){if(!e||this.pending.has(e)||this.assets.has(e))throw new ff(e,`missing or duplicate ID`);let r=new AbortController;this.pending.set(e,r);let i=()=>r.abort(),a;n?.addEventListener(`abort`,i,{once:!0});try{n?.throwIfAborted();let i=t.slice(0);sf(i);let[{GLTFLoader:o},{clone:s}]=await Promise.all([tp(()=>import(`./GLTFLoader-DrwATcFN.js`),__vite__mapDeps([0,1]),import.meta.url),tp(()=>import(`./SkeletonUtils-1j5eGMxE.js`),__vite__mapDeps([2,1]),import.meta.url)]);r.signal.throwIfAborted();let c=new ft,l=!1;if(c.onError=()=>{l=!0},a=await new o(c).parseAsync(i,``),r.signal.throwIfAborted(),l)throw Error(`texture decode failed`);let u=rp(a.scene);if(!u.meshes.length)throw Error(`empty scene`);let d=new Set,f=a.animations.map(e=>{if(!e.name||d.has(e.name)||!Number.isFinite(e.duration)||e.duration<=0||!e.validate())throw Error(`invalid animation `+e.name);return d.add(e.name),Object.freeze({name:e.name,duration:e.duration})}),p=Object.freeze({id:e,clips:Object.freeze(f),textures:u.textures.size,morphs:Object.freeze([...new Set(u.meshes.flatMap(e=>Object.keys(e.morphTargetDictionary??{})))]),joints:Object.freeze(u.bones.map(e=>e.name)),materials:Object.freeze(Array.from(u.materials,e=>e.name))});return this.assets.set(e,{model:a,info:p,clone:s}),p}catch(t){throw a&&ip(a,!0),r.signal.aborted||n?.aborted?new DOMException(`Cancelled GLB `+e,`AbortError`):new ff(e,t instanceof Error?t.message:`decode failed`,t)}finally{n?.removeEventListener(`abort`,i),this.pending.get(e)===r&&this.pending.delete(e)}}unload(e){this.pending.get(e)?.abort(),this.pending.delete(e);let t=this.assets.get(e);if(t){for(let[e,n]of this.actors)n.asset===t&&(n.dispose(),this.actors.delete(e));ip(t.model,!0),this.assets.delete(e)}}sync(e){let t=new Set;for(let n of e){let e=this.assets.get(n.asset);if(!e)throw new ff(n.asset,`not loaded`);if(!n.id||t.has(n.id))throw RangeError(`Duplicate or empty actor ID`);t.add(n.id),np(n,e.info)}for(let[e,n]of this.actors)t.has(e)||(n.dispose(),this.actors.delete(e));for(let t of e){let e=this.assets.get(t.asset),n=this.actors.get(t.id);if(n?.asset!==e){let r=ap(e,this.scene,this.studio);n?.dispose(),this.actors.set(t.id,r),n=r}n.update(t)}}joints(e){let t=this.actors.get(e);if(!t)throw RangeError(`Unknown actor `+e);return t.joints()}reset(e){for(let e of this.pending.values())e.abort();this.pending.clear();for(let e of this.actors.values())e.dispose();this.actors.clear();for(let t of this.assets.values())ip(t.model,e);e&&this.assets.clear()}};function cp(e){let t=()=>e.ownerDocument.createElement(`canvas`),n=t();n.width=n.height=1;let r=n.getContext(`2d`);if(!r)throw Error(`Unable to measure text`);let i=dp(e,{retain2D:!0}),a,o=!0,s=1,c=1,l=1,u=[],d=[],f=[],p=[],m=0,h=0;function g(){a=void 0;for(let e=0;e<h;e++){let t=f[e];t.smoothing=t.dynamic=void 0,t.image=t.clip=t.polygon=t.crop=t.circle=t.transform=void 0}m=0,h=0,d.length&&(u=d[0].items),u.length=0,d.length=0}function _(e,t,n,r){let i=f[h];if(i)i.x=e,i.y=t,i.width=n,i.height=r;else{if(i={x:e,y:t,width:n,height:r},h>=4096)return i;f.push(i)}return h++,i}let v=new Map,y=new Set,b=new Map,x=r,S=[1,0,0,1,0,0],C=S,w=[];function T(){if(!C){let{a:e,b:t,c:n,d:r,e:i,f:a}=x.getTransform();C=e===1&&!t&&!n&&r===1&&!i&&!a?S:[e,t,n,r,i,a]}return C}let E={},D=[],O=new WeakMap,k=0,A,j,M=[];function N(e){let t=b.get(e);if(t!==void 0)return t;x.save(),x.resetTransform(),x.globalAlpha=1,x.globalCompositeOperation=`copy`,x.fillStyle=e,x.fillRect(0,0,1,1);let[n,r,i,a]=x.getImageData(0,0,1,1).data;x.restore();let o=(n*65536+r*256+i)*256+a;return b.size>=512&&b.clear(),b.set(e,o),o}function P(e){return N(e)>>>8}function ee(e,n){if(!e.width||!e.height)return;if(n!==void 0&&typeof n!=`string`){let r=O.get(n);if(!r)throw Error(`Use the Canvas presenter for pattern fills`);let{axis:i,stops:a}=r,o=i[0]===i[2],s=i[1]===i[3],c=JSON.stringify([`gradient`,i,a,e.x,e.y,e.width,e.height,l]),u=v.get(c);if(!u){u=t(),u.width=o?1:Math.ceil(e.width*l),u.height=s?1:Math.ceil(e.height*l);let n=u.getContext(`2d`);n.scale(l,l),n.translate(-e.x,-e.y);let r=n.createLinearGradient(...i);for(let[e,t]of a)r.addColorStop(e,t);n.fillStyle=r,n.fillRect(e.x,e.y,e.width,e.height),v.set(c,u)}y.add(c),e.image=u,n=void 0}let r=n===void 0?0xffffffff:N(n),i=T(),a=i[0],o=i[1],d=i[2],f=i[3],p=i[4],m=i[5],h=x.globalCompositeOperation;if(h!==`lighter`&&h!==`multiply`&&h!==`source-over`)throw Error(`Unsupported native composite `+h);if(a>0&&o===0&&d===0&&f>0&&(a*e.x+p>=s||f*e.y+m>=c||a*(e.x+e.width)+p<=0||f*(e.y+e.height)+m<=0))return;let g=E;if(E.clip&&(o!==0||d!==0||a!==1||f!==1||p!==0||m!==0)){let[e,t,n,r]=E.clip;g=o===0&&d===0&&a&&f?{...E,clip:[Math.min((e-p)/a,(e+n-p)/a),Math.min((t-m)/f,(t+r-m)/f),Math.abs(n/a),Math.abs(r/f)]}:{polygon:[e,t,e+n,t,e+n,t+r,e,t+r]}}e.clip=g.clip,e.polygon=g.polygon,e.transform=i===S?void 0:i,e.color=r>>>8,e.blend=h===`lighter`?`additive`:h===`multiply`?`multiply`:`normal`,e.opacity=x.globalAlpha*(r&255)/255,u.push(e)}function F(e,t,n,r,i=x.fillStyle){ee(_(n<0?e+n:e,r<0?t+r:t,Math.abs(n),Math.abs(r)),i)}function I(e,t,n,r){let i=x.lineWidth,a=i/2,o=x.strokeStyle;F(e-a,t-a,n+i,i,o),F(e-a,t+r-a,n+i,i,o),F(e-a,t+a,i,r-i,o),F(e+n-a,t+a,i,r-i,o)}function te(e){let n=e?x.strokeStyle:x.fillStyle;if(j){let t=j[0],r=j[1],i=j[2],a=j[3],o=e?x.lineWidth:0,s=i+o/2;if(a&&A){if(!i){F(...A);return}let e=_(...A);e.circle=[t,r,-i,0],ee(e,n)}else{let e=_(t-s,r-s,s*2,s*2);e.circle=[t,r,s,o],ee(e,n)}}else if(A&&k){let[r,i,a,o]=A,s=Math.ceil(x.lineWidth),c=JSON.stringify([`round`,a,o,k,e,x.lineWidth,n,l]),u=v.get(c);if(!u){u=t(),u.width=Math.ceil((a+2*s)*l),u.height=Math.ceil((o+2*s)*l);let r=u.getContext(`2d`);r.scale(l,l),r.lineWidth=x.lineWidth,r.fillStyle=r.strokeStyle=n,r.beginPath(),r.roundRect(s,s,a,o,k),e?r.stroke():r.fill(),v.set(c,u)}y.add(c);let d=_(r-s,i-s,u.width/l,u.height/l);d.image=u,ee(d)}else if(A)e?I(...A):F(...A);else if(e){let e=x.getLineDash(),t=e.reduce((e,t)=>e+t,0),r=x.lineDashOffset;for(let i=2;i<M.length;i+=2){let a=M[i-2],o=M[i-1],s=M[i]-a,c=M[i+1]-o,l=C;x.save();try{x.translate(a,o),x.rotate(Math.atan2(c,s)),C=void 0;let i=Math.hypot(s,c);if(!t)F(0,-x.lineWidth/2,i,x.lineWidth,n);else{if(i/t*e.length>65536)throw RangeError(`Too many line segments`);let a=-((r%t+t)%t);for(let t=0;a<i;t++){let r=a+e[t%e.length];!(t%2)&&r>0&&F(Math.max(0,a),-x.lineWidth/2,Math.min(i,r)-Math.max(0,a),x.lineWidth,n),a=r}r+=i}}finally{x.restore(),C=l}}}else if(M.length===6){let e=M[0],t=M[1],r=M[2],i=M[3],a=M[4],o=M[5],s=Math.min(e,r,a),c=Math.min(t,i,o),l=T(),u=p[m]??Array(8);m<4096&&(p[m++]=u);for(let e=0;e<6;e+=2){let t=M[e],n=M[e+1];u[e]=l[0]*t+l[2]*n+l[4],u[e+1]=l[1]*t+l[3]*n+l[5]}u[6]=u[4],u[7]=u[5];let d=_(s,c,Math.max(e,r,a)-s,Math.max(t,i,o)-c);ee(d,n),d.polygon=u}else throw Error(`Use the Canvas presenter for arbitrary paths`)}function ne(e,n,r,i,a){if(!e)return;let o=i?x.strokeStyle:x.fillStyle,s=JSON.stringify([e,x.font,x.textAlign,x.textBaseline,o,i,x.lineWidth,a,l]),c=x.measureText(e),u=Math.ceil(x.lineWidth+2),d=Math.ceil(c.actualBoundingBoxLeft)+u,f=Math.ceil(c.actualBoundingBoxAscent)+u,p=v.get(s);if(!p){p=t(),p.width=Math.ceil(Math.max(1,d+c.actualBoundingBoxRight+u)*l),p.height=Math.ceil(Math.max(1,f+c.actualBoundingBoxDescent+u)*l);let n=p.getContext(`2d`);n.scale(l,l),n.font=x.font,n.textAlign=x.textAlign,n.textBaseline=x.textBaseline,n.lineWidth=x.lineWidth,n.fillStyle=n.strokeStyle=o,i?n.strokeText(e,d,f,a):n.fillText(e,d,f,a),v.set(s,p)}y.add(s);let m=_(n-d,r-f,p.width/l,p.height/l);m.image=p,ee(m)}let re={createLinearGradient(...e){let t=x.createLinearGradient(...e),n=[];O.set(t,{axis:e,stops:n});let r=t.addColorStop.bind(t);return t.addColorStop=(e,t)=>{r(e,t),n.push([e,t])},t},roundRect(e,t,n,r,i){A=[e,t,n,r],k=i},canvas:e,save(){x.save(),D.push(E),w.push(C)},restore(){x.restore(),D.length&&(E=D.pop(),C=w.pop())},scale(e,t){x.scale(e,t),C=void 0},rotate(e){x.rotate(e),C=void 0},translate(e,t){x.translate(e,t),C=void 0},transform(e,t,n,r,i,a){x.transform(e,t,n,r,i,a),C=void 0},resetTransform(){x.resetTransform(),C=S},measureText:x.measureText.bind(x),setLineDash:x.setLineDash.bind(x),getLineDash:x.getLineDash.bind(x),getTransform:x.getTransform.bind(x),setTransform(e,t,n,r,i,a){x.setTransform(e/l,t/l,n/l,r/l,i/l,a/l),C=e===l&&!t&&!n&&r===l&&!i&&!a?S:void 0},clearRect(e,t,n,r){if(e||t||n!==s||r!==c)throw Error(`Native clear requires the whole view`);o=!0,g()},fillRect:F,strokeRect:I,beginPath(){A=j=void 0,M.length=0,k=0},closePath(){},rect(...e){A=e},arc(e,t,n,r,i,a=!1){if(Math.abs(i-r)<Math.PI*2)throw Error(`Native arc requires a full circle`);j=[e,t,n,Number(a)]},moveTo(e,t){M.length=0,M.push(e,t)},lineTo(e,t){M.push(e,t)},fill(){te(!1)},stroke(){te(!0)},clip(){let e=x.getTransform();if(A){let[e,t,n,r]=A;M=[e,t,e+n,t,e+n,t+r,e,t+r]}if(M.length!==8)throw Error(`Native clip requires a convex quad`);let t=M.map((t,n)=>{let r=n&-2,i=M[r],a=M[r+1];return n%2?e.b*i+e.d*a+e.f:e.a*i+e.c*a+e.e});if(A&&e.b===0&&e.c===0&&e.a>=0&&e.d>=0){let[e,n,r,i]=E.clip??[0,0,s,c],a=Math.max(e,t[0]),o=Math.max(n,t[1]);E={...E,clip:[a,o,Math.max(0,Math.min(e+r,t[4])-a),Math.max(0,Math.min(n+i,t[5])-o)]}}else E={...E,polygon:t}},drawImage(e,t,n,r=e.width,i=e.height,a,o,s,c){let l=_(a??t,o??n,s??r,c??i);a!==void 0&&(l.crop=[t,n,r,i]),l.image=e,l.dynamic=`getContext`in e,l.smoothing=x.imageSmoothingEnabled,ee(l)},fillText:(e,t,n,r)=>ne(e,t,n,!1,r),strokeText:(e,t,n,r)=>ne(e,t,n,!0,r)};function L(e){d.push({width:s,height:c,items:u,effects:e}),u=[]}return{context:new Proxy(x,{get(e,t){if(typeof t==`string`&&Object.hasOwn(re,t))return re[t];let n=Reflect.get(e,t,e);if(typeof n!=`function`)return n;throw Error(`Use the Canvas presenter for `+String(t))},set(e,t,n){return Reflect.set(e,t,n,e)}}),view:i,draw3D(e){g(),a=e,o=!0},resize(e,t,n){s=e,c=t,l=n,i.resize(e,t,n)},lighting(e,t,n){L({ambient:P(e),darkness:t,lights:n.map(e=>({...e,color:P(e.color)}))})},flush({vignette:e,glow:t,tint:n}){let r=P(n);L(e||t||r!==0xffffff?{vignette:e,glow:t,tint:r}:void 0);try{return a?i.render({...a,background:a.background??1382950,overlays:[...a.overlays??[],...d]},{clear:o}):i.render({nodes:[],overlays:d,camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}},{clear:o})}finally{o=!1,g();for(let e of v.keys())y.has(e)||v.delete(e);y.clear()}},dispose(){g(),f.length=p.length=0,v.clear(),i.dispose()}}}var lp=class extends Error{code;constructor(e,t){super(`Maverick 3D: `+e,t),this.code=e,this.name=`ViewportError`}},up=new WeakSet;function dp(e,{studio:t=!1,retain2D:n=!1}={}){if(up.has(e))throw new lp(`surface-busy`);let r;try{let t=e.getContext(`webgl2`,{antialias:!0,alpha:!0,preserveDrawingBuffer:n});if(!t||t.isContextLost())throw Error(`A working WebGL2 surface is required`);r=new sd({canvas:e,context:t,antialias:!0})}catch(e){throw new lp(`webgl2-unavailable`,{cause:e})}up.add(e),r.shadowMap.type=2;let i=new rn,a=new md(r),s=new sp(i,t),c=[],l=new U;i.background=n?null:l,n&&r.setClearColor(0,0);let u=new o;u.shadow.mapSize.set(1024,1024),u.shadow.normalBias=.015,t&&(u.color.setRGB(1.84/1.88,1,1.94/1.88),u.shadow.intensity=.8,u.shadow.normalBias=.006,u.shadow.bias=-35e-5);let d=new W;i.add(u,d);let f,p,m=new an,h=new ce,g=new Map,_=e.width,y=e.height,b=!1,S=!1;function C(){return b?`disposed`:S?`lost`:_&&y?`ready`:`suspended`}function w(){if(b)throw new lp(`disposed`)}function T(e){e.preventDefault(),S=!0,O()}function E(){!(S=r.getContext().isContextLost())&&_&&y&&r.setSize(_,y,!1)}e.addEventListener(`webglcontextlost`,T),e.addEventListener(`webglcontextrestored`,E);function D(e){e.object.removeFromParent(),e.object instanceof z&&e.object.material.dispose()}function O(){dd.get(M)?.releaseBank?.(b),a.dispose();for(let e of c)e.dispose();c.length=0,s.reset(b);for(let e of g.values())D(e);g.clear(),f?.dispose(),p?.dispose(),f=p=void 0,u.shadow.dispose(),u.shadow.map=null}function k(e,t){let n=new Set(e.map(e=>e.id));for(let[e,t]of g)n.has(e)||(D(t),g.delete(e));for(let t of e){let e=g.get(t.id);if(e?.shape===t.shape)continue;e&&D(e);let n=t.shape===`group`?new v:new z(t.shape===`box`?f??=new le:p??=new x(.5,32,24),new ct);g.set(t.id,{shape:t.shape,object:n})}let r=e=>e.parent===void 0?i:g.get(e.parent).object;for(let t of e){let e=g.get(t.id).object;e.parent!==r(t)&&e.removeFromParent()}for(let n of e){let e=g.get(n.id).object;e.parent||r(n).add(e),e.position.set(...n.position??fp),e.rotation.set(...n.rotation??fp),e.scale.set(...n.scale??pp),e instanceof z&&(e.material.emissiveMap&&!t?.some(e=>e.node===n.id)&&(e.material.emissiveMap=null,e.material.emissive.setHex(0),e.material.needsUpdate=!0),e.material.color.setHex(n.color??0xffffff),e.material.roughness=n.roughness??.65,e.material.metalness=n.metalness??0,e.castShadow=n.castShadow??!0,e.receiveShadow=n.receiveShadow??!0)}}function A(e){let{render:t,memory:n}=r.info;return{status:C(),draws:e?t.calls:0,triangles:e?t.triangles:0,textures:n.textures,geometries:n.geometries}}function j(e,{capture:o=!1,clear:f=!0}={}){if(w(),C()!==`ready`)return A(!1);df(e,r.capabilities.maxTextureSize),s.sync(e.actors??[]);let p=e.liveGroups??(e.live?[e.live]:[]);for(;c.length>p.length;)c.pop().dispose();p.forEach((e,n)=>{(c[n]??=new nf(i,t)).sync(e,r.capabilities.maxTextureSize)}),k(e.nodes,e.screens),l.setHex(e.background??1382950),n&&(i.background=e.background===void 0?null:l),d.intensity=e.ambient??1,u.visible=!!e.sun,u.castShadow=r.shadowMap.enabled=!!e.sun?.shadows,e.sun&&(u.position.set(...e.sun.position),u.intensity=e.sun.intensity);let v=e.camera,b=_/y,x=v.kind===`perspective`?m:h;v.kind===`perspective`?(m.fov=v.fov*180/Math.PI,m.aspect=b):(h.top=v.height/2,h.bottom=-h.top,h.right=h.top*b,h.left=-h.right),x.near=v.near??.05,x.far=v.far??500,x.position.set(...v.position),x.lookAt(...v.target),x.updateProjectionMatrix();try{n&&(r.autoClear=f),a.render(i,x,e,e=>g.get(e).object,o)}finally{for(let e of c)e.releaseRetired()}return A(!0)}let M={async loadGLB(e,t,n){if(w(),S)throw Error(`Wait for WebGL restoration before loading`);return s.load(e,t,n)},unloadGLB(e){w(),s.unload(e),dd.get(M)?.releaseBank?.(!1)},joints(e){return w(),s.joints(e)},get status(){return C()},resize(e,t,n=1){if(w(),![e,t,n].every(Number.isFinite)||e<0||t<0||n<=0)throw RangeError(`Invalid size`);let i=Math.floor(e*n),a=Math.floor(t*n);if(i>r.capabilities.maxTextureSize||a>r.capabilities.maxTextureSize)throw RangeError(`Size exceeds texture limit`);(_!==i||y!==a)&&(_=i,y=a,!S&&i&&a&&r.setSize(i,a,!1))},render:j,render2D(e,t=0){return j({nodes:[],background:t,overlays:[e],camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}})},pickScreen(e,t){return w(),C()===`ready`?a.pick(e,t,i):null},sample(e,t){if(w(),!Number.isFinite(e))throw RangeError(`Invalid time`);return C()===`ready`?j(t(e)):A(!1)},dispose(){if(!b){b=!0,e.removeEventListener(`webglcontextlost`,T),e.removeEventListener(`webglcontextrestored`,E),O();for(let e of ud.get(M)?.leases??[])e.dispose();ud.delete(M),i.clear(),dd.delete(M),r.dispose(),up.delete(e)}}};return ud.set(M,{scene:i,leases:new Set}),dd.set(M,r),M}var fp=[0,0,0],pp=[1,1,1],mp=function(e,t){return mp=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(e[n]=t[n])},mp(e,t)};function hp(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Class extends value `+String(t)+` is not a constructor or null`);mp(e,t);function n(){this.constructor=e}e.prototype=t===null?Object.create(t):(n.prototype=t.prototype,new n)}var Z=function(){return(Z=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n])Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e}).apply(this,arguments)};function gp(e,t,n,r){return new(n||=Promise)(function(i,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?i(e.value):function(e){return e instanceof n?e:new n(function(t){t(e)})}(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function _p(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(s){if(r)throw TypeError(`Generator is already executing.`);for(;o&&(o=0,s[0]&&(n=0)),n;)try{if(r=1,i&&(a=s[0]&2?i.return:s[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,s[1])).done)return a;switch(i=0,a&&(s=[s[0]&2,a.value]),s[0]){case 0:case 1:a=s;break;case 4:return n.label++,{value:s[1],done:!1};case 5:n.label++,i=s[1],s=[0];continue;case 7:s=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(s[0]===6||s[0]===2)){n=0;continue}if(s[0]===3&&(!a||s[1]>a[0]&&s[1]<a[3])){n.label=s[1];break}if(s[0]===6&&n.label<a[1]){n.label=a[1],a=s;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(s);break}a[2]&&n.ops.pop(),n.trys.pop();continue}s=t.call(e,n)}catch(e){s=[6,e],i=0}finally{r=a=0}if(s[0]&5)throw s[1];return{value:s[0]?s[1]:void 0,done:!0}}}function em(e,t,n){if(n||arguments.length===2)for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}var tm=`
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
[data-maverick-shell] dialog strong {font-size:18px}
[data-maverick-shell] [data-row]{display:flex;align-items:center;justify-content:space-between;gap:6px}
`;function nm(e,t){t===void 0&&(t={});var n=e.ownerDocument,r=t.aspectRatio;if(r!==void 0&&(!Number.isFinite(r)||r<=0))throw RangeError(`Invalid aspect ratio`);for(var i={master:1,music:1,sfx:1,renderScale:1},a=0,o=[`master`,`music`,`sfx`];a<o.length;a++){var s=o[a],c=t.volumes?.[s]??1;if(!Number.isFinite(c)||c<0||c>1)throw RangeError(`Invalid `+s+` volume`);i[s]=c}var l=n.createElement(`div`);l.dataset.maverickShell=``;var u=function(e,t,r){r===void 0&&(r=``);var i=n.createElement(t);return i.textContent=r,e.appendChild(i),i},d=function(e,t,n,r){var i=u(e,`button`,n);return i.type=`button`,i.setAttribute(`aria-label`,t),i.title=t,i.onclick=r,i};u(l,`style`,tm);var f=d(l,`Maverick options`,`Maverick ▾`,ne);f.dataset.options=``,f.setAttribute(`aria-haspopup`,`dialog`);var p=u(l,`div`);p.dataset.maverickBar=``,u(p,`span`,t.title??n.title).dataset.title=``,d(p,`Audio settings`,`Audio`,function(){var e;ne(),(e=_.querySelector(`input`))==null||e.focus()}).dataset.shortcut=``,d(p,`Graphics settings`,`Graphics`,function(){ne(),k.focus()}).dataset.shortcut=``;var m=d(p,`Maximize`,``,L);m.style.cssText=`width:42px;display:grid;place-items:center`,u(m,`span`).style.cssText=`border:1.5px solid currentColor;width:11px;height:10px`;var h=u(l,`div`);h.dataset.stage=``;var g=u(h,`div`);g.dataset.surface=``,r&&(g.style.setProperty(`--maverick-aspect`,String(r)),g.style.width=`min(100%, 100cqh * var(--maverick-aspect))`,g.style.height=`min(100%, 100cqw / var(--maverick-aspect))`);var _=u(l,`dialog`);_.setAttribute(`aria-label`,`Maverick options`);var v=u(_,`div`);v.dataset.row=``,u(v,`strong`,`Maverick options`),d(v,`Close options`,`×`,function(){return _.close()});for(var y=function(e,n){var r;i[e]=n,(r=t.onSettings)==null||r.call(t,Z({},i))},b=function(e){var t={master:`Master volume`,music:`Music`,sfx:`Sound effects`}[e],n=u(_,`label`,t),r=u(n,`output`),a=u(n,`input`);a.type=`range`,a.setAttribute(`aria-label`,t),a.min=`0`,a.max=`100`,a.value=String(Math.round(i[e]*100)),r.value=a.value+`%`,a.oninput=function(){r.value=a.value+`%`,y(e,a.valueAsNumber/100)}},x=0,S=[`master`,`music`,`sfx`];x<S.length;x++)b(S[x]);var C=t.storageKey&&`maverick.graphics.`+t.storageKey,w={};if(C)try{w=JSON.parse(n.defaultView?.localStorage.getItem(C)??`{}`)||{}}catch{}var T=[];function E(e){var r,a;if(e===void 0&&(e=!0),i.brightness!==void 0&&(g.style.filter=i.brightness===100?``:`brightness(`+i.brightness+`%)`),i.filter&&(g.style.imageRendering=i.filter),e){if(C){var o=i.renderScale,s=i.shading,c=i.brightness,l=i.shadows,u=i.filter;try{(r=n.defaultView)==null||r.localStorage.setItem(C,JSON.stringify({scale:o,shading:s,brightness:c,shadows:l,filter:u}))}catch{}}(a=t.onSettings)==null||a.call(t,Z({},i))}}function D(e,t,n,r,a){var o=u(u(_,`label`,t),`select`);o.setAttribute(`aria-label`,t),r.forEach(function(e,t){return u(o,`option`,a[t]).value=String(e)});var s=function(t){i[e]=t,o.value=String(t)},c=e===`renderScale`?w.scale:w[e];return s(r.find(function(e){return e===c})??n),T.push(function(){return s(n)}),o.onchange=function(){s(r[o.selectedIndex]??n),E()},o}if(t.shading){var O=[`realistic`,`cel`,`anime`];t.shading===`original`&&O.unshift(`original`),D(`shading`,`Shading`,t.shading,O,O.map(function(e){return e===`original`?`Original`:e===`anime`?`Anime`:e===`cel`?`Cel`:`Realistic`}))}var k=D(`renderScale`,`Render scale`,1,[1,.8,.75,.65,.5],[`100%`,`80%`,`75%`,`65%`,`50%`]);t.shadows!==void 0&&D(`shadows`,`Shadows`,t.shadows,[!0,!1],[`On`,`Off`]),t.brightness!==void 0&&D(`brightness`,`Brightness`,t.brightness,[85,100,115],[`85%`,`100%`,`115%`]),t.filter&&D(`filter`,`Pixel filtering`,t.filter,[`pixelated`,`auto`],[`Pixelated`,`Smooth`]),d(_,`Reset graphics`,`Reset graphics`,function(){T.forEach(function(e){return e()}),E()}).style.marginBottom=`16px`,E(!1);var A=u(_,`div`);A.dataset.row=``,u(A,`span`,`Display mode`);var j=d(A,`Fullscreen`,`Fullscreen`,L),M=!1,N=!1,P=!1,ee=!1,F=function(){return n.fullscreenElement===l||M};function I(){l.toggleAttribute(`data-full`,F()),j.textContent=F()?`Windowed`:`Fullscreen`,j.setAttribute(`aria-label`,j.textContent),j.title=j.textContent}function te(){N||(g.querySelector(`canvas`)??f).focus({preventScroll:!0})}function ne(){var e;N||_.open||(f.setAttribute(`aria-expanded`,`true`),_.showModal(),ee=!0,(e=t.onMenuChange)==null||e.call(t,!0))}_.onclose=function(){var e;!_.open&&ee&&(f.setAttribute(`aria-expanded`,`false`),ee=!1,(e=t.onMenuChange)==null||e.call(t,!1),te())};function re(e){return gp(this,void 0,void 0,function(){return _p(this,function(t){switch(t.label){case 0:if(N||P||e===F())return[2];P=!0,t.label=1;case 1:if(t.trys.push([1,,11,12]),_.open&&_.close(),!e)return[3,8];t.label=2;case 2:return t.trys.push([2,4,,5]),[4,l.requestFullscreen()];case 3:return t.sent(),[3,5];case 4:return t.sent(),M=!N,[3,5];case 5:return N&&n.fullscreenElement===l?[4,n.exitFullscreen()]:[3,7];case 6:t.sent(),t.label=7;case 7:return[3,10];case 8:return M=!1,n.fullscreenElement===l?[4,n.exitFullscreen()]:[3,10];case 9:t.sent(),t.label=10;case 10:return[3,12];case 11:return P=!1,I(),te(),[7];case 12:return[2]}})})}function L(){re(!F()).catch(I)}var ie=function(e){M&&!_.open&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),L())};return n.addEventListener(`fullscreenchange`,I),n.addEventListener(`keydown`,ie,!0),e.appendChild(l),{surface:g,get settings(){return Z({},i)},get fullscreen(){return F()},setFullscreen:re,dispose:function(){var e;N||(N=!0,n.removeEventListener(`fullscreenchange`,I),n.removeEventListener(`keydown`,ie,!0),M=!1,_.open&&_.close(),_.onclose=null,n.fullscreenElement===l&&n.exitFullscreen().catch(function(){}),l.remove(),ee&&((e=t.onMenuChange)==null||e.call(t,!1)))}}}var rm=`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACIZSURBVHhe7Zt3XBbXtvf303novfdeBaQjvQsIUkR6ERCQIh0pGrFiw4IlGmONxt67sZeoiSb2HpWgRpNojMa6fjPvB2/u5ybknHvOPZ97zvt+zpvvf8+evWfWb81+1sxeew1jf/Inf/Inf/J/DX3GmAtjzI8x5s8Y688Ys2SMKfbt+O+GkrGR8Wc+voHPo2IS+MSUoXzCkHQ+fGA87+0X8NrK0uZbdXWV3L6D/p2o8fYZwF+5dpu/dutb/mb3d/ztnsfc+Rv3+K+v3uHHT5rOy2TSJ2pqahp9B/47oCQUCrtHtY3n73z/DCe/vo5TF27i9MVbOHjqAnYd+ZK27TsBZxd3XioVj+o7+O9A0LfhX4UKY2wIY8yk74HfIhYLq0zNrfgDR8/gzNW7OHDmEg6dvojDZy5i58HPsWbHIdp95EuMqKznRULRQ8aYrO85foM2YyyFMabV98C/mnATE7NrxcOreF//0MeMsaq+HRhj/RhjExhjT3Lyi3DxRjcdOXcVpy7ewukLN3Gk1wEHPseGXYdp2dpdNGveUujpGfKMsfW/Bsi+pOvqGd9LG5rH21jb3RMxlti3w78EBQWFejd3L75kRAM/cXIXrd+wgy8aXsGrqGkcYYx5iUSiaMbYXgNDU4oaGM8XlYzgd+w5RKfO36Azl27Rlds9uPPtI3zT/ZBOf32Ftuw7RtPnLqOJU+ehuLic/ANDeVsHF15RRfUoY2ywhoaSs0Ao2eLW35dfvnIdv//QaYyfPIt3cfXgpVLpmL72/VNRU1NbEBQcxZdVtfBpOWWIS8lFfctEOvb5Ocycs4DX1zfkTIzN+PqGVv6Lcxf4G3fv05HPv6I9h87QmUt3cKP7Me4/ekLfP/6RvuvpoatXbtChY2do8apt1DRmGuUOq6Sc/DKqbRrLDSuu5G1tnXgFuTKlpmbzJ06e406c/gqzFizD5M65aP5gMu83IIRXVlJe0tfOfwYiNTX11UPTc/kJHbO4IdmlGJiYhfiUPAzNLUfjuFk4cuo8rVu/jd+0fS/37aOn9Pz1Ozx/+RqHj5+hrplzaGJLG40vzKPFRRG0oyaADrWGYnu5P81JD6W27AyqLS1DcWEZFQyvoRHVLTRp+nzqmr+S65g6lz/95UXs2nuUFiz5FOOmz0dJTQuyS2tQ3TqBC4uI5dXV1Nf2hpu+Rv9vIdHT01+VOjSHnzh1LkZUN6O4oh5puaUYmjcCg1JzUVTRhNmLPsXmPcdx7NwVXLz1LY6eOotRraPh4+WNfrrqNMmV0cUPGD3fpU3ctRHEdS8g7rQ7PV3N6IsRDHnmAjhaWJB/2EAU14/F3KUbaPueIzhx+jy27jyEroWrqH3KPBSPbEHm8GoMyizC0PxSFJbVwdc/hLfQVvoy01ayr8BeeCTXTrh/iL1wW4CR6GNrZWGTiLFBfytY/1XkcunIgAFBfMuYycgrHknlta2ITUxFamoOsoZVI2t4DRWVN1Hr+Fn4+JPt2Lb3CJVWVkPH0BRiBRWYmlhgsI87pkYZYcMwHdpa5UwHJkfRoZkJ2FbjhU+Hm9HKdC3UBdnC2cEZqjrGkOoYwz0mmeZ8spmOn7qApZ9sRsesxShvmoCE/Cp4x+Uiq7CS/AaEUHxKDuXmlVKoiy2fYy3kO/2F/J4EEX9nmJD/sUrAX60U8ltyRHx7qPDnZCPB7r76/iYymSzf2NCITxuag7TsQmQNK4O9swc+238Mn65YTRERCTQ4oxSVjZPRNnYqnPt5kERBiQyMzMjBw4/sfYLIxtmNLO2dyM4njEILy6l6wQJM2bABSS1t5J+cTlaegTBxcIOlmy8cfUJg5uIDqZ4FBEb2lNU8EQtXbkRZ42T4Dq2EZWgelm8/Rrev3iB7GycKi0mimPAYzlhD5S1joiGMiZLM5IKp4brCa/P9RfybKgFxY4XEzxbxz+fLep8y/2OUlJVUetzdvfjMvBIKjoiFo7MHXbt+lziOo01rNyM0LA7BkQnQ1jEkDU1dsu/nSQ4e/qRr7UiKFg6kEBRL2q1TyXbvCfK9+wjNbzksIg5Jz17B7osrUJ27ipRyayB1DSQ1U3tYuAXAzi8KOhZOYEpacIjLgHvBeLjnd+Dg6asgcHT2i/Pk4tSfPH0CycvVjVdTlB7vY7dMJhJMaHAQcNQsBDoE4D4SoE+fvw+ZTDZFX0+Pj4xOgI1DP0pIGEpHT1+kM19dx8s3HC5dvoHIsHBiTEJmNs6wdHCDqp4JZM6+pJhSQvL6yaRS0w7lYRWkkVlEhmkF0M8ohMaQfCgOLYC0uB6yigkky20mqf9gkps7k5a5I3Rd/CEzciCmYE3RzR/izpNf8I7rvd5NLF25iZKTM8ncxIwsDA14FSV5dV+7GWNxlY5C7u00EdcrHhvYP+YAxpipXK7wwtLaltczNKOGxg9o0brd6FiwGg+++xEPfvgF3z99gTFjxkNVXRdKKprQdfKCVvRQUgqJI7GdC0n0zUhiYEliM0eSuPiT1D8aYkdvkpg7QWxoDaGRLYncgkghPIs0glJJbOFKTN2KmHMSjf70MDiOw9s3b/GOOCxbuRHN7Z0oLakmbSVFXltV+bVMJjP/jb36TjI2u8NfQD91iDhuvZhwVAF0We8fdoC1hqbmC//AEE5X14A65yympo55KGuehkMnv8aLV+/w/dOXvX8J7Nm1G45OrqSgbQZlcwdItQwhMbAimZ0HFL0jSR6WTIqpw0m9rBkKqUWQhAwmifMAkli7k1DPgoT6NiRxCCBmPAA6A6ux+XLP+/Ny9O69E+7e60F10yRUj5qE1rYOmBmZcoZ6+u9kMlGkHmNKMYbCDyYHCR53Nwl5fq2I5zZKQPuUQJ9rALes/jEHyGSytSHh0fyA4HCyt3ehj5ZvQEXrVDRMnIfOj9fjwXc/AODw9u1/GNl9r5tSh2SBCVUhNHaAzGkAZAEJpJRfR8q140i5fSbpL1lLKpMWkGL9BFLMrSFJYBKJ7PyJ6TsRU3TGgKoPcfa7X/DTk5/R3fMYPz9/BdA7fLJ6I6pHTUZ5/ThMmfYh+rt5w9bOiVdXVz9kJmeD0y2Er5dECfgD6UL+boWQo8kC0BwGWstAX4n+IQe4GJmYcelZhZyugQlSkzJo5fo9aJw0D+NnLcGcpRuwff8JPH78BK9fv8ODR0/f/yV+eslh+pyPILPxB+sfS5LEYhJlVJOoop1knctJe/0+Ek5ZDHHFOJIUNJAsu56Yawwx2wQqXbAPPc9e4cKl2zhx9jou3XyAnodPsHPnfkzt/BCjJ3ehrm0qOmYuRkJ8MlnZOMDZzp5XELKMXxdpAQYiNmOovvCXB3UCjlvNQPuE4M4o/88dIJVKP/EfEMoPjE8lJWV1TJk0HR+v2YHJc1ega+kGLF+/B1v2HsPxM5fom7sP8OjH57jR8xTX7z/DG46j3lWfS1wRWFAesdYuUt53mjy6H6P4+Rty6/mBFHefJFY9hVhEIWkOrMT8/efx47Ofcfv2PRz74irOXbuPG9/04OChY7Rw8WrMnrcMU2YvRtvE2Rg/dT7qymtIR0eXgry9eV0V+bnf2j5YT/Dg6VQhz+0VgDsjxs+TJfTb438PnsrKyq+ioxM4Z1cvMjc2w/bt+zB/2QZ0LVmHpet2Yeve4zjy+Xm63f2IuhYswZQZC/D46Ut8++QNbj96gRcchx+ev0bx9NXExq0g2ZnrZHqthwbceUw2V7tJ5dwtYnM3U//SKdh65Dy+OHsRR06ew6Wrt/Hto2f46usrKMzOp7179mHf/iNYuXoz5n/0CaZ0LkLHrI/x8dwFsDPUo0BPTziZGfU+55N6DTdnwsq9GQKeO8jAXZLQLwtF/GQb9ne9BxgwxgqNLax3+YVE/BIZE89HRsaTgaEJxQ/wo88Pn8S6rfuxav0ubNtzFMdPncfVG910t/s+JaemITEpG2PHTkP3wx/x0xsOd394hUcv8T42rNh/jrSWHKLgH37BxxxH+a/ektrhC5SyYDtt2HIAy1ZuwZJV27B++0FcvtWDL09/gbTYQeRq44B1a9ah+85dHD5wGJs3bcfijz55/zTYveoTinEyIxdrS4r2duNcrYxf2SlLd8/0Yz9xOwXg7qoRv0HGT3MTfO+hwn43Q/6Aqqp6mY9/4E/Dqhv4urEdfGPbRD49Zzh5ePtDS1OL2ouyadnsebR7zyEcPX4WJ059javXvsHrN++wfu16cnHpj5EjapGbOQx11a04f/EGfn73H07o/ukNiONw7eFThO+7DOvbP5DFubvUvPEg5s9fgaaxMzFhxkfonLcKh06ex+4t25E9MAYZEZEU5+eH3KxcvH7+DDcuXsDJw0exa8tu2rtjH+a1NWF08gB4GGlQdlB/ak0I5FcNlPJvNynw3I9+xG3V5hZ6C17KGfMM0Gc1fTX/DnV1rdN5xeX8sLIaRMYkwss3GD4DwsjNw5cstNXooxFJtLJrIU2ZOJ1OHj+Db3se4enTn8BxQGn+MDg69sPohmaMq2+h8txCVBVW4PiRU3hBHLqfvMbN71/i6RsOz1+8RtuJa2hYtA5N1W3IL21EWW07qlunY+O2g9iwZAmKYqOoPGEgdRYPRW50IOysHOjG5Yt4+fMT3LtxHRdPn8HM0a2YUV2KPU3RFGKiQMP7G9HeREbcIWPi3haA22HCfezDYCgUpvXqC9CV9AbJv4qinoFBd2j0IN4nIJyCwgdSQHAEfP2D4dDPk4Lt9WhFSSx9sf8ArflkI61YsoauXLn5fmqf/+IMRXp7QV9Xj3R19NA5bjwWTZ6E1opKtIyoxq4N2/Dkl3e4++QNrj98ge/fcPTkwUPkZRYhZWghsvIrkFvWjOWrtuKTmdNRGR+BDzKTaEtLIdUkeEJTRZmsrexp6qTJ798Jnj1+QLsWz8OcplocWLGILo4JpFp7Rsdz2Dvu6zDiMBZYb0Lb4xS4EMP3kd+xr9i/hJWlheWrQYlpfEBwRG9mhgKCwigwMAROTm40Kt6O9jRl0J5PVtHFr67Qxcs36cbNOwDeYWprMyK8PUlNVYMYE5KWnhE6RrfRptnTaX5bC2Y0NGLT8tX4/skL9DwjdD99R9dv3aPUIXlISMp6n1P4cOEKrJw4GqPT4jCnYAiOTSnDqOxgCIUCkogk5O/hSYnhEfT9/XvoOX+MPt+6Gmf3bcG13cvx3ThnfD+REfddPXGvptLLxVpYHCTHYFcruJrq8CpSNrCv2L+Et7WlFT8oMZkLCougoNAICg+PRHhoONyszLG+2InOzmzC9DHjseLDZfRDzwM8uHcPJw4cQFZcDDy8AomJZCSSqxITKZJM04TGjx5NX66eT1tmjMWy9iZsXjAXD3se4Nk7jm7dvU8JSZkUm5xPH85egBUt1ejMTcK6kVm4MK8C9blhYCIpCRVUiIkVKMDVCSHubrR77XJwrx7g5bNu/HjhEB7ODAY2WYF7MxXctyXoaWKYE6BGQz0sKdbbFW5WJrxcypL7iv1LhDjYWPI56alIiIulmOhoxEZGICooGCluhngwL4bOzGnD6MqRVFZSg/axHVi2eCW6pnTSoIgYMrd1JSZRJomaLkm0TIgp6xFTNkJjfR16dn2Es4vHYu+cMdj94Qw8+OYW3b3/mFIzh2NR52ysaanEshEZODCmAN+urKeqrDBiIjkJNAxJomUEJlclNytjSh7gjdktlbh5ZDt69i3Gq1UBoDNR4J63gvZ50MEUhtr+ukhyt6RYDwfE+3v13jxeKnqfSf6bhLnamvPjS4agJHkg5SdEUs6gSCT6e2FiohW4/Y20fnQ1cpKSkZVThPT8coxsbEddVQNioxOhoW1ITFmHpHrmJDbvD+GAHLB+0WBKxqisrsGb00vo8faJdHHVRDqxbBrdPneC1i9ciOV1JVhfPwxfdpbj0ZYWFKdHEVPQJOYcQiIbH5Ia20CqqUsm2ipUEtKPJmTF4dasLHq20hbc/Qxwd9LArTKm0+lqlGiihIFuloh0d6SA/q4YFB6GfrbWvQ5I6Cv2D4jFLMjJ0phfVBvDrW4eSF0lkdQ2NAqZnvbYWe8G7ngHJhTlIzk+kZJTMhE/OB3VtW3IKRwJz6BYEihqkEjbjGSmjiS28YMweyrkB+4Q6xdJTMuasmtb8Pb6Rrw7M52+OziXvvtyJw4umIxNY0bg8oI6+nH3GBSkRIApaJGkoIUkXTshsAmEzNqVNA2NoCFXxJhgI5xr1AX3pSe47xPB7XJD93hr7GhIoqVDfSjaUpU87G0oyNsHoUEhNDAkmLc0MuDFYrHnrzIV+sj+L9TUmIaWqtIJKz01PjvAmJ9T6EorqoJRN8CcvlkYSD1bxlNJUhJSEpIoZfAQJCUMQWNNCyLTS0i/nx8JlLRIYmBNEs9IEnomEotqg8t9QLljDTETN2KGLoipasXz706D69mH199+gS/XzMWdDR347sAsDEkIB9M0BLMOJb1j35Dyh1tJ5BJGOl4DyNlID6N8hHi0XAvcIxdwp5zxdLY1dpX6oWVILKoz0mhTbT5lOOuSnYUl+Tg7c44WZry2uuobZWXFWb/ZbMnpI/sPiMViYbmKRHxbV0mBXIzVqdpPk17tzaADM5upYFAssgcnI3twKsqz8tBc20zeAzNIzdACInV9iE2dIIvJIcW6GcS8R8J483XE3HkGFtdAAhsfYibu8B/xAT18cg/c20f46dw2XDuxlgIGxZNA14SYUzApV80lk+5fiKWPJO2AOKoaFo5zHWrgbhmD+9oYl5sVsSnXGZ15yagYHIOixHhU5ebRrglNNDXaFiYaqtBQlJGyTLxWSSLp3Zz5TwRS2e/XCv8dmnKx4I6VioybnGBC3MlazBtZjOLEOJSnpaIiLQ1zmurRWFYG5wHRJFZUh0TDABJzZ0gDkiEbs5wE4eUQ5CyksIdvYLL9LLGIMmLOgcQcgmBXOR0Pfn6By5fOwiwlD8zcmQTeMSTO+4Csb78kwdz15B/ihZ3jTcBdMQN30ww3Jiij3k2ANCcDpIX4ojItBbnx8RiWkoLKzCxsnDgWu8uC4Kwj5+UySe+OVF9iAkLi/661gKqNmnB7oqkYxhJGKxoD6O2BiZgyLBN1GckYk5+BScOysWFKO0amp8DRqR8J5aok1dDvzeyQ0MoTwrgiCJLLwLzSIBuzAW6vONgcvU6CtGZi/ilgflmwmrEVxvUzwXxiweILiY2aQ3ZXniBm5w7Ma7UH95kquMuauDtfHeMGSOCtLoa6RExeViYU4uuFEfn5KEgdgorMTLTk52Hd5PG4OzODS7aX94oM7iuKCaR75y/d+DcdoOulIzw120/Me+uIeTNFMV1bMxT3t07CtII0TCzMwNyKfGxuq8TuznZUxoXCTF+XFFS1SUnXhCTaxpAY2ULkGgzRpCUQD2sHC8iHuHoB3K59R+Y9P5P93nOk0rkKbNqnYDNXQenjLdA8ep3CLl2k5QdG4vkOxfdL13vrHNCZaoYgEw2YaqpBW12F1JXkZGliAg9Pn/ezr214McYWF6Kzogybpo3D008bMT1ah5cwVtBHl5utZxj37Je3/60DNPx1heeODxLw2VYingnEW5OcNJ+/u9jAfbW0DXNKs7CopghbWobT420z8NnUWlSEe0BZUQmq2oakbWYPRS0DkutbkMzKhaRxhZCuOkaivAZi/ROJpTRBad1RDHz4hIpfAxNecKh6yiHj5nlsPl4J7rgmuMMMtyZL0Vg7EI7FNdC3ticzA20y1FInDV19qGhoUe+izMfLnybU1WLdpHZ0VY/AitZaHOgai2cH5uN4oztvp8jW/FaYQKS8rGPZNv7i/Ud/NSEi6acmOHolR8B3+Qp5kUA0vTcX0JJoAe7xHO7zrmasrMvHgY5qurVxFj6eUI+JGaHIC7AhoViBNHUMyMjBA9qWztTrBGUzO1Kx6UfKcdmkMH4JiTtWQDi4hFjCCGIN80i2bA9qD6/FnkNDgANK4HYwnJ2kjNLBLtCrHguVlpnQ8/SHmpEZqekZkpq2HnRMbaCmbUAKCnIaFBqJ1OgYzG8fjcPzptD+aaNwfuUEPP9yHX5cm84PspZ09+7p9ApTZMxAzcrjRUDnRl6UNekvzwAjqeCjU3lC/kGhgLdTEl3pbdNkrHp9ewzPfb+Gzs2tp6urxtHZT2dQXX4mBTg5kJ2RAWmrqpCKsur7vQB9czuy8Y8hXTt3UtU2IF0bR6hZOpCCfxxJmmeTxoqD5LHkU6qYkEqnV1iA28aAtQwbx9th0JAoaKWVQ9w6D/IJc6AaMhCqxpakom9Cihq60HXsDwM7N9LQ1icFuRJpqavD1swMHo7OmFJTiju7FuGHA/Px/OIucBfGcQ0Rmr1CvXt1aCkoj1JIqOJZ5gc8c4r8owNEjKXODhXyXKeQa+8v6O0Q29vupCDcenH7JJ778TCeHF9MG2aNoaGhgeRtY0FGWuoQCwUw1jckRxsHUtPUIW09Y7L1CYPX8CZYhkaTmpYBSXQsYWhiibQAE6yZ60c440DcYWVwR/rjzIlJGHrkMFS2fQ7Zwo2k0bGQ1HPKSM3GCRoOrlC26Qe5lglp+w+EWdhg6Jnbvb+GqpoWqatrQi6TwdrYCD4OdhiZmYhbB1eBe3ET3ItdWFXnzCv9WrOgoWl0VWbg9KNA0WC+mIn/UHegmGgouP1mioB/0yLgkwwEN35tl0RZa915+egM/+z+ZeqoKqKBLg7kYmpASjIJ5BIxtNVUoK+pgYSYeHJxdCMDfSOytLAjt5RCRJY2IDXcHV1ZctzpEoPbJwK3ToAjDcpUVZlAEau2ofDSfYSfukhWC1eQTkkNaQwIJ3UrR1IzsYaSliHk/YOhM30RzNtmQd8jEHq9M0LLkNx9AuHi4g4VJWXIpBJoq6rA08YcGcE+2L9yHjjuGS5vLuZd5GxnrxC5qqqnEmN6v5f9KxqMZaxJFfLcWgFejhbyyQaC99O/t3StPiWUnty+wNemJJKvtRkZqCqRkkRIplpqZKKlDjNdbZgZGsHVzpma8oZRrKsThvtoYUmOInV/qEHcNhG4LQq42KGOiREyBNsYQNfWDSp+0aQZkwqVtEKoRaeQhnsAqTu4k4qVI6kaWZCKvhmp9POHetMMOH1+iVyHV5GxrTtUDSzJ2ScYqbnDYWRsDhNj0978A9RVVUhdrgB7YwM+vr8T1k4Zh7d31/GDnVQfMcaUf6tXlDiyt3jjv/BRFq240y7iuZ0C4hYLuI0JQr4/Y6N7S16mFGXwozLSyFBDjSRCUW82laRCGTnoaFGgsRZiLLVQ6qNLs5PV6eokHeLW64Bbw8AtZXSjTURzEjWoOH4AuXoFkIaTL2m4+UHHzQsa9v2g7OYLlcgEqPmEoFe8qo0zadi7k5aTN2n7RJB+UjFpJBeRduBAMolKJ3XPUPINT8TocTPg6uYNB8d+sLVzIGsbe7I2MyUNJTmvIBLwptpqfIi1Cb95xihuYl7YH94HRCm1i3/7mwWoibc9nijkueMiwiEJcVsZrjUyflEY4yf7ySnZmNEgA0aZtkIqchFSW4iQNhVL6fZ0OV4ul4DbJAC3juHpbAF9VinDjhpflHqYkaOWBpmaWJGRuQ0Zu3uTVVwaOQyrhkvrFHKZv5zCNu9GycmvMWDjDvLqnEue1c1wyy2HbXgSabsHkoaLD9Ts+kPR0o2kTv40uLEdk2fOh/+AcDg4ucPL2x/e3n7k5eZGelqavW9+25UVFIIVJII5qgqS1z4Wxnx5pCtvoqU27neC+2IiFJZtShHx3D4Rx91SI+5bO+K+9eb4uyE8d9oW3Alj4j7XJ+6kHsefVOW5EzJwOxXweJEcR0bKMX2gIjIdNSjMwhCexoYIc+2HxqIiCguOeB+xdcxsyNTRlZydXeDh5we/9AIkdi1G+5mz+OzhQzSePkXDuuZQbM4weAdHwNbNG3q2/aBp5QKZoTW0nbwpo24MdUyfRxFRg+DlHwz/oDB4+wYgNCwSFsZGvFwmPdG7g/2fmpSlUnsFiWi2ua7GS3MD3UO/V/xHxL6qghUfDxLzD+Yo8O/2G/H81348fymWf3eiP//zFmP+zhx1/lCtIr9siPinEf2ElGihSsEWxrDSN4apoSlsrG3h7+qEKB83RAUGIiYihprqm2h4aQV5+AaSqakFRbvY0ihvTawcLMaydB3srnDBha5EbKvyxMfpeliRqoAyN0242TuQnpkNGTv1h+/gdORVN1NsUgY5uHhSeHQsogYmIDQyBkEh4YiMjoeLSz9eKhat7CvqPVKpja6upm/f5r+IJmNRCZqCaSMd2ZY2T7b3g/5sR5UtW5quwcbFSFieFmOejAlzNJSUuFAXW7i79CNPTy/yCwhCRGQUYuMGYVBiCpKHZGJwWjalDM2lhlHj0LVgKdXUjUJGfDwmRprStVYh/bRagncnY8Ddmgx8EYtXWxXQPY5hQrAuIgKCkZSaRZmFZRSZkEYurj7k5OpJvgEhCI+OQ2RMPCKi4xAdOwix8YlISEjm9XR1X77fB/lnoyQVr4gL8OUzh6QhMCTiv4wYnIL0zBykZ2Yjp6CYaupaqW1sB9onzED9qDGor29GS00TFkzowOopHTjYOQqXPirDo70NuLOmBmdnlWLN6GrMGtOG6mEFiB44CP29/OHu6UfB4bEUHhWPmLjB7+9+3KBkxCemUHxCMmJiB6G4qBQxEVG8TCLq7Gvv/zpqSrJ2WwtzPn1oJp+TV0wJg9OQlp6NrKx85BUUo7GpmSZP7KCggGAkD07hpk3rxIRJ01BeUYvU1Cxkp2ViVEUVutrHYHXXTNqxcjkWTu/EpKZGjCwsxJDUdMRHRiEmPAq9AsPCo+Ds7Ias7GFUMqKaklLTkZqWicysXKSlZ6GgsAQZQzN4W3NzXklJqa6vvf8UxELhB/q6unzy4BS+srKB8gvKkF9QRmPbJ9HU8eMpwMePV5TLealUxpubW/OREdF8ako6CgvLkJdXjJKiEpSXlKG6tBz1I+tQWlyGwmHFKCgoRkHRCGRk5lN4cATn5u7J6+rqvT+XlbUDX11Vg7Fj2ik3rxAFhcWoGllDQ9LSeQMDfV4sFrb1tfOfikQoTFdVVn4WFhbJt7aN4+bO/ZBam0bB2d6BV1JShkQiGi8UCjOkUukeuVzxrVyuyPdzdUN17SgML63EiPJqVFRUo7KqBmVlFRgxohLlFdUoGT6CtLW0eRUVFV5RUfGCglTaIJdJxsvlcjI0MORLh5dS1+wutLa0ISYqmtdQV30mFArT+9r3L0EiYc5SqeRof3d3flhuLm9ibNpbtnpaLP5Dja+9SCRYqq2lw1dX16NxVBtqahtQNbIW1SPrUFVVg5rqBoz9YDwNTU3nJGLJi9465N9WgIvFYn8FBdkpHW1dPjUllffy9OJlUumx3uXK7y/1r0cgFgtHyaTSM4oKCk2MMWHfDr+iLpPKfs7Jzudnz+rqjRWobxiFuvom1NU1YvTosZg1s4u8PH14sVi0vO/gXxEpKiq2yGSyM2KxsLnvwf/nEYkEi318fPltW3Zg3vyFmDt3ARZ8uBBdXfOwbNlydHbO5nS0dXrT172f0vz70ZuX19PT41OTkviS4hK+srySr64ayRcOK+KHpqXzAf4DeDUVldN9x/1boaysXCoUCrdKJNLTMonsskQiuyaVyr4SCsWfScXihbq66r0fU/1/Q2+Q+6dVd//Jn/zJn/w1/g8uJtfIUQhaDwAAAABJRU5ErkJggg==`,im=function(){function e(e){var t=this;this.options=e,this.restorePosition=``,this.remaining=0,this.listening=!1,this.clock=function(){var e,n,r=performance.now();t.visibleSince!==void 0&&(t.remaining=Math.max(0,t.remaining-(r-t.visibleSince))),t.visibleSince=document.hidden?void 0:r,clearTimeout(t.timer),t.remaining?document.hidden||(t.timer=setTimeout(t.clock,Math.ceil(t.remaining))):((e=t.update)==null||e.call(t),(n=t.release)==null||n.call(t),t.release=void 0,t.stopClock())}}return e.prototype.stopClock=function(){this.listening&&document.removeEventListener(`visibilitychange`,this.clock),this.listening=!1,this.frame!==void 0&&cancelAnimationFrame(this.frame),this.frame=void 0,this.visibleSince=void 0,clearTimeout(this.timer)},e.prototype.start=function(e,t,n){var r=this,i,a=this.options.target;if(!a||typeof document>`u`)return Promise.resolve();this.parent=a,(i=this.release)==null||i.call(this),this.release=void 0,e||clearTimeout(this.timer);var o=a.querySelector(`:scope > [data-maverick-loading]`),s=Number(o?.dataset.started),c=o?.querySelector(`img`)?.src||(o?.shadowRoot)?.querySelector(`img`)?.src||rm;this.root||(this.restorePosition=a.style.position,getComputedStyle(a).position===`static`&&(a.style.position=`relative`));var l=this.root=o||document.createElement(`div`);l.dataset.maverickLoading=``,o||a.appendChild(l),l.style.cssText=`position:absolute;inset:0;z-index:2147483646;overflow:hidden;display:grid;place-items:center;color:#edfaff;font:14px system-ui;text-align:center;pointer-events:auto`,l.style.background=`radial-gradient(ellipse,#162f42,#050811 70%)`,this.options.background&&CSS.supports(`color`,this.options.background)&&(l.style.backgroundColor=this.options.background,l.style.backgroundImage=`none`);var u=this.options.accent;l.style.setProperty(`--accent`,u&&CSS.supports(`color`,u)?u:`#29e5ff`);var d=l.shadowRoot||l.attachShadow({mode:`open`});d.innerHTML=`<style>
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
    </style><section><img alt="Maverick"><strong hidden>MAVERICK</strong><p role="status"></p><aside><i></i></aside><span></span><div><button>Retry</button><button>Back</button></div></section>`;var f=d.querySelector(`img`),p=d.querySelector(`p`),m=d.querySelectorAll(`button`),h=d.querySelector(`div`);h.hidden=!0,l.replaceChildren(),m[0].onclick=t,m[1].onclick=n;var g=function(){r.options.logo&&(f.hidden=!1,d.querySelector(`strong`).hidden=!0,f.alt=r.options.logoAlt||`Game logo`,f.src=r.options.logo)};return f.onerror=function(){f.src===rm?(f.hidden=!0,d.querySelector(`strong`).hidden=!1):(f.src=rm,f.alt=`Maverick`)},f.src=c,l.style.visibility=e?`visible`:`hidden`,e||(this.timer=setTimeout(function(){l.style.visibility=`visible`},150)),this.update=function(){!r.remaining&&r.options.logo&&f.getAttribute(`src`)===c&&g();var t=r.current,n=t?.phase===`failed`;h.hidden=!n,m[1].hidden=e||t?.error?.stage===`commit`,n&&(l.style.visibility=`visible`,m[0].textContent=t?.error?.stage===`commit`?`Restart`:`Retry`),p.textContent=n?`Unable to load`:r.options.label||`Loading`,d.querySelector(`aside`).hidden=n,d.querySelector(`span`).textContent=n?t?.error?.assetId||`Please try again`:t?.total&&t.completed<t.total?t.completed+` / `+t.total:t?.phase===`preparing`?`Preparing`:``},e&&!this.options.quickPlay&&!this.remaining&&!this.current&&(this.remaining=5e3,Number.isFinite(s)&&s>=0&&s<=performance.now()&&!document.hidden&&(this.visibleSince=s),this.frame=requestAnimationFrame(function(){r.listening=!0,document.addEventListener(`visibilitychange`,r.clock),r.clock()})),this.update(),this.remaining?new Promise(function(e){r.release=e}):Promise.resolve()},e.prototype.attach=function(e){this.options.target=e},e.prototype.hide=function(){clearTimeout(this.timer),this.root&&(this.root.style.visibility=`hidden`)},e.prototype.show=function(e){var t;this.current=e,(t=this.update)==null||t.call(this)},e.prototype.close=function(){var e,t;this.stopClock(),(e=this.release)==null||e.call(this),this.release=void 0,this.remaining=0,(t=this.root)==null||t.remove(),this.parent&&(this.parent.style.position=this.restorePosition),this.root=this.parent=this.update=void 0},e}(),am=function(e){hp(t,e);function t(n,r,i){var a=e.call(this,`Loading `+n+(r?` (`+r+`)`:``))||this;return a.stage=n,a.assetId=r,a.reason=i,a.name=`LoadingError`,Object.setPrototypeOf(a,t.prototype),a}return t}(Error),om=function(){function e(e,t){this.add=e,this.scope=t}return e.prototype.image=function(e,t,n){n===void 0&&(n=!1),this.add({id:e,url:t,optional:n,kind:`image`,scope:this.scope})},e.prototype.audio=function(e,t,n){n===void 0&&(n=!1),this.add({id:e,url:t,optional:n,kind:`audio`,scope:this.scope})},e.prototype.json=function(e,t,n){n===void 0&&(n=!1),this.add({id:e,url:t,optional:n,kind:`json`,scope:this.scope})},e.prototype.font=function(e,t,n){n===void 0&&(n=!1),this.add({id:e,url:t,optional:n,kind:`font`,scope:this.scope})},e.prototype.task=function(e,t,n,r){n===void 0&&(n=!1),this.add({id:e,url:``,kind:`task`,task:t,optional:n,dispose:r,scope:this.scope})},e.prototype.manifest=function(e){for(var t=function(t){if(!e.version||/^(data|blob):/.test(t))return t;var n=t.split(`#`),r=n[0],i=n[1];return r+(r.includes(`?`)?`&`:`?`)+encodeURIComponent(e.cacheBustParam||`v`)+`=`+encodeURIComponent(e.version)+(i?`#`+i:``)},n=0,r=Object.keys(e.images||{});n<r.length;n++){var i=r[n];this.image(i,t(e.images[i]))}for(var a=0,o=Object.keys(e.sounds||{});a<o.length;a++){var i=o[a];this.audio(i,t(e.sounds[i]))}},e}(),sm={phase:`idle`,target:``,stage:``,completed:0,total:0,requestId:0,warnings:[]},cm=``,lm=function(){function e(e,t){if(e===void 0&&(e={}),this.options=e,this.adapter=t,this.state=sm,this.listeners=new Set,this.entries=new Map,this.next=0,this.boot=!0,this.disposed=!1,this.committed=!1,this.limit=e.concurrency??4,this.timeout=e.timeoutMs??3e4,!Number.isInteger(this.limit)||this.limit<1||this.limit>64||!Number.isFinite(this.timeout)||this.timeout<=0)throw RangeError(`Invalid loading budget`);this.screen=new im(e)}return e.prototype.attach=function(e){this.screen.attach(e)},e.prototype.revealTransition=function(){this.screen.hide()},Object.defineProperty(e.prototype,"snapshot",{get:function(){return this.state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"busy",{get:function(){return!!this.pending},enumerable:!1,configurable:!0}),e.prototype.has=function(e){return this.entries.has(e)},e.prototype.get=function(e){var t=this.entries.get(e);if(!t)throw Error(`Asset unavailable: `+e);return t.value},e.prototype.subscribe=function(e){var t=this;return this.listeners.add(e),e(this.state),function(){t.listeners.delete(e)}},e.prototype.emit=function(e){var t=this,n=this.state=Object.freeze(Z(Z({},this.state),e));this.screen.show(n),this.listeners.forEach(function(e){if(t.state===n)try{e(n)}catch(e){console.error(e)}})},e.prototype.release=function(e,t){var n;e.kind===`task`?(n=e.dispose)==null||n.call(e,t):this.adapter?this.adapter.release(e.kind,e.id,t):e.kind===`font`&&document.fonts.delete(t)},e.prototype.drop=function(e,t){this.entries.delete(e);try{this.release(t.item,t.value)}catch(e){console.error(e)}},e.prototype.releaseScene=function(e){var t=this;e&&this.entries.forEach(function(n,r){n.scopes.delete(e)&&!n.scopes.size&&t.drop(r,n)})},e.prototype.load=function(e,t,n){return gp(this,void 0,void 0,function(){var r,i,a;return _p(this,function(o){switch(o.label){case 0:return e.task?[2,e.task(t,n)]:this.adapter?[2,this.adapter.load(e.kind,e.id,e.url,t,n)]:e.kind===`font`?[4,new FontFace(e.id,`url(`+JSON.stringify(e.url)+`)`).load()]:[3,2];case 1:return r=o.sent(),t.aborted||document.fonts.add(r),[2,r];case 2:return e.kind===`image`?(i=new Image,i.src=e.url,[4,i.decode()]):[3,4];case 3:return o.sent(),[2,i];case 4:return[4,fetch(e.url,{signal:t})];case 5:if(!(a=o.sent()).ok)throw Error(`HTTP `+a.status);return[2,e.kind===`json`?a.json():a.arrayBuffer()]}})})},e.prototype.run=function(e,t,n,r){var i=this,a;if(n===void 0&&(n=function(){}),this.disposed||!e||this.committed||this.state.phase===`ready`||this.state.error?.stage===`commit`)throw Error(`Invalid loading request`);var o=this.boot,s=this.abandon;(a=this.pending)==null||a.abort(),s?.();var c=this.pending=new AbortController,l=c.signal,u=++this.next,d=function(){return!l.aborted&&i.pending===c},f=function(){if(!d())throw new am(`cancelled`)},p=new Set;this.entries.forEach(function(e,t){e.scopes.size||p.add(t)});var m=function(){return p.forEach(function(e){var t=i.entries.get(e);t&&!t.scopes.size&&i.drop(e,t)})};this.abandon=m;var h=function(){d()&&!i.committed&&i.state.phase!==`ready`&&i.state.error?.stage!==`commit`&&(c.abort(),m(),i.pending=i.abandon=void 0,i.screen.close(),i.emit({phase:`cancelled`,stage:`cancelled`}))},g=function(){if(!d()||i.state.phase!==`failed`||i.state.error?.stage===`commit`)throw Error(`Request cannot retry`);return i.abandon=void 0,i.run(e,t,n,r)},_=this.screen.start(o,function(){i.state.error?.stage===`commit`?location.reload():g()},h),v=new Map,y=new Map,b=!1,x=function(e){if(b||!e.id||!e.task&&!e.url)throw new am(`declaration`,e.id);e.url&&(i.options.baseURL||typeof document<`u`)&&(e.url=new URL(e.url,i.options.baseURL||document.baseURI).href);var t=v.get(e.id)||i.entries.get(e.id)?.item;if(t&&(t.kind!==e.kind||t.url!==e.url||e.task&&t.scope!==e.scope))throw new am(`conflict`,e.id);y.has(e.id)||y.set(e.id,new Set),y.get(e.id).add(e.scope),v.has(e.id)&&e.optional||v.set(e.id,e)};this.emit(Z(Z({},sm),{target:e,requestId:u,phase:`loading`,stage:`declaration`}));var S=Promise.resolve().then(function(){return gp(i,void 0,void 0,function(){var i,a,o,s,c,u,m,h,g,S,C,w,T,E=this;return _p(this,function(D){switch(D.label){case 0:for(f(),i=0,a=[[r,cm],[t,e]];i<a.length;i++)if(o=a[i],s=o[0],c=o[1],(u=s?.(new om(x,c)))&&typeof u.then==`function`)throw b=!0,Promise.resolve(u).catch(function(){}),new am(`asynchronous declaration`);return b=!0,m=new Map,v.forEach(function(e){var t=e.kind+`:`+(e.kind===`task`||e.kind===`font`?e.id:e.url);m.has(t)||m.set(t,[]),m.get(t).push(e)}),h=Array.from(m.values()),this.emit({total:h.length,stage:`assets`}),g=0,S=function(){return gp(E,void 0,void 0,function(){var e,t,n=this;return _p(this,function(r){switch(r.label){case 0:e=function(){var e,r,i,a,o,s,c,u,a,m,_,v,y,b,a;return _p(this,function(x){switch(x.label){case 0:if(f(),e=h[g++],(r=e.find(function(e){return!e.optional})||e[0]).url&&r.kind!==`font`&&!t.entries.has(r.id)&&(i=Array.from(t.entries.values()).find(function(e){return e.item.kind===r.kind&&e.item.url===r.url}))&&(a=t.adapter?.alias?t.adapter.alias(r.kind,i.item.id,r.id,i.value):i.value,t.entries.set(r.id,{item:r,value:a,scopes:new Set}),p.add(r.id)),t.entries.has(r.id))return[3,5];o=new AbortController,c=!1,u=function(){return o.abort()},l.addEventListener(`abort`,u),x.label=1;case 1:return x.trys.push([1,3,4,5]),[4,new Promise(function(e,t){o.signal.addEventListener(`abort`,function(){return t(new am(l.aborted?`cancelled`:`timeout`,r.id))},{once:!0});var i=function(){clearTimeout(s),!c&&!o.signal.aborted&&(s=setTimeout(u,n.timeout))};i(),n.load(r,o.signal,i).then(function(t){o.signal.aborted?n.release(r,t):e(t)},t)})];case 2:return a=x.sent(),d()||(t.release(r,a),f()),t.entries.set(r.id,{item:r,value:a,scopes:new Set}),p.add(r.id),[3,5];case 3:if(m=x.sent(),f(),!r.optional)throw m instanceof am?m:new am(`asset`,r.id,m);return t.emit({warnings:em(em([],t.state.warnings,!0),[r.id],!1)}),[3,5];case 4:return c=!0,clearTimeout(s),l.removeEventListener(`abort`,u),[7];case 5:for(f(),_=t.entries.get(r.id),v=0,y=e;v<y.length;v++)b=y[v],_&&!t.entries.has(b.id)&&(a=t.adapter?.alias?t.adapter.alias(b.kind,r.id,b.id,_.value):_.value,t.entries.set(b.id,{item:b,value:a,scopes:new Set}),p.add(b.id));return t.emit({completed:t.state.completed+1}),[2]}})},t=this,r.label=1;case 1:return g<h.length?[5,e()]:[3,3];case 2:return r.sent(),[3,1];case 3:return[2]}})})},[4,Promise.all(Array.from({length:Math.min(h.length,this.limit)},function(){return S().then(function(){},function(e){return e})}))];case 1:if(C=D.sent(),f(),w=C.find(Boolean))throw w;this.emit({phase:`preparing`,stage:`commit`}),f(),this.committed=!0,D.label=2;case 2:return D.trys.push([2,4,5,6]),[4,n(l)];case 3:return D.sent(),[3,6];case 4:throw T=D.sent(),new am(`commit`,void 0,T);case 5:return this.committed=!1,[7];case 6:return f(),y.forEach(function(e,t){return e.forEach(function(e){return E.entries.get(t)?.scopes.add(e)})}),this.emit({phase:`ready`,stage:`presentation`}),[4,_];case 7:return D.sent(),f(),this.boot=!1,this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`active`,stage:`active`}),[2]}})})}).catch(function(e){f(),i.entries.forEach(function(e,t){e.scopes.size||p.add(t)});var t=e instanceof am?e:new am(`declaration`,void 0,e);throw i.emit({phase:`failed`,stage:t.stage,error:t}),t});return S.catch(function(){}),{ready:S,cancel:h,retry:g}},e.prototype.dispose=function(){var e=this,t;this.disposed||(this.disposed=!0,(t=this.pending)==null||t.abort(),this.pending&&this.emit({phase:`cancelled`,stage:`cancelled`}),this.pending=this.abandon=void 0,this.screen.close(),this.entries.forEach(function(t,n){return e.drop(n,t)}),this.listeners.clear())},e}();function um(e,t,n){if(n===void 0&&(n=`v`),!t||/^(data|blob|about|javascript):/i.test(e))return e;var r=e.indexOf(`#`),i=r>=0?e.slice(0,r):e,a=r>=0?e.slice(r):``,o=i.indexOf(`?`),s=o>=0?i.slice(0,o):i,c=o>=0?i.slice(o+1):``,l=encodeURIComponent(n),u=encodeURIComponent(t);if(!c)return`${s}?${l}=${u}${a}`;var d=c.split(`&`).filter(function(e){return e.length>0}),f=!1,p=d.map(function(e){var t=e.indexOf(`=`),r=t>=0?e.slice(0,t):e;return r===l||decodeURIComponent(r)===n?(f=!0,`${l}=${u}`):e});return f||p.push(`${l}=${u}`),`${s}?${p.join(`&`)}${a}`}var dm=function(){function e(e){this._shakeIntensity=0,this._shakeRemaining=0,this._shakeOffset={x:0,y:0},this.viewportWidth=e.viewportWidth,this.viewportHeight=e.viewportHeight,this.x=e.x??e.viewportWidth/2,this.y=e.y??e.viewportHeight/2,this.zoom=Math.max(.01,e.zoom??1),this.rotation=e.rotation??0,this.bounds=e.bounds,this.followLerp=Math.min(1,Math.max(0,e.followLerp??1)),this.clampToBounds()}return Object.defineProperty(e.prototype,"ShakeOffset",{get:function(){return this._shakeOffset},enumerable:!1,configurable:!0}),e.prototype.shake=function(e,t){this._shakeIntensity=Math.max(0,e),this._shakeRemaining=Math.max(0,t)},e.prototype.update=function(e){if(this.followTarget){var t=this.followTarget.Config.pos?.x??0,n=this.followTarget.Config.pos?.y??0,r=this.followLerp>=1?1:1-(1-this.followLerp)**Math.max(1,e*60);this.x+=(t-this.x)*r,this.y+=(n-this.y)*r}this.clampToBounds(),this._shakeRemaining>0&&(this._shakeRemaining=Math.max(0,this._shakeRemaining-e),this._shakeOffset=this._shakeRemaining===0?{x:0,y:0}:{x:(Math.random()*2-1)*this._shakeIntensity,y:(Math.random()*2-1)*this._shakeIntensity})},e.prototype.clampToBounds=function(){if(this.bounds){var e=this.viewportWidth/(2*this.zoom),t=this.viewportHeight/(2*this.zoom),n=this.bounds.x+e,r=this.bounds.x+this.bounds.width-e,i=this.bounds.y+t,a=this.bounds.y+this.bounds.height-t;this.x=n<=r?Math.min(r,Math.max(n,this.x)):this.bounds.x+this.bounds.width/2,this.y=i<=a?Math.min(a,Math.max(i,this.y)):this.bounds.y+this.bounds.height/2}},e.prototype.worldToScreen=function(e){var t=e.x-(this.x+this._shakeOffset.x),n=e.y-(this.y+this._shakeOffset.y),r=Math.cos(this.rotation),i=Math.sin(this.rotation),a=t*r-n*i,o=t*i+n*r;return{x:a*this.zoom+this.viewportWidth/2,y:o*this.zoom+this.viewportHeight/2}},e.prototype.screenToWorld=function(e){var t=(e.x-this.viewportWidth/2)/this.zoom,n=(e.y-this.viewportHeight/2)/this.zoom,r=Math.cos(-this.rotation),i=Math.sin(-this.rotation);return{x:t*r-n*i+(this.x+this._shakeOffset.x),y:t*i+n*r+(this.y+this._shakeOffset.y)}},e.prototype.isVisible=function(e){var t=this.viewportWidth/(2*this.zoom),n=this.viewportHeight/(2*this.zoom),r=Math.abs(Math.cos(this.rotation)),i=Math.abs(Math.sin(this.rotation)),a=t*r+n*i,o=t*i+n*r,s=this.x+this._shakeOffset.x,c=this.y+this._shakeOffset.y,l=s-a,u=s+a,d=c-o,f=c+o;return e.x<=u&&e.x+e.width>=l&&e.y<=f&&e.y+e.height>=d},e}(),fm={xOffset:0,yOffset:0,width:10,height:10,color:`#0f0`},pm=function(){function e(e,t){this.element=e,this.config=Z(Z({},fm),t)}return Object.defineProperty(e.prototype,"XOffset",{get:function(){return this.config.xOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Color",{get:function(){return this.config.color},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"YOffset",{get:function(){return this.config.yOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Height",{get:function(){return this.config.height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Width",{get:function(){return this.config.width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"XPos",{get:function(){return this.element.getWorldPosition().x+this.config.xOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"X2Pos",{get:function(){return this.element.getWorldPosition().x+this.config.xOffset+this.config.width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"YPos",{get:function(){return this.element.getWorldPosition().y+this.config.yOffset},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Y2Pos",{get:function(){return this.element.getWorldPosition().y+this.config.yOffset+this.config.height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"OneWay",{get:function(){return!!this.config.oneWay},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Slope",{get:function(){return this.config.slope},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Radius",{get:function(){return this.config.radius},enumerable:!1,configurable:!0}),e}();function mm(e,t){var n=e.Radius,r=t.Radius;if(n!==void 0&&r!==void 0){var i=e.XPos+e.Width/2,a=e.YPos+e.Height/2,o=t.XPos+t.Width/2,s=t.YPos+t.Height/2,c=i-o,l=a-s,u=n+r;return c*c+l*l<=u*u}return n===void 0?r===void 0?e.XPos<=t.X2Pos&&e.X2Pos>=t.XPos&&e.YPos<=t.Y2Pos&&e.Y2Pos>=t.YPos:hm(t.XPos+t.Width/2,t.YPos+t.Height/2,r,e):hm(e.XPos+e.Width/2,e.YPos+e.Height/2,n,t)}function hm(e,t,n,r){var i=Math.max(r.XPos,Math.min(e,r.X2Pos)),a=Math.max(r.YPos,Math.min(t,r.Y2Pos)),o=e-i,s=t-a;return o*o+s*s<=n*n}var gm=function(){function e(e,t){e===void 0&&(e=1),t===void 0&&(t=0xffffffff),this.ownedBoxes=new Map,this.boxes=[],this.isActive=!1,this.layer=e,this.mask=t}return Object.defineProperty(e.prototype,"Active",{get:function(){return this.isActive},set:function(e){this.isActive=e},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Boxes",{get:function(){return this.boxes},enumerable:!1,configurable:!0}),e.prototype.addBox=function(e){this.boxes.push(e)},e.prototype.replaceOwnedBoxes=function(e,t){for(var n,r=this.ownedBoxes.get(e)??[],i=0,a=t;i<a.length;i++){var o=a[i];if(this.boxes.includes(o)&&!r.includes(o))throw Error(`Collision box is already owned by another source.`)}for(var s=0,c=r;s<c.length;s++){var o=c[s],l=this.boxes.indexOf(o);l>=0&&this.boxes.splice(l,1)}(n=this.boxes).push.apply(n,t),t.length?this.ownedBoxes.set(e,em([],t,!0)):this.ownedBoxes.delete(e)},e.prototype.canCollideWith=function(e){return(this.layer&e.mask)!==0&&(e.layer&this.mask)!==0},e.prototype.collidesWithElement=function(e){var t=e.Config.collisions;if(!this.isActive||!t?.Active||!this.canCollideWith(t))return!1;for(var n=t.Boxes,r=0;r<this.boxes.length;r++)for(var i=0;i<n.length;i++)if(mm(this.boxes[r],n[i]))return!0;return!1},e}(),_m=function(){function e(e){e===void 0&&(e=64),this._cells=new Map,this._cellSize=Math.max(8,e)}return e.prototype.clear=function(){this._cells.clear()},e.prototype.insert=function(e){var t=e.Config.collisions;if(t?.Active)for(var n=0;n<t.Boxes.length;n+=1)for(var r=t.Boxes[n],i=Math.floor(r.XPos/this._cellSize),a=Math.floor(r.X2Pos/this._cellSize),o=Math.floor(r.YPos/this._cellSize),s=Math.floor(r.Y2Pos/this._cellSize),c=o;c<=s;c+=1)for(var l=i;l<=a;l+=1){var u=`${l},${c}`,d=this._cells.get(u);d||(d=new Set,this._cells.set(u,d)),d.add(e)}},e.prototype.queryRect=function(e){for(var t=Math.floor(e.x/this._cellSize),n=Math.floor((e.x+e.width)/this._cellSize),r=Math.floor(e.y/this._cellSize),i=Math.floor((e.y+e.height)/this._cellSize),a=new Set,o=r;o<=i;o+=1)for(var s=t;s<=n;s+=1){var c=this._cells.get(`${s},${o}`);if(c)for(var l=Array.from(c),u=0;u<l.length;u+=1)a.add(l[u])}return Array.from(a)},e}(),eh=function(){function e(e){e===void 0&&(e=64),this._activePairs=new Map,this._instanceIds=new WeakMap,this._nextId=1,this._spatial=new _m(e)}return e.prototype.getElementId=function(e){var t=this._instanceIds.get(e);return t===void 0&&(t=this._nextId++,this._instanceIds.set(e,t)),t},e.prototype.pairKey=function(e,t){var n=this.getElementId(e),r=this.getElementId(t);return n<r?`${n} ${r}`:`${r} ${n}`},e.prototype.step=function(e){var t,n,r,i,a,o,s,c,l,u,d,f;this._spatial.clear();for(var p=0;p<e.length;p+=1)this._spatial.insert(e[p]);for(var m=new Map,h=new Set,p=0;p<e.length;p+=1){var g=e[p],_=g.Config.collisions;if(_?.Active&&_.Boxes.length!==0)for(var v=0;v<_.Boxes.length;v+=1)for(var y=_.Boxes[v],b=this._spatial.queryRect({x:y.XPos,y:y.YPos,width:y.Width,height:y.Height}),x=0;x<b.length;x+=1){var S=b[x];if(g!==S){var C=this.pairKey(g,S);h.has(C)||(h.add(C),_.collidesWithElement(S)&&(m.set(C,[g,S]),this._activePairs.has(C)?((n=(t=g.Config.collisions)?.onCollisionStay)==null||n.call(t,S),(i=(r=S.Config.collisions)?.onCollisionStay)==null||i.call(r,g)):((o=(a=g.Config.collisions)?.onCollisionEnter)==null||o.call(a,S),(c=(s=S.Config.collisions)?.onCollisionEnter)==null||c.call(s,g))))}}}for(var w=Array.from(this._activePairs.keys()),p=0;p<w.length;p+=1){var C=w[p];if(!m.has(C)){var T=this._activePairs.get(C);(u=(l=T[0].Config.collisions)?.onCollisionExit)==null||u.call(l,T[1]),(f=(d=T[1].Config.collisions)?.onCollisionExit)==null||f.call(d,T[0])}}this._activePairs=m},e.prototype.queryPoint=function(e,t,n,r){r===void 0&&(r=0xffffffff);for(var i=[],a=0;a<e.length;a+=1){var o=e[a],s=o.Config.collisions;if(s?.Active&&(s.layer&r)!==0)for(var c=0;c<s.Boxes.length;c+=1){var l=s.Boxes[c];if(t>=l.XPos&&t<=l.X2Pos&&n>=l.YPos&&n<=l.Y2Pos){i.push(o);break}}}return i},e.prototype.queryRect=function(e,t,n){n===void 0&&(n=0xffffffff);for(var r=[],i=t.x+t.width,a=t.y+t.height,o=0;o<e.length;o+=1){var s=e[o],c=s.Config.collisions;if(c?.Active&&(c.layer&n)!==0)for(var l=0;l<c.Boxes.length;l+=1){var u=c.Boxes[l];if(u.XPos<=i&&u.X2Pos>=t.x&&u.YPos<=a&&u.Y2Pos>=t.y){r.push(s);break}}}return r},e.prototype.raycast=function(e,t,n,r,i,a,o){o===void 0&&(o=0xffffffff);var s=Math.hypot(r,i);if(s===0)return null;for(var c=r/s,l=i/s,u=null,d=0;d<e.length;d+=1){var f=e[d],p=f.Config.collisions;if(p?.Active&&(p.layer&o)!==0)for(var m=0;m<p.Boxes.length;m+=1){var h=p.Boxes[m],g=this.rayIntersectsAABB(t,n,c,l,h.XPos,h.YPos,h.X2Pos,h.Y2Pos);g!==null&&g>=0&&g<=a&&(!u||g<u.distance)&&(u={element:f,distance:g,x:t+c*g,y:n+l*g})}}return u},e.prototype.rayIntersectsAABB=function(e,t,n,r,i,a,o,s){var c=-1/0,l=1/0;if(n!==0){var u=(i-e)/n,d=(o-e)/n;c=Math.max(c,Math.min(u,d)),l=Math.min(l,Math.max(u,d))}else if(e<i||e>o)return null;if(r!==0){var f=(a-t)/r,p=(s-t)/r;c=Math.max(c,Math.min(f,p)),l=Math.min(l,Math.max(f,p))}else if(t<a||t>s)return null;return l>=Math.max(0,c)?c>=0?c:0:null},e.prototype.moveAndSlide=function(e,t,n,r,i){i===void 0&&(i={});var a=e.Config.pos??(e.Config.pos={x:0,y:0}),o=e.Config.collisions,s=i.velocity?.vx??0,c=i.velocity?.vy??0,l=Math.max(0,Math.min(1,i.bounce??0)),u={x:a.x,y:a.y,vx:s,vy:c,onFloor:!1,onCeiling:!1,onWallLeft:!1,onWallRight:!1,colliders:[]};if(!o?.Active||o.Boxes.length===0)return a.x+=n,a.y+=r,u.x=a.x,u.y=a.y,u;for(var d=i.solidMask??o.mask,f=[],p=0;p<t.length;p+=1){var m=t[p];if(m!==e){var h=m.Config.collisions;h?.Active&&h.Boxes.length>0&&(h.layer&d)!==0&&f.push(m)}}for(var g=1/0,p=0;p<o.Boxes.length;p+=1){var _=o.Boxes[p];_.Width>0&&(g=Math.min(g,_.Width)),_.Height>0&&(g=Math.min(g,_.Height))}for(var v=Number.isFinite(g)?Math.max(1,g*.5):Math.max(Math.abs(n),Math.abs(r),1),y=Math.max(1,Math.ceil(Math.max(Math.abs(n),Math.abs(r))/v)),b=n/y,x=r/y,S=new Set,C=function(e){S.has(e)||(S.add(e),u.colliders.push(e))},w=0;w<y;w+=1){if(b!==0){a.x+=b;var T=this.resolveSlopes(o.Boxes,f,a,C,`x`,b);T.snapped&&(u.onFloor=!0);var E=this.resolveAxis(o.Boxes,f,a,`x`,b,C)||T.wall;E&&(b>0?u.onWallRight=!0:u.onWallLeft=!0,s=l>0?-s*l:0,b=l>0?-b*l:0)}if(x!==0){if(a.y+=x,x>0&&this.resolveSlopes(o.Boxes,f,a,C,`y`,x).snapped)u.onFloor=!0,x=c=0;else{var E=this.resolveAxis(o.Boxes,f,a,`y`,x,C);E&&(x>0?u.onFloor=!0:u.onCeiling=!0,c=l>0?-c*l:0,x=l>0?-x*l:0)}}}if(!u.onFloor&&!u.onCeiling&&r>=0&&n!==0){var D=Math.abs(n)+2;this.snapDownToSlope(o.Boxes,f,a,D,C)&&(u.onFloor=!0,c=0)}return i.velocity&&(i.velocity.vx=s,i.velocity.vy=c),u.x=a.x,u.y=a.y,u.vx=s,u.vy=c,u},e.prototype.resolveAxis=function(e,t,n,r,i,a){for(var o=!1,s=0;s<t.length;s+=1)for(var c=t[s],l=c.Config.collisions.Boxes,u=0;u<e.length;u+=1)for(var d=e[u],f=0;f<l.length;f+=1){var p=l[f];p.Slope||p.OneWay&&(r!==`y`||i<=0||d.Y2Pos-i>p.YPos+.5)||d.XPos<p.X2Pos&&d.X2Pos>p.XPos&&d.YPos<p.Y2Pos&&d.Y2Pos>p.YPos&&(o=!0,a(c),r===`x`?n.x+=i>0?p.XPos-d.X2Pos:p.X2Pos-d.XPos:n.y+=i>0?p.YPos-d.Y2Pos:p.Y2Pos-d.YPos)}return o},e.prototype.resolveSlopes=function(e,t,n,r,i,a){i===void 0&&(i=`y`),a===void 0&&(a=0);for(var o=!1,s=!1,c=0;c<t.length;c+=1)for(var l=t[c],u=l.Config.collisions.Boxes,d=0;d<e.length;d+=1)for(var f=e[d],p=0;p<u.length;p+=1){var m=u[p];if(!(!m.Slope||m.Width<=0)&&!(f.X2Pos<=m.XPos||f.XPos>=m.X2Pos||f.Y2Pos<=m.YPos||f.YPos>=m.Y2Pos)){var h=this.slopeSurfaceY(m,f.XPos,f.X2Pos),g=f.Y2Pos-h;g<=0||(i===`x`&&g>Math.abs(a)*(m.Height/m.Width)+4?(s=!0,r(l),m.Slope===`right`?n.x+=m.X2Pos-f.XPos:n.x+=m.XPos-f.X2Pos):(n.y-=g,o=!0,r(l)))}}return{snapped:o,wall:s}},e.prototype.slopeSurfaceY=function(e,t,n){var r=((e.Slope===`right`?Math.min(n,e.X2Pos):Math.max(t,e.XPos))-e.XPos)/e.Width,i=Math.min(1,Math.max(0,e.Slope===`right`?r:1-r));return e.Y2Pos-i*e.Height},e.prototype.snapDownToSlope=function(e,t,n,r,i){for(var a=1/0,o=null,s=0;s<t.length;s+=1)for(var c=t[s],l=c.Config.collisions.Boxes,u=0;u<e.length;u+=1)for(var d=e[u],f=0;f<l.length;f+=1){var p=l[f];if(!(!p.Slope||p.Width<=0)&&!(d.X2Pos<=p.XPos||d.XPos>=p.X2Pos)){var m=this.slopeSurfaceY(p,d.XPos,d.X2Pos)-d.Y2Pos;m>=0&&m<=r&&m<a&&(a=m,o=c)}}return o&&a>0&&(n.y+=a),o&&i(o),o!==null},e}(),th=function(){function e(e){e===void 0&&(e={}),this.impulseVx=0,this.impulseVy=0,this.impulseDamping=10,this.vx=e.vx??0,this.vy=e.vy??0,this.gravityX=e.gravityX??0,this.gravityY=e.gravityY??0,this.frictionX=e.frictionX??0,this.frictionY=e.frictionY??0,this.bounce=e.bounce??0,this.maxSpeedX=e.maxSpeedX,this.maxSpeedY=e.maxSpeedY,this.solidMask=e.solidMask}return e.prototype.step=function(e,t,n,r){if(r===void 0&&(r=new eh),this.vx+=this.gravityX*n,this.vy+=this.gravityY*n,this.frictionX>0&&this.vx!==0){var i=this.frictionX*n;this.vx=Math.abs(this.vx)<=i?0:this.vx-Math.sign(this.vx)*i}if(this.frictionY>0&&this.vy!==0){var i=this.frictionY*n;this.vy=Math.abs(this.vy)<=i?0:this.vy-Math.sign(this.vy)*i}this.maxSpeedX!==void 0&&(this.vx=Math.max(-this.maxSpeedX,Math.min(this.maxSpeedX,this.vx))),this.maxSpeedY!==void 0&&(this.vy=Math.max(-this.maxSpeedY,Math.min(this.maxSpeedY,this.vy)));var a=r.moveAndSlide(e,t,(this.vx+this.impulseVx)*n,(this.vy+this.impulseVy)*n,{solidMask:this.solidMask,bounce:this.bounce,velocity:this});return this.decayImpulse(n),a},e.prototype.applyImpulse=function(e,t){this.impulseVx+=e,this.impulseVy+=t},e.prototype.decayImpulse=function(e){var t=Math.exp(-Math.max(0,this.impulseDamping)*e);this.impulseVx=Math.abs(this.impulseVx*t)<.5?0:this.impulseVx*t,this.impulseVy=Math.abs(this.impulseVy*t)<.5?0:this.impulseVy*t},e.prototype.stepTopDown=function(e,t,n,r,i,a){a===void 0&&(a=new eh),this.vx=r,this.vy=i;var o=(this.vx+this.impulseVx)*n,s=(this.vy+this.impulseVy)*n,c=a.moveAndSlide(e,t,o,s,{solidMask:this.solidMask,bounce:this.bounce});return this.decayImpulse(n),c},e}(),nh=function(){function e(e){this.isHovered=!1,this.isPressed=!1,this.isFocused=!1,this.id=e.id,this.bounds=Z({},e.bounds),this.visible=e.visible??!0,this.enabled=e.enabled??!0,this.zIndex=e.zIndex??0,this.focusOrder=e.focusOrder,this.consumePointer=e.consumePointer??!0,this.ariaLabel=e.ariaLabel}return e.prototype.containsPoint=function(e,t){return e>=this.bounds.x&&e<=this.bounds.x+this.bounds.width&&t>=this.bounds.y&&t<=this.bounds.y+this.bounds.height},e}(),rh=function(e){hp(t,e);function t(t){var n=e.call(this,t)||this;return n.backgroundColor=t.backgroundColor??`rgba(15, 23, 42, 0.9)`,n.borderColor=t.borderColor,n.borderWidth=t.borderWidth??1,n}return t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.backgroundColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),this.borderColor&&this.borderWidth>0&&(t.strokeStyle=this.borderColor,t.lineWidth=this.borderWidth,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height))}},t}(nh),ih=function(e){hp(t,e);function t(t){var n=e.call(this,Z({consumePointer:!1},t))||this;return n.text=t.text,n.font=t.font??{family:`sans-serif`,size:`14px`,color:`#f8fafc`},n.textOptions=t.textOptions??{align:`left`,valign:`top`,wrap:!0},n}return t.prototype.draw=function(e){this.visible&&e.drawTextBlock(this.text,this.bounds,this.font,this.textOptions)},t}(nh),ah=function(e){hp(t,e);function t(t){var n=e.call(this,t)||this;return n.label=t.label,n.font=t.font??{family:`sans-serif`,size:`14px`,weight:`bold`},n.colors={normal:t.colors?.normal??`#1e293b`,hover:t.colors?.hover??`#334155`,pressed:t.colors?.pressed??`#0f172a`,disabled:t.colors?.disabled??`#475569`,border:t.colors?.border??`#94a3b8`,text:t.colors?.text??`#f8fafc`,disabledText:t.colors?.disabledText??`#94a3b8`},t.onClick&&(n.onClick=t.onClick),n}return t.prototype.onKeyDown=function(e){var t;return!this.visible||!this.enabled?!1:e===`Enter`||e===` `?((t=this.onClick)==null||t.call(this),!0):!1},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=this.colors.normal;this.enabled?this.isPressed?n=this.colors.pressed:this.isHovered&&(n=this.colors.hover):n=this.colors.disabled,t.fillStyle=n,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#38bdf8`:this.colors.border,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),e.drawTextBlock(this.label,this.bounds,Z(Z({},this.font),{color:this.enabled?this.colors.text:this.colors.disabledText}),{align:`center`,valign:`middle`,wrap:!1})}},t}(nh),oh=function(e){hp(t,e);function t(t){var n=e.call(this,Z({consumePointer:!1},t))||this;return n._value=Math.min(1,Math.max(0,t.value??0)),n.trackColor=t.trackColor??`#1e293b`,n.fillColor=t.fillColor??`#22c55e`,n.borderColor=t.borderColor??`#64748b`,n}return Object.defineProperty(t.prototype,"Value",{get:function(){return this._value},set:function(e){this._value=Math.min(1,Math.max(0,e))},enumerable:!1,configurable:!0}),t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.trackColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=Math.round(this.bounds.width*this._value);n>0&&(t.fillStyle=this.fillColor,t.fillRect(this.bounds.x,this.bounds.y,n,this.bounds.height)),t.strokeStyle=this.borderColor,t.lineWidth=1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height)}},t}(nh),sh=function(e){hp(t,e);function t(t){var n=e.call(this,Z({consumePointer:!1},t))||this;return n._children=[],n.direction=t.direction??`vertical`,n.spacing=t.spacing??8,n.padding=t.padding??0,n}return Object.defineProperty(t.prototype,"Children",{get:function(){return this._children},enumerable:!1,configurable:!0}),t.prototype.addChild=function(e){this._children.push(e),this.layout()},t.prototype.layout=function(){for(var e=this.bounds.x+this.padding,t=this.bounds.y+this.padding,n=0,r=this._children;n<r.length;n++){var i=r[n];i.bounds.x=e,i.bounds.y=t,this.direction===`vertical`?t+=i.bounds.height+this.spacing:e+=i.bounds.width+this.spacing}},t.prototype.draw=function(e){if(this.visible)for(var t=0,n=this._children;t<n.length;t++)n[t].draw(e)},t}(nh),ch=function(){function e(e){this.onModalChange=e,this._nodes=new Map,this._focusedNode=null,this._modals=[]}return Object.defineProperty(e.prototype,"HasModal",{get:function(){return this._modals.length>0},enumerable:!1,configurable:!0}),e.prototype.pushModal=function(e){var t=this,n;if(!e.length||e.some(function(e){return t._nodes.get(e.id)!==e}))throw Error(`Modal nodes must be registered UI roots.`);for(var r={nodes:new Set(e),previous:this._focusedNode},i=0,a=this.getSortedNodesTopFirst();i<a.length;i++){var o=a[i];o.isPressed=!1,o.isHovered=!1}this._modals.push(r),this._modals.length===1&&((n=this.onModalChange)==null||n.call(this,!0)),this.setFocus(null),this.focusNext();var s=!1;return function(){var e;if(!s){s=!0;var n=t._modals.indexOf(r);if(!(n<0)){var i=n===t._modals.length-1;if(t._modals.splice(n,1),t.HasModal||(e=t.onModalChange)==null||e.call(t,!1),!i){var a=t._modals[n];a&&(a.previous=r.previous)}else t.setFocus(r.previous&&t.isAvailable(r.previous)?r.previous:null),!t._focusedNode&&t.HasModal&&t.focusNext()}}}},e.prototype.inputRoots=function(){var e=this._modals[this._modals.length-1];return Array.from(this._nodes.values()).filter(function(t){return!e||e.nodes.has(t)})},e.prototype.isAvailable=function(e){var t=function(n){return n.visible&&n.enabled&&(n===e||(n instanceof sh||n instanceof ph)&&n.Children.some(t))};return this.inputRoots().some(t)},e.prototype.has=function(e){return this._nodes.has(e)},e.prototype.add=function(e){if(this._nodes.has(e.id))throw Error(`UI node '${e.id}' already exists.`);this._nodes.set(e.id,e)},e.prototype.get=function(e){var t=this._nodes.get(e);if(!t)throw Error(`UI node '${e}' not found.`);return t},e.prototype.remove=function(e){var t=this,n=this._nodes.get(e);if(!n)return!1;var r=function(e){return e===t._focusedNode||(e instanceof sh||e instanceof ph)&&e.Children.some(r)};return r(n)&&this.setFocus(null),this._nodes.delete(e)},e.prototype.clear=function(){var e;this._focusedNode&&(this._focusedNode.isFocused=!1),this._nodes.clear();var t=this.HasModal;this._modals=[],t&&((e=this.onModalChange)==null||e.call(this,!1)),this._focusedNode=null},e.prototype.setFocus=function(e){if(!(e&&this.HasModal&&!this.isAvailable(e))){if(e)for(var t=0,n=this.inputRoots();t<n.length;t++){var r=n[t];if(r instanceof ph&&r.Children.includes(e)){var i=e.bounds.y-r.bounds.y,a=i+e.bounds.height;i<r.ScrollY?r.scrollTo(i):a>r.ScrollY+r.bounds.height&&r.scrollTo(a-r.bounds.height)}}this._focusedNode&&this._focusedNode!==e&&(this._focusedNode.isFocused=!1),this._focusedNode=e,e&&(e.isFocused=!0)}},e.prototype.getSortedNodesTopFirst=function(){for(var e=[],t=this.inputRoots(),n=function(t){if(e.push(t),t instanceof sh)for(var r=0,i=t.Children;r<i.length;r++)n(i[r])},r=0,i=t;r<i.length;r++)n(i[r]);return e.sort(function(e,t){return t.zIndex-e.zIndex})},e.prototype.handlePointerMove=function(e,t){for(var n,r,i,a=this.HasModal,o=this.getSortedNodesTopFirst(),s=!1,c=0,l=o;c<l.length;c++){var u=l[c],d=!s&&u.visible&&u.enabled&&u.containsPoint(e,t);d&&!u.isHovered?(u.isHovered=!0,(n=u.onPointerEnter)==null||n.call(u)):!d&&u.isHovered&&(u.isHovered=!1,(r=u.onPointerLeave)==null||r.call(u)),d&&((i=u.onPointerMove)==null||i.call(u,e,t)),d&&u.consumePointer&&(s=!0)}return s||a||this.HasModal},e.prototype.handlePointerDown=function(e,t){for(var n,r=this.getSortedNodesTopFirst(),i=0,a=r;i<a.length;i++){var o=a[i];if(o.visible&&o.enabled&&o.containsPoint(e,t)&&o.consumePointer)return o.isPressed=!0,this.setFocus(o),(n=o.onPointerDown)==null||n.call(o,e,t),!0}return this.setFocus(null),this.HasModal},e.prototype.handlePointerUp=function(e,t){for(var n,r,i=this.HasModal,a=this.getSortedNodesTopFirst(),o=!1,s=0,c=a;s<c.length;s++){var l=c[s],u=l.isPressed;l.isPressed=!1,u&&l.visible&&l.enabled&&l.containsPoint(e,t)&&((n=l.onPointerUp)==null||n.call(l,e,t),(r=l.onClick)==null||r.call(l),l.consumePointer&&(o=!0))}return o||i||this.HasModal},e.prototype.cancelPointer=function(){for(var e=0,t=this.getSortedNodesTopFirst();e<t.length;e++){var n=t[e];n.isPressed=!1}},e.prototype.focusNext=function(e){e===void 0&&(e=!1);for(var t=[],n=function(e){if(e.visible&&e.enabled&&(e.onKeyDown&&t.push(e),e instanceof sh||e instanceof ph))for(var r=0,i=e.Children;r<i.length;r++)n(i[r])},r=0,i=this.inputRoots();r<i.length;r++)n(i[r]);if(t.sort(function(e,t){return(e.focusOrder??2**53-1)-(t.focusOrder??2**53-1)}),!t.length)return this.setFocus(null),this.HasModal;var a=t.indexOf(this._focusedNode),o=a<0?e?t.length-1:0:(a+(e?-1:1)+t.length)%t.length;return this.setFocus(t[o]),!0},e.prototype.handleKeyDown=function(e,t){var n;t===void 0&&(t=!1);var r=this.HasModal;return e===`Tab`?this.focusNext(t):(this._focusedNode&&!this.isAvailable(this._focusedNode)&&this.setFocus(null),this._focusedNode?!!(n=this._focusedNode).onKeyDown?.call(n,e)||r||this.HasModal:r||this.HasModal)},e.prototype.draw=function(e){for(var t=Array.from(this._nodes.values()).sort(function(e,t){return e.zIndex-t.zIndex}),n=0,r=t;n<r.length;n++)r[n].draw(e)},e}();function lh(e,t,n){var r=t.image,i=t.border,a=t.source?.x??0,o=t.source?.y??0,s=t.source?.width??r.width,c=t.source?.height??r.height,l=Math.max(1,Math.min(i,Math.floor(s/2),Math.floor(c/2))),u=Math.min(l,Math.floor(n.width/2),Math.floor(n.height/2)),d=Math.max(0,s-l*2),f=Math.max(0,c-l*2),p=Math.max(0,n.width-u*2),m=Math.max(0,n.height-u*2),h=n.x,g=n.y,_=n.width,v=n.height;e.drawImage(r,a,o,l,l,h,g,u,u),e.drawImage(r,a+s-l,o,l,l,h+_-u,g,u,u),e.drawImage(r,a,o+c-l,l,l,h,g+v-u,u,u),e.drawImage(r,a+s-l,o+c-l,l,l,h+_-u,g+v-u,u,u),p>0&&(e.drawImage(r,a+l,o,d,l,h+u,g,p,u),e.drawImage(r,a+l,o+c-l,d,l,h+u,g+v-u,p,u)),m>0&&(e.drawImage(r,a,o+l,l,f,h,g+u,u,m),e.drawImage(r,a+s-l,o+l,l,f,h+_-u,g+u,u,m)),p>0&&m>0&&e.drawImage(r,a+l,o+l,d,f,h+u,g+u,p,m)}var uh=function(e){hp(t,e);function t(t){var n=e.call(this,t)||this;return n.min=t.min??0,n.max=t.max??1,n.step=t.step??0,n._value=n.clampAndSnap(t.value??n.min),n.onChange=t.onChange,n}return Object.defineProperty(t.prototype,"Value",{get:function(){return this._value},set:function(e){var t,n=this.clampAndSnap(e);n!==this._value&&(this._value=n,(t=this.onChange)==null||t.call(this,this._value))},enumerable:!1,configurable:!0}),t.prototype.clampAndSnap=function(e){var t=Math.min(this.max,Math.max(this.min,e));return this.step>0?Math.min(this.max,Math.max(this.min,Math.round((t-this.min)/this.step)*this.step+this.min)):t},t.prototype.onPointerDown=function(e){this.updateFromPointer(e)},t.prototype.onPointerMove=function(e){this.isPressed&&this.updateFromPointer(e)},t.prototype.updateFromPointer=function(e){var t=this.bounds.width>0?(e-this.bounds.x)/this.bounds.width:0;this.Value=this.min+Math.min(1,Math.max(0,t))*(this.max-this.min)},t.prototype.onKeyDown=function(e){var t=this.step>0?this.step:(this.max-this.min)*.1;return e===`ArrowRight`?(this.Value=this._value+t,!0):e===`ArrowLeft`&&(this.Value=this._value-t,!0)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=this.bounds.y+this.bounds.height/2;t.fillStyle=`#1e293b`,t.fillRect(this.bounds.x,n-3,this.bounds.width,6);var r=this.max>this.min?(this._value-this.min)/(this.max-this.min):0,i=Math.round(this.bounds.width*r);t.fillStyle=`#00d4ff`,t.fillRect(this.bounds.x,n-3,i,6),t.beginPath(),t.arc(this.bounds.x+i,n,7,0,Math.PI*2),t.fillStyle=this.isFocused?`#ff8c1a`:`#f8fafc`,t.fill()}},t}(nh),dh=function(e){hp(t,e);function t(t){var n=e.call(this,t)||this;return n.label=t.label??``,n.checked=!!t.checked,n.onChange=t.onChange,n}return t.prototype.onClick=function(){var e;this.enabled&&(this.checked=!this.checked,(e=this.onChange)==null||e.call(this,this.checked))},t.prototype.onKeyDown=function(e){return e===`Enter`||e===` `?(this.onClick(),!0):!1},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext,n=Math.min(20,this.bounds.height),r=this.bounds.x,i=this.bounds.y+(this.bounds.height-n)/2;t.fillStyle=this.checked?`#00d4ff`:`#1e293b`,t.fillRect(r,i,n,n),t.strokeStyle=this.isFocused?`#ff8c1a`:`#94a3b8`,t.lineWidth=1.5,t.strokeRect(r,i,n,n),this.label&&e.drawText(this.label,{x:r+n+8,y:i+2},{family:`sans-serif`,size:`14px`,color:`#f8fafc`})}},t}(nh),fh=function(e){hp(t,e);function t(t){var n=e.call(this,t)||this;return n.value=t.value??``,n.placeholder=t.placeholder??``,n.maxLength=t.maxLength??64,n.onChange=t.onChange,n.onSubmit=t.onSubmit,n}return t.prototype.onKeyDown=function(e){var t,n,r;return e===`Backspace`?(this.value.length>0&&(this.value=this.value.slice(0,-1),(t=this.onChange)==null||t.call(this,this.value)),!0):e===`Enter`?((n=this.onSubmit)==null||n.call(this,this.value),!0):e.length===1&&this.value.length<this.maxLength&&(this.value+=e,(r=this.onChange)==null||r.call(this,this.value),!0)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=`#0f172a`,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#00d4ff`:`#475569`,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=this.value||this.placeholder,r=this.value?`#f8fafc`:`#64748b`;if(e.drawText(n,{x:this.bounds.x+8,y:this.bounds.y+8},{family:`sans-serif`,size:`14px`,color:r}),this.isFocused){var i=typeof t.measureText==`function`?t.measureText(this.value).width:this.value.length*8,a=Math.min(this.bounds.x+this.bounds.width-4,this.bounds.x+10+i);t.save(),t.fillStyle=`#facc15`,t.fillRect(a,this.bounds.y+4,2,Math.max(1,this.bounds.height-8)),t.restore()}}},t}(nh),ph=function(e){hp(t,e);function t(t){var n=e.call(this,Z({consumePointer:!1},t))||this;return n._scrollY=0,n._children=[],n.contentHeight=t.contentHeight??t.bounds.height,n}return Object.defineProperty(t.prototype,"ScrollY",{get:function(){return this._scrollY},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"Children",{get:function(){return this._children},enumerable:!1,configurable:!0}),t.prototype.addChild=function(e){this._children.push(e)},t.prototype.scrollTo=function(e){var t=Math.max(0,this.contentHeight-this.bounds.height);this._scrollY=Math.min(t,Math.max(0,e))},t.prototype.scrollBy=function(e){this.scrollTo(this._scrollY+e)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.save(),t.beginPath(),t.rect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.clip(),t.translate(0,-this._scrollY);for(var n=0;n<this._children.length;n+=1)this._children[n].draw(e);t.restore()}},t}(nh),mh=function(e){hp(t,e);function t(t){var n=e.call(this,t)||this;return n.speaker=``,n.choices=[],n._fullText=``,n._revealedChars=0,n._hoveredChoice=-1,n._selectedChoice=0,n.charsPerSecond=Math.max(1,t.charsPerSecond??40),n.backgroundColor=t.backgroundColor??`rgba(7, 11, 18, 0.94)`,n.borderColor=t.borderColor??`#00d4ff`,n.font=t.font??{family:`sans-serif`,size:`14px`,color:`#f8fafc`},n.onAdvance=t.onAdvance,n}return Object.defineProperty(t.prototype,"FullText",{get:function(){return this._fullText},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"VisibleText",{get:function(){return this._fullText.slice(0,Math.floor(this._revealedChars))},enumerable:!1,configurable:!0}),Object.defineProperty(t.prototype,"IsTyping",{get:function(){return Math.floor(this._revealedChars)<this._fullText.length},enumerable:!1,configurable:!0}),t.prototype.show=function(e,t,n){t===void 0&&(t=``),n===void 0&&(n=[]),this._fullText=e,this.speaker=t,this.choices=n,this._revealedChars=0,this._hoveredChoice=-1,this._selectedChoice=0,this.visible=!0},t.prototype.update=function(e){!this.visible||e<=0||!this.IsTyping||(this._revealedChars=Math.min(this._fullText.length,this._revealedChars+this.charsPerSecond*e))},t.prototype.skipOrAdvance=function(){var e;this.IsTyping?this._revealedChars=this._fullText.length:this.choices.length===0&&((e=this.onAdvance)==null||e.call(this))},t.prototype.selectChoice=function(e){var t,n;return this.IsTyping||e<0||e>=this.choices.length?!1:((n=(t=this.choices[e]).onSelect)==null||n.call(t),!0)},t.prototype.getChoiceRect=function(e){var t=this.bounds.y+this.bounds.height-8-(this.choices.length-e)*20;return{x:this.bounds.x+12,y:t,width:Math.max(20,this.bounds.width-24),height:18}},t.prototype.getChoiceIndexAt=function(e,t){if(this.IsTyping||this.choices.length===0)return-1;for(var n=0;n<this.choices.length;n+=1){var r=this.getChoiceRect(n);if(e>=r.x&&e<=r.x+r.width&&t>=r.y&&t<=r.y+r.height)return n}return-1},t.prototype.onPointerMove=function(e,t){this._hoveredChoice=this.getChoiceIndexAt(e,t),this._hoveredChoice>=0&&(this._selectedChoice=this._hoveredChoice)},t.prototype.onPointerLeave=function(){this._hoveredChoice=-1},t.prototype.onPointerUp=function(e,t){if(this.IsTyping||this.choices.length===0)this.skipOrAdvance();else{var n=this.getChoiceIndexAt(e,t);n>=0&&this.selectChoice(n)}},t.prototype.onKeyDown=function(e){if(e===`ArrowUp`&&this.choices.length>0)return this._selectedChoice=(this._selectedChoice-1+this.choices.length)%this.choices.length,!0;if(e===`ArrowDown`&&this.choices.length>0)return this._selectedChoice=(this._selectedChoice+1)%this.choices.length,!0;if(e===`Enter`||e===` `)return this.IsTyping||this.choices.length===0?this.skipOrAdvance():this.selectChoice(this._selectedChoice),!0;var t=Number(e);return!Number.isNaN(t)&&t>=1&&t<=this.choices.length&&this.selectChoice(t-1)},t.prototype.draw=function(e){if(this.visible){var t=e.Canvas2DContext;t.fillStyle=this.backgroundColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.borderColor,t.lineWidth=2,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);var n=this.bounds.y+12;if(this.speaker&&(e.drawText(this.speaker,{x:this.bounds.x+14,y:n},{family:this.font.family,size:`13px`,weight:`bold`,color:`#ff8c1a`}),n+=20),e.drawTextBlock(this.VisibleText,{x:this.bounds.x+14,y:n,width:Math.max(20,this.bounds.width-28),height:Math.max(20,this.bounds.height-32)},this.font),!this.IsTyping&&this.choices.length>0)for(var r=this._hoveredChoice>=0?this._hoveredChoice:this._selectedChoice,i=0;i<this.choices.length;i+=1){var a=this.getChoiceRect(i),o=i===r;o&&(t.fillStyle=this._hoveredChoice===i?`rgba(0, 212, 255, 0.22)`:`rgba(0, 212, 255, 0.1)`,t.fillRect(a.x,a.y,a.width,a.height),t.strokeStyle=`#00d4ff`,t.lineWidth=1,t.strokeRect(a.x,a.y,a.width,a.height));var s=o?`› `:`  `;e.drawText(`${s}[${i+1}] ${this.choices[i].label}`,{x:a.x+6,y:a.y+3},{family:this.font.family,size:`12px`,weight:o?`bold`:`normal`,color:o?`#fde047`:`#38bdf8`})}}},t}(nh);(function(){function e(e,t){t===void 0&&(t=[]);var n=this;this._nodes=new Map,this._current=null,this._box=e;for(var r=0;r<t.length;r+=1)this._nodes.set(t[r].id,t[r]);this._box.onAdvance=function(){return n.next()}}return Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),e.prototype.start=function(e){var t=this,n=this._nodes.get(e);if(!n)throw Error(`Dialog node '${e}' not found.`);this._current=n;var r=(n.choices??[]).map(function(e){return Z(Z({},e),{onSelect:function(){var n;(n=e.onSelect)==null||n.call(e),e.nextId?t.start(e.nextId):t.end()}})});this._box.show(n.text,n.speaker??``,r)},e.prototype.next=function(){this._current&&(this._current.nextId?this.start(this._current.nextId):this.end())},e.prototype.end=function(){var e;this._current=null,this._box.visible=!1,(e=this.onEnd)==null||e.call(this)},e})();var hh=new WeakMap;function gh(e){var t;if(e.focus(),e.ownerDocument.activeElement===e){var n=e.closest(`[data-maverick-node]`);n&&((t=hh.get(n))==null||t())}}var _h=new WeakMap;function eg(e){for(var t=0,n=Array.from(_h.get(e)??[]);t<n.length;t++){var r=n[t];if(r.isConnected&&!r.inert&&r.querySelector(`button:not(:disabled),input:not(:disabled),[tabindex]`))return!0}return!1}var tg=new WeakMap;function ng(e,t,n){var r=tg.get(e);r||(r={roots:[],original:new Map},tg.set(e,r));var i=r.roots.indexOf(t),a=i>=0&&i===r.roots.length-1;if(n)r.roots.push(t);else if(i>=0){r.roots.splice(i,1);var o=r.roots[i];o&&t.root.contains(o.previous)&&(o.previous=t.previous),r.original.delete(t.root)}for(var s=0,c=Array.from(e.children);s<c.length;s++){var l=c[s];r.original.has(l)||r.original.set(l,l.inert),l.inert=r.roots.length?l!==r.roots[r.roots.length-1].root:r.original.get(l)}return r.roots.length||tg.delete(e),a}function rg(e,t,n,r,i){i===void 0&&(i=[]);var a=r.ownerDocument,o=a.createElement(`section`);o.setAttribute(`aria-label`,t.id),t.modal&&(o.tabIndex=-1,o.setAttribute(`role`,`dialog`),o.setAttribute(`aria-modal`,`true`));for(var s=new Map,c={root:o,previous:a.activeElement instanceof(a.defaultView?.HTMLElement??HTMLElement)?a.activeElement:null},l=!1,u=new Map,d=0,f=t.nodes;d<f.length;d++){var p=f[d];if(p.type===`scroll`)for(var m=0,h=p.children??[];m<h.length;m++){var g=h[m];u.set(g,n.nodes.get(p.id))}}for(var _=new Set(t.nodes.filter(function(e){return e.type===`scroll`}).flatMap(function(e){return e.children??[]})),v=function(r){var c=t.nodes.find(function(e){return e.id===r}),d=n.nodes.get(r),f=u.get(r),p=function(){return!l&&!o.inert&&d.enabled&&d.visible&&(!f||f.enabled&&f.visible)},m;if(d instanceof ah){var h=a.createElement(`button`);h.type=`button`,h.addEventListener(`click`,function(){var e;p()&&((e=d.onClick)==null||e.call(d))}),m=h}else if(d instanceof dh){var g=a.createElement(`input`);g.type=`checkbox`,g.addEventListener(`change`,function(){p()&&g.checked!==d.checked&&d.onClick()}),m=g}else if(d instanceof uh){var _=a.createElement(`input`);_.type=`range`,_.addEventListener(`input`,function(){p()&&(d.Value=Number(_.value))}),m=_}else if(d instanceof fh){var y=a.createElement(`input`);y.type=`text`,y.addEventListener(`input`,function(){var e;p()&&d.value!==y.value&&(d.value=y.value.slice(0,d.maxLength),(e=d.onChange)==null||e.call(d,d.value))}),m=y}else if(d instanceof oh)m=a.createElement(`progress`);else if(d instanceof mh){var b=a.createElement(`div`);b.setAttribute(`role`,`group`);var x=a.createElement(`p`);x.dataset.dialogText=`true`,b.append(x);var S=a.createElement(`button`);S.type=`button`,S.textContent=`Continue`,S.addEventListener(`click`,function(){p()&&d.skipOrAdvance()}),b.append(S),m=b}else if(d instanceof ih)m=a.createElement(`p`),i.includes(r)&&m.setAttribute(`role`,`status`);else if(m=a.createElement(`div`),d instanceof ph){m.setAttribute(`role`,`region`),m.tabIndex=0;for(var C=0,w=c.children??[];C<w.length;C++){var T=w[C];m.append(v(T))}}s.set(r,m),m.dataset.maverickNode=r,c.focusOrder!==void 0&&(d instanceof ah||d instanceof dh||d instanceof uh||d instanceof fh||d instanceof ph)&&(m.tabIndex=c.focusOrder+1);var E=function(){p()&&e.UI.setFocus(d)};return hh.set(m,E),m.addEventListener(d instanceof mh?`focusin`:`focus`,E),d instanceof ph&&m.addEventListener(`keydown`,function(e){e.target===m&&p()&&d.onKeyDown?.call(d,e.key)&&e.preventDefault()}),m},y=0,b=t.nodes;y<b.length;y++){var p=b[y];_.has(p.id)||o.append(v(p.id))}r.append(o);var x=_h.get(e)??new Set;x.add(o),_h.set(e,x),t.modal?ng(r,c,!0):tg.has(r)&&(tg.get(r).original.set(o,o.inert),o.inert=!0);var S=function(){var e=Array.from(o.querySelectorAll(`button:not([disabled]),input:not([disabled]),[tabindex]`)).filter(function(e){return e.tabIndex>=0&&!e.matches(`:disabled`)&&!e.closest(`[hidden],[inert]`)});return e.sort(function(e,t){return(e.tabIndex>0?e.tabIndex:2**53-1)-(t.tabIndex>0?t.tabIndex:2**53-1)}),e},C=function(e){if(t.modal&&!o.inert&&e.key===`Tab`){var n=S();if(!n.length)e.preventDefault(),o.focus();else{var r=n.indexOf(a.activeElement),i=r<0?e.shiftKey?n.length-1:0:(r+(e.shiftKey?-1:1)+n.length)%n.length;e.preventDefault(),gh(n[i])}}};o.addEventListener(`keydown`,C);var w=function(){if(!l){for(var e=o.contains(a.activeElement),r=function(e){var t=n.nodes.get(e.id),r=s.get(e.id);r.hidden=!t.visible;var c=u.get(e.id),d=!t.enabled||!(!c||c.enabled);t instanceof ph&&(r.inert=d,r.setAttribute(`aria-disabled`,String(d)));var f=t.ariaLabel||(t instanceof ah||t instanceof dh?t.label:t instanceof ih?t.text:``)||e.text||e.id;if(!(t instanceof ih&&i.includes(e.id))&&r.getAttribute(`aria-label`)!==f&&r.setAttribute(`aria-label`,f),(t instanceof ah||t instanceof dh||t instanceof uh||t instanceof fh)&&(r.disabled=d),t instanceof ah||t instanceof ih){var p=t instanceof ah?t.label:t.text;r.textContent!==p&&(r.textContent=p)}else if(t instanceof dh)r.checked=t.checked;else if(t instanceof uh){var m=r;m.min=String(t.min),m.max=String(t.max),m.step=t.step?String(t.step):`any`,m.value=String(t.Value)}else if(t instanceof fh){var m=r;m.maxLength=t.maxLength,m.placeholder=t.placeholder,m.value!==t.value&&(m.value=t.value)}else if(t instanceof oh){var h=r;h.max=1,h.value=t.Value}else if(t instanceof mh){var p=r.querySelector(`[data-dialog-text]`);p&&(p.textContent=[t.speaker,t.VisibleText].filter(Boolean).join(`: `));for(var g=r.querySelectorAll(`button`),_=function(){var e=g.length-1,n=a.createElement(`button`);n.type=`button`,n.addEventListener(`click`,function(){!l&&!o.inert&&!n.hidden&&!n.disabled&&t.visible&&t.enabled&&(!c||c.visible&&c.enabled)&&t.selectChoice(e)}),r.append(n),g=r.querySelectorAll(`button`)};g.length<t.choices.length+1;)_();g.forEach(function(n,r){if(e.focusOrder!==void 0&&(n.tabIndex=e.focusOrder+1),n.disabled=d||r>0&&t.IsTyping,r===0)n.hidden=!t.IsTyping&&t.choices.length>0;else{var i=t.choices[r-1];n.hidden=!i,i&&n.textContent!==i.label&&(n.textContent=i.label)}})}},c=0,d=t.nodes;c<d.length;c++)r(d[c]);if(e&&!o.inert){var f=t.nodes.find(function(e){return n.nodes.get(e.id)?.isFocused}),p=f&&s.get(f.id);p&&!p.contains(a.activeElement)&&!p.closest(`[hidden],[inert]`)&&(p.tabIndex>=0?p:p.querySelector(`button:not([disabled]):not([hidden])`))?.focus(),t.modal&&(!o.contains(a.activeElement)||a.activeElement===o||a.activeElement?.closest(`[hidden],[inert],:disabled`))&&gh(S()[0]??o)}}},T=function(){var e;if(!l){if(l=!0,o.removeEventListener(`keydown`,C),x.delete(o),o.remove(),!t.modal)(e=tg.get(r))==null||e.original.delete(o);else if(ng(r,c,!1)){var n=c.previous;n?.isConnected&&!n.closest(`[hidden],[inert],:disabled`)&&gh(n)}}};try{w(),t.modal&&gh(S()[0]??o)}catch(e){throw T(),e}return{sync:w,dispose:T}}function ig(e){return{load:function(t,n,r,i,a){return gp(this,void 0,void 0,function(){var o,s,c,l,s,u,d,f,p;return _p(this,function(m){switch(m.label){case 0:if(t!==`image`)return[3,6];if(e.Sprites.hasSource(n))throw Error(`Duplicate sprite source`);o=e.Sprites.addSource(n,r),s=function(){e.Sprites.hasSource(n)&&e.Sprites.unload(n)},i.addEventListener(`abort`,s),m.label=1;case 1:return m.trys.push([1,4,5,6]),[4,e.Sprites.preload(n)];case 2:return m.sent(),a(),[4,((p=o.image)?.decode)?.call(p)];case 3:return m.sent(),[2,o.image];case 4:throw c=m.sent(),i.aborted||s(),c;case 5:return i.removeEventListener(`abort`,s),[7];case 6:if(t!==`audio`)return[3,11];if(e.Sounds.getSourceRegistration(n))throw Error(`Duplicate sound source`);e.Sounds.addSource(n,r),l=e.Sounds.getSourceRegistration(n),s=function(){l===e.Sounds.getSourceRegistration(n)&&e.Sounds.unload(n)},i.addEventListener(`abort`,s),m.label=7;case 7:return m.trys.push([7,9,10,11]),[4,e.Sounds.preload(n,i)];case 8:return m.sent(),[2,l];case 9:throw u=m.sent(),s(),u;case 10:return i.removeEventListener(`abort`,s),[7];case 11:if(t!==`font`)return[3,13];if(e.Fonts.has(n))throw Error(`Duplicate font`);return[4,new FontFace(n,`url(`+JSON.stringify(r)+`)`).load()];case 12:return d=m.sent(),i.aborted||(document.fonts.add(d),e.Fonts.add(n,{family:n})),[2,d];case 13:return[4,fetch(r,{signal:i})];case 14:if(!(f=m.sent()).ok)throw Error(`HTTP `+f.status);return a(),[2,f.json()]}})})},alias:function(t,n,r,i){return t===`audio`?e.Sounds.aliasLoaded(n,r):(t===`image`&&e.Sprites.aliasLoaded(n,r),i)},release:function(t,n,r){t===`image`&&e.Sprites.hasSource(n)&&e.Sprites.getSource(n)===r&&e.Sprites.unload(n),t===`audio`&&e.Sounds.getSourceRegistration(n)===r&&e.Sounds.unload(n),t===`font`&&document.fonts.delete(r)&&e.Fonts.remove(n)}}}function ag(e,t){if(t===void 0&&(t=1),typeof e==`string`&&e.startsWith(`#`)){var n=e.slice(1);if(n.length===3){var r=parseInt(n[0]+n[0],16)/255,i=parseInt(n[1]+n[1],16)/255,a=parseInt(n[2]+n[2],16)/255;return[r,i,a,t]}if(n.length===6){var r=parseInt(n.slice(0,2),16)/255,i=parseInt(n.slice(2,4),16)/255,a=parseInt(n.slice(4,6),16)/255;return[r,i,a,t]}}return[1,1,1,t]}function og(e){var t=ag(e),n=t[0],r=t[1],i=t[2];return Math.round(n*255)<<16|Math.round(r*255)<<8|Math.round(i*255)}var sg={kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]},cg=function(){function e(e,t,n,r){r===void 0&&(r=2048),this.logicalWidth=t,this.logicalHeight=n,this.maxQuads=r,this.items=[],this.updated=new WeakSet,this.blend=`normal`,this._postProcess={vignette:0,glow:0,tint:`#ffffff`},this.canvas=e.canvas,this.view=dp(this.canvas,{retain2D:!0})}return e.tryCreate=function(t,n,r){try{var i=t.getContext(`webgl2`,{alpha:!0,antialias:!0,preserveDrawingBuffer:!0});return i?new e(i,n,r):null}catch{return null}},e.prototype.resize=function(e,t){this.logicalWidth=e,this.logicalHeight=t,this.view.resize(this.canvas.width,this.canvas.height)},e.prototype.clear=function(e){e===void 0&&(e=`#000000`),this.items.length=0,this.view.render({camera:sg,nodes:[],background:og(e)})},e.prototype.setBlendMode=function(e){this.blend=e},e.prototype.append=function(e){if(e.width&&e.height){if(this.items.length>=this.maxQuads&&this.submit(!1),e.blend=this.blend,e.width<0||e.height<0){var t=e.x,n=e.y,r=e.width,i=e.height;e.transform=[Math.sign(r),0,0,Math.sign(i),t,n],e.x=e.y=0,e.width=Math.abs(r),e.height=Math.abs(i)}this.items.push(e)}},e.prototype.drawRect=function(e,t,n,r,i,a){a===void 0&&(a=1),this.append({x:e,y:t,width:n,height:r,color:og(i),opacity:Math.min(1,Math.max(0,a))})},e.prototype.drawImageQuad=function(e,t,n,r,i,a,o,s,c,l,u){l===void 0&&(l=1),u===void 0&&(u=`#ffffff`),r&&i&&this.append({image:e,crop:[t,n,r,i],x:a,y:o,width:s,height:c,opacity:Math.min(1,Math.max(0,l)),color:og(u),dynamic:this.updated.has(e)||`getContext`in e||`videoWidth`in e})},e.prototype.uploadTexture=function(e){this.updated.add(e);for(var t=0,n=this.items;t<n.length;t++){var r=n[t];r.image===e&&(r.dynamic=!0)}},e.prototype.submit=function(e){if(this.items.length){var t=this._postProcess,n=t.vignette,r=t.glow,i=t.tint,a=e&&(n||r||i!==`#ffffff`)?{vignette:n,glow:r,tint:og(i)}:void 0;try{this.view.render({camera:sg,nodes:[],overlays:[{width:this.logicalWidth,height:this.logicalHeight,items:this.items,effects:a}]},{clear:!1})}finally{this.items.length=0}}},e.prototype.flush=function(){this.submit(!0)},e.prototype.setPostProcess=function(e){this._postProcess={vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`}},Object.defineProperty(e.prototype,"PostProcess",{get:function(){return Z({},this._postProcess)},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){this.items.length=0,this.view.dispose()},e}();function lg(e){var t=e.ownerDocument.createElement(`canvas`),n=t.getContext(`2d`);if(!n)throw Error(`Unable to create a drawing texture.`);var r=dp(e,{retain2D:!0}),i=1,a=1,o;return{view:r,context:n,resize:function(e,o,s){i=e,a=o,t.width=Math.round(e*s),t.height=Math.round(o*s),n.setTransform(s,0,0,s,0,0),r.resize(e,o,s)},draw3D:function(e){o=e,n.save(),n.resetTransform(),n.clearRect(0,0,t.width,t.height),n.restore()},flush:function(e){var n=e.vignette,s=e.glow,c=e.tint,l=o;o=void 0;var u=ag(c),d=u[0],f=u[1],p=u[2],m=Math.round(255*d)<<16|Math.round(255*f)<<8|Math.round(255*p),h={width:i,height:a,items:[{x:0,y:0,width:i,height:a,image:t,dynamic:!0}],effects:n||s||m!==0xffffff?{vignette:n,glow:s,tint:m}:void 0};l?r.render(Z(Z({},l),{overlays:em(em([],l.overlays??[],!0),[h],!1)})):r.render2D(h)},dispose:function(){r.dispose()}}}var ug={renderer:`three`,showCollisions:!1,showPerfStats:!1,fps:60,width:360,height:270};function dg(e,t,n,r){return n===void 0&&(n=0),r===void 0&&(r={tileWidth:64,tileHeight:32}),{x:(e-t)*(r.tileWidth/2),y:(e+t)*(r.tileHeight/2)-n}}var fg=function(){function e(e,t,n){n===void 0&&(n=ug),this._native=null,this._overlayCanvas=null,this._glRenderer=null,this._activeRenderer=`canvas2d`,this._postProcess={vignette:0,glow:0,tint:`#ffffff`},this._resizeParticipants=new Set,this._id=Math.round(Math.random()*1e3),this._config=Z(Z({},ug),n),this._canvas=null,this._canvas2DCtx=null,this._logger=t,this._sprites=e,this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),this._logger.debug(`GameViewport id#${this._id} created`)}return Object.defineProperty(e.prototype,"NativeSurface",{get:function(){return this._native},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Three",{get:function(){return this._native?.view??this._glRenderer?.view??null},enumerable:!1,configurable:!0}),e.prototype.draw3D=function(e){var t;if(this._glRenderer)this._glRenderer.flush(),this._glRenderer.view.render(e),(t=this._canvas2DCtx)==null||t.clearRect(0,0,this._config.width,this._config.height);else{if(!this._native?.draw3D)throw Error(`A mounted Three.js viewport is required.`);this._native.draw3D(e)}},Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"DevicePixelRatio",{get:function(){return this._dpr},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Canvas",{get:function(){return this._canvas},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveRenderer",{get:function(){return this._activeRenderer},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"WebGL2",{get:function(){return this._glRenderer},enumerable:!1,configurable:!0}),e.prototype.onResize=function(e){var t=this;return this._resizeParticipants.add(e),function(){return t._resizeParticipants.delete(e)}},e.prototype.setRenderScale=function(e){if(!Number.isFinite(e)||e<=0||e>1)throw RangeError(`Invalid render scale`);var t=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio||1);this._dpr!==t*e&&(this._dpr=t*e,this.sizeBuffers(this._config.width??360,this._config.height??270))},e.prototype.resize=function(e,t){if(![e,t].every(Number.isFinite)||e<=0||t<=0)throw Error(`Viewport dimensions must be positive finite numbers.`);var n=Array.from(this._resizeParticipants,function(n){return n({width:e,height:t})});this._config.width=e,this._config.height=t,this.sizeBuffers(e,t);for(var r=0,i=n;r<i.length;r++)(0,i[r])()},e.prototype.sizeBuffers=function(e,t){var n,r,i,a;this._canvas&&!this._native&&this._activeRenderer!==`external`&&(this._canvas.width=Math.round(e*this._dpr),this._canvas.height=Math.round(t*this._dpr)),this._overlayCanvas&&(this._overlayCanvas.width=Math.round(e*this._dpr),this._overlayCanvas.height=Math.round(t*this._dpr)),(n=this._native)==null||n.resize(e,t,this._dpr),(r=this._glRenderer)==null||r.resize(e,t),(a=(i=this._canvas2DCtx)?.setTransform)==null||a.call(i,this._dpr,0,0,this._dpr,0,0)},e.prototype.attachCanvas=function(e){var t;if(this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio||1),this._canvas&&this.detachCanvas(),e.ownerDocument&&this._config.renderer!==`external`&&this._config.renderer!==`webgl2`){var n=this._config.renderer===`canvas2d`?lg(e):cp(e);try{n.resize(this._config.width??360,this._config.height??270,this._dpr)}catch(e){throw n.dispose(),e}this._canvas=e,this._native=n,this._canvas2DCtx=n.context,this._activeRenderer=`three`}else if(this._config.renderer===`external`){if(this._canvas=e,this._activeRenderer=`external`,this._config.native2D){if(this._config.present2D)throw Error(`Choose one external presenter.`);this._native=this._config.native2D(e),this._native.resize(this._config.width??360,this._config.height??270,this._dpr),this._canvas2DCtx=this._native.context}else if(this._config.present2D){var r=e.ownerDocument.createElement(`canvas`);r.width=Math.round((this._config.width??360)*this._dpr),r.height=Math.round((this._config.height??270)*this._dpr);var i=r.getContext(`2d`);if(!i)throw Error(`Cannot create compatibility drawing context.`);i.setTransform(this._dpr,0,0,this._dpr,0,0),this._overlayCanvas=r,this._canvas2DCtx=i}}else{this._canvas=e;var a=this._config.width??(e.width||360),o=this._config.height??(e.height||270);if(e.width=Math.round(a*this._dpr),e.height=Math.round(o*this._dpr),(t=this._glRenderer)==null||t.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._config.renderer===`webgl2`){var s=cg.tryCreate(e,a,o);if(s){if(this._glRenderer=s,s.setPostProcess(this._postProcess),this._activeRenderer=`three`,typeof document<`u`){var c=document.createElement(`canvas`);c.width=e.width,c.height=e.height,this._overlayCanvas=c,this._canvas2DCtx=c.getContext(`2d`)}}else if(e.ownerDocument)throw this.detachCanvas(),Error(`The legacy WebGL2 renderer requires a working WebGL2 context.`)}this._activeRenderer===`canvas2d`&&(this._canvas2DCtx=e.getContext(`2d`)),this._canvas2DCtx&&typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._logger.debug(`Canvas attached to GameViewport id#${this._id} (${this._activeRenderer})`)}},e.prototype.detachCanvas=function(){var e,t;(e=this._native)==null||e.dispose(),this._native=null,(t=this._glRenderer)==null||t.dispose(),this._glRenderer=null,this._overlayCanvas=null,this._activeRenderer=`canvas2d`,this._canvas=null,this._canvas2DCtx=null,this._logger.debug(`Canvas detached from GameViewport id#${this._id}`)},Object.defineProperty(e.prototype,"Canvas2DContext",{get:function(){if(this._activeRenderer===`external`&&!this._canvas2DCtx)throw Error(`External renderer owns the canvas context.`);if(this._canvas&&!this._canvas2DCtx&&(this._canvas2DCtx=this._canvas.getContext(`2d`)),!this._canvas2DCtx)throw Error(`Canvas context being accessed but is not available.`);return this._canvas2DCtx},enumerable:!1,configurable:!0}),e.prototype.clear=function(){var e=this._config.width||0,t=this._config.height||0;if(this._glRenderer){var n=typeof this._config.bgColor==`string`?this._config.bgColor:`#000000`;this._glRenderer.clear(n),this._canvas2DCtx&&(typeof this._canvas2DCtx.setTransform==`function`&&this._canvas2DCtx.setTransform(this._dpr,0,0,this._dpr,0,0),this._canvas2DCtx.clearRect(0,0,e,t))}else{var r=this.Canvas2DContext;typeof r.setTransform==`function`&&r.setTransform(this._dpr,0,0,this._dpr,0,0),r.clearRect(0,0,e,t),r.fillStyle=this._config.bgColor||`blue`,r.fillRect(0,0,e,t)}},e.prototype.setBlendMode=function(e){if(this._glRenderer)this._glRenderer.setBlendMode(e);else{var t=this.Canvas2DContext;t.globalCompositeOperation=e===`additive`?`lighter`:e===`multiply`?`multiply`:`source-over`}},e.prototype.drawRect=function(e,t,n,r,i,a,o){if(o===void 0&&(o=1),this._glRenderer)this._glRenderer.drawRect(e,t,n,r,i),a&&this._canvas2DCtx&&(this._canvas2DCtx.strokeStyle=a,this._canvas2DCtx.lineWidth=o,this._canvas2DCtx.strokeRect(e,t,n,r));else{var s=this.Canvas2DContext;s.fillStyle=i,s.fillRect(e,t,n,r),a&&(s.strokeStyle=a,s.lineWidth=o,s.strokeRect(e,t,n,r))}},e.prototype.drawCircle=function(e,t,n,r,i,a){a===void 0&&(a=1);var o=this.Canvas2DContext;o.beginPath(),o.arc(e,t,n,0,Math.PI*2),o.fillStyle=r,o.fill(),i&&(o.strokeStyle=i,o.lineWidth=a,o.stroke())},e.prototype.drawLine=function(e,t,n,r,i,a){a===void 0&&(a=1);var o=this.Canvas2DContext;o.beginPath(),o.moveTo(e,t),o.lineTo(n,r),o.strokeStyle=i,o.lineWidth=a,o.stroke()},e.prototype.setPostProcess=function(e){var t;this._postProcess={vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`},(t=this._glRenderer)==null||t.setPostProcess(this._postProcess)},Object.defineProperty(e.prototype,"PostProcess",{get:function(){return Z({},this._postProcess)},enumerable:!1,configurable:!0}),e.prototype.flush=function(){var e,t;if(this._native)this._native.flush(this.PostProcess);else if(this._glRenderer){if(this._overlayCanvas){var n=this._config.width||360,r=this._config.height||270;this._glRenderer.setBlendMode(`normal`),this._glRenderer.drawImageQuad(this._overlayCanvas,0,0,this._overlayCanvas.width,this._overlayCanvas.height,0,0,n,r)}this._glRenderer.flush()}else{if(this._postProcess.vignette>0&&this._canvas2DCtx&&typeof this._canvas2DCtx.createRadialGradient==`function`){var n=this._config.width||360,r=this._config.height||270,i=this._canvas2DCtx;i.save();var a=i.createRadialGradient(n/2,r/2,Math.min(n,r)*.25,n/2,r/2,Math.max(n,r)*.72);a.addColorStop(0,`rgba(0,0,0,0)`),a.addColorStop(1,`rgba(0,0,0,${this._postProcess.vignette*.85})`),i.fillStyle=a,i.fillRect(0,0,n,r),i.restore()}this._activeRenderer===`external`&&this._overlayCanvas&&this._canvas&&((t=(e=this._config).present2D)==null||t.call(e,this._overlayCanvas,this._canvas))}},e.prototype.beginCamera=function(e){var t=this.Canvas2DContext;t.save(),t.translate(e.viewportWidth/2,e.viewportHeight/2),t.scale(e.zoom,e.zoom),e.rotation!==0&&t.rotate(e.rotation),t.translate(-(e.x+e.ShakeOffset.x),-(e.y+e.ShakeOffset.y))},e.prototype.endCamera=function(){this.Canvas2DContext.restore()},Object.defineProperty(e.prototype,"PagePosition",{get:function(){var e=this._canvas?.getBoundingClientRect();return{left:e?.left||0,top:e?.top||0,width:e?.width||this._config.width||0,height:e?.height||this._config.height||0}},enumerable:!1,configurable:!0}),e.prototype.clientToLogical=function(e,t){var n=this.PagePosition,r=this._config.width||1,i=this._config.height||1,a=n.width>0?r/n.width:1,o=n.height>0?i/n.height:1;return{x:(e-n.left)*a,y:(t-n.top)*o}},e.prototype.drawElement=function(e,t){var n=this.Canvas2DContext,r=t??e.getWorldPosition(),i=e.Config.rotation??0,a=e.Config.flipX??!1,o=e.Config.flipY??!1,s=e.Config.alpha??1,c=i!==0||a||o||s!==1,l=e.Config.sprite;if(l){c&&typeof n.save==`function`&&(n.save(),n.globalAlpha*=s,n.translate(r.x,r.y),i!==0&&n.rotate(i),a||o)&&n.scale(a?-1:1,o?-1:1);var u=c?0:r.x,d=c?0:r.y;if(this._sprites.hasSprite(l)){var f=this._sprites.getSprite(l),p=this._sprites.getSource(f.source);if(p){var m=f.spriteCoordinates,h=m.x,g=m.y,_=m.width,v=m.height,y=e.Config.spriteScale??1,b=(f.scale??1)*y,x=u+f.renderOffset.x*y,S=d+f.renderOffset.y*y;n.drawImage(p,h,g,_,v,x,S,_*b,v*b)}}else{var p=this._sprites.getSource(l);p&&n.drawImage(p,u,d)}c&&typeof n.restore==`function`&&n.restore()}if(this._config.showCollisions&&e.Config.collisions?.Active)for(var C=0,w=e.Config.collisions.Boxes;C<w.length;C++){var T=w[C];n.beginPath(),n.strokeStyle=T.Color,n.rect(T.XPos,T.YPos,T.Width,T.Height),n.stroke()}},e.prototype.drawText=function(e,t,n){var r=this.Canvas2DContext;t||={x:0,y:0};var i=n.style||`normal`,a=n.variant||`normal`,o=n.weight||`normal`,s=n.size||`10px`,c=n.family||`Arial`,l=n.color||`#000`;r.font=`${i} ${a} ${o} ${s} ${c}`,r.textBaseline=`top`,r.fillStyle=l,r.fillText(e,t.x,t.y),n.stroke_width&&(r.strokeStyle=n.stroke_color||`#fff`,r.lineWidth=n.stroke_width,r.strokeText(e,t.x,t.y))},e.prototype.applyFontString=function(e){var t=e.style||`normal`,n=e.variant||`normal`,r=e.weight||`normal`,i=e.size||`10px`,a=e.family||`Arial`;this._canvas2DCtx&&(this._canvas2DCtx.font=`${t} ${n} ${r} ${i} ${a}`);var o=parseFloat(i);return Number.isFinite(o)&&o>0?o:10},e.prototype.measureLineWidth=function(e,t){return this._canvas2DCtx&&typeof this._canvas2DCtx.measureText==`function`?this._canvas2DCtx.measureText(e).width:e.length*t*.6},e.prototype.measureText=function(e,t,n,r){r===void 0&&(r={});for(var i=this.applyFontString(t),a=r.lineHeight??Math.ceil(i*1.25),o=r.wrap!==!1&&n!==void 0&&n>0,s=e.split(`
`),c=[],l=0,u=s;l<u.length;l++){var d=u[l];if(!o)c.push(d);else if(d===``)c.push(``);else{for(var f=d.split(/\s+/),p=``,m=0,h=f;m<h.length;m++){var g=h[m],_=p?`${p} ${g}`:g;p&&this.measureLineWidth(_,i)>n?(c.push(p),p=g):p=_}p&&c.push(p)}}for(var v=0,y=0,b=c;y<b.length;y++){var x=b[y];v=Math.max(v,this.measureLineWidth(x,i))}return{width:v,height:c.length*a,lines:c,lineHeight:a}},e.prototype.drawTextBlock=function(e,t,n,r){r===void 0&&(r={});var i=this.Canvas2DContext,a=this.measureText(e,n,t.width,r),o=this.applyFontString(n),s=r.align??`left`,c=r.valign??`top`,l=t.y;c===`middle`?l=t.y+(t.height-a.height)/2:c===`bottom`&&(l=t.y+t.height-a.height),i.textBaseline=`top`,i.fillStyle=n.color||`#000`;for(var u=0;u<a.lines.length;u+=1){var d=a.lines[u],f=this.measureLineWidth(d,o),p=t.x;s===`center`?p=t.x+(t.width-f)/2:s===`right`&&(p=t.x+t.width-f);var m=l+u*a.lineHeight;i.fillText(d,p,m),n.stroke_width&&(i.strokeStyle=n.stroke_color||`#fff`,i.lineWidth=n.stroke_width,i.strokeText(d,p,m))}},e}(),pg={source:``,spriteCoordinates:{x:0,y:0,width:20,height:20},renderOffset:{x:0,y:0},scale:1},mg=function(){function e(e){this._cacheBustToken=null,this._cacheBustParam=`v`,this.sources=Object.create(null),this.sprites=Object.create(null),this._logger=e,this._loadPromises=Object.create(null)}return e.prototype.aliasLoaded=function(e,t){if(this.hasSource(t)||!this.getSource(e))throw Error(`Invalid image alias`);this.sources[t]=this.sources[e],this._loadPromises[t]=Promise.resolve()},e.prototype.setCacheBust=function(e,t){t===void 0&&(t=`v`),this._cacheBustToken=e,this._cacheBustParam=t},e.prototype.addSource=function(e,t,n){var r=this;n===void 0&&(n={});var i=um(t,n.cacheBust===!1?null:n.cacheBust??this._cacheBustToken,n.cacheBustParam??this._cacheBustParam);if(typeof Image>`u`){var a={path:i,image:null,state:`error`,error:`Image constructor is not available in this environment.`};return this.sources[e]=a,this._loadPromises[e]=Promise.reject(Error(a.error)),this._logger.warn(`Sprite source '${e}' could not load: Image API unavailable.`),a}var o=new Image,s={path:i,image:o,state:`loading`};return this.sources[e]=s,this._loadPromises[e]=new Promise(function(t,n){o.onload=function(){s.state=`ready`,r._logger.debug(`Sprite image source '${e}' is ready.`),t()},o.onerror=function(){var t=`Failed to load sprite image source '${e}' from '${i}'.`;s.state=`error`,s.error=t,r._logger.warn(t),n(Error(t))},o.src=i,o.complete&&o.naturalWidth>0&&(s.state=`ready`,t())}),this._logger.debug(`Added Sprite image source '${e}'.`),s},e.prototype.getSource=function(e){var t=this.sources[e];return!t||!t.image?null:t.state===`ready`||t.image.complete&&t.image.naturalWidth>0?t.image:null},e.prototype.hasSource=function(e){return!!this.sources[e]},e.prototype.getSourceState=function(e){if(!this.sources[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this.sources[e].state},e.prototype.preload=function(e){return gp(this,void 0,void 0,function(){return _p(this,function(t){switch(t.label){case 0:if(e!==void 0){if(!this._loadPromises[e])throw Error(`Sprite source ID '${e}' does not exist.`);return[2,this._loadPromises[e]]}return[4,Promise.all(Object.values(this._loadPromises))];case 1:return t.sent(),[2]}})})},e.prototype.addSprite=function(e,t,n){if(!this.sources[t])throw Error(`Sprite source ID '${t}' does not exist`);this.sprites[e]=Z(Z({},pg),n),this._logger.debug(`Generated new Sprite ID#'${e}'.`)},e.prototype.hasSprite=function(e){return!!this.sprites[e]},e.prototype.getSprite=function(e){if(!this.sprites[e])throw Error(`Sprite '${e}' does not exist.`);return this.sprites[e]},e.prototype.removeSprite=function(e){return this.sprites[e]?(delete this.sprites[e],!0):!1},e.prototype.unload=function(e){if(!this.sources[e])return!1;delete this.sources[e],delete this._loadPromises[e];for(var t=Object.keys(this.sprites),n=0;n<t.length;n+=1){var r=t[n];this.sprites[r].source===e&&delete this.sprites[r]}return this._logger.debug(`Unloaded Sprite source '${e}'.`),!0},e.prototype.unloadAll=function(){this.sources=Object.create(null),this.sprites=Object.create(null),this._loadPromises=Object.create(null)},e}(),hg=function(){function e(e){this._elements=Object.create(null),this._elementIndex=[],this._logger=e}return e.prototype.add=function(e){var t=this,n=e.Config.name;if(this._elements[n])throw Error(`Element '${n}' already exists`);this._elements[n]=e,this._elementIndex.push(e),e.setWorldPositionResolver(function(e){return t.getWorldPosition(e)}),this._logger.debug(`Added GameElement '${n}' to manager.`)},e.prototype.has=function(e){return!!this._elements[e]},e.prototype.get=function(e){if(!this._elements[e])throw Error(`Element ${e} not found`);return this._elements[e]},e.prototype.remove=function(e){var t=this._elements[e];return t?(delete this._elements[e],this._elementIndex=this._elementIndex.filter(function(e){return e!==t}),t.setWorldPositionResolver(null),this._logger.debug(`Removed GameElement '${e}' from manager.`),!0):!1},e.prototype.clear=function(){for(var e=0;e<this._elementIndex.length;e+=1)this._elementIndex[e].setWorldPositionResolver(null);this._elements=Object.create(null),this._elementIndex=[],this._logger.debug(`Cleared all GameElements from manager.`)},Object.defineProperty(e.prototype,"All",{get:function(){return this._elementIndex},enumerable:!1,configurable:!0}),e.prototype.getWorldPosition=function(e){for(var t=typeof e==`string`?this.get(e):e,n=0,r=0,i=new Set;t;){var a=t.Config.name;if(i.has(a))throw Error(`Cyclic parent hierarchy detected at element '${a}'.`);i.add(a),n+=t.Config.pos?.x??0,r+=t.Config.pos?.y??0,t=t.Config.parent?this.get(t.Config.parent):void 0}return{x:n,y:r}},e.prototype.update=function(e,t){for(var n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onUpdate&&typeof this._elementIndex[n].onUpdate==`function`&&this._elementIndex[n].onUpdate(e,t)},e.prototype.redraw=function(e,t){for(var n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onDraw&&typeof this._elementIndex[n].onDraw==`function`&&this._elementIndex[n].onDraw(e,t)},e.prototype.redrawSorted=function(e,t){for(var n=em([],this._elementIndex,!0).sort(function(e,t){var n=(e.Config.zIndex??0)-(t.Config.zIndex??0);return n===0?(e.Config.pos?.y??0)-(t.Config.pos?.y??0):n}),r=0;r<n.length;r+=1)n[r].onDraw&&typeof n[r].onDraw==`function`&&n[r].onDraw(e,t)},e}(),gg={family:`Arial`,size:`10px`,color:`black`,style:`normal`,variant:`normal`,weight:`normal`},_g=function(){function e(e){this._logger=e,this._fonts={},this.add(`default`)}return e.prototype.add=function(e,t){if(t===void 0&&(t={}),this._fonts[e])throw Error(`Font '${e}' already set`);this._fonts[e]=Z(Z({},gg),t),this._logger.debug(`Added font '${e}'`)},e.prototype.get=function(e){if(!this._fonts[e])throw Error(`Font '${e}' not set`);return this._fonts[e]},e.prototype.has=function(e){return!!this._fonts[e]},e.prototype.remove=function(e){if(e==="default")return!1;var t=this.has(e);return delete this._fonts[e],t},e}(),e_=function(){function e(){var e=this;this.status=`ready`,typeof Audio<`u`?(this.audio=new Audio,this.audio.onplay=function(){e.status=`playing`},this.audio.onplaying=function(){e.status=`playing`},this.audio.onwaiting=function(){e.status=`ready`},this.audio.onpause=function(){e.status===`playing`&&(e.status=`paused`)},this.audio.onended=function(){e.status=`ready`}):this.audio=null}return e.prototype.setVolume=function(e){this.audio&&(this.audio.volume=Math.max(0,Math.min(1,e)))},Object.defineProperty(e.prototype,"Status",{get:function(){return this.status},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Source",{get:function(){return this.audio?.src??``},set:function(e){this.audio&&(this.audio.src=e)},enumerable:!1,configurable:!0}),e.prototype.play=function(){return gp(this,void 0,void 0,function(){return _p(this,function(e){switch(e.label){case 0:if(typeof window>`u`||!this.audio)return[2,!1];e.label=1;case 1:return e.trys.push([1,3,,4]),[4,this.audio.play()];case 2:return e.sent(),this.status=`playing`,[2,!0];case 3:return e.sent(),this.status=`ready`,[2,!1];case 4:return[2]}})})},e.prototype.pause=function(){typeof window<`u`&&this.audio&&this.audio.pause()},e.prototype.stop=function(){if(typeof window<`u`&&this.audio){this.audio.pause();try{this.audio.currentTime=0}catch{}}this.status=`ready`},e.prototype.mute=function(){typeof window<`u`&&this.audio&&(this.audio.muted=!0)},e.prototype.unmute=function(){typeof window<`u`&&this.audio&&(this.audio.muted=!1)},e}(),t_=function(){function e(e,t){t===void 0&&(t=10),this.routes=new Map,this.activeMusicGain=null,this.cacheBustToken=null,this.cacheBustParam=`v`,this.loading=!1,this.logger=e,this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={},this.channels=[],this.buses={},this.activeWebSources=new Set,this.activeMusicSource=null,this.audioCtx=this.createAudioContext(),this.initBus(`master`,1),this.initBus(`sfx`,1),this.initBus(`music`,1),this.logger.info(`Initiating ${t} Audio Channels...`);for(var n=0;n<t;n+=1)this.channels[n]=new e_,this.channels[n].mute()}return e.prototype.createAudioContext=function(){if(typeof window>`u`)return null;var e=window.AudioContext??window.webkitAudioContext??globalThis.AudioContext;if(typeof e!=`function`)return null;try{return new e}catch{return null}},e.prototype.initBus=function(e,t){var n=null;if(this.audioCtx&&typeof this.audioCtx.createGain==`function`){if(n=this.audioCtx.createGain(),n.gain.value=t,e===`master`)n.connect(this.audioCtx.destination);else{var r=this.buses.master?.gainNode;r?n.connect(r):n.connect(this.audioCtx.destination)}}this.buses[e]={volume:t,muted:!1,gainNode:n}},e.prototype.aliasLoaded=function(e,t){if(this.sources[t]||this.sourceStates[e]!==`ready`)throw Error(`Invalid sound alias`);return this.sources[t]=this.sources[e],this.sourceStates[t]=`ready`,this.buffers[e]&&(this.buffers[t]=this.buffers[e]),this.sourceRegistrations[t]={}},e.prototype.setLoading=function(e){this.loading=e;for(var t=0,n=this.channels;t<n.length;t++){var r=n[t];r.Status===`playing`&&(e?r.mute():r.unmute())}for(var i=0,a=Object.keys(this.buses);i<a.length;i++){var o=a[i];this.applyBusGain(o)}},e.prototype.applyBusGain=function(e){var t=this;this.routes.forEach(function(n,r){var i=n.bus,a=n.gain;if(e===`master`||e===i){var o=t.isBusMuted(`master`)||t.isBusMuted(i),s=i===`master`?1:t.getBusVolume(`master`);r.setVolume(o?0:s*t.getBusVolume(i)*a)}});var n=this.buses[e];if(n&&n.gainNode){var r=this.loading||n.muted?0:n.volume;n.gainNode.gain.value=r,this.audioCtx&&typeof n.gainNode.gain.setValueAtTime==`function`&&n.gainNode.gain.setValueAtTime(r,this.audioCtx.currentTime)}},e.prototype.unlock=function(){return gp(this,void 0,void 0,function(){return _p(this,function(e){switch(e.label){case 0:if(!(this.audioCtx&&this.audioCtx.state===`suspended`&&typeof this.audioCtx.resume==`function`))return[3,4];e.label=1;case 1:return e.trys.push([1,3,,4]),[4,this.audioCtx.resume()];case 2:case 3:return e.sent(),[3,4];case 4:return[2]}})})},e.prototype.setBusVolume=function(e,t){var n=Math.min(1,Math.max(0,t));this.buses[e]?(this.buses[e].volume=n,this.applyBusGain(e)):this.initBus(e,n)},e.prototype.getBusVolume=function(e){return this.buses[e]?.volume??1},e.prototype.setBusMuted=function(e,t){this.buses[e]||this.initBus(e,1),this.buses[e].muted=t,this.applyBusGain(e)},e.prototype.isBusMuted=function(e){return!!this.buses[e]?.muted},e.prototype.getSourceState=function(e){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return this.sourceStates[e]??`idle`},e.prototype.getSourceRegistration=function(e){return this.sourceRegistrations[e]??null},e.prototype.getNextAvailableChannel=function(){var e=this.channels.findIndex(function(e){return e.Status===`ready`});if(e<0)throw Error(`Too much audio playing at once`);return e},e.prototype.setCacheBust=function(e,t,n){t===void 0&&(t=`v`),this.cacheBustToken=e,this.cacheBustParam=t,this.fetchCacheMode=n},e.prototype.addSource=function(e,t,n){if(n===void 0&&(n={}),this.sources[e])throw Error(`Sound source '${e}' already exists`);var r=um(t,n.cacheBust===!1?null:n.cacheBust??this.cacheBustToken,n.cacheBustParam??this.cacheBustParam);this.sources[e]=r,this.sourceRegistrations[e]=Object.freeze({url:r}),this.sourceStates[e]=`idle`,this.logger.debug(`Added sound '${e}' with source '${r}'`)},e.prototype.preload=function(e,t){return gp(this,void 0,void 0,function(){var n,r,i,a,o,s,c,l,u,d,f,p;return _p(this,function(m){switch(m.label){case 0:n=e===void 0?Object.keys(this.sources):[e],r=0,i=n,m.label=1;case 1:if(!(r<i.length))return[3,18];if(a=i[r],!(o=this.sources[a]))throw Error(`Sound source '${a}' does not exist`);return this.buffers[a]?[3,17]:this.audioCtx&&typeof fetch==`function`?[3,5]:t&&typeof fetch==`function`?[4,fetch(o,{signal:t})]:[3,4];case 2:if(!(s=m.sent()).ok)throw Error(`Audio unavailable`);return[4,s.arrayBuffer()];case 3:if(m.sent(),t.aborted)return[2];m.label=4;case 4:return this.sourceStates[a]=`ready`,[3,17];case 5:this.sourceStates[a]=`loading`,m.label=6;case 6:return m.trys.push([6,16,,17]),t?[4,fetch(o,{cache:this.fetchCacheMode,signal:t})]:[3,8];case 7:return l=m.sent(),[3,13];case 8:return this.fetchCacheMode?[4,fetch(o,{cache:this.fetchCacheMode})]:[3,10];case 9:return u=m.sent(),[3,12];case 10:return[4,fetch(o)];case 11:u=m.sent(),m.label=12;case 12:l=u,m.label=13;case 13:if((c=l).ok===!1)throw Error(`Audio unavailable`);return[4,c.arrayBuffer()];case 14:return d=m.sent(),[4,this.audioCtx.decodeAudioData(d)];case 15:return f=m.sent(),t?.aborted?[2]:(this.buffers[a]=f,this.sourceStates[a]=`ready`,[3,17]);case 16:if(p=m.sent(),t?.aborted)return[2];throw this.sourceStates[a]=`error`,this.logger.warn(`Failed to preload sound '${a}' from '${o}'.`),p;case 17:return r++,[3,1];case 18:return[2]}})})},e.prototype.play=function(e){return gp(this,arguments,void 0,function(e,t){var n,r,i,a,o,s,c,l,u=this;return t===void 0&&(t={}),_p(this,function(d){switch(d.label){case 0:if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return typeof window>`u`||this.loading||(n=t.bus??`sfx`,this.buses[n]||this.initBus(n,1),this.buses.master?.muted||this.buses[n]?.muted)?[2,!1]:this.audioCtx&&this.buffers[e]?[4,this.unlock()]:[3,2];case 1:return d.sent(),r=this.audioCtx.createBufferSource(),r.buffer=this.buffers[e],r.loop=!!t.loop,t.rate!==void 0&&(r.playbackRate.value=t.rate),i=this.audioCtx.createGain(),i.gain.value=Math.min(1,Math.max(0,t.volume??1)),r.connect(i),a=this.buses[n].gainNode,o=a??this.audioCtx.destination,t.pan!==void 0&&typeof this.audioCtx.createStereoPanner==`function`?(s=this.audioCtx.createStereoPanner(),s.pan.value=Math.min(1,Math.max(-1,t.pan)),i.connect(s),s.connect(o)):i.connect(o),this.activeWebSources.add(r),r.onended=function(){u.activeWebSources.delete(r)},r.start(0),[2,!0];case 2:return this.buses.master?.muted||this.buses[n]?.muted?[2,!1]:(c=this.getNextAvailableChannel(),this.logger.debug(`Playing ${e} on channel#${c}`),this.channels[c].Source=this.sources[e],this.routes.set(this.channels[c],{bus:n,gain:Math.min(1,Math.max(0,t.volume??1))}),this.applyBusGain(n),this.channels[c].unmute(),[4,this.channels[c].play()]);case 3:return(l=d.sent())||(this.channels[c].mute(),this.logger.warn(`Failed to play sound '${e}' on channel#${c}`)),[2,l]}})})},e.prototype.playMusic=function(e){return gp(this,arguments,void 0,function(e,t){var n,r,i,a=this;return t===void 0&&(t={}),_p(this,function(o){switch(o.label){case 0:return this.stopMusic(),typeof window>`u`?[2,!1]:this.audioCtx&&this.buffers[e]?[4,this.unlock()]:[3,2];case 1:return o.sent(),n=this.audioCtx.createBufferSource(),n.buffer=this.buffers[e],n.loop=t.loop??!0,r=this.audioCtx.createGain(),r.gain.value=Math.min(1,Math.max(0,t.volume??1)),n.connect(r),(i=this.buses.music?.gainNode)?r.connect(i):r.connect(this.audioCtx.destination),this.activeMusicSource=n,this.activeMusicGain=r,this.activeWebSources.add(n),n.onended=function(){a.activeWebSources.delete(n),a.activeMusicSource===n&&(a.activeMusicSource=null)},n.start(0),[2,!0];case 2:return[2,this.play(e,Z(Z({},t),{bus:`music`}))]}})})},e.computeSpatialMix=function(e,t,n,r,i){n===void 0&&(n=600),r===void 0&&(r=1),i===void 0&&(i=n*.6);var a=e.x-t.x,o=e.y-t.y,s=Math.hypot(a,o);if(n<=0||s>=n)return{volume:0,pan:0};var c=Math.max(0,1-s/n),l=Math.min(1,Math.max(-1,a/Math.max(1,i)));return{volume:Math.min(1,Math.max(0,r*c)),pan:l}},e.prototype.playSpatial=function(t,n,r){return gp(this,arguments,void 0,function(t,n,r,i){var a,o;return i===void 0&&(i={}),_p(this,function(s){if(!this.sources[t])throw Error(`Sound source '${t}' does not exist`);return a=i.maxDistance??600,(o=e.computeSpatialMix(n,r,a,i.volume??1,i.panRange??a*.6)).volume<=0?[2,!1]:[2,this.play(t,Z(Z({},i),{volume:o.volume,pan:o.pan}))]})})},e.prototype.crossfadeMusic=function(e){return gp(this,arguments,void 0,function(e,t,n){var r,i,a,o,s,c,l,u,d=this;return t===void 0&&(t=1),n===void 0&&(n={}),_p(this,function(f){switch(f.label){case 0:return typeof window>`u`?[2,!1]:!this.audioCtx||!this.buffers[e]||t<=0?[2,this.playMusic(e,n)]:[4,this.unlock()];case 1:if(f.sent(),r=this.audioCtx.currentTime,i=Math.max(.02,t),a=this.activeMusicSource,o=this.activeMusicGain,a&&o)try{o.gain.setValueAtTime(o.gain.value,r),o.gain.linearRampToValueAtTime(0,r+i),a.stop(r+i+.02)}catch{}return s=this.audioCtx.createBufferSource(),s.buffer=this.buffers[e],s.loop=n.loop??!0,c=Math.min(1,Math.max(0,n.volume??1)),(l=this.audioCtx.createGain()).gain.setValueAtTime(0,r),l.gain.linearRampToValueAtTime(c,r+i),s.connect(l),u=this.buses.music?.gainNode,l.connect(u??this.audioCtx.destination),this.activeMusicSource=s,this.activeMusicGain=l,this.activeWebSources.add(s),s.onended=function(){d.activeWebSources.delete(s),d.activeMusicSource===s&&(d.activeMusicSource=null,d.activeMusicGain=null)},s.start(0),[2,!0]}})})},e.prototype.stopMusic=function(){if(this.activeMusicSource){try{this.activeMusicSource.stop()}catch{}this.activeWebSources.delete(this.activeMusicSource),this.activeMusicSource=null,this.activeMusicGain=null}},e.prototype.stopAll=function(){this.logger.info(`Stopping audio channels`),this.stopMusic();for(var e=Array.from(this.activeWebSources),t=0;t<e.length;t+=1)try{e[t].stop()}catch{}this.activeWebSources.clear();for(var n=0,r=this.channels;n<r.length;n++){var i=r[n];i.stop(),i.mute()}this.audioCtx&&typeof this.audioCtx.suspend==`function`&&this.audioCtx.state===`running`&&this.audioCtx.suspend().catch(function(){})},e.prototype.dispose=function(){this.stopAll(),this.audioCtx&&typeof this.audioCtx.close==`function`&&this.audioCtx.state!==`closed`&&this.audioCtx.close().catch(function(){}),this.audioCtx=null},e.prototype.reopen=function(){if(!this.audioCtx){var e=Object.entries(this.buses).map(function(e){var t=e[0],n=e[1];return{id:t,volume:n.volume,muted:n.muted}});if(this.audioCtx=this.createAudioContext(),this.audioCtx){this.buses={};for(var t=0,n=e.sort(function(e,t){return Number(t.id===`master`)-Number(e.id===`master`)});t<n.length;t++){var r=n[t],i=r.id,a=r.volume,o=r.muted;this.initBus(i,a),this.setBusMuted(i,o)}}}},e.prototype.unload=function(e){var t=!!this.sources[e];return delete this.sources[e],delete this.sourceRegistrations[e],delete this.sourceStates[e],delete this.buffers[e],t},e.prototype.unloadAll=function(){this.stopAll(),this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={}},e}(),n_;{let e=n_||={};e[e.warn=0]=`warn`,e[e.info=1]=`info`,e[e.debug=2]=`debug`}var r_=function(){function e(e,t){this.logLevel=t,this.gameId=e}return e.prototype.debug=function(e){this.logLevel==n_.debug&&console.log(`[GID${this.gameId}][DEBUG] ${e}`)},e.prototype.info=function(e){this.logLevel>=n_.info&&console.log(`[GID${this.gameId}][INFO] ${e}`)},e.prototype.warn=function(e){this.logLevel>=n_.warn&&console.log(`[GID${this.gameId}][WARN] ${e}`)},e}(),i_=function(){function e(){this._bindings=new Map,this._keysDown=new Set,this._mouseDown=new Set,this._polledButtonCounts=new Map,this._gamepadDown=new Map,this._touches=new Map,this._prevActions=new Set,this._currActions=new Set,this._suppressed=!1,this._blockedKeys=new Set,this._blockedMouse=new Set,this._blockedGamepad=new Set,this._blockedAxes=new Set,this._blockedTouches=new Set}return e.prototype.isKeyBlocked=function(e){return this._suppressed||this._blockedKeys.has(e)},e.prototype.setSuppressed=function(e){if(e!==this._suppressed){if(e){for(var t=0,n=Array.from(this._keysDown);t<n.length;t++){var r=n[t];this._blockedKeys.add(r)}for(var i=0,a=Array.from(this._mouseDown);i<a.length;i++){var o=a[i];this._blockedMouse.add(o)}for(var s=0,c=Array.from(this._gamepadDown);s<c.length;s++)for(var l=c[s],u=l[0],d=l[1],f=0,p=Array.from(d);f<p.length;f++){var o=p[f];this._blockedGamepad.add(`${u}:${o}`)}for(var m=0,h=Array.from(this._touches.keys());m<h.length;m++){var g=h[m];this._blockedTouches.add(g)}this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear()}this._suppressed=e}},e.prototype.bindAction=function(e,t){this._bindings.set(e,em([],t,!0))},e.prototype.hasAction=function(e){return this._bindings.has(e)},e.prototype.unbindAction=function(e){this._bindings.delete(e)},e.prototype.setKeyState=function(e,t){t||this._blockedKeys.delete(e),t&&this._suppressed&&this._blockedKeys.add(e),t&&(this._suppressed||this._blockedKeys.has(e))||(t?this._keysDown.add(e):this._keysDown.delete(e))},e.prototype.setMouseButtonState=function(e,t){t||this._blockedMouse.delete(e),t&&this._suppressed&&this._blockedMouse.add(e),t&&(this._suppressed||this._blockedMouse.has(e))||(t?this._mouseDown.add(e):this._mouseDown.delete(e))},e.prototype.setGamepadButtonState=function(e,t,n){n===void 0&&(n=0);var r=`${n}:${e}`;if(t||this._blockedGamepad.delete(r),t&&this._suppressed&&this._blockedGamepad.add(r),!(t&&(this._suppressed||this._blockedGamepad.has(r)))){var i=this._gamepadDown.get(n);i||(i=new Set,this._gamepadDown.set(n,i)),t?i.add(e):i.delete(e)}},e.prototype.captureGamepadButton=function(e,t){var n;t===void 0&&(t=0),this._blockedGamepad.add(`${t}:${e}`),(n=this._gamepadDown.get(t))==null||n.delete(e)},e.prototype.pollGamepads=function(){var e=this;if(typeof navigator<`u`&&typeof navigator.getGamepads==`function`){var t=navigator.getGamepads();if(t){this._polledButtonCounts.forEach(function(n,r){for(var i=t[r],a=i&&i.connected!==!1?i.buttons.length:0,o=a;o<n;o++)e.setGamepadButtonState(o,!1,r);a||e._polledButtonCounts.delete(r)});for(var n=0;n<t.length;n+=1){var r=t[n];if(r&&r.connected!==!1){this._polledButtonCounts.set(r.index??n,r.buttons.length);for(var i=0;i<r.buttons.length;i+=1)this.setGamepadButtonState(i,!!r.buttons[i]?.pressed,r.index??n);for(var a=0;a<r.axes.length;a++){var o=`${r.index??n}:${a}`;Math.abs(r.axes[a])<.15?this._blockedAxes.delete(o):this._suppressed&&this._blockedAxes.add(o)}}}}}},e.prototype.getGamepadAxis=function(e,t,n){if(t===void 0&&(t=0),n===void 0&&(n=.15),typeof navigator>`u`||typeof navigator.getGamepads!=`function`)return 0;var r=navigator.getGamepads()?.[t],i=r?.connected===!1?0:r?.axes?.[e]??0,a=`${t}:${e}`;return Math.abs(i)<.15?this._blockedAxes.delete(a):this._suppressed&&this._blockedAxes.add(a),this._suppressed||this._blockedAxes.has(a)||Math.abs(i)<n?0:i},e.prototype.setTouchPoint=function(e,t,n,r){if(r||this._blockedTouches.delete(e),this._suppressed&&r&&this._blockedTouches.add(e),!(r&&(this._suppressed||this._blockedTouches.has(e)))){if(!r)this._touches.delete(e);else{var i=this._touches.get(e);i?(i.x=t,i.y=n):this._touches.set(e,{id:e,x:t,y:n,startX:t,startY:n})}}},Object.defineProperty(e.prototype,"ActiveTouches",{get:function(){return Array.from(this._touches.values())},enumerable:!1,configurable:!0}),e.prototype.getVirtualStick=function(e,t,n,r){r===void 0&&(r=.15);for(var i=Math.max(1,n),a=Array.from(this._touches.values()),o=0;o<a.length;o+=1){var s=a[o];if(Math.hypot(s.startX-e,s.startY-t)<=i*1.25){var c=s.x-e,l=s.y-t,u=Math.hypot(c,l);if(u===0)return{x:0,y:0,active:!0};var d=Math.min(1,u/i);return d<r?{x:0,y:0,active:!0}:{x:c/u*d,y:l/u*d,active:!0}}}return{x:0,y:0,active:!1}},e.prototype.clearAll=function(){this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._polledButtonCounts.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this._blockedKeys.clear(),this._blockedMouse.clear(),this._blockedGamepad.clear(),this._blockedAxes.clear(),this._blockedTouches.clear()},e.prototype.evaluateAction=function(e){var t=this._bindings.get(e);if(!t)return!1;for(var n=0;n<t.length;n+=1){var r=t[n];if(typeof r==`string`){if(this._keysDown.has(r))return!0}else if(`mouseButton`in r){if(this._mouseDown.has(r.mouseButton))return!0}else if(`gamepadButton`in r){var i=r.gamepadIndex??0;if(this._gamepadDown.get(i)?.has(r.gamepadButton))return!0}else for(var a=r.touchRect,o=a.x,s=a.y,c=a.width,l=a.height,u=Array.from(this._touches.values()),d=0;d<u.length;d+=1){var f=u[d];if(f.x>=o&&f.x<=o+c&&f.y>=s&&f.y<=s+l)return!0}}return!1},e.prototype.update=function(){if(this._suppressed)this._prevActions.clear(),this._currActions.clear();else{this._prevActions=new Set(this._currActions),this._currActions.clear();for(var e=Array.from(this._bindings.keys()),t=0;t<e.length;t+=1)this.evaluateAction(e[t])&&this._currActions.add(e[t])}},e.prototype.isActionPressed=function(e){return this._currActions.has(e)},e.prototype.isActionJustPressed=function(e){return this._currActions.has(e)&&!this._prevActions.has(e)},e.prototype.isActionJustReleased=function(e){return!this._currActions.has(e)&&this._prevActions.has(e)},e.prototype.getActionStates=function(){var e=this;return Array.from(this._bindings.keys(),function(t){return{action:t,pressed:e.isActionPressed(t),justPressed:e.isActionJustPressed(t),justReleased:e.isActionJustReleased(t)}})},e}(),a_=function(){function e(e){this._scenes=Object.create(null),this._current=null,this._activeGame=null,this._transition=null,this.layers=[],this.pending=[],this.visiting=!1,this.inputRevision=0,this._logger=e}return Object.defineProperty(e.prototype,"InputRevision",{get:function(){return this.inputRevision},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"LayerIds",{get:function(){return this.layers.map(function(e){return e.scene.Id})},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"HasModal",{get:function(){return this.layers.some(function(e){return!!e.modal||!!e.pauseBelow})},enumerable:!1,configurable:!0}),e.prototype.visit=function(e){if(this.visiting)return e();this.visiting=!0;try{for(var t=e(),n=0;n<this.pending.length;++n)this.pending[n]();return t}finally{this.pending.length=0,this.visiting=!1}},e.prototype.mutate=function(e){this.visiting?this.pending.push(e):this.visit(e)},e.prototype.validateLayer=function(e,t){if(!Number.isFinite(e.drawOrder??0)||!Number.isFinite(e.updateOrder??0))throw RangeError(`Invalid layer order`);for(var n=0,r=this.layers;n<r.length;n++){var i=r[n];if(i!==t){if(i.scene===e.scene)throw Error(`Scene is already on the stack`);if(e.worldId!==void 0&&e.worldId===i.worldId&&e.active!==!1&&i.active!==!1)throw Error(`World already has an update owner`)}}},e.prototype.refreshLayers=function(){var e,t,n;this.inputRevision++;var r=this._activeGame;(e=r?.setSceneInputSuppressed)==null||e.call(r,this.HasModal);for(var i=!1,a=this.layers.length-1;a>=0;--a){var o=this.layers[a],s=!i&&o.active!==!1;o.running!==s&&(o.running=s,s?(t=o.onResume)==null||t.call(o):(n=o.onSuspend)==null||n.call(o)),o.pauseBelow&&(i=!0)}},e.prototype.exitLayer=function(e){var t=this.layers.splice(e,1)[0];try{t.scene.onExit(this._activeGame)}finally{t.scene.clearClocks(),t.scene.deactivateVisualBehaviors()}},e.prototype.enterLayer=function(e,t,n){var r,i=this._activeGame;if(!i||!this._current)throw Error(`Switch to a base scene first`);if(n&&this.layers.length<2)throw Error(`No overlay to replace`);(r=i.assertPrepared)==null||r.call(i,e);var a=Z(Z({},t),{scene:this.get(e),running:!0});this.validateLayer(a,n?this.layers[this.layers.length-1]:void 0);try{n&&this.exitLayer(this.layers.length-1),this.layers.push(a);try{a.scene.onEnter(i),a.scene.activateVisualBehaviors()}catch(e){throw this.exitLayer(this.layers.length-1),e}}finally{this.refreshLayers()}},e.prototype.loadTo=function(e,t,n){if(n===void 0&&(n={}),t.Scenes!==this)throw Error(`Scene manager belongs to another game`);return t.prepareScene(e,n)},e.prototype.pushLayer=function(e,t){var n=this;t===void 0&&(t={}),this.mutate(function(){return n.enterLayer(e,t,!1)})},e.prototype.replaceLayer=function(e,t){var n=this;t===void 0&&(t={}),this.mutate(function(){return n.enterLayer(e,t,!0)})},e.prototype.popLayer=function(){var e=this;this.mutate(function(){var t;if(!(e.layers.length<2)&&!e._activeGame?.IsLoading){var n=e.layers[e.layers.length-1].scene.Id;try{e.exitLayer(e.layers.length-1),(t=e._activeGame?.Loading)==null||t.releaseScene(n)}finally{e.refreshLayers()}}})},e.prototype.setLayer=function(e,t){var n=this;this.mutate(function(){var r=n.layers.find(function(t){return t.scene.Id===e});if(!r)throw Error(`Scene is not on the stack`);n.validateLayer(Z(Z({},r),t),r),Object.assign(r,t),n.refreshLayers()})},e.prototype.disposeLayers=function(){var e=this;this.mutate(function(){e._transition=null;for(var t;e.layers.length;)try{e.exitLayer(e.layers.length-1)}catch(e){t??=e}if(e.refreshLayers(),e._current=null,e._activeGame=null,t)throw t})},e.prototype.dispatchInput=function(e){var t=this;return this._activeGame?.IsLoading?!0:this.visit(function(){for(var n=t.drawOrder(),r=n.length-1;r>=0;--r){var i=n[r];if((i.inputEnabled??i.running)&&i.onInput?.call(i,e)||i.modal||i.pauseBelow)return!0}return!1})},e.prototype.drawOrder=function(){return this.layers.slice().sort(function(e,t){return(e.drawOrder??0)-(t.drawOrder??0)})},e.prototype.forRunning=function(e){var t=this;this.layers.length&&(this.layers.length===1?this.layers[0].running&&this.visit(function(){return e(t.layers[0].scene)}):this.visit(function(){for(var n=t.layers.filter(function(e){return e.running}).sort(function(e,t){return(e.updateOrder??0)-(t.updateOrder??0)}),r=0,i=n;r<i.length;r++)e(i[r].scene)}))},Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsTransitioning",{get:function(){return this._transition!==null},enumerable:!1,configurable:!0}),e.prototype.add=function(e){if(this._scenes[e.Id])throw Error(`Scene '${e.Id}' already exists.`);this._scenes[e.Id]=e,this._logger.debug(`Added Scene '${e.Id}'.`)},e.prototype.has=function(e){return!!this._scenes[e]},e.prototype.get=function(e){if(!this._scenes[e])throw Error(`Scene '${e}' not found.`);return this._scenes[e]},e.prototype.remove=function(e,t){var n=this;return this._scenes[e]?this.visiting?(this.pending.push(function(){return n.removeNow(e,t)}),!0):this.visit(function(){return n.removeNow(e,t)}):!1},e.prototype.removeNow=function(e,t){if(!this._scenes[e])return!1;var n=this._activeGame?.Loading,r=this.LayerIds,i=this.layers.findIndex(function(t){return t.scene.Id===e});if(i>0)try{this.exitLayer(i)}finally{this.refreshLayers()}if(this._transition?.targetId===e&&(this._transition=null),this._current?.Id===e){this.clearOverlays(),this.layers.length=0;var a=t??this._activeGame;if(a)try{this._current.onExit(a)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}this._current=null,this._activeGame=null}this._scenes[e].disposeVisualBehaviors(),delete this._scenes[e];for(var o=0,s=r;o<s.length;o++){var c=s[o];this.LayerIds.includes(c)||n?.releaseScene(c)}return!0},e.prototype.switchTo=function(e,t,n){var r=this,i;(i=t.assertPrepared)==null||i.call(t,e);var a=this.get(e);return this.visiting?(this.pending.push(function(){return r.switchNow(e,t,n)}),a):this.switchNow(e,t,n)},e.prototype.clearOverlays=function(){var e,t;if(this.inputRevision++,!(this.layers.length<2&&!this.HasModal)){for(;this.layers.length>1;)this.exitLayer(this.layers.length-1);(t=(e=this._activeGame)?.setSceneInputSuppressed)==null||t.call(e,!1)}},e.prototype.switchNow=function(e,t,n){var r=this.get(e);if(n&&(n.duration??.4)>0)return this._transition={targetId:e,game:t,type:n.type??`fade`,halfDuration:Math.max(.01,(n.duration??.4)/2),color:n.color??`#000000`,phase:`out`,elapsed:0},r;if(this._transition=null,this.clearOverlays(),this._current)try{this._current.onExit(t)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}return this._current=r,this.layers=[{scene:r,running:!0}],this._activeGame=t,this._current.onEnter(t),this._current===r&&r.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${e}'.`),r},e.prototype.update=function(e,t){e.IsLoading||(this.advanceTransition(t),this.forRunning(function(n){e.IsLoading||(n.Timers.update(t),e.IsLoading||n.Tweens.update(t),e.IsLoading||n.onUpdate(e,t))}))},e.prototype.advanceTransition=function(e,t){if(t===void 0&&(t=!1),this._transition&&(t||this.layers[0]?.running!==!1)){var n=this._transition;if(n.elapsed+=e,n.phase===`out`&&n.elapsed>=n.halfDuration){this.clearOverlays();var r=n.elapsed-n.halfDuration;if(this._current)try{this._current.onExit(n.game)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}var i=this.get(n.targetId);this._current=i,this.layers=[{scene:i,running:!0}],this._activeGame=n.game,this._current.onEnter(n.game),this._current===i&&i.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${n.targetId}'.`),n.phase=`in`,n.elapsed=r}n.phase===`in`&&n.elapsed>=n.halfDuration&&(this._transition=null)}},e.prototype.updateVisualBehaviors=function(e){this.forRunning(function(t){return t.tickVisualBehaviors(e)})},e.prototype.captureVisualContacts=function(){this.forRunning(function(e){return e.captureVisualContacts()})},e.prototype.clearClocks=function(){for(var e=0,t=this.layers;e<t.length;e++)t[e].scene.clearClocks()},e.prototype.deactivateVisualBehaviors=function(){var e=this;this.visit(function(){return e.layers.forEach(function(e){return e.scene.deactivateVisualBehaviors()})})},e.prototype.activateVisualBehaviors=function(){var e=this;this.visit(function(){return e.layers.forEach(function(e){return e.scene.activateVisualBehaviors()})})},e.prototype.draw=function(e,t,n){var r=this;if(t===void 0&&(t=0),n===void 0&&(n=!1),this.visit(function(){for(var i=0,a=r.drawOrder();i<a.length;i++){var o=a[i];o.visible===!1||n&&o.capture===!1||o.scene.onDraw(e,o.running?t:0)}}),this._transition&&(e.Viewport.ActiveRenderer!==`external`||e.Viewport.Config.present2D||e.Viewport.NativeSurface)){var i=e.Viewport.Canvas2DContext;if(i){var a=this._transition,o=e.Viewport.Config.width??360,s=e.Viewport.Config.height??360,c=Math.min(1,Math.max(0,a.elapsed/a.halfDuration)),l=a.phase===`out`?c:1-c;if(i.save(),a.type===`fade`)i.globalAlpha=l,i.fillStyle=a.color,i.fillRect(0,0,o,s);else if(a.type===`wipe`){if(i.fillStyle=a.color,a.phase===`out`)i.fillRect(0,0,o*l,s);else{var u=o*(1-l);i.fillRect(u,0,o-u,s)}}else{var d=Math.hypot(o/2,s/2)*(1-l);i.fillStyle=a.color,i.beginPath(),i.rect(0,0,o,s),i.arc(o/2,s/2,Math.max(0,d),0,Math.PI*2,!0),i.fill()}i.restore()}}},e}(),o_=function(){function e(){this._handlers=new Set}return e.prototype.connect=function(e){var t=this;return this._handlers.add(e),function(){return t.disconnect(e)}},e.prototype.disconnect=function(e){this._handlers.delete(e)},e.prototype.clear=function(){this._handlers.clear()},e.prototype.emit=function(e){for(var t=Array.from(this._handlers),n=0;n<t.length;n+=1)t[n](e)},e}(),s_=function(){function e(){this._nextId=1,this._timers=[]}return e.prototype.after=function(e,t){var n=this._nextId++;return this._timers.push({id:n,interval:Math.max(0,e),remaining:Math.max(0,e),repeat:!1,callback:t}),n},e.prototype.every=function(e,t){var n=this._nextId++,r=Math.max(.001,e);return this._timers.push({id:n,interval:r,remaining:r,repeat:!0,callback:t}),n},e.prototype.cancel=function(e){var t=this._timers.length;return this._timers=this._timers.filter(function(t){return t.id!==e}),this._timers.length!==t},e.prototype.clear=function(){this._timers=[]},e.prototype.update=function(e){if(!(e<=0||this._timers.length===0)){for(var t=new Set,n=em([],this._timers,!0),r=0;r<n.length;r+=1){var i=n[r];if(this._timers.includes(i)&&(i.remaining-=e,i.remaining<=0)){if(i.repeat)for(;i.remaining<=0&&this._timers.includes(i);)i.remaining+=i.interval,i.callback();else t.add(i.id),i.callback()}}t.size>0&&(this._timers=this._timers.filter(function(e){return!t.has(e.id)}))}},e}(),c_={linear:function(e){return e},easeInQuad:function(e){return e*e},easeOutQuad:function(e){return e*(2-e)},easeInOutQuad:function(e){return e<.5?2*e*e:-1+(4-2*e)*e}},l_=function(){function e(){this._nextId=1,this._tweens=[]}return e.prototype.to=function(e,t,n,r,i){r===void 0&&(r=c_.linear);for(var a=this._nextId++,o={},s=Object.keys(t),c=0;c<s.length;c+=1){var l=s[c];o[l]=typeof e[l]==`number`?e[l]:0}return this._tweens.push({id:a,target:e,startValues:o,endValues:Z({},t),duration:Math.max(1e-4,n),elapsed:0,easing:r,onComplete:i}),a},e.prototype.cancel=function(e){var t=this._tweens.length;return this._tweens=this._tweens.filter(function(t){return t.id!==e}),this._tweens.length!==t},e.prototype.clear=function(){this._tweens=[]},e.prototype.update=function(e){var t;if(!(e<=0||this._tweens.length===0)){for(var n=new Set,r=em([],this._tweens,!0),i=0;i<r.length;i+=1){var a=r[i];if(this._tweens.includes(a)){a.elapsed=Math.min(a.duration,a.elapsed+e);var o=a.elapsed/a.duration,s=a.easing(o);if(this._tweens.includes(a)){for(var c=Object.keys(a.endValues),l=0;l<c.length;l+=1){var u=c[l],d=a.startValues[u],f=a.endValues[u];a.target[u]=d+(f-d)*s}a.elapsed>=a.duration&&(n.add(a.id),(t=a.onComplete)==null||t.call(a))}}}n.size>0&&(this._tweens=this._tweens.filter(function(e){return!n.has(e.id)}))}},e}(),u_;{let e=u_||={};e[e.unknown=0]=`unknown`,e[e.left=1]=`left`,e[e.right=2]=`right`,e[e.middle=3]=`middle`,e[e.back=4]=`back`,e[e.forward=5]=`forward`}var d_={name:`Unnamed Game`,logLevel:n_.info},f_=.25,p_=5,m_=function(){function e(e,t){e===void 0&&(e=d_),t===void 0&&(t={});var n=this;this._uiGamepadButtons=new Set,this._resetFrameTime=!1,this.optionsOpen=!1,this._isFocused=!1,this.detached=!1,this.launchPause=!1,this._config=Z(Z({},d_),e),this.instanceID=Math.round(Math.random()*1e3),this._logger=new r_(this.instanceID.toString(),this._config.logLevel??n_.info),this._logger.info(`Initializing game instance...`),this._state=t,this._sprites=new mg(this._logger),this._viewport=new fg(this._sprites,this._logger,e.viewport),this._elements=new hg(this._logger),this._scenes=new a_(this._logger),this._input=new i_,this._ui=new ch(function(e){n._input.setSuppressed(e||n._scenes.HasModal),e&&n._pressedKeys.clear()}),this._timers=new s_,this._tweens=new l_,this._fonts=new _g(this._logger),this._sounds=new t_(this._logger),this._isPaused=!0,this._isRunning=!1,this._mountedCanvas=null,this._ownsCanvas=!1,this._cleanupListeners=[],this._cleanupVisibility=null,this._pressedKeys=new Set,this._rafId=null,this._timeoutId=null,this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this._loopGeneration=0}return Object.defineProperty(e.prototype,"Shell",{get:function(){return this.shell},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsLoopActive",{get:function(){return this._isRunning&&(this._rafId!==null||this._timeoutId!==null)},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPaused",{get:function(){return this._isPaused},enumerable:!1,configurable:!0}),e.prototype.isKeyDown=function(e){return this._pressedKeys.has(e)},e.prototype.mount=function(e,t){var n=this;t===void 0&&(t={}),this._mountedCanvas&&this.unmount();var r;if(typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement){if(t.shell)throw Error(`Mount the game shell in a container element.`);r=e,this._ownsCanvas=!1}else{if(typeof document>`u`)throw Error(`Cannot mount Game without a DOM document.`);if(r=document.createElement(`canvas`),r.id=`${t.id??this._config.name}:${this.instanceID}`,t.className&&(r.className=t.className),r.style.width=`100%`,r.style.height=`100%`,r.tabIndex=0,t.shell){var i=t.shell===!0?{}:t.shell,a=this._viewport.Config,o=a.width,s=o===void 0?360:o,c=a.height,l=c===void 0?270:c,u={master:this.Sounds.getBusVolume(`master`),music:this.Sounds.getBusVolume(`music`),sfx:this.Sounds.getBusVolume(`sfx`)};this.shell=nm(e,Z(Z({},i),{title:i.title??this._config.name,aspectRatio:s/l,volumes:u,onSettings:function(e){for(var t,a=0,o=[`master`,`music`,`sfx`];a<o.length;a++){var s=o[a];u[s]!==e[s]&&n.Sounds.setBusVolume(s,u[s]=e[s])}var c=n.Viewport.DevicePixelRatio;if(n.Viewport.setRenderScale(e.renderScale),(t=i.onSettings)==null||t.call(i,e),n._mountedCanvas===r&&n._isRunning&&!n.IsLoading&&c!==n.Viewport.DevicePixelRatio){var l=n.Viewport.Config.fps||60;n.drawFrame(0,{frameCurrent:n._frameCounter%l+1,frameMax:l,fps:n._measuredFps||l})}},onMenuChange:function(e){var t,r;n.optionsOpen=e,n._pressedKeys.clear(),n._input.clearAll(),(t=n.clearCaptured)==null||t.call(n),n._resetFrameTime=!0,(r=i.onMenuChange)==null||r.call(i,e)}}));var d=this.shell.surface;this._cleanupListeners.push(this.Viewport.onResize(function(e){var t=e.width,n=e.height;return function(){d.style.setProperty(`--maverick-aspect`,String(t/n))}}));var f=e.querySelector(`[data-maverick-loading]`);f&&this.shell.surface.appendChild(f)}(this.shell?.surface??e).appendChild(r),this._ownsCanvas=!0}this._mountedCanvas=r;try{this._viewport.attachCanvas(r),this.shell&&this.Viewport.setRenderScale(this.shell.settings.renderScale),this.bindCanvasEvents(r),this.detached&&this.managed?(this.detached=!1,r.parentElement&&this.managed.attach(r.parentElement),this._sounds.reopen(),this._resetFrameTime=!0,this._isRunning&&this.startGameLoop()):t.deferStart||this.start()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this.cleanupMountResources(),e}return r},e.prototype.unmount=function(){this.managed&&!this.IsLoading&&this._isRunning?(this.detached=!0,this.stopLoop()):this.terminate(),this.cleanupMountResources()},e.prototype.cleanupMountResources=function(){for(var e=0,t=this._cleanupListeners.splice(0);e<t.length;e++)(0,t[e])();this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._sounds.dispose(),this._viewport.detachCanvas(),this._ownsCanvas&&this._mountedCanvas?.parentNode&&this._mountedCanvas.parentNode.removeChild(this._mountedCanvas),this._mountedCanvas=null,this._ownsCanvas=!1;var n=this.shell;this.shell=void 0,n?.dispose()},Object.defineProperty(e.prototype,"Loading",{get:function(){return this.managed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Assets",{get:function(){if(!this.managed)throw Error(`Use Game.launch before accessing managed assets`);return this.managed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsLoading",{get:function(){return!!this.managed?.busy},enumerable:!1,configurable:!0}),e.prototype.launch=function(e,t){var n=this;if(t===void 0&&(t={}),this.managed||this._isRunning)throw Error(`Terminate the active game before launch`);this.Scenes.get(e),this._sounds.reopen(),this.launchPause=!1;var r=this.managed=new lm(Z({target:this._mountedCanvas?.parentElement??void 0},t),ig(this)),i=``;return r.subscribe(function(e){var t;i&&i!==e.target&&n.Scenes.has(i)&&n.Scenes.get(i).setLoading(Z(Z({},e),{target:i,phase:`cancelled`,stage:`cancelled`})),i=r.busy?e.target:``,n.Scenes.has(e.target)&&n.Scenes.get(e.target).setLoading(e),e.phase!==`idle`&&(e.phase===`loading`&&e.stage===`declaration`&&((t=n.clearCaptured)==null||t.call(n),n._input.clearAll(),n._pressedKeys.clear(),n._uiGamepadButtons.clear(),n._sounds.setLoading(!0)),r.busy||(n._sounds.setLoading(!1),n._resetFrameTime=!0,n._accumulator=0))}),this.prepareScene(e,{},!0)},e.prototype.prepareScene=function(e,t,n){var r=this;n===void 0&&(n=!1);var i=this.Scenes.get(e),a=this.Assets;if(!n&&!this._isRunning)throw Error(`Await game launch before changing scenes`);if(t.transition?.duration!==void 0&&!Number.isFinite(t.transition.duration))throw RangeError(`Invalid transition duration`);var o=this.Scenes.LayerIds,s=a.run(e,function(e){return i.onPreload?.call(i,e)},function(o){return gp(r,void 0,void 0,function(){var r,s,c,l,u=this;return _p(this,function(d){switch(d.label){case 0:if(this.Scenes.get(e)!==i)throw Error(`Scene registration changed`);if(n&&(this.startInternal(),this.launchPause&&(this._isPaused=!0)),o.aborted)return[2];this.allowCommit=e;try{t.mode===`push`?this.Scenes.pushLayer(e,t.layer):t.mode===`replace`?this.Scenes.replaceLayer(e,t.layer):this.Scenes.switchTo(e,this,t.transition)}finally{this.allowCommit=void 0}if(o.aborted)return[2];if(r=this.Viewport.Config.fps||60,s=function(){u.onDraw(0,{frameCurrent:1,frameMax:r,fps:r}),u.Viewport.flush()},!(t.transition&&this.Scenes.IsTransitioning))return[3,6];a.revealTransition(),c=performance.now(),d.label=1;case 1:return!this.Scenes.IsTransitioning||o.aborted?[3,5]:typeof requestAnimationFrame<`u`?[3,2]:(this.Scenes.advanceTransition(Number.MAX_VALUE,!0),[3,4]);case 2:return[4,new Promise(function(e){var t=requestAnimationFrame(function(t){o.removeEventListener(`abort`,n),e(t)}),n=function(){cancelAnimationFrame(t),e(c)};o.addEventListener(`abort`,n,{once:!0})})];case 3:if(l=d.sent(),o.aborted)return[2];this.Scenes.advanceTransition(Math.max(0,l-c)/1e3,!0),c=l,d.label=4;case 4:return s(),[3,1];case 5:return[3,7];case 6:s(),d.label=7;case 7:return[2]}})})},n?function(e){return r.onPreload?.call(r,e)}:void 0),c=a.subscribe(function(e){if(e.phase===`active`||e.phase===`cancelled`){for(var t=0,n=o;t<n.length;t++){var i=n[t];r.Scenes.LayerIds.includes(i)||a.releaseScene(i)}c?.()}});return s},e.prototype.assertPrepared=function(e){if(this.managed){if(this.allowCommit===e)this.allowCommit=void 0;else if(this.IsLoading||this.Scenes.get(e).onPreload)throw Error(`Use Scenes.loadTo for managed scenes`)}},e.prototype.start=function(){if(this.managed)throw Error(`Terminate the managed game before starting again`);this.startInternal()},e.prototype.startInternal=function(){this._logger.info(`Game is starting...`),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._timers.clear(),this._tweens.clear(),this._sounds.reopen(),this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this.attachVisibilityListener();var e=this._loopGeneration;try{this.onReady()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._timers.clear(),this._tweens.clear(),this.stopLoop(),e}e===this._loopGeneration&&(this._scenes.activateVisualBehaviors(),this._isPaused=!1,this._isRunning=!0,this.startGameLoop(),this._logger.info(`Game has started!`))},e.prototype.pause=function(){this.IsLoading&&!this._isRunning?this.launchPause=!this.launchPause:(this._isPaused=!this._isPaused,this._logger.info(`Game is ${this._isPaused?`paused`:`unpaused`}.`))},e.prototype.terminate=function(){var e;if(this.managed){var t=this.managed;this.managed=void 0,this.detached=!1,this._sounds.setLoading(!1);try{this.Scenes.disposeLayers()}catch(t){e=t}finally{t.dispose()}}this._logger.info(`Game is terminating...`),this.cleanupRunResources(!0);var n=this._loopGeneration;try{this.onDisengaged()}finally{var r=this._loopGeneration!==n||this._isRunning||!this._isPaused;this.cleanupRunResources(r)}if(e)throw e;this._logger.info(`Game is terminated!`)},e.prototype.cleanupRunResources=function(e){this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._timers.clear(),this._tweens.clear(),this._scenes.deactivateVisualBehaviors(),this._scenes.clearClocks(),e&&this._sounds.stopAll()},e.prototype.step=function(e){if(this.optionsOpen||this._isPaused||this.IsLoading||this.detached)return 0;var t=this._loopGeneration,n=Math.max(1,this._viewport.Config.fps??60),r=1/n,i=Math.min(Math.max(0,e),f_);this._accumulator+=i;for(var a=0;this._accumulator>=r&&a<p_;)if(this._accumulator-=r,this._input.pollGamepads(),this.pollModalGamepad(),this._input.update(),this._timers.update(r),this.isStepInterrupted(t)||(this._tweens.update(r),this.isStepInterrupted(t))||(this._scenes.updateVisualBehaviors(r),this.isStepInterrupted(t))||(this.onUpdate(r),a+=1,this.isStepInterrupted(t))||(this._scenes.captureVisualContacts(),this.isStepInterrupted(t)))return a;a===p_&&this._accumulator>=r&&(this._accumulator=0),this._frameCounter+=1,this._fpsElapsed+=i,this._fpsElapsed>=1&&(this._measuredFps=Math.round(this._frameCounter/this._fpsElapsed),this._frameCounter=0,this._fpsElapsed=0);var o={frameCurrent:this._frameCounter%n+1,frameMax:n,fps:this._measuredFps||n};return this.isStepInterrupted(t)||this.drawFrame(i,o),a},e.prototype.drawFrame=function(e,t){this.onDraw(e,t),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showPerfStats&&this._viewport.Canvas&&this._viewport.drawText(`FPS: ${t.fps} (${t.frameCurrent}/${t.frameMax})`,{x:8,y:8},{family:`monospace`,size:`12px`,color:`#0f0`}),(this._viewport.ActiveRenderer!==`external`||this._viewport.Config.present2D||this._viewport.NativeSurface)&&this._viewport.Config.showFocusIndicator!==!1&&this._viewport.Canvas&&this.drawFocusIndicator(),this._viewport.flush()},e.prototype.stepOnce=function(e){if(this.IsLoading)return 0;if(!this._isRunning||!this._isPaused)throw Error(`Single-step requires a running, paused game.`);var t=this._loopGeneration;this._isPaused=!1;try{return this.step(e)}finally{this._isRunning&&this._loopGeneration===t&&(this._isPaused=!0)}},Object.defineProperty(e.prototype,"IsFocused",{get:function(){return this._isFocused},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Elements",{get:function(){return this._elements},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Scenes",{get:function(){return this._scenes},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"UI",{get:function(){return this._ui},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Input",{get:function(){return this._input},enumerable:!1,configurable:!0}),e.prototype.setSceneInputSuppressed=function(e){this._input.setSuppressed(e||this._ui.HasModal),e&&(this._pressedKeys.clear(),this._ui.cancelPointer())},e.prototype.pollModalGamepad=function(){if(typeof navigator<`u`&&typeof navigator.getGamepads==`function`){for(var e=new Set,t=0,n=Array.from(navigator.getGamepads()??[]);t<n.length;t++){var r=n[t];if(r)for(var i=0;i<r.buttons.length;i++){var a=`${r.index}:${i}`;r.buttons[i]?.pressed&&(e.add(a),this._uiGamepadButtons.has(a)||(this._scenes.dispatchInput({type:`gamepad`,button:i,index:r.index})?this._input.captureGamepadButton(i,r.index):this._ui.HasModal&&[0,12,13,14,15].includes(i)&&(i===12||i===13?this._ui.focusNext(i===12):this._ui.handleKeyDown(i===0?`Enter`:i===14?`ArrowLeft`:`ArrowRight`))))}}this._uiGamepadButtons.clear();for(var o=0,s=Array.from(e);o<s.length;o++){var a=s[o];this._uiGamepadButtons.add(a)}}},Object.defineProperty(e.prototype,"Timers",{get:function(){return this._timers},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Tweens",{get:function(){return this._tweens},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Fonts",{get:function(){return this._fonts},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Logger",{get:function(){return this._logger},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Sounds",{get:function(){return this._sounds},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Sprites",{get:function(){return this._sprites},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"State",{get:function(){return this._state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Viewport",{get:function(){return this._viewport},enumerable:!1,configurable:!0}),e.prototype.onDraw=function(e,t){this._scenes.draw(this,e)},e.prototype.onUpdate=function(e){this._scenes.update(this,e)},e.prototype.attachVisibilityListener=function(){var e=this;if(!(typeof document>`u`||this._cleanupVisibility)){var t=!1,n=function(){!e._isPaused&&document.hidden?(e._isPaused=!0,t=!0,e.Logger.info(`Game is paused as it is not in focus`)):t&&!document.hidden&&e._config.autoResumeOnFocus&&(t=!1,e._resetFrameTime=!0,e._isPaused=!1,e.Logger.info(`Game resumed as tab returned to focus`))};document.addEventListener(`visibilitychange`,n),this._cleanupVisibility=function(){document.removeEventListener(`visibilitychange`,n)}}},e.prototype.generateCanvasMouseEvent=function(e){var t=u_.unknown;e.button===0||e.buttons===1?t=u_.left:e.button===2||e.buttons===2?t=u_.right:e.button===1||e.buttons===4?t=u_.middle:e.button===3||e.buttons===8?t=u_.back:(e.button===4||e.buttons===16)&&(t=u_.forward);var n=this._viewport.clientToLogical(e.clientX,e.clientY);return{button:t,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey,x:Math.round(n.x),y:Math.round(n.y)}},e.prototype.generateKeyEvent=function(e){return{key:e.key,code:e.code,repeat:e.repeat,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey}},e.prototype.bindCanvasEvents=function(e){var t=this,n=!1,r=new Map,i=new Map,a=new Map,o=null;this.clearCaptured=function(){r.clear(),i.clear(),a.clear(),o=null,n=!1},this._cleanupListeners.push(function(){t.clearCaptured=void 0});var s=function(e){if(!t.IsLoading){if(e.preventDefault(),n||t._scenes.HasModal)n=!1;else{var r=t._viewport.clientToLogical(e.clientX,e.clientY);t._ui.handlePointerMove(r.x,r.y)||(t._logger.debug(`Mouse button ${e.button} clicked at x${e.clientX}:y${e.clientY}`),t.onMouseClick&&t.onMouseClick(t.generateCanvasMouseEvent(e)))}}},c=function(e){e.preventDefault()},l=function(e){e.preventDefault()},u=function(){t._isFocused=!0,t._state.isPlaying=!0,t._logger.debug(`Canvas gained focus`)},d=function(){t._isFocused=!1,t._logger.debug(`Canvas lost focus`),t._pressedKeys.clear(),t._input.clearAll(),r.clear(),i.clear(),a.clear(),t._ui.setFocus(null),t._state.isPlaying=!1},f=function(e){if(!t.IsLoading){var n=t._viewport.clientToLogical(e.clientX,e.clientY);t._scenes.dispatchInput(e)||t._ui.handlePointerMove(n.x,n.y)}},p=function(r){if(!t.IsLoading){r.preventDefault(),n=t._ui.HasModal,typeof e.focus==`function`&&e.focus(),t._isFocused=!0,t._sounds.unlock();var a=t.generateCanvasMouseEvent(r),o=t._scenes.InputRevision;t._scenes.dispatchInput(r)?(i.set(r.button,o),n=!0):t._ui.handlePointerDown(a.x,a.y)||(t._input.setMouseButtonState(a.button,!0),t._logger.debug(`Mouse button ${r.button} held down at x${r.clientX}:y${r.clientY}`),t.onMouseDown&&t.onMouseDown(a))}},m=function(e){if(!t.IsLoading){e.preventDefault(),n||=t._ui.HasModal;var r=t.generateCanvasMouseEvent(e);t._input.setMouseButtonState(r.button,!1);var a=i.get(e.button);i.delete(e.button),a!==void 0&&a!==t._scenes.InputRevision||t._scenes.dispatchInput(e)||a!==void 0||t._ui.handlePointerUp(r.x,r.y)||(t._logger.debug(`Mouse button ${e.button} released at x${e.clientX}:y${e.clientY}`),t.onMouseUp&&t.onMouseUp(r))}},h=function(e){if(!t.IsLoading){t._sounds.unlock();var n=e.code||e.key;if(r.has(n)&&e.repeat)e.preventDefault();else{t._scenes.HasModal&&t._input.setKeyState(e.key,!0);var i=t._scenes.InputRevision;t._scenes.dispatchInput(e)?(r.set(n,i),e.preventDefault()):t._ui.HasModal?(t._input.setKeyState(e.key,!0),t._ui.handleKeyDown(e.key,e.shiftKey)&&e.key===`Tab`&&e.preventDefault()):e.key===`Tab`&&eg(t)||t._input.isKeyBlocked(e.key)||(t._pressedKeys.add(e.key),t._ui.handleKeyDown(e.key,e.shiftKey)?e.key===`Tab`&&e.preventDefault():(t._input.setKeyState(e.key,!0),t.onKeyDown&&t.onKeyDown(t.generateKeyEvent(e))))}}},g=function(e){if(!t.IsLoading){if(t._pressedKeys.delete(e.key),t._input.setKeyState(e.key,!1),e.key.length===1){var n=e.key.toLowerCase(),i=e.key.toUpperCase();t._pressedKeys.delete(n),t._pressedKeys.delete(i),t._input.setKeyState(n,!1),t._input.setKeyState(i,!1)}var a=r.get(e.code||e.key),o=r.delete(e.code||e.key);o&&a!==t._scenes.InputRevision||!t._scenes.dispatchInput(e)&&!o&&!t._ui.HasModal&&t.onKeyUp&&t.onKeyUp(t.generateKeyEvent(e))}},_=function(e){if(!t.IsLoading&&(r.delete(e.code||e.key),t._pressedKeys.delete(e.key),t._input.setKeyState(e.key,!1),e.key.length===1)){var n=e.key.toLowerCase(),i=e.key.toUpperCase();t._pressedKeys.delete(n),t._pressedKeys.delete(i),t._input.setKeyState(n,!1),t._input.setKeyState(i,!1)}};this._isFocused=typeof document<`u`&&document.activeElement===e,e.style&&(e.style.touchAction=`none`);var v=function(e){if(!t.IsLoading){var n=t._scenes.InputRevision;if(t._scenes.dispatchInput(e)){for(var r=0;r<e.changedTouches.length;++r)a.set(e.changedTouches[r].identifier,n);e.preventDefault()}else{e.preventDefault(),t._sounds.unlock();for(var r=0;r<e.changedTouches.length;r+=1){var i=e.changedTouches[r],s=t._viewport.clientToLogical(i.clientX,i.clientY);o===null&&t._ui.handlePointerDown(s.x,s.y)?(o=i.identifier,t._ui.HasModal&&t._input.setTouchPoint(i.identifier,s.x,s.y,!0)):t._input.setTouchPoint(i.identifier,s.x,s.y,!0)}}}},y=function(e){for(var n=0;n<e.changedTouches.length;++n){var r=a.get(e.changedTouches[n].identifier);if(r!==void 0&&r!==t._scenes.InputRevision)return!0}return!1},b=function(e){if(!t.IsLoading){if(y(e)||t._scenes.dispatchInput(e))e.preventDefault();else{e.preventDefault();for(var n=0;n<e.changedTouches.length;n+=1){var r=e.changedTouches[n],i=t._viewport.clientToLogical(r.clientX,r.clientY);a.has(r.identifier)||(r.identifier===o?t._ui.handlePointerMove(i.x,i.y):t._input.setTouchPoint(r.identifier,i.x,i.y,!0))}}}},x=function(e){if(!t.IsLoading){var n=y(e)||t._scenes.dispatchInput(e);e.preventDefault();for(var r=0;r<e.changedTouches.length;r+=1){var i=e.changedTouches[r],s=t._viewport.clientToLogical(i.clientX,i.clientY);a.delete(i.identifier),t._input.setTouchPoint(i.identifier,s.x,s.y,!1),i.identifier===o&&(o=null,n||e.type===`touchcancel`?t._ui.cancelPointer():t._ui.handlePointerUp(s.x,s.y))}}};e.addEventListener(`click`,s),e.addEventListener(`contextmenu`,c),e.addEventListener(`dblclick`,l),e.addEventListener(`focus`,u),e.addEventListener(`blur`,d),e.addEventListener(`mousemove`,f),e.addEventListener(`mousedown`,p),e.addEventListener(`mouseup`,m),e.addEventListener(`keydown`,h),e.addEventListener(`keyup`,g),e.addEventListener(`touchstart`,v,{passive:!1}),e.addEventListener(`touchmove`,b,{passive:!1}),e.addEventListener(`touchend`,x,{passive:!1}),e.addEventListener(`touchcancel`,x,{passive:!1}),typeof window<`u`&&(window.addEventListener(`blur`,d),window.addEventListener(`keyup`,_)),this._cleanupListeners.push(function(){t._isFocused=!1,typeof window<`u`&&(window.removeEventListener(`blur`,d),window.removeEventListener(`keyup`,_)),e.removeEventListener(`click`,s),e.removeEventListener(`contextmenu`,c),e.removeEventListener(`dblclick`,l),e.removeEventListener(`focus`,u),e.removeEventListener(`blur`,d),e.removeEventListener(`mousemove`,f),e.removeEventListener(`mousedown`,p),e.removeEventListener(`mouseup`,m),e.removeEventListener(`keydown`,h),e.removeEventListener(`keyup`,g),e.removeEventListener(`touchstart`,v),e.removeEventListener(`touchmove`,b),e.removeEventListener(`touchend`,x),e.removeEventListener(`touchcancel`,x)})},e.prototype.drawFocusIndicator=function(){var e=this._viewport.Canvas;if(e){var t=null;try{t=this._viewport.Canvas2DContext}catch{t=e.getContext(`2d`)}if(t&&typeof t.save==`function`){var n=this._viewport.Config.width??360,r=this._viewport.Config.height??270,i=this._isFocused?`● FOCUSED`:`○ CLICK CANVAS TO FOCUS`,a=this._isFocused?84:176,o=n-a-8;t.save(),t.lineWidth=2,t.strokeStyle=this._isFocused?`rgba(52, 211, 153, 0.55)`:`rgba(251, 191, 36, 0.75)`,t.strokeRect(1,1,n-2,r-2),t.fillStyle=this._isFocused?`rgba(6, 78, 59, 0.8)`:`rgba(120, 53, 15, 0.85)`,t.fillRect(o,8,a,20),t.strokeStyle=this._isFocused?`#34d399`:`#fbbf24`,t.lineWidth=1,t.strokeRect(o,8,a,20),t.fillStyle=this._isFocused?`#6ee7b7`:`#fde68a`,t.font=`bold 10px monospace`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(i,o+a/2,18.5),t.restore()}}},e.prototype.stopLoop=function(){this._loopGeneration+=1,this._rafId!==null&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(this._rafId),this._rafId=null,this._timeoutId!==null&&(clearTimeout(this._timeoutId),this._timeoutId=null)},e.prototype.startGameLoop=function(){var e=this,t=++this._loopGeneration,n=typeof performance<`u`?performance.now():Date.now(),r=function(i){if(e._isRunning&&t===e._loopGeneration){e._rafId=null,e._timeoutId=null;var a=e._resetFrameTime?0:(i-n)/1e3;e._resetFrameTime=!1,n=i,e.step(a),e._isRunning&&t===e._loopGeneration&&(typeof requestAnimationFrame==`function`?e._rafId=requestAnimationFrame(r):e._timeoutId=setTimeout(function(){return r(Date.now())},16))}};typeof requestAnimationFrame==`function`?this._rafId=requestAnimationFrame(r):this._timeoutId=setTimeout(function(){return r(Date.now())},16)},e.prototype.isStepInterrupted=function(e){return this.optionsOpen||this.IsLoading||this._isPaused||!this._isRunning||e!==this._loopGeneration},e.prototype.onMouseClick=function(e){},e.prototype.onMouseDown=function(e){},e.prototype.onMouseUp=function(e){},e.prototype.onKeyDown=function(e){},e.prototype.onKeyUp=function(e){},e}(),h_={name:`Unnamed Element`,sprite:``,spriteScale:1,pos:{x:0,y:0},size:{width:10,height:10,scale:1},zIndex:0,rotation:0,flipX:!1,flipY:!1,alpha:1};function g_(e){return e===void 0&&(e={}),Z(Z(Z({},h_),e),{pos:{x:e.pos?.x??h_.pos.x,y:e.pos?.y??h_.pos.y},size:{width:e.size?.width??h_.size.width,height:e.size?.height??h_.size.height,scale:e.size?.scale??h_.size.scale}})}var __=function(){function e(e,t,n){t===void 0&&(t=g_()),n===void 0&&(n={}),this._worldPosResolver=null,this._flashColor=`#ffffff`,this._flashRemaining=0,this._logger=e,this._config=g_(t),this._config.collisions=t.collisions??new gm,this.state=Z({},n),this._logger.debug(`GameElement '${this.Config.name}' initialized.`)}return Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),e.prototype.setWorldPositionResolver=function(e){this._worldPosResolver=e},e.prototype.getWorldPosition=function(){return this._config.parent&&this._worldPosResolver?this._worldPosResolver(this):{x:this._config.pos?.x??0,y:this._config.pos?.y??0}},Object.defineProperty(e.prototype,"State",{get:function(){return this.state},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsFlashing",{get:function(){return this._flashRemaining>0},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FlashColor",{get:function(){return this._flashColor},enumerable:!1,configurable:!0}),e.prototype.flash=function(e,t){e===void 0&&(e=`#ffffff`),t===void 0&&(t=.1),this._flashColor=e,this._flashRemaining=Math.max(0,t)},e.prototype.updateFlash=function(e){this._flashRemaining>0&&(this._flashRemaining=Math.max(0,this._flashRemaining-e))},e}(),e1=function(){function e(){this._clips=Object.create(null),this._currentClipId=null,this._frameIndex=0,this._elapsed=0,this._isPlaying=!1,this._direction=`default`}return e.prototype.addClip=function(e){if(this._clips[e.id])throw Error(`Animation clip '${e.id}' is already registered.`);if(!e.frames.length||e.directions&&Object.values(e.directions).some(function(e){return!e.length}))throw Error(`Animation clip '${e.id}' must contain at least one frame.`);if(!Number.isFinite(e.fps)||e.fps<=0)throw Error(`Animation clip '${e.id}' fps must be greater than 0.`);for(var t=0,n=Object.entries(e.directions??{});t<n.length;t++){var r=n[t],i=r[0],a=r[1];if(!/^[a-z][a-z0-9-]*$/.test(i)||i==="default"||!Array.isArray(a)||!a.length)throw Error(`Animation clip '${e.id}' has invalid direction '${i}'.`)}for(var o=em([e.frames.length],Object.values(e.directions??{}).map(function(e){return e.length}),!0),s=new Set,c=function(t){if(!/^[a-z][a-z0-9-]*$/.test(t.id)||s.has(t.id)||!Number.isInteger(t.startFrame)||!Number.isInteger(t.endFrame)||t.startFrame<0||t.endFrame<t.startFrame||o.some(function(e){return t.endFrame>=e}))throw Error(`Animation clip '${e.id}' has invalid event window '${t.id}'.`);s.add(t.id)},l=0,u=e.events??[];l<u.length;l++)c(u[l]);this._clips[e.id]=Z({loop:!0},e)},e.prototype.play=function(e,t,n){if(t===void 0&&(t=!1),n===void 0&&(n=`default`),!this._clips[e])throw Error(`Animation clip '${e}' does not exist.`);if(n!=="default"&&!this._clips[e].directions?.[n])throw Error(`Animation clip '${e}' has no direction '${n}'.`);(this._currentClipId!==e||t||this._direction!==n)&&(this._currentClipId=e,this._direction=n,this._frameIndex=0,this._elapsed=0,this._isPlaying=!0,this.emitFrameEvents()),this._isPlaying=!0},e.prototype.setDirection=function(e){if(!this._currentClipId)throw Error(`Play a clip before selecting a direction.`);this.play(this._currentClipId,!0,e)},e.prototype.stop=function(){this._isPlaying=!1},Object.defineProperty(e.prototype,"CurrentClipId",{get:function(){return this._currentClipId},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FrameIndex",{get:function(){return this._frameIndex},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentDirection",{get:function(){return this._direction},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveEvents",{get:function(){var e=this;return this._currentClipId?(this._clips[this._currentClipId].events??[]).filter(function(t){return e._frameIndex>=t.startFrame&&e._frameIndex<=t.endFrame}):[]},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentFrame",{get:function(){return this._currentClipId?this.activeFrames(this._clips[this._currentClipId])[this._frameIndex]??null:null},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPlaying",{get:function(){return this._isPlaying},enumerable:!1,configurable:!0}),e.prototype.update=function(e){var t;if(!(!this._isPlaying||!this._currentClipId||e<=0)){var n=this._clips[this._currentClipId],r=this.activeFrames(n),i=1/n.fps;for(this._elapsed+=e;this._elapsed>=i;)if(this._elapsed-=i,this._frameIndex+1<r.length)this._frameIndex+=1,this.emitFrameEvents();else if(n.loop!==!1)this._frameIndex=0,this.emitFrameEvents();else{this._isPlaying=!1,this._elapsed=0,(t=this.onComplete)==null||t.call(this,n.id);break}}},e.prototype.activeFrames=function(e){return this._direction==="default"?e.frames:e.directions[this._direction]},e.prototype.emitFrameEvents=function(){var e;if(this._currentClipId)for(var t=this._clips[this._currentClipId],n=0,r=t.events??[];n<r.length;n++){var i=r[n];i.startFrame===this._frameIndex&&((e=this.onEvent)==null||e.call(this,t.id,i,this._direction))}},e}(),t1=function(){function e(e,t){t===void 0&&(t=!1),this._tracks=[],this._cues=[],this._firedCues=new Set,this._elapsed=0,this._isPlaying=!1,this._duration=Math.max(1e-4,e),this._loop=t}return Object.defineProperty(e.prototype,"Elapsed",{get:function(){return this._elapsed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsPlaying",{get:function(){return this._isPlaying},enumerable:!1,configurable:!0}),e.prototype.addTrack=function(e){var t=em([],e.keyframes,!0).sort(function(e,t){return e.time-t.time});this._tracks.push(Z(Z({},e),{keyframes:t}))},e.prototype.addCue=function(e,t){this._cues.push({time:e,callback:t})},e.prototype.play=function(e){e===void 0&&(e=!0),e&&(this._elapsed=0,this._firedCues.clear()),this._isPlaying=!0},e.prototype.stop=function(){this._isPlaying=!1},e.prototype.update=function(e){var t;if(!(!this._isPlaying||e<=0)){var n=this._elapsed;this._elapsed=Math.min(this._duration,this._elapsed+e);for(var r=0;r<this._tracks.length;r+=1){var i=this._tracks[r];i.keyframes.length!==0&&(i.target[i.property]=this.sampleTrack(i.keyframes,this._elapsed))}for(var r=0;r<this._cues.length;r+=1){var a=this._cues[r];!this._firedCues.has(r)&&a.time>=n&&a.time<=this._elapsed&&(this._firedCues.add(r),a.callback())}this._elapsed>=this._duration&&(this._loop?(this._elapsed=0,this._firedCues.clear()):(this._isPlaying=!1,(t=this.onComplete)==null||t.call(this)))}},e.prototype.sampleTrack=function(e,t){if(t<=e[0].time)return e[0].value;var n=e[e.length-1];if(t>=n.time)return n.value;for(var r=0;r<e.length-1;r+=1){var i=e[r],a=e[r+1];if(t>=i.time&&t<=a.time){var o=Math.max(1e-6,a.time-i.time),s=(t-i.time)/o;return i.value+(a.value-i.value)*s}}return n.value},e}();function n1(e,t,n,r){if((e.Config.rotation??0)!==0)throw Error(`Frame regions do not support rotation on '${e.Config.name}'.`);return r1(e.getWorldPosition(),t,n,r,{flipX:e.Config.flipX,flipY:e.Config.flipY,spriteScale:e.Config.spriteScale})}function r1(e,t,n,r,i){i===void 0&&(i={});var a=i.spriteScale??1;if(!Number.isFinite(t.renderScale)||t.renderScale<=0||!Number.isFinite(a)||a<=0)throw Error(`Invalid sprite scale for frame '${t.id}/${n.id}'.`);var o=t.renderScale*a;return Z(Z({},r),{frameId:`${t.id}/${n.id}`,x:e.x+(i.flipX?n.pivot.x-r.x-r.width:r.x-n.pivot.x)*o,y:e.y+(i.flipY?n.pivot.y-r.y-r.height:r.y-n.pivot.y)*o,width:r.width*o,height:r.height*o})}var i1=function(){function e(e,t,n){var r=this;this.element=e,this.Sheet=t,this.Player=new e1,this.owner=Symbol(`frame-body`),this.frames=new Map,this.currentFrame=null,this.disposed=!1,this.initialSprite=e.Config.sprite;for(var i=0,a=t.frames;i<a.length;i++){var o=a[i];this.frames.set(`${t.id}/${o.id}`,o)}for(var s=0,c=n;s<c.length;s++){var l=c[s];if(em([l.frames],Object.values(l.directions??{}),!0).some(function(e){return e.some(function(e){return!r.frames.has(e)})}))throw Error(`Animation clip '${l.id}' references a frame outside sheet '${t.id}'.`);this.Player.addClip(l)}}return e.prototype.play=function(e,t,n){t===void 0&&(t=!1),n===void 0&&(n=`default`),this.ensureActive(),this.Player.play(e,t,n),this.syncFrame()},e.prototype.update=function(e){this.ensureActive(),this.Player.update(e),this.syncFrame()},Object.defineProperty(e.prototype,"CurrentFrameId",{get:function(){return this.Player.CurrentFrame},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FrameIndex",{get:function(){return this.Player.FrameIndex},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"CurrentDirection",{get:function(){return this.Player.CurrentDirection},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"ActiveEventIds",{get:function(){return this.Player.ActiveEvents.map(function(e){return e.id})},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"onEvent",{set:function(e){this.Player.onEvent=e},enumerable:!1,configurable:!0}),e.prototype.setDirection=function(e){this.ensureActive(),this.Player.setDirection(e),this.syncFrame()},Object.defineProperty(e.prototype,"WorldRegions",{get:function(){var e=this;return this.ensureActive(),this.currentFrame?this.currentFrame.regions.filter(function(e){return e.enabled!==!1}).map(function(t){return n1(e.element,e.Sheet,e.currentFrame,t)}):[]},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){var e;this.disposed||=((e=this.element.Config.collisions)==null||e.replaceOwnedBoxes(this.owner,[]),this.element.Config.sprite===this.Player.CurrentFrame&&(this.element.Config.sprite=this.initialSprite),this.Player.stop(),this.currentFrame=null,!0)},e.prototype.ensureActive=function(){if(this.disposed)throw Error(`FrameAnimationController is disposed.`)},e.prototype.syncFrame=function(){var e=this,t,n=this.Player.CurrentFrame;if(n){var r=this.frames.get(n);if(!r)throw Error(`Unknown managed sprite frame '${n}'.`);var i=r.regions.filter(function(e){return e.role===`body`&&e.enabled!==!1}).map(function(t){var n=n1(e.element,e.Sheet,r,t),i=e.element.getWorldPosition();return new pm(e.element,{xOffset:n.x-i.x,yOffset:n.y-i.y,width:n.width,height:n.height,color:`#22c55e`})});(t=this.element.Config.collisions)==null||t.replaceOwnedBoxes(this.owner,i),this.element.Config.sprite=n,this.currentFrame=r}},e}(),a1=function(){function e(e,t){if(this.onTransition=new o_,this._states=new Map,this._current=null,this._elapsed=0,this._context=e,t)for(var n=0,r=Object.keys(t);n<r.length;n++){var i=r[n],a=t[i];a&&this._states.set(i,a)}}return Object.defineProperty(e.prototype,"Current",{get:function(){return this._current},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"StateElapsed",{get:function(){return this._elapsed},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Context",{get:function(){return this._context},enumerable:!1,configurable:!0}),e.prototype.addState=function(e,t){return this._states.set(e,t),this},e.prototype.setState=function(e,t){var n,r,i;t===void 0&&(t=!1);var a=this._states.get(e);if(!a)throw Error(`State '${e}' is not registered in StateMachine.`);if(!t&&this._current===e||!t&&a.canEnter&&!a.canEnter(this._current,this._context))return!1;var o=this._current;return o!==null&&((r=(n=this._states.get(o))?.onExit)==null||r.call(n,e,this._context)),this._current=e,this._elapsed=0,(i=a.onEnter)==null||i.call(a,o,this._context),this.onTransition.emit({from:o,to:e}),!0},e.prototype.update=function(e){var t,n;this._current!==null&&(this._elapsed+=e,(n=(t=this._states.get(this._current))?.onUpdate)==null||n.call(t,e,this._context,this._elapsed))},e}(),o1=function(){function e(e){this._free=[],this._active=new Set,this._create=e.create,this._reset=e.reset,this._maxSize=e.maxSize??1/0;for(var t=Math.min(e.initialSize??0,this._maxSize),n=0;n<t;n+=1)this._free.push(this._create())}return Object.defineProperty(e.prototype,"ActiveCount",{get:function(){return this._active.size},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"AvailableCount",{get:function(){return this._free.length},enumerable:!1,configurable:!0}),e.prototype.acquire=function(){var e,t;if(this._free.length>0)t=this._free.pop();else if(this._active.size+this._free.length<this._maxSize)t=this._create();else return null;return(e=this._reset)==null||e.call(this,t),this._active.add(t),t},e.prototype.release=function(e){var t;return this._active.delete(e)?((t=this._reset)==null||t.call(this,e),this._free.push(e),!0):!1},e.prototype.releaseAll=function(){for(var e=0,t=Array.from(this._active);e<t.length;e++){var n=t[e];this.release(n)}},e.prototype.forEachActive=function(e){this._active.forEach(function(t){return e(t)})},e}(),s1=function(){function e(e){this.onChange=new o_,this._data=new Map,this._watchers=new Map,e&&this.fromJSON(e)}return e.prototype.get=function(e,t){return this._data.has(e)?this._data.get(e):t},e.prototype.has=function(e){return this._data.has(e)},e.prototype.set=function(e,t){var n=this._data.get(e);return this._data.set(e,t),Object.is(n,t)||this.notify(e,t,n),t},e.prototype.increment=function(e,t){t===void 0&&(t=1);var n=this.get(e,0),r=(typeof n==`number`?n:0)+t;return this.set(e,r)},e.prototype.delete=function(e){if(!this._data.has(e))return!1;var t=this._data.get(e);return this._data.delete(e),this.notify(e,void 0,t),!0},e.prototype.watch=function(e,t){var n=this._watchers.get(e);return n||(n=new Set,this._watchers.set(e,n)),n.add(t),function(){n?.delete(t)}},e.prototype.toJSON=function(){var e={};return this._data.forEach(function(t,n){e[n]=t}),e},e.prototype.fromJSON=function(e){this._data.clear();for(var t=0,n=Object.entries(e);t<n.length;t++){var r=n[t],i=r[0],a=r[1];this._data.set(i,a)}},e.prototype.notify=function(e,t,n){this.onChange.emit({key:e,value:t,previous:n});var r=this._watchers.get(e);r&&r.forEach(function(e){return e(t,n)})},e}();(function(){function e(){this.buttons=[],this.axes=[],this.maxSimultaneous=0,this.lastMs=0}return e.prototype.suspend=function(){for(var e=0,t=this.buttons;e<t.length;e++){var n=t[e];n.down=!1,n.value=n.heldMs=0}for(var r=0,i=this.axes;r<i.length;r++){var a=i[r];a.value=0}},e.prototype.sample=function(e,t){var n=this,r=Math.max(0,t-this.lastMs);this.lastMs=t;var i=0;this.buttons.length=e.buttons.length,e.buttons.forEach(function(e,t){var a,o=e.pressed,s=e.value,c=(a=n.buttons)[t]??(a[t]={down:!1,value:0,peak:0,presses:0,releases:0,heldMs:0,longestMs:0});c.value=s,c.peak=Math.max(s,c.peak),c.down?(c.heldMs+=r,c.longestMs=Math.max(c.heldMs,c.longestMs),o||c.releases++):o&&(c.presses++,c.heldMs=0),c.down=o,o&&i++}),this.maxSimultaneous=Math.max(this.maxSimultaneous,i),this.axes.length=e.axes.length,e.axes.forEach(function(e,t){var r,i=(r=n.axes)[t]??(r[t]={value:0,min:0,max:0,centered:!1});i.value=e,i.min=Math.min(i.min,e),i.max=Math.max(i.max,e),(e<=-.65||e>=.65)&&(i.centered=!1),Math.abs(e)<.15&&i.min<=-.65&&i.max>=.65&&(i.centered=!0)})},e})(),function(){function e(e){e===void 0&&(e={}),this._lights=new Map,this._lightmap=null,this.ambientColor=e.ambientColor??`#050814`,this.ambientAlpha=Math.min(1,Math.max(0,e.ambientAlpha??.7))}return e.prototype.addLight=function(e){var t=Z({color:`#ffaa44`,intensity:1,enabled:!0},e);return this._lights.set(t.id,t),t},e.prototype.getLight=function(e){return this._lights.get(e)},e.prototype.removeLight=function(e){return this._lights.delete(e)},e.prototype.clear=function(){this._lights.clear()},Object.defineProperty(e.prototype,"Lights",{get:function(){return Array.from(this._lights.values())},enumerable:!1,configurable:!0}),e.prototype.draw=function(e,t){var n=e.Config.width??360,r=e.Config.height??270;if(e.NativeSurface?.lighting){var i=Array.from(this._lights.values()).filter(function(e){return e.enabled!==!1&&e.radius>0}).map(function(e){var n=t?t.worldToScreen(e):e;return{x:n.x,y:n.y,radius:e.radius*(t?.zoom??1),intensity:Math.min(1,Math.max(0,e.intensity??1)),color:e.color||`#000000`}});e.NativeSurface.lighting(this.ambientColor,this.ambientAlpha,i)}else{var a=e.Canvas2DContext;if(typeof document<`u`&&typeof document.createElement==`function`){this._lightmap||=document.createElement(`canvas`),this._lightmap.width!==n&&(this._lightmap.width=n),this._lightmap.height!==r&&(this._lightmap.height=r);var o=this._lightmap.getContext(`2d`);if(o){o.clearRect(0,0,n,r),o.globalCompositeOperation=`source-over`,o.globalAlpha=this.ambientAlpha,o.fillStyle=this.ambientColor,o.fillRect(0,0,n,r),o.globalCompositeOperation=`destination-out`,o.globalAlpha=1;for(var i=Array.from(this._lights.values()),s=0;s<i.length;s+=1){var c=i[s];if(!(c.enabled===!1||c.radius<=0)&&(!t||t.isVisible({x:c.x-c.radius,y:c.y-c.radius,width:c.radius*2,height:c.radius*2}))){var l=t?t.worldToScreen({x:c.x,y:c.y}):{x:c.x,y:c.y},u=t?c.radius*t.zoom:c.radius,d=Math.min(1,Math.max(0,c.intensity??1)),f=o.createRadialGradient(l.x,l.y,0,l.x,l.y,u);f.addColorStop(0,`rgba(0,0,0,${d})`),f.addColorStop(1,`rgba(0,0,0,0)`),o.fillStyle=f,o.beginPath(),o.arc(l.x,l.y,u,0,Math.PI*2),o.fill()}}a.save(),a.drawImage(this._lightmap,0,0,n,r),e.setBlendMode(`additive`);for(var s=0;s<i.length;s+=1){var c=i[s];if(!(c.enabled===!1||c.radius<=0||!c.color)&&(!t||t.isVisible({x:c.x-c.radius,y:c.y-c.radius,width:c.radius*2,height:c.radius*2}))){var p=t?t.worldToScreen({x:c.x,y:c.y}):{x:c.x,y:c.y},u=t?c.radius*t.zoom:c.radius;a.globalAlpha=.22*(c.intensity??1),a.fillStyle=c.color,a.beginPath(),a.arc(p.x,p.y,u*.65,0,Math.PI*2),a.fill()}}e.setBlendMode(`normal`),a.restore();return}}a.save(),a.globalAlpha=this.ambientAlpha,a.fillStyle=this.ambientColor,a.fillRect(0,0,n,r),a.restore()}},e.prototype.dispose=function(){this._lightmap=null,this._lights.clear()},e}(),function(){function e(e,t){e===void 0&&(e=`en`),t===void 0&&(t=`en`),this._locales=new Map,this._currentLocale=`en`,this._fallbackLocale=`en`,this._currentLocale=e,this._fallbackLocale=t}return Object.defineProperty(e.prototype,"Locale",{get:function(){return this._currentLocale},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"FallbackLocale",{get:function(){return this._fallbackLocale},enumerable:!1,configurable:!0}),e.prototype.loadLocale=function(e,t){var n=this._locales.get(e)??{};this._locales.set(e,Z(Z({},n),t))},e.prototype.setLocale=function(e){this._currentLocale=e},e.prototype.setFallbackLocale=function(e){this._fallbackLocale=e},e.prototype.has=function(e){return this.resolve(this._currentLocale,e)!==null||this.resolve(this._fallbackLocale,e)!==null},e.prototype.t=function(e,t){return t===void 0&&(t={}),(this.resolve(this._currentLocale,e)??this.resolve(this._fallbackLocale,e)??e).replace(/\{(\w+)\}/g,function(e,n){return t[n]===void 0?`{${n}}`:String(t[n])})},e.prototype.resolve=function(e,t){var n=this._locales.get(e);if(!n)return null;if(typeof n[t]==`string`)return n[t];for(var r=t.split(`.`),i=n,a=0;a<r.length;a+=1){if(!i||typeof i==`string`)return null;i=i[r[a]]}return typeof i==`string`?i:null},e}();var c1=function(){function e(e){e===void 0&&(e={}),this._driftX=0,this._driftY=0,this.scrollFactorX=e.scrollFactorX??.5,this.scrollFactorY=e.scrollFactorY??.5,this.autoScrollX=e.autoScrollX??0,this.autoScrollY=e.autoScrollY??0,this.tileWidth=e.tileWidth??256,this.tileHeight=e.tileHeight??256,this.repeatX=e.repeatX??!0,this.repeatY=e.repeatY??!1,this.sourceId=e.sourceId,this.onDrawTile=e.onDrawTile}return e.prototype.update=function(e){this._driftX+=this.autoScrollX*e,this._driftY+=this.autoScrollY*e},e.prototype.computeOffset=function(e,t,n){t===void 0&&(t=this.tileWidth),n===void 0&&(n=this.tileHeight);var r=e?e.x-e.viewportWidth/2:0,i=e?e.y-e.viewportHeight/2:0,a=-r*this.scrollFactorX+this._driftX,o=-i*this.scrollFactorY+this._driftY,s=function(e,t){return t>0?(e%t+t)%t-t:e};return{x:this.repeatX?s(a,t):a,y:this.repeatY?s(o,n):o}},e.prototype.draw=function(e,t,n){var r=e.Canvas2DContext;if(r){var i=this.sourceId&&n?n.getSource(this.sourceId):null,a=i&&i.naturalWidth||this.tileWidth,o=i&&i.naturalHeight||this.tileHeight;if(!(a<=0||o<=0))for(var s=this.computeOffset(t,a,o),c=s.x,l=s.y,u=e.Config.width??360,d=e.Config.height??360,f=this.repeatX?u:c+a,p=this.repeatY?d:l+o,m=l;m<p;m+=o){for(var h=c;h<f&&(i?r.drawImage(i,h,m,a,o):this.onDrawTile&&this.onDrawTile(r,h,m,a,o),this.repeatX);h+=a);if(!this.repeatY)break}}},e}();(function(){function e(e){e===void 0&&(e={});var t=this;this._config={maxParticles:Math.max(1,e.maxParticles??100),lifetime:Math.max(.01,e.lifetime??.5),minSpeed:e.minSpeed??40,maxSpeed:e.maxSpeed??120,gravityY:e.gravityY??0,size:e.size??4,color:e.color??`#fbbf24`},this._pool=Array.from({length:this._config.maxParticles},function(){return{active:!1,x:0,y:0,vx:0,vy:0,age:0,lifetime:t._config.lifetime}})}return Object.defineProperty(e.prototype,"ActiveCount",{get:function(){for(var e=0,t=0;t<this._pool.length;t+=1)this._pool[t].active&&(e+=1);return e},enumerable:!1,configurable:!0}),e.prototype.emit=function(e,t,n){n===void 0&&(n=10);for(var r=0,i=0;i<this._pool.length&&r<n;i+=1){var a=this._pool[i];if(!a.active){var o=Math.random()*Math.PI*2,s=this._config.minSpeed+Math.random()*(this._config.maxSpeed-this._config.minSpeed);a.active=!0,a.x=e,a.y=t,a.vx=Math.cos(o)*s,a.vy=Math.sin(o)*s,a.age=0,a.lifetime=this._config.lifetime,r+=1}}},e.prototype.update=function(e){if(!(e<=0))for(var t=0;t<this._pool.length;t+=1){var n=this._pool[t];n.active&&(n.age+=e,n.age>=n.lifetime?n.active=!1:(n.vy+=this._config.gravityY*e,n.x+=n.vx*e,n.y+=n.vy*e))}},e.prototype.draw=function(e){var t=e.Canvas2DContext,n=t.globalAlpha;t.fillStyle=this._config.color;for(var r=this._config.size/2,i=0;i<this._pool.length;i+=1){var a=this._pool[i];a.active&&(t.globalAlpha=Math.max(0,1-a.age/a.lifetime),t.fillRect(a.x-r,a.y-r,this._config.size,this._config.size))}t.globalAlpha=n},e})(),function(){function e(){}return e.findPath=function(e,t,n){var r=n.columns,i=n.rows,a=n.isWalkable,o=n.allowDiagonal,s=o!==void 0&&o,c=function(e,t){return e>=0&&e<r&&t>=0&&t<i};if(!c(e.x,e.y)||!c(t.x,t.y)||!a(t.x,t.y))return[];for(var l=function(e,t){return`${e},${t}`},u=new Set([l(e.x,e.y)]),d=new Map,f=new Map([[l(e.x,e.y),0]]),p=new Map([[l(e.x,e.y),Math.abs(t.x-e.x)+Math.abs(t.y-e.y)]]),m=new Map([[l(e.x,e.y),Z({},e)]]),h=s?[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1},{x:1,y:1},{x:1,y:-1},{x:-1,y:1},{x:-1,y:-1}]:[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];u.size>0;){for(var g=``,_=1/0,v=Array.from(u),y=0;y<v.length;y+=1){var b=v[y],x=p.get(b)??1/0;x<_&&(_=x,g=b)}var S=m.get(g);if(S.x===t.x&&S.y===t.y){for(var C=[S],w=g;d.has(w);){var T=d.get(w);C.unshift(T),w=l(T.x,T.y)}return C}u.delete(g);for(var E=f.get(g)??1/0,y=0;y<h.length;y+=1){var D=S.x+h[y].x,O=S.y+h[y].y;if(c(D,O)&&a(D,O)){var k=h[y].x!==0&&h[y].y!==0?Math.SQRT2:1,A=l(D,O),j=E+k;j<(f.get(A)??1/0)&&(d.set(A,S),m.set(A,{x:D,y:O}),f.set(A,j),p.set(A,j+Math.hypot(t.x-D,t.y-O)),u.add(A))}}}return[]},e}();function l1(e,t){for(var n=new Map,r=t.map(function(e){return{id:JSON.stringify([e.instance,e.shape]),s:e}}).sort(function(e,t){return e.id<t.id?-1:+(e.id>t.id)}),i=0;i<r.length;i++){var a=r[i].s;if(!a.instance||!a.shape||r[i-1]?.id===r[i].id)throw Error(`Missing or duplicate contact identity`);for(var o=i+1;o<r.length;o++){var s=r[o].s;if(a.instance!==s.instance&&a.layer&s.mask&&s.layer&a.mask){var c=s.role===`hitbox`||a.role!==`hitbox`&&s.role===`trigger`?[s,a]:[a,s],l=c[0],u=c[1];if((l.role!==`hitbox`||u.role===`hurtbox`)&&(l.role===`hitbox`||l.role===`trigger`)&&mm(a.box,s.box)){var d=JSON.stringify([l,u].map(function(e){return[e.instance,e.asset,e.profile,e.shape,e.action]}));n.set(d,{tick:e,phase:`enter`,source:l.instance,sourceShape:l.shape,action:l.action,target:u.instance,targetShape:u.shape,region:u.region})}}}}return n}(function(){function e(){this.previous=new Map,this.lastTick=-1}return e.prototype.step=function(e,t,n,r){if(n===void 0&&(n=[]),r===void 0&&(r=1),!Number.isSafeInteger(e)||e<=this.lastTick||!Number.isInteger(r)||r<1||r>256)throw RangeError(`Invalid physics tick or substeps`);for(var i=new Set,a=1;a<=r;a++)i.add(a/r);for(var o=0,s=n;o<s.length;o++){var c=s[o],l=c.previousFrame??c.frame;if(!(l>=0&&c.frame>=l&&c.frame<=2**53-1)||c.frame-l>256)throw RangeError(`Invalid physics frame span`);l<c.frame&&i.add(0);for(var u=Math.floor(l)+1;u<=c.frame;u++)if(i.add((u-l)/(c.frame-l)),i.size>257)throw RangeError(`Too many contact samples in a tick`)}for(var d=[],f=new Set,p=this.previous,m=0,h=Array.from(i).sort(function(e,t){return e-t});m<h.length;m++){for(var g=h[m],_=l1(e,t(g)),v=0,y=Array.from(p);v<y.length;v++){var b=y[v],x=b[0],S=b[1];_.has(x)||d.push(Z(Z({},S),{tick:e,phase:`exit`}))}for(var C=0,w=Array.from(_);C<w.length;C++){var T=w[C],x=T[0],E=T[1];p.has(x)?g===1&&!f.has(x)&&d.push(Z(Z({},E),{phase:`stay`})):(f.add(x),d.push(Z({},E)))}p=_}return this.previous=p,this.lastTick=e,d},e})();var u1=function(){function e(){}return e.load=function(e,t,n,r){return gp(this,void 0,void 0,function(){var i,a,o,s,c,l,u,d,f,p,m,d,h,p,m;return _p(this,function(g){switch(g.label){case 0:if(i=Object.entries(e.images??{}),a=Object.entries(e.sounds??{}),o=i.length+a.length,s=0,c=function(){var e={loaded:s,total:o,progress:o===0?1:s/o};return r?.(e),e},o===0)return[2,c()];for(l=[],u=e.version?{cacheBust:e.version,cacheBustParam:e.cacheBustParam}:void 0,d=0;d<i.length;d+=1)f=i[d],p=f[0],m=f[1],t.addSource(p,m,u),l.push(t.preload(p).then(function(){s+=1,c()}));for(d=0;d<a.length;d+=1)h=a[d],p=h[0],m=h[1],n.addSource(p,m,u),l.push(n.preload(p).then(function(){s+=1,c()}));return[4,Promise.all(l)];case 1:return g.sent(),[2,{loaded:s,total:o,progress:s/o}]}})})},e}(),d1=function(){function e(e,t,n){t===void 0&&(t=1);var r=this;this._memoryFallback=new Map,this._prefix=`${e}:save:`,this._schemaVersion=t,this._storage=n||(typeof window<`u`&&window.localStorage?window.localStorage:{getItem:function(e){return r._memoryFallback.get(e)??null},setItem:function(e,t){r._memoryFallback.set(e,t)},removeItem:function(e){r._memoryFallback.delete(e)}})}return e.prototype.save=function(e,t){var n={version:this._schemaVersion,savedAt:new Date().toISOString(),data:t};return this._storage.setItem(`${this._prefix}${e}`,JSON.stringify(n)),n},e.prototype.load=function(e,t){t===void 0&&(t={});var n=this._storage.getItem(`${this._prefix}${e}`);if(!n)return null;for(var r=JSON.parse(n),i=typeof r.version==`number`?r.version:0,a=r.data;i<this._schemaVersion;){var o=t[i];if(!o)throw Error(`No save migration found for version ${i}.`);a=o(a),i+=1}if(i>this._schemaVersion)throw Error(`Unsupported save version ${i}.`);return{version:this._schemaVersion,savedAt:r.savedAt,data:a}},e.prototype.delete=function(e){this._storage.removeItem(`${this._prefix}${e}`)},e}();(function(){function e(e){this.onUpdate=new o_,this._timerId=null,this._latestResult=null,this.currentVersion=e.currentVersion,this.versionUrl=e.versionUrl??`./version.json`,this.pollIntervalMs=e.pollIntervalMs??0,this._onUpdateAvailable=e.onUpdateAvailable,this._fetcher=e.fetcher??(typeof fetch==`function`?fetch.bind(globalThis):null)}return Object.defineProperty(e.prototype,"LatestResult",{get:function(){return this._latestResult},enumerable:!1,configurable:!0}),e.prototype.check=function(){return gp(this,void 0,void 0,function(){var e,t,n,r,i;return _p(this,function(a){switch(a.label){case 0:if(!this._fetcher)throw Error(`fetch API is not available in this environment.`);return e=um(this.versionUrl,String(Date.now()),`_t`),[4,this._fetcher(e,{cache:`no-store`,headers:{"Cache-Control":`no-cache`}})];case 1:if(!(t=a.sent()).ok)throw Error(`Failed to check version from '${this.versionUrl}' (HTTP ${t.status}).`);return[4,t.json()];case 2:if(!(n=a.sent())||typeof n.version!=`string`||n.version.length===0)throw Error(`Invalid version payload from '${this.versionUrl}': missing string 'version'.`);return r={updateAvailable:n.version!==this.currentVersion,currentVersion:this.currentVersion,latestVersion:n.version,info:n},this._latestResult=r,r.updateAvailable&&((i=this._onUpdateAvailable)==null||i.call(this,r),this.onUpdate.emit(r)),[2,r]}})})},e.prototype.start=function(e){var t=this;e===void 0&&(e=!1),e&&this.check().catch(function(){}),this.pollIntervalMs>0&&this._timerId===null&&(this._timerId=setInterval(function(){t.check().catch(function(){})},this.pollIntervalMs))},e.prototype.stop=function(){this._timerId!==null&&(clearInterval(this._timerId),this._timerId=null)},e.prototype.dispose=function(){this.stop(),this.onUpdate.clear()},e.reloadApp=function(){return gp(this,arguments,void 0,function(e){var t;return e===void 0&&(e=!0),_p(this,function(n){switch(n.label){case 0:if(typeof window>`u`)return[2];if(!(e&&`caches`in window&&window.caches))return[3,5];n.label=1;case 1:return n.trys.push([1,4,,5]),[4,window.caches.keys()];case 2:return t=n.sent(),[4,Promise.all(t.map(function(e){return window.caches.delete(e)}))];case 3:case 4:return n.sent(),[3,5];case 5:return window.location.reload(),[2]}})})},e})();function f1(e){if(!e||![`orthogonal`,`isometric`].includes(e.orientation)||!Number.isSafeInteger(e.columns)||e.columns<=0||!Number.isSafeInteger(e.rows)||e.rows<=0||!Number.isSafeInteger(e.columns*e.rows)||!Number.isSafeInteger(e.tileWidth)||e.tileWidth<=0||!Number.isSafeInteger(e.tileHeight)||e.tileHeight<=0||!Number.isFinite(e.origin?.x)||!Number.isFinite(e.origin?.y)||!Number.isSafeInteger(e.elevationStepPixels)||e.elevationStepPixels<=0||!Array.isArray(e.elevationSteps)||e.elevationSteps.length!==e.columns*e.rows||e.elevationSteps.some(function(e){return!Number.isSafeInteger(e)||e<0})||e.orientation===`isometric`&&e.tileWidth!==2*e.tileHeight)throw Error(`Invalid elevated grid geometry.`)}function p1(e,t,n){if(!Number.isInteger(t)||!Number.isInteger(n)||t<0||n<0||t>=e.columns||n>=e.rows)throw RangeError(`Grid cell (${t}, ${n}) is out of bounds.`);return e.elevationSteps[n*e.columns+t]}function m1(e,t,n){var r=p1(e,t,n)*e.elevationStepPixels;return e.orientation===`isometric`?{x:e.origin.x+(t-n)*e.tileWidth/2,y:e.origin.y+(t+n)*e.tileHeight/2-r}:{x:e.origin.x+t*e.tileWidth,y:e.origin.y+n*e.tileHeight-r}}function h1(e,t,n){var r=m1(e,t,n);return{x:r.x+(e.orientation===`orthogonal`?e.tileWidth/2:0),y:r.y+e.tileHeight/2}}function g1(e,t,n){if(e.orientation===`orthogonal`)return{col:Math.floor((t-e.origin.x)/e.tileWidth),row:Math.floor((n-e.origin.y)/e.tileHeight)};var r=(t-e.origin.x)/(e.tileWidth/2),i=(n-e.origin.y)/(e.tileHeight/2);return{col:Math.floor((r+i)/2),row:Math.floor((i-r)/2)}}function _1(e,t,n){if(!Number.isFinite(t)||!Number.isFinite(n))throw Error(`Pick coordinates must be finite world pixels.`);f1(e);for(var r=g1(e,t,n),i=[],a=1e-9,o=0;o<e.rows;o++)for(var s=0;s<e.columns;s++){var c=m1(e,s,o);(e.orientation===`orthogonal`?t>=c.x-a&&t<=c.x+e.tileWidth+a&&n>=c.y-a&&n<=c.y+e.tileHeight+a:Math.abs((t-c.x)/(e.tileWidth/2))+Math.abs((n-c.y-e.tileHeight/2)/(e.tileHeight/2))<=1+a)&&i.push({cell:{col:s,row:o,elevationSteps:p1(e,s,o),surface:`top`},depth:h1(e,s,o).y})}if(!i.length)return null;if(i.every(function(e){return e.cell.elevationSteps===i[0].cell.elevationSteps})){var l=i.find(function(e){return e.cell.col===r.col&&e.cell.row===r.row});if(l)return l.cell}return i.sort(function(e,t){return t.depth-e.depth||t.cell.row-e.cell.row||t.cell.col-e.cell.col}),i[0].cell}function e0(e,t,n){var r=_1(e,t,n),i=[];if(r&&i.push({pick:r,depth:h1(e,r.col,r.row).y,rank:1}),e.orientation===`isometric`)for(var a=0;a<e.rows;a++)for(var o=0;o<e.columns;o++)for(var s=p1(e,o,a),c=m1(e,o,a),l=0,u=[[`west`,o-1,a],[`east`,o,a+1]];l<u.length;l++){var d=u[l],f=d[0],p=d[1],m=d[2],h=(s-(p<0||m>=e.rows?0:p1(e,p,m)))*e.elevationStepPixels;if(!(h<=0)){var g=f===`west`?{x:c.x-e.tileWidth/2,y:c.y+e.tileHeight/2}:{x:c.x,y:c.y+e.tileHeight},_=f===`west`?{x:c.x,y:c.y+e.tileHeight}:{x:c.x+e.tileWidth/2,y:c.y+e.tileHeight/2},v=function(e,t,n,r){return(r.x-n.x)*(t-n.y)-(r.y-n.y)*(e-n.x)},y=v(t,n,g,_),b=v(t,n,{x:g.x,y:g.y+h},{x:_.x,y:_.y+h});t>=Math.min(g.x,_.x)-1e-9&&t<=Math.max(g.x,_.x)+1e-9&&y>=-1e-9&&b<=1e-9&&i.push({pick:{col:o,row:a,elevationSteps:s,surface:f},depth:h1(e,o,a).y,rank:0})}}return i.sort(function(e,t){return t.depth-e.depth||t.rank-e.rank||t.pick.row-e.pick.row||t.pick.col-e.pick.col}),i[0]?.pick??null}function t0(e,t,n){if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||![0,1,2,3].includes(n))throw Error(`Invalid footprint offset or quarter-turn.`);switch(n){case 0:return{dx:e,dy:t};case 1:return{dx:-t||0,dy:e};case 2:return{dx:-e||0,dy:-t||0};case 3:return{dx:t,dy:-e||0}}}function n0(e,t,n){if(!Number.isSafeInteger(e.col)||!Number.isSafeInteger(e.row)||!Array.isArray(t)||!t.length)throw Error(`Invalid footprint anchor or cells.`);var r=new Set;return t.map(function(t){if(!t||typeof t.solid!=`boolean`||typeof t.interaction!=`boolean`)throw Error(`Invalid footprint cell flags.`);var i=t0(t.dx,t.dy,n),a=e.col+i.dx,o=e.row+i.dy;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(o)||r.has(`${a},${o}`))throw Error(`Duplicate or unsafe rotated footprint cell.`);return r.add(`${a},${o}`),{col:a,row:o,solid:t.solid,interaction:t.interaction}})}var r0=function(e){hp(t,e);function t(t,n,r){r===void 0&&(r={});var i=e.call(this,t,n,r)||this;return i.animation=null,i.staticBodyOwner=Symbol(`managed-static-body`),i.frameSheets=new Map,i.staticFrameKey=null,i}return t.prototype.onUpdate=function(e,t){this.animation?this.animation.update(t):this.syncStaticBody()},t.prototype.configureManagedFrames=function(e){this.frameSheets=new Map(e.map(function(e){return[e.id,e]})),this.staticFrameKey=null,this.animation||this.syncStaticBody()},t.prototype.playManagedAnimation=function(e,t,n,r){var i=this,a,o;n===void 0&&(n=!1),r===void 0&&(r=`default`),this.animation?.Sheet.id===e.id&&this.animation.Player.CurrentClipId===t.id?this.animation.play(t.id,n,r):((a=this.animation)==null||a.dispose(),(o=this.Config.collisions)==null||o.replaceOwnedBoxes(this.staticBodyOwner,[]),this.staticFrameKey=null,this.animation=new i1(this,e,[t]),this.animation.onEvent=function(e,t){return i.onAnimationEvent?.call(i,t.id)},this.animation.play(t.id,!1,r),this.Config.collisions.Active=!0)},t.prototype.setManagedFrame=function(e){var t;(t=this.animation)==null||t.dispose(),this.animation=null,this.Config.sprite=e,this.staticFrameKey=null,this.syncStaticBody()},Object.defineProperty(t.prototype,"CurrentManagedClipId",{get:function(){return this.animation?.Player.CurrentClipId??null},enumerable:!1,configurable:!0}),t.prototype.syncStaticBody=function(){var e=this,t,n=this.Config.sprite??``,r=`${n}|${this.Config.spriteScale??1}|${this.Config.flipX??!1}|${this.Config.flipY??!1}`;if(r!==this.staticFrameKey){var i=n.indexOf(`/`),a=this.frameSheets.get(n.slice(0,i)),o=a?.frames.find(function(e){return e.id===n.slice(i+1)}),s=this.getWorldPosition(),c=a&&o?o.regions.filter(function(e){return e.role===`body`&&e.enabled!==!1}).map(function(t){var n=n1(e,a,o,t);return new pm(e,{xOffset:n.x-s.x,yOffset:n.y-s.y,width:n.width,height:n.height,color:`#22c55e`})}):[];(t=this.Config.collisions)==null||t.replaceOwnedBoxes(this.staticBodyOwner,c),c.length&&(this.Config.collisions.Active=!0),this.staticFrameKey=r}},t.prototype.onDraw=function(e,t){if(this.Config.sprite)return e.Viewport.drawElement(this);var n=this.getWorldPosition(),r=this.Config.size,i=typeof this.State.color==`string`?this.State.color:`#38bdf8`;e.Viewport.drawRect(n.x,n.y,r.width*r.scale,r.height*r.scale,i)},t}(__),i0=function(){function e(){this._factories=Object.create(null)}return e.prototype.register=function(e,t){if(this._factories[e])throw Error(`Prefab '${e}' is already registered.`);this._factories[e]=t},e.prototype.has=function(e){return!!this._factories[e]},e.prototype.create=function(e,t,n,r){r===void 0&&(r={});var i=this._factories[e];if(!i)throw Error(`Prefab '${e}' is not registered.`);return i(t,Z(Z({},n),{type:e}),r)},e}(),a0=function(){function e(e,t){this.Timers=new s_,this.Tweens=new l_,this._map=null,this._camera=null,this._objectDefinitions=new Map,this._visualBehaviors=new Map,this._objectVisualBehaviors=new Map,this._visualPhysics=new Map,this._visualCollision=new eh,this._visualBehaviorsActive=!1,this._logger=e,this._config=Z({depthSort:!1},t),this._elements=new hg(e)}return Object.defineProperty(e.prototype,"Loading",{get:function(){return this.loadingState},enumerable:!1,configurable:!0}),e.prototype.setLoading=function(e){this.loadingState=e},e.prototype.clearClocks=function(){this.Timers.clear(),this.Tweens.clear()},Object.defineProperty(e.prototype,"Id",{get:function(){return this._config.id},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Elements",{get:function(){return this._elements},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Logger",{get:function(){return this._logger},enumerable:!1,configurable:!0}),e.prototype.addVisualBehavior=function(e){if(this._visualBehaviors.has(e.Id)||e.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${e.Id}' in scene '${this.Id}'.`);this._visualBehaviors.set(e.Id,e),this._visualBehaviorsActive&&e.enter()},e.prototype.getVisualBehavior=function(e){return this._visualBehaviors.get(e)},e.prototype.emitVisualSignal=function(e,t){if(this._visualBehaviorsActive){for(var n=0,r=Array.from(this._visualBehaviors.values());n<r.length;n++){var i=r[n];i.emit(e)}if(t){this.pruneObjectVisualBehaviors();for(var a=0,o=Array.from(this._objectVisualBehaviors.get(t)?.values()??[]);a<o.length;a++){var i=o[a].runner;i.emit(e)}}}},e.prototype.addObjectVisualBehavior=function(e,t){var n=this._elements.get(e),r=this._objectVisualBehaviors.get(e)??new Map;if(r.has(t.Id)||t.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${t.Id}' on '${e}'.`);r.set(t.Id,{element:n,runner:t}),this._objectVisualBehaviors.set(e,r),this._visualBehaviorsActive&&t.enter()},e.prototype.getObjectVisualBehavior=function(e,t){return this.pruneObjectVisualBehaviors(),this._objectVisualBehaviors.get(e)?.get(t)?.runner},e.prototype.addVisualPhysics=function(e,t){var n=this._elements.get(e);if(!(n instanceof r0)||this._visualPhysics.has(e)||!t||Object.entries(t).some(function(e){var t=e[0],n=e[1];return![`vx`,`vy`,`gravityX`,`gravityY`,`frictionX`,`frictionY`,`bounce`,`maxSpeedX`,`maxSpeedY`,`solidMask`].includes(t)||typeof n!=`number`||!Number.isFinite(n)})||[`frictionX`,`frictionY`,`maxSpeedX`,`maxSpeedY`].some(function(e){return t[e]!==void 0&&t[e]<0})||t.bounce!==void 0&&(t.bounce<0||t.bounce>1)||t.solidMask!==void 0&&(!Number.isSafeInteger(t.solidMask)||t.solidMask<0||t.solidMask>0xffffffff))throw Error(`Scene '${this.Id}': invalid visual physics owner '${e}'.`);this._visualPhysics.set(e,{element:n,body:new th(t),onFloor:!1})},e.prototype.setVisualVelocity=function(e,t,n){this.pruneVisualPhysics();var r=this._visualPhysics.get(e)?.body;if(!r||t===void 0&&n===void 0||t!==void 0&&!Number.isFinite(t)||n!==void 0&&!Number.isFinite(n))throw Error(`Scene '${this.Id}': unavailable visual body '${e}'.`);t!==void 0&&(r.vx=t),n!==void 0&&(r.vy=n)},e.prototype.jumpVisualObject=function(e,t){this.pruneVisualPhysics();var n=this._visualPhysics.get(e);if(!n||!Number.isFinite(t)||t<=0)throw Error(`Scene '${this.Id}': unavailable jump body '${e}'.`);return n.onFloor?(n.body.vy=-t,n.onFloor=!1,!0):!1},e.prototype.getVisualPhysics=function(e){this.pruneVisualPhysics();var t=this._visualPhysics.get(e);return t?{vx:t.body.vx,vy:t.body.vy,onFloor:t.onFloor}:void 0},e.prototype.pruneVisualPhysics=function(){for(var e=0,t=Array.from(this._visualPhysics);e<t.length;e++){var n=t[e],r=n[0],i=n[1];this._elements.has(r)&&this._elements.get(r)===i.element||this._visualPhysics.delete(r)}},e.prototype.pruneObjectVisualBehaviors=function(){for(var e=0,t=Array.from(this._objectVisualBehaviors);e<t.length;e++){for(var n=t[e],r=n[0],i=n[1],a=this._elements.has(r)?this._elements.get(r):null,o=0,s=Array.from(i);o<s.length;o++){var c=s[o],l=c[0],u=c[1];a!==u.element&&(u.runner.dispose(),i.delete(l))}i.size||this._objectVisualBehaviors.delete(r)}},e.prototype.activateVisualBehaviors=function(){if(!this._visualBehaviorsActive){this._visualBehaviorsActive=!0;for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.enter()}this.pruneObjectVisualBehaviors();for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.enter()}}},e.prototype.deactivateVisualBehaviors=function(){this._visualBehaviorsActive=!1;for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.leave()}for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.leave()}},e.prototype.tickVisualBehaviors=function(e){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(var t=0,n=Array.from(this._visualBehaviors.values());t<n.length;t++){var r=n[t];if(!this._visualBehaviorsActive)break;r.tick(e)}for(var i=0,a=Array.from(this._objectVisualBehaviors.values());i<a.length;i++)for(var o=a[i],s=0,c=Array.from(o.values());s<c.length;s++){var r=c[s].runner;if(!this._visualBehaviorsActive)return;r.tick(e)}}},e.prototype.captureVisualContacts=function(){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];if(!this._visualBehaviorsActive)break;n.captureContacts()}for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;if(!this._visualBehaviorsActive)return;n.captureContacts()}}},e.prototype.disposeVisualBehaviors=function(){this.deactivateVisualBehaviors();for(var e=0,t=Array.from(this._visualBehaviors.values());e<t.length;e++){var n=t[e];n.dispose()}this._visualBehaviors.clear();for(var r=0,i=Array.from(this._objectVisualBehaviors.values());r<i.length;r++)for(var a=i[r],o=0,s=Array.from(a.values());o<s.length;o++){var n=s[o].runner;n.dispose()}this._objectVisualBehaviors.clear(),this._visualPhysics.clear()},Object.defineProperty(e.prototype,"Map",{get:function(){return this._map},enumerable:!1,configurable:!0}),e.prototype.setMap=function(e){this._map&&this._map!==e&&this._map.dispose(),this._map=e},Object.defineProperty(e.prototype,"Camera",{get:function(){return this._camera},enumerable:!1,configurable:!0}),e.prototype.setCamera=function(e){this._camera=e},e.prototype.pickMapSurface=function(e,t){if(!this._map)return null;var n=this._camera?.screenToWorld({x:e,y:t})??{x:e,y:t};return this._map.pickSurface(n.x,n.y)},e.prototype.registerObjectDefinition=function(e){if(e.schemaVersion!==1||this._objectDefinitions.has(e.id)||!e.footprint.length)throw Error(`Invalid or duplicate managed object definition '${e.id}'.`);this._objectDefinitions.set(e.id,Z(Z({},e),{footprint:e.footprint.map(function(e){return Z({},e)})}))},e.prototype.getObjectDefinition=function(e){return this._objectDefinitions.get(e)},e.prototype.occupantsAt=function(e,t){for(var n=[],r=0,i=this._elements.All;r<i.length;r++){var a=i[r],o=a.Config.gridPlacement,s=this._objectDefinitions.get(a.Config.type??``);if(o&&s)for(var c=0,l=n0(o,s.footprint,o.quarterTurns);c<l.length;c++){var u=l[c];u.col===e&&u.row===t&&n.push({name:a.Config.name,solid:u.solid,interaction:u.interaction})}}return n},e.prototype.isCellTraversable=function(e,t,n){return!!this._map?.isWalkable(e,t)&&!this.occupantsAt(e,t).some(function(e){return e.solid&&e.name!==n})},e.prototype.tryMoveGridObject=function(e,t,n){var r=this,i=this._elements.get(e),a=i.Config.gridPlacement,o=this._objectDefinitions.get(i.Config.type??``);if(!this._map||!a||!o||!Number.isSafeInteger(t)||!Number.isSafeInteger(n))throw Error(`Grid movement needs a mapped, placed object and integer cell offset: ${e}`);var s={col:a.col+t,row:a.row+n,quarterTurns:a.quarterTurns};return!n0(s,o.footprint,s.quarterTurns).some(function(t){return!r.isCellTraversable(t.col,t.row,e)})&&(i.Config.gridPlacement=s,i.Config.pos=this._map.groundAnchor(s.col,s.row),!0)},e.prototype.canInteractGrid=function(e,t){if(!this._map)throw Error(`Grid interaction needs a mapped scene.`);var n=this._elements.get(e),r=this._elements.get(t),i=n.Config.gridPlacement,a=r.Config.gridPlacement,o=this._objectDefinitions.get(n.Config.type??``),s=this._objectDefinitions.get(r.Config.type??``);if(!i||!a||!o||!s)throw Error(`Grid interaction needs placed managed objects: ${e}, ${t}`);var c=n0(i,o.footprint,i.quarterTurns),l=n0(a,s.footprint,a.quarterTurns).filter(function(e){return e.interaction});return c.some(function(e){return l.some(function(t){return Math.abs(e.col-t.col)+Math.abs(e.row-t.row)<=1})})},e.prototype.onEnter=function(e){},e.prototype.onExit=function(e){},e.prototype.onUpdate=function(e,t){var n;this._elements.update(e,t),this.pruneVisualPhysics();for(var r=function(e,n){if(!i._elements.has(e)||i._elements.get(e)!==n.element)return i._visualPhysics.delete(e),`continue`;var r=i._elements.All.filter(function(e){return e!==n.element&&e.Config.collisions?.Active});n.onFloor=n.body.step(n.element,r,t,i._visualCollision).onFloor},i=this,a=0,o=Array.from(this._visualPhysics);a<o.length;a++){var s=o[a];r(s[0],s[1])}(n=this._camera)==null||n.update(t)},e.prototype.onDraw=function(e,t){this._camera&&e.Viewport.beginCamera(this._camera);try{this.drawWorld(e,t)}finally{this._camera&&e.Viewport.endCamera()}},e.prototype.drawWorld=function(e,t){var n;if(this._map?.IsElevated){for(var r=this._map,i=[],a=function(t){for(var n=function(n){i.push({y:r.groundAnchor(n,t).y,rank:0,id:`${t.toString().padStart(8,`0`)}:${n.toString().padStart(8,`0`)}`,draw:function(){return r.drawGroundCell(n,t,e.Viewport,e.Sprites)}})},a=0;a<r.Columns;a++)n(a)},o=0;o<r.Rows;o++)a(o);for(var s=function(n){i.push({y:n.Config.gridPlacement?r.groundAnchor(n.Config.gridPlacement.col,n.Config.gridPlacement.row).y:n.Config.pos?.y??0,rank:1+(n.Config.zIndex??0),id:n.Config.name,draw:function(){return n.onDraw(e,t)}})},c=0,l=this._elements.All;c<l.length;c++)s(l[c]);i.sort(function(e,t){return e.y-t.y||e.rank-t.rank||e.id.localeCompare(t.id)});for(var u=0,d=i;u<d.length;u++)d[u].draw();r.drawForeground(e.Viewport,e.Sprites)}else(n=this._map)==null||n.draw(e.Viewport,e.Sprites),this._config.depthSort?this._elements.redrawSorted(e,t):this._elements.redraw(e,t)},e}(),o0={0:function(e){return{version:1,id:e.id??`untitled`,depthSort:!!e.depthSort,metadata:e.metadata,elements:Array.isArray(e.elements)?e.elements.map(function(e){return{name:e.name??`Unnamed Element`,type:e.type??`default`,parent:e.parent,sprite:e.sprite,pos:{x:e.pos?.x??0,y:e.pos?.y??0},size:{width:e.size?.width??10,height:e.size?.height??10,scale:e.size?.scale??1},zIndex:e.zIndex??0,state:e.state??{}}}):[]}},1:function(e){return Z(Z({},e),{version:2})}},s0=function(){function e(){}return e.populate=function(t,n,r){if(!n||![1,2].includes(n.version))throw Error(`Scene '${t.Id}': authored data must use SceneSerializer v1 or v2.`);var i=e.migrate(n);if(i.id!==t.Id||!Array.isArray(i.elements))throw Error(`Scene '${t.Id}': authored data must have matching id and elements.`);for(var a=new Set(t.Elements.All.map(function(e){return e.Config.name})),o=new Map,s=0,c=t.Elements.All;s<c.length;s++){var l=c[s];o.set(l.Config.name,l.Config.parent)}for(var u=function(e){if(!e||typeof e.name!=`string`||!e.name||typeof e.type!=`string`||!e.type)throw Error(`Scene '${t.Id}': element requires a name and prefab type.`);if(a.has(e.name))throw Error(`Scene '${t.Id}': duplicate element '${e.name}'.`);if(!r.has(e.type))throw Error(`Scene '${t.Id}': prefab '${e.type}' is not registered for '${e.name}'.`);if(e.behaviorIds!==void 0&&(!Array.isArray(e.behaviorIds)||e.behaviorIds.some(function(e){return typeof e!=`string`||!/^[a-z][a-z0-9-]*$/.test(e)})||new Set(e.behaviorIds).size!==e.behaviorIds.length))throw Error(`Scene '${t.Id}': invalid behavior IDs for '${e.name}'.`);if(e.visualPhysics!==void 0&&(!e.visualPhysics||typeof e.visualPhysics!=`object`||Array.isArray(e.visualPhysics)||Object.entries(e.visualPhysics).some(function(e){var t=e[0],n=e[1];return![`vx`,`vy`,`gravityX`,`gravityY`,`frictionX`,`frictionY`,`bounce`,`maxSpeedX`,`maxSpeedY`,`solidMask`].includes(t)||typeof n!=`number`||!Number.isFinite(n)})||[`frictionX`,`frictionY`,`maxSpeedX`,`maxSpeedY`].some(function(t){return e.visualPhysics?.[t]!==void 0&&e.visualPhysics[t]<0})||e.visualPhysics.bounce!==void 0&&(e.visualPhysics.bounce<0||e.visualPhysics.bounce>1)||e.visualPhysics.solidMask!==void 0&&(!Number.isSafeInteger(e.visualPhysics.solidMask)||e.visualPhysics.solidMask<0||e.visualPhysics.solidMask>0xffffffff)))throw Error(`Scene '${t.Id}': invalid visual physics for '${e.name}'.`);if(!e.pos||!Number.isFinite(e.pos.x)||!Number.isFinite(e.pos.y)||!e.size||!Number.isFinite(e.size.width)||!Number.isFinite(e.size.height)||!Number.isFinite(e.size.scale))throw Error(`Scene '${t.Id}': invalid transform for '${e.name}'.`);if(e.spriteScale!==void 0&&(!Number.isFinite(e.spriteScale)||e.spriteScale<=0))throw Error(`Scene '${t.Id}': invalid sprite scale for '${e.name}'.`);if(e.gridPlacement!==void 0){var n=e.gridPlacement,i=t.getObjectDefinition(e.type);if(!t.Map||!Number.isSafeInteger(n?.col)||!Number.isSafeInteger(n?.row)||![0,1,2,3].includes(n?.quarterTurns)||n.col<0||n.row<0||n.col>=t.Map.Columns||n.row>=t.Map.Rows||(e.rotation??0)!==0||!i)throw Error(`Scene '${t.Id}': invalid grid placement for '${e.name}'.`);if(n0(n,i.footprint,n.quarterTurns).some(function(e){return e.col<0||e.row<0||e.col>=t.Map.Columns||e.row>=t.Map.Rows}))throw Error(`Scene '${t.Id}': footprint for '${e.name}' extends outside the map.`)}a.add(e.name),o.set(e.name,e.parent)},d=0,f=i.elements;d<f.length;d++)u(f[d]);for(var p=0,m=Array.from(a);p<m.length;p++)for(var h=m[p],g=new Set,_=h;_;){if(!a.has(_))throw Error(`Scene '${t.Id}': missing parent '${_}' for '${h}'.`);if(g.has(_))throw Error(`Scene '${t.Id}': cyclic parent chain at '${_}'.`);g.add(_),_=o.get(_)}var v=i.elements.map(function(e){return r.create(e.type,t.Logger,{name:e.name,type:e.type,parent:e.parent,behaviorIds:e.behaviorIds?em([],e.behaviorIds,!0):void 0,visualPhysics:e.visualPhysics?Z({},e.visualPhysics):void 0,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement?t.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):Z({},e.pos),gridPlacement:e.gridPlacement?Z({},e.gridPlacement):void 0,size:Z({},e.size),rotation:e.rotation,flipX:e.flipX,flipY:e.flipY,alpha:e.alpha,zIndex:e.zIndex},e.state??{})});v.forEach(function(e,n){var r=i.elements[n];if(!(e instanceof __)||e.Config.name!==r.name||e.Config.type!==r.type||e.Config.parent!==r.parent)throw Error(`Scene '${t.Id}': prefab '${r.type}' returned an incompatible element for '${r.name}'.`)});var y=[];try{for(var b=0,x=v;b<x.length;b++){var l=x[b];t.Elements.add(l),y.push(l.Config.name)}t.Config.depthSort=i.depthSort??t.Config.depthSort,t.Config.metadata=i.metadata??t.Config.metadata}catch(e){for(var S=0,C=y.reverse();S<C.length;S++){var w=C[S];t.Elements.remove(w)}throw e}},e.serialize=function(e){return Z(Z({version:2,id:e.Id,depthSort:!!e.Config.depthSort},e.Config.metadata?{metadata:e.Config.metadata}:{}),{elements:e.Elements.All.map(function(e){return Z(Z(Z(Z(Z(Z(Z(Z(Z(Z(Z(Z(Z({name:e.Config.name,type:e.Config.type??`default`},e.Config.parent?{parent:e.Config.parent}:{}),e.Config.behaviorIds?.length?{behaviorIds:em([],e.Config.behaviorIds,!0)}:{}),e.Config.visualPhysics?{visualPhysics:Z({},e.Config.visualPhysics)}:{}),e.Config.sprite?{sprite:e.Config.sprite}:{}),e.Config.spriteScale!==void 0&&e.Config.spriteScale!==1?{spriteScale:e.Config.spriteScale}:{}),{pos:{x:e.Config.pos?.x??0,y:e.Config.pos?.y??0},size:{width:e.Config.size?.width??10,height:e.Config.size?.height??10,scale:e.Config.size?.scale??1}}),e.Config.rotation!==void 0&&e.Config.rotation!==0?{rotation:e.Config.rotation}:{}),e.Config.flipX?{flipX:!0}:{}),e.Config.flipY?{flipY:!0}:{}),e.Config.alpha!==void 0&&e.Config.alpha!==1?{alpha:e.Config.alpha}:{}),{zIndex:e.Config.zIndex??0}),e.Config.gridPlacement?{gridPlacement:Z({},e.Config.gridPlacement)}:{}),{state:Z({},e.State)})})})},e.migrate=function(e,t){t===void 0&&(t={});for(var n=Z(Z({},o0),t),r=Z({},e),i=typeof r.version==`number`?r.version:0;i<2;){var a=n[i];if(!a)throw Error(`No scene migration found for version ${i}.`);r=a(r),i=typeof r.version==`number`?r.version:i+1}if(i>2)throw Error(`Unsupported scene schema version ${i}.`);return r},e.deserialize=function(t,n,r,i){i===void 0&&(i={});for(var a=e.migrate(t,i),o=new a0(n,{id:a.id,depthSort:a.depthSort,metadata:a.metadata}),s=0,c=a.elements;s<c.length;s++){var l=c[s],u=Z(Z(Z(Z(Z({name:l.name,type:l.type,parent:l.parent,sprite:l.sprite,spriteScale:l.spriteScale,pos:l.gridPlacement&&o.Map?o.Map.groundAnchor(l.gridPlacement.col,l.gridPlacement.row):{x:l.pos.x,y:l.pos.y},gridPlacement:l.gridPlacement?Z({},l.gridPlacement):void 0,size:{width:l.size.width,height:l.size.height,scale:l.size.scale}},l.rotation===void 0?{}:{rotation:l.rotation}),l.flipX===void 0?{}:{flipX:l.flipX}),l.flipY===void 0?{}:{flipY:l.flipY}),l.alpha===void 0?{}:{alpha:l.alpha}),{zIndex:l.zIndex}),d=r.create(l.type,n,u,l.state??{});o.Elements.add(d)}return o},e}(),c0=function(){function e(e){this._layers=new Map,this._dirtyChunks=new Set,this._chunkCache=new Map,this._config={columns:e.columns,rows:e.rows,tileWidth:e.tileWidth,tileHeight:e.tileHeight,orientation:e.orientation??`orthogonal`,chunkSize:Math.max(1,e.chunkSize??16),tilePalette:Z({},e.tilePalette??{}),origin:{x:e.origin?.x??0,y:e.origin?.y??0}}}return Object.defineProperty(e.prototype,"Config",{get:function(){return this._config},enumerable:!1,configurable:!0}),e.prototype.addLayer=function(e){if(this._layers.has(e.name))throw Error(`Tile layer '${e.name}' already exists.`);var t=this._config.columns*this._config.rows;if(e.data.length!==t)throw Error(`Tile layer '${e.name}' expected ${t} cells, got ${e.data.length}.`);this._layers.set(e.name,Z(Z({visible:!0,alpha:1},e),{data:em([],e.data,!0)})),this.invalidateAllChunks()},e.prototype.setTile=function(e,t,n,r){var i=this._layers.get(e);if(!i)throw Error(`Tile layer '${e}' does not exist.`);if(t<0||t>=this._config.columns||n<0||n>=this._config.rows)throw RangeError(`Tile coordinate (${t}, ${n}) is out of bounds.`);i.data[n*this._config.columns+t]=r;var a=Math.floor(t/this._config.chunkSize),o=Math.floor(n/this._config.chunkSize);this._dirtyChunks.add(`${e}:${a}:${o}`)},e.prototype.getTile=function(e,t,n){var r=this._layers.get(e);if(!r)throw Error(`Tile layer '${e}' does not exist.`);return t<0||t>=this._config.columns||n<0||n>=this._config.rows?null:r.data[n*this._config.columns+t]??null},e.prototype.tileToWorld=function(e,t){if(this._config.orientation===`isometric`){var n=dg(e,t,0,{tileWidth:this._config.tileWidth,tileHeight:this._config.tileHeight});return{x:n.x+this._config.origin.x,y:n.y+this._config.origin.y}}return{x:this._config.origin.x+e*this._config.tileWidth,y:this._config.origin.y+t*this._config.tileHeight}},e.prototype.worldToTile=function(e,t){if(this._config.orientation===`isometric`){var n=function(e,t,n){n===void 0&&(n={tileWidth:64,tileHeight:32});var r=n.tileWidth/2,i=n.tileHeight/2;return{x:(e/r+t/i)/2,y:(t/i-e/r)/2}}(e-this._config.origin.x,t-this._config.origin.y,{tileWidth:this._config.tileWidth,tileHeight:this._config.tileHeight});return{x:Math.floor(n.x),y:Math.floor(n.y)}}return{x:Math.floor((e-this._config.origin.x)/this._config.tileWidth),y:Math.floor((t-this._config.origin.y)/this._config.tileHeight)}},e.prototype.invalidateAllChunks=function(){this._chunkCache.clear(),this._dirtyChunks.clear()},e.prototype.draw=function(e,t,n){for(var r=e.Canvas2DContext,i=Array.from(this._layers.values()),a=0;a<i.length;a+=1){var o=i[a];if(o.visible!==!1){var s=r.globalAlpha;r.globalAlpha=o.alpha??1,!e.NativeSurface&&this._config.orientation===`orthogonal`&&typeof document<`u`?this.drawOrthogonalChunked(r,o,t,n):this.drawDirect(r,o,t,n),r.globalAlpha=s}}},e.prototype.drawTileToContext=function(e,t,n,r,i){if(t===null||t===0||t===``)return!0;var a=this._config.tilePalette[String(t)]??String(t);if(i.hasSprite(a)){var o=i.getSprite(a),s=i.getSource(o.source);if(s){var c=o.spriteCoordinates,l=c.x,u=c.y,d=c.width,f=c.height,p=o.scale??1;return e.drawImage(s,l,u,d,f,n+o.renderOffset.x,r+o.renderOffset.y,d*p,f*p),!0}return!1}var m=i.getSource(a);return m?(e.drawImage(m,n,r,this._config.tileWidth,this._config.tileHeight),!0):!1},e.prototype.drawDirect=function(e,t,n,r){for(var i=0;i<this._config.rows;i+=1)for(var a=0;a<this._config.columns;a+=1){var o=t.data[i*this._config.columns+a];if(o!==null&&o!==0&&o!==``){var s=this.tileToWorld(a,i),c=this._config.orientation===`isometric`?s.x-this._config.tileWidth/2:s.x;(!r||r.isVisible({x:c,y:s.y,width:this._config.tileWidth,height:this._config.tileHeight}))&&this.drawTileToContext(e,o,c,s.y,n)}}},e.prototype.drawOrthogonalChunked=function(e,t,n,r){for(var i=this._config.chunkSize,a=Math.ceil(this._config.columns/i),o=Math.ceil(this._config.rows/i),s=i*this._config.tileWidth,c=i*this._config.tileHeight,l=0;l<o;l+=1)for(var u=0;u<a;u+=1){var d=this._config.origin.x+u*s,f=this._config.origin.y+l*c;if(!r||r.isVisible({x:d,y:f,width:s,height:c})){var p=`${t.name}:${u}:${l}`,m=this._chunkCache.get(p);if(!m||this._dirtyChunks.has(p)){m??=document.createElement(`canvas`),m.width=s,m.height=c;var h=m.getContext(`2d`),g=!0;if(h){h.clearRect(0,0,s,c);for(var _=u*i,v=l*i,y=Math.min(this._config.columns,_+i),b=Math.min(this._config.rows,v+i),x=v;x<b;x+=1)for(var S=_;S<y;S+=1){var C=t.data[x*this._config.columns+S];this.drawTileToContext(h,C,(S-_)*this._config.tileWidth,(x-v)*this._config.tileHeight,n)||(g=!1)}}g&&(this._chunkCache.set(p,m),this._dirtyChunks.delete(p))}e.drawImage(m,d,f)}}},e.prototype.isWalkable=function(e,t,n,r){r===void 0&&(r=[1]);var i=this.getTile(e,t,n);return i===null||i===0||i===``||!r.includes(i)},e.fromTiled=function(t,n){n===void 0&&(n={});var r=Number(t.width??0),i=Number(t.height??0),a=Number(t.tilewidth??32),o=Number(t.tileheight??32);if(r<=0||i<=0||a<=0||o<=0)throw Error(`Invalid Tiled JSON: positive width, height, tilewidth, and tileheight are required.`);for(var s=new e({columns:r,rows:i,tileWidth:a,tileHeight:o,orientation:t.orientation===`isometric`?`isometric`:`orthogonal`,tilePalette:n}),c=Array.isArray(t.layers)?t.layers:[],l=0;l<c.length;l+=1){var u=c[l];u?.type===`tilelayer`&&Array.isArray(u.data)&&s.addLayer({name:String(u.name??`layer_${l}`),data:u.data.map(function(e){return typeof e==`number`?e:0}),visible:u.visible!==!1,alpha:typeof u.opacity==`number`?u.opacity:1})}return s},e.fromLDtk=function(t,n){n===void 0&&(n={});for(var r=em([],Array.isArray(t.layerInstances)?t.layerInstances:[],!0).reverse(),i=r.find(function(e){return e?.__cWid>0&&e?.__cHei>0&&e?.__gridSize>0}),a=Number(i?.__gridSize??16),o=Number(i?.__cWid??Math.max(1,Math.floor(Number(t.pxWid??a)/a))),s=Number(i?.__cHei??Math.max(1,Math.floor(Number(t.pxHei??a)/a))),c=new e({columns:o,rows:s,tileWidth:a,tileHeight:a,orientation:`orthogonal`,tilePalette:n}),l=0;l<r.length;l+=1){var u=r[l];if(u){var d=Number(u.__cWid??o),f=Number(u.__cHei??s),p=Number(u.__gridSize??a),m=Array(o*s).fill(0);if(Array.isArray(u.gridTiles)&&u.gridTiles.length>0)for(var h=0;h<u.gridTiles.length;h+=1){var g=u.gridTiles[h];if(Array.isArray(g?.px)){var _=Math.floor(g.px[0]/p),v=Math.floor(g.px[1]/p);_>=0&&_<o&&v>=0&&v<s&&(m[v*o+_]=typeof g.t==`number`?g.t+1:1)}}else if(Array.isArray(u.intGridCsv)&&u.intGridCsv.length>0)for(var y=0;y<Math.min(s,f);y+=1)for(var b=0;b<Math.min(o,d);b+=1)m[y*o+b]=Number(u.intGridCsv[y*d+b]??0);else continue;c.addLayer({name:String(u.__identifier??`layer_${l}`),data:m,visible:u.visible!==!1,alpha:typeof u.opacity==`number`?u.opacity:1})}}return c},e}();(function(){function e(e){if(this.definitions=new Map,![1,2].includes(e.schemaVersion)||!Number.isInteger(e.columns)||e.columns<=0||!Number.isInteger(e.rows)||e.rows<=0||!Number.isFinite(e.origin?.x)||!Number.isFinite(e.origin?.y))throw Error(`Invalid managed map '${e.id}'.`);e.schemaVersion===2&&f1(e),this.Id=e.id,this.elevated=e.schemaVersion===2?Z(Z({},e),{elevationSteps:em([],e.elevationSteps,!0)}):null,this.layers=e.layers.map(function(e){return Z(Z({},e),{data:em([],e.data,!0)})});for(var t=Object.create(null),n=0,r=e.palette;n<r.length;n++){var i=r[n];if(this.definitions.has(i.id))throw Error(`Map '${e.id}' has duplicate tile '${i.id}'.`);this.definitions.set(i.id,Z({},i)),t[i.id]=i.sprite}this.TileMap=new c0({columns:e.columns,rows:e.rows,tileWidth:e.tileWidth,tileHeight:e.tileHeight,orientation:e.orientation,origin:e.origin,tilePalette:t});for(var a=0,o=this.layers;a<o.length;a++){var s=o[a];this.TileMap.addLayer({name:s.id,data:s.data,visible:s.visible,alpha:s.alpha})}}return e.prototype.tileToWorld=function(e,t){return this.elevated?m1(this.elevated,e,t):this.TileMap.tileToWorld(e,t)},e.prototype.worldToTile=function(e,t){var n=this.elevated?_1(this.elevated,e,t):null;return n?{x:n.col,y:n.row}:this.TileMap.worldToTile(e,t)},e.prototype.pickTopCell=function(e,t){return this.elevated?_1(this.elevated,e,t):null},e.prototype.pickSurface=function(e,t){return this.elevated?e0(this.elevated,e,t):null},e.prototype.groundAnchor=function(e,t){if(this.elevated)return h1(this.elevated,e,t);var n=this.TileMap.tileToWorld(e,t);return{x:n.x+(this.TileMap.Config.orientation===`orthogonal`?this.TileMap.Config.tileWidth/2:0),y:n.y+this.TileMap.Config.tileHeight/2}},Object.defineProperty(e.prototype,"IsElevated",{get:function(){return this.elevated!==null},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Columns",{get:function(){return this.TileMap.Config.columns},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"Rows",{get:function(){return this.TileMap.Config.rows},enumerable:!1,configurable:!0}),e.prototype.getTile=function(e,t,n){var r=this.TileMap.getTile(e,t,n);return typeof r==`string`?r:null},e.prototype.isWalkable=function(e,t){var n=this;return!Number.isInteger(e)||!Number.isInteger(t)||e<0||t<0||e>=this.TileMap.Config.columns||t>=this.TileMap.Config.rows?!1:!this.layers.some(function(r){return r.collisionEnabled&&n.definitions.get(n.getTile(r.id,e,t)??``)?.solid===!0})},e.prototype.draw=function(e,t,n){if(!this.elevated)this.TileMap.draw(e,t,n);else{for(var r=0;r<this.Rows;r++)for(var i=0;i<this.Columns;i++)this.drawGroundCell(i,r,e,t);this.drawForeground(e,t)}},e.prototype.drawGroundCell=function(e,t,n,r){if(this.elevated){var i=m1(this.elevated,e,t),a=n.Canvas2DContext,o=this.elevated,s=o.tileWidth,c=o.tileHeight,l=o.orientation,u=i.x-(l===`isometric`?s/2:0);this.drawFaces(e,t,n,r);for(var d=0,f=this.layers;d<f.length;d++){var p=f[d];if(p.visible&&p.pass!==`foreground`){var m=this.definitions.get(p.data[t*this.Columns+e]??``);if(m){var h=a.globalAlpha;a.globalAlpha*=p.alpha,this.drawSprite(m.sprite,u,i.y,s,c,a,r),a.globalAlpha=h}}}}},e.prototype.drawForeground=function(e,t){if(this.elevated)for(var n=e.Canvas2DContext,r=0,i=this.layers;r<i.length;r++){var a=i[r];if(a.visible&&a.pass===`foreground`){var o=n.globalAlpha;n.globalAlpha*=a.alpha;for(var s=0;s<this.Rows;s++)for(var c=0;c<this.Columns;c++){var l=this.definitions.get(a.data[s*this.Columns+c]??``);if(l){var u=m1(this.elevated,c,s);this.drawSprite(l.sprite,u.x-(this.elevated.orientation===`isometric`?this.elevated.tileWidth/2:0),u.y,this.elevated.tileWidth,this.elevated.tileHeight,n,t)}}n.globalAlpha=o}}},e.prototype.drawFaces=function(e,t,n,r){var i=this.elevated;if(i&&i.orientation===`isometric`&&i.cliffFaceFrames)for(var a=m1(i,e,t),o=i.elevationSteps[t*i.columns+e],s=n.Canvas2DContext,c=0,l=[[`west`,e-1,t],[`east`,e,t+1]];c<l.length;c++){var u=l[c],d=u[0],f=u[1],p=u[2],m=i.cliffFaceFrames[d];if(m){var h=(o-(f<0||p>=i.rows?0:i.elevationSteps[p*i.columns+f]))*i.elevationStepPixels;if(!(h<=0)){var g=d===`west`?a.x-i.tileWidth/2:a.x,_=d===`west`?a.y+i.tileHeight/2:a.y+i.tileHeight,v=d===`west`?a.y+i.tileHeight:a.y+i.tileHeight/2;s.save(),s.beginPath(),s.moveTo(g,_),s.lineTo(g+i.tileWidth/2,v),s.lineTo(g+i.tileWidth/2,v+h),s.lineTo(g,_+h),s.closePath(),s.clip(),this.drawSprite(m,g,Math.min(_,v),i.tileWidth/2,i.tileHeight/2+h,s,r),s.restore()}}}},e.prototype.drawSprite=function(e,t,n,r,i,a,o){if(o.hasSprite(e)){var s=o.getSprite(e),c=o.getSource(s.source);if(!c)return;var l=s.spriteCoordinates,u=l.x,d=l.y,f=l.width,p=l.height;a.drawImage(c,u,d,f,p,t+s.renderOffset.x,n+s.renderOffset.y,f*(s.scale??1),p*(s.scale??1))}else{var m=o.getSource(e);m&&a.drawImage(m,t,n,r,i)}},e.prototype.dispose=function(){this.TileMap.invalidateAllChunks()},e})();var l0=/^[a-z][a-z0-9-]*$/,u0=/^[a-z][a-z0-9.-]*$/,d0=new Set([`panel`,`label`,`button`,`progress`,`slider`,`checkbox`,`text-input`,`scroll`,`dialog`]),f0=new Set([`button`,`slider`,`checkbox`,`text-input`,`scroll`,`dialog`]);function p0(e){var t=e;if(!t||t.schemaVersion!==1||!l0.test(t.id)||!Array.isArray(t.nodes)||!t.nodes.length)throw Error(`Managed UI layout requires schema v1, a lowercase ID and at least one node.`);if(t.referenceSize!==void 0&&(!t.referenceSize||![t.referenceSize.width,t.referenceSize.height].every(Number.isFinite)||t.referenceSize.width<=0||t.referenceSize.height<=0))throw Error(`ui:${t.id}: invalid referenceSize`);if(t.modal!==void 0&&typeof t.modal!=`boolean`)throw Error(`ui:${t.id}: invalid modal flag`);for(var n=new Set,r=0,i=t.nodes;r<i.length;r++){var a=i[r],o=`ui:${t.id}:${String(a?.id)}`;if(!a||!l0.test(a.id)||n.has(a.id)||!d0.has(a.type))throw Error(`${o}: invalid or duplicate widget ID/type`);n.add(a.id);var s=a.bounds;if(!s||![s.x,s.y,s.width,s.height].every(Number.isFinite)||s.width<=0||s.height<=0)throw Error(`${o}: invalid bounds`);if(a.anchors!==void 0){var c=a.anchors;if(!t.referenceSize||!c||typeof c!=`object`||Array.isArray(c)||Object.keys(c).some(function(e){return![`horizontal`,`vertical`].includes(e)})||c.horizontal!==void 0&&![`left`,`center`,`right`,`stretch`].includes(c.horizontal)||c.vertical!==void 0&&![`top`,`center`,`bottom`,`stretch`].includes(c.vertical))throw Error(`${o}: invalid anchors or missing referenceSize`)}if(a.zIndex!==void 0&&!Number.isFinite(a.zIndex))throw Error(`${o}: invalid zIndex`);if(a.focusOrder!==void 0&&(!f0.has(a.type)||!Number.isSafeInteger(a.focusOrder)||a.focusOrder<0))throw Error(`${o}: focusOrder requires an interactive widget and a nonnegative integer`);if(a.visible!==void 0&&typeof a.visible!=`boolean`)throw Error(`${o}: invalid visible flag`);if(a.enabled!==void 0&&typeof a.enabled!=`boolean`)throw Error(`${o}: invalid enabled flag`);if(a.ariaLabel!==void 0&&typeof a.ariaLabel!=`string`)throw Error(`${o}: invalid accessibility label`);if(a.text!==void 0&&typeof a.text!=`string`)throw Error(`${o}: invalid text`);if(a.variableBinding!==void 0&&(a.type!==`label`||typeof a.variableBinding!=`string`||!/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(a.variableBinding)||a.text===void 0))throw Error(`${o}: variableBinding needs a label text prefix and behavior.variable ID`);if(a.textKey!==void 0&&(typeof a.textKey!=`string`||!u0.test(a.textKey)))throw Error(`${o}: invalid localization key`);if(a.text!==void 0&&a.textKey!==void 0)throw Error(`${o}: use text or textKey, not both`);if(a.fontId!==void 0&&(typeof a.fontId!=`string`||!l0.test(a.fontId)||![`label`,`button`,`dialog`].includes(a.type)))throw Error(`${o}: invalid font ID`);if(a.color!==void 0&&(typeof a.color!=`string`||!/^#[0-9a-fA-F]{6}$/.test(a.color)||![`panel`,`progress`].includes(a.type)))throw Error(`${o}: invalid color`);if([`button`,`slider`,`checkbox`,`text-input`].includes(a.type)&&(typeof a.command!=`string`||!l0.test(a.command)))throw Error(`${o}: interactive widget requires a command ID`);if(![`button`,`slider`,`checkbox`,`text-input`,`dialog`].includes(a.type)&&a.command!==void 0)throw Error(`${o}: command is not supported on ${a.type}`);if(a.type===`dialog`&&a.command!==void 0&&(typeof a.command!=`string`||!l0.test(a.command)))throw Error(`${o}: invalid dialog advance command`);if([`label`,`button`,`dialog`].includes(a.type)&&a.text===void 0&&a.textKey===void 0)throw Error(`${o}: text or textKey is required`);if(a.type===`slider`&&(a.min!==void 0&&!Number.isFinite(a.min)||a.max!==void 0&&!Number.isFinite(a.max)||a.step!==void 0&&(!Number.isFinite(a.step)||a.step<0)||a.value!==void 0&&(typeof a.value!=`number`||!Number.isFinite(a.value))||(a.min??0)>=(a.max??1)))throw Error(`${o}: invalid slider range`);if(a.type===`progress`&&a.value!==void 0&&(typeof a.value!=`number`||!Number.isFinite(a.value)||a.value<0||a.value>1))throw Error(`${o}: progress value must be 0..1`);if(a.type===`checkbox`&&a.checked!==void 0&&typeof a.checked!=`boolean`)throw Error(`${o}: invalid checked flag`);if(a.type===`text-input`&&(a.value!==void 0&&typeof a.value!=`string`||a.placeholder!==void 0&&typeof a.placeholder!=`string`||a.maxLength!==void 0&&(!Number.isInteger(a.maxLength)||a.maxLength<1||a.maxLength>1024)))throw Error(`${o}: invalid text input`);if(a.type===`scroll`&&(!Array.isArray(a.children)||a.children.length===0||a.children.some(function(e){return typeof e!=`string`||!l0.test(e)})||!Number.isFinite(a.contentHeight)||a.contentHeight<s.height))throw Error(`${o}: scroll needs child IDs and contentHeight at least its height`);if(a.type!==`scroll`&&(a.children!==void 0||a.contentHeight!==void 0))throw Error(`${o}: scroll fields require a scroll widget`);if(a.type===`dialog`&&(a.speaker!==void 0&&typeof a.speaker!=`string`||a.charsPerSecond!==void 0&&(!Number.isFinite(a.charsPerSecond)||a.charsPerSecond<=0)||!Array.isArray(a.choices)||a.choices.length>6||a.choices.some(function(e){return!e||typeof e.label!=`string`||!e.label.trim()||typeof e.command!=`string`||!l0.test(e.command)})||!a.choices.length&&!a.command))throw Error(`${o}: dialog needs valid choices or an advance command`);if(a.type!==`dialog`&&(a.speaker!==void 0||a.charsPerSecond!==void 0||a.choices!==void 0))throw Error(`${o}: dialog fields require a dialog widget`);if(a.nineSlice!==void 0&&(a.type!==`panel`||!a.nineSlice||typeof a.nineSlice.frame!=`string`||!/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(a.nineSlice.frame)||!Number.isSafeInteger(a.nineSlice.border)||a.nineSlice.border<1))throw Error(`${o}: invalid nine-slice frame or border`)}for(var l=new Set,u=0,d=t.nodes;u<d.length;u++){var a=d[u];if(a.type===`scroll`)for(var f=function(e){var n=t.nodes.find(function(t){return t.id===e});if(!n||n.type===`scroll`||e===a.id||l.has(e))throw Error(`ui:${t.id}:${a.id}: invalid or multiply owned scroll child ${e}`);l.add(e)},p=0,m=a.children;p<m.length;p++)f(m[p])}return t}function m0(e,t){if(!t||![t.width,t.height].every(Number.isFinite)||t.width<=0||t.height<=0)throw Error(`ui:${e.id}: invalid target viewport`);for(var n=new Map,r=0,i=e.nodes;r<i.length;r++){var a=i[r],o=Z({},a.bounds);if(a.anchors){var s=t.width-e.referenceSize.width,c=t.height-e.referenceSize.height,l=a.anchors.horizontal??`left`,u=a.anchors.vertical??`top`;if(l===`center`&&(o.x+=s/2),l===`right`&&(o.x+=s),l===`stretch`&&(o.width+=s),u===`center`&&(o.y+=c/2),u===`bottom`&&(o.y+=c),u===`stretch`&&(o.height+=c),![o.x,o.y,o.width,o.height].every(Number.isFinite)||o.width<=0||o.height<=0)throw Error(`ui:${e.id}:${a.id}: anchors resolve to invalid or nonpositive bounds`)}n.set(a.id,o)}return n}function h0(e,t,n){var r=p0(t),i=m0(r,{width:e.Viewport.Config.width??360,height:e.Viewport.Config.height??270});if(!n||!n.commands||typeof n.commands!=`object`)throw Error(`ui:${r.id}: command bindings are required`);for(var a=new Map,o=0,s=r.nodes;o<s.length;o++){var c=s[o],l=`ui:${r.id}:${c.id}`,u=`${r.id}/${c.id}`;if(e.UI.has(u))throw Error(`${l}: widget ID already registered`);if(c.command&&typeof n.commands[c.command]!=`function`)throw Error(`${l}: missing command ${c.command}`);for(var d=0,f=c.choices??[];d<f.length;d++){var p=f[d];if(typeof n.commands[p.command]!=`function`)throw Error(`${l}: missing choice command ${p.command}`)}if(c.textKey&&typeof n.resolveText!=`function`)throw Error(`${l}: missing text resolver for ${c.textKey}`);if(c.fontId&&!e.Fonts.has(c.fontId))throw Error(`${l}: unknown font ${c.fontId}`);if(c.nineSlice){if(!e.Sprites.hasSprite(c.nineSlice.frame))throw Error(`${l}: unknown nine-slice frame ${c.nineSlice.frame}`);var m=e.Sprites.getSprite(c.nineSlice.frame).spriteCoordinates;if(c.nineSlice.border*2>=Math.min(m.width,m.height))throw Error(`${l}: nine-slice border exceeds frame center`)}}for(var h=function(e){return e.textKey?n.resolveText(e.textKey):e.text??``},g=function(t){var o={id:`${r.id}/${t.id}`,bounds:i.get(t.id),zIndex:t.zIndex,focusOrder:t.focusOrder,visible:t.visible,enabled:t.enabled,ariaLabel:t.ariaLabel},s=function(e){return n.commands[t.command](e,t.id)},c=t.fontId?e.Fonts.get(t.fontId):void 0,l=void 0;switch(t.type){case`panel`:if(!t.nineSlice)l=new rh(Z(Z({},o),{consumePointer:!1,backgroundColor:t.color}));else{var u=t.nineSlice;l=new(function(t){hp(n,t);function n(){return t!==null&&t.apply(this,arguments)||this}return n.prototype.draw=function(n){if(this.visible){var r=e.Sprites.getSprite(u.frame),i=e.Sprites.getSource(r.source);i?lh(n.Canvas2DContext,{image:i,border:u.border,source:r.spriteCoordinates},this.bounds):t.prototype.draw.call(this,n)}},n}(rh))(Z(Z({},o),{consumePointer:!1,backgroundColor:t.color}))}break;case`label`:l=new ih(Z(Z({},o),{text:h(t),font:c}));break;case`button`:l=new ah(Z(Z({},o),{label:h(t),font:c,onClick:function(){return s(void 0)}}));break;case`progress`:l=new oh(Z(Z({},o),{value:t.value,fillColor:t.color}));break;case`slider`:l=new uh(Z(Z({},o),{min:t.min,max:t.max,step:t.step,value:t.value,onChange:s}));break;case`checkbox`:l=new dh(Z(Z({},o),{label:h(t),checked:t.checked,onChange:s}));break;case`text-input`:l=new fh(Z(Z({},o),{value:t.value,placeholder:t.placeholder,maxLength:t.maxLength,onChange:s}));break;case`scroll`:l=new ph(Z(Z({},o),{consumePointer:!0,contentHeight:t.contentHeight}));break;case`dialog`:var d=new mh(Z(Z({},o),{charsPerSecond:t.charsPerSecond,font:c,onAdvance:t.command?function(){return s(void 0)}:void 0}));d.show(h(t),t.speaker??``,t.choices.map(function(e){return{label:e.label,onSelect:function(){return n.commands[e.command](void 0,t.id)}}})),l=d}a.set(t.id,l)},_=0,v=r.nodes;_<v.length;_++){var c=v[_];g(c)}for(var y=new Set(r.nodes.filter(function(e){return e.type===`scroll`}).flatMap(function(e){return e.children??[]})),b=function(e){if(e.type===`scroll`){for(var t=a.get(e.id),n=e.children.map(function(e){return a.get(e)}),r=0,i=n;r<i.length;r++){var o=i[r];t.addChild(o)}var s=null,c=0,l=!1,u,d=function(e,r){return n.slice().reverse().find(function(n){return n.visible&&n.enabled&&n.containsPoint(e,r+t.ScrollY)})??null};t.onPointerDown=function(e,n){var r;c=n,l=!1,s=d(e,n),(r=s?.onPointerDown)==null||r.call(s,e,n+t.ScrollY)},t.onPointerMove=function(e,n){var r,i;t.isPressed?(Math.abs(n-c)>2&&(l=!0),l&&t.scrollBy(c-n),c=n):(i=(r=d(e,n))?.onPointerMove)==null||i.call(r,e,n+t.ScrollY)},t.onPointerUp=function(e,n){var r,i,a=d(e,n);!l&&a&&a===s&&((r=a.onPointerUp)==null||r.call(a,e,n+t.ScrollY),(i=a.onClick)==null||i.call(a)),s=null,l=!1},t.onKeyDown=function(e){var r;if(e===`PageDown`||e===`PageUp`)return t.scrollBy((e===`PageDown`?1:-1)*t.bounds.height*.8),!0;var i=n.filter(function(e){return e.consumePointer&&e.enabled&&e.visible}),a=u?i.indexOf(u):-1;if((e===`ArrowDown`||e===`ArrowUp`)&&i.length){var o=u=i[(e===`ArrowDown`?a+1:a<=0?i.length-1:a-1)%i.length];return o.bounds.y<t.bounds.y+t.ScrollY&&t.scrollTo(o.bounds.y-t.bounds.y),o.bounds.y+o.bounds.height>t.bounds.y+t.ScrollY+t.bounds.height&&t.scrollTo(o.bounds.y+o.bounds.height-t.bounds.y-t.bounds.height),!0}if((e===`Enter`||e===` `)&&a>=0){var o=i[a];return o.onKeyDown?.call(o,e)||(r=o.onClick)==null||r.call(o),!0}return!1}}},x=0,S=r.nodes;x<S.length;x++){var c=S[x];b(c)}var C=[];try{for(var w=0,T=Array.from(a);w<T.length;w++){var E=T[w],u=E[0],D=E[1];y.has(u)||(e.UI.add(D),C.push(D.id))}}catch(t){for(var O=0,k=C.reverse();O<k.length;O++){var u=k[O];e.UI.remove(u)}throw t}var A=r.modal?e.UI.pushModal(C.map(function(t){return e.UI.get(t)})):void 0,j;try{n.accessibilityHost&&(j=rg(e,r,{nodes:a},n.accessibilityHost,n.liveLabels))}catch(t){A?.();for(var M=0,N=C.reverse();M<N.length;M++){var u=N[M];e.UI.remove(u)}throw t}var P=!1,ee=function(e){var t=m0(r,e);return function(){for(var e=0,n=Array.from(a);e<n.length;e++){var r=n[e],i=r[0],o=r[1];o.bounds=t.get(i)}for(var s=0,c=Array.from(a.values());s<c.length;s++){var o=c[s];o instanceof ph&&o.scrollTo(o.ScrollY)}j?.sync()}},F=e.Viewport.onResize(ee);return{nodes:a,reflow:function(e){if(P)throw Error(`ui:${r.id}: cannot reflow a disposed layout`);ee(e)()},update:function(e){for(var t=0,n=Array.from(a.values());t<n.length;t++){var r=n[t];r instanceof mh&&r.update(e)}j?.sync()},dispose:function(){if(!P){P=!0,F(),A?.(),j?.dispose();for(var t=0,n=Array.from(a);t<n.length;t++){var r=n[t],i=r[0],o=r[1];!y.has(i)&&e.UI.has(o.id)&&e.UI.get(o.id)===o&&e.UI.remove(o.id)}}}}}var g0=/^[a-z][a-z0-9-]*$/,_0=128,ev=512;function Q(e){throw Error(`Visual behavior: ${e}`)}function tv(e){return typeof e==`string`?`string`:typeof e==`boolean`?`boolean`:typeof e==`number`&&Number.isFinite(e)?`number`:null}function $(e,t){typeof e==`string`&&g0.test(e)||Q(`${t} must be a stable lowercase ID`)}function nv(e,t,n){tv(t)!==e.type&&Q(`${n} must be ${e.type}`)}function rv(e,t){t===void 0&&(t={}),e&&e.schemaVersion===1||Q(`unsupported program schema`),$(e.id,`Program ID`),Array.isArray(e.variables)&&Array.isArray(e.rules)||Q(`${e.id}: variables and rules must be arrays`);var n=new Map;if(e.requiredExtensions!==void 0){Array.isArray(e.requiredExtensions)||Q(`${e.id}: requiredExtensions must be an array`);for(var r=0,i=e.requiredExtensions;r<i.length;r++){var a=i[r];$(a?.id,`${e.id} extension ID`),(n.has(a.id)||!a.parameters||typeof a.parameters!=`object`||Array.isArray(a.parameters))&&Q(`${e.id}: invalid extension declaration ${String(a?.id)}`);for(var o=0,s=Object.entries(a.parameters);o<s.length;o++){var c=s[o],l=c[0],u=c[1];$(l,`${e.id}/${a.id} parameter ID`),[`string`,`number`,`boolean`].includes(u)||Q(`${e.id}/${a.id}: invalid parameter type ${l}`)}n.set(a.id,a.parameters);var d=t[a.id];d&&typeof d.run==`function`&&JSON.stringify(Object.entries(d.parameters??{}).sort())===JSON.stringify(Object.entries(a.parameters).sort())||Q(`${e.id}: missing or incompatible extension ${a.id}`)}}for(var f=new Map,p=0,m=e.variables;p<m.length;p++){var h=m[p];$(h?.id,`${e.id} variable ID`),f.has(h.id)&&Q(`${e.id}: duplicate variable ${h.id}`),[`string`,`number`,`boolean`].includes(h.type)&&[`scene`,`save`].includes(h.scope)||Q(`${e.id}: invalid variable ${h.id}`),nv(h,h.initial,`${e.id} variable ${h.id} initial value`),f.set(h.id,h)}var g=new Set;if(e.timelines!==void 0){Array.isArray(e.timelines)||Q(`${e.id}: timelines must be an array`);for(var _=0,v=e.timelines;_<v.length;_++){var y=v[_];$(y?.id,`${e.id} timeline ID`),(g.has(y.id)||!Number.isFinite(y.duration)||y.duration<=0||y.duration>3600||typeof y.loop!=`boolean`||!Array.isArray(y.tracks)||!Array.isArray(y.cues)||!y.tracks.length&&!y.cues.length||y.tracks.length>64||y.cues.length>128)&&Q(`${e.id}: invalid timeline ${y.id}`),g.add(y.id);for(var b=new Set,x=0,S=y.tracks;x<S.length;x++){var C=S[x];$(C?.object,`${e.id}/${y.id} track object`);var w=`${C.object}/${C.property}`;(![`x`,`y`,`alpha`,`rotation`,`scale`].includes(C.property)||b.has(w)||!Array.isArray(C.keyframes)||!C.keyframes.length||C.keyframes.length>128)&&Q(`${e.id}/${y.id}: invalid or duplicate track ${w}`),b.add(w);for(var T=-1,E=0,D=C.keyframes;E<D.length;E++){var O=D[E];(!Number.isFinite(O?.time)||!Number.isFinite(O?.value)||O.time<0||O.time>y.duration||O.time<=T||T<0&&O.time!==0||C.property===`alpha`&&(O.value<0||O.value>1)||C.property===`scale`&&O.value<=0)&&Q(`${e.id}/${y.id}: invalid keyframe for ${w}`),T=O.time}}for(var k=0,A=y.cues;k<A.length;k++){var j=A[k];(!Number.isFinite(j?.time)||j.time<0||j.time>y.duration)&&Q(`${e.id}/${y.id}: invalid cue time`),$(j.signal,`${e.id}/${y.id} cue signal`)}}}for(var M=new Set,N=new Map,P=new Set,ee=0,F=e.rules;ee<F.length;ee++){var I=F[ee];I?.event?.kind===`timer`&&($(I.event.id,`${e.id}/${I.id} timer ID`),(P.has(I.event.id)||!Number.isFinite(I.event.seconds)||I.event.seconds<=0||typeof I.event.repeat!=`boolean`||I.event.autostart!==void 0&&typeof I.event.autostart!=`boolean`)&&Q(`${e.id}/${I.id}: invalid or duplicate timer`),P.add(I.event.id))}for(var te=0,ne=e.rules;te<ne.length;te++){var I=ne[te];$(I?.id,`${e.id} rule ID`),M.has(I.id)&&Q(`${e.id}: duplicate rule ${I.id}`),M.add(I.id),I.event&&[`enter`,`exit`,`tick`,`signal`,`input`,`contact`,`timer`].includes(I.event.kind)||Q(`${e.id}/${I.id}: invalid event`),I.event.kind===`signal`&&$(I.event.id,`${e.id}/${I.id} signal ID`),I.event.kind===`input`&&($(I.event.action,`${e.id}/${I.id} input action`),[`pressed`,`just-pressed`,`just-released`].includes(I.event.phase)||Q(`${e.id}/${I.id}: invalid input phase`)),I.event.kind===`contact`&&($(I.event.left,`${e.id}/${I.id} contact left object`),$(I.event.right,`${e.id}/${I.id} contact right object`),I.event.left!==I.event.right&&[`body`,`hurt`,`hit`,`trigger`,`interaction`].includes(I.event.leftRole)&&[`body`,`hurt`,`hit`,`trigger`,`interaction`].includes(I.event.rightRole)&&[`enter`,`stay`,`exit`].includes(I.event.phase)||Q(`${e.id}/${I.id}: invalid contact event`)),Array.isArray(I.conditions)&&Array.isArray(I.actions)||Q(`${e.id}/${I.id}: conditions and actions must be arrays`);for(var re=0,L=I.conditions;re<L.length;re++){var ie=L[re],h=f.get(ie?.variable);h||Q(`${e.id}/${I.id}: unknown condition variable ${String(ie?.variable)}`),[`eq`,`ne`,`lt`,`lte`,`gt`,`gte`].includes(ie.operator)||Q(`${e.id}/${I.id}: invalid condition operator`),nv(h,ie.value,`${e.id}/${I.id} condition value`),![`eq`,`ne`].includes(ie.operator)&&h.type!==`number`&&Q(`${e.id}/${I.id}: ordered comparison requires a number`)}for(var ae=0,oe=I.actions;ae<oe.length;ae++){var R=oe[ae];if(I.event.kind===`exit`&&R?.kind===`switch-scene`&&Q(`${e.id}/${I.id}: exit cannot switch scenes`),R?.kind===`set`||R?.kind===`add`){var h=f.get(R.variable);h||Q(`${e.id}/${I.id}: unknown action variable ${String(R.variable)}`),R.kind===`set`?nv(h,R.value,`${e.id}/${I.id} set value`):h.type===`number`&&Number.isFinite(R.value)||Q(`${e.id}/${I.id}: add requires a finite numeric variable and value`)}else if(R?.kind===`emit`){if($(R.signal,`${e.id}/${I.id} emitted signal`),I.event.kind===`signal`){var se=N.get(I.event.id)??new Set;se.add(R.signal),N.set(I.event.id,se)}}else if(R?.kind===`move-object`)$(R.object,`${e.id}/${I.id} object name`),Number.isFinite(R.vx)&&Number.isFinite(R.vy)||Q(`${e.id}/${I.id}: move-object needs finite speeds`);else if(R?.kind===`move-grid-object`)$(R.object,`${e.id}/${I.id} grid object`),Number.isSafeInteger(R.dc)&&Number.isSafeInteger(R.dr)&&Math.abs(R.dc)+Math.abs(R.dr)===1||Q(`${e.id}/${I.id}: move-grid-object needs one cardinal cell`);else if(R?.kind===`interact-grid`){if($(R.actor,`${e.id}/${I.id} grid actor`),$(R.target,`${e.id}/${I.id} grid target`),$(R.signal,`${e.id}/${I.id} interaction signal`),I.event.kind===`signal`){var se=N.get(I.event.id)??new Set;se.add(R.signal),N.set(I.event.id,se)}}else if(R?.kind===`switch-scene`)$(R.scene,`${e.id}/${I.id} scene ID`);else if(R?.kind===`play-sound`)$(R.sound,`${e.id}/${I.id} sound ID`);else if(R?.kind===`set-sprite`)$(R.object,`${e.id}/${I.id} sprite object`),typeof R.frame==`string`&&/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(R.frame)||Q(`${e.id}/${I.id}: invalid managed frame ID`);else if(R?.kind===`play-animation`)$(R.object,`${e.id}/${I.id} animation object`),$(R.clip,`${e.id}/${I.id} animation clip`),R.restart!==void 0&&typeof R.restart!=`boolean`&&Q(`${e.id}/${I.id}: restart must be boolean`);else if(R?.kind===`set-velocity`)$(R.object,`${e.id}/${I.id} velocity object`),[`x`,`y`].includes(R.axis)&&Number.isFinite(R.value)||Q(`${e.id}/${I.id}: invalid set-velocity action`);else if(R?.kind===`jump-object`)$(R.object,`${e.id}/${I.id} jump object`),(!Number.isFinite(R.speed)||R.speed<=0)&&Q(`${e.id}/${I.id}: jump speed must be positive`);else if(R?.kind===`start-timer`)$(R.timer,`${e.id}/${I.id} timer`),(!P.has(R.timer)||R.restart!==void 0&&typeof R.restart!=`boolean`)&&Q(`${e.id}/${I.id}: unknown or invalid timer ${R.timer}`);else if(R?.kind===`stop-timer`)$(R.timer,`${e.id}/${I.id} timer`),P.has(R.timer)||Q(`${e.id}/${I.id}: unknown timer ${R.timer}`);else if(R?.kind===`save-state`||R?.kind===`load-state`)$(R.slot,`${e.id}/${I.id} save slot`);else if(R?.kind===`play-timeline`||R?.kind===`stop-timeline`)$(R.timeline,`${e.id}/${I.id} timeline ID`),(!g.has(R.timeline)||R.kind===`play-timeline`&&R.restart!==void 0&&typeof R.restart!=`boolean`)&&Q(`${e.id}/${I.id}: unknown or invalid timeline ${R.timeline}`);else if(R?.kind===`extension`){$(R.id,`${e.id}/${I.id} extension ID`),e.requiredExtensions!==void 0&&!n.has(R.id)&&Q(`${e.id}/${I.id}: undeclared extension ${R.id}`);var ce=t[R.id];ce&&typeof ce.run==`function`&&ce.parameters&&typeof ce.parameters==`object`||Q(`${e.id}/${I.id}: missing extension ${R.id}`);var le=Object.keys(ce.parameters).sort(),z=R.args&&typeof R.args==`object`?Object.keys(R.args).sort():[];le.join(`|`)!==z.join(`|`)&&Q(`${e.id}/${I.id}: extension ${R.id} arguments do not match its contract`);for(var ue=0,de=le;ue<de.length;ue++){var w=de[ue];tv(R.args[w])!==ce.parameters[w]&&Q(`${e.id}/${I.id}: extension ${R.id}.${w} has the wrong type`)}}else Q(`${e.id}/${I.id}: unknown action kind`)}}for(var fe=new Set,pe=new Set,me=function(t){if(pe.has(t)&&Q(`${e.id}: signal cycle involving ${t}`),!fe.has(t)){pe.add(t);for(var n=0,r=Array.from(N.get(t)??[]);n<r.length;n++)me(r[n]);pe.delete(t),fe.add(t)}},he=0,ge=Array.from(N.keys());he<ge.length;he++)me(ge[he])}(function(){function e(e,t,n){t===void 0&&(t={}),n===void 0&&(n={}),this.values=new Map,this.queue=[],this.contactState=new Map,this.timerState=new Map,this.timelineState=new Map,this.active=!1,this.disposed=!1,rv(e,t),e.rules.some(function(e){return e.event.kind===`input`})&&!n.input&&Q(`${e.id}: input rules need an input host`);for(var r=0,i=e.rules;r<i.length;r++){var a=i[r];a.event.kind===`input`&&n.input?.hasAction&&!n.input.hasAction(a.event.action)&&Q(`${e.id}/${a.id}: input action ${a.event.action} is not bound`)}for(var o=0,s=e.rules;o<s.length;o++)for(var a=s[o],c=0,l=a.actions;c<l.length;c++){var u=l[c];u.kind===`move-object`&&!n.moveObject&&Q(`${e.id}: move-object needs a scene host`),u.kind===`move-grid-object`&&!n.moveGridObject&&Q(`${e.id}: move-grid-object needs a map host`),u.kind===`interact-grid`&&!n.interactGrid&&Q(`${e.id}: interact-grid needs a map host`),u.kind===`switch-scene`&&!n.switchScene&&Q(`${e.id}: switch-scene needs a scene host`),u.kind===`play-sound`&&!n.playSound&&Q(`${e.id}: play-sound needs an audio host`),u.kind===`set-sprite`&&!n.setSprite&&Q(`${e.id}: set-sprite needs a scene host`),u.kind===`play-animation`&&!n.playAnimation&&Q(`${e.id}: play-animation needs an animation host`),u.kind===`set-velocity`&&!n.setVelocity&&Q(`${e.id}: set-velocity needs a kinematic host`),u.kind===`jump-object`&&!n.jumpObject&&Q(`${e.id}: jump-object needs a kinematic host`),u.kind===`save-state`&&!n.saveState&&Q(`${e.id}: save-state needs a persistence host`),u.kind===`load-state`&&!n.loadState&&Q(`${e.id}: load-state needs a persistence host`)}e.rules.some(function(e){return e.event.kind===`contact`})&&!n.contact&&Q(`${e.id}: contact rules need a frame-region host`),e.timelines?.length&&!n.setTimelineProperty&&Q(`${e.id}: timelines need an object property host`),this.program=structuredClone(e),this.extensions=Z({},t),this.host=n,this.definitions=new Map(this.program.variables.map(function(e){return[e.id,e]}));for(var d=0,f=this.program.variables;d<f.length;d++){var p=f[d];this.values.set(p.id,p.initial)}}return Object.defineProperty(e.prototype,"Id",{get:function(){return this.program.id},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsActive",{get:function(){return this.active},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"IsDisposed",{get:function(){return this.disposed},enumerable:!1,configurable:!0}),e.prototype.enter=function(){if(this.disposed&&Q(`${this.Id}: cannot enter a disposed runner`),!this.active){for(var e=0,t=this.program.variables;e<t.length;e++){var n=t[e];n.scope===`scene`&&this.values.set(n.id,n.initial)}this.queue.length=0,this.contactState.clear(),this.timerState.clear(),this.timelineState.clear();for(var r=0,i=this.program.rules;r<i.length;r++){var a=i[r];a.event.kind===`timer`&&this.timerState.set(a.event.id,{remaining:a.event.seconds,active:a.event.autostart!==!1})}this.active=!0,this.queue.push({event:{kind:`enter`},deltaSeconds:0})}},e.prototype.leave=function(){var e=this,t;if(this.active)try{for(var n={kind:`exit`},r=0,i=this.program.rules;r<i.length;r++){var a=i[r];if(a.event.kind===`exit`&&a.conditions.every(function(t){return e.check(t)})){(t=this.onTrace)==null||t.call(this,a.id,n);for(var o=0,s=a.actions;o<s.length;o++){var c=s[o];this.run(c,0)}}}}finally{this.clearActive()}else this.clearActive()},e.prototype.clearActive=function(){this.active=!1,this.queue.length=0,this.contactState.clear(),this.timerState.clear();for(var e=0,t=Array.from(this.timelineState.values());e<t.length;e++)t[e].stop();this.timelineState.clear()},e.prototype.dispose=function(){this.leave(),this.disposed=!0,this.onTrace=void 0},e.prototype.get=function(e){return this.definitions.has(e)||Q(`${this.Id}: unknown variable ${e}`),this.values.get(e)},e.prototype.set=function(e,t){var n=this.definitions.get(e);n||Q(`${this.Id}: unknown variable ${e}`),nv(n,t,`${this.Id} variable ${e}`),this.values.set(e,t)},e.prototype.emit=function(e){$(e,`${this.Id} signal ID`),this.active&&(this.queue.length>=_0&&(this.clearActive(),Q(`${this.Id}: signal queue budget exceeded`)),this.queue.push({event:{kind:`signal`,id:e},deltaSeconds:0}))},e.prototype.captureContacts=function(){if(this.active&&!this.disposed){for(var e=new Map,t=0,n=this.program.rules;t<n.length;t++){var r=n[t];if(r.event.kind===`contact`){var i=r.event,a=[i.left,i.right,i.leftRole,i.rightRole].join(`|`);e.has(a)||e.set(a,{event:i,touching:this.host.contact(i.left,i.right,i.leftRole,i.rightRole)})}}for(var o=function(e,t){var n=s.contactState.get(e)??!1,r=t.touching?n?`stay`:`enter`:n?`exit`:null;if(s.contactState.set(e,t.touching),!r)return`continue`;var i=Z(Z({},t.event),{phase:r});if(!s.program.rules.some(function(e){return e.event.kind===`contact`&&e.event.left===i.left&&e.event.right===i.right&&e.event.leftRole===i.leftRole&&e.event.rightRole===i.rightRole&&e.event.phase===r}))return`continue`;s.queue.length>=_0&&(s.clearActive(),Q(`${s.Id}: contact queue budget exceeded`)),s.queue.push({event:i,deltaSeconds:0})},s=this,c=0,l=Array.from(e.entries());c<l.length;c++){var u=l[c],a=u[0];o(a,u[1])}}},e.prototype.tick=function(e){var t=this,n;if(this.active&&!this.disposed){(!Number.isFinite(e)||e<0)&&Q(`${this.Id}: invalid fixed delta`);for(var r=this.queue.splice(0),i=function(t){if(t.event.kind===`input`){var n=t.event,i=n.action,o=n.phase,s=a.host.input;(o===`pressed`?s.isActionPressed(i):o===`just-pressed`?s.isActionJustPressed(i):s.isActionJustReleased(i))&&!r.some(function(e){return e.event.kind===`input`&&e.event.action===i&&e.event.phase===o})&&r.push({event:t.event,deltaSeconds:e})}},a=this,o=0,s=this.program.rules;o<s.length;o++){var c=s[o];i(c)}for(var l=0,u=this.program.rules;l<u.length;l++){var c=u[l];if(c.event.kind===`timer`){var d=this.timerState.get(c.event.id);if(!d.active||(d.remaining-=e,d.remaining>0))continue;r.push({event:c.event,deltaSeconds:e}),c.event.repeat?d.remaining=c.event.seconds- -d.remaining%c.event.seconds:d.active=!1}}r.push({event:{kind:`tick`},deltaSeconds:e});var f=0,p=0;try{for(var m=0,h=Array.from(this.timelineState.values());m<h.length;m++)h[m].update(e);for(var g=0,_=r;g<_.length;g++){var v=_[g];if(!this.active)break;++f>_0&&Q(`${this.Id}: event budget exceeded`);for(var y=0,b=this.program.rules;y<b.length;y++){var c=b[y];if(!this.active)break;if(!(c.event.kind!==v.event.kind||c.event.kind===`signal`&&c.event.id!==v.event.id||c.event.kind===`input`&&(c.event.action!==v.event.action||c.event.phase!==v.event.phase)||c.event.kind===`timer`&&c.event.id!==v.event.id||c.event.kind===`contact`&&(c.event.left!==v.event.left||c.event.right!==v.event.right||c.event.leftRole!==v.event.leftRole||c.event.rightRole!==v.event.rightRole||c.event.phase!==v.event.phase))&&c.conditions.every(function(e){return t.check(e)})){(n=this.onTrace)==null||n.call(this,c.id,v.event);for(var x=0,S=c.actions;x<S.length;x++){var C=S[x];if(!this.active)break;++p>ev&&Q(`${this.Id}: action budget exceeded at ${c.id}`);try{this.run(C,v.deltaSeconds)}catch(e){throw Error(`${this.Id}/${c.id}: ${e instanceof Error?e.message:String(e)}`)}}}}}}catch(e){throw this.clearActive(),e}}},e.prototype.snapshot=function(){for(var e={},t=0,n=this.program.variables;t<n.length;t++){var r=n[t];r.scope===`save`&&(e[r.id]=this.get(r.id))}return{schemaVersion:1,programId:this.Id,variables:e}},e.prototype.restore=function(e){e?.schemaVersion===1&&e.programId===this.Id&&e.variables&&typeof e.variables==`object`||Q(`${this.Id}: incompatible saved state`);var t=this.program.variables.filter(function(e){return e.scope===`save`});Object.keys(e.variables).sort().join(`|`)!==t.map(function(e){return e.id}).sort().join(`|`)&&Q(`${this.Id}: saved variable set changed`);for(var n=0,r=t;n<r.length;n++){var i=r[n];nv(i,e.variables[i.id],`${this.Id} saved ${i.id}`)}for(var a=0,o=t;a<o.length;a++){var i=o[a];this.values.set(i.id,e.variables[i.id])}},e.prototype.check=function(e){var t=this.get(e.variable),n=e.value;switch(e.operator){case`eq`:return t===n;case`ne`:return t!==n;case`lt`:return t<n;case`lte`:return t<=n;case`gt`:return t>n;case`gte`:return t>=n}},e.prototype.getTimeline=function(e){var t=this,n=this.timelineState.get(e);if(n)return n;for(var r=this.program.timelines.find(function(t){return t.id===e}),i=new t1(r.duration,r.loop),a=function(e){var n={};Object.defineProperty(n,"value",{set:function(n){return t.host.setTimelineProperty(e.object,e.property,n)}}),i.addTrack({target:n,property:`value`,keyframes:e.keyframes})},o=0,s=r.tracks;o<s.length;o++)a(s[o]);for(var c=function(e){i.addCue(e.time,function(){return t.emit(e.signal)})},l=0,u=r.cues;l<u.length;l++)c(u[l]);return this.timelineState.set(e,i),i},e.prototype.run=function(e,t){var n=this;if(e.kind===`set`)this.set(e.variable,e.value);else if(e.kind===`add`)this.set(e.variable,this.get(e.variable)+e.value);else if(e.kind===`emit`)this.emit(e.signal);else if(e.kind===`move-object`)this.host.moveObject(e.object,e.vx*t,e.vy*t);else if(e.kind===`move-grid-object`)this.host.moveGridObject(e.object,e.dc,e.dr);else if(e.kind===`interact-grid`)this.host.interactGrid(e.actor,e.target)&&this.emit(e.signal);else if(e.kind===`switch-scene`)this.host.switchScene(e.scene);else if(e.kind===`play-sound`)this.host.playSound(e.sound);else if(e.kind===`set-sprite`)this.host.setSprite(e.object,e.frame);else if(e.kind===`play-animation`)this.host.playAnimation(e.object,e.clip,e.restart??!1,e.direction);else if(e.kind===`set-velocity`)this.host.setVelocity(e.object,e.axis,e.value);else if(e.kind===`jump-object`)this.host.jumpObject(e.object,e.speed);else if(e.kind===`start-timer`){var r=this.timerState.get(e.timer);(!r.active||e.restart)&&(r.remaining=this.program.rules.find(function(t){return t.event.kind===`timer`&&t.event.id===e.timer}).event.seconds,r.active=!0)}else if(e.kind===`stop-timer`)this.timerState.get(e.timer).active=!1;else if(e.kind===`play-timeline`)this.getTimeline(e.timeline).play(e.restart??!0);else if(e.kind===`stop-timeline`)this.getTimeline(e.timeline).stop();else if(e.kind===`save-state`)this.host.saveState(e.slot,this.snapshot());else if(e.kind===`load-state`){var i=this.host.loadState(e.slot,this.Id);i||Q(`${this.Id}: no saved state in slot ${e.slot}`),this.restore(i)}else this.extensions[e.id].run({deltaSeconds:t,get:function(e){return n.get(e)},set:function(e,t){return n.set(e,t)},emit:function(e){return n.emit(e)}},Object.freeze(Z({},e.args)))},e})(),function(e){hp(t,e);function t(t,n,r,i,a){var o=e.call(this,t,{id:n})||this;return o.game=r,o.layout=i,o.behaviorIds=a,o.mountedUi=null,o}return t.prototype.activateVisualBehaviors=function(){var t=this;if(!this.mountedUi){e.prototype.activateVisualBehaviors.call(this);try{for(var n={},r=function(e){e.command&&(n[e.command]=function(){for(var n,r=0,i=t.behaviorIds;r<i.length;r++){var a=i[r];(n=t.getVisualBehavior(a))==null||n.emit(e.command)}})},i=0,a=this.layout.nodes;i<a.length;i++){var o=a[i];r(o)}for(var s=0,c=this.layout.nodes;s<c.length;s++)for(var o=c[s],l=function(e){n[e.command]=function(){for(var n,r=0,i=t.behaviorIds;r<i.length;r++){var a=i[r];(n=t.getVisualBehavior(a))==null||n.emit(e.command)}}},u=0,d=o.choices??[];u<d.length;u++)l(d[u]);this.mountedUi=h0(this.game,this.layout,{commands:n,accessibilityHost:this.game.Config.accessibilityHost})}catch(t){throw e.prototype.deactivateVisualBehaviors.call(this),t}}},t.prototype.deactivateVisualBehaviors=function(){var t;(t=this.mountedUi)==null||t.dispose(),this.mountedUi=null,e.prototype.deactivateVisualBehaviors.call(this)},t.prototype.onUpdate=function(t,n){var r;e.prototype.onUpdate.call(this,t,n),(r=this.mountedUi)==null||r.update(n)},t.prototype.onDraw=function(t,n){e.prototype.onDraw.call(this,t,n),this.refreshVisualLabels(),t.UI.draw(t.Viewport)},t.prototype.refreshVisualLabels=function(){for(var e=0,t=this.layout.nodes;e<t.length;e++){var n=t[e];if(n.variableBinding){var r=n.variableBinding.split(`.`),i=r[0],a=r[1],o=this.getVisualBehavior(i),s=this.mountedUi?.nodes.get(n.id);if(!o||!(s instanceof ih))throw Error(`Visual UI ${this.Id}/${n.id}: unavailable binding ${n.variableBinding}`);s.text=(n.text??``)+String(o.get(a))}}},t}(a0);function iv(){return{version:`0.8.31`,images:{logo:new URL(new URL(`logo-Nvghn4I7.png`,import.meta.url).href,``+import.meta.url).href,performer:new URL(new URL(`performer-C8j7w3-X.png`,import.meta.url).href,``+import.meta.url).href,lionOnly:new URL(new URL(`lion_only-CxmgE84Y.png`,import.meta.url).href,``+import.meta.url).href,walker:new URL(new URL(`walker-qcX-372Q.png`,import.meta.url).href,``+import.meta.url).href,trapeze:new URL(new URL(`trapeze-Bt7og9lY.png`,import.meta.url).href,``+import.meta.url).href,monkey:new URL(new URL(`monkey-B5iBumEV.png`,import.meta.url).href,``+import.meta.url).href,monkeyPink:new URL(new URL(`monkey_pink-DpbWWhQM.png`,import.meta.url).href,``+import.meta.url).href,obstacles:new URL(new URL(`obstacles-D9d46Et_.png`,import.meta.url).href,``+import.meta.url).href,pedestal:new URL(new URL(`pedestal-B6Ltr5Th.png`,import.meta.url).href,``+import.meta.url).href,hoop:new URL(new URL(`hoop-CZbiR8lg.png`,import.meta.url).href,``+import.meta.url).href,hoopSmall:new URL(new URL(`hoop_small-CJYNWiWU.png`,import.meta.url).href,``+import.meta.url).href,bag:new URL(new URL(`bag-CpOY4bJ_.png`,import.meta.url).href,``+import.meta.url).href,spring:new URL(new URL(`spring-CJdBst3z.png`,import.meta.url).href,``+import.meta.url).href,crowd:new URL(new URL(`crowd-CFsCyReb.png`,import.meta.url).href,``+import.meta.url).href,ball:new URL(new URL(`ball-CqgbrvyE.png`,import.meta.url).href,``+import.meta.url).href,horse:new URL(new URL(`horse-DM72r4Zh.png`,import.meta.url).href,``+import.meta.url).href,horseOnly:new URL(new URL(`horse_only-B0wg4oGG.png`,import.meta.url).href,``+import.meta.url).href,wave:new URL(new URL(`wave-BBp1-t56.png`,import.meta.url).href,``+import.meta.url).href},sounds:{bgm:new URL(new URL(`bgm-DxvFyPjm.wav`,import.meta.url).href,``+import.meta.url).href,bgm_stage2:new URL(new URL(`bgm_stage2-DysH7GcR.wav`,import.meta.url).href,``+import.meta.url).href,bgm_stage5:new URL(new URL(`bgm_stage5-0MHmYSsN.wav`,import.meta.url).href,``+import.meta.url).href,jump:new URL(new URL(`jump-6Xi4trVG.wav`,import.meta.url).href,``+import.meta.url).href,score:new URL(new URL(`score-HzEGHTA_.wav`,import.meta.url).href,``+import.meta.url).href,hurt:new URL(new URL(`hurt-BPSdxLxP.wav`,import.meta.url).href,``+import.meta.url).href,clear:new URL(new URL(`clear-BWUMHnfJ.wav`,import.meta.url).href,``+import.meta.url).href,gameover:new URL(new URL(`gameover-C_AOHLKl.wav`,import.meta.url).href,``+import.meta.url).href}}}var av=3160,ov={schemaVersion:1,id:`logo-managed`,image:{width:896,height:252},renderScale:1,frames:[{id:`full`,rect:{x:0,y:0,width:896,height:252},pivot:{x:0,y:0},regions:[]}]},sv={schemaVersion:1,id:`managed-title`,referenceSize:{width:256,height:240},nodes:[{id:`start`,type:`button`,bounds:{x:28,y:201,width:200,height:18},text:`START / RESTART`,command:`start-run`}]},cv=class extends a0{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`title`}),this.game=t?e:null,this.blink=0,this.top10=[],this.starting=!1,this.startButton=new ah({id:`circus-start`,bounds:sv.nodes[0].bounds,label:sv.nodes[0].text,font:{family:`monospace`,size:`10px`,weight:`bold`},ariaLabel:`Start Circus game`,onClick:()=>this.startRun()})}startRun(){this.starting||(this.starting=!0,this.game.restartRun())}onEnter(e){e&&(this.game=e),this.game.Sounds.stopMusic(),this.blink=0,this.starting=!1,this.game.UI.add(this.startButton),this.top10=this.game.getTop10(),this.top10[0]&&this.top10[0].score>this.game.store.get(`hiScore`,0)&&this.game.store.set(`hiScore`,this.top10[0].score)}onExit(){this.game.UI.remove(this.startButton.id)}onUpdate(e,t){this.blink+=t;let n=this.game.Input;(n.isActionJustPressed(`jump`)||n.isActionJustPressed(`confirm`)||n.isActionJustPressed(`menu`))&&this.startRun()}onDraw(){let e=this.game.Viewport,t=e.Canvas2DContext;e.clear();let n=(e,n,{size:r=`9px`,weight:i=`normal`,color:a=`#f8fafc`}={})=>{t.save(),t.font=`${i} ${r} monospace`,t.textAlign=`center`,t.textBaseline=`top`,t.fillStyle=a,t.fillText(e,128,n),t.restore()},r=ov.frames[0],i=this.game.Sprites.getSource(`logo`);if(i){let e=r.rect;t.drawImage(i,e.x,e.y,e.width,e.height,16,4,224,63)}else e.drawRect(18,12,220,30,`#7f1d1d`,`#fbbf24`,2),n(`CIRCUS CHARLIE`,19,{size:`14px`,weight:`bold`,color:`#fde047`});if(n(`TOP 10 HIGH SCORES`,71,{size:`9px`,weight:`bold`,color:`#38bdf8`}),e.drawRect(18,82,220,118,`#020617`,`#334155`,1),this.top10.length===0)n(`NO SCORES RECORDED YET`,136,{size:`9px`,color:`#94a3b8`});else for(let e=0;e<this.top10.length;e++){let t=this.top10[e],r=String(e+1).padStart(2,` `),i=t.name.padEnd(10,` `),a=String(Math.floor(t.score)).padStart(6,`0`),o=e===0?`#fde047`:e<3?`#f472b6`:`#f8fafc`;n(`${r}. ${i} ${a}`,87+e*11,{size:`9px`,weight:`bold`,color:o})}n(`ORIGINAL GAME BY KONAMI`,220,{size:`8px`,weight:`bold`,color:`#fde047`}),n(`MAVERICK ENGINE SHOWCASE`,230,{size:`8px`,color:`#94a3b8`}),this.game.UI.draw(e)}},lv={schemaVersion:1,id:`managed-stage-select`,referenceSize:{width:256,height:240},nodes:[{id:`heading`,type:`label`,bounds:{x:24,y:44,width:208,height:14},text:`SELECT STAGE`},{id:`stage-1`,type:`button`,bounds:{x:24,y:74,width:208,height:22},text:`STAGE 1: LION & HOOPS`,command:`start-stage-1`},{id:`stage-2`,type:`button`,bounds:{x:24,y:102,width:208,height:22},text:`STAGE 2: TIGHTROPE`,command:`start-stage-2`},{id:`stage-3`,type:`button`,bounds:{x:24,y:130,width:208,height:22},text:`STAGE 3: ROLLING BALL`,command:`start-stage-3`},{id:`stage-4`,type:`button`,bounds:{x:24,y:158,width:208,height:22},text:`STAGE 4: VAULTING HORSE`,command:`start-stage-4`},{id:`stage-5`,type:`button`,bounds:{x:24,y:186,width:208,height:22},text:`STAGE 5: TRAPEZE`,command:`start-stage-5`}]},uv=e=>{let t=lv.nodes.find(t=>t.id===e);if(!t)throw Error(`Missing managed stage-select node: ${e}`);return t},dv=[1,2,3,4,5].map(e=>{let t=uv(`stage-${e}`);return{num:e,title:t.text,bounds:t.bounds}}),fv=class extends a0{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`stage-select`}),this.game=t?e:null,this.entering=!1,this.selectedIndex=0,this.stageButtons=dv.map((e,t)=>new ah({id:`circus-stage-${e.num}`,bounds:e.bounds,label:e.title,font:{family:`monospace`,size:`9px`,weight:`bold`},colors:{normal:`#0f172a`,hover:`#2563eb`,pressed:`#1d4ed8`,disabled:`#1e293b`,border:`#475569`,text:`#cbd5e1`,disabledText:`#64748b`},ariaLabel:`Select ${e.title}`,onClick:()=>{this.chooseStage(e.num)}})),this.stageButtons.forEach((e,t)=>{e.onPointerEnter=()=>{e.enabled&&this.game&&(this.selectedIndex=t,this.game.UI.setFocus(e))}})}async chooseStage(e){if(this.entering||!this.game||this.game.isStageCompleted(e))return!1;this.entering=!0;try{let t=await this.game.startStage(e,!1);return t||(this.entering=!1),!!t}catch{return this.entering=!1,!1}}syncButtonStyles(){for(let e of this.stageButtons){if(!e.enabled){e.isFocused=!1,e.isHovered=!1,e.isPressed=!1,e.colors.border=`#475569`;continue}let t=e.isFocused||e.isHovered;e.colors.normal=t?`#1d4ed8`:`#0f172a`,e.colors.border=t?`#fbbf24`:`#475569`,e.colors.text=t?`#fde047`:`#cbd5e1`}}refreshButtons(){let e=-1;for(let t=0;t<dv.length;t++){let n=dv[t],r=this.stageButtons[t],i=this.game.isStageCompleted(n.num);r.enabled=!i,r.label=i?`${n.title} [DONE]`:n.title,i&&(r.isFocused=!1,r.isHovered=!1,r.isPressed=!1),!i&&e===-1&&(e=t)}e===-1?this.game.UI.setFocus(null):(this.game.isStageCompleted(dv[this.selectedIndex].num)&&(this.selectedIndex=e),this.game.UI.setFocus(this.stageButtons[this.selectedIndex])),this.syncButtonStyles()}moveFocus(e){let t=this.stageButtons.length;for(let n=1;n<=t;n++){let r=(this.selectedIndex+e*n+t)%t;if(this.stageButtons[r].enabled)return this.selectedIndex=r,this.game.UI.setFocus(this.stageButtons[r]),!0}return!1}handleKeyDown(e){return e===`ArrowUp`||e===`w`||e===`W`||e===`ArrowLeft`||e===`a`||e===`A`?this.moveFocus(-1):e===`ArrowDown`||e===`s`||e===`S`||e===`ArrowRight`||e===`d`||e===`D`?this.moveFocus(1):!1}onEnter(e){e&&(this.game=e),this.entering=!1,this.game.Sounds.stopMusic(),this.game.resetControls(),this.stickDirection=0,this.selectedIndex=0;for(let e of this.stageButtons)this.game.UI.add(e);this.refreshButtons();let t=dv.filter(e=>!this.game.isStageCompleted(e.num)).length;this.game.onStatus?.(`Select a stage (${t} of 5 remaining) — D-pad or stick, A / Cross to play. Keyboard arrows + Enter or click.`)}onUpdate(){if(this.entering)return;let e=this.game.Input,t=e.getGamepadAxis(0,0,.5),n=e.getGamepadAxis(1,0,.5),r=Math.sign(Math.abs(n)>=Math.abs(t)?n:t),i=r===this.stickDirection?0:r;this.stickDirection=r,e.isActionJustPressed(`previous`)?this.moveFocus(-1):e.isActionJustPressed(`next`)?this.moveFocus(1):i&&this.moveFocus(i),(e.isActionJustPressed(`confirm`)||e.isActionJustPressed(`menu`))&&this.chooseStage(dv[this.selectedIndex].num)}onExit(){for(let e of this.stageButtons)e.isFocused=!1,e.isHovered=!1,e.isPressed=!1,this.game.UI.remove(e.id)}onDraw(){this.syncButtonStyles();let e=this.game.Viewport,t=e.Canvas2DContext;e.clear(),this.game.drawHud(),t.save(),t.textAlign=`center`,t.textBaseline=`top`,t.font=`bold 12px monospace`,t.fillStyle=`#fde047`;let n=uv(`heading`);t.fillText(n.text,128,n.bounds.y),t.font=`9px monospace`,t.fillStyle=`#94a3b8`;let r=dv.filter(e=>this.game.isStageCompleted(e.num)).length;t.fillText(`COMPLETED: ${r} / 5`,128,59),t.restore(),this.game.UI.draw(e),t.save(),t.textAlign=`center`,t.textBaseline=`top`,t.font=`8px monospace`,t.fillStyle=`#cbd5e1`,t.fillText(`ARROWS / CLICK TO CHOOSE · ENTER / SPACE TO PLAY`,128,222),t.fillText(`D-PAD UP/DOWN OR STICK + A / CROSS`,128,231),t.restore()}},pv=class extends __{constructor(e,t,n,r,i){let a=e&&typeof e==`object`&&`Logger`in e?e.Logger:e;super(a,{name:`charlie`,pos:{x:t,y:n}}),this.body=new th({gravityY:i}),this.Config.collisions.Active=!0,this.Config.collisions.addBox(new pm(this,{xOffset:0,yOffset:0,width:24,height:r,color:`#0f0`})),this.onFloor=!0,this.timer=0,this.hurtHandled=!1,this.clearedOnce=!1}get vx(){return this.body.vx}set vx(e){this.body.vx=e}get vy(){return this.body.vy}set vy(e){this.body.vy=e}get x(){return this.Config.pos.x}set x(e){this.Config.pos.x=e}get y(){return this.Config.pos.y}set y(e){this.Config.pos.y=e}onUpdate(e,t){this.updateFlash(t)}onDraw(e){e.Viewport.drawElement(this)}},mv=class extends __{constructor(e,t,n,r,i,a=!1){super(e,{name:t,pos:{x:0,y:n}}),this.Config.collisions.Active=!0,this.Config.collisions.addBox(new pm(this,{xOffset:0,yOffset:0,width:r,height:i,oneWay:a,color:`#0f0`}))}onUpdate(){}onDraw(){}},hv=class extends a0{constructor(e,{id:t,stageNum:n,bgmKey:r,title:i,grassY:a=172,groundY:o=204,playerH:s=24}){let c=e&&typeof e==`object`&&`Logger`in e;super(c?e.Logger:e,{id:t}),this.game=c?e:null,this.stageNum=n,this.bgmKey=r,this.stageTitle=i,this.grassY=a,this.groundY=o,this.playerH=s,this.cam=new dm({viewportWidth:256,viewportHeight:240,bounds:{x:0,y:0,width:av+160,height:240},x:128,y:120}),this.crowdAnim=new e1,this.crowdAnim.addClip({id:`cheer`,frames:[`crowd_0`,`crowd_1`],fps:2}),this.paused=!1,this.crowdAnim.play(`cheer`),this.crowdLayer=new c1({tileWidth:128,tileHeight:48,scrollFactorX:.45,scrollFactorY:0,repeatX:!0,repeatY:!1,onDrawTile:(e,t,n,r,i)=>{let a=this.game.Sprites.getSource(`crowd`);if(!a)return;let o=this.game.Sprites.getSprite(this.crowdAnim.CurrentFrame).spriteCoordinates;e.drawImage(a,o.x,o.y,o.width,o.height,t,n,r,i)}}),this.obsPool=new o1({initialSize:18,maxSize:24,create:()=>({x:0,y:0,w:32,vx:0,vy:0,kind:`hoop`,scored:!1,hasBag:!1,bagCollected:!1,variant:`blue`,jumpCd:0})}),this.anim=new e1,this.setupAnimations(this.anim),this.physics=new eh,this.floor=[new mv(this.Logger,`floor`,o,av+512,32,!0)],this.player=new pv(e,40,o-s,s,560),this.Elements.add(this.player),this.flameClock=0,this.spawnTimer=.8,this.spawnCount=0,this.fsm=new a1(this.player).addState(`run`,{onEnter:()=>this.anim.play(`run`),onUpdate:(e,t)=>this.handleRunUpdate(e,t)}).addState(`jump`,{onEnter:()=>this.anim.play(`jump`),onUpdate:(e,t)=>this.handleJumpUpdate(e,t)}).addState(`hurt`,{onEnter:(e,t)=>{this.anim.play(`hurt`),t.hurtHandled=!1,t.timer=2.9,this.onHurtEnter(t),this.game.Sounds.stopMusic(),this.game.Sounds.play(`hurt`,{bus:`sfx`,volume:.8}).catch(()=>{}),this.game.Sounds.play(`gameover`,{bus:`sfx`,volume:.75}).catch(()=>{})},onUpdate:(e,t)=>{if(this.onHurtUpdate(e,t),!t.hurtHandled&&(t.timer-=e,t.timer<=0)){if(t.hurtHandled=!0,this.game.store.increment(`lives`,-1)<=0)this.game.Scenes.switchTo(`gameover`,this.game,{type:`fade`,duration:.4});else{t.x=Math.max(40,t.x-40),t.vy=0,t.onFloor=!0,this.onRespawn(t);let e=[];this.obsPool.forEachActive(n=>{n!==this.getProtectedObstacle()&&n.x>=t.x-48&&n.x<=t.x+140&&e.push(n)}),e.forEach(e=>this.obsPool.release(e)),this.spawnTimer=1.6,this.game.resetControls(),this.game.Sounds.playMusic(this.bgmKey,{volume:.45}).catch(()=>{}),this.fsm.setState(`run`)}}}}).addState(`clear`,{onEnter:(e,t)=>{t.clearedOnce=!1,this.onClearEnter(t),t.x=av,t.y=this.groundY-46,t.vx=0,t.vy=0,t.timer=2,this.obsPool.releaseAll(),this.game.Sounds.stopMusic(),this.game.Sounds.play(`clear`,{bus:`sfx`,volume:.85}).catch(()=>{}),this.game.onStatus?.(`STAGE ${this.stageNum} CLEAR! Tallying bonus...`)},onUpdate:(e,t)=>{t.timer-=e,this.onClearUpdate(e,t);let n=this.game.store.get(`bonus`,0);if(n>0){let t=Math.min(n,Math.ceil(3500*e));this.game.store.set(`bonus`,n-t),this.game.addScore(t)}if(t.timer<=0&&!t.clearedOnce){t.clearedOnce=!0;let e=this.game.store.get(`bonus`,0);e>0&&!this.game.isStageCompleted(this.stageNum)&&(this.game.store.set(`bonus`,0),this.game.addScore(e)),this.game.completeStage(this.stageNum)&&(this.game.areAllStagesCompleted()?this.game.Scenes.switchTo(`gameover`,this.game,{type:`iris`,duration:.5}):this.game.Scenes.switchTo(`stage-select`,this.game,{type:`fade`,duration:.35}))}}})}onEnter(e){e&&(this.game=e),this.crowdAnim.play(`cheer`,!0),this.game.store.set(`stage`,this.stageNum),this.player.x=40,this.player.y=this.groundY-this.playerH,this.player.vx=0,this.player.vy=0,this.player.onFloor=!0,this.cam.x=128,this.spawnTimer=.8,this.spawnCount=0,this.obsPool.releaseAll(),this.onStageEnter(this.player),this.fsm.setState(`run`,!0),this.game.onStatus?.(this.stageTitle)}onUpdate(e,t){if(!this.game.Scenes.IsTransitioning&&this.game.Input.isActionJustPressed(`restart`))this.game.restartRun();else if(this.game.Input.isActionJustPressed(`menu`)&&(this.paused=!this.paused),!this.paused&&(super.onUpdate(e,t),this.flameClock+=t,this.crowdAnim.update(t),this.onStageTick(t),this.anim.update(t),this.fsm.update(t),this.cam.x=Math.max(128,Math.min(av+160-128,this.player.x+68)),this.fsm.Current===`run`||this.fsm.Current===`jump`)){let e=Math.max(0,this.game.store.get(`bonus`,0)-t*60);this.game.store.set(`bonus`,e),this.onActiveUpdate(t);let{px1:n,py1:r,px2:i,py2:a}=this.getPlayerHitbox(this.player),o=[];this.obsPool.forEachActive(e=>{e!==this.getProtectedObstacle()&&(e.x+=e.vx*t),e.x<this.cam.x-128-40?o.push(e):this.onObstacleUpdate(e,t,n,r,i,a)}),o.forEach(e=>this.obsPool.release(e))}}movement(){let e=this.game.Input,t=e.getGamepadAxis(0,0,.25);return{left:e.isActionPressed(`left`)||t<0,right:e.isActionPressed(`right`)||t>0}}jumpPressed(){return this.game.Input.isActionJustPressed(`jump`)||this.game.Input.isActionJustPressed(`confirm`)}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();t.vx=r?95:n?-75:0,t.x=Math.max(16,Math.min(av+80,t.x+t.vx*e)),this.jumpPressed()&&t.onFloor&&(t.vy=-255,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}advanceJump(e,t,n=[]){let r=t.body.step(t,n,e,this.physics);return t.x=Math.max(16,Math.min(av+16,t.x)),r}handleJumpUpdate(e,t){let n=this.advanceJump(e,t,this.floor),r=t.y+this.getFootHeight();t.vy>=0&&t.x+22>3160&&t.x+4<3192&&r>=this.groundY-26&&r<=this.groundY-12?(t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`)):n.onFloor&&(t.onFloor=!0,this.fsm.setState(`run`))}onDraw(){this.game.Viewport.clear();let e=this.game.Viewport.Canvas2DContext,t=e.createLinearGradient(0,38,0,this.grassY-32);t.addColorStop(0,`#020617`),t.addColorStop(.65,`#0f172a`),t.addColorStop(1,`#1e1b4b`),e.fillStyle=t,e.fillRect(0,38,256,this.grassY-70),e.save(),e.fillStyle=`rgba(253, 224, 71, 0.04)`,e.beginPath(),e.moveTo(48,38),e.lineTo(14,this.grassY-32),e.lineTo(86,this.grassY-32),e.closePath(),e.fill(),e.beginPath(),e.moveTo(208,38),e.lineTo(170,this.grassY-32),e.lineTo(242,this.grassY-32),e.closePath(),e.fill(),e.restore(),e.save(),e.beginPath(),e.rect(0,this.grassY-48,256,48),e.clip(),e.translate(0,this.grassY-48),this.crowdLayer.draw(this.game.Viewport,this.cam,this.game.Sprites),this.fsm.Current===`clear`&&Math.floor(this.flameClock*10)%2==0&&(e.fillStyle=`rgba(255, 224, 102, 0.28)`,e.fillRect(0,0,256,48)),e.restore();let n=e.createLinearGradient(0,this.grassY,0,240);n.addColorStop(0,`#16a34a`),n.addColorStop(.45,`#15803d`),n.addColorStop(1,`#14532d`),e.fillStyle=n,e.fillRect(0,this.grassY,256,240-this.grassY),e.fillStyle=`#4ade80`,e.fillRect(0,this.grassY,256,1),[this.grassY+12,this.grassY+24,this.grassY+38,this.grassY+54].forEach(e=>{e<240&&this.game.Viewport.drawRect(0,e,256,1.5,`rgba(5, 46, 22, 0.55)`)}),this.game.Viewport.beginCamera(this.cam),this.onDrawStageWorld(e);for(let t=0;t<=20;t++){let n=40+(av-40)*t/20,r=(20-t)*10;e.save(),e.fillStyle=`#0f172a`,e.strokeStyle=`#f59e0b`,e.lineWidth=1.25,e.beginPath(),e.roundRect(n-14,214,28,13,3),e.fill(),e.stroke(),e.font=`bold 8px monospace`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#f8fafc`,e.fillText(`${r}M`,n,220.5),e.restore()}let r=this.game.Sprites.getSource(`pedestal`);if(r&&e.drawImage(r,0,22,r.width,r.height-22,av,this.groundY-24,32,24),this.obsPool.forEachActive(t=>this.onDrawObstacle(e,t)),this.onDrawBeforePlayer(e),this.fsm.Current===`clear`){this.onClearDraw(e);let t=this.game.Sprites.getSource(`wave`),n=Math.floor(this.flameClock*6)%2;t&&this.drawFrame(e,t,n*24,0,24,24,av+4,this.groundY-46,24,24)}else(this.fsm.Current!==`hurt`||Math.floor(this.flameClock*16)%2!=0)&&this.onDrawPlayer(e,this.player);this.onDrawForeground(e),this.game.Viewport.endCamera(),this.game.drawHud(),this.paused&&(this.game.Viewport.drawRect(24,92,208,56,`#020617`,`#fbbf24`,2),e.save(),e.textAlign=`center`,e.fillStyle=`#fde047`,e.font=`bold 12px monospace`,e.fillText(`PAUSED`,128,108),e.fillStyle=`#f8fafc`,e.font=`9px monospace`,e.fillText(`MENU / OPTIONS / P TO RESUME`,128,124),e.fillText(`VIEW / CREATE FOR NEW RUN`,128,138),e.restore())}drawFrame(e,t,n,r,i,a,o,s,c,l){e.drawImage(t,n*4,r*4,i*4,a*4,o,s,c,l)}setupAnimations(){}onStageEnter(){}onStageTick(){}onActiveUpdate(){}onObstacleUpdate(){}onHurtEnter(){}onHurtUpdate(){}onRespawn(e){e.y=this.groundY-this.playerH}onClearEnter(){}onClearUpdate(){}onClearDraw(){}onDrawStageWorld(){}onDrawObstacle(){}onDrawBeforePlayer(){}onDrawPlayer(){}onDrawForeground(){}getProtectedObstacle(){return null}getFootHeight(){return this.playerH}getPlayerHitbox(e){return{px1:e.x+5,py1:e.y+4,px2:e.x+21,py2:e.y+this.playerH-2}}},gv={version:1,id:`stage1`,depthSort:!1,elements:[{name:`pot-1`,type:`managed-stage-hazard`,pos:{x:310,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-2`,type:`managed-stage-hazard`,pos:{x:620,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-3`,type:`managed-stage-hazard`,pos:{x:930,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-4`,type:`managed-stage-hazard`,pos:{x:1240,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-5`,type:`managed-stage-hazard`,pos:{x:1550,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-6`,type:`managed-stage-hazard`,pos:{x:1860,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-7`,type:`managed-stage-hazard`,pos:{x:2170,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-8`,type:`managed-stage-hazard`,pos:{x:2480,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-9`,type:`managed-stage-hazard`,pos:{x:2790,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-10`,type:`managed-stage-hazard`,pos:{x:3020,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}}]},_v=class extends hv{constructor(e){super(e,{id:`stage1`,stageNum:1,bgmKey:`bgm`,title:`Stage 1: Lion & Fire Hoops — Jump through the center of the rings!`,grassY:172,groundY:204,playerH:32}),this.lionClearX=40}setupAnimations(e){e.addClip({id:`idle`,frames:[`perf_0`],fps:1,loop:!0}),e.addClip({id:`run`,frames:[`perf_0`,`perf_1`],fps:8,loop:!0}),e.addClip({id:`jump`,frames:[`perf_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`perf_3`],fps:1,loop:!1})}getPlayerHitbox(e){return{px1:e.x+5,py1:e.y+4,px2:e.x+27,py2:e.y+30}}onStageEnter(){gv.elements.filter(e=>e.type===`managed-stage-hazard`&&e.state.kind===`pot`).forEach(({pos:e})=>{let t=this.obsPool.acquire();t&&(t.x=e.x,t.y=e.y,t.vx=0,t.kind=`pot`,t.scored=!1)})}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();t.vx=r?95:n?-75:0;let i=Math.max(16,Math.min(3240,t.x+t.vx*e));this.anim.play(i===t.x?`idle`:`run`),t.x=i,this.jumpPressed()&&t.onFloor&&(t.vy=-250,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=2.2;let e=this.obsPool.acquire();if(e){this.spawnCount+=1;let t=this.spawnCount%3==0;e.x=this.cam.x+128+24,e.y=this.groundY-94,e.vx=t?-62:-46,e.kind=`hoop`,e.hasBag=t,e.bagCollected=!1,e.scored=!1}}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind===`hoop`){let t=e.x+9,o=e.x+15,s=e.hasBag?e.y+48:e.y+66,c=e.hasBag?e.y+56:e.y+76;if(i>t&&n<o){let t=r<e.y+8&&a>e.y,n=a>s+2&&r<c;if(t||n)this.fsm.setState(`hurt`);else if(!e.scored&&r>=e.y+4&&a<=s+4){e.scored=!0;let t=e.hasBag&&!e.bagCollected?600:100;e.hasBag&&(e.bagCollected=!0),this.game.addScore(t),this.game.Sounds.playSpatial(`score`,{x:e.x,y:0},{x:this.player.x,y:0},{maxDistance:300}).catch(()=>{})}}}else e.kind===`pot`&&(i>e.x+6&&n<e.x+18&&a>e.y+12?this.fsm.setState(`hurt`):!e.scored&&n>e.x+20&&(e.scored=!0,this.game.addScore(50)))}onClearEnter(e){this.lionClearX=e.x}onClearUpdate(e){this.lionClearX+=95*e}onClearDraw(e){let t=this.game.Sprites.getSource(`lionOnly`),n=Math.floor(this.flameClock*8)%2;t&&this.drawFrame(e,t,n*32,0,32,16,this.lionClearX,this.groundY-16,32,16)}onDrawObstacle(e,t){let n=Math.floor(this.flameClock*8)%2;if(t.kind===`hoop`){this.game.Viewport.drawLine(t.x+12,38,t.x+12,t.y-6,`#94a3b8`,1);let r=this.game.Sprites.getSource(t.hasBag?`hoopSmall`:`hoop`),i=this.game.Sprites.getSource(`bag`),a=t.hasBag?64:80;r&&this.drawFrame(e,r,n*32,0,16,a,t.x-4,t.y-8,16,a),t.hasBag&&!t.bagCollected&&i&&e.drawImage(i,t.x+4,t.y+12,16,16)}else if(t.kind===`pot`){let r=this.game.Sprites.getSource(`obstacles`);r&&this.drawFrame(e,r,n*24,0,24,48,t.x,t.y-16,24,48)}}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`perf_0`,t.onDraw(this.game)}onDrawForeground(e){let t=Math.floor(this.flameClock*8)%2;this.obsPool.forEachActive(n=>{if(n.kind===`hoop`){let r=this.game.Sprites.getSource(n.hasBag?`hoopSmall`:`hoop`),i=n.hasBag?64:80;r&&this.drawFrame(e,r,t*32+16,0,16,i,n.x+12,n.y-8,16,i)}})}},ey={version:1,id:`stage2`,depthSort:!1,elements:[{name:`monkey-spawn`,type:`managed-stage-hazard`,pos:{x:24,y:110},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`monkey-spawn`,interval:1.7,spacing:24}}]}.elements.find(e=>e.state.kind===`monkey-spawn`);if(!ey)throw Error(`Managed Stage 2 is missing its monkey spawn.`);var ty=class extends hv{constructor(e){super(e,{id:`stage2`,stageNum:2,bgmKey:`bgm_stage2`,title:`Stage 2: Tightrope — Leap over the Monkeys!`,grassY:196,groundY:132,playerH:24}),this.monkey=new mv(this.Logger,`monkey`,0,24,22),this.monkeyBody=new th({gravityY:420})}setupAnimations(e){e.addClip({id:`run`,frames:[`walk_0`,`walk_1`],fps:7,loop:!0}),e.addClip({id:`jump`,frames:[`walk_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`walk_3`],fps:1,loop:!1})}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=ey.state.interval;let e=this.obsPool.acquire();if(e){this.spawnCount+=1;let t=this.spawnCount%3;if(e.x=this.cam.x+128+ey.pos.x,e.y=ey.pos.y,e.vx=-65,e.vy=0,e.kind=`monkey`,e.variant=`blue`,e.scored=!1,e.jumpCd=.8,t===1){let t=this.obsPool.acquire();t&&(t.x=e.x+ey.state.spacing,t.y=ey.pos.y,t.vx=-65,t.vy=0,t.kind=`monkey`,t.variant=`blue`,t.scored=!1,t.jumpCd=0)}else if(t===2){let t=this.obsPool.acquire();t&&(t.x=e.x-ey.state.spacing,t.y=ey.pos.y,t.vx=-82,t.vy=-225,t.kind=`monkey`,t.variant=`pink`,t.scored=!1,t.jumpCd=1.1)}}}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind===`monkey`){if(e.variant===`pink`){e.jumpCd-=t,this.monkey.Config.pos=e,this.monkeyBody.vy=e.vy;let n=this.monkeyBody.step(this.monkey,this.floor,t,this.physics);if(e.vy=this.monkeyBody.vy,n.onFloor){let t=!1;this.obsPool.forEachActive(n=>{n!==e&&n.kind===`monkey`&&n.variant===`blue`&&n.x<e.x&&e.x-n.x<34&&(t=!0)}),(t||e.jumpCd<=0)&&(e.vy=-225,e.jumpCd=1.25)}}i>e.x+5&&n<e.x+19&&a>e.y+4&&r<e.y+20?this.fsm.setState(`hurt`):!e.scored&&n>e.x+20&&(e.scored=!0,this.game.addScore(e.variant===`pink`?300:150),this.game.Sounds.playSpatial(`score`,{x:e.x,y:0},{x:this.player.x,y:0},{maxDistance:300}).catch(()=>{}))}}onDrawStageWorld(){this.game.Viewport.drawRect(0,this.groundY,av+180,2,`#f8fafc`)}onDrawObstacle(e,t){if(t.kind!==`monkey`)return;let n=Math.floor(this.flameClock*8)%3,r=this.game.Sprites.getSource(t.variant===`pink`?`monkeyPink`:`monkey`);r&&this.drawFrame(e,r,n*24,0,24,24,t.x,t.y,24,24)}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`walk_0`,t.onDraw(this.game)}},ny={version:1,id:`stage3`,depthSort:!1,elements:[{name:`start-ball`,type:`managed-stage-hazard`,pos:{x:40,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-22,scored:!0}},{name:`ball-1`,type:`managed-stage-hazard`,pos:{x:150,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-2`,type:`managed-stage-hazard`,pos:{x:270,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-3`,type:`managed-stage-hazard`,pos:{x:390,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}}]},ry=ny.elements.find(e=>e.name===`start-ball`);if(!ry)throw Error(`Managed Stage 3 is missing its start ball.`);var iy=class extends hv{constructor(e){super(e,{id:`stage3`,stageNum:3,bgmKey:`bgm_stage2`,title:`Stage 3: Ball Balancing — Jump from ball to ball!`,grassY:172,groundY:204,playerH:24}),this.ridingBall=null}setupAnimations(e){e.addClip({id:`run`,frames:[`walk_0`,`walk_1`],fps:7,loop:!0}),e.addClip({id:`jump`,frames:[`walk_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`walk_3`],fps:1,loop:!1})}getProtectedObstacle(){return this.ridingBall}onStageEnter(e){this.ridingBall=null;let t=this.obsPool.acquire();t&&(t.x=ry.pos.x,t.y=ry.pos.y,t.vx=ry.state.vx,t.kind=`ball`,t.scored=!0,this.ridingBall=t,e.y=t.y-22),ny.elements.filter(e=>e.name!==`start-ball`&&e.state.kind===`ball`).forEach(({pos:e,state:t})=>{let n=this.obsPool.acquire();n&&(n.x=e.x,n.y=e.y,n.vx=t.vx,n.kind=`ball`,n.scored=t.scored)})}onRespawn(e){let t=null;this.obsPool.forEachActive(n=>{!t&&n.kind===`ball`&&n.x>=e.x-10&&(t=n)}),t||(t=this.obsPool.acquire())&&(t.x=e.x,t.y=this.groundY-24,t.vx=-36,t.kind=`ball`,t.scored=!0),this.ridingBall=t,e.y=t?t.y-22:this.groundY-46}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();this.ridingBall&&(this.ridingBall.x+=(r?65:n?-45:0)*e,t.x=Math.max(16,Math.min(av+80,this.ridingBall.x)),t.y=this.ridingBall.y-22),this.jumpPressed()&&t.onFloor&&(this.ridingBall&&(this.ridingBall.vx=-95),this.ridingBall=null,t.vy=-225,t.vx=r?78:n?-45:0,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}handleJumpUpdate(e,t){let{left:n,right:r}=this.movement();if(t.vx=r?78:n?-45:t.vx*.92,this.advanceJump(e,t),t.vy>=0&&t.x+22>3160&&t.x+4<3192&&t.y+24>=this.groundY-26&&t.y+24<=this.groundY-12)t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){let e=null;if(this.obsPool.forEachActive(n=>{!e&&n.kind===`ball`&&Math.abs(t.x+12-(n.x+12))<16&&t.y+22>=n.y&&t.y+22<=n.y+14&&(e=n)}),e){this.ridingBall=e,t.y=e.y-22,t.vy=0,t.onFloor=!0,e.scored||(e.scored=!0,this.game.addScore(150),this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{})),this.fsm.setState(`run`);return}}t.y+22>=this.groundY&&this.fsm.setState(`hurt`)}}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=1.5;let e=this.obsPool.acquire();if(e){let t=this.cam.x+128+24;this.obsPool.forEachActive(n=>{n!==e&&n.kind===`ball`&&Math.abs(n.x-t)<56&&(t=Math.max(t,n.x+64))}),e.x=t,e.y=this.groundY-24,e.vx=-44,e.kind=`ball`,e.scored=!1}}}onObstacleUpdate(e,t,n,r,i,a){e.kind===`ball`&&(e!==this.ridingBall&&this.obsPool.forEachActive(t=>{t!==e&&t!==this.ridingBall&&t.kind===`ball`&&Math.abs(e.x-t.x)<26&&(e.x<=t.x?(e.x=t.x-26,e.vx>t.vx&&(e.vx=t.vx)):(e.x=t.x+26,e.vx<t.vx&&(e.vx=t.vx)))}),this.ridingBall&&e!==this.ridingBall&&Math.abs(e.x-this.ridingBall.x)<20?(this.ridingBall.vx=-65,e.vx=65,this.ridingBall=null,this.fsm.setState(`hurt`)):!this.ridingBall&&this.fsm.Current===`run`&&i>e.x+4&&n<e.x+20&&a>e.y&&this.fsm.setState(`hurt`))}onDrawObstacle(e,t){if(t.kind!==`ball`)return;let n=this.game.Sprites.getSource(`ball`),r=Math.floor(this.flameClock*10)%4;n&&this.drawFrame(e,n,r*24,0,24,24,t.x,t.y,24,24)}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`walk_0`,t.onDraw(this.game)}},ay={version:1,id:`stage4`,depthSort:!1,elements:[{name:`spring-1`,type:`managed-stage-hazard`,pos:{x:240,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-2`,type:`managed-stage-hazard`,pos:{x:460,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-3`,type:`managed-stage-hazard`,pos:{x:545,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-4`,type:`managed-stage-hazard`,pos:{x:760,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-5`,type:`managed-stage-hazard`,pos:{x:980,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-6`,type:`managed-stage-hazard`,pos:{x:1180,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-7`,type:`managed-stage-hazard`,pos:{x:1265,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-8`,type:`managed-stage-hazard`,pos:{x:1460,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-9`,type:`managed-stage-hazard`,pos:{x:1700,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-10`,type:`managed-stage-hazard`,pos:{x:1785,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-11`,type:`managed-stage-hazard`,pos:{x:2020,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-12`,type:`managed-stage-hazard`,pos:{x:2260,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-13`,type:`managed-stage-hazard`,pos:{x:2480,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-14`,type:`managed-stage-hazard`,pos:{x:2565,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-15`,type:`managed-stage-hazard`,pos:{x:2780,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-16`,type:`managed-stage-hazard`,pos:{x:2980,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}}]},oy=class extends hv{constructor(e){super(e,{id:`stage4`,stageNum:4,bgmKey:`bgm`,title:`Stage 4: Horse Vaulting — Jump off the horse & bounce on trampolines!`,grassY:172,groundY:204,playerH:32}),this.horse={x:40,y:this.groundY-32,vx:105},this.ridingHorse=!0,this.bounceChain=0}setupAnimations(e){e.addClip({id:`run`,frames:[`horse_0`,`horse_1`,`horse_2`],fps:10,loop:!0}),e.addClip({id:`jump`,frames:[`horse_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`horse_3`],fps:1,loop:!1})}getPlayerHitbox(e){return this.ridingHorse?{px1:e.x+5,py1:e.y+4,px2:e.x+27,py2:e.y+30}:{px1:e.x+6,py1:e.y+4,px2:e.x+18,py2:e.y+22}}onStageEnter(){this.horse.x=40,this.horse.y=this.groundY-32,this.horse.vx=105,this.ridingHorse=!0,this.bounceChain=0,ay.elements.filter(e=>e.state.kind===`spring`).forEach(({pos:e,size:t})=>{let n=this.obsPool.acquire();n&&(n.x=e.x,n.y=e.y,n.w=t.width,n.vx=0,n.kind=`spring`,n.scored=!1)})}onHurtEnter(){this.ridingHorse=!1}onHurtUpdate(e){this.ridingHorse||(this.horse.x+=this.horse.vx*e)}onRespawn(e){this.horse.x=e.x,this.horse.y=this.groundY-32,this.horse.vx=105,this.ridingHorse=!0,this.bounceChain=0,e.x=this.horse.x+4,e.y=this.horse.y}onClearUpdate(e){this.horse.x+=this.horse.vx*e}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();r?this.horse.vx=Math.min(185,this.horse.vx+110*e):n&&(this.horse.vx=Math.max(60,this.horse.vx-130*e)),this.horse.x=Math.min(av+120,this.horse.x+this.horse.vx*e),t.x=this.horse.x+4,t.y=this.horse.y,this.jumpPressed()&&t.onFloor&&(this.ridingHorse=!1,t.vy=-268,t.vx=this.horse.vx,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}handleJumpUpdate(e,t){let{left:n,right:r}=this.movement();if(r?this.horse.vx=Math.min(185,this.horse.vx+110*e):n&&(this.horse.vx=Math.max(60,this.horse.vx-130*e)),this.horse.x=Math.min(av+120,this.horse.x+this.horse.vx*e),t.vx=this.horse.vx,this.advanceJump(e,t),t.vy>=0&&t.x+22>3160&&t.x+4<3192&&t.y+32>=this.groundY-26&&t.y+32<=this.groundY-12)t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){let e=!1;if(this.obsPool.forEachActive(n=>{let r=n.w||32;if(!e&&n.kind===`spring`&&t.x+18>n.x&&t.x+6<n.x+r&&t.y+24>=n.y-5&&t.y+24<=n.y+8){e=!0,t.vy=-265,this.bounceChain+=1;let n=this.bounceChain===1?100:this.bounceChain===2?300:500;this.game.addScore(n),this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.bounceChain>=2&&this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{})}}),e)return;if(Math.abs(t.x+12-(this.horse.x+20))<18&&t.y+24>=this.horse.y-2&&t.y+24<=this.horse.y+18){this.ridingHorse=!0,this.bounceChain=0,t.onFloor=!0,t.x=this.horse.x+4,t.y=this.horse.y,t.vy=0,this.fsm.setState(`run`);return}}t.y+24>=this.groundY&&this.fsm.setState(`hurt`)}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind!==`spring`)return;let o=e.w||32;if(this.ridingHorse){let t=this.horse.x+8,n=this.horse.x+24,r=this.horse.y-16,i=this.horse.y+8;n>e.x+2&&t<e.x+o-2&&r<e.y+12&&i>e.y-4&&this.fsm.setState(`hurt`)}else i>e.x+3&&n<e.x+o-3&&r<e.y+11&&a>e.y+8&&this.fsm.setState(`hurt`)}onDrawObstacle(e,t){if(t.kind!==`spring`)return;let n=this.game.Sprites.getSource(`spring`),r=t.w||32;n&&(r>=64?(this.drawFrame(e,n,0,0,16,16,t.x,t.y-4,16,16),this.drawFrame(e,n,8,0,16,16,t.x+16,t.y-4,16,16),this.drawFrame(e,n,8,0,16,16,t.x+32,t.y-4,16,16),this.drawFrame(e,n,16,0,16,16,t.x+48,t.y-4,16,16)):(this.drawFrame(e,n,0,0,16,16,t.x,t.y-4,16,16),this.drawFrame(e,n,16,0,16,16,t.x+16,t.y-4,16,16)))}onDrawBeforePlayer(e){if(this.fsm.Current!==`clear`&&!this.ridingHorse){let t=this.game.Sprites.getSource(`horseOnly`),n=Math.floor(this.flameClock*10)%3;t&&this.drawFrame(e,t,n*48,0,48,36,this.horse.x-4,this.horse.y-4,48,36)}}onClearDraw(e){let t=this.game.Sprites.getSource(`horseOnly`),n=Math.floor(this.flameClock*10)%3;t&&this.drawFrame(e,t,n*48,0,48,36,this.horse.x-4,this.horse.y-4,48,36)}onDrawPlayer(e,t){this.ridingHorse?t.Config.sprite=this.anim.CurrentFrame||`horse_0`:t.Config.sprite=this.fsm.Current===`hurt`?`walk_3`:`walk_2`,t.onDraw(this.game)}},sy={version:1,id:`stage5`,depthSort:!1,elements:[{name:`rope-1`,type:`managed-stage-hazard`,pos:{x:110,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:0,amplitude:.62}},{name:`rope-2`,type:`managed-stage-hazard`,pos:{x:265,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:.9,amplitude:.62}},{name:`rope-3`,type:`managed-stage-hazard`,pos:{x:420,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:1.8,amplitude:.62}},{name:`rope-4`,type:`managed-stage-hazard`,pos:{x:575,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:2.7,amplitude:.62}},{name:`rope-5`,type:`managed-stage-hazard`,pos:{x:730,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:3.6,amplitude:.62}},{name:`rope-6`,type:`managed-stage-hazard`,pos:{x:885,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:4.5,amplitude:.62}},{name:`rope-7`,type:`managed-stage-hazard`,pos:{x:1040,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:5.4,amplitude:.62}},{name:`rope-8`,type:`managed-stage-hazard`,pos:{x:1195,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:6.3,amplitude:.62}},{name:`rope-9`,type:`managed-stage-hazard`,pos:{x:1350,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:7.2,amplitude:.62}},{name:`rope-10`,type:`managed-stage-hazard`,pos:{x:1505,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:8.1,amplitude:.62}},{name:`rope-11`,type:`managed-stage-hazard`,pos:{x:1660,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9,amplitude:.62}},{name:`rope-12`,type:`managed-stage-hazard`,pos:{x:1815,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9.9,amplitude:.62}},{name:`rope-13`,type:`managed-stage-hazard`,pos:{x:1970,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:10.8,amplitude:.62}},{name:`rope-14`,type:`managed-stage-hazard`,pos:{x:2125,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:11.700000000000001,amplitude:.62}},{name:`rope-15`,type:`managed-stage-hazard`,pos:{x:2280,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:12.6,amplitude:.62}},{name:`rope-16`,type:`managed-stage-hazard`,pos:{x:2435,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:13.5,amplitude:.62}},{name:`rope-17`,type:`managed-stage-hazard`,pos:{x:2590,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:14.4,amplitude:.62}},{name:`rope-18`,type:`managed-stage-hazard`,pos:{x:2745,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:15.3,amplitude:.62}},{name:`rope-19`,type:`managed-stage-hazard`,pos:{x:2900,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:16.2,amplitude:.62}},{name:`rope-20`,type:`managed-stage-hazard`,pos:{x:3055,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:17.1,amplitude:.62}}]},cy=class extends hv{constructor(e){super(e,{id:`stage5`,stageNum:5,bgmKey:`bgm_stage5`,title:`Stage 5: Trapeze — Press Space to swing rope-to-rope!`,grassY:172,groundY:204,playerH:24}),this.ropes=sy.elements.filter(e=>e.state.kind===`rope`).map(({pos:e,state:t})=>({anchorX:e.x,anchorY:e.y,len:t.length,swingT:t.phase,amp:t.amplitude,initialPhase:t.phase,initialAmplitude:t.amplitude,cooldown:0})),this.ropeIdx=0}setupAnimations(e){e.addClip({id:`run`,frames:[`trap_0`,`trap_1`,`trap_2`,`trap_1`],fps:6,loop:!0}),e.addClip({id:`jump`,frames:[`trap_3`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`trap_4`],fps:1,loop:!1})}onStageEnter(){this.ropeIdx=0,this.ropes.forEach(e=>{e.swingT=e.initialPhase,e.amp=e.initialAmplitude,e.cooldown=0})}onRespawn(){this.ropeIdx=0}onStageTick(e){for(let t=0;t<this.ropes.length;t++)this.ropes[t].swingT+=2.4*e,this.ropes[t].cooldown>0&&(this.ropes[t].cooldown=Math.max(0,this.ropes[t].cooldown-e))}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();if(this.ropeIdx>=0){let i=this.ropes[this.ropeIdx],a=Math.cos(i.swingT);r&&a>.15||n&&a<-.15?i.amp=Math.min(1.05,i.amp+.48*e):(n&&a>.15||r&&a<-.15)&&(i.amp=Math.max(.25,i.amp-.55*e));let o=Math.sin(i.swingT)*i.amp;t.x=i.anchorX+Math.sin(o)*i.len-12,t.y=i.anchorY+Math.cos(o)*i.len-12,this.jumpPressed()&&(i.cooldown=1,this.ropeIdx=-1,t.vx=Math.cos(i.swingT)*i.amp*2.4*i.len*.72,t.vy=-215-Math.abs(o)*50,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}}handleJumpUpdate(e,t){this.advanceJump(e,t);for(let e=0;e<this.ropes.length;e++){let n=this.ropes[e],r=Math.sin(n.swingT)*n.amp,i=n.anchorX+Math.sin(r)*n.len-12,a=n.anchorY+Math.cos(r)*n.len-12;if(n.cooldown<=0&&t.vy>-60&&Math.hypot(t.x-i,t.y-a)<22){this.ropeIdx=e,t.vy=0,this.game.addScore(100),this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{}),this.fsm.setState(`run`);return}}if(t.x>=3132&&t.y>=this.groundY-24)t.y=this.groundY-24,t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){for(let e=180;e<av;e+=310)if(t.x+20>e&&t.x+4<e+44&&t.y+24>=this.grassY+14&&t.y+24<=this.grassY+28){t.y=this.grassY+14-24,t.vy=-275,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{});return}}t.y>224&&this.fsm.setState(`hurt`)}}onDrawStageWorld(e){this.game.Viewport.drawRect(0,46,av+180,4,`#94a3b8`);for(let t=180;t<av;t+=310){e.fillStyle=`#dc2626`,e.fillRect(t,this.grassY+18,44,10),e.fillStyle=`#f8fafc`;for(let n=4;n<40;n+=10)e.beginPath(),e.moveTo(t+n,this.grassY+28),e.lineTo(t+n+4,this.grassY+19),e.lineTo(t+n+8,this.grassY+28),e.closePath(),e.fill();e.fillStyle=`#f8fafc`,e.fillRect(t-2,this.grassY+14,48,5),e.strokeStyle=`#991b1b`,e.lineWidth=1,e.strokeRect(t-2,this.grassY+14,48,5)}this.ropes.forEach(e=>{let t=Math.sin(e.swingT)*e.amp,n=e.anchorX+Math.sin(t)*e.len,r=e.anchorY+Math.cos(t)*e.len;this.game.Viewport.drawLine(e.anchorX,e.anchorY,n,r,`#fbbf24`,2),this.game.Viewport.drawRect(n-5,r-2,10,4,`#f8fafc`)})}onDrawPlayer(e,t){let n=Number((this.anim.CurrentFrame||`trap_0`).split(`_`)[1]??0);if(this.fsm.Current===`run`&&this.ropeIdx>=0){let e=Math.cos(this.ropes[this.ropeIdx].swingT);n=e>.25?2:e<-.25?0:1}t.Config.sprite=`trap_${n}`,t.onDraw(this.game)}},ly={schemaVersion:1,id:`managed-results`,referenceSize:{width:256,height:240},nodes:[{id:`name`,type:`text-input`,bounds:{x:52,y:138,width:152,height:22},command:`save-name`,maxLength:10},{id:`continue`,type:`button`,bounds:{x:47,y:168,width:162,height:20},text:`CONTINUE`,command:`continue`}]},uy={schemaVersion:1,id:`managed-stage-clear`,role:`sfx`,volume:.8,loop:!1},dy=e=>{let t=ly.nodes.find(t=>t.id===e);if(!t)throw Error(`Missing managed results node: ${e}`);return t},fy=class extends a0{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`gameover`}),this.game=t?e:null,this.timer=5,this.enteringName=!1,this.returning=!1,this.nameInput=new fh({id:`circus-name`,bounds:dy(`name`).bounds,maxLength:dy(`name`).maxLength,ariaLabel:`High score name`,onChange:e=>{this.nameInput.value=e.toUpperCase().replace(/[^A-Z0-9 _-]/g,``)},onSubmit:()=>this.submitName()}),this.continueButton=new ah({id:`circus-continue`,bounds:dy(`continue`).bounds,label:dy(`continue`).text,font:{family:`monospace`,size:`9px`,weight:`bold`},onClick:()=>this.leave()})}submitName(){this.enteringName&&!this.returning&&(this.enteringName=!1,this.returning=!0,this.game.saveTop10Entry(this.nameInput.value,this.game.store.get(`score`,0)),this.game.Scenes.switchTo(`title`,this.game,{type:`fade`,duration:.35}))}leave(){if(this.enteringName)return this.submitName();this.returning||(this.returning=!0,this.game.Scenes.switchTo(`title`,this.game,{type:`fade`,duration:.4}))}onEnter(e){e&&(this.game=e),this.game.Sounds.stopMusic(),this.game.resetControls();let t=!!this.game.store.get(`runWon`,!1)&&this.game.areAllStagesCompleted(),n=Math.floor(this.game.store.get(`score`,0));this.enteringName=this.game.qualifiesTop10(n),this.returning=!1,this.nameInput.value=``,this.timer=5,this.continueButton.label=this.enteringName?`SAVE SCORE`:dy(`continue`).text,this.game.UI.add(this.continueButton),t&&this.game.Sounds.play(`clear`,{bus:`sfx`,volume:uy.volume}).catch(()=>{}),this.enteringName?(this.game.onStatus?.(`NEW TOP 10 SCORE! Type up to 10 characters and press Enter, or press A / Cross to save.`),this.game.UI.add(this.nameInput),this.game.UI.setFocus(this.nameInput)):this.game.onStatus?.(t?`Congratulations! All 5 stages cleared! Did not make Top 10.`:`GAME OVER — Did not make Top 10.`)}onExit(){this.game.UI.remove(this.nameInput.id),this.game.UI.remove(this.continueButton.id)}onUpdate(e,t){if(!this.returning){if(this.game.Input.isActionJustPressed(`confirm`)||this.game.Input.isActionJustPressed(`menu`))return this.leave();this.enteringName||(this.timer-=t,(this.timer<=0||this.game.Input.isActionJustPressed(`jump`))&&this.leave())}}onDraw(){let e=this.game.Viewport,t=e.Canvas2DContext;e.clear(),this.game.drawHud();let n=(e,n,{size:r=`9px`,weight:i=`normal`,color:a=`#f8fafc`}={})=>{t.save(),t.font=`${i} ${r} monospace`,t.textAlign=`center`,t.textBaseline=`top`,t.fillStyle=a,t.fillText(e,128,n),t.restore()},r=!!this.game.store.get(`runWon`,!1)&&this.game.areAllStagesCompleted(),i=Math.floor(this.game.store.get(`score`,0));e.drawRect(18,68,220,128,`#000000`,r?`#fbbf24`:`#ef4444`,2),n(r?`CONGRATULATIONS!`:`GAME OVER`,76,{size:`13px`,weight:`bold`,color:r?`#fde047`:`#f87171`}),r&&n(`ALL 5 STAGES CLEAR!`,92,{size:`9px`,weight:`bold`,color:`#38bdf8`}),n(`SCORE: ${i}`,r?105:102,{size:`11px`,color:`#f8fafc`}),this.enteringName?n(`TOP 10! ENTER NAME (10 MAX):`,124,{size:`9px`,weight:`bold`,color:`#38bdf8`}):(n(`SADLY YOU DID NOT MAKE`,128,{size:`10px`,color:`#cbd5e1`}),n(`THE TOP 10. TRY AGAIN!`,144,{size:`10px`,color:`#fb7185`})),this.game.UI.draw(e)}},py=(e,t,n)=>new my(e,t,n),my=class extends __{onUpdate(){}onDraw(e){let t=this.Config.pos??{x:0,y:0},n=this.Config.size??{width:32,height:32,scale:1};e.Viewport.drawRect(t.x,t.y,n.width,n.height,`#00d4ff`)}},hy={version:1,id:`stage1`,depthSort:!1,elements:[{name:`pot-1`,type:`managed-stage-hazard`,pos:{x:310,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-2`,type:`managed-stage-hazard`,pos:{x:620,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-3`,type:`managed-stage-hazard`,pos:{x:930,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-4`,type:`managed-stage-hazard`,pos:{x:1240,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-5`,type:`managed-stage-hazard`,pos:{x:1550,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-6`,type:`managed-stage-hazard`,pos:{x:1860,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-7`,type:`managed-stage-hazard`,pos:{x:2170,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-8`,type:`managed-stage-hazard`,pos:{x:2480,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-9`,type:`managed-stage-hazard`,pos:{x:2790,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-10`,type:`managed-stage-hazard`,pos:{x:3020,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}}]},gy={version:1,id:`stage2`,depthSort:!1,elements:[{name:`monkey-spawn`,type:`managed-stage-hazard`,pos:{x:24,y:110},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`monkey-spawn`,interval:1.7,spacing:24}}]},_y={version:1,id:`stage3`,depthSort:!1,elements:[{name:`start-ball`,type:`managed-stage-hazard`,pos:{x:40,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-22,scored:!0}},{name:`ball-1`,type:`managed-stage-hazard`,pos:{x:150,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-2`,type:`managed-stage-hazard`,pos:{x:270,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-3`,type:`managed-stage-hazard`,pos:{x:390,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}}]},e2={version:1,id:`stage4`,depthSort:!1,elements:[{name:`spring-1`,type:`managed-stage-hazard`,pos:{x:240,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-2`,type:`managed-stage-hazard`,pos:{x:460,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-3`,type:`managed-stage-hazard`,pos:{x:545,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-4`,type:`managed-stage-hazard`,pos:{x:760,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-5`,type:`managed-stage-hazard`,pos:{x:980,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-6`,type:`managed-stage-hazard`,pos:{x:1180,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-7`,type:`managed-stage-hazard`,pos:{x:1265,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-8`,type:`managed-stage-hazard`,pos:{x:1460,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-9`,type:`managed-stage-hazard`,pos:{x:1700,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-10`,type:`managed-stage-hazard`,pos:{x:1785,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-11`,type:`managed-stage-hazard`,pos:{x:2020,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-12`,type:`managed-stage-hazard`,pos:{x:2260,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-13`,type:`managed-stage-hazard`,pos:{x:2480,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-14`,type:`managed-stage-hazard`,pos:{x:2565,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-15`,type:`managed-stage-hazard`,pos:{x:2780,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-16`,type:`managed-stage-hazard`,pos:{x:2980,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}}]},t2={version:1,id:`stage5`,depthSort:!1,elements:[{name:`rope-1`,type:`managed-stage-hazard`,pos:{x:110,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:0,amplitude:.62}},{name:`rope-2`,type:`managed-stage-hazard`,pos:{x:265,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:.9,amplitude:.62}},{name:`rope-3`,type:`managed-stage-hazard`,pos:{x:420,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:1.8,amplitude:.62}},{name:`rope-4`,type:`managed-stage-hazard`,pos:{x:575,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:2.7,amplitude:.62}},{name:`rope-5`,type:`managed-stage-hazard`,pos:{x:730,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:3.6,amplitude:.62}},{name:`rope-6`,type:`managed-stage-hazard`,pos:{x:885,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:4.5,amplitude:.62}},{name:`rope-7`,type:`managed-stage-hazard`,pos:{x:1040,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:5.4,amplitude:.62}},{name:`rope-8`,type:`managed-stage-hazard`,pos:{x:1195,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:6.3,amplitude:.62}},{name:`rope-9`,type:`managed-stage-hazard`,pos:{x:1350,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:7.2,amplitude:.62}},{name:`rope-10`,type:`managed-stage-hazard`,pos:{x:1505,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:8.1,amplitude:.62}},{name:`rope-11`,type:`managed-stage-hazard`,pos:{x:1660,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9,amplitude:.62}},{name:`rope-12`,type:`managed-stage-hazard`,pos:{x:1815,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9.9,amplitude:.62}},{name:`rope-13`,type:`managed-stage-hazard`,pos:{x:1970,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:10.8,amplitude:.62}},{name:`rope-14`,type:`managed-stage-hazard`,pos:{x:2125,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:11.700000000000001,amplitude:.62}},{name:`rope-15`,type:`managed-stage-hazard`,pos:{x:2280,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:12.6,amplitude:.62}},{name:`rope-16`,type:`managed-stage-hazard`,pos:{x:2435,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:13.5,amplitude:.62}},{name:`rope-17`,type:`managed-stage-hazard`,pos:{x:2590,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:14.4,amplitude:.62}},{name:`rope-18`,type:`managed-stage-hazard`,pos:{x:2745,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:15.3,amplitude:.62}},{name:`rope-19`,type:`managed-stage-hazard`,pos:{x:2900,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:16.2,amplitude:.62}},{name:`rope-20`,type:`managed-stage-hazard`,pos:{x:3055,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:17.1,amplitude:.62}}]},n2={version:1,id:`managed-stage-preview`,depthSort:!1,elements:[{name:`managed-stage-hazard`,type:`managed-stage-hazard`,pos:{x:128,y:160},size:{width:32,height:48,scale:1},zIndex:0,state:{}}]},r2={schemaVersion:1,id:`logo-managed`,image:{width:896,height:252},renderScale:1,frames:[{id:`full`,rect:{x:0,y:0,width:896,height:252},pivot:{x:0,y:0},regions:[]}]},i2={schemaVersion:1,id:`performer-managed`,image:{width:512,height:160},renderScale:.25,frames:[{id:`pose-0`,rect:{x:0,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]},{id:`pose-1`,rect:{x:128,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`hit`,role:`hit`,x:88,y:54,width:52,height:42}]},{id:`pose-2`,rect:{x:256,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`landing-trigger`,role:`trigger`,x:76,y:112,width:40,height:30}]},{id:`pose-3`,rect:{x:384,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]}]},a2={schemaVersion:1,id:`crowd-managed`,image:{width:1024,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]},{id:`frame-1`,rect:{x:512,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]}]},o2={schemaVersion:1,id:`walker-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},s2={schemaVersion:1,id:`ball-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},c2={schemaVersion:1,id:`horse-managed`,image:{width:768,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-1`,rect:{x:192,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-2`,rect:{x:384,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-3`,rect:{x:576,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]}]},l2={schemaVersion:1,id:`monkey-managed`,image:{width:288,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},u2={schemaVersion:1,id:`trapeze-managed`,image:{width:480,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-4`,rect:{x:384,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},d2=new URL(new URL(`clear-BWUMHnfJ.wav`,import.meta.url).href,``+import.meta.url).href,f2=new WeakSet,p2=new WeakMap,m2=new WeakMap;function h2(e){let t=new i0,n=py;t.register(`managed-stage-hazard`,n);let r=[];if(e.Scenes.has(`title`)){if(!f2.has(e.Scenes.get(`title`)))throw Error(`Conflicting scene registration: title`)}else{let t=new cv(e.Logger);if(t.Id!==`title`)throw Error(`Scene ID mismatch for title: `+t.Id);r.push(t)}if(e.Scenes.has(`stage-select`)){if(!f2.has(e.Scenes.get(`stage-select`)))throw Error(`Conflicting scene registration: stage-select`)}else{let t=new fv(e.Logger);if(t.Id!==`stage-select`)throw Error(`Scene ID mismatch for stage-select: `+t.Id);r.push(t)}if(e.Scenes.has(`stage1`)){if(!f2.has(e.Scenes.get(`stage1`)))throw Error(`Conflicting scene registration: stage1`)}else{let n=new _v(e.Logger);if(n.Id!==`stage1`)throw Error(`Scene ID mismatch for stage1: `+n.Id);s0.populate(n,hy,t),r.push(n)}if(e.Scenes.has(`stage2`)){if(!f2.has(e.Scenes.get(`stage2`)))throw Error(`Conflicting scene registration: stage2`)}else{let n=new ty(e.Logger);if(n.Id!==`stage2`)throw Error(`Scene ID mismatch for stage2: `+n.Id);s0.populate(n,gy,t),r.push(n)}if(e.Scenes.has(`stage3`)){if(!f2.has(e.Scenes.get(`stage3`)))throw Error(`Conflicting scene registration: stage3`)}else{let n=new iy(e.Logger);if(n.Id!==`stage3`)throw Error(`Scene ID mismatch for stage3: `+n.Id);s0.populate(n,_y,t),r.push(n)}if(e.Scenes.has(`stage4`)){if(!f2.has(e.Scenes.get(`stage4`)))throw Error(`Conflicting scene registration: stage4`)}else{let n=new oy(e.Logger);if(n.Id!==`stage4`)throw Error(`Scene ID mismatch for stage4: `+n.Id);s0.populate(n,e2,t),r.push(n)}if(e.Scenes.has(`stage5`)){if(!f2.has(e.Scenes.get(`stage5`)))throw Error(`Conflicting scene registration: stage5`)}else{let n=new cy(e.Logger);if(n.Id!==`stage5`)throw Error(`Scene ID mismatch for stage5: `+n.Id);s0.populate(n,t2,t),r.push(n)}if(e.Scenes.has(`gameover`)){if(!f2.has(e.Scenes.get(`gameover`)))throw Error(`Conflicting scene registration: gameover`)}else{let t=new fy(e.Logger);if(t.Id!==`gameover`)throw Error(`Scene ID mismatch for gameover: `+t.Id);r.push(t)}if(e.Scenes.has(`managed-stage-preview`)){if(!f2.has(e.Scenes.get(`managed-stage-preview`)))throw Error(`Conflicting scene registration: managed-stage-preview`)}else{let n=new a0(e.Logger,{id:`managed-stage-preview`});if(n.Id!==`managed-stage-preview`)throw Error(`Scene ID mismatch for managed-stage-preview: `+n.Id);s0.populate(n,n2,t),r.push(n)}let i=p2.get(e)??{sources:new Map,sprites:new Map};if(e.Sprites.hasSource(`logo-managed`)&&i.sources.get(`logo-managed`)!==e.Sprites.sources[`logo-managed`])throw Error(`Conflicting sprite source: logo-managed`);for(let t of r2.frames){let n=`logo-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`performer-managed`)&&i.sources.get(`performer-managed`)!==e.Sprites.sources[`performer-managed`])throw Error(`Conflicting sprite source: performer-managed`);for(let t of i2.frames){let n=`performer-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`crowd-managed`)&&i.sources.get(`crowd-managed`)!==e.Sprites.sources[`crowd-managed`])throw Error(`Conflicting sprite source: crowd-managed`);for(let t of a2.frames){let n=`crowd-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`walker-managed`)&&i.sources.get(`walker-managed`)!==e.Sprites.sources[`walker-managed`])throw Error(`Conflicting sprite source: walker-managed`);for(let t of o2.frames){let n=`walker-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`ball-managed`)&&i.sources.get(`ball-managed`)!==e.Sprites.sources[`ball-managed`])throw Error(`Conflicting sprite source: ball-managed`);for(let t of s2.frames){let n=`ball-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`horse-managed`)&&i.sources.get(`horse-managed`)!==e.Sprites.sources[`horse-managed`])throw Error(`Conflicting sprite source: horse-managed`);for(let t of c2.frames){let n=`horse-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`monkey-managed`)&&i.sources.get(`monkey-managed`)!==e.Sprites.sources[`monkey-managed`])throw Error(`Conflicting sprite source: monkey-managed`);for(let t of l2.frames){let n=`monkey-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`trapeze-managed`)&&i.sources.get(`trapeze-managed`)!==e.Sprites.sources[`trapeze-managed`])throw Error(`Conflicting sprite source: trapeze-managed`);for(let t of u2.frames){let n=`trapeze-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}let a=[],o=[],s=m2.get(e)??new Map;if(e.Sounds.getSourceRegistration(`managed-stage-clear`)&&s.get(`managed-stage-clear`)!==e.Sounds.getSourceRegistration(`managed-stage-clear`))throw Error(`Conflicting sound source: managed-stage-clear`);let c=[],l=[];try{e.Sounds.getSourceRegistration(`managed-stage-clear`)||(e.Sounds.addSource(`managed-stage-clear`,d2),c.push(`managed-stage-clear`)),e.Sprites.hasSource(`logo-managed`)||(e.Sprites.addSource(`logo-managed`,new URL(new URL(`logo-Nvghn4I7.png`,import.meta.url).href,``+import.meta.url).href),a.push(`logo-managed`));for(let t of r2.frames){let n=`logo-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`logo-managed`,{source:`logo-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*r2.renderScale,y:-t.pivot.y*r2.renderScale},scale:r2.renderScale}),o.push(n))}e.Sprites.hasSource(`performer-managed`)||(e.Sprites.addSource(`performer-managed`,new URL(new URL(`performer-C8j7w3-X.png`,import.meta.url).href,``+import.meta.url).href),a.push(`performer-managed`));for(let t of i2.frames){let n=`performer-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`performer-managed`,{source:`performer-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*i2.renderScale,y:-t.pivot.y*i2.renderScale},scale:i2.renderScale}),o.push(n))}e.Sprites.hasSource(`crowd-managed`)||(e.Sprites.addSource(`crowd-managed`,new URL(new URL(`crowd-CFsCyReb.png`,import.meta.url).href,``+import.meta.url).href),a.push(`crowd-managed`));for(let t of a2.frames){let n=`crowd-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`crowd-managed`,{source:`crowd-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*a2.renderScale,y:-t.pivot.y*a2.renderScale},scale:a2.renderScale}),o.push(n))}e.Sprites.hasSource(`walker-managed`)||(e.Sprites.addSource(`walker-managed`,new URL(new URL(`walker-qcX-372Q.png`,import.meta.url).href,``+import.meta.url).href),a.push(`walker-managed`));for(let t of o2.frames){let n=`walker-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`walker-managed`,{source:`walker-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*o2.renderScale,y:-t.pivot.y*o2.renderScale},scale:o2.renderScale}),o.push(n))}e.Sprites.hasSource(`ball-managed`)||(e.Sprites.addSource(`ball-managed`,new URL(new URL(`ball-CqgbrvyE.png`,import.meta.url).href,``+import.meta.url).href),a.push(`ball-managed`));for(let t of s2.frames){let n=`ball-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`ball-managed`,{source:`ball-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*s2.renderScale,y:-t.pivot.y*s2.renderScale},scale:s2.renderScale}),o.push(n))}e.Sprites.hasSource(`horse-managed`)||(e.Sprites.addSource(`horse-managed`,new URL(new URL(`horse-DM72r4Zh.png`,import.meta.url).href,``+import.meta.url).href),a.push(`horse-managed`));for(let t of c2.frames){let n=`horse-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`horse-managed`,{source:`horse-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*c2.renderScale,y:-t.pivot.y*c2.renderScale},scale:c2.renderScale}),o.push(n))}e.Sprites.hasSource(`monkey-managed`)||(e.Sprites.addSource(`monkey-managed`,new URL(new URL(`monkey-B5iBumEV.png`,import.meta.url).href,``+import.meta.url).href),a.push(`monkey-managed`));for(let t of l2.frames){let n=`monkey-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`monkey-managed`,{source:`monkey-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*l2.renderScale,y:-t.pivot.y*l2.renderScale},scale:l2.renderScale}),o.push(n))}e.Sprites.hasSource(`trapeze-managed`)||(e.Sprites.addSource(`trapeze-managed`,new URL(new URL(`trapeze-Bt7og9lY.png`,import.meta.url).href,``+import.meta.url).href),a.push(`trapeze-managed`));for(let t of u2.frames){let n=`trapeze-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`trapeze-managed`,{source:`trapeze-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*u2.renderScale,y:-t.pivot.y*u2.renderScale},scale:u2.renderScale}),o.push(n))}for(let t of r)e.Scenes.add(t),l.push(t)}catch(t){for(let t of l.reverse())e.Scenes.remove(t.Id);for(let t of o.reverse())e.Sprites.removeSprite(t);for(let t of a.reverse())e.Sprites.unload(t);for(let t of c.reverse())e.Sounds.unload(t);throw t}for(let e of l)f2.add(e);i.sources.set(`logo-managed`,e.Sprites.sources[`logo-managed`]);for(let t of r2.frames){let n=`logo-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`performer-managed`,e.Sprites.sources[`performer-managed`]);for(let t of i2.frames){let n=`performer-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`crowd-managed`,e.Sprites.sources[`crowd-managed`]);for(let t of a2.frames){let n=`crowd-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`walker-managed`,e.Sprites.sources[`walker-managed`]);for(let t of o2.frames){let n=`walker-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`ball-managed`,e.Sprites.sources[`ball-managed`]);for(let t of s2.frames){let n=`ball-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`horse-managed`,e.Sprites.sources[`horse-managed`]);for(let t of c2.frames){let n=`horse-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`monkey-managed`,e.Sprites.sources[`monkey-managed`]);for(let t of l2.frames){let n=`monkey-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`trapeze-managed`,e.Sprites.sources[`trapeze-managed`]);for(let t of u2.frames){let n=`trapeze-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}p2.set(e,i),s.set(`managed-stage-clear`,e.Sounds.getSourceRegistration(`managed-stage-clear`)),m2.set(e,s)}var g2={schemaVersion:1,id:`performer-managed`,image:{width:512,height:160},renderScale:.25,frames:[{id:`pose-0`,rect:{x:0,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]},{id:`pose-1`,rect:{x:128,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`hit`,role:`hit`,x:88,y:54,width:52,height:42}]},{id:`pose-2`,rect:{x:256,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`landing-trigger`,role:`trigger`,x:76,y:112,width:40,height:30}]},{id:`pose-3`,rect:{x:384,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]}]},_2={schemaVersion:1,id:`crowd-managed`,image:{width:1024,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]},{id:`frame-1`,rect:{x:512,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]}]},e4={schemaVersion:1,id:`walker-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},t4={schemaVersion:1,id:`ball-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},n4={schemaVersion:1,id:`horse-managed`,image:{width:768,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-1`,rect:{x:192,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-2`,rect:{x:384,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-3`,rect:{x:576,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]}]},r4={schemaVersion:1,id:`monkey-managed`,image:{width:288,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},i4={schemaVersion:1,id:`trapeze-managed`,image:{width:480,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-4`,rect:{x:384,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},a4=class extends m_{constructor(e){super({name:`CircusMaverick`,viewport:{renderer:`three`,width:256,height:240,dpr:4,fps:60,bgColor:`#090d16`,showFocusIndicator:!1}}),this.onStatus=e,this.saves=new d1(`maverick_circus`,1);let t=this.getTop10(),n=Math.max(this.saves.load(`hiscore`)?.data?.hiScore??0,t[0]?.score??0);this.store=new s1({score:0,hiScore:n,lives:3,stage:1,bonus:5e3,muted:!1,completedStages:[!1,!1,!1,!1,!1],runWon:!1}),this.assetsReady=!1,this.loading=null,this.bonusBar=new oh({id:`bonus-bar`,bounds:{x:43,y:24.5,width:90,height:5},value:1,trackColor:`#1e293b`,fillColor:`#fbbf24`,borderColor:`#ec4899`})}getTop10(){let e=this.saves.load(`top10`)?.data?.entries;return Array.isArray(e)?e.filter(e=>e&&typeof e.name==`string`&&typeof e.score==`number`).sort((e,t)=>t.score-e.score).slice(0,10):[]}qualifiesTop10(e){if(e<=0)return!1;let t=this.getTop10();return t.length<10||e>t[t.length-1].score}saveTop10Entry(e,t){let n=(e||``).trim().toUpperCase().slice(0,10)||`PLAYER`,r=[...this.getTop10(),{name:n,score:t}].sort((e,t)=>t.score-e.score).slice(0,10);return this.saves.save(`top10`,{entries:r}),r[0]&&r[0].score>this.store.get(`hiScore`,0)&&(this.store.set(`hiScore`,r[0].score),this.saves.save(`hiscore`,{hiScore:r[0].score})),r}registerScenes(){h2(this)}manifest(){return iv()}onPreload(e){e.manifest(this.manifest());for(let t of Object.keys(this.Sprites.sources))e.task(`sheet:`+t,()=>this.Sprites.preload(t));e.task(`cue:managed-stage-clear`,()=>this.Sounds.preload(`managed-stage-clear`))}launchCircus(e,t){this.managedBoot=!0,this.registerScenes(),this.mount(e,{deferStart:!0,shell:{title:`Circus Charlie`,filter:`pixelated`,brightness:100,storageKey:`circus`}});let n=this.launch(`title`),r=this.Assets.subscribe(e=>{e.phase===`active`&&(r(),this.onStatus?.(`Title screen ready — press A / Cross, Space or click to play!`),t?.(this.Viewport.Canvas))});return n}initialize(){return this.loading||=(this.onStatus?.(`Loading sprites and 8-bit audio...`),u1.load(this.manifest(),this.Sprites,this.Sounds).then(()=>{this.registerSprites(),this.assetsReady=!0}).catch(e=>{throw this.onStatus?.(`Could not load Circus assets: ${e.message||e}`),e})),this.loading}onReady(){if(this.managedBoot&&!this.assetsReady&&(this.registerSprites(),this.assetsReady=!0),!this.assetsReady)throw Error(`Call and await initialize() before mounting Circus.`);this.Input.bindAction(`left`,[`ArrowLeft`,`a`,`A`,{gamepadButton:14}]),this.Input.bindAction(`right`,[`ArrowRight`,`d`,`D`,{gamepadButton:15}]),this.Input.bindAction(`jump`,[` `,`ArrowUp`,`w`,`W`,`z`,`Z`]),this.Input.bindAction(`confirm`,[{gamepadButton:0}]),this.Input.bindAction(`menu`,[`p`,`P`,{gamepadButton:9}]),this.Input.bindAction(`restart`,[{gamepadButton:8}]),this.Input.bindAction(`previous`,[{gamepadButton:12}]),this.Input.bindAction(`next`,[{gamepadButton:13}]),this.managedBoot||(this.registerScenes(),this.Scenes.switchTo(`title`,this)),this.managedBoot||this.onStatus?.(`Title screen ready — press A / Cross, Space or click to play!`)}resetControls(){this.Input.setSuppressed(!0),this.Input.setSuppressed(!1)}onDisengaged(){this.UI.clear()}onKeyDown(e){let t=this.Scenes.Current;t?.Id===`stage-select`&&typeof t.handleKeyDown==`function`&&t.handleKeyDown(e.key)||e.key!==`m`&&e.key!==`M`||t?.Id===`gameover`&&t.enteringName||this.toggleMute()}registerSprites(){let e=(e,t,n)=>{e.frames.forEach((r,i)=>this.Sprites.addSprite(`${n}_${i}`,t,{source:t,spriteCoordinates:r.rect,renderOffset:{x:-r.pivot.x*e.renderScale,y:-r.pivot.y*e.renderScale},scale:e.renderScale}))};e(_2,`crowd`,`crowd`),e(g2,`performer`,`perf`),e(e4,`walker`,`walk`),e(t4,`ball`,`ball`),e(n4,`horse`,`horse`),e(r4,`monkey`,`monkey`),e(i4,`trapeze`,`trap`)}addScore(e){let t=this.store.increment(`score`,e);t>this.store.get(`hiScore`,0)&&(this.store.set(`hiScore`,t),this.saves.save(`hiscore`,{hiScore:t}))}toggleMute(){let e=!this.store.get(`muted`,!1);return this.store.set(`muted`,e),this.Sounds.setBusMuted(`master`,e),e}resetRunState(){this.store.set(`score`,0),this.store.set(`lives`,3),this.store.set(`stage`,1),this.store.set(`bonus`,5e3),this.store.set(`completedStages`,[!1,!1,!1,!1,!1]),this.store.set(`runWon`,!1)}isStageCompleted(e){return!!this.store.get(`completedStages`,[])[e-1]}areAllStagesCompleted(){let e=this.store.get(`completedStages`,[]);return[0,1,2,3,4].every(t=>!!e[t])}completeStage(e){if(e<1||e>5||this.isStageCompleted(e))return!1;let t=[...this.store.get(`completedStages`,[!1,!1,!1,!1,!1])];return t[e-1]=!0,this.store.set(`completedStages`,t),this.areAllStagesCompleted()&&this.store.set(`runWon`,!0),!0}async startStage(e=1,t=!1){if(this.isStageCompleted(e))return!1;t&&this.resetRunState(),this.store.set(`stage`,e),this.store.set(`bonus`,5e3),this.resetControls();let n=e===2||e===3?`bgm_stage2`:e===5?`bgm_stage5`:`bgm`;return this.Sounds.playMusic(n,{volume:.45}).catch(()=>{}),this.Scenes.switchTo(`stage${e}`,this,{type:`fade`,duration:.35}),!0}restartRun(){this.resetRunState(),this.resetControls(),this.Scenes.switchTo(`stage-select`,this,{type:`fade`,duration:.35})}drawHud(){let e=this.Viewport.Canvas2DContext;e.save();let t=e.createLinearGradient(0,0,0,38);t.addColorStop(0,`#0f172a`),t.addColorStop(1,`#020617`),e.fillStyle=t,e.fillRect(0,0,256,38),e.fillStyle=`#f59e0b`,e.fillRect(0,36,256,1.5),e.fillStyle=`rgba(251, 191, 36, 0.2)`,e.fillRect(0,34,256,2);let n=(t,n,r,i,a)=>{e.fillStyle=`rgba(15, 23, 42, 0.9)`,e.beginPath(),e.roundRect(t,n,r,i,4),e.fill(),e.strokeStyle=a,e.lineWidth=1,e.stroke()},r=e=>String(Math.floor(e)).padStart(6,`0`),i=r(this.store.get(`score`,0)),a=r(this.store.get(`hiScore`,0)),o=String(this.store.get(`stage`,1)).padStart(2,`0`),s=Math.max(0,Math.floor(this.store.get(`bonus`,0))),c=String(s).padStart(4,`0`),l=Math.max(0,this.store.get(`lives`,0));n(6,4,82,15,`rgba(56, 189, 248, 0.45)`),n(92,4,82,15,`rgba(251, 191, 36, 0.45)`),n(178,4,72,15,`rgba(244, 114, 182, 0.45)`),e.textBaseline=`middle`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#38bdf8`,e.fillText(`SCR`,10,11.5),e.fillStyle=`#fbbf24`,e.fillText(`HI`,97,11.5),e.fillStyle=`#f472b6`,e.fillText(`STG`,183,11.5),e.font=`bold 9px monospace`,e.textAlign=`right`,e.fillStyle=`#f8fafc`,e.fillText(i,84,12),e.fillStyle=`#fde047`,e.fillText(a,170,12),e.fillStyle=`#f8fafc`,e.fillText(o,245,12),n(6,21,168,12,`rgba(236, 72, 153, 0.35)`),e.textAlign=`left`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#f472b6`,e.fillText(`BONUS`,11,27.5),this.bonusBar.Value=s/5e3,this.bonusBar.draw(this.Viewport),e.textAlign=`right`,e.font=`bold 8px monospace`,e.fillStyle=`#fbcfe8`,e.fillText(c,169,27.5),n(178,21,72,12,`rgba(251, 113, 133, 0.45)`);let u=(t,n)=>{e.fillStyle=`#f43f5e`,e.fillRect(t+1,n,2,1),e.fillRect(t+4,n,2,1),e.fillRect(t,n+1,7,2),e.fillRect(t+1,n+3,5,1),e.fillRect(t+2,n+4,3,1),e.fillRect(t+3,n+5,1,1),e.fillStyle=`#ffe4e6`,e.fillRect(t+1,n+1,1,1)},d=Math.min(l,5);for(let e=0;e<d;e++)u(184+e*10,24);l>5?(e.textAlign=`right`,e.font=`bold 8px monospace`,e.fillStyle=`#fda4af`,e.fillText(`+${l-5}`,246,27.5)):l===0&&(e.textAlign=`center`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#94a3b8`,e.fillText(`LAST`,214,27.5)),e.restore()}};export{a4 as t};