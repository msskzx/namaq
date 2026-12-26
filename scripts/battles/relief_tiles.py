import json
import math
import os
import sys
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool

import numpy as np
import shapefile
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion, distance_transform_edt, gaussian_filter, label, map_coordinates, shift

Image.MAX_IMAGE_PIXELS = None

TERRAIN_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
LAND_URL = 'https://naciscdn.org/naturalearth/10m/physical/{name}.zip'
COLOUR_URL = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography/july/world.topo.200407.3x21600x21600.{part}.jpg'
COLOUR_PARTS = ('C1', 'C2')
COLOUR_PER_DEGREE = 240
COLOUR_BOX = (18, -4, 60, 60)
DAM_LAKES = (
    (29.8, 21, 33.6, 24.1),
    (43, 32.4, 44.1, 34.5),
    (37.7, 35.6, 39.3, 38),
    (38.1, 38.2, 39.15, 38.7),
    (38.1, 38.55, 40, 39.1),
)
DRAWN_DAM_LAKES = ('Lake Razazah', 'Koka Reservoir', 'Masinga Res.')
WATER_RED = 75
SILT_PIXELS = 120
SHORE_PIXELS = 4
FILL_BLUR = 4
RIVER_COLOUR = (104, 97, 68)
RIVER_PIXELS = 3
DOWNLOAD_TRIES = 6
LAND = ('ne_10m_land', 'ne_10m_minor_islands')
LAKES = ('ne_10m_lakes',)

HEIGHT_ZOOM = 6
RUGGED_REACH = 7
PLAIN_METRES = 45
MEASURED_ON = (31, 17.5, 54.8, 31)
SHEETS = (
    ('sand', 0.62), ('sand', 0.86),
    ('hills', 0.62), ('hills', 0.82), ('hills', 0.93),
)
GREEN_FROM = 9.5
DEEP_GREEN_FROM = 17
VALLEY_GREEN_FROM = 3.5
SMALLEST_SHEET = 260
SMALLEST_GREEN = 60
SMALLEST_HOLE = 200
SEA_STEPS = (7, 17, 34)
NEAR_SHORE = 6

RIVER_WIDTHS = {1: 1, 2: 1, 3: 0.9, 4: 0.9, 6: 0.5, 7: 0.5, 8: 0.36}
CANALS = ('Suez Canal', 'Ismailiya Canal', 'Volga-Don Canal')
UNNAMED_CANALS = (1159124021,)
RIVER_WIDTH = 3.4

GRAIN = 1024
TILE_MARGIN = 1 / 16
SHARPER = 2
COLOURS = {
    'dark': {
        'sea': ('#35606a', '#2a4f5e', '#20404f', '#183241'), 'river': '#4d8c9c', 'edge': 0.16, 'shadow': 0.42,
        'land': ('#85704f', '#7d6241', '#735135', '#6c533a', '#594030', '#463229', '#4b5632', '#36472a'),
    },
    'light': {
        'sea': ('#7fb0ab', '#5d9599', '#437b86', '#33667a'), 'river': '#5d9da6', 'edge': 0.38, 'shadow': 0.3,
        'land': ('#e3c48f', '#dcb079', '#d09a63', '#c49a6d', '#a97c5a', '#8a6350', '#8d9a5a', '#66803f'),
    },
}
QUALITY = {'light': 80, 'dark': 80}


def download(url, path):
    if os.path.exists(path):
        return
    part = f'{path}.{os.getpid()}'
    for attempt in range(DOWNLOAD_TRIES):
        try:
            urllib.request.urlretrieve(url, part)
            os.replace(part, path)
            return
        except OSError as error:
            if attempt == DOWNLOAD_TRIES - 1:
                sys.exit(f'{url}: {error}')


def mercator_x(lon, zoom):
    return (lon + 180) / 360 * 2 ** zoom * 256


