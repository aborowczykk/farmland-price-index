#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""The outline and the name of every country in the Farmland Price Index -> shapes.json, for the round "Countries" of the game.

Source: Natural Earth, 1:50m, ne_50m_admin_0_countries.geojson (public domain, naturalearthdata.com); Malta and Luxembourg,
too small for that scale, from the 1:10m file of the same name. Natural Earth also holds the country names in English, French, Spanish and Polish. A country is drawn in Lambert's azimuthal equal-area projection
centred on itself, 1000 units along its longer side. Parts far from the farmland the price is about are left out: Alaska
and Hawaii (the figure is the 48 states' cropland), the overseas parts of France, the Netherlands, Portugal and Spain, the
southern islands of Japan, and islets.

Needs shapely. Run only when a country joins the index:

    python mkshapes.py farmland-price-index.json ne_50m_admin_0_countries.geojson ne_10m_admin_0_countries.geojson shapes.json
"""
import io
import json
import math
import sys

from shapely import make_valid, set_precision, transform
from shapely.geometry import MultiPolygon, box, shape

ALIAS = {"EL": "GR", "UK": "GB"}                     # Eurostat's codes -> Natural Earth's
WINDOW = {"NL": (0, 50, 8, 54), "PT": (-11, 36, -6, 43), "ES": (-10, 35.5, 5, 44), "FR": (-6, 41, 10, 52),
          "US": (-126, 24, -66, 50), "NZ": (165, -48, 180, -34), "UK": (-9, 49.5, 2.5, 61), "DK": (7, 54, 16, 58),
          "ZA": (16, -36, 34, -22), "JP": (128.5, 30.9, 146, 46), "EL": (19, 34.5, 30, 42), "SE": (10, 55, 25, 70),
          "CA": (-142, 41, -52, 84), "AU": (112, -44, 154, -10), "BR": (-75, -34, -34, 6)}
NAMES = {"US": ("United States", "États-Unis", "Estados Unidos", "Stany Zjednoczone"), "CZ": ("Czechia", "Tchéquie", "Chequia", "Czechy"),
         "ZA": ("South Africa", "Afrique du Sud", "Sudáfrica", "RPA")}
SMALL = ("MT", "LU")                                 # from the 1:10m file
SIDE, LEAST = 1000.0, .0035                          # the longer side; the smallest island kept, as a part of the biggest piece
TOL = {"CA": 3.5, "EL": 2.2, "UK": 2.2}              # how much a line may move: 1.6 units, more for the ragged coasts


def laea(lon0, lat0):
    p0, l0 = math.radians(lat0), math.radians(lon0)

    def f(lon, lat):
        p, l = math.radians(lat), math.radians(lon) - l0
        c = 1 + math.sin(p0) * math.sin(p) + math.cos(p0) * math.cos(p) * math.cos(l)
        k = math.sqrt(2 / max(c, 1e-9))
        return k * math.cos(p) * math.sin(l), -k * (math.cos(p0) * math.sin(p) - math.sin(p0) * math.cos(p) * math.cos(l))
    return f


def parts(g):
    return [g] if g.geom_type == "Polygon" else [p for x in getattr(g, "geoms", []) for p in parts(x)]


def outline(g, window, tol):
    """-> the path, its width and its height"""
    if window:
        g = make_valid(g).intersection(box(*window))
    c = max(parts(g), key=lambda p: p.area).centroid
    f = laea(c.x, c.y)
    g = make_valid(transform(g, lambda a: [f(x, y) for x, y in a]))
    big = max(p.area for p in parts(g))
    g = MultiPolygon([p for p in parts(g) if p.area >= LEAST * big])
    x0, y0, x1, y1 = g.bounds
    k = SIDE / max(x1 - x0, y1 - y0)
    g = transform(g, lambda a: (a - (x0, y0)) * k).simplify(tol)
    d = ""
    for p in sorted(parts(make_valid(set_precision(g, 1))), key=lambda p: -p.area):
        for ring in [p.exterior] + [r for r in p.interiors if abs(r.envelope.area) > 40]:
            pts = ["%d %d" % (round(x), round(y)) for x, y in ring.coords[:-1]]
            pts = [a for i, a in enumerate(pts) if a != pts[i - 1]]
            if len(pts) > 2:
                d += "M" + "L".join(pts) + "Z"
    return d, round((x1 - x0) * k), round((y1 - y0) * k)


def main(table, src, fine, to):
    index = json.load(io.open(table, encoding="utf-8"))
    ne = {}
    for file, want in ((fine, lambda c: c in SMALL), (src, lambda c: True)):
        for f in json.load(io.open(file, encoding="utf-8"))["features"]:
            p = f["properties"]
            if p["TYPE"] != "Dependency" and want(p["ISO_A2_EH"]):
                ne.setdefault(p["ISO_A2_EH"], f)
    out = {}
    for r in index["countries"]:
        cc = r["iso2"]
        f = ne[ALIAS.get(cc, cc)]
        p = f["properties"]
        d, w, h = outline(shape(f["geometry"]), WINDOW.get(cc), TOL.get(cc, 1.6))
        n = NAMES.get(cc) or (r["country"], p["NAME_FR"], p["NAME_ES"], p["NAME_PL"])
        out[cc] = {"n": list(n), "o": d, "v": [w, h]}
    t = json.dumps(out, ensure_ascii=False, indent=0, separators=(",", ":"))
    io.open(to, "w", encoding="utf-8", newline="\n").write(t + "\n")
    print(len(out), "countries, %.0f kB" % (len(t.encode()) / 1000))
    for cc, s in out.items():
        print(cc, s["n"], s["v"], s["o"].count("L") + s["o"].count("M"), "points", s["o"].count("M"), "rings")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(*sys.argv[1:5])
