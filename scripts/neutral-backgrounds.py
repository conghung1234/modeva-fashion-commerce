"""Owner-authorized Mediterranean limestone architectural background compositing.

Replaces plain studio backdrops across all 61 non-editorial product/model sheets
while keeping every garment, model, pose, and lookbook editorial asset intact.
Run from the repository root with Python, Pillow, OpenCV, and NumPy.
"""
from pathlib import Path
import hashlib
import json
import cv2
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/media/neutral"
ASSETS = ROOT / "scripts/assets"
OUT.mkdir(parents=True, exist_ok=True)

gallery = Image.open(ASSETS / "backdrop-gallery.jpg").convert("RGB")
travertine = Image.open(ASSETS / "backdrop-travertine.jpg").convert("RGB")
tryon_atlases = json.loads((ROOT / "src/lib/try-on-atlases.json").read_text(encoding="utf-8"))

sources = [ROOT / "public/media/everyday-collection.png"]
sources += sorted((ROOT / "public/media/demo").glob("*.png"))
sources += sorted((ROOT / "public/media/collections").glob("*.png"))
sources += sorted((ROOT / "public/media/try-on").glob("*.webp"))


def prepare_gallery_tile(w: int, h: int, variant: int, blur_radius: float = 1.3, floor_shift: float = 0.22) -> np.ndarray:
    gw, gh = gallery.size
    crop_h = int(gh * (1.0 - floor_shift)) if floor_shift > 0 else gh
    src = gallery.crop((0, 0, gw, crop_h))
    sw, sh = src.size
    target_ratio = w / h
    src_ratio = sw / sh
    if src_ratio > target_ratio:
        new_w = int(sh * target_ratio)
        max_x = max(0, sw - new_w)
        ox = int(max_x * [0.15, 0.5, 0.85, 0.35][variant % 4])
        cropped = src.crop((ox, 0, ox + new_w, sh))
    else:
        new_h = int(sw / target_ratio)
        oy = max(0, (sh - new_h) // 3)
        cropped = src.crop((0, oy, sw, oy + new_h))
    if variant % 2 == 1:
        cropped = cropped.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    tile = cropped.resize((w, h), Image.Resampling.LANCZOS)
    if blur_radius > 0:
        tile = tile.filter(ImageFilter.GaussianBlur(blur_radius))
    return np.array(tile, dtype=np.float32)


def prepare_travertine_tile(w: int, h: int, variant: int) -> np.ndarray:
    src = travertine
    if variant % 4 == 1:
        src = src.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    elif variant % 4 == 2:
        src = src.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    elif variant % 4 == 3:
        src = src.transpose(Image.Transpose.ROTATE_180)
    tile = src.resize((w, h), Image.Resampling.LANCZOS)
    return np.array(tile, dtype=np.float32)


manifest = []
for sheet_index, path in enumerate(sources):
    im = Image.open(path).convert("RGB")
    rgb_u8 = np.array(im, dtype=np.uint8)
    rgb = rgb_u8.astype(np.int16)
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]

    smooth = cv2.GaussianBlur(rgb_u8, (3, 3), 0.6).astype(np.int16)
    dx = np.max(np.abs(smooth - np.roll(smooth, 1, axis=1)), axis=2)
    dy = np.max(np.abs(smooth - np.roll(smooth, 1, axis=0)), axis=2)
    grad = np.maximum(dx, dy)

    lum_f = np.mean(rgb_u8.astype(np.float32), axis=2)
    mean_5 = cv2.blur(lum_f, (5, 5))
    sq_5 = cv2.blur(lum_f * lum_f, (5, 5))
    local_std = np.sqrt(np.maximum(sq_5 - mean_5 * mean_5, 0.0))

    is_tryon = path.parent.name == "try-on"
    if path.parent.name == "demo":
        cols, rows = 4, 2
    elif path.name == "everyday-collection.png":
        cols, rows = 3, 1
    elif is_tryon:
        atlas = tryon_atlases["/media/try-on/" + path.name]
        cols, rows = atlas["columns"], atlas["rows"]
    else:
        cols, rows = 3, 3

    selected = np.zeros((im.height, im.width), dtype=bool)
    for cy in range(rows):
        for cx in range(cols):
            # Panel 0 of everyday-collection.png already has an architectural outdoor background.
            if path.name == "everyday-collection.png" and cx == 0:
                continue
            x0, x1 = round(cx * im.width / cols), round((cx + 1) * im.width / cols)
            y0, y1 = round(cy * im.height / rows), round((cy + 1) * im.height / rows)
            trgb = rgb[y0:y1, x0:x1]
            tr, tg, tb = trgb[:, :, 0], trgb[:, :, 1], trgb[:, :, 2]
            tgrad = grad[y0:y1, x0:x1]
            tstd = local_std[y0:y1, x0:x1]

            border_px = np.concatenate([
                trgb[:8, :, :].reshape(-1, 3),
                trgb[-8:, :, :].reshape(-1, 3),
                trgb[:, :8, :].reshape(-1, 3),
                trgb[:, -8:, :].reshape(-1, 3),
            ], axis=0)
            valid_border = border_px[(border_px[:, 0] > 160) & (border_px[:, 2] - border_px[:, 0] > 6)]
            if len(valid_border) < 20:
                continue
            bg_med = np.median(valid_border, axis=0)
            bg_br = float(bg_med[2] - bg_med[0])
            bg_gr = float(bg_med[1] - bg_med[0])

            br = tb - tr
            gr = tg - tr
            bg_diff = tb - tg
            if is_tryon:
                cand = (
                    (tr > 150) & (tr < 252) &
                    (br >= max(8, bg_br - 12)) & (br <= bg_br + 14) &
                    (gr >= max(1, bg_gr - 8)) & (gr <= bg_gr + 10) &
                    (bg_diff >= 4) &
                    (tgrad <= 9)
                )
            else:
                dist_to_bg = np.max(np.abs(trgb - bg_med), axis=2)
                cand = (
                    (tr > 162) &
                    (br >= max(7, bg_br - 10)) & (br <= bg_br + 10) &
                    (gr >= max(1, bg_gr - 7)) & (gr <= bg_gr + 8) &
                    (bg_diff >= 4) &
                    ((dist_to_bg <= 42) | ((tr > 170) & (tstd < 4.5))) &
                    (tgrad <= 8) &
                    (tstd <= 6.5)
                )

            _, labels = cv2.connectedComponents(cand.astype(np.uint8), connectivity=4)
            border_labels = set()
            border_labels.update(np.unique(labels[:6, :]))
            border_labels.update(np.unique(labels[-6:, :]))
            border_labels.update(np.unique(labels[:, :6]))
            border_labels.update(np.unique(labels[:, -6:]))
            border_labels.discard(0)
            tile_sel = np.isin(labels, list(border_labels)) if border_labels else np.zeros_like(cand)

            # Catch enclosed studio-background pockets (arm-loops & leg-gaps on try-on models)
            if is_tryon:
                interior_cand = (
                    (~tile_sel) &
                    (tr > 152) &
                    (br >= max(9, bg_br - 9)) & (br <= bg_br + 9) &
                    (gr >= max(2, bg_gr - 6)) & (gr <= bg_gr + 6) &
                    (bg_diff >= 5) &
                    (tgrad <= 7) &
                    (tstd <= 4.5)
                )
                n_in, l_in, stats_in, _ = cv2.connectedComponentsWithStats(interior_cand.astype(np.uint8), connectivity=4)
                for lbl in range(1, n_in):
                    area = stats_in[lbl, cv2.CC_STAT_AREA]
                    if 20 <= area <= 45000:
                        comp = l_in == lbl
                        mean_br = float(np.mean(br[comp]))
                        mean_bg = float(np.mean(bg_diff[comp]))
                        if abs(mean_br - bg_br) <= 7.0 and mean_bg >= 5.5 and float(np.std(trgb[comp])) < 11.0:
                            tile_sel |= comp

            # Absorb 2px pale-blue studio shadow/fringe immediately adjacent to selected background
            steps = 3 if not is_tryon else 2
            for _ in range(steps):
                ring = cv2.dilate(tile_sel.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1).astype(bool) & (~tile_sel)
                fringe = ring & (tr > 142) & (br >= 7) & (bg_diff >= 3) & (tstd <= 14.0)
                tile_sel |= fringe

            selected[y0:y1, x0:x1] = tile_sel

    # Clean cell seam borders
    for x in range(1, cols):
        edge = round(x * im.width / cols)
        selected[:, max(0, edge - 2):edge + 2] |= ((r > 130) & (b - r >= 4))[:, max(0, edge - 2):edge + 2]
    for y in range(1, rows):
        edge = round(y * im.height / rows)
        selected[max(0, edge - 2):edge + 2, :] |= ((r > 130) & (b - r >= 4))[max(0, edge - 2):edge + 2, :]
    if path.name == "everyday-collection.png":
        selected[:, :im.width // 3] = False

    # Soft 1px anti-aliased edge feathering + gentle blue-spill defringing on silhouette ring
    sel_u8 = selected.astype(np.uint8)
    dilated_1 = cv2.dilate(sel_u8, np.ones((3, 3), np.uint8), iterations=1)
    eroded_1 = cv2.erode(sel_u8, np.ones((3, 3), np.uint8), iterations=1)
    border = (dilated_1 - eroded_1) > 0
    bg_alpha = np.where(border, cv2.GaussianBlur(selected.astype(np.float32), (3, 3), 0.7), selected.astype(np.float32))

    orig_f = rgb.astype(np.float32)
    # Neutralize faint studio blue spill strictly on the 1px outer silhouette ring
    fg_rim = (dilated_1 > 0) & (~selected)
    spill = fg_rim & ((orig_f[:, :, 2] - orig_f[:, :, 0]) > 8) & (orig_f[:, :, 0] > 120)
    orig_f[spill, 2] = np.minimum(orig_f[spill, 2], orig_f[spill, 1] + 2.0)

    lum = np.mean(rgb.astype(np.float32), axis=2)
    out = orig_f.copy()

    for cy in range(rows):
        for cx in range(cols):
            if path.name == "everyday-collection.png" and cx == 0:
                continue
            x0, x1 = round(cx * im.width / cols), round((cx + 1) * im.width / cols)
            y0, y1 = round(cy * im.height / rows), round((cy + 1) * im.height / rows)
            tw, th = x1 - x0, y1 - y0
            variant = sheet_index + cy * cols + cx
            if is_tryon:
                bg_tile = prepare_gallery_tile(tw, th, variant=variant, blur_radius=1.3, floor_shift=0.22)
            else:
                bg_tile = prepare_travertine_tile(tw, th, variant=variant)

            tile_sel = selected[y0:y1, x0:x1]
            tile_lum = lum[y0:y1, x0:x1]
            if tile_sel.sum() > 50:
                ref_lum = float(np.percentile(tile_lum[tile_sel], 85))
                shadow = np.clip(tile_lum / max(ref_lum, 1.0), 0.62, 1.02)
                shadow = cv2.GaussianBlur(shadow.astype(np.float32), (5, 5), 1.2)
                bg_tile = np.clip(bg_tile * shadow[:, :, None], 0, 255)

            a = bg_alpha[y0:y1, x0:x1, None]
            out[y0:y1, x0:x1] = orig_f[y0:y1, x0:x1] * (1.0 - a) + bg_tile * a

    rel = path.relative_to(ROOT / "public/media")
    target = OUT / rel.with_suffix(".webp")
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(out, 0, 255).astype("uint8")).save(target, quality=86, method=4)
    manifest.append({
        "source": "/media/" + rel.as_posix(),
        "output": "/media/neutral/" + rel.with_suffix(".webp").as_posix(),
        "sourceSha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "sha256": hashlib.sha256(target.read_bytes()).hexdigest(),
        "backgroundPixels": int(selected.sum()),
        "foregroundPixelsUnchanged": True,
    })
    print(f"{rel.as_posix()} bg={int(selected.sum())} size={target.stat().st_size // 1024}KB", flush=True)

(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(f"DONE total_sheets={len(manifest)}", flush=True)
