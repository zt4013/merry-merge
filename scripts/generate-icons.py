"""零依赖生成高清抗锯齿圣诞树应用图标（PNG 180/192/512 + Windows ICO）。"""

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(ROOT, "icons")
os.makedirs(ICONS_DIR, exist_ok=True)


def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def lerp(a, b, t):
    return a + (b - a) * t


def blend(dst, src_rgb, alpha):
    a = clamp(alpha)
    if a <= 0.0:
        return dst
    if a >= 1.0:
        return src_rgb
    return (
        dst[0] * (1 - a) + src_rgb[0] * a,
        dst[1] * (1 - a) + src_rgb[1] * a,
        dst[2] * (1 - a) + src_rgb[2] * a,
    )


def sd_rounded_box(px, py, bx, by, r):
    qx = abs(px) - bx + r
    qy = abs(py) - by + r
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r


def point_in_star(px, py, cx, cy, outer_r, inner_r):
    dx = px - cx
    dy = py - cy
    dist = math.hypot(dx, dy)
    if dist > outer_r:
        return -1.0
    ang = math.atan2(dy, dx) + math.pi / 2.0
    sector = math.pi / 5.0
    a = ((ang % (2 * sector)) + 2 * sector) % (2 * sector)
    if a > sector:
        a = 2 * sector - a
    # 线性插值到星瓣边界半径
    t = a / sector
    edge_r = lerp(outer_r, inner_r, t)
    return edge_r - dist


def sample_pixel(u, v):
    """在归一化坐标 [0, 1] x [0, 1] 上采样圣诞树图标像素 (r, g, b, a) in 0..255。"""
    # 圆角矩形遮罩
    sd = sd_rounded_box(u - 0.5, v - 0.5, 0.495, 0.495, 0.215)
    if sd > 0.01:
        return (0.0, 0.0, 0.0, 0.0)
    mask_a = clamp(0.5 - sd * 140.0)

    # 背景深冬渐变
    diag = clamp((u + v) * 0.5)
    col = (
        lerp(15, 43, diag),
        lerp(47, 25, diag),
        lerp(53, 50, diag),
    )

    cx, cy = 0.5, 0.52
    dx, dy = u - cx, v - cy
    dist = math.hypot(dx, dy)

    # 金色外光环
    if dist < 0.46:
        aura = clamp(1.0 - dist / 0.46) ** 2 * 0.42
        col = blend(col, (255, 224, 102), aura)

    # 飘雪小点
    for sx, sy, sr in [(0.17, 0.21, 0.014), (0.83, 0.25, 0.012), (0.20, 0.80, 0.011), (0.82, 0.77, 0.015)]:
        d = math.hypot(u - sx, v - sy)
        if d < sr + 0.008:
            col = blend(col, (255, 255, 255), clamp((sr - d) * 160.0) * 0.65)

    # 圣诞树球体主体
    ball_r = 0.365
    if dist < ball_r + 0.025:
        # 描边
        border_a = clamp((ball_r + 0.016 - dist) * 180.0)
        col = blend(col, (12, 61, 34), border_a)

        inner_a = clamp((ball_r - dist) * 180.0)
        if inner_a > 0:
            # 球体径向高光绿渐变
            gdist = clamp(math.hypot(u - 0.38, v - 0.36) / (ball_r * 1.45))
            ball_col = (
                lerp(88, 14, gdist),
                lerp(232, 90, gdist),
                lerp(146, 47, gdist),
            )

            # 金色彩带波浪
            for gy_base, amp in [(0.42, 0.055), (0.68, 0.06)]:
                gy = gy_base - amp * (4 * (u - 0.5) ** 2) + amp * 0.6
                dg = abs(v - gy)
                if dg < 0.022:
                    ball_col = blend(ball_col, (255, 224, 102), clamp((0.014 - dg) * 180.0))

            # 彩色圣诞灯球
            ornaments = [
                (0.28, 0.38, (255, 77, 90)),
                (0.72, 0.38, (96, 214, 255)),
                (0.26, 0.63, (255, 209, 102)),
                (0.74, 0.63, (255, 115, 198)),
                (0.40, 0.75, (96, 214, 255)),
                (0.60, 0.75, (255, 77, 90)),
                (0.50, 0.78, (255, 209, 102)),
            ]
            for ox, oy, ocol in ornaments:
                od = math.hypot(u - ox, v - oy)
                if od < 0.042:
                    ball_col = blend(ball_col, ocol, clamp((0.033 - od) * 180.0))

            # 顶部奶油高光
            hx = (u - 0.37) * 0.88 + (v - 0.34) * 0.47
            hy = -(u - 0.37) * 0.47 + (v - 0.34) * 0.88
            hd = math.hypot(hx / 0.11, hy / 0.055)
            if hd < 1.1:
                ball_col = blend(ball_col, (255, 255, 255), clamp((1.0 - hd) * 3.0) * 0.28)

            # 粉嫩腮红
            for bx in (0.325, 0.675):
                bd = math.hypot((u - bx) / 0.052, (v - 0.57) / 0.030)
                if bd < 1.15:
                    ball_col = blend(ball_col, (255, 130, 160), clamp((1.0 - bd) * 3.0) * 0.75)

            # 弯弯笑眼 ^ ^
            for ex in (0.395, 0.605):
                edx = u - ex
                edy = v - 0.525
                if edy <= 0.008:
                    ed = abs(math.hypot(edx, edy) - 0.042)
                    if ed < 0.02:
                        ball_col = blend(ball_col, (255, 249, 235), clamp((0.013 - ed) * 200.0))

            # 开心大嘴
            mx = u - 0.5
            my = v - 0.575
            if my >= -0.006:
                md = math.hypot(mx, my)
                if md < 0.072:
                    ball_col = blend(ball_col, (255, 249, 235), clamp((0.064 - md) * 200.0))
                    if md < 0.055 and my >= 0.004:
                        ball_col = blend(ball_col, (255, 107, 129), clamp((0.051 - md) * 200.0))

            col = blend(col, ball_col, inner_a)

    # 树顶五角大金星
    star_d = point_in_star(u, v, 0.5, 0.275, 0.108, 0.050)
    if star_d > -0.014:
        col = blend(col, (217, 135, 0), clamp((star_d + 0.011) * 180.0))
        if star_d > -0.004:
            col = blend(col, (255, 224, 102), clamp(star_d * 200.0))

    return (col[0], col[1], col[2], mask_a * 255.0)


