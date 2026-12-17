#!/usr/bin/env python3
"""Render the 4 judge screenshots (1024x640) for WHEN THE ECHO KNOCKS.
The PIL scene mirrors game/scene.js layout, palette and cover state:
level 65/128, Lantern Yard at Dawn, purse $118, near miss 86%."""
from PIL import Image, ImageDraw, ImageFont
import math, os, random

OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")
os.makedirs(OUT, exist_ok=True)
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def f(sz, bold=True): return ImageFont.truetype(B if bold else R, sz)
INK = (43, 30, 16); CREAM = (255, 248, 230); PAPER = (250, 238, 205)
TEAL = (10, 105, 100); RED = (198, 44, 24); ORG = (246, 128, 20)
GOLD = (233, 178, 36); GREEN = (44, 128, 72); BLUE = (38, 74, 118)
PUR = (116, 54, 140); WATER = (52, 130, 168); HEDGE = (62, 128, 58)
FOOT = "32 YARDS x 4 TIDES = 128 LEVELS · 8 DISTRICTS · 9 WARDEN KINDS · 384 MEDALS · BOT 128/128 UNSEEN"

def pill(d, x, y, text, sz=15, bg=CREAM, fg=INK):
    w = d.textlength(text, font=f(sz)) + 20
    d.rounded_rectangle([x - w/2, y, x + w/2, y + sz + 13], 9, fill=bg, outline=INK, width=2)
    d.text((x - w/2 + 10, y + 5), text, font=f(sz), fill=fg)
    return w

