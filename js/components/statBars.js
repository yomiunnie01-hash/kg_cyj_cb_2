/* =========================================================
   StatBars — 게임 상태창 스타일 능력치 막대 (0~100)
   animate() 호출 시 막대가 차오르고 숫자가 올라갑니다.
   ========================================================= */
window.RF = window.RF || {};

RF.StatBars = class StatBars {
  constructor(root) {
    this.root = root;
    root.classList.add("statbars");
  }

  set(stats, labels) {
    const { h } = RF.util;
    this.rows = Object.keys(RF.STAT_LABELS).map(k => {
      const fill = h("span.statbar__fill");
      const num = h("span.statbar__num", { text: "0" });
      const v = stats[k];
      const row = h("li.statbar" + (v >= 95 ? ".is-max" : ""),
        h("span.statbar__label", { text: labels[k] || RF.STAT_LABELS[k] }),
        h("span.statbar__track", { role: "meter", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(v), "aria-label": labels[k] }, fill),
        num);
      return { row, fill, num, v };
    });
    this.root.replaceChildren(...this.rows.map(r => r.row));
  }

  animate() {
    const reduce = RF.util.prefersReducedMotion();
    this.rows.forEach((r, i) => {
      setTimeout(() => {
        r.fill.style.width = r.v + "%";
        if (reduce) { r.num.textContent = String(r.v); return; }
        const start = performance.now(), dur = 900;
        const step = t => {
          const p = Math.min(1, (t - start) / dur);
          r.num.textContent = String(Math.round(r.v * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, reduce ? 0 : i * 90);
    });
  }
};
