import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdirSync } from "node:fs";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5189 },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
const dir = "screenshots/cinema";
mkdirSync(dir, { recursive: true });
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  let errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.log(m.text().slice(-400));
    }
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("nav", { timeout: 60000 });
  await p.getByRole("button", { name: "New Game" }).click();
  for (let [name, n, line] of [
    ["veranda", 5],
    ["elder", 6],
    ["temple", 26],
    ["sister", 28, 2],
    ["roll", 7],
    ["reflection", 9],
    ["accident", 18, 3],
    ["submerged", 19],
    ["officer", 20, 2],
    ["chamber", 23],
    ["bujji", 24],
    ["merge", 34],
    ["hospital", 35],
    ["watch", 35, 2],
    ["sky", 35, 4],
  ]) {
    await p.evaluate((n) => {
      qa.restore({ ...qa.fresh(), n, pos: [0, 0, 8] });
      if (n === 35) qa.ending(3);
      else qa.showScene();
    }, n);
    for (let i = 1; i < line; i++) await p.keyboard.press("e");
    await p.waitForTimeout(1300);
    await p.screenshot({ path: dir + "/" + name + ".jpg", quality: 90 });
  }
  await p.keyboard.press("e");
  await p.waitForSelector("text=A promise kept.", { timeout: 5000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: dir + "/award.jpg", quality: 90 });
  if (errors.length) throw Error(errors[0]);
} finally {
  await browser.close();
  await server.close();
}
