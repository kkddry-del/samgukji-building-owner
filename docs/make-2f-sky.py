#!/usr/bin/env python3
"""2층 시작 — 3층 자리 뒤 배경판(assets/extension/sky-2f.webp) 만들기.

배경 그림(assets/main-3d-toon-clean.webp)에는 3층과 옥상 테라스까지 그려져 있다.
시작을 2층으로 바꾸면 옥상 캡(roof-cap-toon.webp)을 한 층(82px) 내려 2층 위에 얹는데,
그러면 그림에 인쇄된 옥상 윗부분(관목·난간·에어컨) 82px 이 지울 자리 없이 남는다.
이 스크립트는 그 자리(캡과 같은 가로 폭 x 521~1182, y 214~519)에 들어갈
'강 건너 먼 도시' 판을 배경 그림 자기 픽셀에서 만들어 낸다.

  · 먼 도시(위 띠)  : 판 바로 위 줄들의 세로 평균(건물 기둥 빛깔)에 바로 위 줄을
                      거울처럼 겹쳐 창문 결을 남기고, 강둑까지 세로로 세운다.
  · 강·강둑(아래 띠): 판 좌우 바깥의 같은 줄 색을 가로로 보간한다 — 먼 도시와 강은
                      가로로 이어지는 띠라 좌우 이웃 색을 그대로 이으면 이음매가 없다.
  · 가장자리        : 판 좌우 끝 34px 은 이웃 줄의 실제 색으로 되돌려(수평 되섞기)
                      세로 이음매가 남지 않게 하고, 마지막에 알파로 부드럽게 푼다.
  · 그림 파일은 원화를 한 픽셀도 고치지 않는다 — 이 판을 위에 얹기만 한다.
"""
from PIL import Image
import numpy as np

SRC = "assets/main-3d-toon-clean.webp"
OUT = "assets/extension/sky-2f.webp"
X0, X1 = 521, 1182          # 옥상 캡과 같은 가로 폭(그림 px)
Y0, Y1 = 214, 519           # 지울 띠 — 옥상 윗부분 + 인쇄된 3층(2층 석재 띠 바로 위까지)
FEATHER_X, FEATHER_TOP, FEATHER_BOTTOM = 46, 96, 10
EDGE_BLEND = 80             # 좌우 이웃 색으로 되돌리는 폭
BANK = 300              # 먼 도시가 끝나고 강둑·강이 시작되는 줄

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.float32)
H, W = a.shape[:2]
xs = np.arange(X0, X1)
t = ((xs - X0) / (X1 - X0 - 1))[:, None]


def smooth(v):
    v = np.clip(np.asarray(v, dtype=np.float32), 0.0, 1.0)
    return v * v * (3 - 2 * v)


def edge_color(y, side):
    """판 바깥 배경색 — 건물 옥상 화분·나무가 삐져나온 바로 옆(4px)은 피하고
    조금 더 바깥(14~46px)에서 잰다. 지우는 자리(화분·나무)의 초록이 섞이지 않는다."""
    if side == "l":
        seg = a[y, X0 - 46:X0 - 14]
    else:
        seg = a[y, X1 + 14:X1 + 46]
    return seg.mean(axis=0)


# 하늘 구름결 — 옥상 위 띠가 매끈하게 비지 않도록, 위쪽 하늘의 구름을 옅게 겹친다.
_sky_src = Image.fromarray(np.clip(a[120:214, X0:X1], 0, 255).astype(np.uint8))
_sky = np.asarray(_sky_src.resize((X1 - X0, 56), Image.BILINEAR)).astype(np.float32)

# 좌우 이웃 색 (row 별)
left_edge = np.stack([edge_color(y, "l") for y in range(Y0, Y1)])
right_edge = np.stack([edge_color(y, "r") for y in range(Y0, Y1)])

colavg = np.mean(a[150:262, X0:X1], axis=0)        # 먼 도시 기둥 빛깔
vshade = np.linspace(1.02, 0.92, Y1 - Y0)[:, None, None]
top_row = a[Y0, X0:X1]

# 좌우 끝으로 갈수록 이웃 줄 색으로 되돌리는 무게
w_edge = np.zeros(X1 - X0, np.float32)
for k in range(EDGE_BLEND):
    v = smooth(1 - (k / EDGE_BLEND))
    w_edge[k] = v
    w_edge[-1 - k] = v
w_edge = w_edge[:, None]

# 강둑 위 건물 끝선 — 자로 그은 듯 곧지 않게 열마다 조금씩 흔든다.
rng0 = np.random.default_rng(314)
jitter = np.convolve(rng0.normal(0, 1, X1 - X0), np.ones(41) / 41, mode="same") * 26

