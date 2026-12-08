"""Remove third-party / old logos from kit photos and stamp the Tec360 wordmark."""
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

SRC = sys.argv[1]   # dir with crop-*.png
OUT = sys.argv[2]   # output dir
FONT = sys.argv[3]  # Outfit 800 woff
os.makedirs(OUT, exist_ok=True)

LIGHT = (238, 244, 247)
CYAN = (86, 180, 227)


def load(name):
    return cv2.imread(os.path.join(SRC, f"crop-{name}.png"))


def mask_rects(img, rects, bright=None):
    """rects: list of (x0,y0,x1,y1) or polygon lists. bright: threshold to keep only light pixels."""
    m = np.zeros(img.shape[:2], np.uint8)
    for r in rects:
        if len(r) == 4 and not isinstance(r[0], tuple):
            cv2.rectangle(m, (r[0], r[1]), (r[2], r[3]), 255, -1)
        else:
            cv2.fillPoly(m, [np.array(r, np.int32)], 255)
    if bright is not None:
        g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        m = cv2.bitwise_and(m, (g > bright).astype(np.uint8) * 255)
        m = cv2.dilate(m, np.ones((7, 7), np.uint8), iterations=2)
    return m


def inpaint(img, m, r=9):
    return cv2.inpaint(img, m, r, cv2.INPAINT_TELEA)


def smooth_region(img, rects, k=61):
    """Replace a region by a heavy blur of itself (good for gradients / embossing)."""
    m = mask_rects(img, rects)
    m = cv2.GaussianBlur(m, (31, 31), 0).astype(np.float32)[..., None] / 255
    blurred = cv2.GaussianBlur(img, (k, k), 0)
    return (img * (1 - m) + blurred * m).astype(np.uint8)


def stamp(img, x, y, size, angle=0, alpha=1.0, tone=None):
    """Draw TEC360 centered at (x,y)."""
    pil = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)).convert("RGBA")
    f = ImageFont.truetype(FONT, size)
    w1 = f.getlength("TEC")
    w2 = f.getlength("360")
    track = -0.03 * size
    W = int(w1 + w2 + track + size)
    H = int(size * 1.6)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    a = int(255 * alpha)
    c1 = (tone or LIGHT) + (a,)
    c2 = (tone or CYAN) + (a,)
    ox = size // 2
    d.text((ox, size * 0.2), "TEC", font=f, fill=c1)
    d.text((ox + w1 + track, size * 0.2), "360", font=f, fill=c2)
    layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    pil.alpha_composite(layer, (int(x - layer.width / 2), int(y - layer.height / 2)))
    return cv2.cvtColor(np.array(pil.convert("RGB")), cv2.COLOR_RGB2BGR)


def save(img, name):
    cv2.imwrite(os.path.join(OUT, f"{name}.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 88])


# --- Kit abierto -----------------------------------------------------------
k = load("kit")
lid = [(720, 205), (800, 205), (1005, 365), (975, 425), (880, 420), (695, 270)]
k = inpaint(k, mask_rects(k, [lid], bright=70), 11)
k = inpaint(k, mask_rects(k, [(780, 340, 840, 390)], bright=60), 5)            # pluma
k = smooth_region(k, [[(565, 355), (625, 350), (750, 445), (740, 500), (690, 490), (560, 390)]], 41)  # libreta
k = inpaint(k, mask_rects(k, [[(870, 465), (900, 450), (995, 515), (985, 560), (955, 560), (860, 490)]]), 9)  # pin
k = smooth_region(k, [[(640, 620), (700, 610), (800, 690), (790, 730), (730, 735), (630, 660)]], 61)  # tarjeta
k = smooth_region(k, [(1005, 575, 1130, 680)], 51)                               # chamarra texto
k = smooth_region(k, [(1190, 690, 1275, 810)], 51)                               # logo chamarra
k = inpaint(k, mask_rects(k, [(1610, 1170, 1720, 1280)]), 9)                     # marca de agua
k = stamp(k, 855, 318, 64, angle=-33)
save(k, "kit-abierto")

# --- Chamarra --------------------------------------------------------------
c = load("chamarra")
c = inpaint(c, mask_rects(c, [(205, 330, 315, 375)], bright=90), 7)
c = inpaint(c, mask_rects(c, [(385, 318, 448, 355)], bright=90), 7)
c = inpaint(c, mask_rects(c, [(490, 710, 530, 760)], bright=90), 5)
c = stamp(c, 262, 352, 26)
save(c, "chamarra")

# --- Tarjeta NFC -----------------------------------------------------------
n = load("nfc")
n = smooth_region(n, [(55, 165, 240, 255)], 81)
n = smooth_region(n, [(230, 230, 370, 315)], 81)
n = stamp(n, 145, 210, 40, angle=0)
n = stamp(n, 298, 268, 30, angle=0)
save(n, "tarjeta-nfc")

# --- Libreta y pluma -------------------------------------------------------
l = load("libreta")
l = smooth_region(l, [(40, 155, 365, 240)], 41)
l = l[:, :455]
l = stamp(l, 195, 198, 54, alpha=0.55)
save(l, "libreta")

# --- Pila portátil ---------------------------------------------------------
p = load("pila")
p = inpaint(p, mask_rects(p, [[(260, 330), (380, 240), (400, 270), (285, 365)]], bright=110), 9)
p = inpaint(p, mask_rects(p, [(440, 455, 630, 625)], bright=95), 11)
p = smooth_region(p, [(450, 470, 625, 615)], 71)
p = stamp(p, 330, 300, 46, angle=36)
save(p, "pila")

# --- Caja cerrada ----------------------------------------------------------
b = load("caja")
b = inpaint(b, mask_rects(b, [[(140, 170), (600, 80), (650, 175), (160, 270)]], bright=80), 15)
b = stamp(b, 380, 180, 96, angle=8)
save(b, "caja")

print("ok")
