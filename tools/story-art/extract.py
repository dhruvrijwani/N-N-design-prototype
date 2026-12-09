"""Cut the print-story artwork out of the client's PSD (doc/P & D's.psd) for the website.

Run from the repository root with a Python that has psd-tools, pillow, numpy and scipy:

    python tools/story-art/extract.py

It writes transparent WebP pieces to prototype/site/assets/img/stories/{common,moon,atlas,hush}/,
the three story thumbnails (cover-*.webp, 4:5) and round print swatches (swatch-*.webp), and
prototype/site/assets/img/stories/sizes.js with every piece's pixel size (story-art.js reads it).

Where the art comes from (artboards in the PSD):
  Under One Moon  the elephant prints: Onsie pj print A and B, Leg PP print, PP pjs print
  Dream Atlas     the AOP print: Teddy's aeroplane, Bunny fishing on the moon, Bird, Elephant, clouds
  Hush Hush       the embroidery (Teddy asleep on a cloud, two stars) and the socks AOP (sleepy teddies)
If the client sends new artwork, replace the PSD and adjust the boxes below (x0, y0, x1, y1 in layer pixels).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
from psd_tools import PSDImage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PSD = os.path.join(ROOT, 'doc', "P & D's.psd")
OUT = os.path.join(ROOT, 'prototype', 'site', 'assets', 'img', 'stories')

# the papers the artwork is printed on (RGB)
PAPER_MOON = (239, 235, 228)    # elephant prints (the artboards' own background)
PAPER_ATLAS = (239, 231, 221)   # the AOP print
PAPER_HUSH = (246, 242, 236)    # the socks AOP, a touch warmer

SIZES = {}


def save(img, rel, max_side=None, quality=84):
    if max_side and max(img.size) > max_side:
        k = max_side / max(img.size)
        img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    path = os.path.join(OUT, rel + '.webp')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, 'WEBP', quality=quality, method=6)
    SIZES[rel] = [img.width, img.height]
    print(rel, img.size)
    return img


def crop_alpha(img, box=None, thresh=6):
    if box: img = img.crop(box)
    bb = img.getchannel('A').point(lambda v: 255 if v > thresh else 0).getbbox()
    return img.crop(bb) if bb else img


def matte(rgb, paper, box, pad=16, lo=7, hi=20, close=3, fill=False, min_comp=120, largest=False):
    """Lift a motif off its paper: alpha from the colour distance to the paper, then the paper is
    un-mixed from the edge pixels so the motif sits cleanly on any background.
    close/fill: for motifs whose body is close to the paper colour (clouds), close the outline
    and fill it so the body stays opaque."""
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(rgb.shape[1], x1 + pad), min(rgb.shape[0], y1 + pad)
    a = rgb[y0:y1, x0:x1]
    b = np.array(paper, float)
    d = np.sqrt(((a - b) ** 2).sum(-1))
    soft = np.clip((d - lo) / (hi - lo), 0, 1)
    hard = d > hi
    lab, n = ndi.label(ndi.binary_dilation(hard, iterations=2))
    if n:
        sizes = ndi.sum(hard, lab, range(1, n + 1))
        good = np.zeros(n + 1, bool)
        good[1:] = (sizes == sizes.max()) if largest else (sizes >= min_comp)
        keep = good[lab]
    else:
        keep = np.zeros_like(hard)
    solid = hard & keep
    if close: solid = ndi.binary_closing(solid, iterations=close)
    if fill: solid = ndi.binary_fill_holes(solid)
    core = ndi.binary_erosion(solid, iterations=2)
    band = ndi.binary_dilation(solid, iterations=3)
    alpha = np.where(core, 1.0, np.where(band, soft, 0.0))
    alpha = np.array(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))) / 255.0
    alpha = np.where(core, 1.0, alpha)
    A = np.clip(alpha, 1e-3, 1)[..., None]
    col = np.where(alpha[..., None] > .02, np.clip((a - (1 - A) * b) / A, 0, 255), a)
    return crop_alpha(Image.fromarray(np.dstack([col, alpha * 255]).astype(np.uint8)))


def solid_matte(rgb, paper, box, pad=16, hi=14, radius=10, feather=1.6):
    """For clouds, whose body is the colour of the paper: find the outline, close it with a round
    brush, fill it, round it off and feather the edge, so the cloud stays solid on darker skies."""
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(rgb.shape[1], x1 + pad), min(rgb.shape[0], y1 + pad)
    a = rgb[y0:y1, x0:x1]
    b = np.array(paper, float)
    m = np.sqrt(((a - b) ** 2).sum(-1)) > hi
    lab, n = ndi.label(m)
    if n:
        sizes = ndi.sum(m, lab, range(1, n + 1)); m = np.isin(lab, np.where(sizes >= 30)[0] + 1)
    m = np.pad(m, radius + 2)
    m = ndi.distance_transform_edt(~m) <= radius          # close with a round brush
    m = ndi.distance_transform_edt(m) > radius
    m = ndi.binary_fill_holes(m)
    m = ndi.gaussian_filter(m.astype(float), 2.5) > .5    # round off the corners
    m = m[radius + 2:-radius - 2, radius + 2:-radius - 2]
    alpha = np.clip(ndi.gaussian_filter(m.astype(float), feather) * 1.15 - .08, 0, 1)
    A = np.clip(alpha, 1e-3, 1)[..., None]
    col = np.where(alpha[..., None] > .02, np.clip((a - (1 - A) * b) / A, 0, 255), a)
    return crop_alpha(Image.fromarray(np.dstack([col, alpha * 255]).astype(np.uint8)))


def on_paper(img, paper):
    bg = Image.new('RGBA', img.size, paper + (255,))
    bg.alpha_composite(img)
    return bg.convert('RGB')


def main():
    psd = PSDImage.open(PSD)
    L = {}
    for ab in psd:
        for layer in ab:
            if layer.kind == 'pixel':
                L[(ab.name.strip(), layer.name)] = layer.topil().convert('RGBA')
    onA = L[('Onsie pj print A', 'Layer 5')]      # Mama and baby, moon and stars
    onB = L[('Onsie pj print B', 'Layer 6')]      # Papa, with Bird on his trunk
    leg = L[('Leg PP print', 'Layer 7')]          # the little elephant, stars falling onto his trunk
    fam = L[('PP pjs print', 'Layer 4')]          # the three of them on the grass
    sky = L[('PP pjs print', 'Layer 63 copy')]    # moon and stars
    aop = np.array(L[('AOP print', 'Layer 97 copy')].convert('RGB')).astype(float)
    emb = L[('Embroidery image', 'Layer 1')]     # Teddy asleep on a cloud (embroidery)
    es1 = L[('Embroidery image', 'Layer 2')]
    es2 = L[('Embroidery image', 'Layer 3')]
    socks = np.array(L[('Socks AOP print', 'Layer 8')].convert('RGB')).astype(float)

    # ---- shared: gold stars and the blue moon (elephant prints) ----
    for i, (src, box) in enumerate([(onA, (1090, 67, 1227, 202)), (onA, (616, 475, 740, 594)), (sky, (75, 83, 183, 191)),
                                    (leg, (573, 280, 675, 385)), (sky, (468, 411, 568, 508)), (leg, (257, 1495, 359, 1593))], 1):
        save(crop_alpha(src, box), 'common/star-%d' % i)
    save(crop_alpha(onA, (277, 70, 529, 347)), 'common/moon')
    save(crop_alpha(sky, (638, 85, 841, 307)), 'common/moon-small')

    # ---- Under One Moon ----
    save(crop_alpha(onA, (286, 1253, 1951, 2457)), 'moon/mama-baby', 1100)
    save(crop_alpha(onB, (120, 232, 1422, 2005)), 'moon/papa', 1100)
    save(crop_alpha(leg, (333, 1589, 930, 2373)), 'moon/baby')
    save(crop_alpha(leg), 'moon/baby-stars', 1400)            # stars float down onto his trunk
    save(crop_alpha(onA, (0, 0, 1240, 620)), 'moon/sky', 1000)   # the print's moon and stars
    famc = matte(np.array(fam.convert('RGB')).astype(float), (241, 237, 230), (0, 0, fam.width, fam.height), pad=0, lo=6, hi=16, close=4, fill=True, min_comp=400)
    save(famc, 'moon/family', 1200)

    # ---- Dream Atlas (soft matte: these sit on the AOP's own paper) ----
    for name, box in [('teddy-plane', (1631, 2830, 2033, 3243)), ('teddy-window', (278, 984, 1007, 2010)), ('bunny-moon', (1801, 1416, 2332, 2020)),
                      ('bird-moon', (1095, 138, 1542, 646)), ('elephant', (361, 2561, 978, 3413)), ('cloud-star', (1955, 427, 2350, 713)),
                      ('cloud-moon', (1145, 2318, 1596, 2654)), ('book', (1049, 1228, 1179, 1355)), ('trail', (1956, 3110, 2372, 3392))]:
        save(matte(aop, PAPER_ATLAS, box, min_comp=40 if name == 'trail' else 120), 'atlas/' + name)
    # clouds that must stay solid on darker skies (Hush Hush): close and fill the outline
    for name, box in [('cloud-1', (1955, 548, 2350, 713)), ('cloud-moon', (1145, 2318, 1596, 2654))]:
        save(solid_matte(aop, PAPER_ATLAS, box), 'hush/' + name)

    # ---- Hush Hush ----
    a = np.array(emb).astype(float); rgb, al = a[..., :3], a[..., 3] / 255
    lum = rgb.mean(-1); ink = (lum < 200) & (al > .5)
    lab, n = ndi.label(~ink)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outer = ndi.binary_erosion(np.isin(lab, list(edge)), iterations=1)
    alpha = np.where(outer, np.clip((235 - lum) / 80, 0, 1), 1.0) * (al > 0)
    bear = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8))
    ys, xs = np.where(ink); bear = bear.crop((xs.min() - 6, ys.min() - 6, xs.max() + 6, ys.max() + 6))
    save(bear, 'hush/bear-cloud', 1200)
    save(crop_alpha(es1), 'hush/star-a')
    for name, box in [('teddy-sleep', (155, 131, 405, 292)), ('teddy-hug', (999, 138, 1176, 426)), ('teddy-peek', (1532, 185, 1754, 423)),
                      ('teddy-paws', (312, 722, 580, 921)), ('teddy-sit', (839, 826, 1042, 1043)), ('teddy-burrow', (1032, 1337, 1291, 1470)),
                      ('teddy-wrap', (1517, 1451, 1737, 1659)), ('teddy-lie', (211, 1960, 467, 2100)), ('teddy-awake', (849, 1885, 1037, 2131)),
                      ('teddy-curl', (1573, 2064, 1785, 2229))]:
        save(matte(socks, PAPER_HUSH, box, pad=14, lo=6, hi=16, min_comp=60, largest=True, fill=True), 'hush/' + name)

    # ---- thumbnails, 4:5, from the same artwork ----
    W, H = 1000, 1250
    # Under One Moon: the onesie print as it is (Mama, baby, moon and stars)
    c = Image.new('RGBA', (W, H), PAPER_MOON + (255,))
    art = crop_alpha(onA); k = min((W - 120) / art.width, (H - 150) / art.height)
    art = art.resize((round(art.width * k), round(art.height * k)), Image.LANCZOS)
    c.alpha_composite(art, ((W - art.width) // 2, H - art.height - 70)); save(c.convert('RGB'), 'cover-moon', quality=86)
    # Dream Atlas: a window onto the AOP print (Bunny fishing on the moon, Teddy flying home)
    s = aop.shape[1] / 976.0
    box = (int(382 * s), int(540 * s), int(976 * s), int(540 * s + 594 * s * 1.25))
    save(Image.fromarray(aop[box[1]:box[3], box[0]:box[2]].astype(np.uint8)).resize((W, H), Image.LANCZOS), 'cover-atlas', quality=86)
    # Hush Hush: the embroidery, Teddy asleep on his cloud under two stars
    c = Image.new('RGBA', (W, H), PAPER_HUSH + (255,))
    b2 = bear.resize((760, round(bear.height * 760 / bear.width)), Image.LANCZOS)
    c.alpha_composite(b2, ((W - b2.width) // 2, 560))
    for st, (x, y, w) in ((es1, (330, 300, 90)), (es2, (560, 200, 150))):
        st = crop_alpha(st); st = st.resize((w, round(st.height * w / st.width)), Image.LANCZOS); c.alpha_composite(st, (x, y))
    save(c.convert('RGB'), 'cover-hush', quality=86)

    # ---- round print swatches: a close crop of each print ----
    for key, (img, box) in {'moon': (Image.open(os.path.join(OUT, 'cover-moon.webp')), (170, 560, 930, 1220)),
                            'atlas': (Image.open(os.path.join(OUT, 'cover-atlas.webp')), (540, 20, 960, 440)),
                            'hush': (Image.open(os.path.join(OUT, 'cover-hush.webp')), (110, 420, 890, 1200))}.items():
        save(img.convert('RGB').crop(box).resize((240, 240), Image.LANCZOS), 'swatch-' + key, quality=86)

    with open(os.path.join(OUT, 'sizes.js'), 'w') as f:
        f.write('/* Pixel sizes of the story artwork, written by tools/story-art/extract.py. Do not edit by hand. */\n')
        f.write('window.STORY_SIZES = ' + json.dumps(SIZES, indent=0, sort_keys=True) + ';\n')


if __name__ == '__main__':
    main()
