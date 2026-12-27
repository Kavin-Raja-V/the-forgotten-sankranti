// Read-only telemetry for navigation. All input travels through the game's DOM handlers.
import { blocked, letters } from "../src/world.js";
import { symbols } from "../src/mechanics.js";
import { tasks } from "../src/story.js";
const state = () => window.qa.state;
const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const tick = () => new Promise(requestAnimationFrame);
const event = (code, down) =>
  window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code }));
const tap = (code = "KeyE") => {
  event(code, true);
  event(code, false);
};
const click = (label) => {
  let b = [...document.querySelectorAll("main button")].find((b) =>
    b.textContent.includes(label),
  );
  if (!b)
    throw Error("Missing " + label + " " + $("main").textContent.slice(0, 150));
  b.click();
};
const dist = (x, z) => Math.hypot(state().pos.x - x, state().pos.z - z);
function path(tx, tz, radius) {
  const { s, pos } = state();
  const safe = (x, z) =>
    !(
      blocked(x, z) ||
      (s.n < 3 && Math.abs(x + 3) < 1.32 && Math.abs(z - 34) < 2.5) ||
      (s.n < 4 && Math.abs(x + 12) < 1.1 && Math.abs(z - 3) < 0.39)
    );
  const clear = (x, z) =>
    safe(x - 0.12, z - 0.12) &&
    safe(x + 0.12, z + 0.12) &&
    safe(x - 0.12, z + 0.12) &&
    safe(x + 0.12, z - 0.12);
  const nodes = [[pos.x, pos.z, -1]],
    seen = new Set();
  for (let i = 0; i < nodes.length; i++) {
    const [x, z] = nodes[i];
    if (Math.hypot(tx - x, tz - z) < radius) {
      let result = [];
      for (let k = i; k > 0; k = nodes[k][2]) result.unshift(nodes[k]);
      return result;
    }
    for (let [a, b] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      let u = x + a * 0.25,
        v = z + b * 0.25,
        key = Math.round(u * 4) * 1000 + Math.round(v * 4);
      if (!seen.has(key) && clear(u, v) && safe(x, v) && safe(u, z)) {
        seen.add(key);
        nodes.push([u, v, i]);
      }
    }
  }
  throw Error("No route " + [pos.x, pos.z, tx, tz]);
}
function face(x, z) {
  const { pos, yaw } = state(),
    target = Math.atan2(pos.x - x, pos.z - z);
  if (!document.pointerLockElement)
    $("canvas").dispatchEvent(new MouseEvent("mousedown"));
  document.dispatchEvent(
    new MouseEvent("mousemove", {
      movementX: Math.round((yaw - target) / 0.0021),
    }),
  );
  window.dispatchEvent(new MouseEvent("mouseup"));
}
async function go(x, z, radius = 1.8) {
  let points = path(x, z, radius - 0.1),
    start = performance.now(),
    last = start;
  while (dist(x, z) > radius) {
    const now = performance.now();
    if (now - start > 60000)
      throw Error(
        "Blocked " +
          [state().s.n, state().pos.x, state().pos.z, x, z, state().mode],
      );
    if (!points.length || now - last > 1400) {
      points = path(x, z, radius - 0.1);
      last = now;
    }
    while (points.length > 1 && dist(...points[0]) < 0.47) points.shift();
    face(...points[0]);
    event("KeyW", true);
    await tick();
  }
  event("KeyW", false);
  face(x, z);
  await wait(220);
}
export async function traverse(fast) {
  const start = performance.now(),
    log = (...args) =>
      console.log(
        "RUN",
        ((performance.now() - start) / 1000).toFixed(1),
        ...args,
      );
  const think = (ms) => wait(fast ? 35 : ms);
  let pages = 0,
    spoken = 0,
    last = performance.now(),
    intervals = [],
    done = false;
  function sample(now) {
    if (now > last) intervals.push(now - last);
    last = now;
    if (!done) requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
  async function read() {
    while (state().mode === "movie") {
      const words = $("article p").textContent.trim().split(/\s+/).length;
      pages++;
      await think(750 + words * 400);
      // A short rehearsal still waits for a recorded line to start.
      while (
        $("article")?.dataset.speaking === "true" &&
        (!fast || $("article").dataset.voiced !== "true")
      )
        await wait(50);
      if ($("article")?.dataset.voiced === "true") spoken++;
      tap();
    }
  }
  async function use(x, z, r) {
    await go(x, z, r);
    await think(740);
    if (!$("footer").textContent.includes("[ E ]"))
      throw Error(
        "Missing interaction " +
          [
            state().s.n,
            state().pos.x,
            state().pos.z,
            x,
            z,
            $("footer").textContent,
          ],
      );
    tap();
    await tick();
    await read();
  }
  click("New Game");
  await read();
  for (let n = 0; n <= 35; n++) {
    if (state().s.n !== n) throw Error("Expected " + n + " at " + state().s.n);
    log(n, tasks[n][2], Math.round(state().fps) + "fps");
    if (n === 22) {
      for (let i = 0; i < 2; i++) {
        await use(...qa.goal());
        await think(900);
        tap("KeyR");
        await wait(240);
      }
      await go(0, -27.8, 0.5);
      while (!state().loop.open) {
        if (state().loop.time > 20) throw Error("Sluice timeout");
        await tick();
      }
    }
    if (n === 25) await use(1, -28, 1.55);
    if (n === 29)
      for (let letter of letters)
        await use(letter.position.x, letter.position.z, 1.48);
    if (n === 32) await use(-3, -10);
    await use(
      ...(n === 22 || n === 32 ? qa.goal() : tasks[n].slice(0, 2)),
      n === 22 ? 1 : n === 20 ? 2.42 : 1.96,
    );
    if (n === 9 || n === 33) {
      for (let j = 0; j < 3; j++) {
        while (
          Math.abs(parseFloat($("#bead").style.left) - 50) > 7 ||
          !$("#bead").style.left
        )
          await tick();
        tap();
        await wait(400);
      }
      await read();
      const begin = performance.now();
      while (state().chase != null) {
        if (performance.now() - begin > 20000) throw Error("Chase");
        face(...qa.goal());
        event("ShiftLeft", true);
        event("KeyW", true);
        await tick();
      }
      event("ShiftLeft", false);
      event("KeyW", false);
      await wait(200);
    }
    for (let a of {
      7: ["Arjun"],
      8: ["4:17"],
      10: ["Never leave"],
      11: ["Silver", "Broken", "Red kite", "Wristwatch"],
      35: ["Pass on"],
    }[n] || []) {
      await think(2000);
      click(a);
      await read();
    }
    if (n === 14 || n === 31)
      for (let i of n === 14 ? [0, 1, 2, 3, 4, 5, 6] : [5]) {
        await think(1200);
        let c = $("#pattern"),
          b = c.getBoundingClientRect(),
          points = symbols[i][2];
        for (let [x, y] of [...points, points[0]]) {
          await think(340);
          c.dispatchEvent(
            new PointerEvent("pointerdown", {
              clientX: b.x + ((230 + 60 * x) * b.width) / 460,
              clientY: b.y + ((230 + 60 * y) * b.height) / 460,
            }),
          );
        }
        await read();
      }
    if (n === 17 || n === 34) {
      await think(4000);
      click("Launch");
      let begin = performance.now();
      while (state().flight) {
        if (performance.now() - begin > 90000) throw Error("Flight");
        let f = state().flight,
          [x, y] = f.targets[f.index];
        event("KeyA", f.x + f.v * 0.25 > x + 0.17);
        event("KeyD", f.x + f.v * 0.25 < x - 0.17);
        event("KeyW", f.y < y - 0.32);
        event("KeyS", f.y > y + 0.32);
        await tick();
      }
      await read();
    }
  }
  if (
    !document
      .querySelector("main")
      .textContent.includes("The Thirteenth Sankranti")
  )
    throw Error("Ending");
  const elapsed = $("main").textContent.match(/\d+:\d\d/);
  if (!elapsed || elapsed[0] === "00:00") throw Error("Missing playtime");
  log("Playtime", elapsed[0]);
  done = true;
  intervals.sort((a, b) => a - b);
  log(
    "Frames",
    intervals.length,
    "median ms",
    intervals[Math.floor(intervals.length * 0.5)].toFixed(1),
    "p95 ms",
    intervals[Math.floor(intervals.length * 0.95)].toFixed(1),
    "max ms",
    intervals.at(-1).toFixed(1),
  );
  log(
    "Finished",
    pages,
    "pages",
    spoken,
    "voiced",
    state().s.letters.length,
    "letters",
  );
}
