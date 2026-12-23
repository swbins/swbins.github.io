/* 화면 마무리 — 초점 흐림·빛 번짐·가장자리 어둡기를 한 번에. 못 쓰는 기기면 null 을 주고 그냥 그린다.
   색 맞추기(톤매핑)는 물건을 그릴 때 이미 끝낸다(isXRRenderTarget) — 화면·창밖 그림의 색이 그대로 남는다. */
import { T } from './kit.js';
const VS = 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function film(renderer) {
  if (!renderer.capabilities.isWebGL2 || !renderer.extensions.has('EXT_color_buffer_float')) return null;
  const target = (o) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, colorSpace: T.LinearSRGBColorSpace, depthBuffer: false, ...o });
  const main = target({ depthBuffer: true, samples: 4 }); main.isXRRenderTarget = true; main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const half = target(), soft = target(), glow = target(), g1 = target(), g2 = target();
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), S = new T.Scene(); quad.frustumCulled = false; S.add(quad);
  const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 q;' + f, depthTest: false, depthWrite: false, toneMapped: false });
  const v = (value) => ({ value }), px = v(new T.Vector2()), nf = v(new T.Vector2()), focus = v(new T.Vector3(10, 0, 0)), side = v(new T.Vector4());
  /* 얼마나 흐릴지: 초점에서 벗어난 만큼 + 글이 놓이는 쪽(side: 시작·끝·세기·세로냐) */
  const COC = `uniform sampler2D d;uniform vec2 nf;uniform vec3 focus;uniform vec4 side;
float coc(vec2 p){float z=nf.x*nf.y/(nf.y-texture2D(d,p).r*(nf.y-nf.x));float c=clamp(abs(z-focus.x)/z*focus.y-focus.z,0.,1.);return max(c,side.z*smoothstep(side.y,side.x,side.w>.5?p.y:p.x));}`;
  const cocU = { d: v(main.depthTexture), nf, focus, side };
  const M = {
    half: mat({ t: v(main.texture), px, ...cocU }, COC + 'uniform sampler2D t;uniform vec2 px;void main(){vec2 o=px*.5;vec3 c=texture2D(t,q+o).rgb+texture2D(t,q-o).rgb+texture2D(t,q+vec2(o.x,-o.y)).rgb+texture2D(t,q+vec2(-o.x,o.y)).rgb;gl_FragColor=vec4(c*.25,coc(q));}'),
    soft: mat({ t: v(half.texture), px, r: v(1) }, 'uniform sampler2D t;uniform vec2 px;uniform float r;void main(){vec4 a=textureLod(t,q,0.);if(a.a<.02){gl_FragColor=a;return;}vec3 s=a.rgb;float w=1.;for(int i=1;i<30;i++){float k=sqrt(float(i)/30.),n=float(i)*2.39996;vec2 o=vec2(cos(n),sin(n))*k*r;vec4 b=textureLod(t,q+o*px*a.a,0.);float m=max(step(a.a,b.a+.12),smoothstep(0.,1.,b.a)*.9)+.02;s+=b.rgb*m;w+=m;}gl_FragColor=vec4(s/w,a.a);}'),
    glow: mat({ t: v(half.texture), lo: v(.8) }, 'uniform sampler2D t;uniform float lo;void main(){vec3 c=min(texture2D(t,q).rgb,vec3(1.5));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(lo,1.05,l),1.);}'),
    blur: mat({ t: v(null), dir: v(new T.Vector2()) }, 'uniform sampler2D t;uniform vec2 dir;void main(){vec3 s=texture2D(t,q).rgb*.147;float g[6];g[0]=.136;g[1]=.108;g[2]=.074;g[3]=.043;g[4]=.021;g[5]=.045;for(int i=0;i<6;i++){vec2 o=dir*float(i+1)*1.5;s+=(textureLod(t,q+o,0.).rgb+textureLod(t,q-o,0.).rgb)*g[i];}gl_FragColor=vec4(s,1.);}'),
    out: mat({ t: v(main.texture), b: v(soft.texture), g: v(g2.texture), gk: v(.4), vig: v(.2), sd: v(0) }, `uniform sampler2D t,b,g;uniform float gk,vig,sd;
void main(){vec4 s=texture2D(b,q);vec3 c=mix(texture2D(t,q).rgb,s.rgb,smoothstep(.04,.3,s.a));c+=texture2D(g,q).rgb*gk;
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.06);vec2 e=q-.5;c*=1.-vig*smoothstep(.25,.95,dot(e,e)*2.2);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+sd,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;}`),
  };
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(S, cam); };
  return {
    target: main, focus: focus.value, side: side.value, out: M.out.uniforms, glow: M.glow.uniforms,
    size(w, h) {
      const f = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)));
      f(main, 1); f(half, 2); f(soft, 2); f(glow, 6); f(g1, 6); f(g2, 6); px.value.set(1 / half.width, 1 / half.height); M.soft.uniforms.r.value = Math.min(22, half.height / 26);
    },
    render(scene, camera) {
      nf.value.set(camera.near, camera.far); const auto = renderer.shadowMap.autoUpdate;
      renderer.setRenderTarget(main); renderer.render(scene, camera); this.calls = renderer.info.render.calls; renderer.shadowMap.autoUpdate = false;
      pass(M.half, half); pass(M.soft, soft); pass(M.glow, glow); const u = M.blur.uniforms;
      u.t.value = glow.texture; u.dir.value.set(1 / glow.width, 0); pass(M.blur, g1); u.t.value = g1.texture; u.dir.value.set(0, 1 / glow.height); pass(M.blur, g2);
      pass(M.out, null); renderer.shadowMap.autoUpdate = auto;
    },
    dispose() { for (const t of [main, half, soft, glow, g1, g2]) t.dispose(); renderer.setRenderTarget(null); },
  };
}
