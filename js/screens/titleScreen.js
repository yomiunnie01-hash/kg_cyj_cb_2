/* =========================================================
   TitleScreen — 고전 판타지 게임 시작 화면
   ========================================================= */
window.RF = window.RF || {};

RF.TitleScreen = class TitleScreen {
  constructor(root, { onStart }) {
    const { h, icon } = RF.util;
    const T = RF.SCRIPT.title;
    this.root = root;

    const bgEl = h("div.title-screen__bg");
    this.bg = new RF.ImageLayer(bgEl, { kind: "bg" });
    const canvas = h("canvas.title-screen__particles", { "aria-hidden": "true" });

    this.startBtn = h("button.btn-newgame", { type: "button", "data-sfx": "start" },
      h("span.btn-newgame__glow", { "aria-hidden": "true" }),
      icon("i-sparkle", "btn-newgame__spark btn-newgame__spark--l"),
      h("span.btn-newgame__label",
        h("span.btn-newgame__en", { text: T.startLabel }),
        h("span.btn-newgame__ko", { text: T.startSub })),
      icon("i-sparkle", "btn-newgame__spark btn-newgame__spark--r"));
    this.startBtn.addEventListener("click", () => {
      if (this.startBtn.disabled) return;
      this.startBtn.disabled = true;
      RF.audio.startBgm();
      onStart();
    });

    const meta = h("ul.title-meta", ...T.meta.map(m => h("li", { text: m })));

    const frame = h("div.title-screen__frame", { "aria-hidden": "true" });
    RF.ui.ornate(frame, { size: "lg" });

    const content = h("div.title-screen__content",
      h("p.title-eyebrow", { text: T.eyebrow }),
      icon("i-book-crest", "title-crest"),
      h("h1.title-logo",
        h("span.title-logo__text", { text: T.logo, "data-text": T.logo })),
      h("div.title-divider", { "aria-hidden": "true" }, h("span"), icon("i-sparkle"), h("span")),
      h("p.title-tagline", { text: T.tagline }),
      h("p.title-teaser", { text: T.teaser }),
      this.startBtn,
      meta);

    root.replaceChildren(
      bgEl,
      h("div.title-screen__veil"),
      icon("i-magic-circle", "title-screen__circle"),
      canvas,
      frame,
      content,
      RF.ui.soundToggle("sound-toggle--title"),
      h("p.title-footnote", { text: T.footnote }));

    this.particles = new RF.Particles(canvas, { density: 0.00008, maxSize: 2.6 });
    const b = RF.ASSETS.backgrounds.prologue;
    this.bg.show(b.src, { tint: b.tint, label: b.label });
  }

  enter() {
    this.startBtn.disabled = false;
    this.particles.start();
    setTimeout(() => this.startBtn.focus({ preventScroll: true }), 400);
  }

  leave() { this.particles.stop(); }
};
