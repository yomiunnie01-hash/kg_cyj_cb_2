/* =========================================================
   운명 결정 로직 (기획서 06. 랜덤 캐릭터 배정 시스템)
   1) 히든 캐릭터 3% 먼저 판정 (28~30 중 균등)
   2) 나머지 97% 중
      - 70%: 선택 기반 가중치 추첨 (가중치 = 1 + 해당 계열 점수)
      - 30%: 일반 캐릭터 27종 균등 추첨
   3) 이름·소속·재산·능력·상대·상황·퀘스트·능력치를 범위 내 랜덤 조합
   결과는 RF.state.lockResult() 로 고정되어 다시 하기 전까지 바뀌지 않습니다.
   ========================================================= */
window.RF = window.RF || {};

RF.Fate = (function () {
  const RATE = { hidden: 0.03, weighted: 0.70 };

  /** 0 이상 1 미만 난수 (가능하면 crypto 사용) */
  function rand() {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return a[0] / 4294967296;
    }
    return Math.random();
  }
  const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
  const pick = arr => arr[Math.floor(rand() * arr.length)];

  function weightedPick(items, weightOf) {
    const total = items.reduce((s, it) => s + weightOf(it), 0);
    let r = rand() * total;
    for (const it of items) {
      r -= weightOf(it);
      if (r < 0) return it;
    }
    return items[items.length - 1];
  }

  /** 1단계: 어떤 캐릭터인지 추첨 */
  function draw(scores, forcedNo) {
    const all = RF.CHARACTERS;
    if (forcedNo) {
      const c = all.find(x => x.no === Number(forcedNo));
      if (c) return { char: c, method: "forced" };
    }
    const hidden = all.filter(c => c.hidden);
    const normal = all.filter(c => !c.hidden);
    if (rand() < RATE.hidden) return { char: pick(hidden), method: "hidden" };
    if (rand() < RATE.weighted) {
      return { char: weightedPick(normal, c => 1 + (scores[c.lineage] || 0)), method: "weighted" };
    }
    return { char: pick(normal), method: "random" };
  }

  /** 재산 숫자를 보기 좋게 반올림 (유효숫자 3자리) */
  function niceNumber(n) {
    if (n < 1000) return n;
    const p = Math.pow(10, Math.floor(Math.log10(n)) - 2);
    return Math.round(n / p) * p;
  }
  function formatGold(n) { return n.toLocaleString("ko-KR") + " 골드"; }
  /** 공유 카드용 짧은 표기: 1,250,000 → 125만 골드 */
  function formatGoldShort(n) {
    if (n >= 100000000) return (Math.round(n / 10000000) / 10) + "억 골드";
    if (n >= 10000) return Math.round(n / 10000).toLocaleString("ko-KR") + "만 골드";
    return n.toLocaleString("ko-KR") + " 골드";
  }

  function makeName(c) {
    const N = RF.NAMES;
    if (c.nameStyle === "custom") return { full: pick(c.names), family: "" };
    const pool = c.gender === "n" ? N.first.f.concat(N.first.m, N.first.n) : N.first[c.gender];
    const first = pick(pool);
    if (c.nameStyle === "imperial") {
      return { full: first + " " + pick(N.imperialMiddle) + " " + N.imperialFamily, family: N.imperialFamily };
    }
    if (c.nameStyle === "common") {
      const fam = pick(N.commonFamily);
      return { full: first + " " + fam, family: fam };
    }
    const fam = pick(N.nobleFamily);
    return { full: first + " " + pick(N.middle) + " " + fam, family: fam };
  }

  /** src 중 allowed 에 있는 키만 (exclude 에 있는 키는 제외) */
  function pickKeys(src, allowed, exclude) {
    const out = {};
    Object.keys(src || {}).forEach(k => {
      if (k in allowed && !(exclude && k in exclude)) out[k] = src[k];
    });
    return out;
  }

  /** 2단계: 세부 설정 생성 */
  function build(c, method) {
    const N = RF.NAMES;
    const name = makeName(c);
    let noble = pick(N.nobleFamily);
    if (noble === name.family) noble = pick(N.nobleFamily.filter(f => f !== name.family));
    const vars = { family: name.family, noble, empire: N.empire };
    const fill = s => RF.util.fill(s, vars);

    vars.house = fill(pick(c.house));
    const rank = fill(pick(c.rank));

    let wealth, wealthShort, wealthValue = null;
    if (typeof c.wealth[0] === "number") {
      wealthValue = niceNumber(int(c.wealth[0], c.wealth[1]));
      wealth = formatGold(wealthValue);
      wealthShort = formatGoldShort(wealthValue);
    } else {
      wealth = wealthShort = pick(c.wealth);
    }

    const stats = {};
    Object.keys(RF.STAT_LABELS).forEach(k => {
      const r = c.stats[k] || [0, 0];
      stats[k] = int(r[0], r[1]);
    });

    const q = pick(c.quests);
    return {
      no: c.no,
      type: c.type,
      lineage: c.lineage,
      lineageLabel: RF.LINEAGE_LABELS[c.lineage],
      hidden: !!c.hidden,
      image: RF.ASSETS.characterImage(c.no),
      quote: c.quote,
      story: fill(c.story),
      name: name.full,
      rank,
      house: vars.house,
      wealth, wealthShort, wealthValue,
      ability: pick(c.abilities),
      partner: pick(c.partners),
      situation: pick(c.situations),
      difficulty: c.difficulty,
      quest: { text: q[0], reward: q[1] },
      stats,
      // 항목명: 신분증용 / 능력치용을 분리 (wealth 는 '보유 재산'과 '재력'이 서로 다름)
      labels: Object.assign({}, RF.RESULT_LABELS, pickKeys(c.labels, RF.RESULT_LABELS)),
      statLabels: Object.assign({}, RF.STAT_LABELS, pickKeys(c.labels, RF.STAT_LABELS, RF.RESULT_LABELS)),
      tags: c.tags.slice(),
      method,
      createdAt: Date.now()
    };
  }

  /** 현재 상태로 운명을 결정하고 고정. 이미 결정되었다면 기존 결과 반환 */
  function generate(forcedNo) {
    const s = RF.state.get();
    if (s.result) return s.result;
    const d = draw(s.scores, forcedNo);
    return RF.state.lockResult(build(d.char, d.method));
  }

  /** 확률 검증용: n회 추첨 결과 분포 (개발자 도구에서 RF.Fate.simulate() 실행) */
  function simulate(n, scores) {
    n = n || 100000;
    scores = scores || RF.state.get().scores;
    const count = { hidden: 0, weighted: 0, random: 0 };
    const byNo = {};
    for (let i = 0; i < n; i++) {
      const d = draw(scores);
      count[d.method]++;
      byNo[d.char.no] = (byNo[d.char.no] || 0) + 1;
    }
    Object.keys(count).forEach(k => (count[k] = (count[k] / n * 100).toFixed(2) + "%"));
    return { count, byNo };
  }

  return { generate, draw, build, simulate, rand };
})();
