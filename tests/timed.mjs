import { chromium } from "playwright";
import { createServer } from "vite";
import { writeFileSync, appendFileSync, mkdirSync } from "node:fs";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5196, watch: null, hmr: false },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const fast = process.argv.includes("--rehearse");
mkdirSync(".qa", { recursive: true });
const log = fast ? ".qa/rehearse.log" : ".qa/timed.log";
writeFileSync(log, "");
const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
let errors = [];
p.on("console", (m) => {
  if (m.text().startsWith("RUN ")) {
    appendFileSync(log, m.text() + "\n");
    console.log(m.text());
  }
});
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
try {
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("nav", { timeout: 60000 });
  await p.evaluate(
    async (fast) => (await import("/tests/traverse.js")).traverse(fast),
    fast,
  );
  if (errors.length) throw Error(errors.join("\n"));
} catch (e) {
  appendFileSync(log, e.message + "\n");
  throw e;
} finally {
  await p.screenshot({ path: ".qa/" + (fast ? "rehearse" : "timed") + ".jpg" });
  await browser.close();
  await server.close();
}
