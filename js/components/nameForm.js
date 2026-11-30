/* =========================================================
   NameForm — 이름/닉네임 입력 (선택지 영역에 표시)
   - 공백 정리, 제어문자 제거, 최대 10자
   - 빈 값이면 null 반환 → 화면에서 기본 이름 처리
   ========================================================= */
window.RF = window.RF || {};

RF.NameForm = class NameForm {
  constructor(root) { this.root = root; }

  static sanitize(v) {
    return String(v || "")
      .replace(/[\u0000-\u001f\u007f<>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 10);
  }

  ask(cfg) {
    const { h, icon } = RF.util;
    return new Promise(resolve => {
      const input = h("input.name-form__input", {
        type: "text", maxlength: "10", autocomplete: "off", enterkeyhint: "done",
        placeholder: cfg.placeholder, "aria-label": "이름 또는 닉네임"
      });
      const submit = h("button.btn-gold.name-form__submit", { type: "submit", "data-sfx": "select" },
        icon("i-sparkle", "btn-gold__spark"), h("span", { text: cfg.submit }));
      const form = h("form.name-form", { autocomplete: "off" },
        h("label.name-form__field", icon("i-scroll", "name-form__icon"), input),
        submit);
      let done = false;
      form.addEventListener("submit", e => {
        e.preventDefault();
        if (done) return;
        done = true;
        submit.disabled = true;
        input.disabled = true;
        resolve(NameForm.sanitize(input.value) || null);
      });
      this.root.className = "choices is-form";
      this.root.replaceChildren(form);
      // 모바일에서 키보드가 갑자기 올라오지 않도록 PC에서만 자동 포커스
      if (window.matchMedia("(pointer: fine)").matches) setTimeout(() => input.focus(), 50);
    });
  }
};
