"""Render the first-room desktop static board from its watercolor concept art.

This script prepares a design-review image. It is not part of the website app.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "assets" / "cats-room-cube-art.png"
OUTPUT = ROOT / "assets" / "cats-room-cube-1920x1080.png"

W, H = 1920, 1080
PAPER = (255, 248, 239)
BROWN = (122, 77, 53)
LIGHT_BROWN = (204, 156, 119)

board = Image.new("RGB", (W, H), PAPER)
art = Image.open(SOURCE).convert("RGB").resize((1540, 867), Image.Resampling.LANCZOS)
mask = Image.new("L", art.size, 0)
ImageDraw.Draw(mask).rectangle((45, 45, art.width - 45, art.height - 45), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(48))
board.paste(art, (190, -30), mask)
draw = ImageDraw.Draw(board)

title_font = ImageFont.truetype(r"C:\Windows\Fonts\STSONG.TTF", 58)
button_font = ImageFont.truetype(r"C:\Windows\Fonts\msyhbd.ttc", 24)

def centered(text: str, y: int, font: ImageFont.FreeTypeFont, fill: tuple[int, int, int]) -> None:
    box = draw.textbbox((0, 0), text, font=font)
    draw.text(((W - (box[2] - box[0])) / 2, y), text, font=font, fill=fill)

# The room name occupies the same bottom-center caption position as Unfold's
# original bedroom label. All UI marks are outside the die-cut room art.
centered("猫咪档案", 843, title_font, BROWN)
draw.rounded_rectangle((855, 934, 1065, 1001), radius=28, fill=(255, 250, 242), outline=LIGHT_BROWN, width=3)
button_text = "了解更多"
box = draw.textbbox((0, 0), button_text, font=button_font)
draw.text(((W - (box[2] - box[0])) / 2, 949), button_text, font=button_font, fill=BROWN)

# Warm-brown hand-drawn arrows in the same side positions as Unfold.
for x, direction in [(76, -1), (1844, 1)]:
    y = 522
    draw.line((x - 22 * direction, y, x + 22 * direction, y), fill=BROWN, width=5, joint="curve")
    draw.line((x + 22 * direction, y, x + 2 * direction, y - 20), fill=BROWN, width=5, joint="curve")
    draw.line((x + 22 * direction, y, x + 2 * direction, y + 20), fill=BROWN, width=5, joint="curve")
    for px, py in [(x - 22 * direction, y), (x + 2 * direction, y - 20), (x + 2 * direction, y + 20)]:
        draw.ellipse((px - 2, py - 2, px + 2, py + 2), fill=BROWN)

board.save(OUTPUT, optimize=True)
print(OUTPUT)
