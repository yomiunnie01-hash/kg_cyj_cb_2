/* =========================================================
   ImageLayer — 교체 가능한 이미지 레이어 (배경 / NPC 공용)
   - 두 장의 <img> 를 번갈아 쓰며 크로스페이드
   - 로딩 실패 시 대체 디자인(.is-fallback)으로 전환
   ========================================================= */
window.RF = window.RF || {};

RF.ImageLayer = class ImageLayer {
  /**
   * @param {HTMLElement} root
   * @param {{kind:"bg"|"npc", fallbackIcon?:string}} opts
   */
  constructor(root, opts) {
    const { h, icon } = RF.util;
    this.root = root;
    this.kind = opts.kind;
    root.classList.add("img-layer", "img-layer--" + this.kind);
    this.imgs = [h("img.img-layer__img", { alt: "", decoding: "async", draggable: "false" }),
                 h("img.img-layer__img", { alt: "", decoding: "async", draggable: "false" })];
    this.front = 0;
    this.fallback = h("div.img-layer__fallback", { "aria-hidden": "true" },
      opts.fallbackIcon ? icon(opts.fallbackIcon, "img-layer__fallback-icon") : null,
      h("span.img-layer__fallback-label"));
    root.append(this.imgs[0], this.imgs[1], this.fallback);
    this.currentSrc = null;
    this._token = 0;
  }

  /** 이미지 표시. 같은 src면 무시. 실패하면 대체 디자인 */
  async show(src, meta) {
    meta = meta || {};
    if (src === this.currentSrc && !this.root.classList.contains("is-fallback")) return true;
    const token = ++this._token;
    const ok = await RF.util.loadImage(src);
    if (token !== this._token) return ok; // 더 최신 요청이 있으면 중단

    this.root.style.setProperty("--layer-tint", meta.tint || "#7d6688");
    this.fallback.querySelector(".img-layer__fallback-label").textContent =
      meta.label ? meta.label + " · 이미지 준비 중" : "이미지 준비 중";

    if (!ok) {
      this.root.classList.add("is-fallback");
      this.imgs.forEach(i => i.classList.remove("is-visible"));
      this.currentSrc = src;
      return false;
    }
    this.root.classList.remove("is-fallback");
    const next = this.imgs[1 - this.front];
    const prev = this.imgs[this.front];
    next.src = src;
    if (meta.alt != null) next.alt = meta.alt;
    // 새 이미지를 위에 올려 페이드인 → 끝나면 이전 이미지를 숨김 (반투명 겹침 방지)
    clearTimeout(this._hideTimer);
    prev.style.zIndex = "1";
    next.style.zIndex = "2";
    next.classList.remove("is-visible");
    void next.offsetWidth;
    next.classList.add("is-visible");
    const dur = parseFloat(getComputedStyle(next).transitionDuration) * 1000 || 0;
    this._hideTimer = setTimeout(() => prev.classList.remove("is-visible"), dur + 50);
    this.front = 1 - this.front;
    this.currentSrc = src;
    return true;
  }

  /** 미리 로드 (전환 지연 최소화) */
  static preload(list) {
    list.forEach(src => { const i = new Image(); i.src = src; });
  }
};
