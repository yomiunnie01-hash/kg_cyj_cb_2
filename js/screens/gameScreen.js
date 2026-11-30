/* =========================================================
   GameScreen — 챗봇(비주얼 노벨) 게임 화면
   레이아웃: 상단바 / 무대(배경+NPC) + 상태창 / 대화창 + 선택지
   스크립트 흐름: 프롤로그 → 이름 입력 → Q1~Q5 → 운명 분석
   ========================================================= */
window.RF = window.RF || {};

RF.GameScreen = class GameScreen {
  constructor(root, { onComplete }) {
    const { h, icon } = RF.util;
    this.root = root;
    this.onComplete = onComplete;
    this.token = 0;

    // ---- Top bar ----
    this.chapterNo = h("span.topbar__chapter-no");
    this.chapterTitle = h("strong.topbar__chapter-title");
    const progressEl = h("div.topbar__progress");
    this.statusBtn = h("button.topbar__status-btn", { type: "button", "aria-controls": "status-panel", "aria-label": "영혼 상태창 열기" },
      icon("i-scroll"), h("span", { text: "상태창" }));
    const topbar = h("header.topbar",
      h("div.topbar__brand", icon("i-book-crest", "topbar__crest"), h("span.topbar__logo", { text: "빙의했습니다!" })),
      h("div.topbar__chapter", this.chapterNo, this.chapterTitle),
      h("div.topbar__right", progressEl, RF.ui.soundToggle(), this.statusBtn));

    // ---- Main ----
    const stageEl = h("div");
    const statusEl = h("aside");
    const main = h("div.game-main", h("div.stage-wrap", stageEl), statusEl);

    // ---- Console (dialogue + choices) ----
    const dialogueEl = h("div");
    const choicesEl = h("div");
    const consoleEl = h("div.console", dialogueEl, choicesEl);

    const win = h("div.game-window", topbar, main, consoleEl);
    root.replaceChildren(h("div.game-screen__backdrop"), win);

    this.stage = new RF.SceneStage(stageEl);
    this.status = new RF.StatusPanel(statusEl);
    this.dialogue = new RF.DialogueBox(dialogueEl);
    this.choices = new RF.ChoiceList(choicesEl);
    this.nameForm = new RF.NameForm(choicesEl);
    this.progress = new RF.ProgressMeter(progressEl, RF.QUESTIONS.length);
    this.analysis = new RF.AnalysisOverlay(this.stage.fxEl);

    this.statusBtn.addEventListener("click", () => this.status.open());
    const npc = RF.ASSETS.npc.lucian;
    this.dialogue.setSpeaker(npc.name, npc.title);
  }

  // ---------- 공용 헬퍼 ----------
  _guard(token) { if (token !== this.token) throw new Error("__aborted__"); }

  setChapter(ch) {
    this.chapterNo.textContent = ch.no;
    this.chapterTitle.textContent = ch.title;
  }

  /** NPC 한 줄: 표정 변경 + 타이핑 */
  async line(l, token, opts) {
    this._guard(token);
    this.stage.setExpression(l.expression || "default");
    const text = RF.util.fill(l.text, { name: RF.state.get().userName });
    await this.dialogue.say(opts && opts.segments ? opts.segments : text);
    this._guard(token);
    if (!opts || opts.wait !== false) {
      await this.dialogue.waitAdvance();
      this._guard(token);
    }
  }

  // ---------- 진입 ----------
  async enter(debugScene) {
    const token = ++this.token;
    RF.state.reset();
    this.progress.set(0);
    this.stage.fxEl.replaceChildren();
    this.stage.showNpc(true);
    this.root.classList.remove("is-finale");
    this.dialogue.clear();
    this.dialogue.setTag("");
    this.choices.setHint("대화창을 누르면 이야기가 이어집니다");
    this.stage.start();
    try {
      await this.run(token, debugScene);
    } catch (e) {
      if (e.message !== "__aborted__") console.error(e);
    }
  }

  leave() {
    this.token++;
    this.dialogue.clear();
    this.stage.stop();
    this.status.close();
  }

  // ---------- 스크립트 흐름 ----------
  async run(token, debugScene) {
    const P = RF.SCRIPT.prologue;
    const startAt = debugScene ? RF.QUESTIONS.findIndex(q => q.id === debugScene) : -1;
    const skipToAnalysis = debugScene === "analysis";

    if (startAt < 0 && !skipToAnalysis) {
      // 1) 프롤로그
      RF.state.setPhase("prologue", RF.ASSETS.backgrounds.prologue.label);
      this.setChapter(P.chapter);
      this.stage.showNpc(false);
      await this.stage.setBackground(P.background);
      await this.stage.showChapter(P.chapter);
      this._guard(token);
      this.stage.showNpc(true);
      await RF.util.wait(300);
      const lines = P.lines;
      for (let i = 0; i < lines.length - 1; i++) await this.line(lines[i], token);
      await this.line(lines[lines.length - 1], token, { wait: false });

      // 2) 이름 입력
      let name = await this.nameForm.ask(P.namePrompt);
      this._guard(token);
      this.choices.setHint("대화창을 누르면 이야기가 이어집니다");
      if (!name) {
        name = P.namePrompt.fallbackName;
        RF.state.setName(name);
        await this.line(P.namePrompt.emptyReaction, token);
      } else {
        RF.state.setName(name);
      }
      for (const l of P.afterName) await this.line(l, token);
    } else {
      RF.state.setName("테스트 영혼");
    }

    // 3) 질문 5개
    if (!skipToAnalysis) {
      for (let i = Math.max(0, startAt); i < RF.QUESTIONS.length; i++) {
        await this.runQuestion(RF.QUESTIONS[i], i, token);
      }
      await this.line(RF.SCRIPT.finale.line, token);
    }

    // 4) 운명 분석
    await this.runAnalysis(token);
  }

  async runQuestion(q, i, token) {
    const bg = RF.ASSETS.backgrounds[q.background];
    RF.state.setPhase("question", bg && bg.label);
    this.dialogue.clear();
    this.setChapter(q.chapter);
    await this.stage.transition(q.background, q.chapter);
    this._guard(token);

    const n = String(i + 1).padStart(2, "0");
    this.dialogue.setTag("QUESTION " + n + " / " + String(RF.QUESTIONS.length).padStart(2, "0"));
    await this.line({ expression: q.leadExpression, text: "" }, token, {
      wait: false,
      segments: [
        { text: q.lead, className: "dialogue__lead" },
        { text: "\n" },
        { text: q.question, className: "dialogue__question" }
      ]
    });

    const choice = await this.choices.ask(q.choices);
    this._guard(token);
    if (!RF.state.answer(i, choice)) return; // 중복 기록 방지
    this.progress.set(RF.state.answeredCount());
    this.dialogue.setTag("");
    this.choices.setHint("대화창을 누르면 이야기가 이어집니다");
    await this.line(choice.reaction, token);
  }

  async runAnalysis(token) {
    const A = RF.SCRIPT.analysis;
    RF.state.setPhase("analysis", RF.ASSETS.backgrounds.analysis.label);
    this.progress.set(RF.QUESTIONS.length);
    this.setChapter(A.chapter);
    this.dialogue.setTag("");
    this.choices.setHint("운명을 해석하는 중입니다…");
    this.root.classList.add("is-finale");
    this.stage.showNpc(false);
    await this.stage.transition("analysis");
    this._guard(token);
    this.dialogue.clear();
    this.dialogue.say("마법진이 당신의 선택을 읽어 내려갑니다…");

    await this.analysis.run(A);
    this._guard(token);
    const r = this.stage.root.getBoundingClientRect();
    this.stage.particles.burst(r.width / 2, r.height / 2, 90);

    // ---- 운명 결정 (한 번만 생성되어 고정) ----
    const forced = new URLSearchParams(location.search).get("char");
    const result = RF.Fate.generate(forced);

    this.stage.fxEl.replaceChildren();
    this.stage.showNpc(true);
    this.root.classList.remove("is-finale");
    const R = RF.SCRIPT.reveal;
    await this.line(result.hidden ? R.hidden : R.normal, token, { wait: false });

    // 선택지 영역에 '운명 확인하기' 버튼
    const { h, icon } = RF.util;
    const go = h("button.btn-gold.reveal-btn", { type: "button", "data-sfx": "select" },
      icon("i-sparkle", "btn-gold__spark"), h("span", { text: R.button }), icon("i-sparkle", "btn-gold__spark"));
    this.choices.root.className = "choices is-action";
    this.choices.root.replaceChildren(go);
    go.focus({ preventScroll: true });
    await new Promise(resolve => go.addEventListener("click", resolve, { once: true }));
    this._guard(token);
    go.disabled = true;
    this.onComplete();
  }
};
