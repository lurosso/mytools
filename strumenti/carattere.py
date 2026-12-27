"""Alfabeto parametrico di MyTools.

Un solo scheletro di lettere, una voce diversa per ogni app. Ogni voce diventa un carattere
variabile: il peso va da 100 (a riposo) a 900 (in azione) e le pagine lo animano con font-weight.

    python strumenti/carattere.py            genera tutte le voci in src/font/
    python strumenti/carattere.py livella    ne genera una
"""
import array
import math
import os
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib.tables import ttProgram
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation

H, DESC = 700, -190

# t spessore · c contrasto (aste/traverse) · k larghezza · r curve 0-1 · q estremità tonde 0-1
# sp spazio tra lettere · sl inclinazione in gradi · x altezza minuscole · geo: "sq" squadrato, "di" diagonale
VOCI = {
    "mytools":     dict(geo="di", a=dict(t=112, k=.98, r=.62, x=510), b=dict(t=176, k=1.1, r=.62, x=530)),
    "biscord":     dict(geo="di", a=dict(t=150, k=1.0, r=1, q=.7, x=530), b=dict(t=186, k=1.08, r=1, q=.9, x=545)),
    "prendilo":    dict(geo="di", a=dict(t=150, k=.78, r=.4, x=540), b=dict(t=176, k=1.02, r=.4, x=550)),
    "easytransfer": dict(geo="di", a=dict(t=108, k=1.0, r=.5, sl=0, x=510), b=dict(t=126, k=1.06, r=.5, sl=16, x=515)),
    "easyconnect": dict(geo="di", a=dict(t=116, k=1.02, r=1, q=1, x=520), b=dict(t=150, k=1.02, r=1, q=1, x=530)),
    "iride":       dict(geo="di", a=dict(t=78, c=1.3, k=1.14, r=1, x=515), b=dict(t=150, c=1.2, k=1.18, r=1, x=530)),
    "specchio":    dict(geo="di", a=dict(t=44, c=3.1, k=1.08, r=.9, x=500), b=dict(t=92, c=1, k=1.2, r=.9, x=500)),
    "screencare":  dict(geo="di", a=dict(t=104, k=.52, r=.5, x=520), b=dict(t=104, k=1.72, r=.5, x=520)),
    "remoteio":    dict(geo="di", a=dict(t=122, k=.92, r=.85, q=.3, x=520), b=dict(t=164, k=1.0, r=.85, q=.3, x=530)),
    "pockettv":    dict(geo="di", a=dict(t=168, c=.5, k=.96, r=.7, x=530), b=dict(t=196, c=.62, k=1.16, r=.7, x=540)),
    "rectask":     dict(geo="di", a=dict(t=84, k=.94, r=.12, x=510), b=dict(t=132, k=.94, r=.12, x=520)),
    "sint":        dict(geo="di", a=dict(t=48, k=1.24, r=.7, sp=1.5, x=500), b=dict(t=120, k=1.24, r=.7, sp=1.1, x=510)),
    "voicerust":   dict(geo="di", a=dict(t=76, k=.96, r=.8, x=510), b=dict(t=204, k=1.18, r=.8, x=555)),
    "seccamera":   dict(geo="di", a=dict(t=78, k=.84, r=0, sp=1.2, x=510), b=dict(t=112, k=.9, r=0, x=515)),
    "foglio":      dict(geo="di", a=dict(t=66, c=1.7, k=.98, r=.95, x=490), b=dict(t=96, c=1.6, k=1.0, r=.95, x=505)),
    "calco":       dict(geo="di", a=dict(t=130, k=1.14, r=1, q=.35, x=530), b=dict(t=170, k=1.2, r=1, q=.35, x=545)),
    "livella":     dict(geo="di", a=dict(t=66, k=1.3, r=1, q=1, x=510), b=dict(t=108, k=1.3, r=1, q=1, x=515)),
    "penombra":    dict(geo="sq", a=dict(t=36, k=1.36, r=1, sp=1.6, x=500), b=dict(t=100, k=1.36, r=1, sp=1.6, x=505)),
    "taskmanager": dict(geo="di", a=dict(t=118, k=.6, r=.14, x=540), b=dict(t=150, k=.78, r=.14, x=550)),
    "stipetto":    dict(geo="di", a=dict(t=92, c=1.9, k=.94, r=.8, x=510), b=dict(t=120, c=1.7, k=1.04, r=.8, x=525)),
    "cubaria":     dict(geo="sq", a=dict(t=140, k=.98, r=0, x=560), b=dict(t=140, k=1.2, r=0, x=560)),
    "lume":        dict(geo="di", a=dict(t=42, k=.98, r=1, q=1, sp=1.3, x=500), b=dict(t=112, k=1.0, r=1, q=1, sp=1.15, x=510)),
    "mscleaner":   dict(geo="di", a=dict(t=70, c=1.3, k=.84, r=.74, x=505), b=dict(t=166, c=1.2, k=.96, r=.74, x=540)),
    "mailmaker":   dict(geo="di", a=dict(t=96, c=1.5, k=.86, r=.3, x=500), b=dict(t=176, c=1.4, k=.98, r=.3, x=525)),
    "alzato":      dict(geo="di", a=dict(t=62, k=.78, r=.05, x=520), b=dict(t=116, k=.82, r=.05, x=530)),
    "obdmaster":   dict(geo="sq", a=dict(t=80, k=1.12, r=.42, x=500), b=dict(t=136, k=1.22, r=.42, x=510)),
    "risacca":     dict(geo="di", a=dict(t=54, k=1.12, r=1, q=1, sp=1.25, x=540), b=dict(t=118, k=1.16, r=1, q=1, sp=1.1, x=545)),
    "ponte":       dict(geo="di", a=dict(t=70, c=.62, k=.74, r=1, q=.9, x=520), b=dict(t=150, c=.74, k=.84, r=1, q=.9, x=535)),
    "autobuy":     dict(geo="di", a=dict(t=148, k=.74, r=.18, x=545), b=dict(t=164, k=.92, r=.18, x=550)),
}
BASE = dict(t=110, c=1, k=1, r=.5, q=0, sp=1, sl=0, x=510)


