#!/usr/bin/env python3
"""2층 시작 — 3층 자리 배경판(assets/extension/sky-2f.webp) 만들기.

배경 그림(assets/main-3d-toon-clean.webp, 1670×941)에는 3층과 옥상 테라스까지 그려져 있다.
시작을 2층으로 바꾸면 옥상 캡(roof-cap-toon.webp)을 한 층(82px) 내려 2층 위에 얹는데,
그러면 그림에 인쇄된 옥상 테라스가 캡보다 한 층(82px) 위에 그대로 남는다.
이 판은 **남는 그 부분만** 덮는다 — 사각형 판이 아니라, 캡 스프라이트의 알파를 한 층
올린 모양(= 인쇄된 테라스의 윤곽)에서 캡이 이미 덮는 부분을 뺀 '초승달' 모양이다.
그래서 판의 경계가 건물 윤곽을 따라가고, 하늘 한가운데에 판 끝(세로선)이 생기지 않는다.

  · 채우는 그림 : 판 좌우 바깥의 진짜 배경(강·강 건너 둔덕·먼 도시)을 1:1 거울로
                  끌어와 채운다 — 같은 픽셀이라 색·결이 원화와 같고, 늘이지 않아
                  물결·반사가 세로로 남는다. 좌우에서 온 것을 가운데서 부드럽게 섞는다.
  · 가장자리   : 윤곽을 1px 넓히고 2.2px 부드럽게 풀어 캡·그림과 이어 붙인다.
  · 그림 파일은 원화를 한 픽셀도 고치지 않는다 — 이 판을 위에 얹기만 한다.

좌표는 지금 원화·캡 값이다(배경 그림을 바꾸면 아래 값을 다시 잰다):
  · 캡 자리 x 521 · 폭 661 · 높이 211 · 시작 2층에서 top y 309 (옥상 한 층 = 82px)
  · 건물 왼쪽 윤곽 x 487 · 오른쪽 1190(그림에 인쇄된 검은 테두리까지) · 2층 석재 띠 위 y 519
  · 왼쪽 윤곽은 줄마다 x 494~506 사이에서 밝은 벽색이 시작되는 자리를 재서 잡았다.
"""
import numpy as np
from PIL import Image, ImageFilter

SRC = "assets/main-3d-toon-clean.webp"
CAP = "assets/extension/roof-cap-toon.webp"
OUT = "assets/extension/sky-2f.webp"

CAPX, CAPY = 521, 309                         # 캡이 앉는 자리(그림 px) — 2층 시작에서
FLOOR = 82                                    # 한 층 높이(px) = 8.82% of 941
CX1, CX2 = 487, 1190                          # 건물 좌우 윤곽(검은 테두리까지 덮는다)
Y_TOP, Y_BOT = 264, 519                       # 판이 덮는 위·아래 한계
STRIP = 200                                   # 거울로 끌어올 이웃 폭
ART_W, ART_H = 1670, 941

art = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
H, W = art.shape[:2]
cap = Image.open(CAP).convert("RGBA")
cw, ch = cap.size
ca = np.asarray(cap)[:, :, 3].astype(np.float32) / 255.0


def smooth(v):
    v = np.clip(v, 0.0, 1.0)
    return v * v * (3 - 2 * v)


# ---------- ① 덮을 자리(알파) ----------
def wall_left(y):
    """그 줄에서 건물 왼쪽 벽(밝은 석재)이 시작되는 x. 옥상 띠(위)에서는 못 찾는다."""
    for x in range(470, 560):
        r, g, b = art[y, x]
        if r > 170 and g > 150 and b > 120 and r > b + 20 and all(art[y, x + i][0] > 150 for i in (0, 2, 4)):
            return x
    return None

# 아랫단(3층 벽 높이)은 벽 윤곽 바로 옆까지만 덮는다 — 판 끝이 건물 윤곽을 따라가,
# 넓은 배경을 통째로 갈아 놓은 세로 경계선이 남지 않는다.
edge = np.full(Y_BOT + 1, np.nan, np.float32)
for y in range(410, Y_BOT + 1):
    w = wall_left(y)
    if w:
        edge[y] = w - 1
for y in range(410, Y_BOT + 1):
    if np.isnan(edge[y]):
        edge[y] = edge[y - 1] if y > 410 and not np.isnan(edge[y - 1]) else 492
