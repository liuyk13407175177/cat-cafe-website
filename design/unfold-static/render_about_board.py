"""Render the outdoor About Us static review board; not part of the website app."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "assets" / "about-room-cube-art-v3.png"
OUTPUT = ROOT / "assets" / "about-room-cube-1920x1080-v3.png"
W, H = 1920, 1080
PAPER = (255, 248, 239)
BROWN = (122, 77, 53)
LIGHT_BROWN = (204, 156, 119)

board = Image.new("RGB", (W, H), PAPER)
source = Image.open(SOURCE).convert("RGB")
# Match the generated paper field to the cream of the shared review boards.
source = Image.merge("RGB", tuple(
    band.point(lambda value, offset=offset: min(255, value + offset))
    for band, offset in zip(source.split(), (3, 14, 22))
))
art_height = 825
art_width = round(source.width * art_height / source.height)
art = source.resize((art_width, art_height), Image.Resampling.LANCZOS)
mask = Image.new("L", art.size, 0)
ImageDraw.Draw(mask).rectangle((25, 25, art.width - 25, art.height - 25), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(35))
board.paste(art, ((W - art.width) // 2, -8), mask)
draw = ImageDraw.Draw(board)

title_font = ImageFont.truetype(r"C:\Windows\Fonts\STSONG.TTF", 58)
button_font = ImageFont.truetype(r"C:\Windows\Fonts\msyhbd.ttc", 24)

def centered(label: str, y: int, font: ImageFont.FreeTypeFont) -> None:
    box = draw.textbbox((0, 0), label, font=font)
    draw.text(((W - (box[2] - box[0])) / 2, y), label, font=font, fill=BROWN)

centered("关于我们", 843, title_font)
draw.rounded_rectangle((855, 934, 1065, 1001), radius=28, fill=(255, 250, 242), outline=LIGHT_BROWN, width=3)
centered("了解更多", 949, button_font)

for x, direction in [(76, -1), (1844, 1)]:
    y = 522
    draw.line((x - 22 * direction, y, x + 22 * direction, y), fill=BROWN, width=5, joint="curve")
    draw.line((x + 22 * direction, y, x + 2 * direction, y - 20), fill=BROWN, width=5, joint="curve")
    draw.line((x + 22 * direction, y, x + 2 * direction, y + 20), fill=BROWN, width=5, joint="curve")
    for px, py in [(x - 22 * direction, y), (x + 2 * direction, y - 20), (x + 2 * direction, y + 20)]:
        draw.ellipse((px - 2, py - 2, px + 2, py + 2), fill=BROWN)

board.save(OUTPUT, optimize=True)
print(OUTPUT)
