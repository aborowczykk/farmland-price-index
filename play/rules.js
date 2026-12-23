/* The rules of Acre a Day, apart from the page, so that the page and the tests run the same code. Goes in front of acre.js. */
var ACRE = {
  /* how many times one price is the other, less one: the same whichever of the two is higher */
  off: function (a, b) { return Math.max(a / b, b / a) - 1; },

  /* 100 points within 2 % of the price, 38 at one and a half times, 14 at twice, never below 0 */
  points: function (guess, price) { return Math.round(100 * Math.exp(-Math.max(0, ACRE.off(guess, price) - .02) / .5)); },

  /* the slider stops at round prices: steps of 1 to 2.5 % */
  nice: function (v) {
    var e = Math.pow(10, Math.floor(Math.log(v) / Math.LN10 + 1e-9)), m = v / e, s = (m < 2 ? .02 : m < 5 ? .05 : .1) * e;
    return Math.round(Math.round(v / s) * s);
  },

  /* The endless rounds: whoever comes after a. The two prices are far apart at first and closer as the run grows, but never so close
     that the answer would hang on rounding or on a year's difference. Nobody comes back before most of the others have been.
     G: {pool, seen: ids, run: right answers so far, least: how many times dearer one of the two has to be in the first three steps,
     up to the eighth and after it, most: the other end, tried from left to right}. price(f) in one unit, random() from 0 to 1. */
  rival: function (G, a, price, random) {
    var least = G.least[G.run < 3 ? 0 : G.run < 8 ? 1 : 2], c = [];
    G.most.forEach(function (most) {
      if (!c.length) c = G.pool.filter(function (f) { var r = ACRE.off(price(f), price(a)) + 1; return f !== a && r >= least && r < most && G.seen.indexOf(f.id) < 0; });
    });
    if (!c.length) {
      if (G.seen.length < 2 && G.seen[0] === a.id) throw new Error("nobody to meet: " + a.id);
      G.seen = [a.id]; return ACRE.rival(G, a, price, random);
    }
    c = c[Math.floor(random() * c.length)]; G.seen.push(c.id); if (G.seen.length > G.pool.length * .7) G.seen.shift();
    return c;
  }
};
if (typeof module !== "undefined") module.exports = ACRE;
