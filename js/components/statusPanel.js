/* =========================================================
   StatusPanel — 영혼 상태창
   - PC: 화면 오른쪽 고정 패널 / 모바일: 팝업(open/close)
   - RF.state 를 구독해 자동 갱신
   ========================================================= */
window.RF = window.RF || {};

RF.StatusPanel = class StatusPanel {
  constructor(root) {
    const { h, icon } = RF.util;
    this.root = root;
    root.classList.add("status");
    root.setAttribute("aria-label", "영혼 상태창");
    root.id = "status-panel";

    const L = RF.LINEAGES;
    this.nameEl = h("dd.status__value.status__value--name");
    this.locEl = h("dd.status__value");
    this.phaseEl = h("dd.status__value");
    this.bars = {};
    const barRows = Object.keys(L).map(k => {
      const fill = h("span.gauge__fill");
      const num = h("span.gauge__num", { text: "0" });
      this.bars[k] = { fill, num };
      return h("li.gauge",
        h("span.gauge__label", h("span.gauge__icon", { text: L[k].icon }), L[k].label),
        h("span.gauge__track", fill),
        num);
    });
    this.logItems = RF.QUESTIONS.map((q, i) =>
      h("li.log__item.is-empty",
        h("span.log__no", { text: "CH." + (i + 1) }),
        h("span.log__text", { text: "· · ·" })));

    this.closeBtn = h("button.status__close", { type: "button", "aria-label": "상태창 닫기" }, icon("i-close"));
    this.closeBtn.addEventListener("click", () => this.close());

    const inner = h("div.status__inner",
      h("header.status__head",
        h("span.status__eyebrow", { text: "SOUL STATUS" }),
        h("h2.status__title", { text: "영혼 상태창" }),
        this.closeBtn),
      h("dl.status__identity",
        h("div.status__row", h("dt", { text: "영혼의 이름" }), this.nameEl),
        h("div.status__row", h("dt", { text: "현재 위치" }), this.locEl),
        h("div.status__row", h("dt", { text: "빙의 상태" }), this.phaseEl)),
      h("section.status__section",
        h("h3.status__subtitle", { text: "운명의 공명" }),
        h("ul.gauges", ...barRows)),
      h("section.status__section",
        h("h3.status__subtitle", { text: "선택의 기록" }),
        h("ol.log", ...this.logItems)),
      h("footer.status__foot",
        icon("i-sparkle", "status__foot-icon"),
        h("span", { text: "히든 운명 — 아직 감지되지 않음" })));
    RF.ui.ornate(inner, { size: "sm" });
    root.replaceChildren(inner);

    this.backdrop = h("div.status-backdrop", { "aria-hidden": "true" });
    this.backdrop.addEventListener("click", () => this.close());
    root.after(this.backdrop);

    this._onKey = e => { if (e.key === "Escape") this.close(); };
    RF.state.subscribe(s => this.render(s));
    this.render(RF.state.get());
  }

  render(s) {
    const phaseText = {
      title: "대기 중", prologue: "영혼 등록 중", question: "운명 해석 중",
      analysis: "운명 결정 중", result: "빙의 완료"
    };
    this.nameEl.textContent = s.userName || "???";
    this.locEl.textContent = s.location || "—";
    this.phaseEl.textContent = phaseText[s.phase] || "—";

    Object.keys(this.bars).forEach(k => {
      const v = s.scores[k] || 0;
      // 계열별 이론상 최대 점수(그 계열 선택지가 있는 질문 수 × 2) 기준
      const max = RF.QUESTIONS.filter(q => q.choices.some(c => c.lineage === k)).length * 2 || 1;
      this.bars[k].fill.style.width = Math.min(100, (v / max) * 100) + "%";
      this.bars[k].num.textContent = String(v);
    });

    s.answers.forEach((a, i) => {
      const li = this.logItems[i];
      li.classList.toggle("is-empty", !a);
      li.querySelector(".log__text").textContent = a ? a.text : "· · ·";
    });
  }

  open() {
    this.root.classList.add("is-open");
    this.backdrop.classList.add("is-open");
    document.addEventListener("keydown", this._onKey);
    this.closeBtn.focus();
  }

  close() {
    this.root.classList.remove("is-open");
    this.backdrop.classList.remove("is-open");
    document.removeEventListener("keydown", this._onKey);
  }
};
