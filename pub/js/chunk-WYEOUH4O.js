import{A as Z,B as ee,C as k,D as u,E as Q,F as y,G as x,I as de,K as me,L as ve,M as ge,P as W,Q as Te,R as xe,S as we,T as j,V as Me,W as te,X as Ee,Y as be,Z as Ce,_ as ie,a as O,aa as Se,b as re,ba as z,c as ae,ca as F,d as P,e as ne,f as le,fa as Re,g as ue,ga as se,h as V,ha as ye,i as he,j as ce,k as J,m as H,o as fe,q as g,s as pe,t as A,v,y as w,z as D}from"./chunk-OTNAS3AW.js";var X=class extends W{constructor(){super();let e=new Q;e.deleteAttribute("uv");let t=new z({side:O}),i=new z,r=new Re(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let s=new u(e,t);s.position.set(-.757,13.219,.717),s.scale.set(31.713,28.305,28.591),this.add(s);let l=new u(e,i);l.position.set(-10.906,2.009,1.846),l.rotation.set(0,-.195,0),l.scale.set(2.328,7.905,4.651),this.add(l);let o=new u(e,i);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let n=new u(e,i);n.position.set(6.167,.857,7.803),n.rotation.set(0,.561,0),n.scale.set(3.927,6.285,3.687),this.add(n);let c=new u(e,i);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let f=new u(e,i);f.position.set(2.291,-.756,-2.621),f.rotation.set(0,-.286,0),f.scale.set(1.546,1.552,1.496),this.add(f);let h=new u(e,i);h.position.set(-2.193,-.369,-5.547),h.rotation.set(0,.516,0),h.scale.set(3.875,3.487,2.986),this.add(h);let p=new u(e,U(50));p.position.set(-16.116,14.37,8.208),p.scale.set(.1,2.428,2.739),this.add(p);let d=new u(e,U(50));d.position.set(-16.109,18.021,-8.207),d.scale.set(.1,2.425,2.751),this.add(d);let M=new u(e,U(17));M.position.set(14.904,12.198,-1.832),M.scale.set(.15,4.265,6.331),this.add(M);let E=new u(e,U(43));E.position.set(-.462,8.89,14.52),E.scale.set(4.38,5.441,.088),this.add(E);let S=new u(e,U(20));S.position.set(3.235,11.486,-12.541),S.scale.set(2.5,2,.1),this.add(S);let _=new u(e,U(100));_.position.set(0,20,0),_.scale.set(1,.1,1),this.add(_)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function U(a){let e=new D;return e.color.setScalar(a),e}var K={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var T=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Fe=new me(-1,1,1,-1,0,1),oe=class extends k{constructor(){super(),this.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ee([0,2,0,0,2,0],2))}},Ue=new oe,C=class{constructor(e){this._mesh=new u(Ue,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Fe)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var B=class extends T{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof x?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=y.clone(e.uniforms),this.material=new x({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new C(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var N=class extends T{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let r=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let l,o;this.inverse?(l=0,o=1):(l=1,o=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,l,4294967295),s.buffers.stencil.setClear(o),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}},$=class extends T{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var q=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new g);this._width=i.width,this._height=i.height,t=new A(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:H}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new B(K),this.copyPass.material.blending=ae,this.clock=new ye}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let r=0,s=this.passes.length;r<s;r++){let l=this.passes[r];if(l.enabled!==!1){if(l.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),l.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),l.needsSwap){if(i){let o=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}N!==void 0&&(l instanceof N?i=!0:l instanceof $&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new g);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(i,r),this.renderTarget2.setSize(i,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var I=class extends T{constructor(e,t,i=null,r=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new w}render(e,t,i){let r=e.autoClear;e.autoClear=!1;let s,l;this.overrideMaterial!==null&&(l=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=l),e.autoClear=r}};var _e={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new w(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var L=class a extends T{constructor(e,t,i,r){super(),this.strength=t!==void 0?t:1,this.radius=i,this.threshold=r,this.resolution=e!==void 0?new g(e.x,e.y):new g(256,256),this.clearColor=new w(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),l=Math.round(this.resolution.y/2);this.renderTargetBright=new A(s,l,{type:H}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let p=new A(s,l,{type:H});p.texture.name="UnrealBloomPass.h"+h,p.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(p);let d=new A(s,l,{type:H});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),s=Math.round(s/2),l=Math.round(l/2)}let o=_e;this.highPassUniforms=y.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new x({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let n=[3,5,7,9,11];s=Math.round(this.resolution.x/2),l=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(n[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new g(1/s,1/l),s=Math.round(s/2),l=Math.round(l/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new v(1,1,1),new v(1,1,1),new v(1,1,1),new v(1,1,1),new v(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let f=K;this.copyUniforms=y.clone(f.uniforms),this.blendMaterial=new x({uniforms:this.copyUniforms,vertexShader:f.vertexShader,fragmentShader:f.fragmentShader,blending:P,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new w,this.oldClearAlpha=1,this.basic=new D,this.fsQuad=new C(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(i,r);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,r),this.renderTargetsVertical[s].setSize(i,r),this.separableBlurMaterials[s].uniforms.invSize.value=new g(1/i,1/r),i=Math.round(i/2),r=Math.round(r/2)}render(e,t,i,r,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();let l=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=i.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let o=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this.fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[n].uniforms.direction.value=a.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=a.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this.fsQuad.render(e),o=this.renderTargetsVertical[n];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=l}getSeperableBlurMaterial(e){let t=[];for(let i=0;i<e;i++)t.push(.39894*Math.exp(-.5*i*i/(e*e))/e);return new x({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new g(.5,.5)},direction:{value:new g(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new x({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};L.BlurDirectionX=new g(1,0);L.BlurDirectionY=new g(0,1);var Pe={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var Y=class extends T{constructor(){super();let e=Pe;this.uniforms=y.clone(e.uniforms),this.material=new Se({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new C(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},pe.getTransfer(this._outputColorSpace)===fe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ne?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===le?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ue?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===V?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===he?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ce&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var He=`
uniform vec3 uTorchPos, uTorchDir, uCam, uHit; uniform float uTorch, uAmb;
vec3 torchLight(vec3 w, vec3 n, float gloss, float shine){
  vec3 L = w - uTorchPos; float d = length(L); vec3 l = L / d;
  float c = clamp(dot(l, uTorchDir), -1., 1.), a = degrees(acos(c));          // degrees off the beam's axis
  vec3 up = abs(uTorchDir.y) < .99 ? vec3(0., 1., 0.) : vec3(1., 0., 0.);
  vec3 bx = normalize(cross(up, uTorchDir)), by = cross(uTorchDir, bx), pp = l - c * uTorchDir;
  float th = atan(dot(pp, by), dot(pp, bx));
  float hot = exp(-pow(a / 3.4, 2.));                                          // the hot centre
  float body = exp(-pow(a / 7.5, 2.)) * .42;                                   // the main pool
  float ring = exp(-pow((a - 9.2) / 1.3, 2.)) * .16;                           // the reflector's edge ring
  float spill = (1. - smoothstep(9., 32., a)) * .045;                          // wide faint spill
  float flaw = 1. + .05 * sin(a * 7.3) * (1. - hot) + .03 * sin(th * 9. + a * .6);   // a real reflector is never perfect
  float prof = (hot * 2.4 + body + ring + spill) * flaw;
  vec3 col = mix(vec3(1., .9, .76), vec3(.97, .985, 1.), hot);                 // cool-white core, warm edge
  float facing = dot(n, n) < .5 ? 1. : max(dot(-l, n), 0.);
  float atten = 22. / (1. + d * d);
  vec3 lit = col * prof * facing * atten;
  if (shine > 0.) {                                                            // gloss: the torch's reflection
    vec3 v = normalize(uCam - w), h = normalize(v - l);
    lit += col * pow(max(dot(n, h), 0.), gloss) * shine * prof * atten * 1.4;
  }
  float bounce = exp(-dot(w - uHit, w - uHit) / 9.) * .05;                     // light thrown back off what it hits
  return (lit + vec3(1., .93, .84) * bounce) * uTorch;
}`,bt="varying vec2 vUv; varying vec3 vW, vN; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",Ct=`${He}
uniform sampler2D uMap; uniform vec2 uCover; uniform float uSpot, uFade, uHover;
varying vec2 vUv; varying vec3 vW, vN;
void main(){
  vec3 c = texture2D(uMap, (vUv - .5) * uCover + .5).rgb;
  float pool = smoothstep(1.05, .1, length((vUv - vec2(.5, .64)) * vec2(1., .8)));
  vec3 l = vec3(uAmb) + torchLight(vW, vN, 60., .06) + uSpot * (.2 + .85 * pool) * vec3(1., .96, .9) + uHover * .03;
  gl_FragColor = vec4(c * l, uFade);
}`,St=`${He}
uniform vec3 uCol; uniform float uFade, uGrain, uGloss; varying vec2 vUv; varying vec3 vW, vN;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 q = vW.xz + vW.y;
  float g = 1. - uGrain + uGrain * (h(floor(q * 60.)) * .5 + vn(q * 1.3) * .5);    // speckle plus slow mottling, like concrete
  float rough = .6 + .8 * vn(q * .7);
  gl_FragColor = vec4(uCol * g * (vec3(uAmb) + torchLight(vW, vN, 0., 0.)) + torchLight(vW, vN, uGloss * rough, .35 * step(1., uGloss)) * .5, uFade);
}`,Rt=()=>({uTorchPos:{value:new v},uTorchDir:{value:new v(0,0,-1)},uCam:{value:new v},uHit:{value:new v(0,0,-50)},uTorch:{value:1},uAmb:{value:.012}});function Be(){let a=document.createElement("canvas");a.width=a.height=256;let e=a.getContext("2d");e.fillStyle="#808080",e.fillRect(0,0,256,256);for(let i=-256;i<512;i+=10)e.strokeStyle="rgba(255,255,255,.55)",e.lineWidth=2,e.beginPath(),e.moveTo(i,0),e.lineTo(i+256,256),e.stroke(),e.strokeStyle="rgba(0,0,0,.6)",e.beginPath(),e.moveTo(i+256,0),e.lineTo(i,256),e.stroke();let t=new j(a);return t.wrapS=t.wrapT=J,t.repeat.set(10,3),t}function Le(){let a=document.createElement("canvas");a.width=8,a.height=512;let e=a.getContext("2d");for(let i=0;i<512;i++){let r=110+Math.random()*60;e.fillStyle=`rgb(${r},${r},${r})`,e.fillRect(0,i,8,1)}let t=new j(a);return t.wrapS=t.wrapT=J,t}function ze(){let a=document.createElement("canvas");a.width=a.height=128;let e=a.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);return t.addColorStop(0,"rgba(255,252,244,1)"),t.addColorStop(.18,"rgba(255,242,220,.5)"),t.addColorStop(1,"rgba(255,230,190,0)"),e.fillStyle=t,e.fillRect(0,0,128,128),new j(a)}function yt(a){let e=new W,t=new de(30,1,.01,20);e.environment=new ve(a).fromScene(new X,.04).texture,e.environmentIntensity=.22;let i=new F({color:"#16171a",metalness:.9,roughness:.34,roughnessMap:Le(),clearcoat:.5,clearcoatRoughness:.25}),r=new F({color:"#141518",metalness:.85,roughness:.48,bumpMap:Be(),bumpScale:1.6}),s=new F({color:"#d4d6db",metalness:1,roughness:.12,clearcoat:.6}),l=new z({color:"#0b0b0c",roughness:.85}),o=new ge,n=[[0,.72],[.098,.72],[.112,.705],[.112,.62],[.104,.61],[.104,.58],[.11,.57],[.11,.06],[.1,.05],[.1,-.02],[.106,-.03],[.106,-.16],[.15,-.33],[.168,-.36],[.168,-.47],[.16,-.48]],c=(m,b)=>{let R=new u(new Me(m.map(([Ae,De])=>new g(Ae,De)).reverse(),96),b);return R.rotation.x=Math.PI/2,o.add(R),R};c(n,i);let f=new u(new Ee(.1135,.1135,.46,96,1,!0),r);f.rotation.x=Math.PI/2,f.position.z=.32,o.add(f);for(let m=0;m<5;m++){let b=new u(new ie(.118+m*.009,.006,10,96),i);b.position.z=-.19-m*.028,o.add(b)}c([[.158,-.48],[.172,-.485],[.172,-.53],[.15,-.535]],s);for(let m=0;m<6;m++){let b=new u(new Q(.05,.02,.025),s),R=m/6*Math.PI*2;b.position.set(Math.cos(R)*.166,Math.sin(R)*.166,-.54),b.rotation.z=R,o.add(b)}let h=new F({color:"#ffffff",metalness:1,roughness:.06,side:re,emissive:"#fff1dc",emissiveIntensity:.5});c([[.02,-.4],[.06,-.43],[.12,-.47],[.148,-.5]],h);let p=new u(new te(.024,32),new D({color:new w(9,8.8,8.4)}));p.position.z=-.405,p.rotation.y=Math.PI,o.add(p);let d=new u(new te(.15,64),new F({color:"#ffffff",roughness:0,transmission:1,thickness:.02,ior:1.5,transparent:!0,opacity:.2,clearcoat:1}));d.position.z=-.505,d.rotation.y=Math.PI,o.add(d);let M=new xe(new Te({map:ze(),color:new w(1.6,1.5,1.4),blending:P,depthWrite:!1,transparent:!0}));M.scale.set(.34,.34,1),M.position.z=-.57,o.add(M);let E=new u(new Ce(.07,32,16,0,Math.PI*2,0,Math.PI/2),l);E.rotation.x=Math.PI/2,E.position.z=.72,E.scale.set(1,.5,1),o.add(E);let S=new u(new ie(.035,.007,8,32),s);S.position.set(0,-.11,.66),S.rotation.y=Math.PI/2,o.add(S);let _=new se("#aab6ff",.35);_.position.set(-2,3,1);let G=new se("#ffe2bd",1.2);return G.position.set(0,-.5,-3),e.add(_,G,o),{scene:e,cam:t,g:o,glow:M,led:p,back:G,s:{px:0,py:0,vx:0,vy:0,t:0},setPower(m){M.material.opacity=m,p.material.color.setRGB(9*m+.2,8.8*m+.2,8.4*m+.2),h.emissiveIntensity=.5*m,G.intensity=1.2*m}}}function _t(a){let e={uO:{value:0},uFrom:{value:new v},uDir:{value:new v(0,0,-1)},uLen:{value:12},uCam:{value:new v},uT:{value:0}},t=new u(new be(4.4,16,48,1,!1),new x({uniforms:e,transparent:!0,depthWrite:!1,depthTest:!1,blending:P,side:O,vertexShader:"varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",fragmentShader:`uniform float uO, uLen, uT; uniform vec3 uFrom, uDir, uCam; varying vec3 vW;
      float h(vec3 p){ return fract(sin(dot(p, vec3(41.3, 289.1, 117.7))) * 43758.5); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        // walk along this line of sight through the beam and add up the light scattered toward you
        vec3 rd = normalize(vW - uCam); float tEnd = length(vW - uCam), acc = 0.;
        float j = h(vec3(gl_FragCoord.xy, uT)) , dt = tEnd / 20.;
        for (int i = 0; i < 20; i++) {
          vec3 p = uCam + rd * (float(i) + j) * dt, L = p - uFrom; float d = length(L), c = dot(L, uDir) / max(d, 1e-3);
          if (c * d > uLen || d < .05) continue;                        // past where the light lands
          float a = degrees(acos(clamp(c, -1., 1.)));
          float prof = exp(-pow(a / 3.2, 2.)) + exp(-pow(a / 7.5, 2.)) * .3 + exp(-pow((a - 9.2) / 1.3, 2.)) * .06;
          float haze = .45 + 1.1 * n3(p * 1.6 + vec3(uT * .08, uT * .03, -uT * .06));
          acc += prof * haze / (1. + d * d * .12);
        }
        float k = acc * dt * uO * .075;
        gl_FragColor = vec4(vec3(1., .95, .87) * k, 1.);
      }`}));t.geometry.translate(0,-8,0),t.geometry.rotateX(-Math.PI/2),t.frustumCulled=!1,a.add(t);let i=1400,r=new Float32Array(i*3),s=new Float32Array(i);for(let n=0;n<i;n++)r[n*3]=(Math.random()-.5)*16,r[n*3+1]=(Math.random()-.5)*10,r[n*3+2]=(Math.random()-.5)*16,s[n]=.5+Math.random()*Math.random()*2.5;let l=new k;l.setAttribute("position",new Z(r,3)),l.setAttribute("sz",new Z(s,1));let o=new we(l,new x({uniforms:{uP:{value:new v},uD:{value:new v(0,0,-1)},uO:{value:0},uT:{value:0},uLen:{value:12}},transparent:!0,depthWrite:!1,blending:P,vertexShader:`uniform vec3 uP, uD; uniform float uT, uLen; attribute float sz; varying float vA;
      void main(){ vec3 p = position + vec3(sin(uT * .17 + position.y * 1.3) * .35, sin(uT * .11 + position.x) * .3 - uT * .02, cos(uT * .13 + position.z) * .35);
        vec3 L = p - uP; float d = length(L), c = dot(L / d, uD);
        vA = smoothstep(.975, .995, c) * (1. - smoothstep(uLen - .4, uLen, d)) / (1. + d * .25) * (.6 + .4 * sin(uT * 2. + position.x * 9.));
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = sz * 2.4 * (5. / -mv.z); gl_Position = projectionMatrix * mv; }`,fragmentShader:"uniform float uO; varying float vA; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .96, .88) * smoothstep(.5, .05, r) * vA * uO * 1.6, 1.); }"}));return o.frustumCulled=!1,a.add(o),{update(n,c,f,h,p){e.uFrom.value.copy(n),e.uDir.value.copy(c).sub(n).normalize(),e.uLen.value=n.distanceTo(c),e.uCam.value.copy(p),e.uT.value=h,e.uO.value=f,t.position.copy(n),t.lookAt(c),o.position.copy(p);let d=o.material.uniforms;d.uP.value.copy(n).sub(p),d.uD.value.copy(e.uDir.value),d.uO.value=f,d.uT.value=h,d.uLen.value=e.uLen.value}}}function Pt(a,e,t,i,r,s){let l=e<t,o=a.s;o.t+=s,a.cam.aspect=e/t,a.cam.updateProjectionMatrix();let n=60,c=11;o.vx+=((i.x-o.px)*n-o.vx*c)*s,o.vy+=((i.y-o.py)*n-o.vy*c)*s,o.px+=o.vx*s,o.py+=o.vy*s;let f=Math.sin(o.t*1.3)*.012,h=Math.sin(o.t*.7)*.01;a.g.position.set((l?.34:.92)+o.px*.08+h,(l?-1.02:-.74)+o.py*.06+f-(1-r)*.9,-3.3),a.g.rotation.set(.1+o.py*.32+f*.6-o.vy*.012,.32-o.px*.5-o.vx*.015,o.px*.06-o.vx*.02),a.setPower(r)}function Ht(a,e,t,i){a.toneMapping=V,a.toneMappingExposure=1.05;let r=new q(a);r.addPass(new I(e,t));let s=new I(i.scene,i.cam);s.clear=!1,s.clearDepth=!0,r.addPass(s);let l=new L(new g(256,256),.55,.6,.82);r.addPass(l),r.addPass(new Y);let o=new B({uniforms:{tDiffuse:{value:null},uT:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uT; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float v = smoothstep(1.15, .35, length((vUv - .5) * vec2(1.25, 1.)));
        float n = h(vUv * 900. + fract(uT) * 37.) - .5; gl_FragColor = vec4(c * mix(.55, 1., v) + n * .028, 1.); }`});return r.addPass(o),{size(n,c,f){r.setPixelRatio(f),r.setSize(n,c),l.resolution.set(n/2,c/2)},render(n){o.uniforms.uT.value=n,r.render()}}}export{X as a,He as b,bt as c,Ct as d,St as e,Rt as f,yt as g,_t as h,Pt as i,Ht as j};
