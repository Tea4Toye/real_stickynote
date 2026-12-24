"""Turns the raw captures (site/shots) into the light WebP files the page uses (site/img). Needs Pillow."""
import os, shutil
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
APP, BALLS, OUT = (os.path.join(ROOT, *p) for p in (('shots', 'app'), ('shots', 'balls'), ('img',)))
total = 0

def load(name, folder=APP):
    return Image.open(os.path.join(folder, name + '.png')).convert('RGBA')

def save(im, name, width=None, quality=86):
    global total
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, name + '.webp')
    im.save(path, 'WEBP', quality=quality, method=6, alpha_quality=90)
    total += os.path.getsize(path)
    print(f'  {name}.webp {im.size} {os.path.getsize(path) // 1024} KB')

# The last frame before the crumple: every line struck, and no "1 left" beside the ring (the app crushes at that moment).
done, b = load('note-checklist-done'), load('note-checklist-b')
row = (30, 405, 660, 465)
done.paste(b.crop(row), row[:2])
strip = done.crop((495, 580, 496, 652))
for x in range(500, 650):
    done.paste(strip, (x, 580))
save(done, 'note-checklist-done')

for n in ('note-checklist', 'note-checklist-a', 'note-checklist-b', 'note-plain', 'note-second', 'snooze',
          'ghost', 'ghost-solid', 'pin-teams', 'pin-chrome', 'pin-figma'):
    save(load(n), n)
for n in ('board', 'board-after', 'board-focus', 'board-work', 'board-personal', 'board-ideas', 'board-general',
          'board-reading', 'crushed'):
    save(load(n), n, 900, 82)
save(load('ashes-tall'), 'ashes', 900, 82)
for n in ('m-board', 'm-board-focus', 'm-board-work', 'm-board-personal', 'm-board-ideas', 'm-board-general', 'm-board-reading',
          'm-crushed', 'm-ashes'):
    save(load(n), n, None, 80)

# The New note sheet, lifted off the dimmed board behind it.
save(load('composer').crop((87, 391, 964, 1493)), 'composer', 760, 84)

# The share card, exactly as the app exports it.
save(load('share-card'), 'share-card', 720, 84)

# Paper balls: the soft floor shadow is dropped here, the page draws its own.
for n in ('yellow', 'mint', 'blue', 'lavender', 'rose', 'orange'):
    im = load(n, BALLS)
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v - 90) * 255 / 150)))))
    im = im.crop(im.getbbox())
    save(im, 'ball-' + n, 260, 86)

# The burn clip: ffmpeg -i shots/app/burn.webm -vf crop=970:776:14:0 (trims the scroll bar), to VP9 .webm and H.264 .mp4.
print(f'{total // 1024} KB in total')
