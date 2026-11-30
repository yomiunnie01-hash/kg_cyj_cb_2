/* =========================================================
   SceneStage — 배경 레이어 + NPC 레이어 + 입자 + 챕터 카드
   배경과 NPC는 서로 독립된 ImageLayer 로 각각 교체됩니다.
   ========================================================= */
window.RF = window.RF || {};

RF.SceneStage = class SceneStage {
  constructor(root) {
    const { h } = RF.util;
    this.root = root;
    root.classList.add("stage");

    this.bgEl = h("div.stage__bg");
    this.veil = h("div.stage__veil");
    this.canvas = h("canvas.stage__particles", { "aria-hidden": "true" });
    this.npcEl = h("div.stage__npc");
    this.fxEl = h("div.stage__fx");
    this.chapterCard = h("div.chapter-card", { "aria-live": "polite" },
      h("span.chapter-card__line"),
      h("span.chapter-card__no"),
      h("strong.chapter-card__title"),
      h("span.chapter-card__line"));
    this.dim = h("div.stage__dim");

    root.append(this.bgEl, this.veil, this.canvas, this.npcEl, this.fxEl, this.chapterCard, this.dim);

    this.bg = new RF.ImageLayer(this.bgEl, { kind: "bg" });
    this.npc = new RF.ImageLayer(this.npcEl, { kind: "npc", fallbackIcon: "i-butler-silhouette" });
    this.particles = new RF.Particles(this.canvas, { density: 0.00005 });

    const npcData = RF.ASSETS.npc.lucian;
    this.npcEl.classList.toggle("is-cutout", !!npcData.cutout);
    RF.ImageLayer.preload(Object.values(npcData.expressions));
    RF.ImageLayer.preload(Object.values(RF.ASSETS.backgrounds).map(b => b.src));
  }

  start() { this.particles.start(); }
  stop() { this.particles.stop(); }

  setBackground(key) {
    const b = RF.ASSETS.backgrounds[key] || {};
    this.root.dataset.scene = key;
    return this.bg.show(b.src, { tint: b.tint, label: b.label });
  }

  setExpression(expr) {
    const npc = RF.ASSETS.npc.lucian;
    const src = npc.expressions[expr] || npc.expressions.default;
    const changed = this.npcEl.dataset.expression !== expr;
    this.npcEl.dataset.expression = expr;
    if (changed) {
      this.npcEl.classList.remove("react");
      void this.npcEl.offsetWidth;
      this.npcEl.classList.add("react");
    }
    return this.npc.show(src, { label: npc.name, alt: npc.name + " (" + expr + ")" });
  }

  showNpc(visible) { this.npcEl.classList.toggle("is-hidden", !visible); }

  /** 장면 전환: 어둡게 → 교체 → 밝게 (+챕터 카드) */
  async transition(bgKey, chapter) {
    const { wait } = RF.util;
    const npcWasVisible = !this.npcEl.classList.contains("is-hidden");
    this.showNpc(false);
    this.root.classList.add("is-dimmed");
    await wait(450);
    await this.setBackground(bgKey);
    this.root.classList.remove("is-dimmed");
    if (chapter) await this.showChapter(chapter);
    if (npcWasVisible) { this.showNpc(true); await wait(250); }
  }

  async showChapter(chapter) {
    const { wait } = RF.util;
    this.chapterCard.querySelector(".chapter-card__no").textContent = chapter.no;
    this.chapterCard.querySelector(".chapter-card__title").textContent = chapter.title;
    this.chapterCard.classList.add("is-visible");
    RF.audio.play("chapter");
    await wait(1500);
    this.chapterCard.classList.remove("is-visible");
    await wait(350);
  }
};
