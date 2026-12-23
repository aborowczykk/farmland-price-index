// How points are counted and who meets whom (play/rules.js). Run: node --test
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const ACRE = require("../play/rules.js");
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, "..", f), "utf8"));
const world = read("play/data/world.json"), more = read("play/data/more.json");

test("a guess on the price is worth 100, and 2 % off still is", () => {
  assert.equal(ACRE.points(8000, 8000), 100);
  assert.equal(ACRE.points(8160, 8000), 100);
});

test("points fall as the guess moves away, and never below zero", () => {
  let last = 100;
  for (let x = 1; x < 12; x += .01) { const p = ACRE.points(x, 1); assert.ok(p <= last && p >= 0, `at ${x}`); last = p; }
  assert.equal(last, 0);
});

test("half the price costs as much as twice the price", () => {
  for (const x of [1.1, 1.5, 2, 3.6]) assert.equal(ACRE.points(1000 / x, 1000), ACRE.points(1000 * x, 1000));
});

test("the slider stops at round prices, at most 1.25 % from where the thumb is", () => {
  assert.equal(ACRE.nice(9482), 9500);
  assert.equal(ACRE.nice(13675), 13600);
  for (let v = 100; v < 3e6; v *= 1.0137) assert.ok(Math.abs(ACRE.nice(v) / v - 1) <= .0126, `${v} became ${ACRE.nice(v)}`);
});

// the two endless rounds, with the limits acre.js gives them
const src = fs.readFileSync(path.join(__dirname, "../play/acre.js"), "utf8");
const DUEL = new Function("return " + /var DUEL = (\{.*\}), G = null;/.exec(src)[1])();
const usd = f => f.usd || f.p;                                            // the sample fields are all American: dollars an acre
function rolls(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

for (const [name, pool, closest] of [["world", world, 1.3], ["more", more, 1.15]]) {
  test(`${name}: every game can go on, and no two prices are closer than ${closest} times`, () => {
    for (let game = 0; game < 400; game++) {
      const random = rolls(game + 1), first = pool[game % pool.length], met = [first.id];
      const G = { ...DUEL[name], pool, run: 0, seen: [first.id] };
      for (let a = first; G.run < 40; G.run++) {
        const b = ACRE.rival(G, a, usd, random), times = Math.max(usd(a) / usd(b), usd(b) / usd(a));
        assert.ok(b !== a && pool.includes(b));
        assert.ok(times >= closest, `${a.id} and ${b.id} are ${times.toFixed(2)} times apart`);
        if (G.run < 3) assert.ok(times >= G.least[0], "the first three steps are the easy ones");
        assert.ok(!met.slice(-5).includes(b.id), `${b.id} came back too soon`);
        met.push(b.id); a = b;
      }
    }
  });
}

test("a pool where nobody can meet says so instead of running for ever", () => {
  const pool = [{ id: "a", usd: 100 }, { id: "b", usd: 101 }];
  assert.throws(() => ACRE.rival({ ...DUEL.world, pool, run: 0, seen: ["a"] }, pool[0], usd, Math.random), /nobody to meet/);
});
