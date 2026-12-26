"""Paints the valley of al-Ra'd 17 with brush strokes, once for each light, and its foam and fire as clear layers."""
import json
import math
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

W, H, SHARP = 1080, 1920, 2
SHAPE = json.loads((Path(__file__).parents[3] / "shared/scenes/live/wadiRivers.json").read_text())
HORIZON = SHAPE["horizon"]
SKY, HILLS, GROUND, WATER = range(4)
BLOB = [(-0.5, 0.25), (-0.42, -0.4), (-0.1, -0.5), (0.3, -0.42), (0.5, -0.05), (0.36, 0.4), (0, 0.5), (-0.4, 0.45)]
WET = {"storm": ["7c8f97", "3d6070", "1c3440"], "dusk": ["6d6463", "2c3f4b", "15232c"], "day": ["9fb0af", "457480", "1c3b46"], "green": ["c4cbbd", "56898d", "1f4852"]}
LIGHTS = {
    "dry": dict(sky=["141d29", "212f3d", "404f59", "74787a"], hills=["47525c", "53504a"], ground=["7a6b54", "66553c", "31281f"], river=["8b7a60", "5d4c37", "2b221a"]),
    "storm": dict(sky=["131c28", "1f2d3c", "3a4a57", "667078"], hills=["3f4a55", "4a4a48"], ground=["6f6350", "5d4d3a", "2e2720"], river=WET["storm"]),
    "day": dict(sky=["14202d", "233545", "4c616b", "98988c"], hills=["505e69", "605d53"], ground=["867859", "6e5d42", "362d23"], river=WET["day"]),
    "dusk": dict(sky=["10151f", "1a212d", "31333d", "5e4b46"], hills=["34363f", "3c3533"], ground=["4e4238", "42352b", "1f1916"], river=WET["dusk"]),
    "green": dict(sky=["152433", "294152", "618089", "cdb797"], hills=["64767c", "6f7458"], ground=["8d8a5f", "636a43", "2a3322"], river=WET["green"]),
}
FIRE = (452, 1606)
Y, X = np.mgrid[0:H, 0:W].astype(float)
DEPTH = np.clip((Y - HORIZON) / (H - HORIZON), 0, 1)


def rgb(code):
    return np.array([int(code[i : i + 2], 16) for i in (0, 2, 4)], float)


def ramp(at, stops, codes):
    colours = np.array([rgb(code) for code in codes])
    return np.stack([np.interp(at, stops, colours[:, k]) for k in range(3)], -1)


def noise(rng, columns, rows, width=W, height=H):
    grid = Image.fromarray((rng.random((rows, columns)) * 255).astype("uint8"))
    return np.asarray(grid.resize((width, height), Image.BICUBIC), float) / 255 - 0.5


def ridge(seed, base, height):
    rng, line = np.random.default_rng(seed), np.zeros(W)
    for peaks, share in ((6, 1), (13, 0.5), (29, 0.24), (60, 0.09)):
        line += share * np.interp(np.linspace(0, peaks, W), np.arange(peaks + 1), rng.random(peaks + 1))
    return HORIZON - base - height * line


def river(shape):
    rows = np.linspace(0, 1, H - HORIZON)
    knots = np.linspace(0, 1, len(shape["centre"]))
    centre, width = (np.concatenate([np.full(HORIZON, side[0]), side]) for side in (np.interp(rows, knots, shape[key]) for key in ("centre", "width")))
    soft = np.ones(25) / 25
    turn = np.convolve(np.pad(np.gradient(centre), 12, mode="edge"), soft, "valid")[:, None]
    across = (X - centre[:, None]) / (width[:, None] / 2)
    return dict(centre=centre, width=width, across=across, flow=np.arctan2(1, turn + across * np.gradient(width)[:, None] / 2))


RIVERS = [river(shape) for shape in SHAPE["rivers"]]


def dab(x, y, angle, length, width, bend=0.0):
    c, s = math.cos(angle), math.sin(angle)
    points = []
    for along, side in BLOB:
        off = side * width + bend * (1 - 4 * along * along)
        points.append(((x + c * along * length - s * off) * SHARP, (y + s * along * length + c * off) * SHARP))
    return points


