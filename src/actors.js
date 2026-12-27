import * as T from "three";
import {
  V,
  group,
  post,
  box,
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
  // A folded pallu with a contrasting woven border over the left shoulder.
  const weave = canvas(256, 1024, (ctx) => {
    ctx.fillStyle = elder ? "#cd6929" : "#efaa34";
    ctx.fillRect(0, 0, 256, 1024);
    for (let x of [0, 5, 12, 31, 37, 219, 225, 244, 251, 255]) {
      ctx.fillStyle = x % 2 ? "#822c24" : "#ffda83";
      ctx.fillRect(x, 0, 3, 1024);
    }
    for (let y = 0; y < 1024; y += 22)
      for (let x of [23, 233]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#ffdf91";
        ctx.fillRect(-5, -5, 10, 10);
        ctx.restore();
      }
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = elder ? "#f6af50" : "#a45124";
        ctx.beginPath();
        ctx.ellipse(
          58 + j * 40 + (i % 2) * 18,
          i * 32,
          2.5,
          5,
          i % 2 ? 0.55 : -0.55,
          0,
          7,
        );
        ctx.fill();
      }
    ctx.fillStyle = "#fff2c926";
    for (let y = 0; y < 1024; y += 3) ctx.fillRect(0, y, 256, 1);
  });
  const fabric = mat(0xffffff, {
    map: weave,
    side: T.DoubleSide,
    roughness: 0.88,
  });
  const path = new T.CatmullRomCurve3([
    V(-0.19, 0.63, -0.21),
    V(-0.177, 1.2, -0.145),
    V(-0.146, 1.374, 0.015),
    V(-0.135, 1.269, 0.158),
    V(-0.09, 1.164, 0.208),
    V(0.03, 1.07, 0.185),
    V(0.143, 1.023, 0.137),
    V(0.18, 0.965, -0.024),
  ]);
  const drape = new T.PlaneGeometry(1, 1, 16, 52),
    attr = drape.attributes.position;
  for (let j = 0; j <= 52; j++) {
    const f = j / 52,
      mid = path.getPoint(f),
      tangent = path.getTangent(f);
    const across = V(
      1,
      T.MathUtils.smoothstep(f, 0.4, 0.62),
      -0.42 * T.MathUtils.smoothstep(f, 0.71, 0.91),
    );
    across.addScaledVector(tangent, -across.dot(tangent)).normalize();
    const normal = across.clone().cross(tangent).normalize();
    for (let i = 0; i <= 16; i++) {
      let q = mid
        .clone()
        .addScaledVector(across, (i - 8) * 0.011)
        .addScaledVector(normal, 0.006 * Math.cos(i * 1.6));
      if (f > 0.35 && f < 0.92 && q.z > 0) {
        // Keep the pleats outside the shoulder and the pleated blouse.
        const bust = Math.exp(-(((q.y - 1.18) / 0.09) ** 2));
        const surface =
          (0.144 + 0.064 * bust) *
          Math.sqrt(Math.max(0, 1 - (q.x / 0.207) ** 2));
        q.z = Math.max(q.z, surface + 0.005 * Math.cos(i * 1.6));
      }
      attr.setXYZ(j * 17 + i, ...q);
    }
  }
  drape.computeVertexNormals();
  mesh(drape, fabric, 0, 0, 0, p);
  for (let i of [0, 2, 15, 16]) {
    const edge = Array.from({ length: 53 }, (_, j) =>
      V().fromBufferAttribute(attr, j * 17 + i),
    );
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(edge),
        58,
        i === 0 ? 0.005 : 0.002,
        5,
      ),
      gold,
      0,
      0,
      0,
      p,
    );
  }
  strand(
    p,
    [
      [-0.066, 1.35, 0.104],
      [-0.053, 1.284, 0.174],
      [0.007, 1.218, 0.222],
      [0.071, 1.274, 0.156],
      [0.079, 1.34, 0.092],
    ],
    0.003,
    gold,
  );
  oval(0.007, 1.21, 0.222, 0.018, 0.023, 0.006, gold, p);
  oval(0.007, 1.21, 0.228, 0.009, 0.013, 0.004, elder ? 0x76261c : 0x174939, p);
  post(0, 1.363, 0, 0.072, 0.144, skin, p);
  const arms = [];
  for (let s of [-1, 1]) {
    let a = V(s * 0.187, 1.286, 0),
      b = V(s * 0.249, 1.015, 0.067),
      c = V(s * 0.066, 0.917, 0.194);
    rod(a, b, 0.061, cloth, p, 0.74);
    oval(...a, 0.061, 0.056, 0.062, cloth, p);
    const arm = group(...b);
    arms.push(arm);
    const wrist = c.clone().sub(b);
    rod(V(), wrist, 0.046, skin, arm, 0.68, 16);
    oval(...b, 0.046, 0.048, 0.046, skin, p);
    oval(...wrist, 0.05, 0.026, 0.04, skin, arm);
    for (let i = 0; i < 4; i++)
      oval(
        wrist.x - s * 0.043,
        wrist.y - 0.01,
        wrist.z + (i - 1.5) * 0.015,
        0.037,
        0.009,
        0.009,
        skin,
        arm,
      );
    for (let j = 0; j < 3; j++)
      rod(
        wrist.clone().multiplyScalar(1 - (0.18 + 0.064 * j)),
        wrist.clone().multiplyScalar(1 - (0.216 + 0.064 * j)),
        0.04,
        gold,
        arm,
      );
    oval(0.104 * s, 0.051, 0.052, 0.067, 0.051, 0.14, skin, p);
  }
  batch(p);
  for (let a of arms) {
    batch(a);
    p.add(a);
  }
  portrait(actor, p, elder ? "elder" : "sister", skin, hair, arms);
  shadow(0, 0.016, 0, 1.05, 0.87, actor);
  actor.userData.body = p;
  return actor;
}
export function dogLegs(g, c, head, ears) {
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
  let previous = g.position.clone(),
    speed = 0,
    phase = 0;
  g.userData.run = (dt, quiet) => {
    const t = clock.value;
    let moved = Math.hypot(
      g.position.x - previous.x,
      g.position.z - previous.z,
    );
    previous.copy(g.position);
    if (!g.visible) return;
    if (moved > 1) moved = 0;
    speed +=
      (Math.min(1, moved / Math.max(0.001, dt * 2)) - speed) *
      (1 - Math.exp(-dt * 14));
    phase += moved * 3.52;
    const attention = quiet ? 0.3 : 1;
    tail.rotation.y = attention * (0.41 + speed * 0.23) * Math.sin(t * 5.7);
    tail.rotation.x = quiet ? -0.45 : -speed * 0.23;
    head.rotation.set(
      (quiet ? 0.18 : 0) +
        0.049 * Math.sin(phase * 2) * speed +
        0.043 * Math.cos(t * 2.4),
      (1 - speed) * 0.2 * Math.sin(t * 1.66),
      attention * (0.03 * Math.sin(phase) + 0.13 * Math.sin(t * 1.6)),
    );
    ears.forEach(
      (ear, i) =>
        (ear.rotation.x =
          0.15 * speed * Math.sin(phase * 2) +
          0.25 * Math.pow(Math.max(0, Math.cos(t * 2.18 + i * 0.88)), 32)),
    );
    legs.forEach((leg, i) => {
      const swing = Math.sin(phase) * (i === 1 || i === 2 ? -1 : 1);
      leg.rotation.x = swing * speed * 0.59;
      leg.scale.y =
        1 -
        Math.max(0, Math.cos(phase) * (i === 1 || i === 2 ? -1 : 1)) *
          0.21 *
          speed;
    });
  };
}

