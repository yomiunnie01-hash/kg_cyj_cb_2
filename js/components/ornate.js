/* 앤틱 금색 프레임: 대상 요소에 네 귀퉁이 장식을 붙입니다.
   CSS 클래스 .ornate 와 함께 사용 (테두리·내부선은 CSS 담당) */
window.RF = window.RF || {};
RF.ui = RF.ui || {};

RF.ui.ornate = function (el, opts) {
  const size = (opts && opts.size) || "md";
  el.classList.add("ornate", "ornate--" + size);
  ["tl", "tr", "bl", "br"].forEach(pos => {
    const c = RF.util.icon("i-orn-corner", "ornate__corner ornate__corner--" + pos);
    el.appendChild(c);
  });
  return el;
};
