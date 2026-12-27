import { Playtime } from "./playtime.js";
import { setupMemories, memoryCamera } from "./memories.js";
import { renderFrame } from "./finish.js";
import { resources, weatherGround } from "./landscape.js";
import "@fontsource/noto-serif-telugu/telugu-600.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "./style.css";
import { scene, cam, renderer, V, load, sceneryDetail } from "./art.js";
import { initEffects, updateEffects, inspect } from "./effects.js";
import { guide, visible } from "./routes.js";
import { build, blocked, obj, letters } from "./world.js";
import * as art from "./atmosphere.js";
import {
  chapters,
  starts,
  chapter,
  scenes,
  tasks,
  intro,
  lettersText,
  endings,
} from "./story.js";
import { Loop, Flight, drawPuzzle, symbols } from "./mechanics.js";
import * as sound from "./sound.js";
const $ = (q) => document.querySelector(q),
  panel = $("main"),
  hud = $("#hud"),
  screenCanvas = renderer.domElement;
const read = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem("velu." + key)) ?? def;
  } catch {
    return def;
  }
};
function write(key, v) {
  try {
    localStorage.setItem("velu." + key, JSON.stringify(v));
  } catch {
    toast("Storage unavailable. Keep this tab open.");
  }
}
let opt = {
  quality: "High",
  scale: 100,
  shadows: true,
  finishing: true,
  aa: true,
  bloom: true,
  sensitivity: 50,
  volume: 68,
  effects: 72,
  ambience: 54,
  dialog: 92,
  music: 44,
  mute: false,
  motion: false,
  flash: false,
  subtitles: true,
  fps: false,
  ...read("options", {}),
};
let record = read("record", { max: 0, wins: [] });
const timer = new Playtime();
function holdTime() {
  timer.set(false);
  // Keep the saved position and puzzle state, even mid-chase or mid-flight.
  const checkpoint = read("save", null);
  if (checkpoint && timer.ms)
    write("save", { ...checkpoint, elapsed: timer.ms });
}
document.addEventListener("visibilitychange", () => {
  timer.set(timer.active);
  if (document.hidden && timer.active) {
    holdTime();
    timer.set(true);
  }
});
window.addEventListener("pagehide", () => {
  if (timer.active) {
    holdTime();
    timer.set(true, true);
  }
});
window.addEventListener("pageshow", () => timer.set(timer.active));
const fresh = () => ({
  n: 0,
  letters: [],
  items: ["Brass key", "Railway ticket"],
  log: [],
  collar: false,
  agreement: false,
  draw: 0,
  lamps: 0,
  memories: 0,
});
let s = fresh(),
  mode = "loading",
  keys = {},
  yaw = 0,
  pitch = 0,
  velocity = V(),
  pos = V(0, 0, 41),
  jump = 0,
  foot = 0,
  t = 0,
  flight,
  loop,
  chase,
  toastTimer,
  interact,
  dialogNext,
  sceneLine = 0,
  lantern = false,
  aim,
  frameRate = 60,
  adaptive = 1,
  locked = false,
  drag = false;
