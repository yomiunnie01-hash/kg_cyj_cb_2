/* =========================================================
   질문 데이터 (5문항 × 4선택지)
   - lineage: 선택 시 +2점을 받는 캐릭터 계열 (기획서 06. 가중치 표)
   - reaction: 루시안의 반응 대사 + 표정 (default | smile | flustered | sly)
   - {name} 은 사용자가 입력한 이름으로 치환됩니다.
   ========================================================= */
window.RF = window.RF || {};

RF.LINEAGES = {
  imperial: { label: "황실", icon: "♛" },
  noble:    { label: "귀족", icon: "✦" },
  magic:    { label: "마법", icon: "✧" },
  knight:   { label: "기사", icon: "⚔" },
  life:     { label: "생활", icon: "❦" },
  extra:    { label: "엑스트라", icon: "☁" }
};

RF.QUESTIONS = [
  {
    id: "q1",
    chapter: { no: "CHAPTER 01", title: "낯선 천장" },
    background: "ch1",
    leadExpression: "default",
    lead: "분명 어젯밤 내 방에서 잠들었는데… 어딘가 이상합니다.",
    question: "눈을 뜬 당신. 가장 먼저 눈에 들어온 것은?",
    choices: [
      { key: "A", text: "보석으로 장식된 화려한 침대", lineage: "noble",
        reaction: { expression: "smile", text: "오호, 눈 뜨자마자 보석 침대라니. 시작부터 금수저 냄새가 나는군요. …물론 금수저일수록 사망 플래그도 화려한 법입니다만." } },
      { key: "B", text: "책과 마법 도구가 가득한 방", lineage: "magic",
        reaction: { expression: "default", text: "마법서 냄새로 아침을 맞이하셨군요. 부디 책장 사이에 봉인된 무언가를 깨우지는 마십시오. 청소는 제 담당이라서요." } },
      { key: "C", text: "햇살이 들어오는 작은 오두막", lineage: "life",
        reaction: { expression: "smile", text: "햇살 드는 오두막이라… 평화롭군요. 로판에서 평화는 대개 3화쯤에서 깨집니다만." } },
      { key: "D", text: "짚더미가 쌓여 있는 낯선 공간", lineage: "extra",
        reaction: { expression: "flustered", text: "…짚더미요? 흠흠. 시작부터 심상치 않은 곳에 도착하셨군요. 괜찮습니다, 밑바닥부터 올라가는 서사도 인기가 많으니까요." } }
    ]
  },
  {
    id: "q2",
    chapter: { no: "CHAPTER 02", title: "머리맡의 유물" },
    background: "ch2",
    leadExpression: "sly",
    lead: "침대 옆 탁자 위에 낯선 물건들이 놓여 있군요. 단, 챙길 수 있는 건 하나뿐입니다.",
    question: "침대 옆에 놓인 물건 중 하나를 챙긴다면?",
    choices: [
      { key: "A", text: "가문 인장이 찍힌 비밀 편지", lineage: "imperial",
        reaction: { expression: "sly", text: "가문 인장이 찍힌 비밀 편지라… 봉인을 뜯는 순간 음모에 한 발 들이신 겁니다. 아, 반송은 불가합니다." } },
      { key: "B", text: "신비롭게 빛나는 마법석", lineage: "magic",
        reaction: { expression: "smile", text: "좋은 선택입니다. 물론 이 마법석이 행운을 가져올지는 모릅니다. 가끔 폭발도 하거든요." } },
      { key: "C", text: "은빛으로 빛나는 아름다운 검", lineage: "knight",
        reaction: { expression: "flustered", text: "검을 고르셨군요. 쥐는 자세가 제법… 아, 거꾸로 잡으셨습니다. 날 쪽은 제 쪽으로 향하지 않게 해 주십시오." } },
      { key: "D", text: "금화가 가득 들어 있는 주머니", lineage: "life",
        reaction: { expression: "sly", text: "망설임 없이 금화 주머니를 집으시는군요. 현실적인 영혼, 저는 아주 좋아합니다." } }
    ]
  },
  {
    id: "q3",
    chapter: { no: "CHAPTER 03", title: "문밖의 방문자" },
    background: "ch3",
    leadExpression: "flustered",
    lead: "똑, 똑, 똑. …이런, 누군가 찾아왔군요. 하필 이렇게 중요한 순간에.",
    question: "갑자기 누군가 방문을 두드린다. 어떻게 할까?",
    choices: [
      { key: "A", text: "당당하게 들어오라고 한다.", lineage: "imperial",
        reaction: { expression: "smile", text: "“들어와라.” 크으, 방금 그 목소리. 주인공의 오라가 느껴졌습니다." } },
      { key: "B", text: "기억을 잃은 척 연기한다.", lineage: "noble",
        reaction: { expression: "sly", text: "기억상실 연기라… 빙의자의 국룰을 아시는군요. 다만 들키는 순간 꽤 곤란해질 겁니다." } },
      { key: "C", text: "무슨 상황인지 조용히 엿듣는다.", lineage: "extra",
        reaction: { expression: "default", text: "생존 본능이 상당하시군요. 흥미롭습니다. 이 세계에서 정보는 금화보다 비싸니까요." } },
      { key: "D", text: "창문으로 도망갈 방법을 찾는다.", lineage: "knight",
        reaction: { expression: "flustered", text: "자, 잠깐! 여기는 3층입니다만?! …흠, 도망칠 각오만큼은 인정하겠습니다." } }
    ]
  },
  {
    id: "q4",
    chapter: { no: "CHAPTER 04", title: "운명의 샘" },
    background: "ch4",
    leadExpression: "smile",
    lead: "이 샘물은 영혼이 가장 원하는 것을 비춘다고 합니다. 솔직하게 답해 주십시오.",
    question: "이 세계에서 단 하나의 능력을 가질 수 있다면?",
    choices: [
      { key: "A", text: "누구든 내 편으로 만드는 매력", lineage: "noble",
        reaction: { expression: "smile", text: "누구든 내 편으로라… 방금 저도 살짝 넘어갈 뻔했습니다. 농담입니다. 아마도요." } },
      { key: "B", text: "미래를 미리 알아보는 예지력", lineage: "magic",
        reaction: { expression: "default", text: "욕망이 감지되었습니다. 운명에 반영하겠습니다. …그리고 제 미래는 부디 보지 말아 주십시오." } },
      { key: "C", text: "세계관 최강의 전투력", lineage: "knight",
        reaction: { expression: "flustered", text: "세계관 최강이라니, 대륙의 밸런스가 걱정되는군요. 저는 때리지 말아 주십시오. 집사는 연약합니다." } },
      { key: "D", text: "평생 돈 걱정 없이 사는 재물운", lineage: "life",
        reaction: { expression: "sly", text: "사랑도 마법도 아닌 재물운이라니. 무척 현명하십니다. 로판에서도 결국 돈이 최고거든요." } }
    ]
  },
  {
    id: "q5",
    chapter: { no: "CHAPTER 05", title: "원작의 기억" },
    background: "ch5",
    leadExpression: "sly",
    lead: "알고 보니 당신은 이 소설의 내용을 기억하고 있습니다. 결말까지 전부요.",
    question: "원작 소설의 내용을 기억하고 있다면 무엇을 할까?",
    choices: [
      { key: "A", text: "원작의 비극적인 결말을 바꾼다.", lineage: "knight",
        reaction: { expression: "smile", text: "원작을 비틀겠다… 작가님이 들으면 우시겠군요. 하지만 저는 그런 이야기를 아주 좋아합니다." } },
      { key: "B", text: "최애 캐릭터와 반드시 만난다.", lineage: "imperial",
        reaction: { expression: "sly", text: "최애와의 운명적 만남이라. 상대가 당신을 알아볼지는… 장담 못 드립니다. 후후." } },
      { key: "C", text: "미래 정보를 이용해 부자가 된다.", lineage: "life",
        reaction: { expression: "smile", text: "미래 정보로 투자라니, 이 대륙 최초의 투자 천재가 탄생하겠군요. 수수료는 받지 않겠습니다." } },
      { key: "D", text: "주인공들과 엮이지 않고 편하게 산다.", lineage: "extra",
        reaction: { expression: "flustered", text: "엮이지 않겠다는 분일수록 꼭 엮이더군요. …아, 아닙니다. 혼잣말입니다." } }
    ]
  }
];