def tint(colour, alpha=None):
    channels = tuple(int(v) for v in np.clip(colour, 0, 255))
    return channels if alpha is None else (*channels, int(alpha))


def ground_plan(light):
    look, rng = LIGHTS[light], np.random.default_rng(5)
    wide, mid, fine = noise(rng, 5, 10), noise(rng, 16, 28), noise(rng, 48, 60)
    height = np.clip(Y / HORIZON, 0, 1)
    colour = ramp(height, [0, 0.45, 0.8, 1], look["sky"])
    cloud = 0.35 * np.clip(noise(rng, 4, 46) * 1.6 * np.clip((height - 0.72) / 0.25, 0, 1), 0, 1)[..., None]
    colour = colour * (1 - cloud) + cloud * rgb(look["sky"][3]) * 1.12
    region, lean = np.full((H, W), SKY), 0.3 * wide
    for code, line in zip(look["hills"], (ridge(12, 8, 62), ridge(4, 4, 20))):
        inside = (Y > line) & (Y <= HORIZON)
        slope = np.convolve(np.pad(np.gradient(line), 6, mode="edge"), np.ones(13) / 13, "valid")
        fall = slope[np.clip(X + (Y - line) * 0.55 * np.sign(mid + 0.03), 0, W - 1).astype(int)]
        shaded = rgb(code) * (1 + np.clip(-fall * 0.45, -0.17, 0.13) + 0.1 * mid)[..., None]
        colour = np.where(inside[..., None], shaded, colour)
        region[inside] = HILLS
        lean = np.where(inside, np.arctan(fall) + 0.25 * mid, lean)
    below = Y > HORIZON
    haze = 0.75 * np.clip(1 - DEPTH / 0.07, 0, 1)[..., None]
    soil = ramp(DEPTH, [0, 0.35, 1], look["ground"]) * (1 + 0.35 * mid + 0.12 * fine)[..., None]
    colour = np.where(below[..., None], soil * (1 - haze) + haze * rgb(look["hills"][1]), colour)
    region[below] = GROUND
    lean = np.where(below, 0.1 * np.sin(X / 140) + 0.35 * mid, lean)
    for bed in RIVERS:
        far, bank = np.abs(bed["across"]), (0.09 + 7 / bed["width"])[:, None]
        for near, end, level in ((1 + bank * 2.2, 1 + bank * 3.6, 1.12), (1, 1 + bank * 2.2, 0.62)):
            edge = below & (far >= near) & (far < end)
            colour = np.where(edge[..., None], colour * (np.where(bed["across"] < 0, 0.86, 1.1) * level)[..., None], colour)
            lean = np.where(edge, bed["flow"], lean)
        inside = below & (far < 1)
        ripple = 1 + 0.16 * np.sin(bed["across"] * 9 + mid * 8) * np.clip(1.1 - far, 0, 1) - 0.22 * np.clip(far - 0.7, 0, 0.3) / 0.3 + 0.2 * mid
        colour = np.where(inside[..., None], ramp(DEPTH, [0, 0.3, 1], look["river"]) * ripple[..., None], colour)
        region[inside] = WATER
        lean = np.where(inside, bed["flow"], lean)
    if light == "dusk":
        glow = np.exp(-((np.hypot((X - FIRE[0]) / 1.5, Y - FIRE[1]) / 120) ** 2)) * below
        colour = colour + glow[..., None] * np.array([120, 62, 22])
    return colour.clip(0, 255), region, lean, wide