edge = np.convolve(np.pad(edge[410:Y_BOT + 1], 4, mode="edge"), np.ones(9) / 9, mode="same")[4:-4]
edge = np.clip(edge, 490, 512)
print("left wall edge y410..519 :", int(edge[0]), "~", int(edge[-1]), "mid", int(edge[60]))

m = np.zeros((H, W), np.float32)
m[CAPY - FLOOR:CAPY - FLOOR + ch, CAPX:CAPX + cw] = ca      # 인쇄된 테라스 윤곽
m[362:Y_BOT, CX1:521] = 1.0                                  # 인쇄된 테라스 왼쪽 모서리(캡 폭 밖)
m[372:Y_BOT, 1160:1186] = 1.0                                # 인쇄된 테라스 오른쪽 끝
m[437:Y_BOT, CX1:1184] = 1.0                                 # 그 아래 건물 벽(3층) 띠
for y in range(430, Y_BOT + 1):   # 아랫단은 벽 윤곽 바로 바깥까지만 덮는다
    m[y, CX1:1184] = 0.0
    m[y, max(CX1, int(edge[y - 430]) - 3):521] = 1.0
placed = np.zeros((H, W), np.float32)
placed[CAPY:CAPY + ch, CAPX:CAPX + cw] = ca                  # 옮겨 앉은 캡이 이미 덮는 자리
m *= (1.0 - placed)
m[:Y_TOP, :] = 0.0
m[Y_BOT:, :] = 0.0
m[:, :CX1] = 0.0
m[:, CX2:] = 0.0
m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255.0
mask = np.clip(np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32) / 255.0, 0, 1)
mask[Y_BOT:, :] = 0.0            # 2층 석재 띠는 건드리지 않는다
mask[:, :CX1] = 0.0
mask[:, CX2:] = 0.0

ys, xs = np.where(mask > 0.004)
X0, Y0, X1, Y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
print("plate rect art px", X0, Y0, X1, Y1, "size", X1 - X0, Y1 - Y0)

# ---------- ② 채우기 : 좌우 이웃을 1:1 거울로 끌어온다 ----------
n = CX2 - CX1
t = np.linspace(0.0, 1.0, n)


def mirror_fill(x0, width, direction):
    """경계 x0 바깥 픽셀부터 d 칸씩 바깥으로 나가며(넘치면 접어서) 한 줄씩 채운다."""
    out = np.zeros((H, n, 3), np.float32)
    for i in range(n):
        d = i % (2 * width)
        step = d if d < width else 2 * width - 1 - d
        out[:, i] = art[:, x0 + direction * step]
    return out


left = mirror_fill(CX1 - 1, STRIP, -1)
right = mirror_fill(CX2 + 1, STRIP, +1)
w_left = smooth(1.0 - smooth(np.clip((t - 0.30) / 0.55, 0.0, 1.0)))
fill = left * w_left[None, :, None] + right * (1.0 - w_left)[None, :, None]
# 거울로 끌어온 얇은 구조(난간대·전선)는 중간값으로 지운다 — 단, 중간값은 결을 뭉개므로
# 옥상 위 띠(난간이 비치던 y<360)에만 쓰고, 건물 옆 세로 조각(y>400)에는 쓰지 않는다
# (바로 옆 배경과 1:1로 맞물려야 판 경계가 보이지 않는다).
fill_u8 = np.clip(fill, 0, 255).astype(np.uint8)
med = np.asarray(Image.fromarray(fill_u8).filter(ImageFilter.MedianFilter(5)))
med = np.asarray(Image.fromarray(med).filter(ImageFilter.MedianFilter(5))).astype(np.float32)
rows = np.arange(H, dtype=np.float32)[:, None, None]
w_med = 1.0 - smooth((rows - 360.0) / 40.0)
fill = med * w_med + fill * (1.0 - w_med)
fill = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))).astype(np.float32)

fill_full = np.zeros((H, W, 3), np.float32)
fill_full[:, CX1:CX2] = fill
fill = fill_full

# ---------- ③ 판 만들기 ----------
full = np.dstack([fill[Y0:Y1, X0:X1], mask[Y0:Y1, X0:X1] * 255.0]).astype(np.uint8)
Image.fromarray(full, "RGBA").save(OUT, quality=94, method=6)
print("saved", OUT, full.shape)
print("css  left:%.3f%%  width:%.3f%%  top:%.3f%%  height:%.3f%%" % (
    X0 / ART_W * 100, (X1 - X0) / ART_W * 100, Y0 / ART_H * 100, (Y1 - Y0) / ART_H * 100))
