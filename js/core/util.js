/* 공용 유틸리티 */
window.RF = window.RF || {};

RF.util = (function () {
  /** 요소 생성 헬퍼: h("div.cls1.cls2", {attr}, children...) */
  function h(tag, attrs, ...children) {
    // 두 번째 인자가 속성 객체가 아니라 자식(노드/문자열/배열)이면 자식으로 취급
    if (attrs != null && (attrs instanceof Node || typeof attrs === "string" || Array.isArray(attrs))) {
      children.unshift(attrs);
      attrs = null;
    }
    const parts = tag.split(".");
    const el = document.createElement(parts[0] || "div");
    if (parts.length > 1) el.className = parts.slice(1).join(" ");
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === "text") el.textContent = v;
        else if (k === "html") el.innerHTML = v; // 정적 마크업 전용 (사용자 입력 금지)
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
        else if (k === "dataset") Object.assign(el.dataset, v);
        else el.setAttribute(k, v === true ? "" : v);
      }
    }
    children.flat().forEach(c => {
      if (c == null || c === false) return;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }

  /** SVG 스프라이트 아이콘 */
  function icon(id, cls) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon " + (cls || ""));
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

  /** 이미지 로드 확인 (실패 시 false 로 resolve) */
  function loadImage(src) {
    return new Promise(resolve => {
      if (!src) return resolve(false);
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }

  /** {name} 치환 */
  function fill(text, vars) {
    return String(text).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ""));
  }

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return { h, icon, wait, nextFrame, loadImage, fill, prefersReducedMotion };
})();