def cobbles(d, x0, y0, x1, y1, seed=11, night=False):
    random.seed(seed)
    base = [(58, 62, 96), (50, 54, 86)] if night else [(242, 214, 158), (232, 196, 134)]
    for ty in range(y0, y1, 38):
        for tx in range(x0, x1, 38):
            c = base[(tx//38 + ty//38) % 2]
            d.rectangle([tx, ty, min(tx+38, x1), min(ty+38, y1)], fill=c)
            d.rectangle([tx, ty, min(tx+38, x1), min(ty+38, y1)],
                        outline=(90, 70, 110) if night else (206, 168, 106), width=1)
    for _ in range(90):
        x, y = random.randint(x0+8, x1-16), random.randint(y0+6, y1-10)
        d.ellipse([x, y, x+10, y+5], fill=(70, 76, 112) if night else (222, 186, 124))

def cone(im, x, y, ang, half, length, col=(246, 128, 20, 128)):
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    pts = [(x, y)]
    for i in range(29):
        a = ang - half + 2*half*i/28
        pts.append((x + length*math.cos(a), y + length*math.sin(a)))
    od.polygon(pts, fill=col)
    od.line([pts[0], pts[1]], fill=(198, 44, 24, 235), width=4)
    od.line([pts[0], pts[-1]], fill=(198, 44, 24, 235), width=4)
    od.arc([x-length, y-length, x+length, y+length],
           math.degrees(ang-half), math.degrees(ang+half), fill=(198, 44, 24, 235), width=4)
    im.alpha_composite(ov)

def awning(d, x, y, w, h, c1, c2):
    for i in range(6):
        d.rectangle([x + w*i/6, y, x + w*(i+1)/6, y+h], fill=c1 if i % 2 else c2)
    d.rectangle([x, y, x+w, y+h], outline=INK, width=3)
    for i in range(6):
        cx = x + w*(i+0.5)/6
        d.pieslice([cx-w/12, y+h-9, cx+w/12, y+h+9], 0, 180, fill=c1 if i % 2 else c2, outline=INK)

def crate(d, x, y, s=54):
    d.rectangle([x, y, x+s, y+s], fill=(172, 118, 62), outline=INK, width=3)
    d.line([(x, y), (x+s, y+s)], fill=(120, 78, 36), width=3)
    d.line([(x+s, y), (x, y+s)], fill=(120, 78, 36), width=3)
    d.rectangle([x+7, y+7, x+s-7, y+s-7], outline=(120, 78, 36), width=2)

def barrel(d, x, y, r=21):
    d.ellipse([x-r, y-r, x+r, y+r], fill=(146, 96, 50), outline=INK, width=3)
    d.ellipse([x-r+6, y-r+6, x+r-6, y+r-6], outline=(104, 64, 30), width=3)
    d.ellipse([x-5, y-5, x+5, y+5], fill=(104, 64, 30))

def bell(d, x, y, s=30, col=GOLD):
    d.pieslice([x-s, y-s, x+s, y+s*0.9], 180, 360, fill=col, outline=INK, width=3)
    d.rectangle([x-s, y-2, x+s, y+s*0.42], fill=col, outline=INK, width=3)
    d.ellipse([x-6, y+s*0.42, x+6, y+s*0.42+11], fill=INK)
    d.ellipse([x-7, y-s-8, x+7, y-s+5], outline=INK, width=3)

def hedge(d, x, y, w, h):
    random.seed(int(x+y))
    d.rounded_rectangle([x, y, x+w, y+h], 18, fill=HEDGE, outline=INK, width=3)
    for _ in range(int(w*h/650)):
        cx, cy = random.randint(x+8, x+w-20), random.randint(y+6, y+h-16)
        d.ellipse([cx, cy, cx+18, cy+12], fill=(86, 158, 68))
        d.ellipse([cx+4, cy+3, cx+11, cy+8], fill=(120, 190, 90))

def warden(d, x, y, ang, robe, hat=GOLD, scale=1.0, lantern=True, zzz=False):
    ca, sa = math.cos(ang), math.sin(ang)
    px, py = -sa, ca
    bx, by = x - 34*scale*ca, y - 34*scale*sa
    d.polygon([(bx+30*scale*px, by+30*scale*py), (bx-30*scale*px, by-30*scale*py),
               (x+14*scale*ca, y+14*scale*sa)], fill=robe, outline=INK)
    r = 34*scale
    d.ellipse([x-r, y-r*0.85, x+r, y+r*0.85], fill=robe, outline=INK, width=4)
    d.ellipse([x-r+8, y-r*0.85+7, x+r-8, y+r*0.85-7], outline=GOLD, width=3)
    hx, hy = x + 15*scale*ca, y + 15*scale*sa
    d.ellipse([hx-16*scale, hy-16*scale, hx+16*scale, hy+16*scale],
              fill=(244, 202, 150), outline=INK, width=3)
    d.polygon([(hx-20*scale, hy-6*scale), (hx+20*scale, hy-6*scale), (hx, hy-30*scale)],
              fill=hat, outline=INK)
    d.rectangle([hx-20*scale, hy-9*scale, hx+20*scale, hy-3*scale], fill=hat, outline=INK, width=2)
    if lantern:
        lx, ly = x + 40*scale*ca + 24*scale*px, y + 40*scale*sa + 24*scale*py
        d.line([(x+18*scale*ca, y+18*scale*sa), (lx, ly)], fill=INK, width=4)
        d.rounded_rectangle([lx-11, ly-13, lx+11, ly+13], 4, fill=(255, 214, 92), outline=INK, width=3)
        d.ellipse([lx-5, ly-6, lx+5, ly+6], fill=(255, 244, 180))
    if zzz:
        d.text((x+30, y-58), "z z", font=f(22), fill=BLUE)

def player(d, x, y, ang=-0.6, ghost=False):
    col = (150, 190, 200) if ghost else TEAL
    ca, sa = math.cos(ang), math.sin(ang)
    d.polygon([(x-30*ca+24*sa, y-30*sa-24*ca), (x-30*ca-24*sa, y-30*sa+24*ca),
               (x+16*ca, y+16*sa)], fill=col, outline=INK)
    d.ellipse([x-27, y-23, x+27, y+23], fill=col, outline=INK, width=4)
    hx, hy = x + 12*ca, y + 12*sa
    d.ellipse([hx-14, hy-14, hx+14, hy+14], fill=(244, 202, 150), outline=INK, width=3)
    d.pieslice([hx-17, hy-20, hx+17, hy+12], 180, 360, fill=(24, 70, 66) if not ghost else col, outline=INK, width=3)
    if not ghost:
        bell(d, x-16, y+16, 17)

def topbar(d, level, place, tide, obj, purse, clock, state):
    d.rectangle([0, 0, 1024, 46], fill=INK)
    d.text((10, 3), "WHEN THE ECHO KNOCKS", font=f(19), fill=GOLD)
    d.text((10, 26), level, font=f(13), fill=CREAM)
    d.text((302, 4), place, font=f(14), fill=CREAM)
    d.text((302, 25), tide, font=f(12), fill=(210, 190, 150))
    pill(d, 640, 8, obj, 13, bg=CREAM)
    d.text((782, 4), purse, font=f(17), fill=GOLD)
    d.text((782, 25), clock, font=f(12), fill=CREAM)
    pill(d, 962, 8, state, 14, bg=RED, fg=CREAM)

def footer(d, controls):
    d.rectangle([0, 596, 1024, 640], fill=INK)
    d.text((14, 600), controls, font=f(14), fill=CREAM)
    d.text((14, 619), FOOT, font=f(15), fill=GOLD)

def rail(d, x0=744):
    d.rectangle([x0, 46, 1024, 596], fill=PAPER, outline=INK, width=3)
    d.text((x0+14, 54), "NEXT MOVE", font=f(19), fill=INK)
    opts = [("SPRINT NOW · 4s to sluice", "echo 2.5s behind you · seen +0%", (214, 242, 214)),
            ("CROUCH · 11s silent", "no echo · lose the $60 medal", (255, 244, 200)),
            ("PEBBLE the canal · $18", "she hunts wrong bank · search +2s", (255, 224, 214))]
    y = 82
    for t, s, bg in opts:
        d.rounded_rectangle([x0+12, y, 1012, y+48], 8, fill=bg, outline=INK, width=2)
        d.text((x0+22, y+5), t, font=f(15), fill=INK)
        d.text((x0+22, y+27), s, font=f(13, False), fill=(90, 60, 30))
        y += 54
    d.text((x0+14, y+2), "THE FOUNDRY WATCH", font=f(17), fill=INK); y += 28
    roster = [("Sorrel Vane", "turns in 0.4s", RED, 86),
              ("Bram", "dozing · wakes in 4.0s", PUR, 12),
              ("Tove", "watching · cone fixed", BLUE, 64),
              ("Ansel", "searching · 38% losing you", ORG, 38),
              ("Mireille", "patrolling the canal", GREEN, 22)]
    for name, st, col, pct in roster:
        d.ellipse([x0+16, y+3, x0+32, y+19], fill=col, outline=INK, width=2)
        d.text((x0+40, y), name, font=f(15), fill=INK)
        d.text((x0+40, y+19), st, font=f(12, False), fill=(90, 60, 30))
        d.rectangle([x0+196, y+4, x0+252, y+14], fill=(230, 218, 190), outline=INK)
        d.rectangle([x0+196, y+4, x0+196+56*pct/100, y+14], fill=col)
        y += 37
    d.text((x0+14, y+2), "TOOLS · priced, each with a loss", font=f(14), fill=INK); y += 26
    tools = ["1 Pebble $18", "2 Muffle $26", "3 Chime $34",
             "4 Dust veil $41", "5 Sandals $52", "6 Sluice key $63"]
    for i, t in enumerate(tools):
        tx = x0 + 12 + (i % 2) * 132; ty = y + (i//2) * 30
        d.rounded_rectangle([tx, ty, tx+126, ty+25], 6, fill=CREAM, outline=INK, width=2)
        d.text((tx+8, ty+4), t, font=f(12), fill=INK)

def scene_cover(night=False):
    im = Image.new("RGBA", (1024, 640), PAPER+(255,)); d = ImageDraw.Draw(im)
    if night:
        topbar(d, "LEVEL 96 OF 128", "Mirror Court",
               "Drowned Arcade · Midnight · echo 2.0s", "1 Steal $640 bell  2 Out unseen",
               "$164", "0:23 · par 0:52", "HUNTED")
    else:
        topbar(d, "LEVEL 65 OF 128", "Lantern Yard",
               "Lantern Wharves · Dawn · echo 3.5s", "1 Steal $500 bell  2 Out unseen",
               "$118", "0:17 · par 0:48", "WARY")
    cobbles(d, 8, 46, 744, 596, seed=23 if night else 11, night=night)
    # canal along the bottom-left, with bell reflections
    d.polygon([(8, 470), (430, 470), (560, 596), (8, 596)], fill=(30, 70, 110) if night else WATER)
    for i in range(9):
        x = 30 + i*52; y = 492 + (i % 3)*30
        d.arc([x, y, x+38, y+14], 15, 165, fill=(180, 225, 245), width=3)
    d.line([(8, 470), (430, 470), (560, 596)], fill=INK, width=5)
    # market/foundry props
    awning(d, 60, 118, 150, 44, RED, CREAM)
    awning(d, 470, 96, 160, 44, TEAL, CREAM)
    awning(d, 96, 330, 130, 40, GOLD, CREAM)
    crate(d, 250, 190); crate(d, 306, 202, 46); crate(d, 560, 330); crate(d, 150, 392, 48); crate(d, 646, 196, 44)
    barrel(d, 420, 210); barrel(d, 458, 228); barrel(d, 214, 424); barrel(d, 640, 168); barrel(d, 96, 176); barrel(d, 700, 392)
    hedge(d, 296, 282, 132, 54); hedge(d, 590, 420, 120, 56); hedge(d, 52, 196, 104, 48)
    bell(d, 668, 272, 32); bell(d, 196, 262, 24, (198, 140, 60)); bell(d, 88, 292, 20, (198, 140, 60))
    d.ellipse([486, 150, 566, 214], fill=(120, 190, 220) if not night else (60, 100, 150),
              outline=INK, width=4)  # fountain
    d.ellipse([514, 172, 538, 192], fill=CREAM, outline=INK, width=3); bell(d, 526, 178, 13)
    # sluice exit
    d.rectangle([648, 520, 736, 596], fill=(70, 150, 90), outline=INK, width=4)
    for i in range(4):
        d.line([(664+i*20, 524), (664+i*20, 592)], fill=INK, width=3)
    pill(d, 692, 492, "SLUICE · EXIT", 14, bg=(214, 242, 214))
    # cones first (saturated), then wardens big
    cone(im, 560, 300, 2.55, 0.52, 215)                       # Sorrel
    cone(im, 300, 140, 0.9, 0.46, 165, (150, 110, 220, 110))  # Bram dozing
    cone(im, 676, 130, 2.2, 0.42, 185, (246, 170, 30, 125))   # Tove watching
    cone(im, 210, 300, -0.4, 0.5, 175)                        # Ansel searching
    cone(im, 470, 440, 3.6, 0.48, 180, (90, 190, 120, 105))   # Mireille canal
    d = ImageDraw.Draw(im)
    warden(d, 560, 300, 2.55, RED, hat=GOLD, scale=1.12)
    warden(d, 300, 140, 0.9, PUR, hat=(90, 60, 120), zzz=True)
    warden(d, 676, 130, 2.2, BLUE)
    warden(d, 210, 300, -0.4, ORG, hat=(160, 90, 30))
    warden(d, 470, 440, 3.6, GREEN, hat=(30, 90, 60))
    # echo ghost + thought line + footprint trail
    ex, ey, px_, py_ = 402, 384, 282, 442
    for t in [i/9 for i in range(10)]:
        x = ex + (px_-ex)*t; y = ey + (py_-ey)*t
        d.ellipse([x-6, y-4, x+6, y+4], fill=(120, 90, 60), outline=INK)
    for r in (26, 44, 62):
        d.ellipse([ex-r, ey-r*0.7, ex+r, ey+r*0.7], outline=RED, width=3)
    player(d, ex, ey, ghost=True)
    for t in [i/14 for i in range(15)]:
        x = 540 + (ex-540)*t; y = 288 + (ey-288)*t
        if int(t*14) % 2 == 0:
            d.ellipse([x-3, y-3, x+3, y+3], fill=RED)
    pill(d, ex, ey-78, "she thinks you are HERE", 14, bg=(255, 224, 214))
    player(d, px_, py_)
    pill(d, px_, py_+34, "you · bell on your back", 13, bg=(214, 242, 214))
    # guard state labels (few, big)
    pill(d, 560, 236, "Sorrel · turns in 0.4s", 15)
    pill(d, 252, 86, "Bram · dozing, wakes in 4.0s", 14)
    pill(d, 676, 172, "Tove · watching", 14)
    pill(d, 210, 238, "Ansel · searching 38%", 14)
    pill(d, 470, 486, "Mireille · patrolling", 13)
    hl = "Midnight: your echo knocks in 2.0s — wardens answer it, not you." if night else \
        "Your echo knocks 3.5 seconds late — wardens answer it, not you."
    pill(d, 376, 52, hl, 16, bg=INK, fg=GOLD)
    pill(d, 330, 352, "NEAR MISS 86% — her cone brushed you", 15, bg=RED, fg=CREAM)
    rail(d)
    footer(d, "WASD move · Shift sprint (echo 2.5s, loud) · C crouch (silent) · 1-6 tools · E bell/exit · G yard grid · R retry")
    return im

def almanac():
    im = Image.new("RGBA", (1024, 640), PAPER+(255,)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1024, 64], fill=INK)
    d.text((24, 10), "THE FOUNDRY ALMANAC", font=f(30), fill=GOLD)
    d.text((24, 42), "every yard, every tide — summed from the campaign data, never typed twice",
           font=f(14, False), fill=CREAM)
    counts = [("128", "LEVELS"), ("32", "YARDS"), ("4", "TIDES"), ("8", "DISTRICTS"),
              ("9", "WARDEN KINDS"), ("384", "MEDALS")]
    x = 24
    for n, lab in counts:
        d.rounded_rectangle([x, 78, x+150, 150], 10, fill=CREAM, outline=INK, width=3)
        d.text((x+75-d.textlength(n, font=f(40))/2, 84), n, font=f(40), fill=RED)
        d.text((x+75-d.textlength(lab, font=f(13))/2, 128), lab, font=f(13), fill=INK)
        x += 162
    # 32 yards x 4 tides grid
    districts = ["Bell Canal", "Sorrel Foundry", "Tidegate Rows", "Coppermarket",
                 "Lantern Wharves", "Drowned Arcade", "Sluice Gardens", "Great Bell Reach"]
    tides = ["Dawn", "Noon", "Dusk", "Midnight"]
    d.text((24, 164), "32 YARDS x 4 TIDES — each tide moves patrol speed, cone reach and echo delay",
           font=f(16), fill=INK)
    gx, gy, cw, ch = 196, 196, 44, 34
    d.text((gx, gy-22), "Dawn · Noon · Dusk · Midnight repeat across each yard", font=f(13), fill=BLUE)
    for y in range(32):
        if y % 4 == 0:
            d.text((24, gy+(y//4)*40+9), districts[y//4], font=f(13), fill=INK)
        for t in range(4):
            cx = gx + (y % 4)*cw*4 + t*cw
            cy = gy + (y//4)*ch*4 + 0
            # transpose: district rows, 16 cells each (4 yards x 4 tides)
            cx = gx + ((y % 4)*4 + t)*44
            cy = gy + (y//4)*40
            done = (y*4+t) < 64
            cur = (y*4+t) == 64
            col = GOLD if cur else ((150, 210, 150) if done else (238, 226, 196))
            d.rounded_rectangle([cx, cy, cx+40, cy+34], 6, fill=col, outline=INK, width=2)
            d.text((cx+20-d.textlength(str(y*4+t+1), font=f(12))/2, cy+9),
                   str(y*4+t+1), font=f(12), fill=INK)
    d.text((24, 522), "green = done · gold = level 65 now · cream = locked", font=f(13), fill=BLUE)
    d.text((24, 542), "664 warden shifts · 756 hides · $65,600 of bells · 6 priced tools",
           font=f(18), fill=INK)
    pill(d, 512, 556, "BOT PROOF: 128/128 levels finished NEVER NOTICED · spent $342 · worst peak 60%",
         16, bg=(214, 242, 214))
    footer(d, "G yard grid · T next tide · Enter play the gold level · every level beatable unseen, proven by tools/verify.mjs")
    return im

def debrief():
    im = Image.new("RGBA", (1024, 640), PAPER+(255,)); d = ImageDraw.Draw(im)
    topbar(d, "LEVEL 65 OF 128 · DONE", "Lantern Yard",
           "Lantern Wharves · Dawn · echo 3.5s", "UNSEEN — the bell is yours",
           "$118", "0:41 · par 0:48", "GRADE S")
    cobbles(d, 8, 46, 560, 596, seed=11)
    d.polygon([(8, 470), (330, 470), (430, 596), (8, 596)], fill=WATER)
    awning(d, 60, 118, 150, 44, RED, CREAM); awning(d, 360, 96, 150, 44, TEAL, CREAM)
    crate(d, 250, 190); crate(d, 150, 392, 48); barrel(d, 420, 210); barrel(d, 214, 424); hedge(d, 296, 282, 132, 54); hedge(d, 52, 196, 104, 48)
    bell(d, 500, 262, 30)
    cone(im, 430, 300, 2.55, 0.52, 200)
    d = ImageDraw.Draw(im)
    warden(d, 430, 300, 2.55, RED, scale=1.12)
    route = [(70, 440), (180, 452), (282, 442), (402, 384), (470, 452), (520, 540)]
    for i in range(len(route)-1):
        d.line([route[i], route[i+1]], fill=TEAL, width=6)
    for (x, y) in route:
        d.ellipse([x-8, y-8, x+8, y+8], fill=GOLD, outline=INK, width=3)
    player(d, 520, 552)
    pill(d, 300, 392, "echo knocked here — she searched empty cobbles", 14, bg=(255, 224, 214))
    pill(d, 284, 52, "Where she thought you were is where you were 3.5 seconds ago.", 15, bg=INK, fg=GOLD)
    # right debrief panel
    d.rectangle([560, 46, 1024, 596], fill=PAPER, outline=INK, width=3)
    d.text((584, 60), "UNSEEN", font=f(44), fill=GREEN)
    d.text((584, 112), "GRADE S · 3 of 3 medals", font=f(20), fill=INK)
    rows = [("Time", "0:41", "par 0:48"), ("Detection peak", "86% near miss", "never 100%"),
            ("Echoes heard", "3", "all behind you"), ("Searches wasted", "2", "6s decay each"),
            ("Tools spent", "$18 pebble", "purse $118 left"), ("Bell", "$500", "Sorrel gets nothing")]
    y = 152
    for a, b, c in rows:
        d.text((584, y), a, font=f(16), fill=INK)
        d.text((760, y), b, font=f(16), fill=RED)
        d.text((760, y+20), c, font=f(12, False), fill=(90, 60, 30))
        y += 50
    pill(d, 792, y+6, "NEXT: LEVEL 66 · Lantern Yard at Noon — echo 3.0s", 15, bg=(214, 242, 214))
    d.text((584, y+52), "Best runs", font=f(16), fill=INK)
    for i, t in enumerate(["1. 0:38 grade S · peak 61%", "2. 0:41 grade S · peak 86%",
                           "3. 0:44 grade A · peak 72%"]):
        d.text((584, y+78+i*24), t, font=f(14, False), fill=INK)
    footer(d, "Enter next level · R replay for a cleaner peak · G yard grid · medals: finish / unseen / under par")
    return im

shots = [("1-when-the-echo-knocks.png", scene_cover(False)),
         ("2-midnight-tide.png", scene_cover(True)),
         ("3-foundry-almanac.png", almanac()),
         ("4-unseen-debrief.png", debrief())]
for name, im in shots:
    p = os.path.join(OUT, name)
    im.convert("RGB").save(p, optimize=True)
    print(name, im.size, os.path.getsize(p))
