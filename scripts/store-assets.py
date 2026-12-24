"""Microsoft Store tiles (build/appx) and listing art (release/store), all from the app's own logo. Needs Pillow."""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TILES, LISTING = os.path.join(ROOT, 'build', 'appx'), os.path.join(ROOT, 'release', 'store')
os.makedirs(TILES, exist_ok=True); os.makedirs(LISTING, exist_ok=True)
logo = Image.open(os.path.join(ROOT, 'assets', 'icon.png')).convert('RGBA')
logo = logo.crop(logo.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())

def tile(name, w, h, share, background=(0, 0, 0, 0), folder=TILES):
    im = Image.new('RGBA', (w, h), background)
    size = min(w, h) * share
    k = size / max(logo.size)
    mark = logo.resize((round(logo.width * k), round(logo.height * k)), Image.LANCZOS)
    im.alpha_composite(mark, ((w - mark.width) // 2, (h - mark.height) // 2))
    im.save(os.path.join(folder, name + '.png'))

for s in (1, 2):
    x = '' if s == 1 else '.scale-200'
    tile('Square150x150Logo' + x, 150 * s, 150 * s, .62)
    tile('Wide310x150Logo' + x, 310 * s, 150 * s, .62)
    tile('LargeTile' + x, 310 * s, 310 * s, .56)
    tile('SmallTile' + x, 71 * s, 71 * s, .78)
tile('Square44x44Logo', 44, 44, 1)
tile('StoreLogo', 50, 50, 1)
for n in (16, 24, 32, 48, 256):
    tile(f'Square44x44Logo.targetsize-{n}', n, n, 1)
    tile(f'Square44x44Logo.altform-unplated_targetsize-{n}', n, n, 1)
PAPER = (246, 243, 236, 255)
tile('store-listing-300', 300, 300, .8, PAPER, LISTING)
tile('store-listing-1080', 1080, 1080, .62, PAPER, LISTING)
print('Tiles in build/appx, listing art in release/store')
