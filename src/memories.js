import * as T from "three";
import {
  cam,
  clock,
  V,
  scene,
  mesh,
  group,
  mat,
  halo,
  canvas,
  box,
  label,
} from "./art.js";
import { obj } from "./world.js";
import * as cast from "./atmosphere.js";

let pool, bubbles, clockFace, plaque, reflection, minuteHand;
let prev = "",
  start = 0;
export function setupMemories() {
  const grid = new T.PlaneGeometry(14, 7, 64, 48);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { time: clock },
    vertexShader: `varying vec2 st;uniform float time;void main(){st=uv;vec3 v=position;v.z+=.08*sin(position.x*4.+time*2.)*cos(position.y*6.-time);gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
    fragmentShader: `uniform float time; varying vec2 st;void main(){
 vec2 p=(st-.5)*vec2(13.,7.);float light=1./(1.+dot(p,p)*.71);
 vec2 w=vec2(sin(p.x*3.+time*.86+sin(p.y*4.-time)),cos(p.y*6.+time*.74+cos(p.x*3.+time)));
 float lace=pow(1.-min(1.,abs(w.x+w.y)*.59),5.);
 vec3 rgb=mix(vec3(.013,.075,.089),vec3(.26,.74,.72),light*.7+lace*.32);
 gl_FragColor=vec4(rgb+light*light*.68,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  });
  pool = mesh(grid, material, -4, -0.21, -24);
  pool.rotation.x = Math.PI / 2;
  pool.castShadow = false;
  const pos = new Float32Array(3 * 135);
  for (let j = 0; j < 135; j++)
    pos.set(
      [
        -5 + Math.sin(j * 9.47) * 2.1 + 1.5,
        -1.9 + (j % 10) * 0.18,
        -24 + Math.cos(j * 2.24) * 2.1,
      ],
      3 * j,
    );
  let bubble = new T.BufferGeometry();
  bubble.setAttribute("position", new T.BufferAttribute(pos, 3));
  const rim = canvas(64, 64, (c) => {
    c.strokeStyle = "#b9fefa95";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(32, 32, 28, 0, 7);
    c.stroke();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(19, 14, 5, 0, 7);
    c.fill();
  });
  bubbles = new T.Points(
    bubble,
    new T.PointsMaterial({
      map: rim,
      transparent: true,
      opacity: 0.95,
      size: 0.094,
      fog: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(bubbles);
  reflection = cast.person(
    new T.MeshBasicMaterial({
      color: 0x80babc,
      transparent: true,
      opacity: 0.54,
    }),
    0xc38961,
  );
  reflection.rotation.x = -Math.PI / 2;
  reflection.position.set(11.34, 0.81, 5.85);
  reflection.scale.setScalar(0.76);
  plaque = group(0, 0, -7.8);
  box(0, 2.55, 0, 8, 0.35, 0.35, 0x795334, plaque);
  for (let side of [-1, 1])
    box(3.83 * side, 1.36, 0, 0.29, 2.8, 0.31, 0xdac096, plaque);
  label(
    "అర్జున్  | ARJUN CHILDREN’S MEMORIAL HOSPITAL",
    0,
    2.61,
    0.203,
    7.9,
    1.25,
    "#114538",
    "#ffedc3",
    plaque,
  );
  clockFace = group(0, 1.21, 1.8, plaque);
  const alloy = mat(0xe9bd70, { metalness: 0.73, roughness: 0.32 });
  const enamel = canvas(512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = "#fbebc8";
    c.fillRect(-256, -256, 512, 512);
    c.fillStyle = "#251c19";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 35px Georgia";
    for (let i = 1; i <= 12; i++) {
      let a = (i * Math.PI) / 6;
      c.fillText(i, 191 * Math.sin(a), -191 * Math.cos(a));
    }
    for (let i = 0; i < 60; i++) {
      c.rotate(Math.PI / 30);
      c.fillRect(-2, -243, i % 5 ? 3 : 6, i % 5 ? 11 : 19);
    }
    c.font = "22px Georgia";
    c.fillText("ARJUN", 0, -86);
  });
  box(0, 0, -0.094, 0.39, 2.12, 0.064, 0x562e18, clockFace);
  mesh(
    new T.CircleGeometry(0.454, 64),
    mat(0xffffff, { map: enamel }),
    0,
    0,
    0,
    clockFace,
  );
  mesh(new T.TorusGeometry(0.454, 0.045, 12, 64), alloy, 0, 0, 0, clockFace);
  minuteHand = group(0, 0, 0.029, clockFace);
  box(0, 0.16, 0, 0.016, 0.389, 0.012, 0x1c1b1f, minuteHand);
  let hour = group(0, 0, 0.047, clockFace);
  hour.rotation.z = (-4.3 * Math.PI) / 6;
  box(0, 0.109, 0, 0.026, 0.259, 0.014, 0x261913, hour);
  mesh(new T.CircleGeometry(0.029, 22), alloy, 0, 0, 0.06, clockFace);
  for (let a of [pool, bubbles, plaque, reflection]) a.visible = false;
}
export function memoryCamera(mode, s, line, t, still) {
  const n = s.n,
    cut = mode === "movie";
  const key = mode + n + "/" + line + "/" + s.end;
  if (prev !== key) {
    prev = key;
    start = t;
  }
  const time = t - start;
  const glide = still ? 0 : 1 - Math.exp(-time * 0.42);
  pool.visible = bubbles.visible = cut && n === 19 && line === 1;
  reflection.visible = cut && n === 9;
  plaque.visible = cut && n === 35 && s.end === 3 && line <= 2;
  clockFace.visible = line === 2;
  if (!cut) return;
  if (n === 23) cast.rain.visible = false;
  if (pool.visible) {
    cam.position.set(-4, -1.8 - glide * 0.45, -24);
    cam.lookAt(-3.68, -0.24, -24.04);
    let a = bubbles.geometry.attributes.position;
    for (let j = 0; j < a.count; j++)
      a.setY(j, -1.79 + ((j * 0.67 + t * (0.18 + (j % 5) * 0.067)) % 1.55));
    a.needsUpdate = true;
  } else if (n === 9) {
    cast.child.visible = false;
    cam.position.set(11.69, 2.29 - glide * 0.18, 5.64);
    cam.lookAt(11.31, 0.8, 4.77);
  } else if (n === 7) {
    cam.position.set(-13.55, 1.64, -11.1 - glide * 0.49);
    cam.lookAt(-13, 1.65, -15.7);
  } else if (n === 18) {
    cam.position.set(5.3, 1.71, -16.78 - glide);
    cam.lookAt(2.2, 1.04, -19.48);
    obj.red.visible = true;
    obj.red.scale.setScalar(0.48);
    obj.red.position.set(2.46 - glide, 1.84 + glide * 0.53, -19.39 - glide * 3);
    obj.red.rotation.z = 0.29 + Math.sin(t) * 0.18;
    if (line === 3)
      cast.child.position.set(2.6, 0.17 - glide * 1.85, -20.46 - 1.45 * glide);
  } else if (n === 34) {
    cast.child.visible = true;
    cast.child.position.set(11.02, 0, -5.38);
    cast.echoes.forEach((a, i) =>
      a.position.set(11.02 + (i ? -1 : 1) * 2.24 * (1 - glide), 0, -5.38),
    );
    cam.position.set(10.68, 1.44, -1.48 - glide);
    cam.lookAt(11.4, 1.24, -5.48);
  } else if (plaque.visible) {
    cam.position.set(
      0,
      line === 1 ? 1.51 : 1.12,
      line === 1 ? -1.6 - glide : -4.79 - glide * 0.13,
    );
    cam.lookAt(0, line === 1 ? 2.01 : 1.1, line === 1 ? -7.8 : -6);
    minuteHand.rotation.z =
      (-(17 + T.MathUtils.smoothstep(time, 0.28, 0.49)) * Math.PI) / 30;
  } else if (n === 35 && s.end === 3) {
    cam.position.set(0, 7 + glide * 12 + (line - 3) * 9, 22);
    cam.lookAt(0, 10 + glide * 10 + (line - 3) * 8, -5);
    cast.hero.position.set(4, 13 + glide * 11 + (line - 3) * 10, -2);
  }
}
