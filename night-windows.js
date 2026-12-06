/* =========================================================================
   메인 야경 — 창문 불빛 레이어
   -------------------------------------------------------------------------
   2026-12-06 현민 님: "야간에 창문 비치는 거 있잖아, 창문이랑 빛 비춰지는
   데가 안 맞거든. 계속. 그 부분이 지금 안 맞거든."

   새 3D 배경(assets/main-3d-toon-clean.webp, 1670×941)의 창틀을 픽셀로 다시
   재서, 창 한 칸마다 빛을 따로 얹는다. 예전 CSS는 네 칸짜리 그라데이션 상자를
   창문 위에 덮어 새 창문(다섯 칸)과 어긋났다.

   · 3층 창틀 x 771~1014 · y 460~519 (오른쪽으로 갈수록 0.0439px/px 내려간다)
   · 2층 창틀 같은 x · y 543~603
   · 1층은 편의점 유리 전체가 하나의 넓은 창
   · 불을 켜는 칸은 열 칸 중 네 칸(40%)뿐 — 나머지는 밤하늘을 반사한 푸른 유리.
     미분양 층은 CSS가 opacity를 낮춰 끈다.
   · 이 레이어는 배경 그림 위, 행인·차량(ambient-layer) 아래다.
   ========================================================================= */
(function () {
  "use strict";

  var frame = document.querySelector("#s-main .frame");
  if (!frame) return;
  if (frame.querySelector(".night-wins")) return;

  var CW = 1670, CH = 941;   /* 배경 원화 크기(px) */

  /* 창틀 x 구간(px) — 배경에서 유리색을 픽셀 스캔해 잰 값 */
  var PANES = [
    [771, 817], [825, 870], [877, 923], [930, 972], [980, 1014]
  ];

  /* 층별 창틀 윗변(px) — x가 커질수록 원근 때문에 조금씩 내려간다 */
  var FLOORS = [
    { key: 3, topAt: function (cx) { return 460 + (cx - 790) * 0.0439; }, lit: [1, 3] },
    { key: 2, topAt: function (cx) { return 543 + (cx - 790) * 0.0439; }, lit: [0, 4] }
  ];

  function pct(v, total) { return (v / total * 100).toFixed(3) + "%"; }

  var layer = document.createElement("div");
  layer.className = "night-wins";
  layer.setAttribute("aria-hidden", "true");

  FLOORS.forEach(function (floor, fi) {
    PANES.forEach(function (pane, pi) {
      var cx = (pane[0] + pane[1]) / 2;
      var on = floor.lit.indexOf(pi) >= 0;
      var el = document.createElement("i");
      el.className = "nw nw-" + floor.key + " " + (on ? "lit" : "dim");
      if (on) el.style.setProperty("--d", (fi * 1.1 + pi * 0.43).toFixed(2) + "s");
      /* 창틀 안쪽으로 3px 들여 앉혀 빛이 창틀을 넘지 않게 한다 */
      el.style.left = pct(pane[0] + 3, CW);
      el.style.top = pct(floor.topAt(cx) + 4, CH);
      el.style.width = pct(pane[1] - pane[0] - 6, CW);
      el.style.height = pct(45, CH);
      layer.appendChild(el);
    });
  });

  /* 1층 편의점 유리 — 넓은 창 하나 */
  var shop = document.createElement("i");
  shop.className = "nw nw-shop";
  shop.style.left = pct(650, CW);
  shop.style.top = pct(648, CH);
  shop.style.width = pct(388, CW);
  shop.style.height = pct(70, CH);
  layer.appendChild(shop);

  /* 1층 불빛이 보도로 번지는 자리 */
  var ground = document.createElement("i");
  ground.className = "night-ground";
  ground.style.left = pct(628, CW);
  ground.style.top = pct(722, CH);
  ground.style.width = pct(404, CW);
  ground.style.height = pct(66, CH);
  layer.appendChild(ground);

  var ambient = frame.querySelector(".ambient-layer");
  if (ambient) frame.insertBefore(layer, ambient);
  else frame.appendChild(layer);
})();