class Penna:
    """Raccoglie poligoni con gli angoli arrotondati. Ogni tratto è un poligono: i tratti si sovrappongono."""

    def __init__(self, t, c):
        self.t, self.c, self.out = t, c, []

    def poligono(self, v, r, foro=False):
        """v: vertici in unità reali; r: raggio per vertice. Il contrasto è una scala orizzontale."""
        c, pts, n = self.c, [], len(v)
        s = [(x / c, y) for x, y in v]
        for i in range(n):
            (px, py), (x, y), (nx, ny) = s[i - 1], s[i], s[(i + 1) % n]
            ax, ay, bx, by = px - x, py - y, nx - x, ny - y
            la, lb = math.hypot(ax, ay) or 1e-6, math.hypot(bx, by) or 1e-6
            ax, ay, bx, by = ax / la, ay / la, bx / lb, by / lb
            phi = math.acos(max(-1, min(1, ax * bx + ay * by)))
            tan = math.tan(phi / 2)
            if r[i] <= .01 or tan < 1e-3 or tan > 200:
                pts += [(x, y, 1), (x, y, 0), (x, y, 1), (x, y, 0), (x, y, 1)]
                continue
            d = min(r[i] / tan, la / 2, lb / 2)
            rr = d * tan
            mx, my = ax + bx, ay + by
            lm = math.hypot(mx, my) or 1e-6
            k = rr / math.sin(phi / 2)
            cx, cy = x + mx / lm * k, y + my / lm * k
            p0, p1 = (x + ax * d, y + ay * d), (x + bx * d, y + by * d)
            a0, a1 = math.atan2(p0[1] - cy, p0[0] - cx), math.atan2(p1[1] - cy, p1[0] - cx)
            da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
            rc = rr / math.cos(da / 4)
            pts.append((*p0, 1))
            for j in range(2):
                m, e = a0 + da * (j + .5) / 2, a0 + da * (j + 1) / 2
                pts += [(cx + rc * math.cos(m), cy + rc * math.sin(m), 0), (cx + rr * math.cos(e), cy + rr * math.sin(e), 1)]
        area = sum(s[i][0] * s[(i + 1) % n][1] - s[(i + 1) % n][0] * s[i][1] for i in range(n))
        if (area > 0) != foro:
            pts.reverse()
        self.out.append([(x * c, y, on) for x, y, on in pts])

    def tratto(self, p, R=0, cap=0, raggi=None):
        """Linea spezzata di spessore costante. R: raggio esterno degli angoli (o raggi: uno per angolo)."""
        t, c = self.t, self.c
        s = [(x / c, y) for x, y in p]
        dirs = []
        for (x0, y0), (x1, y1) in zip(s, s[1:]):
            length = math.hypot(x1 - x0, y1 - y0) or 1e-6
            dirs.append(((x1 - x0) / length, (y1 - y0) / length))
        lato = {1: [], -1: []}
        for g in (1, -1):
            for i, (x, y) in enumerate(s):
                if i in (0, len(s) - 1):
                    dx, dy = dirs[0] if i == 0 else dirs[-1]
                    lato[g].append((x - dy * g * t / 2, y + dx * g * t / 2, cap * t / 2))
                    continue
                (ax, ay), (bx, by) = dirs[i - 1], dirs[i]
                cross, dot = ax * by - ay * bx, ax * bx + ay * by
                f = g * t / 2 / max(.2, 1 + dot)
                r0 = raggi[i - 1] if raggi else R
                interno = (cross > 0) == (g > 0)
                lato[g].append((x - (ay + by) * f, y + (ax + bx) * f, max(r0 - t, 0) if interno else r0))
        v = lato[1] + lato[-1][::-1]
        self.poligono([(x * c, y) for x, y, _ in v], [r for *_, r in v])

    def anello(self, x0, y0, x1, y1, raggi):
        """Rettangolo arrotondato vuoto. raggi: basso-sx, alto-sx, alto-dx, basso-dx."""
        t, tv = self.t, self.t * self.c
        self.poligono([(x0, y0), (x0, y1), (x1, y1), (x1, y0)], raggi)
        self.poligono([(x0 + tv, y0 + t), (x0 + tv, y1 - t), (x1 - tv, y1 - t), (x1 - tv, y0 + t)],
                      [max(r - t, 0) for r in raggi], foro=True)

    def largh(self, x0, y0, x1, y1):
        """Larghezza del taglio orizzontale di una diagonale perché lo spessore resti t."""
        c = self.c
        return self.t * math.hypot((x1 - x0) / c, y1 - y0) / abs(y1 - y0) * c

    def diag(self, x0, y0, x1, y1, cap=0, lim=1e9):
        w = min(self.largh(x0, y0, x1, y1), lim) / 2
        self.poligono([(x0 - w, y0), (x0 + w, y0), (x1 + w, y1), (x1 - w, y1)], [cap * self.t / 2] * 4)


