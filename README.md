# Farmland Price Index

**What a hectare of agricultural land costs in 37 countries, from each government's own
published statistics, converted to one currency and ranked.**

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22212365.svg)](https://doi.org/10.5281/zenodo.22212365)
[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](LICENSE)

Edition **2026.2** · 37 rows · UTF-8 CSV · CC BY 4.0

| | |
|---|---|
| Data | [`data/farmland-price-index.csv`](data/farmland-price-index.csv) · [JSON](data/farmland-price-index.json) · [chart SVG](data/farmland-price-index.svg) |
| Columns | [`data/data-dictionary.csv`](data/data-dictionary.csv) |
| Full table, sources and notes | https://furrow.land/farmland-price-index |
| Archived, citable | https://doi.org/10.5281/zenodo.22212365 |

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

The frozen edition, if you need a figure that will not move under you:

```python
pd.read_csv("https://zenodo.org/api/records/22212366/files/farmland-price-index-2026.2.csv/content")
```

> **Do not load it from `furrow.land`.** Cloudflare's edge rejects the user agents
> `Python-urllib` and `libwww-perl` on every host it fronts — including `cloudflare.com` — so
> `pandas.read_csv("https://furrow.land/farmland-price-index.csv")` returns 403. It is not a
> setting we can change. This mirror and the Zenodo copy exist so that there is always a URL
> that answers every client.

---

## What this is, and what it is not

It is a **compilation**: one row per country, carrying the figure that country's own statistical
office or land agency published, plus the basis, the year and the source for that figure. The
compilation is the contribution — every individual number is public already.

It is **not a harmonised series.** The figures are not strictly comparable. The basis and the
year live in the data rather than in a footnote precisely so a reader can see how they fail to
be comparable. Read the next section before quoting a rank.

## The four things that will mislead you

**1. The basis differs, and it matters more than the ranking.** Canada's series is farm land
*and buildings*, so Canada sits higher than bare land would. New Zealand's is pastoral capital
value *excluding the homestead*. Most of Europe is arable land only, which is dearer than the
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

The index is rebuilt as statistical offices report. Each rebuild is published as a new Zenodo
version under the same concept DOI, so a citation to a specific version stays fixed while the
concept DOI always resolves to the newest. This repository tracks the newest edition.

## Licence

CC BY 4.0 for this compilation — see [LICENSE](LICENSE). The underlying figures remain under the
terms of the statistical office that published them; each row names its source.

Attribution: **Furrow, https://furrow.land, CC BY 4.0.**

## Citation

```
Furrow (2026). Furrow Farmland Price Index 2026.2: agricultural land prices in
37 countries. Zenodo. https://doi.org/10.5281/zenodo.22212366
```

```bibtex
@dataset{furrow_index_2026,
  author    = {Furrow},
  title     = {Furrow Farmland Price Index 2026.2: agricultural land prices in 37 countries},
  year      = {2026},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.22212366},
  url       = {https://doi.org/10.5281/zenodo.22212366}
}
```

## Disclaimer

Furrow is a measurement tool, not an appraisal. No figure in this dataset values any specific
parcel of land, and nothing here is investment advice.
