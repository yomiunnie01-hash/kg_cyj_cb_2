# 빙의했습니다!

> 자고 일어나니 내가 로판 속 등장인물로 깨어났다?!

비주얼 노벨형 로맨스 판타지 빙의 시뮬레이션. 빌드 도구나 외부 AI API 없이 정적 파일만으로 동작합니다.

## 실행

```powershell
python tools/serve.py
```

그다음 http://localhost:5173 에 접속합니다. `index.html`을 더블클릭해서 열어도 동작합니다. 다만 글꼴(Google Fonts, Pretendard)을 받으려면 인터넷 연결이 필요합니다.

### 디자인 확인용 바로가기

| URL | 화면 |
| --- | --- |
| `/?screen=game` | 프롤로그(루시안 등장·이름 입력)부터 |
| `/?screen=game&scene=q3` | 3번 질문부터 (q1~q5) |
| `/?screen=game&scene=analysis` | 운명 분석 연출 → 운명 확인하기 → 결과 |
| `/?screen=result` | 결과 화면 바로 보기 (랜덤) |
| `/?screen=result&char=28` | 특정 캐릭터 결과 (1~30, 28~30 히든) |

개발자 도구 콘솔에서 `RF.Fate.simulate(100000)`을 실행하면 추첨 확률 분포를 확인할 수 있습니다.

## 폴더 구조

```
index.html              화면 골격 + SVG 장식 스프라이트(프레임 모서리, 마법진, 별 등)
css/
  tokens.css            디자인 토큰: 색·글꼴·간격·효과·모션 (모든 색은 여기서만 정의)
  base.css              리셋, 화면 전환 시스템, 커튼
  components.css        재사용 컴포넌트 스타일
  title.css             타이틀 화면
  game.css              게임 화면 레이아웃 + 반응형(≤900px 모바일)
data/                   ← 콘텐츠 수정은 여기서
  assets.js             이미지 경로 매니페스트 (교체 시 이 파일만 수정)
  script.js             타이틀 문구, 프롤로그·이름 입력·마무리·분석 로딩 대사
  questions.js          5문항 × 4선택지, 계열 가중치, 루시안 반응 대사·표정
  characters.js         등장인물 30종: 소개·대사·신분/소속/재산/능력/상대/상황/퀘스트 후보, 능력치 범위
  names.js              로판식 이름 재료 (이름 / 중간 이름 / 황가·귀족·평민 성)
js/
  core/                 util, state(메모리 상태), fate(운명 결정), shareCard(결과 카드 PNG),
                        audio(BGM·효과음), typewriter, particles
  components/           ornate, imageLayer, sceneStage, dialogueBox, choiceList,
                        nameForm, progressMeter, statusPanel, analysisOverlay,
                        fateCard, statBars, shareBar(이미지 저장 + 토스트)
  screens/              titleScreen, gameScreen, resultScreen
  app.js                화면 전환
assets/images/
  bg/                   배경 6종 (프롤로그 + 챕터 1~5)
  npc/                  루시안 표정 4종 (default / smile / flustered / sly)
  characters/01~30.jpg  등장인물 일러스트 (번호 = 캐릭터 번호)
assets/audio/           BGM 1곡 + 효과음 6종 (mp3)
tools/
  serve.py              개발용 로컬 서버 (캐시 비활성화)
  compose_audio.py      BGM·효과음 생성 스크립트
```

## 이미지 교체

- 같은 파일명으로 덮어쓰거나, `data/assets.js`의 경로만 바꾸면 됩니다.
- 배경과 NPC는 서로 독립된 레이어라 따로따로 교체할 수 있습니다.
- 루시안을 배경이 투명한 PNG로 바꾸면 `assets.js`에서 `npc.lucian.cutout`을 `true`로 설정하세요. 지금은 일러스트에 배경이 포함되어 있어서 가장자리를 마스크로 부드럽게 녹이고 있습니다.
- 파일이 없거나 로딩에 실패하면 자동으로 대체 디자인이 나옵니다. 배경은 그라데이션, NPC는 금테 실루엣입니다.

## 현재 단계 / 다음 단계

- [x] 프로젝트 구조, 디자인 시스템
- [x] 타이틀 화면
- [x] 게임 화면 UI: 상단바·무대·상태창·대화창·선택지, 타이핑, 표정 변화, 챕터 전환
- [x] 질문 5개 진행 흐름, 계열 점수 기록, 운명 분석 로딩 연출
- [x] 결과 생성: 히든 3% → 선택 가중치 70 : 균등 랜덤 30, 세부 설정 랜덤 조합, 다시 하기 전까지 결과 고정
- [x] 결과 화면: 운명 카드 뒤집기, 엔딩 문서, 신분증, 능력치 막대, 퀘스트, 히든 전용 금빛 연출
- [x] 다시 빙의하기
- [x] 결과 이미지 저장 (1080×1350 PNG)
- [x] BGM·효과음, 소리 켜기/끄기

## 결과 이미지 저장

- **결과 카드**: `js/core/shareCard.js`가 Canvas로 1080×1350 PNG를 직접 그립니다. 사용자가 입력한 이름은 넣지 않고 로판 속 이름만 표시합니다.
- **인앱 브라우저**: 카카오톡·인스타그램 등은 다운로드를 막습니다. 그래서 카드 미리보기 팝업을 띄우고 "길게 눌러 저장"을 안내합니다.
- **`index.html`을 파일로 직접 열었을 때**: 브라우저 보안 정책 때문에 일러스트 자리에 대체 디자인이 들어간 카드로 저장됩니다. 웹 서버로 열면 정상적으로 나옵니다.
- **문구 수정**: 버튼 문구와 파일 이름은 `data/script.js`의 `result.share`, 카드 문구는 `result.card`에서 바꿀 수 있습니다.

## 사운드

| 파일 | 쓰이는 곳 |
| --- | --- |
| `bgm-waltz.mp3` | 배경음악. 3/4 왈츠, 오르골·하프·현악, 37초 무한 루프 |
| `sfx-click.mp3` | 버튼 클릭, 대화창 넘기기 |
| `sfx-select.mp3` | 선택지 선택, 이름 확정, 운명 확인하기 |
| `sfx-start.mp3` | NEW GAME |
| `sfx-chapter.mp3` | 챕터 전환 카드 |
| `sfx-reveal.mp3` | 결과 카드 공개 |
| `sfx-hidden.mp3` | 히든 캐릭터 등장 |

- 모든 음원은 `tools/compose_audio.py`로 직접 작곡·합성한 것이라 저작권 걱정이 없습니다. 다시 만들려면 `pip install numpy lameenc` 후 `python tools/compose_audio.py`를 실행하세요.
- 다른 음원으로 바꾸려면 `data/assets.js`의 `audio` 경로와 `volume`만 수정하면 됩니다.
- 브라우저 자동재생 정책 때문에 BGM은 첫 터치/클릭 이후에 시작됩니다. 결과 공개 효과음이 나올 때는 BGM이 잠시 작아집니다.
- 각 화면 오른쪽 위의 스피커 버튼으로 소리를 켜고 끌 수 있고, 이 설정은 브라우저에 기억됩니다. 탭을 벗어나면 일시정지됩니다.
- 개발자 도구에서 `await RF.audio.debug()`를 실행하면 재생 상태를 확인할 수 있습니다.
