import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
const remote = process.env.GAME_URL;
const server = remote
  ? null
  : await createServer({
      server: { port: 5198, host: "127.0.0.1", watch: null },
    });
await server?.listen();
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) problems.push(r.url());
  });
  // Tap the final game bus in this isolated test page, without changing playback.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (...args) {
      const result = connect.apply(this, args);
      if (args[0] === this.context.destination && !window.probe) {
        const ctx = this.context,
          stream = ctx.createMediaStreamDestination(),
          meter = ctx.createAnalyser();
        connect.call(this, meter);
        connect.call(this, stream);
        const data = new Float32Array(meter.fftSize),
          parts = [];
        const recorder = new MediaRecorder(stream.stream);
        recorder.ondataavailable = (e) => parts.push(e.data);
        window.probe = {
          ctx,
          recorder,
          parts,
          level() {
            meter.getFloatTimeDomainData(data);
            return Math.max(...data.map(Math.abs));
          },
        };
      }
      return result;
    };
  });
  await page.goto(remote || server.resolvedUrls.local[0]);
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("New Game").click({ timeout: 65000 });
  await page.waitForFunction(
    () => window.probe?.ctx.state === "running" && probe.level() > 0.025,
    null,
    { timeout: 10000 },
  );
  await page.evaluate(() => probe.recorder.start());
  for (let i = 0; i < 6; i++) await page.keyboard.press("e");
  await page.waitForSelector("article[data-voiced=true]");
  await page.waitForFunction(() => probe.level() > 0.06);
  await page.waitForSelector("article[data-speaking=false]");
  const capture = await page.evaluate(
    () =>
      new Promise((resolve) => {
        probe.recorder.onstop = async () => {
          const buf = await new Blob(probe.parts).arrayBuffer();
          let text = "";
          for (let v of new Uint8Array(buf)) text += String.fromCharCode(v);
          resolve(btoa(text));
        };
        probe.recorder.stop();
      }),
  );
  mkdirSync(".qa", { recursive: true });
  writeFileSync(".qa/dialogue.webm", Buffer.from(capture, "base64"));
  await page.keyboard.press("v");
  await page.waitForSelector("article[data-speaking=true]");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await button("Settings").click({ timeout: 7000 });
  assert.equal(await page.evaluate(() => document.pointerLockElement), null);
  const input = (name) =>
    page.locator("label").filter({ hasText: name }).locator("input");
  await input("Mute").check();
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => probe.level()), 0);
  await input("Mute").uncheck();
  // Decode every file from this server, including assets loaded late in the story.
  const clips = await page.evaluate(async () => {
    const durations = {};
    for (const id of [
      "dawn",
      "sluice",
      "flight",
      "key",
      "submerge",
      "paper",
      "storm",
      "bronze",
      "bujji",
      "farmer",
      "register",
      "amma",
      "reply",
      "instructions",
      "vigil",
      "photograph",
      "road",
      "population",
      "calendar",
      "morning",
      "newspaper",
      ...Array.from({ length: 7 }, (_, i) => "memory" + i),
      "report",
      "envelopes",
      "warmth",
      "leaves",
    ]) {
      const bytes = await (await fetch("./audio/" + id + ".mp3")).arrayBuffer();
      const decoded = await probe.ctx.decodeAudioData(bytes);
      durations[id] = +decoded.duration.toFixed(2);
    }
    return durations;
  });
  assert(Object.values(clips).every((t) => t > 1));
  console.log("Decode and mute passed", clips);
  if (!remote) {
    await button("Back").click();
    await button("Resume").click();
    for (const n of [0, 1, 3, 7, 12, 13, 15, 20, 21, 23, 24, 28, 30, 33]) {
      await page.evaluate((n) => {
        qa.restore({ ...qa.fresh(), n, pos: [1, 0, -18] });
        qa.showScene();
      }, n);
      if ([7, 20, 21, 24].includes(n)) await page.keyboard.press("e");
      await page.waitForSelector("article[data-voiced=true]");
      await page.waitForFunction(
        async () => (await import("/src/sound.js")).articulation() > 0.06,
      );
      await page.keyboard.press("Escape");
      assert.equal(
        await page.evaluate(async () =>
          (await import("/src/sound.js")).articulation(),
        ),
        0,
      );
      if ([20, 21].includes(n))
        assert.equal(
          await page.evaluate(async () =>
            (await import("/src/world.js")).blocked(
              qa.state.pos.x,
              qa.state.pos.z,
            ),
          ),
          false,
        );
    }
    console.log(
      "English performances, skip cancellation and legacy checkpoint recovery passed",
    );
  }
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
  await server?.close();
}
