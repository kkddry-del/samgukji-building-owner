/* =========================================================================
   메인 화면 앰비언트 레이어 — 움직이는 차량·버스·시민과 랜덤 말풍선
   -------------------------------------------------------------------------
   · 배경 그림(assets/main-3d-toon-clean.webp)은 사람·차가 지워진 3D 카툰 거리다.
     이 파일이 그 위에 assets/ambient/*.webp 일러스트 스프라이트를 얹어 움직인다.
   · 레이어 전체가 pointer-events:none 이라 버튼·층·부지 클릭을 가로막지 않는다.
   · 좌표는 모두 그림(1670×941) 기준 % — .frame 비율이 바뀌어도 같이 따라간다.
     스프라이트 크기는 '그림에서의 높이(px)'로 정하고, 종횡비로 너비 %를 계산한다.
   · 3D 카툰 그림은 도로·인도가 오른쪽으로 내려가는 사선이다. 그래서 모든 배우의
     바닥 높이를 x에 따라 LANE_SLOPE(가로 100%당 5.0%p)만큼 같이 내린다.
     아래 적은 값은 모두 화면 가운데(x=50%)에서의 높이다.
   · 좌표 기준(모두 그림에서 잰 값)
       도로           : 연석 85.5% → 90.5% (오른쪽으로 내려간다) · 노란 중앙선 그 아래
       정류장 차선     : 바퀴 88.6%      인도에 붙은 차선 — 728 버스가 서는 자리
       인도 쪽 안쪽 차선: 바퀴 89.9%
       카메라 쪽 차선  : 바퀴 91.2%
       보도블록      : 79.8% ~ 85.8%   (뒷줄·가운데줄·앞줄 세 줄로 걷는다)
       버스정류장     : 부스 x 81.7~96.7%, 지붕 63.8%, 바닥 83~84%
       정류장 대기 자리: x 84.6%, 발 83.4%  (부스 의자 바로 앞 인도)
       버스 문 앞      : x 87.2%, 발 83.6%  (728 버스 앞문이 오는 인도)
     우측통행이라 인도(화면 위)에 붙은 두 차선은 오른쪽→왼쪽, 노란 중앙선 쪽
     차선은 왼쪽→오른쪽으로 달린다. 그래서 728 버스는 화면 오른쪽에서
     들어와 정류장 차선을 따라 왼쪽으로 달리다 정류장에 서고, 문은 인도 쪽을 향한다
     (스프라이트를 뒤집어 왼쪽을 보게 한다). 승하차 뒤 다시 왼쪽으로 떠난다.
     같은 차선 차량은 앞차와 간격을 지켜 순서가 뒤집히거나 겹치지 않는다
     (버스가 정차하면 뒤차도 그 뒤에 선다).
   ========================================================================= */
