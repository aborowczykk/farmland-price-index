// The words, the sample fields and the page. Run: node --test
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const at = f => path.join(__dirname, "..", f), read = f => JSON.parse(fs.readFileSync(at(f), "utf8"));
const words = read("tools/words.json"), page = fs.readFileSync(at("play/index.html"), "utf8");
const days = [1, 2, 3].map(k => read(`play/data/1-${k}.json`)), more = read("play/data/more.json");
const D = JSON.parse(/<script type="application\/json" id="acre-data">(.*?)<\/script>/s.exec(page)[1].replace(/<\\\//g, "</"));

test("the four languages have the same words, the same lists and the same gaps to fill", () => {
  const shape = v => typeof v === "string" ? v !== "" : Array.isArray(v) ? v.map(shape) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]));
  const gaps = v => (JSON.stringify(v).match(/\{\w+\}/g) || []).sort().join();
  for (const l of ["fr", "es", "pl"]) {
    assert.deepEqual(Object.keys(words.tx[l]).sort(), Object.keys(words.tx.en).sort(), l);
    for (const [k, v] of Object.entries(words.tx.en)) {
      const w = words.tx[l][k];
      assert.deepEqual(shape(w), shape(v), `${l}.${k}`);
      assert.equal(gaps(w), gaps(v), `${l}.${k}`);
    }
    assert.equal(words.mo[l].length, 12); assert.equal(words.way[l].length, 8);
  }
});

test("every word the game asks for exists", () => {
  const js = fs.readFileSync(at("play/acre.js"), "utf8"), used = new Set([...js.matchAll(/\b(?:x|t\(\))\.([a-z]\w*)/g)].map(m => m[1]));
  const own = new Set(["dataset", "length", "getBoundingClientRect"]);      // x is a word list everywhere but in three places
  for (const k of used) if (!own.has(k)) assert.ok(k in words.tx.en, `"${k}" is not in tools/words.json`);
});

test("in the three fields the price lies between the four neighbors, as the game says, and on the slider", () => {
  for (const f of days) {
    const near = f.k.map(k => k[4]);
    assert.equal(near.length, 4);
    assert.ok(Math.min(...near) < f.p && f.p < Math.max(...near), f.id);
    assert.ok(Math.max(f.p / f.a[0], f.a[0] / f.p) <= 3.6, f.id);
  }
});

test("a field holds what the game shows and nothing else: no parcel number, no address, no names of people", () => {
  const known = new Set(["id", "c", "m", "r", "d", "s", "p", "q", "o", "n", "w", "e", "g", "a", "u", "k"]);
  for (const f of [...days, ...more]) {
    for (const k of Object.keys(f)) assert.ok(known.has(k), `${f.id} has "${k}"`);
    assert.equal(f.c, "US"); assert.match(f.n[0], /^[\w. ]+ County, Indiana$/); assert.match(f.d, /^20\d\d-\d\d$/);
    assert.doesNotMatch(JSON.stringify({ ...f, o: "" }), /\d{8,}/, `${f.id} has a long number`);
  }
});

test("every picture the game asks for is there", () => {
  for (const f of [...days, ...more]) assert.ok(fs.existsSync(at(`play/img/${f.id}.webp`)), f.id);
  for (const l of Object.keys(words.tx)) assert.ok(fs.existsSync(at(`play/img/sold-${l}.webp`)), l);
  for (const f of days) assert.match(fs.readFileSync(at(`play/img/${f.m}.svg`), "utf8"), new RegExp(`data-r="${f.r}"`), f.r);
});

test("the page carries the words and the settings it was built from", () => {
  const s = read("tools/settings.json");
  for (const k of Object.keys(s)) assert.deepEqual(D[k], s[k], k);
  assert.deepEqual(D.tx.en, words.tx.en);
});