def mercator_y(lat, zoom):
    r = np.radians(lat)
    return (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * 2 ** zoom * 256


def heights(cache, box, width, height, zoom):
    west, south, east, north = box
    xs = mercator_x(west + (np.arange(width) + 0.5) * (east - west) / width, zoom)
    ys = mercator_y(north - (np.arange(height) + 0.5) * (north - south) / height, zoom)
    x0, x1, y0, y1 = int(xs.min() // 256), int(xs.max() // 256), int(ys.min() // 256), int(ys.max() // 256)
    path = lambda x, y: f'{cache}/{zoom}-{x}-{y}.png'
    with ThreadPoolExecutor(16) as pool:
        list(pool.map(lambda cell: download(TERRAIN_URL.format(z=zoom, x=cell[0], y=cell[1]), path(*cell)),
                      [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]))

    def metres(x, y):
        rgb = np.asarray(Image.open(path(x, y)).convert('RGB')).astype(np.float32)
        return rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768

    block = np.vstack([np.hstack([metres(x, y) for x in range(x0, x1 + 1)]) for y in range(y0, y1 + 1)])
    px, py = np.meshgrid(xs - x0 * 256, ys - y0 * 256)
    return map_coordinates(block, [py - 0.5, px - 0.5], order=1, mode='nearest')


def shapes(cache, name):
    folder = f'{cache}/{name}'
    if not os.path.exists(folder):
        download(LAND_URL.format(name=name), f'{folder}.zip')
        with zipfile.ZipFile(f'{folder}.zip') as packed:
            packed.extractall(folder)
    for each in shapefile.Reader(f'{folder}/{name}').shapeRecords():
        starts = [*each.shape.parts, len(each.shape.points)]
        yield each.record.as_dict(), [each.shape.points[start:end] for start, end in zip(starts, starts[1:])]


def rings(cache, name):
    for record, parts in shapes(cache, name):
        if record.get('featurecla') == 'Reservoir' or record.get('name') in DRAWN_DAM_LAKES:
            continue
        yield from parts


def coverage(cache, box, width, height, names):
    west, south, east, north = box
    drawn = Image.new('L', (width * 2, height * 2), 0)
    for name in names:
        for ring in rings(cache, name):
            lons, lats = zip(*ring)
            if max(lons) < west or min(lons) > east or max(lats) < south or min(lats) > north:
                continue
            signed = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))
            points = [((x - west) / (east - west) * drawn.width, (north - y) / (north - south) * drawn.height) for x, y in ring]
            ImageDraw.Draw(drawn).polygon(points, fill=255 if signed < 0 else 0)
    return np.asarray(drawn.resize((width, height), Image.BOX)).astype(np.float32) / 255


def drain_dam_lakes(cache, colour):
    for west, south, east, north in DAM_LAKES:
        rows = slice(round((COLOUR_BOX[3] - north) * COLOUR_PER_DEGREE), round((COLOUR_BOX[3] - south) * COLOUR_PER_DEGREE))
        cols = slice(round((west - COLOUR_BOX[0]) * COLOUR_PER_DEGREE), round((east - COLOUR_BOX[0]) * COLOUR_PER_DEGREE))
        land = colour[rows, cols].astype(np.float32)
        green = binary_dilation(land[..., 0] < WATER_RED, iterations=SILT_PIXELS, mask=land[..., 1] >= land[..., 0])
        water = binary_dilation(green, iterations=SHORE_PIXELS)
        dry = filled(land, ~water)
        dry = np.stack([gaussian_filter(dry[..., band], FILL_BLUR) for band in range(3)], -1)
        river = Image.new('L', (water.shape[1], water.shape[0]), 0)
        for line in rings(cache, 'ne_10m_rivers_lake_centerlines'):
            points = [((lon - west) * COLOUR_PER_DEGREE, (north - lat) * COLOUR_PER_DEGREE) for lon, lat in line]
            ImageDraw.Draw(river).line(points, fill=255, width=RIVER_PIXELS)
        flow = gaussian_filter(np.asarray(river).astype(np.float32) / 255, 1)[..., None]
        dry = dry * (1 - flow) + np.array(RIVER_COLOUR) * flow
        colour[rows, cols] = np.where(water[..., None], dry, land).astype(np.uint8)