(function () {
  "use strict";

  var layer = document.getElementById("ambientLayer");
  var mainScreen = document.getElementById("s-main");
  if (!layer || !mainScreen) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var ART_W = 1670;   /* 그림 원본 가로(1670×941) — 높이(px)를 % 너비로 바꿀 때 쓴다 */
  var SPRITE = "assets/ambient/";

  /* 3D 카툰 배경은 도로·인도가 오른쪽으로 내려가는 사선이다(연석이 그림 805px → 852px).
     그래서 모든 배우의 바닥 높이를 x에 따라 같은 기울기로 내려 준다 —
     가로 100%당 그림 높이 5.0%p. 배우의 기준 높이(base)는 화면 가운데(x=50%)에서의 값이다. */
  var LANE_SLOPE = 0.05;
  function yAt(x, base) { return base + (x - 50) * LANE_SLOPE; }

  /* 그림 속 높이(px)와 스프라이트 종횡비로 화면 너비 %를 계산한다. */
  function widthPct(heightPx, aspect) {
    return (100 * heightPx * aspect) / ART_W;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dirEase(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------------------------------------------------------------
     0. 버스정류장 — 기다리는 자리·버스 문 앞 자리
        부스는 오른쪽(80.5~91.3%), 바닥은 72.2%. 인도는 그 아래 74~76%다.
        728 버스는 인도에 붙은 정류장 차선(바퀴 81.5%)에 서고, 왼쪽을 보게
        뒤집으면 앞문이 전체 폭의 16%(왼쪽 끝에서)에 온다.
     --------------------------------------------------------------- */
  var STOP_WAIT = { x: 84.6, base: 83.4 };   /* 부스 벤치 앞 — 기다리는 자리 */
  var STOP_DOOR = { x: 87.2, base: 83.6 };   /* 버스 앞문 앞 — 타고 내리는 자리 */
  var STOP_H = 100;                          /* 그림 속 키(px) — 보도 앞줄과 같은 크기 */

  var BUS_STOP_X = 92.3;     /* 정차할 때 버스 중심 x(%) — 앞문이 87.2%에 온다 */
  var BUS_BRAKE = 10;        /* 정차 지점 앞 이만큼(%)에서부터 감속 */
  var BUS_DWELL = 2.2;       /* 정차 시간(초) */
  var LANE_LOOP = 130;       /* 차선 순환 길이(%) — 화면 밖에서 다시 들어온다 */
  var MIN_GAP = 17;          /* 같은 차선 앞차와 최소 중심 간격(%) — 버스·승용차 범퍼 사이 6%가 남는다 */

  /* 차선별 바퀴 높이(%) — 화면 가운데(x=50%) 기준. 그림에서 잰 연석(85.5% → 90.5%)과
     노란 중앙선 사이에 세 줄로 둔다. 3D 카툰 배경은 도로 띠가 얕아 세 차선이
     13px 안팎으로 촘촘하다 — 실제로도 먼 차선은 가까운 차선에 가려진다. */
  var LANE_STOP = 88.6;      /* 인도에 붙은 정류장 차선 */
  var LANE_FAR = 89.9;       /* 인도 쪽 안쪽 차선 */
  var LANE_NEAR = 91.2;      /* 노란 중앙선 건너 카메라 쪽 차선 */

  /* ---------------------------------------------------------------
     1. 차량 5종 — 오른쪽을 보고 달리는 측면 스프라이트
        인도 쪽 차선(오른쪽→왼쪽)은 .flip(scaleX(-1))으로 뒤집어 왼쪽을 보게 한다.
        DOM 순서 = 먼 차선부터 → 가까운 차선 차량이 앞 차선 차량을 덮는다.
     --------------------------------------------------------------- */
  var VEHICLES = [
    /* 정류장 차선(인도 쪽) — 오른쪽에서 왼쪽으로. 정차한 버스 뒤에 승용차가 줄을 선다. */
    { src: "bus.webp",       aspect: 3.793, h: 66, x: 94,  dir: -1, speed: 6.0, lane: LANE_STOP, kind: "bus", stop: true },
    { src: "car-white.webp", aspect: 2.721, h: 44, x: 30,  dir: -1, speed: 6.8, lane: LANE_STOP, kind: "car" },
    /* 인도 쪽 안쪽 차선 — 오른쪽에서 왼쪽으로 (조금 작고 높게: 원근) */
    { src: "taxi.webp",      aspect: 2.500, h: 48, x: 58,  dir: -1, speed: 7.2, lane: LANE_FAR },
    { src: "car-white.webp", aspect: 2.721, h: 48, x: 104, dir: -1, speed: 7.2, lane: LANE_FAR },
    /* 카메라 쪽 차선 — 왼쪽에서 오른쪽으로 */
    { src: "car-grey.webp",  aspect: 2.469, h: 58, x: -6,  dir: 1,  speed: 8.0, lane: LANE_NEAR, kind: "car" }
  ];

  /* ---------------------------------------------------------------
     1.5 거리 행인 16명 — 현민 님이 직접 만든 일반인 캐릭터
        normal-characters.js의 일반인 10명 + student-girls.js 3명 + promo-girls.js 3명을
        각자의 SD 원본(헤어·옷 색·소품 그대로)을 3/4 측면 걷는 자세로 다시 그려
        assets/ambient/ped-*.webp (높이 300px, 투명 배경)로 저장했다.
        aspect = 폭/높이 비율 — 그림 속 키를 맞출 때 쓴다.
        name/job/bio/tag/lines 는 프로필 카드와 말풍선 대사에 그대로 쓰인다.
     --------------------------------------------------------------- */
  var PED_CHARACTERS = [
    { sprite: "ped-normal-01.webp", aspect: 0.500, name: "세종대왕", job: "IT 스타트업 기획팀 대리", tag: "회사원",
      bio: "야근 중에도 새 프로젝트 이름을 직접 지어 주는 기획팀 대리. 보고서보다 발표가 빠르다.",
      lines: ["이 기능 이름부터 다시 짜 보죠", "회의는 30분 안에 끝냅시다", "보고서보다 발표가 빠르네요", "새 프로젝트 이름 떠올랐어요"] },
    { sprite: "ped-normal-02.webp", aspect: 0.553, name: "사카모토 료마", job: "영업팀 과장", tag: "회사원",
      bio: "계약서 한 장을 바꾸는 영업팀 과장. 회식 자리에서 회사 두 개를 합쳐 놓는다.",
      lines: ["계약서 한 장이면 됩니다", "회사 두 개 합치는 건 자신 있어요", "오늘 영업은 여기까지!", "회식 한 번이면 다 풀려요"] },
    { sprite: "ped-normal-03.webp", aspect: 0.557, name: "허난설헌", job: "문예창작과 대학생", tag: "대학생",
      bio: "과제와 카페 근무 사이에서 시를 쓰는 문예창작과 2학년. 아이스커피는 항상 두 잔이다.",
      lines: ["시 한 줄이 안 써지네", "아이스커피는 두 잔이 기본이죠", "과제는 밤에 해야 맛이 있죠", "이 문장, 어디에 쓸까"] },
    { sprite: "ped-normal-04.webp", aspect: 0.607, name: "윌버 라이트", job: "공대생 · 드론 동아리", tag: "학생",
      bio: "과제로 만든 드론이 진짜 하늘을 나는 공대 4학년. 동아리방에서 밤을 새운다.",
      lines: ["드론이 또 바람에 밀렸어", "동아리방에서 밤 새웠어요", "오늘은 진짜 하늘을 납니다", "이 프로펠러, 내가 만들었어요"] },
    { sprite: "ped-normal-05.webp", aspect: 0.483, name: "김홍도", job: "카페 바리스타", tag: "직원",
      bio: "옆집 카페 바리스타. 라떼아트가 그림처럼 나와서 손님이 마시기 전에 사진부터 찍는다.",
      lines: ["라떼아트 사진부터 찍으세요", "오늘 원두 컨디션 좋아요", "그림 그리듯 따라 드릴게요", "한 잔 더 뽑아 볼까"] },
    { sprite: "ped-normal-06.webp", aspect: 0.537, name: "미야모토 무사시", job: "치킨집 배달", tag: "직원",
      bio: "치킨집 배달 직원. 자전거로 30분 거리를 15분에 끊고 치킨은 흔들리지 않는다.",
      lines: ["30분 거리, 15분이면 충분해", "치킨은 흔들리지 않습니다", "자전거가 제 검입니다", "이번 주문도 최단 기록!"] },
    { sprite: "ped-normal-07.webp", aspect: 0.630, name: "신사임당", job: "웹툰 어시스턴트", tag: "특수직",
      bio: "숏폼 웹툰 어시스턴트. 잉어와 오이가 나오는 배경 컷은 전부 그녀 손끝에서 나온다.",
      lines: ["배경 컷은 제가 다 그렸어요", "잉어부터 오이까지 다 됩니다", "마감은 오늘 밤이에요", "이 장면, 붓으로 그리면 예뻐요"] },
    { sprite: "ped-normal-08.webp", aspect: 0.663, name: "오노노 코마치", job: "타로 상담사", tag: "특수직",
      bio: "백인일수 카드로 보는 타로 상담사. 오늘 뽑아 주는 카드는 늘 '기다림'이다.",
      lines: ["오늘 카드는 '기다림'이네요", "한 장 뽑아 보실래요?", "별이 움직이는 게 보여요", "급하게 가지 마세요"] },
    { sprite: "ped-normal-09.webp", aspect: 0.480, name: "링컨", job: "심야 대리운전 기사", tag: "특수직",
      bio: "키 193cm 심야 대리운전 기사. 접이식 자전거를 톱햇 옆에 나란히 세워 둔다.",
      lines: ["차 맡기세요, 집까지 모셔 드려요", "톱햇은 제 트레이드마크죠", "새벽엔 길이 다 비어요", "안전운전이 제일입니다"] },
    { sprite: "ped-normal-10.webp", aspect: 0.587, name: "마크 트웨인", job: "반려동물 미용사", tag: "특수직",
      bio: "고양이 전문 반려동물 미용사. 흰 정장에 털이 묻는 건 전혀 개의치 않는다.",
      lines: ["강아지 컷은 맡겨 주세요", "흰 정장에 털 묻어도 괜찮아요", "고양이는 원래 제 말을 안 듣죠", "오늘 미용 예약 있으세요?"] },
    { sprite: "ped-student-01.webp", aspect: 0.503, name: "고은채", job: "중학교 2학년", tag: "학생",
      bio: "하교 종이 울리면 제일 먼저 교문을 나서는 중2. 사물함에는 만화책이 교과서보다 많다.",
      lines: ["내일 시험인데 만화책부터…", "급식 뭐 나오지?", "하교하면 제일 먼저 나가요", "백팩에 만화책 넣었어요"] },
    { sprite: "ped-student-02.webp", aspect: 0.490, name: "류가온", job: "고등학교 2학년", tag: "학생",
      bio: "내신과 모의고사를 같이 챙기는 이과 지망 고2. 자습실에서 제일 늦게 나간다.",
      lines: ["형광펜 세 자루면 충분해요", "모의고사 또 봤어…", "자습실 마지막까지 있을게요", "이번엔 등급 올라갈 거예요"] },
    { sprite: "ped-student-03.webp", aspect: 0.463, name: "오세림", job: "사학과 3학년", tag: "대학생",
      bio: "고서 연구실과 도서관을 오가는 사학과 3학년. 책 세 권을 늘 들고 다닌다.",
      lines: ["조선시대 이야기 좀 해도 돼요?", "도서관 책 세 권이 기본이죠", "이 골목, 옛날엔 시장이었대요", "연필 하나만 더 있으면…"] },
    { sprite: "ped-promo-01.webp", aspect: 0.633, name: "다은", job: "플로리스트", tag: "플라워숍",
      bio: "골목 꽃집 '다은플라워'의 주인. 손님 얼굴보다 꽃을 먼저 보고 어울리는 꽃다발을 골라 준다.",
      lines: ["튤립이 오늘 제일 예뻐요", "꽃은 얼굴 보고 고르는 거죠", "다은플라워 놀러 오세요", "이 꽃다발, 향이 좋아요"] },
    { sprite: "ped-promo-02.webp", aspect: 0.427, name: "지안", job: "마케팅 팀장", tag: "커리어 우먼",
      bio: "대기업 마케팅팀 팀장. 아이스 아메리카노 한 잔으로 하루를 열고 회의실보다 매장 현장을 좋아한다.",
      lines: ["아이스 아메리카노로 하루 시작!", "매장 현장이 더 정확해요", "이 캠페인, 반응 좋아요", "회의는 현장에서 합시다"] },
    { sprite: "ped-promo-03.webp", aspect: 0.423, name: "유진", job: "변호사", tag: "커리어 우먼",
      bio: "상가·부동산 계약 전문 변호사. 말수는 적지만 계약서의 작은 글씨 하나도 그냥 넘기지 않는다.",
      lines: ["계약서 작은 글씨까지 봅니다", "상가 계약은 미리 상담하세요", "구두 약속보다 문서로 남기죠", "이 조항은 다시 봐야겠네요"] }
  ];

  var PED_BY_SPRITE = {};
  PED_CHARACTERS.forEach(function (c) { PED_BY_SPRITE[c.sprite] = c; });

  function pedOf(sprite) {
    if (!sprite) return null;
    var name = String(sprite).split("/").pop();
    return PED_BY_SPRITE[name] || null;
  }

  /* 시민 스프라이트 — 이름과 종횡비(그림 속 키를 맞출 때 쓴다) */
  var CITIZENS = PED_CHARACTERS.map(function (c) {
    return { sprite: c.sprite, aspect: c.aspect };
  });

  /* ---------------------------------------------------------------
     2. 보도블록 세 줄 — 뒷줄은 작고 느리게(먼 느낌), 앞줄은 크고 조금 빠르게.
        같은 줄 사람은 속도가 같아 서로 앞지르지 않고, 줄마다 걷는 방향이 달라
        마주 지나가는 두 줄과 같은 방향으로 흐르는 한 줄이 자연스럽게 섞인다.
     --------------------------------------------------------------- */
  var ROW_MOTION = {
    1: { dir: 1, speed: 1.05 },
    2: { dir: -1, speed: 1.34 },
    3: { dir: 1, speed: 1.62 }
  };

  /* 스프라이트마다 종횡비가 조금씩 달라도 '그림 속 키'는 같게 맞춘다.
     뒷줄 5명 · 가운데줄 6명 · 앞줄 5명 = 16명. 같은 줄끼리는 속도가 같아
     간격이 벌어지거나 좁혀지지 않으므로 초기 x만 고르게 두면 된다. */
  var PEOPLE = [
    /* 뒷줄(작고 느리게) — 5명 */
    { sprite: "ped-normal-03.webp",   x: 4,  row: 1 },
    { sprite: "ped-normal-09.webp",   x: 26, row: 1 },
    { sprite: "ped-student-01.webp",  x: 48, row: 1 },
    { sprite: "ped-promo-02.webp",    x: 70, row: 1 },
    { sprite: "ped-normal-06.webp",   x: 92, row: 1 },

    /* 가운데줄(마주 오는 줄) — 6명 */
    { sprite: "ped-normal-01.webp",   x: 8,  row: 2 },
    { sprite: "ped-normal-07.webp",   x: 26, row: 2 },
    { sprite: "ped-student-02.webp",  x: 44, row: 2 },
    { sprite: "ped-promo-01.webp",    x: 62, row: 2 },
    { sprite: "ped-normal-05.webp",   x: 80, row: 2 },
    { sprite: "ped-student-03.webp",  x: 98, row: 2 },

    /* 앞줄(크고 빠르게) — 5명 */
    { sprite: "ped-normal-02.webp",   x: 14, row: 3 },
    { sprite: "ped-normal-04.webp",   x: 34, row: 3 },
    { sprite: "ped-normal-08.webp",   x: 54, row: 3 },
    { sprite: "ped-promo-03.webp",    x: 74, row: 3 },
    { sprite: "ped-normal-10.webp",   x: 94, row: 3 }
  ];

  function aspectOf(sprite) {
    for (var i = 0; i < CITIZENS.length; i++) if (CITIZENS[i].sprite === sprite) return CITIZENS[i].aspect;
    return 0.58;
  }

  /* 줄마다 크기·발 높이를 달리해 원근을 준다. (높이는 그림 941px 기준 픽셀,
     base 는 화면 가운데(x=50%)에서의 발 높이 — 도로 사선만큼 같이 내려간다.) */
  var ROWS = {
    1: { h: 64, base: 79.8 },
    2: { h: 80, base: 82.8 },
    3: { h: 96, base: 85.8 }
  };

  /* ---------------------------------------------------------------
     1.7 하늘을 가로지르는 작은 비행기 + 날개 비행운
        상단 HUD 바(그림 높이 12.6%) 아래 ~ 멀리 보이는 스카이라인(17.5%) 위,
        가장 밝은 하늘 띠(14~15%)만 지나간다. 크기는 그림 폭의 2.15%
        (1670px 기준 36px)로 아담하게 두고, 날개·엔진 뒤로는 작은 구름
        덩어리들이 이어지며 옅어지는 비행운이 따라붙는다.
        레이어 전체와 같이 pointer-events:none 이라 버튼을 가로막지 않는다.
     --------------------------------------------------------------- */
  var PLANE_W = 2.15;                       /* 그림 폭 대비 비행기 길이(%) */
  var PLANE_Y = { min: 14.1, max: 15.3 };   /* 비행기 중심 높이(%) */
  var PLANE_BOB = 0.16;                     /* 천천히 오르내리는 폭(%) */
  var PLANE_FLIGHT = [42000, 54000];        /* 한 번 지나가는 시간(ms) — 천천히 미끄러지듯 */
  var PLANE_REST = [10000, 20000];          /* 지나간 뒤 쉬는 시간(ms) */
  var PLANE_FIRST = 2200;                   /* 첫 등장까지(ms) */

  /* 비행기 그림 — 게임 화풍에 맞춘 측면 여객기(흰 동체·붉은 꼬리날개·푸른 창문 띠).
     viewBox 104×40 이고 오른쪽을 본다. 반대 방향은 CSS로 뒤집는다.
     동체는 기수 쪽이 두껍고 꼬리로 갈수록 가늘어지며 살짝 들리고, 주 날개는
     뿌리에서 넓게 붙어 뒤로 쓸려 내려가 끝이 둥근 날렵한 여객기 실루엣이다. */
  var PLANE_SVG =
    '<svg class="sky-plane-art" viewBox="0 0 104 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="skyPlaneBody" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#ffffff"/>' +
          '<stop offset=".52" stop-color="#fdf8ee"/>' +
          '<stop offset="1" stop-color="#d9cfb9"/>' +
        '</linearGradient>' +
        '<linearGradient id="skyPlaneEngine" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#f7f2e6"/>' +
          '<stop offset="1" stop-color="#c6bca4"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* 반대편 주 날개 — 동체 위로 살짝 내다보이는 뒤쪽 날개 */
      '<path d="M60.8 14.5 L50.2 9.4 C49 8.8 47.8 9.6 48.2 10.8 L51 14.5 Z" fill="#e6ddc8" stroke="#42332c" stroke-width="1.3" stroke-linejoin="round"/>' +
      /* 수직 꼬리 날개 — 뒤로 쓸린 붉은 깃 */
      '<path d="M37 14 C34.4 10.4 30.2 5.4 27.6 2.6 C27 1.9 26.1 1.6 25.1 1.8 L20.6 2.9 C19.6 3.2 19.3 4.4 20.2 5.2 C22.6 7.5 24.6 10.9 25.7 13.8 Z" fill="#c8323a" stroke="#42332c" stroke-width="1.5" stroke-linejoin="round"/>' +
      /* 동체 — 뾰족한 기수, 뒤로 가늘어지며 살짝 들린 꼬리 */
      '<path d="M101.2 19.5 C99.5 16.9 93.1 14 83.7 13.8 L36 13.9 C25.8 13.9 15.9 15.5 9.4 17.8 C16.1 21.7 24.8 23.2 36 23.3 L82.1 23.4 C91.2 23.4 99.5 22.7 101.2 19.5 Z" fill="url(#skyPlaneBody)" stroke="#42332c" stroke-width="1.6" stroke-linejoin="round"/>' +
      /* 수평 꼬리날개와 객실 창, 조종석 창 */
      '<path d="M28 20 L12 22.8 L8.8 25.3 L26.5 23.8 L34.3 21.2 Z" fill="#efe9db" stroke="#42332c" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M34 17.7 H82" stroke="#254263" stroke-width="2.5" stroke-dasharray="2.3 2.5" stroke-linecap="round"/>' +
      '<path d="M31.6 16.8 H82.6" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M86.6 15.3 C90 15.5 93.6 16.6 95.7 18 L87.1 18.4 Z" fill="#2c4c78" stroke="#33281f" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M27.6 21.6 H88" stroke="#c8323a" stroke-width="1.1" stroke-linecap="round" opacity=".95"/>' +
      /* 엔진 — 날개 뒤에 그려 날개 아래로만 불룩하게 내려온 나셀 */
      '<path d="M71 25.2 C73.6 25.4 75 27 75 29.2 C75 31.4 73.4 32.8 70.8 32.8 L62.6 32.8 C60.9 32.8 59.9 31.7 59.9 30 L59.9 27.4 C59.9 25.9 60.8 25.3 62.2 25.2 Z" fill="url(#skyPlaneEngine)" stroke="#3a2c23" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M73.4 25.8 C74 26.6 74.3 27.8 74.3 29.2 C74.3 30.6 74 31.7 73.4 32.5" stroke="#2c4c78" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      /* 주 날개 — 동체 아래에서 넓게 시작해 뒤로 쓸려 내려가는 둥근 날개 끝 */
      '<path d="M56.8 22.7 L40.2 31.2 C39.1 31.8 39.2 32.9 39.5 33 C39.9 34.2 40.8 34.1 41.3 34 L74.2 26.4 C75.4 26.1 75.2 25 75 24.9 L74.6 23.9 C74.2 22.7 73.3 22.9 72.9 23.1 Z" fill="#ece3cf" stroke="#42332c" stroke-width="1.4" stroke-linejoin="round"/>' +
    '</svg>';

  /* 비행운 — 날개·엔진 뒤쪽(왼쪽)으로 이어지며 옅어지는 가는 구름 꼬리 (SVG 한 장).
     납작한 타원(가로 반지름 12~17 · 간격 12단위)을 넉넉히 겹쳐 끊김 없이 이어지는
     가는 줄기를 만들고, 세로 반지름을 2.5~5.8단위로 눌러 동체 높이(약 10단위)보다
     훨씬 얇게 뽑는다. 날개 끝에 붙는 시작점은 가장 가늘고(지름 5단위 남짓),
     뒤로 갈수록 조금씩만 퍼지며, 비행기에서 멀어질수록 투명해지는 그라데이션으로 옅어진다.
     좌표는 비행기 그림과 같은 단위(104×40)이고, 폭 420단위(비행기의 4배)만큼
     뒤로 뻗는다. [중심 x, 중심 y, 가로 반지름, 세로 반지름] */
  var TRAIL_VB = 420;
  var TRAIL_BLOBS = [
    [-4, 27.7, 13.5, 2.5], [-15, 28.2, 13, 3], [-27.7, 28.4, 12.1, 2.5],
    [-41.1, 28.5, 12.3, 2.6], [-53.7, 28.2, 13.5, 3.3], [-64.6, 27.8, 14, 3],
    [-73.8, 27.3, 13.3, 2.7], [-82.4, 27, 12.4, 3.4], [-91.9, 26.9, 12.9, 3.4],
    [-103.2, 27.1, 14.1, 2.9], [-116.1, 27.5, 14.4, 3.5], [-129.4, 27.9, 13.5, 3.9],
    [-141.8, 28.3, 12.9, 3.3], [-152.4, 28.5, 13.6, 3.5], [-161.4, 28.4, 14.7, 4.1],
    [-170.1, 28, 14.8, 3.7], [-179.8, 27.6, 13.8, 3.5], [-191.4, 27.1, 13.3, 4.3],
    [-204.4, 26.9, 14.2, 4.2], [-217.7, 27, 15.3, 3.8], [-229.9, 27.3, 15.1, 4.4],
    [-240.2, 27.7, 14.1, 4.7], [-249.1, 28.2, 13.9, 4.1], [-257.8, 28.5, 14.8, 4.4],
    [-267.8, 28.5, 15.7, 5], [-279.6, 28.2, 15.4, 4.5], [-292.8, 27.8, 14.4, 4.5],
    [-306, 27.3, 14.4, 5.2], [-317.9, 27, 15.5, 5], [-328, 26.9, 16.3, 4.6],
    [-336.7, 27.1, 15.7, 5.3], [-345.5, 27.5, 14.8, 5.4], [-355.8, 28, 15, 4.9],
    [-367.8, 28.4, 16.1, 5.3], [-381.1, 28.5, 16.7, 5.8], [-394.2, 28.4, 16, 5.3]
  ];

  function trailSVG() {
    var blobs = "";
    for (var i = 0; i < TRAIL_BLOBS.length; i++) {
      var b = TRAIL_BLOBS[i];
      blobs += '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + b[2] + '" ry="' + b[3] + '"/>';
    }
    return '<svg class="sky-plane-trail" viewBox="-' + TRAIL_VB + ' 0 ' + TRAIL_VB + ' 40"' +
        ' preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="skyTrailFade" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="-392" y2="0">' +
          '<stop offset="0" stop-color="#ffffff" stop-opacity=".98"/>' +
          '<stop offset=".25" stop-color="#ffffff" stop-opacity=".8"/>' +
          '<stop offset=".55" stop-color="#ffffff" stop-opacity=".48"/>' +
          '<stop offset=".8" stop-color="#ffffff" stop-opacity=".2"/>' +
          '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="skyTrailShade" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="-392" y2="0">' +
          '<stop offset="0" stop-color="#a8c8e2" stop-opacity=".55"/>' +
          '<stop offset=".4" stop-color="#a8c8e2" stop-opacity=".34"/>' +
          '<stop offset=".8" stop-color="#a8c8e2" stop-opacity=".12"/>' +
          '<stop offset="1" stop-color="#a8c8e2" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<filter id="skyTrailSoft" x="-30%" y="-200%" width="160%" height="500%">' +
          '<feGaussianBlur stdDeviation="1.2"/>' +
        '</filter>' +
      '</defs>' +
      /* 아래쪽 옅은 푸른 그림자 — 흰 구름이 하늘·다른 구름과 구분되게 한다 */
      '<g filter="url(#skyTrailSoft)" fill="url(#skyTrailShade)" transform="translate(0 2.2)">' + blobs + '</g>' +
      '<g filter="url(#skyTrailSoft)" fill="url(#skyTrailFade)">' + blobs + '</g>' +
    '</svg>';
  }

  var PLANE_CSS =
    '.sky-plane{position:absolute;left:-9%;top:14.7%;width:' + PLANE_W + '%;' +
      'margin:0;padding:0;pointer-events:none;z-index:1;opacity:0;' +
      'transform:translate(-50%,-50%);transition:opacity .7s ease;will-change:left,top;}' +
    '.sky-plane.show{opacity:1;}' +
    '.sky-plane.flip{transform:translate(-50%,-50%) scaleX(-1);}' +
    '.sky-plane-art{display:block;width:100%;height:auto;overflow:visible;' +
      'filter:drop-shadow(0 1px 1px rgba(18,38,66,.22));}' +
    /* 비행운 — 비행기 왼쪽으로 4배 길이만큼 뻗는 구름 꼬리 */
    '.sky-plane-trail{position:absolute;top:0;height:100%;width:' + (TRAIL_VB / 104 * 100) + '%;' +
      'left:' + (-TRAIL_VB / 104 * 100) + '%;overflow:visible;pointer-events:none;}' +
    '@media (prefers-reduced-motion: reduce){' +
      '.sky-plane,.sky-plane-art{transition:none;}' +
    '}';

  var planeEl = null;
  var plane = {
    phase: "wait", nextAt: 0, t0: 0, dur: 30000, dir: 1,
    from: -9, to: 109, baseY: 14.7, y: 14.7, x: -9, shown: false
  };

  function makePlane() {
    var css = document.getElementById("skyPlaneStyle");
    if (!css) {
      css = document.createElement("style");
      css.id = "skyPlaneStyle";
      css.textContent = PLANE_CSS;
      document.head.appendChild(css);
    }
    planeEl = document.createElement("div");
    planeEl.className = "sky-plane";
    planeEl.setAttribute("data-amb", "sky-plane");
    planeEl.setAttribute("aria-hidden", "true");
    planeEl.innerHTML = trailSVG() + PLANE_SVG;
    layer.appendChild(planeEl);
    placePlane(plane.x, plane.y);
  }

  /* 비행기 중심을 그림 좌표(%)로 둔다. y 는 지금 그려진 높이,
     baseY 는 그 비행이 지나는 기준 고도다(오르내림을 여기에 더한다). */
  function placePlane(x, y) {
    plane.x = x;
    plane.y = y;
    planeEl.style.left = x + "%";
    planeEl.style.top = y + "%";
  }

  function showPlane(on) {
    if (plane.shown === on) return;
    plane.shown = on;
    planeEl.classList.toggle("show", on);
  }

  /* 한 번의 비행 — 좌→우, 우→좌를 번갈아 가로지른다. */
  function startFlight(now) {
    plane.dir = -plane.dir;
    plane.from = plane.dir > 0 ? -9 : 109;
    plane.to = plane.dir > 0 ? 109 : -9;
    plane.dur = rand(PLANE_FLIGHT[0], PLANE_FLIGHT[1]);
    plane.t0 = now;
    plane.baseY = rand(PLANE_Y.min, PLANE_Y.max);
    if (planeEl.classList.contains("flip") !== (plane.dir < 0)) {
      planeEl.classList.toggle("flip", plane.dir < 0);
    }
    placePlane(plane.from, plane.baseY);
    showPlane(true);
    plane.phase = "fly";
  }

  function tickPlane(now) {
    if (!planeEl) return;
    if (reduceMotion.matches) {
      /* 움직임을 줄이는 설정 — 하늘에 한 대만 조용히 떠 있게 둔다 */
      if (plane.phase !== "still") {
        plane.phase = "still";
        showPlane(true);
        placePlane(61, 14.7);
      }
      return;
    }
    if (plane.phase === "still") {          /* 설정이 풀리면 다시 날기 시작한다 */
      plane.phase = "wait";
      plane.nextAt = now + 700;
    }
    if (plane.phase === "wait") {
      if (now >= plane.nextAt) startFlight(now);
      return;
    }
    var p = (now - plane.t0) / plane.dur;
    if (p >= 1) {                            /* 화면 밖으로 지나갔다 */
      showPlane(false);
      plane.phase = "wait";
      plane.nextAt = now + rand(PLANE_REST[0], PLANE_REST[1]);
      return;
    }
    placePlane(lerp(plane.from, plane.to, p),
      plane.baseY + Math.sin(p * Math.PI * 2 * 1.4) * PLANE_BOB);
  }

  /* ---------------------------------------------------------------
     1.8 하늘에 아주 천천히 흘러가는 구름
        상단 HUD 바(그림 높이 12.6%) 바로 아래 ~ 스카이라인(17.5%) 사이의
        하늘 띠만 지난다. 그 위로 올라가면 그림에 그려진 HUD·금액을 가리므로
        구름은 12.7~17.4% 안에 둔다. 위·아래 두 줄로 나눠 줄마다 2개씩,
        같은 줄의 두 구름은 같은 속도로 일정한 간격을 유지해 서로 겹치지 않고,
        줄마다 높이·크기·속도를 달리해 자연스럽게 순환한다.
        z-index 0 · pointer-events:none 이라 HUD·건물·간판은 늘 구름 위에 있다.
     --------------------------------------------------------------- */
  var CLOUD_SVG = [
    '<svg viewBox="0 0 240 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M42 84 C24 84 12 74 14 61 C16 48 28 40 42 42 C44 28 58 17 76 19 C86 8 104 6 118 14 C128 4 148 4 160 14 C174 8 192 13 201 25 C216 23 232 34 233 50 C243 53 244 70 233 78 C227 84 216 86 205 84 Z" fill="#ffffff"/>' +
      '<path d="M42 84 C24 84 12 74 14 61 C16 48 28 40 42 42 C44 28 58 17 76 19 C86 8 104 6 118 14 C128 4 148 4 160 14 C174 8 192 13 201 25 C216 23 232 34 233 50 C243 53 244 70 233 78 C227 84 216 86 205 84 Z" fill="none" stroke="#cfe6f4" stroke-width="2.6"/>' +
    '</svg>',
    '<svg viewBox="0 0 200 78" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M34 71 C18 71 8 62 10 51 C12 39 23 33 35 35 C37 23 50 13 65 15 C74 5 90 3 102 10 C111 2 129 2 139 10 C151 5 167 10 175 21 C188 19 201 29 202 43 C211 46 212 60 202 67 C197 72 187 74 177 71 Z" fill="#ffffff"/>' +
      '<path d="M34 71 C18 71 8 62 10 51 C12 39 23 33 35 35 C37 23 50 13 65 15 C74 5 90 3 102 10 C111 2 129 2 139 10 C151 5 167 10 175 21 C188 19 201 29 202 43 C211 46 212 60 202 67 C197 72 187 74 177 71 Z" fill="none" stroke="#cfe6f4" stroke-width="2.6"/>' +
    '</svg>',
    '<svg viewBox="0 0 170 66" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M29 60 C15 60 6 52 8 42 C10 32 19 27 30 29 C32 18 43 10 56 12 C64 3 78 1 89 7 C97 0 112 0 121 7 C132 3 146 7 153 17 C164 15 175 24 176 36 C184 39 185 51 176 57 C172 61 163 63 154 60 Z" fill="#ffffff"/>' +
      '<path d="M29 60 C15 60 6 52 8 42 C10 32 19 27 30 29 C32 18 43 10 56 12 C64 3 78 1 89 7 C97 0 112 0 121 7 C132 3 146 7 153 17 C164 15 175 24 176 36 C184 39 185 51 176 57 C172 61 163 63 154 60 Z" fill="none" stroke="#cfe6f4" stroke-width="2.6"/>' +
    '</svg>'
  ];
  var CLOUD_ASPECT = [240 / 92, 200 / 78, 170 / 66];   /* 그림별 가로/세로 비율 */
  var ART_RATIO = ART_W / 941;   /* 그림 가로/세로 비율 — 높이 %를 폭 %로 바꿀 때 */

  var CLOUD_CSS =
    '.sky-cloud{position:absolute;left:-14%;margin:0;padding:0;pointer-events:none;z-index:0;' +
      'transform:translate(-50%,-50%);will-change:left;}' +
    '.sky-cloud svg{display:block;width:100%;height:auto;overflow:visible;' +
      'filter:drop-shadow(0 1px 2px rgba(72,124,168,.16));}';
  /* { 그림, 높이(%·그림 높이 기준), 중심 높이(%), 횡단 시간(초), 출발 위치(0~1) }
     같은 줄(speed)의 두 구름은 출발 위치만 다르므로 간격이 영원히 유지된다. */
  var CLOUDS = [
    { v: 0, h: 3.0, y: 14.1, dur: 152, at: 0.66 },
    { v: 1, h: 2.6, y: 14.4, dur: 152, at: 0.16 },
    { v: 2, h: 2.5, y: 16.3, dur: 114, at: 0.42 },
    { v: 0, h: 2.2, y: 16.3, dur: 114, at: 0.92 }
  ];
  var cloudActors = [];

  function makeClouds() {
    var css = document.getElementById("skyCloudStyle");
    if (!css) {
      css = document.createElement("style");
      css.id = "skyCloudStyle";
      css.textContent = CLOUD_CSS;
      document.head.appendChild(css);
    }
    for (var i = 0; i < CLOUDS.length; i++) {
      var c = CLOUDS[i];
      var w = (c.h * CLOUD_ASPECT[c.v]) / ART_RATIO;   /* 폭 % = 높이 % × 종횡비 ÷ 그림 비율 */
      var el = document.createElement("div");
      el.className = "sky-cloud";
      el.setAttribute("data-amb", "sky-cloud-" + i);
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = CLOUD_SVG[c.v];
      el.style.width = w.toFixed(2) + "%";
      el.style.top = c.y + "%";
      el.style.opacity = (0.8 + (i % 2) * 0.12).toFixed(2);
      layer.insertBefore(el, planeEl);      /* 구름은 비행기보다 뒤에 그린다 */
      var actor = {
        el: el, w: w, y: c.y, dur: c.dur,
        speed: (100 + w) / c.dur,            /* 초당 이동 폭(%) */
        x: -w + c.at * (100 + w)
      };
      el.style.left = actor.x.toFixed(2) + "%";
      cloudActors.push(actor);
    }
  }

  function tickClouds(dt) {
    for (var i = 0; i < cloudActors.length; i++) {
      var c = cloudActors[i];
      c.x += c.speed * dt;
      if (c.x > 100) c.x -= (100 + c.w);    /* 오른쪽으로 다 지나가면 왼쪽에서 다시 들어온다 */
      c.el.style.left = c.x.toFixed(2) + "%";
    }
  }

  var actors = [];
  var vehicles = [];
  var busActor = null;

  function place(el, x, widthP, basePct) {
    el.style.left = x + "%";
    el.style.width = widthP + "%";
    el.style.bottom = (100 - yAt(x, basePct)) + "%";
  }

  VEHICLES.forEach(function (v, i) {
    var w = widthPct(v.h, v.aspect);
    var el = document.createElement("div");
    el.className = "amb " + (v.kind || "car") + (v.dir < 0 ? " flip" : "");
    el.setAttribute("data-amb", "vehicle-" + i);
    el.innerHTML = '<div class="car-art"><img src="' + SPRITE + v.src +
      '" alt="" draggable="false" decoding="async"></div>';
    /* 서스펜션 진동 — 차마다 박자를 어긋나게 */
    var img = el.querySelector("img");
    img.style.animationDuration = (0.55 + (i % 3) * 0.09).toFixed(2) + "s";
    img.style.animationDelay = (-(i * 0.17)).toFixed(2) + "s";
    layer.appendChild(el);
    place(el, v.x, w, v.lane);
    var actor = {
      el: el, x: v.x, dir: v.dir, speed: v.speed, v: v.speed,
      cruise: v.speed, half: w / 2, kind: "vehicle", bus: !!v.stop,
      lane: v.lane, floor: v.lane, state: "run", dwellT: 0
    };
    actors.push(actor);
    vehicles.push(actor);
    if (v.stop) busActor = actor;
  });

  /* 차선 묶음 — 같은 차선 차량끼리만 간격을 맞춘다. */
  var laneGroups = [];
  vehicles.forEach(function (a) {
    var g = null;
    for (var i = 0; i < laneGroups.length; i++) if (laneGroups[i].lane === a.lane) g = laneGroups[i];
    if (!g) {
      g = { lane: a.lane, dir: a.dir, members: [] };
      laneGroups.push(g);
    }
    g.members.push(a);
  });

  var bubblePeds = [];

  PEOPLE.forEach(function (p, i) {
    var row = ROWS[p.row];
    var motion = ROW_MOTION[p.row];
    var w = widthPct(row.h, aspectOf(p.sprite));
    var el = document.createElement("div");
    el.className = "amb ped" + (motion.dir < 0 ? " flip" : "");
    el.setAttribute("data-amb", "ped-" + i);
    el.setAttribute("data-row", String(p.row));
    el.innerHTML = '<div class="ped-art"><div class="ped-inner">' +
      '<img src="' + SPRITE + p.sprite + '" alt="" draggable="false" decoding="async"></div></div>' +
      '<div class="bubble" role="presentation"></div>';
    /* 걸음 박자·통통 튀는 리듬을 사람마다 조금씩 어긋나게 */
    var dur = 0.74 + (i % 4) * 0.07;
    var inner = el.querySelector(".ped-inner");
    inner.style.animationDuration = dur + "s";
    inner.style.animationDelay = (-(i * 0.13)).toFixed(2) + "s";
    layer.appendChild(el);
    place(el, p.x, w, row.base);
    var actor = {
      el: el, x: p.x, dir: motion.dir, speed: motion.speed, v: motion.speed,
      half: w / 2, kind: "ped", floor: row.base,
      ped: pedOf(p.sprite),                   /* 말풍선·프로필 카드가 쓰는 원본 캐릭터 */
      lines: pedOf(p.sprite) ? pedOf(p.sprite).lines : null
    };
    actors.push(actor);
    bubblePeds.push(actor);
  });

  /* ---------------------------------------------------------------
     3. 버스정류장에서 기다리는 시민 — 한 명이 서서 몸을 살짝 흔들고,
        728 버스가 서면 그 사람이 타서 사라지고 다른 사람이 내려 기다린다.
     --------------------------------------------------------------- */
  var stopPed = null;
  var stopHistory = [];        /* 최근에 서 있던 시민 번호 — 바로 다시 서지 않게 */
  var busStopT = -1;          /* 정차 시작 후 경과(초). -1 = 정차 아님 */

  function setStopPos(x, base) {
    stopPed.el.style.left = x + "%";
    stopPed.el.style.bottom = (100 - yAt(x, base)) + "%";
  }

  function setStopLook(moving, faceLeft, opacity) {
    var el = stopPed.el;
    if (el.classList.contains("moving") !== !!moving) el.classList.toggle("moving", !!moving);
    if (el.classList.contains("flip") !== !!faceLeft) el.classList.toggle("flip", !!faceLeft);
    var o = opacity.toFixed(3);
    if (el.style.opacity !== o) el.style.opacity = o;
  }

  function pickStopCitizen(notIndex) {
    var i, guard = 0;
    do {
      i = Math.floor(Math.random() * CITIZENS.length);
      guard++;
    } while (guard < 20 && (i === notIndex || stopHistory.indexOf(i) >= 0));
    return i;
  }

  function applyStopSprite() {
    var c = CITIZENS[stopPed.index];
    stopPed.img.setAttribute("src", SPRITE + c.sprite);
    stopPed.el.style.width = widthPct(STOP_H, c.aspect) + "%";
    stopPed.ped = pedOf(c.sprite);
    /* 최근 두 명은 다시 서지 않게 기억한다 */
    stopHistory.push(stopPed.index);
    if (stopHistory.length > 2) stopHistory.shift();
  }

  function resetStopPed() {
    stopPed.el.classList.remove("moving");
    stopPed.el.classList.remove("flip");      /* 버스가 오는 오른쪽을 바라본다 */
    stopPed.el.style.opacity = "1";
    setStopPos(STOP_WAIT.x, STOP_WAIT.base);
    stopPed.swapped = false;
  }

  function makeStopPed() {
    var idx = pickStopCitizen(-1);
    var el = document.createElement("div");
    el.className = "amb ped stop";
    el.setAttribute("data-amb", "busstop");
    el.innerHTML = '<div class="ped-art"><div class="ped-inner">' +
      '<img src="' + SPRITE + CITIZENS[idx].sprite + '" alt="" draggable="false" decoding="async"></div></div>' +
      '<div class="bubble" role="presentation"></div>';
    layer.appendChild(el);
    stopPed = {
      el: el,
      img: el.querySelector("img"),
      bubble: el.querySelector(".bubble"),
      inner: el.querySelector(".ped-inner"),
      index: idx,
      ped: pedOf(CITIZENS[idx].sprite),
      swapped: false
    };
    stopPed.inner.style.animationDelay = (-rand(0, 4.6)).toFixed(2) + "s";
    stopPed.img.style.animationDelay = (-rand(0, 2.4)).toFixed(2) + "s";
    el.style.width = widthPct(STOP_H, CITIZENS[idx].aspect) + "%";
    resetStopPed();
  }

  /* 정차 중 승하차 연출 — 버스가 서 있는 2.2초 동안 한 번만 흐른다.
     버스는 오른쪽에서 와서 정류장 차선에 서므로, 기다리던 사람은 오른쪽(버스 앞문
     쪽)으로 걸어가 타고, 문에서 내린 사람은 왼쪽 대기 자리로 걸어온다. */
  function applyStopSeq(e) {
    if (e < 0.5) {
      /* ① 기다리던 사람이 오른쪽 버스 앞문 쪽으로 걸어가 탑승 */
      var t = dirEase(e / 0.5);
      setStopPos(lerp(STOP_WAIT.x, STOP_DOOR.x, t), lerp(STOP_WAIT.base, STOP_DOOR.base, t));
      setStopLook(true, false, 1);
    } else if (e < 0.8) {
      /* ② 문 앞에서 사라진다 */
      setStopPos(STOP_DOOR.x, STOP_DOOR.base);
      setStopLook(false, false, 1 - (e - 0.5) / 0.3);
    } else if (e < 0.98) {
      /* ③ 사라진 사이 다른 시민으로 바뀐다 */
      if (!stopPed.swapped) {
        stopPed.swapped = true;
        stopPed.index = pickStopCitizen(stopPed.index);
        applyStopSprite();
        if (stopBubble.on) { stopPed.bubble.classList.remove("show"); stopBubble.on = false; }
      }
      setStopPos(STOP_DOOR.x, STOP_DOOR.base);
      setStopLook(false, true, 0);          /* 문 앞에서 대기 자리(왼쪽)를 본다 */
    } else if (e < 1.16) {
      /* ④ 버스 문에서 내려 인도로 나온다 */
      setStopPos(STOP_DOOR.x, STOP_DOOR.base);
      setStopLook(false, true, (e - 0.98) / 0.18);
    } else {
      /* ⑤ 문 앞에서 왼쪽 대기 자리로 걸어가 다음 버스를 기다린다 */
      var k = dirEase((e - 1.16) / (BUS_DWELL - 1.16));
      setStopPos(lerp(STOP_DOOR.x, STOP_WAIT.x, k), lerp(STOP_DOOR.base, STOP_WAIT.base, k));
      setStopLook(true, true, 1);
    }
  }

  /* ---------------------------------------------------------------
     4. 말풍선 대사 — 실제로 열려 있는 매장(층·부지) 업종을 반영한다
     --------------------------------------------------------------- */
  var SHOP_LINES = {
    "편의점": function (floor) { return floor + "층 편의점 할인한대!"; },
    "카페": function (floor) { return floor + "층 카페 커피 진짜 맛있어!"; },
    "사무실": function (floor) { return floor + "층 사무실 사람 많네~"; },
    "배달 전문점": function () { return "배달 전문점 새 메뉴 나왔대!"; },
    "뷰티·헬스 스토어": function () { return "헬스 스토어 등록 이벤트 한대"; },
    "약국": function () { return "약국 있어서 참 든든해"; }
  };

  function openShopLines() {
    var lines = [];
    try {
      var save = JSON.parse(localStorage.getItem("sgb_beta_profile") || "null");
      var b = save && save.business;
      if (!b) return lines;
      (b.floors || []).forEach(function (floor, i) {
        if (!floor || !floor.shop) return;
        var make = SHOP_LINES[floor.shop];
        lines.push(make ? make(i + 1) : (i + 1) + "층 " + floor.shop + " 좋더라");
      });
      (b.lots || []).forEach(function (lot, i) {
        if (!lot || !lot.shop) return;
        lines.push((i === 0 ? "왼쪽" : "오른쪽") + " " + lot.shop + "도 장사 잘 되네~");
      });
    } catch (e) { /* 저장본이 없으면 기본 대사만 쓴다 */ }
    return lines;
  }

  var BASIC_LINES = [
    "오늘 편의점 할인한대!",
    "저 카페 커피 진짜 맛있어!",
    "여기 건물 점점 좋아지네~",
    "이번 주 이벤트 기대된다!",
    "1층 신메뉴 맛있더라",
    "점장님 친절해서 또 왔어요!",
    "날씨 좋다~ 산책하기 딱이야",
    "이 근처에 새로 생긴 데 있대",
    "버스 왜 이렇게 안 와…",
    "주말에 여기서 만나자!"
  ];

  /* 정류장에서만 하는 대사 */
  var STOP_LINES = [
    "728번 버스 언제 오지?",
    "아직 728번 안 왔지?",
    "오늘 날씨 좋다~",
    "여기 매장 구경하고 가야지",
    "자리 있었으면 좋겠다",
    "이번엔 앉아서 갈 수 있겠지",
    "버스 왜 이렇게 안 와…",
    "728번 타면 금방 가지"
  ];

  var lastLine = "";

  /* 정류장 말풍선 자리 — 이 오른쪽에서 지나가는 시민의 말풍선이 겹치지 않게 비켜 둔다 */
  var STOP_ZONE_X = 62;

  function pickLine(actor) {
    /* 그 사람의 대사가 있으면 80%는 그 캐릭터 말투로, 가끔은 공용 대사로 */
    var own = actor && actor.lines && actor.lines.length ? actor.lines : null;
    var pool = (own && Math.random() < 0.8) ? own.slice() : BASIC_LINES.concat(openShopLines());
    var line = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && line === lastLine) {
      line = pool[(pool.indexOf(line) + 1) % pool.length];
    }
    lastLine = line;
    return line;
  }

  function pickStopLine() {
    /* 기다리는 사람도 자기 캐릭터 대사를 60% 확률로 한다 */
    var own = stopPed && stopPed.ped && stopPed.ped.lines ? stopPed.ped.lines : null;
    if (own && own.length && Math.random() < 0.6) {
      var mine = own[Math.floor(Math.random() * own.length)];
      if (own.length > 1 && mine === lastLine) mine = own[(own.indexOf(mine) + 1) % own.length];
      lastLine = mine;
      return mine;
    }
    /* 버스가 정류장에 있고 막 떠난 직후에는 '안 와' 투정을 고르지 않는다 */
    var near = busActor && busActor.x > 70 && busActor.x < 106;
    var pool = STOP_LINES.filter(function (l) {
      return !(near && (l.indexOf("안 와") >= 0 || l.indexOf("안 왔") >= 0));
    });
    if (!pool.length) pool = STOP_LINES;
    var line = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && line === lastLine) {
      line = pool[(pool.indexOf(line) + 1) % pool.length];
    }
    lastLine = line;
    return line;
  }

  /* ---------------------------------------------------------------
     5. 움직임
     --------------------------------------------------------------- */
  function isRunning() {
    return mainScreen.classList.contains("is-active") && !document.hidden;
  }

  var bubble = null;              // { actor, until }
  var nextBubbleAt = 0;
  var stopBubble = { on: false, until: 0 };
  var nextStopBubbleAt = 0;
  var lastT = 0;
  var started = false;

  /* 728 버스 — 오른쪽에서 달려와 정류장 앞에서 감속해 서고, 승하차 뒤 다시 왼쪽으로 간다. */
  function driveBus(dt) {
    var b = busActor;
    if (!b) return;
    var d = (BUS_STOP_X - b.x) * b.dir;   /* 정차 지점까지 남은 거리 — 진행 방향이 + */
    if (b.state === "run") {
      b.v = Math.min(b.cruise, b.v + 6 * dt);
      /* 정차 지점을 이미 지났으면(d<0) 다시 감속하지 않는다 */
      if (d > 0.4 && d <= BUS_BRAKE) b.state = "brake";
    } else if (b.state === "brake") {
      b.v = b.cruise * Math.sqrt(clamp(d / BUS_BRAKE, 0, 1));
      if (d <= 0.4) {
        b.x = BUS_STOP_X;
        b.v = 0;
        b.state = "dwell";
        busStopT = 0;
      }
    } else if (b.state === "dwell") {
      b.v = 0;
      if (busStopT >= BUS_DWELL) b.state = "go";
    } else {  /* go */
      b.v = Math.min(b.cruise, b.v + 5 * dt);
      if (d < -BUS_BRAKE) b.state = "run";
    }
  }

  /* 같은 차선 앞차와 간격 유지 — 정차한 버스 뒤차도 그 뒤에 선다.
     차선의 진행 방향으로 가장 가까운 앞차까지의 거리를 순환 길이(LANE_LOOP)로 잰다. */
  function holdGap(dt) {
    laneGroups.forEach(function (g) {
      if (g.members.length < 2) return;
      g.members.forEach(function (a) {
        if (a.bus) return;               /* 버스 속도는 정차 상태 머신이 정한다 */
        var ahead = Infinity;
        g.members.forEach(function (b) {
          if (b === a) return;
          var gap = ((b.x - a.x) * g.dir % LANE_LOOP + LANE_LOOP) % LANE_LOOP;
          if (gap < ahead) ahead = gap;
        });
        if (ahead === Infinity) return;
        var want = clamp((ahead - MIN_GAP) / 1.4, 0, a.cruise);
        if (want < a.v) a.v = Math.max(want, a.v - 16 * dt);
        else a.v = Math.min(want, a.v + 6 * dt);
      });
    });
  }

  /* 정류장 시민 — 버스가 서 있는 동안 승하차 연출을 진행한다. */
  function tickStop(dt) {
    if (!stopPed) return;
    if (reduceMotion.matches) return;          /* 움직임 없이 서 있는 모습만 유지 */
    if (busActor && busActor.state === "dwell") {
      busStopT += dt;
      applyStopSeq(busStopT);
      return;
    }
    if (busStopT >= 0) {
      busStopT = -1;
      resetStopPed();
    }
  }

  function step(dt) {
    driveBus(dt);
    holdGap(dt);
    actors.forEach(function (a) {
      a.x += a.dir * a.v * dt;
      /* 화면 밖으로 나가면 순환 길이(LANE_LOOP)만큼 되돌려 반대쪽에서 들어온다 */
      if (a.dir > 0 && a.x - a.half > 106) a.x -= LANE_LOOP;
      else if (a.dir < 0 && a.x + a.half < -6) a.x += LANE_LOOP;
      a.el.style.left = a.x + "%";
      /* 도로·인도가 오른쪽으로 내려가는 사선 — x를 따라 바닥 높이도 같이 움직인다 */
      a.el.style.bottom = (100 - yAt(a.x, a.floor)) + "%";
    });
    tickStop(dt);
  }

  function tickBubbles(now) {
    if (bubble) {
      if (now >= bubble.until) {
        bubble.actor.el.querySelector(".bubble").classList.remove("show");
        bubble = null;
        nextBubbleAt = now + 1300 + Math.random() * 1700;
      }
    }
    if (!bubble && now >= nextBubbleAt) {
      var candidates = bubblePeds.filter(function (p) {
        return p.x > 8 && p.x < 92 && !(stopBubble.on && p.x > STOP_ZONE_X);
      });
      if (candidates.length) {
        var actor = candidates[Math.floor(Math.random() * candidates.length)];
        var el = actor.el.querySelector(".bubble");
        el.textContent = pickLine(actor);
        el.classList.add("show");
        bubble = { actor: actor, until: now + 3200 + Math.random() * 900 };
      } else {
        nextBubbleAt = now + 800;
      }
    }
  }

  /* 정류장 말풍선 — 기다리는 동안만, 승하차 연출 때는 조용히 사라진다. */
  function tickStopBubble(now) {
    if (!stopPed) return;
    var busy = !!(busActor && busActor.state === "dwell");
    if (stopBubble.on) {
      if (busy || now >= stopBubble.until) {
        stopPed.bubble.classList.remove("show");
        stopBubble.on = false;
        stopBubble.until = 0;
        nextStopBubbleAt = now + rand(2800, 5200);
      }
      return;
    }
    if (busy || now < nextStopBubbleAt) return;
    /* 정류장 자리에 다른 시민 말풍선이 떠 있으면 겹치지 않게 먼저 내린다 */
    if (bubble && bubble.actor.x > STOP_ZONE_X) {
      bubble.actor.el.querySelector(".bubble").classList.remove("show");
      bubble = null;
      nextBubbleAt = now + 1400;
    }
    stopPed.bubble.textContent = pickStopLine();
    stopPed.bubble.classList.add("show");
    stopBubble.on = true;
    stopBubble.until = now + rand(3000, 3900);
  }

  var seoulHour = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23"});
  var nextSkyCheck = 0;
  var night = false;

  function updateSky() {
    var now = Date.now();
    var hour = Number(seoulHour.format(now));
    var isNight = hour >= 18 || hour < 6;
    nextSkyCheck = now - now % 60000 + 60000;
    if (night === isNight) return;
    night = isNight;
    mainScreen.classList.toggle("is-night", night);
    plane.phase = "wait";
    plane.nextAt = performance.now() + PLANE_FIRST;
    showPlane(false);
  }

  function frame(now) {
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;

    if (isRunning()) {
      if (Date.now() >= nextSkyCheck) updateSky();
      if (!started) {
        started = true;
        nextBubbleAt = now + 1500;
        nextStopBubbleAt = now + 2400;
        /* 메인 화면에 처음 들어오면 2.2초 뒤 비행기가 한 번 지나간다 */
        plane.phase = "wait";
        plane.nextAt = now + PLANE_FIRST;
        showPlane(false);
      }
      if (!reduceMotion.matches && dt > 0) {
        step(dt);
        if (!night) tickClouds(dt);
      }
      if (!night) tickPlane(now);
      tickBubbles(now);
      tickStopBubble(now);
    } else {
      started = false;
      if (plane.phase === "fly") { plane.phase = "wait"; showPlane(false); }
      if (bubble) {
        bubble.actor.el.querySelector(".bubble").classList.remove("show");
        bubble = null;
      }
      if (stopBubble.on && stopPed) {
        stopPed.bubble.classList.remove("show");
        stopBubble.on = false;
      }
    }
    requestAnimationFrame(frame);
  }

  makeStopPed();
  makePlane();
  makeClouds();
  updateSky();
  requestAnimationFrame(frame);

  /* 화면 전환·창 전환에서 멈추지 않도록 상태만 계속 본다. */
  document.addEventListener("visibilitychange", function () {
    lastT = 0;
    if (!document.hidden) updateSky();
  });
  window.addEventListener("pageshow", updateSky);

  /* 다른 스크립트(매장 내부 손님·프로필 카드)가 함께 쓰는 행인 목록 */
  window.SGBPed = {
    characters: PED_CHARACTERS,
    sprites: PED_CHARACTERS.map(function (c) { return c.sprite; }),
    of: pedOf,
    linesFor: function (sprite) {
      var c = pedOf(sprite);
      return c ? c.lines.slice() : null;
    },
    /* 최근에 쓴 스프라이트(avoid)를 비켜 가며 한 명 고른다 */
    randomSprite: function (avoid) {
      var pool = PED_CHARACTERS.filter(function (c) { return (avoid || []).indexOf(c.sprite) < 0; });
      if (!pool.length) pool = PED_CHARACTERS;
      return pool[Math.floor(Math.random() * pool.length)].sprite;
    }
  };

  /* 테스트·디버그용 — 하늘 비행기·구름의 지금 상태와 즉시 출발 */
  window.SGBAirplane = {
    state: function () {
      return {
        phase: plane.phase, dir: plane.dir, shown: plane.shown,
        x: +plane.x.toFixed(2), y: +plane.y.toFixed(2),
        rect: planeEl ? (function (r) {
          return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
        })(planeEl.getBoundingClientRect()) : null
      };
    },
    clouds: function () {
      return cloudActors.map(function (c, i) {
        var r = c.el.getBoundingClientRect();
        return {
          i: i, x: +c.x.toFixed(2), y: c.y, w: +c.w.toFixed(2), dur: c.dur,
          speed: +c.speed.toFixed(3),
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
        };
      });
    },
    fly: function () {
      if (!night) startFlight(performance.now());
      return this.state();
    }
  };

  /* 테스트·디버그용 — 지금 배우들의 위치와 말풍선 상태 */
  window.SGBAmbient = {
    lines: function () { return BASIC_LINES.concat(openShopLines()); },
    stopLines: function () { return STOP_LINES.slice(); },
    snapshot: function () {
      return {
        running: isRunning(),
        actors: actors.map(function (a) {
          return { kind: a.kind, lane: a.lane, x: +a.x.toFixed(3), dir: a.dir, v: +a.v.toFixed(2), half: +a.half.toFixed(2) };
        }),
        bubble: bubble ? {
          actor: bubble.actor.el.getAttribute("data-amb"),
          text: bubble.actor.el.querySelector(".bubble").textContent,
          shown: bubble.actor.el.querySelector(".bubble").classList.contains("show")
        } : null,
        plane: {
          phase: plane.phase,
          x: +plane.x.toFixed(2),
          y: +plane.y.toFixed(2),
          dir: plane.dir,
          shown: plane.shown
        },
        bus: busActor ? {
          x: +busActor.x.toFixed(2),
          v: +busActor.v.toFixed(2),
          state: busActor.state,
          half: +busActor.half.toFixed(2),
          dwell: busStopT < 0 ? 0 : +busStopT.toFixed(2)
        } : null,
        stopPed: stopPed ? {
          x: +(parseFloat(stopPed.el.style.left) || 0).toFixed(2),
          base: +(100 - (parseFloat(stopPed.el.style.bottom) || 26)).toFixed(2),
          waitX: STOP_WAIT.x,
          doorX: STOP_DOOR.x,
          sprite: (stopPed.img.getAttribute("src") || "").split("/").pop(),
          opacity: +(stopPed.el.style.opacity || 1),
          moving: stopPed.el.classList.contains("moving"),
          facingLeft: stopPed.el.classList.contains("flip"),
          bubble: stopPed.bubble.classList.contains("show") ? stopPed.bubble.textContent : null,
          busy: !!(busActor && busActor.state === "dwell")
        } : null
      };
    }
  };
})();

