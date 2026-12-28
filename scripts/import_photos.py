"""Turns the three picture sheets in scripts/photo-sheets/ into app assets.

  portraits.png  3 x 3 grid  -> assets/avatars/<person>.jpg
  photos.png     2 x 5 grid  -> assets/media/<name>.jpg
  doodles.png    line art    -> assets/wallpaper_light.jpg and wallpaper_dark.jpg

The sheets can be replaced by larger versions of the same pictures: grid lines
are found again automatically, so only this script has to be run.

Run:  python scripts/import_photos.py      (needs Pillow and numpy)
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SHEETS = ROOT / "scripts" / "photo-sheets"
ASSETS = ROOT / "assets"

# Row by row, left to right.
PORTRAITS = ["me", "emma", "liam", "sofia", "noah", "mia", "omar", "lina", "daniel"]
PHOTOS = ["sunset", "beach", "coffee", "flowers", "mountains", "whiteboard", "notes", "city", "desert", "forest"]

AVATAR_SIZE = (640, 640)
PHOTO_SIZE = (1200, 900)
WALLPAPER_SIZE = (1080, 1920)


def grid_lines(pixels, count, axis):
    """Edges of `count` cells along an axis: the strongest seam near each even split."""
    length = pixels.shape[axis]
    change = np.abs(np.diff(pixels, axis=axis)).sum(axis=2).mean(axis=1 - axis)
    lines = [0]
    for i in range(1, count):
        middle, reach = length * i // count, max(4, length // 60)
        lines.append(middle - reach + int(np.argmax(change[middle - reach : middle + reach])) + 1)
    return lines + [length]


def cut(sheet, columns, rows):
    pixels = np.asarray(sheet).astype(np.int32)
    xs, ys = grid_lines(pixels, columns, 1), grid_lines(pixels, rows, 0)
    trim = max(2, round(sheet.width / columns / 75))  # drop the blended pixels next to a seam
    for r in range(rows):
        for c in range(columns):
            yield sheet.crop((xs[c] + trim, ys[r] + trim, xs[c + 1] - trim, ys[r + 1] - trim))


def smooth_edges(image, steps):
    """Mean curvature flow: smooths along edges, not across them, so an enlarged edge loses its stairs."""
    p = np.asarray(image).astype(np.float32)
    for _ in range(steps):
        q = np.pad(p, ((1, 1), (1, 1), (0, 0)), mode="edge")
        up, down, left, right = q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]
        dx, dy = (right - left) / 2, (down - up) / 2
        dxx, dyy = right + left - 2 * p, down + up - 2 * p
        dxy = (q[2:, 2:] + q[:-2, :-2] - q[2:, :-2] - q[:-2, 2:]) / 4
        p = p + 0.2 * (dxx * dy**2 - 2 * dx * dy * dxy + dyy * dx**2) / (dx**2 + dy**2 + 1)
    return Image.fromarray(np.clip(p, 0, 255).astype(np.uint8))


def fill(image, size):
    """Centre-crops to the target shape, then resizes. Enlarged pictures get smooth, sharp edges."""
    width, height = image.size
    target = size[0] / size[1]
    if width / height > target:
        new = round(height * target)
        image = image.crop(((width - new) // 2, 0, (width - new) // 2 + new, height))
    else:
        new = round(width / target)
        image = image.crop((0, (height - new) // 2, width, (height - new) // 2 + new))
    if size[0] / image.width <= 1.2:
        return image.resize(size, Image.LANCZOS)
    image = image.resize(size, Image.BICUBIC)
    image = smooth_edges(image, steps=round(size[0] / width * 7))
    return image.filter(ImageFilter.UnsharpMask(radius=3, percent=90, threshold=2))


def soft_gradient(size, colors):
    """Four colour clouds that melt into each other, like Telegram's default wallpaper."""
    width, height = size
    points = [(0.80, 0.10), (0.35, 0.25), (0.20, 0.90), (0.65, 0.75)]
    y, x = np.mgrid[0:height, 0:width]
    x, y = x / width, y / height
    total, blend = np.zeros((height, width, 1)), np.zeros((height, width, 3))
    for (px, py), color in zip(points, colors):
        weight = np.clip(0.95 - np.hypot(x - px, y - py), 0.02, None)[..., None] ** 4
        total += weight
        blend += weight * np.array(color)
    return blend / total


def line_mask(size):
    """The doodles as 0..1 line strength, with edges sharpened after enlarging."""
    art = Image.open(SHEETS / "doodles.png").convert("L")
    width, height = art.size
    scale = max(size[0] / width, size[1] / height)
    art = art.resize((round(width * scale), round(height * scale)), Image.BICUBIC)
    left, top = (art.width - size[0]) // 2, (art.height - size[1]) // 2
    ink = 1 - np.asarray(art.crop((left, top, left + size[0], top + size[1]))) / 255
    t = np.clip((ink - 0.30) / 0.35, 0, 1)
    return (t * t * (3 - 2 * t))[..., None]


def wallpaper(name, colors, ink, strength):
    base = soft_gradient(WALLPAPER_SIZE, colors)
    mask = line_mask(WALLPAPER_SIZE) * strength
    mixed = base * (1 - mask) + np.array(ink) * mask
    mixed += np.random.default_rng(7).uniform(-0.8, 0.8, mixed.shape)  # hides colour banding
    Image.fromarray(np.clip(mixed, 0, 255).astype(np.uint8)).save(ASSETS / f"{name}.jpg", quality=88)


def save_picture(job):
    picture, size, path = job
    fill(picture, size).save(path, quality=87)


if __name__ == "__main__":
    portraits = cut(Image.open(SHEETS / "portraits.png").convert("RGB"), 3, 3)
    photos = cut(Image.open(SHEETS / "photos.png").convert("RGB"), 2, 5)
    jobs = [(p, AVATAR_SIZE, ASSETS / "avatars" / f"{n}.jpg") for n, p in zip(PORTRAITS, portraits)]
    jobs += [(p, PHOTO_SIZE, ASSETS / "media" / f"{n}.jpg") for n, p in zip(PHOTOS, photos)]
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(save_picture, jobs))
    # Day colours: default wallpaper of Telegram Android 12.2.0 (see docs/VISUAL_REFERENCE.md).
    wallpaper("wallpaper_light", [(0xDB, 0xDD, 0xBB), (0x6B, 0xA5, 0x87), (0xD5, 0xD8, 0x8D), (0x88, 0xB8, 0x84)], (38, 78, 48), 0.26)
    wallpaper("wallpaper_dark", [(24, 37, 51), (17, 27, 38), (22, 35, 49), (14, 22, 31)], (134, 168, 200), 0.15)
    print("Pictures imported.")
