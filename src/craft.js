import * as T from "three";
import {
  V,
  scene,
  clock,
  M,
  canvas,
  mesh,
  mat,
  post,
  rod,
  group,
  box,
  oval,
  pick,
  rnd,
  label,
  glow,
} from "./art.js";
import { prop, shade } from "./landscape.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

let metal, edge, faded, shadeMat;
const profiles = {},
  coral = 0x972e1c,
  bone = 0xffedbc;
function turned(name, points, x, y, z, material, p, n = 16) {
  let geo = (profiles[name] ??= new T.LatheGeometry(
    points.map(([r, h]) => new T.Vector2(r, h)),
    n,
  ));
  return mesh(geo, material, x, y, z, p);
}
export function setupCraft() {
  metal = mat(0xbb7731, {
    metalness: 0.76,
    roughness: 0.36,
    envMap: M.sky,
    envMapIntensity: 0.89,
  });
  edge = mat(0xffd780, { roughness: 0.45, metalness: 0.38 });
  faded = M.lime.clone();
  faded.color.set(0xf6b365);
  shadeMat = new T.MeshBasicMaterial({
    color: 0x301407,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
    map: canvas(128, 128, (c) => {
      let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.39, "#ffffff98");
      g.addColorStop(1, "#ffffff00");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  });
}
const quad = new T.PlaneGeometry(1, 1);
export function shadow(x, y, z, w, d, p) {
  let a = mesh(quad, shadeMat, x, y, z, p);
  a.scale.set(w, d, 1);
  a.rotation.x = -Math.PI / 2;
  a.castShadow = false;
  return a;
}
export function finishWalls(m) {
  m.normalScale.set(0.25, 0.25);
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 point;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `
 vec4 pt=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 pt=instanceMatrix*pt;
 #endif
 point=(modelMatrix*pt).xyz;
 #include <project_vertex>`,
      );
    s.fragmentShader =
      "varying vec3 point;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        `
 vec3 patina=texture2D(map,vMapUv*.67).rgb;
 float wash=smoothstep(.12,1.64,point.y+.82*patina.g)*.52+.23;
 vec3 base=mix(vec3(.79,.715,.63),patina,.21+.65*(1.-wash));
 float stain=smoothstep(.0,1.32,point.y+patina.g*.49);
 diffuseColor.rgb*=base*(.56+.54*stain)*(1.-.27*smoothstep(2.3,3.5,point.y));`,
      );
  };
  return m;
}
const doorPanel = new RoundedBoxGeometry(0.64, 0.8, 0.068, 2, 0.029);
export function panelDoor(g, x, y, z) {
  for (let s of [-1, 1]) {
    box(x + s * 0.38, y, z, 0.72, 2.31, 0.05, 0x64361b, g);
    for (let h of [-0.55, 0.55]) {
      mesh(doorPanel, M.wood, x + s * 0.38, y + h, z + 0.041, g);
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          oval(
            x + s * 0.38 + i * 0.25,
            y + h + j * 0.33,
            z + 0.09,
            0.028,
            0.028,
            0.016,
            metal,
            g,
          );
    }
    for (let k of [-1, 0, 1])
      box(x + s * 0.38, y + k * 1.04, z + 0.057, 0.74, 0.056, 0.047, metal, g);
  }
  box(x, y, z + 0.061, 0.071, 2.33, 0.054, M.wood, g);
}
export function veranda(p, sign) {
  for (let x of [-3.8, -1.25, 1.25, 3.8]) {
    let z = 4.15;
    shadow(x, 0.229, z, 0.9, 0.9, p);
    turned(
      "base",
      [
        [0.22, 0],
        [0.22, 0.11],
        [0.18, 0.13],
        [0.16, 0.21],
        [0.12, 0.26],
        [0.115, 0.36],
        [0.14, 0.41],
        [0.11, 0.46],
      ],
      x,
      0.22,
      z,
      M.stone,
      p,
      8,
    );
    for (let s of [-1, 1])
      rod(V(x, 2.35, z), V(x + 0.48 * s, 2.81, z), 0.062, M.wood, p, 1.8);
    for (let y of [0.88, 0.94, 2.3, 2.37])
      post(x, y, z, 0.134, 0.035, metal, p);
  }
  for (let x of [-2.45, 2.45]) {
    for (let o of [-1, 1]) {
      box(x, 1.94 + o * 0.69, 3.27, 1.67, 0.1, 0.29, M.wood, p);
      box(x + o * 0.91, 1.94, 3.24, 0.37, 1.33, 0.08, M.wood, p);
      for (let i = 0; i < 8; i++)
        box(
          x + o * 0.91,
          1.42 + i * 0.146,
          3.31,
          0.325,
          0.111,
          0.061,
          0x426058,
          p,
        ).rotation.x = 0.18;
    }
  }
  for (let j = 0; j < 20; j++)
    box(
      j * 0.44 - 4.15,
      2.951,
      4.42,
      0.094,
      0.142,
      0.77,
      M.wood,
      p,
    ).rotation.x = 0.21;
  box(0, 2.81, 4.53, 8.95, 0.13, 0.13, M.wood, p);
  box(0, 5.01, 0, 9.14, 0.198, 0.26, 0x713c25, p);
  for (let j = 0; j < 10; j++)
    box(j * 0.87 - 3.92, 0.183, 4.795, 0.847, 0.085, 0.16, 0xb05d37, p);
  if (!sign) panelDoor(p, 0, 1.39, 3.105);
  if (sign || rnd() < 0.7) {
    const x = pick([-3.39, 3.39]);
    prop("planter_pot_clay", p, x, 0.23, 3.5, 0.47);
    shadow(x, 0.225, 3.5, 0.97, 0.67, p);
  }
}
export function interiors(home, school, obj) {
  // Ceiling rafters, burnt red dado and a plaster border on both back walls.
  for (let p of [school, home]) {
    for (let k = -3; k <= 3; k++) box(k, 3.32, 0, 0.12, 0.16, 6.24, M.wood, p);
    box(0, 0.51, -2.826, 7.6, 0.6, 0.06, coral, p);
    box(0, 0.85, -2.826, 7.6, 0.037, 0.067, bone, p);
    for (let s of [-1, 1]) {
      box(s * 3.69, 0.53, 0, 0.1, 0.61, 5.82, coral, p);
      box(s * 3.69, 0.88, 0, 0.1, 0.04, 5.82, bone, p);
    }
  }
  const sunbeam = new T.PointLight(0xffbb73, 6.8, 5.65, 1.7);
  sunbeam.position.set(-10.34, 2.84, 1.46);
  scene.add(sunbeam);
  box(0, 0.5, -2, 2.49, 0.16, 1.22, M.wood, home);
  for (let s of [-1, 1]) {
    box(s * 1.05, 0.37, -2, 0.166, 0.3, 1.2, M.wood, home);
    for (let j = 0; j < 3; j++)
      post(
        s * 0.858,
        1.02 + j * 0.25,
        -1.33,
        0.064,
        0.077,
        metal,
        home,
      ).rotation.x = Math.PI / 2;
    box(s * 2.74, 1.31, -2.49, 1.35, 2.16, 0.65, M.wood, home);
    for (let i = 0; i < 4; i++) {
      box(s * 2.74, 0.6 + i * 0.46, -2.13, 1.26, 0.38, 0.06, 0x794325, home);
      box(s * 2.74, 0.6 + i * 0.46, -2.07, 0.25, 0.032, 0.06, metal, home);
    }
    prop("brass_pot_01", home, s * 2.73, 2.39, -2.45, 0.47);
    shadow(s * 2.74, 0.228, -2, 2.5, 1.56, home);
    box(s * 1.7, 2.06, -2.765, 0.71, 0.9, 0.13, M.wood, home);
    const photo = obj.screen.material.map.clone();
    photo.offset.set(s > 0 ? 0.546 : 0.117, s > 0 ? 0.53 : 0.046);
    photo.repeat.set(0.245, 0.39);
    photo.needsUpdate = true;
    mesh(
      quad,
      mat(0xffe4bd, { map: photo }),
      s * 1.7,
      2.06,
      -2.68,
      home,
    ).scale.set(0.587, 0.79, 1);
  }
  // Cotton floor mat and a low lunch table.
  let cloth = canvas(256, 256, (c) => {
    c.fillStyle = "#b97143";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 256; j += 2) {
      c.fillStyle = j % 8 ? "#dc955a" : "#792916";
      c.fillRect(0, j, 256, 1);
    }
    for (let i of [5, 12, 15, 22, 232, 239, 242, 250]) {
      c.fillStyle = "#713520";
      c.fillRect(i, 0, 3, 256);
    }
  });
  mesh(quad, mat(0xffffff, { map: cloth }), 0, 0.229, 0.29, home).scale.set(
    2.74,
    2.53,
    1,
  );
  home.children.at(-1).rotation.x = -Math.PI / 2;
  for (let s of [-1, 1])
    for (let j of [-1, 1])
      post(2.38 + s * 0.55, 0.45, 1.45 + j * 0.96, 0.064, 0.45, M.wood, home);
  for (let j = 0; j < 7; j++)
    oval(
      2.2 + rnd() * 0.5,
      0.838,
      0.67 + rnd() * 0.25,
      0.09,
      0.06,
      0.085,
      j % 2 ? bone : 0xc27714,
      home,
    );
  shadow(2.38, 0.224, 1.45, 2.4, 3, home);
  // Slate, chalk shelf, exercise books, worn benches and a wall clock.
  for (let s of [-1, 1]) {
    box(0, 1.94 + s * 0.91, -2.773, 4.86, 0.12, 0.19, M.wood, school);
    box(s * 2.35, 1.94, -2.78, 0.11, 1.83, 0.16, M.wood, school);
    for (let j = 0; j < 5; j++) {
      box(
        s * 2.2,
        1.09 + j * 0.044,
        -0.51,
        0.49,
        0.043,
        0.31,
        pick([0x75472a, 0x23434b, 0x912d27, bone]),
        school,
      ).rotation.y = rnd() * 0.35;
    }
    box(s * 2.2, 0.59, 0.41, 1.64, 0.13, 0.43, M.wood, school);
    for (let i of [-1, 1])
      box(s * 2.2 + 0.6 * i, 0.4, 0.41, 0.12, 0.35, 0.36, M.wood, school);
  }
  for (let j = 0; j < 3; j++)
    box(-0.82 + j * 0.16, 1.123, -2.69, 0.109, 0.027, 0.026, bone, school);
  const dial = canvas(256, 256, (c) => {
    c.fillStyle = "#f8e8c2";
    c.fillRect(0, 0, 256, 256);
    c.translate(128, 128);
    c.fillStyle = "#241913";
    for (let j = 0; j < 60; j++) {
      c.fillRect(-2, -118, 4, j % 5 ? 7 : 17);
      c.rotate(Math.PI / 30);
    }
    c.rotate(1.78);
    c.fillRect(-3, -96, 6, 111);
    c.rotate(0.46);
    c.fillRect(-5, -63, 10, 78);
  });
  post(2.97, 2.37, -2.76, 0.41, 0.15, M.wood, school, 1, 40).rotation.x = 1.57;
  mesh(
    new T.CircleGeometry(0.355, 40),
    mat(0xffffff, { map: dial }),
    2.97,
    2.37,
    -2.671,
    school,
  );
}
export function shrine(p) {
  // Stepped gopuram with plaster niches, fluted pilasters and a barrel crest.
  let stucco = finishWalls(M.lime.clone()),
    inset = 0x582b23;
  stucco.color.set(0xffdba0);
  const arch = new T.TorusGeometry(0.23, 0.055, 6, 16, Math.PI);
  for (let i = 0; i < 7; i++) {
    let y = 4.59 + i * 0.97,
      w = 7 - i * 0.73,
      d = w * 0.64;
    box(0, y, 0, w, 1, d, stucco, p);
    for (let [off, pad, h, c] of [
      [-0.42, 0.49, 0.13, coral],
      [-0.31, 0.32, 0.062, edge],
      [0.31, 0.35, 0.081, stucco],
      [0.43, 0.62, 0.125, stucco],
      [0.52, 0.44, 0.06, 0x754433],
    ])
      box(0, y + off, 0, w + pad, h, d + pad, c, p);
    const count = 9 - 2 * Math.floor(i / 2);
    for (let j = 0; j < count; j++) {
      let x = ((j - (count - 1) / 2) * (w - 0.49)) / (count - 1),
        z = d / 2 + 0.012;
      box(x, y - 0.076, z, 0.43, 0.49, 0.052, inset, p);
      mesh(arch, edge, x, y + 0.05, z + 0.059, p);
      for (let s of [-1, 1])
        post(
          x + s * 0.235,
          y - 0.12,
          z + 0.061,
          0.054,
          0.38,
          stucco,
          p,
          0.77,
          8,
        );
      turned(
        "niche",
        [
          [0.13, 0],
          [0.146, 0.05],
          [0.088, 0.12],
          [0.093, 0.25],
          [0.062, 0.29],
          [0.076, 0.37],
          [0, 0.48],
        ],
        x,
        y - 0.31,
        z + 0.1,
        j % 2 ? metal : stucco,
        p,
        10,
      );
    }
    for (let sign of [-1, 1])
      for (let j = -2; j <= 2; j++)
        box(
          sign * (w / 2 + 0.052),
          y,
          j * d * 0.18,
          0.14,
          0.69,
          0.116,
          coral,
          p,
        );
  }
  post(0, 11.18, 0, 0.739, 3.41, stucco, p, 1, 24).rotation.z = 1.571;
  for (let j = -2; j <= 2; j++)
    turned(
      "kalasha",
      [
        [0.18, 0],
        [0.17, 0.08],
        [0.08, 0.13],
        [0.15, 0.2],
        [0.13, 0.31],
        [0.067, 0.36],
        [0, 0.61],
      ],
      j * 0.63,
      11.84,
      0,
      metal,
      p,
    );
  for (let x of [-3, -1.35, 1.35, 3])
    for (let z of [-2.5, 2.5]) {
      turned(
        "carving",
        [
          [0.31, 0],
          [0.34, 0.075],
          [0.28, 0.16],
          [0.32, 0.22],
          [0.285, 0.26],
          [0.296, 1.29],
          [0.37, 1.44],
          [0.29, 1.49],
          [0.36, 1.58],
          [0.42, 1.64],
        ],
        x,
        1.41,
        z,
        M.stone,
        p,
        12,
      );
      for (let s of [-1, 1])
        rod(V(x, 3.22, z), V(x + s * 0.71, 3.9, z), 0.105, M.stone, p, 1.6);
    }
  turned(
    "bell",
    [
      [0.43, 0],
      [0.44, 0.059],
      [0.34, 0.117],
      [0.28, 0.26],
      [0.26, 0.42],
      [0.16, 0.54],
      [0.069, 0.58],
      [0.06, 0.68],
    ],
    0,
    2.46,
    2.37,
    metal,
    p,
    32,
  );
  for (let s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      let x = s * (4.66 + j * 0.71);
      box(x, 0.626, -1, 0.71, 1.25, 0.59, j % 2 ? stucco : coral, p);
      box(x, 1.29, -1, 0.71, 0.11, 0.7, M.stone, p);
    }
  }
}
export function wellDetails(p) {
  for (let i = 0; i < 27; i++) {
    let a = (i * 2 * Math.PI) / 27;
    box(
      11 + 1.28 * Math.cos(a),
      1.04,
      5 + 1.28 * Math.sin(a),
      0.534,
      0.153,
      0.294,
      M.stone,
      p,
    ).rotation.y = -a;
  }
  const wheel = new T.TorusGeometry(0.232, 0.047, 8, 28);
  for (let j of [-1, 1]) mesh(wheel, metal, 11, 2.86, 5 + j * 0.054, p);
  post(11, 2.86, 5, 0.081, 0.34, M.wood, p).rotation.x = Math.PI / 2;
  post(11.23, 2.14, 5, 0.022, 1.47, 0xab824f, p);
  mesh(
    new T.TorusGeometry(0.228, 0.019, 7, 24, Math.PI),
    metal,
    11,
    1.49,
    5,
    p,
  );
  turned(
    "bucket",
    [
      [0.199, 0],
      [0.214, 0.021],
      [0.23, 0.354],
      [0.251, 0.38],
      [0.243, 0.407],
      [0.217, 0.391],
      [0.19, 0.047],
    ],
    11,
    1.12,
    5,
    M.wood,
    p,
    22,
  );
  for (let y of [1.18, 1.44])
    post(11, y, 5, y > 1.3 ? 0.238 : 0.22, 0.024, metal, p, 1, 24);
  prop("brass_pot_01", p, 12.58, 0.01, 5.81, 0.51);
  shade(12.58, 5.81, 0.72, 0.72);
}
