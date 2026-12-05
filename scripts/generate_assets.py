"""
Generates every bundled image used by the prototype (avatars, shared media,
chat wallpaper, logo and app icons). All images are drawn procedurally here,
so they are original, fictional and free of third-party licences.

Run:  python scripts/generate_assets.py
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
AVATARS = ROOT / "assets" / "avatars"
MEDIA = ROOT / "assets" / "media"
ICONS = ROOT / "assets" / "icons"
ASSETS = ROOT / "assets"

for folder in (AVATARS, MEDIA, ICONS):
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
AVATAR_SPECS = [
    # file, background top, background bottom, skin, hair, shirt, hair style
    ("emma", (255, 179, 128), (240, 110, 90), (241, 194, 160), (92, 54, 36), (66, 133, 200), "long"),
    ("liam", (126, 200, 227), (60, 140, 200), (224, 172, 135), (40, 30, 25), (230, 230, 235), "short"),
    ("sofia", (190, 160, 230), (130, 100, 200), (198, 140, 105), (30, 22, 20), (240, 200, 80), "bun"),
    ("noah", (160, 220, 150), (80, 170, 110), (250, 214, 185), (210, 160, 80), (50, 60, 80), "short"),
    ("mia", (255, 210, 120), (245, 160, 60), (141, 96, 70), (20, 15, 12), (210, 70, 90), "long"),
    ("omar", (140, 190, 240), (70, 110, 190), (205, 150, 110), (25, 20, 18), (120, 170, 90), "beard"),
    ("lina", (250, 170, 200), (220, 100, 150), (236, 188, 150), (120, 60, 30), (70, 70, 80), "long"),
    ("daniel", (180, 200, 210), (110, 130, 150), (232, 180, 140), (90, 60, 40), (200, 80, 60), "short"),
    ("me", (120, 190, 240), (60, 130, 210), (226, 176, 140), (35, 28, 24), (40, 50, 70), "short"),
]


def draw_person(spec):
    name, top, bottom, skin, hair, shirt, style = spec
    s = 512
    img = vertical_gradient((s, s), top, bottom)
    d = ImageDraw.Draw(img)
    cx = s // 2
    # shoulders / shirt
    d.ellipse([cx - 190, 360, cx + 190, 700], fill=shirt)
    # neck
    d.rectangle([cx - 38, 290, cx + 38, 380], fill=skin)
    # long hair behind the head
    if style == "long":
        d.rounded_rectangle([cx - 120, 130, cx + 120, 400], radius=110, fill=hair)
    # head
    d.ellipse([cx - 100, 120, cx + 100, 340], fill=skin)
    # hair on top
    if style == "bun":
        d.ellipse([cx - 45, 60, cx + 45, 150], fill=hair)
    d.chord([cx - 106, 105, cx + 106, 300], start=180, end=360, fill=hair)
    if style == "beard":
        d.chord([cx - 100, 200, cx + 100, 345], start=0, end=180, fill=hair)
        d.ellipse([cx - 60, 255, cx + 60, 300], fill=skin)
    # eyes and smile
    for ex in (cx - 40, cx + 40):
        d.ellipse([ex - 10, 225, ex + 10, 245], fill=(40, 35, 35))
    d.arc([cx - 40, 250, cx + 40, 300], start=20, end=160, fill=(150, 60, 60), width=6)
    img = img.resize((256, 256), Image.LANCZOS)
    img.save(AVATARS / f"{name}.jpg", quality=88)


def draw_symbol_avatar(name, top, bottom, painter):
    s = 512
    img = vertical_gradient((s, s), top, bottom)
    painter(ImageDraw.Draw(img), s)
    img.resize((256, 256), Image.LANCZOS).save(AVATARS / f"{name}.jpg", quality=88)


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


# ------------------------------------------------------------------ media --
def media_sunset():
    img = vertical_gradient((1200, 900), (255, 140, 90), (255, 210, 140))
    d = ImageDraw.Draw(img)
    d.ellipse([480, 380, 720, 620], fill=(255, 240, 200))
    sea = vertical_gradient((1200, 400), (60, 90, 150), (20, 40, 80))
    img.paste(sea, (0, 520))
    for i in range(12):
        y = 540 + i * 28
        d.line([(520 - i * 6, y), (680 + i * 6, y)], fill=(255, 200, 150), width=4)
    return img


def media_mountains():
    img = vertical_gradient((1200, 900), (150, 200, 240), (220, 235, 250))
    d = ImageDraw.Draw(img)
    d.polygon([(0, 700), (300, 260), (560, 700)], fill=(110, 120, 140))
    d.polygon([(300, 260), (360, 350), (240, 350)], fill=(250, 250, 255))
    d.polygon([(380, 700), (760, 200), (1150, 700)], fill=(90, 100, 125))
    d.polygon([(760, 200), (830, 300), (690, 300)], fill=(250, 250, 255))
    d.rectangle([0, 680, 1200, 900], fill=(90, 150, 90))
    for x in range(30, 1200, 70):
        d.polygon([(x, 700), (x + 25, 610), (x + 50, 700)], fill=(40, 100, 60))
    return img


def media_city():
    img = vertical_gradient((1200, 900), (30, 30, 70), (110, 70, 140))
    d = ImageDraw.Draw(img)
    rnd = random.Random(7)
    for _ in range(80):
        x, y = rnd.randint(0, 1200), rnd.randint(0, 400)
        d.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 230))
    x = 0
    while x < 1200:
        w, h = rnd.randint(70, 150), rnd.randint(250, 620)
        d.rectangle([x, 900 - h, x + w, 900], fill=(25, 25, 45))
        for wy in range(900 - h + 20, 880, 34):
            for wx in range(x + 12, x + w - 12, 26):
                if rnd.random() > 0.45:
                    d.rectangle([wx, wy, wx + 12, wy + 16], fill=(255, 215, 120))
        x += w + 8
    return img


def media_forest():
    img = vertical_gradient((1200, 900), (190, 225, 200), (120, 180, 140))
    d = ImageDraw.Draw(img)
    rnd = random.Random(3)
    for layer, color in enumerate([(90, 150, 110), (60, 120, 80), (35, 90, 55)]):
        for i in range(14):
            x = rnd.randint(-50, 1200)
            base = 600 + layer * 110
            h = rnd.randint(260, 420)
            d.polygon([(x - 70, base), (x, base - h), (x + 70, base)], fill=color)
            d.rectangle([x - 8, base, x + 8, base + 40], fill=(80, 55, 35))
    return img


def media_desert():
    img = vertical_gradient((1200, 900), (250, 200, 120), (255, 235, 190))
    d = ImageDraw.Draw(img)
    d.ellipse([850, 120, 1010, 280], fill=(255, 250, 220))
    d.chord([-300, 500, 900, 1300], start=180, end=360, fill=(225, 160, 90))
    d.chord([400, 560, 1600, 1300], start=180, end=360, fill=(205, 135, 70))
    d.rectangle([300, 520, 316, 640], fill=(60, 120, 70))
    d.rectangle([270, 560, 300, 572], fill=(60, 120, 70))
    d.rectangle([270, 530, 282, 572], fill=(60, 120, 70))
    return img


def media_coffee():
    img = vertical_gradient((1200, 900), (205, 170, 140), (160, 120, 95))
    d = ImageDraw.Draw(img)
    d.ellipse([330, 230, 870, 770], fill=(250, 250, 250))
    d.ellipse([400, 300, 800, 700], fill=(120, 70, 40))
    d.ellipse([520, 420, 680, 580], fill=(215, 170, 120))
    d.rounded_rectangle([860, 420, 960, 520], radius=40, outline=(250, 250, 250), width=24)
    return img


def media_whiteboard():
    img = Image.new("RGB", (1200, 900), (245, 246, 248))
    d = ImageDraw.Draw(img)
    d.rectangle([60, 60, 1140, 840], outline=(180, 185, 195), width=12)
    boxes = [(140, 160, 420, 300), (480, 160, 760, 300), (820, 160, 1080, 300), (480, 520, 760, 660)]
    for b in boxes:
        d.rounded_rectangle(b, radius=20, outline=(60, 120, 200), width=8)
    d.line([(420, 230), (480, 230)], fill=(60, 120, 200), width=8)
    d.line([(760, 230), (820, 230)], fill=(60, 120, 200), width=8)
    d.line([(620, 300), (620, 520)], fill=(220, 80, 80), width=8)
    return img


def media_beach():
    img = vertical_gradient((1200, 900), (120, 200, 250), (200, 235, 255))
    d = ImageDraw.Draw(img)
    sea = vertical_gradient((1200, 260), (40, 160, 200), (30, 120, 170))
    img.paste(sea, (0, 420))
    d.rectangle([0, 680, 1200, 900], fill=(245, 220, 170))
    d.line([(260, 690), (330, 380)], fill=(120, 85, 50), width=20)
    for a in (-60, -20, 20, 60, 100):
        ang = math.radians(a - 90)
        d.line([(330, 380), (330 + 160 * math.cos(ang), 380 + 90 * math.sin(ang) + 60)],
               fill=(40, 140, 70), width=18)
    return img


def media_flowers():
    img = vertical_gradient((1200, 900), (180, 220, 150), (110, 170, 100))
    d = ImageDraw.Draw(img)
    rnd = random.Random(11)
    colors = [(240, 90, 110), (250, 200, 70), (230, 140, 220), (255, 255, 255)]
    for _ in range(40):
        x, y = rnd.randint(40, 1160), rnd.randint(200, 860)
        c = rnd.choice(colors)
        d.line([(x, y), (x, y + 80)], fill=(60, 120, 50), width=6)
        for a in range(0, 360, 60):
            px = x + 22 * math.cos(math.radians(a))
            py = y + 22 * math.sin(math.radians(a))
            d.ellipse([px - 16, py - 16, px + 16, py + 16], fill=c)
        d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=(250, 220, 80))
    return img


def media_notes():
    img = Image.new("RGB", (1200, 900), (250, 248, 235))
    d = ImageDraw.Draw(img)
    for y in range(120, 880, 48):
        d.line([(60, y), (1140, y)], fill=(170, 200, 230), width=3)
    d.line([(160, 0), (160, 900)], fill=(230, 120, 120), width=4)
    rnd = random.Random(5)
    for y in range(140, 860, 48):
        x = 200
        while x < rnd.randint(700, 1100):
            w = rnd.randint(40, 140)
            d.line([(x, y + 22), (x + w, y + 22)], fill=(50, 60, 90), width=6)
            x += w + 24
    return img


MEDIA_SPECS = {
    "sunset": media_sunset,
    "mountains": media_mountains,
    "city": media_city,
    "forest": media_forest,
    "desert": media_desert,
    "coffee": media_coffee,
    "whiteboard": media_whiteboard,
    "beach": media_beach,
    "flowers": media_flowers,
    "notes": media_notes,
}


# ---------------------------------------------------------- wallpaper ----
def corner_gradient(size, tl, tr, br, bl):
    """Smooth blend of four corner colours (like Telegram's default gradient wallpaper)."""
    w, h = size
    small = Image.new("RGB", (2, 2))
    small.putdata([tl, tr, bl, br])
    return small.resize((w, h), Image.BILINEAR)


def doodle_wallpaper(name, bg_top, bg_bottom, ink, alpha, corners=None):
    w, h = 720, 1280
    if corners:
        base = corner_gradient((w, h), *corners).convert("RGBA")
    else:
        base = vertical_gradient((w, h), bg_top, bg_bottom).convert("RGBA")
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rnd = random.Random(21)
    color = ink + (alpha,)
    for gy in range(0, h + 80, 90):
        for gx in range(0, w + 80, 90):
            x = gx + rnd.randint(-20, 20) + (45 if (gy // 90) % 2 else 0)
            y = gy + rnd.randint(-20, 20)
            kind = rnd.randint(0, 5)
            if kind == 0:
                d.ellipse([x - 14, y - 14, x + 14, y + 14], outline=color, width=3)
            elif kind == 1:
                d.regular_polygon((x, y, 16), 5, rotation=rnd.randint(0, 70), outline=color, width=3)
            elif kind == 2:
                d.rounded_rectangle([x - 16, y - 11, x + 16, y + 11], radius=6, outline=color, width=3)
                d.line([(x - 6, y + 11), (x - 12, y + 19)], fill=color, width=3)
            elif kind == 3:
                d.arc([x - 16, y - 16, x + 16, y + 16], start=200, end=340, fill=color, width=3)
                d.ellipse([x - 7, y - 6, x - 3, y - 2], fill=color)
                d.ellipse([x + 3, y - 6, x + 7, y - 2], fill=color)
            elif kind == 4:
                d.polygon([(x - 16, y + 4), (x + 16, y - 12), (x + 2, y + 16)], outline=color, width=3)
            else:
                d.line([(x - 14, y), (x + 14, y)], fill=color, width=3)
                d.line([(x, y - 14), (x, y + 14)], fill=color, width=3)
    out = Image.alpha_composite(base, layer).convert("RGB")
    out.save(ASSETS / f"{name}.jpg", quality=85)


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
    for spec in AVATAR_SPECS:
        draw_person(spec)
    draw_symbol_avatar("study_group", (120, 170, 240), (70, 110, 210), paint_book)
    draw_symbol_avatar("dev_team", (110, 210, 170), (40, 150, 120), paint_code)
    draw_symbol_avatar("campus_news", (250, 160, 110), (230, 100, 80), paint_news)
    draw_symbol_avatar("green_tips", (150, 210, 120), (80, 160, 90), paint_leaf)
    draw_symbol_avatar("photo_daily", (190, 150, 240), (130, 90, 210), paint_camera)
    draw_symbol_avatar("football_club", (110, 190, 120), (40, 130, 70), paint_ball)
    for name, fn in MEDIA_SPECS.items():
        fn().save(MEDIA / f"{name}.jpg", quality=82)
    # Corner colours of Telegram Android's default wallpaper (12.2.0: #DBDDBB, #6BA587, #D5D88D, #88B884).
    doodle_wallpaper("wallpaper_light", None, None, (40, 70, 40), 45,
                     corners=((0xDB, 0xDD, 0xBB), (0x6B, 0xA5, 0x87), (0xD5, 0xD8, 0x8D), (0x88, 0xB8, 0x84)))
    doodle_wallpaper("wallpaper_dark", (21, 32, 44), (14, 22, 31), (120, 150, 180), 30)
    logo(240, ICONS / "logo.png")
    app_icon()
    print("Assets generated.")
