"""Gouache: every colour is laid with a brush stroke that follows the thing it paints."""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

WORK = Path(sys.argv[1])
LIGHTS = {light["name"]: light["t"] for light in json.loads((Path(__file__).parent / "lights.json").read_text())}
W, H, FINE = 1080, 1920, 2
SKYLINE, ROAD_X, SIDE = 1464, 572, 100
SKY, MOUNTAIN, GROUND, ROAD = range(4)
PASSES = ((6000, 2.3), (9000, 1.6), (12000, 1.0))
DAB = ((-0.5, 0.25), (-0.42, -0.4), (-0.1, -0.5), (0.3, -0.42), (0.5, -0.05), (0.36, 0.4), (0, 0.5), (-0.4, 0.45))


def between(night, day, t):
    a, b = (np.array([int(colour[i : i + 2], 16) for i in (1, 3, 5)], float) for colour in (night, day))
    return a + (b - a) * t


def picture(name):
    return np.asarray(Image.open(WORK / f"{name}.png").convert("RGB"))


def broad_planes(light, solid):
    """The lit side, the side in shade and one tone between them, as a painter blocks them in."""
    level = gaussian_filter(np.where(solid > 0, light, 0), 6.5) / np.maximum(gaussian_filter(solid, 6.5), 1e-3)
    dark, bright = np.percentile(level[solid > 0], [36, 54])
    step = lambda edge: np.clip((level - edge) / 0.012 + 0.5, 0, 1)
    return 0.42 * step(dark) + 0.58 * step(bright)


def with_mountains(name, t, peaks):
    flat, mask = picture(name).astype(float), picture(f"{name}-mask").copy()
    tall = peaks["light"].shape[0]
    lit, shaded, air = between("#4d6777", "#b08478", t), between("#33495a", "#5f5c78", t), flat[SKYLINE - 6, 20]
    colour = shaded + (lit - shaded) * broad_planes(peaks["light"], peaks["solid"])[..., None]
    down = np.arange(tall)[:, None] / tall
    haze = np.clip(0.10 * peaks["far"] + 0.16 * np.clip((down - 0.72) / 0.28, 0, 1) ** 1.4, 0, 0.8)[..., None]
    solid, rows = peaks["solid"][..., None], slice(SKYLINE - tall, SKYLINE)
    flat[rows] = flat[rows] * (1 - solid) + (colour * (1 - haze) + air * haze) * solid
    mask[rows] = np.where(solid > 0, np.array([255, 0, 0]), mask[rows])
    x = np.arange(W) - SIDE
    for height, wave, phase, tone in ((13, 0.011, 0.4, 0.55), (8, 0.019, 2.1, 0.25)):
        edge = SKYLINE - 1 - (height * (0.55 + 0.3 * np.sin(x * wave + phase) + 0.2 * np.sin(x * wave * 2.7 + phase * 3))).clip(1).astype(int)
        grass = flat[SKYLINE + 10, 20] * (1 - tone * 0.8) + (shaded * 0.8 + air * 0.2) * tone * 0.8
        for column in range(W):
            foot = slice(edge[column], SKYLINE + 2)
            flat[foot, column] = grass
            mask[foot, column] = np.where(mask[foot, column, 2:3] > 127, mask[foot, column], [0, 255, 0])
    regions = np.where(mask[..., 0] > 127, MOUNTAIN, np.where(mask[..., 1] > 127, GROUND, np.where(mask[..., 2] > 127, ROAD, SKY)))
    return flat.astype("uint8"), regions


def wandering(random, cells):
    grid = (random.random((cells * 2, cells)).astype(np.float32) * 255).astype("uint8")
    return np.asarray(Image.fromarray(grid).resize((W, H), Image.BICUBIC), np.float32) / 255 - 0.5


