/* =========================================================
   이미지 에셋 매니페스트
   - 실제 제작 이미지로 교체할 때는 이 파일의 경로만 바꾸면 됩니다.
   - 파일이 없거나 로딩에 실패하면 각 레이어가 자동으로
     대체 디자인(그라데이션 + 실루엣)으로 전환됩니다.
   - npc.cutout: 배경이 투명한 PNG(누끼)라면 true 로 바꾸세요.
     false 이면 가장자리를 부드럽게 마스킹해 배경과 섞습니다.
   ========================================================= */
window.RF = window.RF || {};

RF.ASSETS = {
  backgrounds: {
    prologue: { src: "assets/images/bg/between-worlds.jpg", tint: "#8f7fb3", label: "세계와 세계 사이" },
    ch1:      { src: "assets/images/bg/ch1-bedroom.jpg",    tint: "#c9b4c4", label: "낯선 침실" },
    ch2:      { src: "assets/images/bg/ch2-relic.jpg",      tint: "#8a5a6a", label: "머리맡의 유물" },
    ch3:      { src: "assets/images/bg/ch3-door.jpg",       tint: "#b99fa8", label: "닫힌 문 앞" },
    ch4:      { src: "assets/images/bg/ch4-fountain.jpg",   tint: "#a99bc9", label: "운명의 샘" },
    ch5:      { src: "assets/images/bg/ch5-road.jpg",       tint: "#c7a98c", label: "원작으로 가는 길" },
    analysis: { src: "assets/images/bg/between-worlds.jpg", tint: "#5d4a78", label: "운명의 제단" }
  },

  npc: {
    lucian: {
      name: "루시안",
      title: "영혼의 운명을 관리하는 집사",
      cutout: false,
      expressions: {
        default:   "assets/images/npc/lucian-default.jpg",
        smile:     "assets/images/npc/lucian-smile.jpg",
        flustered: "assets/images/npc/lucian-flustered.jpg",
        sly:       "assets/images/npc/lucian-sly.jpg"
      }
    }
  },

  /* 사운드 — 파일을 바꾸려면 경로만 교체 (mp3 권장). volume: 0~1
     기본 음원은 tools/compose_audio.py 로 자체 제작한 곡입니다. */
  audio: {
    bgm: { src: "assets/audio/bgm-waltz.mp3", volume: 0.34 },
    sfx: {
      click:   { src: "assets/audio/sfx-click.mp3",   volume: 0.55 }, // 버튼·대화창 클릭
      select:  { src: "assets/audio/sfx-select.mp3",  volume: 0.55 }, // 선택지·이름 확정
      start:   { src: "assets/audio/sfx-start.mp3",   volume: 0.6 },  // NEW GAME
      chapter: { src: "assets/audio/sfx-chapter.mp3", volume: 0.45 }, // 챕터 전환
      reveal:  { src: "assets/audio/sfx-reveal.mp3",  volume: 0.7 },  // 결과 카드 공개
      hidden:  { src: "assets/audio/sfx-hidden.mp3",  volume: 0.75 }  // 히든 캐릭터 등장
    }
  },

  /* 캐릭터 일러스트: characters/01.jpg ~ 30.jpg */
  characterImage: function (no) {
    return "assets/images/characters/" + String(no).padStart(2, "0") + ".jpg";
  }
};
