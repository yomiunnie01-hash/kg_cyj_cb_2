/* =========================================================
   FateCard — 타로카드 × 황실 신분증 형태의 캐릭터 카드
   - 뒷면(운명의 문장) → 앞면(일러스트) 뒤집기 연출
   - 히든 캐릭터: .is-hidden-char 로 특별 골드 프레임
   ========================================================= */
window.RF = window.RF || {};

RF.toRoman = function (n) {
  const map = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
};

RF.DIFFICULTY_TEXT = ["걱정 없음", "매우 쉬움", "쉬움", "보통", "어려움", "지옥"];

RF.ui.stars = function (count, total, cls) {
  const { h, icon } = RF.util;
  return h("span." + (cls || "stars"), { role: "img", "aria-label": "별 " + total + "개 중 " + count + "개" },
    ...Array.from({ length: total }, (_, i) => icon("i-star", "stars__star" + (i < count ? " is-on" : ""))));
};

RF.FateCard = class FateCard {
  constructor(root) {
    const { h, icon } = RF.util;
    this.root = root;
    root.classList.add("fate-card");

    // 뒷면
    const back = h("div.fate-card__face.fate-card__back",
      icon("i-magic-circle", "fate-card__back-circle"),
      icon("i-book-crest", "fate-card__back-crest"),
      h("span.fate-card__back-label", { text: "FATUM" }));
    RF.ui.ornate(back, { size: "sm" });

    // 앞면
    this.noEl = h("span.fate-card__no");
    this.romanEl = h("span.fate-card__roman");
    const artEl = h("div.fate-card__art");
    this.art = new RF.ImageLayer(artEl, { kind: "art", fallbackIcon: "i-sparkle" });
    this.lineageEl = h("span.fate-card__lineage");
    this.typeEl = h("strong.fate-card__type");
    this.nameEl = h("span.fate-card__name");
    this.starsWrap = h("span.fate-card__stars");
    this.ribbon = h("span.fate-card__ribbon", { text: "HIDDEN" });

    const front = h("div.fate-card__face.fate-card__front",
      h("div.fate-card__head", this.noEl, this.romanEl),
      h("div.fate-card__art-frame", artEl, this.ribbon),
      h("div.fate-card__plate", this.lineageEl, this.typeEl, this.nameEl, this.starsWrap));
    RF.ui.ornate(front, { size: "sm" });

    this.inner = h("div.fate-card__inner", back, front);
    root.replaceChildren(h("div.fate-card__glow", { "aria-hidden": "true" }), this.inner);
  }

  set(r) {
    this.root.classList.toggle("is-hidden-char", r.hidden);
    this.root.classList.remove("is-revealed");
    this.noEl.textContent = "CHARACTER NO. " + String(r.no).padStart(2, "0");
    this.romanEl.textContent = RF.toRoman(r.no);
    this.lineageEl.textContent = r.lineageLabel;
    this.typeEl.textContent = r.type;
    this.nameEl.textContent = r.name;
    this.starsWrap.replaceChildren(
      RF.util.h("span.fate-card__stars-label", { text: r.labels.difficulty }),
      RF.ui.stars(r.difficulty, 5));
    this.art.show(r.image, { label: r.type, alt: r.type + " 일러스트", tint: r.hidden ? "#b08b55" : "#7d6688" });
  }

  reveal() { this.root.classList.add("is-revealed"); }
};