def strokes(flat, regions, lean):
    random = np.random.default_rng(5)
    slow, quick = wandering(random, 5), wandering(random, 14)
    tall = lean.shape[0]
    for count, coarse in PASSES:
        xs, ys = random.integers(0, W, count), random.integers(0, H, count)
        order = np.argsort(ys + random.random(count) * 160)
        jitter, size = random.normal(size=(count, 3)), random.random((count, 2))
        for i in order:
            x, y = int(xs[i]), int(ys[i])
            region, near = regions[y, x], min(1, max(0, (y - SKYLINE) / (H - SKYLINE + 260)))
            stretch = 0.7 + 0.6 * size[i, 0]
            if region == SKY:
                angle, long, wide = 0.32 * slow[y, x] + 0.10 * jitter[i, 0], 54 * stretch, 9.5
            elif region == MOUNTAIN:
                falls = 1 if lean[min(tall - 1, max(0, y - SKYLINE + tall)), x] < 1.571 else -1
                angle, long, wide = falls * (0.62 + 0.25 * size[i, 1]), 15 * stretch * 0.72, 4.6 * 0.72
            elif region == GROUND:
                aside = (0.75 if x < ROAD_X else -0.75) * min(1, abs(x - ROAD_X) / 420) * near**0.5
                angle, long, wide = aside + 0.3 * quick[y, x] + 0.10 * jitter[i, 0], (9 + 40 * near) * stretch, 2.4 + 8 * near
            else:
                angle, long, wide = math.atan2(y - SKYLINE + 1, x - ROAD_X) + 0.05 * jitter[i, 0], (8 + 42 * near) * stretch, (1.8 + 7.5 * near) * 0.8
            long, wide = long * coarse, wide * coarse
            bright = 1 + jitter[i, 1] * (0.03, 0.045, 0.055, 0.035)[region]
            warm = jitter[i, 2] * (2.2, 3, 3, 2.2)[region]
            colour = (flat[y, x].astype(float) * bright + np.array([warm, 0, -warm])).clip(0, 255).astype(int)
            across, down = math.cos(angle), math.sin(angle)
            bow = 0.10 * long * slow[y, x] * 2
            ends = (regions[min(H - 1, max(0, int(y + k * down * long / 2))), min(W - 1, max(0, int(x + k * across * long / 2)))] for k in (1, -1))
            if any(end != region for end in ends):
                if region == MOUNTAIN:
                    long, wide = long * 2.2, wide * 1.4
                long, wide = long * 0.4, wide * (0.45 if region == ROAD else 0.7)
            bent = [(p * long, e * wide + bow * (1 - 4 * p * p)) for p, e in DAB]
            yield region, [((x + across * a - down * b) * FINE, (y + down * a + across * b) * FINE) for a, b in bent], tuple(colour)


def smooth(mask):
    return Image.fromarray((mask * 255).astype("uint8")).resize((W * FINE, H * FINE), Image.BICUBIC)


def painted(name, t, peaks):
    """Far to near, each thing whole before the next, so the sky never bites into the ridge line."""
    flat, regions = with_mountains(name, t, peaks)
    under = Image.fromarray(flat).resize((W * FINE, H * FINE))
    done, dabs = under.copy(), list(strokes(flat, regions, peaks["lean"]))
    for group in ((SKY,), (MOUNTAIN,), (GROUND, ROAD)):
        layer = under.copy()
        pen = ImageDraw.Draw(layer)
        for region, points, colour in dabs:
            if region in group:
                pen.polygon(points, fill=colour)
        done.paste(layer, (0, 0), smooth(regions >= group[0]))
    return done.resize((W, H), Image.LANCZOS), regions


def paint(name):
    peaks = dict(np.load(WORK / "peaks.npz"))
    land, _ = painted(name, LIGHTS[name], peaks)
    land.save(WORK / f"land-{name}.webp", quality=93, method=6)
    walked, regions = painted(f"{name}-road", LIGHTS[name], peaks)
    edge = Image.fromarray(((regions == ROAD) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.6))
    walked.putalpha(edge)
    box = edge.getbbox()
    walked.crop(box).save(WORK / f"road-{name}.webp", quality=93, method=6)
    whole = land.copy()
    whole.paste(walked, (0, 0), edge)
    whole.save(WORK / f"{name}.png")
    veil = np.asarray(land.crop((0, 0, W, 1000)), float).mean((0, 1))
    return name, {"road": box, "veil": [round(v) for v in veil]}


if __name__ == "__main__":
    with Pool() as pool:
        (WORK / "painted.json").write_text(json.dumps(dict(pool.map(paint, LIGHTS))))