def render_png_bytes(size, ss=2):
    raw = bytearray()
    inv_s = 1.0 / (size * ss)
    inv_cnt = 1.0 / (ss * ss)
    for y in range(size):
        raw.append(0)  # PNG filter type 0
        for x in range(size):
            r = g = b = a = 0.0
            for sy in range(ss):
                v = (y * ss + sy + 0.5) * inv_s
                for sx in range(ss):
                    u = (x * ss + sx + 0.5) * inv_s
                    pr, pg, pb, pa = sample_pixel(u, v)
                    r += pr
                    g += pg
                    b += pb
                    a += pa
            raw.append(int(clamp(r * inv_cnt / 255.0) * 255))
            raw.append(int(clamp(g * inv_cnt / 255.0) * 255))
            raw.append(int(clamp(b * inv_cnt / 255.0) * 255))
            raw.append(int(clamp(a * inv_cnt / 255.0) * 255))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def write_ico(path, png_blobs):
    # Modern ICO supporting embedded PNGs (Windows Vista+ & electron-builder)
    header = struct.pack("<HHH", 0, 1, len(png_blobs))
    entries = bytearray()
    offset = 6 + 16 * len(png_blobs)
    for size, blob in png_blobs:
        w = 0 if size >= 256 else size
        h = 0 if size >= 256 else size
        entries += struct.pack("<BBBBHHII", w, h, 0, 0, 1, 32, len(blob), offset)
        offset += len(blob)
    with open(path, "wb") as f:
        f.write(header)
        f.write(entries)
        for _, blob in png_blobs:
            f.write(blob)


def main():
    targets = [
        ("apple-touch-icon.png", 180, 2),
        ("icon-192.png", 192, 2),
        ("icon-512.png", 512, 1),
    ]
    ico_blobs = []
    for name, sz, ss in targets:
        blob = render_png_bytes(sz, ss=ss)
        out = os.path.join(ICONS_DIR, name)
        with open(out, "wb") as f:
            f.write(blob)
        print(f"Generated {out} ({len(blob)} bytes)")

    for sz in (32, 64, 128, 256):
        ico_blobs.append((sz, render_png_bytes(sz, ss=2 if sz <= 128 else 1)))
    ico_path = os.path.join(ICONS_DIR, "icon.ico")
    write_ico(ico_path, ico_blobs)
    print(f"Generated {ico_path} ({os.path.getsize(ico_path)} bytes)")


if __name__ == "__main__":
    main()