def glifo(ch, P, geo):
    """Restituisce (contorni, avanzamento) di un carattere per i parametri P."""
    t, k, X, q = P["t"], P["k"], P["x"], P["q"]
    tv = t * P["c"]
    lato = (54 - .16 * min(tv, 200)) * P["sp"] * (.55 + .45 * k) + 10
    grassetto = max(0, tv - 90) * .55

    def W(base):
        return base * k + grassetto

    def penna(barre=2, h=H):
        """Con tre traverse nella stessa altezza lo spessore orizzontale si limita, quello verticale no."""
        tt = min(t, h * (.238 if barre == 3 else .36))
        return Penna(tt, tv / tt), tt

    def fine(p, w, sx=1.0, dx=1.0):
        s = math.tan(math.radians(P["sl"]))
        o = lato * sx
        return [[(x + o + y * s, y, on) for x, y, on in c] for c in p.out], w + lato * (sx + dx)

    sq = geo == "sq"
    L = tv / 2

    def raggio(w, h):
        return P["r"] * min(w / P["c"], h) / 2

    # ---------------------------------------------------------------- maiuscole
    if ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        base = dict(I=0, J=430, L=440, E=460, F=440, T=520, M=700, W=800, O=590, Q=590, C=540, G=575, D=560,
                    A=590, V=590, N=570, H=550, K=560, X=570, Y=570).get(ch, 525)
        w = W(base) if ch != "I" else tv
        p, tt = penna(3 if ch in "BEGS" else 2)
        A, B_, M = H - tt / 2, tt / 2, H / 2
        D, r = w - L, raggio(w, H)
        rp = raggio(w, H / 2 + tt / 2)
        if ch == "A":
            if sq:
                p.tratto([(L, 0), (L, A), (D, A), (D, 0)], r, q)
                p.tratto([(L, H * .36), (D, H * .36)])
            else:
                hw = p.largh(0, 0, w / 2, H)
                p.diag(hw / 2, 0, w / 2, H, q, w * .5)
                p.diag(w - hw / 2, 0, w / 2, H, q, w * .5)
                y = H * .2 + tt / 2
                g = (w / 2 - hw / 2) * (y / H) + hw / 2
                p.tratto([(g, y), (w - g, y)])
                return fine(p, w, .35, .35)
        elif ch == "B":
            p.tratto([(L, 0), (L, H)])
            i = w * .05
            p.tratto([(L, A), (D - i, A), (D - i, M), (L, M)], rp)
            p.tratto([(L, M), (D, M), (D, B_), (L, B_)], rp)
        elif ch == "C":
            if sq:
                p.tratto([(w, A), (L, A), (L, B_), (w, B_)], r, q)
            else:
                p.tratto([(D, H * .66), (D, A), (L, A), (L, B_), (D, B_), (D, H * .34)], r, q)
        elif ch == "D":
            p.anello(0, 0, w, H, [0, 0, r, r])
        elif ch == "E":
            p.tratto([(w, A), (L, A), (L, B_), (w, B_)], r * (.8 if sq else 0), q)
            p.tratto([(L, M), (w * .9, M)], 0, q)
        elif ch == "F":
            p.tratto([(w, A), (L, A), (L, 0)], r * (.8 if sq else 0), q)
            p.tratto([(L, H * .47), (w * .88, H * .47)], 0, q)
        elif ch == "G":
            y = H * .49 - tt / 2
            p.tratto([(D, H * .68) if not sq else (w, A), (D, A) if not sq else (w * .9, A), (L, A), (L, B_), (D, B_), (D, y)], r, 0,
                     raggi=[r if not sq else 0, r, r, r])
            p.tratto([(w, y), (w * .54, y)], 0, q)
        elif ch == "H":
            p.tratto([(L, 0), (L, H)], 0, q)
            p.tratto([(D, 0), (D, H)], 0, q)
            p.tratto([(L, M), (D, M)])
        elif ch == "I":
            p.tratto([(L, 0), (L, H)], 0, q)
        elif ch == "J":
            p.tratto([(D, H), (D, B_), (L, B_), (L, H * .3)], raggio(w, H * .8), q)
        elif ch == "K":
            p.tratto([(L, 0), (L, H)], 0, q)
            hw = p.largh(tv, H * .4, w, H)
            p.diag(tv + hw * .1, H * .33, w - hw / 2, H, q, w * .52)
            hw = p.largh(tv, H * .6, w, 0)
            p.diag(tv + hw * .55, H * .6, w - hw / 2 + 6, 0, q, w * .52)
            return fine(p, w, 1, .3)
        elif ch == "L":
            p.tratto([(L, H), (L, B_), (w, B_)], r * (.8 if sq else 0), q)
            return fine(p, w, 1, .5)
        elif ch == "M":
            if sq:
                p.tratto([(L, 0), (L, A), (D, A), (D, 0)], r, q)
                p.tratto([(w / 2, A), (w / 2, 0)], 0, q)
            else:
                p.tratto([(L, 0), (L, H)], 0, q)
                p.tratto([(D, 0), (D, H)], 0, q)
                hw = min(p.largh(L, H, w / 2, H * .22), w * .4)
                p.diag(hw / 2, H, w / 2, H * .16, 0, w * .4)
                p.diag(w - hw / 2, H, w / 2, H * .16, 0, w * .4)
        elif ch == "N":
            if sq:
                p.tratto([(L, 0), (L, A), (D, A), (D, 0)], 0, q, raggi=[0, r])
            else:
                p.tratto([(L, 0), (L, H)], 0, q)
                p.tratto([(D, 0), (D, H)], 0, q)
                hw = min(p.largh(tv / 2, H, w - tv / 2, 0), w * .46)
                p.diag(hw / 2, H, w - hw / 2, 0, 0, w * .46)
        elif ch in "OQ":
            p.anello(0, 0, w, H, [r] * 4)
            if ch == "Q":
                hw = p.largh(w * .6, H * .26, w * .98, -H * .05)
                p.diag(w * .6, H * .27, w - hw * .35, -H * .06, 0, w * .4)
        elif ch in "PR":
            y = H * .4
            p.tratto([(L, 0), (L, H)], 0, q)
            p.tratto([(L, A), (D, A), (D, y), (L, y)], raggio(w, H - y + tt / 2))
            if ch == "R":
                if sq:
                    p.tratto([(w * .5, y), (D, y), (D, 0)], r * .7)
                else:
                    hw = p.largh(w * .45, y, w, 0)
                    p.diag(w * .5, y + tt * .2, w - hw / 2 + 8, 0, q, w * .5)
                return fine(p, w, 1, .45)
            return fine(p, w, 1, .5)
        elif ch == "S":
            if sq:
                p.tratto([(w, A), (L, A), (L, M), (D, M), (D, B_), (0, B_)], rp, q)
            else:
                p.tratto([(D, H * .72), (D, A), (L, A), (L, M), (D, M), (D, B_), (L, B_), (L, H * .28)], rp, q)
        elif ch == "T":
            p.tratto([(0, A), (w, A)], 0, q)
            p.tratto([(w / 2, 0), (w / 2, H)], 0, q)
            return fine(p, w, .35, .35)
        elif ch == "U":
            p.tratto([(L, H), (L, B_), (D, B_), (D, H)], r, q)
        elif ch == "V":
            hw = p.largh(0, H, w / 2, 0)
            p.diag(w / 2, 0, hw / 2, H, q, w * .5)
            p.diag(w / 2, 0, w - hw / 2, H, q, w * .5)
            return fine(p, w, .3, .3)
        elif ch == "W":
            if sq:
                p.tratto([(L, H), (L, B_), (D, B_), (D, H)], r, q)
                p.tratto([(w / 2, B_), (w / 2, H)], 0, q)
            else:
                hw = min(p.largh(0, H, w * .27, 0), w * .28)
                for a, b in ((hw / 2, w * .27), (w / 2, w * .27), (w / 2, w * .73), (w - hw / 2, w * .73)):
                    p.diag(b, 0, a, H, q, w * .28)
                return fine(p, w, .3, .3)
        elif ch == "X":
            hw = min(p.largh(0, H, w, 0), w * .5)
            p.diag(hw / 2, 0, w - hw / 2, H, q, w * .5)
            p.diag(w - hw / 2, 0, hw / 2, H, q, w * .5)
            return fine(p, w, .35, .35)
        elif ch == "Y":
            if sq:
                p.tratto([(L, H), (L, H * .42), (D, H * .42), (D, H)], r * .8, q)
                p.tratto([(w / 2, H * .42), (w / 2, 0)], 0, q)
            else:
                hw = min(p.largh(0, H, w / 2, H * .38), w * .5)
                p.diag(w / 2, H * .36, hw / 2, H, q, w * .5)
                p.diag(w / 2, H * .36, w - hw / 2, H, q, w * .5)
                p.tratto([(w / 2, 0), (w / 2, H * .42)], 0, q)
            return fine(p, w, .3, .3)
        elif ch == "Z":
            p.tratto([(0, A), (w, A)], 0, q)
            p.tratto([(0, B_), (w, B_)], 0, q)
            hw = min(p.largh(0, 0, w, H), w * .55)
            p.diag(hw / 2, B_, w - hw / 2, A, 0, w * .55)
            return fine(p, w, .7, .7)
        return fine(p, w)

    # ---------------------------------------------------------------- cifre
    if ch in "0123456789":
        w = W(500 if ch != "1" else 330)
        p, tt = penna(3 if ch in "235689" else 2)
        A, B_, M, D = H - tt / 2, tt / 2, H / 2, w - L
        r, rp = raggio(w, H), raggio(w, H / 2 + tt / 2)
        if ch == "0":
            p.anello(0, 0, w, H, [r] * 4)
        elif ch == "1":
            p.tratto([(0, A), (D - w * .14, A), (D - w * .14, 0)], 0, q)
        elif ch == "2":
            p.tratto([(L, H * .7), (L, A), (D, A), (D, M), (L, M), (L, B_), (w, B_)], rp, q, raggi=[rp, rp, rp, rp, 0])
        elif ch == "3":
            p.tratto([(L, H * .73), (L, A), (D, A), (D, B_), (L, B_), (L, H * .27)], rp, q)
            p.tratto([(w * .3, M), (D, M)], 0, q)
        elif ch == "4":
            y = H * .24
            p.tratto([(L, H), (L, y), (w, y)], 0, q)
            p.tratto([(w * .74, H * .56), (w * .74, 0)], 0, q)
        elif ch == "5":
            p.tratto([(w * .94, A), (L, A), (L, M), (D, M), (D, B_), (L, B_), (L, H * .24)], rp, q, raggi=[0, 0, rp, rp, rp])
        elif ch in "69":
            g = Penna(p.t, p.c)
            g.anello(0, 0, w, M + tt / 2, [rp] * 4)
            g.tratto([(D, H * .74), (D, A), (L, A), (L, H * .25)], raggio(w, H * .8), q)
            p.out = g.out if ch == "6" else [[(w - x, H - y, on) for x, y, on in c] for c in g.out]
        elif ch == "7":
            hw = p.largh(w * .25, 0, w, H)
            p.tratto([(0, A), (w, A)], 0, q)
            p.diag(w * .3, 0, w - hw / 2, A, q, w * .5)
        elif ch == "8":
            i = w * .04
            p.anello(0, 0, w, M + tt / 2, [rp] * 4)
            p.anello(i, M - tt / 2, w - i, H, [rp] * 4)
        return fine(p, w)

    # ---------------------------------------------------------------- minuscole
    if ch in "abcdefghijklmnopqrstuvwxyz":
        base = dict(i=0, l=0, j=170, f=300, r=310, t=310, m=720, w=700, s=430, c=440, z=430, k=460, v=470, x=470, y=470, e=470, a=460).get(ch, 475)
        w = W(base) if ch not in "il" else tv
        p, tt = penna(3 if ch in "aes" else 2, X)
        A, B_, M, D, G = X - tt / 2, tt / 2, X / 2, w - L, DESC + tt / 2
        r, rp = raggio(w, X), raggio(w, X / 2 + tt / 2)
        if ch == "a":
            y = X * .56 - tt / 2 + 4
            p.tratto([(L * 1.1, A), (D, A), (D, 0)], r, q)
            p.tratto([(D, y), (L, y), (L, B_), (D, B_)], raggio(w, y + tt / 2))
        elif ch in "bdpq":
            alto, basso = (H, 0) if ch in "bd" else (X, DESC)
            asta = L if ch in "bp" else D
            p.anello(0, 0, w, X, [0, 0, r, r] if ch in "bp" else [r, r, 0, 0])
            p.tratto([(asta, basso), (asta, alto)], 0, q)
        elif ch == "c":
            p.tratto([(D, X * .68), (D, A), (L, A), (L, B_), (D, B_), (D, X * .32)] if not sq else [(w, A), (L, A), (L, B_), (w, B_)], r, q)
        elif ch == "e":
            p.tratto([(w * .95, B_), (L, B_), (L, A), (D, A), (D, M), (L, M)], r, q, raggi=[r, r, rp, 0])
        elif ch == "f":
            c = w * .42
            p.tratto([(w, H - tt / 2), (c, H - tt / 2), (c, 0)], raggio(w * 1.1, X), q)
            p.tratto([(0, A), (w * .94, A)], 0, q)
            return fine(p, w, .4, .3)
        elif ch == "g":
            p.anello(0, 0, w, X, [r, r, 0, 0])
            p.tratto([(D, X), (D, G), (L * .7, G)], r, q)
        elif ch in "hn":
            p.tratto([(L, 0), (L, H if ch == "h" else X)], 0, q)
            p.tratto([(L, A), (D, A), (D, 0)], r, q)
        elif ch in "ij":
            if ch == "i":
                p.tratto([(L, 0), (L, X)], 0, q)
            else:
                p.tratto([(D, X), (D, G), (0, G)], raggio(w * 1.4, X), q)
            z = min(max(tv, 70), 170)
            xc = L if ch == "i" else D
            y0 = max(X + 46, H - z * .95)
            p.poligono([(xc - z / 2, y0), (xc - z / 2, y0 + z), (xc + z / 2, y0 + z), (xc + z / 2, y0)], [max(P["r"], q) * z / P["c"] / 2] * 4)
            if ch == "j":
                return fine(p, w, .2, 1)
        elif ch == "k":
            p.tratto([(L, 0), (L, H)], 0, q)
            hw = p.largh(tv, X * .3, w, X)
            p.diag(tv + hw * .1, X * .28, w - hw / 2, X, q, w * .52)
            hw = p.largh(tv, X * .6, w, 0)
            p.diag(tv + hw * .5, X * .62, w - hw / 2 + 6, 0, q, w * .52)
            return fine(p, w, 1, .3)
        elif ch == "l":
            p.tratto([(L, 0), (L, H)], 0, q)
        elif ch == "m":
            p.tratto([(L, 0), (L, X)], 0, q)
            rm = raggio(w * .56, X)
            p.tratto([(L, A), (w / 2, A), (w / 2, 0)], rm, q)
            p.tratto([(w / 2 - L, A), (D, A), (D, 0)], rm, q)
        elif ch == "o":
            p.anello(0, 0, w, X, [r] * 4)
        elif ch == "r":
            p.tratto([(L, 0), (L, X)], 0, q)
            p.tratto([(L, A), (w, A)], 0, q)
            return fine(p, w, 1, .3)
        elif ch == "s":
            p.tratto([(w * .95, A), (L, A), (L, M), (D, M), (D, B_), (w * .05, B_)], rp, q)
        elif ch == "t":
            c = w * .4
            p.tratto([(c, H * .9), (c, B_), (w, B_)], raggio(w * 1.1, X), q)
            p.tratto([(0, A), (w * .96, A)], 0, q)
            return fine(p, w, .4, .4)
        elif ch == "u":
            p.tratto([(L, X), (L, B_), (D, B_)], r, q)
            p.tratto([(D, 0), (D, X)], 0, q)
        elif ch == "v":
            hw = p.largh(0, X, w / 2, 0)
            p.diag(w / 2, 0, hw / 2, X, q, w * .5)
            p.diag(w / 2, 0, w - hw / 2, X, q, w * .5)
            return fine(p, w, .3, .3)
        elif ch == "w":
            hw = min(p.largh(0, X, w * .27, 0), w * .28)
            for a, b in ((hw / 2, w * .27), (w / 2, w * .27), (w / 2, w * .73), (w - hw / 2, w * .73)):
                p.diag(b, 0, a, X, q, w * .28)
            return fine(p, w, .3, .3)
        elif ch == "x":
            hw = min(p.largh(0, X, w, 0), w * .5)
            p.diag(hw / 2, 0, w - hw / 2, X, q, w * .5)
            p.diag(w - hw / 2, 0, hw / 2, X, q, w * .5)
            return fine(p, w, .35, .35)
        elif ch == "y":
            p.tratto([(L, X), (L, B_), (D, B_)], r, q)
            p.tratto([(D, X), (D, G), (L * .7, G)], r, q)
        elif ch == "z":
            p.tratto([(0, A), (w, A)], 0, q)
            p.tratto([(0, B_), (w, B_)], 0, q)
            hw = min(p.largh(0, 0, w, X), w * .55)
            p.diag(hw / 2, B_, w - hw / 2, A, 0, w * .55)
            return fine(p, w, .7, .7)
        return fine(p, w)

    # ---------------------------------------------------------------- segni
    p = Penna(min(t, 150), P["c"])
    z = min(max(tv, 74), 176)
    rz = max(P["r"], q) * z / P["c"] / 2

    def punto(x, y, zz=z):
        p.poligono([(x, y), (x, y + zz), (x + zz, y + zz), (x + zz, y)], [rz * zz / z] * 4)

    def apice(x):
        p.poligono([(x, H - 230), (x, H), (x + z * .8, H), (x + z * .62, H - 230)], [0] * 4)

    m = H * .36
    if ch == " ":
        return [], 200 * (.5 + .5 * k) + 40 * P["sp"]
    if ch in ".…":
        for i in range(3 if ch == "…" else 1):
            punto(i * z * 1.7, 0)
        return fine(p, z * (4.4 if ch == "…" else 1), .8, .8)
    if ch in ",;":
        p.poligono([(-z * .1, -110), (z * .1, z), (z * 1.05, z), (z * .55, -110)], [0] * 4)
        if ch == ";":
            punto(z * .1, X - z)
        return fine(p, z, .8, .8)
    if ch == ":":
        punto(0, 0), punto(0, X - z)
        return fine(p, z)
    if ch == "·":
        punto(0, X / 2 - z / 2)
        return fine(p, z)
    if ch == "!":
        p.poligono([(z * .16, z * 1.35), (0, H), (z, H), (z * .84, z * 1.35)], [0] * 4)
        punto(0, 0)
        return fine(p, z)
    if ch == "?":
        w = W(430)
        o = Penna(min(t, H * .2), tv / min(t, H * .2))
        o.tratto([(L, H * .72), (L, H - o.t / 2), (w - L, H - o.t / 2), (w - L, H * .46), (w / 2, H * .46), (w / 2, z * 1.35)],
                 raggio(w, H * .54), q, raggi=[raggio(w, H * .5)] * 3 + [0])
        p.out += o.out
        punto(w / 2 - z / 2, 0)
        return fine(p, w, .6, .6)
    if ch in "'’":
        apice(0)
        return fine(p, z * .8, .7, .7)
    if ch in "“”\"":
        apice(0), apice(z * 1.25)
        return fine(p, z * 2.05, .7, .7)
    if ch in "-–—":
        w = W({"-": 250, "–": 460, "—": 720}[ch])
        p.tratto([(0, m), (w, m)], 0, q)
        return fine(p, w)
    if ch == "_":
        w = W(460)
        p.tratto([(0, -70), (w, -70)], 0, q)
        return fine(p, w, .3, .3)
    if ch == "+":
        w = W(400)
        p.tratto([(0, m), (w, m)], 0, q), p.tratto([(w / 2, m - 200 * k - t * .2), (w / 2, m + 200 * k + t * .2)], 0, q)
        return fine(p, w)
    if ch == "=":
        w = W(400)
        p = Penna(min(t, 120), tv / min(t, 120))
        for y in (m - p.t * .95, m + p.t * .95):
            p.tratto([(0, y), (w, y)], 0, q)
        return fine(p, w)
    if ch == "×":
        w = W(380)
        hw = min(p.largh(0, 0, w, 400), w * .5)
        p.diag(hw / 2, m - 190, w - hw / 2, m + 190, q, w * .5), p.diag(w - hw / 2, m - 190, hw / 2, m + 190, q, w * .5)
        return fine(p, w)
    if ch == "/":
        w = W(320)
        p.diag(tv * .4, -60, w - tv * .4, H + 40, q)
        return fine(p, w, .3, .3)
    if ch in "()":
        w = W(200)
        pts = [(w, H + 40), (L, H + 40), (L, -100), (w, -100)]
        p.tratto(pts if ch == "(" else [(w - x, y) for x, y in pts], raggio(w * 1.8, H) * 1.0, q)
        return fine(p, w, .7, .7)
    if ch == "%":
        w = W(640)
        o = Penna(min(t, 84), min(tv, 100) / min(t, 84))
        d, hh = w * .4, H * .46
        rr = P["r"] * min(d / o.c, hh) / 2
        o.anello(0, H - hh, d, H, [rr] * 4), o.anello(w - d, 0, w, hh, [rr] * 4)
        o.diag(w * .28, 0, w * .72, H)
        return [[(x + lato, y, on) for x, y, on in c] for c in o.out], w + 2 * lato
    if ch == "&":
        w = W(560)
        p, tt = penna(3)
        rp = raggio(w * .8, H / 2)
        p.anello(w * .1, H / 2 - tt / 2, w * .72, H, [rp] * 4)
        p.anello(0, 0, w * .84, H / 2 + tt / 2, [rp] * 4)
        p.tratto([(w * .5, tt / 2), (w, tt / 2)], 0, q)
        p.tratto([(w * .84 - L, H * .3), (w, H * .3)], 0, q)
        return fine(p, w, 1, .6)
    if ch == "€":
        w = W(540)
        p, tt = penna(3)
        i = w * .12
        p.tratto([(w - L, H * .7), (w - L, H - tt / 2), (L + i, H - tt / 2), (L + i, tt / 2), (w - L, tt / 2), (w - L, H * .3)], raggio(w, H), q)
        o = Penna(min(tt, 74), tv / min(tt, 74))
        for y in (H * .41, H * .59):
            o.tratto([(0, y), (w * .7, y)], 0, q)
        p.out += o.out
        return fine(p, w)
    if ch == "→":
        w = W(620)
        p.tratto([(0, m), (w - tv * .6, m)], 0, q)
        p.tratto([(w * .6, m + w * .3), (w - tv * .75, m), (w * .6, m - w * .3)], 0, q)
        return fine(p, w)
    if ch == "°":
        w = 190 + tv * .4
        o = Penna(min(t, 70), 1)
        o.anello(0, H - w, w, H, [w / 2] * 4)
        return [[(x + lato, y, on) for x, y, on in c] for c in o.out], w + 2 * lato
    raise KeyError(ch)


