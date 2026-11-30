/* =========================================================
   오디오 매니저 — BGM 루프 + 효과음
   - Web Audio API 사용 (iOS에서도 음량 조절 가능, 효과음 지연 최소)
   - 파일로 직접 연 경우(file://) 등 fetch 가 막히면 <audio> 요소로 대체
   - 브라우저 자동재생 정책: 첫 사용자 클릭(NEW GAME 등) 이후에만 재생
   - 소리 켜기/끄기 상태는 이 브라우저에만 기억 (localStorage)
   - 탭이 백그라운드로 가면 일시정지
   ========================================================= */
window.RF = window.RF || {};
RF.ui = RF.ui || {};

RF.audio = (function () {
  const KEY = "bingui.sound";
  const A = () => RF.ASSETS.audio;
  const listeners = new Set();

  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== "off"; } catch (e) { /* 저장소 사용 불가 */ }

  let ctx = null, master = null, bgmGain = null, sfxGain = null;
  let mode = null;            // "webaudio" | "element"
  const buffers = {};         // name → Promise<AudioBuffer|null>
  let bgmNode = null;         // AudioBufferSourceNode 또는 HTMLAudioElement
  let bgmWanted = false;
  let duckTimer = null;

  function emit() { listeners.forEach(fn => fn(enabled)); }

  /* ---------- 초기화 (사용자 제스처 안에서 호출) ---------- */
  function ensure() {
    if (mode) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    const canFetch = location.protocol !== "file:" && AC;
    if (canFetch) {
      mode = "webaudio";
      ctx = new AC();
      master = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      bgmGain.gain.value = 0;
      bgmGain.connect(master);
      sfxGain.connect(master);
      master.connect(ctx.destination);
      preload();
    } else {
      mode = "element";
    }
  }

  function unlock() {
    ensure();
    if (ctx && ctx.state === "suspended" && !document.hidden) ctx.resume().catch(() => {});
  }

  function load(name, src) {
    if (!buffers[name]) {
      buffers[name] = fetch(src)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(ab => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
        .catch(() => null);
    }
    return buffers[name];
  }

  function preload() {
    const cfg = A();
    load("bgm", cfg.bgm.src);
    Object.keys(cfg.sfx).forEach(k => load(k, cfg.sfx[k].src));
  }

  /** MP3 인코더가 앞뒤에 붙이는 무음을 찾아 루프 구간에서 제외 */
  function loopBounds(buf) {
    const d = buf.getChannelData(0);
    const th = 1e-4;
    let s = 0, e = d.length - 1;
    while (s < d.length && Math.abs(d[s]) < th) s++;
    while (e > s && Math.abs(d[e]) < th) e--;
    return [s / buf.sampleRate, (e + 1) / buf.sampleRate];
  }

  /* ---------- 효과음 ---------- */
  const recent = []; // 최근 재생한 효과음 (debug 용)

  function play(name) {
    if (!enabled) return;
    const cfg = A().sfx[name];
    if (!cfg) return;
    recent.push(name);
    if (recent.length > 12) recent.shift();
    unlock();
    if (mode === "webaudio") {
      load(name, cfg.src).then(buf => {
        if (!buf || !enabled) return;
        const src = ctx.createBufferSource();
        const g = ctx.createGain();
        g.gain.value = cfg.volume;
        src.buffer = buf;
        src.connect(g).connect(sfxGain);
        src.start();
      });
    } else {
      const el = new Audio(cfg.src);
      el.volume = cfg.volume;
      el.play().catch(() => {});
    }
  }

  /* ---------- BGM ---------- */
  function startBgm() {
    bgmWanted = true;
    if (!enabled || bgmNode) return;
    unlock();
    const cfg = A().bgm;
    if (mode === "webaudio") {
      const pending = {};
      bgmNode = pending; // 중복 시작 방지용 자리 표시
      load("bgm", cfg.src).then(buf => {
        if (bgmNode !== pending) return;
        if (!buf || !enabled || !bgmWanted) { bgmNode = null; return; }
        const src = ctx.createBufferSource();
        const [ls, le] = loopBounds(buf);
        src.buffer = buf;
        src.loop = true;
        src.loopStart = ls;
        src.loopEnd = le;
        src.connect(bgmGain);
        const now = ctx.currentTime;
        bgmGain.gain.cancelScheduledValues(now);
        bgmGain.gain.setValueAtTime(0, now);
        bgmGain.gain.linearRampToValueAtTime(cfg.volume, now + 2.5);
        src.start(now, ls);
        bgmNode = src;
      });
    } else {
      const el = new Audio(cfg.src);
      el.loop = true;
      el.volume = cfg.volume;
      el.play().catch(() => {});
      bgmNode = el;
    }
  }

  function stopBgm(fadeSec) {
    const node = bgmNode;
    bgmNode = null;
    if (!node) return;
    const f = fadeSec == null ? .8 : fadeSec;
    if (mode === "webaudio" && node.stop) {
      const now = ctx.currentTime;
      bgmGain.gain.cancelScheduledValues(now);
      bgmGain.gain.setValueAtTime(bgmGain.gain.value, now);
      bgmGain.gain.linearRampToValueAtTime(0, now + f);
      try { node.stop(now + f + .05); } catch (e) { /* 이미 정지 */ }
    } else if (node.pause) {
      node.pause();
    }
  }

  /** 결과 공개처럼 효과음을 강조할 때 BGM 음량을 잠시 낮춤 */
  function duck(level, ms) {
    if (mode !== "webaudio" || !bgmNode || !bgmNode.stop) return;
    const vol = A().bgm.volume;
    const now = ctx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(bgmGain.gain.value, now);
    bgmGain.gain.linearRampToValueAtTime(vol * level, now + .3);
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      if (!bgmNode || !ctx) return;
      const t = ctx.currentTime;
      bgmGain.gain.cancelScheduledValues(t);
      bgmGain.gain.setValueAtTime(bgmGain.gain.value, t);
      bgmGain.gain.linearRampToValueAtTime(vol, t + 1.5);
    }, ms || 3000);
  }

  /* ---------- 켜기 / 끄기 ---------- */
  function setEnabled(on) {
    enabled = !!on;
    try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) { /* 무시 */ }
    if (enabled) {
      unlock();
      if (bgmWanted) startBgm();
    } else {
      stopBgm(.3);
    }
    emit();
  }

  /* 탭 전환 시 일시정지 */
  document.addEventListener("visibilitychange", () => {
    if (mode === "webaudio" && ctx) {
      if (document.hidden) ctx.suspend().catch(() => {});
      else if (enabled) ctx.resume().catch(() => {});
    } else if (bgmNode && bgmNode.pause) {
      if (document.hidden) bgmNode.pause();
      else if (enabled) bgmNode.play().catch(() => {});
    }
  });

  /* 첫 터치/클릭에서 BGM 시작 (자동재생 정책상 그 전에는 재생 불가) */
  const firstGesture = () => {
    document.removeEventListener("pointerdown", firstGesture, true);
    document.removeEventListener("keydown", firstGesture, true);
    if (enabled) startBgm(); else bgmWanted = true;
  };
  document.addEventListener("pointerdown", firstGesture, true);
  document.addEventListener("keydown", firstGesture, true);

  /* 클릭 효과음: data-sfx 지정 요소는 그 소리, 그 밖의 버튼은 기본 클릭음 ("none"이면 무음) */
  document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest("[data-sfx], button");
    if (!el || el.disabled) return;
    const name = el.dataset.sfx || "click";
    if (name !== "none") play(name);
  }, true);

  /** 개발자 도구용: 현재 재생 상태 확인 (RF.audio.debug()) */
  async function debug() {
    const loaded = {};
    for (const k of Object.keys(buffers)) {
      const b = await buffers[k];
      loaded[k] = b ? +b.duration.toFixed(2) : null;
    }
    return {
      mode, enabled, bgmWanted,
      contextState: ctx ? ctx.state : null,
      bgmPlaying: !!(bgmNode && (bgmNode.stop || (bgmNode.paused === false))),
      bgmLoop: bgmNode && bgmNode.loop ? [+bgmNode.loopStart.toFixed(3), +bgmNode.loopEnd.toFixed(3)] : null,
      bgmVolume: bgmGain ? +bgmGain.gain.value.toFixed(3) : null,
      recentSfx: recent.slice(),
      loaded
    };
  }

  return {
    play, startBgm, stopBgm, duck, unlock, setEnabled, debug,
    isEnabled: () => enabled,
    toggle: () => setEnabled(!enabled),
    subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); }
  };
})();

/* ---------- 소리 켜기/끄기 버튼 (각 화면 상단에 배치) ---------- */
RF.ui.soundToggle = function (extraClass) {
  const ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const btn = RF.util.h("button.sound-toggle" + (extraClass ? "." + extraClass : ""), { type: "button", "data-sfx": "none" });
  const render = on => {
    btn.innerHTML = on ? ICON_ON : ICON_OFF;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "소리 끄기" : "소리 켜기");
    btn.title = on ? "소리 끄기" : "소리 켜기";
    btn.classList.toggle("is-off", !on);
  };
  btn.addEventListener("click", () => RF.audio.toggle());
  RF.audio.subscribe(render);
  render(RF.audio.isEnabled());
  return btn;
};