// Local coordinates in metres, chin at y=0. Recess eye sockets and build the
// bridge of the nose continuously into the cheek surface.
function portrait(actor, p, role, skin, hair, arms) {
  const elder = role === "elder",
    officer = role === "officer",
    boy = role === "boy",
    woman = elder || role === "sister";
  const head = group(0, 1.4, 0.015, p),
    shell = group(0, 0, 0, head);
  head.scale.setScalar(officer ? 1.04 : boy ? 1.09 : 0.97);
  const geom = new T.SphereGeometry(1, 96, 72),
    xyz = geom.attributes.position;
  const colors = [];
  for (let i = 0; i < xyz.count; i++) {
    const u = xyz.getX(i),
      v = xyz.getY(i),
      w = xyz.getZ(i);
    const x =
        u *
        (officer ? 0.123 : boy ? 0.118 : 0.116) *
        (1 -
          (elder ? 0.13 : officer ? 0.09 : boy ? 0.2 : 0.25) * Math.max(0, -v)),
      y = (v + 1) * 0.153;
    const bump = (a, b, r, d) =>
      Math.exp(-(((Math.abs(x) - a) / r) ** 2 + ((y - b) / d) ** 2));
    const sockets = bump(0.045, 0.134, 0.034, 0.02),
      cheeks = bump(0.06, 0.102, 0.038, 0.029);
    const z =
      w * 0.131 +
      0.026 * Math.max(0, -v) +
      (w > 0
        ? 0.034 * bump(0, 0.093, 0.015, 0.019) +
          0.019 * bump(0, 0.127, 0.012, 0.044) +
          0.012 * bump(0.015, 0.087, 0.009, 0.008) -
          0.009 * sockets +
          0.009 * cheeks +
          0.01 * bump(0.042, 0.158, 0.041, 0.016) +
          0.014 * bump(0, 0.055, 0.05, 0.022) +
          0.018 * bump(0, 0.024, 0.033, 0.022)
        : 0);
    xyz.setXYZ(i, x, y, z);
    const age = elder
      ? 0.13 * bump(0.052, 0.109, 0.032, 0.005) +
        0.18 * bump(0.037 + 0.26 * (0.08 - y), 0.067, 0.005, 0.029) +
        0.08 * bump(0.023, 0.19, 0.069, 0.004)
      : 0;
    const shade =
      1 -
      age -
      0.032 * Math.sin(i * 73.21) -
      0.32 * sockets -
      0.08 * bump(0.016, 0.082, 0.023, 0.007) -
      0.08 * bump(0, 0.041, 0.028, 0.008);
    colors.push(
      shade + 0.1 * cheeks,
      shade - 0.09 * cheeks,
      shade - 0.08 * cheeks,
    );
  }
  geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  mesh(
    geom,
    mat(skin.color, { vertexColors: true, roughness: 0.68 }),
    0,
    0,
    0,
    shell,
  );
  const pupils = group(0, 0, 0);
  const eyes = group(0, 0.134, 0, head),
    mouth = group(0, 0.057, 0.133, head);
  const lip = officer ? 0x673829 : 0x8e4337;
  oval(0, 0, 0, 0.029, 0.004, 0.003, 0x371914, mouth);
  oval(0, -0.004, -0.001, 0.026, 0.003, 0.004, lip, mouth);
  for (let s of [-1, 1]) {
    const x = 0.044 * s;
    oval(0.013 * s, 0.002, 0, 0.017, 0.003, 0.004, lip, mouth).rotation.z =
      -s * 0.12;
    oval(0.012 * s, 0.083, 0.157, 0.004, 0.002, 0.003, 0x502718, shell);
    oval(0.107 * s, 0.11, -0.002, 0.019, 0.036, 0.023, skin, shell);
    oval(0.115 * s, 0.111, 0.012, 0.009, 0.023, 0.011, 0x713a28, shell);
    oval(x, 0, 0.115, 0.021, 0.009, 0.01, 0xd8bba0, eyes).rotation.y = s * 0.32;
    oval(x, 0, 0.124, 0.009, 0.009, 0.004, 0x241714, pupils);
    oval(x - 0.002, 0.003, 0.128, 0.0022, 0.0022, 0.001, 0xffedd0, pupils);
    strand(
      eyes,
      [
        [s * 0.023, 0, 0.126],
        [x, 0.009, 0.126],
        [s * 0.065, 0.001, 0.11],
      ],
      0.0023,
      0x331c18,
    );
    strand(
      shell,
      [
        [s * 0.017, 0.155, 0.137],
        [x, 0.161, 0.13],
        [s * 0.073, 0.156, 0.106],
      ],
      officer ? 0.0055 : 0.004,
      0x34211c,
    );
    if (officer)
      strand(
        shell,
        [
          [s * 0.003, 0.073, 0.141],
          [s * 0.022, 0.071, 0.132],
          [s * 0.038, 0.06, 0.117],
        ],
        0.008,
        hair,
      );
    if (elder) {
      mesh(
        new T.TorusGeometry(0.035, 0.0024, 8, 32),
        gold,
        s * 0.047,
        0.13,
        0.148,
        shell,
      );
      rod(
        V(s * 0.082, 0.13, 0.148),
        V(s * 0.117, 0.136, 0.001),
        0.002,
        gold,
        shell,
      );
    }
    if (woman) oval(s * 0.113, 0.072, 0.013, 0.011, 0.022, 0.011, gold, shell);
    oval(s * 0.095, 0.186, -0.009, 0.03, 0.076, 0.07, hair, shell);
  }
  if (elder)
    rod(V(-0.013, 0.13, 0.149), V(0.013, 0.13, 0.149), 0.0026, gold, shell);
  oval(0, 0.183, -0.05, 0.124, 0.142, 0.108, hair, shell);
  oval(0, 0.253, -0.02, 0.12, boy ? 0.074 : 0.062, 0.122, hair, shell);
  if (!officer) {
    for (let side of [-1, 1])
      for (let k = 0; k < 15; k++) {
        const f = k / 15;
        const tint = elder
          ? k % 3 === 0
            ? 0xb1a79b
            : 0x645752
          : k % 3 === 0
            ? 0x372120
            : 0x1d1919;
        strand(
          shell,
          [
            [boy ? -0.052 : 0, 0.226 + 0.078 * f, 0.102 - 0.09 * f * f],
            [side * 0.061, 0.225 + 0.067 * f, 0.102 - 0.07 * f * f],
            [side * 0.109, 0.188 + 0.058 * f, 0.06 - 0.04 * f],
            [side * 0.119, 0.15 + 0.052 * f, 0.002],
            [side * 0.085, 0.133 + 0.041 * f, -0.109],
          ],
          0.0036,
          tint,
        );
      }
  }
  if (role === "sister") {
    for (let j = 0; j < 24; j++) {
      let a = j * 0.263;
      oval(
        0.118 * Math.cos(a),
        0.121 + 0.12 * Math.sin(a),
        -0.108,
        0.014,
        0.015,
        0.016,
        j % 4 ? 0xfff2c9 : 0xe8ae45,
        shell,
      );
    }
    oval(0.019, 0.091, 0.156, 0.004, 0.004, 0.003, gold, shell);
  }
  if (woman) {
    oval(0, 0.18, 0.132, 0.007, 0.008, 0.003, 0xa31511, shell);
    oval(0, 0.145, -0.159, 0.08, 0.076, 0.082, hair, shell);
    if (!elder)
      for (let i = 0; i < 11; i++)
        oval(
          0.012 * (i % 2),
          0.103 - i * 0.042,
          -0.16,
          0.044 - i * 0.001,
          0.055,
          0.044,
          hair,
          shell,
        );
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const f = i / 8;
      strand(
        shell,
        [
          [s * 0.005, 0.226 + f * 0.064, 0.101 - f * 0.054],
          [s * 0.067, 0.213 + f * 0.058, 0.098 - f * 0.035],
          [s * 0.105, 0.173 + f * 0.055, 0.052],
          [s * 0.112, 0.147 + f * 0.047, -0.028],
        ],
        0.009,
        elder && i % 4 === 0
          ? 0x97867a
          : i % 2
            ? hair
            : elder
              ? 0x695e57
              : 0x302324,
      );
    }
  if (officer) {
    post(0, 0.264, -0.004, 0.145, 0.083, 0x997341, shell, 1.12, 36);
    post(0, 0.236, -0.004, 0.151, 0.037, 0x37251b, shell, 1, 36);
    oval(0, 0.214, 0.109, 0.135, 0.012, 0.114, 0x281e18, shell).rotation.x =
      0.13;
    oval(0, 0.257, 0.152, 0.018, 0.024, 0.005, gold, shell);
  }
  batch(shell);
  batch(eyes);
  batch(pupils);
  eyes.add(pupils);
  batch(mouth);
  actor.userData.rig = {
    head,
    pupils,
    eyes,
    mouth,
    arms,
    p,
    role,
    phase: elder ? 2.1 : boy ? 1 : officer ? 3 : 0,
  };
}
export function breathe(actor, t, dt, talking = 0) {
  if (!actor.visible) return;
  const { head, pupils, eyes, mouth, arms, p, phase, role } =
    actor.userData.rig;
  const u = t + phase,
    pos = actor.position,
    target = Math.atan2(cam.position.x - pos.x, cam.position.z - pos.z);
  const turn = target - actor.rotation.y;
  actor.rotation.y +=
    Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 6));
  p.scale.y = 1 + 0.0035 * Math.sin(u * 2.25);
  p.rotation.z = 0.014 * Math.sin(u * 1.25);
  const blink = Math.min(
    1,
    Math.abs(((u + 0.23 * Math.sin(u * 0.95)) % 3.8) - 1.7) * 10,
  );
  pupils.position.x +=
    (0.0025 * Math.tanh(4 * Math.sin(u * 1.48)) -
      0.002 * Math.cos(u * 0.41) -
      pupils.position.x) *
    (1 - Math.exp(-dt * 23));
  pupils.position.y = -0.002 * Math.max(0, Math.sin(u * 0.91));
  eyes.scale.y = 0.08 + 0.92 * blink;
  head.rotation.set(
    0.033 * Math.sin(u * 1.87) + talking * 0.063,
    0.066 * Math.sin(u * 0.91),
    0.034 * Math.sin(u * 1.31),
  );
  mouth.scale.y +=
    (1 + talking * 2.15 - mouth.scale.y) * (1 - Math.exp(-dt * 22));
  arms.forEach((arm, i) => {
    const raised = role === "officer" || role === "boy";
    const angle = raised
      ? -0.2 - 0.09 * Math.sin(u * 1.52 + i) - talking * (i ? 0.18 : 0.48)
      : -0.08 + 0.071 * Math.sin(u * 1.9 + i) - talking * 0.19;
    arm.rotation.x += (angle - arm.rotation.x) * (1 - Math.exp(-dt * 6));
  });
}

