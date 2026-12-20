from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

out = Path(__file__).resolve().parents[1] / 'resources' / 'icon.png'
size = 1024
im = Image.new('RGB', (size, size), '#08152f')
p = im.load()
for y in range(size):
    for x in range(size):
        t = (x + y) / (2 * size)
        p[x, y] = (int(8 + 45*t), int(21 + 4*t), int(47 + 24*t))
d = ImageDraw.Draw(im)
d.rounded_rectangle((70, 70, 954, 954), radius=170, outline='#9df3ff', width=18)
d.polygon([(512, 155), (235, 760), (789, 760)], fill='#ff73bd', outline='#9df3ff')
d.polygon([(512, 300), (386, 620), (638, 620)], fill='#08152f')
d.line((180, 822, 844, 822), fill='#8dffd8', width=22)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 82)
text = 'NEON I'
b = d.textbbox((0, 0), text, font=font)
d.text(((size - (b[2]-b[0]))/2, 850), text, font=font, fill='white')
im.save(out, 'PNG', optimize=True)
print(out)
