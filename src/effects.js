import * as T from "three";
import {
  V,
  group,
  post,
  box,
  oval,
  mesh,
  glow,
  halo,
  cam,
  scene,
  mat,
  rnd,
  label,
} from "./art.js";
import { obj } from "./world.js";
import * as world from "./atmosphere.js";
import { tone, bark } from "./sound.js";

const sparks = group(),
  petals = [],
  lampRows = [group(), group()],
  lookRay = new T.Raycaster(),
  middle = new T.Vector2();
let start = 0,
  prev = -1,
  lastThunder = 0,
  nextBark = 0,
  water,
  olderDog;
export function initEffects() {
  for (let j = 0; j < 7; j++) {
    let petal = group(0, 0.046, 5);
    petal.rotation.y = (j * Math.PI * 2) / 7;
    oval(
      0,
      0,
      1.22,
      0.27,
      0.012,
      0.79,
      glow(j % 2 ? 0xffcb55 : 0xffedc2),
      petal,
    );
    petals.push(petal);
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 10; j++) {
      const x = (i * 2 - 1) * (3 + j * 0.2),
        z = -10 + j * 0.94;
      halo(0xffcb65, 2.1, lampRows[i], x, 0.39, z);
    }
  const dots = new Float32Array(330 * 3);
  for (let i = 0; i < dots.length; i += 3)
    dots.set([rnd() * 2 - 1, rnd() * 2, rnd() * 2 - 1], i);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(dots, 3));
  sparks.add(
    new T.Points(
      geo,
      new T.PointsMaterial({
        size: 0.032,
        color: 0xffce59,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
  );
  water = new T.FogExp2(0x174755, 0.54);
  olderDog = mat(0xada49a);
  obj.oldCoat = [];
  world.dog.traverse((o) => {
    if (o.isMesh && o.material.color.getHex() === 0xb86228)
      obj.oldCoat.push([o, o.material]);
  });
}
export function updateEffects(t, s, mode, line, opt, menu) {
  const n = s.n,
    cut = mode === "movie";
  if (prev !== n) {
    prev = n;
    start = t;
  }
  let elapsed = t - start;
  if (n === 24 && !cut) start = t;
  let burst = (n === 24 && cut && line === 3) || (n === 25 && elapsed < 2);
  let fire = obj.fire.visible;
  sparks.visible = burst || fire || n === 35;
  sparks.position.set(
    ...(burst ? [0.5, 0.2, -27.8] : n === 35 ? [12, 0, -6] : [0, 1, 0]),
  );
  const embers = sparks.children[0].geometry.attributes.position;
  if (sparks.visible) {
    for (let j = 0; j < embers.count; j++) {
      let h = (t * (0.41 + (j % 11) * 0.034) + j * 0.481) % 2.86;
      embers.setXYZ(
        j,
        Math.cos(j * 7.68 + h) * (0.12 + (j % 9) * 0.083),
        h - 0.65,
        Math.sin(j * 2.43 + h * 0.3) * (0.17 + (j % 6) * 0.12),
      );
    }
    embers.needsUpdate = true;
    sparks.children[0].material.color.set(n === 12 ? 0x56caff : 0xffac4d);
  }
  sparks.rotation.y = t * 0.37;
  sparks.scale.setScalar(burst ? Math.min(2, 0.41 + elapsed * 0.35) : 1);
  sparks.position.y += Math.sin(t * 1.7) * 0.18;
  obj.oldCoat.forEach(([o, m]) => {
    o.material = n === 24 && cut ? olderDog : m;
  });
  if (burst) world.dog.visible = false;
  if (n === 25 && t > nextBark && mode === "walk") {
    bark();
    nextBark = t + 11;
  }
  if (n >= 20 && n <= 27 && !menu) {
    if (t - lastThunder > 13) {
      lastThunder = t;
      tone(52, 1.93, 0.128, 23);
    }
    if (!opt.flash)
      world.hemi.intensity += Math.exp(-Math.max(0, t - lastThunder) * 5) * 1.9;
  }
  if (n === 19 && cut && line === 1) {
    if (scene.fog !== water) obj.normalFog = scene.fog;
    scene.fog = water;
    water.color.set(0x174755);
    water.density = 0.54;
    document.querySelector("#shade").style.background =
      "radial-gradient(ellipse,#0c718c6b,#031827f7)";
  } else if (scene.fog === water) {
    scene.fog = obj.normalFog;
    document.querySelector("#shade").style.background = "";
  }
  petals.forEach((a, i) => (a.visible = !menu && n >= 14 && i < s.draw));
  lampRows.forEach(
    (row, i) => (row.visible = n > 32 || (n === 32 && s.lamps > i)),
  );
  if (n === 34 && cut) {
    world.echoes.forEach((g, i) => {
      g.visible = true;
      g.position.set(
        12 + (i ? 1 : -1) * Math.max(0, 2 - elapsed * 0.31),
        0,
        -6,
      );
      g.scale.setScalar(Math.max(0.72, 1 - elapsed * 0.05));
    });
  } else world.echoes.forEach((g) => g.scale.setScalar(1));
  if (n === 35 && s.end === 3 && cut) {
    world.hero.visible = true;
    world.hero.position.set(0, 12 + line * 4, -3);
    world.hero.scale.setScalar(3);
  }
}
export function inspect() {
  lookRay.setFromCamera(middle, cam);
  lookRay.far = 8;
  const objects = [
    [obj.sign[0], "Velugupalli · 1,247"],
    [obj.sign[1], "Velugupalli · 1,248"],
    [obj.watch, "The second hand is still."],
    [obj.door, "The key fits this door."],
    [obj.case, "A water-stained police file."],
    [obj.screen, "A frame of our last lunch."],
    [obj.red, "A white seam runs across the red paper."],
    [world.dog, "Bujji tilts his head."],
    [obj.lever, "A weight holds the sluice shut."],
    [obj.wheel, "The diversion wheel springs back when released."],
    [obj.collar, "The buckle is warm."],
  ];
  const hits = objects
    .filter(([a]) => a.visible)
    .map(([a, text]) => [lookRay.intersectObject(a, true)[0]?.distance, text])
    .filter(([d]) => d !== undefined);
  return hits.sort((a, b) => a[0] - b[0])[0]?.[1];
}
