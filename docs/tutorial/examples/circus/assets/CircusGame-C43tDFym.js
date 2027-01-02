const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./GLTFLoader-CAXjqv0X.js","./three.core-BGT_4tlv.js","./SkeletonUtils-BnWMezLO.js"])))=>i.map(i=>d[i]);
import{$ as e,$n as t,A as n,An as r,At as i,Bn as a,C as o,Cn as s,Ct as c,D as l,Dn as u,E as d,En as f,Et as p,F as m,Fn as h,H as g,Hn as _,It as v,J as y,Jn as b,L as x,Ln as S,Lt as C,M as w,Mn as T,N as E,Nn as D,Nt as O,O as k,Ot as A,P as j,Q as M,Qn as N,R as P,Rn as ee,S as te,St as F,T as I,Tn as ne,Tt as L,U as R,Wn as re,X as z,Xn as B,Yn as V,_ as ie,_n as ae,_t as oe,a as se,ar as ce,b as le,bn as ue,bt as de,c as fe,cr as pe,dr as me,dt as H,er as he,et as ge,f as _e,ft as ve,g as ye,gn as U,gt as W,h as be,i as G,ir as K,j as xe,jn as Se,jt as Ce,kn as we,l as q,lr as Te,lt as J,m as Y,mt as Ee,n as et,nr as tt,nt,o as rt,or as it,ot as at,p as ot,pt as st,q as ct,rr as lt,rt as ut,s as dt,sr as ft,st as pt,tr as mt,tt as ht,u as gt,ur as _t,ut as vt,v as yt,vt as bt,w as xt,wn as St,wt as Ct,x as wt,y as Tt,yt as Et,z as en,zn as tn}from"./three.core-BGT_4tlv.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function nn(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function rn(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},Z={common:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new J},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new J}},envmap:{envMap:{value:null},envMapRotation:{value:new J},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new J}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new J}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new J},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new J},normalScale:{value:new b(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new J},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new J}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new J}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new J}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0},uvTransform:{value:new J}},sprite:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},center:{value:new b(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new J},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0}}},an={basic:{uniforms:Te([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:Te([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:Te([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:Te([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:Te([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new Y(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:Te([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:Te([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:Te([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:Te([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:Te([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:Te([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new J},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new J}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distanceRGBA:{uniforms:Te([Z.common,Z.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distanceRGBA_vert,fragmentShader:X.distanceRGBA_frag},shadow:{uniforms:Te([Z.lights,Z.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};an.physical={uniforms:Te([an.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new J},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new J},clearcoatNormalScale:{value:new b(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new J},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new J},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new J},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new J},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new J},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new J},transmissionSamplerSize:{value:new b},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new J},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new J},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new J},anisotropyVector:{value:new b},anisotropyMap:{value:null},anisotropyMapTransform:{value:new J}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var on={r:0,b:0,g:0},sn=new d,cn=new vt;function ln(e,t,n,r,i,a,o){let s=new Y(0),c=a===!0?0:1,l,u,d=null,m=0,h=null;function g(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function _(t,n){t.getRGB(on,pe(e)),r.buffers.color.setClear(on.r,on.g,on.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,_(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,_(s,c)},render:function(t){let n=!1,i=g(t);i===null?_(s,c):i&&i.isColor&&(_(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=g(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new H(new fe(1,1,1),new f({name:`BackgroundCubeMaterial`,uniforms:K(an.backgroundCube.uniforms),vertexShader:an.backgroundCube.vertexShader,fragmentShader:an.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),sn.copy(n.backgroundRotation),sn.x*=-1,sn.y*=-1,sn.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(sn.y*=-1,sn.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(cn.makeRotationFromEuler(sn)),u.material.toneMapped=be.getTransfer(r.colorSpace)!==St,(d!==r||m!==r.version||h!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,m=r.version,h=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new H(new p(2,2),new f({name:`BackgroundMaterial`,uniforms:K(an.background.uniforms),vertexShader:an.background.vertexShader,fragmentShader:an.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=be.getTransfer(r.colorSpace)!==St,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||m!==r.version||h!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,m=r.version,h=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}}}function un(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=u(e.createVertexArray()),s[a]=c),c}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function dn(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function fn(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function pn(e){let t=this,n=null,r=0,i=!1,a=!1,o=new L,s=new J,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function mn(e){let n=new WeakMap;function r(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function i(e){let t=e.target;t.removeEventListener(`dispose`,i);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping;if(o===303||o===304){if(n.has(a))return r(n.get(a).texture,a.mapping);{let o=a.image;if(o&&o.height>0){let s=new t(o.height);return s.fromEquirectangularTexture(e,a),n.set(a,s),a.addEventListener(`dispose`,i),r(s.texture,a.mapping)}return null}}}return a},dispose:function(){n=new WeakMap}}}var hn=4,gn=[.125,.215,.35,.446,.526,.582],_n=20,vn=new c,yn=new Y,bn=null,xn=0,Sn=0,Cn=!1,wn=(1+Math.sqrt(5))/2,Tn=1/wn,En=[new V(-wn,Tn,0),new V(wn,Tn,0),new V(-Tn,0,wn),new V(Tn,0,wn),new V(0,wn,-Tn),new V(0,wn,Tn),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)],er=new V,tr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=er}=i;bn=this._renderer.getRenderTarget(),xn=this._renderer.getActiveCubeFace(),Sn=this._renderer.getActiveMipmapLevel(),Cn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=or(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(bn,xn,Sn),this._renderer.xr.enabled=Cn,e.scissorTest=!1,ir(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),bn=this._renderer.getRenderTarget(),xn=this._renderer.getActiveCubeFace(),Sn=this._renderer.getActiveMipmapLevel(),Cn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),n=4*this._cubeSize,r={magFilter:e,minFilter:e,generateMipmaps:!1,type:m,format:C,colorSpace:nt,depthBuffer:!1},i=rr(t,n,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==n){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=rr(t,n,r);let{_lodMax:e}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=nr(e)),this._blurMaterial=ar(e,t,n)}return i}_compileMaterial(e){let t=new H(this._lodPlanes[0],e);this._renderer.compile(t,vn)}_sceneToCubeUV(e,t,n,r,i){let a=new Ct(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(yn),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null));let d=new ve({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),f=new H(new fe,d),p=!1,m=e.background;m?m.isColor&&(d.color.copy(m),e.background=null,p=!0):(d.color.copy(yn),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;ir(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(f,a),c.render(e,a)}f.geometry.dispose(),f.material.dispose(),c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=sr()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=or());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new H(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;ir(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,vn)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=En[(r-t-1)%En.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new H(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):_n;m>_n&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${_n}`);let h=[],g=0;for(let e=0;e<_n;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];ir(t,3*v*(r>_-hn?r-_+hn:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,vn)}};function nr(e){let t=[],n=[],r=[],i=e,a=e-hn+1+gn.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-hn?s=gn[o-e+hn-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new gt;h.setAttribute(`position`,new q(f,3)),h.setAttribute(`uv`,new q(p,2)),h.setAttribute(`faceIndex`,new q(m,1)),t.push(h),i>hn&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function rr(e,t,n){let r=new he(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function ir(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function ar(e,t,n){let r=new Float32Array(_n),i=new V(0,1,0);return new f({name:`SphericalGaussianBlur`,defines:{n:_n,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:cr(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function or(){return new f({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:cr(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function sr(){return new f({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:cr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function cr(){return`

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
	`}function lr(e){let t=new WeakMap,n=null;function r(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(a){if(a&&a.isTexture){let o=a.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){let o=t.get(a),l=o===void 0?0:o.texture.pmremVersion;if(a.isRenderTargetTexture&&a.pmremVersion!==l)return n===null&&(n=new tr(e)),o=s?n.fromEquirectangular(a,o):n.fromCubemap(a,o),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),o.texture;if(o!==void 0)return o.texture;{let l=a.image;return s&&l&&l.height>0||c&&l&&r(l)?(n===null&&(n=new tr(e)),o=s?n.fromEquirectangular(a):n.fromCubemap(a),o.texture.pmremVersion=a.pmremVersion,t.set(a,o),a.addEventListener(`dispose`,i),o.texture):null}}}return a},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function ur(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&me(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function dr(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(lt(n)?ee:S)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function fr(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function pr(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function mr(e,t,r){let i=new WeakMap,a=new B;return{update:function(o,s,c){let l=o.morphTargetInfluences,u=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,d=u===void 0?0:u.length,f=i.get(s);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=s.morphAttributes.position!==void 0,r=s.morphAttributes.normal!==void 0,o=s.morphAttributes.color!==void 0,c=s.morphAttributes.position||[],l=s.morphAttributes.normal||[],u=s.morphAttributes.color||[],p=0;e===!0&&(p=1),r===!0&&(p=2),o===!0&&(p=3);let m=s.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new Tt(g,m,h,d);_.type=n,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let n=c[t],i=l[t],s=u[t],d=m*h*4*t;for(let t=0;t<n.count;t++){let c=t*v;e===!0&&(a.fromBufferAttribute(n,t),g[d+c+0]=a.x,g[d+c+1]=a.y,g[d+c+2]=a.z,g[d+c+3]=0),r===!0&&(a.fromBufferAttribute(i,t),g[d+c+4]=a.x,g[d+c+5]=a.y,g[d+c+6]=a.z,g[d+c+7]=0),o===!0&&(a.fromBufferAttribute(s,t),g[d+c+8]=a.x,g[d+c+9]=a.y,g[d+c+10]=a.z,g[d+c+11]=s.itemSize===4?a.w:1)}}f={count:d,texture:_,size:new b(m,h)},i.set(s,f);function y(){_.dispose(),i.delete(s),s.removeEventListener(`dispose`,y)}s.addEventListener(`dispose`,y)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(e,`morphTexture`,o.morphTexture,r);else{let t=0;for(let e=0;e<l.length;e++)t+=l[e];let n=s.morphTargetsRelative?1:1-t;c.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),c.getUniforms().setValue(e,`morphTargetInfluences`,l)}c.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,r),c.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function hr(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var gr=new h,_r=new o(1,1),vr=new Tt,yr=new yt,br=new ie,xr=[],Sr=[],Cr=new Float32Array(16),wr=new Float32Array(9),Tr=new Float32Array(4);function Er(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=xr[i];if(a===void 0&&(a=new Float32Array(i),xr[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ei(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ti(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ni(e,t){let n=Sr[t];n===void 0&&(n=new Int32Array(t),Sr[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ri(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function ii(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ei(n,t))return;e.uniform2fv(this.addr,t),ti(n,t)}}function ai(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ei(n,t))return;e.uniform3fv(this.addr,t),ti(n,t)}}function oi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ei(n,t))return;e.uniform4fv(this.addr,t),ti(n,t)}}function si(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ei(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ti(n,t)}else{if(ei(n,r))return;Tr.set(r),e.uniformMatrix2fv(this.addr,!1,Tr),ti(n,r)}}function ci(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ei(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ti(n,t)}else{if(ei(n,r))return;wr.set(r),e.uniformMatrix3fv(this.addr,!1,wr),ti(n,r)}}function li(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ei(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ti(n,t)}else{if(ei(n,r))return;Cr.set(r),e.uniformMatrix4fv(this.addr,!1,Cr),ti(n,r)}}function ui(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function di(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ei(n,t))return;e.uniform2iv(this.addr,t),ti(n,t)}}function fi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ei(n,t))return;e.uniform3iv(this.addr,t),ti(n,t)}}function pi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ei(n,t))return;e.uniform4iv(this.addr,t),ti(n,t)}}function mi(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function hi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ei(n,t))return;e.uniform2uiv(this.addr,t),ti(n,t)}}function gi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ei(n,t))return;e.uniform3uiv(this.addr,t),ti(n,t)}}function _i(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ei(n,t))return;e.uniform4uiv(this.addr,t),ti(n,t)}}function vi(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(_r.compareFunction=515,a=_r):a=gr,n.setTexture2D(t||a,i)}function yi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||yr,i)}function bi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||br,i)}function xi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||vr,i)}function Si(e){switch(e){case 5126:return ri;case 35664:return ii;case 35665:return ai;case 35666:return oi;case 35674:return si;case 35675:return ci;case 35676:return li;case 5124:case 35670:return ui;case 35667:case 35671:return di;case 35668:case 35672:return fi;case 35669:case 35673:return pi;case 5125:return mi;case 36294:return hi;case 36295:return gi;case 36296:return _i;case 35678:case 36198:case 36298:case 36306:case 35682:return vi;case 35679:case 36299:case 36307:return yi;case 35680:case 36300:case 36308:case 36293:return bi;case 36289:case 36303:case 36311:case 36292:return xi}}function Ci(e,t){e.uniform1fv(this.addr,t)}function wi(e,t){let n=Er(t,this.size,2);e.uniform2fv(this.addr,n)}function Ti(e,t){let n=Er(t,this.size,3);e.uniform3fv(this.addr,n)}function Ei(e,t){let n=Er(t,this.size,4);e.uniform4fv(this.addr,n)}function ea(e,t){let n=Er(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ta(e,t){let n=Er(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function na(e,t){let n=Er(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function ra(e,t){e.uniform1iv(this.addr,t)}function ia(e,t){e.uniform2iv(this.addr,t)}function aa(e,t){e.uniform3iv(this.addr,t)}function oa(e,t){e.uniform4iv(this.addr,t)}function sa(e,t){e.uniform1uiv(this.addr,t)}function ca(e,t){e.uniform2uiv(this.addr,t)}function la(e,t){e.uniform3uiv(this.addr,t)}function ua(e,t){e.uniform4uiv(this.addr,t)}function da(e,t,n){let r=this.cache,i=t.length,a=ni(n,i);ei(r,a)||(e.uniform1iv(this.addr,a),ti(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||gr,a[e])}function fa(e,t,n){let r=this.cache,i=t.length,a=ni(n,i);ei(r,a)||(e.uniform1iv(this.addr,a),ti(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||yr,a[e])}function pa(e,t,n){let r=this.cache,i=t.length,a=ni(n,i);ei(r,a)||(e.uniform1iv(this.addr,a),ti(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||br,a[e])}function ma(e,t,n){let r=this.cache,i=t.length,a=ni(n,i);ei(r,a)||(e.uniform1iv(this.addr,a),ti(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||vr,a[e])}function ha(e){switch(e){case 5126:return Ci;case 35664:return wi;case 35665:return Ti;case 35666:return Ei;case 35674:return ea;case 35675:return ta;case 35676:return na;case 5124:case 35670:return ra;case 35667:case 35671:return ia;case 35668:case 35672:return aa;case 35669:case 35673:return oa;case 5125:return sa;case 36294:return ca;case 36295:return la;case 36296:return ua;case 35678:case 36198:case 36298:case 36306:case 35682:return da;case 35679:case 36299:case 36307:return fa;case 35680:case 36300:case 36308:case 36293:return pa;case 36289:case 36303:case 36311:case 36292:return ma}}var ga=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Si(t.type)}},_a=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ha(t.type)}},va=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ya=/(\w+)(\])?(\[|\.)?/g;function ba(e,t){e.seq.push(t),e.map[t.id]=t}function xa(e,t,n){let r=e.name,i=r.length;for(ya.lastIndex=0;;){let a=ya.exec(r),o=ya.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ba(n,l===void 0?new ga(s,e,t):new _a(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new va(s),ba(n,e)),n=e}}}var Sa=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);xa(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Ca(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var wa=37297,Ta=0;function Ea(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var eo=new J;function to(e){be._getMatrix(eo,be.workingColorSpace,e);let t=`mat3( ${eo.elements.map(e=>e.toFixed(4))} )`;switch(be.getTransfer(e)){case ut:return[t,`LinearTransferOETF`];case St:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function no(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Ea(e.getShaderSource(t),r)}return i}function ro(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var io=new V;function ao(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function oo(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function so(e){return e!==``}function co(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function lo(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var uo=/^[ \t]*#include +<([\w\d./]+)>/gm;function fo(e){return e.replace(uo,mo)}var po=new Map;function mo(e,t){let n=X[t];if(n===void 0){let e=po.get(t);if(e!==void 0)n=X[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return fo(n)}var ho=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function go(e){return e.replace(ho,_o)}function _o(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function vo(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}function yo(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function bo(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function xo(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function So(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Co(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=yo(n),d=bo(n),f=xo(n),p=So(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(so).join(`
`),h=ao(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(so).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(so).join(`
`)).length>0&&(v+=`
`)):(_=[vo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(so).join(`
`),v=[vo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:ro(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,function(e,t){let n=to(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(be.getLuminanceCoefficients(io),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${io.x.toFixed(4)}, ${io.y.toFixed(4)}, ${io.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(so).join(`
`)),s=fo(s),s=co(s,n),s=lo(s,n),c=fo(c),c=co(c,n),c=lo(c,n),s=go(s),c=go(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=Ca(a,a.VERTEX_SHADER,b),C=Ca(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g)||``,r=a.getShaderInfoLog(S)||``,i=a.getShaderInfoLog(C)||``,o=n.trim(),s=r.trim(),c=i.trim(),l=!0,u=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=no(a,S,`vertex`),n=no(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:_},fragmentShader:{log:c,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new Sa(a,g),E=oo(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,wa)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ta++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var wo=0,To=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Eo(e),t.set(e,n)),n}},Eo=class{constructor(e){this.id=wo++,this.code=e,this.usedTimes=0}};function es(e,t,n,r,i,a,o){let s=new ct,c=new To,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),t.gradientMap&&s.enable(22),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),e.push(s.mask)}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=an[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=_.isInstancedMesh===!0,P=_.isBatchedMesh===!0,ee=!!a.map,te=!!a.matcap,F=!!x,I=!!a.aoMap,ne=!!a.lightMap,L=!!a.bumpMap,R=!!a.normalMap,re=!!a.displacementMap,z=!!a.emissiveMap,B=!!a.metalnessMap,V=!!a.roughnessMap,ie=a.anisotropy>0,ae=a.clearcoat>0,oe=a.dispersion>0,se=a.iridescence>0,ce=a.sheen>0,le=a.transmission>0,ue=ie&&!!a.anisotropyMap,de=ae&&!!a.clearcoatMap,fe=ae&&!!a.clearcoatNormalMap,pe=ae&&!!a.clearcoatRoughnessMap,me=se&&!!a.iridescenceMap,H=se&&!!a.iridescenceThicknessMap,he=ce&&!!a.sheenColorMap,ge=ce&&!!a.sheenRoughnessMap,_e=!!a.specularMap,ve=!!a.specularColorMap,ye=!!a.specularIntensityMap,U=le&&!!a.transmissionMap,W=le&&!!a.thicknessMap,G=!!a.gradientMap,K=!!a.alphaMap,xe=a.alphaTest>0,Se=!!a.alphaHash,Ce=!!a.extensions,we=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(we=e.toneMapping);let q={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:P,batchingColor:P&&_._colorsTexture!==null,instancing:N,instancingColor:N&&_.instanceColor!==null,instancingMorph:N&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:nt,alphaToCoverage:!!a.alphaToCoverage,map:ee,matcap:te,envMap:F,envMapMode:F&&x.mapping,envMapCubeUVHeight:S,aoMap:I,lightMap:ne,bumpMap:L,normalMap:R,displacementMap:f&&re,emissiveMap:z,normalMapObjectSpace:R&&a.normalMapType===1,normalMapTangentSpace:R&&a.normalMapType===0,metalnessMap:B,roughnessMap:V,anisotropy:ie,anisotropyMap:ue,clearcoat:ae,clearcoatMap:de,clearcoatNormalMap:fe,clearcoatRoughnessMap:pe,dispersion:oe,iridescence:se,iridescenceMap:me,iridescenceThicknessMap:H,sheen:ce,sheenColorMap:he,sheenRoughnessMap:ge,specularMap:_e,specularColorMap:ve,specularIntensityMap:ye,transmission:le,transmissionMap:U,thicknessMap:W,gradientMap:G,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:K,alphaTest:xe,alphaHash:Se,combine:a.combine,mapUv:ee&&h(a.map.channel),aoMapUv:I&&h(a.aoMap.channel),lightMapUv:ne&&h(a.lightMap.channel),bumpMapUv:L&&h(a.bumpMap.channel),normalMapUv:R&&h(a.normalMap.channel),displacementMapUv:re&&h(a.displacementMap.channel),emissiveMapUv:z&&h(a.emissiveMap.channel),metalnessMapUv:B&&h(a.metalnessMap.channel),roughnessMapUv:V&&h(a.roughnessMap.channel),anisotropyMapUv:ue&&h(a.anisotropyMap.channel),clearcoatMapUv:de&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:fe&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:pe&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:H&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:he&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:ge&&h(a.sheenRoughnessMap.channel),specularMapUv:_e&&h(a.specularMap.channel),specularColorMapUv:ve&&h(a.specularColorMap.channel),specularIntensityMapUv:ye&&h(a.specularIntensityMap.channel),transmissionMapUv:U&&h(a.transmissionMap.channel),thicknessMapUv:W&&h(a.thicknessMap.channel),alphaMapUv:K&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(R||ie),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(ee||K),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0&&a.wireframe===!1,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:we,decodeVideoTexture:ee&&a.map.isVideoTexture===!0&&be.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:z&&a.emissiveMap.isVideoTexture===!0&&be.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:Ce&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ce&&a.extensions.multiDraw===!0||P)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return q.vertexUv1s=l.has(1),q.vertexUv2s=l.has(2),q.vertexUv3s=l.has(3),l.clear(),q},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=an[t];n=tn.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new Co(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function ts(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function ns(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function rs(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function is(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||ns),r.length>1&&r.sort(t||rs),i.length>1&&i.sort(t||rs)}}}function as(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new is,e.set(t,[i])):n>=r.length?(i=new is,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function os(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new V,color:new Y};break;case`SpotLight`:n={position:new V,direction:new V,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}function ss(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new b};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new b,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var cs=0;function ls(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function us(e){let t=new os,n=ss(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new V);let i=new V,a=new vt,o=new vt;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(ls);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=cs++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function ds(e){let t=new us(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function fs(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new ds(e),t.set(n,[a])):r>=i.length?(a=new ds(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var ps=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ms=`uniform sampler2D shadow_pass;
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
}`;function hs(e,t,n){let r=new w,i=new b,a=new b,o=new B,s=new st({depthPacking:v}),c=new Ee,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},p=new f({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new b},radius:{value:4}},vertexShader:ps,fragmentShader:ms}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new gt;h.setAttribute(`position`,new q(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new H(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let y=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=y!==3&&this.type===3,m=y===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:bt,magFilter:bt};d.map!==null&&d.map.dispose(),d.map=new he(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),C(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&x(d,s),d.needsUpdate=!1}y=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,d)};function x(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new he(i.x,i.y)),p.uniforms.shadow_pass.value=n.map.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function S(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,T)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function C(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=S(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=S(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)C(c[e],i,a,o,s)}function T(e){e.target.removeEventListener(`dispose`,T);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var gs={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function _s(e,t){let n=new function(){let t=!1,n=new B,r=null,i=new B(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?L(e.DEPTH_TEST):R(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=gs[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?L(e.STENCIL_TEST):R(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new Y(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let M=null,N={},P=e.getParameter(e.SCISSOR_BOX),ee=e.getParameter(e.VIEWPORT),te=new B().fromArray(P),F=new B().fromArray(ee);function I(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ne={};ne[e.TEXTURE_2D]=I(e.TEXTURE_2D,e.TEXTURE_2D,1),ne[e.TEXTURE_CUBE_MAP]=I(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[e.TEXTURE_2D_ARRAY]=I(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ne[e.TEXTURE_3D]=I(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),L(e.DEPTH_TEST),r.setFunc(3),ie(!1),ae(1),L(e.CULL_FACE),V(0);function L(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function R(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let re={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};re[103]=e.MIN,re[104]=e.MAX;let z={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function V(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(R(e.BLEND),f=!1);else if(f===!1&&(L(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:console.error(`THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:console.error(`THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(re[n],re[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(z[r],z[i],z[o],z[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function ie(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function ae(t){t===0?R(e.CULL_FACE):(L(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function oe(t,n,r){t?(L(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):R(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:L,disable:R,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:V,setMaterial:function(t,a){t.side===2?R(e.CULL_FACE):L(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ie(o),t.blending===1&&t.transparent===!1?V(0):V(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),oe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?L(e.SAMPLE_ALPHA_TO_COVERAGE):R(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ie,setCullFace:ae,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:oe,setScissorTest:function(t){t?L(e.SCISSOR_TEST):R(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+O-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ne[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){te.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),te.copy(t))},viewport:function(t){F.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),F.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},M=null,N={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new Y(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,te.set(0,0,e.canvas.width,e.canvas.height),F.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function vs(t,n,r,i,a,o,s){let c=n.has(`WEBGL_multisampled_render_to_texture`)?n.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new b,d=new WeakMap,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):it(`canvas`)}function g(e,t,n){let r=1,i=fe(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(e){t.generateMipmap(e)}function y(e){return e.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?t.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function x(e,r,i,a,o=!1){if(e!==null){if(t[e]!==void 0)return t[e];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let s=r;if(r===t.RED&&(i===t.FLOAT&&(s=t.R32F),i===t.HALF_FLOAT&&(s=t.R16F),i===t.UNSIGNED_BYTE&&(s=t.R8)),r===t.RED_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.R8UI),i===t.UNSIGNED_SHORT&&(s=t.R16UI),i===t.UNSIGNED_INT&&(s=t.R32UI),i===t.BYTE&&(s=t.R8I),i===t.SHORT&&(s=t.R16I),i===t.INT&&(s=t.R32I)),r===t.RG&&(i===t.FLOAT&&(s=t.RG32F),i===t.HALF_FLOAT&&(s=t.RG16F),i===t.UNSIGNED_BYTE&&(s=t.RG8)),r===t.RG_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.RG8UI),i===t.UNSIGNED_SHORT&&(s=t.RG16UI),i===t.UNSIGNED_INT&&(s=t.RG32UI),i===t.BYTE&&(s=t.RG8I),i===t.SHORT&&(s=t.RG16I),i===t.INT&&(s=t.RG32I)),r===t.RGB_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.RGB8UI),i===t.UNSIGNED_SHORT&&(s=t.RGB16UI),i===t.UNSIGNED_INT&&(s=t.RGB32UI),i===t.BYTE&&(s=t.RGB8I),i===t.SHORT&&(s=t.RGB16I),i===t.INT&&(s=t.RGB32I)),r===t.RGBA_INTEGER&&(i===t.UNSIGNED_BYTE&&(s=t.RGBA8UI),i===t.UNSIGNED_SHORT&&(s=t.RGBA16UI),i===t.UNSIGNED_INT&&(s=t.RGBA32UI),i===t.BYTE&&(s=t.RGBA8I),i===t.SHORT&&(s=t.RGBA16I),i===t.INT&&(s=t.RGBA32I)),r===t.RGB&&(i===t.UNSIGNED_INT_5_9_9_9_REV&&(s=t.RGB9_E5),i===t.UNSIGNED_INT_10F_11F_11F_REV&&(s=t.R11F_G11F_B10F)),r===t.RGBA){let e=o?ut:be.getTransfer(a);i===t.FLOAT&&(s=t.RGBA32F),i===t.HALF_FLOAT&&(s=t.RGBA16F),i===t.UNSIGNED_BYTE&&(s=e===`srgb`?t.SRGB8_ALPHA8:t.RGBA8),i===t.UNSIGNED_SHORT_4_4_4_4&&(s=t.RGBA4),i===t.UNSIGNED_SHORT_5_5_5_1&&(s=t.RGB5_A1)}return(s===t.R16F||s===t.R32F||s===t.RG16F||s===t.RG32F||s===t.RGBA16F||s===t.RGBA32F)&&n.get(`EXT_color_buffer_float`),s}function S(e,n){let r;return e?n===null||n===1014||n===1020?r=t.DEPTH24_STENCIL8:n===1015?r=t.DEPTH32F_STENCIL8:n===1012&&(r=t.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=t.DEPTH_COMPONENT24:n===1015?r=t.DEPTH_COMPONENT32F:n===1012&&(r=t.DEPTH_COMPONENT16),r}function C(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),E(t),t.isVideoTexture&&d.delete(t)}function T(e){let t=e.target;t.removeEventListener(`dispose`,T),O(t)}function E(e){let t=i.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=p.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&D(e),Object.keys(r).length===0&&p.delete(n)}i.remove(e)}function D(e){let n=i.get(e);t.deleteTexture(n.__webglTexture);let r=e.source,a=p.get(r);delete a[n.__cacheKey],s.memory.textures--}function O(e){let n=i.get(e);if(e.depthTexture&&(e.depthTexture.dispose(),i.remove(e.depthTexture)),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(n.__webglFramebuffer[e]))for(let r=0;r<n.__webglFramebuffer[e].length;r++)t.deleteFramebuffer(n.__webglFramebuffer[e][r]);else t.deleteFramebuffer(n.__webglFramebuffer[e]);n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer[e])}else{if(Array.isArray(n.__webglFramebuffer))for(let e=0;e<n.__webglFramebuffer.length;e++)t.deleteFramebuffer(n.__webglFramebuffer[e]);else t.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&t.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let e=0;e<n.__webglColorRenderbuffer.length;e++)n.__webglColorRenderbuffer[e]&&t.deleteRenderbuffer(n.__webglColorRenderbuffer[e]);n.__webglDepthRenderbuffer&&t.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,n=r.length;e<n;e++){let n=i.get(r[e]);n.__webglTexture&&(t.deleteTexture(n.__webglTexture),s.memory.textures--),i.remove(r[e])}i.remove(e)}let k=0;function A(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function j(e,n){let a=i.get(e);if(e.isVideoTexture&&function(e){let t=s.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&a.__version!==e.version){let t=e.image;if(t===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(t.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{L(a,e,n);return}}else e.isExternalTexture&&(a.__webglTexture=e.sourceTexture?e.sourceTexture:null);r.bindTexture(t.TEXTURE_2D,a.__webglTexture,t.TEXTURE0+n)}let M={[ue]:t.REPEAT,[ot]:t.CLAMP_TO_EDGE,[oe]:t.MIRRORED_REPEAT},N={[bt]:t.NEAREST,[de]:t.NEAREST_MIPMAP_NEAREST,[Et]:t.NEAREST_MIPMAP_LINEAR,[e]:t.LINEAR,[ht]:t.LINEAR_MIPMAP_NEAREST,[ge]:t.LINEAR_MIPMAP_LINEAR},P={512:t.NEVER,519:t.ALWAYS,513:t.LESS,515:t.LEQUAL,514:t.EQUAL,518:t.GEQUAL,516:t.GREATER,517:t.NOTEQUAL};function ee(e,r){if(r.type===1015&&n.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),t.texParameteri(e,t.TEXTURE_WRAP_S,M[r.wrapS]),t.texParameteri(e,t.TEXTURE_WRAP_T,M[r.wrapT]),(e===t.TEXTURE_3D||e===t.TEXTURE_2D_ARRAY)&&t.texParameteri(e,t.TEXTURE_WRAP_R,M[r.wrapR]),t.texParameteri(e,t.TEXTURE_MAG_FILTER,N[r.magFilter]),t.texParameteri(e,t.TEXTURE_MIN_FILTER,N[r.minFilter]),r.compareFunction&&(t.texParameteri(e,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(e,t.TEXTURE_COMPARE_FUNC,P[r.compareFunction])),n.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&n.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||i.get(r).__currentAnisotropy){let o=n.get(`EXT_texture_filter_anisotropic`);t.texParameterf(e,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,a.getMaxAnisotropy())),i.get(r).__currentAnisotropy=r.anisotropy}}}function F(e,n){let r=!1;e.__webglInit===void 0&&(e.__webglInit=!0,n.addEventListener(`dispose`,w));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let o=A(n);if(o!==e.__cacheKey){a[o]===void 0&&(a[o]={texture:t.createTexture(),usedTimes:0},s.memory.textures++,r=!0),a[o].usedTimes++;let i=a[e.__cacheKey];i!==void 0&&(a[e.__cacheKey].usedTimes--,i.usedTimes===0&&D(n)),e.__cacheKey=o,e.__webglTexture=a[o].texture}return r}function I(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ne(e,n,i,a){let o=e.updateRanges;if(o.length===0)r.texSubImage2D(t.TEXTURE_2D,0,0,0,n.width,n.height,i,a,n.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],r=o[e],i=t.start+t.count,a=I(r.start,n.width,4),c=I(t.start,n.width,4);r.start<=i+1&&a===c&&I(r.start+r.count-1,n.width,4)===a?t.count=Math.max(t.count,r.start+r.count-t.start):(++s,o[s]=r)}o.length=s+1;let c=t.getParameter(t.UNPACK_ROW_LENGTH),l=t.getParameter(t.UNPACK_SKIP_PIXELS),u=t.getParameter(t.UNPACK_SKIP_ROWS);t.pixelStorei(t.UNPACK_ROW_LENGTH,n.width);for(let e=0,s=o.length;e<s;e++){let s=o[e],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%n.width,d=Math.floor(c/n.width),f=l;t.pixelStorei(t.UNPACK_SKIP_PIXELS,u),t.pixelStorei(t.UNPACK_SKIP_ROWS,d),r.texSubImage2D(t.TEXTURE_2D,0,u,d,f,1,i,a,n.data)}e.clearUpdateRanges(),t.pixelStorei(t.UNPACK_ROW_LENGTH,c),t.pixelStorei(t.UNPACK_SKIP_PIXELS,l),t.pixelStorei(t.UNPACK_SKIP_ROWS,u)}}function L(e,n,s){let c=t.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(c=t.TEXTURE_2D_ARRAY),n.isData3DTexture&&(c=t.TEXTURE_3D);let l=F(e,n),u=n.source;r.bindTexture(c,e.__webglTexture,t.TEXTURE0+s);let d=i.get(u);if(u.version!==d.__version||l===!0){r.activeTexture(t.TEXTURE0+s);let e=be.getPrimaries(be.workingColorSpace),i=n.colorSpace===``?null:be.getPrimaries(n.colorSpace),f=n.colorSpace===``||e===i?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,n.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,n.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=g(n.image,!1,a.maxTextureSize);p=le(n,p);let m=o.convert(n.format,n.colorSpace),h=o.convert(n.type),y=x(n.internalFormat,m,h,n.colorSpace,n.isVideoTexture);ee(c,n);let b,w=n.mipmaps,T=n.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=C(n,p);if(n.isDepthTexture)y=S(n.format===te,n.type),E&&(T?r.texStorage2D(t.TEXTURE_2D,1,y,p.width,p.height):r.texImage2D(t.TEXTURE_2D,0,y,p.width,p.height,0,m,h,null));else if(n.isDataTexture){if(w.length>0){T&&E&&r.texStorage2D(t.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let e=0,n=w.length;e<n;e++)b=w[e],T?D&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,b.width,b.height,m,h,b.data):r.texImage2D(t.TEXTURE_2D,e,y,b.width,b.height,0,m,h,b.data);n.generateMipmaps=!1}else T?(E&&r.texStorage2D(t.TEXTURE_2D,O,y,p.width,p.height),D&&ne(n,p,m,h)):r.texImage2D(t.TEXTURE_2D,0,y,p.width,p.height,0,m,h,p.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){T&&E&&r.texStorage3D(t.TEXTURE_2D_ARRAY,O,y,w[0].width,w[0].height,p.depth);for(let e=0,i=w.length;e<i;e++)if(b=w[e],n.format!==1023){if(m!==null){if(T){if(D){if(n.layerUpdates.size>0){let i=ft(b.width,b.height,n.format,n.type);for(let a of n.layerUpdates){let n=b.data.subarray(a*i/b.data.BYTES_PER_ELEMENT,(a+1)*i/b.data.BYTES_PER_ELEMENT);r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,a,b.width,b.height,1,m,n)}n.clearLayerUpdates()}else r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,0,b.width,b.height,p.depth,m,b.data)}}else r.compressedTexImage3D(t.TEXTURE_2D_ARRAY,e,y,b.width,b.height,p.depth,0,b.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&r.texSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,0,b.width,b.height,p.depth,m,h,b.data):r.texImage3D(t.TEXTURE_2D_ARRAY,e,y,b.width,b.height,p.depth,0,m,h,b.data)}else{T&&E&&r.texStorage2D(t.TEXTURE_2D,O,y,w[0].width,w[0].height);for(let e=0,i=w.length;e<i;e++)b=w[e],n.format===1023?T?D&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,b.width,b.height,m,h,b.data):r.texImage2D(t.TEXTURE_2D,e,y,b.width,b.height,0,m,h,b.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&r.compressedTexSubImage2D(t.TEXTURE_2D,e,0,0,b.width,b.height,m,b.data):r.compressedTexImage2D(t.TEXTURE_2D,e,y,b.width,b.height,0,b.data)}}else if(n.isDataArrayTexture){if(T){if(E&&r.texStorage3D(t.TEXTURE_2D_ARRAY,O,y,p.width,p.height,p.depth),D){if(n.layerUpdates.size>0){let e=ft(p.width,p.height,n.format,n.type);for(let i of n.layerUpdates){let n=p.data.subarray(i*e/p.data.BYTES_PER_ELEMENT,(i+1)*e/p.data.BYTES_PER_ELEMENT);r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,i,p.width,p.height,1,m,h,n)}n.clearLayerUpdates()}else r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)}}else r.texImage3D(t.TEXTURE_2D_ARRAY,0,y,p.width,p.height,p.depth,0,m,h,p.data)}else if(n.isData3DTexture)T?(E&&r.texStorage3D(t.TEXTURE_3D,O,y,p.width,p.height,p.depth),D&&r.texSubImage3D(t.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)):r.texImage3D(t.TEXTURE_3D,0,y,p.width,p.height,p.depth,0,m,h,p.data);else if(n.isFramebufferTexture){if(E){if(T)r.texStorage2D(t.TEXTURE_2D,O,y,p.width,p.height);else{let e=p.width,n=p.height;for(let i=0;i<O;i++)r.texImage2D(t.TEXTURE_2D,i,y,e,n,0,m,h,null),e>>=1,n>>=1}}}else if(w.length>0){if(T&&E){let e=fe(w[0]);r.texStorage2D(t.TEXTURE_2D,O,y,e.width,e.height)}for(let e=0,n=w.length;e<n;e++)b=w[e],T?D&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,m,h,b):r.texImage2D(t.TEXTURE_2D,e,y,m,h,b);n.generateMipmaps=!1}else if(T){if(E){let e=fe(p);r.texStorage2D(t.TEXTURE_2D,O,y,e.width,e.height)}D&&r.texSubImage2D(t.TEXTURE_2D,0,0,0,m,h,p)}else r.texImage2D(t.TEXTURE_2D,0,y,m,h,p);_(n)&&v(c),d.__version=u.version,n.onUpdate&&n.onUpdate(n)}e.__version=n.version}function R(e,n,s){if(n.image.length!==6)return;let c=F(e,n),l=n.source;r.bindTexture(t.TEXTURE_CUBE_MAP,e.__webglTexture,t.TEXTURE0+s);let u=i.get(l);if(l.version!==u.__version||c===!0){r.activeTexture(t.TEXTURE0+s);let e=be.getPrimaries(be.workingColorSpace),i=n.colorSpace===``?null:be.getPrimaries(n.colorSpace),d=n.colorSpace===``||e===i?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,n.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,n.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=n.isCompressedTexture||n.image[0].isCompressedTexture,p=n.image[0]&&n.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(n.image[e],!0,a.maxCubemapSize):m[e]=p?n.image[e].image:n.image[e],m[e]=le(n,m[e]);let h=m[0],y=o.convert(n.format,n.colorSpace),b=o.convert(n.type),S=x(n.internalFormat,y,b,n.colorSpace),w=n.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=C(n,h),O;if(ee(t.TEXTURE_CUBE_MAP,n),f){w&&T&&r.texStorage2D(t.TEXTURE_CUBE_MAP,D,S,h.width,h.height);for(let e=0;e<6;e++){O=m[e].mipmaps;for(let i=0;i<O.length;i++){let a=O[i];n.format===1023?w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,0,0,a.width,a.height,y,b,a.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,S,a.width,a.height,0,y,b,a.data):y===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&r.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,0,0,a.width,a.height,y,a.data):r.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,S,a.width,a.height,0,a.data)}}}else{if(O=n.mipmaps,w&&T){O.length>0&&D++;let e=fe(m[0]);r.texStorage2D(t.TEXTURE_CUBE_MAP,D,S,e.width,e.height)}for(let e=0;e<6;e++)if(p){w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,y,b,m[e].data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,S,m[e].width,m[e].height,0,y,b,m[e].data);for(let n=0;n<O.length;n++){let i=O[n].image[e].image;w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,i.width,i.height,y,b,i.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,S,i.width,i.height,0,y,b,i.data)}}else{w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,y,b,m[e]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,S,y,b,m[e]);for(let n=0;n<O.length;n++){let i=O[n];w?E&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,y,b,i.image[e]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,S,y,b,i.image[e])}}}_(n)&&v(t.TEXTURE_CUBE_MAP),u.__version=l.version,n.onUpdate&&n.onUpdate(n)}e.__version=n.version}function re(e,n,a,s,l,u){let d=o.convert(a.format,a.colorSpace),f=o.convert(a.type),p=x(a.internalFormat,d,f,a.colorSpace),m=i.get(n),h=i.get(a);if(h.__renderTarget=n,!m.__hasExternalTextures){let e=Math.max(1,n.width>>u),i=Math.max(1,n.height>>u);l===t.TEXTURE_3D||l===t.TEXTURE_2D_ARRAY?r.texImage3D(l,u,p,e,i,n.depth,0,d,f,null):r.texImage2D(l,u,p,e,i,0,d,f,null)}r.bindFramebuffer(t.FRAMEBUFFER,e),ce(n)?c.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,s,l,h.__webglTexture,0,se(n)):(l===t.TEXTURE_2D||l>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,s,l,h.__webglTexture,u),r.bindFramebuffer(t.FRAMEBUFFER,null)}function z(e,n,r){if(t.bindRenderbuffer(t.RENDERBUFFER,e),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=S(n.stencilBuffer,a),s=n.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,l=se(n);ce(n)?c.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,l,o,n.width,n.height):r?t.renderbufferStorageMultisample(t.RENDERBUFFER,l,o,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,o,n.width,n.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,s,t.RENDERBUFFER,e)}else{let e=n.textures;for(let i=0;i<e.length;i++){let a=e[i],s=o.convert(a.format,a.colorSpace),l=o.convert(a.type),u=x(a.internalFormat,s,l,a.colorSpace),d=se(n);r&&ce(n)===!1?t.renderbufferStorageMultisample(t.RENDERBUFFER,d,u,n.width,n.height):ce(n)?c.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,d,u,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,u,n.width,n.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function B(e,n){if(n&&n.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(r.bindFramebuffer(t.FRAMEBUFFER,e),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let a=i.get(n.depthTexture);a.__renderTarget=n,a.__webglTexture&&n.depthTexture.image.width===n.width&&n.depthTexture.image.height===n.height||(n.depthTexture.image.width=n.width,n.depthTexture.image.height=n.height,n.depthTexture.needsUpdate=!0),j(n.depthTexture,0);let o=a.__webglTexture,s=se(n);if(n.depthTexture.format===1026)ce(n)?c.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,o,0,s):t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,o,0);else if(n.depthTexture.format===1027)ce(n)?c.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,o,0,s):t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,o,0);else throw Error(`Unknown depthTexture format`)}function V(e){let n=i.get(e),a=e.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==e.depthTexture){let t=e.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),t){let e=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,t.removeEventListener(`dispose`,e)};t.addEventListener(`dispose`,e),n.__depthDisposeCallback=e}n.__boundDepthTexture=t}if(e.depthTexture&&!n.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);let t=e.texture.mipmaps;t&&t.length>0?B(n.__webglFramebuffer[0],e):B(n.__webglFramebuffer,e)}else if(a){n.__webglDepthbuffer=[];for(let i=0;i<6;i++)if(r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[i]),n.__webglDepthbuffer[i]===void 0)n.__webglDepthbuffer[i]=t.createRenderbuffer(),z(n.__webglDepthbuffer[i],e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[i];t.bindRenderbuffer(t.RENDERBUFFER,a),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,a)}}else{let i=e.texture.mipmaps;if(i&&i.length>0?r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[0]):r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=t.createRenderbuffer(),z(n.__webglDepthbuffer,e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,i),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,i)}}r.bindFramebuffer(t.FRAMEBUFFER,null)}let ie=[],ae=[];function se(e){return Math.min(a.maxSamples,e.samples)}function ce(e){let t=i.get(e);return e.samples>0&&n.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function le(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(be.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function fe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=function(){let e=k;return e>=a.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+a.maxTextures),k+=1,e},this.resetTextureUnits=function(){k=0},this.setTexture2D=j,this.setTexture2DArray=function(e,n){let a=i.get(e);e.isRenderTargetTexture===!1&&e.version>0&&a.__version!==e.version?L(a,e,n):r.bindTexture(t.TEXTURE_2D_ARRAY,a.__webglTexture,t.TEXTURE0+n)},this.setTexture3D=function(e,n){let a=i.get(e);e.isRenderTargetTexture===!1&&e.version>0&&a.__version!==e.version?L(a,e,n):r.bindTexture(t.TEXTURE_3D,a.__webglTexture,t.TEXTURE0+n)},this.setTextureCube=function(e,n){let a=i.get(e);e.version>0&&a.__version!==e.version?R(a,e,n):r.bindTexture(t.TEXTURE_CUBE_MAP,a.__webglTexture,t.TEXTURE0+n)},this.rebindTextures=function(e,n,r){let a=i.get(e);n!==void 0&&re(a.__webglFramebuffer,e,e.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),r!==void 0&&V(e)},this.setupRenderTarget=function(e){let n=e.texture,a=i.get(e),c=i.get(n);e.addEventListener(`dispose`,T);let l=e.textures,u=e.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=t.createTexture()),c.__version=n.version,s.memory.textures++),u){a.__webglFramebuffer=[];for(let e=0;e<6;e++)if(n.mipmaps&&n.mipmaps.length>0){a.__webglFramebuffer[e]=[];for(let r=0;r<n.mipmaps.length;r++)a.__webglFramebuffer[e][r]=t.createFramebuffer()}else a.__webglFramebuffer[e]=t.createFramebuffer()}else{if(n.mipmaps&&n.mipmaps.length>0){a.__webglFramebuffer=[];for(let e=0;e<n.mipmaps.length;e++)a.__webglFramebuffer[e]=t.createFramebuffer()}else a.__webglFramebuffer=t.createFramebuffer();if(d)for(let e=0,n=l.length;e<n;e++){let n=i.get(l[e]);n.__webglTexture===void 0&&(n.__webglTexture=t.createTexture(),s.memory.textures++)}if(e.samples>0&&ce(e)===!1){a.__webglMultisampledFramebuffer=t.createFramebuffer(),a.__webglColorRenderbuffer=[],r.bindFramebuffer(t.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];a.__webglColorRenderbuffer[n]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=o.convert(r.format,r.colorSpace),s=o.convert(r.type),c=x(r.internalFormat,i,s,r.colorSpace,e.isXRRenderTarget===!0),u=se(e);t.renderbufferStorageMultisample(t.RENDERBUFFER,u,c,e.width,e.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+n,t.RENDERBUFFER,a.__webglColorRenderbuffer[n])}t.bindRenderbuffer(t.RENDERBUFFER,null),e.depthBuffer&&(a.__webglDepthRenderbuffer=t.createRenderbuffer(),z(a.__webglDepthRenderbuffer,e,!0)),r.bindFramebuffer(t.FRAMEBUFFER,null)}}if(u){r.bindTexture(t.TEXTURE_CUBE_MAP,c.__webglTexture),ee(t.TEXTURE_CUBE_MAP,n);for(let r=0;r<6;r++)if(n.mipmaps&&n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)re(a.__webglFramebuffer[r][i],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else re(a.__webglFramebuffer[r],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);_(n)&&v(t.TEXTURE_CUBE_MAP),r.unbindTexture()}else if(d){for(let n=0,o=l.length;n<o;n++){let o=l[n],s=i.get(o),c=t.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(c=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(c,s.__webglTexture),ee(c,o),re(a.__webglFramebuffer,e,o,t.COLOR_ATTACHMENT0+n,c,0),_(o)&&v(c)}r.unbindTexture()}else{let i=t.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(i,c.__webglTexture),ee(i,n),n.mipmaps&&n.mipmaps.length>0)for(let r=0;r<n.mipmaps.length;r++)re(a.__webglFramebuffer[r],e,n,t.COLOR_ATTACHMENT0,i,r);else re(a.__webglFramebuffer,e,n,t.COLOR_ATTACHMENT0,i,0);_(n)&&v(i),r.unbindTexture()}e.depthBuffer&&V(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,a=t.length;n<a;n++){let a=t[n];if(_(a)){let t=y(e),n=i.get(a).__webglTexture;r.bindTexture(t,n),v(t),r.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(ce(e)===!1){let n=e.textures,a=e.width,o=e.height,s=t.COLOR_BUFFER_BIT,c=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,u=i.get(e),d=n.length>1;if(d)for(let e=0;e<n.length;e++)r.bindFramebuffer(t.FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,null),r.bindFramebuffer(t.FRAMEBUFFER,u.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,null,0);r.bindFramebuffer(t.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=e.texture.mipmaps;f&&f.length>0?r.bindFramebuffer(t.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):r.bindFramebuffer(t.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let r=0;r<n.length;r++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(s|=t.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(s|=t.STENCIL_BUFFER_BIT)),d){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,u.__webglColorRenderbuffer[r]);let e=i.get(n[r]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0)}t.blitFramebuffer(0,0,a,o,0,0,a,o,s,t.NEAREST),l===!0&&(ie.length=0,ae.length=0,ie.push(t.COLOR_ATTACHMENT0+r),e.depthBuffer&&e.resolveDepthBuffer===!1&&(ie.push(c),ae.push(c),t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,ae)),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,ie))}if(r.bindFramebuffer(t.READ_FRAMEBUFFER,null),r.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),d)for(let e=0;e<n.length;e++){r.bindFramebuffer(t.FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,u.__webglColorRenderbuffer[e]);let a=i.get(n[e]).__webglTexture;r.bindFramebuffer(t.FRAMEBUFFER,u.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,a,0)}r.bindFramebuffer(t.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.resolveDepthBuffer===!1&&l){let n=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=V,this.setupFrameBufferTexture=re,this.useMultisampledRTT=ce}function ys(e,t){return{convert:function(n,r=``){let i,a=be.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var bs=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xs=`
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

}`,Ss=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new k(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new f({vertexShader:bs,fragmentShader:xs,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new H(new p(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Cs=class extends l{constructor(e,t){super();let n=this,r=null,i=1,s=null,c=`local-floor`,l=1,u=null,d=null,f=null,p=null,m=null,h=null,g=typeof XRWebGLBinding<`u`,v=new Ss,y={},x=t.getContextAttributes(),S=null,w=null,T=[],E=[],D=new b,A=null,j=new Ct;j.viewport=new B;let M=new Ct;M.viewport=new B;let N=[j,M],P=new se,ee=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=T[e];return t===void 0&&(t=new tt,T[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=T[e];return t===void 0&&(t=new tt,T[e]=t),t.getGripSpace()},this.getHand=function(e){let t=T[e];return t===void 0&&(t=new tt,T[e]=t),t.getHandSpace()};function I(e){let t=E.indexOf(e.inputSource);if(t===-1)return;let n=T[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||s),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ne(){r.removeEventListener(`select`,I),r.removeEventListener(`selectstart`,I),r.removeEventListener(`selectend`,I),r.removeEventListener(`squeeze`,I),r.removeEventListener(`squeezestart`,I),r.removeEventListener(`squeezeend`,I),r.removeEventListener(`end`,ne),r.removeEventListener(`inputsourceschange`,L);for(let e=0;e<T.length;e++){let t=E[e];t!==null&&(E[e]=null,T[e].disconnect(t))}ee=null,F=null,v.reset();for(let e in y)delete y[e];e.setRenderTarget(S),m=null,p=null,f=null,r=null,w=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(D.width,D.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){c=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||s},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return p===null?m:p},this.getBinding=function(){return f===null&&g&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(d){if((r=d)!==null){if(S=e.getRenderTarget(),r.addEventListener(`select`,I),r.addEventListener(`selectstart`,I),r.addEventListener(`selectend`,I),r.addEventListener(`squeeze`,I),r.addEventListener(`squeezestart`,I),r.addEventListener(`squeezeend`,I),r.addEventListener(`end`,ne),r.addEventListener(`inputsourceschange`,L),x.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(D),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,s=null,c=null;x.depth&&(c=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=x.stencil?te:wt,s=x.stencil?_:re);let l={colorFormat:t.RGBA8,depthFormat:c,scaleFactor:i};f=this.getBinding(),p=f.createProjectionLayer(l),r.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),w=new he(p.textureWidth,p.textureHeight,{format:C,type:a,depthTexture:new o(p.textureWidth,p.textureHeight,s,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{let n={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:i};m=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),w=new he(m.framebufferWidth,m.framebufferHeight,{format:C,type:a,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),u=null,s=await r.requestReferenceSpace(c),le.setContext(r),le.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function L(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=E.indexOf(n);r>=0&&(E[r]=null,T[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=E.indexOf(n);if(r===-1){for(let e=0;e<T.length;e++)if(e>=E.length){E.push(n),r=e;break}else if(E[e]===null){E[e]=n,r=e;break}if(r===-1)break}let i=T[r];i&&i.connect(n)}}let R=new V,z=new V;function ie(e,t,n){R.setFromMatrixPosition(t.matrixWorld),z.setFromMatrixPosition(n.matrixWorld);let r=R.distanceTo(z),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ae(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;v.texture!==null&&(v.depthNear>0&&(t=v.depthNear),v.depthFar>0&&(n=v.depthFar)),P.near=M.near=j.near=t,P.far=M.far=j.far=n,(ee!==P.near||F!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),ee=P.near,F=P.far),P.layers.mask=e.layers.mask|6,j.layers.mask=P.layers.mask&3,M.layers.mask=P.layers.mask&5;let i=e.parent,a=P.cameras;ae(P,i);for(let e=0;e<a.length;e++)ae(a[e],i);a.length===2?ie(P,j,M):P.projectionMatrix.copy(j.projectionMatrix),oe(e,P,i)};function oe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=O*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(p!==null||m!==null)return l},this.setFoveation=function(e){l=e,p!==null&&(p.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(P)},this.getCameraTexture=function(e){return y[e]};let ce=null,le=new nn;le.setAnimationLoop(function(t,i){if(d=i.getViewerPose(u||s),h=i,d!==null){let t=d.views;m!==null&&(e.setRenderTargetFramebuffer(w,m.framebuffer),e.setRenderTarget(w));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(m!==null)a=m.getViewport(r);else{let t=f.getViewSubImage(p,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(w,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(w))}let o=N[n];o===void 0&&(o=new Ct,o.layers.enable(n),o.viewport=new B,N[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&v.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=y[n];e||(e=new k,y[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<T.length;e++){let t=E[e],n=T[e];t!==null&&n!==void 0&&n.update(t,i,u||s)}ce&&ce(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}),this.setAnimationLoop=function(e){ce=e},this.dispose=function(){}}},ws=new d,Ts=new vt;function Es(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,ws.copy(o),ws.x*=-1,ws.y*=-1,ws.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(ws.y*=-1,ws.z*=-1),e.envMapRotation.value.setFromMatrix4(Ts.makeRotationFromEuler(ws)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,pe(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isMeshBasicMaterial||c.isMeshLambertMaterial?r(e,c):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ec(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(d(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=p(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=p(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function m(t){let n=t.target;n.removeEventListener(`dispose`,m);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(f(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,m));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var tc=class{constructor(e={}){let{canvas:t=ce(),context:n=null,depth:r=!0,stencil:i=!1,alpha:o=!1,antialias:c=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:u=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1}=e;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);h=n.getContextAttributes().alpha}else h=o;let g=new Uint32Array(4),_=new Int32Array(4),v=null,y=null,b=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let S=this,C=!1;this._outputColorSpace=s;let T=0,E=0,D=null,O=-1,k=null,A=new B,j=new B,M=null,P=new Y(0),ee=0,te=t.width,F=t.height,I=1,ne=null,L=null,R=new B(0,0,te,F),re=new B(0,0,te,F),z=!1,ie=new w,ae=!1,oe=!1,se=new vt,le=new V,ue=new B,de={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fe=!1;function pe(){return D===null?I:1}let H=n;function _e(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:c,premultipliedAlpha:l,preserveDrawingBuffer:u,powerPreference:d,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r180`),t.addEventListener(`webglcontextlost`,pt,!1),t.addEventListener(`webglcontextrestored`,mt,!1),t.addEventListener(`webglcontextcreationerror`,ht,!1),H===null){let t=`webgl2`;if((H=_e(t,e))===null)throw _e(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let ve,ye,U,W,G,K,xe,Se,Ce,we,q,Te,J,Ee,et,tt,rt,it,at,ot,st,ct,lt,ut;function dt(){ve=new ur(H),ve.init(),ct=new ys(H,ve),ye=new fn(H,ve,e,ct),U=new _s(H,ve),ye.reversedDepthBuffer&&p&&U.buffers.depth.setReversed(!0),W=new pr(H),G=new ts,K=new vs(H,ve,U,G,ye,ct,W),xe=new mn(S),Se=new lr(S),Ce=new rn(H),lt=new un(H,Ce),we=new dr(H,Ce,W,lt),q=new hr(H,we,Ce,W),at=new mr(H,ye,K),tt=new pn(G),Te=new es(S,xe,Se,ve,ye,lt,tt),J=new Es(S,G),Ee=new as,et=new fs(ve),it=new ln(S,xe,Se,U,q,h,l),rt=new hs(S,q,ye),ut=new ec(H,W,ye,U),ot=new dn(H,ve,W),st=new fr(H,ve,W),W.programs=Te.programs,S.capabilities=ye,S.extensions=ve,S.properties=G,S.renderLists=Ee,S.shadowMap=rt,S.state=U,S.info=W}dt();let ft=new Cs(S,H);this.xr=ft,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let e=ve.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ve.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return I},this.setPixelRatio=function(e){e!==void 0&&(I=e,this.setSize(te,F,!1))},this.getSize=function(e){return e.set(te,F)},this.setSize=function(e,n,r=!0){ft.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(te=e,F=n,t.width=Math.floor(e*I),t.height=Math.floor(n*I),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(te*I,F*I).floor()},this.setDrawingBufferSize=function(e,n,r){te=e,F=n,I=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(A)},this.getViewport=function(e){return e.copy(R)},this.setViewport=function(e,t,n,r){e.isVector4?R.set(e.x,e.y,e.z,e.w):R.set(e,t,n,r),U.viewport(A.copy(R).multiplyScalar(I).round())},this.getScissor=function(e){return e.copy(re)},this.setScissor=function(e,t,n,r){e.isVector4?re.set(e.x,e.y,e.z,e.w):re.set(e,t,n,r),U.scissor(j.copy(re).multiplyScalar(I).round())},this.getScissorTest=function(){return z},this.setScissorTest=function(e){U.setScissorTest(z=e)},this.setOpaqueSort=function(e){ne=e},this.setTransparentSort=function(e){L=e},this.getClearColor=function(e){return e.copy(it.getClearColor())},this.setClearColor=function(){it.setClearColor(...arguments)},this.getClearAlpha=function(){return it.getClearAlpha()},this.setClearAlpha=function(){it.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(D!==null){let t=D.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=D.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=it.getClearColor(),r=it.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(g[0]=i,g[1]=a,g[2]=o,g[3]=r,H.clearBufferuiv(H.COLOR,0,g)):(_[0]=i,_[1]=a,_[2]=o,_[3]=r,H.clearBufferiv(H.COLOR,0,_))}else r|=H.COLOR_BUFFER_BIT}t&&(r|=H.DEPTH_BUFFER_BIT),n&&(r|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),H.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,pt,!1),t.removeEventListener(`webglcontextrestored`,mt,!1),t.removeEventListener(`webglcontextcreationerror`,ht,!1),it.dispose(),Ee.dispose(),et.dispose(),G.dispose(),xe.dispose(),Se.dispose(),q.dispose(),lt.dispose(),ut.dispose(),Te.dispose(),ft.dispose(),ft.removeEventListener(`sessionstart`,xt),ft.removeEventListener(`sessionend`,St),Ct.stop()};function pt(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),C=!0}function mt(){console.log(`THREE.WebGLRenderer: Context Restored.`),C=!1;let e=W.autoReset,t=rt.enabled,n=rt.autoUpdate,r=rt.needsUpdate,i=rt.type;dt(),W.autoReset=e,rt.enabled=t,rt.autoUpdate=n,rt.needsUpdate=r,rt.type=i}function ht(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function gt(e){let t=e.target;t.removeEventListener(`dispose`,gt),function(e){(function(e){let t=G.get(e).programs;t!==void 0&&(t.forEach(function(e){Te.releaseProgram(e)}),e.isShaderMaterial&&Te.releaseShaderCache(e))})(e),G.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=de);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=on(e,t,n,r,i);U.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=we.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;lt.setup(i,r,s,n,c);let h,g=ot;if(c!==null&&(h=Ce.get(c),(g=st).setIndex(h)),i.isMesh)r.wireframe===!0?(U.setLineWidth(r.wireframeLinewidth*pe()),g.setMode(H.LINES)):g.setMode(H.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),U.setLineWidth(e*pe()),i.isLineSegments?g.setMode(H.LINES):i.isLineLoop?g.setMode(H.LINE_LOOP):g.setMode(H.LINE_STRIP)}else i.isPoints?g.setMode(H.POINTS):i.isSprite&&g.setMode(H.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)me(`THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection.`),g.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(ve.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ce.get(c).bytesPerElement:1,o=G.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(H,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function yt(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,X(e,t,n),e.side=0,e.needsUpdate=!0,X(e,t,n),e.side=2):X(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),y=et.get(n),y.init(t),x.push(y),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(y.pushLight(e),e.castShadow&&y.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(y.pushLight(e),e.castShadow&&y.pushShadow(e))}),y.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];yt(a,n,e),r.add(a)}else yt(t,n,e),r.add(t)}}),y=x.pop(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){G.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ve.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let bt=null;function xt(){Ct.stop()}function St(){Ct.start()}let Ct=new nn;Ct.setAnimationLoop(function(e){bt&&bt(e)}),typeof self<`u`&&Ct.setContext(self),this.setAnimationLoop=function(e){bt=e,ft.setAnimationLoop(e),e===null?Ct.stop():Ct.start()},ft.addEventListener(`sessionstart`,xt),ft.addEventListener(`sessionend`,St),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(C===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ft.enabled===!0&&ft.isPresenting===!0&&(ft.cameraAutoUpdate===!0&&ft.updateCamera(t),t=ft.getCamera()),e.isScene===!0&&e.onBeforeRender(S,e,t,D),y=et.get(e,x.length),y.init(t),x.push(y),se.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ie.setFromProjectionMatrix(se,N,t.reversedDepth),oe=this.localClippingEnabled,ae=tt.init(this.clippingPlanes,oe),v=Ee.get(e,b.length),v.init(),b.push(v),ft.enabled===!0&&ft.isPresenting===!0){let e=S.xr.getDepthSensingMesh();e!==null&&wt(e,t,-1/0,S.sortObjects)}wt(e,t,0,S.sortObjects),v.finish(),S.sortObjects===!0&&v.sort(ne,L),(fe=ft.enabled===!1||ft.isPresenting===!1||ft.hasDepthSensing()===!1)&&it.addToRenderList(v,e),this.info.render.frame++,ae===!0&&tt.beginShadows();let n=y.state.shadowsArray;rt.render(n,e,t),ae===!0&&tt.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=v.opaque,i=v.transmissive;if(y.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)Et(r,i,e,n[t]);fe&&it.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];Tt(v,e,r,r.viewport)}}else i.length>0&&Et(r,i,e,t),fe&&it.render(e),Tt(v,e,t);D!==null&&E===0&&(K.updateMultisampleRenderTarget(D),K.updateRenderTargetMipmap(D)),e.isScene===!0&&e.onAfterRender(S,e,t),lt.resetDefaultState(),O=-1,k=null,x.pop(),x.length>0?(y=x[x.length-1],ae===!0&&tt.setGlobalState(S.clippingPlanes,y.state.camera)):y=null,b.pop(),v=b.length>0?b[b.length-1]:null};function wt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)y.pushLight(e),e.castShadow&&y.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ie.intersectsSprite(e)){r&&ue.setFromMatrixPosition(e.matrixWorld).applyMatrix4(se);let t=q.update(e),i=e.material;i.visible&&v.push(e,t,i,n,ue.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ie.intersectsObject(e))){let t=q.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),ue.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ue.copy(e.boundingSphere.center)),ue.applyMatrix4(e.matrixWorld).applyMatrix4(se)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&v.push(e,t,s,n,ue.z,o)}}else i.visible&&v.push(e,t,i,n,ue.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)wt(i[e],t,n,r)}function Tt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;y.setupLightsView(n),ae===!0&&tt.setGlobalState(S.clippingPlanes,n),r&&U.viewport(A.copy(r)),i.length>0&&en(i,t,n),a.length>0&&en(a,t,n),o.length>0&&en(o,t,n),U.buffers.depth.setTest(!0),U.buffers.depth.setMask(!0),U.buffers.color.setMask(!0),U.setPolygonOffset(!1)}function Et(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;y.state.transmissionRenderTarget[r.id]===void 0&&(y.state.transmissionRenderTarget[r.id]=new he(1,1,{generateMipmaps:!0,type:ve.has(`EXT_color_buffer_half_float`)||ve.has(`EXT_color_buffer_float`)?m:a,minFilter:ge,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:be.workingColorSpace}));let o=y.state.transmissionRenderTarget[r.id],s=r.viewport||A;o.setSize(s.z*S.transmissionResolutionScale,s.w*S.transmissionResolutionScale);let c=S.getRenderTarget(),l=S.getActiveCubeFace(),u=S.getActiveMipmapLevel();S.setRenderTarget(o),S.getClearColor(P),(ee=S.getClearAlpha())<1&&S.setClearColor(0xffffff,.5),S.clear(),fe&&it.render(n);let d=S.toneMapping;S.toneMapping=0;let f=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),y.setupLightsView(r),ae===!0&&tt.setGlobalState(S.clippingPlanes,r),en(e,n,r),K.updateMultisampleRenderTarget(o),K.updateRenderTargetMipmap(o),ve.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,tn(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(K.updateMultisampleRenderTarget(o),K.updateRenderTargetMipmap(o))}S.setRenderTarget(c,l,u),S.setClearColor(P,ee),f!==void 0&&(r.viewport=f),S.toneMapping=d}function en(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=a.group,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&tn(o,t,n,s,l,c)}}function tn(e,t,n,r,i,a){e.onBeforeRender(S,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(S,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,S.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,S.renderBufferDirect(n,t,r,i,e,a),i.side=2):S.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(S,t,n,r,i,a)}function X(e,t,n){t.isScene!==!0&&(t=de);let r=G.get(e),i=y.state.lights,a=y.state.shadowsArray,o=i.state.version,s=Te.getParameters(e,i.state,a,t,n),c=Te.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?Se:xe).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,gt),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return an(e,s),u}else s.uniforms=Te.getUniforms(e),e.onBeforeCompile(s,S),u=Te.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=tt.uniform),an(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function Z(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Sa.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function an(e,t){let n=G.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function on(e,t,n,r,i){t.isScene!==!0&&(t=de),K.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=D===null?S.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:nt,c=(r.isMeshStandardMaterial?Se:xe).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(m=S.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,g=h===void 0?0:h.length,_=G.get(r),v=y.state.lights;if(ae===!0&&(oe===!0||e!==k)){let t=e===k&&r.id===O;tt.setState(r,e,t)}let b=!1;r.version===_.__version?_.needsLights&&_.lightsStateVersion!==v.state.version?b=!0:_.outputColorSpace===s?i.isBatchedMesh&&_.batching===!1||!i.isBatchedMesh&&_.batching===!0||i.isBatchedMesh&&_.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&_.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&_.instancing===!1||!i.isInstancedMesh&&_.instancing===!0||i.isSkinnedMesh&&_.skinning===!1||!i.isSkinnedMesh&&_.skinning===!0||i.isInstancedMesh&&_.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&_.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&_.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&_.instancingMorph===!1&&i.morphTexture!==null?b=!0:_.envMap===c?r.fog===!0&&_.fog!==a||_.numClippingPlanes!==void 0&&(_.numClippingPlanes!==tt.numPlanes||_.numIntersection!==tt.numIntersection)?b=!0:_.vertexAlphas===l&&_.vertexTangents===u&&_.morphTargets===d&&_.morphNormals===f&&_.morphColors===p&&_.toneMapping===m?_.morphTargetsCount!==g&&(b=!0):b=!0:b=!0:b=!0:(b=!0,_.__version=r.version);let x=_.currentProgram;b===!0&&(x=X(r,t,i));let C=!1,w=!1,T=!1,E=x.getUniforms(),A=_.uniforms;if(U.useProgram(x.program)&&(T=w=C=!0),r.id!==O&&(O=r.id,w=!0),C||k!==e){U.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(H,`projectionMatrix`,e.projectionMatrix),E.setValue(H,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(H,le.setFromMatrixPosition(e.matrixWorld)),ye.logarithmicDepthBuffer&&E.setValue(H,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(H,`isOrthographic`,e.isOrthographicCamera===!0),k!==e&&(k=e,T=w=!0)}if(i.isSkinnedMesh){E.setOptional(H,i,`bindMatrix`),E.setOptional(H,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(H,`boneTexture`,e.boneTexture,K))}i.isBatchedMesh&&(E.setOptional(H,i,`batchingTexture`),E.setValue(H,`batchingTexture`,i._matricesTexture,K),E.setOptional(H,i,`batchingIdTexture`),E.setValue(H,`batchingIdTexture`,i._indirectTexture,K),E.setOptional(H,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(H,`batchingColorTexture`,i._colorsTexture,K));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&at.update(i,n,x),(w||_.receiveShadow!==i.receiveShadow)&&(_.receiveShadow=i.receiveShadow,E.setValue(H,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),w&&(E.setValue(H,`toneMappingExposure`,S.toneMappingExposure),_.needsLights&&sn(A,T),a&&r.fog===!0&&J.refreshFogUniforms(A,a),J.refreshMaterialUniforms(A,r,I,F,y.state.transmissionRenderTarget[e.id]),Sa.upload(H,Z(_),A,K)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Sa.upload(H,Z(_),A,K),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(H,`center`,i.center),E.setValue(H,`modelViewMatrix`,i.modelViewMatrix),E.setValue(H,`normalMatrix`,i.normalMatrix),E.setValue(H,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ut.update(n,x),ut.bind(n,x)}}return x}function sn(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(e,t,n){let r=G.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),G.get(e.texture).__webglTexture=t,G.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=G.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0};let cn=H.createFramebuffer();this.setRenderTarget=function(e,t=0,n=0){D=e,T=t,E=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=G.get(e);if(s.__useDefaultFramebuffer!==void 0)U.bindFramebuffer(H.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)K.setupRenderTarget(e);else if(s.__hasExternalTextures)K.rebindTextures(e,G.get(e.texture).__webglTexture,G.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&G.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);K.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=G.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&K.useMultisampledRTT(e)===!1?G.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,A.copy(e.viewport),j.copy(e.scissor),M=e.scissorTest}else A.copy(R).multiplyScalar(I).floor(),j.copy(re).multiplyScalar(I).floor(),M=z;if(n!==0&&(i=cn),U.bindFramebuffer(H.FRAMEBUFFER,i)&&r&&U.drawBuffers(e,i),U.viewport(A),U.scissor(j),U.setScissorTest(M),a){let r=G.get(e.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=t;for(let t=0;t<e.textures.length;t++){let i=G.get(e.textures[t]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=G.get(e.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,t.__webglTexture,n)}O=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){U.bindFramebuffer(H.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;if(!ye.textureFormatReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!ye.textureTypeReadable(l)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&(e.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+s),H.readPixels(t,n,r,i,ct.convert(c),ct.convert(l),a))}finally{let e=D===null?null:G.get(D).__webglFramebuffer;U.bindFramebuffer(H.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){U.bindFramebuffer(H.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;if(!ye.textureFormatReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!ye.textureTypeReadable(u))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let d=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,d),H.bufferData(H.PIXEL_PACK_BUFFER,a.byteLength,H.STREAM_READ),e.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+s),H.readPixels(t,n,r,i,ct.convert(l),ct.convert(u),0);let f=D===null?null:G.get(D).__webglFramebuffer;U.bindFramebuffer(H.FRAMEBUFFER,f);let p=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await _t(H,p,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,d),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,a),H.deleteBuffer(d),H.deleteSync(p),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;K.setTexture2D(e,0),H.copyTexSubImage2D(H.TEXTURE_2D,n,0,0,o,s,i,a),U.unbindTexture()};let hn=H.createFramebuffer(),gn=H.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){a===null&&(i===0?a=0:(me(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=ct.convert(t.format),_=ct.convert(t.type),v;t.isData3DTexture?(K.setTexture3D(t,0),v=H.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(K.setTexture2DArray(t,0),v=H.TEXTURE_2D_ARRAY):(K.setTexture2D(t,0),v=H.TEXTURE_2D),H.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,t.flipY),H.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),H.pixelStorei(H.UNPACK_ALIGNMENT,t.unpackAlignment);let y=H.getParameter(H.UNPACK_ROW_LENGTH),b=H.getParameter(H.UNPACK_IMAGE_HEIGHT),x=H.getParameter(H.UNPACK_SKIP_PIXELS),S=H.getParameter(H.UNPACK_SKIP_ROWS),C=H.getParameter(H.UNPACK_SKIP_IMAGES);H.pixelStorei(H.UNPACK_ROW_LENGTH,h.width),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,h.height),H.pixelStorei(H.UNPACK_SKIP_PIXELS,l),H.pixelStorei(H.UNPACK_SKIP_ROWS,u),H.pixelStorei(H.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=G.get(e),r=G.get(t),h=G.get(n.__renderTarget),g=G.get(r.__renderTarget);U.bindFramebuffer(H.READ_FRAMEBUFFER,h.__webglFramebuffer),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,G.get(e).__webglTexture,i,d+n),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,G.get(t).__webglTexture,a,m+n)),H.blitFramebuffer(l,u,o,s,f,p,o,s,H.DEPTH_BUFFER_BIT,H.NEAREST);U.bindFramebuffer(H.READ_FRAMEBUFFER,null),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||G.has(e)){let n=G.get(e),r=G.get(t);U.bindFramebuffer(H.READ_FRAMEBUFFER,hn),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,gn);for(let e=0;e<c;e++)w?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,n.__webglTexture,i),T?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,r.__webglTexture,a),i===0?T?H.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):H.copyTexSubImage2D(v,a,f,p,l,u,o,s):H.blitFramebuffer(l,u,o,s,f,p,o,s,H.COLOR_BUFFER_BIT,H.NEAREST);U.bindFramebuffer(H.READ_FRAMEBUFFER,null),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?H.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?H.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):H.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):H.texSubImage2D(H.TEXTURE_2D,a,f,p,o,s,g,_,h);H.pixelStorei(H.UNPACK_ROW_LENGTH,y),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,b),H.pixelStorei(H.UNPACK_SKIP_PIXELS,x),H.pixelStorei(H.UNPACK_SKIP_ROWS,S),H.pixelStorei(H.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&H.generateMipmap(v),U.unbindTexture()},this.initRenderTarget=function(e){G.get(e).__webglFramebuffer===void 0&&K.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?K.setTextureCube(e,0):e.isData3DTexture?K.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?K.setTexture2DArray(e,0):K.setTexture2D(e,0),U.unbindTexture()},this.resetState=function(){T=0,E=0,D=null,U.reset(),lt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return N}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=be._getDrawingBufferColorSpace(e),t.unpackColorSpace=be._getUnpackColorSpace()}},nc=new WeakMap;function rc(e){return{width:`naturalWidth`in e?e.naturalWidth:e.width,height:`naturalHeight`in e?e.naturalHeight:e.height}}function ic(t,n,r,i){let a=nc.get(t)??new WeakMap;nc.set(t,a);let o=new Map,s=new Set,c=new Set;function l(e,t){let{width:n,height:r}=rc(e);(n!==t.width||r!==t.height)&&(t.texture.dispose(),t.width=n,t.height=r),t.texture.needsUpdate=!0}function u(r){if(`kind`in r){if(r===n)throw Error(`Shader image cannot sample its own target`);return i(r,t)}let{width:u,height:d}=rc(r),f=t.capabilities.maxTextureSize;if(!Number.isInteger(u)||!Number.isInteger(d)||u<1||d<1||u>f||d>f)throw RangeError(`Invalid shader texture dimensions`);let p=a.get(r);if(p)(p.width!==u||p.height!==d)&&l(r,p);else{let t=new h(r);t.flipY=!1,t.minFilter=e,t.generateMipmaps=!1,t.needsUpdate=!0,p={texture:t,refs:0,width:u,height:d},a.set(r,p)}return o.has(r)||(o.set(r,p),c.add(r),p.refs++),s.add(r),p.texture}function d(e){if(typeof e==`boolean`)return e;if(typeof e==`number`){if(Number.isFinite(e))return e}else if(Array.isArray(e)||e instanceof Float32Array){let t=e.length;if(t===2||t===3||t===4||t===9||t===16){for(let n=0;n<t;n++)if(!Number.isFinite(e[n]))throw RangeError(`Invalid shader uniform`);return e}}else if(e&&typeof e==`object`&&(`kind`in e||`width`in e))return u(e);throw RangeError(`Invalid shader uniform`)}function f(e=!1){for(let[t,n]of o)(e?c.has(t):!s.has(t))&&(o.delete(t),--n.refs||(n.texture.dispose(),a.delete(t)));s.clear(),c.clear()}let p,m=[];return{invalidate(e){let t=a.get(e);t&&l(e,t)},prepare(e){if(!e.length)throw RangeError(`Expected at least one shader draw`);let n=p??Object.keys(e[0].uniforms);try{for(let i=0;i<e.length;i++){let{source:a,uniforms:o}=e[i];if(Object.hasOwn(o,r))throw Error(`Reserved shader sampler`);let s=0;for(let e in o)Object.hasOwn(o,e)&&s++;if(s!==n.length)throw Error(`Shader uniform names must match`);let c=m[i]??=Object.create(null),l=1;for(let e=0;e<n.length;e++){let t=n[e];if(!Object.prototype.propertyIsEnumerable.call(o,t))throw Error(`Shader uniform names must match`);(c[t]=d(o[t]))instanceof h&&l++}if(l>t.capabilities.maxTextures)throw RangeError(`Too many shader textures`);c[r]=u(a)}return m.length=e.length,p=n,f(),m}catch(e){throw m.length=0,f(!0),e}},dispose(){m.length=0,f()}}}function ac(e,t,n,r){let{width:i=t,height:a=n,blur:o=0,grayscale:s=!1,mipmaps:c=!1,premultiplied:l=!1}=e;if(![i,a].every(e=>Number.isSafeInteger(e)&&e>0&&e<=r)||!Number.isFinite(o)||o<0||o>8||typeof s!=`boolean`||typeof c!=`boolean`)throw RangeError(`Invalid snapshot dimensions or filter`);if(typeof l!=`boolean`||l&&(i!==t||a!==n||s||o||c))throw RangeError(`Reusable capture requires an unfiltered full-size framebuffer`);return{width:i,height:a,blur:o,grayscale:s,mipmaps:c,premultiplied:l}}function oc(e,t){let n=e.getContext();if(!(t instanceof xe))throw Error(`Only premultiplied snapshots can be refreshed`);if(n.isContextLost()||e.getRenderTarget())throw Error(`Cannot capture outside a live presentation`);if(n.drawingBufferWidth!==t.image.width||n.drawingBufferHeight!==t.image.height)throw RangeError(`Display size changed. Dispose and capture a new snapshot.`);if(e.state.activeTexture(n.TEXTURE0),e.copyFramebufferToTexture(t),n.isContextLost())throw Error(`Context lost during snapshot`)}function sc(t,n){let r=t.getContext();if(r.isContextLost()||t.getRenderTarget())throw Error(`Cannot capture outside a live presentation`);let i=r.drawingBufferWidth,a=r.drawingBufferHeight,{width:o,height:s,blur:c,grayscale:l,mipmaps:u,premultiplied:d}=ac(n,i,a,t.capabilities.maxTextureSize),m=new xe(i,a);if(m.minFilter=m.magFilter=e,d)try{return oc(t,m),{width:o,height:s,texture:m,dispose:()=>m.dispose()}}catch(e){throw m.dispose(),e}let h=new he(o,s,{depthBuffer:!1,generateMipmaps:u,minFilter:u?ge:e}),g=c?new he(o,s,{depthBuffer:!1}):void 0,_={inputImage:{value:m},stepSize:{value:new b},sigma:{value:c},radius:{value:Math.ceil(3*c)},gray:{value:l},finalPass:{value:!c}},v=new H(new p(2,2),new f({uniforms:_,blending:0,depthWrite:!1,depthTest:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 coord;
      uniform sampler2D inputImage;
      uniform vec2 stepSize;
      uniform float sigma;
      uniform int radius;
      uniform bool gray,finalPass;
      void main(){
        vec4 c=texture2D(inputImage,coord);
        float weight=1.;
        for(int i=1;i<=radius;i++){
          float d=float(i);
          float w=exp(-.5*d*d/(sigma*sigma));
          c+=w*(texture2D(inputImage,coord-d*stepSize)+texture2D(inputImage,coord+d*stepSize));
          weight+=2.*w;
        }
        c/=weight;
        if(finalPass){
          if(c.a>0.)c.rgb/=c.a;
          if(gray)c.rgb=vec3(dot(c.rgb,vec3(.30,.59,.11)));
        }
        gl_FragColor=c;
      }`}));v.frustumCulled=!1;let y=new ne,x=new _e;y.add(v);let S=t.autoClear;try{if(t.autoClear=!1,oc(t,m),g&&(_.stepSize.value.set(1/o,0),t.setRenderTarget(g),t.render(y,x),_.inputImage.value=g.texture,_.stepSize.value.set(0,1/s),_.finalPass.value=!0),t.setRenderTarget(h),t.render(y,x),r.isContextLost())throw Error(`Context lost during snapshot`);return h}catch(e){throw h.dispose(),e}finally{t.setRenderTarget(null),t.autoClear=S,g?.dispose(),m.dispose(),v.material.dispose(),v.geometry.dispose()}}var cc=new WeakMap,lc=new WeakMap,uc=new WeakMap;function dc(e,t){if(`kind`in t){if(!uc.get(e)?.has(t))throw Error(`Foreign or disposed snapshot`);return oc(e,fc(t,e)),t}let n=sc(e,t),r=uc.get(e);r||uc.set(e,r=new Set);let i=r,a=Object.freeze({kind:`gpu-image`,width:n.width,height:n.height,get valid(){return i.has(a)&&!e.getContext().isContextLost()},dispose(){i.delete(a)&&(lc.delete(a),n.dispose())}});return lc.set(a,{renderer:e,texture:n.texture}),i.add(a),a}function fc(e,t){let n=lc.get(e);if(n?.renderer!==t)throw Error(`Foreign or disposed GPU image`);return n.texture}var pc=new WeakMap;function mc(e,t){let n=pc.get(e);if(!n||n.renderer!==t||t.getContext().isContextLost())throw Error(`Foreign or unavailable screen image`);return n}function hc(e,t,n,r,i){if(![t,n].every(t=>Number.isSafeInteger(t)&&t>0&&t<=e.capabilities.maxTextureSize))throw RangeError(`Invalid screen image dimensions`);let a=new he(t,n,{depthBuffer:!1});a.texture.userData.screenLayer=!0;let o=Object.freeze({kind:`gpu-image`,width:t,height:n}),s={render(t){if(!i.has(s)||e.getContext().isContextLost())throw Error(`Screen image unavailable`);if(t.items.some(e=>e.image===o||e.masks?.some(e=>e.image===o)))throw Error(`Screen image cannot sample its own target`);if(r.layer(t,a),e.getContext().isContextLost())throw Error(`Context lost during screen image rendering`);return lc.set(o,{renderer:e,texture:a.texture}),o},dispose(){i.delete(s)&&(pc.delete(s),lc.delete(o),a.dispose(),r.dispose())}};return pc.set(s,{renderer:e,width:t,height:n}),i.add(s),s}function gc(t,n,r){let{width:i,height:a,count:o,sampler:s=`sheet`,samples:c=0,mipmaps:l=!1,nearest:u=!1,composite:d=!1}=n;if(![i,a,o].every(e=>Number.isSafeInteger(e)&&e>0)||o%3||o>0x7fffffff||Math.max(i,a)>t.capabilities.maxTextureSize||!Number.isInteger(c)||c<0||c>t.capabilities.maxSamples||typeof l!=`boolean`||typeof u!=`boolean`||u&&l||typeof d!=`boolean`)throw RangeError(`Invalid shader image dimensions, vertex count or sample count`);let f=new he(i,a,{samples:c,generateMipmaps:l,minFilter:l?ge:u?bt:e,magFilter:u?bt:e});f.texture.userData.screenLayer=d;let p=Object.freeze({kind:`gpu-image`,width:i,height:a}),m=new gt;m.setDrawRange(0,o);let h=e=>e.replace(/^\s*#version\s+300\s+es\s*/,``),g=Object.create(null);g[s]={value:null};let _=new U({glslVersion:E,vertexShader:h(n.vertex),fragmentShader:h(n.fragment),uniforms:g,side:2,forceSinglePass:!0,transparent:d,blending:+!!d}),v=new ne,y=new _e,b=ic(t,p,s,fc),x=[],S;function C(e){let t=x[e];if(!S){S=Object.keys(t);for(let e of S)g[e]??={value:null}}for(let e=0;e<S.length;e++){let n=S[e];g[n].value=t[n]}_.uniformsNeedUpdate=!0}function w(){for(;v.children.length<x.length;){let e=new H(m,_),t=v.children.length;e.frustumCulled=!1,e.renderOrder=t,t&&(e.onBeforeRender=()=>C(t)),v.add(e)}for(;v.children.length>x.length;)v.remove(v.children.at(-1));C(0)}let T=new Y;function D(){if(!r.has(O)||t.getContext().isContextLost())throw Error(`Shader image unavailable`)}let O={invalidate(e){D(),b.invalidate(e)},render(e,t,n=1){return O.renderGroup([{source:e,uniforms:t}],n)},renderGroup(e,n=1){if(D(),!(n>0&&n<=1))throw RangeError(`Invalid shader image scale`);x=b.prepare(e),w(),f.viewport.set(i*(1-n)/2,a*(1-n)/2,i*n,a*n);let r=t.getRenderTarget(),o=t.getClearAlpha(),s=t.autoClear;t.getClearColor(T);try{if(t.autoClear=!1,t.setRenderTarget(f),t.setClearColor(0,0),t.clear(),t.render(v,y),t.getContext().isContextLost())throw Error(`Context lost during shader image rendering`);return lc.set(p,{renderer:t,texture:f.texture}),p}finally{t.setRenderTarget(r),t.setClearColor(T,o),t.autoClear=s}},dispose(){if(r.delete(O)){lc.delete(p),cc.delete(O),b.dispose(),v.clear(),x=[];for(let e of Object.keys(g))delete g[e];f.dispose(),_.dispose(),m.dispose()}}};return d&&cc.set(O,(e,n)=>{if(D(),t!==e||t.getRenderTarget())throw Error(`Expected the owning game surface`);let r=t.getContext();if(r.drawingBufferWidth!==i||r.drawingBufferHeight!==a)throw Error(`Resize the shader group to match the game surface`);x=b.prepare(n),w();let o=t.autoClear;try{if(t.autoClear=!1,t.clearDepth(),t.render(v,y),r.isContextLost())throw Error(`Context lost during shader submission`)}finally{t.autoClear=o}}),r.add(O),O}var _c=`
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
`,vc=Array.from({length:8},(e,t)=>t),yc=`
uniform sampler2D maskImages[8];
uniform vec4 maskBounds[8];
uniform vec4 maskModes[8];
uniform vec4 maskQuadA[8],maskQuadB[8];
uniform vec3 maskX[8],maskY[8];
uniform int maskCount;
`,bc=vc.map(e=>`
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
`).join(``),xc=class{uniforms={maskCount:{value:0},maskBounds:{value:new Float32Array(32)},maskModes:{value:new Float32Array(32)},maskQuadA:{value:new Float32Array(32)},maskQuadB:{value:new Float32Array(32)},maskX:{value:new Float32Array(24)},maskY:{value:new Float32Array(24)},maskImages:{value:vc.map(()=>null)}};set(e,t){let{maskCount:n,maskBounds:r,maskModes:i,maskImages:a,maskX:o,maskY:s}=this.uniforms;n.value=e.length,a.value.fill(null);for(let n=0;n<e.length;n++){let c=e[n];r.value.set([c.x,c.y,c.width,c.height],4*n);let l=c.image?`kind`in c.image&&c.image.kind===`gpu-image`?2:1:0;i.value.set([l,c.polygon?2:Number(c.shape===`ellipse`),Number(!!c.inverted),c.radius??0],4*n),c.polygon&&(this.uniforms.maskQuadA.value.set(c.polygon.slice(0,4),4*n),this.uniforms.maskQuadB.value.set(c.polygon.slice(4),4*n));let[u,d,f,p,m,h]=c.inverse??[1,0,0,1,0,0];o.value.set([u,f,m],3*n),s.value.set([d,p,h],3*n),c.image&&(a.value[n]=t(c))}}};function Q(e,t){if(!e)throw RangeError(`Invalid 3D `+t)}function Sc(e){Q(e.length===3&&e.every(Number.isFinite),`vector`)}function Cc(e){Q(Number.isInteger(e)&&e>=0&&e<=0xffffff,`color`)}function wc(e){return`displayWidth`in e?e.displayWidth:`naturalWidth`in e?e.naturalWidth:e.width}function Tc(e){return`displayHeight`in e?e.displayHeight:`naturalHeight`in e?e.naturalHeight:e.height}function Ec(e,t){Q([e.width,e.height].every(e=>Number.isFinite(e)&&e>0&&e<=t),`screen dimensions`);let n=e.effects;if(n){for(let e of[n.darkness,n.vignette,n.glow])e!==void 0&&Q(Number.isFinite(e)&&e>=0&&e<=1,`effect strength`);if(Cc(n.ambient??0),Cc(n.tint??0xffffff),n.shadows)for(let e of n.shadows.blockers)for(let t of e)Q(Number.isFinite(t.x)&&Number.isFinite(t.y),`shadow blocker`);for(let e of n.lights??[])e.height!==void 0&&Q(Number.isFinite(e.height),`light height`),Q([e.x,e.y,e.radius,e.intensity].every(Number.isFinite)&&e.radius>0&&e.intensity>=0&&e.intensity<=1,`point light`),Cc(e.color)}for(let n of e.items){if(n.gradient&&Q(!!n.image&&[4,6].includes(n.gradient.length)&&n.gradient.every(Number.isFinite),`gradient`),n.box&&Q(n.box.length===6&&n.box.every(Number.isFinite)&&n.box[2]>=0&&n.box[3]>=0&&n.box[4]>=-Math.min(n.box[2],n.box[3])&&n.box[5]>=0,`rounded box`),n.blur!==void 0&&Q(Number.isFinite(n.blur)&&n.blur>=0,`shadow blur`),n.adjust&&Q(n.adjust.length===2&&n.adjust.every(Number.isFinite)&&n.adjust[0]>=0&&n.adjust[0]<=1&&n.adjust[1]>=0,`color adjustment`),n.masks!==void 0){Q(Array.isArray(n.masks)&&n.masks.length<=8,`mask stack`);for(let e of n.masks){Q(!!e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.width)&&e.width>0&&Number.isFinite(e.height)&&e.height>0,`mask bounds`),Q(e.shape===void 0||e.shape===`rectangle`||e.shape===`ellipse`,`mask shape`),e.polygon&&Q(e.polygon.length===8&&e.polygon.every(Number.isFinite)&&!e.radius&&e.shape!==`ellipse`,`mask polygon`),e.radius!==void 0&&Q(Number.isFinite(e.radius)&&e.radius>=0,`mask radius`),e.inverse&&Q(e.inverse.length===6&&e.inverse.every(Number.isFinite),`mask transform`);for(let t of[e.inverted,e.smoothing,e.dynamic])Q(t===void 0||typeof t==`boolean`,`mask flag`);if(e.image!==void 0){Q(!!e.image&&typeof e.image==`object`,`mask image`);let n=wc(e.image),r=Tc(e.image);Q(Number.isInteger(n)&&Number.isInteger(r)&&n>0&&r>0&&n<=t&&r<=t,`mask dimensions`)}}}if(n.circle&&Q(n.circle.length===4&&n.circle.every(Number.isFinite),`circle`),n.polygon){Q(n.polygon.length===8,`polygon`);for(let e=0;e<8;e++)Q(Number.isFinite(n.polygon[e]),`polygon`)}n.transform&&Q(n.transform.length===6&&n.transform.every(Number.isFinite),`transform`),n.blend!==void 0&&Q(n.blend===`normal`||n.blend===`additive`||n.blend===`multiply`,`blend`),Q(Number.isFinite(n.x)&&Number.isFinite(n.y)&&Number.isFinite(n.width)&&Number.isFinite(n.height)&&n.width>=0&&n.height>=0,`screen bounds`),Cc(n.color??0xffffff);let e=n.opacity??1;if(Q(Number.isFinite(e)&&e>=0&&e<=1,`opacity`),Q(!(n.image&&n.text!==void 0),`ambiguous sprite`),n.image&&`displayWidth`in n.image&&Q(n.image.displayWidth>0&&n.image.displayHeight>0,`closed video frame`),n.text!==void 0&&Q(typeof n.text==`string`&&n.width<=t&&n.height<=t,`text`),n.clip&&Q(n.clip.length===4&&n.clip.every(Number.isFinite)&&n.clip[2]>=0&&n.clip[3]>=0,`clip`),n.crop){let[e,t,r,i]=n.crop;Q(!!n.image&&n.crop.every(Number.isFinite)&&e>=0&&t>=0&&r>0&&i>0&&e+r<=wc(n.image)&&t+i<=Tc(n.image),`atlas crop`)}}}function el(e,t=1/0){let n=e.camera;Sc(n.position),Sc(n.target),Q(n.position.some((e,t)=>e!==n.target[t]),`camera direction`);let r=n.near??.05,i=n.far??500;Q(r>0&&i>r&&Number.isFinite(i),`clip range`),Q(n.kind===`perspective`?n.fov>0&&n.fov<Math.PI:n.kind===`orthographic`&&n.height>0&&Number.isFinite(n.height),`projection`);let a=e.reflectionProbes??(e.reflectionProbe===void 0?[]:[e.reflectionProbe]),o;Q(Array.isArray(a)&&a.length<=4&&!(e.reflectionProbe&&e.reflectionProbes),`reflection probe count`);for(let n of a){if(e.reflectionProbes&&Q(Array.isArray(n?.receivers)&&!!n.receivers.length,`local probe receivers`),n?.receivers){Q(Array.isArray(n.receivers),`probe receivers`);for(let t of n.receivers)o??=new Set,Q(!o.has(t)&&e.nodes.some(e=>e.id===t&&e.shape!==`group`),`probe receiver`),o.add(t)}if(Q(n?.blur===void 0||typeof n.blur==`boolean`,`probe blur`),Q(!!n&&Array.isArray(n.position),`reflection probe`),Sc(n.position),Q(n.refresh===void 0||typeof n.refresh==`boolean`,`reflection refresh`),n.contributors!==void 0){let t=n.contributors;Q(!!t&&typeof t==`object`&&!Array.isArray(t),`probe contributors`);let{actors:r,liveGroups:i,instances:a}=t;if(t.nodes&&Q(Array.isArray(t.nodes)&&t.nodes.every(e=>typeof e==`string`&&!!e),`probe nodes`),a!==void 0){let t=e.liveGroups??(e.live?[e.live]:[]);Q(Array.isArray(a)&&new Set(a.map(e=>e.group)).size===a.length,`probe instance groups`);for(let{group:e,indices:n}of a){let r=t[e]?.instances?.length;Q(Number.isSafeInteger(e)&&r!==void 0&&!i?.includes(e)&&Array.isArray(n)&&new Set(n).size===n.length&&n.every(e=>Number.isSafeInteger(e)&&e>=0&&e<r),`probe instances`)}}r!==void 0&&Q(Array.isArray(r)&&r.every(e=>typeof e==`string`&&e.length>0)&&new Set(r).size===r.length,`probe actors`),i!==void 0&&Q(Array.isArray(i)&&i.every(e=>Number.isSafeInteger(e)&&e>=0)&&new Set(i).size===i.length,`probe live groups`)}let r=n.size??64,i=n.intensity??.35;Q([32,64,128,256].includes(r)&&r<=t,`reflection resolution`),Q(Number.isFinite(i)&&i>=0,`reflection intensity`),n.surfaces!==void 0&&Q(Array.isArray(n.surfaces)&&n.surfaces.every(e=>[`eye`,`skin`,`hair`,`oral`,`fabric`,`standard`].includes(e)),`reflection surfaces`)}Cc(e.background??0);let s=e.ambient??1;if(Q(Number.isFinite(s)&&s>=0,`ambient`),e.sun){Q([256,512,1024,2048].includes(e.sun.shadowSize??1024),`shadow size`);let t=e.sun.shadowFocus;t!==void 0&&(Q(!!t&&Array.isArray(t.center)&&Number.isFinite(t.size)&&t.size>0&&Number.isFinite(t.casterReach??0)&&(t.casterReach??0)>=0&&Number.isFinite(t.normalBias??0)&&(t.normalBias??0)>=0&&Number.isFinite(t.bias??0)&&Math.abs(t.bias??0)<=1,`shadow focus`),Sc(t.center)),Sc(e.sun.position),Q(e.sun.position.some(e=>e!==0)&&e.sun.intensity>=0&&Number.isFinite(e.sun.intensity),`sun`)}for(let t of e.actors??[])t.position&&Sc(t.position),t.rotation&&Sc(t.rotation),t.scale!==void 0&&Q(Number.isFinite(t.scale)&&t.scale>0,`actor scale`);Q(!(e.live&&e.liveGroups),`ambiguous live groups`),tl(e,t);for(let n of e.overlays??[])Ec(n,t)}function tl(e,t){if(Array.isArray(e.nodes)&&e.nodes.length===0&&e.screens==null)return;let n=new Map,r=!1,i;for(let t of e.nodes){t.parent!==void 0&&(r=!0),Q(!!t.id&&!n.has(t.id),`node ID`),Q([`group`,`box`,`sphere`].includes(t.shape),`shape`),n.set(t.id,t),t.position&&Sc(t.position),t.rotation&&Sc(t.rotation),t.scale&&(Sc(t.scale),Q(t.scale.every(e=>e>0),`scale`)),Cc(t.color??0xffffff),t.emissive!==void 0&&Q(Number.isInteger(t.emissive)&&t.emissive>=0&&t.emissive<=0xffffff,`emissive`);for(let e of[t.roughness??1,t.metalness??0])Q(e>=0&&e<=1,`material`)}for(let r of e.screens??[])i??=new Set,Q(n.get(r.node)?.shape===`box`&&!i.has(r.node),`screen node`),i.add(r.node),Ec(r,t),Q(Number.isInteger(r.width)&&Number.isInteger(r.height),`texture dimensions`);if(!r)return;let a=new Map;for(let t of e.nodes){let e=t;for(;e&&e.parent!==void 0;){let r=a.get(e.id);if(Q(r!==t,`parent cycle`),r)break;a.set(e.id,t),e=n.get(e.parent),Q(!!e,`missing parent`)}}}var nl=class extends Error{assetId;constructor(e,t,n){super(`GLB `+e+`: `+t,{cause:n}),this.assetId=e,this.name=`AssetError`}};function rl(e,t,n,r,i){let{lineHeight:a,align:o=`left`,wrap:s=!0,overflow:c=`clip`}=r;if(![t,n,a].every(e=>Number.isFinite(e)&&e>0)||![`left`,`center`,`right`].includes(o)||![`clip`,`ellipsis`].includes(c))throw RangeError(`Invalid text layout`);let l=Math.floor(n/a),u=[],d=!1,f=!1,p;function m(e){return p??=new Intl.Segmenter(void 0,{granularity:`grapheme`}),Array.from(p.segment(e),e=>e.segment)}function h(e){if(i(e)<=t||(d=!0,c===`clip`))return e;let n=m(e),r=0,a=n.length;for(;r<a;){let e=Math.ceil((r+a)/2);i(n.slice(0,e).join(``)+`…`)<=t?r=e:a=e-1}return i(`…`)<=t?n.slice(0,r).join(``)+`…`:``}for(let n of e.split(/\r?\n/)){if(u.length>=l){f=!0;break}if(!s){u.push(h(n));continue}let e=``;for(let r of n.split(/\s+/)){if(!r)continue;let n=e?e+` `+r:r;if(i(n)<=t)e=n;else{if(e&&=(u.push(e),``),u.length>=l){f=!0;break}if(i(r)<=t)e=r;else{for(let n of m(r)){if(e&&i(e+n)>t&&(u.push(h(e)),e=``,u.length>=l)){f=!0;break}e+=n}if(u.length>=l)break}}}u.length<l&&u.push(h(e))}if(f&&c===`ellipsis`&&u.length){let e=u.length-1;u[e].endsWith(`…`)||(u[e]=h(u[e]+`…`))}return{truncated:d||f,height:u.length*a,lines:u.map((e,n)=>{let r=i(e);return{text:e,width:r,x:o===`right`?t-r:o===`center`?(t-r)/2:0,y:(n+.5)*a}})}}function il(e,t,n,r,i){if(e.fillStyle=`#fff`,e.textBaseline=`middle`,!i){e.fillText(t,0,r/2,n);return}let a=rl(t,n,r,i,t=>e.measureText(t).width);if(i.shadow){let{color:t,blur:n,x:r,y:a}=i.shadow;if(![n,r,a].every(Number.isFinite)||n<0)throw RangeError(`Invalid text shadow`);e.shadowColor=t,e.shadowBlur=n,e.shadowOffsetX=r,e.shadowOffsetY=a}if(i.outline){if(!(Number.isFinite(i.outline.width)&&i.outline.width>0))throw RangeError(`Invalid text outline`);e.strokeStyle=i.outline.color,e.lineWidth=i.outline.width*2,e.lineJoin=`round`;for(let t of a.lines)e.strokeText(t.text,t.x,t.y);e.shadowColor=`transparent`}for(let t of a.lines)e.fillText(t.text,t.x,t.y)}var al=new WeakMap;function ol(e,t){if(!t.some(e=>e.text!==void 0))return t;let n=[];for(let r of t){if(r.text===void 0){n.push(r);continue}let{text:t,textStyle:i,width:a,height:o,x:s,y:c,font:l=`16px sans-serif`,...u}=r;if(!t||!a||!o||!r.opacity&&r.opacity!==void 0)continue;if(i?.outline||i?.shadow||u.circle||u.box||u.blur!==void 0)throw Error(`Use Draw commands for styled atlas text`);let d={font:l,textAlign:`left`,textBaseline:`middle`,direction:`ltr`},f=i?rl(t,a,o,i,t=>cl(e,d,t).width).lines:[{text:t,x:0,y:o/2}],[p,m,h,g]=u.clip??[s,c,a,o],_=Math.max(s,p),v=Math.max(c,m),y=[_,v,Math.max(0,Math.min(s+a,p+h)-_),Math.max(0,Math.min(c+o,m+g)-v)];for(let t of f)cl(e,d,t.text,0,s+t.x,c+t.y,i?1/0:a,(e,t,r,i,a,o)=>n.push({...u,image:e,crop:t,x:r,y:i,width:a,height:o,clip:y}))}return n}var sl;function cl(e,t,n,r=0,i=0,a=0,o=1/0,s){let c=e.glyphs?.(t.font,r);if(!c)throw Error(`Missing glyph atlas for `+t.font);let{image:l,size:u,ascent:d,descent:f,glyphs:p}=c,m=Number(/(?:^|\s)([\d.]+)px\b/.exec(t.font)?.[1]),h=wc(l),g=Tc(l);if(![h,g,m,u,d,f].every(Number.isFinite)||Math.min(h,g,m,u)<=0||Math.min(d,f)<0||!(d+f>0)||!(o>0))throw RangeError(`Invalid atlas, px font or text dimensions`);let _=m/u,v=d*_,y=f*_,b=t.direction===`rtl`,x=t.textAlign,S=t.textBaseline,C=S===`middle`?(v-y)/2:S===`top`?v:S===`hanging`?.8*v:S===`bottom`||S===`ideographic`?-y:0,w=Object.hasOwn(p,n);if(b&&!w&&n)throw Error(`Supply a shaped right-to-left run`);let T=w?[n]:Array.from((sl??=new Intl.Segmenter(void 0,{granularity:`grapheme`})).segment(n),e=>e.segment),E=0,D=1/0,O=1/0,k=-1/0,A=-1/0,j=T.map(e=>{if(!Object.hasOwn(p,e))throw Error(`Missing atlas glyph `+e);let t=p[e],n=E+(t.x??0),r=t.y??-d,i=t.crop;if(![n,r,t.advance].every(Number.isFinite)||t.advance<0)throw RangeError(`Invalid glyph metrics`);if(E+=t.advance,i){let[e,t,a,o]=i;if(i.length!==4||!i.every(Number.isFinite)||e<0||t<0||a<=0||o<=0||e+a>h||t+o>g)throw RangeError(`Invalid glyph crop`);D=Math.min(D,n),O=Math.min(O,r),k=Math.max(k,n+a),A=Math.max(A,r+o)}return{crop:i,dx:n,dy:r}}),M=Math.min(E*_,o),N=E?M/E:_,P=x===`center`?M/2:x===`right`||x===(b?`start`:`end`)?M:0;if(s)for(let{crop:e,dx:t,dy:n}of j)e&&s(l,e,i-P+t*N,a+C+n*_,e[2]*N,e[3]*_);let ee=D!==1/0;return{width:M,actualBoundingBoxLeft:ee?P-D*N:0,actualBoundingBoxRight:ee?k*N-P:0,actualBoundingBoxAscent:ee?-O*_-C:0,actualBoundingBoxDescent:ee?A*_+C:0,fontBoundingBoxAscent:v-C,fontBoundingBoxDescent:y+C,emHeightAscent:v-C,emHeightDescent:y+C,alphabeticBaseline:-C,hangingBaseline:.8*v-C,ideographicBaseline:-y-C}}var ll=new WeakMap,ul=new WeakSet;function dl(e,t){return(!t||ul.has(t))&&ul.add(e),e}function fl(e){let t=ll.get(e);t?t.add(e):e.dispose()}var pl=new WeakMap,ml=new WeakMap;function hl(e,t){let n=new Set,r=new Set,i=gl();ml.set(e,()=>i.stats(n.size,r.size));function a(){for(let e of n)ll.delete(e);n.clear();for(let e of r)e.dispose();r.clear()}pl.set(e,function(){if(a(),e.xr.isPresenting)return;let i=new Set;t.traverseVisible(t=>{if(t instanceof Se)for(let a of Array.isArray(t.material)?t.material:[t.material]){if(n.size>=64||!ul.has(a)||ll.has(a))continue;let t=e.properties?.get?.(a);if(!t||typeof t!=`object`||!(`programs`in t)||!(t.programs instanceof Map))continue;let o=Array.from(t.programs.values(),e=>e?.id);if(!o.length||!o.every(Number.isInteger))continue;let s=o.sort().join(`,`);i.has(s)||(i.add(s),n.add(a),ll.set(a,r))}})});let o=e.renderBufferDirect,s=function(t,n,r,a,s,c){let l=e.getRenderTarget(),u=s instanceof Se&&a instanceof W&&a.type===`MeshStandardMaterial`&&ul.has(a)&&!a.transparent&&e.toneMapping===0&&l?.texture.generateMipmaps&&!(`isWebGLCubeRenderTarget`in l);o.call(e,t,n,r,u?i.variant(a):a,s,c)};return{release:a,enter(){!e.xr.isPresenting&&e.renderBufferDirect===o&&(e.renderBufferDirect=s)},leave(){e.renderBufferDirect===s&&(e.renderBufferDirect=o)},reset(){a(),i.reset()}}}function gl(e=!1){let t=new Map,n=0,r=0,i=0,a=0;function o({target:e}){if(!(e instanceof W))return;e.removeEventListener(`dispose`,o);let n=t.get(e);n&&(t.delete(e),i++,n.copy.dispose())}function s(e,t){`defines`in e&&e.defines&&typeof e.defines==`object`&&Object.assign(t,{defines:{...e.defines}})}return{variant:function(i,c){if(e&&!ul.has(i))return i;let l=t.get(i);if(l&&l.version!==i.version&&(o({target:i}),l=void 0),l)r++;else{if(t.size>=512)return i;let r=i.clone();if(s(i,r),r.onBeforeCompile=i.onBeforeCompile,r.customProgramCacheKey=i.customProgramCacheKey,t.set(i,l={copy:r,version:i.version,scope:c}),n++,a=Math.max(a,t.size),i.addEventListener(`dispose`,o),e)return r}let{copy:u}=l;return e?(c&&l.scope===c||(u.copy(i),s(i,u),l.scope=c),u):(u.color.copy(i.color),u.emissive.copy(i.emissive),u.emissiveIntensity=i.emissiveIntensity,u.side=i.side,u.opacity=i.opacity,u.alphaMap=i.alphaMap,u.alphaTest=i.alphaTest,u)},stats:(e,t)=>function(e,t,n,r,i,a){return{allocations:e,reuses:t,releases:n,resident:e-n,peak:r,held:i,pending:a}}(n,r,i,a,e,t),reset(){for(let e of t.keys())o({target:e})}}}function _l(e,t,n){let r=new Map,i=new j,a=[1,0,2],o=!1;t.traverseVisible(t=>{if(!(t instanceof H)||!t.layers.test(n.layers))return;let s=t.material;if(s instanceof W&&s.visible){if(`transmission`in s&&s.transmission)o=!0;else if(!s.transparent){if(t instanceof Se){if(i.add(new Se(t.geometry,s)),!t.castShadow||t.customDepthMaterial||!e.shadowMap.enabled)return;let n=t.geometry.morphAttributes,o=s.shadowSide??a[s.side],c=[o,s.alphaTest>0,n.position?.length,!!n.normal,!!n.color,!!s.displacementMap,!n.position&&!!s.map].join(`/`);if(r.has(c))return;let l=new st({depthPacking:v,side:o,map:s.map,alphaMap:s.alphaMap,alphaTest:s.alphaToCoverage?.5:s.alphaTest,displacementMap:s.displacementMap});r.set(c,l),i.add(new Se(t.geometry,l))}else t.type===`Mesh`&&i.add(new H(t.geometry,s))}}});let s=()=>{for(let e of r.values())e.dispose()};if(!o){s();return}let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),d=new he(1,1,{depthBuffer:!1});try{return e.setRenderTarget(d),e.compile(i,n,t),s}catch(e){throw s(),e}finally{e.setRenderTarget(c,l,u),d.dispose()}}function vl(e,t){if(typeof t.report!=`function`||t.readback!==void 0&&typeof t.readback!=`function`)throw TypeError(`Invalid preparation measurement`);let n=performance.now(),r=e.info.programs?.length??0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=n,f=()=>{let e=performance.now(),t=e-d;return d=e,t};return{setup(){i=f()},compiled(){a=f()},uploaded(e,t,n){c=e,l=t,u=n,s=f()},linked(){o=f()},presented(){let p=f(),m=null;t.readback&&(t.readback(),m=f()),t.report({setupMs:i,compileMs:a,linkWaitMs:o,textureUploadMs:s,texturesVisited:c,uploadSubmitMs:l,uploadYields:u,presentationMs:p,readbackMs:m,totalMs:d-n,newPrograms:Math.max(0,(e.info.programs?.length??0)-r)})}}}async function yl(e,t,n,r){let i=new Set;t.traverse(e=>{if(e instanceof H)for(let t of Array.isArray(e.material)?e.material:[e.material])for(let e of Object.values(t))e instanceof h&&!e.isRenderTargetTexture&&!(`isVideoTexture`in e)&&e.image&&i.add(e)});let a=performance.now(),o=0,s=0,c=0;for(let t of i){n();let r=performance.now();e.initTexture(t);let l=performance.now();o+=l-r,++c<i.size&&l-a>=4&&(s++,await new Promise(e=>setTimeout(e,0)),a=performance.now())}r?.uploaded(i.size,o,s)}var bl=new WeakMap,xl=e=>e instanceof q&&e.array instanceof Float32Array&&e.itemSize===3&&!e.normalized;function Sl(e){let t=e.geometry,n=t.attributes.position,r=t.morphAttributes.position;if(Object.values(t.attributes).some(e=>!(e instanceof q))||!t.morphTargetsRelative||!xl(n)||!r?.length||t.morphAttributes.normal||t.morphAttributes.color||r.length!==e.morphTargetInfluences?.length||!r.every(e=>xl(e)&&e.count===n.count))return;let i=new gt;for(let[e,n]of Object.entries(t.attributes))i.setAttribute(e,n.clone());t.index&&i.setIndex(t.index.clone());for(let e of t.groups)i.addGroup(e.start,e.count,e.materialIndex);i.setDrawRange(t.drawRange.start,t.drawRange.count);let a=i.getAttribute(`position`);a.setUsage(I);let o=r,s=new Float32Array(r.length);return{mesh:e,source:t,geometry:i,update:function(){let t=e.morphTargetInfluences;if(!s.some((e,n)=>e!==Math.fround(t[n])))return;s.set(t);let r=a.array;r.set(n.array);for(let e=0;e<s.length;e++){let t=s[e];if(!t)continue;let n=o[e].array;for(let e=0;e<r.length;e++)r[e]+=Math.fround(n[e]*t)}a.needsUpdate=!0}}}var Cl=class{entries=new Map;constructor(e){bl.set(e,this)}sync(e){let t=0,n=0;for(let r of e){let e=r.geometry.attributes.position.count;t+=e,n+=e*r.morphTargetInfluences.length}if(t>131072||n>524288)this.dispose();else{for(let[t,n]of this.entries)e.includes(t)||(n.geometry.dispose(),this.entries.delete(t));for(let t of e)if(!this.entries.has(t)){let e=Sl(t);e&&this.entries.set(t,e)}}}draw(e){try{for(let e of this.entries.values())e.update(),e.mesh.geometry=e.geometry;e()}finally{for(let e of this.entries.values())e.mesh.geometry=e.source}}dispose(){for(let e of this.entries.values())e.geometry.dispose();this.entries.clear()}};function wl(e){let t=e.userData.surface;if(t===`skin`||t===`eye`||t===`hair`||t===`oral`||t===`fabric`||t===`standard`)return t;let n=e.name;return/^(bodySkin|paleSkin|headSkin)$/.test(n)?`skin`:n===`eyeBallMat`?`eye`:n===`teethMat`||n===`tongueMat`?`oral`:/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(n)?`hair`:/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(n)?`fabric`:`standard`}var Tl=new WeakMap;function El(e){return Tl.get(e)}function eu(e,t){let n=e.clone(!1);n.name=``,n.position.set(0,0,0),n.quaternion.identity(),n.scale.setScalar(1),n.updateMatrix(),n.morphTargetInfluences=e.morphTargetInfluences,n.castShadow=!1,n.onBeforeRender=()=>{n.receiveShadow=e.receiveShadow};let r=t.clone();return r.transparent=!0,r.depthWrite=!1,r.forceSinglePass=!0,r.alphaTest=.05,r.color=t.color,tu(r,`hair`,!0),n.material=r,Tl.set(e,n),e.add(n),r}function tu(e,t,n=!1){!n&&t===`hair`&&e.alphaTest>0&&(e.alphaTest=.62),e.customProgramCacheKey=()=>`studio-1-`+t+(n?`-tips`:``),e.onBeforeCompile=e=>{let r=(t,n)=>{let r=`#include <`+t+`>`;if(!e.fragmentShader.includes(r))throw Error(`Missing studio hook `+t);e.fragmentShader=e.fragmentShader.replace(r,n+`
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
`)}}function nu(e){return`
vec2 pDx=dFdx(${e}),pDy=dFdy(${e});
vec2 pA=(3.*pDx+pDy)*.125,pB=(pDx-3.*pDy)*.125;
`}var ru=`
#if defined(USE_ALPHAMAP) && defined(USE_ALPHATEST) && defined(ALPHA_TO_COVERAGE)
{
${nu(`vAlphaMapUv`)}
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
`,iu=`
vec3 pAxes[4];
vec3 pDirection(mat3 basis,vec2 uv0){
vec2 dir=texture2D(pFlow,uv0).rg*2.-1.;
return basis*vec3(dot(dir,dir)<.0001?vec2(0,1):normalize(dir),0.);
}
vec2 pLobes(float arc,float power){
vec2 a=vec2(arc,arc+.18);
return pow(max(vec2(0.),1.-a*a),vec2(power,24.));
}
`,au=`
{
${nu(`pUv`)}
pAxes[0]=pDirection(pBasis,pUv+pA);
pAxes[1]=pDirection(pBasis,pUv-pA);
pAxes[2]=pDirection(pBasis,pUv+pB);
pAxes[3]=pDirection(pBasis,pUv-pB);
}
`,ou=`
float pPower=mix(12.,92.,pGloss);
vec2 pEnergy=vec2(0.);
for(int i=0;i<4;i++)pEnergy+=.25*pLobes(dot(pAxes[i],pHalf),pPower);
vec2 pFiltered=mix(pLobes(pArc,pPower),pEnergy,pSpecularFilter);
float pPrimary=pFiltered.x;
`,su;function cu(){if(su)return su;let e=new Float32Array(96);for(let t=0;t<32;t++){let n=Math.acos(2*t/31-1);for(let[r,i]of[.36,.19,.11].entries()){let a=0,o=0;for(let e=-48;e<=48;e++){let t=e/32,r=Math.exp(-.5*(t/i)**2);a+=r*Math.max(0,Math.cos(n+t)),o+=r}e[t*3+r]=a/o}}return su=e}function lu(e,t,n=!1){let r=t===`quality`,i=t===`performance`,a=`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`;return e===`skin`?i?a:`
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
${n?ou+`float pSecondary=`+(r?`pFiltered.y`:`0.`)+`;`:`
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
`:a}var uu=`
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
`;function du(e,t){return[e.role,t,!!e.flow,!!e.coverage,!!e.detail,!!e.poreNormal,!!e.wrinkleNormal,!!e.coverageFilter,!!e.specularFilter,...(e.layers??[]).map(e=>[!!e.mask,!!e.normal].join(`/`))].join(`:`)}function fu(e,t,n){function r(t,n){e[t]?e[t].value=n:e[t]={value:n}}function i(t,n){e[t]||r(t,new Y),e[t].value.setHex(n??0xffffff)}r(`pGloss`,t.gloss??.55),t.coverageFilter&&r(`pCoverageFilter`,t.coverageFilter),t.specularFilter&&r(`pSpecularFilter`,t.specularFilter),r(`pScattering`,t.scattering??.75),r(`pMoisture`,t.moisture??.7),r(`pDepth`,t.irisDepth??.5),r(`pThicknessScale`,t.thickness??.6),r(`pExpression`,t.expression??0),r(`pTransition`,t.transition??.5),i(`pRoot`,t.rootColor),i(`pTip`,t.tipColor),i(`pTintA`,t.highlight),i(`pTintB`,t.secondaryHighlight);for(let[e,i]of Object.entries({pFlow:t.flow,pDetail:t.detail,pPores:t.poreNormal,pWrinkle:t.wrinkleNormal}))i&&r(e,n(i));t.layers?.forEach((e,t)=>{r(`pWeight`+t,e.strength??1),r(`pTinted`+t,e.color===void 0?0:1),r(`pRough`+t,e.roughness??-1),i(`pColor`+t,e.color),e.mask&&r(`pMask`+t,n(e.mask)),e.normal&&r(`pNormal`+t,n(e.normal))})}function pu(e,t,n){let r=t===`performance`,i=t===`quality`,a=e.role===`hair`,o=`vec4 pD=`+(e.detail?`texture2D(pDetail,pUv);`:`vec4(1.,.5,1.,0.);`)+`pThickness=pD.r*pThicknessScale;diffuseColor.rgb*=pD.b;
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
`:`#include <map_fragment>`;return{color:o,eye:l,rough:c,normal:s?`mat3 pBasis=portraitFrame(normal,-vViewPosition,pUv);`+s:``}}var mu=e=>e.replace(`varying vec3 vColor;`,`centroid varying vec3 vColor;`),hu=mu(X.color_pars_vertex),gu=mu(X.color_pars_fragment);function _u(e,t,n=e=>e){let r={};fu(r,e,n);let i=Object.entries(r).map(([e,{value:t}])=>`uniform `+(typeof t==`number`?`float`:t instanceof Y?`vec3`:`sampler2D`)+` `+e+`;`).join(`
`),a=e.role===`skin`&&t!==`performance`;a&&(r.pProfile={value:cu()});let o=du(e,t),s=e.role;return{update:e=>fu(r,e,n),bind(n,c=!1){let l=n.onBeforeCompile,u=n.customProgramCacheKey(),{color:d,normal:f,rough:p,eye:m}=pu(e,t,c),h=!!e.specularFilter&&!c&&t!==`performance`;n.customProgramCacheKey=()=>u+`-portrait1-`+o,n.onBeforeCompile=function(o,c){l.call(this,o,c),s===`hair`&&n.vertexColors&&o.vertexShader.includes(`#include <color_pars_vertex>`)&&o.fragmentShader.includes(`#include <color_pars_fragment>`)&&(o.vertexShader=o.vertexShader.replace(`#include <color_pars_vertex>`,hu),o.fragmentShader=o.fragmentShader.replace(`#include <color_pars_fragment>`,gu)),Object.assign(o.uniforms,r),o.vertexShader=`varying vec2 pUv;
`+o.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
pUv=uv;`),e.coverageFilter&&(o.fragmentShader=o.fragmentShader.replace(`#include <alphatest_fragment>`,``).replace(`#include <alphamap_fragment>`,ru)),o.fragmentShader=i+(a?`
uniform vec3 pProfile[32];`:``)+`
varying vec2 pUv;float pThickness,pStrand;vec3 pTangent;
`+uu+(h?iu:``)+o.fragmentShader.replace(`#include <map_fragment>`,m).replace(`#include <color_fragment>`,`#include <color_fragment>
`+d+`
`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
`+p+`
`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
`+f+(h?au:``)+`
`).replace(`#include <lights_physical_pars_fragment>`,X.lights_physical_pars_fragment.replace(`reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`,lu(s,t,h)))}}}}var vu=new WeakMap;function yu(e){let t=new Map;function n(e){let n=e,r=t.get(n);return r?r.version!==n.version&&(r.local.copy(n),r.version=n.version):(r={local:n.clone(),version:n.version,used:!0},t.set(n,r)),r.used=!0,r.local}let r=new Map,i=new Map,a=new Map,o=new Set;function s(){for(let[e,t]of i)e.material=t;for(let[e,t]of a)e.visible=t;a.clear(),i.clear(),o.clear();for(let e of t.values())e.used=!1}function c(){for(let[e,n]of t)n.used||(n.local.dispose(),t.delete(e));for(let[e,t]of r)if(!o.has(e)){for(let e of t.values())fl(e.material);r.delete(e)}}return{reset:s,dispose(){s(),c()},apply(t){let s=t.quality??`balanced`;function l(e){let i=Object.hasOwn(t.materials,e.name)&&t.materials[e.name];if(!i||!(e instanceof W)||i.role===`hair`&&(!i.coverage||!i.flow))return e;o.add(e);let a=du(i,s),c=r.get(e);c||r.set(e,c=new Map);let l=c.get(s);if(!l||l.key!==a){l&&fl(l.material);let t=dl(e.clone(),e),r=_u(i,s,n);r.bind(t),l={key:a,program:r,material:t},vu.set(t,l),c.set(s,l)}else l.program.update(i);let u=l.material;return u.color.copy(e.color),u.opacity=e.opacity,i.coverage&&(u.alphaMap=n(i.coverage),u.alphaTest=e.alphaTest||.42,u.alphaToCoverage=!0),u}for(let t of e){let e=t.material,n=Array.isArray(e)?e.map(l):l(e);if(n!==e){let r=El(t);r&&(a.set(r,r.visible),r.visible=!1),i.set(t,e),t.material=n}}c()}}}var bu=new WeakMap,xu=new WeakSet;function Su(e){if(xu.has(e.object))return-1;let t=bu.get(e.object),n=e.material;return t&&n.type!==`MeshToonMaterial`&&function(e){return vu.has(e)}(n)?t.rank+.5:t&&(n.type===`MeshToonMaterial`||t.slot?.base===n||t.slot?.tint===n||t.local===n||Array.isArray(t.local)&&t.local.includes(n))?t.rank:e.material.id}function Cu(e,t){return e.groupOrder-t.groupOrder||e.renderOrder-t.renderOrder||Su(e)-Su(t)||e.material.id-t.material.id||e.z-t.z||e.id-t.id}function wu(e){e?.forEach(e=>e.dispose()),e?.clear()}function Tu(e,t,n,r=!1){let i=new Set,a=new Map,o=[];function s(e){let n=e.clone();return r&&dl(n),t&&n instanceof W&&tu(n,wl(n)),n}function c(e){let t=s(e);return i.add(t),t instanceof W&&a.set(t,t.color.clone()),t}let l=n&&e.length?new pt().id:0,u=0;for(let r of e){let a=l+u++/(2*e.length),d=r.material,f=t&&d instanceof W&&d.alphaTest>0&&wl(d)===`hair`;if(n&&d instanceof W&&d.type===`MeshStandardMaterial`&&!d.transparent&&d.depthWrite&&!f){let e=n.get(d);e||n.set(d,e=s(d)),r.material=e;let t={mesh:r,base:e};o.push(t),bu.set(r,{rank:a,slot:t})}else r.material=Array.isArray(d)?d.map(c):c(d),n&&bu.set(r,{rank:a,local:r.material}),f&&r.material instanceof W&&i.add(dl(eu(r,r.material),r.material))}let d=!1;return{update(e,t=!1){for(let[t,n]of a){let r=e?.[t.name];typeof r==`number`?t.color.setHex(r):t.color.copy(n)}if(t||e||d){d=!1;for(let n of o){let r=e?.[n.base.name];t||typeof r==`number`?(n.tint||i.add(n.tint=s(n.base)),typeof r==`number`?n.tint.color.setHex(r):n.tint.color.copy(n.base.color),n.mesh.material=n.tint,d=!0):n.mesh.material=n.base}}},dispose(){if(i.forEach(fl),i.clear(),n)for(let t of e)bu.delete(t)}}}var Eu=new WeakMap,ed=new WeakMap;function td(e,t){let n=new Set(t),r=e=>n.has(e)&&e.children.every(r);ed.set(e,t.filter(e=>!(e.parent&&n.has(e.parent))&&r(e)));let i=()=>ed.delete(e);for(let e of t)e.addEventListener(`childadded`,i)}function nd(e){let t=[];for(let n of e.children){let e=ed.get(n);if(e)for(let n of e)n.visible&&(n.visible=!1,t.push(n))}return()=>{for(let e of t)e.visible=!0}}function rd(e){return e?Eu.get(e):void 0}function id(e,t){let n=e.update.bind(e),r=new Float64Array(32*e.bones.length),i=!1,a=e.boneMatrices,o=e.boneTexture,s;e.update=()=>{let c=!i||a!==e.boneMatrices||o!==e.boneTexture,l=t&&rd(t);if(c||!l||l!==s){s=l;for(let t=0;t<e.bones.length;t++){let n=e.bones[t].matrixWorld.elements,i=e.boneInverses[t].elements,a=t*32;if(!c){for(let e=0;e<16;e++)if(n[e]!==r[a+e]||i[e]!==r[a+e+16]){c=!0;break}}c&&(r.set(n,a),r.set(i,a+16))}c&&(i=!1,n(),a=e.boneMatrices,o=e.boneTexture,i=!0)}}}var ad=new WeakMap;function od(e){return ad.get(e)??0}function sd(e){let t=[];e.meshes.forEach((n,r)=>{if(!n)return;let{attributes:i,morphAttributes:a}=n.geometry,o=a.position;if(!o||o.length<3||o.length>16||a.normal||a.color||o.some(e=>e.itemSize!==3||e.count!==i.position.count))return;let s=[];for(let e=0;e<i.position.count;e++)o.some(t=>t.getX(e)!==0||t.getY(e)!==0||t.getZ(e)!==0)&&s.push(e);s.length<1024||t.push({mesh:n,offset:e.offsets[r],vertices:s})});let n=t.sort((e,t)=>t.vertices.length-e.vertices.length).slice(0,3);for(let{mesh:e,vertices:t}of n){let n=e.geometry.attributes.position.count;if(t.length*2>n)for(let e=0;e<n;e++)t[e]=e}return n}function cd(e,t,r){let i=sd(t),a=i.reduce((e,t)=>e+t.vertices.length,0),o=Math.max(0,...i.map(e=>e.mesh.geometry.morphAttributes.position.length));if(!a||Math.max(a,r)>e.capabilities.maxTextureSize)return;let s=i.reduce((e,t)=>e+t.mesh.geometry.attributes.position.count,0),c=a*(16*(r+o)+20)+4*s+8*t.count;if(c>50331648-od(e))return;let l=new Float32Array(a*3),u=new Float32Array(a*2),d=new Float32Array(a*o*4),p=new Map,m=0;for(let{mesh:e,offset:t,vertices:n}of i){let r=e.geometry.attributes.position,i=e.geometry.morphAttributes.position,o=n.length===r.count?m:new Float32Array(r.count);for(let e of n)typeof o!=`number`&&(o[e]=m+1),l[m*3]=r.getX(e),l[m*3+1]=r.getY(e),l[m*3+2]=r.getZ(e),u[m*2]=t,u[m*2+1]=i.length,i.forEach((t,n)=>{let r=(n*a+m)*4;d[r]=t.getX(e),d[r+1]=t.getY(e),d[r+2]=t.getZ(e)}),m++;p.set(e,typeof o==`number`?o:new q(o,1))}let h=new le(d,a,o,C,n);h.needsUpdate=!0;let g=new he(a,r,{type:n,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,minFilter:bt,magFilter:bt}),_=new P,v=new x(new Float32Array(t.count*2),2);_.setAttribute(`position`,new q(l,3)),_.setAttribute(`shapeInfo`,new q(u,2)),_.setAttribute(`job`,v);let y=0;for(let e of p.values())typeof e!=`number`&&_.setAttribute(`lookup`+y++,e);let b=new f({depthTest:!1,depthWrite:!1,blending:0,uniforms:{delta:{value:h},poses:{value:t.poses.map}},vertexShader:`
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
}`,fragmentShader:`varying vec3 result; void main(){gl_FragColor=vec4(result,1.);}`}),S=new ne,w=new _e,T=new A(_,b);T.frustumCulled=!1,S.add(T),ad.set(e,od(e)+c);let E=!1;return{indices:p,texture:g.texture,jobs:v,draw(t){if(!t)return;_.instanceCount=t,v.needsUpdate=!0;let n=e.getRenderTarget(),r=e.autoClear,i=e.getActiveCubeFace(),a=e.getActiveMipmapLevel();try{if(e.autoClear=!1,e.setRenderTarget(g),!E){let t=e.getContext();if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error(`Float framebuffer unavailable`);E=!0}e.render(S,w)}finally{e.setRenderTarget(n,i,a),e.autoClear=r}},dispose(){ad.set(e,od(e)-c),g.dispose(),h.dispose(),b.dispose(),_.dispose()}}}var ld=new WeakMap;function ud(e){return ld.get(e)}var dd=class{#e=new Map;#t=[];constructor(e){for(let t=e-1;t>=0;t--)this.#t.push(t)}retain(e,t){for(let[n,r]of this.#e)!e.has(n)&&!t?.has(n)&&(this.#e.delete(n),this.#t.push(r))}slot(e,t){let n=this.#e.get(e);if(n!==void 0)return n;let r=this.#t.pop();if(r===void 0)throw Error(`Shape capacity exceeded`);return t(r),this.#e.set(e,r),r}},fd=class{#e=new Set;#t=new Set;#n;#r;#i=!1;#a=!1;#o=0;#s;#c=()=>this.dispose();update(e,t){if(this.#a)return;if(!t||!e.ordered||t.xr.isPresenting){this.#n&&this.dispose();return}let n=e.instances.data.length/e.count,r=new Set,i=0,a=0;for(let t=0;t<e.count;t++){let o=e.placements[e.instances.data[t*n+16]];this.#e.has(o)?i++:this.#t.has(o)&&a++,r.add(o)}let o=e.count*.75;try{if(this.#o=i+a<o?this.#o+1:0,this.#o){if(!this.#n)return;if(this.#o>2){this.dispose();return}}if(!this.#n){if(t.capabilities.maxVertexTextures<4||t.capabilities.maxAttributes<16||!t.extensions.has(`EXT_color_buffer_float`)){this.#a=!0;return}this.#i=i<o;let n=e.count*(this.#i?2:1);if(this.#n=cd(t,e,n),!this.#n){this.#a=!0;return}this.#s=t,t.domElement.addEventListener(`webglcontextlost`,this.#c),this.#r=new dd(n);for(let[e,t]of this.#n.indices)typeof t!=`number`&&e.geometry.setAttribute(`shapeIndex`,t),ld.set(e.material,{texture:this.#n.texture,start:typeof t==`number`?t:void 0}),e.material.needsUpdate=!0}let s=this.#n,c=this.#r;c.retain(r,this.#i?this.#e:void 0);let l=0;for(let t=0;t<e.count;t++){let r=e.instances.data[t*n+16],i=c.slot(e.placements[r],e=>s.jobs.setXY(l++,r,e));e.transforms.shape(t,i)}s.draw(l)}catch(e){this.dispose(),this.#a=!0,console.warn(`Maverick shape cache unavailable, using ordinary morphs`,e)}finally{this.#t=this.#e,this.#e=r}}dispose(){if(this.#s?.domElement.removeEventListener(`webglcontextlost`,this.#c),this.#s=void 0,this.#o=0,this.#n){for(let e of this.#n.indices.keys())ld.delete(e.material),e.material.dispose(),e.material.needsUpdate=!0,e.geometry.hasAttribute(`shapeIndex`)&&e.geometry.deleteAttribute(`shapeIndex`);this.#n.dispose()}this.#r=this.#n=void 0,this.#e=new Set,this.#t=new Set}};function pd(e,t){if(!t)return``;if(t>16)return`
for(int i=0;i<MORPHTARGETS_COUNT;i++){
int k=morphOffset+i;
morphTargetInfluences[i]=texelFetch(poseTable,poseCoord(k/4,poseRow),0)[k%4];
}`;let n=[],r=e%4;for(let e=0;e<t;e++){let t=Math.floor((r+e)/4),i=`xyzw`[(r+e)%4];e&&i!==`x`||n.push(`vec4 weights${t}=texelFetch(poseTable,poseCoord(morphOffset/4+${t},poseRow),0);`),n.push(`morphTargetInfluences[${e}]=weights${t}.${i};`)}return n.join(`
`)}function md(e,t,n,r,i,a,o,s,c=!1,l=!1,u=!1,d){let f=s instanceof Int32Array,p=!u&&r.image.height<8,m=p&&d,h=s===void 0?`varying vec3 actorTint;`:``,g=f,_=o&&o<=16?o+`-`+i%4:`generic`,v=n.image.height+`-`+e.customProgramCacheKey()+`-`+_+(c?`-sparse`:``)+(u?`-affine`:p?`-full`:``);return t.customProgramCacheKey=()=>v+`-actor-batch-`+(ud(t)?.start??(ud(t)?`s`:`n`))+`-`+Number(g)+Number(l)+`-`+a+`-`+(f?`ordered`:s===void 0?`solid`:`single`),t.onBeforeCompile=(d,_)=>{e.onBeforeCompile.call(e,d,_),Object.assign(d.uniforms,{poseTable:{value:n},actorTable:{value:r},morphOffset:{value:i}});let v=g&&ud(t),y=X.morphtarget_pars_vertex.replace(`uniform float morphTargetBaseInfluence;`,``).replace(`uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];`,``);if(d.vertexShader=d.vertexShader.replace(`#include <morphtarget_pars_vertex>`,y).replace(`#include <skinbase_vertex>`,X.skinbase_vertex.replace(/getBoneMatrix\( skinIndex\.([xyzw]) \)/g,(e,t)=>a&1<<`xyzw`.indexOf(t)?e:`mat4(0.)`)).replace(`#include <skinning_pars_vertex>`,`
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
${v?``:pd(i,o)}
#endif
`),g){let e=X.skinning_vertex.replace(`bindMatrix * vec4`,`vec4`).replace(`( bindMatrixInverse * skinned ).xyz`,`skinned.xyz + shiftBind.yzw * skinned.w`),t=X.skinnormal_vertex.replace(`skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;`,``);if(l){let n=e=>e.replaceAll(`skinWeight.x`,`1.`).replace(/skinWeight\.[yzw]/g,`0.`);e=n(e),t=n(t)}d.vertexShader=d.vertexShader.replace(`#include <skinning_vertex>`,e).replace(`#include <skinnormal_vertex>`,t)}if(v){d.uniforms.localShapes={value:v.texture};let e=v.start===void 0,t=e?`int(shapeIndex)-1`:`gl_VertexID+`+v.start;d.vertexShader=(e?`attribute float shapeIndex; `:``)+`uniform highp sampler2D localShapes;
`+d.vertexShader.replace(`#include <morphtarget_vertex>`,(e?`if(shapeIndex>0.) `:``)+`transformed=texelFetch(localShapes,ivec2(`+t+`,int(shiftView.x)),0).xyz;`)}else if(c){d.vertexShader=`attribute float hasMorph;
`+d.vertexShader;for(let e of[`morphtarget_vertex`,`morphnormal_vertex`,`morphcolor_vertex`]){let t=`#include <`+e+`>`;d.vertexShader=d.vertexShader.replace(t,`if(hasMorph>0.){
`+t+`
}`)}}s===void 0?(m&&(d.uniforms.tints={value:m}),d.fragmentShader=h+(m?`uniform vec3 tints[7];`:``)+`
`+d.fragmentShader.replace(`vec4 diffuseColor = vec4( diffuse, opacity );`,`vec4 diffuseColor = vec4( `+(m?`tints[int(actorTint.x+.5)]`:`actorTint`)+`, opacity );`)):d.uniforms[f?`actorSlots`:`actorSlot`]={value:s}},e=>{e!==g&&(g=e,t.needsUpdate=!0)}}function hd(e){let t=e.getAttribute(`skinWeight`);if(!t||t.itemSize!==4)return 15;let n=0;for(let e=0;e<t.count&&n!==15;e++)for(let r=0;r<4;r++)t.getComponent(e,r)!==0&&(n|=1<<r);return n}function gd(e){let t=e.getAttribute(`skinWeight`);if(!t||t.itemSize!==4)return!1;for(let e=0;e<t.count;e++)if(t.getX(e)!==1||t.getY(e)!==0||t.getZ(e)!==0||t.getW(e)!==0)return!1;return!0}function _d(e){let t=e.elements;for(let e=0;e<12;e++)if(t[e]!==+(e%5==0))return!1;return t[15]===1}function vd(e,t=6){let n=e.morphAttributes;if(!e.morphTargetsRelative||Object.keys(e.attributes).length>=t||(n.position?.length??0)<4||e.attributes.color?.itemSize===4&&n.color?.some(e=>e.itemSize!==4))return;let r=new Uint8Array(e.attributes.position.count),i=r.length;for(let e of Object.values(n))for(let t of e??[]){if(t.count!==r.length)return;for(let e=0;e<r.length;e++)if(!r[e]){for(let n=0;n<t.itemSize;n++)if(t.getComponent(e,n)!==0){if(r[e]=1,!--i)return;break}}}return new q(r,1)}function yd(e,t,n,r){let i=n.elements,a=r.elements;for(let n=0;n<3;n++)e[t+n]=i[n]*a[12]+i[4+n]*a[13]+i[8+n]*a[14]+i[12+n]*a[15]}var bd=class{buffer;translations;constructor(e){this.translations=new en(new Float32Array(8*e),8),this.buffer=new en(new Float32Array(36*e),36)}attach(e){e.setAttribute(`shiftBind`,new R(this.translations,4,0)),e.setAttribute(`shiftView`,new R(this.translations,4,4));for(let t=0;t<9;t++)e.setAttribute(`cast`+t,new R(this.buffer,4,t*4))}set(e,t,n,r,i){let a=this.buffer.array,o=e*36;for(let e=0;e<4;e++)for(let r=0;r<3;r++){let i=o+3*e+r;a[i]=t.elements[4*e+r],a[i+12]=n.elements[4*e+r]}r.toArray(a,o+24),a[o+33]=i}shift(e,t,n,r){let i=this.translations.array,a=e*8;i[a]=r;for(let e=0;e<3;e++)i[a+e+1]=t.elements[e+12],i[a+e+5]=n.elements[e+12]}shape(e,t){this.translations.array[e*8+4]=t}commit(e=!1){(e?this.translations:this.buffer).needsUpdate=!0}};function xd(e,t,n,r){for(let i=0;i<r*16;i+=16)for(let r=0;r<3;r++){let a=i+r*4;e[t++]=n[a],e[t++]=n[a+1],e[t++]=n[a+2],e[t++]=n[i+12+r]}return t}var Sd=new vt,Cd=new B,wd=64,Td=class{batch;part;index;geometry=new P;runs=[];lanes;rigid;used=0;constructor(e,t,n){this.batch=e,this.part=t,this.index=n;let r=this.geometry,i=t.geometry;r.index=i.index,r.attributes={...i.attributes},r.morphAttributes=i.morphAttributes,r.morphTargetsRelative=!0,this.lanes=hd(r),this.rigid=gd(r)}create(){let{part:e,batch:t,index:n,geometry:r}=this,i=e.material.clone(),a=new Int32Array(wd);md(e.material,i,t.poses.map,t.instances.map,t.offsets[n],this.lanes,e.morphTargetInfluences?.length??0,a,!1,this.rigid);let o=new Se(r,i);o.bind(e.skeleton,e.bindMatrix),o.frustumCulled=!1,o.boundingSphere=e.boundingSphere;let s={mesh:o,slots:a,size:0};return o.onBeforeRender=()=>{r.instanceCount=s.size},this.runs.push(s),s}draw(e,t,n){let r=this.runs[this.used++]??this.create();r.size=n-t;for(let i=t;i<n;i++)r.slots[i-t]=e[i].slot;return r.mesh.renderOrder=t+1,r.mesh.receiveShadow=this.part.receiveShadow,r.mesh}dispose(){this.geometry.dispose();for(let{mesh:e}of this.runs)e.material.dispose();this.runs.length=0}};function Ed(e,t,n){let r=[];Sd.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);for(let t of e){if(!t.ordered)return!1;for(let e of t.alpha){let n=t.originals[0][e],i=n.material;if(i.side===2&&!i.forceSinglePass)return!1;let a=t.layers.get(e);a||t.layers.set(e,a=new Td(t,n,e)),a.used=0;for(let o=0;o<t.count;o++){let s=t.originals[o][e];if(!s.boundingSphere||!s.material.color.equals(i.color)||s.receiveShadow!==n.receiveShadow)return!1;let{x:c,y:l,z:u}=s.boundingSphere.center;Cd.set(c,l,u,1).applyMatrix4(s.matrixWorld).applyMatrix4(Sd),r.push({layer:a,slot:o,z:Cd.z,id:s.id})}}}r.sort((e,t)=>t.z-e.z||e.id-t.id);for(let e=0;e<r.length;){let{layer:t}=r[e],i=e;for(;e<r.length&&e-i<wd&&r[e].layer===t;)e++;n.push(t.draw(r,i,e))}return!0}function ef(e,t,n,r){let i=e.elements,a=t.elements;for(let e=0;e<3;e++)n[r+e]=i[e]*a[12]+i[4+e]*a[13]+i[8+e]*a[14]}var tf=class{world;steps;jointSteps;meshStep;positions;constructor(e,t){let{bones:n,boneInverses:r}=t.skeleton,i=new Map([[e,0]]),a=[];function o(e){let t=i.get(e);if(t!==void 0)return t;if(!e.parent)throw Error(`Detached actor joint`);o(e.parent);let n=a.push(e)*3;return i.set(e,n),n}this.world=t.matrixWorld.clone(),this.meshStep=o(t),this.jointSteps=new Float64Array(4*n.length);for(let e=0;e<n.length;e++){let t=n[e];this.jointSteps[4*e]=o(t),ef(t.matrixWorld,r[e],this.jointSteps,4*e+1)}this.steps=new Float64Array(4*a.length),this.positions=new Float64Array(3*(a.length+1)),a.forEach((e,t)=>{this.steps[t*4]=i.get(e.parent),ef(e.parent.matrixWorld,e.matrix,this.steps,4*t+1)})}place(e,t,n,r,i){let a=this.steps,o=this.positions,s=this.jointSteps;o[0]=e,o[1]=t,o[2]=n;for(let e=0,t=3;e<a.length;e+=4,t+=3){let n=a[e];o[t]=a[e+1]+o[n],o[t+1]=a[e+2]+o[n+1],o[t+2]=a[e+3]+o[n+2]}for(let e=0;e<s.length;e+=4){let t=s[e];r[i+e]=s[e+1]+o[t],r[i+e+1]=s[e+2]+o[t+1],r[i+e+2]=s[e+3]+o[t+2]}let c=this.meshStep;return this.world.setPosition(o[c],o[c+1],o[c+2])}};function nf(e,t,n){let r=e.map(e=>e.morphTargetInfluences?.length??0),i=r.map((e,t)=>t);if(n){let e=[[],[],[],[]];for(let t of i)e[r[t]%4].push(t);for(i.length=0,i.push(...e[0]);e[1].length&&e[3].length;)i.push(e[1].pop(),e[3].pop());i.push(...e[2],...e[1],...e[3])}let a=[];for(let e of i)a[e]=t,t+=r[e];return a}var rf=new vt,af=new vt,of=new J,sf=e=>e.clipLayers||e.clipOrder||e.jointOffsets||e.morphs||e.morphOffsets||e.meshMorphs||e.motions||e.blend?JSON.stringify([`layers`,e.rotation,e.scale,e.motion,e.clipOrder,e.clipLayers,e.jointOffsets,e.morphs,e.morphOffsets,e.meshMorphs,e.motions,e.blend]):JSON.stringify([e.rotation??null,e.scale??1,e.motion?.clip,e.motion?.seconds,e.motion?.loop!==!1]);function cf(e,t){let r=new Float32Array(e*t*4);return{map:new le(r,e,t,C,n),data:r}}var lf=class{count;group=new j;transforms;instances;layerHeight;poses;bones;rows=new Map;meshes=[];originals;offsets;transparent=new Map;placements=[];alpha=[];setTranslation=[];capacity;compact;packed;shapes=new fd;submitEarly=!1;layers=new Map;ordered=!1;ready=!1;#e;constructor(e,t,r=!1){this.count=e,this.originals=t.map(e=>e.parts);let i=this.originals[0];this.compact=e>=8&&t.every(({root:e,parts:t})=>{let n=new Set,r=!0;return e.traverse(e=>{n.add(e),e.visible&&e.renderOrder===0&&e.layers.mask===1&&e.isObject3D&&[`Object3D`,`Bone`,`Group`,`SkinnedMesh`].includes(e.type)||(r=!1)}),r&&t[0].skeleton.bones.every(e=>n.has(e))&&t.every(e=>e.bindMode===`attached`&&(!e.material.transparent||!e.children.length))}),this.bones=i[0].skeleton.bones.length,this.packed=e<64&&t.some(({spec:e})=>e.clipLayers?.length||e.jointOffsets||e.blend),this.layerHeight=this.packed?1:e<=256?2:e<=512?4:8,this.capacity=256*this.layerHeight;let a=i.reduce((e,t)=>e+(t.morphTargetInfluences?.length??0),12*this.bones),o=Math.ceil(a/4),s=new Float32Array(this.capacity*o*4),c=new Tt(s,o,this.layerHeight,256);if(c.type=n,this.poses={data:s,map:c},this.instances=cf(this.packed?5:5+this.bones,e),!this.packed&&e<8){let t=4*this.instances.map.image.width;for(let n=0;n<e*t;n+=t)for(let e=0;e<this.bones;e++)this.instances.data[n+20+4*e+3]=1}this.transforms=new bd(e),this.offsets=nf(i,12*this.bones,r);for(let[t,n]of i.entries()){let r=this.offsets[t];if(n.material.transparent){this.alpha.push(this.meshes.length),this.meshes.push(void 0);continue}let i=new P;i.instanceCount=e,i.index=n.geometry.index,i.attributes={...n.geometry.attributes},i.morphAttributes=n.geometry.morphAttributes,i.morphTargetsRelative=!0;let a=vd(i);a&&i.setAttribute(`hasMorph`,a);let o=new Float32Array(3*e);i.setAttribute(`batchTint`,new x(o,3));let s=dl(n.material.clone(),n.material);s.color.setHex(0xffffff),this.setTranslation.push(md(n.material,s,this.poses.map,this.instances.map,r,hd(i),n.morphTargetInfluences?.length??0,void 0,!!a,gd(i),this.packed,o));let c=new Se(i,s);c.frustumCulled=!1,c.bind(n.skeleton,n.bindMatrix),c.receiveShadow=n.receiveShadow,this.compact&&e>=64&&!this.group.children.length&&(c.onAfterRender=e=>{this.submitEarly&&(this.submitEarly=!1,e.getContext().flush())}),this.group.add(c),this.transforms.attach(i),this.meshes.push(c)}}prepare(e,t,n=!1,r,i){let a=e.map(e=>this.packed?sf(e.spec)+`@`+e.root.matrixWorld.elements.join(`,`):sf(e.spec)),o=new Set(a),s=this.rows,c=this.instances.data.length/e.length,l=this.poses.data.length/this.capacity,u=this.compact&&e[0].parts[0].bindMatrix.equals(rf);if(n){for(let t=0;t<e.length;t++)if(!s.has(a[t])&&(e[t].root.updateMatrixWorld(!0),!uf(e[t].parts)))return!1}let d=new Set;for(let t=0;t<e.length;t++){let{parts:r}=e[t],f=r[0],p=f.skeleton,m=a[t],h=s.get(m),g=h!==void 0,_=this.instances.data,v=t*c;if(n&&h!==void 0){let{x:n,y:i,z:a}=e[t].root.position,o=this.placements[h].place(n,i,a,_,v+20);f.matrixWorld.copy(o),f.bindMatrixInverse.copy(o).invert();for(let e of this.alpha)r[e].matrixWorld.copy(o),r[e].bindMatrixInverse.copy(f.bindMatrixInverse)}if(h===void 0){p.update();let n=p.boneMatrices;if((h=s.size)===this.capacity){for(let[e,t]of s)if(!o.has(e)){h=t,s.delete(e);break}}s.set(m,h),d.add(h),this.compact&&!this.packed&&(this.placements[h]=new tf(e[t].root,f));let i=this.poses.data,a=h*l;if(this.packed)xd(i,a,n,this.bones);else for(let e=0;e<this.bones;e++)for(let t=0;t<12;t++)i[a++]=n[e*16+t];for(let e=0;e<r.length;e++){let t=r[e].morphTargetInfluences;t&&i.set(t,h*l+this.offsets[e])}}if(u=u&&_d(f.matrixWorld)&&_d(f.bindMatrixInverse)&&f.bindMatrix.equals(rf),f.matrixWorld.toArray(_,v),_[v+16]=h,!((n||i&&i===this.#e)&&g)){if(!this.packed)for(let e=0;e<this.bones;e++){let t=v+20+4*e;if(g){yd(_,t,p.bones[e].matrixWorld,p.boneInverses[e]);continue}let n=p.boneMatrices;_[t]=n[e*16+12],_[t+1]=n[e*16+13],_[t+2]=n[e*16+14]}for(let e=0;e<r.length;e++){let n=this.meshes[e];if(!n)continue;t===0&&(n.receiveShadow=r[e].receiveShadow);let i=n.geometry.getAttribute(`batchTint`),a=r[e].material.color;(i.getX(t)!==Math.fround(a.r)||i.getY(t)!==Math.fround(a.g)||i.getZ(t)!==Math.fround(a.b))&&(i.setXYZ(t,a.r,a.g,a.b),i.needsUpdate=!0)}}}for(let n=0;n<e.length;n++){let r=e[n].parts[0],i=this.instances.data[n*c+16];if(af.multiplyMatrices(t.matrixWorldInverse,r.matrixWorld),u){this.transforms.shift(n,r.bindMatrixInverse,af,i);for(let e=0;e<3;e++)this.instances.data[n*c+17+e]=af.elements[12+e]}else this.transforms.set(n,r.bindMatrixInverse,af,of.getNormalMatrix(af),i)}for(let e of this.setTranslation)e(u);if(d.size){let e=this.poses.map;if(e.version)for(let t of d)e.addLayerUpdate(Math.floor(t/this.layerHeight));e.needsUpdate=!0}return this.ordered=n&&u&&this.count>=64,this.shapes.update(this,r),this.submitEarly=n,this.#e=i,this.transforms.commit(u),this.packed&&u&&!this.alpha.length||(this.instances.map.needsUpdate=!0),!0}hideSources(e,t){for(let[n,{parts:r}]of e.entries())for(let e=0;e<r.length;e++){let i=r[e];if(i.material.transparent){let r=i.material,a=this.transparent.get(i);a||(a=r.clone(),md(r,a,this.poses.map,this.instances.map,this.offsets[e],hd(i.geometry),i.morphTargetInfluences?.length??0,n,!1,!1,this.packed),this.transparent.set(i,a)),a.color.copy(r.color),i.material=a,t.push(()=>{i.material=r})}else{i.boundingSphere===null&&i.computeBoundingSphere();let e=i.layers.mask;i.layers.mask=0,t.push(()=>{i.layers.mask=e})}}}submitAlpha(e,t,n){let r=e[0].parts[0].skeleton;for(let{parts:i}of e)for(let e of this.alpha){let a=i[e],o=a.material,s=a.skeleton;a.material=this.transparent.get(a),a.skeleton=r,t.push(a),n.push(()=>{a.material=o,a.skeleton=s})}}dispose(){this.shapes.dispose();for(let e of this.layers.values())e.dispose();this.layers.clear();for(let e of this.transparent.values())e.dispose();this.transparent.clear(),this.group.removeFromParent();for(let e of this.meshes)e&&(e.geometry.dispose(),e.material.dispose());this.poses.map.dispose(),this.instances.map.dispose()}};function uf(e){if(!e.length||e[0].skeleton.bones.length>256||e[0].skeleton.bones.some(e=>!e)||e.some(e=>e.morphTargetInfluences?.length&&!e.geometry.morphTargetsRelative))return!1;let t=e[0];return e.every(e=>e.skeleton===t.skeleton&&e.bindMatrix.equals(t.bindMatrix)&&e.matrixWorld.equals(t.matrixWorld)&&e.visible&&e.material instanceof W)}var df=new WeakMap,ff=new vt,pf=new WeakMap,mf=new WeakMap;function hf(e,t,n){let r=e.render;try{return e.render=function(e,n,i){for(let[e,n]of t)e.layers.mask=n;try{r.call(this,e,n,i)}finally{for(let e of t.keys())e.layers.mask=0}},n()}finally{e.render=r}}function gf(e,t){e.fallbacks[t]=(e.fallbacks[t]??0)+1}var _f=class e{scene;sharedMaterials;partial;#e=new Map;#t=new Map;#n=new WeakMap;#r;#i=[];#a=new WeakMap;constructor(e,t=!1,n=!1){this.scene=e,this.sharedMaterials=t,this.partial=n,n||df.set(e,this)}shared(){return this.#r||(this.#r=new e(this.scene,!0,!0),this.#r.sync(this.#i)),this.#r}sync(e){this.#i=e,this.#r?.sync(e),this.#t.clear();let t=new Map(e.map(e=>[e.id,e]));for(let e of this.scene.children){let n=t.get(e.userData.actorId);if(!n||n.attachedTo||n.animatedBounds||n.showSkeleton||n.localPose||n.shader||!this.partial&&n.portrait)continue;let r=this.#n.get(e);if(!r){let t=[],n=!0;e.traverse(e=>{e instanceof Se?(Object.keys(e.geometry.attributes).length>6&&(n=!1),t.push(e)):`isMesh`in e&&(n=!1)}),this.#n.set(e,r=n?t:[])}if(!r.length)continue;if(this.partial){let t=n.portrait?.materials,i=r.filter(e=>e.material instanceof W&&!e.material.transparent&&e.material.depthWrite&&!t?.[e.material.name]);if(!i.length)continue;let a=this.#a.get(e);a&&a.length===i.length&&a.every((e,t)=>e===i[t])?r=a:this.#a.set(e,r=i)}let i=this.#t.get(n.asset)??[];i.push({root:e,spec:n,parts:r}),this.#t.set(n.asset,i)}for(let[e,t]of this.#e){let n=this.#t.get(e);(!n||n.length!==t.count||n.some((e,n)=>e.parts!==t.originals[n]))&&(t.dispose(),this.#e.delete(e))}}compactDraw(e,t,n){if(!this.#t.size||this.scene.overrideMaterial||!this.scene.matrixWorld.equals(ff))return!1;let r=new Set;for(let[e,t]of this.#t){let n=this.#e.get(e);if(!n?.ready)return!1;let i=new Set;for(let{root:e,parts:a,spec:o}of t){if(!e.visible||!e.matrixAutoUpdate||o.colors||!o.motion||o.clipOrder||o.clipLayers||o.blend||o.morphs||o.morphOffsets||o.meshMorphs||o.jointOffsets||e.parent!==this.scene||a.some((e,t)=>!e.visible||!(e.material instanceof W)||n.meshes[t]&&e.receiveShadow!==n.meshes[t].receiveShadow))return!1;let t=e.position.toArray().join(`/`);if(i.has(t))return!1;i.add(t),r.add(e)}}let i=this.scene.children,a=this.scene.matrixWorldAutoUpdate,o=[];try{let a=this.scene.children=i.filter(e=>!r.has(e));e.updateMatrixWorld(),this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1;let s=a.every(e=>e.children.length===0&&!(`material`in e)),c=[];for(let[t,r]of this.#t){let i=this.#e.get(t);if(!i.prepare(r,e,!0,n))return i.ready=!1,!1;a.push(i.group),i.alpha.length&&c.push(i)}if(c.length&&(!s||!Ed(c,e,a)))for(let[e,t]of this.#t)this.#e.get(e).submitAlpha(t,a,o);let l=pf.get(this.scene);if(l)for(let e of this.#t.values())l.submissions++,l.instances+=e.length;return t(),!0}finally{this.scene.matrixWorldAutoUpdate=a,this.scene.children=i;for(let e of o)e()}}draw(e,t,n=!1,r,i){if(n&&this.compactDraw(e,t,r))return;let a=pf.get(this.scene);if(a&&!this.#t.size&&gf(a,`unsupported`),!Array.from(this.#t.values()).some(e=>e.length>=2&&e.length<=1024&&e.every(e=>e.parts.every(e=>e.material instanceof W))&&new Set(e.map(e=>e.root.position.toArray().join(`/`))).size===e.length)){if(a)for(let e of this.#t.values())gf(a,e.length<2||e.length>1024?`count`:e.some(e=>e.parts.some(e=>!(e.material instanceof W)))?`materialOrRig`:`coincident`);return t()}let o=[],s=[],c=i?new Map:void 0,l=this.scene.matrixWorldAutoUpdate;try{e.updateMatrixWorld(),this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1;for(let[t,n]of this.#t){if(n.length<2||n.length>1024){a&&gf(a,`count`);continue}if(this.partial&&n.some(e=>e.parts.length!==n[0].parts.length||e.parts.some((e,t)=>e.geometry!==n[0].parts[t].geometry))||!n.every(e=>e.root.visible&&uf(e.parts)&&e.parts.every((e,t)=>e.receiveShadow===n[0].parts[t].receiveShadow))){a&&gf(a,`materialOrRig`);continue}if(new Set(n.map(e=>e.root.position.toArray().join(`/`))).size!==n.length){a&&gf(a,`coincident`);continue}let r=this.#e.get(t);if(!r&&(this.#e.set(t,r=new lf(n.length,n,this.partial)),this.partial))for(let e of r.meshes)e&&xu.add(e);if(r.ready=!1,r.prepare(n,e,!1,void 0,this.partial?rd(this.scene):void 0),c)for(let{parts:e}of n)for(let t of e)t.material.transparent||c.set(t,t.layers.mask);r.hideSources(n,o),r.ready=!this.partial&&r.compact&&!r.packed&&n.every(({spec:e})=>!e.colors&&e.motion&&!e.morphs&&!e.morphOffsets&&!e.meshMorphs&&!e.clipLayers&&!e.clipOrder&&!e.jointOffsets&&!e.blend),this.scene.add(r.group),s.push(r.group),a&&(a.submissions++,a.instances+=n.length)}return i&&c?.size?hf(i,c,t):t()}finally{this.scene.matrixWorldAutoUpdate=l;for(let e of o)e();for(let e of s)e.removeFromParent()}}releaseShared(){this.#r?.dispose(),this.#r=void 0}dispose(){this.releaseShared(),this.#i=[];for(let e of this.#e.values())e.dispose();this.#e.clear(),this.#t.clear()}};function vf(e,t,n,r,i=!1){let a=n.shadowMap,o=a.enabled&&(a.autoUpdate||a.needsUpdate),s=mf.get(e),c=s===`shared`?df.get(e)?.shared():s!==`jitter`&&(!o||s===`shadows`)&&df.get(e);if(!c){let t=pf.get(e);return t&&gf(t,df.has(e)?s===`jitter`?`jitter`:`shadows`:`disabled`),function(e,t){let n=bl.get(e);n?n.draw(t):t()}(e,r)}if(o)return c.draw(t,r,!1,n,a);if(!i||!n.info.autoReset)return c.draw(t,r,i,n);n.info.reset(),n.info.autoReset=!1;try{return c.draw(t,r,i,n)}finally{n.info.autoReset=!0}}function yf(e,t,n){let{position:r,uv:i,brushBox:a,brushShape:o,brushFx:s}=e.attributes,c=n.box,l=n.gradient,u=l?.length===6;for(let e=t;e<t+4;e++){let d=r.getX(e),f=r.getY(e);if(c?(a.setXYZW(e,d-c[0],f-c[1],c[2],c[3]),o.setXYZW(e,c[4],c[5],n.blur??-1,1)):(a.setXYZW(e,0,0,0,0),o.setXYZW(e,0,0,-1,0)),s.setXYZW(e,n.adjust?.[0]??0,n.adjust?.[1]??1,u?l[2]:0,u?l[5]-l[2]:0),n.image&&n.blur!==void 0&&c){let r=(i.getX(t)+i.getX(t+2))/2,a=(i.getY(t)+i.getY(t+2))/2,l=(i.getX(t+2)-i.getX(t))/(2*c[2]),u=(i.getY(t+2)-i.getY(t))/(2*c[3]);o.setXYZW(e,r,a,n.blur,1),s.setXYZW(e,0,1,l,u)}if(!l)continue;let p=d-l[0],m=f-l[1];if(u)i.setXY(e,p,m);else{let t=l[2]-l[0],n=l[3]-l[1];i.setXY(e,(p*t+m*n)/(t*t+n*n),.5)}}}var bf=`
attribute vec4 brushBox,brushShape,brushFx;
varying vec4 boxCoords;
flat out vec4 shapeParams,displayParams;
`,xf=`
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
`,Sf=`
#ifdef USE_MAP
if(shapeParams.z>=0.){
diffuseColor.a*=alphaShadow(map);
}else if(displayParams.w!=0.){
float offset=(length(vMapUv)-displayParams.z)/displayParams.w;
diffuseColor*=texture2D(map,vec2(offset,.5));
}else
#endif
`,Cf=`
if(shapeParams.w>0.){
#ifdef USE_MAP
if(shapeParams.z<0.)
#endif
diffuseColor.a*=boxAlpha();
}
`,wf=`
if(displayParams.x>0.||displayParams.y!=1.){
float luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(luma),displayParams.x)*displayParams.y;
}
`;function Tf(e,t,r){if(e&&e.texture.image.width===t&&e.texture.image.height===r)return e;e?.texture.dispose();let i=new Float32Array(4*t*r);return{data:i,texture:new le(i,t,r,C,n)}}var Ef=class{#e;#t;uniforms={shadowed:{value:!1},hasNormals:{value:!1},edgeCount:{value:0},blockers:{value:null},normals:{value:null}};set(e,t,n,r){let i=this.uniforms;i.shadowed.value=!!e,i.hasNormals.value=!!e?.normalAt;let a=e?.blockers.reduce((e,t)=>e+t.length,0)??0;if(a>r*r)throw RangeError(`Too many shadow edges`);if(i.edgeCount.value=a,a&&e){let t=Math.min(r,a),n=this.#e=Tf(this.#e,t,Math.ceil(a/t)),o=0;for(let t of e.blockers)for(let e=0;e<t.length;e++){let r=t[e],i=t[(e+1)%t.length];n.data[o++]=r.x,n.data[o++]=r.y,n.data[o++]=i.x-r.x,n.data[o++]=i.y-r.y}n.texture.needsUpdate=!0,i.blockers.value=n.texture}if(e?.normalAt){let r=this.#t=Tf(this.#t,Math.ceil(t),Math.ceil(n)),a=0;for(let i=0;i<n;i++)for(let n=0;n<t;n++){let[t,o,s]=e.normalAt(n+.5,i+.5);r.data[a++]=t,r.data[a++]=o,r.data[a++]=s,a++}r.texture.needsUpdate=!0,i.normals.value=r.texture}}dispose(){this.#e?.texture.dispose(),this.#t?.texture.dispose(),this.#e=this.#t=void 0,this.uniforms.blockers.value=this.uniforms.normals.value=null}};function ep(e,t){return e.set(t>>16,t>>8&255,t&255).divideScalar(255)}var tp=class{#e;#t;#n=new Ef;#r=new ne;#i=new _e;#a={...this.#n.uniforms,frame:{value:null},lights:{value:null},count:{value:0},size:{value:new b},ambient:{value:new V},tint:{value:new V},darkness:{value:0},glow:{value:0},vignette:{value:0},linearTarget:{value:!1}};#o=new H(new p(2,2),new f({uniforms:this.#a,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`varying vec2 coord;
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
}`}));constructor(){this.#o.frustumCulled=!1,this.#r.add(this.#o)}draw(e,t){let r=t.effects,i=this.#a,a=e.getRenderTarget();if(!a&&e.getContext().getContextAttributes()?.alpha===!1)throw Error(`Screen effects require an RGBA WebGL2 context`);let{width:o,height:s}=a??e.domElement;this.#e&&this.#e.image.width===o&&this.#e.image.height===s||(this.#e?.dispose(),this.#e=new xe(o,s));let c=r.lights??[];if(c.length>e.capabilities.maxTextureSize)throw RangeError(`Too many lights`);if(!this.#t||this.#t.image.height<c.length){this.#t?.dispose();let e=Math.max(1,c.length);this.#t=new le(new Float32Array(e*8),2,e,C,n),this.#t.needsUpdate=!0}let l=this.#t.image.data;this.#n.set(r.shadows,t.width,t.height,e.capabilities.maxTextureSize),c.forEach(({x:e,y:t,radius:n,intensity:r,color:i,height:a},o)=>{l.set([e,t,n,r,(i>>16)/255,(i>>8&255)/255,(i&255)/255,a??n/4],8*o)}),c.length&&(this.#t.needsUpdate=!0),i.linearTarget.value=!!a&&!a.texture.userData.screenLayer,i.frame.value=this.#e,i.lights.value=this.#t,i.count.value=c.length,i.size.value.set(t.width,t.height),ep(i.ambient.value,r.ambient??329748),ep(i.tint.value,r.tint??0xffffff),i.darkness.value=r.darkness??0,i.glow.value=r.glow??0,i.vignette.value=r.vignette??0,e.state.activeTexture(e.getContext().TEXTURE0),e.copyFramebufferToTexture(this.#e);let u=e.autoClear;e.autoClear=!1;try{e.render(this.#r,this.#i)}finally{e.autoClear=u}}dispose(){this.#n.dispose(),this.#e?.dispose(),this.#t?.dispose(),this.#o.geometry.dispose(),this.#o.material.dispose()}};function np(e,t,n){let{render:r,memory:i}=e.info;return{status:t,draws:n?`drawCalls`in r?Number(r.drawCalls):r.calls:0,triangles:n?r.triangles:0,textures:i.textures,geometries:i.geometries}}var rp=new WeakMap,ip=new WeakMap,ap=new WeakMap;function op(e,t,n,r=!1){let i=(i=n,a=t)=>fm(a,()=>vf(a,i,e,()=>e.render(a,i),r&&!e.present));e.present?e.present(t,n,i):(i(),ap.get(e)?.(n))}var sp=class{mesh=new H(new gt,new ve({transparent:!0,vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2,forceSinglePass:!0}));#e=0;#t=0;#n=new Y;#r;#i=!1;constructor(e){this.mesh.frustumCulled=!1,e&&Object.assign(this.mesh.material,{defines:{SCREEN_LAYER:1}}),this.mesh.material.onBeforeCompile=t=>{let n=!!t.defines?.SCREEN_BRUSH;t.vertexShader=(n?bf:``)+`attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
mask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;`+(n?`boxCoords=brushBox;shapeParams=brushShape;displayParams=brushFx;`:``)),this.#r&&Object.assign(t.uniforms,this.#r.uniforms);let r=!!t.defines?.SCREEN_MASKS;t.fragmentShader=_c+(n?xf:``)+(r?yc:``)+`flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;
`+t.fragmentShader.replace(`#include <colorspace_fragment>`,(e?`gl_FragColor=sRGBTransferOETF(gl_FragColor);
`:`#include <colorspace_fragment>
`)+(n?wf:``)).replace(`#include <map_fragment>`,`
${n?Sf:``}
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
${n?Cf:``}
if(mask.z != 0.){
float r=length(mask.xy);
float d=abs(mask.z)-r;
float pixelWidth=max(fwidth(r),.0001);
float discAlpha=clamp(.5+d/pixelWidth,0.,1.);
if(mask.w>0.)discAlpha-=clamp(.5+(d-mask.w)/pixelWidth,0.,1.);
diffuseColor.a*=mask.z>0.?discAlpha:1.-discAlpha;
}
if(!insideScreenQuad(point,boundsA,boundsB))discard;
${r?bc:``}
#include <opaque_fragment>
`)}}blend;get detail(){return this.#i}begin(e,t,n,r,i,a){this.blend=n,this.#t=0,this.mesh.renderOrder=t;let o=this.mesh.material;!!o.map!=!!e&&(o.needsUpdate=!0),o.defines??={},this.#i!==a&&(this.#i=a,a?o.defines.SCREEN_BRUSH=1:delete o.defines.SCREEN_BRUSH,o.needsUpdate=!0),r?.length?(this.#r??=new xc,this.#r.set(r,i),o.defines.SCREEN_MASKS||(o.defines.SCREEN_MASKS=1,o.needsUpdate=!0)):o.defines.SCREEN_MASKS&&(delete o.defines.SCREEN_MASKS,this.#r.uniforms.maskImages.value.fill(null),o.needsUpdate=!0);let s=!!e?.isRenderTargetTexture&&e.colorSpace===``&&!e.userData.screenLayer;s!==!!o.defines.GPU_IMAGE&&(s?o.defines.GPU_IMAGE=1:delete o.defines.GPU_IMAGE,o.needsUpdate=!0);let c=e?.colorSpace===``;c!==!!o.defines.CANVAS_UPLOAD&&(c?o.defines.CANVAS_UPLOAD=1:delete o.defines.CANVAS_UPLOAD,o.needsUpdate=!0),o.map=e,o.blending=n===`multiply`?5:n===`additive`?2:1,o.blendSrc=208,o.blendDst=205,o.blendSrcAlpha=201,o.premultipliedAlpha!==(n===`multiply`)&&(o.premultipliedAlpha=n===`multiply`,o.needsUpdate=!0)}append(e){let{x:t,y:n,width:r,height:i,clip:a,crop:o,image:s}=e,c=(e.box||e.circle&&e.circle[2]>0)&&(!s||e.gradient)&&e.blur===void 0,l=c&&e.transform,u=l?1/Math.max(.01,Math.hypot(l[0],l[1])):+!!c,d=l?1/Math.max(.01,Math.hypot(l[2],l[3])):+!!c,f=a?Math.max(t-u,a[0]):t-u,p=a?Math.max(n-d,a[1]):n-d,m=a?Math.min(t+r+u,a[0]+a[2]):t+r+u,h=a?Math.min(n+i+d,a[1]+a[3]):n+i+d;if(f>=m||p>=h)return;this.#t===this.#e&&this.#o(),this.#i&&!this.mesh.geometry.attributes.brushBox&&this.#a(this.mesh.geometry);let{position:g,uv:_,color:v}=this.mesh.geometry.attributes,y=this.#t++*4;g.setXYZ(y,f,p,0),g.setXYZ(y+1,f,h,0),g.setXYZ(y+2,m,h,0),g.setXYZ(y+3,m,p,0);let{coverage:b,clipA:x,clipB:S}=this.mesh.geometry.attributes,C=e.polygon;for(let t=y;t<y+4;t++){C?(x.setXYZW(t,C[0],C[1],C[2],C[3]),S.setXYZW(t,C[4],C[5],C[6],C[7])):(x.setXYZW(t,0,0,0,0),S.setXYZW(t,0,0,0,0));let n=e.circle;n?b.setXYZW(t,g.getX(t)-n[0],g.getY(t)-n[1],n[2],n[3]):b.setXYZW(t,0,0,0,0)}let w=s?wc(s):1,T=s?Tc(s):1,E=o?.[0]??0,D=o?.[1]??0,O=o?.[2]??w,k=o?.[3]??T,A=(E+(f-t)/r*O)/w,j=(E+(m-t)/r*O)/w,M=(D+(p-n)/i*k)/T,N=(D+(h-n)/i*k)/T;if(s&&`kind`in s&&s.kind===`gpu-image`?(_.setXY(y,A,1-M),_.setXY(y+1,A,1-N),_.setXY(y+2,j,1-N),_.setXY(y+3,j,1-M)):(_.setXY(y,A,M),_.setXY(y+1,A,N),_.setXY(y+2,j,N),_.setXY(y+3,j,M)),this.#i&&yf(this.mesh.geometry,y,e),e.transform){let t=e.transform,n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5];for(let e=y;e<y+4;e++){let t=g.getX(e),c=g.getY(e);g.setXY(e,n*t+i*c+o,r*t+a*c+s)}}this.#n.setHex(e.color??0xffffff);for(let t=y;t<y+4;t++)v.setXYZW(t,this.#n.r,this.#n.g,this.#n.b,e.opacity??1)}#a(e,t){for(let n of[`brushBox`,`brushShape`,`brushFx`]){let r=new Float32Array(this.#e*16);t?.attributes[n]&&r.set(t.attributes[n].array),e.setAttribute(n,new q(r,4).setUsage(I))}}#o(){this.#e=Math.max(2,this.#e*2);let e=new gt,t=this.mesh.geometry;this.#i&&this.#a(e,t);for(let[n,r]of[[`position`,3],[`color`,4],[`coverage`,4],[`clipA`,4],[`clipB`,4],[`uv`,2]]){let i=new Float32Array(4*r*this.#e);t.attributes[n]&&i.set(t.attributes[n].array),e.setAttribute(n,new q(i,r).setUsage(I))}let n=new Uint32Array(6*this.#e);for(let e=0;e<this.#e;e++){let t=4*e;n.set([t,t+1,t+2,t,t+2,t+3],6*e)}e.setIndex(new q(n,1)),this.mesh.geometry=e,t.dispose()}finish(){let e=this.mesh.geometry;if(this.mesh.visible=this.#t>0,e.setDrawRange(0,6*this.#t),!this.#t)return;let{position:t,color:n,coverage:r,uv:i,clipA:a,clipB:o}=e.attributes;if(this.#i){let{brushBox:t,brushShape:n,brushFx:r}=e.attributes;t.needsUpdate=n.needsUpdate=r.needsUpdate=!0}a.needsUpdate=o.needsUpdate=!0,t.needsUpdate=n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}dispose(){this.mesh.removeFromParent(),this.mesh.geometry.dispose(),this.mesh.material.dispose()}},cp=class{renderer;#e=new ne;#t=new c(0,1,0,1,0,2);#n=[];#r=new WeakMap;#i=new WeakMap;#a=new Map;#o=new Set;#s=new Set;#c=new Map;#l=new Map;#u=new ae;#d;#f=0;#p=!1;#m;constructor(e){this.renderer=e,this.#t.position.z=1}#h=t=>{let n=t.image;if(n&&al.has(this.renderer)){let e=this.renderer.capabilities.maxTextureSize;if(wc(n)>e||Tc(n)>e)throw RangeError(`Image exceeds strict GPU texture limit`)}if(n&&`kind`in n){if(n.kind===`gpu-image`)return fc(n,this.renderer);if(!n.width||!n.height)throw Error(`Video frame unavailable`);n=n.source}if(!t.image&&t.text===void 0)return null;let r=t.image??JSON.stringify([t.text,t.font,t.width,t.height,t.smoothing,t.textStyle]),i=!!t.mipmaps&&!!t.smoothing&&!t.crop;if(t.image&&t.smoothing){let e=i?this.#i:this.#r;r=e.get(t.image)??{},e.set(t.image,r)}let a=t.dynamic&&!this.#s.has(r);a&&this.#s.add(r),this.#o.add(r);let o=this.#a.get(r);if(o){if(a&&t.image){let e=t.image;(o.userData.width!==wc(e)||o.userData.height!==Tc(e))&&o.dispose(),`kind`in e&&e.kind===`video-image`&&(o.image=e.source),o.needsUpdate=!0}return t.image&&(o.userData.width=wc(t.image),o.userData.height=Tc(t.image)),o}if(!n){if(al.has(this.renderer))throw Error(`Strict GPU text requires an atlas`);let e=this.renderer.domElement.ownerDocument.createElement(`canvas`);e.width=Math.ceil(t.width),e.height=Math.ceil(t.height);let r=e.getContext(`2d`);if(!r)throw Error(`Cannot rasterize text`);r.font=t.font??`16px sans-serif`,il(r,t.text,e.width,e.height,t.textStyle),n=e}let c=new h(n);return c.userData.width=t.image?wc(t.image):t.width,c.userData.height=t.image?Tc(t.image):t.height,c.flipY=!1,c.premultiplyAlpha=!!t.dynamic&&!t.smoothing||i,c.colorSpace=c.premultiplyAlpha?``:s,c.generateMipmaps=i,c.magFilter=t.smoothing?e:bt,c.minFilter=i?ge:c.magFilter,c.needsUpdate=!0,this.#a.set(r,c),c};#g;layer(e,t){let n=this.renderer;Ec(e,n.capabilities.maxTextureSize);let r=n.autoClear,i=n.getRenderTarget(),a=n.getClearColor(new Y),o=n.getClearAlpha();try{n.autoClear=!1,n.setRenderTarget(t),n.setClearColor(0,0),n.clear(),this.#_(e)}finally{n.setRenderTarget(i),n.autoClear=r,n.setClearColor(a,o),this.#y()}}compose(e,t,n,r){let i=this.renderer,a=Array.isArray(r)?r:[r];for(let e of a)Ec(e,i.capabilities.maxTextureSize);let o=i.getContext();if(e!==o.drawingBufferWidth||t!==o.drawingBufferHeight||n.length!==e*t*4)throw RangeError(`Exposure target resized`);let c=new Uint8Array(n.buffer,n.byteOffset,n.byteLength);!this.#g||this.#g.image.width!==e||this.#g.image.height!==t?(this.#g?.dispose(),this.#g=new le(c,e,t),this.#g.colorSpace=s):this.#g.image.data=c,this.#g.needsUpdate=!0;let l=i.autoClear,u=i.getClearColor(new Y),d=i.getClearAlpha();try{i.autoClear=!1,i.setClearColor(0,0),i.clear(),this.#_({width:e,height:t,items:[{x:0,y:0,width:e,height:t}]},this.#g);for(let e of a)e.capture!==!1&&this.#_(e)}finally{i.autoClear=l,i.setClearColor(u,d),this.#y()}}#_(e,t,n=!1){let r=this.#f,i,a,o=al.get(this.renderer);for(let n of o?ol(o,e.items):e.items){if(!n.width||!n.height||n.opacity===0)continue;let e=t??this.#h(n),r=!!(n.box||n.adjust||n.gradient);i&&i.detail===r&&i.mesh.material.map===e&&i.blend===(n.blend??`normal`)&&a===n.masks||(i=this.#n[this.#f]??=new sp(!!this.renderer.getRenderTarget()?.texture.userData.screenLayer),a=n.masks,i.begin(e,this.#f++,n.blend??`normal`,a,this.#h,r),this.#e.add(i.mesh)),i.append(n)}for(let e=r;e<this.#f;e++)this.#n[e].finish();this.#t.right=e.width,this.#t.top=n?e.height:0,this.#t.bottom=n?0:e.height,this.#t.updateProjectionMatrix();try{this.renderer.render(this.#e,this.#t)}finally{this.#e.clear()}e.effects&&(this.#m??=new tp).draw(this.renderer,e)}pick(e,t,n){if(!this.#d||!this.#l.size||!(e>=0&&e<=1&&t>=0&&t<=1))return null;this.#u.setFromCamera(new b(2*e-1,1-2*t),this.#d);let r=this.#u.intersectObjects(n.children,!0).find(e=>e.object instanceof H&&e.object.visible);if(!r?.uv)return null;let i=this.#l.get(r.object);if(!i)return null;let a=this.#c.get(i);return{node:i,x:r.uv.x*a.width,y:(1-r.uv.y)*a.height}}#v(e,t){let n=this.#c.get(e.node);n||(n=new he(e.width,e.height,{depthBuffer:!1,magFilter:bt,minFilter:bt}),this.#c.set(e.node,n)),n.setSize(e.width,e.height),this.#l.set(t,e.node),this.renderer.setRenderTarget(n),this.#_(e,void 0,`isWebGPURenderer`in this.renderer),this.renderer.setRenderTarget(null);let r=t.material;r.emissiveMap||(r.needsUpdate=!0),r.emissiveMap=n.texture,r.emissive.setHex(0xffffff),r.color.setHex(0)}render(e,t,n,r,i,a){this.#l.clear(),this.#d=t;let o=this.renderer;!a&&!n.overlays?.length&&!n.screens?.length?(this.dispose(),op(o,e,t,!i&&!n.actors?.some(e=>e.attachedTo))):this.overlay(n.overlays,i,()=>{let i=new Set;for(let e of n.screens??[])i.add(e.node),this.#v(e,r(e.node));for(let[e,t]of this.#c)i.has(e)||(t.dispose(),this.#c.delete(e));a&&fm(e,()=>a.capture(o,e)),op(o,e,t)})}overlay(e,t=!1,n){let r=this.renderer,i=r.autoClear,a=r.info.autoReset;r.info.autoReset=!1,a&&r.info.reset();try{n?.(),r.autoClear=!1,e?.length&&r.clearDepth();for(let n of e??[])t&&n.capture===!1||this.#_(n)}finally{r.setRenderTarget(null),r.autoClear=i,r.info.autoReset=a,this.#y()}}split(){this.#p=!0}finishSplit(){this.#p&&(this.#p=!1,this.#y())}#y(){if(this.#e.clear(),this.#s.clear(),!this.#p){for(;this.#n.length>this.#f;)this.#n.pop().dispose();this.#f=0;for(let[e,t]of this.#a)this.#o.has(e)||(t.dispose(),this.#a.delete(e));this.#o.clear()}}dispose(){this.#p=!1,this.#f=0,this.#o.clear(),this.#y();for(let e of this.#c.values())e.dispose();this.#c.clear(),this.#l.clear(),this.#g?.dispose(),this.#g=void 0,this.#m?.dispose(),this.#m=void 0,this.#d=void 0}},lp=[0,0,0],up=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],dp=e=>Math.hypot(...e),fp=(e,t,n)=>Math.max(t,Math.min(n,e));function pp(e){if(e.length!==3||!e.every(Number.isFinite))throw RangeError(`Invalid physics vector`);return[e[0],e[1],e[2]]}function mp(e,t){if(typeof e==`number`)return()=>e;if(typeof e==`string`)return t=>t[e];if(`parameter`in e)return()=>t[e.parameter];if(`texture`in e)throw RangeError(`Geometry deformation requires numeric or attribute inputs`);let n=mp(e[1],t);if(e.length===2)switch(e[0]){case`abs`:return e=>Math.abs(n(e));case`sin`:return e=>Math.sin(n(e));case`cos`:return e=>Math.cos(n(e));case`saturate`:return e=>Math.min(1,Math.max(0,n(e)))}let r=mp(e[2],t);switch(e[0]){case`+`:return e=>n(e)+r(e);case`-`:return e=>n(e)-r(e);case`*`:return e=>n(e)*r(e);case`min`:return e=>Math.min(n(e),r(e));case`max`:return e=>Math.max(n(e),r(e))}}var hp=new WeakMap;function gp(e,t){let n=hp.get(e);if(!t?.offset){n&&(e.geometry=n.source,n.shape.dispose(),hp.delete(e));return}let{source:r,shape:i}=n??{source:e.geometry,shape:e.geometry.clone()},[a,o,s]=t.offset.map(e=>mp(e,t.parameters)),{position:c,uv:l}=r.attributes,u=i.attributes.position,d={x:0,y:0,z:0,u:0,v:0};for(let e=0;e<c.count;e++)d.x=c.getX(e),d.y=c.getY(e),d.z=c.getZ(e),d.u=l?.getX(e)??0,d.v=l?.getY(e)??0,u.setXYZ(e,d.x+a(d),d.y+o(d),d.z+s(d));u.needsUpdate=!0,i.computeVertexNormals(),i.computeBoundingSphere(),i.computeBoundingBox(),e.geometry=i,hp.set(e,{source:r,shape:i}),e instanceof Se&&(e.computeBoundingBox(),e.computeBoundingSphere())}function _p(e,t,n){let{min:r,max:i,dimensions:a,values:o,regions:s}=e,c=a[0]*a[1]*a[2];if(o.length!==c*3||s&&s.length!==c||a.some((e,t)=>!Number.isSafeInteger(e)||e<2||!(i[t]>r[t])))throw RangeError(`Invalid vector grid`);let l=pp(t).map((e,t)=>fp((e-r[t])/(i[t]-r[t]),0,1)*(a[t]-1)),[u,d,f]=l.map(Math.floor),[p,m,h]=l.map((e,t)=>e-[u,d,f][t]);s&&n===void 0&&(n=s[Math.round(l[0])+a[0]*(Math.round(l[1])+a[1]*Math.round(l[2]))]);let g=0,_=0,v=0,y=0;for(let e=0;e<8;e++){let t=e&1,r=e>>1&1,i=e>>2,c=(t?p:1-p)*(r?m:1-m)*(i?h:1-h);if(!c)continue;let l=u+t+a[0]*(d+r+a[1]*(f+i));s&&n!==s[l]||(y+=c,g+=o[l*3]*c,_+=o[l*3+1]*c,v+=o[l*3+2]*c)}return y?[g/y,_/y,v/y]:[...lp]}function vp(e){let{lights:t=[],blockers:n=[],bounds:r,cloud:i,probes:a}=e,o=e=>Number.isFinite(e)&&e>0,s=e=>Number.isFinite(e)&&e>=0&&e<=1;if(t.length>256||n.length>16)throw RangeError(`Lighting budget exceeded`);for(let e of t){if(pp(e.color).some(e=>e<0)||!o(e.radius))throw RangeError(`Invalid light`);pp(e.position)}if(r){if(!o(r.radius))throw RangeError(`Invalid light bounds`);pp(r.center)}for(let e of n){let t=pp(e.max);if(pp(e.min).some((e,n)=>e>=t[n])||!s(e.transmission??0))throw RangeError(`Invalid light blocker`)}if(i&&(pp(i.center),!o(i.radius)||!s(i.opacity)||Math.abs(dp(pp(i.normal))-1)>1e-6))throw RangeError(`Invalid cloud projection`);a&&_p(a.grid,a.anchor,a.region)}function yp(e,t){let r=new Float32Array(3072),i=new le(r,256,3,C,n),a=()=>{i.dispose(),e.removeEventListener(`dispose`,a)};e.addEventListener(`dispose`,a);let o={lightTable:{value:i},lightCount:{value:0},blockCount:{value:0},cloudSphere:{value:[0,0,0,1]},cloudAxis:{value:[0,1,0,0]},localProbe:{value:[0,0,0]}},s=({lights:e=[],bounds:t,blockers:n=[],probes:a,cloud:s})=>{let c=0;for(let n of e)t&&dp(up(n.position,t.center))>n.radius+t.radius||(r.set(n.position,c*4),r[c*4+3]=n.radius,r.set(n.color,1024+c*4),c++);for(let e=0;e<n.length;e++){let t=n[e];r.set(t.min,2048+e*8),r[2051+e*8]=t.transmission??0,r.set(t.max,2052+e*8)}o.lightCount.value=c,o.blockCount.value=n.length,o.cloudSphere.value=s?[...s.center,s.radius]:[0,0,0,1],o.cloudAxis.value=s?[...s.normal,s.opacity]:[0,1,0,0],o.localProbe.value=a?_p(a.grid,a.anchor,a.region):[0,0,0],(c||n.length)&&(i.needsUpdate=!0)};return s(t),{uniforms:o,update:s}}var bp=`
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
`,xp=`
vec3 shadowDelta=litWorld-cloudSphere.xyz;
float radial=length(shadowDelta-dot(shadowDelta,cloudAxis.xyz)*cloudAxis.xyz);
float visibility=1.-cloudAxis.w*(1.-smoothstep(0.,cloudSphere.w,radial));
reflectedLight.directDiffuse*=visibility;
reflectedLight.directSpecular*=visibility;
reflectedLight.indirectDiffuse+=localLighting(inverseTransformDirection(normal,viewMatrix))*diffuseColor.rgb;
`,Sp=new WeakMap,Cp={solid:`1.0`,stripes:`step(0.5, fract(vMavUv.x * F + P))`,checker:`mod(floor(vMavUv.x * F + P) + floor(vMavUv.y * F), 2.0)`,pulse:`(0.5 + 0.5 * sin(P))`};function wp(e){return(e.lighting?`lit:`:``)+e.layers.map(e=>e.op+`-`+(e.pattern??`solid`)).join(`,`)}function Tp(e){if(e.lighting&&vp(e.lighting),e.opacity!==void 0&&(!Number.isFinite(e.opacity)||e.opacity<0||e.opacity>1))throw RangeError(`Invalid material opacity`);if(!Array.isArray(e.layers)||e.layers.length>16)throw RangeError(`Expected at most 16 material layers`);if(e.texture&&!Sp.has(e.texture))throw Error(`Invalid or disposed material texture`);for(let t of e.layers)if(![`mix`,`multiply`,`add`].includes(t.op)||!Object.hasOwn(Cp,t.pattern??`solid`)||!Number.isInteger(t.color)||t.color<0||t.color>0xffffff||!Number.isFinite(t.amount)||t.amount<0||t.amount>1||!Number.isFinite(t.frequency??1)||!Number.isFinite(t.phase??0)||Math.abs(t.frequency??1)>1e5||Math.abs(t.phase??0)>1e8)throw RangeError(`Invalid material operation or parameter`)}function Ep(e){return{color:{value:new Y(e.color)},amount:{value:e.amount},frequency:{value:e.frequency??1},phase:{value:e.phase??0}}}var em=new WeakMap;function tm(e,t){let n=t?.enabled===!1?void 0:t,r=n?.texture?Sp.get(n.texture)??null:null;e.map!==r&&(e.map=r,e.needsUpdate=!0);let i=em.get(e),a=n?.opacity??1;if(e.opacity!==a&&(e.opacity=a,e.transparent=a<1,e.depthWrite=!e.transparent,e.needsUpdate=!0),!n?.layers.length&&!n?.lighting){i&&(e.dispose(),em.delete(e),delete e.onBeforeCompile,delete e.customProgramCacheKey,e.needsUpdate=!0);return}let o=wp(n);if(i?.key===o){n.lighting&&i.lighting?.update(n.lighting),n.layers.forEach((e,t)=>{let n=i.values[t];n.color.value.setHex(e.color),n.amount.value=e.amount,n.frequency.value=e.frequency??1,n.phase.value=e.phase??0});return}i&&e.dispose();let s=n.layers.map(Ep),c=n.layers.map((e,t)=>{let n=Cp[e.pattern??`solid`].replaceAll(`F`,`mavF`+t).replaceAll(`P`,`mavP`+t);return`diffuseColor.rgb = mix(diffuseColor.rgb, `+(e.op===`mix`?``:e.op===`add`?`diffuseColor.rgb + `:`diffuseColor.rgb * `)+`mavC`+t+`, mavA`+t+` * `+n+`);`}).join(`
`),l=n.lighting?yp(e,n.lighting):void 0;em.set(e,{key:o,values:s,lighting:l}),e.customProgramCacheKey=()=>`mav-material:`+o,e.onBeforeCompile=e=>{l&&(Object.assign(e.uniforms,l.uniforms),e.vertexShader=`varying vec3 litWorld;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
litWorld=(modelMatrix*vec4(transformed,1.)).xyz;`),e.fragmentShader=bp+e.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
`+xp));let t=s.map((t,n)=>(e.uniforms[`mavC`+n]=t.color,e.uniforms[`mavA`+n]=t.amount,e.uniforms[`mavF`+n]=t.frequency,e.uniforms[`mavP`+n]=t.phase,`uniform vec3 mavC`+n+`; uniform float mavA`+n+`, mavF`+n+`, mavP`+n+`;`)).join(`
`),n=`varying vec2 vMavUv;
`;e.vertexShader=n+e.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
vMavUv=uv;`),e.fragmentShader=n+t+`
`+e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
`+c)},e.needsUpdate=!0}var nm=new Set([`sin`,`cos`,`abs`,`saturate`]),rm=new Set([`+`,`-`,`*`,`min`,`max`]),im=[`r`,`g`,`b`];function am(e,t=!1){if(e.deformation!==void 0&&![`shader`,`geometry`].includes(e.deformation))throw RangeError(`Invalid deformation mode`);let n=new Map,r={},i=[],a=e=>{if(typeof e!=`number`||!Number.isFinite(e)||Math.abs(e)>1e6)throw RangeError(`Invalid shader number`);let t=`mavScalar`+i.length;return i.push(`uniform float `+t+`;`),r[t]={value:e},t};for(let[t,r]of Object.entries(e.parameters??{}))n.set(`p`+t,a(r));let o=Object.entries(e.textures??{});if(o.length>4)throw RangeError(`Expected at most four shader textures`);for(let[e,t]of o){let a=Sp.get(t);if(!a)throw Error(`Missing or disposed shader texture `+e);let o=`mavInput`+i.length;n.set(`t`+e,o),i.push(`uniform sampler2D `+o+`;`),r[o]={value:a}}let s=0,c=!1;function l(r,i,o){if(++s>96||o>12)throw RangeError(`Shader expression budget exceeded`);let u=i?`uv`:t?`uv0`:`mavGraphUv`;if(typeof r==`number`)return a(r);if(typeof r==`string`){if(r===`u`||r===`v`)return u+(r===`u`?`.x`:`.y`);if(i&&[`x`,`y`,`z`].includes(r))return`position.`+r;if(!i&&im.includes(r))return(t?`color.`:`diffuseColor.`)+r;if(!i&&!t){if(r===`facing`||r===`lightFacing`)return c=!0,`max(0.,dot(normal,`+(r===`facing`?`mavView`:`mavLight`)+`))`;let e=/^(view|normal|light)\.([xyzrgb])$/.exec(r);if(e&&(e[1]===`light`||!im.includes(e[2])))return c=!0,(e[1]===`normal`?`normal`:e[1]===`view`?`mavView`:im.includes(e[2])?`mavIntensity`:`mavLight`)+`.`+e[2]}}else if(Array.isArray(r)){let[e,t,n]=r;if(r.length===2&&nm.has(e)){let n=l(t,i,o+1);return e===`saturate`?`clamp(`+n+`,0.,1.)`:e+`(`+n+`)`}if(r.length===3&&rm.has(e)){let r=l(t,i,o+1),a=l(n,i,o+1);return e===`max`||e===`min`?e+`(`+r+`,`+a+`)`:`(`+r+e+a+`)`}}else if(r&&typeof r==`object`){if(`parameter`in r&&typeof r.parameter==`string`){let e=n.get(`p`+r.parameter);if(e)return e}if(`texture`in r&&typeof r.texture==`string`&&[`r`,`g`,`b`,`a`].includes(r.channel)){if(i&&e.deformation===`geometry`)throw RangeError(`Geometry deformation cannot sample GPU-only textures`);let t=n.get(`t`+r.texture);if(t)return`textureLod(`+t+`,`+u+`,0.).`+r.channel}}throw TypeError(`Invalid `+(i?`vertex`:`RGB`)+` input or operation`)}function u(e,t){if(!Array.isArray(e)||e.length!==3)throw TypeError(`Expected three shader components`);return`vec3(`+[0,1,2].map(n=>l(e[n],t,0)).join(`,`)+`)`}if(t&&e.offset!==void 0)throw TypeError(`Panel post shaders do not accept vertex offsets`);let d=e.offset===void 0?``:u(e.offset,!0),f=e.rgb===void 0?``:u(e.rgb,!1);if(!d&&!f)throw TypeError(`Expected offset or rgb shader output`);if(i.length>48)throw RangeError(`Shader uniform budget exceeded`);let p=i.join(`
`)+`
`;return{header:p,offset:d,rgb:f,values:r,surface:c,key:p+`|`+d+`|`+f}}function om(e,t=!1){if(e)try{return am(e,t)}catch{}}var sm=`
vec3 mavView=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
vec3 mavLight=vec3(0.),mavIntensity=vec3(0.);
#if NUM_DIR_LIGHTS > 0
mavLight=directionalLights[0].direction;
mavIntensity=directionalLights[0].color;
#endif
`;function cm(e,t,n,r){let i=t.customProgramCacheKey()+`|maverick|`+n.key,a=t.onBeforeCompile.bind(t);return e.customProgramCacheKey=()=>i,e.onBeforeCompile=(e,t)=>{a(e,t),Object.assign(e.uniforms,n.values);let i=n.rgb&&r?`varying vec2 mavGraphUv;
`:``;if(e.vertexShader=n.header+i+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+(i?`mavGraphUv=uv;`:``)+(n.offset?`transformed+=`+n.offset+`;`:``)),i){let t=n.surface?`#include <normal_fragment_maps>`:`#include <color_fragment>`;e.fragmentShader=n.header+i+e.fragmentShader.replace(t,t+`
`+(n.surface?sm:``)+`diffuseColor.rgb=`+n.rgb+`;`)}},e}function lm(e,t){let n=e.customDepthMaterial,r=e.customDistanceMaterial,i=e.frustumCulled,a=new Map;if(t.offset){e.frustumCulled=!1;let i=new st({depthPacking:v}),a=new Ee;e.customDepthMaterial=cm(i,n??i,t,!1),e.customDistanceMaterial=cm(a,r??a,t,!1)}function o(e){let n=e.customProgramCacheKey(),r=a.get(e);if(r?.key===n&&r.hook===e.onBeforeCompile)return r.material.copy(e);if(r?.material.dispose(),a.size>=16){let e=a.keys().next().value;a.get(e).material.dispose(),a.delete(e)}let i=cm(e.clone(),e,t,e.type===`MeshStandardMaterial`||e.type===`MeshPhysicalMaterial`);return a.set(e,{key:n,material:i,hook:e.onBeforeCompile}),i}return{plan:t,swap(){let t=e.material;return e.material=Array.isArray(t)?t.map(o):o(t),()=>{e.material=t}},dispose(){for(let e of a.values())e.material.dispose();t.offset&&(e.customDepthMaterial?.dispose(),e.customDistanceMaterial?.dispose(),e.customDepthMaterial=n,e.customDistanceMaterial=r,e.frustumCulled=i)}}}var um=new WeakMap;function dm(e,t,n){let r=um.get(e),i=r?.get(t),a=om(n),o=a&&n?.deformation===`geometry`;if(gp(t,o?n:void 0),o&&a&&(a=a.rgb?{...a,offset:``,key:a.key+`|geometry`}:void 0),i||a){if(i){if(a?.key===i.plan.key){for(let[e,t]of Object.entries(a.values))i.plan.values[e].value=t.value;return}i.dispose(),r.delete(t)}a&&(r||um.set(e,r=new Map),r.set(t,lm(t,a)))}}function fm(e,t){let n=um.get(e);if(!n?.size)return t();let r=[];try{for(let e of n.values())r.push(e.swap());t()}finally{for(let e of r)e()}}var pm=new WeakMap;function mm(e){if(e?.aborted)throw new DOMException(`Preparation cancelled`,`AbortError`)}async function hm(e,t,n,r,i,a,o,s){let c=e.info.programs?.length??0;i?i.compile(t,n):vf(t,n,e,()=>e.compile(t,n)),s?.(),a?.compiled();let l=e.getContext(),u=l.getExtension(`KHR_parallel_shader_compile`),d=(e.info.programs??[]).map(e=>e.program);l.flush();let f=c>0&&c===d.length;do{if(f?await Promise.resolve():await new Promise(e=>setTimeout(e,0)),f=!1,r(),l.isContextLost())throw Error(`Context lost during shader preparation`);for(let e=d.length-1;e>=0;e--){let t=d[e];if(!u||l.getProgramParameter(t,u.COMPLETION_STATUS_KHR)){if(!l.getProgramParameter(t,l.LINK_STATUS)){let e=[l.getProgramInfoLog(t),...(l.getAttachedShaders(t)??[]).map(e=>l.getShaderInfoLog(e))];throw Error(`Shader link failed: `+e.filter(Boolean).join(`
`))}d.splice(e,1)}}}while(d.length);a?.linked(),o&&await o()}var gm=new WeakMap,_m=new WeakMap;function vm(e,t){let n=_m.get(e);if(!t){n?.restore();return}let r=gm.get(e);if(r||(r={texture:{value:null},strength:{value:0},lod:{value:0}},gm.set(e,r)),r.texture.value=t.texture.value,r.strength.value=t.strength.value,r.lod.value=t.lod.value,n){n.binding=t;return}let i=e.onBeforeCompile,a=e.customProgramCacheKey,o=a.call(e);e.customProgramCacheKey=()=>o+`-scene-reflection`,e.onBeforeCompile=function(e,t){i.call(this,e,t),e.uniforms.maverickProbe=r.texture,e.uniforms.probeStrength=r.strength,e.uniforms.probeLod=r.lod,e.fragmentShader=`uniform samplerCube maverickProbe; uniform float probeStrength,probeLod;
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
`)},_m.set(e,{binding:t,restore(){e.customProgramCacheKey=a,e.onBeforeCompile=i,e.needsUpdate=!0,r.texture.value=null,_m.delete(e)}}),e.needsUpdate=!0}var ym=class{#e=new Map;#t=``;#n=!1;#r;#i=!0;#a=new Set;#o=new Set;#s;#c=new Y(0);get colorBytes(){let e=this.#r?.renderTarget.width??0;return 6*e*e*4}setup(e,n,r){{let e=n.size??64;if(!this.#r||this.#r.renderTarget.width!==e||this.#r.renderTarget.texture.generateMipmaps!==!!n.blur){this.dispose();let r=new t(e);n.blur&&(r.texture.generateMipmaps=!0,r.texture.minFilter=ge),this.#r=new ye(.001,500,r),this.#s={texture:{value:r.texture},strength:{value:0},lod:{value:n.blur?Math.log2(e)-1:0}}}let r=this.#r.position;this.#i||=n.refresh!==!1||r.x!==n.position[0]||r.y!==n.position[1]||r.z!==n.position[2],r.fromArray(n.position),this.#s.strength.value=n.intensity??.35}this.#e.clear(),this.#n=!!n.receivers||!!n.contributors?.nodes||!!r.size;let i=JSON.stringify([n.contributors,n.receivers]);this.#i||=i!==this.#t,this.#t=i;let a=new Set,o=new Set;for(let t of e.children){if(t instanceof y)continue;let e=t.userData.frameNodeId;if(e&&!this.#n)continue;let i=n.contributors?.instances?.find(e=>t.userData.liveSlot===e.group);i&&this.#e.set(t,i.indices),i||n.contributors?.actors?.includes(t.userData.actorId)||n.contributors?.liveGroups?.includes(t.userData.liveSlot)||e&&!r.has(e)&&(!n.contributors?.nodes||n.contributors.nodes.includes(e))?a.add(t):(n.receivers?!n.receivers.includes(e):e)||t.traverse(r=>{if(!(!(r instanceof H)||e&&r!==t))for(let e of Array.isArray(r.material)?r.material:[r.material])e instanceof W&&(!n.surfaces||n.surfaces.includes(wl(e)))&&(o.add(e),vm(e,this.#s))})}for(let e of this.#a)o.has(e)||vm(e);this.#i||=a.size!==this.#o.size||[...a].some(e=>!this.#o.has(e)),this.#o=a,this.#a=o}capture(e,t){let n=this.#r;if(!n||!this.#i)return;let r=t.children.filter(e=>e.visible&&!this.#o.has(e)&&(this.#n||!e.userData.frameNodeId)&&!(e instanceof y)),i=t.background,a=e.shadowMap.enabled,o=e.xr.enabled,s=e.getRenderTarget(),c=e.getActiveCubeFace(),l=e.getActiveMipmapLevel(),u=[];try{for(let[e,t]of this.#e)u.push(e.userData.selectInstances(t));for(let e of r)e.visible=!1;t.background=this.#c,e.shadowMap.enabled=!1,n.update(e,t),this.#i=!1}finally{for(let e of u)e();for(let e of r)e.visible=!0;e.setRenderTarget(s,c,l),e.xr.enabled=o,e.shadowMap.enabled=a,t.background=i}}dispose(){for(let e of this.#a)vm(e);this.#a.clear(),this.#e.clear(),this.#o.clear(),this.#r?.renderTarget.dispose(),this.#r=void 0,this.#i=!0,this.#s=void 0}},bm=class{#e=[];#t=``;get colorBytes(){return this.#e.reduce((e,t)=>e+t.colorBytes,0)}setup(e,t){let n=t?Array.isArray(t)?t:[t]:[],r=JSON.stringify(n.map(e=>e.receivers));r!==this.#t&&this.dispose(),this.#t=r;let i=new Set(n.flatMap(e=>e.receivers??[]));n.forEach((t,n)=>(this.#e[n]??=new ym).setup(e,t,i))}capture(e,t){for(let n of this.#e)n.capture(e,t)}dispose(){for(let e of this.#e)e.dispose();this.#e.length=0}},xm=class{slots=new Map;select(e,t){let n=this.slots.get(e);if(!t?.layers.length||t.enabled===!1||t.lighting||t.shader||t.texture||t.opacity!==void 0&&t.opacity!==1){this.release(e);return}let r=wp(t);if(!n){if(this.slots.size>=64)return;this.slots.set(e,n=new Map),n.set(r,e.material);return}let i=n.get(r);if(i&&n.delete(r),n.size>=4){let e=n.keys().next().value;n.get(e).dispose(),n.delete(e)}let a=i??new W;n.set(r,a),e.material=a}release(e){let t=this.slots.get(e);if(t){for(let n of t.values())n!==e.material&&n.dispose();this.slots.delete(e)}}};function Sm(e){if(!e.cacheLighting||e.actors?.length||e.live||e.liveGroups?.length||e.screens?.length||e.nodes.some(e=>e.materialProgram)||e.reflectionProbe?.refresh!==void 0||e.reflectionProbes?.some(e=>e.refresh!==void 0))return;let{ambient:t,background:n,sun:r,reflectionProbe:i,reflectionProbes:a}=e,o=e.nodes.map(e=>[e.id,e.shape,e.parent,e.position,e.rotation,e.scale,e.color,e.emissive,e.metalness,e.roughness,e.castShadow,e.receiveShadow]);return JSON.stringify([o,t,n,r,i,a])}var Cm=new WeakMap;function wm(e){return Cm.get(e)}var Tm=`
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
`,Em=class{root;tracked=[];inverse=new vt;active=!1;constructor(e){this.root=e,e.traverse(e=>{e instanceof Se&&this.tracked.push({mesh:e,sphere:new T,previous:null})})}update(e,t){let n=e&&Number.isSafeInteger(t)&&t>=0&&t===e.revision&&e.center?.length===3&&e.center.every(Number.isFinite)&&Number.isFinite(e.radius)&&e.radius>0;if(n||this.active){n&&this.root.updateMatrixWorld(!0);for(let t of this.tracked){let{mesh:r,sphere:i}=t;if(this.active||(t.previous=r.boundingSphere),n){let t=r.matrixWorld,n=t.getMaxScaleOnAxis(),a=t.determinant();if(Number.isFinite(a)&&Math.abs(a)>1e-12&&Number.isFinite(n)&&n>0&&(i.center.fromArray(e.center).applyMatrix4(this.inverse.copy(t).invert()),i.radius=(e.radius+1e-5)/n,Number.isFinite(i.center.lengthSq())&&Number.isFinite(i.radius))){r.boundingSphere=i,r.frustumCulled=!0;continue}}r.frustumCulled=!1,r.boundingSphere=t.previous}this.active=!!n}}};function eh(e,t){let n=e.onBeforeCompile.bind(e),r=e.customProgramCacheKey(),i=e instanceof st;e.customProgramCacheKey=()=>r+`-live-fit-1`,e.onBeforeCompile=(e,r)=>{n(e,r),e.uniforms.liveFit={value:t};let a=`uniform float liveFit[10];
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
`)}}var th=class{atlas={value:null};poses={value:null};baked={value:!1};style={value:0};grayscale={value:!1};update(e,t){let{instances:r,palette:i,style:a=`material`}=e,o=[`material`,`cel`,`clay`].indexOf(a);if(o<0)throw RangeError(`Invalid live style`);if(!i.length||i.length%16||!i.every(Number.isFinite))throw RangeError(`Invalid skin palette`);if(r){let a=e.bakedMotion?.poses,o=r.length?wm(r[0].palette):void 0,s=o&&o.source===a?.data&&r.every(e=>wm(e.palette)?.table===o.table)?o.table:void 0,c=s??a?.data,l=a&&a.width===i.length/4&&a.width<=t&&Number.isInteger(a.height)&&a.height>0&&a.height<=t&&a.data.length===i.length*a.height&&r.length>0&&(s?.length===a.data.length||r.every(e=>e.palette.buffer===a.data.buffer&&e.palette.byteOffset>=a.data.byteOffset&&(e.palette.byteOffset-a.data.byteOffset)%i.byteLength===0&&e.palette.byteOffset+i.byteLength<=a.data.byteOffset+a.data.byteLength)),u=l?20:i.length+16;if(u/4>t||r.length>t)throw RangeError(`Live cast exceeds texture limit`);for(let e of r)if(e.model.length!==16||e.palette.length!==i.length||!e.model.every(Number.isFinite)||!e.palette.every(Number.isFinite))throw RangeError(`Invalid live actor matrix or palette`);if(this.baked.value=!!l,l&&this.poses.value?.image.data===c||(this.poses.value?.dispose(),this.poses.value=null,l&&(this.poses.value=new le(c,a.width,a.height,C,n),this.poses.value.needsUpdate=!0)),r.length){let e=u/4,t=this.atlas.value;(!t||t.image.width!==e||t.image.height<r.length)&&(t?.dispose(),t=new le(new Float32Array(u*r.length),e,r.length,C,n),this.atlas.value=t);let i=t.image.data;r.forEach(({model:e,palette:t},n)=>{if(i.set(e,n*u),l&&s){let{a:e,b:r,mix:a}=wm(t);i.set([e,r,a,1],n*u+16)}else l?i.set([(t.byteOffset-a.data.byteOffset)/t.byteLength,0,0,0],n*u+16):i.set(t,n*u+16)}),t.needsUpdate=!0}}else this.dispose();this.style.value=o,this.grayscale.value=!!e.grayscale}bind(e,t,n){let r=e.onBeforeCompile.bind(e),i=e.customProgramCacheKey()+(t?`-cast`:`-solo`);e.customProgramCacheKey=()=>i,e.onBeforeCompile=(i,a)=>{r(i,a),t&&(i.uniforms.liveAtlas=this.atlas,i.uniforms.liveAnimation=this.poses,i.uniforms.liveBaked=this.baked,i.vertexShader=i.vertexShader.replace(`#include <skinning_pars_vertex>`,`
uniform mat4 bindMatrix, bindMatrixInverse;
uniform highp sampler2D liveAtlas;
mat4 liveMatrix(int x) {
ivec2 p = ivec2(x, gl_InstanceID);
return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
}
uniform highp sampler2D liveAnimation;
uniform bool liveBaked;
${Tm}
mat4 getBoneMatrix(float i) {
if(!liveBaked)return liveMatrix(0) * liveMatrix(4 + int(i)*4);
vec4 pair=texelFetch(liveAtlas,ivec2(4,gl_InstanceID),0);
if(pair.w>0.)return liveMatrix(0)*liveTRS(int(i)*4,pair.xyz);
int row=int(pair.x);
ivec2 p=ivec2(int(i)*4,row);
return liveMatrix(0)*mat4(texelFetch(liveAnimation,p,0),texelFetch(liveAnimation,p+ivec2(1,0),0),
texelFetch(liveAnimation,p+ivec2(2,0),0),texelFetch(liveAnimation,p+ivec2(3,0),0));
}
`)),e instanceof W&&(i.uniforms.liveAlpha=n,i.uniforms.liveStyle=this.style,i.uniforms.liveGray=this.grayscale,i.fragmentShader=`uniform float liveAlpha; uniform int liveStyle; uniform bool liveGray;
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
`))}}dispose(){this.atlas.value?.dispose(),this.atlas.value=null,this.poses.value?.dispose(),this.poses.value=null}},nh=class{studio;#e=new th;#t;#n=!1;#r=new j;#i=new Map;#a;#o;#s;#c=new Float32Array(10);#l=[];#u=[];#d=[];#f=[];constructor(e,t,n=0){this.studio=t,this.#r.userData.liveSlot=n,e.add(this.#r)}#p(e,t,n){if(!t||!Number.isInteger(t))throw RangeError(`Invalid skin palette`);for(let n of e){let e=n.positions.length/3;if(n.joints.some(e=>e>=t))throw RangeError(`Live joint outside palette`);if(n.fitField&&n.fitField.length!==e*40||!Number.isInteger(e)||n.normals.length!==e*3||n.uvs.length!==e*2||n.joints.length!==e*4||n.weights.length!==e*4||n.colors&&n.colors.length!==e*3)throw RangeError(`Inconsistent skin attributes`)}this.#m(),this.#n=n;let r=new Set,i=(e,t=!1)=>{if(!e)return null;r.add(e);let n=this.#i.get(e);return n||(n=new h(e),n.flipY=!1,this.studio&&(n.wrapS=n.wrapT=ue),t&&(n.colorSpace=s),n.needsUpdate=!0,this.#i.set(e,n)),n},a=new we(Array.from({length:t},()=>new rt));this.#o=a;for(let t of e){let e=n?new P:new gt;e.setIndex(new q(t.indices,1)),e.setAttribute(`position`,new q(t.positions,3).setUsage(I)),e.setAttribute(`normal`,new q(t.normals,3).setUsage(I)),e.setAttribute(`uv`,new q(t.uvs,2)),e.setAttribute(`skinIndex`,new q(t.joints,4)),e.setAttribute(`skinWeight`,new q(t.weights,4)),t.colors&&e.setAttribute(`color`,new q(t.colors,3));let r=i(t.metalRough),o=new W({vertexColors:!!t.colors,side:2,alphaTest:t.cutoff??0,roughness:t.roughness??.72,metalness:t.metallic??0,map:i(t.albedo,!0),normalMap:i(t.normal),metalnessMap:r,roughnessMap:r});t.color&&o.color.setRGB(...t.color),t.surface&&(o.userData.surface=t.surface),this.studio&&tu(o,wl(o));let s=new Se(e,o);s.bind(a,new vt),s.frustumCulled=!1,s.castShadow=s.receiveShadow=!0;let c=this.studio&&t.surface===`hair`&&o.alphaTest>0?eu(s,o):void 0;if(c&&this.#u.push(c),t.fitField){let n=new g(t.fitField,40);for(let t=0;t<10;t++)e.setAttribute(`field`+t,new R(n,4,4*t));eh(o,this.#c),c&&eh(c,this.#c)}let l={value:1};if(this.#d.push(l),o.userData.liveAlpha=l,c&&(c.userData.liveAlpha=l),n&&(s.userData.bindDataPass=e=>{t.fitField&&eh(e,this.#c),this.#e.bind(e,!0)}),this.#e.bind(o,n,l),c&&this.#e.bind(c,n,l),n||t.fitField){let e=new st({depthPacking:v});t.fitField&&eh(e,this.#c),this.#e.bind(e,n),s.customDepthMaterial=e}this.#r.add(s),this.#f.push(s)}for(let[e,t]of this.#i)r.has(e)||(t.dispose(),this.#i.delete(e));this.#a=e}sync(e,t,n){let{parts:r,palette:i,changed:a,segments:o}=e;if(o&&(o.length%6||!o.every(Number.isFinite)))throw RangeError(`Expected finite diagnostic line endpoint pairs`);let s=e.partOpacity;if(s&&(s.length>r.length||s.some(e=>e!==void 0&&(!Number.isFinite(e)||e<0||e>1))))throw RangeError(`Invalid live part opacity`);this.#e.update(e,t);let c=e.instances!==void 0;if(e.fitWeights){if(e.fitWeights.length!==10||!e.fitWeights.every(Number.isFinite)||e.fitWeights[9]<=0)throw RangeError(`Invalid fit weights`);this.#c.set(e.fitWeights)}else this.#c.fill(0);this.#r.userData.selectInstances=e.instances?n=>{let r=e=>{this.#e.update(e,t);for(let t of this.#f)t.geometry.instanceCount=e.instances.length};return r({...e,instances:n.map(t=>e.instances[t])}),()=>r(e)}:void 0;let l=i.length/16;(this.#a!==r||this.#o?.bones.length!==l||this.#n!==c)&&this.#p(r,l,c),this.#o.bones.forEach((e,t)=>e.matrixWorld.fromArray(i,t*16));for(let t of this.#u)t.visible=!e.wireframe;let u=a?.length?new Set(a):void 0;if(this.#f.forEach((t,n)=>{let r=this.#d[n].value=s?.[n]??1;t.visible=r>0&&e.instances?.length!==0,t.castShadow=r===1,t.material.transparent!==r<1&&(t.material.transparent=r<1,t.material.depthWrite=r===1,t.material.needsUpdate=!0),t.geometry instanceof P&&(t.geometry.instanceCount=e.instances.length,t.userData.liveInstances=e.instances),t.material.wireframe=!!e.wireframe,(!a||u?.has(n))&&(t.geometry.attributes.position.needsUpdate=!0,t.geometry.attributes.normal.needsUpdate=!0)}),(e.animatedBounds||this.#t)&&(this.#t??=new Em(this.#r),this.#t.update(e.animatedBounds,n)),o?.length){this.#s||(this.#s=new M(new gt,new z({color:6815707,depthTest:!1,depthWrite:!1,transparent:!0})),this.#s.renderOrder=100,this.#s.frustumCulled=!1,this.#r.add(this.#s));let e=this.#s.geometry.attributes.position;(!e||e.array.length<o.length)&&(this.#s.geometry.dispose(),this.#s.geometry=new gt,e=new q(new Float32Array(o.length),3).setUsage(I),this.#s.geometry.setAttribute(`position`,e)),this.#s.geometry.setDrawRange(0,o.length/3),e.array.set(o),e.needsUpdate=!0}this.#s&&(this.#s.visible=!!o?.length&&e.instances?.length!==0)}#m(){this.#t=void 0,this.#r.clear(),this.#l.push(...this.#u),this.#u=[];for(let e of this.#f)e.geometry.dispose(),this.#l.push(e.material),e.customDepthMaterial instanceof st&&this.#l.push(e.customDepthMaterial);this.#d.length=0,this.#f=[],this.#o?.dispose(),this.#s?.geometry.dispose(),this.#s?.material.dispose(),this.#s=this.#o=this.#a=void 0}releaseRetired(){for(let e of this.#l)e.dispose();this.#l.length=0}dispose(){this.#r.removeFromParent(),this.#m(),this.#e.dispose(),this.releaseRetired();for(let e of this.#i.values())e.dispose();this.#i.clear()}},rh=new WeakMap;function ih(e){let t=rh.get(e);if(t)return t;if(!(`createInterpolant`in e)||typeof e.createInterpolant!=`function`)throw TypeError(`Unsupported animation track`);let n=e.createInterpolant();return rh.set(e,n),n}function ah(e,t){let n=e.meshes??[],r=typeof t.mesh==`number`?t.mesh:n.findIndex(e=>e.name===t.mesh);if(!Number.isSafeInteger(r)||!n[r]||!t.target||t.meshName!==void 0&&n[r].name!==t.meshName||typeof t.mesh==`string`&&(!t.mesh||n.some((e,n)=>n!==r&&e.name===t.mesh))||n[r].morphs.filter(e=>e===t.target).length!==1)throw new nl(e.id,`Missing or ambiguous morph `+t.mesh+`/`+t.target);return r}var oh=(e,t)=>e+`:`+t;function sh(e,t){let n=new Set,r=new Map;if(e.bakedMorphs===null)throw new nl(t.id,`Unresolved baked morph ownership`);if(!Array.isArray(e.bakedMorphs??[])||!Array.isArray(e.meshMorphs??[]))throw new nl(t.id,`Invalid morph channels`);for(let r of e.bakedMorphs??[]){let i=oh(ah(t,r),r.target);if(n.has(i)||Object.hasOwn(e.morphs??{},r.target)||Object.hasOwn(e.morphOffsets??{},r.target))throw new nl(t.id,`Conflicting baked morph `+i);n.add(i)}for(let i of e.meshMorphs??[]){let e=oh(ah(t,i),i.target),a=r.get(e)??[];if(!i.channel||typeof i.channel!=`string`||!i.layer||typeof i.layer!=`string`||!Number.isFinite(i.weight)||Math.abs(i.weight)>1||![`replace`,`add`].includes(i.mode??`replace`))throw new nl(t.id,`Invalid morph writer `+e);if(n.has(e)||a.some(e=>e.layer===i.layer&&e.channel===i.channel))throw new nl(t.id,`Conflicting morph writer `+e);a.push(i),r.set(e,a)}return{baked:n,groups:r}}function ch(e,t,n,r,i){if(!e.inspectMorphs&&!e.meshMorphs&&!e.morphs&&!e.morphOffsets)return;let{groups:a,baked:o}=sh(e,t),s=e.inspectMorphs?[]:void 0;return n.forEach((n,c)=>{let l=n.morphTargetInfluences;if(!l)return;let u=[];if(s)for(let[e,t]of r){let r=t.getEffectiveWeight();if(!r)continue;let i=t.getClip().tracks.find(e=>e.name===(n.name||n.uuid)+`.morphTargetInfluences`);i&&u.push({name:e,weight:r,values:ih(i).evaluate(t.time)})}(s?t.meshes[c].morphs:new Set([...Object.keys(e.morphs??{}),...Object.keys(e.morphOffsets??{}),...(e.meshMorphs??[]).map(e=>e.target)])).forEach(r=>{let d=n.morphTargetDictionary[r];if(!Number.isInteger(d))return;let f=oh(c,r),p=a.get(f),m=e.morphs&&Object.hasOwn(e.morphs,r),h=e.morphOffsets&&Object.hasOwn(e.morphOffsets,r);if(!s&&!m&&!h&&!p)return;let g=l[d],_=[],v=u.map(({name:e,weight:t,values:n})=>({name:e,weight:t,contribution:t*n[d]})),y=g,b=0;s&&_.push({mode:`sample`,channel:r,layer:v.length?`mixer`:`rest`,delta:y,value:y});function x(e,t,n,r){let i=n===`add`?y+r:r;n===`replace`&&b++,s&&_.push({layer:e,channel:t,mode:n,value:i,delta:i-y}),y=i}m&&x(`morphs`,r,`replace`,e.morphs[r]);for(let e of p??[])e.mode!==`add`&&x(e.layer,e.channel,`replace`,e.weight);h&&x(`morphOffsets`,r,`add`,e.morphOffsets[r]);for(let e of p??[])e.mode===`add`&&x(e.layer,e.channel,`add`,e.weight);(m||h||p)&&(i.push(()=>{l[d]=g}),l[d]=Math.min(1,Math.max(-1,y))),s?.push({actor:e.id,asset:t.id,mesh:c,meshName:n.name,index:d,target:r,clips:v,writers:_,baked:o.has(f),conflict:b>1,final:l[d]})})}),s}var lh=new WeakMap;function uh(e,t){if((e.meshMorphs||e.bakedMorphs!==void 0)&&sh(e,t),e.clipLayers===void 0&&e.bakedJoints===void 0)return;let n=e=>{throw new nl(t.id,e)},r=new Set;e.bakedJoints!==void 0&&!Array.isArray(e.bakedJoints)&&n(`Invalid baked joints`);for(let i of e.bakedJoints??[])(!t.joints.includes(i)||r.has(i))&&n(`Invalid baked joint `+i),r.add(i);e.clipLayers!==void 0&&!Array.isArray(e.clipLayers)&&n(`Invalid clip layers`);for(let i of e.clipLayers??[]){i&&Number.isFinite(i.seconds)&&t.clips.some(e=>e.name===i.clip)&&i.mask&&!Array.isArray(i.mask)&&Object.keys(i.mask).length&&(i.weight===void 0||Number.isFinite(i.weight)&&i.weight>=0&&i.weight<=1)||n(`Invalid clip layer`);for(let[e,a]of Object.entries(i.mask))(!t.joints.includes(e)||lh.get(t)?.has(e)||typeof a!=`number`||!Number.isFinite(a)||a<0||a>1)&&n(`Invalid joint mask `+e),r.has(e)&&n(`Conflicting joint owner `+e),r.add(e)}for(let t of[...e.localPose?.joints??[],...Object.keys(e.jointOffsets??{})])r.has(t)&&n(`Conflicting joint owner `+t)}var dh=[`hair`,`skin`,`eye`,`lash`,`tear`,`lip`,`oral`,`standard`],fh=[`rootColor`,`tipColor`,`highlight`,`secondaryHighlight`],ph=[`coverage`,`flow`,`detail`,`poreNormal`,`wrinkleNormal`],mh=[`transition`,`gloss`,`expression`,`scattering`,`thickness`,`moisture`,`irisDepth`,`coverageFilter`,`specularFilter`];function hh(e,t,n,r,i=[],a=!1){for(let[o,s]of Object.entries(e))if(!(t.includes(o)?Number.isInteger(s)&&s>=0&&s<=0xffffff:n.includes(o)?a?typeof s==`string`&&s.trim():s?.isTexture===!0&&typeof s.dispose==`function`&&s.source&&!s.isCubeTexture&&!s.isData3DTexture&&!s.channel&&(!s.colorSpace||s.colorSpace===`srgb-linear`):r.includes(o)?Number.isFinite(s)&&s>=0&&s<=1:i.includes(o)))throw RangeError(`Invalid portrait property `+o)}function gh(e,t,n){if(e?.version!==1||![`balanced`,`quality`,`performance`].includes(e.quality??`balanced`)||!e.materials||typeof e.materials!=`object`||Array.isArray(e.materials))throw TypeError(`Invalid portrait descriptor`);hh(e,[],[],[],[`version`,`quality`,`materials`]);let r=[];for(let[i,a]of Object.entries(e.materials)){if(!i||t&&!t.includes(i)||!dh.includes(a?.role))throw RangeError(`Invalid portrait surface `+i);if(hh(a,fh,ph,mh,[`role`,`layers`],n),a.role!==`hair`&&(a.coverageFilter!==void 0||a.specularFilter!==void 0))throw RangeError(`Strand filters require a hair surface`);if(a.layers!==void 0&&(!Array.isArray(a.layers)||a.layers.length>4))throw RangeError(`Invalid portrait layers`);let e=ph.filter(e=>e in a).length;for(let t of a.layers??[]){if(!t||typeof t!=`object`||Array.isArray(t))throw TypeError(`Invalid portrait layer`);hh(t,[`color`],[`mask`,`normal`],[`strength`,`roughness`],[],n),e+=Number(!!t.mask)+Number(!!t.normal)}if(e>8)throw RangeError(`Portrait texture budget exceeded`);a.role!==`hair`||a.coverage&&a.flow||r.push(i+`: missing hair coverage or flow`)}return r}function _h(e,t){if(uh(e,t),e.portrait!==void 0&&function(e,t){return gh(e,t,!1)}(e.portrait,t.materials),e.clipOrder!==void 0&&(!Array.isArray(e.clipOrder)||new Set(e.clipOrder).size!==e.clipOrder.length||e.clipOrder.some(e=>!t.clips.some(t=>t.name===e))))throw new nl(e.asset,`unknown or duplicate clip order`);if(e.blend&&(!e.motion||e.blend.clip===e.motion.clip||!(e.blend.weight>=0&&e.blend.weight<=1)))throw RangeError(`Invalid crossfade`);if(e.motions&&(e.motion||e.blend||!e.motions.length||new Set(e.motions.map(e=>e.clip)).size!==e.motions.length||e.motions.some(e=>!Number.isFinite(e.weight)||e.weight<0||e.weight>1)||Math.abs(e.motions.reduce((e,t)=>e+t.weight,0)-1)>1e-6))throw RangeError(`Invalid weighted motions`);for(let n of[...e.motions??[],e.motion,e.blend])if(n&&(!Number.isFinite(n.seconds)||!t.clips.some(e=>e.name===n.clip)))throw new nl(e.asset,`invalid clip or seconds for `+n.clip);if(e.localPose){let{joints:n,translations:r,rotations:i}=e.localPose;if(!Array.isArray(n)||new Set(n).size!==n.length||n.some(e=>!t.joints.includes(e))||!(r instanceof Float32Array)||r.length!==3*n.length||!r.every(Number.isFinite)||!(i instanceof Float32Array)||i.length!==4*n.length||n.some((e,t)=>Math.abs(new Ce().fromArray(i,t*4).lengthSq()-1)>1e-4)||!i.every(Number.isFinite))throw new nl(e.asset,`invalid local pose binding`)}for(let[n,r]of Object.entries(e.morphOffsets??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r))throw new nl(e.asset,`invalid morph offset `+n);for(let[n,r]of Object.entries(e.morphs??{}))if(!t.morphs?.includes(n)||!Number.isFinite(r)||Math.abs(r)>1)throw new nl(e.asset,`invalid morph `+n);for(let[n,r]of Object.entries(e.jointOffsets??{}))if(!t.joints.includes(n)||!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite))throw new nl(e.asset,`invalid joint `+n);for(let[n,r]of Object.entries(e.colors??{}))if(!t.materials.includes(n)||!Number.isInteger(r)||r<0||r>0xffffff)throw new nl(e.asset,`invalid material override `+n)}function vh(e){let t=e.geometry,n=e.material;if(!(n instanceof W)||t.morphAttributes.normal||t.morphAttributes.color||!t.morphAttributes.position||n.transparent||El(e))return;let r=t.getAttribute(`position`);if(!r||r.normalized||r.itemSize!==3||!(r.array instanceof Float32Array))return;let i=vd(t,15);if(!i)return;let a=new dt,o=new V;for(let e=0;e<r.count;e++)i.getX(e)&&a.expandByPoint(o.fromBufferAttribute(r,e));if(a.isEmpty()||![...a.min.toArray(),...a.max.toArray()].every(Number.isFinite))return;let s=n.onBeforeCompile,c=n.customProgramCacheKey();n.customProgramCacheKey=()=>c+`-preview-bounds`,n.onBeforeCompile=function(e,t){s.call(this,e,t),e.uniforms.mavDeltaMin={value:a.min},e.uniforms.mavDeltaMax={value:a.max},e.vertexShader=`uniform vec3 mavDeltaMin,mavDeltaMax;
`+e.vertexShader.replace(`#include <morphtarget_vertex>`,`if(all(greaterThanEqual(position,mavDeltaMin))&&all(lessThanEqual(position,mavDeltaMax))){
#include <morphtarget_vertex>
}`)}}var yh=new WeakMap;function bh(e){let t=!1,n=!0,r=!1;return e.traverseVisible(i=>{if(i===e)return;let a=i.parent&&El(i.parent)===i;a&&(t=!0);let o=i.material;o&&`transmission`in o&&o.transmission&&(r=!0),(i.castShadow&&`isLight`in i||!a&&i.onBeforeRender!==F.prototype.onBeforeRender||i.onAfterRender!==F.prototype.onAfterRender||o&&!(o instanceof W))&&(n=!1)}),t&&n?{transmission:r}:void 0}function xh(e,t,n){let r=e.FRAMEBUFFER,i=e.RENDERBUFFER,a=e.COLOR_ATTACHMENT0,o=e.TEXTURE_2D,s=e.getExtension(`EXT_texture_norm16`)?.RGBA16_EXT;if(!s||t*n>1048576||e.getParameter(e.SAMPLES)!==4||!e.getInternalformatParameter(i,s,e.SAMPLES)?.includes(4))return;let c=e.createFramebuffer(),l=e.createFramebuffer(),u=e.createTexture(),d=e.createRenderbuffer(),f=e.createRenderbuffer();function p(){e.deleteFramebuffer(c),e.deleteFramebuffer(l),e.deleteTexture(u),e.deleteRenderbuffer(d),e.deleteRenderbuffer(f)}let m=e.getParameter(e.TEXTURE_BINDING_2D),h=e.getParameter(e.RENDERBUFFER_BINDING),g=!1;try{if(!c||!l||!u||!d||!f)return;e.bindFramebuffer(r,c);for(let[o,c,l]of[[d,s,a],[f,e.DEPTH_COMPONENT24,e.DEPTH_ATTACHMENT]])e.bindRenderbuffer(i,o),e.renderbufferStorageMultisample(i,4,c,t,n),e.framebufferRenderbuffer(r,l,i,o);return e.checkFramebufferStatus(r)!==e.FRAMEBUFFER_COMPLETE||e.getParameter(e.SAMPLES)!==4||(e.bindFramebuffer(r,l),e.bindTexture(o,u),e.texStorage2D(o,1,s,t,n),e.texParameteri(o,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(o,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(r,a,o,u,0),e.checkFramebufferStatus(r)!==e.FRAMEBUFFER_COMPLETE)?void 0:(g=!0,{src:c,out:l,texture:u,release:p})}finally{e.bindTexture(o,m),e.bindRenderbuffer(i,h),e.bindFramebuffer(r,null),g||p()}}function Sh(e){let t=e.getContext(),n=new _e,r=new k,i=new H(new p(2,2),new f({uniforms:{image:{value:r}},blending:0,depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform highp sampler2D image; void main(){gl_FragColor=texelFetch(image,ivec2(gl_FragCoord.xy),0);}`}));i.frustumCulled=!1;let a,o=!1,s=0,c=0,l={draws:0,restores:0,samples:0,bytes:0},u=e.setRenderTarget,d=function(n,r,i){u.call(e,n,r,i),!n&&a&&(t.bindFramebuffer(t.FRAMEBUFFER,a.src),l.restores++)};function m(){yh.delete(e.domElement),a?.release(),a=void 0,o=!1,l={draws:0,restores:0,samples:0,bytes:0},r.sourceTexture=null,i.geometry.dispose(),i.material.dispose()}function h(n){if(e.xr.isPresenting||e.getRenderTarget()||e.getScissorTest()||e.setRenderTarget!==u||!e.autoClear)return;let i=bh(n);if(!i||t.getParameter(t.READ_FRAMEBUFFER_BINDING)||t.getParameter(t.DRAW_FRAMEBUFFER_BINDING))return;let d=t.drawingBufferWidth,f=t.drawingBufferHeight;if(d&&f)return o&&(s!==d||c!==f)&&m(),o||(s=d,c=f,a=xh(t,d,f),o=!0,a&&(r.sourceTexture=a.texture,l.samples=4,l.bytes=d*f*56,yh.set(e.domElement,l))),a?i:void 0}function g(r,o){let f=h(r);if(!f||!a)return o();let p=e.info.autoReset;try{t.bindFramebuffer(t.FRAMEBUFFER,a.src),f.transmission&&(e.setRenderTarget=d);try{o()}finally{e.setRenderTarget=u,e.getRenderTarget()&&u.call(e,null)}t.bindFramebuffer(t.DRAW_FRAMEBUFFER,a.out),t.blitFramebuffer(0,0,s,c,0,0,s,c,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.FRAMEBUFFER,null),e.info.autoReset=!1,e.autoClear=!1,e.render(i,n),l.draws++}finally{t.bindFramebuffer(t.FRAMEBUFFER,null),e.autoClear=!0,e.info.autoReset=p}}return{dispose:m,prepare:function(t){h(t)&&e.compile(i,n)},render(e,t){let n=nd(e);try{return g(e,t)}finally{n()}}}}var Ch=Object.freeze([]);function wh({parser:e,scene:t},n){let r=e.json,a=new Map;function o(r){let o=a.get(r),s;if(o)return o;try{s=i.parseTrackName(r)}catch{return}if(s.objectName||!s.nodeName)return;let c=i.findNode(t,s.nodeName),l=n.findIndex(e=>e===c),u=n[l];if(!u||!u.name||u.name!==s.nodeName||!u.morphTargetInfluences?.length)return;let d=e.associations.get(u)?.nodes??(u.parent&&e.associations.get(u.parent)?.nodes);if(d==null)return;let f=Object.entries(u.morphTargetDictionary??{}).sort((e,t)=>e[1]-t[1]);if(f.length!==u.morphTargetInfluences.length||f.some(([e,t],n)=>!e||n!==t))return;let p={node:d,rows:f.map(([e,t])=>Object.freeze({mesh:l,meshName:u.name,index:t,target:e}))};return a.set(r,p),p}return(e,t)=>{let n=r.animations?.[t]?.channels.filter(e=>e.target.path===`weights`);if(!n?.length)return Ch;let i=e.tracks.filter(e=>e.name.endsWith(`.morphTargetInfluences`)),a=[],s=new Set,c=0;for(let{target:e,sampler:l}of n){let n=r.nodes[e.node].mesh;if(n===void 0)return null;let u=r.animations[t].samplers[l].interpolation===`CUBICSPLINE`;for(let t of r.meshes[n].primitives){let n=i[c++];if(!n)return null;let r=o(n.name);if(!r||r.node!==e.node||r.rows.length!==t.targets?.length||n.getValueSize()!==r.rows.length*(u?3:1))return null;let l=r.rows[0].mesh;if(s.has(l))return null;s.add(l),a.push(...r.rows)}}return c===i.length?Object.freeze(a):null}}var Th=new WeakMap;function Eh(e,t,n){Th.set(e,t),lh.set(e,new Set(n.filter(e=>!(e.parent&&`isBone`in e.parent)).map(e=>e.name)))}function eg(e){Th.delete(e),lh.delete(e)}function tg(e,t){return e.loop===!1?Math.min(t,Math.max(0,e.seconds)):(e.seconds%t+t)%t}function ng(e,t,n,r){let i=Th.get(t),a=new Ce,o=new V;for(let t of e.clipLayers){let e=i.find(e=>e.name===t.clip),s=tg(t,e.duration);for(let i of e.tracks){let e=i.name.lastIndexOf(`.`),c=i.name.slice(0,e);if(!Object.hasOwn(t.mask,c))continue;let l=t.mask[c]*(t.weight??1);if(!l)continue;let u=n.get(c),d=i.name.slice(e+1);if(d===`quaternion`){let e=u.quaternion.clone();r.push(()=>u.quaternion.copy(e)),u.quaternion.slerp(a.fromArray(ih(i).evaluate(s)).normalize(),l).normalize()}else if(d===`position`||d===`scale`){let e=u[d],t=e.clone();r.push(()=>e.copy(t)),e.lerp(o.fromArray(ih(i).evaluate(s)),l)}}}}function rg(e,t){if(!(e instanceof Float32Array)||e.length!==t)throw RangeError(`Wrong sample buffer size`)}function ig(e,t,n,r){if(!(n instanceof Se))throw RangeError(`Expected a skinned mesh at `+t+` on `+e);let{bones:i,boneInverses:a}=n.skeleton,o=i.length,s=r??{asset:e,mesh:t,joints:Object.freeze(i.map(e=>e.name)),translations:new Float32Array(o*3),rotations:new Float32Array(o*4),scales:new Float32Array(o*3),worldMatrices:new Float32Array(o*16),worldRotations:new Float32Array(o*4),inverseBindMatrices:new Float32Array(o*16),palette:new Float32Array(o*16)};if(s.asset!==e||s.mesh!==t||s.joints.length!==o||i.some((e,t)=>e.name!==s.joints[t]))throw Error(`Stale pose sample binding on `+e);rg(s.translations,o*3),rg(s.rotations,o*4),rg(s.scales,o*3),rg(s.worldMatrices,o*16),rg(s.worldRotations,o*4),rg(s.inverseBindMatrices,o*16),rg(s.palette,o*16);let c=new Ce;n.skeleton.update(),s.palette.set(n.skeleton.boneMatrices.subarray(0,o*16));for(let e=0;e<o;e++){let t=i[e];t.position.toArray(s.translations,e*3),t.quaternion.toArray(s.rotations,e*4),t.scale.toArray(s.scales,e*3),t.matrixWorld.toArray(s.worldMatrices,e*16),c.copy(t.quaternion);for(let e=t.parent;e;e=e.parent)c.premultiply(e.quaternion);c.normalize().toArray(s.worldRotations,e*4),a[e].toArray(s.inverseBindMatrices,e*16)}return s}function ag(e,t,n,r){if(!n)throw RangeError(`Missing mesh `+t+` on `+e);let i=n.geometry.getAttribute(`position`).count,a=n.geometry.getIndex(),o=n.morphTargetDictionary??{},s=n.morphTargetInfluences??[],c=r??{...a?{indices:new Uint32Array(a.count)}:{},asset:e,mesh:t,positions:new Float32Array(i*3),normals:new Float32Array(i*3),morphs:Object.freeze({...o}),weights:new Float32Array(s.length)};if(c.asset!==e||c.mesh!==t||Object.keys(o).some(e=>o[e]!==c.morphs[e]))throw Error(`Stale geometry sample binding on `+e);if(c.indices){if(!a||a.count!==c.indices.length)throw Error(`Stale geometry topology on `+e);c.indices.set(a.array)}rg(c.positions,i*3),rg(c.normals,i*3),rg(c.weights,s.length),c.weights.set(s);let l=new V;for(let e=0;e<i;e++)n.getVertexPosition(e,l).applyMatrix4(n.matrixWorld).toArray(c.positions,e*3);let u=new gt;return u.setIndex(a),u.setAttribute(`position`,new q(c.positions,3)),u.setAttribute(`normal`,new q(c.normals,3)),u.computeVertexNormals(),c}function $(e,t){if(!e)throw Error(`Invalid or unsupported GLB `+t)}function og(e){return Number.isSafeInteger(e)&&e>=0}function sg(e,t,n){return $(Array.isArray(e)&&og(t)&&t<e.length,n+` index `+t),e[t]}function cg(e){let t=new DataView(e),n=e=>t.getUint32(e,!0);$(e.byteLength>=32&&n(0)===0x46546c67&&n(4)===2,`header`),$(n(8)===e.byteLength,`file size`);let r=28+n(12);$(r<=e.byteLength&&r%4==0&&n(16)===0x4e4f534a,`JSON chunk`),$(n(r-4)===5130562&&r+n(r-8)===e.byteLength&&e.byteLength%4==0,`binary chunk`);let i=JSON.parse(new TextDecoder(`utf-8`,{fatal:!0}).decode(new Uint8Array(e,20,r-28)));return $(i?.asset?.version===`2.0`,`asset version`),{doc:i,bin:r,data:t}}function lg(e,{metadata:t=!1}={}){let{doc:n,bin:r,data:i}=cg(e);$(!n.extensionsRequired?.length,`required extensions `+n.extensionsRequired),$(n.buffers?.length===1&&n.buffers[0].uri===void 0,`external buffer`);let a=n.buffers[0].byteLength;$(og(a)&&Math.ceil(a/4)*4===e.byteLength-r,`buffer size`);for(let e of n.bufferViews){let t=e.byteOffset??0;$(e.buffer===0&&og(t)&&og(e.byteLength)&&e.byteLength>0&&t+e.byteLength<=a,`buffer view bounds`)}let o=new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]]),s=new Map([[`SCALAR`,1],[`VEC2`,2],[`VEC3`,3],[`VEC4`,4],[`MAT4`,16]]),c=new Map,l=new Set;for(let e of n.meshes)for(let t of e.primitives){for(let e of Object.values(t.attributes))l.add(e);t.indices!==void 0&&l.add(t.indices);for(let e of t.targets??[])for(let[r,i]of Object.entries(e)){$([`POSITION`,`NORMAL`].includes(r),`morph attribute`);let e=sg(n.accessors,i,`morph target`),a=sg(n.accessors,t.attributes.POSITION,`morph base`).count;$(e.count===a&&e.type===`VEC3`&&e.componentType===5126,`morph layout`),c.set(i,a)}}for(let e of n.animations??[])for(let t of e.samplers)l.add(t.input),l.add(t.output);let u=0,d=n.accessors.map((e,t)=>{if(e.sparse){let{count:a,indices:s,values:d}=e.sparse;$(!l.has(t)&&c.has(t)&&e.bufferView===void 0&&!e.byteOffset&&og(a)&&a>0&&a<=e.count,`sparse morph layout`),u+=e.count*12,$(u<=536870912,`sparse expansion budget`);let f=(e,t,i)=>{let o=sg(n.bufferViews,e.bufferView,`sparse view`),s=e.byteOffset??0,c=r+(o.byteOffset??0)+s;return $(!o.byteStride&&og(s)&&c%i===0&&s+t*a<=o.byteLength,`sparse bounds`),c},p=o.get(s.componentType);$(p&&[5121,5123,5125].includes(s.componentType),`sparse indices`);let m=f(s,p,p),h=f(d,12,4),g=-1;for(let t=0;t<a;t++){let n=m+t*p,r=p===1?i.getUint8(n):p===2?i.getUint16(n,!0):i.getUint32(n,!0);$(r>g&&r<e.count,`sparse index order`),g=r;for(let e=0;e<3;e++)$(Number.isFinite(i.getFloat32(h+12*t+4*e,!0)),`sparse delta`)}return{...e,start:0,stride:12,width:4}}let a=sg(n.bufferViews,e.bufferView,`accessor buffer view`),d=o.get(e.componentType),f=s.get(e.type);$(d&&f&&!e.sparse&&og(e.count)&&e.count>0,`accessor layout`);let p=e.byteOffset??0,m=a.byteStride??d*f,h=r+(a.byteOffset??0)+p;if($(og(p)&&h%d===0&&og(m)&&m>=d*f&&m%d===0&&p+(e.count-1)*m+d*f<=a.byteLength,`accessor bounds`),c.has(t))for(let t=0;t<e.count;t++)for(let e=0;e<3;e++)$(Number.isFinite(i.getFloat32(h+m*t+4*e,!0)),`morph delta`);return{...e,start:h,stride:m,width:d}});for(let e of n.images??[])$(e.uri===void 0&&[`image/png`,`image/jpeg`].includes(e.mimeType),`external or unsupported image`),sg(n.bufferViews,e.bufferView,`image buffer view`);for(let e of n.textures??[])sg(n.images,e.source,`texture image`),e.sampler!==void 0&&sg(n.samplers,e.sampler,`texture sampler`);for(let e of n.materials??[]){let t=e.extensions;for(let r of[e,e.pbrMetallicRoughness??{},t?.KHR_materials_clearcoat??{},t?.KHR_materials_iridescence??{}])for(let[e,t]of Object.entries(r))e.endsWith(`Texture`)&&sg(n.textures,t?.index,e)}$(n.scenes.length===1,`multiple scenes`);let f=new Map;n.nodes.forEach((e,t)=>{for(let r of e.children??[])sg(n.nodes,r,`child`),$(!f.has(r),`multiple parents`),f.set(r,t)});let p=new Set,m=(e,t)=>{sg(n.nodes,e,`node`),$(t<256&&!p.has(e),`cyclic or deep hierarchy`),p.add(e);for(let r of n.nodes[e].children??[])m(r,t+1)};for(let e of sg(n.scenes,n.scene??0,`scene`).nodes)$(!f.has(e),`scene root`),m(e,0);$(p.size===n.nodes.length,`detached or cyclic hierarchy`);for(let e of n.skins??[]){$(e.joints.length&&new Set(e.joints).size===e.joints.length,`skin joints`);for(let t of e.joints)$(p.has(t),`skin joint node `+t);if(e.skeleton!==void 0&&$(p.has(e.skeleton),`skeleton root`),e.inverseBindMatrices!==void 0){let t=sg(d,e.inverseBindMatrices,`bind matrices`);$(t.type===`MAT4`&&t.componentType===5126&&t.count===e.joints.length,`bind matrices`)}}for(let e of n.nodes){let t=e.skin===void 0?void 0:sg(n.skins,e.skin,`skin`);if(e.mesh!==void 0)for(let r of sg(n.meshes,e.mesh,`mesh`).primitives){r.material!==void 0&&sg(n.materials,r.material,`material`),r.indices!==void 0&&sg(d,r.indices,`indices`);let e=sg(d,r.attributes.POSITION,`POSITION`).count;for(let[t,n]of Object.entries(r.attributes))$(sg(d,n,t).count===e,t+` count`);if(!t)continue;let a=sg(d,r.attributes.JOINTS_0,`JOINTS_0`),o=sg(d,r.attributes.WEIGHTS_0,`WEIGHTS_0`);$(o.type===`VEC4`&&a.type===`VEC4`&&!a.normalized&&[5121,5123].includes(a.componentType),`joint layout`);let s=o.componentType===5126;$(s?!o.normalized:o.normalized&&[5121,5123].includes(o.componentType),`weight layout`);for(let n=0;n<e;n++){let e=0;for(let r=0;r<4;r++){let c=a.start+n*a.stride+r*a.width;$((a.width===1?i.getUint8(c):i.getUint16(c,!0))<t.joints.length,`JOINTS_0 palette index`);let l=o.start+n*o.stride+r*o.width,u=s?i.getFloat32(l,!0):o.width===1?i.getUint8(l)/255:i.getUint16(l,!0)/65535;$(Number.isFinite(u)&&u>=0&&u<=1,`skin weight`),e+=u}$(Math.abs(e-1)<.01,`skin weight sum`)}}}for(let e of n.animations??[]){for(let t of e.samplers)sg(d,t.input,`animation input`),sg(d,t.output,`animation output`);for(let t of e.channels)sg(e.samplers,t.sampler,`animation sampler`),$(p.has(t.target.node),`animation target`)}let h=(n.animations??[]).map((e,t)=>e.name||`animation_`+t);$(new Set(h).size===h.length,`duplicate animation name`);let g=(n.skins??[]).map((e,t)=>{let r=e.joints.map(e=>n.nodes[e].name??null),i=e.extras?.avatarium;if(i!==void 0){let a=`skin `+t+` rig `;$(i&&typeof i.id==`string`&&i.id&&(typeof i.version==`string`?i.version:Number.isSafeInteger(i.version)),a+`identity`),$(Array.isArray(i.joints)&&i.joints.length>0&&i.joints.length<=r.length,a+`binding`);let o=new Set;for(let[t,s]of i.joints.entries()){let i=f.get(e.joints[t]);$(s&&typeof s.name==`string`&&s.name&&!o.has(s.name)&&s.name===r[t]&&(s.parent===null?i===void 0||!e.joints.includes(i):i!==void 0&&n.nodes[i].name===s.parent&&e.joints.includes(i)),a+`binding at `+t),o.add(s.name)}$(i.sockets&&typeof i.sockets==`object`&&!Array.isArray(i.sockets),a+`sockets`);for(let[e,t]of Object.entries(i.sockets))$(e&&typeof t==`string`&&r.includes(t),a+`socket `+e)}return{name:e.name,joints:r,rig:i}});if(!t)return{clips:h};let _=new Set;for(let e of n.meshes){let t=e.extras?.targetNames;if(t!==void 0){$(Array.isArray(t)&&t.every(e=>typeof e==`string`&&e)&&new Set(t).size===t.length&&e.primitives.every(e=>(e.targets?.length??0)===t.length),`morph names on `+e.name);for(let e of t)_.add(e)}}return{clips:h,metadata:{document:n,skins:g,morphs:[..._],json:{offset:20,length:r-28},binary:{offset:r,length:a}}}}var ug=`modulepreload`,dg=function(e,t){return new URL(e,t).href},fg={},pg={},mg=function(e){return e.pathname.endsWith(`.css`)},hg=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},gg=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=dg(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=mg(i);return hg(fg,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?pg[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ug,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete pg[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(pg[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};function _g(e,t=!1){let n=new Set,r=new Set,i=[],a=[],o=new Set;e.traverse(e=>{if(e instanceof rt&&a.push(e),e instanceof H){i.push(e);for(let t of Array.isArray(e.material)?e.material:[e.material])n.add(t)}}),t&&bg(i);for(let e of i)e instanceof Se&&o.add(e.skeleton);for(let e of n)for(let t of Object.values(e))t instanceof h&&r.add(t);return{meshes:i,bones:a,skins:o,materials:n,textures:r}}function vg(e,t){for(let n of e.scenes){let e=_g(n);for(let t of e.meshes)t.geometry.dispose();for(let t of e.materials)t.dispose();for(let t of e.skins)t.dispose();for(let n of e.textures)n.dispose(),t&&n.image?.close?.()}}function yg(e,t){return new Promise((n,r)=>{let i=()=>r(new DOMException(`Cancelled GLB decode`,`AbortError`));t.addEventListener(`abort`,i,{once:!0}),e().then(e=>{t.removeEventListener(`abort`,i),t.aborted?vg(e,!0):n(e)},e=>{t.removeEventListener(`abort`,i),r(e)})})}function bg(e){let t=new Map;for(let n of e){if(!(n instanceof Se))continue;let e=n.skeleton,r=t.get(e.boneInverses);r?r!==e&&r.bones.length===e.bones.length&&r.bones.every((t,n)=>t===e.bones[n])&&(n.skeleton=r):t.set(e.boneInverses,e)}}var xg=class extends j{previousView;pending;resolvePose(){this.pending&&=(this.pending.update(0),void 0)}updateMatrixWorld(e){let t=rd(this.parent);(!t||t!==this.previousView||this.pending)&&(this.previousView=t,this.resolvePose(),super.updateMatrixWorld(e))}};function Sg(e,t,n,i,a,o,s,c=!1){let l=e.clone(e.model.scene),u=new xg;u.add(l);let d=new G(l),f=new Map,p,{meshes:m,bones:h,skins:g}=_g(l,!0);if((c||a&&e.pool)&&td(u,h),i)for(let e of g)id(e,t);let _,v,y=new Map(h.map(e=>[e.name,e])),b=m.findIndex(e=>e instanceof Se),x=m.filter(e=>e.morphTargetInfluences&&e.morphTargetDictionary),S=[];for(let e of m)e instanceof Se&&(e.frustumCulled=!1);let C,w=(o||a&&!!e.pool)&&!e.animatedMaterial,T=Tu(m,n,e.pool,w);if(c&&!e.animatedMaterial)for(let e of m)vh(e);t.add(u);let E,D,O=[];function k(t){let n=f.get(t);return n||(n=d.clipAction(e.model.animations.find(e=>e.name===t)),f.set(t,n)),n.play(),n.paused=!0,n}function A(e){if(!(e.length===O.length&&e.every((e,t)=>e===O[t]))){d.stopAllAction(),O=[...e];for(let t of e)k(t)}}function j(e,t){let n=k(e.clip);n.time=tg(e,n.getClip().duration),n.setEffectiveWeight(t)}return{asset:e,morphs:x,readMorphs(){return structuredClone(p??[])},update(o,c,h=!1){u.userData.actorId=o.id,u.matrixAutoUpdate=!0,u.position.set(...o.position??Cg),u.rotation.set(...o.rotation??Cg),u.scale.setScalar(o.scale??1);let b=a&&o.motion&&!o.clipOrder&&!o.blend&&!o.motions&&!o.clipLayers&&!o.jointOffsets&&!o.morphs&&!o.morphOffsets&&!o.meshMorphs&&!o.inspectMorphs&&!o.localPose&&!o.colors&&!o.shader&&!o.portrait&&!C&&!o.showSkeleton&&!o.animatedBounds&&!E&&!o.attachedTo&&!e.animatedMaterial&&!h&&o.castShadow===void 0&&o.receiveShadow===void 0;if(b&&v===o.motion.clip&&!i){let e=f.get(v);e.time=tg(o.motion,e.getClip().duration),u.pending=d;return}if(u.resolvePose(),v=void 0,o.showSkeleton&&!D&&(D=new r(l),D.setColors(new Y(6422495),new Y(0xffc468)),D.frustumCulled=!1,D.renderOrder=100,t.add(D)),D&&(D.visible=!!o.showSkeleton),s&&o.castShadow===!1&&m[0].castShadow)for(let e of g)s.add(e);for(let e of m){e.castShadow=o.castShadow??!0,e.receiveShadow=o.receiveShadow??!0;let t=n&&El(e);t&&(t.receiveShadow=e.receiveShadow)}C?.reset(),T.update(o.colors,h),o.portrait?(C??=yu(m)).apply(o.portrait):C&&=(C.dispose(),void 0);for(let e=S.length-1;e>=0;e--)S[e]();S.length=0,o.clipOrder&&A(o.clipOrder);let x=i&&!o.clipOrder&&!o.blend&&!o.motions&&!o.clipLayers&&!o.jointOffsets&&!o.morphs&&!o.morphOffsets&&!o.meshMorphs&&!o.inspectMorphs&&!o.localPose?o.motion:void 0;if(!x||!_||x.clip!==_.clip||x.seconds!==_.seconds||x.loop!==_.loop){_=void 0;for(let e of f.values())e.setEffectiveWeight(0);if(o.motions)for(let e of o.motions)j(e,e.weight);else o.motion&&j(o.motion,1-(o.blend?.weight??0)),o.blend&&j(o.blend,o.blend.weight);d.update(0),x&&(_={clip:x.clip,seconds:x.seconds,loop:x.loop})}if(o.clipLayers?.length&&ng(o,e.info,y,S),p=ch(o,e.info,m,f,S),o.localPose){let{joints:e,translations:t,rotations:n}=o.localPose,r=new V,i=new Ce;e.forEach((e,a)=>{let o=y.get(e),s=o.position.clone(),c=o.quaternion.clone();S.push(()=>{o.position.copy(s),o.quaternion.copy(c)}),o.position.add(r.fromArray(t,a*3)),o.quaternion.multiply(i.fromArray(n,a*4)).normalize()})}for(let[e,t]of Object.entries(o.jointOffsets??{})){let n=y.get(e),r=n.quaternion.clone();S.push(()=>n.quaternion.copy(r)),n.rotateX(t[0]),n.rotateY(t[1]),n.rotateZ(t[2])}(o.animatedBounds||E)&&(E??=new Em(u)).update(o.shader?.offset?void 0:o.animatedBounds,c);for(let e of m)dm(t,e,o.shader);b&&(v=o.motion.clip)},joint(e){u.resolvePose();let t=y.get(e);if(!t)throw RangeError(`Missing attachment joint `+e);return t.updateWorldMatrix(!0,!1),t},follow(e){u.updateMatrix(),u.matrix.premultiply(e.matrixWorld),u.matrixAutoUpdate=!1},readPose(t=b,n){return u.updateMatrixWorld(!0),ig(e.info.id,t,m[t],n)},readGeometry(t,n){return u.updateMatrixWorld(!0),ag(e.info.id,t,m[t],n)},joints(){return u.updateMatrixWorld(!0),Object.fromEntries(h.map(e=>[e.name,new V().setFromMatrixPosition(e.matrixWorld).toArray()]))},dispose(e){D?.removeFromParent(),D?.dispose(),u.removeFromParent(),d.stopAllAction(),d.uncacheRoot(l);for(let e of m)dm(t,e);e?(C&&e.push(C.dispose),e.push(T.dispose)):(C?.dispose(),T.dispose());for(let e of g)s?.delete(e),e.dispose()}}}var Cg=[0,0,0],wg=class{scene;studio;shareMaterials;cachePoses;cachePasses;stablePreview;#e=new Map;#t=new Map;#n=new Map;shadowExits;#r;releaseRetired(){if(this.#r?.length){for(let e of this.#r)e();this.#r.length=0}}#i;#a;constructor(e,t,n=!1,r=!1,i=!1,a=!1,o=!1,s=!1){this.scene=e,this.studio=t,this.shareMaterials=n,this.cachePoses=r,this.cachePasses=o,this.stablePreview=s,a&&(this.#r=[],this.shadowExits=new Set),i?this.#a=new _f(e,n):a&&!t&&(this.#i=new Cl(e))}async load(e,t,n){if(!e||this.#t.has(e)||this.#e.has(e))throw new nl(e,`missing or duplicate ID`);let r=new AbortController;this.#t.set(e,r);let i=()=>r.abort(),a;n?.addEventListener(`abort`,i,{once:!0});try{n?.throwIfAborted();let i=t.slice(0);lg(i);let[{GLTFLoader:o},{clone:s}]=await Promise.all([gg(()=>import(`./GLTFLoader-CAXjqv0X.js`),__vite__mapDeps([0,1]),import.meta.url),gg(()=>import(`./SkeletonUtils-BnWMezLO.js`),__vite__mapDeps([2,1]),import.meta.url)]);r.signal.throwIfAborted();let c=new at,l=!1;if(c.onError=()=>{l=!0},a=await yg(()=>new o(c).parseAsync(i,``),r.signal),r.signal.throwIfAborted(),l)throw Error(`texture decode failed`);let u=_g(a.scene);if(!u.meshes.length)throw Error(`empty scene`);let d=new Set,f=wh(a,u.meshes),p=a.animations.map((e,t)=>{if(!e.name||d.has(e.name)||!Number.isFinite(e.duration)||e.duration<=0||!e.validate())throw Error(`invalid animation `+e.name);return d.add(e.name),Object.freeze({name:e.name,duration:e.duration,morphBindings:f(e,t)})}),m=Object.freeze({id:e,clips:Object.freeze(p),textures:u.textures.size,morphs:Object.freeze([...new Set(u.meshes.flatMap(e=>Object.keys(e.morphTargetDictionary??{})))]),meshes:Object.freeze(u.meshes.map(e=>Object.freeze({name:e.name,skinned:e instanceof Se,vertices:e.geometry.getAttribute(`position`).count,triangles:Math.floor((e.geometry.index?.count??e.geometry.getAttribute(`position`).count)/3),morphs:Object.freeze(Object.keys(e.morphTargetDictionary??{}).sort((t,n)=>e.morphTargetDictionary[t]-e.morphTargetDictionary[n]))}))),joints:Object.freeze(u.bones.map(e=>e.name)),materials:Object.freeze(Array.from(u.materials,e=>e.name))}),h=a.animations.some(e=>e.tracks.some(e=>e.name.includes(`.material`))),g=this.shareMaterials&&!h?new Map:void 0;return Eh(m,a.animations,u.bones),this.#e.set(e,{model:a,info:m,clone:s,pool:g,animatedMaterial:h}),m}catch(t){throw a&&vg(a,!0),r.signal.aborted||n?.aborted?new DOMException(`Cancelled GLB `+e,`AbortError`):new nl(e,t instanceof Error?t.message:`decode failed`,t)}finally{n?.removeEventListener(`abort`,i),this.#t.get(e)===r&&this.#t.delete(e)}}unload(e){this.releaseRetired(),this.#i?.dispose(),this.#a?.dispose(),this.#t.get(e)?.abort(),this.#t.delete(e);let t=this.#e.get(e);if(t){for(let[e,n]of this.#n)n.asset===t&&(n.dispose(),this.#n.delete(e));wu(t.pool),vg(t.model,!0),eg(t.info),this.#e.delete(e)}}sync(e,t,n){this.releaseRetired();let r=new Map;for(let t of e){let e=this.#e.get(t.asset);if(!e)throw new nl(t.asset,`not loaded`);if(!t.id||r.has(t.id))throw RangeError(`Duplicate or empty actor ID`);r.set(t.id,t),_h(t,e.info)}for(let t of e){if(!t.attachedTo)continue;let e=r.get(t.attachedTo.actor),n=t.attachedTo.joint;if(!e||e.attachedTo||!this.#e.get(e.asset).info.joints.includes(n))throw new nl(t.asset,`missing or cyclic joint attachment `+n);if(this.#e.get(t.asset).info.joints.length)throw new nl(t.asset,`joint attachments require a rigid prop`)}for(let[t,n]of this.#n)r.has(t)||(n.dispose(e.length?this.#r:void 0),this.#n.delete(t));for(let r of e){let e=this.#e.get(r.asset),i=this.#n.get(r.id);if(i?.asset!==e){let t=Sg(e,this.scene,this.studio,this.cachePoses,!!this.#a,this.cachePasses,this.shadowExits,this.stablePreview);i?.dispose(this.#r),this.#n.set(r.id,t),i=t}i.update(r,t,n?.has(r.id))}if(this.#i){let t=!n&&e.length<=4&&!e.some(e=>e.shader||e.portrait);this.#i.sync(t?e.flatMap(e=>this.current(e.id).morphs.filter(e=>e instanceof Se)):[])}this.#a?.sync(n?[]:e.filter(e=>!this.#e.get(e.asset).animatedMaterial));for(let{id:t,attachedTo:n}of e)n&&this.current(t).follow(this.current(n.actor).joint(n.joint))}current(e){let t=this.#n.get(e);if(!t)throw RangeError(`Unknown actor `+e);return t}reset(e){this.releaseRetired(),this.#i?.dispose(),this.#a?.dispose();for(let e of this.#t.values())e.abort();this.#t.clear();for(let e of this.#n.values())e.dispose();this.#n.clear();for(let t of this.#e.values())wu(t.pool),e&&eg(t.info),vg(t.model,e);e&&this.#e.clear()}},Tg=class extends Error{code;constructor(e,t){super(`Maverick 3D: `+e,t),this.code=e,this.name=`ViewportError`}},Eg=new WeakSet;function e_(e,t,n){if(Eg.has(e))throw new Tg(`surface-busy`);let r;try{let n=e.getContext(`webgl2`,{antialias:!0,alpha:!0,preserveDrawingBuffer:t});if(!n||n.isContextLost())throw Error(`A working WebGL2 surface is required`);n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r=new tc({canvas:e,context:n,antialias:!0})}catch(e){throw new Tg(`webgl2-unavailable`,{cause:e})}Eg.add(e);let i=e.width,a=e.height,o=!1,s=!1;function c(){if(o)throw new Tg(`disposed`)}function l(e){e.preventDefault(),s=!0,n()}function u(){!(s=r.getContext().isContextLost())&&i&&a&&r.setSize(i,a,!1)}return e.addEventListener(`webglcontextlost`,l),e.addEventListener(`webglcontextrestored`,u),{renderer:r,status:function(){return o?`disposed`:s?`lost`:i&&a?`ready`:`suspended`},ensureLive:c,get aspect(){return i/a},get lost(){return s},get disposed(){return o},resize(e,t,n=1){if(c(),![e,t,n].every(Number.isFinite)||e<0||t<0||n<=0)throw RangeError(`Invalid size`);let o=Math.floor(e*n),l=Math.floor(t*n);if(o>r.capabilities.maxTextureSize||l>r.capabilities.maxTextureSize)throw RangeError(`Size exceeds texture limit`);if(i!==o||a!==l)return i=o,a=l,!s&&o&&l&&r.setSize(o,l,!1),!0},dispose(t){if(!o){o=!0,e.removeEventListener(`webglcontextlost`,l),e.removeEventListener(`webglcontextrestored`,u);try{n(),t?.()}finally{r.dispose(),Eg.delete(e)}}}}}var t_=new WeakMap,n_=class{axis;stops=[];constructor(e){if(this.axis=e,!e.every(Number.isFinite))throw RangeError(`Invalid gradient coordinates`);if(e.length===6&&(e[0]!==e[3]||e[1]!==e[4]||e[2]<0||e[5]<0))throw RangeError(`Radial gradients need concentric circles and nonnegative radii`)}addColorStop(e,t){if(!(e>=0&&e<=1))throw RangeError(`Gradient stops must be in [0,1]`);this.stops.push([e,t])}},r_=[1,0,0,1,0,0];function i_([e,t,n,r,i,a]){let o=e*r-t*n;if(o)return[r/o,-t/o,-n/o,e/o,(n*a-r*i)/o,(t*i-e*a)/o]}function a_(e){if(e===`none`)return;let t=0,n=1;if(e.replace(/(grayscale|brightness)\(\s*(\d*\.?\d+)\s*(%?)\s*\)/g,(e,r,i,a)=>{let o=Number(i)/(a?100:1);return r===`grayscale`?t=Math.min(1,o):n=o,``}).trim())throw RangeError(`Expected grayscale or brightness`);return[t,n]}var o_=class{fillStyle=`#000`;strokeStyle=`#000`;lineWidth=1;lineJoin=`miter`;lineCap=`butt`;globalAlpha=1;globalCompositeOperation=`source-over`;imageSmoothingEnabled=!0;imageTint=`#fff`;imageSmoothingQuality=`low`;font=`10px sans-serif`;textAlign=`start`;textBaseline=`alphabetic`;direction=`inherit`;shadowBlur=0;shadowOffsetX=0;shadowOffsetY=0;shadowColor=`transparent`;masks;matrix=r_;bounds;polygon;dash=[];adjust;filterText=`none`;lineDashOffset=0},s_=class extends o_{#e=[];#t=Object.keys(new o_);save(){let e=new o_;for(let t of this.#t)Reflect.set(e,t,Reflect.get(this,t));this.#e.push(e)}restore(){let e=this.#e.pop();e&&Object.assign(this,e)}resetState(){this.#e.length=0,Object.assign(this,new o_)}set filter(e){this.adjust=a_(e),this.filterText=e}get filter(){return this.filterText}createLinearGradient(e,t,n,r){return new n_([e,t,n,r])}createRadialGradient(e,t,n,r,i,a){return new n_([e,t,n,r,i,a])}getLineDash(){return this.dash.slice()}setLineDash(e){if(e.some(e=>e<0||!Number.isFinite(e)))throw RangeError(`Invalid dash lengths`);this.dash=e.length%2?[...e,...e]:e.slice()}resetTransform(){this.matrix=r_}getTransform(){let[e,t,n,r,i,a]=this.matrix;return{a:e,b:t,c:n,d:r,e:i,f:a}}setTransform(...e){e.every(Number.isFinite)&&(this.matrix=e)}transform(e,t,n,r,i,a){let[o,s,c,l,u,d]=this.matrix;this.setTransform(o*e+c*t,s*e+l*t,o*n+c*r,s*n+l*r,o*i+c*a+u,s*i+l*a+d)}rotate(e){let t=Math.cos(e),n=Math.sin(e);this.transform(t,n,-n,t,0,0)}scale(e,t){this.transform(e,0,0,t,0,0)}translate(e,t){this.transform(1,0,0,1,e,t)}get affine(){return this.matrix===r_?void 0:this.matrix}};function c_(e,t,n,r){return[n<0?e+n:e,r<0?t+r:t,Math.abs(n),Math.abs(r)]}function l_(e,[t,n,r,i,a,o]){let s=[];for(let c=0;c<e.length;c+=2){let l=e[c],u=e[c+1];s.push(t*l+r*u+a,n*l+i*u+o)}return s.length===6&&s.push(s[4],s[5]),s}function u_(e){if(e.length!==18||e[0]!==e[16]||e[1]!==e[17])return;let[t,n,r,,i,a,,o,,s,,,c]=e,l=t-c;if(!(l<=0||r<t||o<a)&&[c+l,n,i-l,n,i,n+l,i,s-l,i-l,s,c+l,s,c,s-l,c,n+l].every((t,n)=>Math.abs(t-e[n])<1e-6))return[[c,n,i-c,s-n],l]}var d_=class extends s_{#e;#t;#n;#r=0;#i=[];#a=[];beginPath(){this.#e=this.#t=this.#n=void 0,this.#r=0,this.#i.length=0,this.#a=[]}closePath(){let e=this.#a;e.length>2&&(e[0]!==e.at(-2)||e[1]!==e.at(-1))&&e.push(e[0],e[1])}rect(e,t,n,r){this.#e=c_(e,t,n,r)}roundRect(e,t,n,r,i){this.rect(e,t,n,r),this.#r=Math.max(0,Math.min(i,Math.abs(n)/2,Math.abs(r)/2))}moveTo(e,t){this.#n=void 0,this.#a=[e,t],this.#i.push(this.#a)}lineTo(e,t){this.#n=void 0,this.#a.length?this.#a.push(e,t):this.moveTo(e,t)}quadraticCurveTo(e,t,n,r){this.#a.length||this.moveTo(e,t);let i=this.#a.at(-2),a=this.#a.at(-1),[o,s,c,l]=this.matrix,u=i-2*e+n,d=a-2*t+r,f=Math.max(1,Math.min(2048,Math.ceil(Math.sqrt(Math.hypot(o*u+c*d,s*u+l*d)))));for(let o=1;o<=f;o++){let s=o/f,c=1-s;this.lineTo(i*c*c+2*e*c*s+n*s*s,a*c*c+2*t*c*s+r*s*s)}}arc(e,t,n,r,i,a=!1){if(n<0)throw RangeError(`Negative radius`);!this.#a.length&&Math.abs(i-r)>=2*Math.PI?this.#t=[e,t,n,a]:this.ellipse(e,t,n,n,0,r,i,a)}ellipse(e,t,n,r,i,a,o,s=!1){if(n<0||r<0)throw RangeError(`Negative radius`);let c=2*Math.PI,l=(s?-1:1)*(o-a),u=Math.abs(l)>=c&&!this.#i.length,d=(s?-1:1)*(Math.abs(l)>=c?c:(l+c)%c),[f,p,m,h]=this.matrix,g=Math.max(n,r)*Math.hypot(f,p,m,h),_=Math.min(2048,Math.max(2,Math.ceil(Math.abs(d)*Math.sqrt(g)))),v=Math.cos(i),y=Math.sin(i);for(let i=0;i<=_;i++){let o=a+d*i/_,s=n*Math.cos(o),c=r*Math.sin(o);this.lineTo(e+s*v-c*y,t+s*y+c*v)}u&&(this.#n=[e,t,n,r,i])}withPolygon(){let e=this.polygon,t=Math.min(e[0],e[2],e[4],e[6]),n=Math.min(e[1],e[3],e[5],e[7]),r=Math.max(e[0],e[2],e[4],e[6])-t,i=Math.max(e[1],e[3],e[5],e[7])-n;return[...this.masks??[],{x:t,y:n,width:r,height:i,polygon:e}]}clip(){if(this.#n){let[e,t,n,r,i]=this.#n,a=this.matrix;this.translate(e,t),this.rotate(i);let o=i_(this.matrix);if(this.matrix=a,!n||!r||!o){this.bounds=[0,0,0,0];return}this.masks=[...this.masks??[],{x:-n,y:-r,width:2*n,height:2*r,inverse:o,shape:`ellipse`}];return}let e=this.#e;if(e||this.#t){let[t,n,r]=this.#t??[0,0,0],[i,a,o,s]=e??[t-r,n-r,2*r,2*r],c=i_(this.matrix);if(!o||!s||!c){this.bounds=[0,0,0,0];return}this.masks=[...this.masks??[],{x:i,y:a,width:o,height:s,inverse:c,radius:this.#r,shape:e?`rectangle`:`ellipse`}],e&&this.#t?.[3]&&r&&(this.masks=[...this.masks,{x:t-r,y:n-r,width:r*2,height:r*2,inverse:c,shape:`ellipse`,inverted:!0}]);return}let t=this.#a.slice();if(t.length>=8&&t[0]===t.at(-2)&&t[1]===t.at(-1)&&(t.length-=2),t.length!==6&&t.length!==8)throw RangeError(`Clip with a triangle, convex quad, box, ellipse or image mask`);if(!i_(this.matrix)){this.bounds=[0,0,0,0];return}let n=0;for(let e=0;e<t.length;e+=2){let r=(e+2)%t.length,i=(e+4)%t.length,a=Math.sign((t[r]-t[e])*(t[i+1]-t[e+1])-(t[r+1]-t[e+1])*(t[i]-t[e]));if(n*a<0)throw RangeError(`Clip requires a convex polygon`);n||=a}n?(this.polygon&&(this.masks=this.withPolygon()),this.polygon=l_(t,this.matrix)):this.bounds=[0,0,0,0]}fillRect(e,t,n,r){n>0&&r>0?this.emit(this.command(e,t,n,r),this.fillStyle):n&&r&&this.emit(this.command(...c_(e,t,n,r)),this.fillStyle)}strokeRect(e,t,n,r){this.box(c_(e,t,n,r),0,!0)}box([e,t,n,r],i,a){if(a&&this.dash.some(e=>e>0)){let a=[e+i,t],o=Math.max(1,Math.ceil(Math.PI/2*Math.sqrt(i)));for(let[s,c,l]of[[e+n-i,t+i,-1],[e+n-i,t+r-i,0],[e+i,t+r-i,1],[e+i,t+i,2]])for(let e=0;e<=o;e++){let t=(l+e/o)*Math.PI/2;a.push(s+i*Math.cos(t),c+i*Math.sin(t))}this.polyline(a);return}let o=a?this.lineWidth:0,s=o/2,c=this.command(e-s,t-s,n+o,r+o),l=i<0?i-(2-Math.SQRT2)*s:i?i+s:0;c.box=[e+n/2,t+r/2,n/2+s,r/2+s,l,o],this.emit(c,a?this.strokeStyle:this.fillStyle)}disk(e,t,n,r,i){let a=r?this.lineWidth:0,o=n+a/2,s=this.command(e-o,t-o,o*2,o*2);s.circle=[e,t,o,a],this.emit(s,i)}polyline(e){let t=this.dash,n=t.reduce((e,t)=>e+t,0),r=this.matrix,i=this.lineWidth/2,a=this.lineDashOffset;for(let o=2;o<e.length;o+=2){let s=e[o-2],c=e[o-1],l=e[o]-s,u=e[o+1]-c,d=Math.hypot(l,u);if(d)try{if(this.transform(l/d,u/d,-u/d,l/d,s,c),n){if(d/n*t.length>65536)throw RangeError(`Too many line segments`);let e=-((a%n+n)%n);for(let n=0;e<d;n++){let r=e+t[n%t.length];!(n%2)&&r>0&&this.emit(this.command(Math.max(0,e),-i,Math.min(d,r)-Math.max(0,e),this.lineWidth),this.strokeStyle),e=r}a+=d}else{let e=this.lineCap===`butt`?0:i,t=this.command(-e,-i,d+2*e,this.lineWidth);this.lineCap===`round`&&(t.box=[d/2,0,d/2+i,i,i,0]),this.emit(t,this.strokeStyle),o>2&&this.lineJoin===`round`&&this.disk(0,0,i,!1,this.strokeStyle)}}finally{this.matrix=r}}}triangle(e){let t=Math.min(e[0],e[2],e[4]),n=Math.min(e[1],e[3],e[5]),r=this.command(t,n,Math.max(e[0],e[2],e[4])-t,Math.max(e[1],e[3],e[5])-n);r.polygon=l_(e,this.matrix),this.emit(r,this.fillStyle)}paint(e){if(this.#t){let[t,n,r,i]=this.#t;if(i&&this.#e){let e=this.command(...this.#e);r&&(e.circle=[t,n,-r,0]),this.emit(e,this.fillStyle)}else this.disk(t,n,r,e,e?this.strokeStyle:this.fillStyle)}else this.#e&&this.box(this.#e,this.#r,e);for(let t of this.#i){let n=u_(t);if(n&&!this.dash.length){this.box(n[0],-n[1],e);continue}if(e){this.polyline(t);continue}if(t.length===6){this.triangle(t);continue}if(t.length<6)continue;let r=[];for(let e=0;e<t.length;e+=2)r.push(new b(t[e],t[e+1]));for(let[e,n,i]of u.triangulateShape(r,[]))this.triangle([t[2*e],t[2*e+1],t[2*n],t[2*n+1],t[2*i],t[2*i+1]])}}fill(){this.paint(!1)}stroke(){this.paint(!0)}},f_=e=>Math.min(1,Math.max(0,e)),p_=e=>Math.round(f_(e)*255),m_=(e,t=1)=>e.endsWith(`%`)?Number(e.slice(0,-1))/100:Number(e)/t;function h_(e){let t=e.trim().toLowerCase();if(t===`transparent`)return 0;if(Object.hasOwn(Y.NAMES,t))return Y.NAMES[t]*256+255;if(/^#([a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})$/.test(t)){let e=t.length<=5?t.slice(1).replace(/./g,`$&$&`):t.slice(1);return parseInt(e.length===6?e+`ff`:e,16)}let n=/^(rgb|hsl)a?\((.+)\)$/.exec(t);if(n){let e=n[2].trim().split(/\s*[,/]\s*|\s+/);if((e.length===3||e.length===4)&&e.every(e=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?%?$/.test(e))){let[t,r,i,a=`1`]=e,o=n[1]===`hsl`?new Y().setHSL(t/360,m_(r),m_(i),s).getHex():p_(m_(t,255))*65536+p_(m_(r,255))*256+p_(m_(i,255));if(Number.isFinite(o))return o*256+p_(m_(a))}}throw RangeError(`Unsupported strict GPU color `+e)}function g_(e){let t=e.stops.map(([e,t])=>{let n=h_(t);return{at:e,bytes:[n>>>24,n>>>16&255,n>>>8&255,n&255]}}).sort((e,t)=>e.at-t.at),n=new Uint8ClampedArray(4096);for(let e=0,r=0;t.length&&e<1024;e++){let i=e/1023;for(;r+1<t.length&&t[r+1].at<=i;)r++;let a=t[r],o=t[r+1]??a,s=o.at===a.at?0:f_((i-a.at)/(o.at-a.at));for(let t=0;t<4;t++)n[4*e+t]=a.bytes[t]+(o.bytes[t]-a.bytes[t])*s}return n}var __=class{make;strict;#e=new Map;#t=new Set;#n=new Map;#r;constructor(e,t){if(this.make=e,this.strict=t,t)return;let n=e();n.width=n.height=1;let r=n.getContext(`2d`,{willReadFrequently:!0});if(!r)throw Error(`Unable to measure text`);this.#r=r}sweep(){for(let e of this.#e.keys())this.#t.has(e)||this.#e.delete(e);this.#t.clear()}reset(){this.#e.clear(),this.#n.clear(),this.#t.clear()}color(e){let t=this.#n.get(e);if(t!==void 0)return t;let n=this.#r?this.sample(this.#r,e):h_(e);return this.#n.size>=512&&this.#n.clear(),this.#n.set(e,n),n}sample(e,t){e.globalCompositeOperation=`copy`,e.fillStyle=`#000`,e.fillStyle=t,e.fillRect(0,0,1,1);let[n,r,i,a]=e.getImageData(0,0,1,1).data;return(n*65536+r*256+i)*256+a}ramp(e){let t=JSON.stringify([`ramp`,e.stops]);this.#t.add(t);let n=this.#e.get(t);if(n)return n.image;if(this.strict){let n=new ImageData(g_(e),1024);return this.#e.set(t,{image:n,left:0,top:0}),n}let r=this.make();r.width=1024,r.height=1;let i=r.getContext(`2d`),a=i.createLinearGradient(.5,0,r.width-.5,0);for(let[t,n]of e.stops)a.addColorStop(t,n);return i.fillStyle=a,i.fillRect(0,0,r.width,1),this.#e.set(t,{image:r,left:0,top:0}),r}font(e,t){t.font=e.font,t.textAlign=e.textAlign,t.textBaseline=e.textBaseline,t.direction=e.direction}measure(e,t){return this.#r?(this.font(e,this.#r),this.#r.measureText(t)):cl(this.strict,e,t)}paint(e,t,n,r){if(typeof t==`string`)return t;let i=t.axis,a=i.length===4?e.createLinearGradient(i[0]+n,i[1]+r,i[2]+n,i[3]+r):e.createRadialGradient(i[0]+n,i[1]+r,i[2],i[3]+n,i[4]+r,i[5]);for(let[e,n]of t.stops)a.addColorStop(e,n);return a}label(e,t,n,r,i,a,o){if(this.strict)throw Error(`Use atlas glyphs in strict GPU mode`);let s=i?e.strokeStyle:e.fillStyle,{font:c,direction:l,textAlign:u,textBaseline:d,lineWidth:f,lineJoin:p}=e,m=JSON.stringify([`label`,t,c,l,u,d,s,typeof s==`string`?null:[n,r],i,f,p,o,a]);this.#t.add(m);let h=this.#e.get(m);if(h)return h;let g=this.measure(e,t),_=Math.ceil(f+2),v=Math.ceil(g.actualBoundingBoxLeft)+_,y=Math.ceil(g.actualBoundingBoxAscent)+_,b=this.make();b.width=Math.ceil(Math.max(1,v+g.actualBoundingBoxRight+_)*a),b.height=Math.ceil(Math.max(1,y+g.actualBoundingBoxDescent+_)*a);let x=b.getContext(`2d`);x.scale(a,a),this.font(e,x),x.lineJoin=p,x.lineWidth=f,x.fillStyle=x.strokeStyle=this.paint(x,s,v-n,y-r),i?x.strokeText(t,v,y,o):x.fillText(t,v,y,o);let S={image:b,left:v,top:y};return this.#e.set(m,S),S}},v_=new WeakSet,y_=class e extends d_{assets;reset;capture;view;direct;#e=[];#t=0;#n;#r;#i=!1;constructor(e,t,n,r,i){super(),this.assets=e,this.reset=t,this.capture=n,this.view=r,this.direct=i}drawShaderGroup(e,t){if(!this.direct)throw Error(`Direct shaders require the visible surface`);this.direct(e,t)}paintLayer(t,n,r,i){let a=mc(t,this.view&&ip.get(this.view)),o=r??a.width,s=i??a.height;if(![o,s].every(e=>Number.isFinite(e)&&e>0&&e<=a.renderer.capabilities.maxTextureSize))throw RangeError(`Invalid logical layer dimensions`);if(v_.has(t))throw Error(`Cannot recursively paint the same screen image`);if(this.#i)throw Error(`Use the supplied brush for nested layers`);let c=this.#r??=new e(this.assets,()=>this.#r.release(),()=>{throw Error(`Snapshots require the visible surface`)},this.view);c.width=o,c.height=s,c.dpr=Math.max(a.width/o,a.height/s),v_.add(t),this.#i=!0;try{let e=n(c);if(e&&typeof e==`object`&&`then`in e)throw Error(`Layer drawing must be synchronous`);return t.render({width:o,height:s,items:c.items})}finally{v_.delete(t),this.#i=!1,c.release(),c.resetState(),c.beginPath()}}snapshot(e={}){return this.capture(e)}refreshSnapshot(e){return this.capture(e)}width=1;height=1;dpr=1;items=[];command(e,t,n,r){let i=this.#e,a=i[this.#t];if(a)a.x=e,a.y=t,a.width=n,a.height=r;else{if(a={x:e,y:t,width:n,height:r},this.#t>=4096)return a;i.push(a)}return this.#t++,a}release(){for(let e=0;e<this.#t;e++){let t=this.#e[e];t.smoothing=t.dynamic=t.blur=t.mipmaps=void 0,t.image=t.clip=t.polygon=t.crop=t.circle=t.transform=void 0,t.masks=t.box=t.gradient=t.adjust=void 0}this.#t=0,this.#n=void 0,this.items.length=0}discard(){this.resetState(),this.beginPath(),this.assets.reset()}clear(){this.reset(),this.resetTransform()}invalidateImage(e){(this.#n??=new WeakSet).add(e)}emit(e,t){if(!e.width||!e.height||this.globalAlpha<=0)return;let[n,r,i,a,o,s]=this.matrix,c=this.shadowColor===`transparent`?0:this.assets.color(this.shadowColor);if(!c&&n>0&&r===0&&i===0&&a>0&&(n*e.x+o>=this.width||a*e.y+s>=this.height||n*(e.x+e.width)+o<=0||a*(e.y+e.height)+s<=0))return;if(t!==void 0&&typeof t!=`string`){let n=t.axis;if(!t.stops.length||(n.length===4?n[0]===n[2]&&n[1]===n[3]:n[2]===n[5]))return;e.image=this.assets.ramp(t),e.smoothing=!0,e.gradient=n}let l=typeof t==`string`?this.assets.color(t):0xffffffff,u=this.globalCompositeOperation;if(e.clip=this.bounds,e.masks=e.polygon&&this.polygon?this.withPolygon():this.masks,e.polygon??=this.polygon,e.transform=this.affine,e.adjust=this.adjust,e.color=l>>>8,e.blend=u===`lighter`?`additive`:u===`multiply`?`multiply`:`normal`,e.opacity=Math.min(1,this.globalAlpha)*(l&255)/255,c&255){let{x:t,y:l,width:u,height:d}=e,f=Math.max(0,this.shadowBlur),p=2*f,m=this.command(t-p,l-p,u+p*2,d+p*2);m.color=c>>>8,m.opacity=e.opacity*(c&255)/255,m.blend=e.blend,m.masks=e.masks,m.clip=e.clip,m.transform=[n,r,i,a,o+this.shadowOffsetX,s+this.shadowOffsetY],m.blur=f,m.box=e.box??[t+u/2,l+d/2,u/2,d/2,e.circle?.[2]??0,e.circle?.[3]??0],e.image&&!e.gradient&&(m.image=e.image,m.dynamic=e.dynamic,m.crop=e.crop,m.smoothing=e.smoothing,m.mipmaps=e.mipmaps),this.items.push(m)}this.items.push(e)}drawImage(e,t,n,r=wc(e),i=Tc(e),a,o,s,c){let l=this.command(a??t,o??n,s??r,c??i);a!==void 0&&(l.crop=[t,n,r,i]),l.image=e,l.dynamic=this.#n?.has(e),l.smoothing=this.imageSmoothingEnabled,l.mipmaps=a===void 0&&this.imageSmoothingEnabled&&this.imageSmoothingQuality===`high`,this.emit(l,this.imageTint===`#fff`?void 0:this.imageTint)}measureText(e){return this.assets.measure(this,e)}label(e,t,n,r,i){if(!e)return;if(this.assets.strict){let a=r?this.strokeStyle:this.fillStyle;if(typeof a!=`string`)throw Error(`Atlas text requires a solid color`);cl(this.assets.strict,this,e,r?this.lineWidth:0,t,n,i,(e,t,n,r,i,o)=>{let s=this.command(n,r,i,o);s.image=e,s.crop=t,s.smoothing=this.imageSmoothingEnabled,this.emit(s,a)});return}let{image:a,left:o,top:s}=this.assets.label(this,e,t,n,r,this.dpr,i),c=this.command(t-o,n-s,a.width/this.dpr,a.height/this.dpr);c.image=a,this.emit(c)}fillText(e,t,n,r){this.label(e,t,n,!1,r)}strokeText(e,t,n,r){this.label(e,t,n,!0,r)}};function b_(e,t){let n=new __(()=>e.ownerDocument.createElement(`canvas`),t?.strictGPU?t:void 0),r=x_(e,{...t,retain2D:!0}),i=t?.strictGPU?void 0:e.ownerDocument.fonts,a=()=>n.reset();i?.addEventListener(`loadingdone`,a);let o=[],s,c=!1;function l(){s=void 0,o.length&&(d.items=o[0].items),d.release(),o.length=0}let u=!1,d=new y_(n,()=>{l(),c=!0},function(e){let t=ip.get(r);if(!t||r.status!==`ready`)throw Error(`Snapshot needs a live viewport`);return f(),dc(t,e)},r,function(e,t){let n=ip.get(r),i=cc.get(e);if(!n||r.status!==`ready`||!i)throw Error(`Direct draws require a live composite shader`);f();function a(){return i(n,t),np(n,r.status,!0)}let o=t_.get(r);o?o(a,t.length):a()});function f(){rp.get(r).passes.split(),u=!0;try{h.flush({vignette:0,glow:0,tint:`#fff`})}finally{u=!1}}function p(e){o.push({width:d.width,height:d.height,items:d.items,effects:e}),d.items=[]}let m=e=>n.color(e)>>>8,h={draw:d,view:r,discard(){rp.get(r)?.passes.finishSplit(),l(),c=!1,d.discard()},draw3D(e){l(),s=e,c=!0},resize(e,t,n){r.resize(e,t,n),d.width=e,d.height=t,d.dpr=n},lighting(e,t,n,r){p({ambient:m(e),darkness:t,lights:n.map(e=>({...e,color:m(e.color)})),shadows:r})},flush({vignette:e,glow:t,tint:i}){if(!s&&!c&&!o.length&&!d.items.length){u||(rp.get(r)?.passes.finishSplit(),n.sweep());return}let a=m(i);p(e||t||a!==0xffffff?{vignette:e,glow:t,tint:a}:void 0);function f(){if(s)return r.render({...s,background:s.background??1382950,overlays:[...s.overlays??[],...o]},{clear:c});if(!c&&r.status===`ready`){let e=ip.get(r);return rp.get(r).passes.overlay(o),np(e,r.status,!0)}return r.render({nodes:[],overlays:o,camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}},{clear:c})}try{let e=t_.get(r);return e?e(f,o.reduce((e,t)=>e+t.items.length,0)):f()}finally{c=!1,l(),u||(rp.get(r)?.passes.finishSplit(),n.sweep())}},dispose(){i?.removeEventListener(`loadingdone`,a),l(),d.discard(),r.dispose()}};return h}function x_(e,t={}){return S_(e,t,e_)}function S_(e,{studio:t=!1,authoredCel:n=!1,retain2D:r=!1,strictGPU:i,glyphs:a,shareActorMaterials:o=!1,cacheActorPoses:s=!1,batchActorSkins:l=!1,cacheMaterialVariants:u=!1,prepareCharacterPasses:d=!1,stableStudioPreview:f=!1},p,m){let h=p(e,r,function(){{let e=g;for(let t of uc.get(e)??[])t.dispose();uc.delete(e)}for(let e of oe)e.dispose();O?.dispose(),b?.reset(),w=T=void 0,ae++,ip.get(me)?.releaseBank?.(h.disposed),N.shadow.dispose(),N.shadow.map=null,S.dispose(),x.dispose();for(let e of A)e.dispose();A.length=0,k.reset(h.disposed);for(let e of B.values())ie(e);B.clear(),L?.dispose(),R?.dispose(),L=R=void 0}),{renderer:g,status:_,ensureLive:v}=h;i&&al.set(g,{glyphs:a}),o&&g.setOpaqueSort(Cu),m||(g.shadowMap.type=2);let y=new ne;if(!m){let e=!1;y.onBeforeRender=()=>{let t=g.shadowMap.enabled,n=k.shadowExits;if(e&&!t&&y.traverseVisible(e=>{let t=e.skeleton;t&&n.add(t)}),n.size){if(e)for(let e of n)e.update();n.clear()}e=t}}let b=d&&!m?hl(g,y):void 0,x=new cp(g),S=new bm,C=!m&&u?new xm:void 0,w,T,E=!1,O=f&&t&&!m&&!r&&!o&&!l?Sh(g):void 0,k=new wg(y,t,o,s,l,!m,!!b,!!O),A=[],M=new Y;y.background=r?null:M,r&&g.setClearColor(0,0);let N=new xt;m&&(N.shadow.camera.coordinateSystem=mt,N.shadow.camera.updateProjectionMatrix()),N.shadow.mapSize.set(1024,1024),N.shadow.normalBias=.015,t&&(N.color.setRGB(1.84/1.88,1,1.94/1.88),N.shadow.intensity=.8,N.shadow.normalBias=.006,N.shadow.bias=-35e-5);let P=N.shadow.bias,ee=N.shadow.normalBias,te=new V,F=!1,I=new et;y.add(N,I);let L,R,re=new Ct,z=new c,B=new Map;function ie(e){e.object.removeFromParent(),e.object instanceof H&&(C?.release(e.object),dm(y,e.object),e.object.material.dispose())}let ae=0,oe=new Set;function se(e,t,n){if(!e.length&&!B.size)return;let r=new Set(e.map(e=>e.id));for(let[e,t]of B)r.has(e)||(ie(t),B.delete(e));for(let t of e){let e=B.get(t.id);if(e?.shape===t.shape)continue;e&&ie(e);let n=t.shape===`group`?new j:new H(t.shape===`box`?L??=new fe:R??=new D(.5,32,24),new W);n.userData.frameNodeId=t.id,B.set(t.id,{shape:t.shape,object:n})}let i=e=>e.parent===void 0?y:B.get(e.parent).object;for(let t of e){let e=B.get(t.id).object;e.parent!==i(t)&&e.removeFromParent()}for(let r of e){let e=B.get(r.id).object;e.parent||i(r).add(e),e.matrixAutoUpdate=!0,e.position.set(...r.position??C_),e.rotation.set(...r.rotation??C_),e.scale.set(...r.scale??w_),e instanceof H&&(C&&(n&&!e.material.emissiveMap?C.select(e,r.materialProgram):C.release(e)),e.material.emissiveMap&&!t?.some(e=>e.node===r.id)&&(e.material.emissiveMap=null,e.material.emissive.setHex(0),e.material.needsUpdate=!0),e.material.emissiveMap||e.material.emissive.setHex(r.emissive??0),tm(e.material,r.materialProgram),dm(y,e,r.materialProgram?.enabled===!1?void 0:r.materialProgram?.shader),e.material.color.setHex(r.color??0xffffff),e.material.roughness=r.roughness??.65,e.material.metalness=r.metalness??0,e.castShadow=r.castShadow??!0,e.receiveShadow=r.receiveShadow??!0)}}function ce(e){m?.check(e),el(e,g.capabilities.maxTextureSize);for(let t of e.nodes)if(t.materialProgram){if(t.shape===`group`)throw Error(`Groups cannot carry materials`);Tp(t.materialProgram)}ip.get(me)?.releaseBank?.(!1);let n=e.reflectionProbes?.flatMap(e=>e.contributors?.actors??[])??e.reflectionProbe?.contributors?.actors;k.sync(e.actors??[],e.boundsRevision,n?new Set(n):void 0);let i=e.liveGroups??(e.live?[e.live]:[]);for(;A.length>i.length;)A.pop().dispose();i.forEach((n,r)=>{(A[r]??=new nh(y,t,r)).sync(n,g.capabilities.maxTextureSize,e.boundsRevision)});let a=e.reflectionProbes??e.reflectionProbe;if(se(e.nodes,e.screens,!a&&!e.screens?.length),T=!m&&e.cacheLighting&&!y.overrideMaterial&&!g.xr.isPresenting&&!rp.get(me)?.leases.size&&!ip.get(me)?.present?Sm(e):void 0,E=T!==void 0&&w===T,w=void 0,S.setup(y,E?e.reflectionProbes?.map(e=>({...e,refresh:!1}))??(e.reflectionProbe?{...e.reflectionProbe,refresh:!1}:void 0):a),M.setHex(e.background??1382950),m&&M.convertLinearToSRGB(),r&&(y.background=e.background===void 0?null:M),I.intensity=e.ambient??1,N.visible=!!e.sun,N.castShadow=g.shadowMap.enabled=!!e.sun?.shadows,e.sun){let t=e.sun.shadowSize??1024;t!==N.shadow.mapSize.x&&(N.shadow.map?.dispose(),N.shadow.map=null,N.shadow.mapSize.set(t,t)),N.position.set(...e.sun.position),N.intensity=e.sun.intensity;let n=e.sun.shadowFocus;if(n||F){let e=N.shadow.camera;if(n){e.position.copy(N.position),e.lookAt(N.target.position),e.worldToLocal(te.set(...n.center));let r=n.size/2;e.left=te.x-r,e.right=te.x+r,e.bottom=te.y-r,e.top=te.y+r,e.near=-te.z-r-(n.casterReach??0),e.far=-te.z+r,N.shadow.bias=n.bias??0,N.shadow.normalBias=n.normalBias??3*n.size/t}else e.left=e.bottom=-5,e.right=e.top=5,e.near=.5,e.far=500,N.shadow.bias=P,N.shadow.normalBias=ee;e.updateProjectionMatrix(),F=!!n}}let o=e.camera,s=h.aspect,c=o.kind===`perspective`?re:z;return o.kind===`perspective`?(re.fov=o.fov*180/Math.PI,re.aspect=s):(z.top=o.height/2,z.bottom=-z.top,z.right=z.top*s,z.left=-z.right),c.near=o.near??.05,c.far=o.far??500,c.position.set(...o.position),c.lookAt(...o.target),c.updateProjectionMatrix(),c}function le(){k.releaseRetired();for(let e of A)e.releaseRetired()}function ue(e,{capture:t=!1,clear:n=!0,evaluateOnly:r=!1}={}){if(v(),_()!==`ready`)return np(g,_(),!1);ae++;try{let i=ce(e);return r?np(g,_(),!1):pe(e,i,t,n)}finally{le()}}function de(e){return O&&!ip.get(me)?.present&&!e.reflectionProbe&&!e.reflectionProbes?.length&&!e.screens?.length&&!e.overlays?.length&&!e.nodes.length?O:void 0}function pe(e,t,n,i){r&&(g.autoClear=i);let a=g.shadowMap,o=a.autoUpdate;E&&(a.autoUpdate=!1),b?.enter();try{let r=()=>x.render(y,t,e,e=>B.get(e).object,n,e.reflectionProbe||e.reflectionProbes?.length?S:void 0),i=de(e);i?i.render(y,r):r(),w=T}finally{b?.leave(),b&&!ip.get(me)?.present&&b.release(),E&&(a.autoUpdate=o)}return np(g,_(),!0)}let me={createScreenImage(e,t){if(v(),m)throw Error(`Screen images require WebGL2`);return hc(g,e,t,new cp(g),oe)},createShaderImage(e){if(v(),m)throw Error(`Shader images require WebGL2`);return gc(g,e,oe)},async loadGLB(e,t,n){if(v(),h.lost)throw Error(`Wait for WebGL restoration before loading`);return k.load(e,t,n)},unloadGLB(e){v(),b?.release(),k.unload(e),ae++,ip.get(me)?.releaseBank?.(!1)},joints(e){return v(),k.current(e).joints()},readPose(e,t,n){return v(),k.current(e).readPose(t,n)},readMorphs(e){return v(),k.current(e).readMorphs()},readGeometry(e,t,n){return v(),k.current(e).readGeometry(t,n)},authoredCel:n,get status(){return _()},resize(e,t,n){h.resize(e,t,n)&&(ae++,O?.dispose(),le())},render:ue,render2D(e,t=0){return ue({nodes:[],background:t,overlays:[e],camera:{kind:`orthographic`,height:1,position:[0,0,1],target:[0,0,0]}})},pickScreen(e,t){return v(),_()===`ready`?x.pick(e,t,y):null},sample(e,t){if(v(),!Number.isFinite(e))throw RangeError(`Invalid time`);return _()===`ready`?ue(t(e)):np(g,_(),!1)},dispose(){h.dispose(()=>{for(let e of rp.get(me)?.observers??[])e.dispose();for(let e of rp.get(me)?.leases??[])e.dispose();pm.delete(me),al.delete(g),rp.delete(me),y.clear(),ip.delete(me)})}};return pm.set(me,async(e,t,n,r)=>{mm(t);let i=++ae;if(m&&(n||r))throw Error(`WebGL2 required for panel preparation or WebGL profiling`);let a=r?vl(g,r):void 0;function o(){if(mm(t),n?.check(),i!==ae||_()!==`ready`)throw new DOMException(`Viewport preparation superseded`,`AbortError`)}let s;try{let t=ce(e);if(a?.setup(),m)await m.compile(y,t);else{let r=!!b&&!g.xr.isPresenting;r&&!n&&de(e)?.prepare(y),await hm(g,y,t,o,n,a,()=>{if(r)for(let e of g.info.programs??[])e.getUniforms?.();return yl(g,y,o,a)},r&&(!n||n.character===`first`)?()=>{s=_l(g,y,t)}:void 0)}o();let r=()=>pe(e,t,!!n?.capture,!0);n?.character&&b?.enter();let i=n?n.present(r):r();return a?.presented(),i}finally{n?.character&&b?.leave(),s?.(),i===ae&&le()}}),rp.set(me,{scene:y,passes:x,leases:new Set,reflection:S,jointMatrix:(e,t)=>k.current(e).joint(t).matrixWorld}),m||ip.set(me,g),me}var C_=[0,0,0],w_=[1,1,1];function T_(e){return JSON.parse(JSON.stringify(e,function(e,t){let n=this[e];if(t===null&&n===null)return t;if(typeof t==`string`||typeof t==`boolean`||Number.isFinite(t)){if(t===n)return t}else if(t&&typeof t==`object`&&t===n&&(Array.isArray(t)||Object.getPrototypeOf(t)===Object.prototype||Object.getPrototypeOf(t)===null))return t;throw TypeError(`Expected plain JSON data`)}))}function E_(e){return typeof e==`number`&&Number.isSafeInteger(e)&&e>=0}function e1(e){if(typeof e==`string`&&e)return e;if(e&&typeof e==`object`&&!Array.isArray(e)){let t=Object.keys(e);if(`mouseButton`in e&&t.length===1&&E_(e.mouseButton)&&e.mouseButton>0&&e.mouseButton<=5)return{mouseButton:e.mouseButton};if(`gamepadButton`in e&&t.every(e=>e===`gamepadButton`||e===`gamepadIndex`)&&E_(e.gamepadButton)&&(e.gamepadIndex===void 0||E_(e.gamepadIndex)))return e.gamepadIndex===void 0?{gamepadButton:e.gamepadButton}:{gamepadButton:e.gamepadButton,gamepadIndex:e.gamepadIndex};if(`touchRect`in e&&t.length===1&&e.touchRect){let{x:t,y:n,width:r,height:i}=e.touchRect;if([t,n,r,i].every(Number.isFinite)&&r>0&&i>0)return{touchRect:{x:t,y:n,width:r,height:i}}}}throw RangeError(`Invalid action binding`)}function t1(e){let{actions:t,deadzone:n=.15,sensitivity:r=1,invertedAxes:i=[]}=e;if(!t||typeof t!=`object`||Array.isArray(t)||!Number.isFinite(n)||n<0||n>=1||!Number.isFinite(r)||r<=0||!Array.isArray(i)||!Array.from(i).every(E_))throw RangeError(`Invalid control profile`);let a=Object.create(null);for(let e of Object.keys(t)){if(!e.trim()||!Array.isArray(t[e]))throw RangeError(`Invalid action `+e);a[e]=Array.from(t[e],e1)}return{actions:a,deadzone:n,sensitivity:r,invertedAxes:Array.from(new Set(i))}}function n1(e){let t=e.controls;if(t!==void 0&&(!t||!Number.isSafeInteger(t.pad)||t.pad<0||!Array.isArray(t.indices)||t.indices.length!==e.axes.length||!t.indices.every(e=>Number.isSafeInteger(e)&&e>=0)||!t.values||typeof t.values!=`object`||Array.isArray(t.values)||!Object.values(t.values).every(e=>Number.isFinite(e)&&Math.abs(e)<=1)))throw TypeError(`Invalid replay control samples`);for(let t of[e.held,e.pressed,e.released])if(!Array.isArray(t)||!t.every(e=>typeof e==`string`))throw TypeError(`Invalid action frame`);if(!Array.isArray(e.axes)||!e.axes.every(e=>Number.isFinite(e)&&Math.abs(e)<=1)||!Array.isArray(e.touches)||!e.touches.every(e=>Number.isSafeInteger(e.id)&&[e.x,e.y,e.startX,e.startY].every(Number.isFinite)))throw TypeError(`Invalid analog frame`)}var r1={confirm:0,back:1,up:12,down:13,left:14,right:15,horizontal:0,vertical:1,home:16},i1=[`up`,`down`,`left`,`right`],a1=e=>Number.isSafeInteger(e)&&e>=0,o1=e=>e.length>0&&e.every(a1);function s1(e,t){let n=t.mapping?.(e);if(n===!1)return;if(n)return o1(n.shortcut)?n:void 0;if(e.mapping!==`standard`)return;let r=/dualsense|dualshock|playstation|054c/i.test(e.id)?[`Cross`,`Circle`]:/switch|joy-con|nintendo/i.test(e.id)?[`B`,`A`]:/xbox|xinput/i.test(e.id)?[`A`,`B`]:[`South`,`East`];return{...r1,shortcut:t.shortcut??[4,5],labels:r}}var c1=class{constructor(e){this.options=e,this.states=new Map;let t=e.deadzone??.55;if(!(t>0&&t<1)||e.shortcut&&!o1(e.shortcut))throw RangeError(`Invalid menu navigation options`)}clear(){this.states.clear()}poll(e,t){let n=new Set,r;for(let i of e){if(!i?.connected)continue;let e=s1(i,this.options);if(!e)continue;n.add(i.index);let a=this.states.get(i.index);a&&a.id===i.id||(a={id:i.id,ready:!1,next:0},this.states.set(i.index,a));let o=e=>e!==void 0&&!!i.buttons[e]?.pressed,s=e=>e===void 0?0:i.axes[e]??0,c=s(e.horizontal),l=s(e.vertical),u=this.options.deadzone??.55,d=Math.max(Math.abs(c),Math.abs(l))<u?void 0:Math.abs(c)>Math.abs(l)?c<0?`left`:`right`:l<0?`up`:`down`,f=o(e.home)||e.shortcut.every(o)?`toggle`:o(e.back)?`back`:o(e.confirm)?`confirm`:i1.find(t=>o(e[t]))??d;if(!f)a.ready=!0,a.held=void 0;else if(a.ready){if(a.held===f){if(t<a.next)continue;a.next=t+110}else a.held=f,a.next=t+390;(f===`confirm`||f===`back`||f===`toggle`)&&(a.ready=!1),r??={command:f,map:e,pad:i}}}return this.states.forEach((e,t)=>{n.has(t)||this.states.delete(t)}),r}};function l1(e){return Array.from(e.querySelectorAll(`button,input,select,textarea,[tabindex]`)).filter(e=>e.tabIndex>=0&&!e.matches(`:disabled`)&&e.getClientRects().length>0&&!e.closest(`[hidden],[inert]`))}function u1(e,t){let n=e.ownerDocument,r=l1(e);if(!r.length)return;let i=r.findIndex(e=>e===n.activeElement);if(i<0||t===`down`||t===`up`){r[i<0?0:(i+(t===`up`?-1:1)+r.length)%r.length].focus();return}let a=r[i],o=t===`left`?-1:1;function s(e){let t=n.createEvent(`Event`);t.initEvent(e,!0,!1),a.dispatchEvent(t)}if(a.tagName===`SELECT`){let e=a;for(let t=1;t<=e.length;t++){let n=(e.selectedIndex+o*t+e.length)%e.length;if(!e.options[n].matches(`:disabled`)){n!==e.selectedIndex&&(e.selectedIndex=n,s(`change`));break}}}else if(a.tagName===`INPUT`&&a.type===`range`){if(t===`confirm`)return;let e=a,n=e.value;e.stepUp(o),e.value!==n&&(s(`input`),s(`change`))}else t===`confirm`&&a.click()}function d1(e,t,n,r,i){let a=e.ownerDocument,o=a.defaultView,s=new c1(n);if(!o)return;let c=a.createElement(`small`),l=n.key??`F2`;c.textContent=l+` · Options`,t.insertBefore(c,t.children[1]??null);let u=()=>t.open||e.contains(a.activeElement)||a.activeElement===a.body&&a.querySelectorAll(`[data-maverick-shell]`).length===1,d=new Set,f=e=>{d.delete(e.code)};function p(e){if(!(!u()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)){if(!t.open&&e.repeat&&d.has(e.code))e.preventDefault(),e.stopPropagation();else if(t.open&&d.add(e.code),e.code===l)e.preventDefault(),e.stopPropagation(),e.repeat||(d.add(l),t.open?i():r());else if(t.open&&e.key===`Tab`){let n=l1(t);if(n.length){e.preventDefault();let t=n.findIndex(e=>e===a.activeElement);n[t<0?0:(t+(e.shiftKey?-1:1)+n.length)%n.length].focus()}}}}let m=0,h=!1,g=e=>{if(h)return;if(m=o.requestAnimationFrame(g),a.hidden||!a.hasFocus()||!u()){s.clear();return}let n;try{n=o.navigator.getGamepads?.()??[]}catch{s.clear();return}let d=s.poll(n,e);if(!d)return;let{map:f,command:p}=d;if(p!==`toggle`&&!t.open)return;let[_,v]=f.labels??[`Button `+f.confirm,`Button `+f.back];c.textContent=_+` · Select / `+v+` · Back / `+l+` · Options`,p===`toggle`||p===`back`?t.open?i():r():u1(t,p)},_=()=>{s.clear(),d.clear()};return a.addEventListener(`keydown`,p,!0),a.addEventListener(`keyup`,f,!0),o.addEventListener(`blur`,_),m=o.requestAnimationFrame(g),()=>{h=!0,o.cancelAnimationFrame(m),o.removeEventListener(`blur`,_),a.removeEventListener(`keydown`,p,!0),a.removeEventListener(`keyup`,f,!0)}}function f1(e,t){let n=e.ownerDocument,r=n.createElement(`section`);return e.appendChild(r),()=>{r.replaceChildren();let e=t1(t.read());function i(e,i,a,o,s){if(!i.length)return;let c=n.createElement(`label`),l=n.createElement(`select`);c.textContent=e,l.setAttribute(`aria-label`,e);let u=Array.from(i);u.includes(o)||(u.unshift(o),a.unshift(`Current`));for(let e of a){let t=n.createElement(`option`);t.textContent=e,l.appendChild(t)}l.selectedIndex=u.indexOf(o),l.onchange=()=>{let e=t1(t.read());s(e,u[l.selectedIndex]),t.apply(t1(e))},c.appendChild(l),r.appendChild(c)}for(let n of t.actions??[]){let t=e.actions[n.action];if(!t)continue;let r=t.findIndex(e=>typeof e==`string`),a=t.findIndex(e=>typeof e!=`string`&&`gamepadButton`in e&&(e.gamepadIndex??0)===(n.gamepadIndex??0)),o=t[r],s=t[a];n.keys&&typeof o==`string`&&i(n.label+` keyboard`,n.keys,Array.from(n.keys),o,(e,t)=>{e.actions[n.action]=e.actions[n.action].map((e,n)=>n===r?t:e)}),n.buttons&&s&&typeof s!=`string`&&`gamepadButton`in s&&i(n.label+` controller`,n.buttons.map(e=>e.index),n.buttons.map(e=>e.label),s.gamepadButton,(e,t)=>{e.actions[n.action]=e.actions[n.action].map((e,n)=>n===a?{...s,gamepadButton:t}:e)})}let a=t.calibration;a?.deadzone&&i(`Stick dead zone`,[0,.05,.1,.15,.2,.25,.3,.4],[`0%`,`5%`,`10%`,`15%`,`20%`,`25%`,`30%`,`40%`],e.deadzone,(e,t)=>{e.deadzone=t}),a?.sensitivity&&i(`Stick sensitivity`,[.5,.75,1,1.25,1.5,2],[`50%`,`75%`,`100%`,`125%`,`150%`,`200%`],e.sensitivity,(e,t)=>{e.sensitivity=t});for(let t of a?.invertAxes??[])i(`Invert axis `+t,[!1,!0],[`Off`,`On`],e.invertedAxes.includes(t),(e,n)=>{let r=new Set(e.invertedAxes);n?r.add(t):r.delete(t),e.invertedAxes=Array.from(r)})}}function p1(e,t){let n=e.ownerDocument,r=n.createElement(`fieldset`);r.style.cssText=`min-width:0;overflow-wrap:anywhere;margin:0 0 16px`;let i=n.createElement(`legend`);i.textContent=`Device Score`;let a=n.createElement(`p`);a.textContent=`The test increases workload and may briefly slow this device. Results never block play.`,t.runVR&&(a.textContent+=` In VR, face forward and use Select to cancel.`),r.append(i,a),e.appendChild(r);let o=[],s=[],c,l=!1,u=()=>c?.abort();function d(i,a,d){let f=n.createElement(`button`);f.type=`button`,f.style.whiteSpace=`normal`;let p=n.createElement(`p`);p.style.whiteSpace=`pre-line`,p.setAttribute(`role`,`status`),p.setAttribute(`aria-atomic`,`true`),o.push(f),s.push(p),r.append(f,p);let m=e=>{f.textContent=e,f.setAttribute(`aria-label`,e)};m(i),f.onclick=async()=>{if(l||!e.open)return;if(c){u();return}let n=new AbortController;c=n;for(let e of o)e.disabled=e!==f;m(`Cancel test`);let r=t=>{!l&&e.open&&c===n&&!n.signal.aborted&&(p.textContent=a+` · `+t)};n.signal.onabort=()=>{l||(p.textContent=a+` · Test cancelled.`)},r(`Starting…`);try{let e=await d.call(t,n.signal,r);r([e.summary,...e.details].join(`
`))}catch{r(`Unverified. The test could not finish. Try again.`)}finally{if(c=void 0,!l){m(i);for(let e of o)e.disabled=!1}}}}return d(`Test device`,`Screen`,t.run),t.runVR&&d(`Test in VR`,`VR`,t.runVR),{cancel:u,invalidate(){u();for(let e of s)e.textContent=``},dispose(){l=!0,u();for(let e of o)e.onclick=null}}}var m1={high:1,medium:.8,low:.65},h1={backend:[`auto`,`webgpu`,`webgl2`],profile:[`manual`,`performance`,`balanced`,`quality`,`auto`],shading:[`original`,`realistic`,`cel`,`anime`],renderScale:[m1.high,m1.medium,.75,m1.low,.5],shadows:[!0,!1],brightness:[85,100,115],filter:[`pixelated`,`auto`],subtitles:[!0,!1],uiScale:[1,1.25,1.5,2],reducedMotion:[!0,!1]},g1=e=>`maverick.graphics.`+e;function _1(e,t){if(e)try{let n=(t===void 0?window:t)?.localStorage.getItem(g1(e));if(!n)return;let r=JSON.parse(n);if(!r||typeof r!=`object`||Array.isArray(r))return;let i={};for(let e of Object.keys(h1)){let t=e===`renderScale`?`scale`:e,n=h1[e];Object.prototype.hasOwnProperty.call(r,t)&&n.includes(r[t])&&Object.assign(i,{[e]:r[t]})}return Object.keys(i).length?i:void 0}catch{}}var v1=`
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
`;function y1(e,t={}){let n=e.ownerDocument,r=t.aspectRatio;if(r!==void 0&&(!Number.isFinite(r)||r<=0))throw RangeError(`Invalid aspect ratio`);let i=m1[t.initialResolution??`high`];if(!Number.isFinite(i))throw RangeError(`Invalid initial resolution`);let a={master:1,music:1,sfx:1,renderScale:i};for(let e of[`master`,`music`,`sfx`]){let n=t.volumes?.[e]??1;if(!Number.isFinite(n)||n<0||n>1)throw RangeError(`Invalid `+e+` volume`);a[e]=n}let o=n.createElement(`div`);o.dataset.maverickShell=``;let s=(e,t,r=``)=>{let i=n.createElement(t);return i.textContent=r,e.appendChild(i),i},c=(e,t,n,r)=>{let i=s(e,`button`,n);return i.type=`button`,i.setAttribute(`aria-label`,t),i.title=t,i.onclick=r,i};s(o,`style`,v1);let l=t.controls??{},u=c(o,`Maverick options`,`Maverick ▾`,L);u.dataset.options=``,u.setAttribute(`aria-haspopup`,`dialog`);let d=s(o,`div`);if(d.dataset.maverickBar=``,s(d,`span`,t.title??n.title).dataset.title=``,l.audio!==!1&&(c(d,`Audio settings`,`Audio`,()=>{L(),_.querySelector(`input`)?.focus()}).dataset.shortcut=``),l.graphics!==!1&&(c(d,`Graphics settings`,`Graphics`,()=>{L(),A?.focus()}).dataset.shortcut=``),l.display!==!1){let e=c(d,`Maximize`,``,re);e.style.cssText=`width:42px;display:grid;place-items:center`,s(e,`span`).style.cssText=`border:1.5px solid currentColor;width:11px;height:10px`}let f=s(o,`div`);f.dataset.stage=``;let p=s(f,`div`);p.dataset.surface=``,r&&(p.style.setProperty(`--maverick-aspect`,String(r)),p.style.width=`min(100%, 100cqh * var(--maverick-aspect))`,p.style.height=`min(100%, 100cqw / var(--maverick-aspect))`);let m=``,h=t.accessibility?s(o,`div`):void 0;h&&(h.dataset.subtitles=``,h.setAttribute(`aria-live`,`polite`),h.setAttribute(`aria-atomic`,`true`));function g(e){if(m=e,!h)return;let t=a.subtitles?e:``;h.textContent!==t&&(h.textContent=t),h.hidden=!t}let _=s(o,`dialog`);_.setAttribute(`aria-label`,`Maverick options`);let v=s(_,`div`);v.dataset.row=``,s(v,`strong`,`Maverick options`),c(v,`Close options`,`×`,()=>_.close());let y=t.saves?.mount(_,l),b=(e,n)=>{a[e]=n,t.onSettings?.({...a})};if(l.audio!==!1)for(let e of[`master`,`music`,`sfx`]){let t={master:`Master volume`,music:`Music`,sfx:`Sound effects`}[e],n=s(_,`label`,t),r=s(n,`output`),i=s(n,`input`);i.type=`range`,i.setAttribute(`aria-label`,t),i.min=`0`,i.max=`100`,i.value=String(Math.round(a[e]*100)),r.value=i.value+`%`,i.oninput=()=>{r.value=i.value+`%`,b(e,i.valueAsNumber/100)}}let x=t.storageKey&&g1(t.storageKey),S=_1(t.storageKey??``,n.defaultView)??{},C=[],w,T;function E(e=!0){if(a.brightness!==void 0&&(p.style.filter=a.brightness===100?``:`brightness(`+a.brightness+`%)`),a.filter&&(p.style.imageRendering=a.filter),t.accessibility){let e=a.uiScale??1;o.style.setProperty(`--maverick-ui-scale`,String(e)),_.style.fontSize=14*e+`px`,h&&(h.style.fontSize=17*e+`px`),_.toggleAttribute(`data-large`,e>1.25),o.toggleAttribute(`data-reduced-motion`,!!a.reducedMotion),g(m)}if(e){if(T?.invalidate(),x&&!w){let{renderScale:e,backend:r,profile:i,shading:o,brightness:s,shadows:c,filter:u}=a,d=l.graphics===!1?{}:{scale:e,backend:r,profile:i,shading:o,brightness:s,shadows:c,filter:u},f=t.accessibility?{subtitles:a.subtitles,uiScale:a.uiScale,reducedMotion:a.reducedMotion}:{},{renderScale:p,...m}=S;try{n.defaultView?.localStorage.setItem(x,JSON.stringify({...m,scale:p,...d,...f}))}catch{}}t.onSettings?.({...a})}}function D(e,n,r,i,o){let l=s(s(_,`label`,e===`renderScale`?`Resolution`:e===`profile`?`Graphics quality`:n),`select`);l.setAttribute(`aria-label`,n),i.forEach((e,t)=>s(l,`option`,o[t]).value=String(e));let u=t=>{a[e]=t,l.value=String(t)},d=S[e];return u(i.find(e=>e===d)??r),e!==`subtitles`&&e!==`reducedMotion`&&e!==`uiScale`&&C.push(()=>u(r)),l.onchange=()=>{if(t.navigation&&e===`renderScale`&&!w&&_.open){let e=a.renderScale,t=a.profile,n=s(_,`div`);n.dataset.row=``;let r=c(n,`Keep resolution`,`Keep resolution`,()=>w?.(!0));c(n,`Revert resolution`,`Revert`,()=>w?.(!1));let i=setTimeout(()=>w?.(!1),15e3);w=r=>{clearTimeout(i),w=void 0,n.remove(),r||(a.renderScale=e,l.value=String(e),k&&t&&(a.profile=t,k.value=t)),_.open&&l.focus(),E()},r.focus()}u(i[l.selectedIndex]??r),e===`renderScale`&&k&&!(t.independentResolution??t.initialResolution!==void 0)&&(a.profile=`manual`,k.value=`manual`),E()},l}let O,k,A;if(l.graphics!==!1){if(t.shading){let e=t.shading===`original`?h1.shading:h1.shading.slice(1);O=D(`shading`,`Shading`,t.shading,e,e.map(e=>e===`original`?`Original`:e===`anime`?`Anime`:e===`cel`?`Cel`:`Realistic`))}t.backend&&D(`backend`,`Graphics backend`,t.backend,h1.backend,[`Auto`,`WebGPU`,`WebGL2`]),k=t.profile&&D(`profile`,`Preview quality`,t.profile,h1.profile,[`Manual`,`Performance`,`Balanced`,`Quality`,`Auto`]),A=D(`renderScale`,`Render scale`,i,h1.renderScale,[`High · 100%`,`Medium · 80%`,`75%`,`Low · 65%`,`50%`]),t.shadows!==void 0&&D(`shadows`,`Shadows`,t.shadows,h1.shadows,[`On`,`Off`]),t.brightness!==void 0&&D(`brightness`,`Brightness`,t.brightness,h1.brightness,[`85%`,`100%`,`115%`]),t.filter&&D(`filter`,`Pixel filtering`,t.filter,h1.filter,[`Pixelated`,`Smooth`]),c(_,`Reset graphics`,`Reset graphics`,()=>{w?.(!1),C.forEach(e=>e()),E()}).style.marginBottom=`16px`,t.deviceScore&&(T=p1(_,t.deviceScore))}else for(let e of[`backend`,`profile`,`shading`,`shadows`,`brightness`,`filter`])t[e]!==void 0&&Object.assign(a,{[e]:t[e]});if(t.accessibility){let{subtitles:e=!0,uiScale:r=1,reducedMotion:i}=t.accessibility,a=i??n.defaultView?.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1;s(_,`strong`,`Accessibility`),D(`subtitles`,`Subtitles`,e,h1.subtitles,[`On`,`Off`]),D(`uiScale`,`Interface size`,r,h1.uiScale,[`100%`,`125%`,`150%`,`200%`]),D(`reducedMotion`,`Reduced motion`,a,h1.reducedMotion,[`On`,`Off`])}let j=t.inputMenu&&l.input!==!1?f1(_,t.inputMenu):void 0;if(E(!1),t.repair&&l.repair!==!1){let e=t.repair,n=c(_,`Repair game files`,`Repair game files`,async()=>{n.disabled=!0,r.textContent=`Checking game files…`;try{let t=await e();r.textContent=t===`deferred`?`Repair postponed.`:t===`current`?`Files are current.`:`Refreshing game files…`}catch{r.textContent=`Repair failed. Try again.`}finally{n.disabled=!1}}),r=s(_,`p`);r.setAttribute(`role`,`status`)}let M;if(l.display!==!1){let e=s(_,`div`);e.dataset.row=``,s(e,`span`,`Display mode`),M=c(e,`Fullscreen`,`Fullscreen`,re)}let N=!1,P=!1,ee=!1,te=!1,F=()=>n.fullscreenElement===o||N;function I(){o.toggleAttribute(`data-full`,F()),M&&(M.textContent=F()?`Windowed`:`Fullscreen`,M.setAttribute(`aria-label`,M.textContent),M.title=M.textContent)}function ne(){P||(p.querySelector(`canvas`)??u).focus({preventScroll:!0})}function L(){P||_.open||(y?.(),j?.(),u.setAttribute(`aria-expanded`,`true`),_.showModal(),te=!0,t.onMenuChange?.(!0))}_.onclose=()=>{T?.cancel(),!_.open&&te&&(w?.(!1),u.setAttribute(`aria-expanded`,`false`),te=!1,t.onMenuChange?.(!1),ne())};async function R(e){if(!(P||ee||e===F())){ee=!0;try{if(_.open&&_.close(),e){try{await o.requestFullscreen()}catch{N=!P}P&&n.fullscreenElement===o&&await n.exitFullscreen()}else N=!1,n.fullscreenElement===o&&await n.exitFullscreen()}finally{ee=!1,I(),ne()}}}function re(){R(!F()).catch(I)}let z=e=>{N&&!_.open&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),re())};n.addEventListener(`fullscreenchange`,I);let B=t.navigation&&d1(o,_,t.navigation===!0?{}:t.navigation,L,()=>w?w(!1):_.close());return n.addEventListener(`keydown`,z,!0),e.appendChild(o),{surface:p,get settings(){return{...a}},get fullscreen(){return F()},setFullscreen:R,setSubtitle:g,cycleShading(){!P&&O&&(O.selectedIndex=(O.selectedIndex+1)%O.options.length,O.dispatchEvent(new Event(`change`)))},dispose(){P||(P=!0,B?.(),w?.(!1),T?.dispose(),n.removeEventListener(`fullscreenchange`,I),n.removeEventListener(`keydown`,z,!0),N=!1,_.open&&_.close(),_.onclose=null,n.fullscreenElement===o&&n.exitFullscreen().catch(()=>{}),o.remove(),te&&t.onMenuChange?.(!1))}}}var b1=`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACIZSURBVHhe7Zt3XBbXtvf303novfdeBaQjvQsIUkR6ERCQIh0pGrFiw4IlGmONxt67sZeoiSb2HpWgRpNojMa6fjPvB2/u5ybknHvOPZ97zvt+zpvvf8+evWfWb81+1sxeew1jf/Inf/Inf/J/DX3GmAtjzI8x5s8Y688Ys2SMKfbt+O+GkrGR8Wc+voHPo2IS+MSUoXzCkHQ+fGA87+0X8NrK0uZbdXWV3L6D/p2o8fYZwF+5dpu/dutb/mb3d/ztnsfc+Rv3+K+v3uHHT5rOy2TSJ2pqahp9B/47oCQUCrtHtY3n73z/DCe/vo5TF27i9MVbOHjqAnYd+ZK27TsBZxd3XioVj+o7+O9A0LfhX4UKY2wIY8yk74HfIhYLq0zNrfgDR8/gzNW7OHDmEg6dvojDZy5i58HPsWbHIdp95EuMqKznRULRQ8aYrO85foM2YyyFMabV98C/mnATE7NrxcOreF//0MeMsaq+HRhj/RhjExhjT3Lyi3DxRjcdOXcVpy7ewukLN3Gk1wEHPseGXYdp2dpdNGveUujpGfKMsfW/Bsi+pOvqGd9LG5rH21jb3RMxlti3w78EBQWFejd3L75kRAM/cXIXrd+wgy8aXsGrqGkcYYx5iUSiaMbYXgNDU4oaGM8XlYzgd+w5RKfO36Azl27Rlds9uPPtI3zT/ZBOf32Ftuw7RtPnLqOJU+ehuLic/ANDeVsHF15RRfUoY2ywhoaSs0Ao2eLW35dfvnIdv//QaYyfPIt3cfXgpVLpmL72/VNRU1NbEBQcxZdVtfBpOWWIS8lFfctEOvb5Ocycs4DX1zfkTIzN+PqGVv6Lcxf4G3fv05HPv6I9h87QmUt3cKP7Me4/ekLfP/6RvuvpoatXbtChY2do8apt1DRmGuUOq6Sc/DKqbRrLDSuu5G1tnXgFuTKlpmbzJ06e406c/gqzFizD5M65aP5gMu83IIRXVlJe0tfOfwYiNTX11UPTc/kJHbO4IdmlGJiYhfiUPAzNLUfjuFk4cuo8rVu/jd+0fS/37aOn9Pz1Ozx/+RqHj5+hrplzaGJLG40vzKPFRRG0oyaADrWGYnu5P81JD6W27AyqLS1DcWEZFQyvoRHVLTRp+nzqmr+S65g6lz/95UXs2nuUFiz5FOOmz0dJTQuyS2tQ3TqBC4uI5dXV1Nf2hpu+Rv9vIdHT01+VOjSHnzh1LkZUN6O4oh5puaUYmjcCg1JzUVTRhNmLPsXmPcdx7NwVXLz1LY6eOotRraPh4+WNfrrqNMmV0cUPGD3fpU3ctRHEdS8g7rQ7PV3N6IsRDHnmAjhaWJB/2EAU14/F3KUbaPueIzhx+jy27jyEroWrqH3KPBSPbEHm8GoMyizC0PxSFJbVwdc/hLfQVvoy01ayr8BeeCTXTrh/iL1wW4CR6GNrZWGTiLFBfytY/1XkcunIgAFBfMuYycgrHknlta2ITUxFamoOsoZVI2t4DRWVN1Hr+Fn4+JPt2Lb3CJVWVkPH0BRiBRWYmlhgsI87pkYZYcMwHdpa5UwHJkfRoZkJ2FbjhU+Hm9HKdC3UBdnC2cEZqjrGkOoYwz0mmeZ8spmOn7qApZ9sRsesxShvmoCE/Cp4x+Uiq7CS/AaEUHxKDuXmlVKoiy2fYy3kO/2F/J4EEX9nmJD/sUrAX60U8ltyRHx7qPDnZCPB7r76/iYymSzf2NCITxuag7TsQmQNK4O9swc+238Mn65YTRERCTQ4oxSVjZPRNnYqnPt5kERBiQyMzMjBw4/sfYLIxtmNLO2dyM4njEILy6l6wQJM2bABSS1t5J+cTlaegTBxcIOlmy8cfUJg5uIDqZ4FBEb2lNU8EQtXbkRZ42T4Dq2EZWgelm8/Rrev3iB7GycKi0mimPAYzlhD5S1joiGMiZLM5IKp4brCa/P9RfybKgFxY4XEzxbxz+fLep8y/2OUlJVUetzdvfjMvBIKjoiFo7MHXbt+lziOo01rNyM0LA7BkQnQ1jEkDU1dsu/nSQ4e/qRr7UiKFg6kEBRL2q1TyXbvCfK9+wjNbzksIg5Jz17B7osrUJ27ipRyayB1DSQ1U3tYuAXAzi8KOhZOYEpacIjLgHvBeLjnd+Dg6asgcHT2i/Pk4tSfPH0CycvVjVdTlB7vY7dMJhJMaHAQcNQsBDoE4D4SoE+fvw+ZTDZFX0+Pj4xOgI1DP0pIGEpHT1+kM19dx8s3HC5dvoHIsHBiTEJmNs6wdHCDqp4JZM6+pJhSQvL6yaRS0w7lYRWkkVlEhmkF0M8ohMaQfCgOLYC0uB6yigkky20mqf9gkps7k5a5I3Rd/CEzciCmYE3RzR/izpNf8I7rvd5NLF25iZKTM8ncxIwsDA14FSV5dV+7GWNxlY5C7u00EdcrHhvYP+YAxpipXK7wwtLaltczNKOGxg9o0brd6FiwGg+++xEPfvgF3z99gTFjxkNVXRdKKprQdfKCVvRQUgqJI7GdC0n0zUhiYEliM0eSuPiT1D8aYkdvkpg7QWxoDaGRLYncgkghPIs0glJJbOFKTN2KmHMSjf70MDiOw9s3b/GOOCxbuRHN7Z0oLakmbSVFXltV+bVMJjP/jb36TjI2u8NfQD91iDhuvZhwVAF0We8fdoC1hqbmC//AEE5X14A65yympo55KGuehkMnv8aLV+/w/dOXvX8J7Nm1G45OrqSgbQZlcwdItQwhMbAimZ0HFL0jSR6WTIqpw0m9rBkKqUWQhAwmifMAkli7k1DPgoT6NiRxCCBmPAA6A6ux+XLP+/Ny9O69E+7e60F10yRUj5qE1rYOmBmZcoZ6+u9kMlGkHmNKMYbCDyYHCR53Nwl5fq2I5zZKQPuUQJ9rALes/jEHyGSytSHh0fyA4HCyt3ehj5ZvQEXrVDRMnIfOj9fjwXc/AODw9u1/GNl9r5tSh2SBCVUhNHaAzGkAZAEJpJRfR8q140i5fSbpL1lLKpMWkGL9BFLMrSFJYBKJ7PyJ6TsRU3TGgKoPcfa7X/DTk5/R3fMYPz9/BdA7fLJ6I6pHTUZ5/ThMmfYh+rt5w9bOiVdXVz9kJmeD0y2Er5dECfgD6UL+boWQo8kC0BwGWstAX4n+IQe4GJmYcelZhZyugQlSkzJo5fo9aJw0D+NnLcGcpRuwff8JPH78BK9fv8ODR0/f/yV+eslh+pyPILPxB+sfS5LEYhJlVJOoop1knctJe/0+Ek5ZDHHFOJIUNJAsu56Yawwx2wQqXbAPPc9e4cKl2zhx9jou3XyAnodPsHPnfkzt/BCjJ3ehrm0qOmYuRkJ8MlnZOMDZzp5XELKMXxdpAQYiNmOovvCXB3UCjlvNQPuE4M4o/88dIJVKP/EfEMoPjE8lJWV1TJk0HR+v2YHJc1ega+kGLF+/B1v2HsPxM5fom7sP8OjH57jR8xTX7z/DG46j3lWfS1wRWFAesdYuUt53mjy6H6P4+Rty6/mBFHefJFY9hVhEIWkOrMT8/efx47Ofcfv2PRz74irOXbuPG9/04OChY7Rw8WrMnrcMU2YvRtvE2Rg/dT7qymtIR0eXgry9eV0V+bnf2j5YT/Dg6VQhz+0VgDsjxs+TJfTb438PnsrKyq+ioxM4Z1cvMjc2w/bt+zB/2QZ0LVmHpet2Yeve4zjy+Xm63f2IuhYswZQZC/D46Ut8++QNbj96gRcchx+ev0bx9NXExq0g2ZnrZHqthwbceUw2V7tJ5dwtYnM3U//SKdh65Dy+OHsRR06ew6Wrt/Hto2f46usrKMzOp7179mHf/iNYuXoz5n/0CaZ0LkLHrI/x8dwFsDPUo0BPTziZGfU+55N6DTdnwsq9GQKeO8jAXZLQLwtF/GQb9ne9BxgwxgqNLax3+YVE/BIZE89HRsaTgaEJxQ/wo88Pn8S6rfuxav0ubNtzFMdPncfVG910t/s+JaemITEpG2PHTkP3wx/x0xsOd394hUcv8T42rNh/jrSWHKLgH37BxxxH+a/ektrhC5SyYDtt2HIAy1ZuwZJV27B++0FcvtWDL09/gbTYQeRq44B1a9ah+85dHD5wGJs3bcfijz55/zTYveoTinEyIxdrS4r2duNcrYxf2SlLd8/0Yz9xOwXg7qoRv0HGT3MTfO+hwn43Q/6Aqqp6mY9/4E/Dqhv4urEdfGPbRD49Zzh5ePtDS1OL2ouyadnsebR7zyEcPX4WJ059javXvsHrN++wfu16cnHpj5EjapGbOQx11a04f/EGfn73H07o/ukNiONw7eFThO+7DOvbP5DFubvUvPEg5s9fgaaxMzFhxkfonLcKh06ex+4t25E9MAYZEZEU5+eH3KxcvH7+DDcuXsDJw0exa8tu2rtjH+a1NWF08gB4GGlQdlB/ak0I5FcNlPJvNynw3I9+xG3V5hZ6C17KGfMM0Gc1fTX/DnV1rdN5xeX8sLIaRMYkwss3GD4DwsjNw5cstNXooxFJtLJrIU2ZOJ1OHj+Db3se4enTn8BxQGn+MDg69sPohmaMq2+h8txCVBVW4PiRU3hBHLqfvMbN71/i6RsOz1+8RtuJa2hYtA5N1W3IL21EWW07qlunY+O2g9iwZAmKYqOoPGEgdRYPRW50IOysHOjG5Yt4+fMT3LtxHRdPn8HM0a2YUV2KPU3RFGKiQMP7G9HeREbcIWPi3haA22HCfezDYCgUpvXqC9CV9AbJv4qinoFBd2j0IN4nIJyCwgdSQHAEfP2D4dDPk4Lt9WhFSSx9sf8ArflkI61YsoauXLn5fmqf/+IMRXp7QV9Xj3R19NA5bjwWTZ6E1opKtIyoxq4N2/Dkl3e4++QNrj98ge/fcPTkwUPkZRYhZWghsvIrkFvWjOWrtuKTmdNRGR+BDzKTaEtLIdUkeEJTRZmsrexp6qTJ798Jnj1+QLsWz8OcplocWLGILo4JpFp7Rsdz2Dvu6zDiMBZYb0Lb4xS4EMP3kd+xr9i/hJWlheWrQYlpfEBwRG9mhgKCwigwMAROTm40Kt6O9jRl0J5PVtHFr67Qxcs36cbNOwDeYWprMyK8PUlNVYMYE5KWnhE6RrfRptnTaX5bC2Y0NGLT8tX4/skL9DwjdD99R9dv3aPUIXlISMp6n1P4cOEKrJw4GqPT4jCnYAiOTSnDqOxgCIUCkogk5O/hSYnhEfT9/XvoOX+MPt+6Gmf3bcG13cvx3ThnfD+REfddPXGvptLLxVpYHCTHYFcruJrq8CpSNrCv2L+Et7WlFT8oMZkLCougoNAICg+PRHhoONyszLG+2InOzmzC9DHjseLDZfRDzwM8uHcPJw4cQFZcDDy8AomJZCSSqxITKZJM04TGjx5NX66eT1tmjMWy9iZsXjAXD3se4Nk7jm7dvU8JSZkUm5xPH85egBUt1ejMTcK6kVm4MK8C9blhYCIpCRVUiIkVKMDVCSHubrR77XJwrx7g5bNu/HjhEB7ODAY2WYF7MxXctyXoaWKYE6BGQz0sKdbbFW5WJrxcypL7iv1LhDjYWPI56alIiIulmOhoxEZGICooGCluhngwL4bOzGnD6MqRVFZSg/axHVi2eCW6pnTSoIgYMrd1JSZRJomaLkm0TIgp6xFTNkJjfR16dn2Es4vHYu+cMdj94Qw8+OYW3b3/mFIzh2NR52ysaanEshEZODCmAN+urKeqrDBiIjkJNAxJomUEJlclNytjSh7gjdktlbh5ZDt69i3Gq1UBoDNR4J63gvZ50MEUhtr+ukhyt6RYDwfE+3v13jxeKnqfSf6bhLnamvPjS4agJHkg5SdEUs6gSCT6e2FiohW4/Y20fnQ1cpKSkZVThPT8coxsbEddVQNioxOhoW1ITFmHpHrmJDbvD+GAHLB+0WBKxqisrsGb00vo8faJdHHVRDqxbBrdPneC1i9ciOV1JVhfPwxfdpbj0ZYWFKdHEVPQJOYcQiIbH5Ia20CqqUsm2ipUEtKPJmTF4dasLHq20hbc/Qxwd9LArTKm0+lqlGiihIFuloh0d6SA/q4YFB6GfrbWvQ5I6Cv2D4jFLMjJ0phfVBvDrW4eSF0lkdQ2NAqZnvbYWe8G7ngHJhTlIzk+kZJTMhE/OB3VtW3IKRwJz6BYEihqkEjbjGSmjiS28YMweyrkB+4Q6xdJTMuasmtb8Pb6Rrw7M52+OziXvvtyJw4umIxNY0bg8oI6+nH3GBSkRIApaJGkoIUkXTshsAmEzNqVNA2NoCFXxJhgI5xr1AX3pSe47xPB7XJD93hr7GhIoqVDfSjaUpU87G0oyNsHoUEhNDAkmLc0MuDFYrHnrzIV+sj+L9TUmIaWqtIJKz01PjvAmJ9T6EorqoJRN8CcvlkYSD1bxlNJUhJSEpIoZfAQJCUMQWNNCyLTS0i/nx8JlLRIYmBNEs9IEnomEotqg8t9QLljDTETN2KGLoipasXz706D69mH199+gS/XzMWdDR347sAsDEkIB9M0BLMOJb1j35Dyh1tJ5BJGOl4DyNlID6N8hHi0XAvcIxdwp5zxdLY1dpX6oWVILKoz0mhTbT5lOOuSnYUl+Tg7c44WZry2uuobZWXFWb/ZbMnpI/sPiMViYbmKRHxbV0mBXIzVqdpPk17tzaADM5upYFAssgcnI3twKsqz8tBc20zeAzNIzdACInV9iE2dIIvJIcW6GcS8R8J483XE3HkGFtdAAhsfYibu8B/xAT18cg/c20f46dw2XDuxlgIGxZNA14SYUzApV80lk+5fiKWPJO2AOKoaFo5zHWrgbhmD+9oYl5sVsSnXGZ15yagYHIOixHhU5ebRrglNNDXaFiYaqtBQlJGyTLxWSSLp3Zz5TwRS2e/XCv8dmnKx4I6VioybnGBC3MlazBtZjOLEOJSnpaIiLQ1zmurRWFYG5wHRJFZUh0TDABJzZ0gDkiEbs5wE4eUQ5CyksIdvYLL9LLGIMmLOgcQcgmBXOR0Pfn6By5fOwiwlD8zcmQTeMSTO+4Csb78kwdz15B/ihZ3jTcBdMQN30ww3Jiij3k2ANCcDpIX4ojItBbnx8RiWkoLKzCxsnDgWu8uC4Kwj5+UySe+OVF9iAkLi/661gKqNmnB7oqkYxhJGKxoD6O2BiZgyLBN1GckYk5+BScOysWFKO0amp8DRqR8J5aok1dDvzeyQ0MoTwrgiCJLLwLzSIBuzAW6vONgcvU6CtGZi/ilgflmwmrEVxvUzwXxiweILiY2aQ3ZXniBm5w7Ma7UH95kquMuauDtfHeMGSOCtLoa6RExeViYU4uuFEfn5KEgdgorMTLTk52Hd5PG4OzODS7aX94oM7iuKCaR75y/d+DcdoOulIzw120/Me+uIeTNFMV1bMxT3t07CtII0TCzMwNyKfGxuq8TuznZUxoXCTF+XFFS1SUnXhCTaxpAY2ULkGgzRpCUQD2sHC8iHuHoB3K59R+Y9P5P93nOk0rkKbNqnYDNXQenjLdA8ep3CLl2k5QdG4vkOxfdL13vrHNCZaoYgEw2YaqpBW12F1JXkZGliAg9Pn/ezr214McYWF6Kzogybpo3D008bMT1ah5cwVtBHl5utZxj37Je3/60DNPx1heeODxLw2VYingnEW5OcNJ+/u9jAfbW0DXNKs7CopghbWobT420z8NnUWlSEe0BZUQmq2oakbWYPRS0DkutbkMzKhaRxhZCuOkaivAZi/ROJpTRBad1RDHz4hIpfAxNecKh6yiHj5nlsPl4J7rgmuMMMtyZL0Vg7EI7FNdC3ticzA20y1FInDV19qGhoUe+izMfLnybU1WLdpHZ0VY/AitZaHOgai2cH5uN4oztvp8jW/FaYQKS8rGPZNv7i/Ud/NSEi6acmOHolR8B3+Qp5kUA0vTcX0JJoAe7xHO7zrmasrMvHgY5qurVxFj6eUI+JGaHIC7AhoViBNHUMyMjBA9qWztTrBGUzO1Kx6UfKcdmkMH4JiTtWQDi4hFjCCGIN80i2bA9qD6/FnkNDgANK4HYwnJ2kjNLBLtCrHguVlpnQ8/SHmpEZqekZkpq2HnRMbaCmbUAKCnIaFBqJ1OgYzG8fjcPzptD+aaNwfuUEPP9yHX5cm84PspZ09+7p9ApTZMxAzcrjRUDnRl6UNekvzwAjqeCjU3lC/kGhgLdTEl3pbdNkrHp9ewzPfb+Gzs2tp6urxtHZT2dQXX4mBTg5kJ2RAWmrqpCKsur7vQB9czuy8Y8hXTt3UtU2IF0bR6hZOpCCfxxJmmeTxoqD5LHkU6qYkEqnV1iA28aAtQwbx9th0JAoaKWVQ9w6D/IJc6AaMhCqxpakom9Cihq60HXsDwM7N9LQ1icFuRJpqavD1swMHo7OmFJTiju7FuGHA/Px/OIucBfGcQ0Rmr1CvXt1aCkoj1JIqOJZ5gc8c4r8owNEjKXODhXyXKeQa+8v6O0Q29vupCDcenH7JJ778TCeHF9MG2aNoaGhgeRtY0FGWuoQCwUw1jckRxsHUtPUIW09Y7L1CYPX8CZYhkaTmpYBSXQsYWhiibQAE6yZ60c440DcYWVwR/rjzIlJGHrkMFS2fQ7Zwo2k0bGQ1HPKSM3GCRoOrlC26Qe5lglp+w+EWdhg6Jnbvb+GqpoWqatrQi6TwdrYCD4OdhiZmYhbB1eBe3ET3ItdWFXnzCv9WrOgoWl0VWbg9KNA0WC+mIn/UHegmGgouP1mioB/0yLgkwwEN35tl0RZa915+egM/+z+ZeqoKqKBLg7kYmpASjIJ5BIxtNVUoK+pgYSYeHJxdCMDfSOytLAjt5RCRJY2IDXcHV1ZctzpEoPbJwK3ToAjDcpUVZlAEau2ofDSfYSfukhWC1eQTkkNaQwIJ3UrR1IzsYaSliHk/YOhM30RzNtmQd8jEHq9M0LLkNx9AuHi4g4VJWXIpBJoq6rA08YcGcE+2L9yHjjuGS5vLuZd5GxnrxC5qqqnEmN6v5f9KxqMZaxJFfLcWgFejhbyyQaC99O/t3StPiWUnty+wNemJJKvtRkZqCqRkkRIplpqZKKlDjNdbZgZGsHVzpma8oZRrKsThvtoYUmOInV/qEHcNhG4LQq42KGOiREyBNsYQNfWDSp+0aQZkwqVtEKoRaeQhnsAqTu4k4qVI6kaWZCKvhmp9POHetMMOH1+iVyHV5GxrTtUDSzJ2ScYqbnDYWRsDhNj0978A9RVVUhdrgB7YwM+vr8T1k4Zh7d31/GDnVQfMcaUf6tXlDiyt3jjv/BRFq240y7iuZ0C4hYLuI0JQr4/Y6N7S16mFGXwozLSyFBDjSRCUW82laRCGTnoaFGgsRZiLLVQ6qNLs5PV6eokHeLW64Bbw8AtZXSjTURzEjWoOH4AuXoFkIaTL2m4+UHHzQsa9v2g7OYLlcgEqPmEoFe8qo0zadi7k5aTN2n7RJB+UjFpJBeRduBAMolKJ3XPUPINT8TocTPg6uYNB8d+sLVzIGsbe7I2MyUNJTmvIBLwptpqfIi1Cb95xihuYl7YH94HRCm1i3/7mwWoibc9nijkueMiwiEJcVsZrjUyflEY4yf7ySnZmNEgA0aZtkIqchFSW4iQNhVL6fZ0OV4ul4DbJAC3juHpbAF9VinDjhpflHqYkaOWBpmaWJGRuQ0Zu3uTVVwaOQyrhkvrFHKZv5zCNu9GycmvMWDjDvLqnEue1c1wyy2HbXgSabsHkoaLD9Ts+kPR0o2kTv40uLEdk2fOh/+AcDg4ucPL2x/e3n7k5eZGelqavW9+25UVFIIVJII5qgqS1z4Wxnx5pCtvoqU27neC+2IiFJZtShHx3D4Rx91SI+5bO+K+9eb4uyE8d9oW3Alj4j7XJ+6kHsefVOW5EzJwOxXweJEcR0bKMX2gIjIdNSjMwhCexoYIc+2HxqIiCguOeB+xdcxsyNTRlZydXeDh5we/9AIkdi1G+5mz+OzhQzSePkXDuuZQbM4weAdHwNbNG3q2/aBp5QKZoTW0nbwpo24MdUyfRxFRg+DlHwz/oDB4+wYgNCwSFsZGvFwmPdG7g/2fmpSlUnsFiWi2ua7GS3MD3UO/V/xHxL6qghUfDxLzD+Yo8O/2G/H81348fymWf3eiP//zFmP+zhx1/lCtIr9siPinEf2ElGihSsEWxrDSN4apoSlsrG3h7+qEKB83RAUGIiYihprqm2h4aQV5+AaSqakFRbvY0ihvTawcLMaydB3srnDBha5EbKvyxMfpeliRqoAyN0242TuQnpkNGTv1h+/gdORVN1NsUgY5uHhSeHQsogYmIDQyBkEh4YiMjoeLSz9eKhat7CvqPVKpja6upm/f5r+IJmNRCZqCaSMd2ZY2T7b3g/5sR5UtW5quwcbFSFieFmOejAlzNJSUuFAXW7i79CNPTy/yCwhCRGQUYuMGYVBiCpKHZGJwWjalDM2lhlHj0LVgKdXUjUJGfDwmRprStVYh/bRagncnY8Ddmgx8EYtXWxXQPY5hQrAuIgKCkZSaRZmFZRSZkEYurj7k5OpJvgEhCI+OQ2RMPCKi4xAdOwix8YlISEjm9XR1X77fB/lnoyQVr4gL8OUzh6QhMCTiv4wYnIL0zBykZ2Yjp6CYaupaqW1sB9onzED9qDGor29GS00TFkzowOopHTjYOQqXPirDo70NuLOmBmdnlWLN6GrMGtOG6mEFiB44CP29/OHu6UfB4bEUHhWPmLjB7+9+3KBkxCemUHxCMmJiB6G4qBQxEVG8TCLq7Gvv/zpqSrJ2WwtzPn1oJp+TV0wJg9OQlp6NrKx85BUUo7GpmSZP7KCggGAkD07hpk3rxIRJ01BeUYvU1Cxkp2ViVEUVutrHYHXXTNqxcjkWTu/EpKZGjCwsxJDUdMRHRiEmPAq9AsPCo+Ds7Ias7GFUMqKaklLTkZqWicysXKSlZ6GgsAQZQzN4W3NzXklJqa6vvf8UxELhB/q6unzy4BS+srKB8gvKkF9QRmPbJ9HU8eMpwMePV5TLealUxpubW/OREdF8ako6CgvLkJdXjJKiEpSXlKG6tBz1I+tQWlyGwmHFKCgoRkHRCGRk5lN4cATn5u7J6+rqvT+XlbUDX11Vg7Fj2ik3rxAFhcWoGllDQ9LSeQMDfV4sFrb1tfOfikQoTFdVVn4WFhbJt7aN4+bO/ZBam0bB2d6BV1JShkQiGi8UCjOkUukeuVzxrVyuyPdzdUN17SgML63EiPJqVFRUo7KqBmVlFRgxohLlFdUoGT6CtLW0eRUVFV5RUfGCglTaIJdJxsvlcjI0MORLh5dS1+wutLa0ISYqmtdQV30mFArT+9r3L0EiYc5SqeRof3d3flhuLm9ibNpbtnpaLP5Dja+9SCRYqq2lw1dX16NxVBtqahtQNbIW1SPrUFVVg5rqBoz9YDwNTU3nJGLJi9465N9WgIvFYn8FBdkpHW1dPjUllffy9OJlUumx3uXK7y/1r0cgFgtHyaTSM4oKCk2MMWHfDr+iLpPKfs7Jzudnz+rqjRWobxiFuvom1NU1YvTosZg1s4u8PH14sVi0vO/gXxEpKiq2yGSyM2KxsLnvwf/nEYkEi318fPltW3Zg3vyFmDt3ARZ8uBBdXfOwbNlydHbO5nS0dXrT172f0vz70ZuX19PT41OTkviS4hK+srySr64ayRcOK+KHpqXzAf4DeDUVldN9x/1boaysXCoUCrdKJNLTMonsskQiuyaVyr4SCsWfScXihbq66r0fU/1/Q2+Q+6dVd//Jn/zJn/w1/g8uJtfIUQhaDwAAAABJRU5ErkJggg==`,x1=class{constructor(e){this.options=e,this.restorePosition=``,this.remaining=0,this.listening=!1,this.clock=()=>{let e=performance.now();this.visibleSince!==void 0&&(this.remaining=Math.max(0,this.remaining-(e-this.visibleSince))),this.visibleSince=document.hidden?void 0:e,clearTimeout(this.timer),this.remaining?document.hidden||(this.timer=setTimeout(this.clock,Math.ceil(this.remaining))):(this.update?.(),this.release?.(),this.release=void 0,this.stopClock())}}stopClock(){this.listening&&document.removeEventListener(`visibilitychange`,this.clock),this.listening=!1,this.frame!==void 0&&cancelAnimationFrame(this.frame),this.frame=void 0,this.visibleSince=void 0,clearTimeout(this.timer)}start(e,t,n){let r=this.options.target;if(!r||typeof document>`u`)return Promise.resolve();this.parent=r,this.release?.(),this.release=void 0,e||clearTimeout(this.timer);let i=r.querySelector(`:scope > [data-maverick-loading]`),a=Number(i?.dataset.started),o=i?.querySelector(`img`)?.src||i?.shadowRoot?.querySelector(`img`)?.src||b1;this.root||(this.restorePosition=r.style.position,getComputedStyle(r).position===`static`&&(r.style.position=`relative`));let s=this.root=i||document.createElement(`div`);s.dataset.maverickLoading=``,i||r.appendChild(s),s.style.cssText=`position:absolute;inset:0;z-index:2147483646;overflow:hidden;display:grid;place-items:center;color:#edfaff;font:14px system-ui;text-align:center;pointer-events:auto`,s.style.background=`radial-gradient(ellipse,#162f42,#050811 70%)`,this.options.background&&CSS.supports(`color`,this.options.background)&&(s.style.backgroundColor=this.options.background,s.style.backgroundImage=`none`);let c=this.options.accent;s.style.setProperty(`--accent`,c&&CSS.supports(`color`,c)?c:`#29e5ff`);let l=s.shadowRoot||s.attachShadow({mode:`open`});l.innerHTML=`<style>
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
    </style><section><img alt="Maverick"><strong hidden>MAVERICK</strong><p role="status"></p><aside><i></i></aside><span></span><div><button>Retry</button><button>Back</button></div></section>`;let u=l.querySelector(`img`),d=l.querySelector(`p`),f=l.querySelectorAll(`button`),p=l.querySelector(`div`);p.hidden=!0,s.replaceChildren(),f[0].onclick=t,f[1].onclick=n;let m=()=>{this.options.logo&&(u.hidden=!1,l.querySelector(`strong`).hidden=!0,u.alt=this.options.logoAlt||`Game logo`,u.src=this.options.logo)};return u.onerror=()=>{u.src===b1?(u.hidden=!0,l.querySelector(`strong`).hidden=!1):(u.src=b1,u.alt=`Maverick`)},u.src=o,s.style.visibility=e?`visible`:`hidden`,e||(this.timer=setTimeout(()=>{s.style.visibility=`visible`},150)),this.update=()=>{!this.remaining&&this.options.logo&&u.getAttribute(`src`)===o&&m();let t=this.current,n=t?.phase===`failed`;p.hidden=!n,f[1].hidden=e||t?.error?.stage===`commit`,n&&(s.style.visibility=`visible`,f[0].textContent=t?.error?.stage===`commit`?`Restart`:`Retry`),d.textContent=n?`Unable to load`:this.options.label||`Loading`,l.querySelector(`aside`).hidden=n,l.querySelector(`span`).textContent=n?t?.error?.assetId||`Please try again`:t?.total&&t.completed<t.total?t.completed+` / `+t.total:t?.phase===`preparing`?`Preparing`:``},e&&!this.options.quickPlay&&!this.remaining&&!this.current&&(this.remaining=5e3,Number.isFinite(a)&&a>=0&&a<=performance.now()&&!document.hidden&&(this.visibleSince=a),this.frame=requestAnimationFrame(()=>{this.listening=!0,document.addEventListener(`visibilitychange`,this.clock),this.clock()})),this.update(),this.remaining?new Promise(e=>{this.release=e}):Promise.resolve()}attach(e){this.options.target=e}hide(){clearTimeout(this.timer),this.root&&(this.root.style.visibility=`hidden`)}show(e){this.current=e,this.update?.()}close(){this.stopClock(),this.release?.(),this.release=void 0,this.remaining=0,this.root?.remove(),this.parent&&(this.parent.style.position=this.restorePosition),this.root=this.parent=this.update=void 0}};function S1(e){let t=!1,n=!1,r=!1,i=()=>{let i=!!document.hidden||t||n;r!==i&&(r=i,e(i))},a=()=>{t=!0,i()},o=()=>{t=!1,i()},s=()=>{n=!0,i()},c=()=>{n=!1,i()},l=document.defaultView;return document.addEventListener(`visibilitychange`,i),document.addEventListener(`freeze`,a),document.addEventListener(`resume`,o),l?.addEventListener(`pagehide`,s),l?.addEventListener(`pageshow`,c),i(),()=>{document.removeEventListener(`visibilitychange`,i),document.removeEventListener(`freeze`,a),document.removeEventListener(`resume`,o),l?.removeEventListener(`pagehide`,s),l?.removeEventListener(`pageshow`,c)}}function C1(e){let t=!1,n=new Set,r,i,a=typeof document>`u`||!document.addEventListener?void 0:S1(e=>{t=e,n.forEach(t=>t(e)),e||(r?.(),r=i=void 0)}),o=()=>r?.();return e.addEventListener(`abort`,o),{get paused(){return t},wait(){if(t&&!e.aborted)return i??=new Promise(e=>{r=e})},deadline(e,r){let i=e,a=0,o,s=()=>{a=performance.now(),o=setTimeout(r,i)},c=e=>{e?(clearTimeout(o),i=Math.max(0,i-(performance.now()-a))):s()};return n.add(c),t||s(),{pulse(){n.has(c)&&(clearTimeout(o),i=e,t||s())},dispose(){n.delete(c),clearTimeout(o)}}},release(){e.removeEventListener(`abort`,o),a?.()}}}var w1=class e extends Error{constructor(t,n,r){super(`Loading `+t+(n?` (`+n+`)`:``)),this.stage=t,this.assetId=n,this.reason=r,this.name=`LoadingError`,Object.setPrototypeOf(this,e.prototype)}},T1=class{constructor(e,t){this.add=e,this.scope=t}image(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`image`,scope:this.scope})}audio(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`audio`,scope:this.scope})}json(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`json`,scope:this.scope})}font(e,t,n=!1){this.add({id:e,url:t,optional:n,kind:`font`,scope:this.scope})}task(e,t,n=!1,r){this.add({id:e,url:``,kind:`task`,task:t,optional:n,dispose:r,scope:this.scope})}manifest(e){let t=t=>{if(!e.version||/^(data|blob):/.test(t))return t;let[n,r]=t.split(`#`);return n+(n.includes(`?`)?`&`:`?`)+encodeURIComponent(e.cacheBustParam||`v`)+`=`+encodeURIComponent(e.version)+(r?`#`+r:``)};for(let n of Object.keys(e.images||{}))this.image(n,t(e.images[n]));for(let n of Object.keys(e.sounds||{}))this.audio(n,t(e.sounds[n]))}},E1={phase:`idle`,target:``,stage:``,completed:0,total:0,requestId:0,warnings:[]},e0=``,t0=class{constructor(e={},t){if(this.options=e,this.adapter=t,this.state=E1,this.listeners=new Set,this.entries=new Map,this.next=0,this.boot=!0,this.disposed=!1,this.committed=!1,this.limit=e.concurrency??4,this.timeout=e.timeoutMs??3e4,!Number.isInteger(this.limit)||this.limit<1||this.limit>64||!Number.isFinite(this.timeout)||this.timeout<=0)throw RangeError(`Invalid loading budget`);this.screen=new x1(e)}attach(e){this.screen.attach(e)}revealTransition(){this.screen.hide()}get snapshot(){return this.state}get busy(){return!!this.pending}has(e){return this.entries.has(e)}get(e){let t=this.entries.get(e);if(!t)throw Error(`Asset unavailable: `+e);return t.value}subscribe(e){return this.listeners.add(e),e(this.state),()=>{this.listeners.delete(e)}}emit(e){let t=this.state=Object.freeze({...this.state,...e});this.screen.show(t),this.listeners.forEach(e=>{if(this.state===t)try{e(t)}catch(e){console.error(e)}})}release(e,t){e.kind===`task`?e.dispose?.(t):this.adapter?this.adapter.release(e.kind,e.id,t):e.kind===`font`&&document.fonts.delete(t)}drop(e,t){this.entries.delete(e);try{this.release(t.item,t.value)}catch(e){console.error(e)}}releaseScene(e){e&&this.entries.forEach((t,n)=>{t.scopes.delete(e)&&!t.scopes.size&&this.drop(n,t)})}async load(e,t,n){if(e.task)return e.task(t,n);if(this.adapter)return this.adapter.load(e.kind,e.id,e.url,t,n);if(e.kind===`font`){let n=await new FontFace(e.id,`url(`+JSON.stringify(e.url)+`)`).load();return t.aborted||document.fonts.add(n),n}if(e.kind===`image`){let t=new Image;return t.src=e.url,await t.decode(),t}let r=await fetch(e.url,{signal:t});if(!r.ok)throw Error(`HTTP `+r.status);return e.kind===`json`?r.json():r.arrayBuffer()}run(e,t,n=()=>{},r){if(this.disposed||!e||this.committed||this.state.phase===`ready`||this.state.error?.stage===`commit`)throw Error(`Invalid loading request`);let i=this.boot,a=this.abandon;this.pending?.abort(),a?.();let o=this.pending=new AbortController,s=o.signal,c=++this.next,l=()=>!s.aborted&&this.pending===o,u=()=>{if(!l())throw new w1(`cancelled`)},d=new Set;this.entries.forEach((e,t)=>{e.scopes.size||d.add(t)});let f=()=>d.forEach(e=>{let t=this.entries.get(e);t&&!t.scopes.size&&this.drop(e,t)});this.abandon=f;let p=()=>{l()&&!this.committed&&this.state.phase!==`ready`&&this.state.error?.stage!==`commit`&&(o.abort(),f(),this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`cancelled`,stage:`cancelled`}))},m=()=>{if(!l()||this.state.phase!==`failed`||this.state.error?.stage===`commit`)throw Error(`Request cannot retry`);return this.abandon=void 0,this.run(e,t,n,r)},h=this.screen.start(i,()=>{this.state.error?.stage===`commit`?location.reload():m()},p),g=new Map,_=new Map,v=!1,y=e=>{if(v||!e.id||!e.task&&!e.url)throw new w1(`declaration`,e.id);e.url&&(this.options.baseURL||typeof document<`u`)&&(e.url=new URL(e.url,this.options.baseURL||document.baseURI).href);let t=g.get(e.id)||this.entries.get(e.id)?.item;if(t&&(t.kind!==e.kind||t.url!==e.url||e.task&&t.scope!==e.scope))throw new w1(`conflict`,e.id);_.has(e.id)||_.set(e.id,new Set),_.get(e.id).add(e.scope),g.has(e.id)&&e.optional||g.set(e.id,e)};this.emit({...E1,target:e,requestId:c,phase:`loading`,stage:`declaration`});let b=C1(s),x=Promise.resolve().then(async()=>{for(;b.paused&&l();)await b.wait();u();for(let[n,i]of[[r,e0],[t,e]]){let e=n?.(new T1(y,i));if(e&&typeof e.then==`function`)throw v=!0,Promise.resolve(e).catch(()=>{}),new w1(`asynchronous declaration`)}v=!0;let i=new Map;g.forEach(e=>{let t=e.kind+`:`+(e.kind===`task`||e.kind===`font`?e.id:e.url);i.has(t)||i.set(t,[]),i.get(t).push(e)});let a=Array.from(i.values());this.emit({total:a.length,stage:`assets`});let o=0,c=async()=>{for(;o<a.length;){for(;b.paused&&l();)await b.wait();if(u(),o>=a.length)return;let e=a[o++],t=e.find(e=>!e.optional)||e[0];if(t.url&&t.kind!==`font`&&!this.entries.has(t.id)){let e=Array.from(this.entries.values()).find(e=>e.item.kind===t.kind&&e.item.url===t.url);if(e){let n=this.adapter?.alias?this.adapter.alias(t.kind,e.item.id,t.id,e.value):e.value;this.entries.set(t.id,{item:t,value:n,scopes:new Set}),d.add(t.id)}}if(!this.entries.has(t.id)){let e=new AbortController,n=()=>e.abort();s.addEventListener(`abort`,n);let r=b.deadline(this.timeout,n);try{let n=await new Promise((n,i)=>{e.signal.addEventListener(`abort`,()=>i(new w1(s.aborted?`cancelled`:`timeout`,t.id)),{once:!0}),this.load(t,e.signal,r.pulse).then(r=>{e.signal.aborted?this.release(t,r):n(r)},i)});l()||(this.release(t,n),u()),this.entries.set(t.id,{item:t,value:n,scopes:new Set}),d.add(t.id)}catch(e){if(u(),!t.optional)throw e instanceof w1?e:new w1(`asset`,t.id,e);this.emit({warnings:[...this.state.warnings,t.id]})}finally{r.dispose(),s.removeEventListener(`abort`,n)}}u();let n=this.entries.get(t.id);for(let r of e){if(!n||this.entries.has(r.id))continue;let e=this.adapter?.alias?this.adapter.alias(r.kind,t.id,r.id,n.value):n.value;this.entries.set(r.id,{item:r,value:e,scopes:new Set}),d.add(r.id)}this.emit({completed:this.state.completed+1})}},f=await Promise.all(Array.from({length:Math.min(a.length,this.limit)},()=>c().then(()=>void 0,e=>e)));for(;b.paused&&l();)await b.wait();u();let p=f.find(Boolean);if(p)throw p;this.emit({phase:`preparing`,stage:`commit`}),u(),this.committed=!0;try{await n(s)}catch(e){throw new w1(`commit`,void 0,e)}finally{this.committed=!1}for(u(),_.forEach((e,t)=>e.forEach(e=>this.entries.get(t)?.scopes.add(e))),this.emit({phase:`ready`,stage:`presentation`}),await h;b.paused&&l();)await b.wait();u(),this.boot=!1,this.pending=this.abandon=void 0,this.screen.close(),this.emit({phase:`active`,stage:`active`})}).finally(b.release).catch(e=>{u(),this.entries.forEach((e,t)=>{e.scopes.size||d.add(t)});let t=e instanceof w1?e:new w1(`declaration`,void 0,e);throw this.emit({phase:`failed`,stage:t.stage,error:t}),t});return x.catch(()=>{}),{ready:x,cancel:p,retry:m}}dispose(){this.disposed||(this.disposed=!0,this.pending?.abort(),this.pending&&this.emit({phase:`cancelled`,stage:`cancelled`}),this.pending=this.abandon=void 0,this.screen.close(),this.entries.forEach((e,t)=>this.drop(t,e)),this.listeners.clear())}};function n0(e,t,n=`v`){if(!t||/^(data|blob|about|javascript):/i.test(e))return e;let r=e.indexOf(`#`),i=r>=0?e.slice(0,r):e,a=r>=0?e.slice(r):``,o=i.indexOf(`?`),s=o>=0?i.slice(0,o):i,c=o>=0?i.slice(o+1):``,l=encodeURIComponent(n),u=encodeURIComponent(t);if(!c)return`${s}?${l}=${u}${a}`;let d=c.split(`&`).filter(e=>e.length>0),f=!1,p=d.map(e=>{let t=e.indexOf(`=`),r=t>=0?e.slice(0,t):e;return r===l||decodeURIComponent(r)===n?(f=!0,`${l}=${u}`):e});return f||p.push(`${l}=${u}`),`${s}?${p.join(`&`)}${a}`}var r0=class{constructor(e){this._shakeIntensity=0,this._shakeRemaining=0,this._shakeOffset={x:0,y:0},this.viewportWidth=e.viewportWidth,this.viewportHeight=e.viewportHeight,this.x=e.x??e.viewportWidth/2,this.y=e.y??e.viewportHeight/2,this.zoom=Math.max(.01,e.zoom??1),this.rotation=e.rotation??0,this.bounds=e.bounds,this.followLerp=Math.min(1,Math.max(0,e.followLerp??1)),this.clampToBounds()}get ShakeOffset(){return this._shakeOffset}shake(e,t){this._shakeIntensity=Math.max(0,e),this._shakeRemaining=Math.max(0,t)}update(e){if(this.followTarget){let t=this.followTarget.Config.pos?.x??0,n=this.followTarget.Config.pos?.y??0,r=this.followLerp>=1?1:1-(1-this.followLerp)**Math.max(1,e*60);this.x+=(t-this.x)*r,this.y+=(n-this.y)*r}this.clampToBounds(),this._shakeRemaining>0&&(this._shakeRemaining=Math.max(0,this._shakeRemaining-e),this._shakeOffset=this._shakeRemaining===0?{x:0,y:0}:{x:(Math.random()*2-1)*this._shakeIntensity,y:(Math.random()*2-1)*this._shakeIntensity})}clampToBounds(){if(!this.bounds)return;let e=this.viewportWidth/(2*this.zoom),t=this.viewportHeight/(2*this.zoom),n=this.bounds.x+e,r=this.bounds.x+this.bounds.width-e,i=this.bounds.y+t,a=this.bounds.y+this.bounds.height-t;this.x=n<=r?Math.min(r,Math.max(n,this.x)):this.bounds.x+this.bounds.width/2,this.y=i<=a?Math.min(a,Math.max(i,this.y)):this.bounds.y+this.bounds.height/2}worldToScreen(e){let t=e.x-(this.x+this._shakeOffset.x),n=e.y-(this.y+this._shakeOffset.y),r=Math.cos(this.rotation),i=Math.sin(this.rotation),a=t*r-n*i,o=t*i+n*r;return{x:a*this.zoom+this.viewportWidth/2,y:o*this.zoom+this.viewportHeight/2}}screenToWorld(e){let t=(e.x-this.viewportWidth/2)/this.zoom,n=(e.y-this.viewportHeight/2)/this.zoom,r=Math.cos(-this.rotation),i=Math.sin(-this.rotation);return{x:t*r-n*i+(this.x+this._shakeOffset.x),y:t*i+n*r+(this.y+this._shakeOffset.y)}}isVisible(e){let t=this.viewportWidth/(2*this.zoom),n=this.viewportHeight/(2*this.zoom),r=Math.abs(Math.cos(this.rotation)),i=Math.abs(Math.sin(this.rotation)),a=t*r+n*i,o=t*i+n*r,s=this.x+this._shakeOffset.x,c=this.y+this._shakeOffset.y,l=s-a,u=s+a,d=c-o,f=c+o;return e.x<=u&&e.x+e.width>=l&&e.y<=f&&e.y+e.height>=d}},i0={xOffset:0,yOffset:0,width:10,height:10,color:`#0f0`},a0=class{constructor(e,t){this.element=e,this.config={...i0,...t}}get XOffset(){return this.config.xOffset}get Color(){return this.config.color}get YOffset(){return this.config.yOffset}get Height(){return this.config.height}get Width(){return this.config.width}get XPos(){return this.element.getWorldPosition().x+this.config.xOffset}get X2Pos(){return this.element.getWorldPosition().x+this.config.xOffset+this.config.width}get YPos(){return this.element.getWorldPosition().y+this.config.yOffset}get Y2Pos(){return this.element.getWorldPosition().y+this.config.yOffset+this.config.height}get OneWay(){return!!this.config.oneWay}get Slope(){return this.config.slope}get Radius(){return this.config.radius}};function o0(e,t,n,r,i,a,o,s,c=`inclusive`){return c===`strict`?Math.max(e,i)<Math.min(n,o)&&Math.max(t,a)<Math.min(r,s):e<=o&&n>=i&&t<=s&&r>=a}function s0(e,t,n,r,i,a=`inclusive`){let o=(e-n)**2+(t-r)**2;return i>=0&&(a===`strict`?o<i**2:o<=i**2)}function c0(e,t){let n=e.Radius,r=t.Radius;return n!==void 0&&r!==void 0?s0(e.XPos+e.Width/2,e.YPos+e.Height/2,t.XPos+t.Width/2,t.YPos+t.Height/2,n+r):n===void 0?r===void 0?o0(e.XPos,e.YPos,e.X2Pos,e.Y2Pos,t.XPos,t.YPos,t.X2Pos,t.Y2Pos):l0(t.XPos+t.Width/2,t.YPos+t.Height/2,r,e):l0(e.XPos+e.Width/2,e.YPos+e.Height/2,n,t)}function l0(e,t,n,r){return s0(e,t,Math.max(r.XPos,Math.min(e,r.X2Pos)),Math.max(r.YPos,Math.min(t,r.Y2Pos)),n)}var u0=class{constructor(e=1,t=0xffffffff){this.ownedBoxes=new Map,this.boxes=[],this.isActive=!1,this.layer=e,this.mask=t}get Active(){return this.isActive}set Active(e){this.isActive=e}get Boxes(){return this.boxes}addBox(e){this.boxes.push(e)}replaceOwnedBoxes(e,t){let n=this.ownedBoxes.get(e)??[];for(let e of t)if(this.boxes.includes(e)&&!n.includes(e))throw Error(`Collision box is already owned by another source.`);for(let e of n){let t=this.boxes.indexOf(e);t>=0&&this.boxes.splice(t,1)}this.boxes.push(...t),t.length?this.ownedBoxes.set(e,[...t]):this.ownedBoxes.delete(e)}canCollideWith(e){return(this.layer&e.mask)!==0&&(e.layer&this.mask)!==0}collidesWithElement(e){let t=e.Config.collisions;if(!this.isActive||!t?.Active||!this.canCollideWith(t))return!1;let n=t.Boxes;for(let e=0;e<this.boxes.length;e++)for(let t=0;t<n.length;t++)if(c0(this.boxes[e],n[t]))return!0;return!1}},d0=class{constructor(e=64){this._cells=new Map,this._cellSize=Math.max(8,e)}clear(){this._cells.clear()}insert(e){let t=e.Config.collisions;if(t?.Active)for(let n=0;n<t.Boxes.length;n+=1){let r=t.Boxes[n],i=Math.floor(r.XPos/this._cellSize),a=Math.floor(r.X2Pos/this._cellSize),o=Math.floor(r.YPos/this._cellSize),s=Math.floor(r.Y2Pos/this._cellSize);for(let t=o;t<=s;t+=1)for(let n=i;n<=a;n+=1){let r=`${n},${t}`,i=this._cells.get(r);i||(i=new Set,this._cells.set(r,i)),i.add(e)}}}queryRect(e){let t=Math.floor(e.x/this._cellSize),n=Math.floor((e.x+e.width)/this._cellSize),r=Math.floor(e.y/this._cellSize),i=Math.floor((e.y+e.height)/this._cellSize),a=new Set;for(let e=r;e<=i;e+=1)for(let r=t;r<=n;r+=1){let t=this._cells.get(`${r},${e}`);if(t){let e=Array.from(t);for(let t=0;t<e.length;t+=1)a.add(e[t])}}return Array.from(a)}},f0={name:`Unnamed Element`,sprite:``,spriteScale:1,pos:{x:0,y:0},size:{width:10,height:10,scale:1},zIndex:0,rotation:0,flipX:!1,flipY:!1,alpha:1};function p0(e={}){return{...f0,...e,pos:{x:e.pos?.x??f0.pos.x,y:e.pos?.y??f0.pos.y},size:{width:e.size?.width??f0.size.width,height:e.size?.height??f0.size.height,scale:e.size?.scale??f0.size.scale}}}var m0=class{constructor(e,t=p0(),n={}){this._worldPosResolver=null,this._flashColor=`#ffffff`,this._flashRemaining=0,this._logger=e,this._config=p0(t),this._config.collisions=t.collisions??new u0,this.state={...n},this._logger.debug(`GameElement '${this.Config.name}' initialized.`)}get Config(){return this._config}setWorldPositionResolver(e){this._worldPosResolver=e}getWorldPosition(){return this._config.parent&&this._worldPosResolver?this._worldPosResolver(this):{x:this._config.pos?.x??0,y:this._config.pos?.y??0}}get State(){return this.state}get IsFlashing(){return this._flashRemaining>0}get FlashColor(){return this._flashColor}flash(e=`#ffffff`,t=.1){this._flashColor=e,this._flashRemaining=Math.max(0,t)}updateFlash(e){this._flashRemaining>0&&(this._flashRemaining=Math.max(0,this._flashRemaining-e))}},h0=class e extends m0{constructor(e,t,n,r={}){super(e,{name:t,pos:{x:n.x,y:n.y}});let i=this.Config.collisions;i.Active=!0,i.addBox(new a0(this,{xOffset:0,yOffset:0,color:`#0f0`,...r,width:n.width,height:n.height}))}static walls(t,{x:n,y:r,width:i,height:a}){return[new e(t,`left`,{x:n-1,y:r,width:1,height:a}),new e(t,`right`,{x:n+i,y:r,width:1,height:a}),new e(t,`top`,{x:n,y:r-1,width:i,height:1}),new e(t,`bottom`,{x:n,y:r+a,width:i,height:1})]}onUpdate(){}onDraw(){}},g0=class{constructor(e=64){this._activePairs=new Map,this._instanceIds=new WeakMap,this._nextId=1,this._spatial=new d0(e)}getElementId(e){let t=this._instanceIds.get(e);return t===void 0&&(t=this._nextId++,this._instanceIds.set(e,t)),t}pairKey(e,t){let n=this.getElementId(e),r=this.getElementId(t);return n<r?`${n} ${r}`:`${r} ${n}`}step(e){this._spatial.clear();for(let t=0;t<e.length;t+=1)this._spatial.insert(e[t]);let t=new Map,n=new Set;for(let r=0;r<e.length;r+=1){let i=e[r],a=i.Config.collisions;if(a?.Active&&a.Boxes.length!==0)for(let e=0;e<a.Boxes.length;e+=1){let r=a.Boxes[e],o=this._spatial.queryRect({x:r.XPos,y:r.YPos,width:r.Width,height:r.Height});for(let e=0;e<o.length;e+=1){let r=o[e];if(i===r)continue;let s=this.pairKey(i,r);n.has(s)||(n.add(s),a.collidesWithElement(r)&&(t.set(s,[i,r]),this._activePairs.has(s)?(i.Config.collisions?.onCollisionStay?.(r),r.Config.collisions?.onCollisionStay?.(i)):(i.Config.collisions?.onCollisionEnter?.(r),r.Config.collisions?.onCollisionEnter?.(i))))}}}let r=Array.from(this._activePairs.keys());for(let e=0;e<r.length;e+=1){let n=r[e];if(!t.has(n)){let e=this._activePairs.get(n);e[0].Config.collisions?.onCollisionExit?.(e[1]),e[1].Config.collisions?.onCollisionExit?.(e[0])}}this._activePairs=t}queryPoint(e,t,n,r=0xffffffff){let i=[];for(let a=0;a<e.length;a+=1){let o=e[a],s=o.Config.collisions;if(s?.Active&&(s.layer&r)!==0)for(let e=0;e<s.Boxes.length;e+=1){let r=s.Boxes[e];if(t>=r.XPos&&t<=r.X2Pos&&n>=r.YPos&&n<=r.Y2Pos){i.push(o);break}}}return i}queryRect(e,t,n=0xffffffff){let r=[],i=t.x+t.width,a=t.y+t.height;for(let o=0;o<e.length;o+=1){let s=e[o],c=s.Config.collisions;if(c?.Active&&(c.layer&n)!==0)for(let e=0;e<c.Boxes.length;e+=1){let n=c.Boxes[e];if(n.XPos<=i&&n.X2Pos>=t.x&&n.YPos<=a&&n.Y2Pos>=t.y){r.push(s);break}}}return r}raycast(e,t,n,r,i,a,o=0xffffffff){let s=Math.hypot(r,i);if(s===0)return null;let c=r/s,l=i/s,u=null;for(let r=0;r<e.length;r+=1){let i=e[r],s=i.Config.collisions;if(s?.Active&&(s.layer&o)!==0)for(let e=0;e<s.Boxes.length;e+=1){let r=s.Boxes[e],o=this.rayIntersectsAABB(t,n,c,l,r.XPos,r.YPos,r.X2Pos,r.Y2Pos);o!==null&&o>=0&&o<=a&&(!u||o<u.distance)&&(u={element:i,distance:o,x:t+c*o,y:n+l*o})}}return u}rayIntersectsAABB(e,t,n,r,i,a,o,s){let c=-1/0,l=1/0;if(n!==0){let t=(i-e)/n,r=(o-e)/n;c=Math.max(c,Math.min(t,r)),l=Math.min(l,Math.max(t,r))}else if(e<i||e>o)return null;if(r!==0){let e=(a-t)/r,n=(s-t)/r;c=Math.max(c,Math.min(e,n)),l=Math.min(l,Math.max(e,n))}else if(t<a||t>s)return null;return l>=Math.max(0,c)?c>=0?c:0:null}moveAndSlide(e,t,n,r,i={}){let a=e.Config.pos??(e.Config.pos={x:0,y:0}),o=e.Config.collisions,s=i.velocity?.vx??0,c=i.velocity?.vy??0,l=Math.max(0,Math.min(1,i.bounce??0)),u={x:a.x,y:a.y,vx:s,vy:c,onFloor:!1,onCeiling:!1,onWallLeft:!1,onWallRight:!1,colliders:[]};if(!o?.Active||o.Boxes.length===0)return a.x+=n,a.y+=r,u.x=a.x,u.y=a.y,u;let d=i.solidMask??o.mask,f=[];for(let n=0;n<t.length;n+=1){let r=t[n];if(r===e)continue;let i=r.Config.collisions;i?.Active&&i.Boxes.length>0&&(i.layer&d)!==0&&f.push(r)}let p=1/0;for(let e=0;e<o.Boxes.length;e+=1){let t=o.Boxes[e];t.Width>0&&(p=Math.min(p,t.Width)),t.Height>0&&(p=Math.min(p,t.Height))}let m=Number.isFinite(p)?Math.max(1,p*.5):Math.max(Math.abs(n),Math.abs(r),1),h=Math.max(1,Math.ceil(Math.max(Math.abs(n),Math.abs(r))/m)),g=n/h,_=r/h,v=new Set,y=e=>{v.has(e)||(v.add(e),u.colliders.push(e))};for(let e=0;e<h;e+=1){if(g!==0){a.x+=g;let e=this.resolveSlopes(o.Boxes,f,a,y,`x`,g);e.snapped&&(u.onFloor=!0),(this.resolveAxis(o.Boxes,f,a,`x`,g,y)||e.wall)&&(g>0?u.onWallRight=!0:u.onWallLeft=!0,s=l>0?-s*l:0,g=l>0?-g*l:0)}_!==0&&(a.y+=_,_>0&&this.resolveSlopes(o.Boxes,f,a,y,`y`,_).snapped?(u.onFloor=!0,_=c=0):this.resolveAxis(o.Boxes,f,a,`y`,_,y)&&(_>0?u.onFloor=!0:u.onCeiling=!0,c=l>0?-c*l:0,_=l>0?-_*l:0))}if(!u.onFloor&&!u.onCeiling&&r>=0&&n!==0){let e=Math.abs(n)+2;this.snapDownToSlope(o.Boxes,f,a,e,y)&&(u.onFloor=!0,c=0)}return i.velocity&&(i.velocity.vx=s,i.velocity.vy=c),u.x=a.x,u.y=a.y,u.vx=s,u.vy=c,u}resolveAxis(e,t,n,r,i,a){let o=!1;for(let s=0;s<t.length;s+=1){let c=t[s],l=c.Config.collisions.Boxes;for(let t=0;t<e.length;t+=1){let s=e[t];for(let e=0;e<l.length;e+=1){let t=l[e];t.Slope||t.OneWay&&(r!==`y`||i<=0||s.Y2Pos-i>t.YPos+.5)||s.XPos<t.X2Pos&&s.X2Pos>t.XPos&&s.YPos<t.Y2Pos&&s.Y2Pos>t.YPos&&(o=!0,a(c),r===`x`?n.x+=i>0?t.XPos-s.X2Pos:t.X2Pos-s.XPos:n.y+=i>0?t.YPos-s.Y2Pos:t.Y2Pos-s.YPos)}}}return o}resolveSlopes(e,t,n,r,i=`y`,a=0){let o=!1,s=!1;for(let c=0;c<t.length;c+=1){let l=t[c],u=l.Config.collisions.Boxes;for(let t=0;t<e.length;t+=1){let c=e[t];for(let e=0;e<u.length;e+=1){let t=u[e];if(!t.Slope||t.Width<=0||c.X2Pos<=t.XPos||c.XPos>=t.X2Pos||c.Y2Pos<=t.YPos||c.YPos>=t.Y2Pos)continue;let d=this.slopeSurfaceY(t,c.XPos,c.X2Pos),f=c.Y2Pos-d;f<=0||(i===`x`&&f>Math.abs(a)*(t.Height/t.Width)+4?(s=!0,r(l),t.Slope===`right`?n.x+=t.X2Pos-c.XPos:n.x+=t.XPos-c.X2Pos):(n.y-=f,o=!0,r(l)))}}}return{snapped:o,wall:s}}slopeSurfaceY(e,t,n){let r=((e.Slope===`right`?Math.min(n,e.X2Pos):Math.max(t,e.XPos))-e.XPos)/e.Width,i=Math.min(1,Math.max(0,e.Slope===`right`?r:1-r));return e.Y2Pos-i*e.Height}snapDownToSlope(e,t,n,r,i){let a=1/0,o=null;for(let n=0;n<t.length;n+=1){let i=t[n],s=i.Config.collisions.Boxes;for(let t=0;t<e.length;t+=1){let n=e[t];for(let e=0;e<s.length;e+=1){let t=s[e];if(!t.Slope||t.Width<=0||n.X2Pos<=t.XPos||n.XPos>=t.X2Pos)continue;let c=this.slopeSurfaceY(t,n.XPos,n.X2Pos)-n.Y2Pos;c>=0&&c<=r&&c<a&&(a=c,o=i)}}}return o&&a>0&&(n.y+=a),o&&i(o),o!==null}},_0=class{constructor(e={}){this.impulseVx=0,this.impulseVy=0,this.impulseDamping=10,this.vx=e.vx??0,this.vy=e.vy??0,this.gravityX=e.gravityX??0,this.gravityY=e.gravityY??0,this.frictionX=e.frictionX??0,this.frictionY=e.frictionY??0,this.bounce=e.bounce??0,this.maxSpeedX=e.maxSpeedX,this.maxSpeedY=e.maxSpeedY,this.solidMask=e.solidMask}step(e,t,n,r=new g0){if(this.vx+=this.gravityX*n,this.vy+=this.gravityY*n,this.frictionX>0&&this.vx!==0){let e=this.frictionX*n;this.vx=Math.abs(this.vx)<=e?0:this.vx-Math.sign(this.vx)*e}if(this.frictionY>0&&this.vy!==0){let e=this.frictionY*n;this.vy=Math.abs(this.vy)<=e?0:this.vy-Math.sign(this.vy)*e}this.maxSpeedX!==void 0&&(this.vx=Math.max(-this.maxSpeedX,Math.min(this.maxSpeedX,this.vx))),this.maxSpeedY!==void 0&&(this.vy=Math.max(-this.maxSpeedY,Math.min(this.maxSpeedY,this.vy)));let i=r.moveAndSlide(e,t,(this.vx+this.impulseVx)*n,(this.vy+this.impulseVy)*n,{solidMask:this.solidMask,bounce:this.bounce,velocity:this});return this.decayImpulse(n),i}applyImpulse(e,t){this.impulseVx+=e,this.impulseVy+=t}decayImpulse(e){let t=Math.exp(-Math.max(0,this.impulseDamping)*e);this.impulseVx=Math.abs(this.impulseVx*t)<.5?0:this.impulseVx*t,this.impulseVy=Math.abs(this.impulseVy*t)<.5?0:this.impulseVy*t}stepTopDown(e,t,n,r,i,a=new g0){this.vx=r,this.vy=i;let o=(this.vx+this.impulseVx)*n,s=(this.vy+this.impulseVy)*n,c=a.moveAndSlide(e,t,o,s,{solidMask:this.solidMask,bounce:this.bounce});return this.decayImpulse(n),c}};function v0(e){if(!e||typeof e!=`object`||Array.isArray(e))return!1;let t=Object.getPrototypeOf(e);return t!==Object.prototype&&t!==null?!1:Object.entries(e).every(([e,t])=>{if(!Number.isFinite(t))return!1;switch(e){case`vx`:case`vy`:case`gravityX`:case`gravityY`:return!0;case`frictionX`:case`frictionY`:case`maxSpeedX`:case`maxSpeedY`:return t>=0;case`bounce`:return t>=0&&t<=1;case`solidMask`:return Number.isSafeInteger(t)&&t>=0&&t<=0xffffffff;default:return!1}})}var y0=class{constructor(e,t,n){this.canvas=e,this.discard=t,this.notify=n,this.lost=!1,this.failures=0,this.disposed=!1,this.loss=e=>{e.preventDefault(),this.lost=!0,this.discard(),this.report({kind:`context-lost`,failures:this.failures,recovery:`Waiting for WebGL restoration. If the device stays unavailable, check hardware acceleration and remount the view.`})},this.restored=()=>{this.lost=!1,this.failures=0},e.addEventListener(`webglcontextlost`,this.loss),e.addEventListener(`webglcontextrestored`,this.restored)}get diagnostic(){return this.issue}report(e){let t=this.issue?.kind!==e.kind;if(this.issue=e,t||e.failures===120){if(this.notify)try{this.notify(e)}catch(e){console.error(`Maverick draw diagnostic callback failed`,e)}else console.warn(`Maverick`,e.kind,e.recovery,e.cause)}}attempt(e){if(this.lost||this.disposed||this.failures>=120)return!1;try{return e(),!this.lost&&(this.issue=void 0,this.failures=0,!0)}catch(e){return this.discard(),this.report({kind:`draw-failed`,cause:e,failures:++this.failures,recovery:this.failures<120?`Retrying drawing on the next frame without updating simulation.`:`Correct the draw error and call game.retryDraw() to resume.`}),!1}}draw(e){this.pending||this.attempt(e)}submit(e,t){return this.pending||this.disposed||t?.aborted?Promise.reject(Error(`View unavailable or busy`)):this.attempt(e)?Promise.resolve():new Promise((n,r)=>{let i=()=>{t?.removeEventListener(`abort`,a),this.pending=void 0},a=()=>{i(),r(new DOMException(`Draw cancelled`,`AbortError`))};this.pending={draw:e,cancel:a,done:()=>{i(),n()}},t?.addEventListener(`abort`,a,{once:!0}),(this.disposed||t?.aborted)&&a()})}resume(e){if(!this.issue&&!this.pending)return!1;let t=this.pending;return this.attempt(t?.draw??e)&&t?.done(),!0}retry(){this.failures=0}cancel(){this.pending?.cancel()}dispose(){this.disposed=!0,this.cancel(),this.canvas.removeEventListener(`webglcontextlost`,this.loss),this.canvas.removeEventListener(`webglcontextrestored`,this.restored)}},b0=class{constructor(e){this.isHovered=!1,this.isPressed=!1,this.isFocused=!1,this.id=e.id,this.bounds={...e.bounds},this.visible=e.visible??!0,this.enabled=e.enabled??!0,this.zIndex=e.zIndex??0,this.focusOrder=e.focusOrder,this.consumePointer=e.consumePointer??!0,this.ariaLabel=e.ariaLabel}containsPoint(e,t){return e>=this.bounds.x&&e<=this.bounds.x+this.bounds.width&&t>=this.bounds.y&&t<=this.bounds.y+this.bounds.height}},x0=class extends b0{constructor(e){super(e),this.label=e.label,this.font=e.font??{family:`sans-serif`,size:`14px`,weight:`bold`},this.colors={normal:e.colors?.normal??`#1e293b`,hover:e.colors?.hover??`#334155`,pressed:e.colors?.pressed??`#0f172a`,disabled:e.colors?.disabled??`#475569`,border:e.colors?.border??`#94a3b8`,text:e.colors?.text??`#f8fafc`,disabledText:e.colors?.disabledText??`#94a3b8`},e.onClick&&(this.onClick=e.onClick)}onKeyDown(e){return!this.visible||!this.enabled?!1:e===`Enter`||e===` `?(this.onClick?.(),!0):!1}draw(e){if(!this.visible)return;let t=e.Draw,n=this.colors.normal;this.enabled?this.isPressed?n=this.colors.pressed:this.isHovered&&(n=this.colors.hover):n=this.colors.disabled,t.fillStyle=n,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#38bdf8`:this.colors.border,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),e.drawTextBlock(this.label,this.bounds,{...this.font,color:this.enabled?this.colors.text:this.colors.disabledText},{align:`center`,valign:`middle`,wrap:!1})}},S0=class extends b0{constructor(e){super({consumePointer:!1,...e}),this._value=Math.min(1,Math.max(0,e.value??0)),this.trackColor=e.trackColor??`#1e293b`,this.fillColor=e.fillColor??`#22c55e`,this.borderColor=e.borderColor??`#64748b`}get Value(){return this._value}set Value(e){this._value=Math.min(1,Math.max(0,e))}draw(e){if(!this.visible)return;let t=e.Draw;t.fillStyle=this.trackColor,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);let n=Math.round(this.bounds.width*this._value);n>0&&(t.fillStyle=this.fillColor,t.fillRect(this.bounds.x,this.bounds.y,n,this.bounds.height)),t.strokeStyle=this.borderColor,t.lineWidth=1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height)}},C0=class extends b0{constructor(e){super({consumePointer:!1,...e}),this._children=[],this.direction=e.direction??`vertical`,this.spacing=e.spacing??8,this.padding=e.padding??0}get Children(){return this._children}addChild(e){this._children.push(e),this.layout()}layout(){let e=this.bounds.x+this.padding,t=this.bounds.y+this.padding;for(let n of this._children)n.bounds.x=e,n.bounds.y=t,this.direction===`vertical`?t+=n.bounds.height+this.spacing:e+=n.bounds.width+this.spacing}draw(e){if(this.visible)for(let t of this._children)t.draw(e)}};function w0(e,t,n=0){if(!Array.isArray(e)||!e.length||e.some(e=>typeof e!=`string`||!e.trim())||![`dropdown`,`tabs`,`segments`,`radio`].includes(t)||!Number.isSafeInteger(n)||n<0||n>=e.length)throw RangeError(`Invalid selection options, mode or index`)}var T0=class extends b0{constructor(e){super(e),this.open=!1,w0(e.options,e.mode,e.selected),this.options=Object.freeze([...e.options]),this.mode=e.mode,this.index=this.cursor=e.selected??0,this.change=e.onChange,this.button=new x0({...e,label:``})}get selected(){return this.index}get expanded(){return this.visible&&this.enabled&&this.open}select(e){if(!Number.isSafeInteger(e)||e<0||e>=this.options.length)throw RangeError(`Invalid option`);this.open=!1,this.cursor=e,this.index!==e&&(this.index=e,this.change?.(e))}onBlur(){this.open=!1,this.cursor=this.index}containsPoint(e,t){let n=this.bounds;return e>=n.x&&e<n.x+n.width&&t>=n.y&&t<n.y+n.height*(this.open?this.options.length+1:1)}onPointerUp(e,t){if(!this.containsPoint(e,t))return;let n=this.bounds;if(this.mode===`dropdown`){let e=Math.floor((t-n.y)/n.height);e?this.select(e-1):(this.cursor=this.index,this.open=!this.open)}else this.select(Math.floor((e-n.x)*this.options.length/n.width))}onKeyDown(e){if(!this.visible||!this.enabled)return!1;if(e===`Escape`&&this.open)return this.onBlur(),!0;if(e===`Enter`||e===` `)return this.mode===`dropdown`&&!this.open?this.open=!0:this.select(this.cursor),!0;let t=this.options.length;switch(e){case`Home`:this.cursor=0;break;case`End`:this.cursor=t-1;break;case`ArrowLeft`:case`ArrowUp`:this.cursor=(this.cursor+t-1)%t;break;case`ArrowRight`:case`ArrowDown`:this.cursor=(this.cursor+1)%t;break;default:return!1}return this.open||this.select(this.cursor),!0}draw(e){if(!this.visible)return;let{x:t,y:n,width:r,height:i}=this.bounds,a=this.mode===`dropdown`,o=a?r:r/this.options.length,s=this.button;s.enabled=this.enabled;for(let r=a?-1:0;r<(a&&!this.open?0:this.options.length);r++){let c=r===this.index,l=this.mode===`radio`?c?`● `:`○ `:``;s.label=r<0?this.options[this.index]+(this.open?` ▴`:` ▾`):l+this.options[r],s.bounds={x:t+(a?0:r*o),y:n+(a?r+1:0)*i,width:o,height:i},s.isPressed=c,s.isFocused=this.isFocused&&(a&&!this.open?r<0:r===this.cursor),s.draw(e),c&&this.mode===`tabs`&&e.drawRect(s.bounds.x,n+i-3,o,3,s.colors.text)}}},E0=class extends b0{constructor(e){super(e),this.value=e.value??``,this.placeholder=e.placeholder??``,this.maxLength=e.maxLength??64,this.onChange=e.onChange,this.onSubmit=e.onSubmit}onKeyDown(e){if(e===`Backspace`){if(this.value.length>0){let e=this.value.length-1,t=typeof Intl.Segmenter==`function`?new Intl.Segmenter().segment(this.value).containing(e)?.index:void 0;this.value=t===void 0?Array.from(this.value).slice(0,-1).join(``):this.value.slice(0,t),this.onChange?.(this.value)}return!0}return e===`Enter`?(this.onSubmit?.(this.value),!0):Array.from(e).length===1&&this.value.length+e.length<=this.maxLength&&(this.value+=e,this.onChange?.(this.value),!0)}draw(e){if(!this.visible)return;let t=e.Draw;t.fillStyle=`#0f172a`,t.fillRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.strokeStyle=this.isFocused?`#00d4ff`:`#475569`,t.lineWidth=this.isFocused?2:1,t.strokeRect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height);let n=this.value||this.placeholder,r=this.value?`#f8fafc`:`#64748b`;if(e.drawText(n,{x:this.bounds.x+8,y:this.bounds.y+8},{family:`sans-serif`,size:`14px`,color:r}),this.isFocused){let e=typeof t.measureText==`function`?t.measureText(this.value).width:this.value.length*8,n=Math.min(this.bounds.x+this.bounds.width-4,this.bounds.x+10+e);t.save(),t.fillStyle=`#facc15`,t.fillRect(n,this.bounds.y+4,2,Math.max(1,this.bounds.height-8)),t.restore()}}},ev=class extends b0{constructor(e){super({consumePointer:!1,...e}),this._scrollY=0,this._children=[],this.contentHeight=e.contentHeight??e.bounds.height}get ScrollY(){return this._scrollY}get Children(){return this._children}addChild(e){this._children.push(e)}scrollTo(e){let t=Math.max(0,this.contentHeight-this.bounds.height);this._scrollY=Math.min(t,Math.max(0,e))}scrollBy(e){this.scrollTo(this._scrollY+e)}draw(e){if(!this.visible)return;let t=e.Draw;t.save(),t.beginPath(),t.rect(this.bounds.x,this.bounds.y,this.bounds.width,this.bounds.height),t.clip(),t.translate(0,-this._scrollY);for(let t=0;t<this._children.length;t+=1)this._children[t].draw(e);t.restore()}},tv=class{constructor(e){this.onModalChange=e,this._nodes=new Map,this._focusedNode=null,this._modals=[]}get HasModal(){return this._modals.length>0}pushModal(e){if(!e.length||e.some(e=>this._nodes.get(e.id)!==e))throw Error(`Modal nodes must be registered UI roots.`);let t={nodes:new Set(e),previous:this._focusedNode};this.cancelPointer();for(let e of this.getSortedNodesTopFirst())e.isHovered=!1;this._modals.push(t),this._modals.length===1&&this.onModalChange?.(!0),this.setFocus(null),this.focusNext();let n=!1;return()=>{if(n)return;n=!0;let e=this._modals.indexOf(t);if(e<0)return;let r=e===this._modals.length-1;if(this._modals.splice(e,1),this.HasModal||this.onModalChange?.(!1),!r){let n=this._modals[e];n&&(n.previous=t.previous)}else this.setFocus(t.previous&&this.isAvailable(t.previous)?t.previous:null),!this._focusedNode&&this.HasModal&&this.focusNext()}}inputRoots(){let e=this._modals[this._modals.length-1];return Array.from(this._nodes.values()).filter(t=>!e||e.nodes.has(t))}isAvailable(e){let t=n=>n.visible&&n.enabled&&(n===e||(n instanceof C0||n instanceof ev)&&n.Children.some(t));return this.inputRoots().some(t)}has(e){return this._nodes.has(e)}add(e){if(this._nodes.has(e.id))throw Error(`UI node '${e.id}' already exists.`);this._nodes.set(e.id,e)}get(e){let t=this._nodes.get(e);if(!t)throw Error(`UI node '${e}' not found.`);return t}remove(e){let t=this._nodes.get(e);if(!t)return!1;let n=e=>e===this._focusedNode||(e instanceof C0||e instanceof ev)&&e.Children.some(n);return t.isPressed&&(t.isPressed=!1,t.onPointerCancel?.()),n(t)&&this.setFocus(null),this._nodes.delete(e)}clear(){this.cancelPointer(),this.setFocus(null),this._nodes.clear();let e=this.HasModal;this._modals=[],e&&this.onModalChange?.(!1)}setFocus(e){if(!(e&&this.HasModal&&!this.isAvailable(e))){if(e)for(let t of this.inputRoots()){if(!(t instanceof ev)||!t.Children.includes(e))continue;let n=e.bounds.y-t.bounds.y,r=n+e.bounds.height;n<t.ScrollY?t.scrollTo(n):r>t.ScrollY+t.bounds.height&&t.scrollTo(r-t.bounds.height)}this._focusedNode&&this._focusedNode!==e&&(this._focusedNode.isFocused=!1,this._focusedNode.onBlur?.()),this._focusedNode=e,e&&(e.isFocused=!0)}}getSortedNodesTopFirst(){let e=[],t=this.inputRoots(),n=t=>{if(e.push(t),t instanceof C0)for(let e of t.Children)n(e)};for(let e of t)n(e);return e.sort((e,t)=>this.order(t)-this.order(e))}order(e){return e instanceof T0&&e.expanded?1/0:e.zIndex}handlePointerMove(e,t){let n=this.HasModal,r=this.getSortedNodesTopFirst(),i=!1;for(let n of r){let r=!i&&n.visible&&n.enabled&&n.containsPoint(e,t);r&&!n.isHovered?(n.isHovered=!0,n.onPointerEnter?.()):!r&&n.isHovered&&(n.isHovered=!1,n.onPointerLeave?.()),r&&n.onPointerMove?.(e,t),r&&n.consumePointer&&(i=!0)}return i||n||this.HasModal}handlePointerDown(e,t){let n=this.getSortedNodesTopFirst();for(let r of n)if(r.visible&&r.enabled&&r.containsPoint(e,t)&&r.consumePointer)return r.isPressed=!0,this.setFocus(r),r.onPointerDown?.(e,t),!0;return this.setFocus(null),this.HasModal}handlePointerUp(e,t){let n=this.HasModal,r=this.getSortedNodesTopFirst(),i=!1;for(let n of r){let r=n.isPressed;n.isPressed=!1,r&&(!n.visible||!n.enabled||!n.containsPoint(e,t)?(n.onPointerCancel?.(),i||=n.consumePointer):(n.onPointerUp?.(e,t),n.onClick?.(),n.consumePointer&&(i=!0)))}return i||n||this.HasModal}cancelPointer(){for(let e of this.getSortedNodesTopFirst())e.isPressed&&e.onPointerCancel?.(),e.isPressed=!1}focusNext(e=!1){let t=[],n=e=>{if(e.visible&&e.enabled&&(e.onKeyDown&&t.push(e),e instanceof C0||e instanceof ev))for(let t of e.Children)n(t)};for(let e of this.inputRoots())n(e);if(t.sort((e,t)=>(e.focusOrder??2**53-1)-(t.focusOrder??2**53-1)),!t.length)return this.setFocus(null),this.HasModal;let r=t.indexOf(this._focusedNode),i=r<0?e?t.length-1:0:(r+(e?-1:1)+t.length)%t.length;return this.setFocus(t[i]),!0}handleKeyDown(e,t=!1){let n=this.HasModal;return e===`Tab`?this.focusNext(t):(this._focusedNode&&!this.isAvailable(this._focusedNode)&&this.setFocus(null),this._focusedNode?!!this._focusedNode.onKeyDown?.(e)||n||this.HasModal:n||this.HasModal)}draw(e){let t=Array.from(this._nodes.values()).sort((e,t)=>this.order(e)-this.order(t));for(let n of t)n.draw(e)}},nv=new WeakMap;function rv(e){return Array.from(e.querySelectorAll(`button,input,select,[tabindex]`)).filter(e=>e.tabIndex>=0&&!e.matches(`:disabled`)&&!e.closest(`[hidden],[inert]`)&&(typeof e.checkVisibility!=`function`||e.checkVisibility({visibilityProperty:!0})))}function iv(e){for(let t of Array.from(nv.get(e)??[]))if(t.isConnected&&rv(t).length)return!0;return!1}var av;{let e=av||={};e[e.unknown=0]=`unknown`,e[e.left=1]=`left`,e[e.right=2]=`right`,e[e.middle=3]=`middle`,e[e.back=4]=`back`,e[e.forward=5]=`forward`}function ov(e,t,n,r){function i(t){let n=av.unknown;t.button===0||t.buttons===1?n=av.left:t.button===2||t.buttons===2?n=av.right:t.button===1||t.buttons===4?n=av.middle:t.button===3||t.buttons===8?n=av.back:(t.button===4||t.buttons===16)&&(n=av.forward);let r=e.Viewport.clientToLogical(t.clientX,t.clientY);return{button:n,withCtrlKey:t.ctrlKey,withAltKey:t.altKey,withMetaKey:t.metaKey,withShiftKey:t.shiftKey,x:Math.round(r.x),y:Math.round(r.y)}}function a(e){return{key:e.key,code:e.code,repeat:e.repeat,withCtrlKey:e.ctrlKey,withAltKey:e.altKey,withMetaKey:e.metaKey,withShiftKey:e.shiftKey}}let o=!1,s=new Map,c=new Set,l=new Map,u=new Map,d=null,f=()=>{s.clear(),c.clear(),l.clear(),u.clear(),d=null,o=!1},p=t=>{if(e.IsLoading||e.IsReplaying)return;if(t.preventDefault(),o||e.Scenes.HasModal){o=!1;return}let n=e.Viewport.clientToLogical(t.clientX,t.clientY);e.UI.handlePointerMove(n.x,n.y)||(e.Logger.debug(`Mouse button ${t.button} clicked at x${t.clientX}:y${t.clientY}`),e.onMouseClick&&e.onMouseClick(i(t)))},m=e=>{e.preventDefault()},h=e=>{e.preventDefault()},g=()=>{r(!0),e.State.isPlaying=!0,e.Logger.debug(`Canvas gained focus`)},_=()=>{r(!1),e.Logger.debug(`Canvas lost focus`),n.clear(),e.Input.clearAll(),f(),e.UI.cancelPointer(),e.UI.setFocus(null),e.State.isPlaying=!1},v=t=>{if(e.IsLoading||e.IsReplaying)return;let n=e.Viewport.clientToLogical(t.clientX,t.clientY);e.Scenes.dispatchInput(t)||e.UI.handlePointerMove(n.x,n.y)},y=n=>{if(e.IsLoading||e.IsReplaying)return;n.preventDefault(),o=e.UI.HasModal,typeof t.focus==`function`&&t.focus({preventScroll:!0}),r(!0),e.Sounds.unlock();let a=i(n),s=e.Scenes.InputRevision;e.Scenes.dispatchInput(n)?(l.set(n.button,s),o=!0):e.UI.handlePointerDown(a.x,a.y)?o=!0:(e.Input.setMouseButtonState(a.button,!0),e.Logger.debug(`Mouse button ${n.button} held down at x${n.clientX}:y${n.clientY}`),e.onMouseDown&&e.onMouseDown(a))},b=t=>{if(e.IsLoading||e.IsReplaying)return;t.preventDefault(),o||=e.UI.HasModal;let n=i(t);e.Input.setMouseButtonState(n.button,!1);let r=l.get(t.button);l.delete(t.button),r!==void 0&&r!==e.Scenes.InputRevision||e.Scenes.dispatchInput(t)||r!==void 0||(e.UI.handlePointerUp(n.x,n.y)?o=!0:(e.Logger.debug(`Mouse button ${t.button} released at x${t.clientX}:y${t.clientY}`),e.onMouseUp&&e.onMouseUp(n)))},x=t=>{if(e.IsLoading||e.IsReplaying)return;e.Sounds.unlock();let r=t.code||t.key;if(s.has(r)&&t.repeat){t.preventDefault();return}e.Scenes.HasModal&&e.Input.setKeyState(t.key,!0);let i=e.Scenes.InputRevision;if(e.Scenes.dispatchInput(t))s.set(r,i),t.preventDefault();else{if(e.UI.HasModal)e.Input.setKeyState(t.key,!0);else if(t.key===`Tab`&&iv(e)||e.Input.isKeyBlocked(t.key))return;e.UI.handleKeyDown(t.key,t.shiftKey)||c.has(r)?(c.add(r),t.key!==`Tab`&&(t.ctrlKey||t.metaKey||t.altKey)||t.preventDefault()):(n.add(t.key),e.Input.setKeyState(t.key,!0),e.onKeyDown&&e.onKeyDown(a(t)))}},S=t=>{if(n.delete(t.key),e.Input.setKeyState(t.key,!1),t.key.length===1){let r=t.key.toLowerCase(),i=t.key.toUpperCase();n.delete(r),n.delete(i),e.Input.setKeyState(r,!1),e.Input.setKeyState(i,!1)}},C=t=>{if(e.IsLoading||e.IsReplaying||(S(t),c.delete(t.code||t.key)))return;let n=s.get(t.code||t.key),r=s.delete(t.code||t.key);r&&n!==e.Scenes.InputRevision||!e.Scenes.dispatchInput(t)&&!r&&!e.UI.HasModal&&e.onKeyUp&&e.onKeyUp(a(t))},w=t=>{e.IsLoading||e.IsReplaying||(s.delete(t.code||t.key),c.delete(t.code||t.key),S(t))};r(typeof document<`u`&&document.activeElement===t),t.style&&(t.style.touchAction=`none`);let T=t=>{if(e.IsLoading||e.IsReplaying)return;let n=e.Scenes.InputRevision;if(e.Scenes.dispatchInput(t)){for(let e=0;e<t.changedTouches.length;++e)u.set(t.changedTouches[e].identifier,n);t.preventDefault()}else{t.preventDefault(),e.Sounds.unlock();for(let n=0;n<t.changedTouches.length;n+=1){let r=t.changedTouches[n],i=e.Viewport.clientToLogical(r.clientX,r.clientY);d===null&&e.UI.handlePointerDown(i.x,i.y)?(d=r.identifier,e.UI.HasModal&&e.Input.setTouchPoint(r.identifier,i.x,i.y,!0)):e.Input.setTouchPoint(r.identifier,i.x,i.y,!0)}}},E=t=>{for(let n=0;n<t.changedTouches.length;++n){let r=u.get(t.changedTouches[n].identifier);if(r!==void 0&&r!==e.Scenes.InputRevision)return!0}return!1},D=t=>{if(!(e.IsLoading||e.IsReplaying)){if(E(t)||e.Scenes.dispatchInput(t))t.preventDefault();else{t.preventDefault();for(let n=0;n<t.changedTouches.length;n+=1){let r=t.changedTouches[n],i=e.Viewport.clientToLogical(r.clientX,r.clientY);u.has(r.identifier)||(r.identifier===d?e.UI.handlePointerMove(i.x,i.y):e.Input.setTouchPoint(r.identifier,i.x,i.y,!0))}}}},O=t=>{if(e.IsLoading||e.IsReplaying)return;t.type===`touchend`&&e.Sounds.unlock();let n=E(t)||e.Scenes.dispatchInput(t);t.preventDefault();for(let r=0;r<t.changedTouches.length;r+=1){let i=t.changedTouches[r],a=e.Viewport.clientToLogical(i.clientX,i.clientY);u.delete(i.identifier),e.Input.setTouchPoint(i.identifier,a.x,a.y,!1),i.identifier===d&&(d=null,n||t.type===`touchcancel`?e.UI.cancelPointer():e.UI.handlePointerUp(a.x,a.y))}};return t.addEventListener(`click`,p),t.addEventListener(`contextmenu`,m),t.addEventListener(`dblclick`,h),t.addEventListener(`focus`,g),t.addEventListener(`blur`,_),t.addEventListener(`mousemove`,v),t.addEventListener(`mousedown`,y),t.addEventListener(`mouseup`,b),t.addEventListener(`keydown`,x),t.addEventListener(`keyup`,C),t.addEventListener(`touchstart`,T,{passive:!1}),t.addEventListener(`touchmove`,D,{passive:!1}),t.addEventListener(`touchend`,O,{passive:!1}),t.addEventListener(`touchcancel`,O,{passive:!1}),typeof window<`u`&&(window.addEventListener(`blur`,_),window.addEventListener(`keyup`,w)),{clearCaptured:f,dispose:function(){r(!1),typeof window<`u`&&(window.removeEventListener(`blur`,_),window.removeEventListener(`keyup`,w)),t.removeEventListener(`click`,p),t.removeEventListener(`contextmenu`,m),t.removeEventListener(`dblclick`,h),t.removeEventListener(`focus`,g),t.removeEventListener(`blur`,_),t.removeEventListener(`mousemove`,v),t.removeEventListener(`mousedown`,y),t.removeEventListener(`mouseup`,b),t.removeEventListener(`keydown`,x),t.removeEventListener(`keyup`,C),t.removeEventListener(`touchstart`,T),t.removeEventListener(`touchmove`,D),t.removeEventListener(`touchend`,O),t.removeEventListener(`touchcancel`,O)}}}function sv(e){return{async load(t,n,r,i,a){if(t===`image`){if(e.Sprites.hasSource(n))throw Error(`Duplicate sprite source`);let t=e.Sprites.addSource(n,r),o=()=>{e.Sprites.hasSource(n)&&e.Sprites.unload(n)};i.addEventListener(`abort`,o);try{return await e.Sprites.preload(n),a(),await t.image?.decode?.(),t.image}catch(e){throw i.aborted||o(),e}finally{i.removeEventListener(`abort`,o)}}if(t===`audio`){if(e.Sounds.getSourceRegistration(n))throw Error(`Duplicate sound source`);e.Sounds.addSource(n,r);let t=e.Sounds.getSourceRegistration(n),a=()=>{t===e.Sounds.getSourceRegistration(n)&&e.Sounds.unload(n)};i.addEventListener(`abort`,a);try{return await e.Sounds.preload(n,i),t}catch(e){throw a(),e}finally{i.removeEventListener(`abort`,a)}}if(t===`font`){if(e.Fonts.has(n))throw Error(`Duplicate font`);let t=await new FontFace(n,`url(`+JSON.stringify(r)+`)`).load();return i.aborted||(document.fonts.add(t),e.Fonts.add(n,{family:n})),t}let o=await fetch(r,{signal:i});if(!o.ok)throw Error(`HTTP `+o.status);return a(),o.json()},alias(t,n,r,i){return t===`audio`?e.Sounds.aliasLoaded(n,r):(t===`image`&&e.Sprites.aliasLoaded(n,r),i)},release(t,n,r){t===`image`&&e.Sprites.hasSource(n)&&e.Sprites.getSource(n)===r&&e.Sprites.unload(n),t===`audio`&&e.Sounds.getSourceRegistration(n)===r&&e.Sounds.unload(n),t===`font`&&document.fonts.delete(r)&&e.Fonts.remove(n)}}}function cv(e={}){return{vignette:Math.min(1,Math.max(0,e.vignette??0)),glow:Math.min(1,Math.max(0,e.glow??0)),tint:e.tint??`#ffffff`}}var lv={showCollisions:!1,showPerfStats:!1,fps:60,width:360,height:270},uv=class{get Three(){return this._native?.view??null}get surface(){if(!this._native)throw Error(`A mounted Three.js viewport is required.`);return this._native}get Draw(){return this.surface.draw}draw3D(e){this.surface.draw3D(e)}applyLighting(...e){this.surface.lighting(...e)}discardFrame(){this._native?.discard()}constructor(e,t,n=lv){this._canvas=null,this._native=null,this._postProcess=cv(),this._resizeParticipants=new Set,this._id=Math.round(Math.random()*1e3),this._config={...lv,...n},this._canvas=null,this._logger=t,this._sprites=e,this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio?window.devicePixelRatio:1),this._logger.debug(`GameViewport id#${this._id} created`)}get Config(){return this._config}get DevicePixelRatio(){return this._dpr}get Canvas(){return this._canvas}onResize(e){return this._resizeParticipants.add(e),()=>this._resizeParticipants.delete(e)}setRenderScale(e){if(!Number.isFinite(e)||e<=0||e>1)throw RangeError(`Invalid render scale`);let t=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio||1);this._dpr!==t*e&&(this._dpr=t*e,this.sizeBuffers(this._config.width??360,this._config.height??270))}resize(e,t){if(![e,t].every(Number.isFinite)||e<=0||t<=0)throw Error(`Viewport dimensions must be positive finite numbers.`);let n=Array.from(this._resizeParticipants,n=>n({width:e,height:t}));this._config.width=e,this._config.height=t,this.sizeBuffers(e,t);for(let e of n)e()}sizeBuffers(e,t){this._native?.resize(e,t,this._dpr)}openSurface(e){return b_(e,this._config.viewOptions)}attachCanvas(e){this._canvas&&this.detachCanvas(),this._dpr=this._config.dpr??(typeof window<`u`&&window.devicePixelRatio||1);let t=this.openSurface(e);try{t.resize(this._config.width??360,this._config.height??270,this._dpr)}catch(e){throw t.dispose(),e}this._native=t,this._canvas=e}detachCanvas(){let e=this._native;this._native=null,this._canvas=null,e?.dispose()}clear(){let e=this._config.width||0,t=this._config.height||0,n=this.Draw;n.clear(),n.fillStyle=this._config.bgColor||`blue`,n.fillRect(0,0,e,t)}setBlendMode(e){let t=this.Draw;t.globalCompositeOperation=e===`additive`?`lighter`:e===`multiply`?`multiply`:`source-over`}drawRect(e,t,n,r,i,a,o=1){let s=this.Draw;s.fillStyle=i,s.fillRect(e,t,n,r),a&&(s.strokeStyle=a,s.lineWidth=o,s.strokeRect(e,t,n,r))}drawCircle(e,t,n,r,i,a=1){let o=this.Draw;o.beginPath(),o.arc(e,t,n,0,Math.PI*2),o.fillStyle=r,o.fill(),i&&(o.strokeStyle=i,o.lineWidth=a,o.stroke())}drawLine(e,t,n,r,i,a=1){let o=this.Draw;o.beginPath(),o.moveTo(e,t),o.lineTo(n,r),o.strokeStyle=i,o.lineWidth=a,o.stroke()}setPostProcess(e){this._postProcess=cv(e)}get PostProcess(){return{...this._postProcess}}flush(){this._native?.flush(this._postProcess)}beginCamera(e){let t=this.Draw;t.save(),t.translate(e.viewportWidth/2,e.viewportHeight/2),t.scale(e.zoom,e.zoom),e.rotation!==0&&t.rotate(e.rotation),t.translate(-(e.x+e.ShakeOffset.x),-(e.y+e.ShakeOffset.y))}endCamera(){this.Draw.restore()}get PagePosition(){let e=this._canvas?.getBoundingClientRect();return{left:e?.left||0,top:e?.top||0,width:e?.width||this._config.width||0,height:e?.height||this._config.height||0}}clientToLogical(e,t){let n=this.PagePosition,r=this._config.width||1,i=this._config.height||1,a=n.width>0?r/n.width:1,o=n.height>0?i/n.height:1;return{x:(e-n.left)*a,y:(t-n.top)*o}}drawElement(e,t){let n=this.Draw,r=t??e.getWorldPosition(),i=e.Config.rotation??0,a=e.Config.flipX??!1,o=e.Config.flipY??!1,s=e.Config.alpha??1,c=i!==0||a||o||s!==1,l=e.Config.sprite;if(l){c&&typeof n.save==`function`&&(n.save(),n.globalAlpha*=s,n.translate(r.x,r.y),i!==0&&n.rotate(i),a||o)&&n.scale(a?-1:1,o?-1:1);let t=c?0:r.x,u=c?0:r.y;if(this._sprites.hasSprite(l)){let r=this._sprites.getSprite(l),i=this._sprites.getSource(r.source);if(i){let{x:a,y:o,width:s,height:c}=r.spriteCoordinates,l=e.Config.spriteScale??1,d=(r.scale??1)*l,f=t+r.renderOffset.x*l,p=u+r.renderOffset.y*l;n.drawImage(i,a,o,s,c,f,p,s*d,c*d)}}else{let e=this._sprites.getSource(l);e&&n.drawImage(e,t,u)}c&&typeof n.restore==`function`&&n.restore()}if(this._config.showCollisions&&e.Config.collisions?.Active)for(let t of e.Config.collisions.Boxes)n.beginPath(),n.strokeStyle=t.Color,n.rect(t.XPos,t.YPos,t.Width,t.Height),n.stroke()}drawText(e,t,n){let r=this.Draw;t||={x:0,y:0};let i=n.style||`normal`,a=n.variant||`normal`,o=n.weight||`normal`,s=n.size||`10px`,c=n.family||`Arial`,l=n.color||`#000`;r.font=`${i} ${a} ${o} ${s} ${c}`,r.textBaseline=`top`,r.fillStyle=l,r.fillText(e,t.x,t.y),n.stroke_width&&(r.strokeStyle=n.stroke_color||`#fff`,r.lineWidth=n.stroke_width,r.strokeText(e,t.x,t.y))}applyFontString(e){let t=e.style||`normal`,n=e.variant||`normal`,r=e.weight||`normal`,i=e.size||`10px`,a=e.family||`Arial`;this._native?.draw&&(this.Draw.font=`${t} ${n} ${r} ${i} ${a}`);let o=parseFloat(i);return Number.isFinite(o)&&o>0?o:10}measureLineWidth(e,t){return this._native?.draw&&typeof this._native?.draw.measureText==`function`?this._native?.draw.measureText(e).width:e.length*t*.6}measureText(e,t,n,r={}){let i=this.applyFontString(t),a=r.lineHeight??Math.ceil(i*1.25),o=r.wrap!==!1&&n!==void 0&&n>0,s=rl(e,o?n:Number.MAX_VALUE,Number.MAX_VALUE,{lineHeight:a,wrap:o},e=>this.measureLineWidth(e,i)),c=0,l=s.lines.map(e=>(c=Math.max(c,e.width),e.text));return{width:c,height:s.height,lines:l,lineHeight:a}}drawTextBlock(e,t,n,r={}){let i=this.Draw,a=this.measureText(e,n,t.width,r),o=this.applyFontString(n),s=r.align??`left`,c=r.valign??`top`,l=t.y;c===`middle`?l=t.y+(t.height-a.height)/2:c===`bottom`&&(l=t.y+t.height-a.height),i.textBaseline=`top`,i.fillStyle=n.color||`#000`;for(let e=0;e<a.lines.length;e+=1){let r=a.lines[e],c=this.measureLineWidth(r,o),u=t.x;s===`center`?u=t.x+(t.width-c)/2:s===`right`&&(u=t.x+t.width-c);let d=l+e*a.lineHeight;i.fillText(r,u,d),n.stroke_width&&(i.strokeStyle=n.stroke_color||`#fff`,i.lineWidth=n.stroke_width,i.strokeText(r,u,d))}}},dv={source:``,spriteCoordinates:{x:0,y:0,width:20,height:20},renderOffset:{x:0,y:0},scale:1},fv=class{get revision(){return this._revision}aliasLoaded(e,t){if(this.hasSource(t)||!this.getSource(e))throw Error(`Invalid image alias`);this._revision++,this.sources[t]=this.sources[e],this._loadPromises[t]=Promise.resolve()}constructor(e){this._revision=0,this._cacheBustToken=null,this._cacheBustParam=`v`,this.sources=Object.create(null),this.sprites=Object.create(null),this._logger=e,this._loadPromises=Object.create(null)}setCacheBust(e,t=`v`){this._cacheBustToken=e,this._cacheBustParam=t}addSource(e,t,n={}){let r=n0(t,n.cacheBust===!1?null:n.cacheBust??this._cacheBustToken,n.cacheBustParam??this._cacheBustParam);if(typeof Image>`u`){let t={path:r,image:null,state:`error`,error:`Image constructor is not available in this environment.`};return this.sources[e]=t,this._loadPromises[e]=Promise.reject(Error(t.error)),this._logger.warn(`Sprite source '${e}' could not load: Image API unavailable.`),t}let i=new Image,a={path:r,image:i,state:`loading`};return this._revision++,this.sources[e]=a,this._loadPromises[e]=new Promise((t,n)=>{i.onload=()=>{a.state=`ready`,this._logger.debug(`Sprite image source '${e}' is ready.`),t()},i.onerror=()=>{let t=`Failed to load sprite image source '${e}' from '${r}'.`;a.state=`error`,a.error=t,this._logger.warn(t),n(Error(t))},i.src=r,i.complete&&i.naturalWidth>0&&(a.state=`ready`,t())}),this._logger.debug(`Added Sprite image source '${e}'.`),a}getSource(e){let t=this.sources[e];return!t||!t.image?null:t.state===`ready`||t.image.complete&&t.image.naturalWidth>0?t.image:null}hasSource(e){return!!this.sources[e]}getSourceState(e){if(!this.sources[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this.sources[e].state}async preload(e){if(e!==void 0){if(!this._loadPromises[e])throw Error(`Sprite source ID '${e}' does not exist.`);return this._loadPromises[e]}await Promise.all(Object.values(this._loadPromises))}addSprite(e,t,n){if(!this.sources[t])throw Error(`Sprite source ID '${t}' does not exist`);this._revision++,this.sprites[e]={...dv,...n},this._logger.debug(`Generated new Sprite ID#'${e}'.`)}hasSprite(e){return!!this.sprites[e]}getSprite(e){if(!this.sprites[e])throw Error(`Sprite '${e}' does not exist.`);return this.sprites[e]}removeSprite(e){return this.sprites[e]?(this._revision++,delete this.sprites[e],!0):!1}unload(e){if(!this.sources[e])return!1;this._revision++,delete this.sources[e],delete this._loadPromises[e];let t=Object.keys(this.sprites);for(let n=0;n<t.length;n+=1){let r=t[n];this.sprites[r].source===e&&delete this.sprites[r]}return this._logger.debug(`Unloaded Sprite source '${e}'.`),!0}unloadAll(){this._revision++,this.sources=Object.create(null),this.sprites=Object.create(null),this._loadPromises=Object.create(null)}},pv=class{constructor(e){this._elements=Object.create(null),this._elementIndex=[],this._logger=e}add(e){let t=e.Config.name;if(this._elements[t])throw Error(`Element '${t}' already exists`);this._elements[t]=e,this._elementIndex.push(e),e.setWorldPositionResolver(e=>this.getWorldPosition(e)),this._logger.debug(`Added GameElement '${t}' to manager.`)}has(e){return!!this._elements[e]}get(e){if(!this._elements[e])throw Error(`Element ${e} not found`);return this._elements[e]}remove(e){let t=this._elements[e];return t?(delete this._elements[e],this._elementIndex=this._elementIndex.filter(e=>e!==t),t.setWorldPositionResolver(null),this._logger.debug(`Removed GameElement '${e}' from manager.`),!0):!1}clear(){for(let e=0;e<this._elementIndex.length;e+=1)this._elementIndex[e].setWorldPositionResolver(null);this._elements=Object.create(null),this._elementIndex=[],this._logger.debug(`Cleared all GameElements from manager.`)}get All(){return this._elementIndex}getWorldPosition(e){let t=typeof e==`string`?this.get(e):e,n=0,r=0,i=new Set;for(;t;){let e=t.Config.name;if(i.has(e))throw Error(`Cyclic parent hierarchy detected at element '${e}'.`);i.add(e),n+=t.Config.pos?.x??0,r+=t.Config.pos?.y??0,t=t.Config.parent?this.get(t.Config.parent):void 0}return{x:n,y:r}}update(e,t){for(let n=0;n<this._elementIndex.length;n+=1)if(this._elementIndex[n].onUpdate&&typeof this._elementIndex[n].onUpdate==`function`){let r=this._elementIndex[n];this.diagnostics?this.diagnostics.time(`update`,r.Config.name,()=>r.onUpdate(e,t)):r.onUpdate(e,t)}}drawElement(e,t,n){this.diagnostics?this.diagnostics.time(`draw`,e.Config.name,()=>e.onDraw(t,n)):e.onDraw(t,n)}redraw(e,t){for(let n=0;n<this._elementIndex.length;n+=1)this._elementIndex[n].onDraw&&typeof this._elementIndex[n].onDraw==`function`&&this.drawElement(this._elementIndex[n],e,t)}redrawSorted(e,t){let n=[...this._elementIndex].sort((e,t)=>{let n=(e.Config.zIndex??0)-(t.Config.zIndex??0);return n===0?(e.Config.pos?.y??0)-(t.Config.pos?.y??0):n});for(let r=0;r<n.length;r+=1)n[r].onDraw&&typeof n[r].onDraw==`function`&&this.drawElement(n[r],e,t)}},mv={family:`Arial`,size:`10px`,color:`black`,style:`normal`,variant:`normal`,weight:`normal`},hv=class{constructor(e){this._logger=e,this._fonts={},this.add(`default`)}add(e,t={}){if(this._fonts[e])throw Error(`Font '${e}' already set`);this._fonts[e]={...mv,...t},this._logger.debug(`Added font '${e}'`)}get(e){if(!this._fonts[e])throw Error(`Font '${e}' not set`);return this._fonts[e]}has(e){return!!this._fonts[e]}remove(e){if(e==="default")return!1;let t=this.has(e);return delete this._fonts[e],t}};function gv(e,t,n){let r=new Map,i=new Map,a=[];for(let o of e){let e=t(o),s=n(o);if(!e||r.has(e)||s.length!==new Set(s).size)throw Error(`Invalid or duplicate dependency ID `+e);r.set(e,s.length),s.length||a.push(o);for(let e of s){let t=i.get(e)??[];t.push(o),i.set(e,t)}}i.forEach((e,t)=>{if(!r.has(t))throw Error(`Unknown dependency `+t)});for(let e=0;e<a.length;e++)for(let n of i.get(t(a[e]))??[]){let e=t(n),i=r.get(e)-1;r.set(e,i),i||a.push(n)}if(a.length!==e.length)throw Error(`Dependency cycle`);return{order:a,followers:i}}function _v(e,t,n){if(!(Number.isFinite(e)&&e>=t&&e<=n))throw RangeError(`Invalid mixer parameter`);return e}function vv(e,t,n=e=>e){switch(t.kind){case`eq`:{let r=n(e.createBiquadFilter());return r.type=t.mode??`peaking`,t.q!==void 0&&(r.Q.value=_v(t.q,1e-4,1e3)),r.frequency.value=_v(t.hz,1,e.sampleRate/2),r.gain.value=_v(t.db,-40,40),r}case`delay`:{let r=n(e.createDelay(10));return r.delayTime.value=_v(t.seconds,0,10),r}case`reverb`:{let r=n(e.createConvolver());return r.normalize=!1,r.buffer=t.impulse,r}case`compressor`:case`limiter`:{let r=n(e.createDynamicsCompressor());return r.threshold.value=_v(t.threshold,-100,0),r.ratio.value=t.kind===`limiter`?20:_v(t.ratio??4,1,20),r.knee.value=_v(t.knee??0,0,40),r.attack.value=_v(t.attack??.003,0,1),r.release.value=_v(t.release??.25,0,1),r}default:throw Error(`Unknown mixer stage`)}}function yv(e,t,n=e.destination){let{order:r}=gv(t,e=>e.id,e=>[...e.destination===void 0?[]:[e.destination],...(e.sends??[]).map(e=>e.to)]),i=new Map,a=[],o=e=>(a.push(e),e),s=e=>{let t=i.get(e);if(!t)throw Error(`Unknown or disposed mixer bus `+e);return t};function c(){a.splice(0).forEach(e=>e.disconnect()),i.clear()}try{for(let t of r){let r=o(e.createGain()),a=o(e.createGain()),c=o(e.createGain()),l=r;for(let n of t.effects??[])l=l.connect(vv(e,n,o));l.connect(a).connect(c).connect(t.destination===void 0?n:s(t.destination).input);for(let n of t.sends??[]){let t=o(e.createGain());t.gain.value=_v(n.gain,0,1),c.connect(t).connect(s(n.to).input)}i.set(t.id,{input:r,level:a,duck:c})}}catch(e){throw c(),e}let l=new WeakMap;function u(e,t,n,r){let i=l.get(e);i&&i.time>n?e.cancelAndHoldAtTime(n):e.setValueAtTime(i?.value??1,n),l.set(e,{time:n+r,value:t}),r?e.linearRampToValueAtTime(t,n+r):e.setValueAtTime(t,n)}return{input:e=>s(e).input,snapshot(t,n,r=e.currentTime){_v(r,0,1/0),_v(n,0,1/0),Object.entries(t).map(([e,t])=>({gain:s(e).level.gain,target:_v(t,0,1)})).forEach(e=>u(e.gain,e.target,r,n))},duck(t,n,r,i,a,o=e.currentTime){[o,r,i,a].forEach(e=>_v(e,0,1/0));let c=s(t).duck.gain;u(c,_v(n,0,1),o,r),c.setValueAtTime(n,o+r+i),c.linearRampToValueAtTime(1,o+r+i+a),l.set(c,{time:o+r+i+a,value:1})},dispose:c}}function bv(e){if(!Array.isArray(e)||e.length!==3||!Number.isFinite(e[0])||!Number.isFinite(e[1])||!Number.isFinite(e[2]))throw RangeError(`Invalid audio vector`)}function xv(e){bv(e);let t=Math.hypot(...e);if(!Number.isFinite(t)||t===0)throw RangeError(`Invalid audio orientation`);return[e[0]/t,e[1]/t,e[2]/t]}function Sv(e,t,n,r){e.value=r[0],t.value=r[1],n.value=r[2]}function Cv(e,t){bv(t.position);let n=xv(t.forward??[0,0,-1]),r=xv(t.up??[0,1,0]),i=n[0]*r[0]+n[1]*r[1]+n[2]*r[2];if(Math.abs(i)>.999999)throw RangeError(`Audio listener up parallel to forward`);if(!e.positionX||!e.forwardX){if(!e.setPosition||!e.setOrientation)return!1;e.setPosition(...t.position),e.setOrientation(...n,...r)}else Sv(e.positionX,e.positionY,e.positionZ,t.position),Sv(e.forwardX,e.forwardY,e.forwardZ,n),Sv(e.upX,e.upY,e.upZ,r);return!0}function wv(e){let{gain:t=1,lowpassHz:n=2e4}=e;if(!Number.isFinite(t)||t<0||t>1||!Number.isFinite(n)||n<=0)throw RangeError(`Invalid acoustic zone`)}function Tv(e,t=1,n=50,r=`equalpower`){if(!Number.isFinite(t)||!Number.isFinite(n)||t<=0||n<=t)throw RangeError(`Invalid sound distances`);e.panningModel=r,e.distanceModel=`linear`,e.refDistance=t,e.maxDistance=n,e.rolloffFactor=1}function Ev(e,t,n,r,i,a){let{near:o=1,far:s=50,volume:c=1,rate:l=1,panning:u=`equalpower`,environment:d={}}=i;if(bv(r),wv(d),![o,s,c,l].every(Number.isFinite)||o<=0||s<=o||c<0||c>1||l<=0||![`HRTF`,`equalpower`].includes(u))throw RangeError(`Invalid spatial sound options`);let f=e.createBufferSource(),p=e.createPanner(),m=e.createGain(),h=e.createBiquadFilter(),g=!0;function _(e){if(g){g=!1,a.delete(v),f.onended=null;try{e&&f.stop()}finally{f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect()}}}let v={get active(){return g},move(e){g&&(bv(e),p.positionX?Sv(p.positionX,p.positionY,p.positionZ,e):p.setPosition(...e))},setDoppler(e,t,n){g&&(f.playbackRate.value=l*ey(e,t,n))},setEnvironment(t){g&&(wv(t),m.gain.value=c*(t.gain??1),h.frequency.value=Math.min(e.sampleRate/2,t.lowpassHz??2e4))},stop(){_(!0)}};try{f.buffer=t,f.loop=!!i.loop,f.playbackRate.value=l,Tv(p,o,s,u),h.type=`lowpass`,h.Q.value=-3,v.move(r),v.setEnvironment(d),f.connect(h),h.connect(p),p.connect(m),m.connect(n),f.onended=()=>_(!1),a.add(v),f.start()}catch(e){throw _(!1),e}return v}function ey(e,t,n=!1,r=343){if(n)return 1;if(![e,t,r].every(Number.isFinite)||r<=0)throw RangeError(`Invalid velocity`);return Math.max(.125,Math.min(8,(r+Math.max(-.99*r,t))/(r+Math.max(-.99*r,e))))}var ty=class{setVolume(e){this.audio&&(this.audio.volume=Math.max(0,Math.min(1,e)))}constructor(){this.status=`ready`,typeof Audio<`u`?(this.audio=new Audio,this.audio.onplay=()=>{this.status=`playing`},this.audio.onplaying=()=>{this.status=`playing`},this.audio.onwaiting=()=>{this.status=`ready`},this.audio.onpause=()=>{this.status===`playing`&&(this.status=`paused`)},this.audio.onended=()=>{this.status=`ready`}):this.audio=null}get Status(){return this.status}get Source(){return this.audio?.src??``}set Source(e){this.audio&&(this.audio.src=e)}async play(){if(typeof window>`u`||!this.audio)return!1;try{return await this.audio.play(),this.status=`playing`,!0}catch{return this.status=`ready`,!1}}pause(){typeof window<`u`&&this.audio&&this.audio.pause()}stop(){if(typeof window<`u`&&this.audio){this.audio.pause();try{this.audio.currentTime=0}catch{}}this.status=`ready`}mute(){typeof window<`u`&&this.audio&&(this.audio.muted=!0)}unmute(){typeof window<`u`&&this.audio&&(this.audio.muted=!1)}},ny=class{constructor(){this.joins=new WeakMap}configure(e,t,n,r){if(!r){t.buffer=n;return}let{version:i,sampleRate:a,startFrame:o,endFrame:s,crossfadeFrames:c=0}=r;if(i!==1||![a,o,s,c].every(Number.isSafeInteger)||a<=0||o<0||s<=o||c<0)throw RangeError(`Invalid music loop markers`);let l=e=>Math.round(e*n.sampleRate/a),u=l(o),d=l(s),f=l(c);if(d>n.length||u+f>=d||u<f||c&&f<2)throw RangeError(`Music loop exceeds the decoded region or its lead-in`);let p=n;if(f){let t=this.joins.get(n);if(t&&t.start===u&&t.end===d&&t.fade===f)p=t.buffer;else{p=e.createBuffer(n.numberOfChannels,d,n.sampleRate);for(let e=0;e<n.numberOfChannels;e++){let t=n.getChannelData(e),r=p.getChannelData(e);r.set(t.subarray(0,d));for(let e=0;e<f;e++){let n=e/(f-1)*Math.PI/2;r[d-f+e]=t[d-f+e]*Math.cos(n)+t[u-f+e]*Math.sin(n)}}this.joins.set(n,{start:u,end:d,fade:f,buffer:p})}}t.buffer=p,t.loop=!0,t.loopStart=u/n.sampleRate,t.loopEnd=d/n.sampleRate}},ry=class e{constructor(e,t=10){this.routes=new Map,this.spatialVoices=new Set,this.scheduled=new Set,this.transports=new Set,this.loops=new ny,this.musicGeneration=0,this.musicSources=new Set,this.activeDecodes=new WeakMap,this.decodes=new WeakMap,this.activeMusicGain=null,this.cacheBustToken=null,this.cacheBustParam=`v`,this.loading=!1,this.pageSuspended=!1,this.resumeContext=!1,this.pausedChannels=new Set,this.outputs=new Map,this.logger=e,this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={},this.channels=[],this.buses={},this.activeWebSources=new Set,this.activeMusicSource=null,this.audioCtx=this.createAudioContext(),this.initBus(`master`,1),this.initBus(`sfx`,1),this.initBus(`music`,1),this.logger.info(`Initiating ${t} Audio Channels...`);for(let e=0;e<t;e+=1)this.channels[e]=new ty,this.channels[e].mute()}routeBuffer(e,t,n,r){let i=e.createBufferSource();i.loop=!!r.loop,this.loops.configure(e,i,t,r.region),r.rate!==void 0&&(i.playbackRate.value=r.rate);let a=e.createGain();return a.gain.value=Math.min(1,Math.max(0,r.volume??1)),this.connectSource(e,i,a,n,r.pan),i}connectSource(e,t,n,r,i){t.connect(n);let a=this.buses[r].gainNode??e.destination;if(i!==void 0&&typeof e.createStereoPanner==`function`){let t=e.createStereoPanner();return t.pan.value=Math.min(1,Math.max(-1,i)),n.connect(t),t.connect(a),t}n.connect(a)}setListener3D(e){let t=this.audioCtx;return!!t?.listener&&t.state!==`closed`&&Cv(t.listener,e)}playSpatial3D(e,t,n={}){let r=this.audioCtx,i=n.bus??`sfx`;if(!Object.prototype.hasOwnProperty.call(this.sources,e))throw Error(`Unknown audio source `+e);if(!r||r.state!==`running`||this.loading||!this.buffers[e]||!r.createPanner||!r.createBiquadFilter)return null;Object.prototype.hasOwnProperty.call(this.buses,i)||this.initBus(i,1);let a=this.buses[i].gainNode;return a?Ev(r,this.buffers[e],a,t,n,this.spatialVoices):null}get audioTime(){return this.audioCtx?.currentTime??null}onTransportStop(e){return this.transports.add(e),()=>this.transports.delete(e)}schedule(e,t={}){let n=this.audioCtx;if(!n||n.state===`closed`)return null;let r=typeof e==`string`?this.buffers[e]:e;if(!r)return null;let i=t.bus??`sfx`,a=t.rate??1,o=t.at??n.currentTime,s=t.offset??0,c=t.endOffset??r.duration;if(!Number.isFinite(o)||o<0||!Number.isFinite(a)||a<=0||!Number.isFinite(s)||s<0||t.region&&t.loop===!1||t.endOffset!==void 0&&(t.loop||t.region||!Number.isFinite(c)||c<=s||c>r.duration)||!Number.isFinite(r.duration)||r.duration<=0)throw RangeError(`Invalid sound timing`);Object.prototype.hasOwnProperty.call(this.buses,i)||this.initBus(i,1);let l=this.routeBuffer(n,r,i,t),u=l.loopStart||0,d=l.loopEnd||c,f=e=>l.loop?e<d?e:u+(e-d)%(d-u):Math.min(e,d),p=Math.max(n.currentTime,o),m,h=new Promise(e=>{m=e}),g=l.loop?1/0:Math.max(0,c-s),_=()=>Math.min(g,Math.max(0,n.currentTime-p)*a),v,y=e=>{v===void 0&&(v=e||l.loop?_():g,this.scheduled.delete(b),l.onended=null,e&&l.stop(),l.disconnect(),m(e&&v<g?`cancelled`:`ended`))},b={startTime:p,finished:h,get elapsed(){return v??_()},get position(){return f(s+this.elapsed)},cancel:()=>y(!0)};l.onended=()=>y(!1),this.scheduled.add(b);try{t.endOffset===void 0?l.start(p,f(s)):l.start(p,s,g)}catch(e){throw this.scheduled.delete(b),l.disconnect(),e}return b}createAudioContext(){if(typeof window>`u`)return null;let e=window.AudioContext??window.webkitAudioContext??globalThis.AudioContext;if(typeof e!=`function`)return null;try{return new e}catch{return null}}initBus(e,t){let n=null;if(this.audioCtx&&typeof this.audioCtx.createGain==`function`){if(n=this.audioCtx.createGain(),n.gain.value=t,e===`master`)n.connect(this.audioCtx.destination);else{let e=this.buses.master?.gainNode;e?n.connect(e):n.connect(this.audioCtx.destination)}}this.buses[e]={volume:t,muted:!1,gainNode:n}}aliasLoaded(e,t){if(this.sources[t]||this.sourceStates[e]!==`ready`)throw Error(`Invalid sound alias`);return this.sources[t]=this.sources[e],this.sourceStates[t]=`ready`,this.buffers[e]&&(this.buffers[t]=this.buffers[e]),this.sourceRegistrations[t]={}}setPageSuspended(e){if(this.pageSuspended===e)return;this.pageSuspended=e;let t=this.audioCtx;if(e){t?.state===`running`&&typeof t.suspend==`function`&&(this.resumeContext=!0,t.suspend().catch(()=>{}));for(let e of this.channels)e.Status===`playing`&&(this.pausedChannels.add(e),e.pause())}else this.resumeContext&&t&&typeof t.resume==`function`&&t.resume().catch(()=>{}),this.resumeContext=!1,this.pausedChannels.forEach(e=>{e.Status!==`ready`&&(this.loading||e.unmute(),e.play())}),this.pausedChannels.clear()}setLoading(e){this.loading=e;for(let t of this.channels)t.Status===`playing`&&(e?t.mute():t.unmute());for(let e of Object.keys(this.buses))this.applyBusGain(e)}applyBusGain(e){this.routes.forEach(({bus:t,gain:n},r)=>{if(e!==`master`&&e!==t)return;let i=this.isBusMuted(`master`)||this.isBusMuted(t),a=t===`master`?1:this.getBusVolume(`master`);r.setVolume(i?0:a*this.getBusVolume(t)*n)});let t=this.buses[e];if(!t||!t.gainNode)return;let n=this.loading||t.muted?0:t.volume;t.gainNode.gain.value=n,this.audioCtx&&typeof t.gainNode.gain.setValueAtTime==`function`&&t.gainNode.gain.setValueAtTime(n,this.audioCtx.currentTime)}async unlock(){if(!this.pageSuspended&&this.audioCtx&&[`suspended`,`interrupted`].includes(this.audioCtx.state)&&typeof this.audioCtx.resume==`function`)try{await this.audioCtx.resume()}catch{}}setBusVolume(e,t){let n=Math.min(1,Math.max(0,t));this.buses[e]?(this.buses[e].volume=n,this.applyBusGain(e)):this.initBus(e,n)}getBusVolume(e){return this.buses[e]?.volume??1}setBusMuted(e,t){this.buses[e]||this.initBus(e,1),this.buses[e].muted=t,this.applyBusGain(e)}isBusMuted(e){return!!this.buses[e]?.muted}getSourceState(e){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);return this.sourceStates[e]??`idle`}getSourceRegistration(e){return this.sourceRegistrations[e]??null}getNextAvailableChannel(){let e=this.channels.findIndex(e=>e.Status===`ready`);if(e<0)throw Error(`Too much audio playing at once`);return e}setCacheBust(e,t=`v`,n){this.cacheBustToken=e,this.cacheBustParam=t,this.fetchCacheMode=n}addSource(e,t,n={}){if(this.sources[e])throw Error(`Sound source '${e}' already exists`);let r=n0(t,n.cacheBust===!1?null:n.cacheBust??this.cacheBustToken,n.cacheBustParam??this.cacheBustParam);this.sources[e]=r,this.sourceRegistrations[e]=Object.freeze({url:r}),this.sourceStates[e]=`idle`,this.logger.debug(`Added sound '${e}' with source '${r}'`)}async preload(e,t){let n=e===void 0?Object.keys(this.sources):[e];for(let e of n){let n=this.sources[e];if(!n)throw Error(`Sound source '${e}' does not exist`);if(this.buffers[e])continue;if(!this.audioCtx||typeof fetch!=`function`){if(t&&typeof fetch==`function`){let e=await fetch(n,{signal:t});if(!e.ok)throw Error(`Audio unavailable`);if(await e.arrayBuffer(),t.aborted)return}this.sourceStates[e]=`ready`;continue}let r=this.sourceRegistrations[e],i=this.decodes,a=!t&&i.get(r);if(a){await a;continue}let o=this.decode(e,r,this.audioCtx,n,t);t||i.set(r,o);try{await o}finally{t||i.delete(r)}}}async decode(e,t,n,r,i){let a=()=>i?.aborted||this.audioCtx!==n||this.sourceRegistrations[e]!==t,o=this.activeDecodes;o.set(t,(o.get(t)??0)+1),this.sourceStates[e]=`loading`;try{let t=i?await fetch(r,{cache:this.fetchCacheMode,signal:i}):this.fetchCacheMode?await fetch(r,{cache:this.fetchCacheMode}):await fetch(r);if(t.ok===!1)throw Error(`Audio unavailable`);let o=await t.arrayBuffer();if(a())return;let s=await n.decodeAudioData(o);if(a())return;this.buffers[e]=s,this.sourceStates[e]=`ready`}catch(t){if(a())return;throw this.buffers[e]||(this.sourceStates[e]=`error`),this.logger.warn(`Failed to preload sound '${e}' from '${r}'.`),t}finally{let n=o.get(t)-1;n?o.set(t,n):(o.delete(t),o===this.activeDecodes&&this.sourceRegistrations[e]===t&&this.sourceStates[e]===`loading`&&(this.sourceStates[e]=`idle`))}}async play(e,t={}){if(!this.sources[e])throw Error(`Sound source '${e}' does not exist`);if(typeof window>`u`||this.loading||this.pageSuspended)return!1;let n=t.bus??`sfx`;if(this.buses[n]||this.initBus(n,1),this.buses.master?.muted||this.buses[n]?.muted)return!1;if(this.audioCtx&&this.buffers[e]){await this.unlock();let r=this.routeBuffer(this.audioCtx,this.buffers[e],n,t);return this.activeWebSources.add(r),r.onended=()=>{this.activeWebSources.delete(r)},r.start(0),!0}if(this.buses.master?.muted||this.buses[n]?.muted)return!1;let r=this.getNextAvailableChannel();this.logger.debug(`Playing ${e} on channel#${r}`),this.channels[r].Source=this.sources[e],this.routes.set(this.channels[r],{bus:n,gain:Math.min(1,Math.max(0,t.volume??1))}),this.applyBusGain(n),this.channels[r].unmute();let i=await this.channels[r].play();return i||(this.channels[r].mute(),this.logger.warn(`Failed to play sound '${e}' on channel#${r}`)),i}async playMusic(e,t={}){return this.crossfadeMusic(e,0,t)}static computeSpatialMix(e,t,n=600,r=1,i=n*.6){let a=e.x-t.x,o=e.y-t.y,s=Math.hypot(a,o);if(n<=0||s>=n)return{volume:0,pan:0};let c=Math.max(0,1-s/n),l=Math.min(1,Math.max(-1,a/Math.max(1,i)));return{volume:Math.min(1,Math.max(0,r*c)),pan:l}}async playSpatial(t,n,r,i={}){if(!this.sources[t])throw Error(`Sound source '${t}' does not exist`);let a=i.maxDistance??600,o=e.computeSpatialMix(n,r,a,i.volume??1,i.panRange??a*.6);return o.volume<=0?!1:this.play(t,{...i,volume:o.volume,pan:o.pan})}async crossfadeMusic(e,t=1,n={}){if(typeof window>`u`||this.pageSuspended)return!1;if(n.region&&n.loop===!1)throw RangeError(`A music loop region requires looping`);if(!Number.isFinite(t)||n.rate!==void 0&&(!Number.isFinite(n.rate)||n.rate<=0))throw RangeError(`Invalid music timing`);let r=this.audioCtx,i=this.buffers[e];if(!r||!i)return!n.region&&(this.stopMusic(),this.play(e,{...n,bus:`music`}));let a=++this.musicGeneration;if(await this.unlock(),a!==this.musicGeneration||this.audioCtx!==r||this.pageSuspended||i!==this.buffers[e])return!1;let o=r.createBufferSource();o.loop=n.loop??!0,this.loops.configure(r,o,i,n.region),n.rate!==void 0&&(o.playbackRate.value=n.rate);let s=r.currentTime,c=r.createGain(),l=Math.min(1,Math.max(0,n.volume??1));if(t>0){let e=s+Math.max(.02,t);c.gain.setValueAtTime(0,s),c.gain.linearRampToValueAtTime(l,e);let n=this.activeMusicGain?.gain;n&&this.activeMusicSource&&(n.cancelScheduledValues(s),n.setValueAtTime(n.value,s),n.linearRampToValueAtTime(0,e),this.activeMusicSource.stop(e+.02))}else this.stopMusic(),c.gain.value=l;let u=this.connectSource(r,o,c,`music`,n.pan);this.activeMusicSource=o,this.activeMusicGain=c,this.musicSources.add(o);let d=()=>{this.musicSources.delete(o),o.disconnect?.(),c.disconnect?.(),u?.disconnect(),this.activeMusicSource===o&&(this.activeMusicSource=null,this.activeMusicGain=null)};o.onended=d;try{o.start(0)}catch(e){throw d(),e}return!0}stopMusic(){++this.musicGeneration;for(let e of this.musicSources){try{e.stop()}catch{}e.disconnect?.()}this.musicSources.clear(),this.activeMusicSource=this.activeMusicGain=null,this.routes.forEach((e,t)=>{e.bus===`music`&&(this.pausedChannels.delete(t),t.stop(),this.routes.delete(t))})}stopAll(){this.pageSuspended=this.resumeContext=!1,this.pausedChannels.clear(),this.logger.info(`Stopping audio channels`);for(let e of Array.from(this.transports))e();this.stopMusic();for(let e of Array.from(this.spatialVoices))e.stop();for(let e of Array.from(this.scheduled))e.cancel();let e=Array.from(this.activeWebSources);for(let t=0;t<e.length;t+=1)try{e[t].stop()}catch{}this.activeWebSources.clear();for(let e of this.channels)e.stop(),e.mute();this.audioCtx&&typeof this.audioCtx.suspend==`function`&&this.audioCtx.state===`running`&&this.audioCtx.suspend().catch(()=>{})}get outputContext(){return this.audioCtx}connectOutput(e){let t=this.audioCtx,n=this.buses.master?.gainNode;if(!t||!n||t.state===`closed`)throw Error(`Mixer unavailable`);if(e.context!==t||e===t.destination||!e.numberOfInputs)throw TypeError(`Expected a separate destination on the mixer context`);let r=this.outputs.get(e);if(r)return r;let i=t.createGain();i.channelCount=2,i.channelCountMode=`explicit`,i.connect(e);try{n.connect(i)}catch(e){throw i.disconnect(),e}let a=()=>{this.outputs.get(e)===a&&(this.outputs.delete(e),n.disconnect(i),i.disconnect())};return this.outputs.set(e,a),a}routeEffects(e){let t=this.audioCtx,n=this.buses.master.gainNode;if(!t||!n||this.removeGraph)throw Error(`Mixer unavailable or graph already connected`);if(e.some(e=>e.id===`master`||e.id in Object.prototype))throw Error(`Reserved mixer bus`);let r=yv(t,e,n),i=[],a=()=>{this.removeGraph===a&&(this.removeGraph=void 0,i.forEach(e=>{e.disconnect(),e.connect(n)}),r.dispose())};this.removeGraph=a;try{for(let{id:t}of e){this.buses[t]||this.initBus(t,1);let e=this.buses[t].gainNode;i.push(e),e.disconnect(),e.connect(r.input(t))}return{...r,dispose:a}}catch(e){throw a(),e}}dispose(){this.outputs.forEach(e=>e()),this.removeGraph?.(),this.stopAll(),this.audioCtx&&typeof this.audioCtx.close==`function`&&this.audioCtx.state!==`closed`&&this.audioCtx.close().catch(()=>{}),this.audioCtx=null,this.loops=new ny,this.decodes=new WeakMap,this.activeDecodes=new WeakMap;for(let e of Object.keys(this.sourceStates))this.sourceStates[e]===`loading`&&(this.sourceStates[e]=`idle`)}reopen(){if(this.audioCtx)return;let e=Object.entries(this.buses).map(([e,t])=>({id:e,volume:t.volume,muted:t.muted}));if(this.audioCtx=this.createAudioContext(),this.audioCtx){this.buses={};for(let{id:t,volume:n,muted:r}of e.sort((e,t)=>Number(t.id===`master`)-Number(e.id===`master`)))this.initBus(t,n),this.setBusMuted(t,r)}}unload(e){let t=!!this.sources[e];return delete this.sources[e],delete this.sourceRegistrations[e],delete this.sourceStates[e],delete this.buffers[e],t}unloadAll(){this.stopAll(),this.sources={},this.sourceRegistrations={},this.sourceStates={},this.buffers={}}},iy;{let e=iy||={};e[e.warn=0]=`warn`,e[e.info=1]=`info`,e[e.debug=2]=`debug`}var ay=class{constructor(e,t){this.logLevel=t,this.gameId=e}debug(e){this.logLevel==iy.debug&&console.log(`[GID${this.gameId}][DEBUG] ${e}`)}info(e){this.logLevel>=iy.info&&console.log(`[GID${this.gameId}][INFO] ${e}`)}warn(e){this.logLevel>=iy.warn&&console.log(`[GID${this.gameId}][WARN] ${e}`)}},oy={priority:-1/0,actions:{}};function sy(e,t,n){return t>=e.x&&t<=e.x+e.width&&n>=e.y&&n<=e.y+e.height}var cy=class{constructor(e,t){this.actions=new Map,this.keys=new Map,this.buttons=new Map,this.gamepads=new Map,this.touchAreas=[],this.owners=new Map;for(let e of[...t].reverse().sort((e,t)=>t.priority-e.priority))for(let t of Object.keys(e.actions))this.add(t,e.actions[t],e);e.forEach((e,t)=>this.add(t,e,oy))}add(e,t,n){this.actions.has(e)||(this.owners.set(e,n),this.actions.set(e,t.filter(e=>typeof e==`string`?this.claim(this.keys,e,n):`mouseButton`in e?this.claim(this.buttons,e.mouseButton,n):`gamepadButton`in e?this.claim(this.gamepads,(e.gamepadIndex??0)+`:`+e.gamepadButton,n):(this.touchAreas.push({rect:e.touchRect,owner:n}),!0))))}claim(e,t,n){return e.has(t)||e.set(t,n),e.get(t)===n}touchOwner(e,t){return this.touchAreas.find(n=>sy(n.rect,e,t))?.owner}acceptsTouch(e,t,n){return this.touchOwner(t,n)===this.owners.get(e)}},ly=class{constructor(){this.layers=[],this.composites=new Map,this._bindings=new Map,this._currentDevice=null,this._activeAxes=new Set,this._sensitivity=1,this._deadzone=.15,this._invertedAxes=new Set,this._keysDown=new Set,this._mouseDown=new Set,this._polledButtonCounts=new Map,this._gamepadDown=new Map,this._touches=new Map,this._prevActions=new Set,this._currActions=new Set,this._suppressed=!1,this._blockedKeys=new Set,this._blockedMouse=new Set,this._blockedGamepad=new Set,this._blockedAxes=new Set,this._blockedTouches=new Set,this._pads=[]}get activeBindings(){return this.contexts?.actions??this._bindings}pushContext(e,t=0){if(!Number.isFinite(t))throw RangeError(`Invalid input context priority`);let n={priority:t,actions:t1({actions:e}).actions};for(let e of Object.keys(n.actions))if(this.composites.has(e))throw RangeError(`Context shadows composite `+e);return this.layers.push(n),this.refreshContexts(),()=>{let e=this.layers.indexOf(n);e<0||(this.layers.splice(e,1),this.refreshContexts())}}refreshContexts(){if(!this.contexts&&!this.layers.length)return;let e=this.contexts??new cy(this._bindings,[]),t=new cy(this._bindings,this.layers);this._keysDown.forEach(n=>{e.keys.get(n)!==t.keys.get(n)&&(this._blockedKeys.add(n),this._keysDown.delete(n))}),this._mouseDown.forEach(n=>{e.buttons.get(n)!==t.buttons.get(n)&&(this._blockedMouse.add(n),this._mouseDown.delete(n))}),this._gamepadDown.forEach((n,r)=>n.forEach(n=>{let i=r+`:`+n;e.gamepads.get(i)!==t.gamepads.get(i)&&this.captureGamepadButton(n,r)})),this._touches.forEach(({x:n,y:r},i)=>{e.touchOwner(n,r)!==t.touchOwner(n,r)&&(this._blockedTouches.add(i),this._touches.delete(i))}),this.contexts=this.layers.length?t:void 0}resetComposites(){this.composites.forEach((e,t)=>{e.ticks=e.value=0,this._currActions.delete(t),this._prevActions.delete(t)})}bindComposite(e,t){let{holdTicks:n=1,all:r=[],axis:i}=t,a=[...r,i?.positive,i?.negative].filter(e=>e!==void 0);if(!e||this.activeBindings.has(e)||!Number.isInteger(n)||n<1||!a.length&&i?.stick===void 0||a.some(e=>!this.activeBindings.has(e))||i?.stick!==void 0&&(!Number.isInteger(i.stick)||i.stick<0))throw RangeError(`Invalid composite control `+e);this._prevActions.delete(e),this._currActions.delete(e),this.composites.set(e,{spec:structuredClone(t),ticks:0,value:0})}actionValue(e){return this.composites.get(e)?.value??Number(this.isActionPressed(e))}get currentDevice(){return this._currentDevice}applyProfile(e){let t=t1(e);this._suppressed||(this.setSuppressed(!0),this.setSuppressed(!1)),this._bindings.clear();for(let e of Object.keys(t.actions))this.composites.delete(e),this._bindings.set(e,[...t.actions[e]]);this.refreshContexts(),this._sensitivity=t.sensitivity,this._deadzone=t.deadzone,this._pads.forEach((e,t)=>{e.connected!==!1&&this.pollAxes(e,e.index??t,!0)}),this._invertedAxes=new Set(t.invertedAxes)}getProfile(){let e=Object.create(null);return this._bindings.forEach((t,n)=>{e[n]=t}),t1({actions:e,deadzone:this._deadzone,sensitivity:this._sensitivity,invertedAxes:Array.from(this._invertedAxes)})}applyRecordedFrame(e,t){if(this.clearAll(),this.replayInput=e,this._suppressed)return;!e.controls&&e.axes.length&&t.push(`legacy-axis-layout`);let n=this.activeBindings;for(let r of[...e.held,...e.released]){let i=this.composites.get(r);if(!i&&!n.get(r)?.length)t.push(`unbound:`+r);else if(e.released.includes(r))this._prevActions.add(r);else if(this._currActions.add(r),e.pressed.includes(r)||this._prevActions.add(r),i){let n=e.controls?.values[r];typeof n!=`number`&&t.push(`composite:`+r),i.value=typeof n==`number`?n:1}}for(let t of e.touches)this._touches.set(t.id,{...t})}isKeyBlocked(e){return this._suppressed||this._blockedKeys.has(e)}setSuppressed(e){if(e!==this._suppressed){if(e){for(let e of Array.from(this._keysDown))this._blockedKeys.add(e);for(let e of Array.from(this._mouseDown))this._blockedMouse.add(e);for(let[e,t]of Array.from(this._gamepadDown))for(let n of Array.from(t))this._blockedGamepad.add(`${e}:${n}`);for(let e of Array.from(this._touches.keys()))this._blockedTouches.add(e);this._activeAxes.forEach(e=>this._blockedAxes.add(e)),this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this.resetComposites()}this._suppressed=e}}bindAction(e,t){this._bindings.has(e)&&this.resetComposites(),this.composites.delete(e),this._bindings.set(e,[...t]),this.refreshContexts()}hasAction(e){return this.activeBindings.has(e)||this.composites.has(e)}unbindAction(e){this.resetComposites(),this.composites.delete(e),this._bindings.delete(e),this.refreshContexts()}setKeyState(e,t){t||this._blockedKeys.delete(e),t&&this._suppressed&&this._blockedKeys.add(e),t&&(this._suppressed||this._blockedKeys.has(e))||(t?(this._keysDown.has(e)||(this._currentDevice=`keyboard`),this._keysDown.add(e)):this._keysDown.delete(e))}setMouseButtonState(e,t){t||this._blockedMouse.delete(e),t&&this._suppressed&&this._blockedMouse.add(e),t&&(this._suppressed||this._blockedMouse.has(e))||(t?(this._mouseDown.has(e)||(this._currentDevice=`mouse`),this._mouseDown.add(e)):this._mouseDown.delete(e))}setGamepadButtonState(e,t,n=0){let r=`${n}:${e}`;if(t||this._blockedGamepad.delete(r),t&&this._suppressed&&this._blockedGamepad.add(r),t&&(this._suppressed||this._blockedGamepad.has(r)))return;let i=this._gamepadDown.get(n);i||(i=new Set,this._gamepadDown.set(n,i)),t?(i.has(e)||(this._currentDevice=`gamepad`),i.add(e)):i.delete(e)}captureGamepadButton(e,t=0){this._blockedGamepad.add(`${t}:${e}`),this._gamepadDown.get(t)?.delete(e)}get Gamepads(){return this._pads}pollGamepads(){let e=this.browserPads();this._pads=Array.from(e).filter(e=>!!e&&e.connected!==!1),this._polledButtonCounts.forEach((t,n)=>{let r=e[n],i=r&&r.connected!==!1?r.buttons.length:0;for(let e=i;e<t;e++)this.setGamepadButtonState(e,!1,n);if(!r||r.connected===!1){this._polledButtonCounts.delete(n);for(let e of[this._blockedAxes,this._activeAxes])e.forEach(t=>{t.startsWith(n+`:`)&&e.delete(t)})}});for(let t=0;t<e.length;t+=1){let n=e[t];if(n&&n.connected!==!1){this._polledButtonCounts.set(n.index??t,n.buttons.length);for(let e=0;e<n.buttons.length;e+=1)this.setGamepadButtonState(e,!!n.buttons[e]?.pressed,n.index??t);this.pollAxes(n,n.index??t,this._suppressed)}}}browserPads(){try{return typeof navigator>`u`?[]:navigator.getGamepads?.()??[]}catch{return[]}}pollAxes(e,t,n){for(let r=0;r<e.axes.length;r++){let i=`${t}:${r}`;!e.axes[r]||Math.abs(e.axes[r])<this._deadzone?(this._blockedAxes.delete(i),this._activeAxes.delete(i)):(n?this._blockedAxes.add(i):!this._blockedAxes.has(i)&&!this._activeAxes.has(i)&&(this._currentDevice=`gamepad`),this._activeAxes.add(i))}}getGamepadAxis(e,t=0,n=this._deadzone){if(this.replayInput){let{controls:n,axes:r}=this.replayInput;return this._suppressed||t!==(n?.pad??0)?0:r[n?n.indices.indexOf(e):e]??0}if(typeof navigator>`u`||typeof navigator.getGamepads!=`function`)return 0;let r=this.browserPads()?.[t],i=r?.connected===!1?0:r?.axes?.[e]??0,a=`${t}:${e}`;if(!i||Math.abs(i)<this._deadzone?this._blockedAxes.delete(a):this._suppressed&&this._blockedAxes.add(a),this._suppressed||this._blockedAxes.has(a)||!i||Math.abs(i)<n)return 0;let o=this._invertedAxes.has(e)?-i:i;return Math.max(-1,Math.min(1,o*this._sensitivity))}setTouchPoint(e,t,n,r){if(r||this._blockedTouches.delete(e),this._suppressed&&r&&this._blockedTouches.add(e),r&&(this._suppressed||this._blockedTouches.has(e)))return;if(!r){this._touches.delete(e);return}let i=this._touches.get(e);i?(i.x=t,i.y=n):(this._currentDevice=`touch`,this._touches.set(e,{id:e,x:t,y:n,startX:t,startY:n}))}get ActiveTouches(){return Array.from(this._touches.values())}getVirtualStick(e,t,n,r=.15){let i=Math.max(1,n),a=Array.from(this._touches.values());for(let n=0;n<a.length;n+=1){let o=a[n];if(Math.hypot(o.startX-e,o.startY-t)<=i*1.25){let n=o.x-e,a=o.y-t,s=Math.hypot(n,a);if(s===0)return{x:0,y:0,active:!0};let c=Math.min(1,s/i);return c<r?{x:0,y:0,active:!0}:{x:n/s*c,y:a/s*c,active:!0}}}return{x:0,y:0,active:!1}}clearAll(){this.replayInput=void 0,this._keysDown.clear(),this._mouseDown.clear(),this._gamepadDown.clear(),this._polledButtonCounts.clear(),this._touches.clear(),this._prevActions.clear(),this._currActions.clear(),this.resetComposites(),this._pads=[],this._currentDevice=null,this._activeAxes.clear(),this._blockedKeys.clear(),this._blockedMouse.clear(),this._blockedGamepad.clear(),this._blockedAxes.clear(),this._blockedTouches.clear()}evaluateAction(e){let t=this.activeBindings.get(e);if(!t)return!1;for(let n=0;n<t.length;n+=1){let r=t[n];if(typeof r==`string`){if(this._keysDown.has(r))return!0}else if(`mouseButton`in r){if(this._mouseDown.has(r.mouseButton))return!0}else if(`gamepadButton`in r){let e=r.gamepadIndex??0;if(this._gamepadDown.get(e)?.has(r.gamepadButton))return!0}else{let t=Array.from(this._touches.values());for(let n=0;n<t.length;n+=1){let i=t[n];if(sy(r.touchRect,i.x,i.y)&&(!this.contexts||this.contexts.acceptsTouch(e,i.x,i.y)))return!0}}}return!1}update(){if(this._suppressed){this._prevActions.clear(),this._currActions.clear();return}this._prevActions=new Set(this._currActions),this._currActions.clear();let e=Array.from(this.activeBindings.keys());for(let t=0;t<e.length;t+=1)this.evaluateAction(e[t])&&this._currActions.add(e[t]);this.composites.forEach((e,t)=>{let{all:n=[],axis:r,holdTicks:i=1}=e.spec,a=e=>e!==void 0&&this.activeBindings.has(e)&&this._currActions.has(e),o=1;r&&(o=Number(a(r.positive))-Number(a(r.negative))||(r.stick===void 0?0:this.getGamepadAxis(r.stick,r.gamepadIndex))),e.ticks=o&&n.every(a)?e.ticks+1:0,e.value=e.ticks>=i?o:0,e.value&&this._currActions.add(t)})}isActionPressed(e){return this._currActions.has(e)}isActionJustPressed(e){return this._currActions.has(e)&&!this._prevActions.has(e)}isActionJustReleased(e){return!this._currActions.has(e)&&this._prevActions.has(e)}getActionStates(){return[...Array.from(this.activeBindings.keys()),...Array.from(this.composites.keys())].map(e=>({action:e,pressed:this.isActionPressed(e),justPressed:this.isActionJustPressed(e),justReleased:this.isActionJustReleased(e)}))}};function uy(e,t,n,r,i){if(t?.throwIfAborted(),!Array.isArray(e)||!e.length||e.length>36e3)throw RangeError(`Expected 1 to 36000 replay frames`);let a=T_(e);for(let e of a){n1(e);let t=new Set(e.held);if(e.pressed.some(e=>!t.has(e))||e.released.some(e=>t.has(e)))throw TypeError(`Inconsistent action edges`)}let o=0,s=!1,c,l,u=e=>({...e,unsupported:[...e.unsupported]}),d=e=>{c||(c=e,t?.removeEventListener(`abort`,f),i())},f=()=>d(`cancelled`);return t?.addEventListener(`abort`,f,{once:!0}),{get closed(){return!!c},get last(){return l&&u(l)},cancel:f,next(){if(s)throw Error(`Nested playback step`);let e={tick:o,scene:n(),phase:`none`,consumed:!1,status:`blocked`,unsupported:[]};if(c)return{...e,status:`closed`,reason:c};s=!0;try{try{r(a[o],e)}catch(t){throw e.status=`interrupted`,e.reason=`interrupted`,t}finally{e.consumed&&(e.tick=++o),e.scene=n(),l=u(e)}return e.status===`interrupted`?d(`interrupted`):o===a.length&&d(`finished`),e}catch(e){throw d(`interrupted`),e}finally{s=!1}}}}var dy=class{constructor(e){this._scenes=Object.create(null),this._current=null,this._activeGame=null,this._transition=null,this.layers=[],this.pending=[],this.visiting=!1,this.inputRevision=0,this._logger=e}get InputRevision(){return this.inputRevision}get LayerIds(){return this.layers.map(e=>e.scene.Id)}get HasModal(){return this.layers.some(e=>!!e.modal||!!e.pauseBelow)}visit(e){if(this.visiting)return e();this.visiting=!0;try{let t=e();for(let e=0;e<this.pending.length;++e)this.pending[e]();return t}finally{this.pending.length=0,this.visiting=!1}}mutate(e){this.visiting?this.pending.push(e):this.visit(e)}validateLayer(e,t){if(!Number.isFinite(e.drawOrder??0)||!Number.isFinite(e.updateOrder??0))throw RangeError(`Invalid layer order`);for(let n of this.layers)if(n!==t){if(n.scene===e.scene)throw Error(`Scene is already on the stack`);if(e.worldId!==void 0&&e.worldId===n.worldId&&e.active!==!1&&n.active!==!1)throw Error(`World already has an update owner`)}}refreshLayers(){this.inputRevision++,this._activeGame?.setSceneInputSuppressed?.(this.HasModal);let e=!1;for(let t=this.layers.length-1;t>=0;--t){let n=this.layers[t],r=!e&&n.active!==!1;n.running!==r&&(n.running=r,r?n.onResume?.():n.onSuspend?.()),n.pauseBelow&&(e=!0)}}exitLayer(e){let[t]=this.layers.splice(e,1);try{t.scene.onExit(this._activeGame)}finally{t.scene.clearClocks(),t.scene.deactivateVisualBehaviors()}}enterLayer(e,t,n){let r=this._activeGame;if(!r||!this._current)throw Error(`Switch to a base scene first`);if(n&&this.layers.length<2)throw Error(`No overlay to replace`);r.assertPrepared?.(e);let i={...t,scene:this.get(e),running:!0};this.validateLayer(i,n?this.layers[this.layers.length-1]:void 0);try{n&&this.exitLayer(this.layers.length-1),this.layers.push(i);try{i.scene.onEnter(r),i.scene.activateVisualBehaviors()}catch(e){throw this.exitLayer(this.layers.length-1),e}}finally{this.refreshLayers()}}loadTo(e,t,n={}){if(t.Scenes!==this)throw Error(`Scene manager belongs to another game`);return t.prepareScene(e,n)}pushLayer(e,t={}){this.mutate(()=>this.enterLayer(e,t,!1))}replaceLayer(e,t={}){this.mutate(()=>this.enterLayer(e,t,!0))}popLayer(){this.mutate(()=>{if(this.layers.length<2||this._activeGame?.IsLoading)return;let e=this.layers[this.layers.length-1].scene.Id;try{this.exitLayer(this.layers.length-1),this._activeGame?.Loading?.releaseScene(e)}finally{this.refreshLayers()}})}setLayer(e,t){this.mutate(()=>{let n=this.layers.find(t=>t.scene.Id===e);if(!n)throw Error(`Scene is not on the stack`);this.validateLayer({...n,...t},n),Object.assign(n,t),this.refreshLayers()})}disposeLayers(){this.mutate(()=>{this._transition=null;let e;for(;this.layers.length;)try{this.exitLayer(this.layers.length-1)}catch(t){e??=t}if(this.refreshLayers(),this._current=null,this._activeGame=null,e)throw e})}dispatchInput(e){return this._activeGame?.IsLoading?!0:this.visit(()=>{let t=this.drawOrder();for(let n=t.length-1;n>=0;--n){let r=t[n];if((r.inputEnabled??r.running)&&r.onInput?.(e)||r.modal||r.pauseBelow)return!0}return!1})}drawOrder(){return this.layers.slice().sort((e,t)=>(e.drawOrder??0)-(t.drawOrder??0))}forRunning(e){this.layers.length&&(this.layers.length===1?this.layers[0].running&&this.visit(()=>e(this.layers[0].scene)):this.visit(()=>{let t=this.layers.filter(e=>e.running).sort((e,t)=>(e.updateOrder??0)-(t.updateOrder??0));for(let n of t)e(n.scene)}))}get Current(){return this._current}get IsTransitioning(){return this._transition!==null}add(e){if(this._scenes[e.Id])throw Error(`Scene '${e.Id}' already exists.`);this._scenes[e.Id]=e,this._logger.debug(`Added Scene '${e.Id}'.`)}has(e){return!!this._scenes[e]}get(e){if(!this._scenes[e])throw Error(`Scene '${e}' not found.`);return this._scenes[e]}remove(e,t){return this._scenes[e]?this.visiting?(this.pending.push(()=>this.removeNow(e,t)),!0):this.visit(()=>this.removeNow(e,t)):!1}removeNow(e,t){if(!this._scenes[e])return!1;let n=this._activeGame?.Loading,r=this.LayerIds,i=this.layers.findIndex(t=>t.scene.Id===e);if(i>0)try{this.exitLayer(i)}finally{this.refreshLayers()}if(this._transition?.targetId===e&&(this._transition=null),this._current?.Id===e){this.clearOverlays(),this.layers.length=0;let e=t??this._activeGame;if(e)try{this._current.onExit(e)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}this._current=null,this._activeGame=null}this._scenes[e].disposeVisualBehaviors(),delete this._scenes[e];for(let e of r)this.LayerIds.includes(e)||n?.releaseScene(e);return!0}switchTo(e,t,n){t.assertPrepared?.(e);let r=this.get(e);return this.visiting?(this.pending.push(()=>this.switchNow(e,t,n)),r):this.switchNow(e,t,n)}clearOverlays(){if(this.inputRevision++,!(this.layers.length<2&&!this.HasModal)){for(;this.layers.length>1;)this.exitLayer(this.layers.length-1);this._activeGame?.setSceneInputSuppressed?.(!1)}}switchNow(e,t,n){let r=this.get(e);if(n&&(n.duration??.4)>0)return this._transition={targetId:e,game:t,type:n.type??`fade`,halfDuration:Math.max(.01,(n.duration??.4)/2),color:n.color??`#000000`,phase:`out`,elapsed:0},r;if(this._transition=null,this.clearOverlays(),this._current)try{this._current.onExit(t)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}return this._current=r,this.layers=[{scene:r,running:!0}],this._activeGame=t,this._current.onEnter(t),this._current===r&&r.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${e}'.`),r}update(e,t){e.IsLoading||(this.advanceTransition(t),this.forRunning(n=>{e.IsLoading||(n.Timers.update(t),e.IsLoading||n.Tweens.update(t),e.IsLoading||n.onUpdate(e,t))}))}advanceTransition(e,t=!1){if(this._transition&&(t||this.layers[0]?.running!==!1)){let t=this._transition;if(t.elapsed+=e,t.phase===`out`&&t.elapsed>=t.halfDuration){this.clearOverlays();let e=t.elapsed-t.halfDuration;if(this._current)try{this._current.onExit(t.game)}finally{this._current.clearClocks(),this._current.deactivateVisualBehaviors()}let n=this.get(t.targetId);this._current=n,this.layers=[{scene:n,running:!0}],this._activeGame=t.game,this._current.onEnter(t.game),this._current===n&&n.activateVisualBehaviors(),this._logger.info(`Switched to Scene '${t.targetId}'.`),t.phase=`in`,t.elapsed=e}t.phase===`in`&&t.elapsed>=t.halfDuration&&(this._transition=null)}}updateVisualBehaviors(e){this.forRunning(t=>t.tickVisualBehaviors(e))}captureVisualContacts(){this.forRunning(e=>e.captureVisualContacts())}clearClocks(){for(let e of this.layers)e.scene.clearClocks()}deactivateVisualBehaviors(){this.visit(()=>this.layers.forEach(e=>e.scene.deactivateVisualBehaviors()))}activateVisualBehaviors(){this.visit(()=>this.layers.forEach(e=>e.scene.activateVisualBehaviors()))}draw(e,t=0,n=!1){if(this.visit(()=>{for(let r of this.drawOrder())r.visible===!1||n&&r.capture===!1||r.scene.onDraw(e,r.running?t:0)}),!this._transition)return;let r=e.Viewport.Draw;if(!r)return;let i=this._transition,a=e.Viewport.Config.width??360,o=e.Viewport.Config.height??360,s=Math.min(1,Math.max(0,i.elapsed/i.halfDuration)),c=i.phase===`out`?s:1-s;if(r.save(),i.type===`fade`)r.globalAlpha=c,r.fillStyle=i.color,r.fillRect(0,0,a,o);else if(i.type===`wipe`){if(r.fillStyle=i.color,i.phase===`out`)r.fillRect(0,0,a*c,o);else{let e=a*(1-c);r.fillRect(e,0,a-e,o)}}else{let e=Math.hypot(a/2,o/2)*(1-c);r.fillStyle=i.color,r.beginPath(),r.rect(0,0,a,o),r.arc(a/2,o/2,Math.max(0,e),0,Math.PI*2,!0),r.fill()}r.restore()}},fy=class{constructor(){this._handlers=new Set}connect(e){return this._handlers.add(e),()=>this.disconnect(e)}disconnect(e){this._handlers.delete(e)}clear(){this._handlers.clear()}emit(e){let t=Array.from(this._handlers);for(let n=0;n<t.length;n+=1)t[n](e)}},py=class{constructor(){this._nextId=1,this._timers=[]}after(e,t){let n=this._nextId++;return this._timers.push({id:n,interval:Math.max(0,e),remaining:Math.max(0,e),repeat:!1,callback:t}),n}every(e,t){let n=this._nextId++,r=Math.max(.001,e);return this._timers.push({id:n,interval:r,remaining:r,repeat:!0,callback:t}),n}cancel(e){let t=this._timers.length;return this._timers=this._timers.filter(t=>t.id!==e),this._timers.length!==t}clear(){this._timers=[]}update(e){if(e<=0||this._timers.length===0)return;let t=new Set,n=[...this._timers];for(let r=0;r<n.length;r+=1){let i=n[r];if(this._timers.includes(i)&&(i.remaining-=e,i.remaining<=0)){if(i.repeat)for(;i.remaining<=0&&this._timers.includes(i);)i.remaining+=i.interval,i.callback();else t.add(i.id),i.callback()}}t.size>0&&(this._timers=this._timers.filter(e=>!t.has(e.id)))}},my={linear:e=>e,easeInQuad:e=>e*e,easeOutQuad:e=>e*(2-e),easeInOutQuad:e=>e<.5?2*e*e:-1+(4-2*e)*e},hy=class{constructor(){this._nextId=1,this._tweens=[]}to(e,t,n,r=my.linear,i){let a=this._nextId++,o={},s=Object.keys(t);for(let t=0;t<s.length;t+=1){let n=s[t];o[n]=typeof e[n]==`number`?e[n]:0}return this._tweens.push({id:a,target:e,startValues:o,endValues:{...t},duration:Math.max(1e-4,n),elapsed:0,easing:r,onComplete:i}),a}cancel(e){let t=this._tweens.length;return this._tweens=this._tweens.filter(t=>t.id!==e),this._tweens.length!==t}clear(){this._tweens=[]}update(e){if(e<=0||this._tweens.length===0)return;let t=new Set,n=[...this._tweens];for(let r=0;r<n.length;r+=1){let i=n[r];if(!this._tweens.includes(i))continue;i.elapsed=Math.min(i.duration,i.elapsed+e);let a=i.elapsed/i.duration,o=i.easing(a);if(!this._tweens.includes(i))continue;let s=Object.keys(i.endValues);for(let e=0;e<s.length;e+=1){let t=s[e],n=i.startValues[t],r=i.endValues[t];i.target[t]=n+(r-n)*o}i.elapsed>=i.duration&&(t.add(i.id),i.onComplete?.())}t.size>0&&(this._tweens=this._tweens.filter(e=>!t.has(e.id)))}},gy={name:`Unnamed Game`,logLevel:iy.info},_y=.25,vy=5,yy=class{get DrawIssue(){return this.recovery?.diagnostic}retryDraw(){this.recovery?.retry()}async captureFrame(e){let t=this._mountedCanvas;if(!t||!this._isRunning||this.IsLoading)throw Error(`Capture requires an active mounted game`);let n=()=>this.repaint();return this.recovery?await this.recovery.submit(n,e):n(),e?.throwIfAborted(),new Promise((e,n)=>t.toBlob(t=>t?e(t):n(Error(`Frame encoding failed`)),`image/png`))}repaint(){let e=this.Viewport.Config.fps??60;this.paintFrame(0,{frameCurrent:1,frameMax:e,fps:e})}get Shell(){return this.shell}constructor(e=gy,t={}){this._uiGamepadButtons=new Set,this._resetFrameTime=!1,this.optionsOpen=!1,this._isFocused=!1,this._timeScale=1,this.detached=!1,this.launchPause=!1,this._config={...gy,...e},this.timeScale=e.timeScale??1,this.instanceID=Math.round(Math.random()*1e3),this._logger=new ay(this.instanceID.toString(),this._config.logLevel??iy.info),this._logger.info(`Initializing game instance...`),this._state=t,this._sprites=new fv(this._logger),this._viewport=new uv(this._sprites,this._logger,e.viewport),this._elements=new pv(this._logger),this._scenes=new dy(this._logger),this._input=new ly,this._ui=new tv(e=>{this._input.setSuppressed(e||this._scenes.HasModal),e&&this._pressedKeys.clear()}),this._timers=new py,this._tweens=new hy,this._fonts=new hv(this._logger),this._sounds=new ry(this._logger),this._isPaused=!0,this._isRunning=!1,this._mountedCanvas=null,this._ownsCanvas=!1,this._cleanupListeners=[],this._cleanupVisibility=null,this._pressedKeys=new Set,this._rafId=null,this._timeoutId=null,this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0,this._loopGeneration=0}get IsLoopActive(){return this._isRunning&&(this._rafId!==null||this._timeoutId!==null)}get timeScale(){return this._timeScale}set timeScale(e){if(!Number.isFinite(e)||e<0)throw RangeError(`Invalid simulation speed`);this._timeScale=e}get IsPaused(){return this._isPaused}get IsReplaying(){return!!this.playback}isKeyDown(e){return this._pressedKeys.has(e)}mount(e,t={}){this._mountedCanvas&&this.unmount();let n;if(typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement){if(t.shell)throw Error(`Mount the game shell in a container element.`);n=e,this._ownsCanvas=!1}else{if(typeof document>`u`)throw Error(`Cannot mount Game without a DOM document.`);if(n=document.createElement(`canvas`),n.id=`${t.id??this._config.name}:${this.instanceID}`,t.className&&(n.className=t.className),n.style.width=`100%`,n.style.height=`100%`,n.tabIndex=0,t.shell){let r=t.shell===!0?{}:t.shell,{width:i=360,height:a=270}=this._viewport.Config,o={master:this.Sounds.getBusVolume(`master`),music:this.Sounds.getBusVolume(`music`),sfx:this.Sounds.getBusVolume(`sfx`)};this.shell=y1(e,{...r,title:r.title??this._config.name,aspectRatio:i/a,volumes:o,onSettings:e=>{for(let t of[`master`,`music`,`sfx`])o[t]!==e[t]&&this.Sounds.setBusVolume(t,o[t]=e[t]);let t=this.Viewport.DevicePixelRatio;if(this.Viewport.setRenderScale(e.renderScale),r.onSettings?.(e),this._mountedCanvas===n&&this._isRunning&&!this.IsLoading&&t!==this.Viewport.DevicePixelRatio){let e=this.Viewport.Config.fps||60;this.drawFrame(0,{frameCurrent:this._frameCounter%e+1,frameMax:e,fps:this._measuredFps||e})}},onMenuChange:e=>{if(this.optionsOpen=e,this._pressedKeys.clear(),this._input.clearAll(),!e&&r.navigation&&this._mountedCanvas===n){this._input.setSuppressed(!0);try{this._input.pollGamepads(),this._uiGamepadButtons.clear();for(let e of this._input.Gamepads)e.buttons.forEach((t,n)=>{t.pressed&&this._uiGamepadButtons.add(e.index+`:`+n)})}finally{this._input.setSuppressed(this._ui.HasModal||this._scenes.HasModal)}}this.clearCaptured?.(),this._resetFrameTime=!0,r.onMenuChange?.(e)}});let s=this.shell.surface;this._cleanupListeners.push(this.Viewport.onResize(({width:e,height:t})=>()=>{s.style.setProperty(`--maverick-aspect`,String(e/t))}));let c=e.querySelector(`[data-maverick-loading]`);c&&this.shell.surface.appendChild(c)}(this.shell?.surface??e).appendChild(n),this._ownsCanvas=!0}this._mountedCanvas=n;try{if(this._viewport.attachCanvas(n),this._viewport.Three&&this._config.recoverDraws!==!1){let e=this.recovery=new y0(n,()=>this.Viewport.discardFrame(),this._config.onDrawIssue);this._cleanupListeners.push(()=>{e.dispose(),this.recovery=void 0})}this.shell&&this.Viewport.setRenderScale(this.shell.settings.renderScale);let e=ov(this,n,this._pressedKeys,e=>{this._isFocused=e});this.clearCaptured=e.clearCaptured,this._cleanupListeners.push(()=>{this.clearCaptured=void 0,e.dispose()}),this.detached&&this.managed?(this.detached=!1,n.parentElement&&this.managed.attach(n.parentElement),this._sounds.reopen(),this._resetFrameTime=!0,this._isRunning&&this.startGameLoop()):t.deferStart||this.start()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this.cleanupMountResources(),e}return n}unmount(){this.playback?.cancel(),this.managed&&!this.IsLoading&&this._isRunning?(this.detached=!0,this.stopLoop()):this.terminate(),this.cleanupMountResources()}cleanupMountResources(){for(let e of this._cleanupListeners.splice(0))e();this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._sounds.dispose(),this._viewport.detachCanvas(),this._ownsCanvas&&this._mountedCanvas?.parentNode&&this._mountedCanvas.parentNode.removeChild(this._mountedCanvas),this._mountedCanvas=null,this._ownsCanvas=!1;let e=this.shell;this.shell=void 0,e?.dispose()}get Loading(){return this.managed}get Assets(){if(!this.managed)throw Error(`Use Game.launch before accessing managed assets`);return this.managed}get IsLoading(){return!!this.managed?.busy}launch(e,t={}){if(this.managed||this._isRunning)throw Error(`Terminate the active game before launch`);this.Scenes.get(e),this._sounds.reopen(),this.launchPause=!1;let n=this.managed=new t0({target:this._mountedCanvas?.parentElement??void 0,...t},sv(this)),r=``;return n.subscribe(e=>{r&&r!==e.target&&this.Scenes.has(r)&&this.Scenes.get(r).setLoading({...e,target:r,phase:`cancelled`,stage:`cancelled`}),r=n.busy?e.target:``,this.Scenes.has(e.target)&&this.Scenes.get(e.target).setLoading(e),e.phase!==`idle`&&(e.phase===`loading`&&e.stage===`declaration`&&(this.clearCaptured?.(),this._input.clearAll(),this._pressedKeys.clear(),this._uiGamepadButtons.clear(),this._sounds.setLoading(!0)),n.busy||(this._sounds.setLoading(!1),this._resetFrameTime=!0,this._accumulator=0))}),this.prepareScene(e,{},!0)}prepareScene(e,t,n=!1){let r=this.Scenes.get(e),i=this.Assets;if(!n&&!this._isRunning)throw Error(`Await game launch before changing scenes`);if(t.transition?.duration!==void 0&&!Number.isFinite(t.transition.duration))throw RangeError(`Invalid transition duration`);let a=this.Scenes.LayerIds,o=i.run(e,e=>r.onPreload?.(e),async a=>{if(this.Scenes.get(e)!==r)throw Error(`Scene registration changed`);if(n&&(this.startInternal(),this.launchPause&&(this._isPaused=!0)),a.aborted)return;this.allowCommit=e;try{t.mode===`push`?this.Scenes.pushLayer(e,t.layer):t.mode===`replace`?this.Scenes.replaceLayer(e,t.layer):this.Scenes.switchTo(e,this,t.transition)}finally{this.allowCommit=void 0}if(a.aborted)return;let o=this.Viewport.Config.fps||60,s=()=>{this.onDraw(0,{frameCurrent:1,frameMax:o,fps:o}),this.Viewport.flush()};if(t.transition&&this.Scenes.IsTransitioning){i.revealTransition();let e=performance.now();for(;this.Scenes.IsTransitioning&&!a.aborted;){if(typeof requestAnimationFrame>`u`)this.Scenes.advanceTransition(Number.MAX_VALUE,!0);else{let t=await new Promise(t=>{let n=requestAnimationFrame(e=>{a.removeEventListener(`abort`,r),t(e)}),r=()=>{cancelAnimationFrame(n),t(e)};a.addEventListener(`abort`,r,{once:!0})});if(a.aborted)return;this.Scenes.advanceTransition(Math.max(0,t-e)/1e3,!0),e=t}this.recovery?await this.recovery.submit(s,a):s()}}else this.recovery?await this.recovery.submit(s,a):s()},n?e=>this.onPreload?.(e):void 0),s;return s=i.subscribe(e=>{if(e.phase===`active`||e.phase===`cancelled`){for(let e of a)this.Scenes.LayerIds.includes(e)||i.releaseScene(e);s?.()}}),o}assertPrepared(e){if(this.managed){if(this.allowCommit===e)this.allowCommit=void 0;else if(this.IsLoading||this.Scenes.get(e).onPreload)throw Error(`Use Scenes.loadTo for managed scenes`)}}start(){if(this.managed)throw Error(`Terminate the managed game before starting again`);this.startInternal()}startInternal(){this._logger.info(`Game is starting...`),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._timers.clear(),this._tweens.clear(),this._sounds.reopen(),this._accumulator=0,this._frameCounter=0,this._fpsElapsed=0,this._measuredFps=0;let e=this._loopGeneration;try{this.onReady()}catch(e){throw this._scenes.deactivateVisualBehaviors(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._timers.clear(),this._tweens.clear(),this.stopLoop(),e}e===this._loopGeneration&&(this._scenes.activateVisualBehaviors(),this._isPaused=!1,this._isRunning=!0,this.attachVisibilityListener(),this.startGameLoop(),this._logger.info(`Game has started!`))}pause(){if(this.playback){let e=this._isPaused;if(this.playback.cancel(),!e)return}this.IsLoading&&!this._isRunning?this.launchPause=!this.launchPause:(this._isPaused=!this._isPaused,this._logger.info(`Game is ${this._isPaused?`paused`:`unpaused`}.`))}terminate(){this.recovery?.cancel();let e;if(this.managed){let t=this.managed;this.managed=void 0,this.detached=!1,this._sounds.setLoading(!1);try{this.Scenes.disposeLayers()}catch(t){e=t}finally{t.dispose()}}this._logger.info(`Game is terminating...`),this.cleanupRunResources(!0);let t=this._loopGeneration;try{this.onDisengaged()}finally{let e=this._loopGeneration!==t||this._isRunning||!this._isPaused;this.cleanupRunResources(e)}if(e)throw e;this._logger.info(`Game is terminated!`)}cleanupRunResources(e){this.playback?.cancel(),this._isPaused=!0,this._isRunning=!1,this.stopLoop(),this._cleanupVisibility&&=(this._cleanupVisibility(),null),this._pressedKeys.clear(),this._input.clearAll(),this._uiGamepadButtons.clear(),this._timers.clear(),this._tweens.clear(),this._scenes.deactivateVisualBehaviors(),this._scenes.clearClocks(),e&&this._sounds.stopAll()}step(e){return this.playback?0:this.advanceClock(e,this.timeScale)}advanceClock(e,t,n){if(this.recovery?.resume(()=>this.repaint())||this.optionsOpen||this._isPaused||this.IsLoading||this.detached)return 0;let r=this._loopGeneration,i=Math.max(1,this._viewport.Config.fps??60),a=1/i,o=Math.min(Math.max(0,e),_y);n||(this._accumulator+=o*t);let s=0;for(;n?s===0:this._accumulator>=a&&s<vy;)if(n?(this._input.applyRecordedFrame(n.frame,n.receipt.unsupported),n.receipt.consumed=!0,n.receipt.phase=`input`):(this._accumulator-=a,this._input.pollGamepads(),this.pollModalGamepad(),this._input.update()),this._timers.update(a),n&&(n.receipt.phase=`timers`),this.isStepInterrupted(r)||(this._tweens.update(a),n&&(n.receipt.phase=`tweens`),this.isStepInterrupted(r))||(this._scenes.updateVisualBehaviors(a),n&&(n.receipt.phase=`behaviors`),this.isStepInterrupted(r))||(this.onUpdate(a),n&&(n.receipt.phase=`update`),s+=1,this.isStepInterrupted(r))||(this._scenes.captureVisualContacts(),n&&(n.receipt.phase=`contacts`),this.isStepInterrupted(r)))return s;s===vy&&this._accumulator>=a&&(this._accumulator=0),this._frameCounter+=1,this._fpsElapsed+=o,this._fpsElapsed>=1&&(this._measuredFps=Math.round(this._frameCounter/this._fpsElapsed),this._frameCounter=0,this._fpsElapsed=0);let c={frameCurrent:this._frameCounter%i+1,frameMax:i,fps:this._measuredFps||i};return this.isStepInterrupted(r)||this.drawFrame(o,c),s}drawFrame(e,t){this.recovery?this.recovery.draw(()=>this.paintFrame(e,t)):this.paintFrame(e,t)}paintFrame(e,t){this.onDraw(e,t),this._viewport.Config.showPerfStats&&this._viewport.Canvas&&this._viewport.drawText(`FPS: ${t.fps} (${t.frameCurrent}/${t.frameMax})`,{x:8,y:8},{family:`monospace`,size:`12px`,color:`#0f0`}),this._viewport.Config.showFocusIndicator!==!1&&this._viewport.Canvas&&this.drawFocusIndicator(),this._viewport.flush()}beginReplay(e,t){if(this.playback||!this._isRunning||!this._isPaused)throw Error(`Playback requires a running, paused game with no active replay`);let n=uy(e,t,()=>this._scenes.Current?.Id??null,(e,t)=>{if(this._isRunning?this.detached?t.reason=`detached`:this.IsLoading?t.reason=`loading`:(this.optionsOpen||this._ui.HasModal||this._scenes.HasModal)&&(t.reason=`modal`):t.reason=`stopped`,t.reason)return;let n=this._loopGeneration;this._isPaused=!1;try{this.advanceClock(1/Math.max(1,this._viewport.Config.fps??60),1,{frame:e,receipt:t}),t.consumed?t.phase===`contacts`&&!this.isStepInterrupted(n)?t.status=`completed`:(t.status=`interrupted`,t.reason=this._isRunning?this.IsLoading?`loading`:this.optionsOpen?`modal`:this.playback?`interrupted`:`cancelled`:`stopped`):t.reason=`recovery`}finally{this._isRunning&&n===this._loopGeneration&&(this._isPaused=!0)}},()=>{this.playback=void 0,this._isPaused=!0,this.clearLiveInput()});return this.clearLiveInput(),this.playback=n,n}stepOnce(e){if(this.playback)throw Error(`Use the active replay session`);if(this.IsLoading)return 0;if(!this._isRunning||!this._isPaused)throw Error(`Single-step requires a running, paused game.`);let t=this._loopGeneration;this._isPaused=!1;try{return this.advanceClock(e,1)}finally{this._isRunning&&this._loopGeneration===t&&(this._isPaused=!0)}}get IsFocused(){return this._isFocused}get Config(){return this._config}get Elements(){return this._elements}get Scenes(){return this._scenes}get UI(){return this._ui}get Input(){return this._input}setSceneInputSuppressed(e){this._input.setSuppressed(e||this._ui.HasModal),e&&(this._pressedKeys.clear(),this._ui.cancelPointer())}pollModalGamepad(){let e=new Set;for(let t of this._input.Gamepads)if(t)for(let n=0;n<t.buttons.length;n++){let r=`${t.index}:${n}`;t.buttons[n]?.pressed&&(e.add(r),this._uiGamepadButtons.has(r)||(this._scenes.dispatchInput({type:`gamepad`,button:n,index:t.index})?this._input.captureGamepadButton(n,t.index):this._ui.HasModal&&[0,12,13,14,15].includes(n)&&(n===12||n===13?this._ui.focusNext(n===12):this._ui.handleKeyDown(n===0?`Enter`:n===14?`ArrowLeft`:`ArrowRight`))))}this._uiGamepadButtons.clear();for(let t of Array.from(e))this._uiGamepadButtons.add(t)}get Timers(){return this._timers}get Tweens(){return this._tweens}get Fonts(){return this._fonts}get Logger(){return this._logger}get Sounds(){return this._sounds}get Sprites(){return this._sprites}get State(){return this._state}get Viewport(){return this._viewport}onDraw(e,t){this._scenes.draw(this,e)}onUpdate(e){this._scenes.update(this,e)}clearLiveInput(){this._pressedKeys.clear(),this._uiGamepadButtons.clear(),this._ui.cancelPointer(),this.clearCaptured?.(),this._input.clearAll()}attachVisibilityListener(){if(typeof document>`u`||this._cleanupVisibility)return;let e=!1;this._cleanupVisibility=S1(t=>{this.playback||this.clearLiveInput(),this._sounds.setPageSuspended(t),this._resetFrameTime=!0,t?(e=!this._isPaused,this._isPaused=!0,this.Logger.info(`Game is paused as it is not in focus`)):e&&this._config.autoResumeOnFocus&&!this.playback&&(e=!1,this._isPaused=!1,this.Logger.info(`Game resumed as tab returned to focus`))})}drawFocusIndicator(){if(!this._viewport.Canvas)return;let e=this._viewport.Draw,t=this._viewport.Config.width??360,n=this._viewport.Config.height??270,r=this._isFocused?`● FOCUSED`:`○ CLICK CANVAS TO FOCUS`,i=this._isFocused?84:176,a=t-i-8;e.save(),e.lineWidth=2,e.strokeStyle=this._isFocused?`rgba(52, 211, 153, 0.55)`:`rgba(251, 191, 36, 0.75)`,e.strokeRect(1,1,t-2,n-2),e.fillStyle=this._isFocused?`rgba(6, 78, 59, 0.8)`:`rgba(120, 53, 15, 0.85)`,e.fillRect(a,8,i,20),e.strokeStyle=this._isFocused?`#34d399`:`#fbbf24`,e.lineWidth=1,e.strokeRect(a,8,i,20),e.fillStyle=this._isFocused?`#6ee7b7`:`#fde68a`,e.font=`bold 10px monospace`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(r,a+i/2,18.5),e.restore()}stopLoop(){this._loopGeneration+=1,this._rafId!==null&&typeof cancelAnimationFrame==`function`&&cancelAnimationFrame(this._rafId),this._rafId=null,this._timeoutId!==null&&(clearTimeout(this._timeoutId),this._timeoutId=null)}startGameLoop(){let e=++this._loopGeneration,t=()=>typeof performance<`u`?performance.now():Date.now(),n=t(),r=n,i=()=>{if(typeof requestAnimationFrame==`function`){this._rafId=requestAnimationFrame(a);return}let e=t();r=Math.max(r+16.666666666666668,e),this._timeoutId=setTimeout(()=>a(t()),Math.ceil(r-e))},a=t=>{if(!this._isRunning||e!==this._loopGeneration)return;this._rafId=null,this._timeoutId=null;let r=this._resetFrameTime?0:(t-n)/1e3;this._resetFrameTime=!1,n=t,this.step(r),this._isRunning&&e===this._loopGeneration&&i()};i()}isStepInterrupted(e){return this.optionsOpen||this.IsLoading||this._isPaused||!this._isRunning||e!==this._loopGeneration}onMouseClick(e){}onMouseDown(e){}onMouseUp(e){}onKeyDown(e){}onKeyUp(e){}},by=class{constructor(){this._clips=Object.create(null),this._currentClipId=null,this._frameIndex=0,this._elapsed=0,this._isPlaying=!1,this._direction=`default`}addClip(e){if(this._clips[e.id])throw Error(`Animation clip '${e.id}' is already registered.`);if(!e.frames.length||e.directions&&Object.values(e.directions).some(e=>!e.length))throw Error(`Animation clip '${e.id}' must contain at least one frame.`);if(!Number.isFinite(e.fps)||e.fps<=0)throw Error(`Animation clip '${e.id}' fps must be greater than 0.`);for(let[t,n]of Object.entries(e.directions??{}))if(!/^[a-z][a-z0-9-]*$/.test(t)||t==="default"||!Array.isArray(n)||!n.length)throw Error(`Animation clip '${e.id}' has invalid direction '${t}'.`);let t=[e.frames.length,...Object.values(e.directions??{}).map(e=>e.length)],n=new Set;for(let r of e.events??[]){if(!/^[a-z][a-z0-9-]*$/.test(r.id)||n.has(r.id)||!Number.isInteger(r.startFrame)||!Number.isInteger(r.endFrame)||r.startFrame<0||r.endFrame<r.startFrame||t.some(e=>r.endFrame>=e))throw Error(`Animation clip '${e.id}' has invalid event window '${r.id}'.`);n.add(r.id)}this._clips[e.id]={loop:!0,...e}}play(e,t=!1,n=`default`){if(!this._clips[e])throw Error(`Animation clip '${e}' does not exist.`);if(n!=="default"&&!this._clips[e].directions?.[n])throw Error(`Animation clip '${e}' has no direction '${n}'.`);(this._currentClipId!==e||t||this._direction!==n)&&(this._currentClipId=e,this._direction=n,this._frameIndex=0,this._elapsed=0,this._isPlaying=!0,this.emitFrameEvents()),this._isPlaying=!0}setDirection(e){if(!this._currentClipId)throw Error(`Play a clip before selecting a direction.`);this.play(this._currentClipId,!0,e)}stop(){this._isPlaying=!1}get CurrentClipId(){return this._currentClipId}get FrameIndex(){return this._frameIndex}get CurrentDirection(){return this._direction}get ActiveEvents(){return this._currentClipId?(this._clips[this._currentClipId].events??[]).filter(e=>this._frameIndex>=e.startFrame&&this._frameIndex<=e.endFrame):[]}get CurrentFrame(){return this._currentClipId?this.activeFrames(this._clips[this._currentClipId])[this._frameIndex]??null:null}get IsPlaying(){return this._isPlaying}update(e){if(!this._isPlaying||!this._currentClipId||e<=0)return;let t=this._clips[this._currentClipId],n=this.activeFrames(t),r=1/t.fps;for(this._elapsed+=e;this._elapsed>=r;)if(this._elapsed-=r,this._frameIndex+1<n.length)this._frameIndex+=1,this.emitFrameEvents();else if(t.loop!==!1)this._frameIndex=0,this.emitFrameEvents();else{this._isPlaying=!1,this._elapsed=0,this.onComplete?.(t.id);break}}activeFrames(e){return this._direction==="default"?e.frames:e.directions[this._direction]}emitFrameEvents(){if(!this._currentClipId)return;let e=this._clips[this._currentClipId];for(let t of e.events??[])t.startFrame===this._frameIndex&&this.onEvent?.(e.id,t,this._direction)}};function xy(e,t,n,r){if((e.Config.rotation??0)!==0)throw Error(`Frame regions do not support rotation on '${e.Config.name}'.`);return Sy(e.getWorldPosition(),t,n,r,{flipX:e.Config.flipX,flipY:e.Config.flipY,spriteScale:e.Config.spriteScale})}function Sy(e,t,n,r,i={}){let a=i.spriteScale??1;if(!Number.isFinite(t.renderScale)||t.renderScale<=0||!Number.isFinite(a)||a<=0)throw Error(`Invalid sprite scale for frame '${t.id}/${n.id}'.`);let o=t.renderScale*a;return{...r,frameId:`${t.id}/${n.id}`,x:e.x+(i.flipX?n.pivot.x-r.x-r.width:r.x-n.pivot.x)*o,y:e.y+(i.flipY?n.pivot.y-r.y-r.height:r.y-n.pivot.y)*o,width:r.width*o,height:r.height*o}}var Cy=class{constructor(e,t,n){this.element=e,this.Sheet=t,this.Player=new by,this.owner=Symbol(`frame-body`),this.frames=new Map,this.currentFrame=null,this.disposed=!1,this.initialSprite=e.Config.sprite;for(let e of t.frames)this.frames.set(`${t.id}/${e.id}`,e);for(let e of n){if([e.frames,...Object.values(e.directions??{})].some(e=>e.some(e=>!this.frames.has(e))))throw Error(`Animation clip '${e.id}' references a frame outside sheet '${t.id}'.`);this.Player.addClip(e)}}play(e,t=!1,n=`default`){this.ensureActive(),this.Player.play(e,t,n),this.syncFrame()}update(e){this.ensureActive(),this.Player.update(e),this.syncFrame()}get CurrentFrameId(){return this.Player.CurrentFrame}get FrameIndex(){return this.Player.FrameIndex}get CurrentDirection(){return this.Player.CurrentDirection}get ActiveEventIds(){return this.Player.ActiveEvents.map(e=>e.id)}set onEvent(e){this.Player.onEvent=e}setDirection(e){this.ensureActive(),this.Player.setDirection(e),this.syncFrame()}get WorldRegions(){return this.ensureActive(),this.currentFrame?this.currentFrame.regions.filter(e=>e.enabled!==!1).map(e=>xy(this.element,this.Sheet,this.currentFrame,e)):[]}dispose(){this.disposed||=(this.element.Config.collisions?.replaceOwnedBoxes(this.owner,[]),this.element.Config.sprite===this.Player.CurrentFrame&&(this.element.Config.sprite=this.initialSprite),this.Player.stop(),this.currentFrame=null,!0)}ensureActive(){if(this.disposed)throw Error(`FrameAnimationController is disposed.`)}syncFrame(){let e=this.Player.CurrentFrame;if(!e)return;let t=this.frames.get(e);if(!t)throw Error(`Unknown managed sprite frame '${e}'.`);let n=t.regions.filter(e=>e.role===`body`&&e.enabled!==!1).map(e=>{let n=xy(this.element,this.Sheet,t,e),r=this.element.getWorldPosition();return new a0(this.element,{xOffset:n.x-r.x,yOffset:n.y-r.y,width:n.width,height:n.height,color:`#22c55e`})});this.element.Config.collisions?.replaceOwnedBoxes(this.owner,n),this.element.Config.sprite=e,this.currentFrame=t}},wy=class{constructor(e,t){if(this.onTransition=new fy,this._states=new Map,this._current=null,this._elapsed=0,this._context=e,t)for(let e of Object.keys(t)){let n=t[e];n&&this._states.set(e,n)}}get Current(){return this._current}get StateElapsed(){return this._elapsed}get Context(){return this._context}addState(e,t){return this._states.set(e,t),this}setState(e,t=!1){let n=this._states.get(e);if(!n)throw Error(`State '${e}' is not registered in StateMachine.`);if(!t&&this._current===e||!t&&n.canEnter&&!n.canEnter(this._current,this._context))return!1;let r=this._current;return r!==null&&this._states.get(r)?.onExit?.(e,this._context),this._current=e,this._elapsed=0,n.onEnter?.(r,this._context),this.onTransition.emit({from:r,to:e}),!0}update(e){this._current!==null&&(this._elapsed+=e,this._states.get(this._current)?.onUpdate?.(e,this._context,this._elapsed))}},Ty=class{constructor(e){this._free=[],this._active=new Set,this._create=e.create,this._reset=e.reset,this._maxSize=e.maxSize??1/0;let t=Math.min(e.initialSize??0,this._maxSize);for(let e=0;e<t;e+=1)this._free.push(this._create())}get ActiveCount(){return this._active.size}get AvailableCount(){return this._free.length}acquire(){let e;if(this._free.length>0)e=this._free.pop();else if(this._active.size+this._free.length<this._maxSize)e=this._create();else return null;return this._reset?.(e),this._active.add(e),e}release(e){return this._active.delete(e)?(this._reset?.(e),this._free.push(e),!0):!1}releaseAll(){for(let e of Array.from(this._active))this.release(e)}forEachActive(e){this._active.forEach(t=>e(t))}},Ey=class{constructor(e){this.onChange=new fy,this._data=new Map,this._watchers=new Map,e&&this.fromJSON(e)}get(e,t){return this._data.has(e)?this._data.get(e):t}has(e){return this._data.has(e)}set(e,t){let n=this._data.get(e);return this._data.set(e,t),Object.is(n,t)||this.notify(e,t,n),t}increment(e,t=1){let n=this.get(e,0),r=(typeof n==`number`?n:0)+t;return this.set(e,r)}delete(e){if(!this._data.has(e))return!1;let t=this._data.get(e);return this._data.delete(e),this.notify(e,void 0,t),!0}watch(e,t){let n=this._watchers.get(e);return n||(n=new Set,this._watchers.set(e,n)),n.add(t),()=>{n?.delete(t)}}toJSON(){let e={};return this._data.forEach((t,n)=>{e[n]=t}),e}fromJSON(e){this._data.clear();for(let[t,n]of Object.entries(e))this._data.set(t,n)}notify(e,t,n){this.onChange.emit({key:e,value:t,previous:n});let r=this._watchers.get(e);r&&r.forEach(e=>e(t,n))}},e2=class{constructor(e={}){this._driftX=0,this._driftY=0,this.scrollFactorX=e.scrollFactorX??.5,this.scrollFactorY=e.scrollFactorY??.5,this.autoScrollX=e.autoScrollX??0,this.autoScrollY=e.autoScrollY??0,this.tileWidth=e.tileWidth??256,this.tileHeight=e.tileHeight??256,this.repeatX=e.repeatX??!0,this.repeatY=e.repeatY??!1,this.sourceId=e.sourceId,this.onDrawTile=e.onDrawTile}update(e){this._driftX+=this.autoScrollX*e,this._driftY+=this.autoScrollY*e}computeOffset(e,t=this.tileWidth,n=this.tileHeight){let r=e?e.x-e.viewportWidth/2:0,i=e?e.y-e.viewportHeight/2:0,a=-r*this.scrollFactorX+this._driftX,o=-i*this.scrollFactorY+this._driftY,s=(e,t)=>t>0?(e%t+t)%t-t:e;return{x:this.repeatX?s(a,t):a,y:this.repeatY?s(o,n):o}}draw(e,t,n){let r=e.Draw;if(!r)return;let i=this.sourceId&&n?n.getSource(this.sourceId):null,a=i&&i.naturalWidth||this.tileWidth,o=i&&i.naturalHeight||this.tileHeight;if(a<=0||o<=0)return;let{x:s,y:c}=this.computeOffset(t,a,o),l=e.Config.width??360,u=e.Config.height??360,d=this.repeatX?l:s+a,f=this.repeatY?u:c+o;for(let e=c;e<f;e+=o){for(let t=s;t<d&&(i?r.drawImage(i,t,e,a,o):this.onDrawTile&&this.onDrawTile(r,t,e,a,o),this.repeatX);t+=a);if(!this.repeatY)break}}};function t2(e,t,n){let r=typeof e.version==`number`?e.version:0,i=e.data;for(;r<t;){let e=n[r];if(!e)throw Error(`No save migration found for version ${r}.`);i=e(i),r++}if(r>t)throw Error(`Unsupported save version ${r}.`);return{version:t,savedAt:e.savedAt,data:i}}function n2(e){return{ok:!1,reason:e}}function r2(e){return n2(e?.name===`QuotaExceededError`?`quota`:`storage`)}function i2(e,t=new Set){if(e===null||typeof e==`string`||typeof e==`boolean`||Number.isFinite(e))return;if(!e||typeof e!=`object`||t.has(e))throw TypeError(`Expected JSON data`);let n=Object.getPrototypeOf(e),r=Array.isArray(e),i=Object.keys(e);if((r?n!==Array.prototype||i.length!==e.length||i.some((e,t)=>e!==String(t)):n!==null&&n!==Object.prototype)||Reflect.ownKeys(e).length!==i.length+ +!!r)throw TypeError(`Expected plain JSON data`);t.add(e);for(let n of i){let r=Object.getOwnPropertyDescriptor(e,n);if(!r||!(`value`in r))throw TypeError(`Expected JSON data properties`);i2(r.value,t)}t.delete(e)}var a2=class{constructor(e,t,n,r){if(this.namespace=e,this.version=t,this.storage=n,!e.trim()||!Number.isSafeInteger(t)||t<0)throw RangeError(`Invalid save namespace or version`);let{manual:i=[]}=r;if(typeof i==`number`&&(!Number.isSafeInteger(i)||i<0))throw RangeError(`Invalid slot count`);let a=typeof i==`number`?Array.from({length:i},(e,t)=>String(t+1)):i.slice();if(new Set(a).size!==a.length||a.some(e=>!e.trim()||e.includes(`:`)))throw RangeError(`Use distinct nonempty slot names without colons`);let o=a.slice();r.autosave&&o.push(Object.freeze({kind:`autosave`})),r.checkpoint&&o.push(Object.freeze({kind:`checkpoint`})),this.slots=Object.freeze(o),this.policy=Object.freeze({...r,migrations:{...r.migrations}})}allows(e,t){return this.policy[e]===!1||e===`delete`&&this.policy.write===!1?!1:this.slots.some(e=>typeof e==`string`?e===t:typeof t==`object`&&t?.kind===e.kind)}key(e){return typeof e==`string`?this.namespace+`:save:`+e:this.namespace+`:automatic:`+e.kind}read(e){try{return{ok:!0,value:this.storage.getItem(e)}}catch(e){return r2(e)}}decode(e){if(e===null)return n2(`missing`);let t;try{t=JSON.parse(e)}catch{return n2(`corrupt`)}if(!t||!Number.isSafeInteger(t.version)||t.version<0||typeof t.savedAt!=`string`||!Number.isFinite(Date.parse(t.savedAt))||!Object.prototype.hasOwnProperty.call(t,`data`))return n2(`corrupt`);let{version:n}=t;try{let e=t2(t,this.version,this.policy.migrations);if(i2(e.data),this.policy.validate(e.data))return{ok:!0,value:{envelope:e,version:n}}}catch{}return n2(n===this.version?`corrupt`:`migration`)}load(e){if(!this.allows(`load`,e))return n2(`forbidden`);let t=this.read(this.key(e));if(!t.ok)return t;let n=this.decode(t.value);return n.ok?{ok:!0,value:n.value.envelope}:n}metadata(e){if(!this.allows(`load`,e))return n2(`forbidden`);let t=this.read(this.key(e));if(!t.ok)return t;let n=this.decode(t.value);if(!n.ok)return n;let{version:r,envelope:i}=n.value;return{ok:!0,value:{slot:e,version:r,savedAt:i.savedAt}}}list(){return this.slots.map(e=>({slot:e,result:this.metadata(e)}))}change(e,t,n){let r=this.key(e),i=this.read(r);if(!i.ok)return i;let a=t===null;if(i.value===null&&a)return n2(`missing`);if(i.value!==null){let t=this.decode(i.value);if(!t.ok)return t;if(a?this.policy.confirmDelete:this.policy.confirmOverwrite){let{envelope:r,version:i}=t.value;if(n?.(a?`delete`:`overwrite`,{slot:e,savedAt:r.savedAt,version:i})!==!0)return n2(`confirmation`)}let o=this.read(r);if(!o.ok)return o;if(o.value!==i.value)return n2(`changed`)}try{return t===null?this.storage.removeItem(r):this.storage.setItem(r,t),{ok:!0,value:void 0}}catch(e){return r2(e)}}save(e,t,n){if(!this.allows(`write`,e))return n2(`forbidden`);let r;try{i2(t),r=JSON.stringify({version:this.version,savedAt:new Date().toISOString(),data:t})}catch{return n2(`invalid`)}let i=this.decode(r);if(!i.ok)return n2(`invalid`);let a=this.change(e,r,n);return a.ok?{ok:!0,value:i.value.envelope}:a}delete(e,t){return this.allows(`delete`,e)?this.change(e,null,t):n2(`forbidden`)}},o2=class{static async load(e,t,n,r){let i=Object.entries(e.images??{}),a=Object.entries(e.sounds??{}),o=i.length+a.length,s=0,c=()=>{let e={loaded:s,total:o,progress:o===0?1:s/o};return r?.(e),e};if(o===0)return c();let l=[],u=e.version?{cacheBust:e.version,cacheBustParam:e.cacheBustParam}:void 0;for(let e=0;e<i.length;e+=1){let[n,r]=i[e];t.addSource(n,r,u),l.push(t.preload(n).then(()=>{s+=1,c()}))}for(let e=0;e<a.length;e+=1){let[t,r]=a[e];n.addSource(t,r,u),l.push(n.preload(t).then(()=>{s+=1,c()}))}return await Promise.all(l),{loaded:s,total:o,progress:s/o}}},s2=class{constructor(e,t=1,n){this.namespace=e,this._memoryFallback=new Map,this._prefix=`${e}:save:`,this._schemaVersion=t,this._storage=n||(typeof window<`u`&&`localStorage`in window?{getItem:e=>window.localStorage.getItem(e),setItem:(e,t)=>window.localStorage.setItem(e,t),removeItem:e=>window.localStorage.removeItem(e)}:{getItem:e=>this._memoryFallback.get(e)??null,setItem:(e,t)=>{this._memoryFallback.set(e,t)},removeItem:e=>{this._memoryFallback.delete(e)}})}slots(e){return new a2(this.namespace,this._schemaVersion,this._storage,e)}save(e,t){let n={version:this._schemaVersion,savedAt:new Date().toISOString(),data:t};return this._storage.setItem(`${this._prefix}${e}`,JSON.stringify(n)),n}load(e,t={}){let n=this._storage.getItem(`${this._prefix}${e}`);return n?t2(JSON.parse(n),this._schemaVersion,t):null}delete(e){this._storage.removeItem(`${this._prefix}${e}`)}};function c2(e,t,n){if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||![0,1,2,3].includes(n))throw Error(`Invalid footprint offset or quarter-turn.`);switch(n){case 0:return{dx:e,dy:t};case 1:return{dx:-t||0,dy:e};case 2:return{dx:-e||0,dy:-t||0};case 3:return{dx:t,dy:-e||0}}}function l2(e,t,n){if(!Number.isSafeInteger(e.col)||!Number.isSafeInteger(e.row)||!Array.isArray(t)||!t.length)throw Error(`Invalid footprint anchor or cells.`);let r=new Set;return t.map(t=>{if(!t||typeof t.solid!=`boolean`||typeof t.interaction!=`boolean`)throw Error(`Invalid footprint cell flags.`);let i=c2(t.dx,t.dy,n),a=e.col+i.dx,o=e.row+i.dy;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(o)||r.has(`${a},${o}`))throw Error(`Duplicate or unsafe rotated footprint cell.`);return r.add(`${a},${o}`),{col:a,row:o,solid:t.solid,interaction:t.interaction}})}var u2=class extends m0{constructor(e,t,n={}){super(e,t,n),this.animation=null,this.staticBodyOwner=Symbol(`managed-static-body`),this.frameSheets=new Map,this.staticFrameKey=null}onUpdate(e,t){this.animation?this.animation.update(t):this.syncStaticBody()}configureManagedFrames(e){this.frameSheets=new Map(e.map(e=>[e.id,e])),this.staticFrameKey=null,this.animation||this.syncStaticBody()}playManagedAnimation(e,t,n=!1,r=`default`){this.animation?.Sheet.id===e.id&&this.animation.Player.CurrentClipId===t.id?this.animation.play(t.id,n,r):(this.animation?.dispose(),this.Config.collisions?.replaceOwnedBoxes(this.staticBodyOwner,[]),this.staticFrameKey=null,this.animation=new Cy(this,e,[t]),this.animation.onEvent=(e,t)=>this.onAnimationEvent?.(t.id),this.animation.play(t.id,!1,r),this.Config.collisions.Active=!0)}setManagedFrame(e){this.animation?.dispose(),this.animation=null,this.Config.sprite=e,this.staticFrameKey=null,this.syncStaticBody()}get CurrentManagedClipId(){return this.animation?.Player.CurrentClipId??null}syncStaticBody(){let e=this.Config.sprite??``,t=`${e}|${this.Config.spriteScale??1}|${this.Config.flipX??!1}|${this.Config.flipY??!1}`;if(t===this.staticFrameKey)return;let n=e.indexOf(`/`),r=this.frameSheets.get(e.slice(0,n)),i=r?.frames.find(t=>t.id===e.slice(n+1)),a=this.getWorldPosition(),o=r&&i?i.regions.filter(e=>e.role===`body`&&e.enabled!==!1).map(e=>{let t=xy(this,r,i,e);return new a0(this,{xOffset:t.x-a.x,yOffset:t.y-a.y,width:t.width,height:t.height,color:`#22c55e`})}):[];this.Config.collisions?.replaceOwnedBoxes(this.staticBodyOwner,o),o.length&&(this.Config.collisions.Active=!0),this.staticFrameKey=t}onDraw(e,t){if(this.Config.sprite)return e.Viewport.drawElement(this);let n=this.getWorldPosition(),r=this.Config.size,i=typeof this.State.color==`string`?this.State.color:`#38bdf8`;e.Viewport.drawRect(n.x,n.y,r.width*r.scale,r.height*r.scale,i)}},d2=class{constructor(){this._factories=Object.create(null)}register(e,t){if(this._factories[e])throw Error(`Prefab '${e}' is already registered.`);this._factories[e]=t}has(e){return!!this._factories[e]}create(e,t,n,r={}){let i=this._factories[e];if(!i)throw Error(`Prefab '${e}' is not registered.`);return i(t,{...n,type:e},r)}},f2=class{get Loading(){return this.loadingState}setLoading(e){this.loadingState=e}clearClocks(){this.Timers.clear(),this.Tweens.clear()}constructor(e,t){this.Timers=new py,this.Tweens=new hy,this._map=null,this._camera=null,this._objectDefinitions=new Map,this._visualBehaviors=new Map,this._objectVisualBehaviors=new Map,this._visualPhysics=new Map,this._visualCollision=new g0,this._visualBehaviorsActive=!1,this._logger=e,this._config={depthSort:!1,...t},this._elements=new pv(e)}get Id(){return this._config.id}get Config(){return this._config}get Elements(){return this._elements}get Logger(){return this._logger}addVisualBehavior(e){if(this._visualBehaviors.has(e.Id)||e.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${e.Id}' in scene '${this.Id}'.`);this._visualBehaviors.set(e.Id,e),this._visualBehaviorsActive&&e.enter()}getVisualBehavior(e){return this._visualBehaviors.get(e)}emitVisualSignal(e,t){if(this._visualBehaviorsActive){for(let t of Array.from(this._visualBehaviors.values()))t.emit(e);if(t){this.pruneObjectVisualBehaviors();for(let{runner:n}of Array.from(this._objectVisualBehaviors.get(t)?.values()??[]))n.emit(e)}}}addObjectVisualBehavior(e,t){let n=this._elements.get(e),r=this._objectVisualBehaviors.get(e)??new Map;if(r.has(t.Id)||t.IsDisposed)throw Error(`Invalid or duplicate visual behavior '${t.Id}' on '${e}'.`);r.set(t.Id,{element:n,runner:t}),this._objectVisualBehaviors.set(e,r),this._visualBehaviorsActive&&t.enter()}getObjectVisualBehavior(e,t){return this.pruneObjectVisualBehaviors(),this._objectVisualBehaviors.get(e)?.get(t)?.runner}addVisualPhysics(e,t){let n=this._elements.get(e);if(!(n instanceof u2)||this._visualPhysics.has(e)||!v0(t))throw Error(`Scene '${this.Id}': invalid visual physics owner '${e}'.`);this._visualPhysics.set(e,{element:n,body:new _0(t),onFloor:!1})}setVisualVelocity(e,t,n){this.pruneVisualPhysics();let r=this._visualPhysics.get(e)?.body;if(!r||t===void 0&&n===void 0||t!==void 0&&!Number.isFinite(t)||n!==void 0&&!Number.isFinite(n))throw Error(`Scene '${this.Id}': unavailable visual body '${e}'.`);t!==void 0&&(r.vx=t),n!==void 0&&(r.vy=n)}jumpVisualObject(e,t){this.pruneVisualPhysics();let n=this._visualPhysics.get(e);if(!n||!Number.isFinite(t)||t<=0)throw Error(`Scene '${this.Id}': unavailable jump body '${e}'.`);return n.onFloor?(n.body.vy=-t,n.onFloor=!1,!0):!1}getVisualPhysics(e){this.pruneVisualPhysics();let t=this._visualPhysics.get(e);return t?{vx:t.body.vx,vy:t.body.vy,onFloor:t.onFloor}:void 0}pruneVisualPhysics(){for(let[e,t]of Array.from(this._visualPhysics))this._elements.has(e)&&this._elements.get(e)===t.element||this._visualPhysics.delete(e)}pruneObjectVisualBehaviors(){for(let[e,t]of Array.from(this._objectVisualBehaviors)){let n=this._elements.has(e)?this._elements.get(e):null;for(let[e,r]of Array.from(t))n!==r.element&&(r.runner.dispose(),t.delete(e));t.size||this._objectVisualBehaviors.delete(e)}}activateVisualBehaviors(){if(!this._visualBehaviorsActive){this._visualBehaviorsActive=!0;for(let e of Array.from(this._visualBehaviors.values()))e.enter();this.pruneObjectVisualBehaviors();for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values()))t.enter()}}deactivateVisualBehaviors(){this._visualBehaviorsActive=!1;for(let e of Array.from(this._visualBehaviors.values()))e.leave();for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values()))t.leave()}tickVisualBehaviors(e){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(let t of Array.from(this._visualBehaviors.values())){if(!this._visualBehaviorsActive)break;this._elements.diagnostics?this._elements.diagnostics.time(`script`,t.Id,()=>t.tick(e)):t.tick(e)}for(let t of Array.from(this._objectVisualBehaviors.values()))for(let{runner:n}of Array.from(t.values())){if(!this._visualBehaviorsActive)return;this._elements.diagnostics?this._elements.diagnostics.time(`script`,n.Id,()=>n.tick(e)):n.tick(e)}}}captureVisualContacts(){if(this._visualBehaviorsActive){this.pruneObjectVisualBehaviors();for(let e of Array.from(this._visualBehaviors.values())){if(!this._visualBehaviorsActive)break;e.captureContacts()}for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values())){if(!this._visualBehaviorsActive)return;t.captureContacts()}}}disposeVisualBehaviors(){this.deactivateVisualBehaviors();for(let e of Array.from(this._visualBehaviors.values()))e.dispose();this._visualBehaviors.clear();for(let e of Array.from(this._objectVisualBehaviors.values()))for(let{runner:t}of Array.from(e.values()))t.dispose();this._objectVisualBehaviors.clear(),this._visualPhysics.clear()}get Map(){return this._map}setMap(e){this._map&&this._map!==e&&this._map.dispose(),this._map=e}get Camera(){return this._camera}setCamera(e){this._camera=e}pickMapSurface(e,t){if(!this._map)return null;let n=this._camera?.screenToWorld({x:e,y:t})??{x:e,y:t};return this._map.pickSurface(n.x,n.y)}registerObjectDefinition(e){if(e.schemaVersion!==1||this._objectDefinitions.has(e.id)||!e.footprint.length)throw Error(`Invalid or duplicate managed object definition '${e.id}'.`);this._objectDefinitions.set(e.id,{...e,footprint:e.footprint.map(e=>({...e}))})}getObjectDefinition(e){return this._objectDefinitions.get(e)}occupantsAt(e,t){let n=[];for(let r of this._elements.All){let i=r.Config.gridPlacement,a=this._objectDefinitions.get(r.Config.type??``);if(i&&a)for(let o of l2(i,a.footprint,i.quarterTurns))o.col===e&&o.row===t&&n.push({name:r.Config.name,solid:o.solid,interaction:o.interaction})}return n}isCellTraversable(e,t,n){return!!this._map?.isWalkable(e,t)&&!this.occupantsAt(e,t).some(e=>e.solid&&e.name!==n)}tryMoveGridObject(e,t,n){let r=this._elements.get(e),i=r.Config.gridPlacement,a=this._objectDefinitions.get(r.Config.type??``);if(!this._map||!i||!a||!Number.isSafeInteger(t)||!Number.isSafeInteger(n))throw Error(`Grid movement needs a mapped, placed object and integer cell offset: ${e}`);let o={col:i.col+t,row:i.row+n,quarterTurns:i.quarterTurns};return!l2(o,a.footprint,o.quarterTurns).some(t=>!this.isCellTraversable(t.col,t.row,e))&&(r.Config.gridPlacement=o,r.Config.pos=this._map.groundAnchor(o.col,o.row),!0)}canInteractGrid(e,t){if(!this._map)throw Error(`Grid interaction needs a mapped scene.`);let n=this._elements.get(e),r=this._elements.get(t),i=n.Config.gridPlacement,a=r.Config.gridPlacement,o=this._objectDefinitions.get(n.Config.type??``),s=this._objectDefinitions.get(r.Config.type??``);if(!i||!a||!o||!s)throw Error(`Grid interaction needs placed managed objects: ${e}, ${t}`);let c=l2(i,o.footprint,i.quarterTurns),l=l2(a,s.footprint,a.quarterTurns).filter(e=>e.interaction);return c.some(e=>l.some(t=>Math.abs(e.col-t.col)+Math.abs(e.row-t.row)<=1))}onEnter(e){}onExit(e){}onUpdate(e,t){this._elements.update(e,t),this.pruneVisualPhysics();for(let[e,n]of Array.from(this._visualPhysics)){if(!this._elements.has(e)||this._elements.get(e)!==n.element){this._visualPhysics.delete(e);continue}let r=this._elements.All.filter(e=>e!==n.element&&e.Config.collisions?.Active);n.onFloor=n.body.step(n.element,r,t,this._visualCollision).onFloor}this._camera?.update(t)}onDraw(e,t){this._camera&&e.Viewport.beginCamera(this._camera);try{this.drawWorld(e,t)}finally{this._camera&&e.Viewport.endCamera()}}drawWorld(e,t){if(this._map?.IsElevated){let n=this._map,r=[];for(let t=0;t<n.Rows;t++)for(let i=0;i<n.Columns;i++)r.push({y:n.groundAnchor(i,t).y,rank:0,id:`${t.toString().padStart(8,`0`)}:${i.toString().padStart(8,`0`)}`,draw:()=>n.drawGroundCell(i,t,e.Viewport,e.Sprites)});for(let i of this._elements.All)r.push({y:i.Config.gridPlacement?n.groundAnchor(i.Config.gridPlacement.col,i.Config.gridPlacement.row).y:i.Config.pos?.y??0,rank:1+(i.Config.zIndex??0),id:i.Config.name,draw:()=>this._elements.drawElement(i,e,t)});r.sort((e,t)=>e.y-t.y||e.rank-t.rank||e.id.localeCompare(t.id));for(let e of r)e.draw();n.drawForeground(e.Viewport,e.Sprites)}else this._map?.draw(e.Viewport,e.Sprites),this._config.depthSort?this._elements.redrawSorted(e,t):this._elements.redraw(e,t)}},p2={0:e=>({version:1,id:e.id??`untitled`,depthSort:!!e.depthSort,metadata:e.metadata,elements:Array.isArray(e.elements)?e.elements.map(e=>({name:e.name??`Unnamed Element`,type:e.type??`default`,parent:e.parent,sprite:e.sprite,pos:{x:e.pos?.x??0,y:e.pos?.y??0},size:{width:e.size?.width??10,height:e.size?.height??10,scale:e.size?.scale??1},zIndex:e.zIndex??0,state:e.state??{}})):[]}),1:e=>({...e,version:2})},m2=class e{static populate(t,n,r){if(!n||![1,2].includes(n.version))throw Error(`Scene '${t.Id}': authored data must use SceneSerializer v1 or v2.`);let i=e.migrate(n);if(i.id!==t.Id||!Array.isArray(i.elements))throw Error(`Scene '${t.Id}': authored data must have matching id and elements.`);let a=new Set(t.Elements.All.map(e=>e.Config.name)),o=new Map;for(let e of t.Elements.All)o.set(e.Config.name,e.Config.parent);for(let e of i.elements){if(!e||typeof e.name!=`string`||!e.name||typeof e.type!=`string`||!e.type)throw Error(`Scene '${t.Id}': element requires a name and prefab type.`);if(a.has(e.name))throw Error(`Scene '${t.Id}': duplicate element '${e.name}'.`);if(!r.has(e.type))throw Error(`Scene '${t.Id}': prefab '${e.type}' is not registered for '${e.name}'.`);if(e.behaviorIds!==void 0&&(!Array.isArray(e.behaviorIds)||e.behaviorIds.some(e=>typeof e!=`string`||!/^[a-z][a-z0-9-]*$/.test(e))||new Set(e.behaviorIds).size!==e.behaviorIds.length))throw Error(`Scene '${t.Id}': invalid behavior IDs for '${e.name}'.`);if(e.visualPhysics!==void 0&&!v0(e.visualPhysics))throw Error(`Scene '${t.Id}': invalid visual physics for '${e.name}'.`);if(!e.pos||!Number.isFinite(e.pos.x)||!Number.isFinite(e.pos.y)||!e.size||!Number.isFinite(e.size.width)||!Number.isFinite(e.size.height)||!Number.isFinite(e.size.scale))throw Error(`Scene '${t.Id}': invalid transform for '${e.name}'.`);if(e.spriteScale!==void 0&&(!Number.isFinite(e.spriteScale)||e.spriteScale<=0))throw Error(`Scene '${t.Id}': invalid sprite scale for '${e.name}'.`);if(e.gridPlacement!==void 0){let n=e.gridPlacement,r=t.getObjectDefinition(e.type);if(!t.Map||!Number.isSafeInteger(n?.col)||!Number.isSafeInteger(n?.row)||![0,1,2,3].includes(n?.quarterTurns)||n.col<0||n.row<0||n.col>=t.Map.Columns||n.row>=t.Map.Rows||(e.rotation??0)!==0||!r)throw Error(`Scene '${t.Id}': invalid grid placement for '${e.name}'.`);if(l2(n,r.footprint,n.quarterTurns).some(e=>e.col<0||e.row<0||e.col>=t.Map.Columns||e.row>=t.Map.Rows))throw Error(`Scene '${t.Id}': footprint for '${e.name}' extends outside the map.`)}a.add(e.name),o.set(e.name,e.parent)}for(let e of Array.from(a)){let n=new Set,r=e;for(;r;){if(!a.has(r))throw Error(`Scene '${t.Id}': missing parent '${r}' for '${e}'.`);if(n.has(r))throw Error(`Scene '${t.Id}': cyclic parent chain at '${r}'.`);n.add(r),r=o.get(r)}}let s=i.elements.map(e=>r.create(e.type,t.Logger,{name:e.name,type:e.type,parent:e.parent,behaviorIds:e.behaviorIds?[...e.behaviorIds]:void 0,visualPhysics:e.visualPhysics?{...e.visualPhysics}:void 0,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement?t.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):{...e.pos},gridPlacement:e.gridPlacement?{...e.gridPlacement}:void 0,size:{...e.size},rotation:e.rotation,flipX:e.flipX,flipY:e.flipY,alpha:e.alpha,zIndex:e.zIndex},e.state??{}));s.forEach((e,n)=>{let r=i.elements[n];if(!(e instanceof m0)||e.Config.name!==r.name||e.Config.type!==r.type||e.Config.parent!==r.parent)throw Error(`Scene '${t.Id}': prefab '${r.type}' returned an incompatible element for '${r.name}'.`)});let c=[];try{for(let e of s)t.Elements.add(e),c.push(e.Config.name);t.Config.depthSort=i.depthSort??t.Config.depthSort,t.Config.metadata=i.metadata??t.Config.metadata}catch(e){for(let e of c.reverse())t.Elements.remove(e);throw e}}static serialize(e){return{version:2,id:e.Id,depthSort:!!e.Config.depthSort,...e.Config.metadata?{metadata:e.Config.metadata}:{},elements:e.Elements.All.map(e=>({name:e.Config.name,type:e.Config.type??`default`,...e.Config.parent?{parent:e.Config.parent}:{},...e.Config.behaviorIds?.length?{behaviorIds:[...e.Config.behaviorIds]}:{},...e.Config.visualPhysics?{visualPhysics:{...e.Config.visualPhysics}}:{},...e.Config.sprite?{sprite:e.Config.sprite}:{},...e.Config.spriteScale!==void 0&&e.Config.spriteScale!==1?{spriteScale:e.Config.spriteScale}:{},pos:{x:e.Config.pos?.x??0,y:e.Config.pos?.y??0},size:{width:e.Config.size?.width??10,height:e.Config.size?.height??10,scale:e.Config.size?.scale??1},...e.Config.rotation!==void 0&&e.Config.rotation!==0?{rotation:e.Config.rotation}:{},...e.Config.flipX?{flipX:!0}:{},...e.Config.flipY?{flipY:!0}:{},...e.Config.alpha!==void 0&&e.Config.alpha!==1?{alpha:e.Config.alpha}:{},zIndex:e.Config.zIndex??0,...e.Config.gridPlacement?{gridPlacement:{...e.Config.gridPlacement}}:{},state:{...e.State}}))}}static migrate(e,t={}){let n={...p2,...t},r={...e},i=typeof r.version==`number`?r.version:0;for(;i<2;){let e=n[i];if(!e)throw Error(`No scene migration found for version ${i}.`);r=e(r),i=typeof r.version==`number`?r.version:i+1}if(i>2)throw Error(`Unsupported scene schema version ${i}.`);return r}static deserialize(t,n,r,i={}){let a=e.migrate(t,i),o=new f2(n,{id:a.id,depthSort:a.depthSort,metadata:a.metadata});for(let e of a.elements){let t={name:e.name,type:e.type,parent:e.parent,sprite:e.sprite,spriteScale:e.spriteScale,pos:e.gridPlacement&&o.Map?o.Map.groundAnchor(e.gridPlacement.col,e.gridPlacement.row):{x:e.pos.x,y:e.pos.y},gridPlacement:e.gridPlacement?{...e.gridPlacement}:void 0,size:{width:e.size.width,height:e.size.height,scale:e.size.scale},...e.rotation===void 0?{}:{rotation:e.rotation},...e.flipX===void 0?{}:{flipX:e.flipX},...e.flipY===void 0?{}:{flipY:e.flipY},...e.alpha===void 0?{}:{alpha:e.alpha},zIndex:e.zIndex},i=r.create(e.type,n,t,e.state??{});o.Elements.add(i)}return o}};function h2(){return{version:`0.8.31`,images:{logo:new URL(new URL(`logo-Nvghn4I7.png`,import.meta.url).href,``+import.meta.url).href,performer:new URL(new URL(`performer-C8j7w3-X.png`,import.meta.url).href,``+import.meta.url).href,lionOnly:new URL(new URL(`lion_only-CxmgE84Y.png`,import.meta.url).href,``+import.meta.url).href,walker:new URL(new URL(`walker-qcX-372Q.png`,import.meta.url).href,``+import.meta.url).href,trapeze:new URL(new URL(`trapeze-Bt7og9lY.png`,import.meta.url).href,``+import.meta.url).href,monkey:new URL(new URL(`monkey-B5iBumEV.png`,import.meta.url).href,``+import.meta.url).href,monkeyPink:new URL(new URL(`monkey_pink-DpbWWhQM.png`,import.meta.url).href,``+import.meta.url).href,obstacles:new URL(new URL(`obstacles-D9d46Et_.png`,import.meta.url).href,``+import.meta.url).href,pedestal:new URL(new URL(`pedestal-B6Ltr5Th.png`,import.meta.url).href,``+import.meta.url).href,hoop:new URL(new URL(`hoop-CZbiR8lg.png`,import.meta.url).href,``+import.meta.url).href,hoopSmall:new URL(new URL(`hoop_small-CJYNWiWU.png`,import.meta.url).href,``+import.meta.url).href,bag:new URL(new URL(`bag-CpOY4bJ_.png`,import.meta.url).href,``+import.meta.url).href,spring:new URL(new URL(`spring-CJdBst3z.png`,import.meta.url).href,``+import.meta.url).href,crowd:new URL(new URL(`crowd-CFsCyReb.png`,import.meta.url).href,``+import.meta.url).href,ball:new URL(new URL(`ball-CqgbrvyE.png`,import.meta.url).href,``+import.meta.url).href,horse:new URL(new URL(`horse-DM72r4Zh.png`,import.meta.url).href,``+import.meta.url).href,horseOnly:new URL(new URL(`horse_only-B0wg4oGG.png`,import.meta.url).href,``+import.meta.url).href,wave:new URL(new URL(`wave-BBp1-t56.png`,import.meta.url).href,``+import.meta.url).href},sounds:{bgm:new URL(new URL(`bgm-DxvFyPjm.wav`,import.meta.url).href,``+import.meta.url).href,bgm_stage2:new URL(new URL(`bgm_stage2-DysH7GcR.wav`,import.meta.url).href,``+import.meta.url).href,bgm_stage5:new URL(new URL(`bgm_stage5-0MHmYSsN.wav`,import.meta.url).href,``+import.meta.url).href,jump:new URL(new URL(`jump-6Xi4trVG.wav`,import.meta.url).href,``+import.meta.url).href,score:new URL(new URL(`score-HzEGHTA_.wav`,import.meta.url).href,``+import.meta.url).href,hurt:new URL(new URL(`hurt-BPSdxLxP.wav`,import.meta.url).href,``+import.meta.url).href,clear:new URL(new URL(`clear-BWUMHnfJ.wav`,import.meta.url).href,``+import.meta.url).href,gameover:new URL(new URL(`gameover-C_AOHLKl.wav`,import.meta.url).href,``+import.meta.url).href}}}var g2=3160,_2={schemaVersion:1,id:`logo-managed`,image:{width:896,height:252},renderScale:1,frames:[{id:`full`,rect:{x:0,y:0,width:896,height:252},pivot:{x:0,y:0},regions:[]}]},v2={schemaVersion:1,id:`managed-title`,referenceSize:{width:256,height:240},nodes:[{id:`start`,type:`button`,bounds:{x:28,y:201,width:200,height:18},text:`START / RESTART`,command:`start-run`}]},y2=class extends f2{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`title`}),this.game=t?e:null,this.blink=0,this.top10=[],this.starting=!1,this.startButton=new x0({id:`circus-start`,bounds:v2.nodes[0].bounds,label:v2.nodes[0].text,font:{family:`monospace`,size:`10px`,weight:`bold`},ariaLabel:`Start Circus game`,onClick:()=>this.startRun()})}startRun(){this.starting||(this.starting=!0,this.game.restartRun())}onEnter(e){e&&(this.game=e),this.game.Sounds.stopMusic(),this.blink=0,this.starting=!1,this.game.UI.add(this.startButton),this.top10=this.game.getTop10(),this.top10[0]&&this.top10[0].score>this.game.store.get(`hiScore`,0)&&this.game.store.set(`hiScore`,this.top10[0].score)}onExit(){this.game.UI.remove(this.startButton.id)}onUpdate(e,t){this.blink+=t;let n=this.game.Input;(n.isActionJustPressed(`jump`)||n.isActionJustPressed(`confirm`)||n.isActionJustPressed(`menu`))&&this.startRun()}onDraw(){let e=this.game.Viewport,t=e.Draw;e.clear();let n=(e,n,{size:r=`9px`,weight:i=`normal`,color:a=`#f8fafc`}={})=>{t.save(),t.font=`${i} ${r} monospace`,t.textAlign=`center`,t.textBaseline=`top`,t.fillStyle=a,t.fillText(e,128,n),t.restore()},r=_2.frames[0],i=this.game.Sprites.getSource(`logo`);if(i){let e=r.rect;t.drawImage(i,e.x,e.y,e.width,e.height,16,4,224,63)}else e.drawRect(18,12,220,30,`#7f1d1d`,`#fbbf24`,2),n(`CIRCUS CHARLIE`,19,{size:`14px`,weight:`bold`,color:`#fde047`});if(n(`TOP 10 HIGH SCORES`,71,{size:`9px`,weight:`bold`,color:`#38bdf8`}),e.drawRect(18,82,220,118,`#020617`,`#334155`,1),this.top10.length===0)n(`NO SCORES RECORDED YET`,136,{size:`9px`,color:`#94a3b8`});else for(let e=0;e<this.top10.length;e++){let t=this.top10[e],r=String(e+1).padStart(2,` `),i=t.name.padEnd(10,` `),a=String(Math.floor(t.score)).padStart(6,`0`),o=e===0?`#fde047`:e<3?`#f472b6`:`#f8fafc`;n(`${r}. ${i} ${a}`,87+e*11,{size:`9px`,weight:`bold`,color:o})}n(`ORIGINAL GAME BY KONAMI`,220,{size:`8px`,weight:`bold`,color:`#fde047`}),n(`MAVERICK ENGINE SHOWCASE`,230,{size:`8px`,color:`#94a3b8`}),this.game.UI.draw(e)}},b2={schemaVersion:1,id:`managed-stage-select`,referenceSize:{width:256,height:240},nodes:[{id:`heading`,type:`label`,bounds:{x:24,y:44,width:208,height:14},text:`SELECT STAGE`},{id:`stage-1`,type:`button`,bounds:{x:24,y:74,width:208,height:22},text:`STAGE 1: LION & HOOPS`,command:`start-stage-1`},{id:`stage-2`,type:`button`,bounds:{x:24,y:102,width:208,height:22},text:`STAGE 2: TIGHTROPE`,command:`start-stage-2`},{id:`stage-3`,type:`button`,bounds:{x:24,y:130,width:208,height:22},text:`STAGE 3: ROLLING BALL`,command:`start-stage-3`},{id:`stage-4`,type:`button`,bounds:{x:24,y:158,width:208,height:22},text:`STAGE 4: VAULTING HORSE`,command:`start-stage-4`},{id:`stage-5`,type:`button`,bounds:{x:24,y:186,width:208,height:22},text:`STAGE 5: TRAPEZE`,command:`start-stage-5`}]},x2=e=>{let t=b2.nodes.find(t=>t.id===e);if(!t)throw Error(`Missing managed stage-select node: ${e}`);return t},S2=[1,2,3,4,5].map(e=>{let t=x2(`stage-${e}`);return{num:e,title:t.text,bounds:t.bounds}}),C2=class extends f2{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`stage-select`}),this.game=t?e:null,this.entering=!1,this.selectedIndex=0,this.stageButtons=S2.map((e,t)=>new x0({id:`circus-stage-${e.num}`,bounds:e.bounds,label:e.title,font:{family:`monospace`,size:`9px`,weight:`bold`},colors:{normal:`#0f172a`,hover:`#2563eb`,pressed:`#1d4ed8`,disabled:`#1e293b`,border:`#475569`,text:`#cbd5e1`,disabledText:`#64748b`},ariaLabel:`Select ${e.title}`,onClick:()=>{this.chooseStage(e.num)}})),this.stageButtons.forEach((e,t)=>{e.onPointerEnter=()=>{e.enabled&&this.game&&(this.selectedIndex=t,this.game.UI.setFocus(e))}})}async chooseStage(e){if(this.entering||!this.game||this.game.isStageCompleted(e))return!1;this.entering=!0;try{let t=await this.game.startStage(e,!1);return t||(this.entering=!1),!!t}catch{return this.entering=!1,!1}}syncButtonStyles(){for(let e of this.stageButtons){if(!e.enabled){e.isFocused=!1,e.isHovered=!1,e.isPressed=!1,e.colors.border=`#475569`;continue}let t=e.isFocused||e.isHovered;e.colors.normal=t?`#1d4ed8`:`#0f172a`,e.colors.border=t?`#fbbf24`:`#475569`,e.colors.text=t?`#fde047`:`#cbd5e1`}}refreshButtons(){let e=-1;for(let t=0;t<S2.length;t++){let n=S2[t],r=this.stageButtons[t],i=this.game.isStageCompleted(n.num);r.enabled=!i,r.label=i?`${n.title} [DONE]`:n.title,i&&(r.isFocused=!1,r.isHovered=!1,r.isPressed=!1),!i&&e===-1&&(e=t)}e===-1?this.game.UI.setFocus(null):(this.game.isStageCompleted(S2[this.selectedIndex].num)&&(this.selectedIndex=e),this.game.UI.setFocus(this.stageButtons[this.selectedIndex])),this.syncButtonStyles()}moveFocus(e){let t=this.stageButtons.length;for(let n=1;n<=t;n++){let r=(this.selectedIndex+e*n+t)%t;if(this.stageButtons[r].enabled)return this.selectedIndex=r,this.game.UI.setFocus(this.stageButtons[r]),!0}return!1}handleKeyDown(e){return e===`ArrowUp`||e===`w`||e===`W`||e===`ArrowLeft`||e===`a`||e===`A`?this.moveFocus(-1):e===`ArrowDown`||e===`s`||e===`S`||e===`ArrowRight`||e===`d`||e===`D`?this.moveFocus(1):!1}onEnter(e){e&&(this.game=e),this.entering=!1,this.game.Sounds.stopMusic(),this.game.resetControls(),this.stickDirection=0,this.selectedIndex=0;for(let e of this.stageButtons)this.game.UI.add(e);this.refreshButtons();let t=S2.filter(e=>!this.game.isStageCompleted(e.num)).length;this.game.onStatus?.(`Select a stage (${t} of 5 remaining) — D-pad or stick, A / Cross to play. Keyboard arrows + Enter or click.`)}onUpdate(){if(this.entering)return;let e=this.game.Input,t=e.getGamepadAxis(0,0,.5),n=e.getGamepadAxis(1,0,.5),r=Math.sign(Math.abs(n)>=Math.abs(t)?n:t),i=r===this.stickDirection?0:r;this.stickDirection=r,e.isActionJustPressed(`previous`)?this.moveFocus(-1):e.isActionJustPressed(`next`)?this.moveFocus(1):i&&this.moveFocus(i),(e.isActionJustPressed(`confirm`)||e.isActionJustPressed(`menu`))&&this.chooseStage(S2[this.selectedIndex].num)}onExit(){for(let e of this.stageButtons)e.isFocused=!1,e.isHovered=!1,e.isPressed=!1,this.game.UI.remove(e.id)}onDraw(){this.syncButtonStyles();let e=this.game.Viewport,t=e.Draw;e.clear(),this.game.drawHud(),t.save(),t.textAlign=`center`,t.textBaseline=`top`,t.font=`bold 12px monospace`,t.fillStyle=`#fde047`;let n=x2(`heading`);t.fillText(n.text,128,n.bounds.y),t.font=`9px monospace`,t.fillStyle=`#94a3b8`;let r=S2.filter(e=>this.game.isStageCompleted(e.num)).length;t.fillText(`COMPLETED: ${r} / 5`,128,59),t.restore(),this.game.UI.draw(e),t.save(),t.textAlign=`center`,t.textBaseline=`top`,t.font=`8px monospace`,t.fillStyle=`#cbd5e1`,t.fillText(`ARROWS / CLICK TO CHOOSE · ENTER / SPACE TO PLAY`,128,222),t.fillText(`D-PAD UP/DOWN OR STICK + A / CROSS`,128,231),t.restore()}},w2=class extends m0{constructor(e,t,n,r,i){let a=e&&typeof e==`object`&&`Logger`in e?e.Logger:e;super(a,{name:`charlie`,pos:{x:t,y:n}}),this.body=new _0({gravityY:i}),this.Config.collisions.Active=!0,this.Config.collisions.addBox(new a0(this,{xOffset:0,yOffset:0,width:24,height:r,color:`#0f0`})),this.onFloor=!0,this.timer=0,this.hurtHandled=!1,this.clearedOnce=!1}get vx(){return this.body.vx}set vx(e){this.body.vx=e}get vy(){return this.body.vy}set vy(e){this.body.vy=e}get x(){return this.Config.pos.x}set x(e){this.Config.pos.x=e}get y(){return this.Config.pos.y}set y(e){this.Config.pos.y=e}onUpdate(e,t){this.updateFlash(t)}onDraw(e){e.Viewport.drawElement(this)}},T2=class extends f2{constructor(e,{id:t,stageNum:n,bgmKey:r,title:i,grassY:a=172,groundY:o=204,playerH:s=24}){let c=e&&typeof e==`object`&&`Logger`in e;super(c?e.Logger:e,{id:t}),this.game=c?e:null,this.stageNum=n,this.bgmKey=r,this.stageTitle=i,this.grassY=a,this.groundY=o,this.playerH=s,this.cam=new r0({viewportWidth:256,viewportHeight:240,bounds:{x:0,y:0,width:g2+160,height:240},x:128,y:120}),this.crowdAnim=new by,this.crowdAnim.addClip({id:`cheer`,frames:[`crowd_0`,`crowd_1`],fps:2}),this.paused=!1,this.crowdAnim.play(`cheer`),this.crowdLayer=new e2({tileWidth:128,tileHeight:48,scrollFactorX:.45,scrollFactorY:0,repeatX:!0,repeatY:!1,onDrawTile:(e,t,n,r,i)=>{let a=this.game.Sprites.getSource(`crowd`);if(!a)return;let o=this.game.Sprites.getSprite(this.crowdAnim.CurrentFrame).spriteCoordinates;e.drawImage(a,o.x,o.y,o.width,o.height,t,n,r,i)}}),this.obsPool=new Ty({initialSize:18,maxSize:24,create:()=>({x:0,y:0,w:32,vx:0,vy:0,kind:`hoop`,scored:!1,hasBag:!1,bagCollected:!1,variant:`blue`,jumpCd:0})}),this.anim=new by,this.setupAnimations(this.anim),this.physics=new g0,this.runWalls=h0.walls(this.Logger,{x:16,y:-240,width:g2+88,height:720}),this.prop=new h0(this.Logger,`prop`,{x:0,y:0,width:24,height:24}),this.propBody=new _0,this.floor=[new h0(this.Logger,`floor`,{x:0,y:o,width:g2+512,height:32},{oneWay:!0})],this.player=new w2(e,40,o-s,s,560),this.Elements.add(this.player),this.flameClock=0,this.spawnTimer=.8,this.spawnCount=0,this.fsm=new wy(this.player).addState(`run`,{onEnter:()=>this.anim.play(`run`),onUpdate:(e,t)=>this.handleRunUpdate(e,t)}).addState(`jump`,{onEnter:()=>this.anim.play(`jump`),onUpdate:(e,t)=>this.handleJumpUpdate(e,t)}).addState(`hurt`,{onEnter:(e,t)=>{this.anim.play(`hurt`),t.hurtHandled=!1,t.timer=2.9,this.onHurtEnter(t),this.game.Sounds.stopMusic(),this.game.Sounds.play(`hurt`,{bus:`sfx`,volume:.8}).catch(()=>{}),this.game.Sounds.play(`gameover`,{bus:`sfx`,volume:.75}).catch(()=>{})},onUpdate:(e,t)=>{if(this.onHurtUpdate(e,t),!t.hurtHandled&&(t.timer-=e,t.timer<=0)){if(t.hurtHandled=!0,this.game.store.increment(`lives`,-1)<=0)this.game.Scenes.switchTo(`gameover`,this.game,{type:`fade`,duration:.4});else{t.x=Math.max(40,t.x-40),t.vy=0,t.onFloor=!0,this.onRespawn(t);let e=[];this.obsPool.forEachActive(n=>{n!==this.getProtectedObstacle()&&n.x>=t.x-48&&n.x<=t.x+140&&e.push(n)}),e.forEach(e=>this.obsPool.release(e)),this.spawnTimer=1.6,this.game.resetControls(),this.game.Sounds.playMusic(this.bgmKey,{volume:.45}).catch(()=>{}),this.fsm.setState(`run`)}}}}).addState(`clear`,{onEnter:(e,t)=>{t.clearedOnce=!1,this.onClearEnter(t),t.x=g2,t.y=this.groundY-46,t.vx=0,t.vy=0,t.timer=2,this.obsPool.releaseAll(),this.game.Sounds.stopMusic(),this.game.Sounds.play(`clear`,{bus:`sfx`,volume:.85}).catch(()=>{}),this.game.onStatus?.(`STAGE ${this.stageNum} CLEAR! Tallying bonus...`)},onUpdate:(e,t)=>{t.timer-=e,this.onClearUpdate(e,t);let n=this.game.store.get(`bonus`,0);if(n>0){let t=Math.min(n,Math.ceil(3500*e));this.game.store.set(`bonus`,n-t),this.game.addScore(t)}if(t.timer<=0&&!t.clearedOnce){t.clearedOnce=!0;let e=this.game.store.get(`bonus`,0);e>0&&!this.game.isStageCompleted(this.stageNum)&&(this.game.store.set(`bonus`,0),this.game.addScore(e)),this.game.completeStage(this.stageNum)&&(this.game.areAllStagesCompleted()?this.game.Scenes.switchTo(`gameover`,this.game,{type:`iris`,duration:.5}):this.game.Scenes.switchTo(`stage-select`,this.game,{type:`fade`,duration:.35}))}}})}onEnter(e){e&&(this.game=e),this.crowdAnim.play(`cheer`,!0),this.game.store.set(`stage`,this.stageNum),this.player.x=40,this.player.y=this.groundY-this.playerH,this.player.vx=0,this.player.vy=0,this.player.onFloor=!0,this.cam.x=128,this.spawnTimer=.8,this.spawnCount=0,this.obsPool.releaseAll(),this.onStageEnter(this.player),this.fsm.setState(`run`,!0),this.game.onStatus?.(this.stageTitle)}onUpdate(e,t){if(!this.game.Scenes.IsTransitioning&&this.game.Input.isActionJustPressed(`restart`))this.game.restartRun();else if(this.game.Input.isActionJustPressed(`menu`)&&(this.paused=!this.paused),!this.paused&&(super.onUpdate(e,t),this.flameClock+=t,this.crowdAnim.update(t),this.onStageTick(t),this.anim.update(t),this.fsm.update(t),this.cam.x=this.player.x+68,this.cam.update(t),this.fsm.Current===`run`||this.fsm.Current===`jump`)){let e=Math.max(0,this.game.store.get(`bonus`,0)-t*60);this.game.store.set(`bonus`,e),this.onActiveUpdate(t);let{px1:n,py1:r,px2:i,py2:a}=this.getPlayerHitbox(this.player),o=[];this.obsPool.forEachActive(e=>{e!==this.getProtectedObstacle()&&this.moveProp(e,e.vx,t),e.x<this.cam.x-128-40?o.push(e):this.onObstacleUpdate(e,t,n,r,i,a)}),o.forEach(e=>this.obsPool.release(e))}}movement(){let e=this.game.Input,t=e.getGamepadAxis(0,0,.25);return{left:e.isActionPressed(`left`)||t<0,right:e.isActionPressed(`right`)||t>0}}jumpPressed(){return this.game.Input.isActionJustPressed(`jump`)||this.game.Input.isActionJustPressed(`confirm`)}moveProp(e,t,n){this.prop.Config.pos=e,this.propBody.stepTopDown(this.prop,[],n,t,0,this.physics)}handleRunUpdate(e,t,n=-255,r=!1){let{left:i,right:a}=this.movement(),o=t.x;t.body.stepTopDown(t,this.runWalls,e,a?95:i?-75:0,0,this.physics),r&&this.anim.play(t.x===o?`idle`:`run`),this.jumpPressed()&&t.onFloor&&(t.vy=n,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}advanceJump(e,t,n=[]){let r=t.body.step(t,n,e,this.physics);return t.x=Math.max(16,Math.min(g2+16,t.x)),r}reachedGoal(e,t){let n=e.y+t;return e.vy>=0&&e.x+22>3160&&e.x+4<3192&&n>=this.groundY-26&&n<=this.groundY-12}handleJumpUpdate(e,t){let n=this.advanceJump(e,t,this.floor);this.reachedGoal(t,this.getFootHeight())?(t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`)):n.onFloor&&(t.onFloor=!0,this.fsm.setState(`run`))}onDraw(){this.game.Viewport.clear();let e=this.game.Viewport.Draw,t=e.createLinearGradient(0,38,0,this.grassY-32);t.addColorStop(0,`#020617`),t.addColorStop(.65,`#0f172a`),t.addColorStop(1,`#1e1b4b`),e.fillStyle=t,e.fillRect(0,38,256,this.grassY-70),e.save(),e.fillStyle=`rgba(253, 224, 71, 0.04)`,e.beginPath(),e.moveTo(48,38),e.lineTo(14,this.grassY-32),e.lineTo(86,this.grassY-32),e.closePath(),e.fill(),e.beginPath(),e.moveTo(208,38),e.lineTo(170,this.grassY-32),e.lineTo(242,this.grassY-32),e.closePath(),e.fill(),e.restore(),e.save(),e.beginPath(),e.rect(0,this.grassY-48,256,48),e.clip(),e.translate(0,this.grassY-48),this.crowdLayer.draw(this.game.Viewport,this.cam,this.game.Sprites),this.fsm.Current===`clear`&&Math.floor(this.flameClock*10)%2==0&&(e.fillStyle=`rgba(255, 224, 102, 0.28)`,e.fillRect(0,0,256,48)),e.restore();let n=e.createLinearGradient(0,this.grassY,0,240);n.addColorStop(0,`#16a34a`),n.addColorStop(.45,`#15803d`),n.addColorStop(1,`#14532d`),e.fillStyle=n,e.fillRect(0,this.grassY,256,240-this.grassY),e.fillStyle=`#4ade80`,e.fillRect(0,this.grassY,256,1),[this.grassY+12,this.grassY+24,this.grassY+38,this.grassY+54].forEach(e=>{e<240&&this.game.Viewport.drawRect(0,e,256,1.5,`rgba(5, 46, 22, 0.55)`)}),this.game.Viewport.beginCamera(this.cam),this.onDrawStageWorld(e);for(let t=0;t<=20;t++){let n=40+(g2-40)*t/20,r=(20-t)*10;e.save(),e.fillStyle=`#0f172a`,e.strokeStyle=`#f59e0b`,e.lineWidth=1.25,e.beginPath(),e.roundRect(n-14,214,28,13,3),e.fill(),e.stroke(),e.font=`bold 8px monospace`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#f8fafc`,e.fillText(`${r}M`,n,220.5),e.restore()}let r=this.game.Sprites.getSource(`pedestal`);if(r&&e.drawImage(r,0,22,r.width,r.height-22,g2,this.groundY-24,32,24),this.obsPool.forEachActive(t=>this.onDrawObstacle(e,t)),this.onDrawBeforePlayer(e),this.fsm.Current===`clear`){this.onClearDraw(e);let t=this.game.Sprites.getSource(`wave`),n=Math.floor(this.flameClock*6)%2;t&&this.drawFrame(e,t,n*24,0,24,24,g2+4,this.groundY-46,24,24)}else(this.fsm.Current!==`hurt`||Math.floor(this.flameClock*16)%2!=0)&&this.onDrawPlayer(e,this.player);this.onDrawForeground(e),this.game.Viewport.endCamera(),this.game.drawHud(),this.paused&&(this.game.Viewport.drawRect(24,92,208,56,`#020617`,`#fbbf24`,2),e.save(),e.textAlign=`center`,e.fillStyle=`#fde047`,e.font=`bold 12px monospace`,e.fillText(`PAUSED`,128,108),e.fillStyle=`#f8fafc`,e.font=`9px monospace`,e.fillText(`MENU / OPTIONS / P TO RESUME`,128,124),e.fillText(`VIEW / CREATE FOR NEW RUN`,128,138),e.restore())}drawFrame(e,t,n,r,i,a,o,s,c,l){e.drawImage(t,n*4,r*4,i*4,a*4,o,s,c,l)}setupAnimations(){}onStageEnter(){}onStageTick(){}onActiveUpdate(){}onObstacleUpdate(){}onHurtEnter(){}onHurtUpdate(){}onRespawn(e){e.y=this.groundY-this.playerH}onClearEnter(){}onClearUpdate(){}onClearDraw(){}onDrawStageWorld(){}onDrawObstacle(){}onDrawBeforePlayer(){}onDrawPlayer(){}onDrawForeground(){}getProtectedObstacle(){return null}getFootHeight(){return this.playerH}getPlayerHitbox(e){return{px1:e.x+5,py1:e.y+4,px2:e.x+21,py2:e.y+this.playerH-2}}},E2={version:1,id:`stage1`,depthSort:!1,elements:[{name:`pot-1`,type:`managed-stage-hazard`,pos:{x:310,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-2`,type:`managed-stage-hazard`,pos:{x:620,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-3`,type:`managed-stage-hazard`,pos:{x:930,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-4`,type:`managed-stage-hazard`,pos:{x:1240,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-5`,type:`managed-stage-hazard`,pos:{x:1550,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-6`,type:`managed-stage-hazard`,pos:{x:1860,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-7`,type:`managed-stage-hazard`,pos:{x:2170,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-8`,type:`managed-stage-hazard`,pos:{x:2480,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-9`,type:`managed-stage-hazard`,pos:{x:2790,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}},{name:`pot-10`,type:`managed-stage-hazard`,pos:{x:3020,y:172},size:{width:24,height:32,scale:1},zIndex:0,state:{kind:`pot`}}]},e4=class extends T2{constructor(e){super(e,{id:`stage1`,stageNum:1,bgmKey:`bgm`,title:`Stage 1: Lion & Fire Hoops — Jump through the center of the rings!`,grassY:172,groundY:204,playerH:32}),this.lionClearX=40}setupAnimations(e){e.addClip({id:`idle`,frames:[`perf_0`],fps:1,loop:!0}),e.addClip({id:`run`,frames:[`perf_0`,`perf_1`],fps:8,loop:!0}),e.addClip({id:`jump`,frames:[`perf_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`perf_3`],fps:1,loop:!1})}getPlayerHitbox(e){return{px1:e.x+5,py1:e.y+4,px2:e.x+27,py2:e.y+30}}onStageEnter(){E2.elements.filter(e=>e.type===`managed-stage-hazard`&&e.state.kind===`pot`).forEach(({pos:e})=>{let t=this.obsPool.acquire();t&&(t.x=e.x,t.y=e.y,t.vx=0,t.kind=`pot`,t.scored=!1)})}handleRunUpdate(e,t){super.handleRunUpdate(e,t,-250,!0)}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=2.2;let e=this.obsPool.acquire();if(e){this.spawnCount+=1;let t=this.spawnCount%3==0;e.x=this.cam.x+128+24,e.y=this.groundY-94,e.vx=t?-62:-46,e.kind=`hoop`,e.hasBag=t,e.bagCollected=!1,e.scored=!1}}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind===`hoop`){let t=e.x+9,o=e.x+15,s=e.hasBag?e.y+48:e.y+66,c=e.hasBag?e.y+56:e.y+76;if(o0(n,r,i,a,t,-1/0,o,1/0,`strict`)){let l=o0(n,r,i,a,t,e.y,o,e.y+8,`strict`),u=o0(n,r,i,a,t,s+2,o,c,`strict`);if(l||u)this.fsm.setState(`hurt`);else if(!e.scored&&r>=e.y+4&&a<=s+4){e.scored=!0;let t=e.hasBag&&!e.bagCollected?600:100;e.hasBag&&(e.bagCollected=!0),this.game.addScore(t),this.game.Sounds.playSpatial(`score`,{x:e.x,y:0},{x:this.player.x,y:0},{maxDistance:300}).catch(()=>{})}}}else e.kind===`pot`&&(o0(n,r,i,a,e.x+6,e.y+12,e.x+18,1/0,`strict`)?this.fsm.setState(`hurt`):!e.scored&&n>e.x+20&&(e.scored=!0,this.game.addScore(50)))}onClearEnter(e){this.lionClearX=e.x}onClearUpdate(e){this.lionClearX+=95*e}onClearDraw(e){let t=this.game.Sprites.getSource(`lionOnly`),n=Math.floor(this.flameClock*8)%2;t&&this.drawFrame(e,t,n*32,0,32,16,this.lionClearX,this.groundY-16,32,16)}onDrawObstacle(e,t){let n=Math.floor(this.flameClock*8)%2;if(t.kind===`hoop`){this.game.Viewport.drawLine(t.x+12,38,t.x+12,t.y-6,`#94a3b8`,1);let r=this.game.Sprites.getSource(t.hasBag?`hoopSmall`:`hoop`),i=this.game.Sprites.getSource(`bag`),a=t.hasBag?64:80;r&&this.drawFrame(e,r,n*32,0,16,a,t.x-4,t.y-8,16,a),t.hasBag&&!t.bagCollected&&i&&e.drawImage(i,t.x+4,t.y+12,16,16)}else if(t.kind===`pot`){let r=this.game.Sprites.getSource(`obstacles`);r&&this.drawFrame(e,r,n*24,0,24,48,t.x,t.y-16,24,48)}}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`perf_0`,t.onDraw(this.game)}onDrawForeground(e){let t=Math.floor(this.flameClock*8)%2;this.obsPool.forEachActive(n=>{if(n.kind===`hoop`){let r=this.game.Sprites.getSource(n.hasBag?`hoopSmall`:`hoop`),i=n.hasBag?64:80;r&&this.drawFrame(e,r,t*32+16,0,16,i,n.x+12,n.y-8,16,i)}})}},t4={version:1,id:`stage2`,depthSort:!1,elements:[{name:`monkey-spawn`,type:`managed-stage-hazard`,pos:{x:24,y:110},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`monkey-spawn`,interval:1.7,spacing:24}}]},n4=t4.elements.find(e=>e.state.kind===`monkey-spawn`);if(!n4)throw Error(`Managed Stage 2 is missing its monkey spawn.`);var r4=class extends T2{constructor(e){super(e,{id:`stage2`,stageNum:2,bgmKey:`bgm_stage2`,title:`Stage 2: Tightrope — Leap over the Monkeys!`,grassY:196,groundY:132,playerH:24}),this.monkey=new h0(this.Logger,`monkey`,{x:0,y:0,width:24,height:22}),this.monkeyBody=new _0({gravityY:420})}setupAnimations(e){e.addClip({id:`run`,frames:[`walk_0`,`walk_1`],fps:7,loop:!0}),e.addClip({id:`jump`,frames:[`walk_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`walk_3`],fps:1,loop:!1})}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=n4.state.interval;let e=this.obsPool.acquire();if(e){this.spawnCount+=1;let t=this.spawnCount%3;if(e.x=this.cam.x+128+n4.pos.x,e.y=n4.pos.y,e.vx=-65,e.vy=0,e.kind=`monkey`,e.variant=`blue`,e.scored=!1,e.jumpCd=.8,t===1){let t=this.obsPool.acquire();t&&(t.x=e.x+n4.state.spacing,t.y=n4.pos.y,t.vx=-65,t.vy=0,t.kind=`monkey`,t.variant=`blue`,t.scored=!1,t.jumpCd=0)}else if(t===2){let t=this.obsPool.acquire();t&&(t.x=e.x-n4.state.spacing,t.y=n4.pos.y,t.vx=-82,t.vy=-225,t.kind=`monkey`,t.variant=`pink`,t.scored=!1,t.jumpCd=1.1)}}}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind===`monkey`){if(e.variant===`pink`){e.jumpCd-=t,this.monkey.Config.pos=e,this.monkeyBody.vy=e.vy;let n=this.monkeyBody.step(this.monkey,this.floor,t,this.physics);if(e.vy=this.monkeyBody.vy,n.onFloor){let t=!1;this.obsPool.forEachActive(n=>{n!==e&&n.kind===`monkey`&&n.variant===`blue`&&n.x<e.x&&e.x-n.x<34&&(t=!0)}),(t||e.jumpCd<=0)&&(e.vy=-225,e.jumpCd=1.25)}}o0(n,r,i,a,e.x+5,e.y+4,e.x+19,e.y+20,`strict`)?this.fsm.setState(`hurt`):!e.scored&&n>e.x+20&&(e.scored=!0,this.game.addScore(e.variant===`pink`?300:150),this.game.Sounds.playSpatial(`score`,{x:e.x,y:0},{x:this.player.x,y:0},{maxDistance:300}).catch(()=>{}))}}onDrawStageWorld(){this.game.Viewport.drawRect(0,this.groundY,g2+180,2,`#f8fafc`)}onDrawObstacle(e,t){if(t.kind!==`monkey`)return;let n=Math.floor(this.flameClock*8)%3,r=this.game.Sprites.getSource(t.variant===`pink`?`monkeyPink`:`monkey`);r&&this.drawFrame(e,r,n*24,0,24,24,t.x,t.y,24,24)}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`walk_0`,t.onDraw(this.game)}},i4={version:1,id:`stage3`,depthSort:!1,elements:[{name:`start-ball`,type:`managed-stage-hazard`,pos:{x:40,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-22,scored:!0}},{name:`ball-1`,type:`managed-stage-hazard`,pos:{x:150,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-2`,type:`managed-stage-hazard`,pos:{x:270,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}},{name:`ball-3`,type:`managed-stage-hazard`,pos:{x:390,y:180},size:{width:24,height:24,scale:1},zIndex:0,state:{kind:`ball`,vx:-42,scored:!1}}]},a4=i4.elements.find(e=>e.name===`start-ball`);if(!a4)throw Error(`Managed Stage 3 is missing its start ball.`);var o4=class extends T2{constructor(e){super(e,{id:`stage3`,stageNum:3,bgmKey:`bgm_stage2`,title:`Stage 3: Ball Balancing — Jump from ball to ball!`,grassY:172,groundY:204,playerH:24}),this.ridingBall=null}setupAnimations(e){e.addClip({id:`run`,frames:[`walk_0`,`walk_1`],fps:7,loop:!0}),e.addClip({id:`jump`,frames:[`walk_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`walk_3`],fps:1,loop:!1})}getProtectedObstacle(){return this.ridingBall}onStageEnter(e){this.ridingBall=null;let t=this.obsPool.acquire();t&&(t.x=a4.pos.x,t.y=a4.pos.y,t.vx=a4.state.vx,t.kind=`ball`,t.scored=!0,this.ridingBall=t,e.y=t.y-22),i4.elements.filter(e=>e.name!==`start-ball`&&e.state.kind===`ball`).forEach(({pos:e,state:t})=>{let n=this.obsPool.acquire();n&&(n.x=e.x,n.y=e.y,n.vx=t.vx,n.kind=`ball`,n.scored=t.scored)})}onRespawn(e){let t=null;this.obsPool.forEachActive(n=>{!t&&n.kind===`ball`&&n.x>=e.x-10&&(t=n)}),t||(t=this.obsPool.acquire())&&(t.x=e.x,t.y=this.groundY-24,t.vx=-36,t.kind=`ball`,t.scored=!0),this.ridingBall=t,e.y=t?t.y-22:this.groundY-46}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();this.ridingBall&&(this.moveProp(this.ridingBall,r?65:n?-45:0,e),t.x=Math.max(16,Math.min(g2+80,this.ridingBall.x)),t.y=this.ridingBall.y-22),this.jumpPressed()&&t.onFloor&&(this.ridingBall&&(this.ridingBall.vx=-95),this.ridingBall=null,t.vy=-225,t.vx=r?78:n?-45:0,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}handleJumpUpdate(e,t){let{left:n,right:r}=this.movement();if(t.vx=r?78:n?-45:t.vx*.92,this.advanceJump(e,t),this.reachedGoal(t,24))t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){let e=null;if(this.obsPool.forEachActive(n=>{!e&&n.kind===`ball`&&Math.abs(t.x+12-(n.x+12))<16&&t.y+22>=n.y&&t.y+22<=n.y+14&&(e=n)}),e){this.ridingBall=e,t.y=e.y-22,t.vy=0,t.onFloor=!0,e.scored||(e.scored=!0,this.game.addScore(150),this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{})),this.fsm.setState(`run`);return}}t.y+22>=this.groundY&&this.fsm.setState(`hurt`)}}onActiveUpdate(e){if(this.spawnTimer-=e,this.spawnTimer<=0&&this.player.x<2980){this.spawnTimer=1.5;let e=this.obsPool.acquire();if(e){let t=this.cam.x+128+24;this.obsPool.forEachActive(n=>{n!==e&&n.kind===`ball`&&Math.abs(n.x-t)<56&&(t=Math.max(t,n.x+64))}),e.x=t,e.y=this.groundY-24,e.vx=-44,e.kind=`ball`,e.scored=!1}}}onObstacleUpdate(e,t,n,r,i,a){e.kind===`ball`&&(e!==this.ridingBall&&this.obsPool.forEachActive(t=>{t!==e&&t!==this.ridingBall&&t.kind===`ball`&&Math.abs(e.x-t.x)<26&&(e.x<=t.x?(e.x=t.x-26,e.vx>t.vx&&(e.vx=t.vx)):(e.x=t.x+26,e.vx<t.vx&&(e.vx=t.vx)))}),this.ridingBall&&e!==this.ridingBall&&Math.abs(e.x-this.ridingBall.x)<20?(this.ridingBall.vx=-65,e.vx=65,this.ridingBall=null,this.fsm.setState(`hurt`)):!this.ridingBall&&this.fsm.Current===`run`&&o0(n,r,i,a,e.x+4,e.y,e.x+20,1/0,`strict`)&&this.fsm.setState(`hurt`))}onDrawObstacle(e,t){if(t.kind!==`ball`)return;let n=this.game.Sprites.getSource(`ball`),r=Math.floor(this.flameClock*10)%4;n&&this.drawFrame(e,n,r*24,0,24,24,t.x,t.y,24,24)}onDrawPlayer(e,t){t.Config.sprite=this.anim.CurrentFrame||`walk_0`,t.onDraw(this.game)}},s4={version:1,id:`stage4`,depthSort:!1,elements:[{name:`spring-1`,type:`managed-stage-hazard`,pos:{x:240,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-2`,type:`managed-stage-hazard`,pos:{x:460,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-3`,type:`managed-stage-hazard`,pos:{x:545,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-4`,type:`managed-stage-hazard`,pos:{x:760,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-5`,type:`managed-stage-hazard`,pos:{x:980,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-6`,type:`managed-stage-hazard`,pos:{x:1180,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-7`,type:`managed-stage-hazard`,pos:{x:1265,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-8`,type:`managed-stage-hazard`,pos:{x:1460,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-9`,type:`managed-stage-hazard`,pos:{x:1700,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-10`,type:`managed-stage-hazard`,pos:{x:1785,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-11`,type:`managed-stage-hazard`,pos:{x:2020,y:142},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-12`,type:`managed-stage-hazard`,pos:{x:2260,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-13`,type:`managed-stage-hazard`,pos:{x:2480,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-14`,type:`managed-stage-hazard`,pos:{x:2565,y:142},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-15`,type:`managed-stage-hazard`,pos:{x:2780,y:156},size:{width:64,height:16,scale:1},zIndex:0,state:{kind:`spring`}},{name:`spring-16`,type:`managed-stage-hazard`,pos:{x:2980,y:156},size:{width:32,height:16,scale:1},zIndex:0,state:{kind:`spring`}}]},c4=class extends T2{constructor(e){super(e,{id:`stage4`,stageNum:4,bgmKey:`bgm`,title:`Stage 4: Horse Vaulting — Jump off the horse & bounce on trampolines!`,grassY:172,groundY:204,playerH:32}),this.horse={x:40,y:this.groundY-32,vx:105},this.ridingHorse=!0,this.bounceChain=0}setupAnimations(e){e.addClip({id:`run`,frames:[`horse_0`,`horse_1`,`horse_2`],fps:10,loop:!0}),e.addClip({id:`jump`,frames:[`horse_2`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`horse_3`],fps:1,loop:!1})}getPlayerHitbox(e){return this.ridingHorse?{px1:e.x+5,py1:e.y+4,px2:e.x+27,py2:e.y+30}:{px1:e.x+6,py1:e.y+4,px2:e.x+18,py2:e.y+22}}onStageEnter(){this.horse.x=40,this.horse.y=this.groundY-32,this.horse.vx=105,this.ridingHorse=!0,this.bounceChain=0,s4.elements.filter(e=>e.state.kind===`spring`).forEach(({pos:e,size:t})=>{let n=this.obsPool.acquire();n&&(n.x=e.x,n.y=e.y,n.w=t.width,n.vx=0,n.kind=`spring`,n.scored=!1)})}onHurtEnter(){this.ridingHorse=!1}onHurtUpdate(e){this.ridingHorse||this.moveProp(this.horse,this.horse.vx,e)}onRespawn(e){this.horse.x=e.x,this.horse.y=this.groundY-32,this.horse.vx=105,this.ridingHorse=!0,this.bounceChain=0,e.x=this.horse.x+4,e.y=this.horse.y}onClearUpdate(e){this.moveProp(this.horse,this.horse.vx,e)}advanceHorse(e){let{left:t,right:n}=this.movement();n?this.horse.vx=Math.min(185,this.horse.vx+110*e):t&&(this.horse.vx=Math.max(60,this.horse.vx-130*e)),this.moveProp(this.horse,this.horse.vx,e),this.horse.x=Math.min(g2+120,this.horse.x)}handleRunUpdate(e,t){this.advanceHorse(e),t.x=this.horse.x+4,t.y=this.horse.y,this.jumpPressed()&&t.onFloor&&(this.ridingHorse=!1,t.vy=-268,t.vx=this.horse.vx,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}handleJumpUpdate(e,t){if(this.advanceHorse(e),t.vx=this.horse.vx,this.advanceJump(e,t),this.reachedGoal(t,32))t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){let e=!1;if(this.obsPool.forEachActive(n=>{let r=n.w||32;if(!e&&n.kind===`spring`&&t.x+18>n.x&&t.x+6<n.x+r&&t.y+24>=n.y-5&&t.y+24<=n.y+8){e=!0,t.vy=-265,this.bounceChain+=1;let n=this.bounceChain===1?100:this.bounceChain===2?300:500;this.game.addScore(n),this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.bounceChain>=2&&this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{})}}),e)return;if(Math.abs(t.x+12-(this.horse.x+20))<18&&t.y+24>=this.horse.y-2&&t.y+24<=this.horse.y+18){this.ridingHorse=!0,this.bounceChain=0,t.onFloor=!0,t.x=this.horse.x+4,t.y=this.horse.y,t.vy=0,this.fsm.setState(`run`);return}}t.y+24>=this.groundY&&this.fsm.setState(`hurt`)}}onObstacleUpdate(e,t,n,r,i,a){if(e.kind!==`spring`)return;let o=e.w||32;if(this.ridingHorse){let t=this.horse.x+8,n=this.horse.x+24;o0(t,this.horse.y-16,n,this.horse.y+8,e.x+2,e.y-4,e.x+o-2,e.y+12,`strict`)&&this.fsm.setState(`hurt`)}else o0(n,r,i,a,e.x+3,e.y+8,e.x+o-3,e.y+11,`strict`)&&this.fsm.setState(`hurt`)}onDrawObstacle(e,t){if(t.kind!==`spring`)return;let n=this.game.Sprites.getSource(`spring`),r=t.w||32;n&&(r>=64?(this.drawFrame(e,n,0,0,16,16,t.x,t.y-4,16,16),this.drawFrame(e,n,8,0,16,16,t.x+16,t.y-4,16,16),this.drawFrame(e,n,8,0,16,16,t.x+32,t.y-4,16,16),this.drawFrame(e,n,16,0,16,16,t.x+48,t.y-4,16,16)):(this.drawFrame(e,n,0,0,16,16,t.x,t.y-4,16,16),this.drawFrame(e,n,16,0,16,16,t.x+16,t.y-4,16,16)))}onDrawBeforePlayer(e){if(this.fsm.Current!==`clear`&&!this.ridingHorse){let t=this.game.Sprites.getSource(`horseOnly`),n=Math.floor(this.flameClock*10)%3;t&&this.drawFrame(e,t,n*48,0,48,36,this.horse.x-4,this.horse.y-4,48,36)}}onClearDraw(e){let t=this.game.Sprites.getSource(`horseOnly`),n=Math.floor(this.flameClock*10)%3;t&&this.drawFrame(e,t,n*48,0,48,36,this.horse.x-4,this.horse.y-4,48,36)}onDrawPlayer(e,t){this.ridingHorse?t.Config.sprite=this.anim.CurrentFrame||`horse_0`:t.Config.sprite=this.fsm.Current===`hurt`?`walk_3`:`walk_2`,t.onDraw(this.game)}},l4={version:1,id:`stage5`,depthSort:!1,elements:[{name:`rope-1`,type:`managed-stage-hazard`,pos:{x:110,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:0,amplitude:.62}},{name:`rope-2`,type:`managed-stage-hazard`,pos:{x:265,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:.9,amplitude:.62}},{name:`rope-3`,type:`managed-stage-hazard`,pos:{x:420,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:1.8,amplitude:.62}},{name:`rope-4`,type:`managed-stage-hazard`,pos:{x:575,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:2.7,amplitude:.62}},{name:`rope-5`,type:`managed-stage-hazard`,pos:{x:730,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:3.6,amplitude:.62}},{name:`rope-6`,type:`managed-stage-hazard`,pos:{x:885,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:4.5,amplitude:.62}},{name:`rope-7`,type:`managed-stage-hazard`,pos:{x:1040,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:5.4,amplitude:.62}},{name:`rope-8`,type:`managed-stage-hazard`,pos:{x:1195,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:6.3,amplitude:.62}},{name:`rope-9`,type:`managed-stage-hazard`,pos:{x:1350,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:7.2,amplitude:.62}},{name:`rope-10`,type:`managed-stage-hazard`,pos:{x:1505,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:8.1,amplitude:.62}},{name:`rope-11`,type:`managed-stage-hazard`,pos:{x:1660,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9,amplitude:.62}},{name:`rope-12`,type:`managed-stage-hazard`,pos:{x:1815,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:9.9,amplitude:.62}},{name:`rope-13`,type:`managed-stage-hazard`,pos:{x:1970,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:10.8,amplitude:.62}},{name:`rope-14`,type:`managed-stage-hazard`,pos:{x:2125,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:11.700000000000001,amplitude:.62}},{name:`rope-15`,type:`managed-stage-hazard`,pos:{x:2280,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:12.6,amplitude:.62}},{name:`rope-16`,type:`managed-stage-hazard`,pos:{x:2435,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:13.5,amplitude:.62}},{name:`rope-17`,type:`managed-stage-hazard`,pos:{x:2590,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:14.4,amplitude:.62}},{name:`rope-18`,type:`managed-stage-hazard`,pos:{x:2745,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:15.3,amplitude:.62}},{name:`rope-19`,type:`managed-stage-hazard`,pos:{x:2900,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:16.2,amplitude:.62}},{name:`rope-20`,type:`managed-stage-hazard`,pos:{x:3055,y:42},size:{width:24,height:108,scale:1},zIndex:0,state:{kind:`rope`,length:108,phase:17.1,amplitude:.62}}]},u4=class extends T2{constructor(e){super(e,{id:`stage5`,stageNum:5,bgmKey:`bgm_stage5`,title:`Stage 5: Trapeze — Press Space to swing rope-to-rope!`,grassY:172,groundY:204,playerH:24}),this.ropes=l4.elements.filter(e=>e.state.kind===`rope`).map(({pos:e,state:t})=>({anchorX:e.x,anchorY:e.y,len:t.length,swingT:t.phase,amp:t.amplitude,initialPhase:t.phase,initialAmplitude:t.amplitude,cooldown:0})),this.ropeIdx=0}setupAnimations(e){e.addClip({id:`run`,frames:[`trap_0`,`trap_1`,`trap_2`,`trap_1`],fps:6,loop:!0}),e.addClip({id:`jump`,frames:[`trap_3`],fps:1,loop:!1}),e.addClip({id:`hurt`,frames:[`trap_4`],fps:1,loop:!1})}onStageEnter(){this.ropeIdx=0,this.ropes.forEach(e=>{e.swingT=e.initialPhase,e.amp=e.initialAmplitude,e.cooldown=0})}onRespawn(){this.ropeIdx=0}onStageTick(e){for(let t=0;t<this.ropes.length;t++)this.ropes[t].swingT+=2.4*e,this.ropes[t].cooldown>0&&(this.ropes[t].cooldown=Math.max(0,this.ropes[t].cooldown-e))}handleRunUpdate(e,t){let{left:n,right:r}=this.movement();if(this.ropeIdx>=0){let i=this.ropes[this.ropeIdx],a=Math.cos(i.swingT);r&&a>.15||n&&a<-.15?i.amp=Math.min(1.05,i.amp+.48*e):(n&&a>.15||r&&a<-.15)&&(i.amp=Math.max(.25,i.amp-.55*e));let o=Math.sin(i.swingT)*i.amp;t.x=i.anchorX+Math.sin(o)*i.len-12,t.y=i.anchorY+Math.cos(o)*i.len-12,this.jumpPressed()&&(i.cooldown=1,this.ropeIdx=-1,t.vx=Math.cos(i.swingT)*i.amp*2.4*i.len*.72,t.vy=-215-Math.abs(o)*50,t.onFloor=!1,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{}),this.fsm.setState(`jump`))}}handleJumpUpdate(e,t){this.advanceJump(e,t);for(let e=0;e<this.ropes.length;e++){let n=this.ropes[e],r=Math.sin(n.swingT)*n.amp,i=n.anchorX+Math.sin(r)*n.len-12,a=n.anchorY+Math.cos(r)*n.len-12;if(n.cooldown<=0&&t.vy>-60&&s0(t.x,t.y,i,a,22,`strict`)){this.ropeIdx=e,t.vy=0,this.game.addScore(100),this.game.Sounds.play(`score`,{bus:`sfx`,volume:.65}).catch(()=>{}),this.fsm.setState(`run`);return}}if(t.x>=3132&&t.y>=this.groundY-24)t.y=this.groundY-24,t.vy=0,t.onFloor=!0,this.fsm.setState(`clear`);else{if(t.vy>=0){for(let e=180;e<g2;e+=310)if(t.x+20>e&&t.x+4<e+44&&t.y+24>=this.grassY+14&&t.y+24<=this.grassY+28){t.y=this.grassY+14-24,t.vy=-275,this.game.Sounds.play(`jump`,{bus:`sfx`,volume:.7}).catch(()=>{});return}}t.y>224&&this.fsm.setState(`hurt`)}}onDrawStageWorld(e){this.game.Viewport.drawRect(0,46,g2+180,4,`#94a3b8`);for(let t=180;t<g2;t+=310){e.fillStyle=`#dc2626`,e.fillRect(t,this.grassY+18,44,10),e.fillStyle=`#f8fafc`;for(let n=4;n<40;n+=10)e.beginPath(),e.moveTo(t+n,this.grassY+28),e.lineTo(t+n+4,this.grassY+19),e.lineTo(t+n+8,this.grassY+28),e.closePath(),e.fill();e.fillStyle=`#f8fafc`,e.fillRect(t-2,this.grassY+14,48,5),e.strokeStyle=`#991b1b`,e.lineWidth=1,e.strokeRect(t-2,this.grassY+14,48,5)}this.ropes.forEach(e=>{let t=Math.sin(e.swingT)*e.amp,n=e.anchorX+Math.sin(t)*e.len,r=e.anchorY+Math.cos(t)*e.len;this.game.Viewport.drawLine(e.anchorX,e.anchorY,n,r,`#fbbf24`,2),this.game.Viewport.drawRect(n-5,r-2,10,4,`#f8fafc`)})}onDrawPlayer(e,t){let n=Number((this.anim.CurrentFrame||`trap_0`).split(`_`)[1]??0);if(this.fsm.Current===`run`&&this.ropeIdx>=0){let e=Math.cos(this.ropes[this.ropeIdx].swingT);n=e>.25?2:e<-.25?0:1}t.Config.sprite=`trap_${n}`,t.onDraw(this.game)}},d4={schemaVersion:1,id:`managed-results`,referenceSize:{width:256,height:240},nodes:[{id:`name`,type:`text-input`,bounds:{x:52,y:138,width:152,height:22},command:`save-name`,maxLength:10},{id:`continue`,type:`button`,bounds:{x:47,y:168,width:162,height:20},text:`CONTINUE`,command:`continue`}]},f4={schemaVersion:1,id:`managed-stage-clear`,role:`sfx`,volume:.8,loop:!1},p4=e=>{let t=d4.nodes.find(t=>t.id===e);if(!t)throw Error(`Missing managed results node: ${e}`);return t},m4=class extends f2{constructor(e){let t=e&&typeof e==`object`&&`Logger`in e;super(t?e.Logger:e,{id:`gameover`}),this.game=t?e:null,this.timer=5,this.enteringName=!1,this.returning=!1,this.nameInput=new E0({id:`circus-name`,bounds:p4(`name`).bounds,maxLength:p4(`name`).maxLength,ariaLabel:`High score name`,onChange:e=>{this.nameInput.value=e.toUpperCase().replace(/[^A-Z0-9 _-]/g,``)},onSubmit:()=>this.submitName()}),this.continueButton=new x0({id:`circus-continue`,bounds:p4(`continue`).bounds,label:p4(`continue`).text,font:{family:`monospace`,size:`9px`,weight:`bold`},onClick:()=>this.leave()})}submitName(){this.enteringName&&!this.returning&&(this.enteringName=!1,this.returning=!0,this.game.saveTop10Entry(this.nameInput.value,this.game.store.get(`score`,0)),this.game.Scenes.switchTo(`title`,this.game,{type:`fade`,duration:.35}))}leave(){if(this.enteringName)return this.submitName();this.returning||(this.returning=!0,this.game.Scenes.switchTo(`title`,this.game,{type:`fade`,duration:.4}))}onEnter(e){e&&(this.game=e),this.game.Sounds.stopMusic(),this.game.resetControls();let t=!!this.game.store.get(`runWon`,!1)&&this.game.areAllStagesCompleted(),n=Math.floor(this.game.store.get(`score`,0));this.enteringName=this.game.qualifiesTop10(n),this.returning=!1,this.nameInput.value=``,this.timer=5,this.continueButton.label=this.enteringName?`SAVE SCORE`:p4(`continue`).text,this.game.UI.add(this.continueButton),t&&this.game.Sounds.play(`clear`,{bus:`sfx`,volume:f4.volume}).catch(()=>{}),this.enteringName?(this.game.onStatus?.(`NEW TOP 10 SCORE! Type up to 10 characters and press Enter, or press A / Cross to save.`),this.game.UI.add(this.nameInput),this.game.UI.setFocus(this.nameInput)):this.game.onStatus?.(t?`Congratulations! All 5 stages cleared! Did not make Top 10.`:`GAME OVER — Did not make Top 10.`)}onExit(){this.game.UI.remove(this.nameInput.id),this.game.UI.remove(this.continueButton.id)}onUpdate(e,t){if(!this.returning){if(this.game.Input.isActionJustPressed(`confirm`)||this.game.Input.isActionJustPressed(`menu`))return this.leave();this.enteringName||(this.timer-=t,(this.timer<=0||this.game.Input.isActionJustPressed(`jump`))&&this.leave())}}onDraw(){let e=this.game.Viewport,t=e.Draw;e.clear(),this.game.drawHud();let n=(e,n,{size:r=`9px`,weight:i=`normal`,color:a=`#f8fafc`}={})=>{t.save(),t.font=`${i} ${r} monospace`,t.textAlign=`center`,t.textBaseline=`top`,t.fillStyle=a,t.fillText(e,128,n),t.restore()},r=!!this.game.store.get(`runWon`,!1)&&this.game.areAllStagesCompleted(),i=Math.floor(this.game.store.get(`score`,0));e.drawRect(18,68,220,128,`#000000`,r?`#fbbf24`:`#ef4444`,2),n(r?`CONGRATULATIONS!`:`GAME OVER`,76,{size:`13px`,weight:`bold`,color:r?`#fde047`:`#f87171`}),r&&n(`ALL 5 STAGES CLEAR!`,92,{size:`9px`,weight:`bold`,color:`#38bdf8`}),n(`SCORE: ${i}`,r?105:102,{size:`11px`,color:`#f8fafc`}),this.enteringName?n(`TOP 10! ENTER NAME (10 MAX):`,124,{size:`9px`,weight:`bold`,color:`#38bdf8`}):(n(`SADLY YOU DID NOT MAKE`,128,{size:`10px`,color:`#cbd5e1`}),n(`THE TOP 10. TRY AGAIN!`,144,{size:`10px`,color:`#fb7185`})),this.game.UI.draw(e)}},h4={version:1,id:`managed-stage-preview`,depthSort:!1,elements:[{name:`managed-stage-hazard`,type:`managed-stage-hazard`,pos:{x:128,y:160},size:{width:32,height:48,scale:1},zIndex:0,state:{}}]},g4=(e,t,n)=>new _4(e,t,n),_4=class extends m0{onUpdate(){}onDraw(e){let t=this.Config.pos??{x:0,y:0},n=this.Config.size??{width:32,height:32,scale:1};e.Viewport.drawRect(t.x,t.y,n.width,n.height,`#00d4ff`)}},v4={schemaVersion:1,id:`performer-managed`,image:{width:512,height:160},renderScale:.25,frames:[{id:`pose-0`,rect:{x:0,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]},{id:`pose-1`,rect:{x:128,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`hit`,role:`hit`,x:88,y:54,width:52,height:42}]},{id:`pose-2`,rect:{x:256,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136},{id:`landing-trigger`,role:`trigger`,x:76,y:112,width:40,height:30}]},{id:`pose-3`,rect:{x:384,y:0,width:128,height:160},pivot:{x:0,y:32},regions:[{id:`body`,role:`body`,x:28,y:20,width:64,height:130},{id:`hurt`,role:`hurt`,x:24,y:16,width:72,height:136}]}]},y4={schemaVersion:1,id:`crowd-managed`,image:{width:1024,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]},{id:`frame-1`,rect:{x:512,y:0,width:512,height:192},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:512,height:192}]}]},b4={schemaVersion:1,id:`walker-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},x4={schemaVersion:1,id:`ball-managed`,image:{width:384,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},S4={schemaVersion:1,id:`horse-managed`,image:{width:768,height:192},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-1`,rect:{x:192,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-2`,rect:{x:384,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]},{id:`frame-3`,rect:{x:576,y:0,width:192,height:192},pivot:{x:32,y:64},regions:[{id:`body`,role:`body`,x:0,y:0,width:192,height:192}]}]},C4={schemaVersion:1,id:`monkey-managed`,image:{width:288,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},w4={schemaVersion:1,id:`trapeze-managed`,image:{width:480,height:96},renderScale:.25,frames:[{id:`frame-0`,rect:{x:0,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-1`,rect:{x:96,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-2`,rect:{x:192,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-3`,rect:{x:288,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]},{id:`frame-4`,rect:{x:384,y:0,width:96,height:96},pivot:{x:0,y:0},regions:[{id:`body`,role:`body`,x:0,y:0,width:96,height:96}]}]},T4=new URL(`clear-BWUMHnfJ.wav`,import.meta.url).href,E4=new WeakSet,e3=new WeakMap,t3=new WeakMap;function n3(e){let t=new d2,n=g4;t.register(`managed-stage-hazard`,n);let r=[];if(e.Scenes.has(`title`)){if(!E4.has(e.Scenes.get(`title`)))throw Error(`Conflicting scene registration: title`)}else{let t=new y2(e.Logger);if(t.Id!==`title`)throw Error(`Scene ID mismatch for title: `+t.Id);r.push(t)}if(e.Scenes.has(`stage-select`)){if(!E4.has(e.Scenes.get(`stage-select`)))throw Error(`Conflicting scene registration: stage-select`)}else{let t=new C2(e.Logger);if(t.Id!==`stage-select`)throw Error(`Scene ID mismatch for stage-select: `+t.Id);r.push(t)}if(e.Scenes.has(`stage1`)){if(!E4.has(e.Scenes.get(`stage1`)))throw Error(`Conflicting scene registration: stage1`)}else{let n=new e4(e.Logger);if(n.Id!==`stage1`)throw Error(`Scene ID mismatch for stage1: `+n.Id);m2.populate(n,E2,t),r.push(n)}if(e.Scenes.has(`stage2`)){if(!E4.has(e.Scenes.get(`stage2`)))throw Error(`Conflicting scene registration: stage2`)}else{let n=new r4(e.Logger);if(n.Id!==`stage2`)throw Error(`Scene ID mismatch for stage2: `+n.Id);m2.populate(n,t4,t),r.push(n)}if(e.Scenes.has(`stage3`)){if(!E4.has(e.Scenes.get(`stage3`)))throw Error(`Conflicting scene registration: stage3`)}else{let n=new o4(e.Logger);if(n.Id!==`stage3`)throw Error(`Scene ID mismatch for stage3: `+n.Id);m2.populate(n,i4,t),r.push(n)}if(e.Scenes.has(`stage4`)){if(!E4.has(e.Scenes.get(`stage4`)))throw Error(`Conflicting scene registration: stage4`)}else{let n=new c4(e.Logger);if(n.Id!==`stage4`)throw Error(`Scene ID mismatch for stage4: `+n.Id);m2.populate(n,s4,t),r.push(n)}if(e.Scenes.has(`stage5`)){if(!E4.has(e.Scenes.get(`stage5`)))throw Error(`Conflicting scene registration: stage5`)}else{let n=new u4(e.Logger);if(n.Id!==`stage5`)throw Error(`Scene ID mismatch for stage5: `+n.Id);m2.populate(n,l4,t),r.push(n)}if(e.Scenes.has(`gameover`)){if(!E4.has(e.Scenes.get(`gameover`)))throw Error(`Conflicting scene registration: gameover`)}else{let t=new m4(e.Logger);if(t.Id!==`gameover`)throw Error(`Scene ID mismatch for gameover: `+t.Id);r.push(t)}if(e.Scenes.has(`managed-stage-preview`)){if(!E4.has(e.Scenes.get(`managed-stage-preview`)))throw Error(`Conflicting scene registration: managed-stage-preview`)}else{let n=new f2(e.Logger,{id:`managed-stage-preview`});if(n.Id!==`managed-stage-preview`)throw Error(`Scene ID mismatch for managed-stage-preview: `+n.Id);m2.populate(n,h4,t),r.push(n)}let i=e3.get(e)??{sources:new Map,sprites:new Map};if(e.Sprites.hasSource(`logo-managed`)&&i.sources.get(`logo-managed`)!==e.Sprites.sources[`logo-managed`])throw Error(`Conflicting sprite source: logo-managed`);for(let t of _2.frames){let n=`logo-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`performer-managed`)&&i.sources.get(`performer-managed`)!==e.Sprites.sources[`performer-managed`])throw Error(`Conflicting sprite source: performer-managed`);for(let t of v4.frames){let n=`performer-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`crowd-managed`)&&i.sources.get(`crowd-managed`)!==e.Sprites.sources[`crowd-managed`])throw Error(`Conflicting sprite source: crowd-managed`);for(let t of y4.frames){let n=`crowd-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`walker-managed`)&&i.sources.get(`walker-managed`)!==e.Sprites.sources[`walker-managed`])throw Error(`Conflicting sprite source: walker-managed`);for(let t of b4.frames){let n=`walker-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`ball-managed`)&&i.sources.get(`ball-managed`)!==e.Sprites.sources[`ball-managed`])throw Error(`Conflicting sprite source: ball-managed`);for(let t of x4.frames){let n=`ball-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`horse-managed`)&&i.sources.get(`horse-managed`)!==e.Sprites.sources[`horse-managed`])throw Error(`Conflicting sprite source: horse-managed`);for(let t of S4.frames){let n=`horse-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`monkey-managed`)&&i.sources.get(`monkey-managed`)!==e.Sprites.sources[`monkey-managed`])throw Error(`Conflicting sprite source: monkey-managed`);for(let t of C4.frames){let n=`monkey-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}if(e.Sprites.hasSource(`trapeze-managed`)&&i.sources.get(`trapeze-managed`)!==e.Sprites.sources[`trapeze-managed`])throw Error(`Conflicting sprite source: trapeze-managed`);for(let t of w4.frames){let n=`trapeze-managed/`+t.id;if(e.Sprites.hasSprite(n)&&i.sprites.get(n)!==e.Sprites.sprites[n])throw Error(`Conflicting sprite frame: ${n}`)}let a=[],o=[],s=t3.get(e)??new Map;if(e.Sounds.getSourceRegistration(`managed-stage-clear`)&&s.get(`managed-stage-clear`)!==e.Sounds.getSourceRegistration(`managed-stage-clear`))throw Error(`Conflicting sound source: managed-stage-clear`);let c=[],l=[];try{if(e.managedLaunch||e.Sounds.getSourceRegistration(`managed-stage-clear`)||(e.Sounds.addSource(`managed-stage-clear`,T4),c.push(`managed-stage-clear`)),!e.managedLaunch){e.Sprites.hasSource(`logo-managed`)||(e.Sprites.addSource(`logo-managed`,new URL(new URL(`logo-Nvghn4I7.png`,import.meta.url).href,``+import.meta.url).href),a.push(`logo-managed`));for(let t of _2.frames){let n=`logo-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`logo-managed`,{source:`logo-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*_2.renderScale,y:-t.pivot.y*_2.renderScale},scale:_2.renderScale}),o.push(n))}e.Sprites.hasSource(`performer-managed`)||(e.Sprites.addSource(`performer-managed`,new URL(new URL(`performer-C8j7w3-X.png`,import.meta.url).href,``+import.meta.url).href),a.push(`performer-managed`));for(let t of v4.frames){let n=`performer-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`performer-managed`,{source:`performer-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*v4.renderScale,y:-t.pivot.y*v4.renderScale},scale:v4.renderScale}),o.push(n))}e.Sprites.hasSource(`crowd-managed`)||(e.Sprites.addSource(`crowd-managed`,new URL(new URL(`crowd-CFsCyReb.png`,import.meta.url).href,``+import.meta.url).href),a.push(`crowd-managed`));for(let t of y4.frames){let n=`crowd-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`crowd-managed`,{source:`crowd-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*y4.renderScale,y:-t.pivot.y*y4.renderScale},scale:y4.renderScale}),o.push(n))}e.Sprites.hasSource(`walker-managed`)||(e.Sprites.addSource(`walker-managed`,new URL(new URL(`walker-qcX-372Q.png`,import.meta.url).href,``+import.meta.url).href),a.push(`walker-managed`));for(let t of b4.frames){let n=`walker-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`walker-managed`,{source:`walker-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*b4.renderScale,y:-t.pivot.y*b4.renderScale},scale:b4.renderScale}),o.push(n))}e.Sprites.hasSource(`ball-managed`)||(e.Sprites.addSource(`ball-managed`,new URL(new URL(`ball-CqgbrvyE.png`,import.meta.url).href,``+import.meta.url).href),a.push(`ball-managed`));for(let t of x4.frames){let n=`ball-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`ball-managed`,{source:`ball-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*x4.renderScale,y:-t.pivot.y*x4.renderScale},scale:x4.renderScale}),o.push(n))}e.Sprites.hasSource(`horse-managed`)||(e.Sprites.addSource(`horse-managed`,new URL(new URL(`horse-DM72r4Zh.png`,import.meta.url).href,``+import.meta.url).href),a.push(`horse-managed`));for(let t of S4.frames){let n=`horse-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`horse-managed`,{source:`horse-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*S4.renderScale,y:-t.pivot.y*S4.renderScale},scale:S4.renderScale}),o.push(n))}e.Sprites.hasSource(`monkey-managed`)||(e.Sprites.addSource(`monkey-managed`,new URL(new URL(`monkey-B5iBumEV.png`,import.meta.url).href,``+import.meta.url).href),a.push(`monkey-managed`));for(let t of C4.frames){let n=`monkey-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`monkey-managed`,{source:`monkey-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*C4.renderScale,y:-t.pivot.y*C4.renderScale},scale:C4.renderScale}),o.push(n))}e.Sprites.hasSource(`trapeze-managed`)||(e.Sprites.addSource(`trapeze-managed`,new URL(new URL(`trapeze-Bt7og9lY.png`,import.meta.url).href,``+import.meta.url).href),a.push(`trapeze-managed`));for(let t of w4.frames){let n=`trapeze-managed/`+t.id;e.Sprites.hasSprite(n)||(e.Sprites.addSprite(n,`trapeze-managed`,{source:`trapeze-managed`,spriteCoordinates:t.rect,renderOffset:{x:-t.pivot.x*w4.renderScale,y:-t.pivot.y*w4.renderScale},scale:w4.renderScale}),o.push(n))}}for(let t of r)e.Scenes.add(t),l.push(t)}catch(t){for(let t of l.reverse())e.Scenes.remove(t.Id);for(let t of o.reverse())e.Sprites.removeSprite(t);for(let t of a.reverse())e.Sprites.unload(t);for(let t of c.reverse())e.Sounds.unload(t);throw t}for(let e of l)E4.add(e);i.sources.set(`logo-managed`,e.Sprites.sources[`logo-managed`]);for(let t of _2.frames){let n=`logo-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`performer-managed`,e.Sprites.sources[`performer-managed`]);for(let t of v4.frames){let n=`performer-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`crowd-managed`,e.Sprites.sources[`crowd-managed`]);for(let t of y4.frames){let n=`crowd-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`walker-managed`,e.Sprites.sources[`walker-managed`]);for(let t of b4.frames){let n=`walker-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`ball-managed`,e.Sprites.sources[`ball-managed`]);for(let t of x4.frames){let n=`ball-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`horse-managed`,e.Sprites.sources[`horse-managed`]);for(let t of S4.frames){let n=`horse-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`monkey-managed`,e.Sprites.sources[`monkey-managed`]);for(let t of C4.frames){let n=`monkey-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}i.sources.set(`trapeze-managed`,e.Sprites.sources[`trapeze-managed`]);for(let t of w4.frames){let n=`trapeze-managed/`+t.id;i.sprites.set(n,e.Sprites.sprites[n])}e3.set(e,i),s.set(`managed-stage-clear`,e.Sounds.getSourceRegistration(`managed-stage-clear`)),t3.set(e,s)}var r3=class extends yy{constructor(e){super({name:`CircusMaverick`,viewport:{width:256,height:240,dpr:4,fps:60,bgColor:`#090d16`,showFocusIndicator:!1}}),this.onStatus=e,this.saves=new s2(`maverick_circus`,1);let t=this.getTop10(),n=Math.max(this.saves.load(`hiscore`)?.data?.hiScore??0,t[0]?.score??0);this.store=new Ey({score:0,hiScore:n,lives:3,stage:1,bonus:5e3,muted:!1,completedStages:[!1,!1,!1,!1,!1],runWon:!1}),this.assetsReady=!1,this.loading=null,this.bonusBar=new S0({id:`bonus-bar`,bounds:{x:43,y:24.5,width:90,height:5},value:1,trackColor:`#1e293b`,fillColor:`#fbbf24`,borderColor:`#ec4899`})}getTop10(){let e=this.saves.load(`top10`)?.data?.entries;return Array.isArray(e)?e.filter(e=>e&&typeof e.name==`string`&&typeof e.score==`number`).sort((e,t)=>t.score-e.score).slice(0,10):[]}qualifiesTop10(e){if(e<=0)return!1;let t=this.getTop10();return t.length<10||e>t[t.length-1].score}saveTop10Entry(e,t){let n=(e||``).trim().toUpperCase().slice(0,10)||`PLAYER`,r=[...this.getTop10(),{name:n,score:t}].sort((e,t)=>t.score-e.score).slice(0,10);return this.saves.save(`top10`,{entries:r}),r[0]&&r[0].score>this.store.get(`hiScore`,0)&&(this.store.set(`hiScore`,r[0].score),this.saves.save(`hiscore`,{hiScore:r[0].score})),r}registerScenes(){n3(this)}manifest(){return h2()}onPreload(e){e.manifest(this.manifest());for(let t of Object.keys(this.Sprites.sources))e.task(`sheet:`+t,()=>this.Sprites.preload(t));e.task(`cue:managed-stage-clear`,()=>this.Sounds.preload(`managed-stage-clear`))}launchCircus(e,t){this.managedBoot=!0,this.registerScenes(),this.mount(e,{deferStart:!0,shell:{title:`Circus Charlie`,filter:`pixelated`,brightness:100,storageKey:`circus`}});let n=this.launch(`title`),r=this.Assets.subscribe(e=>{e.phase===`active`&&(r(),this.onStatus?.(`Title screen ready — press A / Cross, Space or click to play!`),t?.(this.Viewport.Canvas))});return n}initialize(){return this.loading||=(this.onStatus?.(`Loading sprites and 8-bit audio...`),o2.load(this.manifest(),this.Sprites,this.Sounds).then(()=>{this.registerSprites(),this.assetsReady=!0}).catch(e=>{throw this.onStatus?.(`Could not load Circus assets: ${e.message||e}`),e})),this.loading}onReady(){if(this.managedBoot&&!this.assetsReady&&(this.registerSprites(),this.assetsReady=!0),!this.assetsReady)throw Error(`Call and await initialize() before mounting Circus.`);this.Input.bindAction(`left`,[`ArrowLeft`,`a`,`A`,{gamepadButton:14}]),this.Input.bindAction(`right`,[`ArrowRight`,`d`,`D`,{gamepadButton:15}]),this.Input.bindAction(`jump`,[` `,`ArrowUp`,`w`,`W`,`z`,`Z`]),this.Input.bindAction(`confirm`,[{gamepadButton:0}]),this.Input.bindAction(`menu`,[`p`,`P`,{gamepadButton:9}]),this.Input.bindAction(`restart`,[{gamepadButton:8}]),this.Input.bindAction(`previous`,[{gamepadButton:12}]),this.Input.bindAction(`next`,[{gamepadButton:13}]),this.managedBoot||(this.registerScenes(),this.Scenes.switchTo(`title`,this)),this.managedBoot||this.onStatus?.(`Title screen ready — press A / Cross, Space or click to play!`)}resetControls(){this.Input.setSuppressed(!0),this.Input.setSuppressed(!1)}onDisengaged(){this.UI.clear()}onKeyDown(e){let t=this.Scenes.Current;t?.Id===`stage-select`&&typeof t.handleKeyDown==`function`&&t.handleKeyDown(e.key)||e.key!==`m`&&e.key!==`M`||t?.Id===`gameover`&&t.enteringName||this.toggleMute()}registerSprites(){let e=(e,t,n)=>{e.frames.forEach((r,i)=>this.Sprites.addSprite(`${n}_${i}`,t,{source:t,spriteCoordinates:r.rect,renderOffset:{x:-r.pivot.x*e.renderScale,y:-r.pivot.y*e.renderScale},scale:e.renderScale}))};e(y4,`crowd`,`crowd`),e(v4,`performer`,`perf`),e(b4,`walker`,`walk`),e(x4,`ball`,`ball`),e(S4,`horse`,`horse`),e(C4,`monkey`,`monkey`),e(w4,`trapeze`,`trap`)}addScore(e){let t=this.store.increment(`score`,e);t>this.store.get(`hiScore`,0)&&(this.store.set(`hiScore`,t),this.saves.save(`hiscore`,{hiScore:t}))}toggleMute(){let e=!this.store.get(`muted`,!1);return this.store.set(`muted`,e),this.Sounds.setBusMuted(`master`,e),e}resetRunState(){this.store.set(`score`,0),this.store.set(`lives`,3),this.store.set(`stage`,1),this.store.set(`bonus`,5e3),this.store.set(`completedStages`,[!1,!1,!1,!1,!1]),this.store.set(`runWon`,!1)}isStageCompleted(e){return!!this.store.get(`completedStages`,[])[e-1]}areAllStagesCompleted(){let e=this.store.get(`completedStages`,[]);return[0,1,2,3,4].every(t=>!!e[t])}completeStage(e){if(e<1||e>5||this.isStageCompleted(e))return!1;let t=[...this.store.get(`completedStages`,[!1,!1,!1,!1,!1])];return t[e-1]=!0,this.store.set(`completedStages`,t),this.areAllStagesCompleted()&&this.store.set(`runWon`,!0),!0}async startStage(e=1,t=!1){if(this.isStageCompleted(e))return!1;t&&this.resetRunState(),this.store.set(`stage`,e),this.store.set(`bonus`,5e3),this.resetControls();let n=e===2||e===3?`bgm_stage2`:e===5?`bgm_stage5`:`bgm`;return this.Sounds.playMusic(n,{volume:.45}).catch(()=>{}),this.Scenes.switchTo(`stage${e}`,this,{type:`fade`,duration:.35}),!0}restartRun(){this.resetRunState(),this.resetControls(),this.Scenes.switchTo(`stage-select`,this,{type:`fade`,duration:.35})}drawHud(){let e=this.Viewport.Draw;e.save();let t=e.createLinearGradient(0,0,0,38);t.addColorStop(0,`#0f172a`),t.addColorStop(1,`#020617`),e.fillStyle=t,e.fillRect(0,0,256,38),e.fillStyle=`#f59e0b`,e.fillRect(0,36,256,1.5),e.fillStyle=`rgba(251, 191, 36, 0.2)`,e.fillRect(0,34,256,2);let n=(t,n,r,i,a)=>{e.fillStyle=`rgba(15, 23, 42, 0.9)`,e.beginPath(),e.roundRect(t,n,r,i,4),e.fill(),e.strokeStyle=a,e.lineWidth=1,e.stroke()},r=e=>String(Math.floor(e)).padStart(6,`0`),i=r(this.store.get(`score`,0)),a=r(this.store.get(`hiScore`,0)),o=String(this.store.get(`stage`,1)).padStart(2,`0`),s=Math.max(0,Math.floor(this.store.get(`bonus`,0))),c=String(s).padStart(4,`0`),l=Math.max(0,this.store.get(`lives`,0));n(6,4,82,15,`rgba(56, 189, 248, 0.45)`),n(92,4,82,15,`rgba(251, 191, 36, 0.45)`),n(178,4,72,15,`rgba(244, 114, 182, 0.45)`),e.textBaseline=`middle`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#38bdf8`,e.fillText(`SCR`,10,11.5),e.fillStyle=`#fbbf24`,e.fillText(`HI`,97,11.5),e.fillStyle=`#f472b6`,e.fillText(`STG`,183,11.5),e.font=`bold 9px monospace`,e.textAlign=`right`,e.fillStyle=`#f8fafc`,e.fillText(i,84,12),e.fillStyle=`#fde047`,e.fillText(a,170,12),e.fillStyle=`#f8fafc`,e.fillText(o,245,12),n(6,21,168,12,`rgba(236, 72, 153, 0.35)`),e.textAlign=`left`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#f472b6`,e.fillText(`BONUS`,11,27.5),this.bonusBar.Value=s/5e3,this.bonusBar.draw(this.Viewport),e.textAlign=`right`,e.font=`bold 8px monospace`,e.fillStyle=`#fbcfe8`,e.fillText(c,169,27.5),n(178,21,72,12,`rgba(251, 113, 133, 0.45)`);let u=(t,n)=>{e.fillStyle=`#f43f5e`,e.fillRect(t+1,n,2,1),e.fillRect(t+4,n,2,1),e.fillRect(t,n+1,7,2),e.fillRect(t+1,n+3,5,1),e.fillRect(t+2,n+4,3,1),e.fillRect(t+3,n+5,1,1),e.fillStyle=`#ffe4e6`,e.fillRect(t+1,n+1,1,1)},d=Math.min(l,5);for(let e=0;e<d;e++)u(184+e*10,24);l>5?(e.textAlign=`right`,e.font=`bold 8px monospace`,e.fillStyle=`#fda4af`,e.fillText(`+${l-5}`,246,27.5)):l===0&&(e.textAlign=`center`,e.font=`bold 7px system-ui, sans-serif`,e.fillStyle=`#94a3b8`,e.fillText(`LAST`,214,27.5)),e.restore()}};export{r3 as t};