ACCENTI = {"à": "a`", "è": "e`", "é": "e´", "ì": "i`", "ò": "o`", "ù": "u`", "À": "A`", "È": "E`", "É": "E´", "Ì": "I`", "Ò": "O`", "Ù": "U`"}
SEGNI = " _.,:;!?'’“”-–—+=×/()%&€→°·…"
LETTERE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"


def accentata(ch, P, geo):
    base, segno = ACCENTI[ch]
    cont, adv = glifo(base, P, geo)
    if base == "i":
        cont = cont[:1]
    y0 = (P["x"] if base.islower() else H) + 50
    w = max(P["t"] * P["c"], 80)
    s, xc = (-1 if segno == "`" else 1), adv / 2 + math.tan(math.radians(P["sl"])) * y0
    v = [(xc - w * .42 - s * 40, y0), (xc + s * 60 - w * .5, y0 + 150), (xc + s * 60 + w * .5, y0 + 150), (xc + w * .42 - s * 40, y0)]
    p = Penna(P["t"], 1)
    p.poligono(v, [0] * 4)
    return cont + p.out, adv


KERN = {"AV": -70, "VA": -70, "AT": -70, "TA": -70, "AY": -70, "YA": -70, "LT": -80, "LY": -80, "LV": -70, "PA": -60, "FA": -50,
        "To": -60, "Ta": -60, "Te": -60, "Tu": -50, "Vo": -40, "Va": -40, "Ve": -40, "Yo": -50, "Ya": -50, "r.": -60, "r,": -60,
        "v.": -50, "y.": -40, "P.": -90, "T.": -80, "V.": -80, "F.": -80, "rt": 20, "Li": 0, "l'": -10, "L'": -70, "RT": -20, "TO": -20, "OT": -20}


