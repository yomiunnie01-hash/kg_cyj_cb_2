/* =========================================================
   게임 상태 저장소 (메모리 전용 — 서버 저장 없음)
   - 새로고침 전까지 유지, 새로고침/다시하기 시 초기화
   - 같은 질문에 대한 중복 응답 기록을 차단
   - 결과(result)는 한 번 정해지면 reset 전까지 덮어쓰지 않음
   ========================================================= */
window.RF = window.RF || {};

RF.state = (function () {
  const listeners = new Set();
  let s;

  function initial() {
    const scores = {};
    Object.keys(RF.LINEAGES).forEach(k => (scores[k] = 0));
    return {
      runId: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      userName: "",
      answers: new Array(RF.QUESTIONS.length).fill(null),
      scores,
      location: "",
      phase: "title", // title | prologue | question | analysis | result
      result: null
    };
  }

  function emit() { listeners.forEach(fn => fn(get())); }
  function get() { return s; }

  function reset() { s = initial(); emit(); }

  function setName(name) {
    s.userName = name;
    emit();
  }

  function setPhase(phase, location) {
    s.phase = phase;
    if (location) s.location = location;
    emit();
  }

  /** 응답 기록. 이미 응답한 질문이면 false 반환(중복 방지) */
  function answer(qIndex, choice) {
    if (s.answers[qIndex]) return false;
    s.answers[qIndex] = { key: choice.key, text: choice.text, lineage: choice.lineage };
    if (choice.lineage && s.scores[choice.lineage] != null) s.scores[choice.lineage] += 2;
    emit();
    return true;
  }

  function answeredCount() { return s.answers.filter(Boolean).length; }

  /** 결과 고정 (다음 단계에서 사용) */
  function lockResult(result) {
    if (s.result) return s.result;
    s.result = Object.freeze(result);
    emit();
    return s.result;
  }

  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

  s = initial();
  return { get, reset, setName, setPhase, answer, answeredCount, lockResult, subscribe };
})();
