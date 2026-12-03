#!/usr/bin/env python3
"""Make the website's Tiny Trails: Space stickers from the game's approved masters.

Reads (never writes) the Tiny Trails: Space pack masters:
  packs/space/source/characters/<id>_idle.png    the explorers' idle poses
  packs/space/source/characters/ziggy_silhouette.png    the mystery explorer, as the game shows it
  packs/space/source/worlds/<world>/planet.png    the Earth, Moon, and Sun planet stickers

and writes transparent WebP files into assets/games/tiny-trails-space/:
  explorers/<id>-180.webp and <id>-360.webp
  planets/<world>-120.webp and <world>-240.webp

Each picture keeps every painted pixel of its master. Two things are added:
  1. A cream (#FFF8EA) die-cut sticker edge outside the silhouette, like the edge
     on the approved TT-HERO art, so the plum outline still reads on the night
     sky and on the green hills. The edge stays outside the outline, so helmet
     glass stays see-through.
  2. Nothing else: no shadow, no recolouring. Ziggy's soft glow is trimmed at the
     outside of the sticker edge.

Explorers share one frame: the game draws every explorer canvas at the same size,
with the feet on about 94% of the canvas height, so the frame is the canvas from
its top to 96% of its height. Every explorer file is the same height, and drawn at
the same CSS height they keep the sizes they have in the game.

Run from the repo root:  python3 docs/site-redesign/tools/stickers.py
"""

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

PACK = Path("/workspace/pinkryno/code/tt-characters/packs/space/source")
OUT = Path(__file__).resolve().parents[3] / "assets/games/tiny-trails-space"
CREAM = np.array([255, 248, 234], dtype=np.float64)

EXPLORERS = ["astro", "zog", "zippy", "rover", "bolt", "comet", "luna"]
FRAME_BOTTOM = 0.96  # of the canvas height; the feet sit on about 0.94
EDGE = 0.013  # cream edge width, as a fraction of the canvas height
EXPLORER_HEIGHT = 180  # 1x file height in px; the 2x file is twice this
PLANETS = ["earth", "moon", "sun"]
PLANET_HEIGHT = 120


def sticker(rgba, edge_px):
    """The master with a cream edge grown edge_px outside its silhouette."""
    px = rgba.astype(np.float64) / 255.0
    alpha = px[..., 3]
    solid = alpha >= 0.5
    filled = ndimage.binary_fill_holes(solid)
    # Distance from each outside pixel to the silhouette (0 inside it).
    dist = ndimage.distance_transform_edt(~filled)
    ring = np.clip(edge_px + 0.5 - dist, 0.0, 1.0)
    # Keep the cream out of the silhouette's inside (helmet glass stays see-through):
    # it may reach only a few px under the outline, where the outline is opaque anyway.
    inside = ndimage.distance_transform_edt(filled)
    ring = np.where(filled & (inside > 3.0), 0.0, ring)
    # Trim anything past the sticker edge (Ziggy's glow).
    alpha = np.where(dist > edge_px + 1.0, 0.0, alpha)
    out_a = alpha + ring * (1.0 - alpha)
    rgb = px[..., :3] * alpha[..., None] + (CREAM / 255.0) * (ring * (1.0 - alpha))[..., None]
    safe = np.where(out_a > 0, out_a, 1.0)[..., None]
    out = np.dstack([rgb / safe, out_a])
    return Image.fromarray(np.round(out * 255.0).astype(np.uint8), "RGBA")


def downscale(im, size):
    """Premultiplied resize, so no dark or light fringe appears at the edges."""
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def save(im, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=86, method=6, alpha_quality=100, exact=False)
    print(f"{path.relative_to(OUT.parents[2])}  {im.width}x{im.height}  {path.stat().st_size:,} B")


def explorer(name, source):
    im = Image.open(source).convert("RGBA")
    side = im.height
    edge_px = EDGE * side
    big = sticker(np.asarray(im), edge_px)
    left, _, right, _ = big.getchannel("A").getbbox()
    pad = 2
    box = (max(0, left - pad), 0, min(im.width, right + pad), round(FRAME_BOTTOM * side))
    framed = big.crop(box)
    width1 = round(framed.width * EXPLORER_HEIGHT / framed.height)
    for scale in (1, 2):
        save(downscale(framed, (width1 * scale, EXPLORER_HEIGHT * scale)), OUT / f"explorers/{name}-{EXPLORER_HEIGHT * scale}.webp")


def planet(world):
    im = Image.open(PACK / f"worlds/{world}/planet.png").convert("RGBA")
    edge_px = EDGE * im.height * 1.6
    big = sticker(np.asarray(im), edge_px)
    l, t, r, b = big.getchannel("A").getbbox()
    side = max(r - l, b - t) + 4
    cx, cy = (l + r) / 2, (t + b) / 2
    box = (round(cx - side / 2), round(cy - side / 2), round(cx + side / 2), round(cy + side / 2))
    framed = big.crop(box)
    for scale in (1, 2):
        save(downscale(framed, (PLANET_HEIGHT * scale, PLANET_HEIGHT * scale)), OUT / f"planets/{world}-{PLANET_HEIGHT * scale}.webp")


def main():
    for name in EXPLORERS:
        explorer(name, PACK / f"characters/{name}_idle.png")
    # The game shows Ziggy only as this silhouette until a child reveals it.
    explorer("mystery", PACK / "characters/ziggy_silhouette.png")
    for world in PLANETS:
        planet(world)


if __name__ == "__main__":
    main()
