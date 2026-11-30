/* =========================================================
   타이핑 애니메이션
   - segments: [{ text, className? }] 순서대로 출력
   - skip(): 즉시 전체 출력
   - 사용자 입력 이름이 섞이므로 항상 textContent 로만 출력
   ========================================================= */
window.RF = window.RF || {};

RF.Typewriter = class Typewriter {
  constructor(target, opts) {
    this.target = target;
    this.speed = (opts && opts.speed) || 32;
    this._timer = null;
    this._resolve = null;
    this.isTyping = false;
  }

  play(segments) {
    this.cancel();
    const list = typeof segments === "string" ? [{ text: segments }] : segments;
    this.target.textContent = "";
    const nodes = list.map(seg => {
      const span = document.createElement("span");
      if (seg.className) span.className = seg.className;
      this.target.appendChild(span);
      return { span, text: seg.text };
    });
    this._nodes = nodes;

    if (RF.util.prefersReducedMotion()) {
      nodes.forEach(n => (n.span.textContent = n.text));
      return Promise.resolve();
    }

    this.isTyping = true;
    let ni = 0, ci = 0;
    return new Promise(resolve => {
      this._resolve = resolve;
      const tick = () => {
        if (ni >= nodes.length) return this._finish();
        const n = nodes[ni];
        const ch = n.text[ci];
        n.span.textContent += ch;
        ci++;
        if (ci >= n.text.length) { ni++; ci = 0; }
        let delay = this.speed;
        if (/[.!?…。]/.test(ch)) delay = this.speed * 7;
        else if (/[,、]/.test(ch)) delay = this.speed * 4;
        this._timer = setTimeout(tick, delay);
      };
      this._timer = setTimeout(tick, 120);
    });
  }

  skip() {
    if (!this.isTyping) return;
    clearTimeout(this._timer);
    this._nodes.forEach(n => (n.span.textContent = n.text));
    this._finish();
  }

  cancel() {
    clearTimeout(this._timer);
    this.isTyping = false;
    this._resolve = null;
  }

  _finish() {
    clearTimeout(this._timer);
    this.isTyping = false;
    const r = this._resolve;
    this._resolve = null;
    if (r) r();
  }
};
