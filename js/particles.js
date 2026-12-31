(() => {
// The weather in front of the picture. Rain, snow and hail fall in depth, land on the street,
// and hit the glass of the screen. Leaves, sun, clouds and mist follow the real wind.

class WeatherFX {
  constructor(canvas, flashEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.flashEl = flashEl;
    this.street = new EZStreet.Street();
    this.effect = { kind: "none" };
    this.env = {};
    this.flashesEnabled = true;
    this.t = 0;
    this.nextBolt = 2500;
    this.boltT = -1;
    this.bits = []; this.glass = []; this.splash = []; this.breeze = []; this.clouds = []; this.extras = [];
    this.crystals = Array.from({ length: 5 }, makeCrystal);
    this.soft = makeSoft(); this.streak = makeStreak();
    this.clumps = Array.from({ length: 5 }, makeClump);
    this.drops = makeDrops(null);
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), box = this.canvas.parentElement;
    this.w = box.clientWidth; this.h = box.clientHeight;
    if (!this.w || !this.h) return;
    this.canvas.width = this.w * dpr; this.canvas.height = this.h * dpr;
    this.canvas.style.width = `${this.w}px`; this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.street.layout(this.w, this.h, this.h - (this.footer || 0));
    this.fill();
  }

  // How much of the bottom is covered by cards, so people walk above them.
  setFooter(px) { if (px !== this.footer) { this.footer = px; this.resize(); } }
  setFlashesEnabled(on) { this.flashesEnabled = on; if (!on) this.flashEl.style.opacity = 0; }
  // Drops on the glass show the real picture upside down, the way water does.
  setPicture(img) { this.drops = makeDrops(img); }

  setScene(effect, night, env) {
    this.effect = effect; this.night = night; this.env = env;
    this.glass = []; this.splash = []; this.boltT = -1; this.nextBolt = this.t + 1800;
    this.street.setEnv(env);
    this.fill();
  }

  start() {
    if (this.raf) return;
    const loop = (ts) => { this.raf = requestAnimationFrame(loop); this.tick(ts); };
    this.raf = requestAnimationFrame(loop);
  }

  rand(a, b) { return a + Math.random() * (b - a); }

  fill() {
    const { w, h, effect: fx, env } = this, r = this.rand, area = Math.min(2.4, Math.max(0.55, (w * h) / 700000));
    const top = this.street.top || h * 0.7, base = this.street.base || h;
    this.bits = []; this.clouds = []; this.breeze = []; this.extras = [];
    if (fx.kind === "rain") for (let i = 0; i < fx.count * area * 2.6; i++) { const z = Math.random() ** 1.6; this.bits.push({ x: r(-60, w + 60), y: r(-h, h), z, f: Math.random(), v: fx.speed * (0.75 + z * 0.95) * r(0.92, 1.08), gy: top + (base - top) * (0.15 + z * 0.85) }); }
    if (fx.kind === "snow") for (let i = 0; i < fx.count * area * 3; i++) { const z = Math.random() ** 2; this.bits.push({ x: r(0, w), y: r(-20, h), z, v: fx.speed * (0.45 + z * 1.5), s: fx.size * (0.45 + z * 2.1) * r(0.8, 1.2), p: r(0, 9), q: r(0.6, 1.5), k: (Math.random() * 5) | 0, gy: top + (base - top) * (0.15 + z) }); }
    if (fx.kind === "hail") for (let i = 0; i < fx.count * area; i++) { const z = Math.random(); this.bits.push({ x: r(0, w), y: r(-h, h * 0.6), z, v: fx.speed * r(0.85, 1.3), s: fx.size * (0.5 + z), up: 0, gy: top + (base - top) * (0.15 + z * 0.85) }); }
    if (fx.kind === "haze") for (let i = 0; i < fx.bands * 2; i++) this.bits.push({ x: r(0, w), y: r(h * 0.15, base), r: r(0.22, 0.5) * Math.max(w, 700), v: r(0.4, 1.2), a: r(0.35, 0.75) });
    if (fx.kind === "embers") for (let i = 0; i < fx.count * area * 2.4; i++) this.bits.push({ x: r(0, w), y: r(0, h), v: r(0.4, 1.3), s: r(1, 3.2), p: r(0, 9) });
    if (fx.kind === "frost") for (let i = 0; i < 46; i++) this.bits.push({ x: r(0, w), y: r(0, base), p: r(0, 9), s: r(3, 8) });
    if (!["haze", "embers", "tornado"].includes(fx.kind)) {
      const n = { none: 4, clouds: (fx.count || 3) + 2, wind: 7, rain: 6, snow: 5, hail: 6 }[fx.kind] ?? 3;
      for (let i = 0; i < n; i++) this.clouds.push(makeCloud(r(-0.1, 1) * w, r(-0.02, fx.dense ? 0.26 : 0.2) * h, r(0.2, 0.42) * Math.max(520, w * 0.75)));
    }
    const wind = env.windKmh || 0;
    if (!env.wet) {
      // Leaves only in fall and a few petals in spring. The rest of the year the trees and clouds show the wind.
      const season = this.street.env.season, n = env.snowy || env.danger ? 0 : season === "autumn" ? Math.round((3 + Math.min(14, wind * 0.3)) * Math.sqrt(area)) : season === "spring" && wind > 8 ? 4 : 0;
      for (let i = 0; i < n; i++) this.breeze.push({ x: r(0, w), y: r(h * 0.1, base), z: r(0.5, 1.2), p: r(0, 9), rot: r(0, 6), k: season === "spring" ? "petal" : "leaf", c: pickLeaf(season, i) });
      if (this.night && env.feelsC > 17 && wind < 25) for (let i = 0; i < 26; i++) this.extras.push({ k: "firefly", x: r(0, w), y: r(h * 0.55, base), p: r(0, 9) });
    }
    if (this.night && env.sunny) for (let i = 0; i < 90; i++) this.extras.push({ k: "star", x: r(0, w), y: Math.random() ** 1.7 * h * 0.3, p: r(0, 9), s: r(0.5, 1.7) });
  }

  tick(ts) {
    const dt = Math.min(48, ts - (this.last || ts)); this.last = ts; this.t += dt;
    if (!this.w || !this.h) return;
    const { ctx, w, h, effect: fx } = this;
    ctx.clearRect(0, 0, w, h);
    const live = this.live && this.live.on;
    if (live) { this.live.flash = this.boltT >= 0 && this.flashesEnabled ? Math.max(0, 1 - this.boltT / 520) : 0; this.live.frame(); }
    else { this.drawStars(); this.drawClouds(dt); if (this.env.sunny && !this.night) this.drawSun(); }
    if (fx.lightning) this.drawBolt(dt);
    this.street.tick(dt);
    this.street.drawSky(ctx);
    if (fx.kind === "rain") this.drawRain(dt, false);
    if (fx.kind === "snow") this.drawSnow(dt, false);
    if (fx.kind === "rain") this.drawRain(dt, true);
    if (fx.kind === "snow") this.drawSnow(dt, true);
    if (fx.kind === "hail") this.drawHail(dt);
    if (fx.kind === "haze" && !live) this.drawHaze(dt);
    if (fx.kind === "embers") this.drawEmbers(dt);
    if (fx.kind === "heat" && !live) this.drawHeat();
    this.drawSplash(dt);
    this.drawBreeze(dt);
    this.drawExtras(dt);
    if (fx.kind === "frost" || (fx.kind === "snow" && this.env.feelsC < -4)) this.drawFrost();
    if (["rain", "snow", "hail"].includes(fx.kind) && !(live && this.live.wet)) this.drawGlass(dt);
  }

  slope() { const fx = this.effect; return Math.max(fx.wind || 0, Math.min(1.5, (this.env.windKmh || 0) / 55)) * (1 + 0.22 * Math.sin(this.t * 0.0007) + 0.12 * Math.sin(this.t * 0.0023)); }

  // ---- Rain: far drops behind the people, near ones in front ----
  drawRain(dt, front) {
    const { ctx, w, h, effect: fx } = this, k = dt * 0.06, lean = this.slope(), wet = Math.min(1, fx.count / 200), turn = -Math.atan(lean * 0.55), cos = Math.cos(turn), sin = Math.sin(turn);
    for (const [lo, hi, width, alpha] of front ? [[0.45, 0.8, 2, 0.62], [0.8, 1.01, 3.4, 0.5]] : [[0, 0.45, 1.3, 0.5]]) {
      ctx.save(); ctx.rotate(turn);
      for (const p of this.bits) {
        if (p.z < lo || p.z >= hi) continue;
        p.y += p.v * k * 1.25; p.x += p.v * k * 1.25 * lean * 0.55;
        if (p.y > p.gy) {
          if (p.gy < h && p.z > 0.4 && Math.random() < 0.3 + wet * 0.4 && this.splash.length < 160) this.splash.push({ x: p.x, y: p.gy, a: 0, s: (0.55 + p.z) * (0.7 + wet * 0.7), crown: Math.random() < 0.55 });
          p.y = -this.rand(10, h * 0.5); p.x = this.rand(-h * lean * 0.6 - 40, w + 40);
        }
        // A falling drop is a soft streak of light, brightest at its lower end.
        const L = fx.len * (0.9 + p.z * 2.1), x = p.x * cos + p.y * sin, y = p.y * cos - p.x * sin;
        ctx.globalAlpha = alpha * (0.45 + 0.55 * p.f); ctx.drawImage(this.streak, x - width / 2, y - L, width, L);
      }
      ctx.restore();
    }
    if (front && fx.count > 180) {
      // Sheets of rain sweeping past in a downpour.
      for (let i = 0; i < 3; i++) { const x = ((this.t * (0.16 + i * 0.05) + i * w * 0.42) % (w * 1.6)) - w * 0.3, g = ctx.createLinearGradient(x, 0, x + w * 0.24, 0); g.addColorStop(0, "rgba(205,222,245,0)"); g.addColorStop(0.5, "rgba(205,222,245,.09)"); g.addColorStop(1, "rgba(205,222,245,0)"); ctx.fillStyle = g; ctx.fillRect(x, 0, w * 0.24, h); }
    }
  }

  drawSplash(dt) {
    const { ctx } = this;
    ctx.lineCap = "round";
    for (const s of this.splash) {
      s.a += dt / 300; if (s.a >= 1) continue;
      ctx.strokeStyle = `rgba(228,240,255,${0.4 * (1 - s.a)})`;
      if (s.crown) { ctx.beginPath(); for (const q of [-1, -0.45, 0.45, 1]) { const x = s.x + q * 9 * s.s * s.a, y = s.y - Math.sin(s.a * Math.PI) * 9 * s.s * (1.3 - Math.abs(q) * 0.5); ctx.moveTo(x, y); ctx.lineTo(x + q * 1.2, y - 2 * s.s); } ctx.lineWidth = 1.1 * s.s; ctx.stroke(); }
    }
    this.splash = this.splash.filter((s) => s.a < 1);
  }

  // ---- Snow: soft far flakes, clear crystals close up ----
  drawSnow(dt, front) {
    const { ctx, w, effect: fx } = this, k = dt * 0.06, wind = Math.max(fx.wind, (this.env.windKmh || 0) / 26), gust = wind * (1 + 0.45 * Math.sin(this.t * 0.0006) + 0.2 * Math.sin(this.t * 0.0019));
    for (const p of this.bits) {
      if (front !== p.z > 0.28) continue;
      p.p += dt * 0.0018 * p.q; p.x += (Math.sin(p.p) * 0.9 + gust * (0.6 + p.z)) * k; p.y += p.v * k * (1 + 0.15 * Math.sin(p.p * 1.7));
      if (p.y > p.gy) { p.y = -this.rand(8, 60); p.x = this.rand(-w * 0.3 * Math.min(1, wind), w); }
      if (p.x > w + 30) p.x -= w + 60;
      const r = p.s * 1.8;
      if (p.s > 3.2) { ctx.save(); ctx.globalAlpha = Math.max(0.42, 0.95 - p.s * 0.045); ctx.translate(p.x, p.y); ctx.rotate(p.p * 0.7); ctx.drawImage(this.clumps[p.k], -r, -r, r * 2, r * 2); ctx.restore(); }
      else { ctx.globalAlpha = 0.6 + p.z * 0.4; ctx.drawImage(this.soft, p.x - r, p.y - r, r * 2, r * 2); }
    }
    ctx.globalAlpha = 1;
    if (front && fx.whiteout) for (let i = 0; i < 5; i++) { const x = ((this.t * (0.3 + i * 0.09) + i * w * 0.31) % (w * 1.8)) - w * 0.4, y = this.h * (0.2 + i * 0.16); ctx.globalAlpha = 0.34; ctx.drawImage(this.soft, x, y - 90, w * 0.55, 210); ctx.globalAlpha = 1; }
  }

  // ---- Hail and sleet bounce on the pavement ----
  drawHail(dt) {
    const { ctx, w, effect: fx } = this, k = dt * 0.06, lean = this.slope() * 0.35;
    for (const p of this.bits) {
      if (p.up) { p.vy += 0.55 * k; p.y += p.vy * k; p.x += p.vx * k; if (p.y > p.gy) { p.up = 0; p.y = -this.rand(0, 260); p.x = this.rand(-60, w); } }
      else { p.y += p.v * k * 1.3; p.x += p.v * k * lean; if (p.y > p.gy) { p.y = p.gy; p.up = 1; p.vy = -this.rand(2.5, fx.slush ? 3.4 : 6.2); p.vx = this.rand(-2, 2.4); if (fx.slush) this.splash.push({ x: p.x, y: p.gy, a: 0, s: 0.8, crown: true }); } }
      const s = p.s; ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, 7); ctx.fillStyle = fx.slush ? "rgba(206,222,240,.85)" : "#dbe9f7"; ctx.fill(); ctx.beginPath(); ctx.arc(p.x - s * 0.25, p.y - s * 0.3, s * 0.5, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
    }
  }

  // ---- On the glass: drops splat, join up and run; flakes land, melt and drip ----
  drawGlass(dt) {
    const { ctx, w, h, glass, effect: fx } = this, snow = fx.kind === "snow", hail = fx.kind === "hail", force = Math.min(1, fx.count / 210), area = Math.min(2, (w * h) / 650000);
    const rate = (snow ? 1.2 + force * 3 : hail ? 5 : 4 + force * 26) * area;
    let n = (rate * dt) / 1000; n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    for (let i = 0; i < n && glass.length < 360; i++) {
      const r = snow ? this.rand(6, 13) : 3 + Math.random() ** 1.9 * (9 + force * 21), x = Math.random() * w, y = Math.random() * h * 0.9;
      glass.push({ x, y, r, v: 0, a: 0, trail: 0, melt: snow ? 1 : 0, hit: snow ? 0 : 1, k: (Math.random() * this.drops.length) | 0, c: (Math.random() * 5) | 0, seed: Math.random() * 9, sx: this.rand(0.88, 1.15) });
      if (!snow && r > 11) for (let q = 0; q < 7; q++) { const z = Math.random() * 6.28, d = r * this.rand(1.25, 2.5); glass.push({ x: x + Math.cos(z) * d, y: y + Math.sin(z) * d * 0.85, r: this.rand(1.2, 3.2), v: 0, a: 5200, trail: 0, melt: 0, hit: 0, k: q % this.drops.length, c: 0, seed: 0, sx: 1 }); }
    }
    for (const d of glass) {
      d.a += dt; if (d.hit > 0) d.hit = Math.max(0, d.hit - dt / 260);
      if (d.melt > 0) { d.melt -= dt / 5200; if (d.melt <= 0) d.dead = true; continue; }
      if (d.r > 9 && d.a > 260) d.v = Math.min(7, d.v + (d.r - 7.5) * dt * 0.00042 * (0.4 + 0.6 * Math.max(0, Math.sin(d.a * 0.0021 + d.seed))));
      if (!d.v) continue;
      const go = d.v * dt * 0.06; d.y += go; d.x += Math.sin(d.y * 0.04 + d.seed) * 0.4; d.trail += go;
      if (d.trail > 17) { d.trail = 0; d.r *= 0.988; if (glass.length < 420) glass.push({ x: d.x + this.rand(-1, 1), y: d.y - d.r * 1.9, r: this.rand(1.4, 3.4), v: 0, a: 5600, trail: 0, melt: 0, hit: 0, k: d.k, c: 0, seed: 0, sx: 1 }); }
      for (const o of glass) { if (o === d || o.dead || o.melt > 0 || o.y < d.y) continue; const x = o.x - d.x, y = o.y - d.y, m = d.r + o.r; if (x * x + y * y < m * m) { o.dead = true; d.r = Math.min(21, Math.cbrt(d.r ** 3 + o.r ** 3)); } }
    }
    this.glass = glass.filter((d) => !d.dead && d.y - d.r < h && !(d.v === 0 && d.melt === 0 && d.a > 9000));
    for (const d of this.glass) {
      if (d.melt > 0) { const r = d.r * (1.15 + d.melt); ctx.globalAlpha = Math.min(1, d.melt * 1.6); ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.seed); ctx.drawImage(this.crystals[d.c], -r, -r, r * 2, r * 2); ctx.restore(); continue; }
      ctx.globalAlpha = d.v ? 1 : Math.min(1, (9000 - d.a) / 2200);
      const st = 1.08 + Math.min(0.6, d.v * 0.13), sq = 1 + d.hit * 0.75;
      if (d.v > 0.6) { const g = ctx.createLinearGradient(0, d.y - d.r * 7, 0, d.y); g.addColorStop(0, "rgba(225,238,255,0)"); g.addColorStop(1, "rgba(225,238,255,.24)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(d.x, d.y - d.r * 7); ctx.lineTo(d.x + d.r * 0.75, d.y); ctx.lineTo(d.x - d.r * 0.75, d.y); ctx.fill(); }
      ctx.drawImage(this.drops[d.k], d.x - d.r * d.sx * sq, d.y - d.r * st * sq, d.r * 2 * d.sx * sq, d.r * 2 * st * sq);
      if (d.hit > 0.6 && d.r > 7 && d.r < 16) { ctx.strokeStyle = `rgba(240,248,255,${d.hit * 0.7})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (1.2 + (1 - d.hit) * 1.7), 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }

  // ---- Sky ----
  drawClouds(dt) {
    const { ctx, w, effect: fx } = this, dark = fx.kind === "rain" || fx.kind === "hail", v = 0.004 + (this.env.windKmh || 0) * 0.0011;
    for (const c of this.clouds) {
      c.x += v * dt * c.z; if (c.x > w + 20) c.x = -c.w - 20;
      ctx.globalAlpha = this.night ? 0.2 : dark ? 0.55 : fx.dense ? 0.62 : fx.kind === "none" ? 0.4 : 0.6;
      ctx.drawImage(dark || this.night ? c.dark : c.light, c.x, c.y + Math.sin(this.t * 0.0002 + c.z * 9) * 5, c.w, c.w * 0.42);
    }
    ctx.globalAlpha = 1;
  }

  drawSun() {
    const { ctx, w, h, env } = this, low = env.phase !== "day", x = w * (env.phase === "morning" ? 0.14 : 0.86), y = h * (low ? 0.24 : 0.07), R = Math.max(w, h) * 0.75, warm = low ? "255,188,104" : "255,238,180";
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${warm},.95)`); g.addColorStop(0.05, `rgba(${warm},.62)`); g.addColorStop(0.24, `rgba(${warm},.2)`); g.addColorStop(1, `rgba(${warm},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.translate(x, y);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283 + this.t * 0.00004 * (i % 2 ? 1 : -0.6), len = R * (0.55 + 0.35 * Math.sin(this.t * 0.0005 + i * 1.9)), wide = 0.035 + 0.025 * Math.sin(this.t * 0.0007 + i * 2.3);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, len); rg.addColorStop(0, `rgba(${warm},.3)`); rg.addColorStop(1, `rgba(${warm},0)`); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, a - wide, a + wide); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = "screen"; const cx = w * 0.5, cy = h * 0.42, sw = Math.sin(this.t * 0.00023) * 0.05;
    for (const [k, r, col] of [[0.5, 16, "255,214,140"], [0.95, 34, "150,220,255"], [1.35, 11, "255,160,190"], [1.7, 52, "190,255,205"]]) { const px = x + (cx - x) * (k + sw), py = y + (cy - y) * (k + sw), lg = ctx.createRadialGradient(px, py, r * 0.4, px, py, r); lg.addColorStop(0, `rgba(${col},.1)`); lg.addColorStop(0.85, `rgba(${col},.18)`); lg.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  drawStars() {
    const { ctx, w, h } = this;
    for (const s of this.extras) if (s.k === "star") { ctx.globalAlpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(this.t * 0.002 + s.p * 5)); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (!this.night || !this.env.sunny) return;
    const k = (this.t % 17000) / 900; if (k < 1) { const n = Math.floor(this.t / 17000), x = w * (0.2 + ((n * 0.37) % 0.6)) + k * w * 0.22, y = h * 0.05 + k * h * 0.13, g = ctx.createLinearGradient(x - 90, y - 48, x, y); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${1 - k})`); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 90, y - 48); ctx.lineTo(x, y); ctx.stroke(); }
  }

  // ---- Leaves, petals and blown snow on the real wind ----
  drawBreeze(dt) {
    const { ctx, w } = this, base = this.street.base, wind = this.env.windKmh || 0, k = dt * 0.06, gust = (0.5 + wind * 0.13) * (1 + 0.5 * Math.sin(this.t * 0.0008) + 0.25 * Math.sin(this.t * 0.0021));
    for (const p of this.breeze) {
      p.p += dt * 0.0016 * (1 + wind * 0.03); p.x += gust * p.z * k; p.y += (Math.sin(p.p * 1.7) * 1.1 + 0.32) * k * p.z; p.rot += k * (0.02 + gust * 0.012);
      if (p.x > w + 20 || p.y > base + 8) { p.x = p.x > w ? -20 : Math.random() * w; p.y = this.rand(this.h * 0.08, base * 0.9); }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.z, p.z * (0.25 + 0.75 * Math.abs(Math.sin(p.p * 2.3))));
      if (p.k === "leaf") { ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-1, -7, 9, 0); ctx.quadraticCurveTo(-1, 7, -8, 0); ctx.fill(); ctx.strokeStyle = "rgba(40,24,8,.45)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(8, 0); ctx.stroke(); }
      else if (p.k === "petal") { ctx.fillStyle = "#ffc4d8"; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.6, 0, 0, 7); ctx.fill(); }
      else if (p.k === "seed") { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 0.7; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.35; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); } ctx.moveTo(0, 0); ctx.lineTo(0, 6); ctx.stroke(); }
      else { ctx.globalAlpha = 0.8; ctx.drawImage(this.soft, -4, -4, 8, 8); }
      ctx.restore();
    }
  }

  drawExtras(dt) {
    const { ctx, w } = this;
    for (const p of this.extras) {
      if (p.k === "firefly") {
        p.p += dt * 0.0006; p.x += Math.sin(p.p * 2.1) * dt * 0.02; p.y += Math.cos(p.p * 2.9) * dt * 0.016; const a = Math.max(0, Math.sin(p.p * 5)) ** 2;
        ctx.globalAlpha = a; const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9); g.addColorStop(0, "rgba(240,255,140,1)"); g.addColorStop(1, "rgba(200,255,90,0)"); ctx.fillStyle = g; ctx.fillRect(p.x - 9, p.y - 9, 18, 18); ctx.globalAlpha = 1;
      }
    }
    if (this.effect.kind === "sparkle" && !(this.live && this.live.on)) {
      const { h } = this, cx = w * 0.5, cy = h * 0.82, R = Math.min(w * 0.62, h * 0.72), cols = ["255,70,70", "255,160,50", "255,235,80", "80,215,110", "70,150,255", "150,90,235"];
      ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.lineWidth = R * 0.022; cols.forEach((c, i) => { ctx.strokeStyle = `rgba(${c},${0.3 + 0.1 * Math.sin(this.t * 0.0011 + i * 0.5)})`; ctx.beginPath(); ctx.arc(cx, cy, R - i * R * 0.022, Math.PI, 0); ctx.stroke(); }); ctx.restore();
    }
  }

  // ---- Fog, smoke, dust ----
  drawHaze(dt) {
    const { ctx, w, effect: fx } = this, push = 1 + (this.env.windKmh || 0) / 25;
    if (this.tone !== fx.color) { this.tone = fx.color; this.puff = makePuff(fx.color); }
    for (const p of this.bits) { p.x += p.v * dt * 0.022 * fx.speed * push; if (p.x - p.r > w) p.x = -p.r; ctx.globalAlpha = Math.min(1, fx.opacity * p.a * (this.night ? 0.55 : 1) * (0.85 + 0.15 * Math.sin(this.t * 0.0005 + p.r))); ctx.drawImage(this.puff, p.x - p.r, p.y - p.r * 0.42, p.r * 2, p.r * 0.84); }
    ctx.globalAlpha = 1;
  }

  drawEmbers(dt) {
    const { ctx, w, h } = this;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const p of this.bits) { p.x += (Math.sin(this.t * 0.001 + p.p) * 0.5 + (this.env.windKmh || 8) * 0.03) * dt * 0.06; p.y -= p.v * dt * 0.05; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; } if (p.x > w + 10) p.x = -10; const a = 0.45 + 0.5 * Math.sin(this.t * 0.007 + p.p * 7), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 3.4); g.addColorStop(0, `rgba(255,214,120,${a})`); g.addColorStop(0.35, `rgba(255,120,40,${a * 0.7})`); g.addColorStop(1, "rgba(255,80,20,0)"); ctx.fillStyle = g; ctx.fillRect(p.x - p.s * 4, p.y - p.s * 4, p.s * 8, p.s * 8); }
    ctx.restore();
  }

  drawFrost() {
    const { ctx, w, h } = this, breathe = 0.85 + 0.15 * Math.sin(this.t * 0.0006), key = `${w}x${h}`;
    if (this.rimeKey !== key) { this.rimeKey = key; this.rime = makeRime(w, h); }
    ctx.globalAlpha = breathe; ctx.drawImage(this.rime, 0, 0, w, h); ctx.globalAlpha = 1;
    if (this.effect.kind !== "frost") return;
    for (const p of this.bits) { const a = Math.max(0, Math.sin(this.t * 0.0016 + p.p * 4)) ** 3, s = p.s * (0.5 + a); ctx.strokeStyle = `rgba(240,250,255,${a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s); ctx.stroke(); }
  }

  drawHeat() {
    const { ctx, w, h } = this; ctx.lineCap = "round";
    for (let i = 0; i < 16; i++) { const k = (this.t * 0.00012 + i / 16) % 1, y = this.street.base - k * h * 0.5; ctx.strokeStyle = `rgba(255,226,170,${0.2 * Math.sin(k * Math.PI)})`; ctx.lineWidth = 5 + 5 * k; ctx.beginPath(); for (let x = -10; x <= w + 10; x += 14) { const q = y + Math.sin(x * 0.03 + this.t * 0.003 + i * 1.7) * (4 + 8 * k); x < 0 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); } ctx.stroke(); }
  }

  // ---- Lightning: one soft flash at a time, never a strobe ----
  drawBolt(dt) {
    const { ctx, w } = this;
    if (this.t > this.nextBolt && this.boltT < 0) {
      this.boltT = 0; this.nextBolt = this.t + 5000 + Math.random() * 8000; const end = this.street.top - 20; let x = w * this.rand(0.15, 0.85), y = 0; this.bolt = [[[x, y]]];
      while (y < end) { x += this.rand(-26, 26); y += this.rand(12, 34); this.bolt[0].push([x, y]); if (Math.random() < 0.2) { let bx = x, by = y; const b = [[bx, by]], s = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < 6; i++) { bx += s * this.rand(6, 28); by += this.rand(8, 24); b.push([bx, by]); } this.bolt.push(b); } }
    }
    if (this.boltT < 0) return;
    this.boltT += dt; const k = this.boltT / 520, a = k < 0.12 ? k / 0.12 : Math.max(0, 1 - (k - 0.12) / 0.88);
    if (this.flashesEnabled) this.flashEl.style.opacity = (a * 0.26).toFixed(3);
    ctx.lineJoin = "round"; this.bolt.forEach((b, i) => { for (const [lw, col] of [[i ? 7 : 16, `rgba(150,180,255,${a * 0.24})`], [i ? 1.4 : 3.4, `rgba(255,255,255,${a})`]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); b.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); } });
    if (k >= 1) { this.boltT = -1; this.flashEl.style.opacity = 0; }
  }
}

// ---- Pictures drawn once and reused ----
function sheet(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }

function pickLeaf(season, i) {
  const sets = { autumn: ["#d9641f", "#e8a62a", "#b8371f", "#a86a24"], winter: ["#8a6238", "#a97c46", "#6f4d2c"], spring: ["#8cc152", "#6fae3f"], summer: ["#5aa83f", "#7cbb45", "#c9b13a"], green: ["#5aa83f", "#7cbb45", "#c98a2e", "#a4632a"] };
  const s = sets[season] || sets.green; return s[i % s.length];
}
function makeSoft() {
  const [c, g] = sheet(64, 64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(0.4, "rgba(255,255,255,.85)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
}
function makeStreak() {
  const [c, g] = sheet(8, 128), l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, "rgba(220,234,252,0)"); l.addColorStop(0.7, "rgba(222,236,252,.6)"); l.addColorStop(0.96, "rgba(244,249,255,1)"); l.addColorStop(1, "rgba(244,249,255,0)"); g.fillStyle = l; g.fillRect(1, 0, 6, 128);
  g.globalCompositeOperation = "destination-in"; const e = g.createLinearGradient(0, 0, 8, 0); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(0.5, "#000"); e.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = e; g.fillRect(0, 0, 8, 128); return c;
}
// A real falling flake is a loose, uneven clump, a little out of focus.
function makeClump() {
  const [c, g] = sheet(96, 96);
  for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, d = Math.random() ** 0.8 * 25, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d * 0.8, r = 7 + Math.random() * 12, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(255,255,255,.62)"); q.addColorStop(0.5, "rgba(250,252,255,.34)"); q.addColorStop(1, "rgba(245,249,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); }
  return c;
}
function makePuff(rgb) {
  const [c, g] = sheet(320, 320); for (let i = 0; i < 24; i++) { const x = 160 + (Math.random() - 0.5) * 170, y = 160 + (Math.random() - 0.5) * 150, r = 45 + Math.random() * 52, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},.3)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 320, 320); } return c;
}
function makeCrystal() {
  const [c, g] = sheet(96, 96), a = 14 + Math.random() * 9, b = 27 + Math.random() * 7, l = 8 + Math.random() * 7; g.translate(48, 48); g.lineCap = "round"; g.shadowColor = "rgba(60,100,160,.55)"; g.shadowBlur = 5; g.strokeStyle = "#fff";
  for (let i = 0; i < 6; i++) { g.save(); g.rotate((i * Math.PI) / 3); g.lineWidth = 3.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -42); for (const [y, s] of [[a, l], [b, l * 0.75]]) { g.moveTo(0, -y); g.lineTo(s * 0.8, -y - s * 0.75); g.moveTo(0, -y); g.lineTo(-s * 0.8, -y - s * 0.75); } g.stroke(); g.restore(); }
  g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); return c;
}
function makeCloud(x, y, w) {
  // Many soft puffs piled on a flat base, then blurred together so no single circle shows.
  const W = 420, H = 176, puffs = [];
  for (let i = 0; i < 46; i++) { const u = Math.random() * 2 - 1, up = 1 - u * u; puffs.push([W / 2 + u * W * 0.34, H * 0.7 - Math.random() * up * H * 0.36, 16 + up * 26 * (0.6 + Math.random() * 0.7)]); }
  puffs.sort((a, b) => b[1] - a[1]);
  const paint = (top, low) => {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"), fill = g.createLinearGradient(0, H * 0.16, 0, H * 0.86);
    fill.addColorStop(0, top); fill.addColorStop(1, low);
    g.filter = "blur(11px)"; g.fillStyle = fill; g.beginPath();
    for (const [px, py, r] of puffs) { g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); }
    g.fill();
    return c;
  };
  return { x, y, w, z: 0.6 + Math.random() * 0.8, light: paint("#ffffff", "#c9d6e8"), dark: paint("#8593aa", "#4a566c") };
}
function makeRime(w, h) {
  const [c, g] = sheet(w, h); const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.52); e.addColorStop(0, "rgba(225,240,255,0)"); e.addColorStop(1, "rgba(232,244,255,.55)"); g.fillStyle = e; g.fillRect(0, 0, w, h); g.lineCap = "round";
  const fern = (x, y, a, l, d) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; g.strokeStyle = `rgba(245,251,255,${0.16 + d * 0.13})`; g.lineWidth = d * 0.75; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); if (d > 1) for (let i = 1; i < 6; i++) for (const s of [-1, 1]) fern(x + (ex - x) * (i / 6), y + (ey - y) * (i / 6), a + s * 0.95, l * 0.34 * (1.1 - i / 9), d - 1); };
  const n = Math.round((w + h) / 38); for (let i = 0; i < n; i++) { const side = i % 4, k = Math.random(), x = side === 0 ? 0 : side === 1 ? w : k * w, y = side === 2 ? 0 : side === 3 ? h : k * h, a = Math.atan2(h / 2 - y, w / 2 - x) + (Math.random() - 0.5); fern(x, y, a, 40 + Math.random() * 78, 3); } return c;
}
function makeDrops(img) {
  return Array.from({ length: 8 }, (_, i) => {
    const [c, g] = sheet(96, 96); g.beginPath(); g.arc(48, 48, 45, 0, 7); g.clip();
    if (img && img.naturalWidth) { const s = Math.min(img.naturalHeight, img.naturalWidth) * 0.8, x = ((img.naturalWidth - s) * i) / 7; g.save(); g.translate(48, 48); g.rotate(Math.PI); g.drawImage(img, x, (img.naturalHeight - s) * 0.4, s, s, -48, -48, 96, 96); g.restore(); }
    const b = g.createLinearGradient(0, 3, 0, 93); b.addColorStop(0, "rgba(8,16,30,.55)"); b.addColorStop(0.5, "rgba(120,150,185,.1)"); b.addColorStop(1, "rgba(240,248,255,.55)"); g.fillStyle = b; g.fillRect(0, 0, 96, 96);
    const r = g.createRadialGradient(48, 48, 28, 48, 48, 45); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(5,12,24,.6)"); g.fillStyle = r; g.fillRect(0, 0, 96, 96);
    const q = g.createRadialGradient(33, 27, 0, 33, 27, 13); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.4, "rgba(255,255,255,.8)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 96, 96);
    return c;
  });
}

window.WeatherFX = WeatherFX;
window.WeatherFX = WeatherFX;
})();
