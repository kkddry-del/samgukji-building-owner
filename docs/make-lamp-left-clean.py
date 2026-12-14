#!/usr/bin/env python3
"""왼쪽 부지 가로등 유닛(assets/lot/lamp-left-clean.webp) 다시 만들기 — 2026-12-14.

현민 님 2026-12-14 "건물 좌측 가로등도 이중으로 겹쳐 보이는데 수정해줘".
  · lots.js 가 이 그림을 80×284 박스(384~464 · 416~700)에 넣고 있었는데, 그림은 배경 원화에서
    가로등만 오린 52×246(그림 x 389~441 · y 448~694)이라 1.5배로 늘어나 배경에 인쇄된 가로등과
    나란히 겹쳐 보였다(이중 가로등). 박스는 오린 자리로 맞췄다.
  · 그림 자체도 예전 원화에서 오린 것이라 지금 배경 그림과 픽셀이 맞지 않아, 등 머리 부분에
    어두운 사각형(예전 배경)이 남았다. 지금 원화의 같은 자리 픽셀을 그대로 쓰고, 알파만
    가로등 윤곽으로 다시 따서 배경 위에 얹었을 때 배경과 한 픽셀도 다르지 않게 한다.

  · RGB  : 지금 배경 그림(main-3d-toon-clean.webp)의 x 389~441 · y 448~694 를 그대로.
  · 알파 : 예전 유닛의 매끈한 실루엣(기둥·받침)을 쓰고, 등 머리(위 62px)는 랜턴 윤곽으로
           다듬어 모서리의 배경이 딸려 오지 않게 한다.
"""
import numpy as np
from PIL import Image, ImageFilter

SRC = "assets/main-3d-toon-clean.webp"
OUT = "assets/lot/lamp-left-clean.webp"
BOX = (389, 448, 441, 694)          # 원화에서 가로등이 차지하는 자리(52×246)
HEAD = 62                           # 등 머리(랜턴) 높이(px)

art = Image.open(SRC).convert("RGB").crop(BOX)
W, H = art.size
old = Image.open(OUT).convert("RGBA")
alpha = np.asarray(old.resize((W, H)))[:, :, 3].astype(np.float32) / 255.0

# 랜턴 윤곽 — 위에서 아래로 (y, 왼쪽x, 오른쪽x) 꼭짓점. 사이는 선형 보간.
outline = [
    (0, 15, 37), (3, 12, 40), (8, 6, 46), (13, 0, 51),
    (18, 1, 50), (24, 3, 49), (46, 4, 48), (54, 6, 46), (62, 16, 36),
]
head = np.zeros((HEAD, W), np.float32)
for (y0, l0, r0), (y1, l1, r1) in zip(outline, outline[1:]):
    for y in range(y0, y1):
        t = (y - y0) / max(1, (y1 - y0))
        l = l0 + (l1 - l0) * t
        r = r0 + (r1 - r0) * t
        li, ri = int(round(l)), int(round(r))
        head[y, max(0, li):min(W, ri + 1)] = 1.0

alpha[:HEAD, :] = head
alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(
    ImageFilter.GaussianBlur(0.7))).astype(np.float32) / 255.0

out = np.dstack([np.asarray(art), (alpha * 255).astype(np.uint8)])
Image.fromarray(out, "RGBA").save(OUT, quality=95, method=6)
print("saved", OUT, W, "x", H)