const limit = (n, min, max) => Math.max(min, Math.min(max, n));
function resize() {
  let scale = Math.min(1.6, devicePixelRatio) * opt.scale * 0.01 * adaptive;
  renderer.setPixelRatio(scale);
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  sceneryDetail(opt.quality === "Low");
  renderer.shadowMap.enabled = opt.shadows;
  sound.settings(opt);
}
window.onresize = resize;
resize();
function toast(msg) {
  $("#toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 3900);
}
function save() {
  write("save", {
    ...s,
    elapsed: timer.ms,
    pos: pos.toArray(),
    yaw,
    pitch,
    tapes: loop?.tapes,
  });
  record.max = Math.max(record.max, chapter(s.n));
  write("record", record);
}
const btn = (label, fn, style = "") => [label, fn, style];
function buttons(parent, list) {
  for (let [text, fn, cls] of list) {
    let b = document.createElement("button");
    b.textContent = text;
    b.disabled = !fn;
    b.className = cls;
    b.onclick = () => {
      sound.start(opt);
      sound.tone(590, 0.12, 0.041);
      fn();
    };
    parent.append(b);
  }
}
function show(name, html) {
  sound.endLine();
  mode = name;
  keys = {};
  drag = false;
  velocity.set(0, 0, 0);
  panel.hidden = false;
  hud.hidden = true;
  panel.className = name;
  panel.innerHTML = html;
  if (document.pointerLockElement) document.exitPointerLock();
}
function card(title, html, list, tag = "Velugupalli") {
  show(
    "card",
    "<section><small>" +
      tag +
      "</small><h2>" +
      title +
      "</h2>" +
      html +
      '<div class="actions"></div></section>',
  );
  buttons($(".actions"), list);
}
function menu() {
  timer.set(false);
  sound.underscore(-1);
  flight = null;
  chase = null;
  loop = null;
  s = fresh();
  art.echoes.forEach((a) => (a.visible = false));
  show(
    "menu",
    `<div class="title"><div class="eyebrow"><img width="38" height="38" alt="" src="./muggu.svg">A village mystery</div><h1 lang="te">మరచిన సంక్రాంతి</h1><h2>The Forgotten Sankranti</h2><div class="tag">Three days. Twelve years. One forgotten promise.</div><nav></nav></div><div class="credit">వెలుగుపల్లి　 ◆　 ANDHRA PRADESH</div>`,
  );
  let data = read("save", null),
    back = () => menu();
  buttons($("nav"), [
    btn("New Game", () => (data ? confirmStart(0) : begin(0))),
    btn("Continue", data ? () => restore(data) : null),
    btn("Chapters", () => chapterList()),
    btn("Settings", () => settings(back)),
    btn("Controls", () => controls(back)),
    btn("Collectibles", () => collection(data || fresh(), back)),
    btn("Credits", () => credits()),
  ]);
}
function credits() {
  card(
    "The Forgotten Sankranti",
    "<p>మరచిన సంక్రాంతి<br>Set in the Godavari countryside<br><br>Original story & direction · Project brief<br>Design, code & procedural art · Codex<br>English performances & original score · OpenAI Sound<br>Materials & sky · Poly Haven<br>Three.js · Cormorant Garamond · Noto Serif Telugu</p>",
    [btn("Main menu", menu)],
  );
}
function chapterList() {
  card("Chapters", "<p>Return to a chapter you have reached.</p>", [
    ...chapters.map((c, i) =>
      btn(c, i <= record.max ? () => confirmStart(i) : null),
    ),
    btn("Back", menu),
  ]);
}
function confirmStart(i) {
  card(
    chapters[i],
    "<p>Starting here replaces the active checkpoint. Achievements stay unlocked.</p>",
    [btn("Start", () => begin(i), "primary"), btn("Back", menu)],
  );
}
function controls(back) {
  card(
    "Controls",
    "<p>W A S D　 Walk　 ·　 Mouse　 Look<br>Shift　 Sprint　 ·　 C　 Crouch　 ·　 Space　 Jump<br>E / Click　 Interact　 ·　 F　 Lantern<br>Right click　 Inspect　 ·　 Tab　 Objective & hint<br>M　 Map　 ·　 I　 Inventory　 ·　 J　 Journal<br>R　 Reset puzzle or loop　 ·　 Esc　 Pause<br>V　 Replay a recorded line　 ·　 E　 Next line<br><br>Follow the gold diamond. If mouse capture is unavailable, drag to look or use the arrow keys.</p>",
    [btn("Back", back)],
  );
}
function settings(back) {
  card("Settings", '<div id="prefs"></div>', [
    btn("Fullscreen", () =>
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen(),
    ),
    btn("Back", back, "primary"),
  ]);
  for (let [key, name] of Object.entries({
    quality: "Graphics preset",
    scale: "Render scale",
    shadows: "Sun shadows",
    finishing: "Contact shadows",
    aa: "Anti-aliasing",
    bloom: "Bloom",
    sensitivity: "Mouse sensitivity",
    volume: "Master volume",
    ambience: "Ambience",
    effects: "Effects",
    dialog: "English voices",
    music: "Original score",
    mute: "Mute",
    subtitles: "Speaker captions",
    motion: "Reduce camera motion",
    flash: "Reduce flashes",
    fps: "Show frame rate",
  })) {
    let row = document.createElement("label");
    row.textContent = name;
    let el = document.createElement(key === "quality" ? "select" : "input");
    if (key === "quality") {
      for (let a of ["Low", "Medium", "High", "Ultra"])
        el.add(new Option(a, a));
      el.value = opt[key];
    } else if (typeof opt[key] === "boolean") {
      el.type = "checkbox";
      el.checked = opt[key];
    } else {
      el.type = "range";
      el.min = key === "scale" ? 45 : 0;
      el.max = key === "scale" ? 140 : 100;
      el.value = opt[key];
    }
    el.onchange = () => {
      opt[key] =
        el.type === "checkbox"
          ? el.checked
          : key === "quality"
            ? el.value
            : +el.value;
      if (key === "quality") {
        opt.scale = { Low: 55, Medium: 78, High: 100, Ultra: 130 }[el.value];
        opt.shadows = !["Low", "Medium"].includes(el.value);
        opt.finishing = opt.shadows;
        opt.aa = el.value !== "Low";
        opt.bloom = opt.shadows;
        settings(back);
      }
      adaptive = 1;
      resize();
      write("options", opt);
    };
    row.append(el);
    $("#prefs").append(row);
  }
}
function collection(data, back) {
  if (timer.active) holdTime();
  card(
    "Keepsakes",
    "<p>" +
      data.items.join("　·　") +
      "</p><small>Letters " +
      data.letters.length +
      " / 12</small><p>" +
      record.wins.map((i) => endings[i][1]).join("<br>") +
      "</p>",
    [
      ...data.letters.map((i) =>
        btn("Age " + (i + 7), () =>
          card("Age " + (i + 7), "<p>" + lettersText[i] + "</p>", [
            btn("Back", () => collection(data, back)),
          ]),
        ),
      ),
      btn("Back", back),
    ],
  );
}
function journal() {
  holdTime();
  card(
    "Journal",
    "<p>" + s.log.slice().reverse().join("<br><br>") + "</p>",
    [btn("Close", resume)],
    chapters[chapter(s.n)],
  );
}
function map() {
  holdTime();
  let dots = [
    [-12, 0, "Home"],
    [-13, -13, "School"],
    [0, -15, "Temple"],
    [13, -8, "Banyan"],
    [11, 5, "Well"],
    [0, 0, "Bhogi"],
    [0, 30, "Entrance"],
    [0, -24, "Canal"],
  ];
  const spot = (x, z, c, r = 5) =>
    '<circle cx="' +
    (260 + x * 6) +
    '" cy="' +
    (220 + z * 5) +
    '" r="' +
    r +
    '" fill="' +
    c +
    '"/>';
  card(
    "Velugupalli",
    '<svg id="chart" viewBox="0 0 520 450"><path d="M0 100H520" stroke="#3a7285" stroke-width="24"/><path d="M260 435V55M125 220H390" stroke="#846648" stroke-width="14"/>' +
      dots
        .map(
          ([x, z, l]) =>
            spot(x, z, "#e9bc79") +
            '<text x="' +
            (260 + x * 6) +
            '" y="' +
            (208 + z * 5) +
            '" fill="white" text-anchor="middle">' +
            l +
            "</text>",
        )
        .join("") +
      (s.n >= 29
        ? letters
            .map((o, i) =>
              s.letters.includes(i)
                ? ""
                : spot(o.position.x, o.position.z, "#ffdf73", 3),
            )
            .join("")
        : "") +
      spot(...goal(), "#ff802e", 9) +
      spot(pos.x, pos.z, "#74fffa", 6) +
      "</svg><small>Teal · You　 Amber · Goal　 Gold · Letter</small><p></p>",
    [btn("Close", resume)],
  );
}
function hint() {
  holdTime();
  card(
    tasks[s.n][2],
    "<p>" + tasks[s.n][3] + "</p>",
    [
      btn("Resume", resume),
      btn("Map", map),
      btn("Controls", () => controls(resume)),
    ],
    chapters[chapter(s.n)],
  );
}
function pause() {
  holdTime();
  card(
    "Paused",
    "<p>" +
      tasks[s.n][2] +
      "</p><small>Play time　" +
      timer.display +
      "</small>",
    [
      btn("Resume", resume, "primary"),
      btn("Hint", hint),
      btn("Controls", () => controls(pause)),
      btn("Settings", () => settings(pause)),
      btn("Restart checkpoint", () => restore(read("save", s))),
      btn("Main menu", menu),
    ],
  );
}
function play() {
  timer.set(true);
  sound.endLine();
  sound.underscore(s.n);
  interact = null;
  mode = "walk";
  hud.hidden = false;
  panel.hidden = true;
  keys = {};
  dialogNext = null;
  if (!document.pointerLockElement)
    screenCanvas.requestPointerLock?.()?.catch(() => {});
}
function resume() {
  play();
}
function movie(lines, done) {
  let i = 0;
  function next() {
    sound.endLine();
    if (i >= lines.length) {
      dialogNext = null;
      done();
      return;
    }
    let [name, body] = lines[i++];
    sceneLine = i;
    show(
      "movie",
      "<article><small>" +
        (opt.subtitles ? name : "") +
        "</small><p>" +
        body +
        "</p></article>",
    );

    let still =
      s.end === 1
        ? 0
        : s.n === 0 && i <= 5
          ? i <= 2
            ? 0
            : 1
          : [4, 15].includes(s.n)
            ? 2
            : s.n === 35 && s.end == null
              ? 3
              : -1;
    if (still >= 0)
      panel.insertAdjacentHTML(
        "afterbegin",
        '<div class="still" style="background-position:' +
          (still % 2 ? "right" : "left") +
          " " +
          (still >= 2 ? "bottom" : "top") +
          '"></div>',
      );
    if (!s.log.includes(body)) s.log.push(body);
    if (s.end === 3 && i === 2) {
      sound.tone(860, 0.076, 0.16);
      setTimeout(() => sound.tone(1083, 0.07, 0.12), 460);
    } else sound.tone(227, 0.47, 0.069, 132, true);
    buttons($("article"), [
      btn("Continue　E", next),
      btn("Replay voice　V", () => sound.perform(body, $("article")), "replay"),
      btn("Skip　Esc", () => {
        dialogNext = null;
        done();
      }),
    ]);
    $("article .replay").hidden = true;
    sound.perform(body, $("article"));
    dialogNext = next;
  }
  next();
}
const pickups = {
  7: "Broken cricket bat",
  8: "Wristwatch",
  9: "Silver anklet",
  10: "Red kite",
};
function begin(i) {
  timer.reset();
  timer.set(true);
  s = fresh();
  s.n = starts[i];
  sound.underscore(s.n, true);
  flight = chase = loop = null;
  for (let [id, name] of Object.entries(pickups))
    if (s.n > +id) {
      s.items.push(name);
      s.memories++;
    }
  if (s.n > 14) s.draw = 7;
  pos.set(0, 0, i === 1 ? 38 : i ? 8 : 41);
  yaw = pitch = 0;
  if (i >= 7 && i <= 8) pos.set(0, 0, -18);
  if (i === 7) loop = new Loop();
  save();
  if (!i)
    movie(intro, () => {
      play();
      toast("WASD · Walk　 Mouse · Look　 E · Interact　 Tab · Hint");
    });
  else play();
}
function restore(data) {
  timer.reset(data.elapsed);
  timer.set(true);
  s = structuredClone(data);
  sound.underscore(s.n, true);
  pos.fromArray(data.pos || [0, 0, 8]);
  if ((s.n === 20 || s.n === 21) && blocked(pos.x, pos.z))
    pos.set(1.8, 0.2, -18.65);
  yaw = data.yaw || 0;
  pitch = data.pitch || 0;
  flight = chase = null;
  loop = s.n === 22 ? new Loop() : null;
  if (loop) {
    pos.set(0, 0, -18);
    loop.tapes = (s.tapes || [])
      .filter(
        (t) => t.frames?.length > 0 && ["Lever", "Wheel"].includes(t.action),
      )
      .slice(0, 2);
  }
  delete s.tapes;
  jump = 0;
  velocity.set(0, 0, 0);
  play();
}
function advance() {
  s.n++;
  save();
  play();
  if (starts.includes(s.n)) {
    sound.bell();
    toast(chapters[chapter(s.n)]);
  }
}
function tell(after = advance) {
  if (s.n === 3) sound.effect("key", 0.4, -0.14);
  if (s.n === 33) sound.effect("bronze", 0.62);
  movie(scenes[s.n], after);
}
function puzzleHint(message) {
  const description = document.querySelector("section p");
  if (!description || description.querySelector(".clue")) return;
  const hint = document.createElement("span");
  hint.className = "clue";
  hint.textContent = message;
  description.append(hint);
}
function quiz(title, text, options, answer, done, extra = false) {
  const again = () =>
    card(
      title,
      "<p>" + text + "</p>",
      [
        ...options.map((a, i) =>
          btn(a, () => {
            if (i === answer) {
              sound.bell();
              done(true);
            } else if (extra) done(false);
            else
              card("Look again", "<p>The memory slips away. " + text + "</p>", [
                btn("Try again", again),
              ]);
          }),
        ),
        btn("Hint", () =>
          puzzleHint(
            {
              7: "Ravi was present. Anjali was excused. Check the last name on the register.",
              8: "The short hand has just passed four. Three marks five minutes each, then two more.",
              10: "Rule five was the yearly meeting. Rule four was about parting.",
            }[s.n],
          ),
        ),
        btn("Leave", play),
      ],
      "Interactive memory",
    );
  again();
}
function keepsake() {
  let n = s.n;
  const keep = (success) => {
    if (n === 10) s.agreement = success;
    s.items.push(pickups[n]);
    s.memories++;
    advance();
    toast("Recovered · " + pickups[n]);
  };
  if (n === 7)
    tell(() =>
      quiz(
        "Mark the register",
        "Whose name should Ravi circle as absent?",
        ["Anjali", "Arjun", "Ravi"],
        1,
        keep,
      ),
    );
  if (n === 8)
    tell(() =>
      quiz(
        "Set the watch",
        "Each mark is a minute. The long hand is two marks past three.",
        ["3:12", "4:15", "4:17"],
        2,
        keep,
      ),
    );
  if (n === 9)
    rhythm("Wind the rope", "Pull", () =>
      tell(() => {
        chase = 0;
        yaw = 2.61;
        pitch = 0;
        art.shadow.position.set(13, 0, 2);
        art.shadow.userData.next = 0;
        sound.bark();
        play();
      }),
    );
  if (n === 10)
    tell(() =>
      quiz(
        "Sign the agreement",
        "What was rule four?",
        [
          "Meet every Sankranti",
          "Never leave without goodbye",
          "Become a pilot",
        ],
        1,
        keep,
      ),
    );
}
function rhythm(title, action, done) {
  let count = 0;
  function pull() {
    if (Math.abs(Math.sin(t * 2.16)) < 0.36) {
      count++;
      sound.bell();
      if (count === 3) {
        done();
        return;
      }
    } else sound.tone(120);
    $("#count").textContent = count + " / 3";
  }
  card(
    title,
    '<p>Act when the bead crosses the gold centre. <span id="count">0 / 3</span></p><div style="position:relative;background:linear-gradient(90deg,#415366 32%,#e4b451 32% 68%,#415366 68%);height:5px;margin:40px"><span id="bead" style="position:absolute;top:-10px">◆</span></div>',
    [
      btn(action + "　E", pull),
      btn("Hint", () =>
        puzzleHint(
          "Watch the bead for a full swing. Press E once each time it crosses the middle.",
        ),
      ),
      btn("Reset", () => rhythm(title, action, done)),
      btn("Leave", () => {
        dialogNext = null;
        play();
      }),
    ],
  );
  dialogNext = pull;
}
function offer(left = Object.values(pickups)) {
  if (!left.length) {
    sound.bell();
    tell();
    return;
  }
  let order = [2, 0, 3, 1],
    i = 4 - left.length,
    correct = Object.values(pickups)[order[i]];
  card(
    "The Bhogi fire",
    "<p>" +
      [
        "What rang from the well?",
        "What broke at the school?",
        "What did we promise to fly?",
        "What stopped at 4:17?",
      ][i] +
      "</p>",
    [
      ...left.map((a) =>
        btn(a, () => {
          if (a === correct) {
            sound.tone(0, 0.7);
            offer(left.filter((v) => v !== a));
          } else offer();
        }),
      ),
      btn("Hint", () =>
        puzzleHint(
          [
            "The sound came from a silver ornament.",
            "Look for the cricket equipment.",
            "Think of the red paper in the banyan.",
            "The hands have stayed still for twelve years.",
          ][i],
        ),
      ),
      btn("Reset", () => offer()),
      btn("Leave", play),
    ],
    i + " / 4 offerings",
  );
}
function muggu() {
  let last = s.n === 31,
    i = last ? 5 : s.draw;
  card(
    symbols[i][0],
    '<canvas id="pattern" width="460" height="460"></canvas><p>Trace every line once. Drag or click from dot to dot and close the shape.</p>',
    [],
    last ? "The final Muggu" : "Living Muggu　" + (i + 1) + " / 7",
  );
  let reset = drawPuzzle(
    $("#pattern"),
    i,
    () => {
      sound.bell();
      if (last) {
        advance();
        return;
      }
      s.draw++;
      s.log.push(symbols[i][1]);
      if (s.draw < 7) save();
      movie(
        [["Memory　" + s.draw + " / 7", symbols[i][1]]],
        s.draw === 7 ? advance : muggu,
      );
    },
    sound.tone,
  );
  buttons($(".actions"), [
    btn("Reset", () => reset()),
    btn("Hint", () => reset(true)),
    btn("Leave", play),
  ]);
}
function fly() {
  card(
    "Catch the wind",
    "<p>A / D　 Steer left and right<br>W　 Release to rise　 ·　 S　 Reel in to descend<br>Keep tension between 7 and 92. Hold inside each gold ring briefly. R restarts the flight.</p>",
    [
      btn(
        "Launch",
        () => {
          sound.effect("paper", 0.23, 0.35);
          flight = new Flight(s.n === 34);
          play();
        },
        "primary",
      ),
      btn("Hint", () =>
        puzzleHint(
          "Aim just short of the ring. Release A or D early and let the wind carry the last metre.",
        ),
      ),
      btn("Back", play),
    ],
  );
}
function choice() {
  timer.set(true);
  let secret =
    s.letters.length === 12 && s.collar && s.agreement && s.memories === 4;
  card("One last kite", "<p>The thread is warm in my hand.</p>", [
    ...[
      "Release the string",
      "Hold on to yesterday",
      "Stay and guard the canal",
      ...(secret ? ["Pass on the watch"] : []),
    ].map((a, i) => btn(a, () => ending(i))),
    btn("Return to the village", play),
  ]);
}
function ending(i) {
  timer.set(true);
  const [name, award, ...lines] = endings[i];
  if (!record.wins.includes(i)) record.wins.push(i);
  write("record", record);
  s.end = i;
  sound.underscore(i === 1 ? 18 : 34, true);
  movie(
    lines.map((line) => [name, line]),
    () => {
      sound.bell();
      holdTime();
      card(
        name,
        name === award
          ? "<p>Twelve letters. One watch. A promise kept.</p>"
          : "<p>" + award + "</p>",
        [
          btn("Credits", credits),
          btn("Choose again", () => {
            delete s.end;
            choice();
          }),
        ],
        "Achievement unlocked　·　" + timer.display,
      );
    },
  );
}
const escapePath = [
  [6.2, 8],
  [3.8, 13],
  [3.7, 19],
];
function goal() {
  if (chase !== null && chase !== undefined) return escapePath[chase];
  if (s.n === 22) {
    let has = (a) => loop.tapes.some((t) => t.action === a);
    return !has("Lever") ? [8, -19.8] : !has("Wheel") ? [-7, -19.5] : [0, -30];
  }
  if (s.n === 32 && s.lamps) return [3, -10];
  if (s.n === 29 && s.letters.length < 12 && distance(12, -6) > 3) {
    let near = letters
      .filter((_, i) => !s.letters.includes(i))
      .sort(
        (a, b) => pos.distanceTo(a.position) - pos.distanceTo(b.position),
      )[0];
    return [near.position.x, near.position.z];
  }
  return tasks[s.n].slice(0, 2);
}
const distance = (x, z) => Math.hypot(pos.x - x, pos.z - z);
function use() {
  if (mode !== "walk" || flight || chase != null) return;
  if (interact) {
    interact();
    return;
  }
  if (
    distance(art.dog.position.x, art.dog.position.z) < 2.6 &&
    art.dog.visible
  ) {
    sound.bark();
    toast("Bujji turns towards the next clue.");
    return;
  }
  toast("Approach the gold diamond　·　Tab for a hint");
}
function action() {
  let n = s.n;
  if (n >= 7 && n <= 10) {
    keepsake();
    return;
  }
  switch (n) {
    case 11:
      offer();
      break;
    case 14:
    case 31:
      muggu();
      break;
    case 16:
      pos.set(-12, 5.09, 0);
      yaw = 0;
      pitch = 0;
      advance();
      break;
    case 17:
    case 34:
      fly();
      break;
    case 19:
      if (!sound.effect("submerge", 0.7)) sound.tone(0, 1.5);
      tell(() => {
        sound.effect("storm", 0.56, 0.22);
        pos.set(1.8, 0.2, -18.65);
        advance();
      });
      break;
    case 21:
      tell(() => {
        loop = new Loop();
        pos.set(0, 0, -18);
        advance();
      });
      break;
    case 22:
      if (loop.open && !loop.hold && pos.z < -28.6) {
        loop = null;
        advance();
      } else toast("Wait for both mechanisms, then enter the chamber.");
      break;
    case 24:
      sound.bark();
      tell();
      break;
    case 29:
      if (s.letters.length < 12)
        card(
          "Chinni is waiting",
          "<p>You found " +
            s.letters.length +
            " of twelve letters. You can still look for more before choosing an ending.</p>",
          [btn("Stay", play), btn("Continue", () => tell())],
        );
      else tell();
      break;
    case 32:
      sound.bell();
      if (s.lamps) {
        advance();
      } else {
        s.lamps++;
        save();
        toast("West lamps lit · Cross to the east row");
      }
      break;
    case 33:
      rhythm("Call the wind", "Ring bell", () => tell());
      break;
    case 35:
      tell(choice);
      break;
    default:
      tell();
  }
}
function resetLoop() {
  if (!loop) return;
  const recorded = !!loop.hold;
  loop.reset();
  pos.set(0, 0, -18);
  yaw = pitch = 0;
  keys = {};
  velocity.set(0, 0, 0);
  if (recorded) save();
  sound.bell();
  toast("New loop　·　" + loop.tapes.length + " echoes");
}
function events() {
  let [x, z] = goal(),
    dist = distance(x, z),
    n = s.n;
  interact = null;
  let prompt = "";
  if (dist < 2.55 && (n !== 29 || distance(12, -6) < 2.55)) {
    interact = action;
    prompt = tasks[n][2];
  }
  if (n === 22) {
    if (loop.hold) {
      interact = null;
      prompt = "Holding " + loop.hold + "　·　R to record echo";
    } else
      for (let [a, b, id] of [
        [8, -19.8, "Lever"],
        [-7, -19.5, "Wheel"],
      ])
        if (distance(a, b) < 2.4) {
          prompt = "Hold " + id;
          interact = () => {
            loop.use(id);
            sound.tone(178, 0.72);
          };
        }
  }
  if (n >= 25 && !s.collar && distance(1, -28) < 2.2) {
    prompt = "Take Bujji’s collar";
    interact = () => {
      s.collar = true;
      s.items.push("Red collar");
      sound.bark();
      save();
      toast("Red collar collected");
    };
  }
  if (n >= 29)
    letters.forEach((a, i) => {
      if (
        !s.letters.includes(i) &&
        distance(a.position.x, a.position.z) < 1.94
      ) {
        prompt = "Letter · Age " + (i + 7);
        interact = () => {
          s.letters.push(i);
          save();
          movie([["Chinni　•　Age " + (i + 7), lettersText[i]]], play);
        };
      }
    });
  if (chase != null) {
    prompt = "Sprint through the lamps　·　Shift";
    interact = null;
  }
  const footer = $("footer"),
    text = prompt ? (interact ? "[ E ]　" : "") + prompt : "";
  if (footer.textContent !== text) footer.textContent = text;
  let v = V(x, 1.63, z).project(cam);
  let marker = $("#marker");
  if (marker.hidden !== dist < 1.14) marker.hidden = dist < 1.14;
  marker.style.left =
    limit(v.z > 1 ? (v.x < 0 ? 97 : 3) : 50 + 50 * v.x, 4, 96) + "%";
  marker.style.top = limit(v.z > 1 ? 50 : 50 - 50 * v.y, 18, 78) + "%";
  if (marker.dataset.distance != Math.ceil(dist)) {
    marker.dataset.distance = Math.ceil(dist);
    marker.innerHTML = "◇<span>" + Math.ceil(dist) + " m</span>";
  }
}
function walk(dt) {
  let n = s.n;
  yaw += dt * 1.84 * (+!!keys.ArrowLeft - +!!keys.ArrowRight);
  pitch = limit(pitch + dt * (+!!keys.ArrowUp - +!!keys.ArrowDown), -1.4, 1.4);
  let speed = keys.KeyC ? 1.74 : keys.ShiftLeft || keys.ShiftRight ? 6.7 : 3.65;
  let move = V(+!!keys.KeyD - +!!keys.KeyA, 0, +!!keys.KeyS - +!!keys.KeyW)
    .normalize()
    .multiplyScalar(speed)
    .applyAxisAngle(V(0, 1, 0), yaw);
  velocity.lerp(move, 1 - Math.exp(-dt * 14));
  function solid(x, z) {
    if (n === 17) return Math.abs(x + 12) > 3.94 || Math.abs(z) > 3.5;
    return (
      blocked(x, z) ||
      (n < 4 && Math.abs(x + 12) < 1.1 && Math.abs(z - 3) < 0.39) ||
      (n < 3 && Math.abs(x + 3) < 1.24 && Math.abs(z - 34) < 2.38) ||
      (z < -28.55 && Math.abs(x) < 2 && (n < 22 || (n === 22 && !loop.open)))
    );
  }
  if (!loop?.hold) {
    let x = pos.x + velocity.x * dt,
      z = pos.z + velocity.z * dt;
    if (!solid(x, pos.z)) pos.x = x;
    if (!solid(pos.x, z)) pos.z = z;
  }
  if (n === 0 && pos.z < 32) {
    pos.set(0, 0, 41);
    velocity.set(0, 0, 0);
    toast("The road repeats · Stop beside the car and press E in the shadow");
    sound.tone(73, 1.5, 0.18, 28);
  }
  let ground =
    n === 17
      ? 5.13 - 0.39 * Math.abs(pos.z)
      : Math.abs(pos.x) < 4.5 && Math.abs(pos.z + 15) < 4
        ? limit(
            (4 - Math.max(Math.abs(pos.z + 15), Math.abs(pos.x) - 0.5)) * 0.54,
            0,
            0.72,
          )
        : Math.abs(pos.x) < 1.8 && Math.abs(pos.z + 24) < 4
          ? 0.12
          : (Math.abs(pos.x + 12) < 4.4 && Math.abs(pos.z - 0.5) < 4.2) ||
              (Math.abs(pos.x + 13) < 4.4 && Math.abs(pos.z + 12.5) < 4.2)
            ? 0.22
            : 0;
  jump -= dt * 13;
  pos.y += jump * dt;
  if (pos.y <= ground) {
    pos.y = ground;
    jump = keys.Space ? 4.16 : 0;
  }
  let moving = velocity.length() > 1 && !loop?.hold && pos.y <= ground;
  if (moving) {
    foot += dt * speed;
    if (foot > 1.83) {
      foot = 0;
      sound.tone(ground ? 172 : 0, 0.14, 0.047, 59);
    }
  }
  cam.position.copy(pos);
  cam.position.y +=
    (keys.KeyC ? 1.04 : 1.63) +
    (opt.motion || !moving ? 0 : Math.sin(foot * 3.43) * 0.034);
  cam.rotation.set(pitch, yaw, 0, "YXZ");
  cam.updateMatrixWorld();
  if (loop) {
    loop.step(dt, pos, yaw, pitch, art.echoes);
    obj.handle.rotation.z = loop.active.has("Lever") ? 1 : 0;
    obj.wheel.rotation.z = loop.active.has("Wheel") ? t * 2 : 0;
    if (loop.time >= 60) {
      resetLoop();
      return;
    }
  }
  if (chase != null) {
    if (distance(...goal()) < 2.38) {
      sound.bell();
      chase++;
      if (chase === 3) {
        chase = null;
        s.items.push(pickups[9]);
        s.memories++;
        advance();
        toast("The shadow retreats. Follow Bujji.");
        return;
      }
    }
    let a = art.shadow;
    a.userData.state = visible(a.position, pos) ? "pursuing" : "investigating";
    guide(
      a,
      V(pos.x, 0, pos.z),
      a.userData.state === "pursuing" ? 2.9 : 2.1,
      dt,
      t,
    );
    if (pos.distanceTo(a.position) < 0.91) {
      pos.set(9, 0, 6.6);
      a.position.set(14, 0, 2);
      yaw = 2.76;
      chase = 0;
      toast("Try again · Follow the lamps south");
    }
  }
  events();
}
function companions(dt) {
  let n = s.n,
    menu = mode === "menu" || mode === "loading",
    d = art.dog,
    b = art.shadow;
  d.visible = !menu && ((n >= 5 && n <= 24) || s.end === 0 || s.end === 3);
  b.visible = !menu && (chase != null || [4, 9, 21, 23, 24, 25].includes(n));
  if (chase == null)
    b.position.set(
      ...(n === 4
        ? [-14, 0.22, -1]
        : n === 9
          ? [15, 0, 0]
          : n === 25
            ? [0, 0.72, -14]
            : n >= 23
              ? [0, 0, -28]
              : [-5, 0, -19]),
    );
  if (n === 7 || n === 8) {
    if (b.userData.stage !== n) {
      b.position.set(n === 7 ? -7 : 13, 0, n === 7 ? -7 : 2);
      b.userData.stage = n;
    }
    let gap = b.position.distanceTo(pos);
    b.userData.state =
      gap < 6
        ? "retreating"
        : visible(b.position, pos)
          ? "observing"
          : "stalking";
    b.visible = gap > 3.2 && gap < 22;
    if (mode === "walk" && b.userData.state !== "observing") {
      let direction = pos.clone().sub(b.position).normalize();
      if (gap < 6) direction.negate();
      guide(
        b,
        b.position.clone().addScaledVector(direction, 5),
        gap < 6 ? 3 : 1.15,
        dt,
        t,
      );
    }
  }
  if (!d.visible) return;
  if (mode === "movie" && [5, 24].includes(n)) {
    const aim = n === 24 ? -2.85 : 0.48,
      diff = aim - d.rotation.y;
    d.rotation.y +=
      Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 5));
  }
  if (n === 5) d.position.set(-9, 0.23, 4.53);
  else if (n === 24) d.position.set(0.5, 0.1, -27.8);
  else if (s.end != null) d.position.set(11, 0, -6);
  else if (mode === "walk" && !flight && n !== 17) {
    let [x, z] = goal(),
      target = V(x, 0, z).sub(pos).normalize().multiplyScalar(2.25).add(pos);
    target.y = 0;
    target.z = Math.max(-19.4, target.z);
    target.x += 0.6;
    let dist = d.position.distanceTo(target);
    if (blocked(target.x, target.z))
      target.set(pos.x, 0, Math.max(-19.3, pos.z));
    if (dist > 16 && !blocked(target.x, target.z)) {
      d.position.copy(target);
      d.userData.next = 0;
    }
    guide(d, target, 5.3, dt, t);
    d.position.y = dist > 0.5 ? Math.abs(Math.sin(t * 9)) * 0.073 : 0;
    if (distance(x, z) < 4 && aim !== n) {
      aim = n;
      sound.bark(
        ((d.position.x - pos.x) * Math.cos(yaw) -
          (d.position.z - pos.z) * Math.sin(yaw)) *
          0.35,
      );
    }
  }
}
function flying(dt) {
  cam.position.set(...(s.n === 17 ? [-12, 6.75, 0] : [10, 4.6, -6]));
  cam.rotation.set(0.39, 0, 0);
  $("#marker").hidden = true;
  if (flight.step(dt, keys, art, cam)) {
    sound.bell();
    if (flight.index === flight.targets.length) {
      flight = null;
      tell(() => {
        if (s.n === 17) pos.set(-10, 0, 5.26);
        advance();
      });
      return;
    }
  }
  $("footer").textContent =
    "A / D　Steer　　 W　Release　　 S　Reel　　 R　Restart";
  $("aside").textContent =
    "Rings " +
    flight.index +
    " / 6\nWind " +
    (flight.wind < 0 ? "← " : "→ ") +
    Math.abs(flight.wind).toFixed(1) +
    " m/s\nTension " +
    Math.round(flight.tension) +
    "%";
}
function heads() {
  let n = s.n,
    c = chapter(n);
  let taskHTML =
    "<small>" +
    chapters[c] +
    "</small><b>" +
    (chase != null ? "Escape the shadow　" + chase + " / 3" : tasks[n][2]) +
    "</b>";
  if ($("#task").dataset.last !== taskHTML) {
    $("#task").dataset.last = taskHTML;
    $("#task").innerHTML = taskHTML;
  }
  let statusText =
    (loop
      ? "00:" +
        String(Math.ceil(60 - loop.time)).padStart(2, "0") +
        "　·　R reset\n" +
        ["Lever", "Wheel"]
          .map((a) => a + " " + (loop.active?.has(a) ? "◆" : "◇"))
          .join("　") +
        "\n" +
        (loop.open ? "Gate open" : "Gate closed")
      : n >= 29
        ? s.letters.length + " / 12 letters"
        : n >= 6 && n <= 11
          ? s.memories + " / 4 memories"
          : "Tab　Hint　 ·　 M　Map") +
    (opt.fps ? "\n" + Math.round(frameRate) + " FPS" : "");
  if ($("aside").textContent !== statusText)
    $("aside").textContent = statusText;
}
function look(e) {
  if (mode !== "walk" || flight || (!document.pointerLockElement && !drag))
    return;
  let f = 0.0005 + 0.000032 * opt.sensitivity;
  yaw -= e.movementX * f;
  pitch = limit(pitch - e.movementY * f, -1.4, 1.4);
}
document.onmousemove = look;
screenCanvas.onmousedown = (e) => {
  if (mode !== "walk") return;
  drag = true;
  if (e.button === 0 && document.pointerLockElement) use();
  else if (e.button === 2) toast(inspect() || tasks[s.n][3]);
};
window.onmouseup = () => (drag = false);
window.oncontextmenu = (e) => e.preventDefault();
document.onpointerlockchange = () => {
  let was = locked;
  locked = !!document.pointerLockElement;
  // Capture may finish after the player already opened a menu.
  if (locked && mode !== "walk") {
    document.exitPointerLock();
    return;
  }
  if (was && !locked && mode === "walk" && document.hasFocus()) pause();
};
window.onblur = () => {
  keys = {};
  if (mode === "walk") pause();
};
window.onkeyup = (e) => (keys[e.code] = false);
window.onkeydown = (e) => {
  let k = e.code;
  if (k === "Tab") e.preventDefault();
  if (e.repeat) return;
  if (mode === "movie") {
    if (k === "Escape") $("article button:last-child").click();
    else if (k === "KeyV") $("article .replay:not([hidden])")?.click();
    else if (["KeyE", "Enter", "Space"].includes(k)) dialogNext?.();
    return;
  }
  if (mode === "card") {
    if ($("#bead") && k === "KeyE") dialogNext?.();
    if (k === "Escape") {
      let b = [...document.querySelectorAll(".actions button")].find((b) =>
        [
          "Back",
          "Resume",
          "Close",
          "Leave",
          "Stay",
          "Return to the village",
          "Main menu",
        ].includes(b.textContent),
      );
      b?.click();
    }
    return;
  }
  if (mode !== "walk") return;
  keys[k] = true;
  if (k === "KeyE") use();
  if (k === "Escape") pause();
  if (k === "KeyF") lantern = !lantern;
  if (k === "KeyM") map();
  if (k === "Tab") hint();
  if (k === "KeyI") collection(s, resume);
  if (k === "KeyJ") journal();
  if (k === "KeyR") {
    if (loop) resetLoop();
    if (flight) flight = new Flight(s.n === 34);
    if (chase != null) {
      chase = null;
      restore(read("save", s));
    }
  }
};
let lastShadow = -1,
  shadowTime = -1;
