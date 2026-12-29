/* =========================================================================
   메인 화면 수관의 작은 새 — 앉기 · 가끔 나무 사이로 날아가기 · 누르면 짹짹
   -------------------------------------------------------------------------
   2026-12-29 현민 님 통화:
     "혹시 그 메인 화면에. 조그마한 새, 나무 사이로 날아다니는 걸 몇 마리 좀 만들어 줄 수
      있을까요? 나무에 앉아 있다가. 가끔씩 나무 사이로 날아다니는."
     "누르면 짹짹거리는." / "색깔별로. 초록색, 분홍색, 빨간색, 파란색."
     → "좀 주위 풍경이랑 어울려 주게 하고. 현실감 있게 만들어 주고. 어색하면 안 돼."
   · 2026-12-29 2차 (현민 님 "더 작게" · "건물에 앉아 있으면 건물 올라가면 어디 앉아있어?"):
     크기 2.9cqw(390px에서 약 10px). 증축(4·5층) 때 벽에 파묻히는 옥상 자리는 뺐다.
   · 2026-12-29 3차 (현민 님 "디자인 좀더 현실적으로 안될까? 색상이 너무 만화 같아"):
     반실사 3D 깃털 스프라이트 webp 8장(4색 × 앉음/비행) · 짹짹 효과음 3종 · 비행 날개 팔닥임.
   · 2026-12-29 5차 (현민 님 "강 건너간 새는 확줄여줘 눈으로 잘 안보일 정도로" ·
     "1장~2장 2마리 3장~5장 5마리 6장부터 7마리로 해줘"):
     - 강 건너 6곳(L-far 3곳 · R-far 3곳)의 깊이 배율 s를 0.80~0.84 → 0.38~0.43으로 확 줄였다
       (390px 기준 그림 길이 약 3.8~4.4px — 눈으로 겨우 보일 만큼 작은 원근감).
       누름 영역(.bird-hit)은 역수 배율(--hit-inv, 하한 0.30) 덕분에 작아져도 그대로 30px.
   · 2026-12-29 6차 (현민 님 "새로만든 새 7마리 크기좀 더 줄여줄수 있어?"):
     - .sgb-bird 폭 2.9cqw → 2.1cqw (약 28% 축소). 390px 기준 앞쪽 나무 새 그림 길이
       9.4~10.8px → 약 6.4~7.8px.
     - 강 건너 6곳은 2.1cqw로 줄이면 2px대 점으로 사라지므로 깊이 배율 s를 0.38~0.43 →
       0.46~0.50으로 살짝 올려 390px 기준 약 3.2~3.7px(눈으로 겨우 보이는 먼 원근감)로 보정.
     - 누름 영역(.bird-hit)은 그대로 화면 기준 30px (--hit-inv = 1 / max(0.30, scale·depth)).
     - 장(business.story.chapter)별 마릿수: 1~2장 2마리 · 3~5장 5마리 · 6장부터 7마리.
       보여 줄 순서 DISPLAY_ORDER = [0 초록 L-cherry-hi, 4 분홍 R-tree-mid, 1 분홍 L-edge-a,
       2 빨강 L-tree-hi, 5 빨강 R-cherry-1, 3 파랑 L-far-a, 6 초록 R-mid-lt] —
       2마리는 왼쪽 초록·오른쪽 분홍으로 색·구역이 퍼지게, 5·7마리는 그 위에 한 마리씩 더한다.
       장이 바뀌거나 세이브가 바뀌면(퀘스트 완료 · DEV_STORY_NAV 테스트 이동) 새로고침 없이도
       frame()이 0.6초마다 localStorage(sgb_beta_profile).business.story.chapter를 읽어
       syncBirdCount()로 표시/숨김을 갱신한다(숨긴 새는 display:none · 비행 중이면 착지시켜 숨긴다).
   · 2026-12-29 4차 (현민 님 "새들 너무 같은 나무만 날아다녀 동선좀 다양하게 해줘
     건물 나무 말고 옆에 다른 나무 들에도 앉게") — 앉는 자리·비행 동선 대폭 확장:
     - PERCHES 10곳(건물 양옆 나무 3그루) → 26곳 / 8구역(zone):
         L-far    왼쪽 먼 강변(강 건너 공원나무·수풀)      3곳  깊이 0.46~0.48
         L-edge   왼쪽 가장자리 벚꽃나무(버튼 열과 간판 사이) 2곳  깊이 1.06~1.08 (가장 앞)
         L-cherry 왼쪽 벚꽃나무                              6곳  깊이 0.98~1.04
         L-tree   왼쪽 초록나무(이벤트 버튼 위)              4곳  깊이 0.94~1.00
         R-tree   오른쪽 초록나무                            4곳  깊이 0.94~1.00
         R-mid    오른쪽 가운데 초록나무(노래 이벤트·간판 뒤) 2곳  깊이 0.90~0.92
         R-cherry 오른쪽 벚꽃나무(버튼 열 왼쪽 가장자리)     2곳  깊이 0.96~0.98
         R-far    오른쪽 먼 강변(강 건너 강변나무)          3곳  깊이 0.46~0.50
       좌표는 배경 그림(assets/main-3d-toon-clean.webp, 1670×941)의 실제 잎(초록·분홍) 색 마스크로
       다시 재고, 상단 동전 바(y<15%)·좌우 버튼 열·이벤트/부지 간판·노래 이벤트 무대·하단 메뉴
       굵은 누름 영역(.hs·버튼)과 겹치지 않는 자리만 골랐다. 자리마다 `jr`(흔들림 비율)로
       좁은 자리(오른쪽 벚꽃·간판 옆)는 앉을 때 흔들림을 줄여 버튼·간판을 침범하지 않는다.
     - 자리마다 `s`(깊이 배율: 먼 강변 0.46~0.50 · 앞쪽 가장자리 벚꽃 1.06~1.08) —
       비행 중에도 출발 나무 → 도착 나무 깊이로 서서히 커지거나 작아진다. 깊이와 무관하게
       누름 영역(.bird-hit)은 늘 390px에서 약 30px(요소의 --hit-inv 역수 배율).
     - 비행 동선: 2차 베지어(70% 같은 쪽 짧은 이동) → 3차 베지어 + 비행 스타일
         hop   (같은 쪽 이웃 나무로 낮은 아치)
         swoop (같은 쪽: 잠깐 내려갔다가 솟구치는 S자)
         loop  (같은 쪽: 화면 바깥으로 날아갔다 다시 들어와 다른 나무에 앉기 —
                가장자리 너머로 사라졌다 다른 높이로 돌아오며 몸을 뒤집는다)
         arc   (횡단 아치 — 건물 가운데 밴드 x 40~56%를 옥상 위로)
         soar  (횡단: 꼭 더 높이 솟는 아치 — 여분 높이 1.6~4%×arc)
       횡단은 3차 베지어 제어 높이를 닫힌 식으로 풀어(Y=min (ceiling-q³sy-t³ty)/3tq)
       밴드 안 모든 점이 ceiling 위에 오게 한다 — ext0 ≈ 28.2%, ext3 ≈ 1.8%.
       새마다 speed(빠르기)·rest(쉬는 시간)·arc(호 높이)·crossBias(횡단 성향)·bob(잔물결) 성격이
       다르다. 기울기는 3차 베지어 접선을 따라 들리고 숙이며, loop 에서 방향을 되돌릴 때 몸도
       뒤집어 진행 방향(face)을 바꾼다.
     - 목표 선택: 구역 정원(ZONES[z].cap — 큰 나무 L-cherry·R-tree 만 2마리, 나머지 1마리)을
       지켜 빈 구역·다른 구역을 우선한다. 직전에 있던 구역(prevZone)과 직전 자리(lastPerchIdx)는
       피하고(되돌아가기 금지), 횡단(L↔R)에 3.4배·같은 쪽 다른 나무 1.75배·먼 강변 1.25배·
       앞↔뒤 깊이 차 0.07 이상 1.3배·이미 새가 있는 나무는 0.5배 가중치.
       같은 나무 안 자리 옮김은 다른 구역이 다 찼을 때만 0.16배로 아주 드물게(직전 구역으로 되돌아가기보다 우선).
     - 처음 7마리도 7개 서로 다른 구역에 한 마리씩 앉아 있고(오른쪽 먼 강변 R-far 만 비어
       시작해 첫 비행의 목표가 된다), 비행이 끝나면 빈 구역을 채우며 자리가 옮겨 간다.
   · 앉는 자리는 모두 y 30~62% — 도로·보도·HUD 버튼이 없는 수관 높이(먼 강변 30~34% · 가장자리 벚꽃 60~62%).
   · .sgb-bird 만 pointer-events:auto, 누름 영역(.bird-hit)은 7.8cqw(390px에서 약 30px).
     누르면 window.SGBAudio.sfx("sfx-bird-1~3", {gain:1.4}) 중 하나를 랜덤 재생 + 폴짝.
   · 상태머신: perch(앉음, 새마다 다른 6~30초 대기) → fly(3차 베지어 곡선 비행 + 잔물결) →
     다른 구역 수관에 내려앉음. 한 번에 최대 2마리만 난다.
   · prefers-reduced-motion:reduce → 날아다니지 않고 앉아만 있으며 누르면 소리는 난다.
   · 메인 화면(#s-main.is-active)이 아니거나 document.hidden 이면 업데이트를 멈춘다.
   · 테스트 훅: window.SGBBirds = { list(), fly(i, target), perchAll(), chirp(i), auto(on),
     perches(), zones(), roofTop(), freeze(on), style(name), pickNext(i), simulate(n) }
   ========================================================================= */
