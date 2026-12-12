#!/usr/bin/env python3
"""옥상 캡 스프라이트(assets/extension/roof-cap-toon.webp)를 다시 만든다.

《삼국지 건물주》 증축할 때 옥상이 같이 올라가야 한다. 예전에는 배경 그림
(main-3d-toon-clean.webp)을 24~46.44% 띠로 통째로 잘라 올려서, 그 띠에 같이 찍힌
시내·강·먼 산(＝화면 위쪽 배경)까지 함께 밀려 올라갔다 — 2026-12-12 현민 님
"건물 위로 올라갈 때 위쪽에 그 건물 화면도 같이 위로 올라가거든, 지금."

그래서 옥상 띠에서 **옥상 구조만** 알파로 오려 낸다. 배경 픽셀은 원래 자리에 그대로
남으므로 층을 올려도 시내는 제자리에 있고, 올라가는 것은 옥상뿐이다.

오리는 법
  1) '옥상 같은 색' = 어두운 난간 · 따뜻한 석재/나무 · 초록 나무. 바깥 시내는 파랗고 밝다.
  2) 띠 아래 테두리(3층 벽·옥상 판)에서 이어진 한 덩어리만 남긴다 — 시내에 따로 떨어진
     건물·간판 조각은 떨어져 나간다.
  3) 안쪽 구멍(옥상 판처럼 매끈한 면)은 메운다.
  4) 열마다 맨 윗줄이 옥상 꼭대기 윤곽. 그 줄이 아직 '시내 파랑'이면 난간·나무가 나올
     때까지 아래로 밀어(최대 8px) 난간 위에 파란 띠가 따라붙지 않게 한다.
  5) 윤곽 위는 투명, 아래는 불투명, 경계 1.2px 페더.
     좌우 끝은 예전 CSS 마스크와 같은 비율(31.2→32.0%, 69.6→70.8%)로 흐린다.

쓰는 법:  python3 docs/roof-cap-cut.py [배경그림경로] [출력경로]
  (배경 그림을 새로 그렸을 때만 다시 돌리면 된다. PIL·numpy 필요)
  결과는 assets/extension/roof-cap-toon.webp — 가로 31.2~70.8%, 세로 24.0~46.44%
  (extension.css .ef-roofcap 과 tower.js ROOF 상수와 같은 자리)
"""
import sys
from collections import deque

import numpy as np
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "assets/main-3d-toon-clean.webp"
DST = sys.argv[2] if len(sys.argv) > 2 else "assets/extension/roof-cap-toon.webp"

X0, X1 = 0.312, 0.708      # 가로 — 2026-12-11에 촉그룹 간판을 덮지 않게 맞춘 값
Y0, Y1 = 0.240, 0.4644     # 세로 — 옥상 위 여유 ~ 3층 꼭대기
FEATHER = 1.2
TRIM = 8                   # 윤곽 위에 남은 시내 파랑을 밀어 내는 최대 픽셀


def flood(mask, seeds):
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    dq = deque()
    for x, y in seeds:
        if mask[y, x] and not seen[y, x]:
            seen[y, x] = True
            dq.append((x, y))
    while dq:
        x, y = dq.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                dq.append((nx, ny))
    return seen


im = Image.open(SRC).convert("RGB")
W, H = im.size
x0, x1 = int(round(W * X0)), int(round(W * X1))
y0, y1 = int(round(H * Y0)), int(round(H * Y1))
crop = im.crop((x0, y0, x1, y1))
a = np.array(crop).astype(int)
R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
mx = a.max(axis=2)

roofish = (mx < 118) | ((R > B + 8) & (R > 80)) | ((G > B + 10) & (G > R + 2) & (G > 60))
h, w = roofish.shape

# 아래 테두리에서 이어진 덩어리 = 옥상 본체
sel = flood(roofish, [(x, h - 1) for x in range(0, w, 8) if roofish[h - 1, x]])
# 테두리에 닿지 않는 '안쪽 구멍' 메우기
notsel = ~sel
border = ([(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)]
          + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)])
outside = flood(notsel, [(x, y) for x, y in border if notsel[y, x]])
sel = sel | (notsel & ~outside)

# 열마다 꼭대기 — 시내 파랑이면 난간·나무까지 아래로 민다
tops = np.zeros(w, dtype=np.float32)
for x in range(w):
    ys = np.nonzero(sel[:, x])[0]
    if not len(ys):
        tops[x] = h - 1
        continue
    t = int(ys.min())
    lim = min(h - 1, t + TRIM)
    while t < lim and not roofish[t, x]:
        t += 1
    tops[x] = t

# 이웃과 크게 튀는 값 누그러뜨리기
for _ in range(2):
    p = np.pad(tops, 3, mode="edge")
    tops = np.array([np.median(p[i:i + 7]) for i in range(w)])

alpha = np.zeros((h, w), dtype=np.float32)
for i, c in enumerate(tops):
    alpha[:, i] = np.clip((np.arange(h) - (c - 1)) / (1 + FEATHER), 0, 1)

# 좌우 끝 흐리기 — 예전 CSS 마스크와 같은 자리
for i in range(w):
    fx = X0 + (i + 0.5) / w * (X1 - X0)
    if fx < 0.320:
        alpha[:, i] *= max(0.0, (fx - X0) / (0.320 - X0))
    elif fx > 0.696:
        alpha[:, i] *= max(0.0, (0.708 - fx) / (0.708 - 0.696))

out = np.array(crop.convert("RGBA"))
out[:, :, 3] = (alpha * 255).astype("uint8")
Image.fromarray(out).save(DST, lossless=True, quality=100, method=6)
print("saved", DST, (x1 - x0, y1 - y0), "contour",
      round((tops.min() + y0) / H * 100, 2), "~", round((tops.max() + y0) / H * 100, 2), "%")