let last = 0,
  lastQuality = 0;
function frame(now) {
  let raw = (now - last) / 1000,
    dt = limit(raw, 0, 0.075);
  last = now;
  t += dt;
  // Smooth the frame time before inverting so fast frames cannot hide stalls.
  if (raw > 0 && raw < 0.5) frameRate = 1 / (0.96 / frameRate + 0.04 * raw);
  if (now - lastQuality > 6000) {
    lastQuality = now;
    if (frameRate < 27 && adaptive > 0.71) {
      adaptive = Math.max(0.7, adaptive - 0.1);
      resize();
    } else if (frameRate > 48 && adaptive < 1) {
      adaptive = Math.min(1, adaptive + 0.1);
      resize();
    }
  }
  let menuView =
    mode === "menu" || (mode === "card" && panel.dataset.home === "yes");
  if (mode === "menu") panel.dataset.home = "yes";
  if (mode === "walk" || mode === "movie") panel.dataset.home = "no";
  art.echoes.forEach((g) => (g.visible = false));
  if (menuView) {
    cam.position.set(
      -1 + (opt.motion ? 0 : Math.sin(t * 0.18) * 0.61),
      2.04,
      20.6,
    );
    cam.lookAt(-3.67, 3.26, -5);
  }
  if (mode === "movie") {
    let n = s.n;
    if (n === 0) {
      cam.position.set(-0.7, 1.66, 42 - sceneLine * 0.59);
      cam.lookAt(1, 1.79, 29);
    } else if (n === 1) {
      cam.position.set(2, 1.66, 33.8);
      cam.lookAt(2, 2.12, 30);
      obj.sign[0].visible = false;
    } else if (n === 16 || n === 17) {
      cam.position.set(-11.4, 6.83, 0);
      cam.lookAt(0, 8, -14);
    } else if (n === 23) {
      cam.position.set(0, 1.68, -30);
      cam.lookAt(0, 1.44, -32.7);
    } else if (n === 29 || n === 28 || n === 34 || (n === 35 && s.end !== 3)) {
      const close = n === 29 || (n === 28 && sceneLine === 2);
      cam.position.set(...(close ? [11.25, 1.54, -4.38] : [10.5, 1.62, -3.31]));
      cam.lookAt(close ? 12.18 : 12, close ? 1.36 : 1.19, -5.8);
    } else if (n === 6 || n === 11) {
      cam.position.set(2.03, 1.54, 2.07);
      cam.lookAt(2.41, 1.31, 0.61);
    } else if (n === 26) {
      cam.position.set(0.15, 1.92, -11.36);
      cam.lookAt(0.8, 1.61, -13);
    } else if (n === 24) {
      cam.position.set(-0.39, 0.97, -29.36);
      cam.lookAt(0.5, 0.58, -27.8);
    } else if (n === 20) {
      cam.position.set(1.74, 1.98, -19.38);
      cam.lookAt(3, 1.76, -18.34);
    } else if (n === 5) {
      cam.position.set(-8.14, 1.04, 6.53);
      cam.lookAt(-9, 0.77, 5);
    } else if (n === 3) {
      cam.position.set(-9, 1.62, 8);
      cam.lookAt(-12, 1.78, 3);
    } else {
      let [x, z] = tasks[n],
        r = opt.motion ? 0 : 0.22 * Math.sin(t);
      cam.position.set(x + r, 1.66, z + (n === 4 || n === 27 ? 1.73 : 3.3));
      cam.lookAt(x, 1.24, z);
    }
  }
  if (mode === "walk") {
    heads();
    if (flight) flying(dt);
    else walk(dt);
    sound.environment(s.n, pos, t, dt);
  }
  if ($("#bead")) $("#bead").style.left = 50 + 49 * Math.sin(t * 2.16) + "%";
  art.torch.visible = lantern && !menuView;
  obj.trail.visible = chase != null;
  obj.gate.position.y = loop?.open || s.n >= 23 ? 4.5 : 1.5;
  weatherGround(s.n >= 20 && s.n < 28);
  art.weather(t, dt, s, menuView, flight);
  if (s.n === 1 && mode === "movie") {
    obj.sign[0].visible = false;
    obj.sign[1].visible = true;
  }
  companions(dt);
  updateEffects(t, s, mode, sceneLine, opt, menuView);
  if (s.n !== 18 || mode !== "movie") {
    const held = s.n === 28 && mode === "movie";
    obj.red.position.set(held ? 12.81 : 13, held ? 1.44 : 1.69, -5.7);
    obj.red.scale.setScalar(held ? 0.36 : 0.57);
    obj.red.rotation.z = -0.16 + (opt.motion ? 0 : 0.046 * Math.sin(t * 1.8));
  }
  memoryCamera(mode, s, sceneLine, t, opt.motion);
  art.pose(t, dt, s.n, mode === "movie", sceneLine);
  // The sun is stationary. Refresh its depth map at a limited rate as actors move.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = lastShadow !== s.n || t - shadowTime > 0.15;
  if (renderer.shadowMap.needsUpdate) {
    lastShadow = s.n;
    shadowTime = t;
  }
  renderFrame(opt);
  requestAnimationFrame(frame);
}
async function boot() {
  try {
    let loaded = 0;
    const progress = () => {
      loaded++;
      $("progress").value = loaded / 33;
      $("main p").textContent =
        (loaded < 12
          ? "Preparing the roads"
          : loaded < 24
            ? "Opening the houses"
            : "Lighting the village") +
        "　" +
        Math.round((loaded / 33) * 100) +
        "%";
    };
    await Promise.all([
      resources(progress),
      document.fonts.load('600 36px "Noto Serif Telugu"', "అ"),
      load(progress),
    ]);
    $("main p").textContent = "Building the village";
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    build();
    art.initWeather();
    sceneryDetail(opt.quality === "Low");
    initEffects();
    setupMemories();
    $("progress").value = 0.96;
    $("main p").textContent = "Lighting the first morning";
    cam.position.set(-1, 2, 20.6);
    cam.lookAt(-2, 3.34, -5);
    art.weather(0, 0, s, true, false);
    await renderer.compileAsync(scene, cam);
    $("progress").value = 1;
    renderFrame(opt);
    menu();
    if (import.meta.env.DEV)
      window.qa = {
        centerBeat: () => (t = 0),
        step: walk,
        actionKey: use,
        buttons: () => keys,
        resetLoop,
        flyStep: flying,
        get time() {
          return t;
        },
        begin,
        showScene: () => tell(() => play()),
        restore,
        fresh,
        action,
        goal,
        advance,
        ending,
        get state() {
          return {
            s,
            mode,
            pos,
            loop,
            flight,
            chase,
            yaw,
            pitch,
            fps: frameRate,
            calls: renderer.info.render.calls,
          };
        },
        warp(x, z, y = 0, a = 0, b = 0) {
          pos.set(x, y, z);
          yaw = a;
          pitch = b;
        },
        play,
        menu,
        art,
        cam,
        obj,
      };
    requestAnimationFrame(frame);
  } catch (e) {
    console.error(e);
    card(
      "Could not load the village",
      "<p>Check WebGL and your connection, then retry.</p>",
      [btn("Retry", () => location.reload())],
    );
  }
}
boot();