def genera(nome, cartella):
    v = VOCI[nome]
    A, B = {**BASE, **v["a"]}, {**BASE, **v["b"]}
    nomi, mappa, ga, gb = [".notdef"], {}, {".notdef": ([], 500)}, {".notdef": ([], 500)}
    for ch in LETTERE + SEGNI + "".join(ACCENTI):
        n = f"uni{ord(ch):04X}"
        f = accentata if ch in ACCENTI else glifo
        nomi.append(n)
        mappa[ord(ch)] = n
        ga[n], gb[n] = f(ch, A, v["geo"]), f(ch, B, v["geo"])
    mappa[0xA0], mappa[0x2011], mappa[0x22] = mappa[0x20], mappa[0x2D], mappa[0x201D]

    glyf, metr, var = {}, {}, {}
    for n in nomi:
        (ca, wa), (cb, wb) = ga[n], gb[n]
        d, punti, segni, fine_c = [], [], [], []
        for a, b in zip(ca, cb):
            assert len(a) == len(b), n
            pa = [(round(x), round(y)) for x, y, _ in a]
            punti += pa
            segni += [on for *_, on in a]
            fine_c.append(len(punti) - 1)
            d += [(round(q[0]) - s[0], round(q[1]) - s[1]) for s, q in zip(pa, b)]
        g = Glyph()
        g.numberOfContours = len(ca)
        if ca:
            g.coordinates, g.flags, g.endPtsOfContours = GlyphCoordinates(punti), array.array("B", segni), fine_c
            g.program = ttProgram.Program()
            g.program.fromBytecode(b"")
        glyf[n] = g
        metr[n] = (round(wa), 0)
        d += [(0, 0), (round(wb) - round(wa), 0), (0, 0), (0, 0)]
        var[n] = [TupleVariation({"wght": (0, 1, 1)}, d)]

    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(nomi)
    fb.setupCharacterMap(mappa)
    fb.setupGlyf(glyf)
    for n in nomi:
        g = fb.font["glyf"][n]
        if g.numberOfContours > 0:
            g.flags[0] |= 0x40  # contorni sovrapposti
        metr[n] = (metr[n][0], getattr(g, "xMin", 0) or 0)
    fb.setupHorizontalMetrics(metr)
    fb.setupHorizontalHeader(ascent=860, descent=-240)
    fam = f"MyTools {nome}"
    fb.setupNameTable(dict(familyName=fam, styleName="Regular", uniqueFontIdentifier=fam, fullName=fam, psName=fam.replace(" ", "-"), version="Version 1.0"))
    fb.setupOS2(sTypoAscender=860, sTypoDescender=-240, usWinAscent=960, usWinDescent=260, sxHeight=round(A["x"]), sCapHeight=H, achVendID="MYTL")
    fb.setupPost()
    fb.setupFvar([("wght", 100, 100, 900, "Peso")], [])
    fb.setupGvar(var)
    righe = [f"pos {mappa[ord(a[0])]} {mappa[ord(a[1])]} {round(k * (.5 + .5 * A['k']))};" for a, k in KERN.items() if k]
    fb.addOpenTypeFeatures("feature kern {\n" + "\n".join(righe) + "\n} kern;")
    fb.font.flavor = "woff"
    os.makedirs(cartella, exist_ok=True)
    dest = os.path.join(cartella, nome + ".woff")
    fb.save(dest)
    return os.path.getsize(dest)


if __name__ == "__main__":
    dest = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "font")
    for n in sys.argv[1:] or VOCI:
        print(f"{n:14s} {genera(n, dest) / 1024:5.1f} KB")
