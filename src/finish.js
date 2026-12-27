import * as T from "three";
import { renderer, scene, cam } from "./art.js";

// One linear colour pass. Estimate short-range contact using opposing depth
// samples so sloping surfaces don't get a dark gradient.
const buffer = new T.WebGLRenderTarget(1, 1, {
  type: T.HalfFloatType,
  samples: 2,
  depthTexture: new T.DepthTexture(1, 1),
});
const pass = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const size = new T.Vector2();
const shader = new T.ShaderMaterial({
  uniforms: {
    contact: { value: true },
    bloom: { value: true },
    picture: { value: buffer.texture },
    depthMap: { value: buffer.depthTexture },
    resolution: { value: size },
    clip: { value: new T.Vector2(cam.near, cam.far) },
  },
  depthTest: false,
  depthWrite: false,
  vertexShader:
    "varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",
  fragmentShader: `varying vec2 st;uniform sampler2D picture,depthMap;uniform vec2 resolution,clip;uniform bool contact,bloom;
 vec3 highlight(vec2 uv){
   vec3 sampleColor=texture2D(picture,uv).rgb;
   float intensity=max(sampleColor.r,max(sampleColor.g,sampleColor.b));
   return min(sampleColor,vec3(5.))*smoothstep(1.45,3.2,intensity);
 }
 float depth(vec2 uv){
 float z=texture2D(depthMap,uv).r;
 return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));}
 float cavity(vec2 stepUV,float z){
 float a=z-depth(st+stepUV),b=z-depth(st-stepUV);
 float range=1.-smoothstep(.16,.84,max(abs(a),abs(b)));
 return smoothstep(.012,.14,a+b)*range;
 }
 void main(){
 vec3 col=texture2D(picture,st).rgb;
 float d=depth(st);
 if(contact && d<34.){
 float r=clamp(resolution.y*.15/max(1.,d),2.,24.);
 float ao=cavity(vec2(.91,.43)*r/resolution,d)+cavity(vec2(-.43,.91)*r/resolution,d);
 ao+=cavity(vec2(.32,-.09)*r/resolution,d)+cavity(vec2(.09,.32)*r/resolution,d);
 col*=1.-.138*ao*(1.-smoothstep(19.,34.,d));
 }
 if(bloom){
   vec2 delta=vec2(2.8)/resolution;
   vec3 halo=highlight(st+delta)+highlight(st-delta);
   delta.x*=-1.;
   halo+=highlight(st+delta)+highlight(st-delta);
   col+=.024*halo;
 }
 float intensity=dot(col,vec3(.2126,.7152,.0722));
 col=mix(col*vec3(.968,1.,1.035),col*vec3(1.045,1.013,.964),smoothstep(.07,.67,intensity));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 gl_FragColor.rgb+=(grain-.5)*.014;
 }`,
});
pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
renderer.info.autoReset = false;
export function renderFrame({ finishing, bloom, aa }) {
  renderer.info.reset();
  if (
    (!finishing && !bloom && !aa) ||
    !renderer.extensions.has("EXT_color_buffer_float")
  ) {
    renderer.render(scene, cam);
    return;
  }
  shader.uniforms.contact.value = finishing;
  shader.uniforms.bloom.value = bloom;
  const samples = aa ? 2 : 0;
  if (buffer.samples !== samples) {
    buffer.dispose();
    buffer.samples = samples;
  }
  renderer.getDrawingBufferSize(size);
  buffer.setSize(size.x, size.y);
  renderer.setRenderTarget(buffer);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  renderer.render(pass, camera);
}