export function uniform(officer) {
  const actor = group(),
    p = group(0, 0, 0, actor),
    arms = [];
  const skin = mat(officer ? 0x995234 : 0xab6642, { roughness: 0.72 });
  const cloth = officer ? 0xb39361 : 0xce6821,
    trousers = officer ? 0x766042 : 0x29425c;
  const leather = 0x38211a;
  sew(
    p,
    [
      [0.78, 0.201, 0.17],
      [0.86, 0.191, 0.162],
      [0.94, 0.169, 0.124],
      [1.04, 0.18, 0.132],
      [1.22, 0.218, 0.144],
      [1.29, 0.23, 0.13],
      [1.34, 0.194, 0.106],
      [1.38, 0.081, 0.081],
    ],
    cloth,
    0.021,
  );
  post(0, 1.384, 0, 0.069, 0.158, skin, p, 1, 20);
  if (officer) {
    sew(
      p,
      [
        [0.853, 0.2, 0.17],
        [0.914, 0.185, 0.15],
      ],
      leather,
    );
    box(0, 0.886, 0.169, 0.071, 0.045, 0.012, gold, p);
  }
  box(0, 1.142, 0.14, 0.023, 0.43, 0.009, cloth, p);
  for (let i = 0; i < 5; i++)
    oval(
      0,
      0.959 + i * 0.085,
      0.149,
      0.007,
      0.007,
      0.005,
      officer ? gold : 0xfef1cc,
      p,
    );
  for (let s of [-1, 1]) {
    box(s * 0.065, 1.308, 0.119, 0.069, 0.117, 0.019, cloth, p).rotation.z =
      -s * 0.52;
    if (officer) {
      box(
        s * 0.113,
        1.167,
        0.129,
        0.104,
        0.115,
        0.014,
        0x9e7f51,
        p,
      ).rotation.y = 0.29 * s;
      box(s * 0.113, 1.208, 0.14, 0.114, 0.04, 0.015, cloth, p).rotation.y =
        0.29 * s;
      oval(s * 0.113, 1.205, 0.151, 0.008, 0.008, 0.004, gold, p);
      box(s * 0.17, 1.346, 0.011, 0.146, 0.02, 0.058, 0x6d5334, p).rotation.z =
        -s * 0.21;
      for (let j = 0; j < 2; j++)
        oval(
          s * (0.137 + j * 0.039),
          1.367 - j * 0.009,
          0.027,
          0.012,
          0.006,
          0.012,
          gold,
          p,
        );
    }
    let leg = group(s * 0.09, 0, s * 0.033, p);
    leg.rotation.z = s * 0.043;
    sew(
      leg,
      [
        [0.082, 0.078, 0.085],
        [0.135, 0.094, 0.096],
        [0.18, 0.08, 0.085],
        [0.363, 0.087, 0.105],
        [0.42, 0.08, 0.09, 0.014],
        [0.48, 0.093, 0.102],
        [0.74, 0.104, 0.12],
        [0.85, 0.098, 0.107],
      ],
      trousers,
      0.055,
    );
    oval(0.004 * s, 0.067, 0.043, 0.085, 0.065, 0.153, leather, leg);
    oval(0.004 * s, 0.028, 0.043, 0.087, 0.027, 0.156, 0x211814, leg);
    const shoulder = V(0.207 * s, 1.275, 0),
      elbow = V(0.263 * s, 1.017, 0.02);
    rod(shoulder, elbow, 0.084, cloth, p, 0.82, 18);
    oval(...shoulder, 0.08, 0.069, 0.081, cloth, p);
    post(
      0.26 * s,
      1.041,
      0.019,
      0.073,
      0.041,
      officer ? 0xa48351 : 0xf4ad49,
      p,
      1,
      20,
    );
    const arm = group(...elbow);
    arms.push(arm);
    const wrist = V(-0.033 * s, -0.226, 0.064);
    rod(V(), wrist, 0.053, skin, arm, 0.64, 16);
    oval(0, 0, 0, 0.052, 0.054, 0.052, skin, arm);
    oval(...wrist, 0.036, 0.064, 0.043, skin, arm);
    for (let j = 0; j < 4; j++)
      oval(
        -0.039 * s,
        -0.289,
        0.036 + 0.018 * j,
        0.012,
        0.042 - j * 0.002,
        0.011,
        skin,
        arm,
      );
    oval(-0.054 * s, -0.247, 0.103, 0.018, 0.037, 0.016, skin, arm).rotation.x =
      -0.51;
    if (s === -1) {
      post(-0.03 * s, -0.191, 0.055, 0.045, 0.029, leather, arm);
      oval(0.026, -0.189, 0.099, 0.025, 0.024, 0.007, gold, arm);
    }
  }
  if (officer)
    box(-0.107, 1.267, 0.128, 0.096, 0.029, 0.012, 0x282529, p).rotation.y =
      -0.3;
  batch(p);
  for (let arm of arms) {
    batch(arm);
    p.add(arm);
  }
  portrait(actor, p, officer ? "officer" : "boy", skin, 0x21191a, arms);
  shadow(0, 0.014, 0, 0.84, 0.63, actor);
  return actor;
}
