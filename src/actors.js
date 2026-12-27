import * as T from "three";
import {
  V,
  group,
  post,
  oval,
  mesh,
  rod,
  mat,
  canvas,
  cam,
  clock,
  batch,
} from "./art.js";
import { shadow } from "./craft.js";

// Horizontal sections give the silhouette a waist, a sloping shoulder and a curved hem.
function sew(p, profile, m, pleats = 0) {
  const points = [],
    uv = [],
    indices = [];
  for (let j = 0; j < profile.length; j++) {
    let [h, r, d, z = 0] = profile[j];
    for (let i = 0; i <= 48; i++) {
      let a = (i * Math.PI) / 24,
        fold =
          1 +
          pleats *
            (0.45 + 0.55 * Math.max(0, Math.cos(a))) *
            Math.cos(a * 15 + j * 0.17);
      points.push(Math.sin(a) * r * fold, h, z + Math.cos(a) * d * fold);
      uv.push(i / 48, h * 0.76);
      const k = j * 49 + i;
      if (i && j) indices.push(k - 50, k - 49, k, k - 50, k, k - 1);
    }
  }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return mesh(g, m, 0, 0, 0, p);
}
const gold = mat(0xe6ac48, { metalness: 0.54, roughness: 0.34 });
function strand(p, coords, r, m) {
  const curve = new T.CatmullRomCurve3(coords.map((a) => V(...a)));
  return mesh(new T.TubeGeometry(curve, 18, r, 7), m, 0, 0, 0, p);
}
export function family(elder) {
  let actor = group(),
    p = group(0, 0, 0, actor),
    skin = mat(elder ? 0x975333 : 0xab6741),
    hair = elder ? 0x52423c : 0x211719;
  const print = canvas(512, 512, (c) => {
    c.fillStyle = elder ? "#a62c21" : "#156761";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 28; j++) {
        c.fillStyle = "#ffc265";
        c.beginPath();
        c.arc(i * 26 + (j % 2) * 13, j * 19, 1.8, 0, 7);
        c.fill();
      }
    for (let y of [455, 458, 463, 468, 475, 478]) {
      c.fillStyle = "#efa747";
      c.fillRect(0, y, 512, 2);
    }
  });
  const cloth = mat(0xffffff, {
    map: print,
    roughness: 0.78,
    side: T.DoubleSide,
  });
  sew(
    p,
    [
      [0.058, 0.306, 0.264],
      [0.108, 0.303, 0.25],
      [0.24, 0.269, 0.223],
      [0.55, 0.208, 0.172],
      [0.78, 0.201, 0.164],
      [0.94, 0.155, 0.121],
      [1.04, 0.158, 0.133],
      [1.18, 0.192, 0.165, 0.019],
      [1.26, 0.207, 0.129],
      [1.31, 0.184, 0.11],
      [1.355, 0.089, 0.082],
    ],
    cloth,
    0.062,
  );
  sew(
    p,
    [
      [0.079, 0.323, 0.267],
      [0.099, 0.319, 0.266],
    ],
    gold,
    0.04,
  );
  const shawl = elder ? 0xe9b271 : 0xf6b22b;
  strand(
    p,
    [
      [-0.182, 1.32, 0.083],
      [-0.123, 1.236, 0.176],
      [0.022, 1.119, 0.195],
      [0.148, 1.044, 0.106],
      [0.163, 1.01, 0.02],
    ],
    0.054,
    shawl,
  );
  strand(
    p,
    [
      [-0.19, 1.33, 0.114],
      [-0.19, 1.23, -0.044],
      [-0.214, 0.96, -0.134],
      [-0.203, 0.54, -0.21],
    ],
    0.068,
    shawl,
  );
  strand(
    p,
    [
      [-0.085, 1.34, 0.056],
      [0, 1.185, 0.201],
      [0.087, 1.34, 0.056],
    ],
    0.008,
    gold,
  );
  oval(0, 1.183, 0.205, 0.024, 0.029, 0.008, gold, p);
  post(0, 1.363, 0, 0.072, 0.144, skin, p);
  let head = group(0, 1.4, 0.016, p);
  sew(
    head,
    [
      [0, 0.041, 0.048, 0.056],
      [0.036, 0.083, 0.096, 0.03],
      [0.092, 0.109, 0.109, 0.025],
      [0.145, 0.117, 0.125, 0.012],
      [0.209, 0.113, 0.121],
      [0.258, 0.083, 0.095],
      [0.282, 0.028, 0.03],
    ],
    skin,
  );
  oval(0, 0.19, -0.055, 0.131, 0.156, 0.118, hair, head);
  oval(0, 0.269, -0.014, 0.131, 0.083, 0.127, hair, head);
  oval(0, 0.155, -0.173, 0.089, 0.088, 0.091, hair, head);
  if (!elder)
    for (let i = 0; i < 11; i++)
      oval(
        -0.016 * (i % 2),
        0.107 - i * 0.046,
        -0.156,
        0.045 - i * 0.001,
        0.064,
        0.058,
        hair,
        head,
      );
  oval(0, 0.186, 0.127, 0.009, 0.01, 0.004, 0xc01813, head);
  oval(0, 0.102, 0.133, 0.016, 0.032, 0.019, skin, head);
  oval(0, 0.062, 0.134, 0.031, 0.006, 0.005, 0x642216, head);
  for (let s of [-1, 1]) {
    oval(s * 0.113, 0.114, 0.006, 0.02, 0.04, 0.024, skin, head);
    oval(s * 0.119, 0.077, 0.023, 0.012, 0.021, 0.014, gold, head);
    oval(0.045 * s, 0.135, 0.126, 0.019, 0.008, 0.008, 0x261813, head);
    oval(0.045 * s, 0.153, 0.126, 0.029, 0.005, 0.004, hair, head).rotation.z =
      -s * 0.12;
    oval(0.066 * s, 0.242, 0.084, 0.079, 0.044, 0.045, hair, head).rotation.z =
      -s * 0.48;
    if (elder)
      mesh(
        new T.TorusGeometry(0.037, 0.0035, 7, 22),
        gold,
        s * 0.05,
        0.128,
        0.147,
        head,
      );
    let a = V(s * 0.187, 1.286, 0),
      b = V(s * 0.249, 1.015, 0.067),
      c = V(s * 0.066, 0.917, 0.194);
    rod(a, b, 0.061, cloth, p, 0.74);
    oval(...a, 0.061, 0.056, 0.062, cloth, p);
    rod(b, c, 0.046, skin, p, 0.68);
    oval(...b, 0.046, 0.048, 0.046, skin, p);
    oval(...c, 0.072, 0.031, 0.046, skin, p);
    for (let j = 0; j < 3; j++)
      rod(
        c.clone().lerp(b, 0.18 + 0.064 * j),
        c.clone().lerp(b, 0.216 + 0.064 * j),
        0.04,
        gold,
        p,
      );
    oval(0.104 * s, 0.051, 0.052, 0.067, 0.051, 0.14, skin, p);
  }
  if (elder)
    rod(V(-0.015, 0.127, 0.149), V(0.015, 0.127, 0.149), 0.003, gold, head);
  batch(p);
  shadow(0, 0.016, 0, 1.05, 0.87, actor);
  actor.userData.body = p;
  return actor;
}
export function breathe(actor, t) {
  if (!actor.visible) return;
  const pos = actor.position;
  actor.rotation.y = Math.atan2(cam.position.x - pos.x, cam.position.z - pos.z);
  actor.userData.body.scale.y = 1 + 0.004 * Math.sin(t * 2.4);
}
export function dogLegs(g, c) {
  const legs = [];
  for (let side of [-1, 1])
    for (let sign of [-1, 1]) {
      let leg = group(0.109 * side, 0.395, 0.221 * sign, g);
      const joint = sign > 0 ? -0.023 : 0.056;
      rod(V(), V(0, -0.175, joint), 0.064, c, leg, 0.64);
      rod(V(0, -0.17, joint), V(0, -0.346, -0.01), 0.038, c, leg, 0.76);
      oval(0, -0.36, 0.018, 0.046, 0.037, 0.079, 0xd7a173, leg);
      legs.push(leg);
    }
  const tail = group(0, 0.48, -0.31, g);
  strand(
    tail,
    [
      [0, 0, 0],
      [0, 0.087, -0.146],
      [0, 0.23, -0.177],
      [0, 0.299, -0.067],
      [0, 0.246, 0.014],
    ],
    0.034,
    c,
  );
  shadow(0, 0.014, 0, 0.78, 1.28, g);
  g.userData.run = () => {
    let phase = clock.value * 12;
    tail.rotation.y = 0.59 * Math.sin(clock.value * 5.7);
    let walking = g.position.y > 0.001;
    legs.forEach(
      (leg, i) =>
        (leg.rotation.x = walking
          ? Math.sin(phase) * (i === 1 || i === 2 ? -0.43 : 0.43)
          : 0),
    );
  };
}
