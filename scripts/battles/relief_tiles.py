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
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, map_coordinates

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
DRAWN_DAM_LAKES = ('Lake Razazah',)
WATER_RED = 75
SILT_PIXELS = 120
SHORE_PIXELS = 4
FILL_BLUR = 4
RIVER_COLOUR = (104, 97, 68)
RIVER_PIXELS = 3
DOWNLOAD_TRIES = 6

BASE_ZOOM = 5
BASE_GAIN = 5
TILE_ZOOM = {1: 8, 2: 9, 3: 9}
TILE_GAIN = 2.2
TILE_MARGIN = 1 / 16

SUNS = ((315, 0.6), (270, 0.15), (360, 0.15), (225, 0.1))
SUN_ALTITUDE = math.radians(42)
SHADE_STRENGTH = 0.75
METRES_PER_DEGREE = 111320

DEEPEST_SEA = 2500
SEA_ZOOM = 8
CASPIAN = (46.4, 36.3)
CASPIAN_DEPTH = 250
SEA = {'dark': ((36, 64, 80), (15, 30, 44)), 'light': ((176, 208, 214), (122, 166, 186))}
QUALITY = {'light': 62, 'dark': 70}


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


def shade(ground, per_degree, latitude, gain):
    metres = METRES_PER_DEGREE / per_degree
    dy, dx = np.gradient(ground, metres, metres * math.cos(math.radians(latitude)))
    slope = np.arctan(gain * np.hypot(dx, dy))
    aspect = np.arctan2(-dx, dy)
    light = 0
    for azimuth, weight in SUNS:
        lit = math.sin(SUN_ALTITUDE) * np.cos(slope) + math.cos(SUN_ALTITUDE) * np.sin(slope) * np.cos(math.radians(azimuth) - aspect)
        light = light + weight * np.clip(lit, 0, 1) / math.sin(SUN_ALTITUDE)
    return light


def rings(cache, name):
    folder = f'{cache}/{name}'
    if not os.path.exists(folder):
        download(LAND_URL.format(name=name), f'{folder}.zip')
        with zipfile.ZipFile(f'{folder}.zip') as packed:
            packed.extractall(folder)
    for each in shapefile.Reader(f'{folder}/{name}').shapeRecords():
        record = each.record.as_dict()
        if record.get('featurecla') == 'Reservoir' or record.get('name') in DRAWN_DAM_LAKES:
            continue
        starts = [*each.shape.parts, len(each.shape.points)]
        for start, end in zip(starts, starts[1:]):
            yield each.shape.points[start:end]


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


def toned(colour, theme):
    if theme == 'dark':
        grey = colour.mean(-1, keepdims=True)
        return 155 * (np.clip(grey + (colour - grey) * 0.95, 1, 255) / 255) ** 0.8 * np.array([1, 0.98, 0.96])
    bright = 255 * (colour / 255) ** 0.72
    grey = bright.mean(-1, keepdims=True)
    return grey + (bright - grey) * 0.9


def sea_colour(floor, theme):
    depth = (np.clip(-gaussian_filter(floor, 2), 0, DEEPEST_SEA) / DEEPEST_SEA)[..., None] ** 0.45
    shallow, deep = (np.array(rgb) for rgb in SEA[theme])
    return shallow * (1 - depth) + deep * depth


def render(cache, box, width, height, zoom, gain):
    west, south, east, north = box
    ground = heights(cache, box, width, height, zoom)
    land = coverage(cache, box, width, height, ('ne_10m_land', 'ne_10m_minor_islands')) * (1 - coverage(cache, box, width, height, ('ne_10m_lakes',)))
    smooth_near_sea = np.where(gaussian_filter(land, 1.5) > 0.9, ground, gaussian_filter(ground, 3))
    light = shade(np.maximum(smooth_near_sea, 1), width / (east - west), (south + north) / 2, gain)
    colour = ground_colour(cache, box, width, height)
    colour = filled(colour, (gaussian_filter(land, 3) > 0.97) & (colour.sum(-1) > 120))
    lons = np.linspace(west, east, width)[None]
    lats = np.linspace(north, south, height)[:, None]
    seabed = ground if zoom <= SEA_ZOOM else heights(cache, box, width, height, SEA_ZOOM)
    floor = np.where(land > 0.5, 0, np.where((lons > CASPIAN[0]) & (lats > CASPIAN[1]), -CASPIAN_DEPTH, seabed))
    pictures = {}
    for theme in QUALITY:
        lit = np.clip(toned(colour, theme) * (1 + (light - 1) * SHADE_STRENGTH)[..., None], 0, 255)
        drawn = lit * land[..., None] + sea_colour(floor, theme) * (1 - land[..., None])
        pictures[theme] = Image.fromarray(np.clip(drawn, 0, 255).astype(np.uint8))
    return pictures


def save(picture, theme, size, path):
    picture.resize(size, Image.LANCZOS).save(path, quality=QUALITY[theme], method=6)


def draw_base(cache, maps, extent, per_degree):
    west, south, east, north = extent
    width, height = (east - west) * per_degree, (north - south) * per_degree
    for theme, picture in render(cache, extent, width * 2, height * 2, BASE_ZOOM, BASE_GAIN).items():
        save(picture, theme, (width, height), f'{maps}/relief-{theme}.webp')


def draw_tile(cache, maps, size, tile):
    west, south, east, north = tile['box']
    margin = (east - west) * TILE_MARGIN
    drawn, edge = size * 2, int(size * 2 * TILE_MARGIN)
    box = (west - margin, south - margin, east + margin, north + margin)
    for theme, picture in render(cache, box, drawn + edge * 2, drawn + edge * 2, TILE_ZOOM[tile['level']], TILE_GAIN).items():
        save(picture.crop((edge, edge, edge + drawn, edge + drawn)), theme, (size, size), f"{maps}/tiles/{theme}/{tile['key']}.webp")


def main(cache, maps, size):
    asked = json.load(sys.stdin)
    os.makedirs(cache, exist_ok=True)
    for theme in QUALITY:
        os.makedirs(f'{maps}/tiles/{theme}', exist_ok=True)
    cut_colour(cache)
    draw_base(cache, maps, asked['extent'], asked['perDegree'])
    with Pool() as pool:
        pool.starmap(draw_tile, [(cache, maps, size, tile) for tile in asked['tiles']], chunksize=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
