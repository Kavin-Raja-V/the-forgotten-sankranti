import { articulation } from "./sound.js";
import { uniform, family, breathe, dogLegs } from "./actors.js";
import { animateElements } from "./elements.js";
import * as T from "three";
import {
  V,
  mat,
  mesh,
  group,
  oval,
  post,
  box,
  rod,
  scene,
  cam,
  M,
  halo,
  batch,
  clock,
  pick,
  rnd,
  glow,
  renderer,
} from "./art.js";
import { obj, kite, letters, blocked } from "./world.js";
export let sky,
  sun,
  hemi,
  dust,
  rain,
  skyKites,
  hero,
  torch,
  ring,
  shadow,
  dog,
  spirit,
  child,
  crowd,
  echoes = [],
  lead,
  chaser,
  thread;
import { person, festival } from "./villagers.js";
export { person };
function bujji() {
  let g = group(),
    c = 0xb86228;
  oval(0, 0.44, 0, 0.18, 0.225, 0.39, c, g);
  oval(0, 0.486, 0.185, 0.166, 0.227, 0.206, c, g);
  oval(0, 0.458, 0.284, 0.128, 0.184, 0.118, 0xf1cc9b, g);
  const head = group(0, 0.605, 0.248, g),
    ears = [];
  oval(0, 0.066, 0.059, 0.171, 0.173, 0.16, c, head);
  oval(0, 0.025, 0.181, 0.111, 0.077, 0.14, 0xf1c794, head);
  oval(0, 0.071, 0.208, 0.08, 0.061, 0.113, c, head);
  oval(0, 0.042, 0.306, 0.058, 0.04, 0.036, 0x251a16, head);
  oval(0, -0.009, 0.229, 0.098, 0.013, 0.073, 0x42221b, head);
  oval(0, -0.028, 0.209, 0.092, 0.026, 0.088, 0xf3cc99, head);
  post(0, 0.55, 0.254, 0.184, 0.062, 0xc81c16, g, 1, 26).scale.z = 0.174;
  oval(0, 0.507, 0.43, 0.028, 0.032, 0.008, 0xe5ae47, g);
  for (let s of [-1, 1]) {
    const ear = group(0.103 * s, 0.176, 0.036, head);
    ears.push(ear);
    ear.rotation.z = -s * 0.39;
    post(0, 0.054, 0, 0.071, 0.17, c, ear, 0.07, 18).scale.z = 0.035;
    post(0, 0.057, 0.015, 0.046, 0.127, 0x764535, ear, 0.045, 14).scale.z =
      0.024;
    oval(s * 0.089, 0.103, 0.181, 0.035, 0.027, 0.022, 0x402119, head);
    oval(s * 0.088, 0.105, 0.196, 0.021, 0.022, 0.015, 0x150f0c, head);
    oval(s * 0.088 - 0.006, 0.113, 0.21, 0.005, 0.005, 0.004, 0xfff5de, head);
    oval(
      s * 0.098,
      0.144,
      0.172,
      0.031,
      0.013,
      0.012,
      0xe3af73,
      head,
    ).rotation.z = -s * 0.24;
    oval(s * 0.024, 0.047, 0.337, 0.014, 0.009, 0.006, 0x120d0b, head);
  }
  dogLegs(g, c, head, ears);
  return g;
}
let fill;
export function pose(t, dt, n, cut, line) {
  dog.userData.run(dt, n === 24 && cut);
  shadow.userData.move(t, dt);
  for (let echo of echoes) echo.userData.move(t, dt);
  crowd.userData.animate(t, dt);
  const talking = cut ? 0.34 + 0.29 * Math.sin(t * 15) * Math.sin(t * 4.1) : 0;
  breathe(spirit, t, dt, [6, 11].includes(n) ? talking : 0);
  breathe(
    obj.anjali,
    t,
    dt,
    (n === 28 && line === 2) || n === 29 || (n === 35 && line % 2)
      ? talking
      : 0,
  );
  breathe(child, t, dt, n === 26 && line === 1 ? talking : 0);
  breathe(obj.ravi, t, dt, n === 20 ? articulation() : 0);
  fill.intensity =
    cut && [5, 6, 10, 11, 20, 24, 26, 28, 29, 34, 35].includes(n) ? 4 : 0;
}
export function initWeather() {
  fill = new T.PointLight(0xffdbb8, 0, 4.8, 2);
  fill.position.set(-0.72, 0.69, -0.15);
  cam.add(fill);
  sun = new T.DirectionalLight(0xffcc77, 3);
  sun.position.set(19, 26, -28);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -33,
    right: 33,
    top: 38,
    bottom: -38,
    near: 0.5,
    far: 110,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.036;
  sun.shadow.bias = -0.00024;
  hemi = new T.HemisphereLight(0xdde8ff, 0xe2ad84, 1.54);
  scene.add(sun, hemi, cam);
  torch = new T.SpotLight(0xffdc9b, 33, 16, 0.57, 0.71);
  cam.add(torch, torch.target);
  torch.target.position.z = -1;
  scene.fog = new T.FogExp2(0xffbe79, 0.022);
  sky = mesh(
    new T.SphereGeometry(175, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        clouds: { value: M.sky },
        storm: { value: 0 },
        dusk: { value: 0 },
        light: { value: V(0.32, 0.21, -1).normalize() },
      },
      vertexShader:
        "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform sampler2D clouds;uniform float storm,dusk;uniform vec3 light;
 void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 tex=texture2D(clouds,vec2(atan(n.z,n.x)/6.283+.5,asin(h)/3.14159+.5)).rgb;
 float dist=distance(n,light);
 vec3 tint=mix(vec3(1.,.43,.15),vec3(.055,.19,.29),smoothstep(0.,.62,h));
 vec3 col=tint*(.5+tex.r*1.65)+vec3(1.,.48,.11)*(.066/(.024+dist*dist));
 col+=vec3(9.,6.,3.)*(1.-smoothstep(.033,.036,dist));
 vec3 twilight=mix(vec3(.89,.26,.107),vec3(.016,.047,.13),smoothstep(0.,.36,h));
 twilight*=.62+tex.r*1.8;
 float moon=distance(n,normalize(vec3(-.48,.4,-1.)));
 twilight+=vec3(.53,.7,1.)*(.0018/(.008+moon*moon)+1.-smoothstep(.027,.03,moon));
 col=mix(col,twilight,dusk);
 gl_FragColor=vec4(mix(col,vec3(.11,.17,.23)*(.35+tex.r),storm),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
    0,
    0,
    0,
  );
  sky.castShadow = sky.receiveShadow = false;
  const points = (count, color, size) => {
    let a = new Float32Array(count * 3);
    for (let i = 0; i < a.length; i += 3)
      a.set([(rnd() - 0.5) * 46, rnd() * 16, (rnd() - 0.5) * 46], i);
    let geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(a, 3));
    let p = new T.Points(
      geo,
      new T.PointsMaterial({
        color,
        size,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    scene.add(p);
    return p;
  };
  dust = points(490, 0xffde86, 0.028);

  const streaks = new Float32Array(1900 * 6);
  for (let i = 0; i < streaks.length; i += 6) {
    let x = rnd() * 24 - 12,
      y = rnd() * 16,
      z = rnd() * 24 - 12;
    streaks.set([x, y, z, x + 0.046, y + 0.235, z], i);
  }

  const lines = new T.BufferGeometry();
  lines.setAttribute("position", new T.BufferAttribute(streaks, 3));
  rain = new T.LineSegments(
    lines,
    new T.LineBasicMaterial({
      color: 0xbcd8de,
      opacity: 0.325,
      transparent: true,
      depthWrite: false,
    }),
  );
  // Compute the wrapped foot once per endpoint. Both vertices must reset
  // together or a streak briefly spans the entire height of the storm.
  rain.material.onBeforeCompile = (shader) => {
    shader.uniforms.dropTime = clock;
    shader.vertexShader =
      "uniform float dropTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
    float tip=float(gl_VertexID%2)*0.235;
    transformed.y=mod(position.y-tip-mod(dropTime,4.0)*12.0,16.0)+tip;`,
      );
  };
  scene.add(rain);
  skyKites = group();
  for (let i = 0; i < 168; i++) {
    let a = group(rnd() * 110 - 55, 10 + rnd() * 39, 18 - rnd() * 92, skyKites);
    let k = box(
      0,
      0,
      0,
      1.28,
      1.28,
      0.027,
      pick([0xe83217, 0xfbbc27, 0xffefe1, 0x058880, 0x603567]),
      a,
    );
    k.rotation.z = Math.PI * 0.25;
    a.rotation.z = rnd() - 0.5;
    box(0, -1.15, 0, 0.21, 0.54, 0.036, 0xea4c2a, a);
  }
  batch(skyKites);
  hero = kite(0xd80d12);
  lead = kite(0xffbd25);
  chaser = kite(0xbd0912);
  thread = new T.Line(
    new T.BufferGeometry().setFromPoints(Array.from({ length: 41 }, () => V())),
    new T.LineBasicMaterial({ color: 0xffefc6 }),
  );
  thread.frustumCulled = false;
  scene.add(thread);
  ring = mesh(new T.TorusGeometry(1.72, 0.062, 8, 48), glow(0xffffac), 0, 0, 0);
  dog = bujji();
  dog.position.set(-9, 0, 5);
  let dark = glow(0x090e19);
  shadow = person(dark, dark);
  shadow.scale.setScalar(0.76);
  spirit = family(true);
  obj.anjali = family(false);
  obj.ravi = uniform(true);
  obj.ravi.position.set(3, 0.38, -18.34);
  child = uniform(false);
  child.scale.setScalar(0.72);
  crowd = group();
  festival(crowd);
  for (let i = 0; i < 2; i++) {
    let m = new T.MeshBasicMaterial({
      color: 0x8beafa,
      transparent: true,
      opacity: 0.33,
    });
    echoes.push(person(m, m));
  }
  obj.collar = mesh(
    new T.TorusGeometry(0.209, 0.046, 10, 32),
    glow(0xe33011),
    1,
    0.4,
    -28,
  );
  halo(0xffbc55, 1.7, obj.collar, 0, 0, 0);
}
const duskLight = new T.Color(0x9cbfff),
  skyLight = new T.Color(0xb4c7ff),
  duskHaze = new T.Color(0x957069);
export function weather(t, dt, s, menu, flight) {
  let n = s.n,
    storm = !menu && n >= 20 && n < 28,
    late = n >= 28,
    festive = menu || late || (n >= 13 && n < 20);
  clock.value = t;
  animateElements(t, obj, storm);
  const uniforms = sky.material.uniforms;
  const target = menu
    ? 0
    : ({ 8: 0.48, 9: 0.82, 10: 0.95, 11: 1, 12: 0.66 }[n] ?? 0);
  const dusk = (uniforms.dusk.value =
    dt === 0 || storm || menu
      ? target
      : T.MathUtils.damp(uniforms.dusk.value, target, 1.35, dt));
  uniforms.storm.value = +storm;
  sky.position.copy(cam.position);
  sun.intensity = storm ? 0.45 : festive ? 3.85 : 2.24;
  hemi.intensity = storm ? 1.08 : festive ? 1.69 : 1.67;
  scene.fog.color.set(storm ? 0x546980 : festive ? 0xf3b576 : 0xb89886);
  sun.color.set(0xffcc77).lerp(duskLight, dusk);
  sun.intensity *= 1 - 0.63 * dusk;
  hemi.color.set(0xdde8ff).lerp(skyLight, dusk);
  hemi.intensity *= 1 - 0.19 * dusk;
  scene.fog.color.lerp(duskHaze, dusk);
  scene.fog.density = storm ? 0.028 : menu ? 0.021 : 0.018;
  dust.position.copy(cam.position);
  dust.position.y = -3 + Math.sin(t * 0.45);
  dust.rotation.y = t * 0.024;
  rain.visible = storm;
  if (storm) {
    rain.position.copy(cam.position);
    rain.position.y = -0.3;
  }
  skyKites.visible = festive;
  skyKites.position.y = Math.sin(t * 0.37) * 1.2;
  skyKites.rotation.y = Math.sin(t * 0.24) * 0.086;
  hero.visible = menu;
  hero.position.set(
    2.9 + 0.26 * Math.sin(t * 0.48),
    5.84 + 0.21 * Math.sin(t * 0.69),
    10.4,
  );
  hero.rotation.set(0.15, -0.38, -0.38 + 0.13 * Math.sin(t * 0.92));
  hero.scale.setScalar(1.22);
  lead.visible = ring.visible = !!flight;
  chaser.visible = !!flight && !flight.final;
  lead.children[0].material.color.set(flight?.final ? 0xf4120a : 0xffbb1a);
  lead.children[0].material.emissive.copy(lead.children[0].material.color);
  thread.visible = menu || !!flight;
  if (thread.visible) {
    let a = thread.geometry.attributes.position,
      end = menu ? hero.position : lead.position,
      start = menu
        ? V(-4, 0, 19)
        : cam.position.clone().add(V(0.44, -0.44, -0.24));
    for (let i = 0; i <= 40; i++) {
      let u = i / 40,
        v = start.clone().lerp(end, u);
      a.setXYZ(
        i,
        v.x,
        v.y -
          Math.sin(u * Math.PI) * (menu ? 1.5 : 2.6 - flight.tension * 0.022),
        v.z,
      );
    }
    a.needsUpdate = true;
  }
  obj.ravi.visible = n === 20 || n === 21;

  obj.watch.visible = n === 8;
  obj.news.visible = n === 13;
  obj.case.visible = n === 21;
  obj.diary.visible = n === 27;
  obj.way.visible = n === 0 && !menu;
  obj.watch.rotation.y = t * 0.63;
  obj.news.rotation.z = Math.sin(t) * 0.12;
  obj.sign[0].visible = n <= 1 && !menu;
  obj.sign[1].visible = n > 1 || menu;
  obj.car.visible = !menu && n < 3;
  obj.red.visible = !menu && (n <= 10 || n === 28);
  obj.door.rotation.y = n >= 4 ? 1.53 : 0;
  obj.fire.visible = menu || (n >= 12 && n < 20) || n >= 31;
  obj.fireMat.uniforms.blue.value = +(n === 12 && !menu);
  obj.light.color.set(n === 12 && !menu ? 0x50bbff : 0xff7024);
  obj.light.intensity = 38 + 6 * Math.sin(t * 12);
  obj.aura.material.color.set(n === 12 && !menu ? 0x31caff : 0xff8625);
  crowd.visible = !menu && (late || n === 12);
  letters.forEach((a, i) => {
    a.visible = late && !s.letters.includes(i);
    a.rotation.y = t;
    a.position.y = 0.92 + Math.sin(t * 2 + i) * 0.099;
  });
  obj.collar.visible = n >= 25 && !s.collar && !menu;
  child.visible = !menu && [9, 10, 18, 26, 27, 35].includes(n);
  child.position.set(
    ...(n === 9
      ? [12, 0, 4]
      : n === 10
        ? [12, 0, -6]
        : n === 18
          ? [2, 0, -19]
          : [0.8, 0.68, -13]),
  );

  spirit.visible = !menu && ([6, 11, 12].includes(n) || s.end === 0);
  obj.anjali.visible = !menu && [28, 29, 34, 35].includes(n) && s.end == null;
  obj.anjali.position.set(12, 0.008, -5.8);

  spirit.position.set(...(n >= 28 ? [12, 0, -5.8] : [2.41, 0, 0.61]));
}
