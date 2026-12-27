import { irrigation, hearth } from "./elements.js";
import {
  setupCraft,
  finishWalls,
  panelDoor,
  veranda,
  interiors,
  shrine,
  wellDetails,
  shadow,
} from "./craft.js";
import { crown, ground, thicket, landscape, prop, shade } from "./landscape.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  M,
  combineMasonry,
  scene,
  V,
  mat,
  mesh,
  group,
  box,
  post,
  oval,
  rod,
  pick,
  rnd,
  batch,
  label,
  canvas,
  wind,
  ribbon,
  glow,
  halo,
  clock,
} from "./art.js";
export const walls = [],
  obj = {},
  lights = [],
  letters = [];
export const block = (x, z, w, d) =>
  walls.push([
    x - w / 2 - 0.32,
    x + w / 2 + 0.32,
    z - d / 2 - 0.32,
    z + d / 2 + 0.32,
  ]);
export const blocked = (x, z) =>
  Math.abs(x) > 28 ||
  z > 43 ||
  z < -33 ||
  walls.some(([l, r, b, t]) => x > l && x < r && z > b && z < t);
const brass = mat(0xe5a849, { metalness: 0.45, roughness: 0.32 }),
  red = 0x9a2118,
  coal = 0x261815,
  ivory = 0xffedbc,
  flame = glow(0xffdc77),
  orange = glow(0xff8122);
