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
  6) 2026-12-13 현민 님 "내 건물 좌측 위에 나무 흔적이 남았어 지워주고 다듬어줘" —
     캡 왼쪽(x 0~100)은 옥상이 아니라 3층 뒤의 언덕·강·먼 빌딩이 함께 찍혀 있어서
     '옥상 같은 색' 판정에 언덕·나무가 걸려 그 실루엣이 윗선이 됐다. 그 구간 윗선을
     난간대 윗면으로 고정하고(난간 바깥은 전부 투명), 테라스 나무 뒤로 솟은 흰 고층
     빌딩(x 131~156)은 나무 윤곽 위로 나온 부분만 깎는다. 오른쪽·난간 안쪽은 그대로다.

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

# 난간대 윗면 실측값(스프라이트 좌표): x=20→130, 52→114, 60→110, 92→95.
RAIL_X = (0.0, 96.0)
RAIL_Y = (140.5, 94.5)
RAIL_JOIN = 100            # 이 열부터는 난간 꼭대기가 이미 윗선이라 그대로 둔다
TOWER_X = (131, 156)       # 흰 고층 빌딩이 나무 위로 솟은 열 구간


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

# 왼쪽 — 윗선을 난간대 윗면으로 고정한다(난간 바깥의 언덕·강·나무는 투명).
# 난간대는 어두워서 1px 낮게 잡아도 티가 나지 않으므로 살짝 아래(+1)로 둔다.
for i in range(0, RAIL_JOIN):
    t = RAIL_Y[0] + (RAIL_Y[1] - RAIL_Y[0]) * i / RAIL_X[1] + 1.0
    if i > RAIL_X[1]:
        # 난간대 끝(모서리 기둥)에서 지금 윗선으로 부드럽게 넘긴다
        t = t + (tops[RAIL_JOIN] - t) * min(1.0, (i - RAIL_X[1]) / (RAIL_JOIN - RAIL_X[1]))
    tops[i] = t

# 테라스 나무 뒤로 솟은 흰 고층 빌딩 — 나무 윗선(양옆 값) 사이로 깎는다.
ta, tb = TOWER_X
la, lb = tops[ta - 1], tops[tb]
for i in range(ta, tb):
    # y가 클수록 아래 — 빌딩 꼭대기(작은 y)를 나무 윗선까지 내린다
    tops[i] = max(tops[i], la + (lb - la) * (i - ta) / (tb - ta))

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

# 경계 램프 구간의 빛을 안쪽 색으로 메운다 — 안 메우면 반투명 띠에 배경(강·하늘)
# 색이 남아 난간 위로 파란 테두리가 살짝 거슬린다(2026-12-13).
rgb = out[:, :, :3].astype(np.float32)
known = alpha > 0.999
for _ in range(10):
    need = (alpha > 0.0) & ~known
    if not need.any():
        break
    acc = np.zeros_like(rgb)
    cnt = np.zeros(known.shape, dtype=np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
        acc += np.roll(np.roll(rgb, dy, axis=0), dx, axis=1) * np.roll(np.roll(known, dy, axis=0), dx, axis=1)[:, :, None]
        cnt += np.roll(np.roll(known, dy, axis=0), dx, axis=1)
    upd = need & (cnt > 0)
    rgb[upd] = acc[upd] / cnt[upd][:, None]
    known = known | upd
out[:, :, :3] = np.clip(rgb, 0, 255).astype("uint8")
Image.fromarray(out).save(DST, lossless=True, quality=100, method=6)
print("saved", DST, (x1 - x0, y1 - y0), "contour",
      round((tops.min() + y0) / H * 100, 2), "~", round((tops.max() + y0) / H * 100, 2), "%")
