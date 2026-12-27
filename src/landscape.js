import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  V,
  scene,
  cam,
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
  batch,
} from "./art.js";

const models = {},
  wet = { value: 0 };
export async function resources(progress) {
  const loader = new GLTFLoader(),
    tex = new T.TextureLoader();
  let completed = 0;
  await Promise.all([
    ...["potted_plant_01", "planter_pot_clay", "brass_pot_01", "bananas"].map(
      async (id) => {
        let { scene: root } = await loader.loadAsync("./" + id + ".glb");
        let bounds = new T.Box3().setFromObject(root),
          center = bounds.getCenter(V());
        const holder = new T.Group();
        holder.add(root);
        root.position.sub(V(center.x, bounds.min.y, center.z));
        holder.scale.setScalar(1 / bounds.getSize(V()).y);
        root.traverse((a) => {
          if (a.isMesh) {
            a.castShadow = a.receiveShadow = true;
          }
        });
        models[id] = holder;
        progress(++completed, 16);
      },
    ),
    ...[
      "palm_bark",
      "bark_brown_01",
      "sandy_gravel",
      "worn_cracked_plaster",
    ].map(async (id, i) => {
      let [map, normalMap, roughnessMap] = await Promise.all(
        ["Diffuse", "nor_gl", "Rough"].map(async (name) => {
          let t = await tex.loadAsync("./" + id + "_" + name + ".webp");
          t.wrapS = t.wrapT = T.RepeatWrapping;
          t.anisotropy = 4;
          progress(++completed, 16);
          return t;
        }),
      );
      map.colorSpace = T.SRGBColorSpace;
      M[["palm", "bark", "soil", "lime"][i]] = mat(0xffffff, {
        map,
        normalMap,
        roughnessMap,
      });
    }),
  ]);
}
export function prop(id, p, x, y, z, height, turn = 0) {
  const a = models[id].clone();
  a.scale.multiplyScalar(height);
  a.position.set(x, y, z);
  a.rotation.y = turn;
  p.add(a);
  return a;
}
const shades = [];
export function shade(x, z, w, d, strength = 0.63) {
  shades.push([x, z, w, d, strength]);
}
export function ground(p, lights) {
  const occlusion = canvas(2048, 2048, (c) => {
    c.fillStyle = "white";
    c.fillRect(0, 0, 2048, 2048);
    c.translate(1024, 1024);
    c.scale(20, -20);
    for (let [x, z, w, d, o] of [
      ...shades,
      ...lights.map(([x, y, z]) => [x, z, 0.48, 0.48, 0.78]),
      [0, 0, 2, 2, 0.85],
      [0, -15, 7, 6, 0.86],
      [11, 5, 2.5, 2.5, 0.8],
      [13, -8, 8, 7, 0.68],
      [0, -31, 4, 4, 0.75],
      [8, -20, 1, 1, 0.81],
      [-7, -20, 1, 1, 0.73],
    ]) {
      c.save();
      c.translate(x, z);
      c.scale(w, d);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "rgba(25,12,5," + o + ")");
      g.addColorStop(0.38, "rgba(45,20,8," + o * 0.67 + ")");
      g.addColorStop(1, "rgba(35,20,15,0)");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
  });
  occlusion.wrapS = occlusion.wrapT = T.ClampToEdgeWrapping;
  const m = M.soil.clone();
  m.color.set(0xe3be99);
  m.normalScale.set(1.1, 1.1);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      track: { value: M.earth.map },
      verge: { value: M.grass.map },
      aoField: { value: occlusion },
      wet,
    });
    s.vertexShader =
      "varying vec3 terrain;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "terrain=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>",
      );
    s.fragmentShader =
      "varying vec3 terrain;uniform sampler2D track,verge,aoField;uniform float wet;\n" +
      s.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
 vec2 p=terrain.xz;
 vec3 grit=texture2D(map,vMapUv).rgb;
 vec3 soil=texture2D(track,p*.129+grit.r*.012).rgb;
 float noise=texture2D(map,p*.048).r;
 float road=abs(p.x)+noise*1.7+soil.g-.5;
 float edge=smoothstep(3.6,5.6,road)*smoothstep(14.,19.,p.y);
 float bank=smoothstep(19.8,21.,abs(p.y)+noise)*smoothstep(2.,5.,abs(p.x));
 float grass=max(max(edge,bank),smoothstep(13.,19.,road));
 float rut=abs(abs(p.x+.23*sin(p.y*.4))-1.05);
 vec3 dirt=mix(grit,soil,.23+noise*.35)*(1.-.25*(1.-smoothstep(.06,.25,rut))*smoothstep(7.,16.,p.y));
 diffuseColor.rgb*=mix(dirt,texture2D(verge,p*.21).rgb*vec3(.78,1.35,.66),grass)*(1.12+noise*.62);
 float puddle=smoothstep(.39,.63,noise+.32*grit.g)*wet;
 diffuseColor.rgb*=texture2D(aoField,p/102.4+.5).rgb*(1.-wet*.25-puddle*.29);
 `,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.12,puddle);",
        );
  };
  for (let [center, depth] of [
    [29, 100],
    [-57, 60],
  ]) {
    const geo = new T.PlaneGeometry(152, depth, 154, Math.round(depth * 0.96));
    geo.rotateX(-Math.PI / 2);
    const a = geo.attributes.position,
      b = geo.attributes.uv;
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i),
        z = a.getZ(i) + center;
      let edge =
        T.MathUtils.smoothstep(Math.abs(x), 4, 10) *
        T.MathUtils.smoothstep(z, 15, 19);
      a.setY(
        i,
        -0.013 +
          Math.sin(x * 2.5 + z) * 0.007 +
          0.008 * Math.sin(x * 1.9 - z * 2.7) +
          edge *
            (0.11 * Math.sin(z * 0.66) * Math.cos(x * 0.4) +
              0.038 * Math.sin(x * 3 + z * 4)),
      );
      b.setXY(i, x * 0.33, -z * 0.33);
    }
    geo.computeVertexNormals();
    let floor = mesh(geo, m, 0, 0, center, p);
    floor.castShadow = false;
  }
}
export function weatherGround(storm) {
  wet.value = storm ? 1 : 0;
}

// Draw a pinnate leaf with individual tapering leaflets, then bend the textured surface.
export function crown() {
  let map = canvas(1024, 384, (c, w, h) => {
    c.translate(0, h / 2);
    for (let side of [-1, 1]) {
      for (let i = 0; i < 94; i++) {
        let t = i / 96,
          x = t * w,
          l = (92 + rnd() * 88) * Math.pow(Math.sin(t * Math.PI), 0.55),
          sweep = (1 - t) * 0.17 + 0.4 * t;
        c.fillStyle = pick([
          "#879934",
          "#799343",
          "#485e24",
          "#697d25",
          "#b09b48",
        ]);
        c.beginPath();
        c.moveTo(x, 0);
        c.quadraticCurveTo(
          x + 18,
          side * l * 0.45,
          x + l * sweep + 17,
          side * l,
        );
        c.quadraticCurveTo(x + 5, side * l * 0.43, x - 8 - rnd() * 8, 0);
        c.fill();
      }
    }
    c.fillStyle = "#a38e43";
    c.beginPath();
    c.moveTo(0, -7);
    c.lineTo(w, 0);
    c.lineTo(0, 7);
    c.fill();
  });
  let geo = new T.PlaneGeometry(1, 1, 9, 2),
    a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let u = a.getX(i) + 0.5,
      z = a.getY(i);
    a.setXYZ(i, 4.5 * u, 4.6 * u - 5.95 * u * u - 0.54 * Math.abs(z), z * 1.63);
  }
  geo.computeVertexNormals();
  return [
    geo,
    [0xffffff, 0xc3d694, 0x9fba73, 0xefd894].map((color) =>
      foliage(map, color),
    ),
  ];
}
function foliage(map, color) {
  const m = new T.MeshLambertMaterial({
    color,
    map,
    alphaTest: 0.35,
    side: T.DoubleSide,
    emissive: 0x1a2109,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.breeze = clock;
    s.vertexShader =
      "uniform float breeze;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 offset=instanceMatrix[3].xyz;
 transformed.x+=.063*sin(breeze*1.6+offset.x+offset.z+position.y)*uv.y;
 transformed.y+=sin(breeze*1.4+offset.x*.7+position.x)*position.x*.026;
 #endif`,
      );
  };
  return m;
}
const plane = new T.PlaneGeometry(1, 1);
let clusters;
export function leaves(root) {
  if (!clusters) {
    const map = canvas(1024, 1024, (c) => {
      for (let i = 0; i < 99; i++) {
        const theta = rnd() * Math.PI * 2,
          r = Math.sqrt(rnd()) * 392,
          x = 512 + Math.cos(theta) * r,
          y = 512 + Math.sin(theta) * r * 0.82;
        let col = pick([
          "#314526",
          "#626e28",
          "#79832f",
          "#a8a84f",
          "#354022",
          "#53652b",
        ]);
        for (let j = 0; j < 36; j++) {
          const a = rnd() * 6.28,
            h = rnd() * 99,
            X = x + Math.cos(a) * h,
            Y = y + Math.sin(a) * h;
          c.fillStyle = j % 4 ? col : "#88923f";
          c.beginPath();
          c.ellipse(X, Y, 5 + rnd() * 9, 11 + rnd() * 14, a + 1.05, 0, 7);
          c.fill();
        }
      }
    });
    clusters = [
      foliage(map, 0xffefbc),
      foliage(map, 0x9eb579),
      foliage(map, 0xe5ffaa),
    ];
  }
  return clusters;
}
export function thicket(p, x, y, z, r, amount) {
  for (let j = 0; j < amount; j++) {
    let a = mesh(
      plane,
      pick(leaves()),
      x + (rnd() - 0.5) * r,
      y + (rnd() - 0.5) * r * 0.73,
      z + (rnd() - 0.5) * r,
      p,
    );
    a.scale.set(r * (0.87 + rnd() * 0.63), r * (0.98 + rnd() * 0.44), 1);
    a.rotation.set((rnd() - 0.5) * 1.6, j * 2.4, (rnd() - 0.5) * 0.46);
  }
}
function rice() {
  return canvas(512, 512, (c, w, h) => {
    for (let i = 0; i < 152; i++) {
      const x = 60 + rnd() * 385,
        y = 50 + rnd() * 365,
        d = (rnd() - 0.5) * 175;
      let g = c.createLinearGradient(0, y, 0, h);
      g.addColorStop(0, pick(["#e7cc68", "#cfd362", "#afba41", "#8c9f38"]));
      g.addColorStop(1, "#38401a");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 7, h);
      c.quadraticCurveTo(x, h * 0.53 + y * 0.37, x + d, y);
      c.quadraticCurveTo(x + 14, h * 0.53 + y * 0.37, x + 6, h);
      c.fill();
      if (i % 7 === 0) {
        c.strokeStyle = "#969539";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, h);
        c.quadraticCurveTo(x, 3, x + d, 73);
        c.stroke();
        for (let j = 0; j < 19; j++) {
          c.fillStyle = j % 2 ? "#c9a349" : "#f3d576";
          c.beginPath();
          c.ellipse(
            x + d + j * d * 0.021 + rnd() * 12,
            70 + j * 3,
            2.7,
            6,
            -0.38,
            0,
            7,
          );
          c.fill();
        }
      }
    }
  });
}
export function landscape(land) {
  let greens = rice(),
    stalk = [
      foliage(greens, 0xffe598),
      foliage(greens, 0xf2efb6),
      foliage(greens, 0xbdd283),
    ];
  for (let side of [-1, 1]) {
    for (let i = 0; i < 2160; i++) {
      let x = side * (4.65 + rnd() * 28),
        z = 17.7 + rnd() * 30;
      if (
        (Math.abs(x - 12) < 2.55 && Math.abs(z - 23) < 2.5) ||
        (Math.abs(x) > 17 && z < 26)
      )
        continue;
      const h = 0.91 + rnd() * 0.45 + 0.1 * Math.sin(x);
      const a = mesh(plane, pick(stalk), x, h * 0.36, z, land);
      a.scale.set(1.24, h, 1);
      a.rotation.y = i * 2.4;
      a.castShadow = false;
    }
    for (let i = 0; i < 145; i++) {
      let x = side * (2.5 + rnd() * 26),
        z = side > 0 ? -20.92 : -27.12;
      let a = mesh(plane, stalk[2], x, 0.16, z + rnd() * 0.38, land);
      a.scale.set(1.1, 0.58 + rnd() * 0.5, 1);
      a.rotation.y = rnd() * 3;
    }
    for (let i = 0; i < 40; i++)
      thicket(
        land,
        side * (29 + rnd() * 10),
        2,
        i * 2.45 - 42,
        2 + rnd() * 4,
        5,
      );
    for (let i = 0; i < 30; i++)
      thicket(land, i * 3.2 - 46, 1.7, side > 0 ? 50 : -38, 2 + rnd() * 4, 5);
  }
  // Low irregular ridges beyond the paddy.
  const ridge = new T.CylinderGeometry(69, 69, 1, 150, 1, true),
    a = ridge.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i),
      z = a.getZ(i);
    a.setY(
      i,
      a.getY(i) > 0
        ? 6 +
            3.8 * Math.sin(x * 0.12 + z * 0.09) +
            1.9 * Math.sin(z * 0.53) +
            rnd()
        : -2,
    );
  }
  ridge.computeVertexNormals();
  let hills = mesh(ridge, mat(0x546158, { side: T.DoubleSide }), 0, 0, 0, land);
  hills.castShadow = false;
}