def cut_colour(cache):
    cut = f'{cache}/blue-marble.npy'
    if os.path.exists(cut):
        return
    west, south, east, north = COLOUR_BOX
    halves = []
    for part, top in zip(COLOUR_PARTS, (90, 0)):
        path = f'{cache}/blue-marble-{part}.jpg'
        download(COLOUR_URL.format(part=part), path)
        rows = [(top - lat) * COLOUR_PER_DEGREE for lat in (min(north, top), max(south, top - 90))]
        halves.append(np.asarray(Image.open(path).crop((west * COLOUR_PER_DEGREE, rows[0], east * COLOUR_PER_DEGREE, rows[1])).convert('RGB')))
    colour = np.vstack(halves)
    drain_dam_lakes(cache, colour)
    np.save(cut, colour)


def ground_colour(cache, box, width, height):
    west, south, east, north = box
    whole = np.load(f'{cache}/blue-marble.npy', mmap_mode='r')
    left, right = [(lon - COLOUR_BOX[0]) * COLOUR_PER_DEGREE for lon in (west, east)]
    top, bottom = [(COLOUR_BOX[3] - lat) * COLOUR_PER_DEGREE for lat in (north, south)]
    x0, y0 = max(0, int(left) - 3), max(0, int(top) - 3)
    near = Image.fromarray(np.ascontiguousarray(whole[y0:int(bottom) + 4, x0:int(right) + 4]))
    return np.asarray(near.resize((width, height), Image.BICUBIC, box=(left - x0, top - y0, right - x0, bottom - y0))).astype(np.float32)


def filled(colour, keep):
    if keep.all() or not keep.any():
        return colour
    _, (rows, cols) = distance_transform_edt(~keep, return_indices=True)
    return colour[rows, cols]


def noise(shape, reach, seed):
    grain = gaussian_filter(np.random.default_rng(seed).standard_normal(shape).astype(np.float32), reach, mode='wrap')
    return grain / grain.std()


def without_specks(sheet, smallest, smallest_hole):
    for value, least in ((False, smallest_hole), (True, smallest)):
        patches, count = label((sheet > 0) == value)
        small = np.isin(patches, 1 + np.flatnonzero(np.bincount(patches.ravel(), minlength=count + 1)[1:] < least))
        around = binary_dilation(small, iterations=3) & (small | (patches == 0))
        sheet = np.where(around, np.minimum(sheet, -0.2) if value else np.maximum(sheet, 0.2), sheet)
    return gaussian_filter(sheet, 1).astype(np.float32)


def measure(cache, extent, per_degree):
    west, south, east, north = extent
    width, height = (east - west) * per_degree, (north - south) * per_degree
    shape = (height, width)
    land = coverage(cache, extent, width, height, LAND) * (1 - coverage(cache, extent, width, height, LAKES)) > 0.5
    inland = binary_erosion(land, iterations=2).astype(np.float32)
    blurred = lambda values, reach: gaussian_filter(values * inland, reach) / (gaussian_filter(inland, reach) + 1e-3)
    red, green, blue = np.moveaxis(255 * (ground_colour(cache, extent, width, height) / 255) ** 0.72, -1, 0)
    ground = np.maximum(heights(cache, extent, width, height, HEIGHT_ZOOM), 0)
    middle = blurred(ground, RUGGED_REACH)
    rugged = np.sqrt(np.maximum(blurred((ground - middle) ** 2, RUGGED_REACH), 0))
    leaves = green - (red * 0.62 + blue * 0.38)
    kinds = {'sand': blurred(red - blue, 10), 'hills': np.log1p(rugged)}
    x0, x1 = [round((lon - west) * per_degree) for lon in MEASURED_ON[::2]]
    y0, y1 = [round((north - lat) * per_degree) for lat in (MEASURED_ON[3], MEASURED_ON[1])]
    sample = np.zeros(shape, bool)
    sample[y0:y1, x0:x1] = land[y0:y1, x0:x1]
    sheets = []
    for seed, (kind, share) in enumerate(SHEETS):
        spread = kinds[kind][sample].std()
        torn = kinds[kind] / spread + noise(shape, 6.5, seed) * 0.12
        sheets.append(without_specks(torn - np.quantile(torn[sample], share), SMALLEST_SHEET, SMALLEST_HOLE))
    valley = np.where(rugged < PLAIN_METRES, blurred(leaves, 1.6) - VALLEY_GREEN_FROM, -9)
    wide = blurred(leaves, 2.4)
    sheets.append(without_specks(np.maximum(wide + noise(shape, 4, 20) * 1.2 - GREEN_FROM, valley), SMALLEST_GREEN, SMALLEST_HOLE))
    sheets.append(without_specks(wide + noise(shape, 4, 21) * 1.2 - DEEP_GREEN_FROM, SMALLEST_GREEN, SMALLEST_HOLE))
    offshore = (distance_transform_edt(~land) + noise(shape, 9, 22) * 3).astype(np.float32)
    return {'sheets': sheets, 'offshore': offshore, 'extent': extent, 'per_degree': per_degree}


