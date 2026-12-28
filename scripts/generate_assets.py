"""
Draws the group and channel avatars, the paper-plane logo and the app icons.
Portraits, photos and wallpapers come from scripts/import_photos.py.

Run:  python scripts/generate_assets.py
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
AVATARS = ROOT / "assets" / "avatars"
ICONS = ROOT / "assets" / "icons"
ASSETS = ROOT / "assets"

for folder in (AVATARS, ICONS):
    folder.mkdir(parents=True, exist_ok=True)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vertical_gradient(size, top, bottom):
    w, h = size
    img = Image.new("RGB", size, top)
    draw = ImageDraw.Draw(img)
    for y in range(h):
        draw.line([(0, y), (w, y)], fill=lerp(top, bottom, y / max(h - 1, 1)))
    return img


# ---------------------------------------------------------------- avatars --
AVATAR_SIZE = 640  # avatars open full width on the profile screens
SCALE = 3


class ScaledDraw:
    """ImageDraw that multiplies every coordinate, so shapes are drawn 3x larger and smoothed when resized."""

    def __init__(self, img):
        self._draw = ImageDraw.Draw(img)

    def __getattr__(self, method):
        target = getattr(self._draw, method)

        def grow(v):
            if isinstance(v, (int, float)):
                return v * SCALE
            return [grow(x) for x in v] if isinstance(v, list) else tuple(grow(x) for x in v)

        def call(xy, *args, **kwargs):
            for key in ("width", "radius"):
                if key in kwargs:
                    kwargs[key] = int(kwargs[key] * SCALE)
            return target(grow(xy), *args, **kwargs)

        return call


def draw_symbol_avatar(name, top, bottom, painter):
    s = 512
    img = vertical_gradient((s * SCALE, s * SCALE), top, bottom)
    painter(ScaledDraw(img), s)
    img.resize((AVATAR_SIZE, AVATAR_SIZE), Image.LANCZOS).save(AVATARS / f"{name}.jpg", quality=88)


def paint_book(d, s):
    d.polygon([(110, 150), (256, 190), (256, 390), (110, 350)], fill=(255, 255, 255))
    d.polygon([(402, 150), (256, 190), (256, 390), (402, 350)], fill=(235, 240, 250))
    for i in range(5):
        y = 215 + i * 30
        d.line([(135, y - 8), (235, y + 18)], fill=(150, 170, 200), width=6)


def paint_code(d, s):
    d.rounded_rectangle([96, 120, 416, 380], radius=24, fill=(30, 40, 55))
    d.line([(170, 200), (130, 250), (170, 300)], fill=(120, 220, 160), width=16)
    d.line([(342, 200), (382, 250), (342, 300)], fill=(120, 220, 160), width=16)
    d.line([(280, 180), (232, 320)], fill=(240, 200, 90), width=16)


def paint_news(d, s):
    d.rounded_rectangle([120, 130, 392, 390], radius=20, fill=(255, 255, 255))
    d.rectangle([150, 160, 362, 210], fill=(230, 90, 80))
    for i in range(5):
        d.rectangle([150, 235 + i * 30, 362 - (i % 2) * 60, 250 + i * 30], fill=(170, 175, 185))


def paint_leaf(d, s):
    d.ellipse([150, 120, 362, 390], fill=(255, 255, 255))
    d.line([(256, 140), (256, 380)], fill=(80, 160, 90), width=12)
    for i in range(4):
        y = 190 + i * 45
        d.line([(256, y + 30), (200, y)], fill=(80, 160, 90), width=8)
        d.line([(256, y + 30), (312, y)], fill=(80, 160, 90), width=8)


def paint_camera(d, s):
    d.rounded_rectangle([110, 170, 402, 370], radius=30, fill=(255, 255, 255))
    d.rectangle([200, 140, 312, 180], fill=(255, 255, 255))
    d.ellipse([196, 210, 316, 330], fill=(60, 70, 90))
    d.ellipse([226, 240, 286, 300], fill=(140, 180, 230))


def paint_ball(d, s):
    d.ellipse([136, 136, 376, 376], fill=(255, 255, 255))
    d.regular_polygon((256, 256, 50), 5, fill=(40, 40, 45))
    for a in range(5):
        ang = math.radians(a * 72 - 90)
        x, y = 256 + 105 * math.cos(ang), 256 + 105 * math.sin(ang)
        d.regular_polygon((x, y, 26), 5, rotation=36, fill=(40, 40, 45))


# --------------------------------------------------------- logo & icons --
def paper_plane(d, cx, cy, r, color):
    """Original paper-plane mark (a simple folded-paper polygon)."""
    pts_body = [(cx - 0.55 * r, cy + 0.02 * r), (cx + 0.55 * r, cy - 0.42 * r), (cx + 0.32 * r, cy + 0.50 * r)]
    d.polygon(pts_body, fill=color)
    shade = tuple(max(c - 40, 0) for c in color)
    d.polygon([(cx - 0.12 * r, cy + 0.18 * r), (cx + 0.55 * r, cy - 0.42 * r), (cx - 0.05 * r, cy + 0.45 * r)], fill=shade)


def logo(size, file, background=True, plane=(255, 255, 255)):
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if background:
        circle = vertical_gradient((s, s), (66, 170, 230), (34, 130, 200)).convert("RGBA")
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, s - 1, s - 1], fill=255)
        img.paste(circle, (0, 0), mask)
    paper_plane(d, s / 2 - s * 0.02, s / 2, s * 0.42, plane)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(file)


def app_icon():
    s = 1024
    img = vertical_gradient((s, s), (66, 170, 230), (34, 130, 200)).convert("RGBA")
    d = ImageDraw.Draw(img)
    paper_plane(d, s / 2 - 20, s / 2, s * 0.36, (255, 255, 255))
    img.convert("RGB").save(ASSETS / "icon.png")
    fg = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    paper_plane(ImageDraw.Draw(fg), s / 2 - 16, s / 2, s * 0.26, (255, 255, 255))
    fg.save(ASSETS / "android-icon-foreground.png")
    mono = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    paper_plane(ImageDraw.Draw(mono), s / 2 - 16, s / 2, s * 0.26, (0, 0, 0))
    mono.save(ASSETS / "android-icon-monochrome.png")
    vertical_gradient((s, s), (66, 170, 230), (34, 130, 200)).save(ASSETS / "android-icon-background.png")
    logo(512, ASSETS / "splash-icon.png")
    logo(48, ASSETS / "favicon.png")


if __name__ == "__main__":
    draw_symbol_avatar("study_group", (120, 170, 240), (70, 110, 210), paint_book)
    draw_symbol_avatar("dev_team", (110, 210, 170), (40, 150, 120), paint_code)
    draw_symbol_avatar("campus_news", (250, 160, 110), (230, 100, 80), paint_news)
    draw_symbol_avatar("green_tips", (150, 210, 120), (80, 160, 90), paint_leaf)
    draw_symbol_avatar("photo_daily", (190, 150, 240), (130, 90, 210), paint_camera)
    draw_symbol_avatar("football_club", (110, 190, 120), (40, 130, 70), paint_ball)
    logo(240, ICONS / "logo.png")
    app_icon()
    print("Assets generated.")
