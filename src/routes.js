import { blocked } from "./world.js";
import { V } from "./art.js";
// Shared sight tests and a one-metre navigation grid for the dog and shadow.
export function visible(a, b) {
  const steps = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) * 4);
  for (let j = 1; j < steps; j++) {
    const f = j / steps;
    if (blocked(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f)) return false;
  }
  return true;
}
export function route(from, to) {
  if (visible(from, to)) return [to];
  let start = V(Math.round(from.x), 0, Math.round(from.z));
  const nodes = [start],
    parent = new Map([[start, null]]),
    seen = new Set([start.x * 100 + start.z]);
  let best = start,
    cost = to.distanceTo(start);
  for (let i = 0; i < nodes.length; i++) {
    let a = nodes[i],
      d = a.distanceTo(to);
    if (d < cost) {
      best = a;
      cost = d;
    }
    if (d <= 1.3 && visible(a, to)) break;
    for (let [dx, dz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      let x = a.x + dx,
        z = a.z + dz,
        k = x * 100 + z;
      if (seen.has(k) || blocked(x, z)) continue;
      let b = V(x, 0, z);
      if (!visible(a, b)) continue;
      seen.add(k);
      parent.set(b, a);
      nodes.push(b);
    }
  }
  let path = [];
  for (let p = best; p; p = parent.get(p)) path.unshift(p);
  if (visible(best, to)) path.push(to);
  while (path.length > 1 && visible(from, path[1])) path.shift();
  return path;
}
export function guide(actor, to, speed, dt, time) {
  const data = actor.userData;
  if (!data.next || time > data.next || !data.path.length) {
    data.path = route(actor.position, to);
    data.next = time + 0.54;
  }
  let point = data.path[0];
  if (!point) return;
  let v = point.clone().sub(actor.position);
  v.y = 0;
  if (v.length() < 0.15) {
    data.path.shift();
    return;
  }
  actor.lookAt(point.x, actor.position.y, point.z);
  let next = actor.position.clone().addScaledVector(v.normalize(), speed * dt);
  if (!blocked(next.x, next.z)) actor.position.copy(next);
}
