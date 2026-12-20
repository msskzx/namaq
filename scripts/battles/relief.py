import sys
import numpy as np
from PIL import Image

PIXELS_PER_DEGREE = 45
WEST, SOUTH, EAST, NORTH = 20, -2, 58, 48
LAND_SHADE = np.array([0.60, 0.53, 0.44])
DEEP_SEA = np.array([18, 32, 44])
SHALLOW_SEA = np.array([34, 58, 74])
QUALITY = {'light': 58, 'dark': 66}


def crop(source):
    Image.MAX_IMAGE_PIXELS = None
    whole = Image.open(source)
    if whole.width != 360 * PIXELS_PER_DEGREE:
        sys.exit(f'{source}: expected the {360 * PIXELS_PER_DEGREE} px wide Natural Earth raster, got {whole.width}')
    box = ((WEST + 180) * PIXELS_PER_DEGREE, (90 - NORTH) * PIXELS_PER_DEGREE, (EAST + 180) * PIXELS_PER_DEGREE, (90 - SOUTH) * PIXELS_PER_DEGREE)
    return whole.crop(box).convert('RGB')


def darken(light):
    rgb = np.asarray(light).astype(np.int16)
    red, green, blue = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    water = (blue > red + 6) & (blue >= green)
    shallow = ((0.3 * red + 0.59 * green + 0.11 * blue - 150).clip(0, 100) / 100.0)[..., None]
    sea = DEEP_SEA + (SHALLOW_SEA - DEEP_SEA) * shallow
    land = (rgb * LAND_SHADE).clip(0, 255)
    return Image.fromarray(np.where(water[..., None], sea, land).astype(np.uint8))


def main(source, folder):
    light = crop(source)
    light.save(f'{folder}/relief-light.webp', quality=QUALITY['light'], method=6)
    darken(light).save(f'{folder}/relief-dark.webp', quality=QUALITY['dark'], method=6)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