/* =========================================================================
   캐릭터 프로필 카드 — 길거리 행인 · 매장 사람 · 장수를 누르면
   그 캐릭터 **머리 위에 살짝 떠 있는** 작은 카드가 뜬다.
   (현민 님: "어디서든 누르면 위에 조그만 카드로 프로필이 보이게",
            "머리 위에 살짝 뜰 때 좀 예쁘게 뜰 수 있게")
   · ped 스프라이트(assets/ambient/ped-*.webp) → ambient.js의 PED_CHARACTERS
   · 장수 SD(assets/sd/{이름}.webp, 목록 썸네일 assets/{이름}.webp) → characters.js
   · 일반인 SD(assets/sd-normal|student|promo/...) → 각 데이터 파일
   · 채용·스카우트는 management.js가 노출한 window.SGBHire로 실행한다.
   ========================================================================= */
(function () {
  "use strict";

  var PED = window.SGBPed;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var peekEl = null;        /* 바깥 틀 — 위치(transform)만 담당 */
  var peekInner = null;     /* 보이는 카드 — 등장 연출 담당 */
  var peekAnchor = null;    /* 카드를 붙일 캐릭터 요소 */
  var peekInfo = null;
  var peekKey = "";
  var hideTimer = 0;
  var rafId = 0;
  var pos = {x: 0, y: 0};
  var havePos = false;

  function esc(text) {
    return String(text == null ? "" : text).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fileName(src) {
    return String(src || "").split("/").pop().split("?")[0];
  }
  function decodeName(name) {
    try { return decodeURIComponent(name); } catch (e) { return name; }
  }
  function list(name) {
    try {
      if (name === "CHARACTERS") return typeof CHARACTERS !== "undefined" ? CHARACTERS : null;
      if (name === "NORMAL_CHARACTERS") return typeof NORMAL_CHARACTERS !== "undefined" ? NORMAL_CHARACTERS : null;
      if (name === "STUDENT_GIRLS") return typeof STUDENT_GIRLS !== "undefined" ? STUDENT_GIRLS : null;
      if (name === "PROMO_GIRLS") return typeof PROMO_GIRLS !== "undefined" ? PROMO_GIRLS : null;
      if (name === "CITIZENS_EXTRA") return typeof window.CITIZENS_EXTRA !== "undefined" ? window.CITIZENS_EXTRA : null;
      return window[name] || null;
    } catch (e) { return null; }
  }

  /* ---------- 이미지에서 원본 캐릭터 찾기 ---------- */
  function pedCharacter(src) {
    if (!PED) return null;
    var file = fileName(src);
    for (var i = 0; i < PED.characters.length; i += 1) {
      if (PED.characters[i].sprite === file) return PED.characters[i];
    }
    return null;
  }

  function generalCharacter(src) {
    /* assets/sd/{이름}.webp (매장 안 장수) 또는 assets/{이름}.webp (목록 썸네일) */
    var m = String(src || "").match(/assets\/(?:sd\/)?([^/]+)\.webp/);
    var chars = list("CHARACTERS");
    if (!m || !chars) return null;
    var name = decodeName(m[1]);
    for (var i = 0; i < chars.length; i += 1) if (chars[i].name === name) return chars[i];
    return null;
  }

  function squadPerson(src) {
    var m = String(src || "").match(/assets\/sd-(normal|student|promo|citizens-extra)\/([^/]+)\.webp/);
    if (!m) return null;
    var file = decodeName(m[2]);
    var groups = [["NORMAL_CHARACTERS", "normal"], ["STUDENT_GIRLS", "student"],
      ["PROMO_GIRLS", "promo"], ["CITIZENS_EXTRA", "citizens-extra"]];
    for (var g = 0; g < groups.length; g += 1) {
      var arr = list(groups[g][0]);
      if (!arr) continue;
      for (var i = 0; i < arr.length; i += 1) {
        var person = arr[i];
        if (person.name === file) return { person: person, source: m[1] };
        var image = person.sdImage || person.portraitImage || "";
        if (fileName(image).indexOf(file) === 0 || String(image).indexOf(m[2]) >= 0) {
          return { person: person, source: m[1] };
        }
      }
    }
    return null;
  }

  function currentRoleOf(name) {
    try {
      var save = JSON.parse(localStorage.getItem("sgb_beta_profile") || "null");
      var floors = save && save.business && save.business.floors;
      if (!floors) return "";
      for (var i = 0; i < floors.length; i += 1) {
        if (floors[i].manager === name) return (i + 1) + "층 매장 점장";
        if (floors[i].viceManager === name) return (i + 1) + "층 부점장";
      }
    } catch (e) { /* 저장본이 없으면 표시하지 않는다 */ }
    return "";
  }

  /* ---------- 카드 내용 만들기 ---------- */
  var FACTION_CLASS = { "위": "b-wei", "촉": "b-shu", "오": "b-wu", "군웅": "b-hero" };

  function pedCard(ch) {
    return {
      key: "ped:" + ch.sprite,
      image: "assets/ambient/" + ch.sprite,
      badges: [{ text: ch.tag || "일반인", cls: "b-role" }, { text: "길거리", cls: "" }],
      name: ch.name,
      job: ch.job,
      bio: ch.bio,
      stats: null,
      action: { type: "staff", name: ch.name, sprite: ch.sprite, lines: ch.lines }
    };
  }

  function generalCard(person) {
    var role = currentRoleOf(person.name);
    var badges = [{ text: person.faction + " 세력", cls: FACTION_CLASS[person.faction] || "" }];
    if (role) badges.push({ text: role, cls: "b-role" });
    /* 초상 — 매장 안에서 서 있는 모습과 같은 SD(세로 3:4)를 쓴다.
       목록 썸네일(assets/{이름}.webp, 4:3 가로)은 세로 틀에 넣으면 얇은 띠로만 보여서
       SD가 없을 때만 대신 쓴다. */
    var sd = "assets/sd/" + encodeURIComponent(person.name) + ".webp";
    var thumb = "assets/" + encodeURIComponent(person.name) + ".webp";
    return {
      key: "general:" + person.name,
      image: sd,
      imageFallback: thumb,
      badges: badges,
      name: person.name,
      job: String(person.role || "").replace(/^예전\s+/, "전 ") || "직업 미정",
      bio: person.bio || "",
      stats: person.stats || null,
      action: { type: "character", name: person.name }
    };
  }

  function squadCard(entry) {
    var person = entry.person;
    var group = person.eventGroup || (entry.source === "student" ? "일반인" : "");
    var badges = [];
    var cls = group === "인플루언서" ? "b-influencer" : group === "연예인" ? "b-celebrity" : "b-role";
    badges.push({ text: group || (person.subCategory || "일반인"), cls: cls });
    if (person.subCategory && person.subCategory !== group) badges.push({ text: person.subCategory, cls: "" });
    var school = [person.schoolLevel, person.grade].filter(Boolean).join(" ");
    if (person.age) badges.push({ text: person.age + "세", cls: "" });
    return {
      key: "squad:" + (person.id || person.name),
      image: person.sdImage || person.portraitImage || "",
      badges: badges,
      name: person.name,
      job: [school || person.job, person.prop ? "· " + person.prop : ""].join(" ").trim(),
      bio: person.bio || "",
      stats: null,
      action: group === "일반인" || !group
        ? { type: "staff", name: person.name, sprite: person.sdImage || person.portraitImage || "", lines: null }
        : { type: "scout", name: person.name, tier: group }
    };
  }

  function cardFromSprite(src) {
    if (!src) return null;
    if (src.indexOf("assets/ambient/ped-") >= 0) {
      var ch = pedCharacter(src);
      return ch ? pedCard(ch) : null;
    }
    var general = generalCharacter(src);
    if (general) return generalCard(general);
    var squad = squadPerson(src);
    if (squad) return squadCard(squad);
    return null;
  }

  /* ---------- 버튼 상태 ---------- */
  function won(n) {
    return (n / 10000) + "만원";
  }

  function actionState(action) {
    var hire = window.SGBHire;
    if (!hire) return { label: "잠시 후 다시 시도해 주세요", disabled: true };
    var st = hire.state(action.name);
    if (action.type === "staff") {
      if (st.hiredStaff) return { label: "직원 채용됨", disabled: true, cls: "" };
      if (st.cash < st.albaCost) return { label: "현금 부족 · 직원 채용 " + won(st.albaCost), disabled: true, cls: "" };
      return { label: "직원 채용 · " + won(st.albaCost), disabled: false, cls: "hire" };
    }
    if (action.type === "scout") {
      if (st.activeInfluencer) {
        return {
          label: st.activeInfluencer === action.name ? "섭외 중 · " + st.influencerSeconds + "초" : "다른 섭외 진행 중",
          disabled: true, cls: "scout"
        };
      }
      var cost = action.tier === "연예인" ? st.celebrityCost : st.influencerCost;
      if (st.cash < cost) return { label: "현금 부족 · 스카우트 " + won(cost), disabled: true, cls: "scout" };
      return { label: "스카우트 · " + won(cost), disabled: false, cls: "scout" };
    }
    if (st.hiredCharacter) return { label: "채용됨", disabled: true, cls: "" };
    /* 다른 건물에서 일하는 장수 — 거리 카드에서도 [채용] 대신 [스카우트]를 보낸다. */
    if (st.rival) {
      if (st.cash < st.scoutCost) return { label: "현금 부족 · 스카우트 " + won(st.scoutCost), disabled: true, cls: "scout" };
      return { label: "스카우트 · " + won(st.scoutCost), disabled: false, cls: "scout" };
    }
    if (st.cash < st.characterCost) return { label: "현금 부족 · " + won(st.characterCost), disabled: true, cls: "" };
    return { label: "채용 · " + won(st.characterCost), disabled: false, cls: "" };
  }

  function runAction(info) {
    var hire = window.SGBHire;
    if (!hire || !info || !info.action) return;
    var a = info.action;
    var isRivalCharacter = a.type === "character" && hire.state(a.name).rival;
    var result = a.type === "staff" ? hire.hireStaff(a.name, a.sprite, a.lines)
      : a.type === "scout" ? hire.scout(a.name, a.tier)
        : isRivalCharacter ? hire.scoutCharacter(a.name)
          : hire.hireCharacter(a.name);
    if (result && result.ok) {
      render(info, result.message || "완료되었습니다.");
      restartTimer(3400);
    } else if (result && result.reason === "cash") {
      render(info, "현금이 부족합니다.");
      restartTimer(3000);
    } else if (result && result.reason === "rival") {
      render(info, a.name + " 님은 지금 경쟁 건물 소속이 아닙니다.");
      restartTimer(3000);
    } else if (result && result.reason === "busy") {
      render(info, result.name + " 님 섭외가 진행 중입니다.");
      restartTimer(3000);
    } else {
      render(info, "이미 채용된 캐릭터입니다.");
      restartTimer(3000);
    }
  }

  /* ---------- 카드 DOM ---------- */
  function cardHost() {
    /* 열려 있는 <dialog>는 항상 최상위 레이어라, 그 안에 넣어야 카드가 가려지지 않는다 */
    var dialogs = document.querySelectorAll("dialog[open]");
    return dialogs.length ? dialogs[dialogs.length - 1] : document.body;
  }

  function ensureCard() {
    var host = cardHost();
    if (peekEl) {
      if (peekEl.parentNode !== host) host.appendChild(peekEl);
      return peekEl;
    }
    peekEl = document.createElement("div");
    peekEl.className = "sgb-peek";
    peekEl.setAttribute("aria-label", "캐릭터 프로필");
    peekInner = document.createElement("div");
    peekInner.className = "sgb-peek-inner";
    peekInner.setAttribute("role", "dialog");
    peekEl.appendChild(peekInner);
    peekEl.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
    peekInner.addEventListener("click", function (e) {
      e.stopPropagation();
      var btn = e.target.closest(".sgb-peek-btn");
      if (btn && !btn.disabled) { runAction(peekInfo); return; }
      if (e.target.closest(".sgb-peek-close")) { closePeek(); return; }
      restartTimer(2600);
    });
    host.appendChild(peekEl);
    return peekEl;
  }

  /* 반짝임 — 등장할 때 한 번만, 0.5초 안에 사라진다 */
  function spawnSparkles() {
    if (reduceMotion.matches) return;
    var box = document.createElement("div");
    box.className = "sgb-peek-sparks";
    var place = [
      [6, -2], [24, -5], [46, -3], [68, -5], [90, -1],
      [-3, 26], [101, 40], [4, 88], [94, 82], [58, 101]
    ];
    for (var i = 0; i < place.length; i += 1) {
      var star = document.createElement("span");
      star.className = "sgb-spark";
      star.textContent = i % 2 ? "✦" : "✧";
      star.style.left = place[i][0] + "%";
      star.style.top = place[i][1] + "%";
      star.style.animationDelay = (i * 18) + "ms";
      star.style.fontSize = (7 + (i % 3) * 2) + "px";
      box.appendChild(star);
    }
    peekInner.appendChild(box);
    window.setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 560);
  }

  function render(info, note) {
    var host = ensureCard().parentElement;
    var inStaffHiring = host.id === "betaPanel" && host.querySelector(".panel-head--staff-hire");
    var displayText = inStaffHiring ? staffHiringText : String;
    while (peekInner.firstChild) peekInner.removeChild(peekInner.firstChild);

    var art = document.createElement("div");
    art.className = "sgb-peek-art" + (info.stats ? " is-general" : "");
    var img = document.createElement("img");
    img.src = info.image;
    img.alt = "";
    img.draggable = false;
    if (info.imageFallback) {
      img.addEventListener("error", function onError() {
        img.removeEventListener("error", onError);
        img.src = info.imageFallback;
      });
    }
    art.appendChild(img);

    var body = document.createElement("div");
    body.className = "sgb-peek-body";

    var badges = document.createElement("div");
    badges.className = "sgb-peek-badges";
    info.badges.forEach(function (b) {
      var span = document.createElement("span");
      span.className = "sgb-peek-badge " + (b.cls || "");
      span.textContent = displayText(b.text);
      badges.appendChild(span);
    });
    body.appendChild(badges);

    var name = document.createElement("b");
    name.className = "sgb-peek-name";
    name.textContent = info.name;
    body.appendChild(name);

    var job = document.createElement("span");
    job.className = "sgb-peek-job";
    job.textContent = displayText(info.job || "");
    body.appendChild(job);

    if (info.bio) {
      var bio = document.createElement("p");
      bio.className = "sgb-peek-bio";
      bio.textContent = displayText(info.bio);
      body.appendChild(bio);
    }

    if (info.stats) {
      var stats = document.createElement("div");
      stats.className = "sgb-peek-stats";
      [["diligence", "성실성"], ["skill", "기술"], ["chemistry", "케미"], ["reputation", "평판"]].forEach(function (row) {
        var value = Number(info.stats[row[0]]) || 0;
        var line = document.createElement("div");
        line.className = "sgb-peek-stat";
        var label = document.createElement("span");
        label.textContent = row[1];
        var bar = document.createElement("i");
        var fill = document.createElement("b");
        fill.style.width = Math.max(4, Math.min(100, value)) + "%";
        bar.appendChild(fill);
        var num = document.createElement("em");
        num.textContent = String(value);
        line.append(label, bar, num);
        stats.appendChild(line);
      });
      body.appendChild(stats);
    }

    var actions = document.createElement("div");
    actions.className = "sgb-peek-actions";
    var state = actionState(info.action);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sgb-peek-btn " + (state.cls || "");
    btn.textContent = displayText(state.label);
    btn.disabled = !!state.disabled;
    actions.appendChild(btn);
    if (note) {
      var noteEl = document.createElement("span");
      noteEl.className = "sgb-peek-note";
      noteEl.textContent = displayText(note);
      actions.appendChild(noteEl);
    }
    body.appendChild(actions);

    var close = document.createElement("button");
    close.type = "button";
    close.className = "sgb-peek-close";
    close.setAttribute("aria-label", "프로필 닫기");
    close.textContent = "×";

    peekInner.append(art, body, close);

    var tail = peekEl.querySelector(".sgb-peek-tail");
    if (!tail) {
      tail = document.createElement("div");
      tail.className = "sgb-peek-tail";
      peekEl.appendChild(tail);
    }
    layout(true);
  }

  /* ---------- 머리 위에 붙이기 ---------- */
  function layout(instant) {
    if (!peekEl) return;
    var rect;
    if (!peekAnchor || !peekAnchor.isConnected) {
      /* 붙일 캐릭터가 사라졌을 때(패널을 다시 그리며 카드가 새로 만들어지는 등)
         이미 떠 있던 자리를 그대로 둔다 — 위쪽으로 튀어 올라가지 않게.
         처음 띄우는 카드만 화면 위쪽 가운데에 둔다. */
      if (havePos) {
        peekEl.style.transform = "translate3d(" + pos.x.toFixed(1) + "px," + pos.y.toFixed(1) + "px,0)";
        return;
      }
      rect = { left: window.innerWidth / 2 - 1, top: 70, width: 2, height: 2, bottom: 72 };
    } else {
      rect = peekAnchor.getBoundingClientRect();
      if (!rect.width && !rect.height) { closePeek(); return; }
    }
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var cw = peekEl.offsetWidth;
    var ch = peekEl.offsetHeight;
    var cx = rect.left + rect.width / 2;
    var gap = 10;

    var top = rect.top - ch - gap;
    var below = false;
    if (top < 8) {                        /* 머리 위가 좁으면 아래로 뒤집는다 */
      top = rect.bottom + gap;
      below = true;
    }
    if (top + ch > vh - 6) top = Math.max(8, vh - 6 - ch);
    var left = Math.min(Math.max(cx - cw / 2, 8), Math.max(8, vw - cw - 8));
    var tailX = Math.min(Math.max(cx - left, 20), cw - 20);

    if (peekEl.classList.contains("below") !== below) peekEl.classList.toggle("below", below);
    peekEl.style.setProperty("--tail-x", tailX + "px");

    if (!havePos || instant) {
      pos.x = left;
      pos.y = top;
      havePos = true;
    } else if (reduceMotion.matches) {
      pos.x = left;
      pos.y = top;
    } else {
      if (Math.abs(left - pos.x) > 220) pos.x = left;
      if (Math.abs(top - pos.y) > 220) pos.y = top;
      pos.x += (left - pos.x) * 0.3;
      pos.y += (top - pos.y) * 0.3;
    }
    peekEl.style.transform = "translate3d(" + pos.x.toFixed(1) + "px," + pos.y.toFixed(1) + "px,0)";
  }

  function loop() {
    if (!peekEl) return;
    layout(false);
    rafId = window.requestAnimationFrame(loop);
  }

  function restartTimer(ms) {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = window.setTimeout(closePeek, ms || 4400);
  }

  function closePeek() {
    if (!peekEl) return;
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    var el = peekEl;
    peekEl = null;
    peekInner = null;
    peekAnchor = null;
    peekInfo = null;
    peekKey = "";
    havePos = false;
    el.classList.add("out");
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 180);
  }

  function openPeek(info, anchor) {
    if (!info) return;
    if (peekKey === info.key && peekEl) { closePeek(); return; }   /* 같은 사람을 다시 누르면 닫힌다 */
    peekKey = info.key;
    peekInfo = info;
    peekAnchor = anchor || null;
    render(info, "");
    if (!reduceMotion.matches) spawnSparkles();
    restartTimer(4400);
    if (rafId) cancelAnimationFrame(rafId);
    if (!reduceMotion.matches) rafId = window.requestAnimationFrame(loop);
  }

  /* ---------- 창 크기·스크롤이 바뀌면 자리 다시 잡기 ---------- */
  window.addEventListener("resize", function () { if (peekEl) layout(true); });

  /* ---------- 탭 판정 ---------- */
  var downX = 0, downY = 0, downT = 0, downOk = false;
  var swallowClickAt = 0;

  function onDown(e) {
    downX = e.clientX; downY = e.clientY; downT = Date.now(); downOk = true;
  }
  function onUp(e) {
    if (!downOk) return;
    downOk = false;
    var dx = Math.abs(e.clientX - downX);
    var dy = Math.abs(e.clientY - downY);
    if (dx > 9 || dy > 9 || Date.now() - downT > 550) return;   /* 드래그·길게 누르기는 무시 */
    var target = e.target;
    if (!target || !target.closest) return;
    if (target.closest(".sgb-peek")) return;                    /* 카드 안은 카드가 처리 */

    var info = null;
    var anchor = null;
    var pedEl = target.closest(".amb.ped");
    if (pedEl) {
      var pedImg = pedEl.querySelector("img");
      info = cardFromSprite(pedImg && pedImg.getAttribute("src"));
      anchor = pedEl;
    } else {
      var actorEl = target.closest(".ia");
      if (actorEl) {
        var actorImg = actorEl.querySelector("img");
        if (actorImg) { info = cardFromSprite(actorImg.getAttribute("src")); anchor = actorEl; }
      } else if (target.tagName === "IMG") {
        info = cardFromSprite(target.getAttribute("src"));
        anchor = target;
      }
    }
    if (info) {
      e.stopPropagation();
      e.preventDefault();
      swallowClickAt = Date.now();     /* 이어서 오는 click이 버튼 동작까지 실행하지 않게 */
      openPeek(info, anchor);
    } else if (peekEl) {
      closePeek();
    }
  }

  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("pointerup", onUp, true);
  document.addEventListener("click", function (e) {
    if (!swallowClickAt || Date.now() - swallowClickAt > 500) return;
    swallowClickAt = 0;
    if (e.target && e.target.closest && e.target.closest(".sgb-peek")) return;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  /* 테스트용 */
  window.SGBPeek = {
    current: function () {
      if (!peekInfo) return null;
      var r = peekEl ? peekEl.getBoundingClientRect() : null;
      return {
        key: peekInfo.key, name: peekInfo.name, job: peekInfo.job,
        rect: r ? {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)} : null,
        below: peekEl ? peekEl.classList.contains("below") : false
      };
    },
    show: function (name, anchor) {
      var chars = list("CHARACTERS") || [];
      for (var i = 0; i < chars.length; i += 1) {
        if (chars[i].name === name) { openPeek(generalCard(chars[i]), anchor); return true; }
      }
      if (PED) {
        for (var j = 0; j < PED.characters.length; j += 1) {
          if (PED.characters[j].name === name) { openPeek(pedCard(PED.characters[j]), anchor); return true; }
        }
      }
      var squads = [list("NORMAL_CHARACTERS"), list("STUDENT_GIRLS"), list("PROMO_GIRLS"), list("CITIZENS_EXTRA")];
      for (var s = 0; s < squads.length; s += 1) {
        var arr = squads[s] || [];
        for (var k = 0; k < arr.length; k += 1) {
          if (arr[k].name === name) { openPeek(squadCard({person: arr[k], source: "promo"}), anchor); return true; }
        }
      }
      return false;
    },
    close: closePeek
  };
})();
