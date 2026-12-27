import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
export const V = (...a) => new T.Vector3(...a);
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(66, 1, 0.045, 240);
export const renderer = new T.WebGLRenderer({
  // Multisampling is controlled by the optional scene render target.
  antialias: false,
  powerPreference: "high-performance",
});
document.querySelector("#view").append(renderer.domElement);
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
let seed = 417;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pick = (a) => a[Math.floor(rnd() * a.length)];
export const mat = (color, options) =>
  new T.MeshStandardMaterial({ color, ...options });
export const glow = (c) => new T.MeshBasicMaterial({ color: c });
export const M = {},
  clock = { value: 0 };
export function canvas(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export async function load(progress) {
  const l = new T.TextureLoader();
  let n = 0;
  async function get(path, linear = false) {
    let t = await l.loadAsync("./" + path + ".jpg");
    if (!linear) t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    progress(++n, 13);
    return t;
  }
  const names = [
    "dry_ground_01",
    "plastered_wall_02",
    "weathered_planks",
    "roof_tiles_14",
    "stone_wall_02",
    "grass_path_2",
  ];
  await Promise.all(
    names.map(async (name, i) => {
      const [map, normalMap] = await Promise.all([
        get(name + "_diff"),
        get(name + "_nor_gl", true),
      ]);
      M[["earth", "wall", "wood", "tile", "stone", "grass"][i]] = mat(
        0xffffff,
        { map, normalMap, normalScale: new T.Vector2(0.65, 0.65) },
      );
    }),
  );
  M.sky = await get("sky");
  M.stills = await l.loadAsync("./memories.png");
  M.stills.colorSpace = T.SRGBColorSpace;
  progress(++n, 14);
  M.wood.color.set(0xe4b087);
  M.tile.color.set(0xd36538);
}
const geos = {},
  colors = new Map();
export function group(x = 0, y = 0, z = 0, p = scene) {
  let g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
export function mesh(g, m, x, y, z, p = scene) {
  if (!m.isMaterial) {
    if (!colors.has(m)) colors.set(m, mat(m));
    m = colors.get(m);
  }
  const a = new T.Mesh(g, m);
  a.position.set(x, y, z);
  p.add(a);
  a.castShadow = a.receiveShadow = true;
  return a;
}
export function box(x, y, z, w, h, d, m, p) {
  let key = m.map ? [w, h, d].join("/") : "unit";
  if (!geos[key]) {
    let g = (geos[key] = new T.BoxGeometry());
    if (m.map) {
      let uv = g.attributes.uv;
      for (let i = 0; i < 24; i++) {
        uv.setXY(
          i,
          (uv.getX(i) * (i < 8 ? d : w)) / 2.4,
          (uv.getY(i) * (i >= 8 && i < 16 ? d : h)) / 2.4,
        );
      }
    }
  }
  let a = mesh(geos[key], m, x, y, z, p);
  a.scale.set(w, h, d);
  return a;
}
export function oval(x, y, z, w, h, d, m, p) {
  const a = mesh((geos.ball ??= new T.SphereGeometry(1, 10, 7)), m, x, y, z, p);
  a.scale.set(w, h, d);
  return a;
}
export function post(x, y, z, r, h, m, p, t = 1, n = 12) {
  let a = mesh(
    (geos["p" + t + "/" + n] ??= new T.CylinderGeometry(t, 1, 1, n)),
    m,
    x,
    y,
    z,
    p,
  );
  a.scale.set(r, h, r);
  return a;
}
export function rod(a, b, r, m, p, t = 1, n = 8) {
  const mid = a.clone().lerp(b, 0.5),
    v = b.clone().sub(a),
    obj = post(...mid, r, v.length(), m, p, t, n);
  obj.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
  return obj;
}
export function label(s, x, y, z, w, h, bg = "#33251c", fg = "#ffe6a0", p) {
  let map = canvas(768, Math.max(64, (768 * h) / w), (c, W, H) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    // Pigment abrasion on hand-painted boards.
    for (let j = 0; j < 2200; j++) {
      c.fillStyle = j % 2 ? "#00000012" : "#ffe9a413";
      c.fillRect((j * 47.24) % W, (j * j * 5.37) % H, (j % 13) + 1, 1.2);
    }
    c.strokeStyle = fg;
    c.lineWidth = 4;
    c.strokeRect(10, 10, W - 20, H - 20);
    c.textAlign = "center";
    c.fillStyle = fg;
    let lines = s.split("|");
    c.font =
      "bold " +
      Math.min(110, H / (lines.length * 1.6)) +
      'px "Noto Serif Telugu",Georgia';
    lines.forEach((str, i) =>
      c.fillText(str, W / 2, (H * (i + 0.62)) / lines.length, W - 60),
    );
  });
  return mesh(
    new T.PlaneGeometry(w, h),
    mat("white", { map, side: T.DoubleSide }),
    x,
    y,
    z,
    p,
  );
}
// Bake scale-dependent UVs and colour into static architecture, then share the PBR shader.
export function combineMasonry(root) {
  root.updateMatrixWorld(true);
  const piles = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry.attributes.uv || !o.geometry.attributes.normal)
      return;
    const m = o.material;
    if (
      ![M.lime.map, M.wall.map, M.wood.map, M.stone.map, M.tile.map].includes(
        m.map,
      )
    )
      return;
    if (
      !o.geometry.isBufferGeometry ||
      (o.geometry.type !== "BoxGeometry" &&
        o.geometry.attributes.position.count !== 3)
    )
      return;
    const key = m.map.uuid + m.onBeforeCompile.toString();
    if (!piles.has(key)) piles.set(key, []);
    piles.get(key).push(o);
  });
  for (const list of piles.values()) {
    const template = list[0].material,
      material = template.clone();
    material.color.set(0xffffff);
    material.vertexColors = true;
    material.onBeforeCompile = template.onBeforeCompile;
    const parts = list.map((o) => {
      let g = o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      if (!g.index) g.setIndex([0, 1, 2]);
      const rgb = new T.BufferAttribute(
        new Float32Array(g.attributes.position.count * 3),
        3,
      );
      for (let j = 0; j < rgb.count; j++) rgb.setXYZ(j, ...o.material.color);
      g.setAttribute("color", rgb);
      o.removeFromParent();
      return g;
    });
    mesh(mergeGeometries(parts), material, 0, 0, 0, root);
    parts.forEach((a) => a.dispose());
  }
}
export function batch(root) {
  root.updateWorldMatrix(true, true);
  let batches = new Map(),
    inv = root.matrixWorld.clone().invert();
  root.traverse((a) => {
    if (a.isMesh) {
      // Single geometry and shader can share a draw with per-instance tints.
      const simple = colors.get(a.material.color?.getHex()) === a.material;
      let k = a.geometry.uuid + (simple ? "solid" : a.material.uuid);
      if (!batches.has(k)) batches.set(k, []);
      batches.get(k).push(a);
    }
  });
  for (let list of batches.values()) {
    if (list.length < 2) continue;
    let first = list[0],
      inst = new T.InstancedMesh(first.geometry, first.material, list.length);
    const tinted =
      colors.get(first.material.color?.getHex()) === first.material;
    if (tinted) inst.material = mat(0xffffff);
    inst.castShadow = first.castShadow;
    inst.receiveShadow = first.receiveShadow;
    list.forEach((o, i) => {
      if (tinted) inst.setColorAt(i, o.material.color);
      inst.setMatrixAt(i, o.matrixWorld.clone().premultiply(inv));
      o.removeFromParent();
    });
    addDetailVariant(inst);
    root.add(inst);
  }
}
export function wind(m, amount) {
  m.onBeforeCompile = (s) => {
    s.uniforms.time = clock;
    s.vertexShader =
      "uniform float time;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n transformed.y+=sin(time*2.+position.x*1.8+position.z)*position.x*" +
          amount.toFixed(3) +
          ";",
      );
  };
  m.customProgramCacheKey = () => String(amount);
  return m;
}
export function ribbon(points, widths) {
  let pos = [],
    ind = [];
  points.forEach(([x, y, z], i) => {
    let w = widths[i];
    pos.push(x, y, z - w, x, y + 0.13 * w, z, x, y, z + w);
    let k = i * 3;
    if (i)
      for (let j = k; j < k + 2; j++)
        ind.push(j - 3, j, j + 1, j + 1, j - 2, j - 3);
  });
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ind);
  g.computeVertexNormals();
  return g;
}
export function halo(color, size, p, x, y, z) {
  let map = (geos.halo ??= canvas(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.18, "#ffffff65");
    g.addColorStop(0.5, "#ffffff22");
    g.addColorStop(1, "#fff0");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }));
  let a = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  a.position.set(x, y, z);
  a.scale.setScalar(size);
  p.add(a);
  return a;
}

// Swap only shared scenery primitives. Collision, instances, faces and
// interactive props keep their original transforms on every preset.
const detailVariants = new Map();
export function sceneryDetail(low) {
  for (const [draw, detail] of detailVariants)
    draw.geometry = low ? detail.coarse : detail.full;
}
function addDetailVariant(draw) {
  const full = draw.geometry,
    p = full.parameters;
  if (draw.count < 42 || !p) return;
  let coarse;
  if (
    full.type === "CylinderGeometry" &&
    p.radialSegments >= 8 &&
    p.heightSegments === 1
  ) {
    coarse = new T.CylinderGeometry(
      p.radiusTop,
      p.radiusBottom,
      p.height,
      5,
      1,
      p.openEnded,
      p.thetaStart,
      p.thetaLength,
    );
  } else if (full.type === "SphereGeometry" && p.widthSegments === 10) {
    coarse = new T.SphereGeometry(p.radius, 7, 5);
  }
  if (coarse) detailVariants.set(draw, { full, coarse });
}
