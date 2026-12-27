"""Prepara las fotos y el logo para la web.
Uso: python3 fotos.py <carpeta con los originales>
Deja cada foto en public/img, hasta 1080 de ancho, con copias más chicas para celular, y anota sus medidas en src/data/fotos.json.
"""
import json, os, sys
import cv2
import numpy as np
from PIL import Image

ORIGEN = sys.argv[1]
IMG = 'public/img'
ANCHOS = (300, 560, 760)  # los mismos que en src/components/Foto.astro
os.makedirs(IMG, exist_ok=True)


def fotos():
    medidas = {}
    for f in sorted(os.listdir(ORIGEN)):
        nombre, ext = os.path.splitext(f)
        if nombre.startswith('logo') or ext not in ('.jpg', '.png'):
            continue
        im = Image.open(f'{ORIGEN}/{f}').convert('RGB')
        if im.width > 1080:
            im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
        im.save(f'{IMG}/{nombre}.webp', quality=82, method=6)
        for ancho in ANCHOS:
            if ancho <= im.width * .9:
                im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS).save(f'{IMG}/{nombre}-{ancho}.webp', quality=78, method=6)
        medidas[nombre] = [im.width, im.height]
    json.dump(medidas, open('src/data/fotos.json', 'w'), indent=1)
    return len(medidas)


def logo():
    """Quita los puntos rojos que dejó el recorte del fondo y suaviza el borde."""
    im = np.array(Image.open(f'{ORIGEN}/logo-original.png').convert('RGBA'))
    r, g, b, a = [im[..., k].astype(int) for k in range(4)]
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]
    rojo = (r > 110) & (g < r * .42) & (b < r * .42) & (np.hypot(xx - 627, yy - 630) > 520)
    rojo = cv2.dilate(rojo.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    lleno = ((a > 40) & ~rojo).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(lleno, connectivity=8)
    lleno = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - lleno, connectivity=4)
    for k in range(1, n):
        if st[k, 4] < 120:
            lleno[lab == k] = 1
    redondo = lambda d: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))
    lleno = cv2.erode(cv2.morphologyEx(lleno, cv2.MORPH_OPEN, redondo(7)), redondo(3))
    im[..., 3] = cv2.GaussianBlur(lleno * 255, (0, 0), 1.1)
    l = Image.fromarray(im, 'RGBA')
    l = l.crop(l.getbbox())
    lado = max(l.size)
    q = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    q.paste(l, ((lado - l.width) // 2, (lado - l.height) // 2))
    for t in (160, 380, 560):
        q.resize((t, t), Image.LANCZOS).save(f'public/logo-{t}.webp', quality=88, method=6)
    q.resize((64, 64), Image.LANCZOS).save('public/favicon.png')
    ap = Image.new('RGB', (180, 180), '#170e0a')
    m = q.resize((156, 156), Image.LANCZOS)
    ap.paste(m, (12, 12), m)
    ap.save('public/apple-touch-icon.png')
    # imagen para compartir en redes
    f = Image.open(f'{ORIGEN}/pato.jpg').convert('RGB')
    alto = round(f.height * 1200 / f.width)
    f = f.resize((1200, alto), Image.LANCZOS).crop((0, alto - 860, 1200, alto - 230))
    m = q.resize((190, 190), Image.LANCZOS)
    f.paste(m, (970, 40), m)
    f.save('public/compartir.jpg', quality=84)


print(fotos(), 'fotos')
logo()
