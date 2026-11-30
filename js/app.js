/* =========================================================
   앱 진입점 — 화면 전환(커튼 페이드) 관리
   개발용 바로가기 (디자인 확인용):
     ?screen=game                 → 프롤로그부터
     ?screen=game&scene=q3        → 3번 질문부터 (q1~q5)
     ?screen=game&scene=analysis  → 운명 분석 연출 → 결과
     ?screen=result               → 결과 화면 바로 보기 (랜덤)
     ?screen=result&char=28       → 특정 캐릭터 결과 (1~30, 28~30 히든)
     (char 는 game 화면에도 적용: ?screen=game&scene=analysis&char=29)
   ========================================================= */
window.RF = window.RF || {};

(function () {
  const curtain = document.getElementById("curtain");
  const screens = {
    title: document.getElementById("screen-title"),
    game: document.getElementById("screen-game"),
    result: document.getElementById("screen-result")
  };
  let current = null;
  let busy = false;

  const ctrl = {
    title: new RF.TitleScreen(screens.title, { onStart: () => go("game") }),
    game: new RF.GameScreen(screens.game, { onComplete: () => go("result") }),
    result: new RF.ResultScreen(screens.result, { onReplay: () => go("title") })
  };

  async function go(name, arg) {
    if (busy) return; // 전환 중 중복 클릭 방지
    busy = true;
    const { wait } = RF.util;
    if (current) {
      curtain.classList.add("is-closed");
      await wait(650);
      ctrl[current].leave();
      screens[current].classList.remove("is-active");
    }
    screens[name].classList.add("is-active");
    current = name;
    ctrl[name].enter(arg);
    await wait(80);
    curtain.classList.remove("is-closed");
    busy = false;
  }

  // ---- 개발용 진입 ----
  const params = new URLSearchParams(location.search);
  const screen = params.get("screen");
  if (screen === "result") {
    RF.state.reset();
    RF.state.setName("테스트 영혼");
    RF.QUESTIONS.forEach((q, i) => RF.state.answer(i, q.choices[Math.floor(RF.Fate.rand() * 4)]));
    RF.Fate.generate(params.get("char"));
    go("result");
  } else if (screen === "game") {
    go("game", params.get("scene") || undefined);
  } else {
    go("title");
  }
})();
