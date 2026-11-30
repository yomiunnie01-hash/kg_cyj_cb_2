/* =========================================================
   스크립트(대사) 데이터
   - 질문 외의 연출 대사: 프롤로그, 이름 입력, 마지막 멘트, 분석 로딩
   - 각 줄: { expression, text } / {name} 치환 지원
   ========================================================= */
window.RF = window.RF || {};

RF.SCRIPT = {
  title: {
    eyebrow: "ROMANCE FANTASY SIMULATION",
    logo: "빙의했습니다!",
    tagline: "자고 일어나니 내가 로판 속 등장인물로 깨어났다?!",
    teaser: "황녀? 악녀? 북부대공? 아니면 지나가는 엑스트라?",
    startLabel: "NEW GAME",
    startSub: "새로운 인생 시작하기",
    meta: ["등장인물 30종", "히든 캐릭터 3종", "약 1분 소요"],
    footnote: "회원가입 없이 바로 플레이 · 입력한 정보는 저장되지 않습니다"
  },

  prologue: {
    chapter: { no: "PROLOGUE", title: "세계와 세계 사이" },
    background: "prologue",
    lines: [
      { expression: "default", text: "띠링. 새로운 영혼이 감지되었습니다. …아, 깨어나셨군요." },
      { expression: "smile",   text: "세계와 세계 사이에 오신 것을 환영합니다. 저는 루시안, 길 잃은 영혼들의 운명을 관리하는 집사입니다." },
      { expression: "sly",     text: "축하드립니다. 당신은 방금 로맨스 판타지 소설 속 세계에 빙의하게 되셨습니다. 반품은 불가합니다." },
      { expression: "default", text: "새로운 운명을 부여받기 전, 당신의 이름을 알려주시겠습니까?" }
    ],
    namePrompt: {
      placeholder: "이름 또는 닉네임 (최대 10자)",
      submit: "이 이름으로 계약하기",
      emptyReaction: { expression: "flustered", text: "이름 없는 영혼은 처음 뵙는군요… 그럼 일단 ‘이름 모를 영혼’ 님으로 모시겠습니다." },
      fallbackName: "이름 모를 영혼"
    },
    afterName: [
      { expression: "smile", text: "{name} 님. 확인되었습니다. 영혼의 서명이 아주 우아하시군요." },
      { expression: "sly",   text: "지금부터 당신이 살아가게 될 세계의 운명을 결정하겠습니다. 참고로… 주인공이라는 보장은 없습니다." }
    ]
  },

  finale: {
    line: { expression: "default", text: "모든 선택이 완료되었습니다. 이제 돌이킬 수 없습니다. …그럼, 당신의 운명을 펼쳐 보겠습니다." }
  },

  analysis: {
    chapter: { no: "FINALE", title: "운명 해석" },
    heading: "당신의 운명을 불러오는 중…",
    steps: [
      "영혼과 세계관의 적합성 확인 완료",
      "귀족 가문 및 신분 조회 완료",
      "원작 등장인물 데이터 대조 완료",
      "당신의 생존 가능성 계산 완료",
      "새로운 운명 결정 완료"
    ],
    done: "당신의 새로운 인생이 시작됩니다."
  },

  /* 운명 결정 직후 (게임 화면) */
  reveal: {
    normal: { expression: "sly", text: "운명이 결정되었습니다, {name} 님. 자… 당신이 빙의할 인물을 확인해 보시겠습니까?" },
    hidden: { expression: "flustered", text: "자, 잠깐. 이 운명은 제 장부에도 없는데요…?! {name} 님, 아무래도 아주 특별한 존재가 되신 것 같습니다." },
    button: "운명 확인하기"
  },

  /* 결과 화면 */
  result: {
    eyebrow: "CHAPTER 01 · 새로운 인생의 시작",
    heading: "당신이 빙의한 인물은…",
    hiddenBanner: "HIDDEN CHARACTER",
    hiddenSub: "3%의 확률로만 만날 수 있는 히든 운명입니다",
    sections: { id: "나의 새로운 신분증", stats: "나의 능력치", quest: "당신의 첫 번째 퀘스트", reward: "예상 보상" },
    replay: "다시 빙의하기",
    share: {
      save: "결과 이미지 저장",
      note: "1080×1350 카드 이미지로 저장됩니다",
      saving: "카드 만드는 중…",
      saved: "결과 카드를 저장했어요",
      saveFail: "이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요",
      previewTitle: "결과 카드",
      previewHint: "이미지를 길게 눌러 저장해 주세요",
      close: "닫기",
      fileName: "빙의했습니다_No{no}.png"
    },
    card: {
      eyebrow: "MY ROMANCE FANTASY DESTINY",
      tagline: "자고 일어나니 내가 로판 속 등장인물로 깨어났다?!",
      label: "나의 빙의 결과",
      hiddenLabel: "히든 캐릭터 발견!",
      topStat: "최고 능력치",
      logo: "빙의했습니다!",
      footer: "당신은 어떤 인물로 빙의하게 될까요?"
    },
    // 루시안의 한마디 (생존 난이도 / 히든 여부에 따라)
    comments: {
      hidden: { expression: "flustered", text: "…이건 저도 처음 보는 운명입니다. 히든 캐릭터라니, 장부에 따로 적어 둬야겠군요." },
      5: { expression: "sly", text: "생존 난이도 별 다섯… 명복을— 아니, 건투를 빕니다, {name} 님." },
      4: { expression: "default", text: "쉽지 않은 인생이 되겠군요. 하지만 {name} 님이라면 원작쯤은 비틀어 버리실 겁니다." },
      3: { expression: "smile", text: "적당히 파란만장하고 적당히 로맨틱한 인생이군요. 로판의 정석입니다." },
      2: { expression: "smile", text: "꽤 평화로운 운명이군요. …솔직히 부럽습니다. 저랑 바꾸실 생각은 없으십니까?" },
      1: { expression: "sly", text: "축하드립니다. 이 세계에서 손꼽히게 편한 인생입니다. 부디 그 평화를 지키십시오." }
    }
  }
};
