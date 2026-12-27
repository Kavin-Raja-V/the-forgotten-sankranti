import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5195, watch: null },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("nav", { timeout: 80000 });
  await page.getByRole("button", { name: "Settings" }).click();
  await page.locator("select").selectOption("Low");
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "New Game" }).click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1500);
  const result = {};
  mkdirSync(".qa", { recursive: true });
  for (const rate of [1, 4]) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    for (const [name, n, pos, yaw] of [
      ["entrance", 0, [0, 0, 41], 0],
      ["crowd", 29, [0, 0, 4], 3.14],
      ["rain", 21, [-3, 0, 10], -0.24],
    ]) {
      const report = await page.evaluate(
        async ([n, pos, yaw]) => {
          const { renderer, scene } = await import("/src/art.js");
          qa.restore({ ...qa.fresh(), n, pos, yaw });
          const frame = () => new Promise(requestAnimationFrame);
          for (let i = 0; i < 22; i++) await frame();
          const timings = [],
            counts = [],
            triangles = [];
          let t = await frame(),
            start = t;
          for (let i = 0; i < 100; i++) {
            const next = await frame();
            timings.push(next - t);
            t = next;
            counts.push(renderer.info.render.calls);
            triangles.push(renderer.info.render.triangles);
          }
          const heavy = [];
          scene.traverseVisible((a) => {
            if (a.isMesh)
              heavy.push([
                a.geometry.type,
                a.count || 1,
                Math.round(
                  ((a.count || 1) *
                    (a.geometry.index?.count ??
                      a.geometry.attributes.position.count)) /
                    3,
                ),
              ]);
          });
          return {
            fps: +(100000 / (t - start)).toFixed(1),
            p95ms: +timings.sort((a, b) => a - b)[94].toFixed(1),
            draws: Math.round(counts.reduce((a, b) => a + b) / 100),
            triangles: Math.round(triangles.reduce((a, b) => a + b) / 100),
            width: renderer.domElement.width,
            heavy: heavy.sort((a, b) => b[2] - a[2]).slice(0, 12),
          };
        },
        [n, pos, yaw],
      );
      if (rate === 1 && n === 0) console.log(report.heavy);
      delete report.heavy;
      result[name + rate] = report;
      console.log(name, rate, report);
      if (rate === 1)
        await page.screenshot({ path: ".qa/low-" + name + ".jpg" });
    }
  }
  writeFileSync(".qa/low.json", JSON.stringify(result, null, 2));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
