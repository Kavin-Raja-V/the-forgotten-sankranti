// Runs in a dev page. Traverse real interactions, replacing travel time with known coordinates.
export async function playStory() {
  const { letters } = await import("/src/world.js");
  const { route } = await import("/src/routes.js");
  const { blocked } = await import("/src/world.js");
  const { tasks } = await import("/src/story.js");
  const { V } = await import("/src/art.js");
  const { symbols } = await import("/src/mechanics.js");
  const $ = (selector) => document.querySelector(selector);
  const state = () => qa.state;
  const expect = (v, msg) => {
    if (!v)
      throw Error(
        "Step " +
          state().s.n +
          " " +
          msg +
          " " +
          document.querySelector("main").textContent.slice(0, 150),
      );
  };
  const press = (code) =>
    window.dispatchEvent(new KeyboardEvent("keydown", { code }));
  const click = (text) => {
    const el = [...document.querySelectorAll("main button")].find((a) =>
      a.textContent.includes(text),
    );
    expect(el, "Missing " + text);
    el.click();
  };
  function skip() {
    if (state().mode === "movie") press("Escape");
  }
  function walkTo(x, z) {
    qa.warp(x, z);
    qa.step(0.016);
    qa.actionKey();
  }
  function rhythm() {
    for (let i = 0; i < 3; i++) press("KeyE");
  }
  function draw(i) {
    const canvas = $("#pattern"),
      bounds = canvas.getBoundingClientRect();
    let points = symbols[i][2];
    for (let [x, y] of [...points, points[0]])
      canvas.dispatchEvent(
        new PointerEvent("pointerdown", {
          clientX: bounds.x + ((230 + 60 * x) * bounds.width) / 460,
          clientY: bounds.y + ((230 + 60 * y) * bounds.height) / 460,
        }),
      );
    skip();
  }
  function flight() {
    click("Launch");
    let steps = 0;
    while (state().flight && steps++ < 15000) {
      let f = state().flight,
        [x, y] = f.targets[f.index],
        k = qa.buttons();
      k.KeyA = f.x + f.v * 0.25 > x + 0.17;
      k.KeyD = f.x + f.v * 0.25 < x - 0.17;
      k.KeyW = f.y < y - 0.32;
      k.KeyS = f.y > y + 0.32;
      qa.flyStep(1 / 60);
    }
    expect(!state().flight, "Flight timeout");
    skip();
  }
  for (let [x, z, label] of [
    ...tasks,
    ...letters.map((l) => [l.position.x, l.position.z, "letter"]),
  ]) {
    const path = route(V(0, 0, 7), V(x, 0, z));
    expect(
      path.length && path.at(-1).distanceTo(V(x, 0, z)) < 2.55,
      "unreachable " + label,
    );
  }
  qa.begin(0);
  skip();
  let keys = qa.buttons();
  keys.KeyW = true;
  for (let i = 0; i < 30; i++) qa.step(1 / 60);
  expect(state().pos.z < 40, "No movement");
  qa.warp(2, 31);
  qa.step(1 / 60);
  expect(state().pos.z === 41, "Repeating road");
  state().s.n = 1;
  qa.warp(2, 31);
  for (let i = 0; i < 60; i++) qa.step(1 / 60);
  expect(state().pos.z > 30 && state().pos.z < 31, "Sign collision failed");
  keys.KeyW = false;
  state().s.n = 0;
  for (let n = 0; n <= 35; n++) {
    expect(state().s.n === n, "Expected " + n);
    if (n === 22) {
      function travel(key, count) {
        qa.buttons()[key] = true;
        for (let j = 0; j < count; j++) qa.step(1 / 60);
        qa.buttons()[key] = false;
      }
      qa.resetLoop();
      travel("KeyW", 23);
      travel("KeyD", 129);
      qa.actionKey();
      expect(state().loop.hold === "Lever", "lever input");
      let left = state().pos.x;
      qa.resetLoop();
      travel("KeyW", 23);
      travel("KeyA", 114);
      qa.actionKey();
      expect(state().loop.hold === "Wheel", "wheel input");
      let right = state().pos.x;
      qa.resetLoop();
      qa.restore(JSON.parse(localStorage.getItem("velu.save")));
      expect(state().loop.tapes.length === 2, "Recordings lost on reload");
      state().loop.time = 59.99;
      qa.step(0.02);
      expect(
        state().loop.time === 0 && !state().loop.open,
        "Automatic reset failed",
      );
      qa.step(0.07);
      expect(!state().loop.open, "premature opening");
      travel("KeyW", 209);
      expect(state().pos.z < -29, "failed to cross bridge");
      expect(state().loop.open, "gate closed");
      expect(
        qa.art.echoes[0].position.x === left &&
          qa.art.echoes[1].position.x === right,
        "ghost playback",
      );
    }
    if (n === 25) {
      walkTo(1, -28);
      skip();
      expect(state().s.collar, "Collar");
    }
    if (n === 29) {
      letters.forEach((a) => {
        walkTo(a.position.x, a.position.z);
        skip();
      });
      expect(
        state().s.letters.length === 12,
        "Missing letters " + state().s.letters.join(","),
      );
    }
    let [x, z] = qa.goal();
    if (n === 9) x -= 1.85;
    if (n === 11 || n === 30) z += 1.65;
    if (n === 0) x += 1;
    if (n === 17 || n === 34) {
      qa.action();
      flight();
      continue;
    }
    walkTo(x, z);
    if (n === 9 || n === 33) {
      // Place the test clock on the centre of a timing window.
      qa.centerBeat();
      rhythm();
    }
    skip();
    switch (n) {
      case 7:
        click("Hint");
        expect(!!$(".clue"), "Register hint missing");
        click("Anjali");
        click("Try again");
        click("Arjun");
        break;
      case 8:
        click("4:17");
        break;
      case 9:
        for (let j = 0; j < 3; j++) {
          let [x, z] = qa.goal();
          qa.warp(x, z);
          qa.step(0.016);
        }
        break;
      case 10:
        click("Never leave");
        break;
      case 11:
        click("Broken");
        click("Hint");
        expect(!!$(".clue"), "Offering hint missing");
        click("Reset");
        for (let a of ["Silver", "Broken", "Red kite", "Wristwatch"]) click(a);
        skip();
        break;
      case 14:
        for (let i = 0; i < 7; i++) draw(i);
        break;
      case 31:
        draw(5);
        break;
      case 32:
        walkTo(3, -10);
        break;
    }
  }
  for (let name of ["Release", "Hold on", "Stay and guard", "Pass on"]) {
    click(name);
    skip();
    click("Choose again");
  }
  expect(
    JSON.parse(localStorage.getItem("velu.record")).wins.length === 4,
    "awards",
  );
  return "All 36 story objectives and 4 choices passed";
}
