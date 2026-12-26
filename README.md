# Farmland Price Index

**What a hectare of agricultural land costs in 37 countries, from published statistics,
converted to one currency and ranked. And a game made of it.**

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22212365.svg)](https://doi.org/10.5281/zenodo.22212365)
[![Data licence: CC BY 4.0](https://img.shields.io/badge/data-CC%20BY%204.0-lightgrey.svg)](LICENSE)
[![Tests](https://github.com/aborowczykk/farmland-price-index/actions/workflows/test.yml/badge.svg)](https://github.com/aborowczykk/farmland-price-index/actions/workflows/test.yml)

[![Two countries side by side, each a block of wood as high as its price: Lithuania at $2,418 an acre is flat, Ireland at $21,793 is tall](play/countries.png)](https://furrow.land/acre-a-day#countries)

**Play:** https://furrow.land/acre-a-day#countries · **What is new:** [CHANGELOG.md](CHANGELOG.md)

Table of **22 December 2026** · 37 rows · UTF-8 CSV · CC BY 4.0 · archived as edition
**2026.3**, see [what is new in it](#new-in-edition-20263)

| | |
|---|---|
| Data | [`data/farmland-price-index.csv`](data/farmland-price-index.csv) · [JSON](data/farmland-price-index.json) · [chart SVG](data/farmland-price-index.svg) |
| Columns | [`data/data-dictionary.csv`](data/data-dictionary.csv) |
| Game | [`play/`](play/), built from the table by [`tools/build.py`](tools/build.py), checked by [`tests/`](tests/) |
| Full table, sources and notes | https://furrow.land/farmland-price-index |
| Archived, citable | https://doi.org/10.5281/zenodo.22212365 |

---

## The game

Is an acre dearer in Slovenia or in Ireland? A table of 37 rows answers that, but few people read a
table for fun. *Acre a Day* asks the question first and shows the price afterwards.

- **Countries.** Two countries side by side. You see the price of the first and say whether the second
  is dearer or cheaper. All 37 rows of the table are in it, and each card says which year and which kind
  of land its price is for. It goes on until you miss.
- **Today.** Three fields that were really sold, seen from the air, with their soil, size and date. Slide
  to a price: the closer, the more points. Stuck? Ask a neighbor what land close by sold for. You play
  against Furrow's own estimate.
- **More or less?** Two fields. Which one went for more?
- **Prices you can see.** A field rises out of its photo while you slide, one layer of wood for every $1,000
  an acre. Where two prices meet, both blocks stand in one scale. There are sounds too, with a button to
  switch them off.

![Sliding to a price: the field rises out of its photo, then the red SOLD label lands](play/slide.gif)

In English, French, Spanish and Polish, in dollars an acre, euros or złoty a hectare, on a phone or a
computer. No account. Your results stay in your browser and nothing is sent anywhere.

### Run it here

```
python -m http.server
```

Then open http://localhost:8000/play/. This copy holds the whole Countries round and a sample of fields:
three to guess and 24 for "More or less?", all from Indiana's public sales disclosure forms. The daily
fields and the way Furrow works out its estimate are on furrow.land and not in this repository.

### How the table becomes the game

`python tools/build.py` reads `data/farmland-price-index.json` and writes the 37 cards and the page. A new
edition of the table changes the game with that one command. If the game and the table ever disagree, the
tests fail.

| File | What it does |
|---|---|
| [`play/rules.js`](play/rules.js) | the points, the round prices on the slider, and who meets whom |
| [`play/acre.js`](play/acre.js) | the page: slider, photos, blocks, sounds, neighbors, the two endless rounds, sharing |
| [`tools/world.py`](tools/world.py) | turns a row of the table into a card, and stops at a kind of land it has no words for |
| [`tools/words.json`](tools/words.json) | every word of the game in four languages |
| [`tools/mkshapes.py`](tools/mkshapes.py) | draws the country outlines from Natural Earth |
| [`tests/`](tests/) | 19 tests, no packages needed: `node --test` |

`rules.js`, `acre.js`, `acre.css` and `world.py` are the same files furrow.land runs. The `mkgame.py` named in
their comments is the site's own page builder.

---

## Load it

```python
import pandas as pd
df = pd.read_csv(
    "https://raw.githubusercontent.com/aborowczykk/farmland-price-index/main/data/farmland-price-index.csv"
)
```

```r
df <- read.csv(
  "https://raw.githubusercontent.com/aborowczykk/farmland-price-index/main/data/farmland-price-index.csv"
)
```

The frozen edition 2026.3, if you need a figure that will not move under you:

```python
pd.read_csv("https://zenodo.org/api/records/25543719/files/farmland-price-index-2026.3.csv/content")
```

> **Do not load it from `furrow.land`.** Cloudflare's edge rejects the user agents
> `Python-urllib` and `libwww-perl` on every host it fronts — including `cloudflare.com` — so
> `pandas.read_csv("https://furrow.land/farmland-price-index.csv")` returns 403. It is not a
> setting we can change. This mirror and the Zenodo copy exist so that there is always a URL
> that answers every client.

---

## What this is, and what it is not

It is a **compilation**: one row per country, carrying a published figure plus the basis, the
year and the source for that figure. The compilation is the contribution — every individual
number is public already.

For 33 of the 37 countries the publisher is a government body. The other four figures come from
Belgium's notaries, Japan's National Chamber of Agriculture, the industry body Beef + Lamb New
Zealand and, for Australia, Bendigo Bank.

It is **not a harmonised series.** The figures are not strictly comparable. The basis and the
year live in the data rather than in a footnote precisely so a reader can see how they fail to
be comparable. Read the next section before quoting a rank.

## The four things that will mislead you

**1. The basis differs, and it matters more than the ranking.** Canada's series is farm land
*and buildings*, so Canada sits higher than bare land would. New Zealand's is pastoral capital
value *excluding the homestead*. Most of Europe is arable land only, which is more expensive than the
all-grassland average in the same country. Japan's is medium-grade paddy in purely agricultural
districts. A country is neither expensive nor cheap until you know which of these you are
reading.

**2. The years differ.** Where an office has not reported since 2018 (United Kingdom) or 2020
(Italy), that is the year shown. An old figure in a rising market reads low.

**3. Some countries publish no national figure.** Those rows are the median of their published
regions, and the `basis` column says so — Belgium, Canada, New Zealand, South Africa. A median
of regions is not a national average: it ignores how much farmland each region holds.

**4. Currency moves the ranking without any land changing hands.** Every row converts at the ECB
reference rate for a single date (`fx_date`). A country whose currency fell the month before
that date looks cheaper here than it felt to a farmer there.

## About the top of the table

Malta ranks first at roughly €268,649/ha. That is a real Eurostat figure, and it is also a
316 km² island where farmland is development land in waiting. The **median** of the 37
countries — about €10,706/ha — is the more useful summary statistic.

Malta's figure is for 2023. Eurostat's news release of January 2026 gave €201,263 for 2024, but
its database had no 2024 figure for Malta when it was checked on 29 November 2026.

## New in edition 2026.3

| Country | Edition 2026.2 | Edition 2026.3 | Why |
|---|---|---|---|
| Germany | €29,706/ha (2021) | €35,193/ha (2025) | Destatis published 2025 |
| Japan | ¥10,440,000/ha (2024) | ¥10,310,000/ha (2025) | the 2025 survey |
| Uruguay | $4,070/ha (first half of 2025) | $4,178/ha (all of 2025) | the full-year figure |

The other 34 published figures are the same. Every conversion uses the European Central Bank
rates of 22 December 2026 instead of 28 August 2026. That moves the dollar column in almost every
row and the euro column for countries that publish in another currency, so a few neighbors in the
ranking swap places.

---

## Method

1. Each country's figure comes from the source named in its own row: Eurostat's `apri_lprc`
   series where a country reports to it, the national office otherwise.
2. Figures published per acre convert at 2.4710538 acres per hectare.
3. Figures not in euros convert at the European Central Bank daily reference rate for `fx_date`.
   The ECB rate is used because it is free, needs no key, and is the reference every European
   statistical office already uses.
4. Rows are ranked on the euro-per-hectare value.

No smoothing, no interpolation, no estimation of missing countries. A country either publishes a
figure or is absent.

`published_value`, `published_currency` and `published_unit` are kept so that any conversion here
can be undone and redone at a different rate. Nothing in this file is irreversible arithmetic.

## Deliberate exclusions

**Argentina.** Only Córdoba publishes a price, it is in pesos, and the ECB does not quote ARS.
Converting at a third-party rate would invent a rank out of arithmetic, so it is left out rather
than estimated.

Uruguay publishes in US dollars and Serbia in euros, so both are included although the ECB
quotes neither currency.

**Namibia** converts at the South African rand rate, because the Namibian dollar is pegged 1:1
to the rand. That is an assumption, and it is stated rather than buried.

## Sources

Every row names its own source in the `source` column. The recurring ones:

- **Eurostat** — agricultural land prices and rents, series `apri_lprc`
- **USDA NASS** — Land Values Summary (United States)
- **Statistics Canada** — table 32-10-0047, value per acre of farm land and buildings
- **Destatis** — Kaufwerte landwirtschaftlicher Grundstücke (Germany)
- **全国農業会議所 / National Chamber of Agriculture** — farmland sale price survey (Japan)
- **INCRA** — Atlas do Mercado de Terras (Brazil)
- **MGAP-DIEA** — serie *Precio de la tierra* (Uruguay)
- **Beef + Lamb New Zealand Economic Service** — Sheep and Beef Farm Survey
- **Bendigo Bank Agribusiness** — Australian Farmland Values report
- **Republički geodetski zavod** — agricultural land market report (Serbia)
- **Namibia Statistics Agency** — Agricultural Land Price Index
- Belgian notaries; Western Cape Department of Agriculture (South Africa)

---

## Updates

The table is rebuilt as its sources report. `data/` holds the table as it stands on furrow.land.
Editions are archived on Zenodo under one concept DOI, so a citation to a specific edition stays
fixed while the concept DOI always resolves to the newest one.

## Licence

CC BY 4.0 for this compilation, which is everything in `data/` — see [LICENSE](LICENSE). The underlying
figures remain under the terms of the body that published them; each row names its source.

The game (`play/`, `tools/`, `tests/`) is © Furrow and not under CC BY: read it, run it, and ask before you
publish a copy. Photos, outlines and sample sales have their own sources, listed in
[play/LICENSE.txt](play/LICENSE.txt).

Attribution: **Furrow, https://furrow.land, CC BY 4.0.**

## Citation

Cite the edition for a figure that stays put. If the table here is newer than the edition, name
this repository and the date of the table instead.

```
Furrow (2026). Furrow Farmland Price Index 2026.3: agricultural land prices in
37 countries. Zenodo. https://doi.org/10.5281/zenodo.25543719
```

```bibtex
@dataset{furrow_index_2026,
  author    = {Furrow},
  title     = {Furrow Farmland Price Index 2026.3: agricultural land prices in 37 countries},
  year      = {2026},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.25543719},
  url       = {https://doi.org/10.5281/zenodo.25543719}
}
```

## Disclaimer

Furrow is a measurement tool, not an appraisal. No figure in this dataset values any specific
parcel of land, and nothing here is investment advice.