def rivers(cache, box, width, height, thickness):
    west, south, east, north = box
    drawn = Image.new('L', (width * 2, height * 2), 0)
    pen = ImageDraw.Draw(drawn)
    for record, parts in shapes(cache, 'ne_10m_rivers_lake_centerlines'):
        canal = record.get('name') in CANALS or record['ne_id'] in UNNAMED_CANALS
        if canal or record['scalerank'] not in RIVER_WIDTHS:
            continue
        across = max(1.2, thickness * RIVER_WIDTHS[record['scalerank']]) * 2
        for line in parts:
            points = [((lon - west) / (east - west) * drawn.width, (north - lat) / (north - south) * drawn.height) for lon, lat in line]
            pen.line(points, fill=255, width=round(across), joint='curve')
            for x, y in (points[0], points[-1]):
                pen.ellipse([x - across / 2, y - across / 2, x + across / 2, y + across / 2], fill=255)
    return np.asarray(drawn.resize((width, height), Image.BOX)).astype(np.float32) / 255


def near(field, measured, box, width, height):
    west, _, _, north = measured['extent']
    per_degree = measured['per_degree']
    xs = (box[0] - west + (np.arange(width) + 0.5) * (box[2] - box[0]) / width) * per_degree - 0.5
    ys = (north - box[3] + (np.arange(height) + 0.5) * (box[3] - box[1]) / height) * per_degree - 0.5
    x0, y0 = max(0, int(xs[0]) - 3), max(0, int(ys[0]) - 3)
    cut = field[y0:int(ys[-1]) + 5, x0:int(xs[-1]) + 5]
    return map_coordinates(cut, np.meshgrid(ys - y0, xs - x0, indexing='ij'), order=3, mode='nearest').astype(np.float32)


def moved(mask, down, left):
    return shift(mask.astype(np.float32), (down, -left), order=1, mode='nearest')


def shadow_of(mask, depth):
    return gaussian_filter(moved(mask, depth, depth * 0.7), depth * 0.7) * (1 - mask)


def rgb(colour):
    return np.array([int(colour[at:at + 2], 16) for at in (1, 3, 5)], np.float32)


def paper_grain(width, height, left, top):
    shape = (GRAIN, GRAIN)
    grain = noise(shape, 1.2, 30) * 0.018 + noise(shape, 5, 31) * 0.012
    return 1 + grain[np.ix_((np.arange(height) + top) % GRAIN, (np.arange(width) + left) % GRAIN)]


