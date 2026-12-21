import json
import math
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, map_coordinates

TERRAIN_ZOOM = 9
TERRAIN_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
BASE_PER_DEGREE = 45
RELIEF_WEST, RELIEF_NORTH = 20, 58
SUN_AZIMUTH = math.radians(315)
SUN_ALTITUDE = math.radians(45)
RELIEF_GAIN = 1.6
SHADOW_FLOOR = 0.35
COLOUR_MARGIN = 16
SEA_REACH = 3
SEA_BLUR = 6
LAND_BLUR = 1.5
METRES_PER_DEGREE = 111320
QUALITY = {'light': 58, 'dark': 66}


def mercator_x(lon):
    return (lon + 180) / 360 * 2 ** TERRAIN_ZOOM * 256


def mercator_y(lat):
    r = np.radians(lat)
    return (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * 2 ** TERRAIN_ZOOM * 256


class Terrain:
    def __init__(self, cache):
        self.cache = cache
        self.held = {}
        os.makedirs(cache, exist_ok=True)

    def fetch_all(self, cells):
        def one(cell):
            path = f'{self.cache}/{TERRAIN_ZOOM}-{cell[0]}-{cell[1]}.png'
            if not os.path.exists(path):
                urllib.request.urlretrieve(TERRAIN_URL.format(z=TERRAIN_ZOOM, x=cell[0], y=cell[1]), path)
        with ThreadPoolExecutor(16) as pool:
            list(pool.map(one, cells))

    def cell(self, x, y):
        if (x, y) not in self.held:
            rgb = np.asarray(Image.open(f'{self.cache}/{TERRAIN_ZOOM}-{x}-{y}.png').convert('RGB')).astype(np.float32)
            self.held[(x, y)] = rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
        return self.held[(x, y)]

    def heights(self, lons, lats):
        px, py = np.meshgrid(mercator_x(lons), mercator_y(lats))
        x0, y0 = int(px.min() // 256), int(py.min() // 256)
        x1, y1 = int(px.max() // 256), int(py.max() // 256)
        block = np.vstack([np.hstack([self.cell(x, y) for x in range(x0, x1 + 1)]) for y in range(y0, y1 + 1)])
        return map_coordinates(block, [py - y0 * 256, px - x0 * 256], order=1, mode='nearest')


def cells_for(box):
    west, south, east, north = box
    xs = range(int(mercator_x(west) // 256), int(mercator_x(east) // 256) + 1)
    ys = range(int(mercator_y(north) // 256), int(mercator_y(south) // 256) + 1)
    return [(x, y) for x in xs for y in ys]


def shade(heights, per_degree, latitude):
    dy, dx = np.gradient(heights, METRES_PER_DEGREE / per_degree, METRES_PER_DEGREE * math.cos(math.radians(latitude)) / per_degree)
    slope = np.arctan(RELIEF_GAIN * np.hypot(dx, dy))
    aspect = np.arctan2(-dx, dy)
    light = np.sin(SUN_ALTITUDE) * np.cos(slope) + np.cos(SUN_ALTITUDE) * np.sin(slope) * np.cos(SUN_AZIMUTH - aspect)
    return SHADOW_FLOOR + (1 - SHADOW_FLOOR) * np.clip(light, 0, 1) / np.sin(SUN_ALTITUDE)


def is_water(rgb):
    red, green, blue = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return (blue > red + 6) & (blue >= green)


def filled(colour, keep):
    _, (rows, cols) = distance_transform_edt(~keep, return_indices=True)
    return colour[rows, cols]


def upscale(field, box, pixels):
    image = Image.fromarray(np.clip(field, 0, 255).astype(np.uint8))
    return np.asarray(image.resize((pixels, pixels), Image.BICUBIC, box=box)).astype(np.float32)


def render(tile, terrain, bases, size, deepest, out):
    level = tile['level']
    pixels = size * 2 ** (deepest - level)
    per_degree = BASE_PER_DEGREE * 2 ** deepest
    west, south, east, north = tile['box']
    step = 1 / per_degree
    lons = west + (np.arange(-1, pixels + 1) + 0.5) * step
    lats = north - (np.arange(-1, pixels + 1) + 0.5) * step
    heights = terrain.heights(lons, lats)
    light = shade(heights, per_degree, (south + north) / 2)[1:-1, 1:-1]
    left, top = int((west - RELIEF_WEST) * BASE_PER_DEGREE) - COLOUR_MARGIN, int((RELIEF_NORTH - north) * BASE_PER_DEGREE) - COLOUR_MARGIN
    right, bottom = int(math.ceil((east - RELIEF_WEST) * BASE_PER_DEGREE)) + COLOUR_MARGIN, int(math.ceil((RELIEF_NORTH - south) * BASE_PER_DEGREE)) + COLOUR_MARGIN
    inside = ((west - RELIEF_WEST) * BASE_PER_DEGREE - left, (RELIEF_NORTH - north) * BASE_PER_DEGREE - top,
              (east - RELIEF_WEST) * BASE_PER_DEGREE - left, (RELIEF_NORTH - south) * BASE_PER_DEGREE - top)
    crops = {theme: np.asarray(base.crop((left, top, right, bottom))).astype(np.float32) for theme, base in bases.items()}
    sea = is_water(crops['light'].astype(np.int16))
    near_sea = binary_dilation(sea, iterations=SEA_REACH) if sea.any() else sea
    water = (heights[1:-1, 1:-1] <= 0) & (upscale(near_sea[..., None].repeat(3, 2) * 255.0, inside, pixels)[..., 0] > 127)
    for theme, colour in crops.items():
        land = upscale(gaussian_filter(filled(colour, ~sea) if (~sea).any() else colour, (LAND_BLUR, LAND_BLUR, 0)), inside, pixels)
        water_colour = gaussian_filter(filled(colour, sea) if sea.any() else colour, (SEA_BLUR, SEA_BLUR, 0))
        drawn = np.where(water[..., None], upscale(water_colour, inside, pixels), np.clip(land * light[..., None], 0, 255))
        Image.fromarray(drawn.astype(np.uint8)).resize((size, size), Image.LANCZOS).save(f"{out}/{theme}/{tile['key']}.webp", quality=QUALITY[theme], method=6)


def main(cache, maps, pixels):
    tiles = json.load(sys.stdin)
    bases = {theme: Image.open(f'{maps}/relief-{theme}.webp').convert('RGB') for theme in QUALITY}
    terrain = Terrain(cache)
    deepest = max(tile['level'] for tile in tiles)
    terrain.fetch_all(sorted({cell for tile in tiles for cell in cells_for(tile['box'])}))
    for theme in QUALITY:
        os.makedirs(f'{maps}/tiles/{theme}', exist_ok=True)
    for tile in tiles:
        render(tile, terrain, bases, pixels, deepest, f'{maps}/tiles')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