const paint = (m, c) => {
  let a = m.clone();
  a.color.set(c);
  return a;
};
let land, leaf, frond;
function palm(x, z, h = 10) {
  let p = group(x, 0, z, land);
  shade(x, z, 1.65, 1.65);
  p.rotation.y = rnd() * 6.28;
  let bend = rnd() * 2.8 - 1.4;
  let prev = V();
  for (let i = 1; i <= 16; i++) {
    let a = i / 16,
      v = V(bend * Math.sin(a * 2), h * a, 0);
    rod(prev, v, 0.25 - a * 0.12, M.palm, p, 0.88);
    prev = v;
  }
  let head = group(...prev, p);
  for (let i = 0; i < 14; i++) {
    let a = mesh(frond, leaf[i % 4], 0, 0, 0, head);
    a.rotation.order = "YXZ";
    a.rotation.y = i * 2.4;
    a.rotation.z = i * 0.091 - 0.48;
    a.scale.setScalar(0.7 + rnd() * 0.55);
  }
  for (let i = -1; i < 2; i++)
    oval(i * 0.19, -0.23, 0.11, 0.15, 0.24, 0.16, 0x7f8124, head);
}
function banyan() {
  const g = group(13, 0, -8, land);
  block(13, -8, 3, 3);
  for (let i = 0; i < 19; i++) {
    let b = group(0, 0, 0, g);
    b.rotation.y = i * 2.4;
    let h = 4 + rnd() * 3,
      r = 2 + rnd() * 4;
    // Leave a clear patch beneath the platform for Chinni and the chest.
    const length =
      -Math.sin(b.rotation.y) > 0.46 ? 1.34 : 2.2 + 0.82 * Math.cos(i * 5.57);
    const joint = V(length * 0.68, 0.19, 0.17 * Math.sin(i));
    rod(V(length, -0.064, 0), joint, 0.046, M.bark, b, 4);
    rod(joint, V(0.55, 1.15, 0), 0.184, M.bark, b, 1.97);
    rod(V(0.62, 0.1, 0), V(0.3, h * 0.64, 0), 0.55, M.bark, b, 0.69);
    rod(V(0.3, h * 0.6, 0), V(r, h, 0), 0.38, M.bark, b, 0.26);
    for (let j = 0; j < 4; j++) {
      const end = V(r + rnd() * 2 - 1, h + 0.5 + rnd(), rnd() * 3 - 1.5);
      rod(V(r, h, 0), end, 0.105, M.bark, b, 0.21);
      thicket(b, ...end, 2.6, 7);
      let len = 0.6 + rnd() * 4;
      post(end.x, end.y - len * 0.5, end.z, 0.021, len, M.bark, b, 0.38);
    }
  }
  box(0, 3.4, 0, 4, 0.22, 4, M.wood, g);
  for (let i = -2; i <= 2; i++) post(i * 0.9, 3.95, 1.85, 0.05, 1, M.wood, g);
  box(0, 4.4, 1.85, 4, 0.12, 0.12, M.wood, g);
  for (let i of [-1, 1]) post(-3 + i * 0.54, 3, 1, 0.026, 5, ivory, g);
  box(-3, 0.54, 1, 1.25, 0.09, 0.46, M.wood, g);
  box(0, 0.34, 2, 1, 0.65, 0.65, M.wood, g);
  box(0, 0.66, 2, 1.06, 0.115, 0.72, M.wood, g);
  for (let x of [-0.35, 0.35]) {
    box(x, 0.38, 2.34, 0.061, 0.67, 0.032, brass, g);
    box(x, 0.727, 2, 0.061, 0.025, 0.73, brass, g);
  }
  box(0, 0.54, 2.355, 0.136, 0.186, 0.033, brass, g);
  oval(0, 0.54, 2.387, 0.026, 0.036, 0.01, coal, g);
  for (let j = 0; j < 8; j++)
    box(1.52, j * 0.36 + 0.38, 1.82, 0.78, 0.09, 0.132, M.wood, g);
  for (let x of [1.14, 1.9]) post(x, 1.74, 1.82, 0.062, 3.48, M.wood, g);
  shade(13, -6, 1.33, 1.2);
}
function lamp(x, z, g, y = 0) {
  post(x, y + 0.069, z, 0.104, 0.13, 0x8d3a21, g, 1.74, 16);
  post(x, y + 0.14, z, 0.193, 0.027, brass, g, 1, 16);
  post(x, y + 0.157, z, 0.166, 0.009, coal, g, 1, 16);
  oval(x, y + 0.253, z, 0.045, 0.104, 0.049, flame, g).rotation.z = 0.11;
  lights.push([x, y + 0.32, z]);
}
let garland, mango, stem;
function toran(p, width, y, z) {
  if (!garland) {
    const floral = canvas(256, 256, (c) => {
      for (let i = 0; i < 440; i++) {
        let a = i * 2.4,
          r = 118 - i * 0.257;
        c.beginPath();
        c.fillStyle = pick([
          "#ffd978",
          "#ffa713",
          "#f49a09",
          "#ffe5a1",
          "#d77a14",
        ]);
        c.ellipse(
          128 + r * Math.cos(a),
          128 + r * Math.sin(a),
          12,
          6,
          a + 0.84,
          0,
          7,
        );
        c.fill();
      }
    });
    garland = [0xffb54c, 0xde3928, 0xffed93].map((color) =>
      mat(color, { map: floral, alphaTest: 0.4, side: T.DoubleSide }),
    );
    mango = new T.BufferGeometry();
    mango.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0, 0, 0, -0.052, -0.14, 0, 0, -0.35, 0.023, 0.052, -0.14, 0, 0, -0.14,
          0.034,
        ],
        3,
      ),
    );
    mango.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]);
    mango.computeVertexNormals();
  }
  stem ??= new T.PlaneGeometry(0.212, 0.212);
  for (let j = 0; j < width * 6; j++) {
    let x = (j + 0.5) / 6 - width * 0.5,
      b = y - 0.26 * Math.abs(Math.sin((2 * Math.PI * x) / width));
    let f = mesh(stem, garland[j % 5 === 0 ? 1 : j % 3 ? 0 : 2], x, b, z, p);
    f.rotation.z = j * 1.33;
    const a = mesh(mango, 0x446822, x, b, z - 0.034, p);
    a.rotation.z = 0.35 * Math.cos(j * 7.25);
    a.scale.y = 0.75 + 0.49 * rnd();
  }
}
function house(x, z, c, sign, angle = 0) {
  const p = group(x, 0, z, land);
  p.rotation.y = angle;
  shade(x, z, angle ? 6 : 7, angle ? 7 : 6, 0.95);
  const wall = finishWalls(paint(M.lime, c)),
    trim = paint(M.wall, 0x99371e);
  function solid(a, b, w, d, h = 3.4, y = h / 2, m = wall) {
    box(a, y, b, w, h, d, m, p);
    let v = V(a, 0, b).applyAxisAngle(V(0, 1, 0), angle);
    block(x + v.x, z + v.z, angle ? d : w, angle ? w : d);
  }
  solid(0, -3, 8, 0.24);
  for (let s of [-1, 1]) {
    solid(s * 3.87, 0, 0.26, 6);
    solid(s * 2.45, 3, 3.1, 0.23);
    box(s * 2.45, 0.43, 3.13, 3.12, 0.45, 0.06, trim, p);
    box(s * 2.45, 1.94, 3.145, 1.48, 1.4, 0.07, M.wood, p);
    box(s * 2.45, 1.94, 3.2, 1.29, 1.19, 0.06, coal, p);
    for (let i = -3; i <= 3; i++)
      post(s * 2.45 + i * 0.16, 1.94, 3.25, 0.023, 1.22, brass, p);
    for (let i of [1.25, 3.8]) {
      let a = s * i;
      post(a, 1.52, 4.15, 0.117, 3, M.wood, p);
      for (let y of [0.36, 0.52, 2.52, 2.69])
        post(a, y, 4.15, 0.19, 0.135, brass, p, 1, 8);
    }
    box(s * 0.89, 1.43, 3.13, 0.14, 2.85, 0.34, M.wood, p);
    let roof = box(0, 4.19, s * 1.93, 9, 0.23, 4.32, M.tile, p);
    roof.rotation.x = s * 0.378;
    for (let i = -21; i <= 21; i++)
      rod(
        V(i * 0.21, 5.07, 0),
        V(i * 0.21, 3.52, s * 3.94),
        0.061,
        i % 3 ? 0x953b1c : 0xaf5329,
        p,
      );
  }
  box(0, 3, 3, 1.8, 0.8, 0.25, wall, p);
  box(0, 0.11, 0.55, 8.65, 0.22, 8.35, M.stone, p);
  box(0, 0.056, 4.96, 3, 0.112, 0.6, M.stone, p);
  box(0, 3.04, 3.87, 8.86, 0.16, 2.03, M.tile, p).rotation.x = 0.21;
  toran(p, 8, 2.86, 4.26);
  if (sign) label(sign, 0, 3.49, 4.29, 3.9, 0.79, "#512011", "#ffde89", p);
  for (let s of [-1, 1]) {
    let side = group(4.02 * s, 0, 0, p);
    side.rotation.y = (s * Math.PI) / 2;
    box(0, 0.42, 0, 6, 0.36, 0.09, trim, side);
    box(0, 3.27, 0, 6, 0.14, 0.14, M.wood, side);
    let gable = new T.BufferGeometry();
    gable.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [-3.35, 3.38, 0, 3.35, 3.38, 0, 0, 4.93, 0],
        3,
      ),
    );
    gable.computeVertexNormals();
    gable.setAttribute(
      "uv",
      new T.Float32BufferAttribute([0, 0, 2, 0, 1, 0.6], 2),
    );
    mesh(gable, wall, 0, 0, 0, side);
    for (let j of [-1, 1])
      rod(V(0, 4.9, 0.05), V(j * 3.62, 3.44, 0.05), 0.094, M.wood, side);
    for (let j = -2; j <= 2; j++)
      box(
        0.152 * j,
        3.91,
        0.053,
        0.074,
        0.44 - 0.06 * Math.abs(j),
        0.05,
        coal,
        side,
      );
    for (let a of [-1.54, 1.54]) {
      box(a, 1.86, 0, 1.32, 1.6, 0.12, M.wood, side);
      box(a, 1.86, 0.08, 1.16, 1.45, 0.08, coal, side);
      for (let j = -3; j <= 3; j++)
        box(a + 0.145 * j, 1.86, 0.13, 0.032, 1.44, 0.04, brass, side);
      for (let j of [-1, 1])
        box(a, 1.86 + j * 0.79, 0.15, 1.5, 0.11, 0.32, M.wood, side);
      box(a, 2.84, 0.24, 1.85, 0.09, 0.78, M.tile, side).rotation.x = 0.3;
    }
  }
  if (!sign) solid(0, 3, 1.78, 0.18, 2.76, 1.38, M.wood);
  else {
    label(
      "13 JAN |2014",
      3.7,
      1.8,
      0,
      1,
      1.3,
      "#fff5d7",
      "#982719",
      p,
    ).rotation.y = -Math.PI / 2;
    if (x === -13)
      for (let i = -1; i <= 1; i++) {
        let a = i * 2.1;
        box(a, 0.98, -0.5, 1.65, 0.12, 0.87, M.wood, p);
        for (let s of [-1, 1])
          box(a + s * 0.69, 0.57, -0.5, 0.14, 0.82, 0.74, M.wood, p);
        box(a, 1.07, -0.5, 0.42, 0.06, 0.29, red, p);
      }
  }
  veranda(p, sign);
  return p;
}
function temple() {
  let p = group(0, 0, -15, land);
  for (let i = 0; i < 4; i++)
    box(0, 0.1 + i * 0.18, 0, 9 - i * 0.5, 0.2, 8 - i * 0.55, M.stone, p);
  for (let x of [-3, -1.35, 1.35, 3])
    for (let z of [-2.5, 2.5]) {
      post(x, 2.4, z, 0.28, 3.5, M.stone, p, 1, 8);
      block(x, z - 15, 0.52, 0.52);
      for (let i = 0; i < 7; i++)
        box(
          x,
          [0.85, 1.12, 1.27, 3.19, 3.38, 3.58, 3.8][i],
          z,
          0.82 - (i % 3) * 0.09,
          0.17,
          0.82 - (i % 3) * 0.09,
          i % 2 ? brass : M.stone,
          p,
        );
    }
  box(0, 4, 0, 8, 0.54, 6.6, M.stone, p);
  shrine(p);
  post(0, 3.37, 2.37, 0.038, 1.1, brass, p);

  oval(0, 2.41, 2.37, 0.09, 0.11, 0.09, brass, p);
  for (let s of [-1, 1])
    for (let i = 0; i < 10; i++) lamp(s * (3 + i * 0.2), -10 + i * 0.94, land);
}
function canal() {
  irrigation(land);
  for (let s of [-1, 1]) {
    block(s * 16, -24, 28, 6);
    box(0, -0.42, -24 + 3.16 * s, 100, 1, 0.36, M.stone, land);
    for (let i = 0; i < 33; i++)
      post(s * 1.76, 0.51, -28 + i * 0.25, 0.062, 1.2, M.wood, land);
    box(s * 1.76, 1.11, -24, 0.14, 0.13, 8.4, M.wood, land);
    block(s * 1.76, -24, 0.18, 7.9);
  }
  for (let i = 0; i < 23; i++)
    box(0, 0.04, -28 + i * 0.36, 3.58, 0.16, 0.338, M.wood, land);
  box(8, 0.6, -23, 5, 1.7, 1, M.wood, land);
  for (let i = 0; i < 4; i++)
    post(5.6 + i * 1.6, 0.7, -23, 0.19, 3.4, M.stone, land);
  obj.lever = group(8, 0.67, -19.8);
  post(0, -0.38, 0, 0.24, 0.9, M.stone, obj.lever);
  for (let j = 0; j < 4; j++)
    post(0, -0.47 + j * 0.13, 0, 0.242, 0.026, brass, obj.lever);
  box(0, 0.033, 0, 0.57, 0.144, 0.48, M.wood, obj.lever);
  obj.handle = group(0, 0, 0, obj.lever);
  post(0, 0.41, 0, 0.041, 0.9, mat(0x685a48, { metalness: 0.7 }), obj.handle);
  post(0, 0.775, 0, 0.072, 0.062, brass, obj.handle);
  oval(
    0,
    0.92,
    0,
    0.094,
    0.17,
    0.094,
    mat(0xbe3319, { metalness: 0.42, roughness: 0.34 }),
    obj.handle,
  );
  post(-7, 0.61, -19.8, 0.18, 1.42, M.stone, land);
  let wheel = (obj.wheel = group(-7, 1.24, -19.5));
  mesh(new T.TorusGeometry(0.63, 0.077, 10, 36), red, 0, 0, 0, wheel);
  for (let i = 0; i < 6; i++)
    box(0, 0, 0, 1.28, 0.064, 0.08, brass, wheel).rotation.z = i * 0.524;
  for (let s of [-1, 1]) {
    box(s * 1.75, 1.55, -31, 1, 3.1, 4, M.stone, land);
    block(s * 1.75, -31, 1, 4);
  }
  box(0, 3, -31, 4.5, 0.51, 4.3, M.stone, land);
  box(0, 1.5, -33, 4.5, 3, 0.33, M.stone, land);
  obj.gate = box(0, 1.5, -29, 2.55, 3, 0.25, M.wood);
  label("014  •  2014", 0, 1.58, -32.76, 1.7, 0.92, "#faf0c5", "#392710", land);
}
function repairedPaper() {
  return canvas(512, 512, (c) => {
    // Keep texture grain independent of the village placement seed.
    let seed = 17;
    const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wash = c.createLinearGradient(0, 0, 450, 512);
    wash.addColorStop(0, "#ff5b36");
    wash.addColorStop(0.49, "#ca1811");
    wash.addColorStop(1, "#75131b");
    c.fillStyle = wash;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 23000; i++) {
      c.fillStyle = noise() > 0.46 ? "#ffa77027" : "#300a152f";
      c.fillRect(noise() * 512, noise() * 512, noise() * 7 + 1, noise() * 2);
    }
    for (const width of [28, 14]) {
      c.strokeStyle = width === 28 ? "#791514" : "#efaa50";
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(256, 0);
      c.lineTo(512, 231);
      c.lineTo(256, 512);
      c.lineTo(0, 231);
      c.closePath();
      c.stroke();
    }
    c.fillStyle = "#6926159c";
    c.fillRect(252, 0, 8, 512);
    c.fillStyle = "#ffde8b";
    c.fillRect(254, 0, 3, 512);
    c.save();
    c.translate(240, 289);
    c.rotate(-0.23);
    c.fillStyle = "#7108048a";
    c.fillRect(-166, -15, 308, 33);
    c.fillStyle = "#fae8c4";
    c.fillRect(-166, -10, 308, 20);
    c.strokeStyle = "#893922";
    c.lineWidth = 2;
    for (let x = -158; x < 138; x += 10) {
      c.beginPath();
      c.moveTo(x, -7);
      c.lineTo(x + 4, 7);
      c.stroke();
    }
    c.restore();
  });
}
export function kite(color, p = scene, repaired = false) {
  let g = group(0, 0, 0, p);
  let cloth = wind(
    mat(color, {
      side: T.DoubleSide,
      roughness: 0.8,
      emissive: color,
      emissiveIntensity: 0.26,
    }),
    0.07,
  );
  if (repaired) {
    cloth.color.set(0xffffff);
    cloth.map = repairedPaper();
    cloth.emissiveIntensity = 0.035;
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      [0.5, 1, 0, 0.55, 0.5, 0, 1, 0.55, 0.5, 0.54],
      2,
    ),
  );
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [0, 1.13, 0, -0.95, 0.13, 0, 0, -1.09, 0, 0.95, 0.13, 0, 0, 0.1, 0.23],
      3,
    ),
  );
  geo.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]);
  geo.computeVertexNormals();
  mesh(geo, cloth, 0, 0, 0, g);
  rod(V(0, 1.12, 0.04), V(0, -1.1, 0.04), 0.014, coal, g);
  for (let s of [-1, 1]) {
    rod(V(0.95 * s, 0.13, 0.025), V(0, 0.16, 0.25), 0.012, coal, g);
    rod(V(0.95 * s, 0.13, 0), V(0, 1.13, 0), 0.023, brass, g);
  }
  for (let i = 0; i < 3; i++)
    post(
      0,
      -1.17 - i * 0.24,
      0,
      0.12,
      0.26,
      i === 1 ? ivory : color,
      g,
      0.07,
      4,
    );
  return g;
}
function festivities() {
  for (let z of [18, 9, -4]) {
    let y = z === 18 ? 9.4 : z === 9 ? 8.6 : 6.81;
    for (let s of [-1, 1]) post(s * 8, y / 2, z, 0.083, y, M.wood, land);
    let at = (x) => V(x, y - 2 + 2 * (x / 8) ** 2, z);
    for (let i = -16; i < 16; i++) {
      let a = at(i / 2),
        b = at((i + 1) / 2);
      rod(a, b, 0.016, coal, land);
      let flag = post(
        a.x + 0.22,
        a.y - 0.29,
        z,
        0.27,
        0.57,
        pick([red, 0xee8916, 0x008c82, ivory, 0xc82c48]),
        land,
        0.01,
        3,
      );
      flag.rotation.z = Math.PI + 0.12 * Math.sin(i);
      flag.scale.z = 0.033;
      flag.position.y += (b.y - a.y) * 0.5;
      oval(...a, 0.048, 0.068, 0.05, flame, land);
    }
  }
  const rug = canvas(768, 768, (c) => {
    c.translate(384, 384);
    c.lineWidth = 6;
    c.strokeStyle = "#fff5cf";
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 12; j++) {
        c.rotate(Math.PI / 6);
        c.beginPath();
        c.ellipse(
          0,
          -238 + k * 67,
          53 - k * 11,
          132 - k * 24,
          0,
          0,
          Math.PI * 2,
        );
        c.fillStyle = ["#ae1815", "#ea9a17", "#147875"][k];
        c.fill();
        c.stroke();
        for (let i = 0; i < 6; i++) {
          c.fillStyle = "white";
          c.beginPath();
          c.arc(61 + i * 8, -285 + i * 17, 4, 0, 7);
          c.fill();
        }
      }
      c.rotate(0.26);
    }
  });
  let rm = mat(0xfff3dd, {
    map: rug,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
  });
  rm.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: M.soil.map };
    s.fragmentShader =
      "uniform sampler2D grain;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        "#include <map_fragment>\n diffuseColor.a*=.59+.71*texture2D(grain,vMapUv*2.14).r;",
      );
  };
  for (let [x, z, r] of [
    [0, 5, 5],
    [-12, 5.9, 3.3],
    [10, 7.4, 2.35],
    [-6, 13, 3],
    [6, 13, 3],
  ])
    mesh(new T.PlaneGeometry(r, r), rm, x, 0.021, z, land).rotation.x =
      -Math.PI / 2;
  for (let i = 0; i < 24; i++) {
    let a = (i * Math.PI) / 12;
    rod(
      V(1.15 * Math.sin(a), 0.08, 1.15 * Math.cos(a)),
      V(0.12 * Math.cos(a), 1.32 + rnd() * 0.39, 0.11 * Math.sin(a)),
      0.094,
      M.bark,
      land,
    );
    if (i % 2 === 0) lamp(2.01 * Math.sin(a), 2.01 * Math.cos(a), land);
  }
  block(0, 0, 2, 2);
  let fire = (obj.fire = group());
  let fireMat = new T.ShaderMaterial({
    uniforms: { time: clock, blue: { value: 0 } },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float time,blue; varying vec2 v;
 float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);vec4 a=fract(sin(dot(i,vec2(127.1,311.7))+vec4(0.,127.1,311.7,438.8))*43758.54);return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
 void main(){vec2 p=vec2(v.x*6.,v.y*3.-time*2.);float n=noise(p)*.58+noise(p*2.3)*.29+noise(p*5.)*.13;float heat=1.23-v.y-abs(v.x-.5)*1.9+(n-.5)*1.23;
 vec3 col=mix(vec3(2.9,.44,.012),vec3(.012,.55,1.96),blue)+vec3(1.2,.56,.13)*smoothstep(.45,.97,heat);gl_FragColor=vec4(col,smoothstep(.23,.65,heat)*smoothstep(0.,.17,v.y)*.41);}`,
  });
  for (let i = 0; i < 3; i++) {
    let f = mesh(new T.PlaneGeometry(3.35, 3.68), fireMat, 0, 1.8, 0, fire);
    f.rotation.y = i * 1.047;
    f.castShadow = false;
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    let flame = mesh(
      new T.PlaneGeometry(1.38, 1.67 + rnd() * 0.97),
      fireMat,
      0.69 * Math.sin(a),
      1.14,
      0.69 * Math.cos(a),
      fire,
    );
    flame.rotation.order = "YXZ";
    flame.rotation.y = a;
    flame.rotation.x = -0.31;
    flame.castShadow = false;
  }
  obj.fireMat = fireMat;
  hearth(obj);
  obj.aura = halo(0xff9a30, 4.5, fire, 0, 1.67, 0);
  obj.light = new T.PointLight(0xff6612, 39, 12);
  obj.light.position.y = 2.3;
  fire.add(obj.light);
  for (let s of [-1, 1])
    for (let i = 0; i < 20; i++)
      lamp(s * (3.2 + 0.7 * Math.sin(i * 0.4)), 8 + i * 1.24, land);
  for (let [x, y, z] of lights)
    if (rnd() < 0.47) halo(0xff9a32, 1.25, land, x, y, z);
}
function details() {
  // Harvest cart and open cattle shed.
  let cart = group(-7, 0, 21, land);
  box(0, 0.95, 0, 1.68, 0.18, 2.65, M.wood, cart);
  for (let s of [-1, 1]) {
    mesh(
      new T.TorusGeometry(0.73, 0.071, 8, 28),
      M.wood,
      s * 0.96,
      0.76,
      0,
      cart,
    ).rotation.y = Math.PI / 2;
    for (let j = 0; j < 7; j++)
      box(0.96 * s, 0.76, 0, 0.066, 1.44, 0.05, M.wood, cart).rotation.x =
        (j * Math.PI) / 7;
    box(s * 0.68, 0.83, 1.5, 0.09, 0.13, 4.8, M.wood, cart).rotation.x = 0.13;
    for (let j = 0; j < 4; j++)
      post(s * 0.78, 1.31, j * 0.75 - 1.1, 0.048, 0.84, M.wood, cart);
    for (let j = 0; j < 2; j++)
      box(s * 0.79, 1.28 + j * 0.28, 0, 0.11, 0.082, 2.62, M.wood, cart);
  }
  for (let i = 0; i < 9; i++)
    post(
      ((i % 3) - 1) * 0.46,
      1.36,
      Math.floor(i / 3) * 0.65 - 0.7,
      0.26,
      0.66,
      0xad813c,
      cart,
      0.76,
    );
  block(-7, 21, 2, 2.7);
  let barn = group(12, 0, 23, land);
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) post(2 * s, 1.68, 2 * j, 0.13, 3.34, M.wood, barn);
    box(1.33 * s, 3.67, 0, 2.91, 0.22, 5.4, M.tile, barn).rotation.z = -s * 0.3;
    for (let i = 0; i < 3; i++)
      box(2 * s, 0.5 + 0.37 * i, 0, 0.1, 0.12, 4.2, M.wood, barn);
    let cow = group(0.85 * s, 0, 0, barn);
    cow.rotation.y = -1.07;
    oval(0, 1.28, 0, 0.48, 0.62, 1.12, ivory, cow);
    oval(0, 1.66, 0.53, 0.35, 0.39, 0.36, ivory, cow);
    oval(0, 1.62, 1.12, 0.31, 0.51, 0.34, ivory, cow);
    oval(0, 1.36, 1.38, 0.23, 0.17, 0.2, coal, cow);
    post(0, 1.46, 0.91, 0.36, 0.1, red, cow);
    for (let k of [-1, 1]) {
      rod(
        V(0.14 * k, 1.92, 1.1),
        V(0.41 * k, 2.3, 1),
        0.094,
        0xd49c1d,
        cow,
        0.09,
      );
      oval(0.16 * k, 1.72, 1.39, 0.045, 0.054, 0.032, coal, cow);
      for (let j of [-1, 1])
        post(0.23 * k, 0.51, 0.62 * j, 0.086, 1, ivory, cow, 1.56);
    }
  }
  block(12, 23, 4.2, 4.2);
  // Empty chairs tethered to the sky.
  for (let [x, z] of [
    [6, 6],
    [-6, 6],
    [6, -2],
    [-6, -2],
    [6, 11],
    [-6, 11],
  ]) {
    shade(x, z, 0.91, 0.83, 0.72);
    let chair = group(x, 0, z, land);
    chair.rotation.y = x > 0 ? -1 : 1;
    box(0, 0.53, 0, 0.69, 0.092, 0.64, M.wood, chair);
    for (let k of [-1, 1]) {
      post(k * 0.28, 0.59, -0.27, 0.042, 1.18, M.wood, chair);
      post(k * 0.28, 0.27, 0.27, 0.042, 0.54, M.wood, chair);
      box(0, 0.97 + 0.093 * k, -0.27, 0.67, 0.116, 0.052, M.wood, chair);
    }
    rod(V(0.28, 1.12, -0.27), V(x * 0.55, 16, -5), 0.008, ivory, chair);
    block(x, z, 0.68, 0.68);
  }
  obj.watch = group(-5, 0.63, 12);
  box(0, 0, 0, 0.16, 0.69, 0.056, M.wood, obj.watch);
  post(0, 0, 0, 0.17, 0.106, brass, obj.watch, 1, 32).rotation.x = 1.57;
  label("4:17", 0, 0, 0.059, 0.23, 0.14, "#ffffdf", "#261813", obj.watch);
  halo(0xffad41, 1.38, obj.watch, 0, 0, 0.1);
  obj.news = label(
    "THE GODAVARI POST|LOCAL HERO SAVES CHILD|14 JANUARY 2014",
    5,
    0.69,
    9,
    0.92,
    0.64,
    "#efdaa4",
    "#462014",
  );
  obj.case = label(
    "CASE #014|RAVI KUMAR",
    -3,
    0.86,
    -18,
    0.78,
    0.49,
    "#dbc397",
    "#352119",
  );
  obj.diary = label(
    "Diary | 2014",
    -12,
    1.06,
    -0.76,
    0.54,
    0.67,
    "#552a16",
    "#ffdd84",
  );
  obj.trail = group();
  for (let [x, z] of [
    [6.2, 8],
    [3.8, 13],
    [3.7, 19],
  ]) {
    halo(0xffb335, 3.5, obj.trail, x, 1, z);
    mesh(new T.TorusGeometry(0.86, 0.055, 8, 32), flame, x, 1, z, obj.trail);
  }
  obj.way = group(-1.2, 0.02, 35.9);
  obj.way.scale.set(0.8, 0.5, 0.65);
  const trace = shadow(-1.6, 0.013, 0, 7.5, 2.35, obj.way);
  trace.rotation.z = 0.27;
  for (let i = 0; i < 7; i++) {
    let v = shadow(-2.8, 0.016, i * 0.21 - 0.46, 5, 0.38, obj.way);
    v.rotation.z = i * 0.19 - 0.38;
  }
}
export function build() {
  land = group();
  setupCraft();
  M.sky.mapping = T.EquirectangularReflectionMapping;
  [frond, leaf] = crown();
  scene.environment = M.sky;
  scene.environmentIntensity = 0.37;
  canal();
  temple();
  banyan();
  festivities();
  details();
  const home = house(-12, 0, 0xffcd84, "లక్ష్మమ్మ"),
    school = house(-13, -13, 0x89cace, "పాఠశాల");
  label(
    "WHO WAS ABSENT ON|15 JANUARY 2014?",
    0,
    1.94,
    -2.84,
    4.6,
    1.77,
    "#15352d",
    "white",
    school,
  );
  box(0, 1.14, -0.53, 0.67, 0.08, 0.49, ivory, school);
  let bat = group(1.23, 1.085, -0.51, school);
  bat.rotation.y = 0.42;
  box(0, 0, 0, 0.59, 0.056, 0.152, 0xd6994b, bat);
  post(-0.41, 0, 0, 0.034, 0.234, 0x351f19, bat).rotation.z = 1.57;
  for (let j = 0; j < 4; j++)
    box(-0.21 + j * 0.04, 0.033, 0, 0.021, 0.012, 0.128, red, bat);
  let tv = group(0, 0, -2, home);
  box(0, 1.32, 0, 2.14, 1.59, 1, M.wood, tv);
  box(0, 1.35, 0.54, 1.81, 1.23, 0.14, coal, tv);
  obj.screen = label(
    "4 : 17",
    0,
    1.37,
    0.623,
    1.58,
    1,
    "#253749",
    "#aecbd8",
    tv,
  );
  for (let i of [-1, 1])
    rod(V(0, 2.1, 0), V(i * 0.56, 2.84, 0), 0.015, coal, tv);
  let tape = M.stills.clone();
  tape.colorSpace = T.SRGBColorSpace;
  tape.repeat.set(0.496, 0.496);
  tape.offset.set(0.002, 0.002);
  obj.screen.material = new T.MeshBasicMaterial({ map: tape });
  obj.door = group(-12.85, 0.22, 3.13);
  box(0.85, 1.21, 0, 1.69, 2.42, 0.14, M.wood, obj.door);
  panelDoor(obj.door, 0.85, 1.21, 0.092);
  interiors(home, school, obj);
  oval(1.44, 1.22, 0.225, 0.09, 0.09, 0.09, brass, obj.door);
  prop("brass_pot_01", home, -2.7, 0.22, 0.31, 0.49);
  prop("bananas", home, 2.42, 0.81, 1.5, 0.22);
  prop("potted_plant_01", home, 3.14, 0.22, 3.9, 0.94);
  prop("potted_plant_01", school, -2.9, 0.22, 3.9, 0.82);
  box(2.38, 0.68, 1.45, 1.38, 0.15, 2.25, M.wood, home);
  for (let i = 0; i < 3; i++)
    oval(2.36, 0.78, 0.8 + i * 0.65, 0.58, 0.02, 0.29, 0x487322, home);
  obj.fan = group(-12, 3.02, 0);
  post(0, 0.244, 0, 0.039, 0.55, brass, obj.fan);
  post(0, 0, 0, 0.163, 0.123, brass, obj.fan);
  for (let i = 0; i < 3; i++) {
    let a = group(0, 0, 0, obj.fan);
    a.rotation.y = i * 2.094;
    box(0.619, 0, 0, 1.05, 0.038, 0.16, M.wood, a);
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 5; i++)
      house(
        22 * s,
        22 - i * 10,
        pick([0xf1b585, 0x7ebdb1, 0xffeaaa, 0xd68865]),
        null,
        (-s * Math.PI) / 2,
      );
  house(11, 12, 0xffebbc);
  house(-11, 12, 0xe18d61);
  for (let i = 0; i < 49; i++)
    palm(pick([-1, 1]) * (27 + rnd() * 28), rnd() * 79 - 40, 7 + rnd() * 9);
  for (let s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = 5 + rnd() * 5;
      if (i === 4 && s > 0) continue;
      palm(s * x, 41 - i * 3.9, 8 + rnd() * 5);
    }
  for (let x = -36; x <= 36; x += 5) palm(x, -35 - rnd() * 6, 9 + rnd() * 8);
  landscape(land);
  for (let s of [-1, 1])
    for (let j = 0; j < 8; j++) {
      let x = s * (5.4 + rnd()),
        z = 15 + j * 0.22;
      post(x, 1.5, z, 0.067, 3.4, 0x6c8037, land);
      for (let k = 0; k < 5; k++) {
        let a = mesh(frond, leaf[k % 4], x, 2.9, z, land);
        a.scale.setScalar(0.29);
        a.rotation.y = k * 2.4;
      }
    }
  for (let i = 0; i < 28; i++) {
    let a = (i * Math.PI) / 14;
    box(
      11 + Math.cos(a) * 1.28,
      0.52,
      5 + Math.sin(a) * 1.28,
      0.42,
      1,
      0.34,
      M.stone,
      land,
    ).rotation.y = -a;
  }
  post(
    11,
    0.77,
    5,
    1.14,
    0.02,
    mat(0x152f38, { metalness: 0.36, roughness: 0.11, envMap: M.sky }),
    land,
  );
  block(11, 5, 2.4, 2.4);
  for (let s of [-1, 1]) post(11 + 1.31 * s, 1.56, 5, 0.094, 3.1, M.wood, land);
  box(11, 3, 5, 3.2, 0.15, 0.17, M.wood, land);
  post(10.77, 2.16, 5, 0.018, 1.5, ivory, land);
  wellDetails(land);
  for (let s of [-1, 1]) post(2 + s * 1.8, 1.47, 30, 0.099, 3, M.wood, land);
  obj.sign = [1247, 1248].map((n) =>
    label(
      "వెలుగుపల్లి|VELUGUPALLI   •   " + n,
      2,
      2.18,
      30.14,
      4.08,
      1.68,
      "#164839",
      "white",
    ),
  );
  block(2, 30, 4, 0.15);
  obj.car = group(-3, -0.012, 34);
  let car = obj.car,
    steel = mat(0xa5a49b, { metalness: 0.68, roughness: 0.28, envMap: M.sky }),
    body = mat(0x305563, { metalness: 0.32, roughness: 0.39, envMap: M.sky }),
    glass = mat(0x112831, { metalness: 0.57, roughness: 0.16, envMap: M.sky });
  function round(w, h, d, x, y, z, m, r = 0.12) {
    return mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z, car);
  }
  round(2, 0.77, 4.43, 0, 0.7, 0, body, 0.22);
  round(1.82, 0.82, 2.83, 0, 1.19, 0.12, glass, 0.32);
  round(1.66, 0.12, 2.37, 0, 1.58, 0.14, body);
  for (let s of [-1, 1]) {
    round(1.97, 0.15, 0.28, 0, 0.46, s * 2.145, steel);
    round(0.44, 0.18, 0.11, s * 0.68, 0.829, 2.19, red);
    round(0.38, 0.048, 0.12, s * 0.69, 0.81, 2.25, ivory);
    round(0.075, 0.63, 0.11, s * 0.899, 1.28, 0.14, body);
    round(0.078, 0.056, 3.68, s * 0.999, 0.722, 0, steel);
    round(0.22, 0.146, 0.13, s * 1.04, 1.19, -0.85, body);
    for (let j of [-1, 1]) {
      rod(
        V(s * 0.92, 1, 1.4 * j + 0.12),
        V(s * 0.76, 1.57, 1.07 * j + 0.12),
        0.077,
        body,
        car,
      );
      round(0.04, 0.055, 0.26, s, 0.936, j * 0.64, steel);
      post(
        s * 0.94,
        0.401,
        j * 1.38,
        0.407,
        0.29,
        0x131419,
        car,
        1,
        32,
      ).rotation.z = 1.571;
      post(
        s * 1.1,
        0.401,
        j * 1.38,
        0.253,
        0.027,
        steel,
        car,
        1,
        32,
      ).rotation.z = 1.571;
      post(s * 1.12, 0.401, j * 1.38, 0.113, 0.057, coal, car).rotation.z =
        1.571;
    }
  }
  label("AP 37  0417", 0, 0.76, 2.23, 0.7, 0.175, "white", "#101722", car);
  shadow(0, 0.019, 0, 3.5, 6, car);
  batch(car);
  for (let [i, [x, z]] of [
    [10, -6],
    [5, -9],
    [-5, -8],
    [-11, -11],
    [-15, 1],
    [-9, 6],
    [-6, 13],
    [5, 14],
    [13, 8],
    [9, 2],
    [5, -3],
    [0, -11],
  ].entries()) {
    let p = group(x, 0.94, z);
    box(0, 0, 0, 0.52, 0.35, 0.038, ivory, p);
    for (let s of [-1, 1])
      box(s * 0.127, 0.052, 0.026, 0.31, 0.013, 0.01, red, p).rotation.z =
        s * 0.58;
    oval(0, -0.026, 0.03, 0.048, 0.048, 0.014, red, p);
    halo(0xffaf46, 1.7, p, 0, 0, 0.1);
    letters.push(p);
  }
  obj.red = kite(0xe51816, scene, true);
  obj.red.position.set(13, 2, -5.7);
  ground(land, lights);
  combineMasonry(land);
  batch(land);
  // These transforms stay fixed. Wind and weather still animate in shaders.
  land.updateMatrixWorld(true);
  land.traverse((a) => {
    a.matrixAutoUpdate = false;
  });
}
