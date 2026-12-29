"""Owner-authorized background-only recolouring; never desaturate the garments.

Writes new presentation assets; preserves the original files and records masks.
Run from the repository root with Python, Pillow and NumPy.
"""
from pathlib import Path
from collections import deque
import hashlib
import json
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/neutral'
OUT.mkdir(parents=True, exist_ok=True)
sources = [ROOT/'public/media/everyday-collection.png']
sources += sorted((ROOT/'public/media/demo').glob('*.png'))
sources += sorted((ROOT/'public/media/collections').glob('*.png'))
sources += sorted((ROOT/'public/media/try-on').glob('*.webp'))
manifest = []
for path in sources:
    im = Image.open(path).convert('RGB')
    rgb = np.array(im).astype(np.int16)
    r, g, b = (rgb[:, :, i] for i in range(3))
    # Only pale blue studio backdrop can be selected. Clothing is protected by
    # colour limits AND connected edge barriers; no global image filter.
    candidate = (r > 165) & (b-r > 7) & (b-r < 48) & (g-r > 1) & (g-r < 35)
    smooth = im.filter(ImageFilter.GaussianBlur(.6))
    arr = np.array(smooth).astype(np.int16)
    dx = np.max(np.abs(arr-np.roll(arr, 1, axis=1)), axis=2)
    dy = np.max(np.abs(arr-np.roll(arr, 1, axis=0)), axis=2)
    edges = Image.fromarray(((np.maximum(dx,dy)>10)*255).astype('uint8'))
    candidate &= np.array(edges) == 0
    # The triptych's first photograph is specifically excluded.
    if path.name == 'everyday-collection.png': candidate[:, :im.width//3] = False
    mask = Image.fromarray(np.where(candidate, 0, 255).astype('uint8')).copy()
    cols, rows = (3, 3) if path.parent.name == 'collections' else (4, 2) if path.parent.name == 'demo' else (3, 1) if path.name == 'everyday-collection.png' else (3, 3)
    if path.parent.name == 'try-on':
        atlases = json.loads((ROOT/'src/lib/try-on-atlases.json').read_text())
        atlas = atlases['/media/try-on/'+path.name]
        cols, rows = atlas['columns'], atlas['rows']
    # Seed each tile perimeter: garments are surrounded by studio background.
    pixels = mask.load()
    for cy in range(rows):
        for cx in range(cols):
            x0,x1 = round(cx*im.width/cols), round((cx+1)*im.width/cols)-1
            y0,y1 = round(cy*im.height/rows), round((cy+1)*im.height/rows)-1
            for x in range(x0+3, x1-2, 12):
                for y in (y0+3,y1-3):
                    if pixels[x,y] == 0: ImageDraw.floodfill(mask,(x,y),128)
            for y in range(y0+3,y1-2,12):
                for x in (x0+3,x1-3):
                    if pixels[x,y] == 0: ImageDraw.floodfill(mask,(x,y),128)
    selected = np.array(mask) == 128
    # Cell seams are part of the backdrop, not foreground edges.
    for x in range(1,cols):
        edge=round(x*im.width/cols)
        selected[:,max(0,edge-2):edge+2] |= ((r>165)&(b-r>7)&(b-r<48))[:,max(0,edge-2):edge+2]
    for y in range(1,rows):
        edge=round(y*im.height/rows)
        selected[max(0,edge-2):edge+2,:] |= ((r>165)&(b-r>7)&(b-r<48))[max(0,edge-2):edge+2,:]
    if path.name == 'everyday-collection.png': selected[:, :im.width//3] = False
    # Keep the backdrop's original luminance/shadows with a warm neutral hue.
    lum = np.mean(rgb,axis=2)
    value = np.clip(lum+20,0,250)
    replacement = np.stack([value, value-2, value-5],axis=2).astype('uint8')
    result = np.array(im)
    result[selected] = replacement[selected]
    rel = path.relative_to(ROOT/'public/media')
    target = OUT/rel.with_suffix('.webp')
    target.parent.mkdir(parents=True,exist_ok=True)
    # Lossless encoding keeps all pixels outside the selected background exact.
    Image.fromarray(result).save(target,lossless=True,method=4)
    assert np.array_equal(np.array(Image.open(target))[~selected],np.array(im)[~selected])
    manifest.append({'source':'/media/'+rel.as_posix(),'output':'/media/neutral/'+rel.with_suffix('.webp').as_posix(),'sourceSha256':hashlib.sha256(path.read_bytes()).hexdigest(),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'backgroundPixels':int(selected.sum()),'foregroundPixelsUnchanged':True})
    print(path.name, int(selected.sum()), flush=True)
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
