"""Draw the app icon (a yarn ball with knitting needles) into assets/. Needs Pillow."""
from pathlib import Path

from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent / "assets"


def icon(size=1024):
    im = Image.new("RGB", (size, size), "#FFF5E8")
    d = ImageDraw.Draw(im)
    c, r = size / 2, size * 0.30
    w = int(size * 0.035)
    # Needles behind the ball.
    d.line([c - r * 1.3, c + r * 1.3, c + r * 0.95, c - r * 1.4], fill="#AD907E", width=w)
    d.line([c + r * 1.3, c + r * 1.3, c - r * 0.95, c - r * 1.4], fill="#AD907E", width=w)
    for x, y in ((c + r * 0.95, c - r * 1.4), (c - r * 0.95, c - r * 1.4)):
        d.ellipse([x - w, y - w, x + w, y + w], fill="#3563B1")
    d.ellipse([c - r, c - r, c + r, c + r], fill="#F3C3C3", outline="#EA6677", width=int(size * 0.022))
    # Wrapped strands, clipped to the ball.
    strands = Image.new("L", (size, size), 0)
    sd = ImageDraw.Draw(strands)
    for off in (-0.7, -0.2, 0.3):
        sd.arc([c - r * 1.9 + off * r, c - r * 1.3, c + r * 0.3 + off * r, c + r * 1.3], -60, 60, fill=255, width=int(size * 0.018))
    for off in (-0.4, 0.2):
        sd.arc([c - r * 1.3, c - r * 1.9 + off * r, c + r * 1.3, c + r * 0.3 + off * r], 30, 150, fill=255, width=int(size * 0.018))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([c - r * 0.97, c - r * 0.97, c + r * 0.97, c + r * 0.97], fill=255)
    strands = Image.composite(strands, Image.new("L", (size, size), 0), mask)
    im.paste(Image.new("RGB", (size, size), "#EA6677"), (0, 0), strands)
    return im


img = icon()
img.save(ASSETS / "icon.png")
img.save(ASSETS / "splash-icon.png")
img.resize((48, 48)).save(ASSETS / "favicon.png")
