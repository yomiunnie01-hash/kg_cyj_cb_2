/* =========================================================
   ShareCard — SNS 공유용 세로 카드 (1080 × 1350 PNG)
   - 외부 라이브러리 없이 Canvas 2D 로 직접 그림
   - 사용자가 입력한 이름은 넣지 않고 '로판 속 이름'만 표시
   - 일러스트를 그릴 수 없는 환경(file:// 등)에서는 대체 디자인으로 그림
   - 결과가 고정이므로 생성된 PNG는 결과별로 캐시
   ========================================================= */
window.RF = window.RF || {};

RF.ShareCard = (function () {
  const W = 1080, H = 1350;
  const F = {
    title: '"Nanum Myeongjo", "Noto Serif KR", serif',
    en: '"Cinzel", "Times New Roman", serif',
    body: '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
  };
  const C = {
    plum: "#392837", plum6: "#4a3446", plum9: "#22171f", burgundy: "#652F42",
    gold: "#C4A375", goldLight: "#e8d3a6", goldPale: "#f4e7c8", goldDark: "#8f7246",
    ivory: "#FAF0DD", lavender: "#A58AAE", lavLight: "#d6c6dc"
  };
  let cache = { key: null, blob: null };

  /* ---------- 준비 ---------- */
  async function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const specs = [`800 56px ${F.title}`, `700 34px ${F.title}`, `600 22px ${F.en}`, `700 22px ${F.en}`, `500 24px ${F.body}`];
    await Promise.all(specs.map(s => document.fonts.load(s, "빙의했습니다 가나다 ABC 0123").catch(() => {})));
  }

  function loadImg(src) {
    return new Promise(resolve => {
      if (!src) return resolve(null);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /** index.html 의 SVG 스프라이트 심볼을 이미지로 변환 (장식용) */
  function symbolImage(id, color) {
    const sym = document.getElementById(id);
    if (!sym) return Promise.resolve(null);
    const vb = sym.getAttribute("viewBox");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" style="color:${color}" fill="${color}">${sym.innerHTML}</svg>`;
    return loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  }

  /* ---------- 그리기 헬퍼 ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function setFont(ctx, weight, size, family) { ctx.font = `${weight} ${size}px ${family}`; }

  /** maxW 안에 들어갈 때까지 글자 크기를 줄임 */
  function fitSize(ctx, text, maxW, weight, size, min, family) {
    let s = size;
    setFont(ctx, weight, s, family);
    while (ctx.measureText(text).width > maxW && s > min) { s -= 2; setFont(ctx, weight, s, family); }
    return s;
  }

  /** 두 줄로 나누기 (공백 기준, 가장 균형 잡힌 위치) */
  function splitTwo(ctx, text) {
    const words = text.split(" ");
    if (words.length < 2) { const m = Math.ceil(text.length / 2); return [text.slice(0, m), text.slice(m)]; }
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
      const d = Math.abs(ctx.measureText(a).width - ctx.measureText(b).width);
      if (!best || d < best.d) best = { a, b, d };
    }
    return [best.a, best.b];
  }

  /** 자간 있는 가운데 정렬 텍스트 (letterSpacing 미지원 브라우저 대응) */
  function spaced(ctx, text, cx, y, spacing) {
    const chars = [...text];
    const widths = chars.map(ch => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let x = cx - total / 2;
    ctx.textAlign = "left";
    chars.forEach((ch, i) => { ctx.fillText(ch, x, y); x += widths[i] + spacing; });
    ctx.textAlign = "center";
  }

  function divider(ctx, y, x0, x1) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, "rgba(196,163,117,0)");
    g.addColorStop(.5, C.gold);
    g.addColorStop(1, "rgba(196,163,117,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x0, y, x1 - x0, 1.5);
    ctx.save();
    ctx.translate(W / 2, y + .75);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = C.gold;
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }

  function stars(ctx, cx, y, count, size) {
    const gap = size * 1.15;
    const x0 = cx - (gap * 5) / 2 + gap / 2;
    setFont(ctx, 400, size, F.body);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < count ? C.goldLight : "rgba(196,163,117,.28)";
      ctx.fillText("★", x0 + i * gap, y);
    }
  }

  /* ---------- 카드 그리기 ---------- */
  async function draw(r, opts) {
    const T = RF.SCRIPT.result.card;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    const [art, corner, circle, sparkle] = await Promise.all([
      opts.withImage ? loadImg(r.image) : Promise.resolve(null),
      symbolImage("i-orn-corner", C.gold),
      symbolImage("i-magic-circle", C.goldLight),
      symbolImage("i-sparkle", C.goldLight)
    ]);

    // 배경
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, C.plum6); g.addColorStop(.55, C.plum); g.addColorStop(1, C.plum9);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(W / 2, 360, 40, W / 2, 360, 760);
    g.addColorStop(0, r.hidden ? "rgba(244,226,181,.30)" : "rgba(165,138,174,.30)");
    g.addColorStop(1, "rgba(165,138,174,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 마법진 워터마크
    if (circle) { ctx.globalAlpha = .07; ctx.drawImage(circle, W / 2 - 560, 420, 1120, 1120); ctx.globalAlpha = 1; }

    // 반짝이는 입자 (결과 번호 기반으로 고정 배치)
    let seed = r.no * 9301 + 49297;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 70; i++) {
      const x = 50 + rnd() * (W - 100), y = 50 + rnd() * (H - 100), rad = .8 + rnd() * 2.2;
      const pg = ctx.createRadialGradient(x, y, 0, x, y, rad * 4);
      pg.addColorStop(0, rnd() > .5 ? "rgba(244,226,181,.8)" : "rgba(214,198,220,.7)");
      pg.addColorStop(1, "rgba(244,226,181,0)");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(x, y, rad * 4, 0, Math.PI * 2); ctx.fill();
    }

    // 금색 이중 프레임 + 모서리 장식
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = "rgba(196,163,117,.45)"; ctx.lineWidth = 1;
    ctx.strokeRect(40, 40, W - 80, H - 80);
    if (corner) {
      const s = 130;
      [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([x, y, sx, sy]) => {
        ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy); ctx.drawImage(corner, 22, 22, s, s); ctx.restore();
      });
    }

    // 상단 문구
    ctx.fillStyle = C.gold;
    setFont(ctx, 600, 22, F.en);
    spaced(ctx, T.eyebrow, W / 2, 104, 7);
    ctx.fillStyle = C.ivory;
    fitSize(ctx, T.tagline, 860, 700, 34, 24, F.title);
    ctx.fillText(T.tagline, W / 2, 156);

    // 유형 줄 수에 따라 일러스트 높이 조절
    let typeLines = [r.type];
    let typeSize = fitSize(ctx, r.type, 880, 800, 58, 42, F.title);
    if (ctx.measureText(r.type).width > 880) {
      typeSize = 44; setFont(ctx, 800, typeSize, F.title);
      typeLines = splitTwo(ctx, r.type);
    }
    const extra = typeLines.length > 1 ? 50 : 0;

    // 일러스트
    const ax = 100, ay = 190, aw = 880, ah = 520 - extra - (r.hidden ? 24 : 0);
    ctx.save();
    if (r.hidden) { ctx.shadowColor = "rgba(244,226,181,.9)"; ctx.shadowBlur = 40; }
    rr(ctx, ax, ay, aw, ah, 22);
    ctx.fillStyle = C.plum6; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, ax, ay, aw, ah, 22); ctx.clip();
    if (art) {
      const sw = art.naturalWidth, sh = Math.min(art.naturalHeight, sw * ah / aw);
      const sy = Math.min(art.naturalHeight - sh, art.naturalHeight * 0.07);
      ctx.drawImage(art, 0, sy, sw, sh, ax, ay, aw, ah);
    } else {
      g = ctx.createLinearGradient(0, ay, 0, ay + ah);
      g.addColorStop(0, r.hidden ? "#b08b55" : "#7d6688"); g.addColorStop(1, C.plum);
      ctx.fillStyle = g; ctx.fillRect(ax, ay, aw, ah);
      if (sparkle) ctx.drawImage(sparkle, W / 2 - 70, ay + ah / 2 - 110, 140, 140);
      ctx.fillStyle = C.goldPale; setFont(ctx, 700, 30, F.title);
      ctx.fillText(r.type, W / 2, ay + ah / 2 + 80);
    }
    g = ctx.createLinearGradient(0, ay + ah - 160, 0, ay + ah);
    g.addColorStop(0, "rgba(34,23,31,0)"); g.addColorStop(1, "rgba(34,23,31,.55)");
    ctx.fillStyle = g; ctx.fillRect(ax, ay + ah - 160, aw, 160);
    ctx.restore();
    rr(ctx, ax, ay, aw, ah, 22);
    ctx.strokeStyle = r.hidden ? C.goldPale : C.gold; ctx.lineWidth = r.hidden ? 5 : 2.5; ctx.stroke();
    rr(ctx, ax + 9, ay + 9, aw - 18, ah - 18, 15);
    ctx.strokeStyle = "rgba(232,211,166,.45)"; ctx.lineWidth = 1; ctx.stroke();

    // 번호 배지
    const badge = "No." + String(r.no).padStart(2, "0") + "  ·  " + RF.toRoman(r.no);
    setFont(ctx, 700, 22, F.en);
    const bw = ctx.measureText(badge).width + 44;
    rr(ctx, ax + 24, ay + 24, bw, 46, 23);
    ctx.fillStyle = "rgba(34,23,31,.72)"; ctx.fill();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = C.goldLight; ctx.textAlign = "left";
    ctx.fillText(badge, ax + 46, ay + 55);
    ctx.textAlign = "center";

    // 히든 배너
    if (r.hidden) {
      const label = "✦  HIDDEN CHARACTER  ✦";
      setFont(ctx, 700, 24, F.en);
      const lw = ctx.measureText(label).width + 70;
      const ly = ay + ah - 26;
      rr(ctx, W / 2 - lw / 2, ly, lw, 52, 26);
      g = ctx.createLinearGradient(0, ly, 0, ly + 52);
      g.addColorStop(0, "#f6e6bf"); g.addColorStop(.5, "#d4b57f"); g.addColorStop(1, "#b08b55");
      ctx.fillStyle = g; ctx.fill();
      ctx.fillStyle = C.plum; ctx.fillText(label, W / 2, ly + 35);
    }

    // 결과 텍스트
    let y = ay + ah + (r.hidden ? 82 : 58);
    ctx.fillStyle = C.lavLight; setFont(ctx, 500, 24, F.body);
    ctx.fillText(r.hidden ? T.hiddenLabel : T.label, W / 2, y);

    y += 66;
    g = ctx.createLinearGradient(0, y - typeSize, 0, y + 8);
    g.addColorStop(0, "#fff4d6"); g.addColorStop(.55, "#ecd29b"); g.addColorStop(1, "#c4a375");
    ctx.fillStyle = g; setFont(ctx, 800, typeSize, F.title);
    typeLines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * (typeSize + 8)));
    y += (typeLines.length - 1) * (typeSize + 8);

    y += 52;
    ctx.fillStyle = C.ivory;
    fitSize(ctx, r.name, 860, 700, 34, 24, F.title);
    ctx.fillText(r.name, W / 2, y);

    y += 38;
    divider(ctx, y, 150, W - 150);

    // 정보 2×2
    const topKey = Object.keys(r.stats).reduce((a, b) => (r.stats[b] > r.stats[a] ? b : a));
    const cells = [
      [r.labels.wealth, r.wealthShort],
      [r.labels.partner, r.partner],
      [T.topStat, (r.statLabels[topKey] || "") + " " + r.stats[topKey]],
      [r.labels.difficulty, null]
    ];
    const colX = [W / 2 - 220, W / 2 + 220];
    cells.forEach(([label, value], i) => {
      const cx = colX[i % 2];
      const ry = y + 46 + Math.floor(i / 2) * 94;
      ctx.fillStyle = C.lavender; setFont(ctx, 500, 22, F.body);
      ctx.fillText(label, cx, ry);
      if (value == null) { stars(ctx, cx, ry + 44, r.difficulty, 34); return; }
      ctx.fillStyle = C.goldPale;
      fitSize(ctx, value, 400, 800, 32, 20, F.title);
      ctx.fillText(value, cx, ry + 44);
    });
    ctx.fillStyle = "rgba(196,163,117,.35)";
    ctx.fillRect(W / 2 - .5, y + 22, 1, 172);

    y += 222;
    divider(ctx, y, 150, W - 150);

    // 대표 대사
    y += 52;
    const quote = "“" + r.quote + "”";
    ctx.fillStyle = C.ivory;
    const qs = fitSize(ctx, quote, 880, 700, 30, 24, F.title);
    if (ctx.measureText(quote).width > 880) {
      const [a, b] = splitTwo(ctx, quote);
      ctx.fillText(a, W / 2, y - 18); ctx.fillText(b, W / 2, y + qs - 10);
    } else {
      ctx.fillText(quote, W / 2, y);
    }

    // 하단 로고
    const ly = H - 92;
    g = ctx.createLinearGradient(0, ly - 44, 0, ly + 6);
    g.addColorStop(0, "#fff4d6"); g.addColorStop(.55, "#ecd29b"); g.addColorStop(1, "#c4a375");
    ctx.fillStyle = g; setFont(ctx, 800, 44, F.title);
    ctx.fillText(T.logo, W / 2, ly);
    ctx.fillStyle = C.lavLight; setFont(ctx, 500, 22, F.body);
    ctx.fillText(T.footer, W / 2, ly + 38);

    return canvas;
  }

  function toBlob(canvas) {
    return new Promise((resolve, reject) => {
      try { canvas.toBlob(b => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"); }
      catch (e) { reject(e); }
    });
  }

  /** PNG Blob 생성 (결과별 캐시) */
  async function render(r) {
    const key = r.no + ":" + r.createdAt;
    if (cache.key === key && cache.blob) return cache.blob;
    await ensureFonts();
    let blob;
    try {
      blob = await toBlob(await draw(r, { withImage: true }));
    } catch (e) {
      // file:// 로 열었을 때 등 캔버스가 오염되면 일러스트 없이 다시 그림
      blob = await toBlob(await draw(r, { withImage: false }));
    }
    cache = { key, blob };
    return blob;
  }

  /** 이미 만들어 둔 PNG가 있으면 즉시 반환 (공유 시 사용자 제스처 유지용) */
  function peek(r) {
    return cache.key === r.no + ":" + r.createdAt ? cache.blob : null;
  }

  return { render, peek, size: { width: W, height: H } };
})();
