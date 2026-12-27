import { V } from "./art.js";
export class Loop {
  constructor() {
    this.tapes = [];
    this.reset();
  }
  reset() {
    if (this.hold) {
      this.tapes = this.tapes.filter((a) => a.action !== this.hold);
      this.tapes.push({
        frames: this.frames,
        action: this.hold,
        at: this.timeHeld,
      });
    }
    this.open = false;
    this.active = new Set();
    this.hold = "";
    this.frames = [];
    this.time = 0;
  }
  use(action) {
    this.hold = action;
    this.timeHeld = this.time;
  }
  step(dt, p, yaw, pitch, ghosts) {
    this.time += dt;
    this.frames.push([this.time, p.x, p.z, yaw, pitch, this.hold, p.y]);
    this.active = new Set([this.hold]);
    this.tapes.forEach(({ frames, action, at }, i) => {
      // Time is monotone within a take. A binary lookup bounds replay cost on fast displays.
      let low = 0,
        j = frames.length - 1;
      while (low < j) {
        let mid = (low + j) >> 1;
        if (frames[mid][0] < this.time) low = mid + 1;
        else j = mid;
      }
      let b = frames[j],
        a = frames[Math.max(0, j - 1)];
      let f = Math.min(1, Math.max(0, (this.time - a[0]) / (b[0] - a[0] || 1))),
        g = ghosts[i];
      g.visible = true;
      g.position.set(
        a[1] + (b[1] - a[1]) * f,
        a[6] + (b[6] - a[6]) * f,
        a[2] + (b[2] - a[2]) * f,
      );
      g.rotation.y = Math.PI + a[3] + (b[3] - a[3]) * f;
      g.rotation.x = -b[4] * 0.15;
      if (this.time >= at) this.active.add(action);
    });
    this.open = this.active.has("Wheel") && this.active.has("Lever");
  }
}
export class Flight {
  constructor(final) {
    this.final = final;
    this.x = 0;
    this.y = 3;
    this.t = 0;
    this.index = 0;
    this.tension = 42;
    this.v = 0;
    this.hold = 0;
    this.targets = [
      [-6, 7],
      [5, 10],
      [1, 14],
      [-7, 12],
      [6, 15],
      [0, 17],
    ];
  }
  step(dt, keys, art, cam) {
    this.t += dt;
    this.wind = 2.1 * Math.sin(this.t * 0.76) + 1.2 * Math.cos(this.t * 0.24);
    let side = +!!keys.KeyD - +!!keys.KeyA,
      rise = +!!keys.KeyW - +!!keys.KeyS;
    this.v += (side * 6 + this.wind - this.v) * dt * 3;
    this.x = Math.max(-13, Math.min(13, this.x + this.v * dt));
    this.tension = Math.max(
      0,
      Math.min(
        100,
        this.tension + dt * (Math.abs(this.wind) * 3 - rise * 17 - 3),
      ),
    );
    this.y = Math.max(
      1,
      Math.min(
        19,
        this.y +
          dt *
            (rise * 4 +
              Math.cos(this.t) * 0.46 -
              (this.tension < 7 || this.tension > 92 ? 2 : 0)),
      ),
    );
    if (this.tension < 3 || this.tension > 97) {
      this.tension = 45;
      this.y = Math.max(1, this.y - 2);
    }
    let [x, y] = this.targets[this.index];
    art.ring.position.copy(cam.position).add(V(x, y, -24));
    art.lead.position.copy(cam.position).add(V(this.x, this.y, -24));
    art.lead.rotation.set(-0.22, -0.11 * this.v, -0.1 * this.v);
    art.chaser.position
      .copy(cam.position)
      .add(
        V(9 * Math.cos(this.t * 0.43), 10 + 6 * Math.sin(this.t * 0.34), -31),
      );
    art.chaser.rotation.z = 0.46 * Math.sin(this.t);
    if (Math.hypot(x - this.x, y - this.y) < 1.65) this.hold += dt;
    else this.hold = 0;
    if (this.hold > 0.36) {
      this.hold = 0;
      this.index++;
      return true;
    }
  }
}
export const symbols = [
  [
    "Sun",
    "The sun on the brass plate. Ammamma shows me how to catch its reflection.",
    [
      [0, -3],
      [1, -1],
      [3, 0],
      [1, 1],
      [0, 3],
      [-1, 1],
      [-3, 0],
      [-1, -1],
    ],
  ],
  [
    "Moon",
    "Chinni insists the moon follows our bicycle home.",
    [
      [0, -3],
      [-1, -1],
      [-1, 1],
      [1, 2],
      [3, 2],
      [0, 3],
      [-2, 2],
      [-3, 0],
      [-2, -2],
    ],
  ],
  [
    "River",
    "We float paper boats under the bridge. Mine always lists to port.",
    [
      [-3, -1],
      [-1, -2],
      [1, -1],
      [3, -2],
      [3, 1],
      [1, 2],
      [-1, 1],
      [-3, 2],
    ],
  ],
  [
    "Cow",
    "Ravi ties bells on Lakshmi. We hear her coming before we see her.",
    [
      [-3, -3],
      [-1, -1],
      [1, -1],
      [3, -3],
      [2, 1],
      [1, 3],
      [-1, 3],
      [-2, 1],
    ],
  ],
  [
    "Kite",
    "A red scrap of paper. Her first crooked knot.",
    [
      [0, -3],
      [2, -1],
      [0, 2],
      [-2, -1],
      [2, -1],
      [0, 3],
      [-2, -1],
    ],
  ],
  [
    "Lamp",
    "One lamp at every door. Two at ours.",
    [
      [0, -3],
      [1, -1],
      [0, 0],
      [3, 0],
      [1, 2],
      [-1, 2],
      [-3, 0],
      [0, 0],
      [-1, -1],
    ],
  ],
  [
    "Lotus",
    "Amma turns the folded leaf over. There is a place for me.",
    [
      [0, -3],
      [1, -1],
      [3, -2],
      [2, 1],
      [0, 2],
      [-2, 1],
      [-3, -2],
      [-1, -1],
    ],
  ],
];
export function drawPuzzle(canvas, index, finish, tone) {
  let c = canvas.getContext("2d"),
    points = symbols[index][2].map(([x, y]) => [230 + 60 * x, 230 + 60 * y]);
  const key = (p) => p.join(","),
    edges = points.map((p, i) => [
      key(p),
      key(points[(i + 1) % points.length]),
    ]);
  let path = [],
    used = [];
  function paint(hint = false) {
    c.clearRect(0, 0, 460, 460);
    c.lineCap = "round";
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) {
        c.fillStyle = "#ffffff42";
        c.beginPath();
        c.arc(230 + i * 60, 230 + j * 60, 2, 0, 7);
        c.fill();
      }
    edges.forEach(([a, b], i) => {
      let done = used.includes(i);
      c.strokeStyle = done ? "#ffcc68" : "#ffeabd70";
      c.lineWidth = done ? 9 : 4;
      c.beginPath();
      c.moveTo(...a.split(","));
      c.lineTo(...b.split(","));
      c.stroke();
    });
    for (let p of points) {
      c.fillStyle =
        key(p) === path.at(-1)
          ? "#e36a31"
          : hint && key(p) === key(points[path.length % points.length])
            ? "#45ffc9"
            : "#fff0cf";
      c.beginPath();
      c.arc(...p, 11, 0, 7);
      c.fill();
    }
  }
  function trace(e) {
    let b = canvas.getBoundingClientRect(),
      p = points.find(
        ([x, y]) =>
          Math.hypot(
            x - ((e.clientX - b.left) * 460) / b.width,
            y - ((e.clientY - b.top) * 460) / b.height,
          ) < 21,
      );
    if (!p || key(p) === path.at(-1)) return;
    if (path.length) {
      let i = edges.findIndex(
        (a, i) =>
          !used.includes(i) && a.includes(path.at(-1)) && a.includes(key(p)),
      );
      if (i < 0) {
        tone(118);
        return;
      }
      used.push(i);
    }
    path.push(key(p));
    paint();
    tone(380 + used.length * 45);
    if (used.length === edges.length) {
      canvas.onpointerdown = canvas.onpointermove = null;
      finish();
    }
  }
  canvas.onpointerdown = trace;
  canvas.onpointermove = (e) => {
    if (e.buttons) trace(e);
  };
  paint();
  return (hint = false) => {
    if (!hint || !path.every((a, i) => a === key(points[i]))) {
      path = [];
      used = [];
    }
    paint(hint);
  };
}
