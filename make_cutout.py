from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent
source = Image.open(ROOT / "image" / "krishna-office.jpg").convert("RGBA")
mask = Image.new("L", source.size, 0)
draw = ImageDraw.Draw(mask)

# A clean, feathered subject silhouette for this portrait crop.
outline = [
    (628, 246), (700, 224), (790, 238), (872, 278), (934, 345),
    (966, 425), (968, 515), (1005, 598), (1060, 660), (1115, 735),
    (1170, 835), (1218, 970), (1253, 1115), (1253, 1253),
    (470, 1253), (465, 1145), (430, 1035), (390, 920), (374, 820),
    (414, 738), (475, 672), (518, 615), (505, 545), (492, 466),
    (507, 380), (548, 310),
]
draw.polygon(outline, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(radius=1.6))
source.putalpha(mask)
source.save(ROOT / "image" / "krishna-cutout.png")