def strokes(light, colour, region, lean, wide):
    rng, laid = np.random.default_rng(6), []
    for count, size in ((7300, 2.2), (11000, 1.5), (19600, 1.0)):
        xs = rng.integers(0, W, count)
        ys = np.where(rng.random(count) < 0.62, rng.integers(HORIZON - 110, H, count), rng.integers(0, HORIZON, count))
        jitter, pick = rng.normal(size=(count, 3)), rng.random(count)
        for i in np.argsort(ys + rng.random(count) * 90):
            x, y = int(xs[i]), int(ys[i])
            kind, depth = region[y, x], DEPTH[y, x]
            length, width = [(58, 9), (17, 5), (12 + 44 * depth, 2.6 + 8 * depth), (12 + 62 * depth, 1.8 + 6 * depth)][kind]
            length *= size * (0.7 + 0.6 * pick[i])
            width *= size * 0.85
            angle = lean[y, x] + 0.08 * jitter[i, 0]
            paint = colour[y, x] * (1 + jitter[i, 1] * [0.025, 0.04, 0.06, 0.055][kind]) + np.array([1, 0, -1]) * jitter[i, 2] * 2.5
            if light == "green" and kind == GROUND and pick[i] < 0.55:
                paint = paint * 0.55 + rgb("66753f") * (1.05 - 0.55 * depth) * 0.5
            ends = [(int(y + end * math.sin(angle) * length / 2), int(x + end * math.cos(angle) * length / 2)) for end in (1, -1)]
            if any(region[min(H - 1, max(0, b)), min(W - 1, max(0, a))] != kind for b, a in ends):
                length *= 0.4
                width *= 0.6
            laid.append((kind, dab(x, y, angle, length, width, 0.1 * length * wide[y, x]), tint(paint)))
    return laid


def land(light):
    colour, region, lean, wide = ground_plan(light)
    size = (W * SHARP, H * SHARP)
    picture = Image.fromarray(colour.astype("uint8")).resize(size)
    laid = strokes(light, colour, region, lean, wide)
    for kind in (SKY, HILLS, GROUND, WATER):
        over = picture.copy()
        draw = ImageDraw.Draw(over)
        for of, points, paint in laid:
            if of == kind:
                draw.polygon(points, fill=paint)
        inside = region >= kind if kind < GROUND else region == kind
        picture.paste(over, (0, 0), Image.fromarray((inside * 255).astype("uint8")).resize(size, Image.BICUBIC))
    return picture.resize((W, H), Image.LANCZOS)


def flecks(where):
    rng, found = np.random.default_rng(9), []
    for wide, bed in enumerate(RIVERS):
        patches = noise(rng, 9, 22, 200, 600) + 0.7 * noise(rng, 20, 70, 200, 600) + 0.45 * noise(rng, 50, 200, 200, 600)
        ashore = noise(rng, 32, 64) + 0.7 * noise(rng, 74, 150)
        for _ in range(26000 if wide else 9000):
            depth = rng.random() ** 0.8
            y = HORIZON + int(depth * (H - HORIZON - 1))
            width = bed["width"][y]
            if where == "shore":
                across = rng.choice((-1, 1)) * (1 + (0.09 + 7 / width) * (0.6 + abs(rng.normal()) * 0.95))
                x = bed["centre"][y] + across * width / 2
                thick = 0.04
                if ashore[y, min(W - 1, max(0, int(x)))] + 0.16 * rng.normal() < 0.1:
                    continue
            else:
                across = rng.uniform(-0.97, 0.97)
                x = bed["centre"][y] + across * width / 2
                thick = patches[min(599, int(np.log10(1 + 9 * depth) * 599)), int((across + 1) * 99)]
                if thick + 0.07 * rng.normal() < {"foam": -0.16, "part": 0.17}[where]:
                    continue
            size = (1.5 + 6.5 * depth) * (0.5 + 0.8 * rng.random() ** 1.5)
            found.append((y, x, size, bed["flow"][y, min(W - 1, max(0, int(x)))], rng.normal(), min(1, max(0.25, (thick + 0.12) * 5))))
    return sorted(found)