def render(cache, measured, box, width, height):
    west, south, east, north = box
    pixel = width / (east - west) / measured['per_degree']
    zoom = pixel / SHARPER
    depth = SHARPER * (2.2 if zoom < 1.5 else 3.4)
    rim = SHARPER
    ground = coverage(cache, box, width, height, LAND) * (1 - coverage(cache, box, width, height, LAKES))
    land = ground > 0.5
    shore = distance_transform_edt(~land) / pixel
    offshore = near(measured['offshore'], measured, box, width, height)
    offshore = np.where(shore < NEAR_SHORE, np.minimum(offshore, shore + 3), offshore)
    sheets = [land] + [(near(sheet, measured, box, width, height) > 0) & land for sheet in measured['sheets']]
    water = rivers(cache, box, width, height, RIVER_WIDTH * SHARPER * zoom ** 0.55) * land
    grain = paper_grain(width, height, round((west - measured['extent'][0]) * width / (east - west)), round((measured['extent'][3] - north) * width / (east - west)))
    drops = [shadow_of(sheet, depth * 1.5 if sheet is land else depth) for sheet in sheets]
    rims = [np.clip(sheet - moved(sheet, rim, rim * 0.6), 0, 1) for sheet in sheets]
    lip = gaussian_filter(moved(1 - water, depth * 0.45, depth * 0.3), 0.6 * SHARPER)[..., None]
    foot = np.clip(moved(water, rim, rim) - water, 0, 1)
    pictures = {}
    for theme, look in COLOURS.items():
        drawn = np.empty((height, width, 3), np.float32)
        drawn[:] = rgb(look['sea'][0])
        for step, colour in zip(SEA_STEPS, look['sea'][1:]):
            drawn[offshore > step] = rgb(colour)
        shade = np.zeros((height, width), np.float32)
        light = np.zeros((height, width), np.float32)
        for sheet, drop, edge, colour in zip(sheets, drops, rims, look['land']):
            drawn[sheet] = rgb(colour)
            over = ~land if sheet is land else land
            strength = look['shadow'] * (1.7 if sheet is land else 1)
            shade = np.maximum(np.where(sheet, 0, shade), drop * strength * over)
            light = np.where(sheet, edge, light)
        shade, light = shade * (1 - water), np.maximum(light * (1 - water), foot * 0.9)
        drawn *= 1 - shade[..., None]
        drawn += (255 - drawn) * (light * look['edge'])[..., None]
        drawn = drawn * (1 - water[..., None]) + rgb(look['river']) * (1 - 0.38 * lip) * water[..., None]
        pictures[theme] = Image.fromarray(np.clip(drawn * grain[..., None], 0, 255).astype(np.uint8))
    return pictures


def save(picture, theme, size, path):
    picture.resize(size, Image.LANCZOS).save(path, quality=QUALITY[theme], method=6)


def draw_base(cache, maps, measured):
    west, south, east, north = measured['extent']
    width, height = (east - west) * measured['per_degree'], (north - south) * measured['per_degree']
    for theme, picture in render(cache, measured, measured['extent'], width * SHARPER, height * SHARPER).items():
        save(picture, theme, (width, height), f'{maps}/relief-{theme}.webp')


def draw_tile(cache, maps, measured, size, tile):
    west, south, east, north = tile['box']
    margin = (east - west) * TILE_MARGIN
    drawn, edge = size * SHARPER, int(size * SHARPER * TILE_MARGIN)
    box = (west - margin, south - margin, east + margin, north + margin)
    for theme, picture in render(cache, measured, box, drawn + edge * 2, drawn + edge * 2).items():
        save(picture.crop((edge, edge, edge + drawn, edge + drawn)), theme, (size, size), f"{maps}/tiles/{theme}/{tile['key']}.webp")


def main(cache, maps, size):
    asked = json.load(sys.stdin)
    os.makedirs(cache, exist_ok=True)
    for theme in COLOURS:
        os.makedirs(f'{maps}/tiles/{theme}', exist_ok=True)
    cut_colour(cache)
    measured = measure(cache, asked['extent'], asked['perDegree'])
    draw_base(cache, maps, measured)
    with Pool() as pool:
        pool.starmap(draw_tile, [(cache, maps, measured, size, tile) for tile in asked['tiles']], chunksize=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
