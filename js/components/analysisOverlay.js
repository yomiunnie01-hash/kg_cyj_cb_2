/* =========================================================
   AnalysisOverlay — 운명 분석 로딩 연출 (마법진 + 체크리스트)
   - 실제 계산이 빨라도 약 2.5초간 기대감을 주는 연출
   ========================================================= */
window.RF = window.RF || {};

RF.AnalysisOverlay = class AnalysisOverlay {
  constructor(host) {
    this.host = host;
  }

  async run(cfg) {
    const { h, icon, wait } = RF.util;
    const steps = cfg.steps.map(t => h("li.analysis__step", icon("i-check", "analysis__check"), h("span", { text: t })));
    const doneEl = h("p.analysis__done", { text: cfg.done });
    const root = h("div.analysis",
      h("div.analysis__circle-wrap",
        icon("i-magic-circle", "analysis__circle analysis__circle--outer"),
        icon("i-magic-circle", "analysis__circle analysis__circle--inner"),
        h("span.analysis__core")),
      h("div.analysis__panel",
        icon("i-sparkle", "analysis__spark"),
        h("h2.analysis__heading", { text: cfg.heading }),
        h("ol.analysis__steps", ...steps),
        doneEl));
    this.host.replaceChildren(root);
    await RF.util.nextFrame();
    root.classList.add("is-visible");
    await wait(600);
    for (const s of steps) {
      s.classList.add("is-done");
      await wait(430);
    }
    doneEl.classList.add("is-visible");
    root.classList.add("is-complete");
    await wait(900);
    return root;
  }
};
