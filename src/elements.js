import * as T from "three";
import { Water } from "three/addons/objects/Water.js";
import {
  V,
  scene,
  cam,
  mat,
  mesh,
  M,
  clock,
  canvas,
  rnd,
  box,
  post,
  rod,
  group,
  oval,
  glow,
} from "./art.js";
let water, smoke;
export function irrigation(p) {
  const size = 256;
  const normals = canvas(size, size, (c) => {
    const im = c.createImageData(size, size);
    const waves = Array.from({ length: 35 }, () => [
      1 + Math.floor(rnd() * 14),
      Math.floor(rnd() * 23 - 11),
      rnd() * 6,
    ]);
    for (let i = 0; i < size * size; i++) {
      let x = i % size,
        y = Math.floor(i / size),
        u = 0,
        v = 0;
      for (let [a, b, phase] of waves) {
        let f = Math.sin(((a * x + b * y) * Math.PI * 2) / size + phase);
        u += f * a * 0.27;
        v += f * b * 0.44;
      }
      im.data.set([128 + u, 128 + v, 253, 255], 4 * i);
    }
    c.putImageData(im, 0, 0);
  });
  normals.colorSpace = T.NoColorSpace;
  normals.wrapS = normals.wrapT = T.RepeatWrapping;
  water = new Water(new T.PlaneGeometry(145, 6), {
    textureWidth: 512,
    textureHeight: 384,
    waterNormals: normals,
    sunDirection: V(0.41, 0.54, -0.79).normalize(),
    sunColor: 0xffe8af,
    waterColor: 0x285953,
    distortionScale: 1.62,
    fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.196, -24);
  water.material.uniforms.size.value = 14;
  water.material.fragmentShader = water.material.fragmentShader.replace(
    "0.02 + 0.98",
    "0.24 + 0.76",
  );
  const reflect = water.onBeforeRender;
  let last = -1,
    lastView = V(),
    lastDir = V();
  water.onBeforeRender = function (renderer, scene, camera, ...args) {
    if (camera.position.y < 0 || camera.position.z > -6) return;
    const dir = camera.getWorldDirection(V());
    const changed =
      lastView.distanceTo(camera.position) > 0.035 ||
      dir.distanceTo(lastDir) > 0.008;
    if (!changed && clock.value - last < 0.15) return;
    last = clock.value;
    lastDir.copy(dir);
    lastView.copy(camera.position);
    reflect.call(this, renderer, scene, camera, ...args);
  };
  scene.add(water);
  // Timber sluice with hand-forged stays, bolts and a winding drum.
  const iron = mat(0x493831, { roughness: 0.59, metalness: 0.65 });
  for (let j = 0; j < 4; j++) {
    let x = 5.6 + j * 1.6;
    post(x, 1.93, -23, 0.26, 0.16, iron, p);
    for (let y of [0.24, 1.56]) box(x, y, -22.43, 0.15, 0.15, 0.14, iron, p);
    if (j < 3)
      rod(V(x, 0.06, -22.45), V(x + 1.6, 1.51, -22.45), 0.068, iron, p);
  }
  for (let j = 0; j < 14; j++)
    box(5.66 + j * 0.36, 0.66, -22.48, 0.342, 1.78, 0.086, M.wood, p);
  for (let y of [0.08, 1.52]) box(8, y, -22.392, 5.11, 0.132, 0.09, iron, p);
  box(8, 2.04, -23, 5.4, 0.14, 0.48, M.wood, p);
  for (let j = 0; j < 16; j++)
    post(7.66 + 0.046 * j, 1.78, -22.84, 0.152, 0.038, 0x895c3d, p).rotation.z =
      1.57;
  for (let x of [7.69, 8.31])
    rod(V(x, 0.21, -22.47), V(x, 1.84, -22.8), 0.021, iron, p);
  const stone = new T.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 410; i++) {
    let x = rnd() * 67 - 33.5;
    if (Math.abs(x) < 2) continue;
    let z = -24 + (i % 2 ? 1 : -1) * (2.72 + rnd() * 0.46),
      r = 0.08 + rnd() * 0.34;
    let rock = mesh(stone, M.stone, x, -0.12, z, p);
    rock.scale.set(r, r * 0.66, r * 0.82);
    rock.rotation.y = rnd() * 3;
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      let z = -28 + i * 2;
      post(side * 1.76, 0.34, z, 0.133, 1.93, M.wood, p);
      for (let j = 0; j < 4; j++)
        post(side * 1.76, 1 + j * 0.045, z, 0.15, 0.033, 0xa98959, p);
      if (i < 4)
        rod(
          V(side * 1.76, 0.22, z),
          V(side * 1.76, 0.95, z + 2),
          0.055,
          M.wood,
          p,
        );
    }
  }
}
export function hearth(obj) {
  const ash = mat(0x392416, { map: M.bark.map, normalMap: M.bark.normalMap });
  for (let i = 0; i < 26; i++) {
    let a = i * 2.4;
    let log = rod(
      V(0.98 * Math.cos(a), 0.13, 0.98 * Math.sin(a)),
      V(
        0.24 * Math.cos(a + 0.6),
        0.76 + rnd() * 0.92,
        0.24 * Math.sin(a + 0.6),
      ),
      0.072,
      ash,
      obj.fire,
      0.86,
    );
    log.rotation.x += 0.095 * Math.sin(a);
  }
  const wisps = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: clock },
    vertexShader: `varying vec2 st;uniform float time;
 void main(){st=uv;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy+vec2(uv.y*uv.y*(1.2+.38*sin(time+uv.y*6.)),0.);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float time;varying vec2 st;
 float h(vec2 p){return fract(sin(dot(p,vec2(123.73,438.49)))*42371.24);}
 float noise(vec2 p){vec2 a=floor(p);vec2 b=fract(p);b*=b*(3.-2.*b);return mix(mix(h(a),h(a+vec2(1.,0.)),b.x),mix(h(a+vec2(0.,1.)),h(a+1.),b.x),b.y);}
 void main(){vec2 u=st*vec2(4.,7.)-vec2(0.,time*.68);float n=noise(u)+.52*noise(2.4*u)+.22*noise(6.*u);float r=abs(st.x-.5+.084*sin(st.y*15.-time));float a=(1.-smoothstep(.045,.18+.39*st.y,r))*(1.-st.y)*smoothstep(0.,.16,st.y);
 gl_FragColor=vec4(mix(vec3(.24,.19,.17),vec3(.85,.79,.68),n*.68),a*.48*smoothstep(.42,1.18,n));}`,
  });
  smoke = mesh(
    new T.PlaneGeometry(4.5, 6.8, 8, 20),
    wisps,
    0,
    4.58,
    0,
    obj.fire,
  );
  smoke.castShadow = false;
}
export function animateElements(t, obj, storm) {
  water.material.uniforms.time.value = t * 0.47;
  water.material.uniforms.distortionScale.value = storm ? 2.55 : 1.62;
  water.material.uniforms.sunColor.value.set(storm ? 0x687e97 : 0xffe6bd);
  obj.fan.rotation.y = t * 0.88;
}
