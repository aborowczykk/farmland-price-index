// The table itself, and the round "Countries" that is made from it. Run: node --test
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const text = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), read = f => JSON.parse(text(f));
const table = read("data/farmland-price-index.json"), rows = table.countries, world = read("play/data/world.json"), settings = read("tools/settings.json");
const ACRES = 2.4710538;

test("the CSV and the JSON hold the same rows", () => {
  const cells = l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map(m => m[1].replace(/^"|"$/g, "").replace(/""/g, '"'));
  const [head, ...lines] = text("data/farmland-price-index.csv").replace(/^\ufeff/, "").trim().split(/\r?\n/).map(cells);
  assert.equal(lines.length, rows.length);
  lines.forEach((c, i) => { for (const k of ["rank", "country", "eur_per_hectare", "usd_per_acre", "year", "basis"]) assert.equal(c[head.indexOf(k)], String(rows[i][k]), `${k} of ${rows[i].country}`); });
});

test("the ranking runs from the dearest country to the cheapest", () => {
  assert.equal(rows.length, table.count);
  rows.forEach((r, i) => { assert.equal(r.rank, i + 1); if (i) assert.ok(r.eur_per_hectare <= rows[i - 1].eur_per_hectare, r.country); });
});

test("both price columns say the same thing at the table's exchange rate", () => {
  for (const r of rows) assert.ok(Math.abs(r.eur_per_hectare * settings.usd / ACRES - r.usd_per_acre) <= 1 + r.usd_per_acre * 2e-4, r.country);
});

test("figures published in euros a hectare or dollars an acre stand in the table as published", () => {
  for (const r of rows) {
    if (r.published_currency === "EUR" && r.published_unit === "ha") assert.equal(r.eur_per_hectare, Math.round(r.published_value), r.country);
    if (r.published_currency === "USD" && r.published_unit === "ac") assert.equal(r.usd_per_acre, Math.round(r.published_value), r.country);
  }
});

test("the game shows every country of the table, with the table's own prices and year", () => {
  assert.deepEqual(world.map(c => [c.id, c.n[0], c.eur, c.usd, c.y]), rows.map(r => [r.iso2, r.country, r.eur_per_hectare, r.usd_per_acre, r.year]));
});

test("every country has a name and a kind of land in four languages, and an outline that fits its box", () => {
  for (const c of world) {
    assert.ok(c.n.length === 4 && c.n.every(Boolean) && c.k.length === 4 && c.k.every(Boolean), c.id);
    assert.match(c.o, /^(M\d+ \d+(L\d+ \d+){2,}Z)+$/, `the outline of ${c.id}`);
    const n = c.o.match(/\d+/g).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2);
    assert.ok(Math.max(...x) <= c.v[0] + 1 && Math.max(...y) <= c.v[1] + 1 && Math.max(...c.v) === 1000, `the box of ${c.id}`);
  }
});
