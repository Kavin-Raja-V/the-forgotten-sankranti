// Keep elapsed time separate from simulation time and checkpoint position.
// A monotonic clock includes long frames but excludes hidden tabs and menus.
export class Playtime {
  constructor(now = () => performance.now()) {
    this.now = now;
    this.reset();
  }
  reset(ms = 0) {
    this.total = Number.isFinite(ms) && ms > 0 ? ms : 0;
    this.active = false;
    this.since = null;
  }
  get ms() {
    return Math.round(
      this.total + (this.since === null ? 0 : this.now() - this.since),
    );
  }
  set(active, hidden = document.hidden) {
    this.active = active;
    if (active && !hidden) this.since ??= this.now();
    else if (this.since !== null) {
      this.total += this.now() - this.since;
      this.since = null;
    }
  }
  get display() {
    const seconds = Math.floor(this.ms / 1000);
    return [Math.floor(seconds / 60), seconds % 60]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  }
}
