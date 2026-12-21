"""Build the self-contained brand, screenshot and font assets shared by the deck and the poster.

Run from the repository root:  python presentation/tools/prepare-assets.py
Requires Pillow. Reads from screens/, frontend/ and presentation/assets/logos,
and writes only inside presentation/assets. Then run tools/prepare-textures.py for the 3D scenes.
"""
import shutil
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
DECK = HERE.parent
REPO = DECK.parent
ASSETS = DECK / "assets"


def white_to_alpha(img):
    """Turn a white JPEG background into transparency (GIMP style color-to-alpha)."""
    img = img.convert("RGB")
    out = Image.new("RGBA", img.size)
    src, dst = img.load(), out.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            a = max(255 - r, 255 - g, 255 - b) / 255
            if a < 0.05:
                dst[x, y] = (0, 0, 0, 0)
                continue
            # Recover the un-blended color so edges stay crisp on any background
            ch = [max(0, min(255, round(255 - (255 - c) / a))) for c in (r, g, b)]
            dst[x, y] = (*ch, round(min(1, a * 1.04) * 255))
    return out


def muttaka_lockup():
    """Horizontal lockup: wordmark on the left, the room mark on the right (RTL reading order)."""
    logo = Image.open(ASSETS / "logos/muttaka-logo.jpeg")
    mark = white_to_alpha(logo.crop((372, 80, 872, 548)))
    word = white_to_alpha(logo.crop((278, 488, 968, 756)))
    # The top of the wordmark crop overlaps the bottom of the mark; erase that strip
    px = word.load()
    for y in range(0, 72):
        for x in range(80, word.width):
            px[x, y] = (0, 0, 0, 0)
    mark = mark.crop(mark.getbbox())
    word = word.crop(word.getbbox())
    height = 300
    mark = mark.resize((round(mark.width * height / mark.height), height), Image.LANCZOS)
    wh = round(height * 0.62)
    word = word.resize((round(word.width * wh / word.height), wh), Image.LANCZOS)
    gap = 44
    canvas = Image.new("RGBA", (word.width + gap + mark.width, height), (0, 0, 0, 0))
    canvas.alpha_composite(word, (0, height - wh - 8))
    canvas.alpha_composite(mark, (word.width + gap, 0))
    canvas.save(ASSETS / "logos/muttaka-lockup.png", optimize=True)
    print("muttaka-lockup.png", canvas.size)


def muttaka_hero():
    """Stacked transparent hero logo (room mark + Arabic wordmark) for the 3D opening slide."""
    logo = Image.open(ASSETS / "logos/muttaka-logo.jpeg")
    rgba = white_to_alpha(logo.crop((240, 60, 1000, 758)))
    rgba = rgba.crop(rgba.getbbox())
    pad = 16
    canvas = Image.new("RGBA", (rgba.width + pad * 2, rgba.height + pad * 2), (0, 0, 0, 0))
    canvas.alpha_composite(rgba, (pad, pad))
    canvas.save(ASSETS / "logos/muttaka-hero.png", optimize=True)
    print("muttaka-hero.png", canvas.size)


def wadi_makkah():
    logo = Image.open(ASSETS / "logos/wadi-makkah-logo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    height = 300
    logo = logo.resize((round(logo.width * height / logo.height), height), Image.LANCZOS)
    logo.save(ASSETS / "logos/wadi-makkah-mark.png", optimize=True)
    print("wadi-makkah-mark.png", logo.size)


def screenshots():
    out = ASSETS / "screens"
    out.mkdir(exist_ok=True)
    jobs = {
        "desktop-home.jpg": ("screens/desktop/01-home.png", None),
        "desktop-spaces.jpg": ("screens/desktop/02-spaces.png", None),
        "desktop-pricing.jpg": ("screens/desktop/03-pricing.png", None),
        "mobile-home.jpg": ("screens/mobile/01-home.png", None),
        "mobile-spaces.jpg": ("screens/mobile/02-spaces.png", None),
        "mobile-pricing.jpg": ("screens/mobile/03-pricing.png", None),
        "mobile-contact.jpg": ("screens/mobile/04-contact.png", None),
        "workspace-hero.jpg": ("frontend/public/landing-hero.jpg", 1600),
    }
    for name, (src, width) in jobs.items():
        img = Image.open(REPO / src).convert("RGB")
        if width and img.width > width:
            img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
        img.save(out / name, quality=86, optimize=True, progressive=True)
        print(name, img.size)


def fonts():
    media = REPO / "frontend/.next/static/media"
    picks = {
        # Tajawal Arabic subsets (the Latin glyphs come from Geist)
        "tajawal-arabic-400.woff2": "4b676bcffc00356a-s.p.24y4-vc3jpn8m.woff2",
        "tajawal-arabic-500.woff2": "d54db18e8cd5f74f-s.p.0ji0xjltb6ro5.woff2",
        "tajawal-arabic-700.woff2": "48e6fa8a5baca31f-s.p.14yttwb5hb7vt.woff2",
        "tajawal-arabic-800.woff2": "e9f32d51db34fd0c-s.p.3dvstry878_5j.woff2",
        # Geist variable font, Latin subset
        "geist-latin.woff2": "caa3a2e1cccd8315-s.p.0wgildi0cnwt9.woff2",
    }
    for name, src in picks.items():
        path = media / src
        if path.exists():
            shutil.copyfile(path, ASSETS / "fonts" / name)
            print(name)
        else:
            print("skip (build the frontend first):", name)


if __name__ == "__main__":
    muttaka_lockup()
    muttaka_hero()
    wadi_makkah()
    screenshots()
    fonts()
