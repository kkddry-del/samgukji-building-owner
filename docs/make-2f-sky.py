#!/usr/bin/env python3
"""2층 시작 — 빈 3층 자리 배경판(assets/extension/sky-2f.webp) 만들기.

배경 그림(assets/main-3d-toon-clean.webp, 1670×941)에는 3층과 옥상 테라스까지 그려져 있다.
시작을 2층으로 바꾸면 옥상 캡(roof-cap-toon.webp)을 한 층(82px) 내려 2층 위에 얹는데,
그러면 그림에 인쇄된 옥상 테라스가 캡보다 한 층(82px) 위에 그대로 남는다.
이 판은 **남는 그 부분만** 덮는다 — 사각형 판이 아니라, 캡 스프라이트의 알파를 한 층
올린 모양(= 인쇄된 테라스의 윤곽)에서 캡이 이미 덮는 부분을 뺀 '초승달' 모양이다.
그래서 판의 경계가 건물 윤곽을 따라가고, 하늘 한가운데에 판 끝(세로선)이 생기지 않는다.

채우는 그림 — 2026-12-14 현민 님 "2층건물 위 화면 좀 부드럽게 다듬어줄 수 있을까",
"뭔가 흐릿하게 끊겨 보여"에 대한 수정.
  · 예전 판은 좌우 배경을 거울 복사한 뒤 MedianFilter(5)를 두 번, GaussianBlur(1.0)을 걸어
    강물·둔덕이 뭉개지고 좌우가 대칭으로 끊겨 보였다.
  · 지금은 **같은 픽셀을 그대로 1:1로 이어 붙인다** — 흐림 없음.
      - 판 경계에서 d 칸 떨어진 자리는 바깥 d 칸의 진짜 배경을 쓴다(경계에서 0 → 연속).
      - 경계에서 26px 넘게 들어가면 좌우 거울이 완전히 겹치지 않도록 열마다 ±9px 어긋나게 해
        '거울'처럼 보이지 않게 한다(어긋남도 경계에서는 0이라 이음매가 없다).
      - 좌우에서 온 것을 가운데에서 물결 모양 이음새로 섞는다(곧은 세로선이 남지 않게).
  · 마지막에 경계에서의 색 차이만 안쪽으로 확산시켜 이음매를 지운다. 목표 색은 **바깥(배경)
    픽셀**이다 — 안쪽 경계에는 인쇄된 지붕 테두리(어두운 선)가 있어 그 색을 목표로 삼으면
    지붕 능선을 따라 어두운 띠가 생긴다.
  · 그림 파일은 원화를 한 픽셀도 고치지 않는다 — 이 판을 위에 얹기만 한다.

좌표는 지금 원화·캡 값이다(배경 그림을 바꾸면 아래 값을 다시 잰다):
  · 캡 자리 x 521 · 폭 661 · 높이 211 · 시작 2층에서 top y 309 (옥상 한 층 = 82px)
  · 건물 왼쪽 윤곽 x 487 · 오른쪽 1190(그림에 인쇄된 검은 테두리까지) · 2층 석재 띠 위 y 519
  · 판이 앉는 사각형 x 485~1192 · y 261~521 (707×260) — extension.css의 .ef-sky2f와 같은 값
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
RECT = (485, 261, 1192, 521)                  # 저장하는 판의 사각형(그림 px)
ART_W, ART_H = 1670, 941

art_img = Image.open(SRC).convert("RGB")
art = np.asarray(art_img).astype(np.float32)
H, W = art.shape[:2]
cap = Image.open(CAP).convert("RGBA")
cw, ch = cap.size
ca = np.asarray(cap)[:, :, 3].astype(np.float32) / 255.0


def smooth(v):
    v = np.clip(v, 0.0, 1.0)
    return v * v * (3 - 2 * v)


def build_mask():
    """덮을 자리 — 인쇄된 테라스 윤곽(캡 알파를 한 층 올린 것)에서 옮겨 앉은 캡이 덮는 부분을 뺀다."""
    def wall_left(y):
        """그 줄에서 건물 왼쪽 벽(밝은 석재)이 시작되는 x. 옥상 띠(위)에서는 못 찾는다."""
        for x in range(470, 560):
            r, g, b = art[y, x]
            if r > 170 and g > 150 and b > 120 and r > b + 20 and all(art[y, x + i][0] > 150 for i in (0, 2, 4)):
                return x
        return None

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
    m[Y_BOT:, :] = 0.0            # 2층 석재 띠는 건드리지 않는다
    m[:, :CX1] = 0.0
    m[:, CX2:] = 0.0
    return m, placed


def fill_pixels(seed=29, jit=9.0):
    """좌우 바깥 배경을 1:1로 이어 붙인다(흐림 없음)."""
    rng = np.random.default_rng(seed)
    n = CX2 - CX1
    jitter = np.convolve(rng.normal(0, 1, n + 121), np.ones(121) / 121, mode="same")[60:60 + n]
    jitter = np.clip(jitter * jit, -jit, jit)
    seam = np.convolve(rng.normal(0, 1, n + 81), np.ones(81) / 81, mode="same")[40:40 + n]
    seam = np.clip(seam * 0.12, -0.12, 0.12)
    t = np.linspace(0.0, 1.0, n)
    w_left = smooth(1.0 - smooth(np.clip((t - (0.575 + seam - 0.28)) / 0.56, 0, 1)))

    def mirror_col(x0, step, d, off):
        v = (d + off) % (2 * 220)
        s = v if v < 220 else 2 * 220 - 1 - v
        return int(np.clip(x0 + step * s, 0, W - 1))

    out = np.zeros((Y_BOT - Y_TOP, n, 3), np.float32)
    for i in range(n):
        dL, dR = i + 1, n - i
        offL = int(round(jitter[i] * min(1.0, dL / 26.0)))
        offR = int(round(jitter[i] * min(1.0, dR / 26.0)))
        xa = mirror_col(CX1 - 1, -1, dL, offL)
        xb = mirror_col(CX2 + 1, +1, dR, offR)
        out[:, i] = art[Y_TOP:Y_BOT, xa] * w_left[i] + art[Y_TOP:Y_BOT, xb] * (1 - w_left[i])
    return out


def blend_boundary(fill_full, mask, placed, iters=140, decay=0.975):
    """경계에서 art(바깥 배경)-fill 차이를 안쪽으로 확산시켜 이음매만 지운다."""
    mb = mask > 0.5
    nb = np.zeros_like(mb)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nb |= mb & ~np.roll(mb, (dy, dx), (0, 1))
    capsolid = placed > 0.06
    capnb = np.zeros_like(mb)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        capnb |= np.roll(capsolid, (dy, dx), (0, 1))
    nb &= ~capnb

    target = np.zeros_like(fill_full)
    cnt = np.zeros(mb.shape, np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        outside = nb & ~np.roll(mb, (dy, dx), (0, 1))
        src = np.roll(art, (dy, dx), (0, 1))
        target[outside] += src[outside]
        cnt[outside] += 1
    C = np.zeros_like(fill_full)
    good = cnt > 0
    target[good] /= cnt[good][..., None]
    C[nb] = target[nb] - fill_full[nb]
    inner = mb & ~nb
    for _ in range(iters):
        avg = (np.roll(C, 1, 0) + np.roll(C, -1, 0) + np.roll(C, 1, 1) + np.roll(C, -1, 1)) / 4.0
        C = np.where(inner[..., None], avg * decay, C)
    return np.clip(fill_full + C, 0, 255)


def main():
    mask, placed = build_mask()
    fill = fill_pixels()
    fill_full = np.zeros((H, W, 3), np.float32)
    fill_full[Y_TOP:Y_BOT, CX1:CX2] = fill
    fill_full = blend_boundary(fill_full, mask, placed)

    alpha = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(2.5))).astype(np.float32) / 255.0
    x0, y0, x1, y1 = RECT
    plate = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    plate[..., :3] = np.clip(fill_full[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    plate[..., 3] = np.clip(alpha[y0:y1, x0:x1] * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(plate, "RGBA").save(OUT, quality=94, method=6)
    print("saved", OUT, plate.shape[1], "x", plate.shape[0])


if __name__ == "__main__":
    main()
