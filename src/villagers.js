import * as T from "three";
import { V, group, oval, rod, post, mat, batch } from "./art.js";
import { shadow as contact } from "./craft.js";

// The same joints drive the optical echoes, approaching silhouette and festival extras.
export function person(color, skin = 0x914d30, variant = 0) {
  const p = group(),
    body = group(0, 0.87, 0, p),
    head = group(0, 0.65, 0, body);
  const ghost = color.isMaterial,
    hair = ghost ? color : 0x211718;
  const sari = !ghost && variant % 3 === 1;
  const hem = ghost ? color : variant % 4 === 0 ? 0xe9d5ac : 0x392e3c;
  const arms = [],
    legs = [];
  post(0, 0.48, 0, 0.074, 0.19, skin, body);
  oval(0, 0.036, 0, 0.118, 0.156, 0.127, skin, head);
  oval(0, 0.121, -0.03, 0.133, 0.101, 0.135, hair, head);
  oval(0, 0.058, -0.075, 0.125, 0.131, 0.093, hair, head);
  if (!ghost) {
    oval(0, 0.004, 0.124, 0.016, 0.029, 0.019, skin, head);
    oval(0, -0.038, 0.113, 0.031, 0.005, 0.006, 0x6d2f21, head);
    for (let side of [-1, 1]) {
      oval(side * 0.111, 0.014, 0, 0.02, 0.033, 0.021, skin, head);
      oval(side * 0.045, 0.039, 0.117, 0.015, 0.008, 0.006, 0x211813, head);
      oval(
        side * 0.045,
        0.061,
        0.114,
        0.025,
        0.004,
        0.005,
        hair,
        head,
      ).rotation.z = -side * 0.12;
      if (sari)
        oval(side * 0.116, -0.021, 0.006, 0.01, 0.018, 0.012, 0xd59930, head);
    }
    if (sari) {
      oval(0, 0.064, -0.153, 0.077, 0.072, 0.08, hair, head);
      oval(0, 0.078, 0.125, 0.007, 0.007, 0.006, 0x981914, head);
    } else if (variant % 2)
      oval(0, -0.023, 0.119, 0.039, 0.009, 0.007, hair, head);
  }
  const chest = post(0, 0.218, 0, 0.174, 0.47, color, body, 1.18);
  chest.scale.z = 0.119;
  oval(0, 0.439, 0, 0.241, 0.07, 0.142, color, body);
  if (sari) {
    post(0, -0.408, 0, 0.291, 0.906, color, body, 0.61).scale.z = 0.23;
    post(0, -0.82, 0, 0.293, 0.044, 0xe8ad49, body, 1).scale.z = 0.23;
    rod(V(-0.173, 0.476, 0.076), V(0.153, 0.126, 0.119), 0.064, 0xf1ae4e, body);
  } else {
    post(0, -0.023, 0, 0.19, 0.115, color, body).scale.z = 0.13;
    if (!ghost)
      for (let i = 1; i < 5; i++)
        oval(0, 0.092 * i, 0.142, 0.008, 0.008, 0.006, 0xead7af, body);
  }
  for (let side of [-1, 1]) {
    const arm = group(side * 0.205, 0.418, 0, body),
      elbow = group(side * 0.044, -0.281, 0, arm);
    arms.push({ arm, elbow });
    oval(0, 0, 0, 0.073, 0.065, 0.07, color, arm);
    rod(V(), V(side * 0.044, -0.278, 0), 0.069, color, arm, 0.83);
    rod(V(), V(-side * 0.022, -0.244, 0.03), 0.053, skin, elbow, 0.66);
    oval(-side * 0.022, -0.266, 0.03, 0.041, 0.069, 0.043, skin, elbow);
    if (sari) post(-side * 0.022, -0.207, 0.028, 0.047, 0.033, 0xdba54d, elbow);
    if (!sari) {
      const thigh = group(side * 0.092, 0.84, 0, p),
        shin = group(0, -0.38, 0.018, thigh);
      rod(V(), V(0, -0.38, 0.018), 0.1, hem, thigh, 0.83);
      rod(V(), V(0, -0.39, -0.022), 0.082, hem, shin, 0.79);
      oval(
        0,
        -0.39,
        0.026,
        0.079,
        0.065,
        0.144,
        ghost ? color : 0x2e1d18,
        shin,
      );
      legs.push({ thigh, shin });
    }
  }
  if (ghost) {
    for (let { arm, elbow } of arms) {
      batch(elbow);
      elbow.removeFromParent();
      batch(arm);
      arm.add(elbow);
    }
    batch(head);
  }
  let prev = p.position.clone(),
    stride = 0,
    pace = 0;
  p.userData.move = (t, dt) => {
    let moved = Math.hypot(p.position.x - prev.x, p.position.z - prev.z);
    prev.copy(p.position);
    if (!p.visible) return;
    if (moved > 1) moved = 0;
    stride += moved * 3.51;
    pace +=
      ((ghost ? Math.min(1, moved / (dt * 2.3 + 0.001)) : 0) - pace) *
      (1 - Math.exp(-dt * 14));
    let beat = Math.sin(stride) * pace;
    body.position.y =
      0.87 +
      0.026 * pace * Math.abs(Math.sin(stride)) +
      0.003 * Math.sin(t * 2.4 + variant);
    body.rotation.set(0.12 * pace, beat * 0.13, 0.022 * Math.cos(t + variant));
    head.rotation.y = 0.18 * Math.sin(t * 0.85 + variant * 2);
    head.rotation.x =
      variant % 4 === 1 ? -0.19 : 0.045 * Math.sin(t * 1.57 + variant);
    for (let i = 0; i < 2; i++) {
      let sign = i ? 1 : -1,
        { arm, elbow } = arms[i],
        swing = beat * sign;
      let point = !ghost && i === variant % 2;
      arm.rotation.x =
        0.66 * swing -
        (point ? 0.52 + 0.26 * Math.sin(t * 1.38 + variant) : 0.08);
      arm.rotation.z = sign * (point ? 0.32 : 0.096);
      elbow.rotation.x =
        -0.21 -
        pace * 0.62 -
        (point ? 0.57 + 0.23 * Math.sin(t * 1.65 + variant) : 0);
      if (legs[i]) {
        const { thigh, shin } = legs[i];
        thigh.rotation.x = -swing * 0.61 - pace * 0.21;
        shin.rotation.x =
          pace * (0.09 + 0.94 * Math.max(0, Math.cos(stride) * sign));
      }
    }
  };
  p.userData.move(0, 0);
  return p;
}