def foam(where):
    cream = rgb("e4dfd0") * 0.93
    picture = Image.new("RGBA", (W * SHARP, H * SHARP), (*tint(cream * 0.75), 0))
    draw = ImageDraw.Draw(picture, "RGBA")
    spots = flecks(where)
    for y, x, size, angle, vary, _ in spots:
        draw.polygon(dab(x, y + size * 0.5, angle + 0.2 * vary, size * 2.6, size * 0.8), fill=tint(cream * 0.55 + np.array([-10, 0, 8]), 150))
    for y, x, size, angle, vary, thick in spots:
        draw.polygon(dab(x, y, angle + 0.22 * vary, size * 2.3, size * 0.62), fill=tint(cream * (0.8 + 0.1 * vary), 120 + 135 * thick))
        if vary > 0.9:
            draw.polygon(dab(x, y - size * 0.2, angle + 0.2 * vary, size * 1.3, size * 0.36), fill=tint(cream * 1.04, 255))
    return picture.resize((W, H), Image.LANCZOS)


def fire():
    rng = np.random.default_rng(3)
    picture = Image.new("RGBA", (W * SHARP, H * SHARP), (58, 42, 32, 0))
    draw = ImageDraw.Draw(picture)
    x0, y0 = FIRE

    def put(x, y, angle, length, width, paint):
        draw.polygon(dab(x, y, angle, length, width), fill=tint(paint, 255))

    for _ in range(26):
        a = rng.uniform(0, 2 * math.pi)
        put(x0 + 58 * math.cos(a), y0 + 20 * math.sin(a) + 6, rng.normal() * 0.3, 24, 14, rgb("3a322d") * (1.1 + 0.5 * (math.sin(a) < 0)))
    for _ in range(230):
        up = rng.random()
        flame = rgb("d9702a") * (1 - up) + rgb("e9b45c") * up if rng.random() < 0.7 else rgb("8e3a1e")
        put(x0 + rng.normal() * 24 * (1 - up * 0.5), y0 + 4 - up * 46, -math.pi / 2 + rng.normal() * 0.25, 18 * (1.2 - up), 7 * (1.2 - up), flame)
    rim = y0 - 34
    for _ in range(420):
        down, side = rng.random(), rng.uniform(-1, 1)
        clay = rgb("4a3a32") * (1.05 + 0.5 * max(0, down - 0.55)) + np.array([60, 24, 4]) * max(0, down - 0.5)
        put(x0 + side * 46 * (1 - down**2.2 * 0.62), rim + down * 34 + 5 * (1 - side * side), 0.12 * side, 15, 6, clay)
    for count, reach, rise, code in ((170, (42, 10), 0, "d99a3e"), (110, (30, 6.5), 3, "8f7a5c")):
        for _ in range(count):
            a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
            put(x0 + reach[0] * r * math.cos(a), rim - rise + reach[1] * r * math.sin(a), rng.normal() * 0.3, 10, 4.5, rgb(code) * (0.95 + 0.11 * rng.normal()))
    return picture.resize((W, H), Image.LANCZOS)


LAYERS = {**{light: (land, light) for light in LIGHTS}, **{where: (foam, where) for where in ("foam", "part", "shore")}, "fire": (fire, None)}


def save(name, folder):
    make, of = LAYERS[name]
    picture = make(of) if of else make()
    if name in LIGHTS:
        picture.save(f"{folder}/{name}.webp", quality=80, method=6)
        return name, dict(box=[0, 0, W, H], veil=[round(float(v)) for v in np.asarray(picture)[:700].mean((0, 1))])
    box = picture.getchannel("A").point(lambda a: 255 if a > 3 else 0).getbbox()
    picture.crop(box).save(f"{folder}/{name}.webp", quality=78, method=6)
    return name, dict(box=list(box))


if __name__ == "__main__":
    with Pool() as pool:
        made = dict(pool.starmap(save, [(name, sys.argv[1]) for name in LAYERS]))
    cover = Image.open(f"{sys.argv[1]}/day.webp").convert("RGBA")
    cover.alpha_composite(Image.open(f"{sys.argv[1]}/foam.webp").convert("RGBA"), tuple(made["foam"]["box"][:2]))
    cover.convert("RGB").resize((720, 1280), Image.LANCZOS).save(f"{sys.argv[1]}/cover.png")
    Path(sys.argv[1], "painted.json").write_text(json.dumps(made))
