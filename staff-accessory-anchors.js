"use strict";
/* =========================================================================
   점장·직원 프로필 초상 — 액세서리 앵커 좌표 (2026-12-19 현민 님)
   -------------------------------------------------------------------------
   SD 액세서리(모자·안경·목걸이)가 프로필 초상에도 보여 SD 캐릭터와
   같은 사람으로 보이게 하기 위한 인물별 얼굴 기준점 표다.

   · 모든 값은 그림 안에서의 백분율(%)이다. 그림 표시 크기와 상관없이
     그림의 실제 표시 사각형(개체 맞춤·잘림·여백을 계산)에 맞춰 픽셀로
     환산된다(staff-accessories.js).
   · 종류(kind)
       full — 전신 초상 assets/full/{이름}.webp (512×768) — 직원 상세 카드·프로필 창
       face — 얼굴 초상 assets/{이름}.webp (512×512)     — 직원 관리 명단 얼굴 등
   · 값
       cx   얼굴 중심 x (가로 %)
       cy   눈높이 y (세로 %)  — 안경이 여기에 놓인다
       fw   얼굴 너비 (가로 %, 눈높이의 양 볼 사이)
       hatY 머리 위(모자 꼭대기) y (세로 %)
   · 여기 없는 인물은 fallback 비율(얼굴 중앙 기준)로 그린다 — 화면이 깨지지
     않고 액세서리만 기본 자리에 놓인다. 좌표를 늘리려면 이 표에 한 줄씩
     추가하면 된다.
   · 2026-12-19 1차 실측: 자주 쓰는 장수 28명 (full·face 모두).
     ========================================================================= */
window.SGBStaffAccessoryAnchors = {
  version: 1,
  characters: {
    /* ── 위 ── */
    "조조":  { full: {cx: 45, cy: 18.5, fw: 23, hatY: 9},  face: {cx: 53, cy: 51, fw: 50, hatY: 13} },
    "하후돈": { full: {cx: 34, cy: 10.5, fw: 22, hatY: 2}, face: {cx: 40, cy: 33, fw: 48, hatY: 3} },
    "허저":  { full: {cx: 35, cy: 12.5, fw: 23, hatY: 4},  face: {cx: 42, cy: 34, fw: 48, hatY: 3} },
    "견희":  { full: {cx: 74, cy: 14.5, fw: 20, hatY: 4},  face: {cx: 62, cy: 36, fw: 46, hatY: 10} },
    "순욱":  { full: {cx: 42, cy: 20.5, fw: 22, hatY: 9},  face: {cx: 52, cy: 47, fw: 50, hatY: 7} },
    "곽가":  { full: {cx: 71, cy: 17.5, fw: 20, hatY: 8},  face: {cx: 47, cy: 44, fw: 52, hatY: 6} },
    "사마의": { full: {cx: 42, cy: 20.5, fw: 22, hatY: 11}, face: {cx: 52, cy: 42, fw: 48, hatY: 6} },
    "장료":  { full: {cx: 47, cy: 13.5, fw: 20, hatY: 4},  face: {cx: 53, cy: 52, fw: 48, hatY: 10} },
    "화타":  { full: {cx: 50, cy: 13.5, fw: 20, hatY: 3},  face: {cx: 52, cy: 39, fw: 46, hatY: 3} },
    /* ── 촉 ── */
    "유비":  { full: {cx: 40, cy: 13.5, fw: 22, hatY: 4},  face: {cx: 49, cy: 46, fw: 54, hatY: 6} },
    "관우":  { full: {cx: 41, cy: 22.5, fw: 24, hatY: 11}, face: {cx: 52, cy: 38, fw: 50, hatY: 7} },
    "장비":  { full: {cx: 42, cy: 24.5, fw: 24, hatY: 14}, face: {cx: 68, cy: 35, fw: 50, hatY: 7} },
    "조운":  { full: {cx: 41, cy: 16.5, fw: 20, hatY: 8},  face: {cx: 48, cy: 46, fw: 52, hatY: 8} },
    "마초":  { full: {cx: 40, cy: 9.5, fw: 19, hatY: 3},   face: {cx: 40, cy: 31, fw: 50, hatY: 5} },
    "황충":  { full: {cx: 42, cy: 12.5, fw: 20, hatY: 3},  face: {cx: 46, cy: 39, fw: 48, hatY: 3} },
    "제갈량": { full: {cx: 39, cy: 14.5, fw: 20, hatY: 5}, face: {cx: 51, cy: 51, fw: 52, hatY: 9} },
    "방통":  { full: {cx: 54, cy: 20.5, fw: 24, hatY: 8},  face: {cx: 46, cy: 43, fw: 48, hatY: 8} },
    "위연":  { full: {cx: 35, cy: 12.5, fw: 20, hatY: 4},  face: {cx: 44, cy: 50, fw: 48, hatY: 9} },
    /* ── 오 ── */
    "손권":  { full: {cx: 38, cy: 21.5, fw: 20, hatY: 10}, face: {cx: 44, cy: 50, fw: 48, hatY: 8} },
    "여몽":  { full: {cx: 53, cy: 14.5, fw: 20, hatY: 5},  face: {cx: 55, cy: 51, fw: 48, hatY: 11} },
    "육손":  { full: {cx: 43, cy: 12.5, fw: 20, hatY: 4},  face: {cx: 43, cy: 37, fw: 48, hatY: 5} },
    "감녕":  { full: {cx: 45, cy: 14.5, fw: 24, hatY: 2.5}, face: {cx: 48, cy: 48, fw: 52, hatY: 3} },
    "대교":  { full: {cx: 34, cy: 12.5, fw: 18, hatY: 4},  face: {cx: 50, cy: 53, fw: 44, hatY: 14} },
    "황월영": { full: {cx: 49, cy: 16.5, fw: 20, hatY: 5}, face: {cx: 60, cy: 44, fw: 44, hatY: 8} },
    "주유":  { full: {cx: 54, cy: 13.5, fw: 20, hatY: 4},  face: {cx: 53, cy: 51, fw: 52, hatY: 10} },
    "초선":  { full: {cx: 43, cy: 14.5, fw: 17, hatY: 5},  face: {cx: 68, cy: 36, fw: 46, hatY: 14} },
    /* ── 군웅 ── */
    "여포":  { full: {cx: 40, cy: 13.5, fw: 22, hatY: 4},  face: {cx: 54, cy: 42, fw: 48, hatY: 8} },
  },
  /* 좌표가 없는 인물 — 얼굴 중앙 기준 기본 비율 */
  fallback: {
    full: {cx: 50, cy: 19, fw: 20, hatY: 5},
    face: {cx: 50, cy: 46, fw: 50, hatY: 10},
  },
};
