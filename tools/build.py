#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Builds the game from the table: play/data/world.json (the round "Countries") and play/index.html (the page with its words).

    python tools/build.py            write both
    python tools/build.py --check    write nothing, stop if either is not what the table and the words give

So a new edition of the table changes the game with one command, and the game can never show a price the table does not have:
the tests run the check. No packages needed."""
import hashlib
import io
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import world                                         # noqa: E402

ACRES = 2.4710538                                    # in a hectare


def read(*p):
    return io.open(os.path.join(ROOT, *p), encoding="utf-8").read()


def french(s):
    """French puts a space that never breaks before : ; ? ! and inside its quotation marks"""
    return re.sub(r"« ", "«\u00a0", re.sub(r" ([:;?!»])", "\u00a0\\1", s))


def typeset(v):
    return {k: typeset(x) for k, x in v.items()} if isinstance(v, dict) else [typeset(x) for x in v] if isinstance(v, list) else french(v)


def rates(index, usd):
    """The rates in settings.json have to be the ones the table was made with: its own two columns give the dollar away."""
    for r in index["countries"]:
        if abs(r["eur_per_hectare"] * usd / ACRES - r["usd_per_acre"]) > 1 + r["usd_per_acre"] * 2e-4:
            raise SystemExit("build: %s does not convert at %s dollars a euro: put the rates of %s in tools/settings.json"
                             % (r["country"], usd, index["fx_date"]))


def files():
    index = json.loads(read("data", "farmland-price-index.json"))
    D, W = json.loads(read("tools", "settings.json")), json.loads(read("tools", "words.json"))
    if D["rates_of"] != index["fx_date"]:
        raise SystemExit("build: the table is of %s, the rates in tools/settings.json of %s" % (index["fx_date"], D["rates_of"]))
    rates(index, D["usd"])
    W["tx"]["fr"] = typeset(W["tx"]["fr"])
    blob = lambda o: json.dumps(o, separators=(",", ":"), ensure_ascii=False)
    out = {"play/data/world.json": blob(world.records(index, json.loads(read("tools", "shapes.json")), french)) + "\n"}
    seen = "".join(read("play", "data", f) for f in ("1-1.json", "1-2.json", "1-3.json", "more.json")) + out["play/data/world.json"]
    D.update(v=hashlib.md5(seen.encode("utf-8")).hexdigest()[:8], **W)
    page = read("tools", "page.html").replace("{{DATA}}", blob(D).replace("</", "<\\/"))
    page = page.replace("{{COUNT}}", str(index["count"])).replace("{{DATE}}", index["fx_date"])
    assert "{{" not in page
    out["play/index.html"] = page
    return out


if __name__ == "__main__":
    old = []
    for f, t in files().items():
        p = os.path.join(ROOT, f)
        was = io.open(p, encoding="utf-8", newline="").read().replace("\r\n", "\n") if os.path.exists(p) else None
        if was == t:
            continue
        old.append(f)
        if "--check" not in sys.argv:
            io.open(p, "w", encoding="utf-8", newline="\n").write(t)
    if "--check" in sys.argv and old:
        raise SystemExit("build: run python tools/build.py, these are not up to date: " + ", ".join(old))
    print("build: " + ("written: " + ", ".join(old) if old else "up to date"))
