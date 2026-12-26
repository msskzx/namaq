"""The mountains: a small terrain cut by its own streams, lit from the left and seen from the valley."""
import sys

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom

ACROSS, DEEP = 560, 280
WIDTH, TALL, SIDE = 1080, 300, 100
SEED = 5


def noise(cells, seed, u, v):
    grid = np.random.default_rng(seed).random((cells + 4, cells * 2 + 5))
    return map_coordinates(grid, [v + 1.5, u + 1.5], order=3, mode="wrap")


def layered(x, z, cells, seed, octaves, ridged=False, bend=(0, 0)):
    total, size, weight = 0, 1, 1
    for k in range(octaves):
        value = noise(cells * 2**k, seed + k, (x + bend[0]) * cells * 2**k, (z + bend[1]) * cells * 2**k)
        if ridged:
            value = (1 - abs(2 * value - 1)) ** 2
            total = total + size * value * weight
            weight = np.clip(value * 1.6, 0, 1)
        else:
            total = total + size * (value - 0.5)
        size *= 0.5
    return total


def hill(x, z, height, cx, wide, cz, deep):
    return height * np.exp(-(((x - cx) / wide) ** 2) - ((z - cz) / deep) ** 2)


def cut_by_streams(height, random):
    base = height.copy()
    index = np.arange(ACROSS * DEEP).reshape(DEEP, ACROSS)
    for _ in range(14):
        rough = height + 1e-5 * random.random(height.shape)
        around = np.pad(rough, 1, constant_values=9)
        steepest, below = np.zeros_like(height), index.copy()
        for dz in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dz or dx:
                    fall = (rough - around[1 + dz : DEEP + 1 + dz, 1 + dx : ACROSS + 1 + dx]) / np.hypot(dz, dx)
                    more = fall > steepest
                    steepest = np.where(more, fall, steepest)
                    below = np.where(more, index + dz * ACROSS + dx, below)
        water, below = np.ones(ACROSS * DEEP), below.ravel()
        for i in np.argsort(-rough.ravel()):
            if below[i] != i:
                water[below[i]] += water[i]
        height = height - np.minimum(0.55 * water.reshape(height.shape) ** 0.45 * steepest * 0.12, steepest * 0.6)
        height = gaussian_filter(height, 0.45) + 0.004 * base
    return np.clip(height, 0, None)


def terrain():
    x, z = np.meshgrid(np.arange(ACROSS) / DEEP, np.arange(DEEP) / DEEP)
    bend = 0.10 * layered(x, z, 3, 40, 5), 0.10 * layered(x, z, 3, 60, 5)
    ridges = layered(x, z, 3, SEED, 6, True, bend)
    ridges = (ridges - ridges.min()) / (ridges.max() - ridges.min())
    u = x / 2
    shape = hill(u, z, 1.0, 0.535, 0.12, 0.60, 0.26) + hill(u, z, 0.40, 0.17, 0.19, 0.72, 0.24)
    shape = shape + hill(u, z, 0.36, 0.92, 0.16, 0.76, 0.24) + 0.22 * np.exp(-(((z - 0.88) / 0.14) ** 2))
    height = shape * (0.42 + 0.75 * ridges) + 0.25 * shape * layered(x, z, 4, 90, 4)
    height = height * np.clip(z / 0.25, 0, 1) ** 1.2
    return gaussian_filter(zoom(cut_by_streams(height, np.random.default_rng(8)), (3, 3.2), order=3), 1.1)


def seen_from_valley(height):
    deep, across = height.shape
    along_z, along_x = np.gradient(gaussian_filter(height, 3.2) * 300)
    normal = np.stack([-along_x, -along_z, np.ones_like(height)], -1)
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    sun = np.array([-0.86, -0.20, 0.34])
    shade = np.clip((normal @ (sun / np.linalg.norm(sun))) * 0.5 + 0.5, 0, 1)
    span = WIDTH - 2 * SIDE - 1
    column = np.round((1 - abs(1 - abs((np.arange(WIDTH) - SIDE) / span))) * (across - 1)).astype(int)
    light, far, solid, lean = (np.zeros((TALL, WIDTH)) for _ in range(4))
    top = height.max()
    for k in range(deep - 1, -1, -1):
        rows = TALL - 1 - (height[k, column] / top * 158 + (k / deep) * 12)
        for c in np.flatnonzero(height[k, column] > 0.004 * top):
            down = slice(int(rows[c]), None)
            light[down, c], far[down, c], solid[down, c] = shade[k, column[c]], k / deep, 1
            lean[down, c] = np.arctan2(1, np.clip(along_x[k, column[c]] * 0.35, -0.8, 0.8))
    return light, far, solid, lean


light, far, solid, lean = seen_from_valley(terrain())
np.savez(sys.argv[1], light=light, far=far, solid=solid, lean=lean)
