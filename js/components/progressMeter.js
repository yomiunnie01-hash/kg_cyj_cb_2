/* ProgressMeter — 별 5개 + 운명 해석 진행률 막대 */
window.RF = window.RF || {};

RF.ProgressMeter = class ProgressMeter {
  constructor(root, total) {
    const { h, icon } = RF.util;
    this.total = total;
    root.classList.add("progress");
    this.stars = Array.from({ length: total }, () => icon("i-star", "progress__star"));
    this.label = h("span.progress__label");
    this.fill = h("span.progress__fill");
    root.append(
      h("div.progress__stars", ...this.stars),
      h("div.progress__meta", h("span.progress__caption", { text: "운명 해석" }), this.label),
      h("div.progress__bar", { role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" }, this.fill)
    );
    this.bar = root.querySelector(".progress__bar");
    this.set(0);
  }

  set(count) {
    const pct = Math.round((count / this.total) * 100);
    this.stars.forEach((s, i) => s.classList.toggle("is-on", i < count));
    this.label.textContent = pct + "%";
    this.fill.style.width = pct + "%";
    this.bar.setAttribute("aria-valuenow", String(pct));
  }
};
