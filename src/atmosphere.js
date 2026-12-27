import { family, breathe, dogLegs } from "./actors.js";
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
export function person(color, skin = 0x80442a) {
  let p = group();
  if (!color.isMaterial) {
    for (let s of [-1, 1]) {
      oval(0.063 * s, 1.584, 0.146, 0.023, 0.014, 0.017, 0x211513, p);
      oval(0.149 * s, 1.539, 0.003, 0.029, 0.046, 0.044, skin, p);
      oval(
        0.064 * s,
        1.624,
        0.149,
        0.036,
        0.006,
        0.008,
        0x291611,
        p,
      ).rotation.z = s * 0.08;
    }
    oval(0, 1.548, 0.163, 0.022, 0.035, 0.018, skin, p);
    oval(0, 1.486, 0.155, 0.037, 0.006, 0.008, 0x502723, p);
    post(0, 1.39, 0, 0.096, 0.17, skin, p);
  }
  oval(0, 1.57, 0, 0.153, 0.21, 0.163, skin, p);
  oval(
    0,
    1.68,
    -0.022,
    0.17,
    0.129,
    0.171,
    color.isMaterial ? color : 0x21181a,
    p,
  );
  post(0, 1.09, 0, 0.243, 0.66, color, p, 0.9);
  for (let s of [-1, 1]) {
    rod(V(0.188 * s, 1.31, 0), V(0.31 * s, 0.84, 0.08), 0.076, color, p, 0.76);
    oval(0.31 * s, 0.81, 0.08, 0.069, 0.086, 0.065, skin, p);
    post(
      0.104 * s,
      0.44,
      0,
      0.096,
      0.81,
      color.isMaterial ? color : 0x362425,
      p,
    );
    oval(
      0.1 * s,
      0.07,
      0.054,
      0.1,
      0.068,
      0.154,
      color.isMaterial ? color : 0x231713,
      p,
    );
  }
  return p;
}
function bujji() {
  let g = group(),
    c = 0xb86228;
  oval(0, 0.44, 0, 0.18, 0.225, 0.39, c, g);
  oval(0, 0.68, 0.32, 0.185, 0.205, 0.171, c, g);
  oval(0, 0.61, 0.46, 0.122, 0.086, 0.129, 0xffdeb0, g);
  oval(0, 0.65, 0.56, 0.062, 0.047, 0.047, 0x161012, g);
  post(0, 0.55, 0.29, 0.185, 0.063, 0xde1611, g);
  for (let s of [-1, 1]) {
    oval(s * 0.093, 0.72, 0.46, 0.028, 0.028, 0.028, 0x110a06, g);
    post(s * 0.12, 0.86, 0.32, 0.09, 0.23, c, g, 0.04).rotation.z = -s * 0.34;
  }
  dogLegs(g, c);
  return g;
}
export function initWeather() {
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
        light: { value: V(0.32, 0.21, -1).normalize() },
      },
      vertexShader:
        "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform sampler2D clouds;uniform float storm;uniform vec3 light;
 void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 tex=texture2D(clouds,vec2(atan(n.z,n.x)/6.283+.5,asin(h)/3.14159+.5)).rgb;
 float dist=distance(n,light);
 vec3 tint=mix(vec3(1.,.43,.15),vec3(.055,.19,.29),smoothstep(0.,.62,h));
 vec3 col=tint*(.5+tex.r*1.65)+vec3(1.,.48,.11)*(.066/(.024+dist*dist));
 col+=vec3(9.,6.,3.)*(1.-smoothstep(.033,.036,dist));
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
  obj.ravi = person(0x987347);
  post(0, 1.785, 0, 0.181, 0.116, 0x917341, obj.ravi, 1.05);
  oval(0, 1.729, 0.11, 0.16, 0.029, 0.165, 0x221a17, obj.ravi);
  post(0, 0.886, 0, 0.258, 0.079, 0x291910, obj.ravi);
  box(-0.115, 1.25, 0.2, 0.104, 0.053, 0.017, 0xe0be6c, obj.ravi);
  obj.ravi.position.set(3, 0.54, -17);
  child = person(0xe79322);
  child.scale.setScalar(0.72);
  crowd = group();
  for (let i = 0; i < 18; i++) {
    let p = person(pick([0xc46131, 0xfbd36c, 0xe1cfae, 0x28606a]));
    crowd.add(p);
    p.position.set(pick([-1, 1]) * (4 + rnd() * 4), 0, 6 + rnd() * 14);
    p.rotation.y = i * 2;
  }
  batch(crowd);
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
export function weather(t, dt, s, menu, flight) {
  let n = s.n,
    storm = !menu && n >= 20 && n < 28,
    late = n >= 28,
    festive = menu || late || (n >= 13 && n < 20);
  clock.value = t;
  animateElements(t, obj, storm);
  const uniforms = sky.material.uniforms;
  uniforms.storm.value = +storm;
  sky.position.copy(cam.position);
  sun.intensity = storm ? 0.45 : festive ? 3.85 : 2.24;
  hemi.intensity = storm ? 1.08 : festive ? 1.69 : 1.67;
  scene.fog.color.set(storm ? 0x546980 : festive ? 0xf3b576 : 0xb89886);
  scene.fog.density = storm ? 0.028 : menu ? 0.021 : 0.018;
  dust.position.copy(cam.position);
  dust.position.y = -3 + Math.sin(t * 0.45);
  dust.rotation.y = t * 0.024;
  rain.visible = storm;
  if (storm) {
    rain.position.copy(cam.position);
    rain.position.y = -0.3;
    let a = rain.geometry.attributes.position;
    for (let i = 1; i < a.array.length; i += 6) {
      a.array[i] = (16 + a.array[i] - dt * 12) % 16;
      a.array[i + 3] = a.array[i] + 0.235;
    }
    a.needsUpdate = true;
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
  obj.ravi.rotation.y = Math.atan2(cam.position.x - 3, cam.position.z + 17);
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
  obj.red.visible = !menu && (n < 10 || n === 28);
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
  dog.userData.run();
  spirit.visible = !menu && ([6, 11, 12].includes(n) || s.end === 0);
  obj.anjali.visible = !menu && [28, 29, 34, 35].includes(n) && s.end == null;
  obj.anjali.position.set(12, 0.008, -5.8);
  breathe(obj.anjali, t);
  spirit.position.set(...(n >= 28 ? [12, 0, -5.8] : [2.41, 0, 0.61]));
  breathe(spirit, t);
}
