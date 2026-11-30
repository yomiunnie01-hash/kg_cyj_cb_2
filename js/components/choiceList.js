/* =========================================================
   ChoiceList — 게임 스타일 선택지 4개
   - 첫 선택 즉시 잠금 → 중복 선택 방지
   - 키보드: 1~4 또는 A~D
   ========================================================= */
window.RF = window.RF || {};

RF.ChoiceList = class ChoiceList {
  constructor(root) {
    this.root = root;
    root.classList.add("choices");
    this.setHint("대화창을 누르면 이야기가 이어집니다");
  }

  setHint(text) {
    this.root.className = "choices is-hint";
    this.root.replaceChildren(RF.util.h("p.choices__hint", { text }));
  }

  /** 선택지를 보여주고 고른 항목으로 resolve */
  ask(choices) {
    const { h, icon } = RF.util;
    this.root.className = "choices is-list";
    this.root.setAttribute("role", "group");
    this.root.setAttribute("aria-label", "선택지");
    let locked = false;

    return new Promise(resolve => {
      const buttons = choices.map((c, i) => {
        const btn = h("button.choice", { type: "button", style: "--i:" + i, "data-key": c.key, "data-sfx": "select" },
          h("span.choice__key", h("span", { text: c.key })),
          h("span.choice__text", { text: c.text }),
          icon("i-sparkle", "choice__spark"));
        btn.addEventListener("click", () => pick(i));
        return btn;
      });
      this.root.replaceChildren(...buttons);

      const onKey = e => {
        if (e.target && e.target.tagName === "INPUT") return;
        const k = e.key.toUpperCase();
        const idx = ["1", "2", "3", "4"].indexOf(k) >= 0 ? Number(k) - 1 : ["A", "B", "C", "D"].indexOf(k);
        if (idx >= 0 && idx < choices.length) pick(idx);
      };
      document.addEventListener("keydown", onKey);

      const pick = i => {
        if (locked) return;
        locked = true;
        document.removeEventListener("keydown", onKey);
        buttons.forEach((b, j) => {
          b.disabled = true;
          b.classList.add(j === i ? "is-selected" : "is-dismissed");
        });
        setTimeout(() => resolve(choices[i]), 650);
      };
    });
  }
};
