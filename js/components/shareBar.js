/* =========================================================
   ShareBar — 결과 이미지 저장
   - 1080×1350 PNG 결과 카드 다운로드
   - 인앱 브라우저(카카오톡·인스타그램 등)는 다운로드가 막혀 있어
     미리보기 팝업을 띄우고 '길게 눌러 저장' 안내
   ========================================================= */
window.RF = window.RF || {};

RF.ui.toast = (function () {
  let el, timer;
  return function (msg) {
    if (!el) {
      el = RF.util.h("div.toast", { role: "status", "aria-live": "polite" });
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("is-on"), 2400);
  };
})();

RF.ShareBar = class ShareBar {
  constructor(root) {
    const { h } = RF.util;
    const S = RF.SCRIPT.result.share;
    this.S = S;
    this.root = root;
    root.classList.add("share");

    this.saveBtn = h("button.share__save", { type: "button" },
      h("span.share__icon", { html: ShareBar.ICON_DOWNLOAD }),
      h("span.share__label", { text: S.save }));
    this.saveBtn.addEventListener("click", () => this.save());
    root.replaceChildren(this.saveBtn, h("p.share__note", { text: S.note }));

    // 미리보기 팝업 (인앱 브라우저용)
    this.previewImg = h("img.share-preview__img", { alt: "결과 카드 이미지" });
    const close = h("button.btn-gold.share-preview__close", { type: "button" }, h("span", { text: S.close }));
    close.addEventListener("click", () => this.closePreview());
    this.preview = h("div.share-preview", { role: "dialog", "aria-modal": "true", "aria-label": S.previewTitle },
      h("div.share-preview__panel",
        h("p.share-preview__title", { text: S.previewTitle }),
        this.previewImg,
        h("p.share-preview__hint", { text: S.previewHint }),
        close));
    this.preview.addEventListener("click", e => { if (e.target === this.preview) this.closePreview(); });
    document.body.appendChild(this.preview);
  }

  setResult(r) { this.result = r; }

  /** 결과 공개 연출이 끝난 뒤 카드 이미지를 미리 생성해 저장을 빠르게 */
  prewarm() {
    if (!this.result) return;
    const run = () => RF.ShareCard.render(this.result).catch(() => {});
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 3000 });
    else setTimeout(run, 500);
  }

  fileName() {
    return RF.util.fill(this.S.fileName, { no: String(this.result.no).padStart(2, "0") });
  }

  static isInAppBrowser() {
    return /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps|everytimeApp|; wv\)/i.test(navigator.userAgent);
  }

  async save() {
    const btn = this.saveBtn;
    if (btn.disabled) return;
    const label = btn.querySelector(".share__label");
    btn.disabled = true;
    label.textContent = this.S.saving;
    try {
      const blob = await RF.ShareCard.render(this.result);
      if (ShareBar.isInAppBrowser()) { this.openPreview(blob); return; }
      const url = URL.createObjectURL(blob);
      const a = RF.util.h("a", { href: url, download: this.fileName() });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      RF.ui.toast(this.S.saved);
    } catch (e) {
      RF.ui.toast(this.S.saveFail);
    } finally {
      btn.disabled = false;
      label.textContent = this.S.save;
    }
  }

  openPreview(blob) {
    if (this._previewUrl) URL.revokeObjectURL(this._previewUrl);
    this._previewUrl = URL.createObjectURL(blob);
    this.previewImg.src = this._previewUrl;
    this.preview.classList.add("is-open");
  }

  closePreview() { this.preview.classList.remove("is-open"); }
};

RF.ShareBar.ICON_DOWNLOAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
