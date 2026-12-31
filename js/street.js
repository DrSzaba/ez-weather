// The space in front of the picture: where rain and snow land, the season, and now and then
// some birds far off in the sky.

const EZStreet = (() => {
  const rand = (a, b) => a + Math.random() * (b - a);
  function drawBird(c, x, y, s, f, col) {
    const w = Math.sin(f) * 0.9; c.fillStyle = col; c.beginPath(); c.moveTo(x + s * 0.5, y); c.quadraticCurveTo(x, y - s * 0.12, x - s * 0.5, y + s * 0.04); c.quadraticCurveTo(x, y + s * 0.18, x + s * 0.5, y); c.fill();
    c.beginPath(); c.moveTo(x + s * 0.16, y); c.quadraticCurveTo(x - s * 0.1, y - s * 0.8 * w, x - s * 0.5, y - s * 1.05 * w); c.quadraticCurveTo(x - s * 0.24, y - s * 0.2 * w, x - s * 0.2, y + s * 0.05); c.fill();
  }

  class Street {
    constructor() { this.birds = []; this.t = 0; this.next = 3; this.w = 0; this.h = 0; this.env = { phase: "day", month: 6, lat: 40, season: "summer" }; }
    layout(w, h, base) { this.w = w; this.h = h; this.base = base; this.top = base - Math.min(h * 0.16, 150); this.G = base - this.top; }
    setEnv(env) {
      const m = (env.month + (env.lat < 0 ? 6 : 0)) % 12;
      this.env = { ...env, season: Math.abs(env.lat) < 23 ? "green" : m >= 8 && m <= 10 ? "autumn" : m === 11 || m <= 1 ? "winter" : m <= 4 ? "spring" : "summer" };
      this.birds = []; this.next = this.t + rand(2, 6);
    }
    tick(dt) {
      const s = dt / 1000, e = this.env, u = Math.max(0.8, Math.min(1.5, this.w / 1100)); this.t += s;
      if (this.t > this.next) {
        this.next = this.t + rand(24, 45);
        if (!e.wet && !e.snowy && !e.danger && e.phase !== "night" && e.windKmh < 45) {
          const dir = Math.random() < 0.5 ? 1 : -1, y = rand(0.08, 0.3) * this.h, z = rand(5, 9) * u, n = 3 + ((Math.random() * 7) | 0);
          for (let i = 0; i < n; i++) this.birds.push({ x: (dir > 0 ? -30 : this.w + 30) - dir * Math.ceil(i / 2) * z * 3 + rand(-7, 7), y: y + Math.ceil(i / 2) * z * 1.2 * (i % 2 ? 1 : -0.7) + rand(-4, 4), s: z * rand(0.9, 1.1), dir, v: 62 * u, seed: rand(0, 6), beat: rand(7, 9) });
        }
      }
      for (const b of this.birds) b.x += b.v * b.dir * s;
      this.birds = this.birds.filter((b) => b.x > -400 && b.x < this.w + 400);
    }
    drawSky(c) { for (const b of this.birds) { const glide = Math.sin(this.t * 0.7 + b.seed) > 0.55; drawBird(c, b.x, b.y + Math.sin(this.t * 1.1 + b.seed) * 4, b.s * b.dir, glide ? 0.35 : this.t * b.beat + b.seed, this.env.phase === "evening" ? "rgba(30,18,34,.8)" : "rgba(34,42,58,.72)"); } }
  }
  return { Street };
})();
window.EZStreet = EZStreet;
