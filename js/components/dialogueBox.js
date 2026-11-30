/* =========================================================
   DialogueBox — 비주얼 노벨형 양피지 대화창
   - say(): 이름표 + 타이핑 출력, 진행 중 클릭 시 즉시 완성
   - waitAdvance(): ▼ 표시 후 클릭/Enter/Space 대기
   ========================================================= */
window.RF = window.RF || {};

RF.DialogueBox = class DialogueBox {
  constructor(root) {
    const { h, icon } = RF.util;
    this.root = root;
    root.classList.add("dialogue");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "대화");

    this.nameplate = h("div.dialogue__nameplate",
      h("span.dialogue__name"),
      h("span.dialogue__role"));
    this.tag = h("div.dialogue__tag");
    this.textEl = h("p.dialogue__text", { "aria-live": "polite" });
    this.next = h("button.dialogue__next", { type: "button", "aria-label": "다음 대사" }, icon("i-caret"));
    this.panel = h("div.dialogue__panel", { "data-sfx": "click" }, this.tag, this.textEl, this.next);
    RF.ui.ornate(this.panel, { size: "sm" });
    root.append(this.nameplate, this.panel);

    this.typer = new RF.Typewriter(this.textEl, { speed: 30 });
    this._advance = null;

    this.panel.addEventListener("click", () => this._onActivate());
    this._onKey = e => {
      if ((e.key === "Enter" || e.key === " ") && !this._isFormFocus(e)) {
        if (this.typer.isTyping || this._advance) { e.preventDefault(); this._onActivate(); }
      }
    };
    document.addEventListener("keydown", this._onKey);
  }

  _isFormFocus(e) {
    const t = e.target;
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "BUTTON");
  }

  _onActivate() {
    if (this.typer.isTyping) { this.typer.skip(); return; }
    if (this._advance) { const r = this._advance; this._advance = null; this.root.classList.remove("is-waiting"); r(); }
  }

  setSpeaker(name, role) {
    this.nameplate.querySelector(".dialogue__name").textContent = name || "";
    this.nameplate.querySelector(".dialogue__role").textContent = role || "";
    this.nameplate.hidden = !name;
  }

  setTag(text) { this.tag.textContent = text || ""; this.tag.hidden = !text; }

  /** segments: string | [{text, className}] */
  say(segments) {
    this.root.classList.remove("is-waiting");
    return this.typer.play(segments);
  }

  waitAdvance() {
    this.root.classList.add("is-waiting");
    return new Promise(r => (this._advance = r));
  }

  clear() { this.typer.cancel(); this.textEl.textContent = ""; this.root.classList.remove("is-waiting"); this._advance = null; }
};
