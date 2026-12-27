# Buca il cielo rimasto chiuso tra le due braccia nel ritaglio della hero (roccia.png). Uso: python buco.py <file.png> <x> <y> [prova.png]
# Parte da un punto dentro al buco e si allarga finché trova cielo chiaro; il bordo resta morbido.
import sys, cv2, numpy as np
f, x, y = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
im = cv2.imread(f, cv2.IMREAD_UNCHANGED); g = cv2.GaussianBlur(cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2GRAY), (0, 0), 1.6)
r = 150; Y, X = slice(max(0, y - r), y + r), slice(max(0, x - r), x + r)
z = g[Y, X].copy(); s = (x - X.start, y - Y.start); m = np.zeros((z.shape[0] + 2, z.shape[1] + 2), np.uint8)
print('cielo nel punto di partenza:', z[s[1], s[0]])
cv2.floodFill(z, m, s, 255, loDiff=int(sys.argv[5]) if len(sys.argv) > 5 else 26, upDiff=30, flags=4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8))
m = m[1:-1, 1:-1]; print('pixel tolti:', int((m > 0).sum()), 'riquadro:', cv2.boundingRect(m))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); m = cv2.dilate(m, np.ones((3, 3), np.uint8))
k = cv2.GaussianBlur(m, (0, 0), 1.1).astype(np.float32) / 255
a = im[Y, X, 3].astype(np.float32); im[Y, X, 3] = (a * (1 - k)).round().astype(np.uint8)
cv2.imwrite(sys.argv[4] if len(sys.argv) > 4 else f, im)