fill = np.zeros((Y1 - Y0, X1 - X0, 3), np.float32)
SAMPLE_MAX = 430          # 이 줄 아래로는 이웃에 나무가 있어 색을 물에서 이어 받는다
for i, y in enumerate(range(Y0, Y1)):
    sy = min(y, SAMPLE_MAX) - Y0
    river = left_edge[sy] * (1 - t) + right_edge[sy] * t
    # 먼 도시 — 기둥 빛깔에 바로 위 줄을 거울처럼 겹쳐 창문 결을 조금 남긴다.
    src = a[max(0, Y0 - 1 - i), X0:X1] if Y0 - 1 - i >= 0 else a[0, X0:X1]
    city = colavg * vshade[i] * 0.7 + src * 0.3
    wt = float(smooth(i / 6.0))
    city = top_row * (1 - wt) + city * wt
    # 좌우 끝은 이웃 줄 색으로 되돌리고, 먼 도시 띠도 이웃 줄 색 쪽으로 절반쯤 눅인다
    # (그림 밝은 하늘색이 옥상 위에서 띠처럼 떠 보이던 것 — 2026-12-14).
    w_mix = np.maximum(w_edge, 0.25 * (1 - smooth((y - Y0) / 80.0)))
    city = city * (1 - w_mix) + river * w_mix
    # 강둑·강으로 넘어가는 자리 — 먼 도시가 물 위에서 끝난다.
    wr = smooth((y - (BANK - 6 + jitter)) / 14.0)[:, None]
    v = city * (1 - wr) + river * wr
    # 위쪽 몇 줄은 하늘 구름결을 아주 옅게 섞어 공기처럼 풀린다.
    wsky = 0.18 * (1 - float(smooth((y - Y0) / 30.0)))
    if wsky > 0:
        v = v * (1 - wsky) + _sky[min(55, i)].astype(np.float32) * wsky
    # 지평선 쪽 옅은 아지랑이 — 먼 도시가 하얗게 풀린다.
    hz = float(smooth((y - (Y0 + 16)) / 26.0) * (1 - smooth((y - (BANK + 6)) / 26.0)))
    v = v * (1 - 0.08 * hz) + np.array([232, 242, 250], np.float32) * (0.08 * hz)
    fill[i] = v

# 세로로 한 번 풀어 준다 — 먼 도시에서 강으로 넘어가는 자리가 띠처럼 끊기지 않게.
from PIL import ImageFilter as _IF
fill = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8)).filter(
    _IF.GaussianBlur(0.6))).astype(np.float32)
fill = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8)).filter(
    _IF.GaussianBlur(1.2))).astype(np.float32)

# 강물의 가로 반짝임 — 이웃 강처럼 가로로 긴 잔물결·반사 줄을 옅게 얹는다.
#   (매끈한 그라데이션만 남으면 옥상 뒤가 유리판처럼 비쳐 보인다)
rng = np.random.default_rng(1214)
for _ in range(220):
    y = int(rng.integers(BANK - Y0 + 4, Y1 - Y0))
    x0 = int(rng.integers(0, X1 - X0 - 40))
    span = int(rng.integers(50, 360))
    a_ = float(rng.uniform(0.08, 0.42))
    tone = float(rng.normal(0, 16))
    y1 = min(Y1 - Y0, y + int(rng.integers(1, 3)))
    x1 = min(X1 - X0, x0 + span)
    fill[y:y1, x0:x1] += (np.array([tone * 0.7, tone, tone], np.float32) * a_)
fill += rng.normal(0, 1.2, fill.shape).astype(np.float32)
# 아래로 갈수록 강물이 조금 가라앉는다(이웃 강과 같은 톤) — 옥상 뒤가 유리판처럼 뜨지 않게.
depth = np.clip((np.arange(Y1 - Y0)[:, None] - (BANK - Y0)) / 70.0, 0, 1)
fill *= (1 - 0.10 * depth)[:, :, None]
fill = np.clip(fill, 0, 255)

alpha = np.ones((Y1 - Y0, X1 - X0), np.float32)
for k in range(FEATHER_X):
    v = smooth((k + 1) / (FEATHER_X + 1))
    alpha[:, k] = np.minimum(alpha[:, k], v)
    alpha[:, -1 - k] = np.minimum(alpha[:, -1 - k], v)
for k in range(FEATHER_TOP):
    alpha[k, :] = np.minimum(alpha[k, :], smooth((k + 1) / (FEATHER_TOP + 1)))
for k in range(FEATHER_BOTTOM):
    alpha[-1 - k, :] = np.minimum(alpha[-1 - k, :], smooth((k + 1) / (FEATHER_BOTTOM + 1)))

patch = np.dstack([fill, alpha * 255]).astype(np.uint8)
Image.fromarray(patch, "RGBA").save(OUT, quality=92, method=6)
print("saved", OUT, patch.shape)
