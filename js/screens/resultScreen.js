/* =========================================================
   ResultScreen — 고전 육성 시뮬레이션의 엔딩 화면
   왼쪽(모바일: 위) 운명 카드 / 오른쪽(모바일: 아래) 양피지 엔딩 문서
   공개 연출: (히든이면 금빛 섬광) → 카드 뒤집기 + 입자 → 문서 순차 등장
   ========================================================= */
window.RF = window.RF || {};

RF.ResultScreen = class ResultScreen {
  constructor(root, { onReplay }) {
    const { h, icon } = RF.util;
    const R = RF.SCRIPT.result;
    this.root = root;
    this.token = 0;

    // ---- 배경 레이어 ----
    const bgEl = h("div.result-screen__bg");
    this.bg = new RF.ImageLayer(bgEl, { kind: "bg" });
    const canvas = h("canvas.result-screen__particles", { "aria-hidden": "true" });
    this.particles = new RF.Particles(canvas, { density: 0.00007, maxSize: 2.4 });

    // ---- 상단 ----
    const replayTop = h("button.result-top__replay", { type: "button" }, icon("i-sparkle"), h("span", { text: R.replay }));
    replayTop.addEventListener("click", onReplay);
    const top = h("header.result-top",
      h("div.topbar__brand", icon("i-book-crest", "topbar__crest"), h("span.topbar__logo", { text: "빙의했습니다!" })),
      h("span.result-top__ending", { text: "ENDING" }),
      h("div.result-top__right", RF.ui.soundToggle(), replayTop));

    // ---- 카드 ----
    const cardEl = h("div");
    this.card = new RF.FateCard(cardEl);

    // ---- 문서 ----
    this.noteAvatar = h("img.lucian-note__avatar", { alt: "", draggable: "false" });
    this.noteText = h("p.lucian-note__text");
    const note = h("div.lucian-note.reveal",
      h("span.lucian-note__portrait", this.noteAvatar),
      h("div.lucian-note__body", h("span.lucian-note__name", { text: RF.ASSETS.npc.lucian.name }), this.noteText));
    this.noteTyper = new RF.Typewriter(this.noteText, { speed: 26 });

    this.hiddenBanner = h("div.hidden-banner", icon("i-sparkle"), h("span", { text: R.hiddenBanner }), icon("i-sparkle"));
    this.typeEl = h("h1.ending__type");
    this.quoteEl = h("p.ending__quote");
    this.storyEl = h("p.ending__story");
    this.idList = h("dl.idcard");
    this.statsEl = h("ul");
    this.stats = new RF.StatBars(this.statsEl);
    this.questText = h("p.quest__text");
    this.questReward = h("p.quest__reward-text");
    this.tagsEl = h("p.ending__tags");

    const replayBottom = h("button.btn-gold.result-actions__replay", { type: "button" },
      icon("i-sparkle", "btn-gold__spark"), h("span", { text: R.replay }));
    replayBottom.addEventListener("click", onReplay);

    const shareEl = h("div");
    this.shareBar = new RF.ShareBar(shareEl);

    const section = (title, ...children) => h("section.ending__section.reveal",
      h("h2.ending__subtitle", { text: title }), ...children);

    this.statsSection = section(R.sections.stats, this.statsEl);
    const doc = h("article.ending",
      note,
      h("header.ending__head.reveal",
        h("p.ending__eyebrow", { text: R.eyebrow }),
        h("p.ending__lead", { text: R.heading }),
        this.hiddenBanner,
        this.typeEl,
        this.quoteEl),
      h("div.ending__story-wrap.reveal", this.storyEl),
      section(R.sections.id, this.idList),
      this.statsSection,
      section(R.sections.quest,
        h("div.quest",
          h("span.quest__badge", { text: "QUEST 01" }),
          this.questText,
          h("div.quest__reward", h("span.quest__reward-label", { text: R.sections.reward }), this.questReward))),
      h("footer.ending__foot.reveal",
        this.tagsEl,
        shareEl,
        h("div.result-actions", replayBottom)));
    RF.ui.ornate(doc, { size: "md" });
    this.doc = doc;

    // ---- 히든 등장 섬광 ----
    this.flash = h("div.hidden-flash", { "aria-hidden": "true" },
      icon("i-magic-circle", "hidden-flash__circle"),
      h("p.hidden-flash__title", { text: R.hiddenBanner }),
      h("p.hidden-flash__sub", { text: R.hiddenSub }));

    this.scroller = h("div.result-scroll",
      top,
      h("div.result-layout", h("div.result-layout__card", cardEl), doc));

    root.replaceChildren(bgEl, h("div.result-screen__veil"), icon("i-magic-circle", "result-screen__circle"), canvas, this.scroller, this.flash);
    this.cardEl = cardEl;
  }

  render(r) {
    const { h } = RF.util;
    const L = r.labels;
    this.root.classList.toggle("is-hidden-result", r.hidden);
    this.card.set(r);
    this.typeEl.textContent = r.type;
    this.quoteEl.textContent = "“" + r.quote + "”";
    this.storyEl.textContent = r.story;

    const row = (label, value, extraCls) =>
      h("div.idcard__row" + (extraCls ? "." + extraCls : ""), h("dt", { text: label }), h("dd", value));
    this.idList.replaceChildren(
      row(L.name, h("strong.idcard__name", { text: r.name }), "is-wide"),
      row(L.rank, r.rank),
      row(L.house, r.house),
      row(L.wealth, h("span.idcard__gold", { text: r.wealth })),
      row(L.ability, r.ability),
      row(L.partner, r.partner),
      row(L.situation, r.situation),
      row(L.difficulty, h("span.idcard__difficulty",
        RF.ui.stars(r.difficulty, 5),
        h("span.idcard__difficulty-text", { text: RF.DIFFICULTY_TEXT[r.difficulty] })), "is-wide"));

    this.stats.set(r.stats, r.statLabels);
    this.shareBar.setResult(r);
    this.questText.textContent = r.quest.text;
    this.questReward.textContent = r.quest.reward;
    this.tagsEl.textContent = r.tags.join("  ");

    const C = RF.SCRIPT.result.comments;
    this.comment = r.hidden ? C.hidden : (C[r.difficulty] || C[3]);
    const npc = RF.ASSETS.npc.lucian;
    this.noteAvatar.src = npc.expressions[this.comment.expression] || npc.expressions.default;
    this.noteAvatar.onerror = () => this.noteAvatar.classList.add("is-broken");
  }

  async enter() {
    const { wait, nextFrame } = RF.util;
    const token = ++this.token;
    if (this.io) this.io.disconnect();
    const r = RF.state.get().result;
    if (!r) return;
    RF.state.setPhase("result");

    const b = RF.ASSETS.backgrounds.prologue;
    this.bg.show(b.src, { tint: b.tint, label: b.label });
    this.render(r);
    this.scroller.scrollTop = 0;
    this.root.querySelectorAll(".reveal").forEach(el => el.classList.remove("is-shown"));
    this.statsSection.classList.remove("is-animated");
    this.noteText.textContent = "";
    this.root.classList.remove("is-revealed");
    this.particles.start();

    await nextFrame();
    await wait(700);
    if (token !== this.token) return;

    // 히든 캐릭터 섬광
    if (r.hidden) {
      this.flash.classList.add("is-on");
      RF.audio.duck(.3, 4500);
      RF.audio.play("hidden");
      await wait(1900);
      if (token !== this.token) return;
      this.flash.classList.remove("is-on");
      await wait(250);
    }

    // 카드 뒤집기 + 입자
    if (!r.hidden) { RF.audio.duck(.35, 3500); RF.audio.play("reveal"); }
    this.card.reveal();
    this.root.classList.add("is-revealed");
    await wait(550);
    if (token !== this.token) return;
    const cr = this.cardEl.getBoundingClientRect();
    const rr = this.root.getBoundingClientRect();
    this.particles.burst(cr.left - rr.left + cr.width / 2, cr.top - rr.top + cr.height / 2, r.hidden ? 160 : 90);
    await wait(450);
    setTimeout(() => { if (token === this.token) this.shareBar.prewarm(); }, 2200);

    // 문서 순차 공개 — 화면에 보이는 섹션부터 차례로 (모바일은 스크롤 시 등장)
    const name = RF.state.get().userName;
    const show = el => {
      el.classList.add("is-shown");
      if (el === this.statsSection) { this.statsSection.classList.add("is-animated"); this.stats.animate(); }
      if (el.classList.contains("lucian-note")) this.noteTyper.play(RF.util.fill(this.comment.text, { name }));
    };
    const items = [...this.root.querySelectorAll(".reveal")];
    if (!("IntersectionObserver" in window)) { items.forEach(show); return; }
    let queue = Promise.resolve();
    this.io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach(e => {
        this.io.unobserve(e.target);
        queue = queue.then(async () => {
          if (token !== this.token) return;
          show(e.target);
          await wait(140);
        });
      });
    }, { root: this.scroller, threshold: 0.12 });
    items.forEach(el => this.io.observe(el));
  }

  leave() {
    this.token++;
    if (this.io) this.io.disconnect();
    this.noteTyper.cancel();
    this.particles.stop();
    this.flash.classList.remove("is-on");
  }
};
