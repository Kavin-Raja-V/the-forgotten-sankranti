import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { Playtime } from "../src/playtime.js";
let stamp = 0;
const clock = new Playtime(() => stamp);
clock.set(true, false);
stamp = 61050;
clock.set(true, true);
stamp += 9000;
clock.set(true, false);
stamp += 1000;
clock.set(false, false);
stamp += 6000;
assert.equal(clock.display, "01:02");
clock.reset(clock.ms);
assert.equal(clock.ms, 62050);
clock.reset();
assert.equal(clock.display, "00:00");
const server = await createServer({
  server: { host: "127.0.0.1", port: 5188, watch: null, hmr: false },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  let errors = [];
  page.on("pageerror", (e) => {
    console.log("ERROR", e.message.slice(0, 700));
    errors.push(e.message);
  });
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      console.log(m.text().slice(0, 600));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const shot = async (name) => {
    await page.waitForTimeout(700);
    await page.screenshot({
      path: "screenshots/" + name + ".jpg",
      quality: 90,
      timeout: 60000,
    });
  };
  const click = async (name) =>
    page.getByRole("button", { name, exact: true }).click({ timeout: 60000 });
  await page.goto(process.env.GAME_URL || server.resolvedUrls.local[0]);
  await page.waitForSelector("nav", { timeout: 75000 });
  if (!process.env.GAME_URL) await shot("menu");
  console.log(
    await page.evaluate(() => [
      !!window.qa,
      window.qa?.state.calls,
      window.qa?.state.fps,
      document.querySelector("canvas").width,
    ]),
  );
  await click("New Game");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1200);
  if (!process.env.GAME_URL) await shot("entrance");
  console.log(
    await page.evaluate(() => [
      !!document.pointerLockElement,
      window.qa?.state.mode,
      window.qa?.state.fps,
    ]),
  );
  await page.keyboard.press("Escape");
  await page.getByText(/Play time/).waitFor();
  const elapsed = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("velu.save")).elapsed);
  const before = await elapsed();
  assert(before >= 1000);
  await page.waitForTimeout(1100);
  await click("Resume");
  await page.waitForTimeout(150);
  await page.keyboard.press("Escape");
  await page.getByText(/Play time/).waitFor();
  const after = await elapsed();
  assert(after > before && after - before < 1000);
  await page.reload();
  await page.waitForSelector("nav", { timeout: 75000 });
  await click("Continue");
  await page.waitForTimeout(250);
  await page.keyboard.press("Escape");
  await page.getByText(/Play time/).waitFor();
  assert((await elapsed()) > after);
  await click("Resume");
  console.log("Playtime, pause and reload passed");
  if (process.env.GALLERY) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.evaluate(() => qa.menu());
    await shot("hero");
    await page.setViewportSize({ width: 1366, height: 768 });
    for (let [name, n, x, z, yaw = 0, pitch = 0] of [
      ["home", 3, -9, 8.3, 0.57, 0.096],
      ["fire", 12, 1, 6, 0.15, 0.08],
      ["fields", 2, 3, 32, -1.5, 0],
      ["canal", 19, 5, -17, 0.78, -0.14],
      ["temple", 13, 1, -5, 0, 0.28],
      ["muggu", 14, 0, 5],
      ["flight", 17, -12, 0],
      ["rain", 20, 0, -18, Math.PI, 0.04],
      ["shadow", 25, 0, -9],
      ["finale", 35, 12, -4],
    ]) {
      await page.evaluate(
        ([n, x, z, yaw, pitch]) => {
          qa.restore({
            ...qa.fresh(),
            n,
            pos: [x, n === 17 ? 5.13 : 0, z],
            yaw,
            pitch,
          });
          if ([14, 17, 35].includes(n)) qa.action();
          if (n === 17) document.querySelector("button").click();
        },
        [n, x, z, yaw, pitch],
      );
      await page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
      await shot(name);
      console.log(name);
    }
  }
  if (!process.env.GAME_URL)
    console.log(
      await page.evaluate(async () => {
        const suite = await import("/tests/story.mjs");
        return suite.playStory();
      }),
    );
  if (!process.env.GAME_URL) {
    await page.reload();
    await page.waitForSelector("nav", { timeout: 75000 });
    await click("Continue");
    await page.waitForFunction(() => window.qa?.state.mode === "walk");
    assert.equal(await page.evaluate(() => qa.state.s.n), 35);
    await page.keyboard.press("Escape");
    await click("Settings");
    await page.locator("select").selectOption("Low");
    await page.waitForTimeout(350);
    const toggle = (name) =>
      page.locator("label").filter({ hasText: name }).locator("input");
    assert.equal(await toggle("Bloom").isChecked(), false);
    await toggle("Bloom").check();
    await page.waitForTimeout(350);
    await toggle("Anti-aliasing").check();
    await page.waitForTimeout(350);
    await page.locator("select").selectOption("Medium");
    await toggle("Bloom").check();
    await page
      .locator("label")
      .filter({ hasText: "Mute" })
      .locator("input")
      .check();
    await click("Back");
    await click("Resume");
    await page.reload();
    await page.waitForSelector("nav", { timeout: 75000 });
    await click("Settings");
    assert(await toggle("Bloom").isChecked());
    assert(await toggle("Anti-aliasing").isChecked());
    assert(await toggle("Mute").isChecked());
    await click("Back");
    await click("Continue");
    await page.keyboard.press("i");
    await page
      .getByRole("heading", { name: "Keepsakes" })
      .waitFor({ timeout: 3000 });
    await click("Back");
    console.log(
      "Saved finale reloaded; resume and settings",
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("velu.options")).mute,
      ),
    );
  } else {
    assert.equal(await page.evaluate(() => !!window.qa), false);
    assert.equal(await page.locator("#hud").isVisible(), true);
    await page.keyboard.down("w");
    await page.waitForTimeout(1050);
    await page.keyboard.up("w");
    await page.keyboard.press("Tab");
    await page.getByRole("button", { name: "Resume" }).waitFor();
    console.log("Public build HUD, input and hint passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
