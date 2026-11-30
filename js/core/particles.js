/* =========================================================
   마법 입자 캔버스
   - 은은하게 떠오르는 금빛/라벤더 입자 + 가끔 반짝이는 별빛
   - burst(): 결과 공개용 일시적 입자 분출
   - 화면이 보이지 않거나 reduced-motion 이면 정지
   ========================================================= */
window.RF = window.RF || {};

RF.Particles = class Particles {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.opts = Object.assign({
      density: 0.00006,            // 면적당 입자 수
      colors: ["#f4e2b5", "#e8cf98", "#d6c6dc", "#fff6e0"],
      speed: 0.25,
      maxSize: 2.4
    }, opts);
    this.parts = [];
    this.bursts = [];
    this.running = false;
    this._loop = this._loop.bind(this);
    this._resize = this._resize.bind(this);
    window.addEventListener("resize", this._resize);
    this._resize();
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(this.w * this.h * this.opts.density) + 12;
    while (this.parts.length < target) this.parts.push(this._spawn(true));
    this.parts.length = Math.min(this.parts.length, target);
  }

  _spawn(anywhere) {
    const o = this.opts;
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : this.h + 10,
      r: 0.6 + Math.random() * o.maxSize,
      vy: -(0.15 + Math.random() * o.speed),
      vx: (Math.random() - 0.5) * 0.15,
      sway: Math.random() * Math.PI * 2,
      tw: Math.random() * Math.PI * 2,
      twSpeed: 0.01 + Math.random() * 0.03,
      color: o.colors[(Math.random() * o.colors.length) | 0],
      star: Math.random() < 0.12
    };
  }

  start() {
    if (this.running || RF.util.prefersReducedMotion()) { this._drawStatic(); return; }
    this._resize();
    this.running = true;
    requestAnimationFrame(this._loop);
  }

  stop() { this.running = false; }

  /** 중심점에서 입자 분출 (결과 연출용) */
  burst(x, y, count) {
    if (RF.util.prefersReducedMotion()) return;
    for (let i = 0; i < (count || 60); i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1 + Math.random() * 3.2;
      this.bursts.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1, r: 0.8 + Math.random() * 2.2,
        color: this.opts.colors[(Math.random() * this.opts.colors.length) | 0]
      });
    }
    if (!this.running) this.start();
  }

  _drawStatic() {
    this._resize();
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.parts.forEach(p => this._dot(p.x, p.y, p.r, p.color, 0.6, p.star));
  }

  _dot(x, y, r, color, alpha, star) {
    const c = this.ctx;
    c.globalAlpha = alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,240,210,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r * 4, 0, Math.PI * 2);
    c.fill();
    if (star) {
      c.strokeStyle = color;
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(x - r * 5, y); c.lineTo(x + r * 5, y);
      c.moveTo(x, y - r * 5); c.lineTo(x, y + r * 5);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  _loop() {
    if (!this.running) return;
    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      p.sway += 0.01;
      p.tw += p.twSpeed;
      p.x += p.vx + Math.sin(p.sway) * 0.15;
      p.y += p.vy;
      if (p.y < -10) this.parts[i] = this._spawn(false);
      const a = 0.35 + Math.sin(p.tw) * 0.3;
      this._dot(p.x, p.y, p.r, p.color, Math.max(0.05, a), p.star);
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.x += b.vx; b.y += b.vy;
      b.vx *= 0.97; b.vy = b.vy * 0.97 - 0.01;
      b.life -= 0.012;
      if (b.life <= 0) { this.bursts.splice(i, 1); continue; }
      this._dot(b.x, b.y, b.r, b.color, b.life, false);
    }
    c.globalCompositeOperation = "source-over";
    requestAnimationFrame(this._loop);
  }
};
