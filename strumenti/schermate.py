"""Prepara le schermate per le vetrine: le porta alla misura giusta e le salva leggere in src/vetrine/<app>/<nome>.webp.

    python strumenti/schermate.py livella bolla=C:/foto/01.png tubo=C:/foto/02.png

Poi si citano in src/dati/vetrine.mjs con lo stesso nome. Serve Pillow (pip install pillow).
Prima di pubblicarle controlla che non mostrino nomi, indirizzi o messaggi veri.
"""
import os
import sys

from PIL import Image

radice = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "vetrine")
if len(sys.argv) < 3 or any("=" not in a for a in sys.argv[2:]):
    sys.exit(__doc__)
for voce in sys.argv[2:]:
    nome, file = voce.split("=", 1)
    im = Image.open(file).convert("RGB")
    largo = 1280 if im.width > im.height * 0.75 else 540  # finestre e TV larghe, telefoni stretti
    if im.width > largo:
        im = im.resize((largo, round(im.height * largo / im.width)), Image.LANCZOS)
    fuori = os.path.join(radice, sys.argv[1], nome + ".webp")
    os.makedirs(os.path.dirname(fuori), exist_ok=True)
    im.save(fuori, quality=82, method=6)
    print(f"{nome}: {im.width}x{im.height}, {os.path.getsize(fuori) // 1024} KB")