(function () {
  "use strict";

  var layer = document.getElementById("ambientLayer");
  var mainScreen = document.getElementById("s-main");
  if (!layer || !mainScreen) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------
     0. 색 4가지 — 차분한 자연 깃털 색 4계열 (스프라이트 webp 파일)
        초록=올리브 그린 · 분홍=더스티 로즈 · 빨강=벽돌빛 로빈 레드 · 파랑=슬레이트 블루
     --------------------------------------------------------------- */
  var COLORS = ["green", "pink", "red", "blue"];
  var COLOR_KO = { green: "초록", pink: "분홍", red: "빨강", blue: "파랑" };
  var SPRITE_BASE = "assets/ambient/bird-";
  function spriteURL(color, pose) { return "url(\"" + SPRITE_BASE + color + "-" + pose + ".webp\")"; }

  /* ---------------------------------------------------------------
     1. 앉는 자리 — 배경 그림(1670×941)에서 잰 수관 %좌표 (26곳 · 8구역)
        x: 그림 가로 % · y: 그림 세로 % · s: 깊이 배율(먼 곳 <1< 가까운 곳) · jr: 흔들림 비율
     --------------------------------------------------------------- */
  var PERCHES = [
    /* ---- L-far: 강 건너 왼쪽 공원나무·수풀 (먼 강변, y 30~34) ---- */
    { id: "L-far-a",       x: 18.9,  y: 30.4, zone: "L-far",    tree: "강 건너 왼쪽 공원나무",       s: 0.46, jr: 0.50 },
    { id: "L-far-b",       x: 21.5,  y: 30.2, zone: "L-far",    tree: "강 건너 왼쪽 공원나무 둘째",  s: 0.47, jr: 0.50 },
    { id: "L-far-c",       x: 24.8,  y: 32.0, zone: "L-far",    tree: "강 건너 왼쪽 수풀",           s: 0.48, jr: 0.50 },
    /* ---- L-edge: 왼쪽 가장자리 벚꽃나무 (버튼 열 x<8.1 과 간판 x>13 사이, 가장 앞) ---- */
    { id: "L-edge-a",      x: 9.95,  y: 59.7, zone: "L-edge",   tree: "왼쪽 가장자리 벚꽃나무 위",   s: 1.06, jr: 0.25 },
    { id: "L-edge-b",      x: 10.05, y: 62.3, zone: "L-edge",   tree: "왼쪽 가장자리 벚꽃나무 아래", s: 1.08, jr: 0.20 },
    /* ---- L-cherry: 왼쪽 벚꽃나무 (수관 x 12~21, y 42~53) ---- */
    { id: "L-cherry-hi",   x: 15.6,  y: 44.9, zone: "L-cherry", tree: "왼쪽 벚꽃나무 위",            s: 1.00, jr: 0.70 },
    { id: "L-cherry-lo",   x: 14.0,  y: 50.7, zone: "L-cherry", tree: "왼쪽 벚꽃나무 아래",          s: 1.04, jr: 0.15 },
    { id: "L-cherry-rt",   x: 18.4,  y: 48.3, zone: "L-cherry", tree: "왼쪽 벚꽃나무 오른쪽",        s: 1.00, jr: 0.60 },
    { id: "L-cherry-lt",   x: 13.6,  y: 47.2, zone: "L-cherry", tree: "왼쪽 벚꽃나무 왼쪽",          s: 1.02, jr: 0.60 },
    { id: "L-cherry-top",  x: 17.0,  y: 43.3, zone: "L-cherry", tree: "왼쪽 벚꽃나무 꼭대기",        s: 0.98, jr: 0.50 },
    { id: "L-cherry-mid",  x: 17.2,  y: 50.5, zone: "L-cherry", tree: "왼쪽 벚꽃나무 가운데 아래",   s: 1.03, jr: 0.20 },
    /* ---- L-tree: 왼쪽 초록나무 (수관 x 24~30.3, y 43~50 — 이벤트 버튼 y 50~55.4 위로만) ---- */
    { id: "L-tree-hi",     x: 26.4,  y: 45.9, zone: "L-tree",   tree: "왼쪽 초록나무 위",            s: 1.00, jr: 0.60 },
    { id: "L-tree-lt",     x: 24.2,  y: 46.9, zone: "L-tree",   tree: "왼쪽 초록나무 왼쪽",          s: 0.98, jr: 0.50 },
    { id: "L-tree-rt-top", x: 28.45, y: 44.9, zone: "L-tree",   tree: "왼쪽 초록나무 오른쪽 위",     s: 0.94, jr: 0.30 },
    { id: "L-tree-rt-lo",  x: 28.3,  y: 47.1, zone: "L-tree",   tree: "왼쪽 초록나무 오른쪽 아래",   s: 0.96, jr: 0.20 },
    /* ---- R-tree: 오른쪽 초록나무 (수관 x 70.4~77, y 42~52, 등잔·건물 벽을 피해) ---- */
    { id: "R-tree-1",      x: 71.8,  y: 46.0, zone: "R-tree",   tree: "오른쪽 초록나무 왼쪽",        s: 0.96, jr: 0.50 },
    { id: "R-tree-top",    x: 73.4,  y: 43.8, zone: "R-tree",   tree: "오른쪽 초록나무 위",          s: 0.94, jr: 0.60 },
    { id: "R-tree-mid",    x: 75.2,  y: 46.5, zone: "R-tree",   tree: "오른쪽 초록나무 가운데",      s: 1.00, jr: 0.60 },
    { id: "R-tree-lo",     x: 72.3,  y: 48.9, zone: "R-tree",   tree: "오른쪽 초록나무 아래",        s: 0.98, jr: 0.30 },
    /* ---- R-mid: 오른쪽 가운데 초록나무 (등잔 오른쪽 ~ 벚꽃 왼쪽, 노래 이벤트 무대 y 51.8 위로) ---- */
    { id: "R-mid-lt",      x: 78.8,  y: 48.9, zone: "R-mid",    tree: "오른쪽 가운데 초록나무 왼쪽", s: 0.92, jr: 0.30 },
    { id: "R-mid-rt",      x: 84.7,  y: 48.8, zone: "R-mid",    tree: "오른쪽 가운데 초록나무 오른쪽", s: 0.90, jr: 0.25 },
    /* ---- R-cherry: 오른쪽 벚꽃나무 (오른쪽 버튼 열 x>87.6 왼쪽 가장자리만) ---- */
    { id: "R-cherry-1",    x: 86.0,  y: 47.5, zone: "R-cherry", tree: "오른쪽 벚꽃나무 위",          s: 0.96, jr: 0.10 },
    { id: "R-cherry-2",    x: 86.0,  y: 49.0, zone: "R-cherry", tree: "오른쪽 벚꽃나무 아래",        s: 0.98, jr: 0.10 },
    /* ---- R-far: 강 건너 오른쪽 강변나무 (먼 강변, y 32~34) ---- */
    { id: "R-far-a",       x: 72.7,  y: 32.3, zone: "R-far",    tree: "강 건너 오른쪽 강변나무 첫째", s: 0.48, jr: 0.50 },
    { id: "R-far-b",       x: 82.7,  y: 33.3, zone: "R-far",    tree: "강 건너 오른쪽 강변나무 둘째", s: 0.50, jr: 0.50 },
    { id: "R-far-c",       x: 85.7,  y: 33.3, zone: "R-far",    tree: "강 건너 오른쪽 강변나무 셋째", s: 0.46, jr: 0.45 }
  ];
  var PIDX = {};
  PERCHES.forEach(function (p, i) { PIDX[p.id] = i; });

  /* 구역(나무 묶음) 성격 — side: L/R(왼쪽/오른쪽) · far: 먼 강변 · cap: 한 구역에 동시에 앉는 최대 마리 수 */
  var ZONES = {
    "L-far":    { ko: "왼쪽 먼 강변",          side: "L", far: true,  cap: 1 },
    "L-edge":   { ko: "왼쪽 가장자리 벚꽃나무", side: "L", far: false, cap: 1 },
    "L-cherry": { ko: "왼쪽 벚꽃나무",          side: "L", far: false, cap: 2 },
    "L-tree":   { ko: "왼쪽 초록나무",          side: "L", far: false, cap: 1 },
    "R-tree":   { ko: "오른쪽 초록나무",        side: "R", far: false, cap: 2 },
    "R-mid":    { ko: "오른쪽 가운데 초록나무", side: "R", far: false, cap: 1 },
    "R-cherry": { ko: "오른쪽 벚꽃나무",        side: "R", far: false, cap: 1 },
    "R-far":    { ko: "오른쪽 먼 강변",         side: "R", far: true,  cap: 1 }
  };
  var ZONE_IDS = Object.keys(ZONES);

  /* 처음 앉아 있는 새 7마리 — 초록 2 · 분홍 2 · 빨강 2 · 파랑 1, 7개 서로 다른 구역에 한 마리씩
     (오른쪽 먼 강변 R-far 만 비어 시작한다)
     성격: speed 빠르기 배율 · rest 쉬는 시간 배율 · arc 호 높이 배율 · crossBias 횡단 성향 · bob 잔물결 */
  var BIRD_DEFS = [
    { color: "green", perchId: "L-cherry-hi", scale: 1.00, speed: 1.00, rest: 1.00, arc: 1.00, crossBias: 1.05, bob: 1.00 },
    { color: "pink",  perchId: "L-edge-a",    scale: 0.97, speed: 0.92, rest: 1.18, arc: 1.25, crossBias: 0.90, bob: 1.15 },
    { color: "red",   perchId: "L-tree-hi",   scale: 0.98, speed: 1.10, rest: 0.85, arc: 0.85, crossBias: 1.20, bob: 1.05 },
    { color: "blue",  perchId: "L-far-a",     scale: 0.96, speed: 1.05, rest: 1.05, arc: 1.10, crossBias: 1.00, bob: 0.95 },
    { color: "pink",  perchId: "R-tree-mid",  scale: 1.00, speed: 0.96, rest: 1.10, arc: 1.15, crossBias: 1.00, bob: 1.10 },
    { color: "red",   perchId: "R-cherry-1",  scale: 0.95, speed: 1.15, rest: 0.82, arc: 0.95, crossBias: 1.15, bob: 0.90 },
    { color: "green", perchId: "R-mid-lt",    scale: 0.96, speed: 1.00, rest: 1.12, arc: 0.90, crossBias: 0.95, bob: 1.00 }
  ];

  /* 장별 마릿수 — 1~2장 2마리 · 3~5장 5마리 · 6장부터 7마리 (2026-12-29 현민 님
     "1장~2장 2마리 3장~5장 5마리 6장부터 7마리로 해줘").
     BIRD_DEFS 순서대로 앞에서 자르면 왼쪽에만 몰리므로, 보여 줄 순서를 따로 둔다:
       2마리 = 0 초록 L-cherry-hi(왼쪽 벚꽃) + 4 분홍 R-tree-mid(오른쪽 초록나무) — 색·구역이 퍼지게
       5마리 = + 1 분홍 L-edge-a · 2 빨강 L-tree-hi · 5 빨강 R-cherry-1
       7마리 = + 3 파랑 L-far-a(강 건너) · 6 초록 R-mid-lt */
  var DISPLAY_ORDER = [0, 4, 1, 2, 5, 3, 6];
  function quotaForChapter(ch) {
    if (ch >= 6) return 7;
    if (ch >= 3) return 5;
    return 2;
  }

  /* 앉을 때 수관 안에서 조금씩 자리를 벗어나 있는 오프셋(%) — 자리마다 jr 비율을 곱한다 */
  var PERCH_JITTER = { x: 0.9, y: 0.6 };

  /* 비행 범위 — 수관 높이 언저리. 건물을 건너갈 때만 옥상 위로 호가 올라가므로
     위 한계는 옥상 판 꼭대기(아래 건물 상수)에 맞춰 정해진다.
     loop(화면 밖 한 바퀴)만 좌우로 화면 밖(-13% ~ 113%)까지 나갔다 들어온다. */
  var FLY_Y_MIN = 0.4, FLY_Y_MAX = 64.5;
  var FLY_X_MIN = 3.0, FLY_X_MAX = 97.0;
  var LOOP_X_MIN = -13.0, LOOP_X_MAX = 113.0;

  /* 건물(증축 층 + 옥상 판) 자리 — extension.css 의 --ext-lift 와 tower.js 의 값.
     · frame[data-ext = 0|1|2|3] → 옥상 판(.ef-roofcap) 꼭대기 y = 32.8% - 8.82% × ext
       (실측: ext 0 → 32.8%, ext 3 → 6.4%)
     · 옥상 판 가로 x 31.2~70.8% (양옆 파라펫 ef-corner 포함 30.5~70.5%).
     · 반대편 나무로 건너가는 비행은 이 꼭대기에서 FLY_CLEARANCE(%)만큼 더 위로
       호를 올려 새가 건물에 걸리지 않고 지붕 위를 넘어간다. */
  var BUILD_X0 = 30.6, BUILD_X1 = 71.0;
  var ROOF_TOP_BASE = 32.8, ROOF_LIFT = 8.82;
  var FLY_CLEARANCE = 4.6;

  var FLY_INTERVAL = [8000, 25000];   /* 앉아서 쉬는 시간(ms) — 새마다 rest 배율 */
  var FLY_SPEED = 25;                 /* %/초 — 참새처럼 빠르게 */
  var MAX_FLYING = 2;                 /* 한 번에 최대 두 마리 */
  var MIN_TAKEOFF_GAP = 1700;         /* 연달아 출발하지 않게(ms) */
  var CHIRP_FILES = ["sfx-bird-1", "sfx-bird-2", "sfx-bird-3"];

  /* ---------------------------------------------------------------
     2. 스프라이트 — <span> 의 CSS background-image (반실사 3D 깃털 webp)
        .bird-perch = 앉은 옆모습(다리 있음, 날개 접음) · .bird-fly = 나는 모습(발 숨김, 날개 펼침)
        <img> 가 아니라서 ambient.js 의 카드 띄우기(IMG)에 걸리지 않는다.
     --------------------------------------------------------------- */

  /* ---------------------------------------------------------------
     3. 판 만들기
     --------------------------------------------------------------- */
  var birdsLayer = document.createElement("div");
  birdsLayer.className = "sgb-birds";
  birdsLayer.id = "sgbBirds";
  birdsLayer.setAttribute("aria-hidden", "true");
  layer.appendChild(birdsLayer);

  /* 스프라이트 8장 미리 받기 — display:none 인 fly 배경은 처음 날 때 받으므로
     미리 받아 두어 첫 비행에 그림이 비는 순간이 없다. (DOM 에 붙이지 않는 Image) */
  COLORS.forEach(function (c) {
    ["perch", "fly"].forEach(function (pose) {
      var pre = new Image();
      pre.src = SPRITE_BASE + c + "-" + pose + ".webp";
    });
  });

  var size = { w: 390, h: 220 };
  function measure() {
    var r = layer.getBoundingClientRect();
    if (r.width > 10 && r.height > 10) { size.w = r.width; size.h = r.height; }
  }
  measure();
  if (window.ResizeObserver) {
    try { new ResizeObserver(function () { measure(); paintAll(); }).observe(layer); } catch (e) {}
  } else {
    window.addEventListener("resize", function () { measure(); paintAll(); });
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(p) { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); }

  var birds = [];
  var autoFly = true;
  var frozen = false;                 /* 검증용: 비행 중 자리를 멈춰 스크린숏을 찍는다 */
  var lastTakeoffAt = -99999;
  var lastT = 0;
  var wasRunning = false;
  var shownCount = -1;                /* 지금 보이는 새 마릿수 (2·5·7) */
  var currentChapter = 1;             /* 마지막으로 읽은 스토리 장 */
  var lastChapterAt = -99999;         /* 마지막으로 장을 확인한 프레임 시각(performance.now) */
  var CHAPTER_POLL_MS = 600;          /* 장 변경을 새로고침 없이 따라가려고 0.6초마다 확인 */

  /* 지금 스토리 장 — 세이브(localStorage sgb_beta_profile)의 business.story.chapter.
     없거나 읽지 못하면 1장(2마리)으로 본다. */
  function readChapter() {
    try {
      var save = JSON.parse(window.localStorage.getItem("sgb_beta_profile") || "null");
      var ch = Math.floor(Number(save && save.business && save.business.story && save.business.story.chapter) || 1);
      return ch >= 1 ? ch : 1;
    } catch (e) { return 1; }
  }

  /* 보이는 새 표시 — 켜면 다시 날 시간을 새로 잡고, 끄면 비행 중인 새는 먼저 내려앉힌 뒤 숨긴다 */
  function applyShown(n, now) {
    shownCount = n;
    var set = {};
    for (var k = 0; k < n && k < DISPLAY_ORDER.length; k++) set[DISPLAY_ORDER[k]] = true;
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      var on = !!set[i];
      if (on === !!b.shown) continue;
      b.shown = on;
      if (on) {
        b.el.style.display = "";
        if (now != null) scheduleNext(b, now, true);
        applyBox(b);
      } else {
        if (b.state === "fly") finishFlight(b, now);
        el_landClear(b);
        b.el.style.display = "none";
      }
    }
  }

  /* 현재 장을 읽어 보이는 마릿수를 맞춘다 — 장이 바뀌었을 때만 표시/숨김을 바꿔 끊김을 막는다 */
  function syncBirdCount(now, force) {
    lastChapterAt = now;
    currentChapter = readChapter();
    var n = quotaForChapter(currentChapter);
    if (n !== shownCount || force) applyShown(n, now);
    return n;
  }

  BIRD_DEFS.forEach(function (def, i) {
    var homeIdx = PIDX[def.perchId];
    if (homeIdx == null) homeIdx = 0;
    var el = document.createElement("div");
    el.className = "sgb-bird";
    el.setAttribute("data-bird", String(i));
    el.setAttribute("data-color", def.color);
    el.setAttribute("data-state", "perch");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", COLOR_KO[def.color] + " 새 — 누르면 짹짹");
    el.tabIndex = -1;
    el.style.setProperty("--bird-perch", spriteURL(def.color, "perch"));
    el.style.setProperty("--bird-fly", spriteURL(def.color, "fly"));
    el.innerHTML =
      '<div class="bird-inner">' +
        '<span class="bird-sprite bird-perch" aria-hidden="true"></span>' +
        '<span class="bird-sprite bird-fly" aria-hidden="true"></span>' +
        '<span class="bird-note" aria-hidden="true">♪</span>' +
      '</div>' +
      '<span class="bird-hit" aria-hidden="true"></span>';
    /* 앉은 자세 까딱임 — 새마다 주기를 조금씩 다르게 */
    el.style.setProperty("--idle-dur", rand(3.8, 5.6).toFixed(2) + "s");
    el.style.setProperty("--idle-delay", (-rand(0, 4)).toFixed(2) + "s");
    el.style.display = "none";       /* 처음엔 숨김 — 장에 맞는 마릿수만 init 의 syncBirdCount 가 보여 준다 */
    birdsLayer.appendChild(el);

    var p = PERCHES[homeIdx];
    var b = {
      i: i, color: def.color, el: el,
      scale: def.scale,
      speed: def.speed, rest: def.rest, arc: def.arc, crossBias: def.crossBias, bob: def.bob,
      perchIdx: homeIdx,
      homeIdx: homeIdx,
      x: p.x, y: p.y, depth: p.s,
      anchorX: p.x, anchorY: p.y,
      state: "perch",
      face: 1, rot: 0, bump: 1,
      nextFlyAt: 0,
      flyT0: 0, flyDur: 0, flyTo: -1,
      style: "arc",
      fromX: 0, fromY: 0, c1x: 0, c1y: 0, c2x: 0, c2y: 0, toX: 0, toY: 0,
      depthFrom: p.s, depthTo: p.s,
      bounces: 2, bobAmp: 0.8,
      prevZone: null, lastPerchIdx: null,
      chirpTimer: 0, landTimer: 0,
      lastSfx: null,
      shown: false
    };
    /* 처음엔 오른쪽(또는 왼쪽)을 번갈아 보고 있게 */
    b.face = i % 2 ? -1 : 1;
    birds.push(b);

    /* 누르기 — 짹짹. 다른 클릭(카드·부지·버튼)으로 번지지 않게 막는다.
       새가 작아져 누름 원(30px)이 이웃 새와 겹치므로, 누른 자리에서 가장 가까운 새를 고른다. */
    el.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    el.addEventListener("pointerup", function (e) { e.stopPropagation(); });
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      e.preventDefault();
      var near = nearestBird(e.clientX, e.clientY);
      chirp(near ? near.b : b);
    });
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });

  /* 누른 자리(clientX/Y)에서 가장 가까운 새 — 겹치는 누름 원 때문에 엉뚱한 새가 반응하지 않게 */
  function nearestBird(clientX, clientY) {
    if (!clientX && !clientY) return null;          /* 키보드·프로그램 클릭은 자기 새 그대로 */
    var best = null, bestD = Infinity;
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      if (!b.shown) continue;
      var r = birds[i].el.getBoundingClientRect();
      var dx = clientX - (r.left + r.width / 2), dy = clientY - (r.top + r.height / 2);
      var d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = birds[i]; }
    }
    /* 누름 원(390px에서 30px) 안쪽이면 그 새 — 너무 멀면(합성 클릭) 원래 새 */
    var lim = Math.max(size.w * 0.078, 30) * 0.75;
    return (best && bestD <= lim * lim) ? { b: best, d: Math.sqrt(bestD) } : null;
  }

  function setState(b, state) {
    b.state = state;
    b.el.classList.toggle("is-fly", state === "fly");
    b.el.setAttribute("data-state", state);
  }

  function applyBox(b) {
    /* 누름 영역은 깊이(먼 새는 작게)와 무관하게 390px에서 늘 30px 안팎이 되게 역수 배율을 넘긴다.
       하한 0.30 — 강 건너 새(0.46~0.50 × scale 0.95~1.0 ≈ 0.44~0.50)까지도 30px를 그대로 지킨다 */
    var inv = 1 / Math.max(0.30, b.scale * b.depth);
    b.el.style.setProperty("--hit-inv", inv.toFixed(3));
    b.el.style.transform =
      "translate3d(" + (b.x * size.w / 100).toFixed(2) + "px," + (b.y * size.h / 100).toFixed(2) + "px,0) " +
      "translate(-50%,-50%) rotate(" + b.rot.toFixed(2) + "deg) " +
      "scale(" + (b.face * b.scale * b.depth * b.bump).toFixed(3) + "," + (b.scale * b.depth * b.bump).toFixed(3) + ")";
  }
  function paintAll() { for (var i = 0; i < birds.length; i++) applyBox(birds[i]); }

  /* ---------------------------------------------------------------
     4. 동작 — 앉기 / 날아가기 / 짹짹
     --------------------------------------------------------------- */
  function scheduleNext(b, now, first) {
    b.nextFlyAt = now + (first ? rand(2200, 9000) : rand(FLY_INTERVAL[0], FLY_INTERVAL[1]) * (b.rest || 1));
  }

  function flyingCount() {
    var n = 0;
    for (var i = 0; i < birds.length; i++) if (birds[i].shown && birds[i].state === "fly") n++;
    return n;
  }

  /* 다른 새들이 지금 차지한 구역별 마리 수와 예약한 자리 — b 자신은 빼고 센다 */
  function occupancy(b) {
    var cnt = {}, taken = {};
    for (var j = 0; j < birds.length; j++) {
      var o = birds[j];
      if (o === b || !o.shown) continue;
      var zi = (o.state === "fly") ? o.flyTo : o.perchIdx;
      if (zi == null || zi < 0) continue;
      var z = PERCHES[zi].zone;
      cnt[z] = (cnt[z] || 0) + 1;
      if (o.state === "fly") taken[o.flyTo] = true; else taken[o.perchIdx] = true;
    }
    return { cnt: cnt, taken: taken };
  }

  /* 다음에 앉을 자리 고르기 — 구역(나무) 단위 가중치
       1차: 다른 구역(현재 구역·직전 구역(prevZone)·직전 자리(lastPerchIdx) 제외)
       2차: 다른 구역이 다 찾을 때만 현재 나무 안 다른 가지(아주 드물게 0.16배)
       3차: 그래도 없을 때만 직전 구역 허용 */
  function pickTarget(b, fromIdx) {
    var from = PERCHES[fromIdx];
    var fromZ = ZONES[from.zone];
    var occ = occupancy(b);
    var cnt = occ.cnt, taken = occ.taken;
    var opts = [], pass, z, Z, i, p, list, sSum, k;

    for (pass = 0; pass < 3; pass++) {
      opts = [];
      for (k = 0; k < ZONE_IDS.length; k++) {
        z = ZONE_IDS[k]; Z = ZONES[z];
        if ((cnt[z] || 0) >= Z.cap) continue;                 /* 구역 정원(최대 2마리, 보통 1마리) */
        var sameZone = (z === from.zone);
        if (sameZone && pass < 1) continue;                   /* 같은 나무 안 이동은 2차부터 */
        if (z === b.prevZone && pass < 2) continue;           /* 직전에 있던 나무로 되돌아가기는 3차에서만 */
        list = []; sSum = 0;
        for (i = 0; i < PERCHES.length; i++) {
          p = PERCHES[i];
          if (p.zone !== z) continue;
          if (i === fromIdx || taken[i]) continue;
          if (pass < 2 && i === b.lastPerchIdx) continue;    /* 직전 자리 회피 */
          list.push(i); sSum += p.s;
        }
        if (!list.length) continue;
        var w;
        if (sameZone) w = 0.16;
        else if (Z.side !== fromZ.side) w = 3.4 * b.crossBias; /* 왼쪽↔오른쪽 횡단 */
        else w = 1.75;                                         /* 같은 쪽 다른 나무 */
        if (Z.far) w *= 1.25;                                  /* 먼 강변 */
        if (fromZ.far && !sameZone) w *= 1.10;
        var avgS = sSum / list.length;
        if (Math.abs(avgS - from.s) >= 0.07) w *= 1.30;        /* 앞↔뒤 원근 이동 */
        if ((cnt[z] || 0) > 0) w *= 0.50;                      /* 빈 구역 가중치 — 이미 새가 있는 나무는 덜 */
        opts.push({ z: z, w: w, perches: list });
      }
      if (opts.length) break;
    }
    if (!opts.length) {
      var rest = [];
      for (i = 0; i < PERCHES.length; i++) if (i !== fromIdx && !taken[i]) rest.push(i);
      if (!rest.length) return (fromIdx + 1) % PERCHES.length;
      return rest[Math.floor(Math.random() * rest.length)];
    }
    var tot = 0;
    for (k = 0; k < opts.length; k++) tot += opts[k].w;
    var r = Math.random() * tot, pick = opts[opts.length - 1];
    for (k = 0; k < opts.length; k++) { r -= opts[k].w; if (r <= 0) { pick = opts[k]; break; } }
    return pick.perches[Math.floor(Math.random() * pick.perches.length)];
  }

  /* 현재 증축 수(frame[data-ext])로 옥상 판 꼭대기 y(%)를 구한다 — ext 0 → 32.8, 3 → 6.4 */
  function roofTopNow() {
    var frame = mainScreen.querySelector(".frame");
    var ext = frame ? parseInt(frame.getAttribute("data-ext") || "0", 10) : 0;
    if (!(ext >= 0 && ext <= 3)) ext = 0;
    return ROOF_TOP_BASE - ROOF_LIFT * ext;
  }

  /* 3차 베지어에서 x(t)가 건물 가운데 밴드(x 40~56%) 안에 있는 t 들을 훑는다.
     - solveBothY: c1y=c2y=Y 로 두고 밴드 안 모든 점이 ceiling 이상(위, y≤ceiling)이 되게 하는 가장 큰 Y
     - bandMaxY  : 주어진 제어점들로 밴드 안 가장 낮은(가장 큰 y) 지점
     ext0 이면 ceiling ≈ 28.2%(옥상 32.8 - 4.6), ext3 이면 ≈ 1.8%(옥상 6.4 - 4.6). */
  var CLEAR_BAND_X0 = 40.0, CLEAR_BAND_X1 = 56.0;
  function solveBothY(sx, sy, c1x, c2x, tx, ty, ceiling) {
    var best = Infinity;
    for (var s = 1; s < 200; s++) {
      var t = s / 200, q = 1 - t;
      var x = q * q * q * sx + 3 * q * q * t * c1x + 3 * q * t * t * c2x + t * t * t * tx;
      if (x < CLEAR_BAND_X0 || x > CLEAR_BAND_X1) continue;
      var w = 3 * t * q;
      if (w < 0.02) continue;
      var Y = (ceiling - q * q * q * sy - t * t * t * ty) / w;
      if (Y < best) best = Y;
    }
    return best === Infinity ? null : best;
  }
  function bandMaxY(sx, sy, c1x, c1y, c2x, c2y, tx, ty) {
    var mx = -Infinity;
    for (var s = 1; s < 200; s++) {
      var t = s / 200, q = 1 - t;
      var x = q * q * q * sx + 3 * q * q * t * c1x + 3 * q * t * t * c2x + t * t * t * tx;
      if (x < CLEAR_BAND_X0 || x > CLEAR_BAND_X1) continue;
      var y = q * q * q * sy + 3 * q * q * t * c1y + 3 * q * t * t * c2y + t * t * t * ty;
      if (y > mx) mx = y;
    }
    return mx;
  }

  /* 비행 스타일 고르기 — 같은 쪽이면 loop(화면 밖 한 바퀴) 30% · swoop 25% · hop 45%,
     건너편이면 arc(아치) 70% · soar(꼭 더 높이 솟는 아치) 30%.
     검증용으로 강제 스타일(forcedStyle)을 둘 수 있다 */
  var forcedStyle = null;
  function pickStyle(from, to, dist, sameSide) {
    if (forcedStyle) return (forcedStyle === "loop" && !sameSide) ? "arc" : forcedStyle;
    var r = Math.random();
    if (sameSide) {
      if (r < 0.30) return "loop";
      if (r < 0.55) return "swoop";
      return "hop";
    }
    return r < 0.70 ? "arc" : "soar";
  }

  function startFlight(b, targetIdx, now, durMs) {
    var from = PERCHES[b.perchIdx], to = PERCHES[targetIdx];
    var jx = PERCH_JITTER.x * (to.jr == null ? 1 : to.jr), jy = PERCH_JITTER.y * (to.jr == null ? 1 : to.jr);
    var tx = to.x + rand(-jx, jx);
    var ty = to.y + rand(-jy, jy);
    var sx = b.x, sy = b.y;
    var dx = tx - sx, dy = ty - sy;
    var dist = Math.hypot(dx, dy);
    var sameSide = (from.x < 50) === (tx < 50);
    var style = pickStyle(from, to, dist, sameSide);
    var c1x, c1y, c2x, c2y, lift, roofTop, ceiling, Y, skew, extra;

    if (sameSide) {
      if (style === "loop") {
        /* 화면 바깥 한 바퀴 — 가까운 가장자리 너머로 사라졌다가 다른 높이로 돌아와 내려앉는다 */
        var leftSide = from.x < 50;
        var edge = leftSide ? -(16 + rand(0, 6)) : (116 + rand(0, 6));
        var inner = edge + (leftSide ? rand(2, 7) : -rand(2, 7));
        c1x = edge;  c1y = sy - rand(1.2, 4.4);
        c2x = inner; c2y = ty - rand(2.0, 6.0);
      } else if (style === "swoop") {
        /* 잠깐 내려갔다가 솟구치는 S자 (같은 쪽 짧은 이동) */
        lift = clamp(1.6 + dist * 0.14, 2.0, 8.0) * b.arc * rand(0.85, 1.25);
        c1x = sx + dx * 0.30;           c1y = sy + rand(0.7, 2.2);
        c2x = tx - dx * 0.34;           c2y = ty - lift;
      } else {
        /* hop / arc — 같은 쪽 다른 나무로 낮은 아치. 곡률·좌우 휘어짐·높이가 매번 다르다 */
        lift = clamp(1.0 + dist * 0.16, 1.3, 8.5) * b.arc * rand(0.82, 1.32);
        skew = dx * rand(-0.28, 0.28) + rand(-1.2, 1.2);
        c1x = sx + dx * 0.32 + skew;    c1y = sy - lift * rand(0.75, 1.0);
        c2x = tx - dx * 0.32 + skew;    c2y = ty - lift * rand(0.85, 1.05);
      }
    } else {
      /* 건너편(왼쪽↔오른쪽) — arc / soar. 3차 베지어를 건물 가운데 밴드(x 40~56%)에서
         내내 ceiling(옥상 꼭대기 - 여유 4.6% - soar 여분) 위로 올리도록 제어점 높이를
         닫힌 식으로 정한다(Y = (ceiling - q³·sy - t³·ty) / 3tq 의 최솟값). 증축 5층이면
         ceiling ≈ 1.8% 로 자동으로 더 높이 솟는다. */
      extra = (style === "soar") ? rand(1.6, 4.0) * b.arc : 0;
      roofTop = roofTopNow();
      ceiling = roofTop - FLY_CLEARANCE - extra;
      skew = dx * rand(-0.24, 0.24) + rand(-1.1, 1.1);
      c1x = sx + dx * 0.30 + skew;
      c2x = tx - dx * 0.30 + skew;
      Y = solveBothY(sx, sy, c1x, c2x, tx, ty, ceiling);
      if (Y === null) Y = (sy + ty) / 2 - 6;
      c1y = Y - rand(0, 1.2);
      c2y = Y + rand(-0.6, 1.0);
      /* 좌우 휘어짐·비대칭 뒤에도 밴드 조건을 다시 확인해 모자라면 둘 다 올린다 */
      for (var it2 = 0; it2 < 60 && bandMaxY(sx, sy, c1x, c1y, c2x, c2y, tx, ty) > ceiling + 0.01; it2++) {
        c1y -= 0.5; c2y -= 0.5;
      }
    }

    /* 비행 시간 — 직선거리 / 새 빠르기 + 스타일별 보정 */
    var speed = FLY_SPEED * b.speed * rand(0.90, 1.12);
    var dur = clamp(dist / speed + 0.32, 0.55, 2.8);
    if (style === "loop") dur *= rand(1.25, 1.50);          /* 화면 밖 왕복은 조금 길게 */
    else if (style === "soar") dur *= rand(1.05, 1.22);
    else if (style === "swoop") dur *= rand(0.95, 1.15);
    else dur *= rand(0.92, 1.12);

    b.fromX = sx; b.fromY = sy;
    b.c1x = c1x; b.c1y = c1y; b.c2x = c2x; b.c2y = c2y;
    b.toX = tx; b.toY = ty;
    b.flyTo = targetIdx;
    b.flyT0 = now;
    b.flyDur = durMs || Math.round(dur * 1000);
    b.style = style;
    b.depthFrom = from.s; b.depthTo = to.s;
    b.bounces = Math.max(2, Math.round(b.flyDur / 1000 * 2.6 * rand(0.85, 1.2)));
    b.bobAmp = clamp(0.45 + dist * 0.006, 0.45, 0.85) * b.bob * rand(0.85, 1.15);
    b.prevZone = from.zone;
    b.lastPerchIdx = b.perchIdx;
    b.face = (c1x - sx) >= 0 ? 1 : -1;
    b.rot = 0; b.bump = 1;
    setState(b, "fly");
    el_landClear(b);
    lastTakeoffAt = now;
    applyBox(b);
    return b;
  }

  function el_landClear(b) {
    if (b.landTimer) { clearTimeout(b.landTimer); b.landTimer = 0; }
    b.el.classList.remove("is-land");
  }

  function finishFlight(b, now) {
    var p = PERCHES[b.flyTo];
    b.perchIdx = b.flyTo;
    b.anchorX = p.x; b.anchorY = p.y;
    b.x = b.toX; b.y = b.toY;
    b.depth = p.s; b.depthFrom = p.s; b.depthTo = p.s;
    b.rot = 0; b.bump = 1;
    setState(b, "perch");
    applyBox(b);
    /* 내려앉는 순간 살짝 눌리는 연출 */
    b.el.classList.remove("is-land");
    void b.el.offsetWidth;
    b.el.classList.add("is-land");
    b.landTimer = window.setTimeout(function () {
      b.el.classList.remove("is-land");
      b.landTimer = 0;
    }, 380);
    scheduleNext(b, now, false);
  }

  function perchAll() {
    var now = performance.now();
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      var p = PERCHES[b.homeIdx];
      el_landClear(b);
      setState(b, "perch");
      b.perchIdx = b.homeIdx;
      b.anchorX = p.x; b.anchorY = p.y;
      b.x = p.x; b.y = p.y;
      b.depth = p.s; b.depthFrom = p.s; b.depthTo = p.s;
      b.prevZone = null; b.lastPerchIdx = null;
      b.style = "arc";
      b.face = i % 2 ? -1 : 1;
      b.rot = 0; b.bump = 1;
      scheduleNext(b, now, true);
      applyBox(b);
    }
    return list();
  }

  function chirp(b) {
    var name = CHIRP_FILES[Math.floor(Math.random() * CHIRP_FILES.length)];
    var played = false;
    try {
      if (window.SGBAudio && window.SGBAudio.sfx) { window.SGBAudio.sfx(name, { gain: 1.4 }); played = true; }
    } catch (e) {}
    b.lastSfx = name;
    /* 폴짝 + 음표 — 애니메이션을 처음부터 다시 */
    b.el.classList.remove("is-chirp");
    void b.el.offsetWidth;
    b.el.classList.add("is-chirp");
    if (b.chirpTimer) clearTimeout(b.chirpTimer);
    b.chirpTimer = window.setTimeout(function () {
      b.el.classList.remove("is-chirp");
      b.chirpTimer = 0;
    }, 820);
    return { sfx: name, played: played };
  }

  /* ---------------------------------------------------------------
     5. 프레임 루프 — 메인 화면이 활성일 때만 돈다
     --------------------------------------------------------------- */
  function isRunning() {
    return mainScreen.classList.contains("is-active") && !document.hidden;
  }

  function tick(now) {
    if (frozen) return;
    if (reduceMotion.matches) {
      /* 움직임 줄이기 — 앉은 자리 그대로. (혹시 날고 있던 새가 있으면 내려앉힌다) */
      for (var r = 0; r < birds.length; r++) {
        if (birds[r].state === "fly") finishFlight(birds[r], now);
      }
      return;
    }
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      if (!b.shown) continue;
      if (b.state === "perch") {
        if (autoFly && now >= b.nextFlyAt) {
          if (flyingCount() >= MAX_FLYING || now - lastTakeoffAt < MIN_TAKEOFF_GAP) {
            b.nextFlyAt = now + rand(800, 2200);
          } else {
            startFlight(b, pickTarget(b, b.perchIdx), now);
          }
        }
        continue;
      }
      /* fly — 3차 베지어 곡선 */
      var p = (now - b.flyT0) / b.flyDur;
      if (p >= 1) { finishFlight(b, now); continue; }
      var e = smooth(p);
      var q = 1 - e;
      var x = q * q * q * b.fromX + 3 * q * q * e * b.c1x + 3 * q * e * e * b.c2x + e * e * e * b.toX;
      var y = q * q * q * b.fromY + 3 * q * q * e * b.c1y + 3 * q * e * e * b.c2y + e * e * e * b.toY;
      /* 참새의 잔물결 같은 작은 오르내림 — 출발·착지에선 사라진다 */
      var edge = Math.min(1, Math.sin(Math.PI * p) * 2.4);
      y += Math.sin(p * Math.PI * 2 * b.bounces) * b.bobAmp * edge;
      /* 중간에 살짝 가까워지는 느낌(원근) + 출발/도착 나무 깊이로 크기 보간 */
      var bump = 1 + 0.07 * Math.sin(Math.PI * p);
      b.depth = lerp(b.depthFrom, b.depthTo, e);
      /* 진행 방향 기울기 — 3차 베지어 접선(오르면 들리고 내려오면 숙인다) */
      var tanX = 3 * q * q * (b.c1x - b.fromX) + 6 * q * e * (b.c2x - b.c1x) + 3 * e * e * (b.toX - b.c2x);
      var tanY = 3 * q * q * (b.c1y - b.fromY) + 6 * q * e * (b.c2y - b.c1y) + 3 * e * e * (b.toY - b.c2y);
      var ang = Math.atan2(tanY, Math.max(1e-3, Math.abs(tanX))) * 180 / Math.PI;
      if (b.style === "loop") {
        b.x = clamp(x, LOOP_X_MIN, LOOP_X_MAX);
      } else {
        b.x = clamp(x, FLY_X_MIN, FLY_X_MAX);
      }
      b.y = clamp(y, FLY_Y_MIN, FLY_Y_MAX);
      if (Math.abs(tanX) > 1e-4) b.face = tanX >= 0 ? 1 : -1;   /* loop 에서 되돌아설 때 몸도 뒤집는다 */
      b.bump = bump;
      b.rot = clamp(ang * 0.5, -24, 24) * b.face;
      applyBox(b);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    if (!isRunning()) { wasRunning = false; return; }
    if (!wasRunning) {
      wasRunning = true;
      dt = 0;
      /* 메인 화면으로 돌아오면 장도 다시 읽고, 보이는 새들의 다음 비행을 새로 잡는다 */
      syncBirdCount(now, false);
      for (var j = 0; j < birds.length; j++) if (birds[j].shown) scheduleNext(birds[j], now, true);
    }
    if (now - lastChapterAt >= CHAPTER_POLL_MS) syncBirdCount(now, false);
    if (dt <= 0) return;
    tick(now);
  }

  /* 처음 배치 — 메인 화면이 아니어도 자리는 잡아 둔다 (장에 맞는 마릿수만 보이게) */
  (function init() {
    var now = performance.now();
    syncBirdCount(now, true);
    for (var i = 0; i < birds.length; i++) {
      if (birds[i].shown) applyBox(birds[i]);
    }
  })();
  requestAnimationFrame(frame);

  window.addEventListener("resize", function () { measure(); paintAll(); });
  document.addEventListener("visibilitychange", function () { lastT = 0; });

  /* ---------------------------------------------------------------
     6. 테스트·디버그 훅
     --------------------------------------------------------------- */
  function list() {
    return birds.map(function (b) {
      var r = b.el.getBoundingClientRect();
      var zi = b.state === "fly" ? b.flyTo : b.perchIdx;
      return {
        i: b.i, color: b.color, state: b.state,
        x: +b.x.toFixed(2), y: +b.y.toFixed(2), rot: +b.rot.toFixed(2),
        perch: b.perchIdx, target: b.flyTo, face: b.face, scale: b.scale,
        depth: +b.depth.toFixed(3), zone: PERCHES[zi].zone, perchId: PERCHES[zi].id, style: b.style,
        prevZone: b.prevZone,
        sfx: b.lastSfx,
        shown: !!b.shown,
        rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }
      };
    });
  }

  window.SGBBirds = {
    list: list,
    /* 지금 스토리 장과 장별로 정해진 마릿수 — 검증·디버그용 */
    chapter: function () { return currentChapter; },
    quota: function () { return shownCount; },
    /* 지금 바로 장을 다시 읽어 마릿수를 맞춘다(보통은 frame 이 0.6초마다 한다) */
    sync: function () { var n = syncBirdCount(performance.now(), false); return { chapter: currentChapter, quota: n }; },
    perches: function () {
      return PERCHES.map(function (p) { return { id: p.id, x: p.x, y: p.y, zone: p.zone, tree: p.tree, s: p.s, jr: p.jr }; });
    },
    zones: function () {
      return ZONE_IDS.map(function (z) {
        var n = 0; PERCHES.forEach(function (p) { if (p.zone === z) n++; });
        return { id: z, ko: ZONES[z].ko, side: ZONES[z].side, far: ZONES[z].far, cap: ZONES[z].cap, perches: n };
      });
    },
    /* 현재 증축 수로 본 옥상 판 꼭대기 y(%) — 검증·디버그용 */
    roofTop: function () { return roofTopNow(); },
    /* i번 새를 targetIdx 수관으로 즉시 날려 보낸다(없으면 알아서 고른 곳) */
    fly: function (i, targetIdx, durMs) {
      var b = birds[i];
      if (!b) return null;
      var t = (targetIdx == null) ? pickTarget(b, b.perchIdx) : targetIdx;
      if (t === b.perchIdx) t = pickTarget(b, b.perchIdx);
      startFlight(b, t, performance.now(), durMs);
      return list()[i];
    },
    perchAll: perchAll,
    /* i번 새를 누른 것과 같은 반응(짹짹 + 폴짝) */
    chirp: function (i) { return birds[i] ? chirp(birds[i]) : null; },
    /* 자동 비행 켜기/끄기 */
    auto: function (on) { autoFly = !!on; return autoFly; },
    /* 검증용 — on이면 그 자리에서 멈춘다. 비행 중 자세를 그대로 찍을 때 쓴다 */
    freeze: function (on) { frozen = !!on; return frozen; },
    /* 검증용 — 비행 스타일 강제("arc"|"hop"|"swoop"|"loop"|null). loop 는 같은 쪽 비행에만 적용 */
    style: function (s) { forcedStyle = s || null; return forcedStyle; },
    /* i번 새가 지금 pickTarget 으로 고를 다음 자리 인덱스(상태는 바꾸지 않는다) */
    pickNext: function (i) { var b = birds[i]; return b ? pickTarget(b, b.perchIdx) : -1; },
    /* 목표 선택 시뮬레이션 — 실제 pickTarget·occupancy 를 그대로 써서 n번 옮겨 본 통계.
       끝나면 새들의 상태를 원래대로 되돌린다. */
    simulate: function (n) {
      n = n || 200;
      var save = birds.map(function (b) {
        return { perchIdx: b.perchIdx, state: b.state, flyTo: b.flyTo, prevZone: b.prevZone, lastPerchIdx: b.lastPerchIdx };
      });
      birds.forEach(function (b) {
        b.state = "perch"; b.perchIdx = b.homeIdx; b.flyTo = -1; b.prevZone = null; b.lastPerchIdx = null;
      });
      var out = {
        steps: n, sameZone: 0, sameSide: 0, cross: 0, far: 0, persp: 0, loopStyle: 0, swoopStyle: 0,
        arcStyle: 0, prevZoneRepeat: 0, samePerch: 0, maxPerZone: 0, zoneHits: {}, perchHits: {}
      };
      for (var s = 0; s < n; s++) {
        var k = Math.floor(Math.random() * birds.length);
        var b = birds[k], f = b.perchIdx;
        var t = pickTarget(b, f);
        var fz = PERCHES[f].zone, tz = PERCHES[t].zone;
        var from_ = PERCHES[f], to_ = PERCHES[t];
        if (tz === fz) out.sameZone++;
        else if (ZONES[fz].side === ZONES[tz].side) out.sameSide++; else out.cross++;
        if (ZONES[tz].far) out.far++;
        if (Math.abs(to_.s - from_.s) >= 0.07) out.persp++;
        if (tz === b.prevZone) out.prevZoneRepeat++;
        if (t === f || t === b.lastPerchIdx) out.samePerch++;
        var stl = pickStyle(from_, to_, Math.hypot(to_.x - from_.x, to_.y - from_.y), (from_.x < 50) === (to_.x < 50));
        if (stl === "loop") out.loopStyle++; else if (stl === "swoop") out.swoopStyle++; else out.arcStyle++;
        out.zoneHits[tz] = (out.zoneHits[tz] || 0) + 1;
        out.perchHits[to_.id] = (out.perchHits[to_.id] || 0) + 1;
        b.prevZone = fz; b.lastPerchIdx = f; b.perchIdx = t;
        /* 지금 구역별 마리 수(정원 확인용) */
        var zc = {};
        birds.forEach(function (o) { var z = PERCHES[o.perchIdx].zone; zc[z] = (zc[z] || 0) + 1; });
        for (var z in zc) if (zc[z] > out.maxPerZone) out.maxPerZone = zc[z];
      }
      birds.forEach(function (b, i) {
        var s2 = save[i];
        b.perchIdx = s2.perchIdx; b.state = s2.state; b.flyTo = s2.flyTo; b.prevZone = s2.prevZone; b.lastPerchIdx = s2.lastPerchIdx;
      });
      return out;
    }
  };
})();
