# Bakes one tileable patch of ocean: slopes in red and green, height in blue.
# usage: waves.py OUT.webp
import sys
import numpy as np
from PIL import Image
N = 512; L = 24.0; g = 9.81; wind = np.array([1.0, .35]); wind /= np.hypot(*wind); V = 5.0
rng = np.random.default_rng(7)
k1 = np.fft.fftfreq(N, L / N) * 2 * np.pi
kx, ky = np.meshgrid(k1, k1); k = np.hypot(kx, ky); k[0, 0] = 1
cos = (kx * wind[0] + ky * wind[1]) / k
P = np.exp(-1 / (k * V * V / g) ** 2) / k ** 3.7 * (.25 + .75 * cos ** 2) * np.exp(-(k * .035) ** 2)
P[0, 0] = 0
h = (rng.normal(size=(N, N)) + 1j * rng.normal(size=(N, N))) * np.sqrt(P)
f = lambda z: np.fft.ifft2(z).real
H, X, Y = f(h), f(1j * kx * h), f(1j * ky * h)
s = np.std(np.hypot(X, Y)); X, Y, H = X / s, Y / s, H / np.std(H)
im = np.stack([X / 4, Y / 4, H / 4], -1) * .5 + .5
Image.fromarray((im.clip(0, 1) * 255).round().astype('uint8')).save(sys.argv[1], quality=92, method=6)
