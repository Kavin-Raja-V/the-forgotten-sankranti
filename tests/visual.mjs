import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
const folder = "screenshots/" + (process.argv[2] || "after");
mkdirSync(folder, { recursive: true });
const server = await createServer({
  server: { host: "127.0.0.1", port: 5189, watch: null },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  let errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.log(m.text().slice(-750));
    }
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("nav", { timeout: 65000 });
  const report = {};
  for (let view of [
    ["menu"],
    ["entry", 0, 0, 41],
    ["home", 3, -9, 8.3, 0.57, 0.08],
    ["fire", 12, 1, 6, 0.15, 0.07],
    ["temple", 13, 1, -7, 0.08, 0.38],
    ["river", 19, 10, -19, 0.67, -0.09],
    ["fields", 2, 3, 32, -1.5],
    ["evening", 11, 0, 7, 0, 0.1],
    ["banyan", 10, 6, 1, -0.65, 0.18],
    ["inside", 4, -12, 2.45, 0, -0.07],
    ["rain", 21, -3, 10, -0.24, 0.1],
    ["school", 7, -13, -10.55, 0, -0.11],
    ["well", 9, 9, 8, -0.56, -0.1],
    ["bridge", 19, 0, -24, -1.57, -0.28],
    ["bhogi", 13, -2.6, 3.9, -0.56, -0.05],
    ["festival", 29, 0, 4, 3.14, -0.07],
    ["letters", 29, 11, -3, -0.28, -0.15],
  ]) {
    let [name] = view;
    let result = await p.evaluate(
      async ([name, n, x, z, yaw = 0, pitch = 0]) => {
        const { renderer } = await import("/src/art.js");
        if (n !== undefined)
          qa.restore({ ...qa.fresh(), n, pos: [x, 0, z], yaw, pitch });
        const tick = () => new Promise((r) => requestAnimationFrame(r));
        for (let i = 0; i < 6; i++) await tick();
        if (!["menu", "entry", "river", "rain", "festival"].includes(name))
          return;
        const frames = [],
          calls = [],
          tris = [];
        let t = await tick();
        for (let i = 0; i < 45; i++) {
          let next = await tick();
          frames.push(next - t);
          t = next;
          calls.push(renderer.info.render.calls);
          tris.push(renderer.info.render.triangles);
        }
        const avg = (a) => Math.round(a.reduce((a, b) => a + b) / a.length);
        return {
          fps: +(45000 / frames.reduce((a, b) => a + b)).toFixed(1),
          p95ms: +frames.sort((a, b) => a - b)[42].toFixed(1),
          calls: avg(calls),
          triangles: avg(tris),
          width: document.querySelector("canvas").width,
        };
      },
      view,
    );
    if (name === "evening") await p.waitForTimeout(3200);
    if (result) {
      report[name] = result;
      console.log(name, result);
    }
    await p.screenshot({ path: folder + "/" + name + ".jpg", quality: 93 });
  }
  writeFileSync(
    folder + "/profile.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  if (errors.length) throw Error(errors[0]);
} finally {
  await browser.close();
  await server.close();
}
