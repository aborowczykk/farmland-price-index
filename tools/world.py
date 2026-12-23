# -*- coding: utf-8 -*-
"""The round "Countries" of Acre a Day: the Farmland Price Index, made playable (23 December 2026).

records(index, shapes) turns the published table (farmland-price-index.json) and the outlines (shapes.json, mkshapes.py) into
what the browser needs. Nothing is computed here: both prices of a country are the table's own two columns, and its card says
what kind of land the figure is about and from which year, because the 37 figures are not strictly comparable.

The same file serves furrow.land and the public repository of the table (tools/build.py there)."""

# what a row's "basis" means on a card, in a few words: English, French, Spanish, Polish. An unknown basis stops the build.
FARMLAND = ("farmland", "terres agricoles", "tierra agrícola", "grunty rolne")
BASIS = {
    "Arable land, purchase price": ("arable land", "terres arables", "tierra de cultivo", "grunty orne"),
    "Arable land — median of the published regions": (
        "arable land, median of its regions", "terres arables, médiane des régions", "tierra de cultivo, mediana de las regiones",
        "grunty orne, mediana regionów"),
    "Cropland, national average": ("cropland", "terres cultivées", "tierra de labor", "pola uprawne"),
    "Medium-grade paddy in purely agricultural districts": ("rice paddies", "rizières", "arrozales", "pola ryżowe"),
    "Pastoral capital value EXCLUDING the homestead — median of the survey regions": ("grazing land", "pâturages", "pastos", "pastwiska"),
    "Farm land AND BUILDINGS — median of the provinces": (
        "farmland with buildings", "terres avec bâtiments", "tierra con edificios", "ziemia z budynkami"),
    "Registered agricultural land sales — median of the provinces": (
        "farmland, median of its provinces", "terres agricoles, médiane des provinces", "tierra agrícola, mediana de las provincias",
        "grunty rolne, mediana prowincji"),
    "Commercial agricultural land registered": (
        "commercial farmland", "terres agricoles commerciales", "tierra agrícola comercial", "duże gospodarstwa rolne"),
    "Agricultural land, purchase price": FARMLAND, "Median farmland sale price": FARMLAND, "Mean price of completed sales": FARMLAND,
    "Land market value": FARMLAND,
}
APART = 1.3                                          # two countries closer than this never meet (acre.js keeps to it)


def records(index, shapes, typo=lambda s: s):
    """-> [{id, n: name, eur: per hectare, usd: per acre, y: year, k: kind of land, o: outline, v: its width and height}, ...]"""
    out = []
    for r in index["countries"]:
        cc = r["iso2"]
        if cc not in shapes:
            raise SystemExit("world: no outline for %s (%s): run mkshapes.py" % (cc, r["country"]))
        if r["basis"] not in BASIS:
            raise SystemExit("world: no words for the basis %r of %s" % (r["basis"], r["country"]))
        k = BASIS[r["basis"]]
        out.append({"id": cc, "n": shapes[cc]["n"], "eur": r["eur_per_hectare"], "usd": r["usd_per_acre"], "y": r["year"],
                    "k": [k[0], typo(k[1]), k[2], k[3]], "o": shapes[cc]["o"], "v": shapes[cc]["v"]})
    if not all(any(max(a["usd"] / b["usd"], b["usd"] / a["usd"]) >= APART for b in out if b is not a) for a in out):
        raise SystemExit("world: a country has nobody to meet")
    return out
