#!/usr/bin/env python3
"""증축 공사 연출 스프라이트(assets/build/)를 다시 만들 때 쓰는 도구 (2026-12-15).

    python3 docs/build-construction-assets.py <원본PNG폴더> <출력폴더>

원본 PNG는 `images` 명령으로 만든 3D 카툰 렌더다(마젠타 단색 배경):
    worker-a.png  망치를 든 인부(팔 올림)   → worker-hammer-up.webp
    worker-b.png  같은 인부(팔 내림)        → worker-hammer-down.webp
    worker-c.png  합판을 나르는 인부        → worker-carry.webp
    crane.png     타워크레인 한 장          → crane-body.webp + crane-hook.webp
    scaffold.png  비계 한 베이              → scaffold-frame.webp + scaffold-deck.webp
    materials.png 자재 더미                 → materials.webp
    formwork.png  슬래브 거푸집·동바리      → formwork.webp

· 배경(마젠타)은 테두리 중앙값에서 뽑아 색 거리로 소프트 알파를 만들고, 반투명
  잔여는 잘라 낸다(비계 격자 사이로 안개가 남지 않게).
· 마젠타 스필(R·B가 G보다 큰 픽셀)을 눌러 분홍 테를 지운다.
· 일꾼 셋은 발 중심을 같은 캔버스 가운데로 맞춘다 — 자세 두 장을 번갈아 켜도
  몸이 튀지 않는다(extension.css의 ef-pose-up / ef-pose-down).
· 크레인은 지브 아래 걸이줄·고리(그림 1252x913 기준 x 344~460, y 316~656)를
  떼어 고리만 따로 낸다 — 걸이줄은 CSS(.eh-cable)가 그리고 길이가 변한다.
· 비계는 기둥 중심(x 78 · 834) 사이만 잘라 한 베이로 만든다 — 이어 붙일 때
  이음매가 기둥 위에 온다. 발판 띠(y 318~436)와 기둥틀(y 432~끝)을 나눈다.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
import cv2

BORDER = 8


def cut(src, hard=0.55, hi=0.16, min_area=400):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    border = np.concatenate([a[:BORDER].reshape(-1, 3), a[-BORDER:].reshape(-1, 3),
                             a[:, :BORDER].reshape(-1, 3), a[:, -BORDER:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(axis=2)) / 255.0
    t = np.clip((d - 0.05) / (hi - 0.05), 0, 1)
    alpha = t * t * (3 - 2 * t)

    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    a[..., 0] = r - spill * 0.95
    a[..., 2] = b - spill * 0.95

    alpha = np.where(alpha < hard, 0.0, np.clip((alpha - hard) / (1 - hard), 0, 1))
    solid = (alpha > 0.4).astype(np.uint8)
    solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
    keep = np.zeros_like(solid, dtype=bool)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= min_area:
            keep |= cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    alpha = np.where(keep, alpha, 0.0)

    al = Image.fromarray((alpha * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.4))
    rgba = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    rgba.putalpha(al)
    return rgba.crop(al.point(lambda v: 255 if v > 8 else 0).getbbox())


def resize_to(im, height):
    if not height or im.height <= height:
        return im
    w = max(1, round(im.width * height / im.height))
    return im.resize((w, height), Image.LANCZOS)


def feet_center(im):
    a = np.asarray(im)[..., 3].astype(np.float32) / 255.0
    band = a[int(a.shape[0] * 0.90):]
    xs = band.sum(axis=0)
    if xs.sum() <= 0:
        return im.width / 2
    return float((np.arange(len(xs)) * xs).sum() / xs.sum())


def main():
    src = sys.argv[1].rstrip("/")
    out = sys.argv[2].rstrip("/")

    workers = [resize_to(cut(f"{src}/worker-{k}.png"), 520) for k in ("a", "b", "c")]
    H = max(w.height for w in workers)
    W = int(max(max(w.width, abs(feet_center(w) - w.width / 2) * 2) for w in workers)) + 30
    for im, name in zip(workers, ("worker-hammer-up", "worker-hammer-down", "worker-carry")):
        scaled = im.resize((max(1, round(im.width * H / im.height)), H), Image.LANCZOS)
        canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        canvas.alpha_composite(scaled, (round(W / 2 - feet_center(scaled)), 0))
        canvas.save(f"{out}/{name}.webp", "WEBP", quality=92, method=6)

    crane = cut(f"{src}/crane.png", hard=0.62)
    box = (344, 316, 460, 656)
    hook = crane.crop((344, 520, 460, 656))
    arr = np.asarray(crane).copy()
    arr[box[1]:box[3], box[0]:box[2], 3] = 0
    Image.fromarray(arr).save(f"{out}/crane-body.webp", "WEBP", quality=92, method=6)
    hook.save(f"{out}/crane-hook.webp", "WEBP", quality=92, method=6)

    scaf = cut(f"{src}/scaffold.png")
    a = np.asarray(scaf)[..., 3].astype(np.float32) / 255
    mid = a[int(a.shape[0] * 0.5):int(a.shape[0] * 0.9)].sum(axis=0)
    cols = [x for x in range(a.shape[1]) if mid[x] > (a.shape[0] * 0.4) * 0.9]
    groups = []
    start = prev = cols[0]
    for x in cols[1:]:
        if x - prev > 5:
            groups.append((start, prev))
            start = x
        prev = x
    groups.append((start, prev))
    left = round((groups[0][0] + groups[0][1]) / 2)
    right = round((groups[-1][0] + groups[-1][1]) / 2)
    scaf.crop((left, 432, right, scaf.height)).save(f"{out}/scaffold-frame.webp", "WEBP", quality=92, method=6)
    scaf.crop((left, 318, right, 436)).save(f"{out}/scaffold-deck.webp", "WEBP", quality=92, method=6)

    resize_to(cut(f"{src}/materials.png"), 420).save(f"{out}/materials.webp", "WEBP", quality=92, method=6)
    resize_to(cut(f"{src}/formwork.png"), 420).save(f"{out}/formwork.webp", "WEBP", quality=92, method=6)
    print("done →", out)


if __name__ == "__main__":
    main()