// Draw many poses with one instance buffer per shared primitive. The invisible
// source tree supplies transforms only and is detached from the rendered scene.
export function festival(root) {
  const rig = new T.Group(),
    actors = [],
    meshes = new Map();
  const palette = [0xb34b25, 0xc52e49, 0x2d6174, 0xd49732, 0x207665, 0xe0c195];
  const positions = [
    [-5, 7.2],
    [-4.4, 10.5],
    [5, 6.8],
    [5.4, 11.7],
    [-4.6, 14.8],
    [4.5, 16.8],
    [-3.8, 18.1],
    [5.3, 20.3],
    [-4.6, 4.4],
  ];
  for (let [i, [x, z]] of positions.entries())
    for (let side of [-1, 1]) {
      let id = i * 2 + (side > 0 ? 1 : 0);
      const a = person(
        palette[id % 6],
        [0x985435, 0x7b4027, 0xaf6746, 0x894729][id % 4],
        id,
      );
      a.position.set(x + 0.57 * side, 0, z + side * 0.29);
      a.rotation.y = side > 0 ? -1.95 : 1.06;
      const scale = id % 5 === 0 ? 0.72 : 1 + 0.042 * Math.sin(id * 7);
      a.scale.setScalar(scale);
      contact(a.position.x, 0.018, a.position.z, 0.92, 0.66, root);
      actors.push(a);
      rig.add(a);
    }
  batch(root);
  const common = mat(0xffffff);
  rig.traverse((a) => {
    if (!a.isMesh) return;
    // The parent joints animate. Each costume piece keeps its local transform.
    a.updateMatrix();
    a.matrixAutoUpdate = false;
    if (!meshes.has(a.geometry)) meshes.set(a.geometry, []);
    meshes.get(a.geometry).push(a);
  });
  const batches = [];
  for (const [geo, list] of meshes) {
    const draw = new T.InstancedMesh(geo, common, list.length);
    draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
    draw.receiveShadow = draw.castShadow = true;
    list.forEach((a, i) => draw.setColorAt(i, a.material.color));
    root.add(draw);
    batches.push({ list, draw });
  }
  let previous = -1;
  root.userData.animate = (t) => {
    if (!root.visible || t - previous < 1 / 36) return;
    const dt = Math.min(0.075, t - previous);
    previous = t;
    for (let a of actors) a.userData.move(t, dt);
    rig.updateMatrixWorld();
    for (let { list, draw } of batches) {
      list.forEach((a, i) => draw.setMatrixAt(i, a.matrixWorld));
      draw.instanceMatrix.needsUpdate = true;
    }
  };
}
