/* /acre-a-day (mkgame.py). One move per field: slide to a price. Then the price runs away from the guess, and the points run
   down with it. No streak and nothing to lose by staying away; "More or less?" is for whoever wants to go on, and "Countries"
   plays the same way on the 37 rows of the Farmland Price Index (world.py). How points are counted and who meets whom: rules.js. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var D = JSON.parse($("acre-data").textContent), KEY = "furrow.acre.v2", SITE = "https://furrow.land", COST = 5;
  var off = ACRE.off, points = ACRE.points, nice = ACRE.nice, ACRES = 2.4710538, PER = { h: 1, a: D.usd / ACRES, z: D.pln }, NAT = { US: "a", FR: "h", PL: "z" }, SPAN = Math.log(3.6);
  var CALM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  var POLISH = /^#pl\b/.test(location.hash);
  var S = load(), T = today(), N = T, K = 0, F = null, view = "day", phase = "wait", pos = 500, moved = false, asked = 0;
  var got = {}, maps = {}, said = "", top = false, HOME = D.dir || "/data/acre/", IMG = D.img || "/img/acre/";
  /* the two endless rounds. f: the file with everything that can come up; b: where the best run is kept; least, most: ACRE.rival */
  var DUEL = { more: { f: "more", b: "m", least: [1.6, 1.35, 1.15], most: [7, 1 / 0] }, world: { f: "world", b: "w", least: [2.2, 1.6, 1.3], most: [12, 60, 1 / 0] } }, G = null;

  /* ---- the reader's own record, in this browser only: g = {day: [[price said, unit, neighbors asked, points, closer than
          Furrow's estimate], ...]}, u = unit, m = best run of "More or less?", w = best run of "Countries" ---- */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (x) {}
    if (!s || typeof s !== "object") s = {};
    if (!s.g || typeof s.g !== "object") s.g = {};
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (x) {} }
  function done(n) { return Array.isArray(S.g[n]) ? S.g[n] : []; }
  /* the day is the reader's calendar date, so everyone has the same fields on the same date */
  function today() {
    if (D.fixed) return 1;                               // the copy in the public repository always has the same three
    var n = new Date(), p = D.start.split("-");
    return Math.max(1, Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(+p[0], p[1] - 1, +p[2])) / 864e5) + 1);
  }
  function json(f) {
    return got[f] || (got[f] = fetch(HOME + f + ".json?v=" + D.v).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function (e) { delete got[f]; throw e; }));
  }
  function field(n, k) { return json(((n - 1) % D.n + 1) + "-" + (k + 1)); }

  /* ---- words and numbers ---- */
  function lang() { var G = window.FU_I18N, l = (G && G.cur) || "en"; return l === "en" && POLISH ? "pl" : D.tx[l] ? l : "en"; }
  function t() { return D.tx[lang()]; }
  function pick(x) { return typeof x === "string" ? x : x[{ en: 0, fr: 1, es: 2, pl: 3 }[lang()]]; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function num(v, dec) {
    var l = lang(), s = Number(v).toFixed(dec || 0).split(".");
    s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, { en: ",", fr: "\u202f", es: ".", pl: "\u00a0" }[l]);
    return s[0] + (s[1] && +s[1] ? (l === "en" ? "." : ",") + s[1] : "");
  }
  function unit() { return PER[S.u] ? S.u : { en: "a", fr: "h", es: "h", pl: "z" }[lang()]; }
  function form(u) { return u === "a" ? 0 : 1; }
  function money(v, u) {
    var s = { a: "$", h: "€", z: "zł" }[u], n = num(v);
    return lang() === "en" && u !== "z" ? s + n : n + "\u00a0" + s;
  }
  function each(v, u) { return money(v, u) + " " + t().per[form(u)]; }
  function pct(x) { var l = lang(); return num(Math.round(100 * x)) + (l === "fr" || l === "es" ? "\u00a0%" : "%"); }
  function conv(v, a, b) { return a === b ? v : v / PER[a] * PER[b]; }
  /* a price as recorded in its own unit, or converted and rounded to three figures */
  function shown(v, a, b) { if (a === b) return Math.round(v); v = conv(v, a, b); var e = Math.pow(10, Math.max(0, Math.floor(Math.log(v) / Math.LN10) - 2)); return Math.round(v / e) * e; }
  function price(f, u) { return shown(f.p, NAT[f.c], u); }
  function size(s, c, u) { var v = c === "US" ? (u === "a" ? s : s / ACRES) : u === "a" ? s * ACRES : s; return fill(u === "a" ? t().ac : t().ha, { n: num(v, v < 10 ? 1 : 0) }); }
  function far(km, u) {
    var v = km / 1.609344;
    if (u === "a") return v < .25 ? fill(t().yd, { n: num(Math.max(1, Math.round(v * 1760 / 50)) * 50) }) : fill(t().mi, { n: num(v, 1) });
    return km < 1 ? num(Math.max(1, Math.round(km * 10)) * 100) + "\u00a0m" : num(km, 1) + "\u00a0km";
  }
  function month(d) { return D.mo[lang()][+d.slice(5) - 1] + " " + d.slice(0, 4); }
  function dayname(n) {
    var p = D.start.split("-");
    try { return new Intl.DateTimeFormat({ en: "en-GB" }[lang()] || lang(), { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(+p[0], p[1] - 1, +p[2] + n - 1))); }
    catch (x) { return "#" + n; }
  }

  /* ---- the slider: the typical price sits in the middle, and the ends are 3.6 times less and more (mkgame.py checks that every price fits) ---- */
  function typical(u) { return conv(F.a[0], F.a[1], u); }
  function at(p, u) { return typical(u) * Math.exp((p - 500) / 500 * SPAN); }
  function where(v, u) { return Math.max(0, Math.min(1000, 500 + 500 * Math.log(v / typical(u)) / SPAN)); }
  function band(n) { return n >= 60 ? "" : n >= 35 ? " mid" : " bad"; }

  /* ---- drawing ---- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function picture(box, f, small) {
    var NS = "http://www.w3.org/2000/svg", im = el("img"), s = document.createElementNS(NS, "svg"), c;
    box.textContent = "";
    im.alt = small ? "" : t().alt; im.decoding = "async"; im.style.opacity = 0;
    im.onload = function () { im.style.opacity = 1; };
    im.src = IMG + f.id + ".webp";
    if (im.complete) im.style.opacity = 1;
    s.setAttribute("class", "of"); s.setAttribute("viewBox", "0 0 1000 750"); s.setAttribute("preserveAspectRatio", "xMidYMid slice"); s.setAttribute("aria-hidden", "true");
    [["dim", "M0 0H1000V750H0Z" + f.o], ["lb", f.o], ["ln", f.o]].forEach(function (x) {
      var p = document.createElementNS(NS, "path"); p.setAttribute("class", x[0]); p.setAttribute("d", x[1]); s.appendChild(p);
    });
    box.appendChild(im); box.appendChild(s);
    if (small) return;
    c = el("div", "cap"); c.appendChild(el("b")); c.appendChild(el("span")); if (!f.a) c.appendChild(el("span")); box.appendChild(c);
    box.appendChild(el("small", "", D.by[f.c]));
    if (f.m) { c = el("div", "loc"); c.setAttribute("aria-hidden", "true"); box.appendChild(c); locate(c, f); }
    caption(box, f);
  }
  /* a country is drawn like a field: its outline in yellow, with rows in it */
  function country(box, f) {
    var c = el("div", "cap"), s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), k = "rows" + f.id;
    box.classList.add("co"); s.setAttribute("class", "of"); s.setAttribute("aria-hidden", "true");
    s.setAttribute("viewBox", "-12 -12 " + (f.v[0] + 24) + " " + (f.v[1] + 24));
    s.innerHTML = '<pattern id="' + k + '" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path class="r1" d="M0 0H30V30H0Z"/><path class="r2" d="M0 0H30V13H0Z"/></pattern>'
      + '<path fill="url(#' + k + ')" fill-rule="evenodd" d="' + f.o + '"/><path class="lb" d="' + f.o + '"/><path class="ln" d="' + f.o + '"/>';      // Furrow's own drawing
    c.appendChild(el("b")); c.appendChild(el("span")); box.appendChild(s); box.appendChild(c); caption(box, f);
  }
  function caption(box, f) {
    var u = unit(), c = box.querySelector(".cap"), s = c.querySelectorAll("span");
    c.firstChild.textContent = pick(f.n);
    if (f.eur) { s[0].textContent = pick(f.k) + ", " + f.y; return; }
    s[0].textContent = [pick(D.land[f.c]), size(f.s, f.c, u), pick(f.w), fill(t().when, { m: month(f.d) })].join(" · ");
    if (s[1]) s[1].textContent = pick(f.g.h) + ": " + pick(f.g.x);
  }
  function locate(box, f) {
    (maps[f.m] = maps[f.m] || fetch(IMG + f.m + ".svg").then(function (r) { if (!r.ok) throw 0; return r.text(); })).then(function (s) {
      if (!box.isConnected) return;
      box.innerHTML = s;                                 // Furrow's own drawing
      var e = [].filter.call(box.querySelectorAll("path"), function (p) { return p.dataset.r === f.r; })[0], b, c;
      if (!e) return;
      e.setAttribute("class", "on"); e.parentNode.appendChild(e); b = e.getBBox();
      if (Math.max(b.width, b.height) > 34) return;      // a county or a département gets a ring, a voivodeship is big enough
      c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("cx", b.x + b.width / 2); c.setAttribute("cy", b.y + b.height / 2); c.setAttribute("r", Math.max(b.width, b.height) / 2 + 9);
      e.parentNode.appendChild(c);
    }).catch(function () { delete maps[f.m]; });
  }
  function ground(f) {
    var box = $("g-soil"), b = el("span", "bar"), p = el("p"), H = 100;
    box.textContent = "";
    f.g.b.forEach(function (x) { var i = el("i"); i.style.cssText = "height:" + x[0] + "%;background:" + x[1]; b.appendChild(i); });
    if (pick(f.g.h)) { p.appendChild(el("b", "", pick(f.g.h))); p.appendChild(document.createTextNode(pick(f.g.x))); }
    b.setAttribute("aria-hidden", "true"); box.appendChild(b); box.appendChild(p);
  }

  /* ---- the block: an outline comes out of its picture as high as the price, a layer of wood for every $1,000 an acre
          (2,500 euros or 10,000 zloty a hectare come to much the same) ---- */
  var LAYER = { a: 1000, h: 2500, z: 1e4 }, B = null;
  function layers(v) { return v / LAYER[unit()]; }
  function block(box, f) {
    var c = el("canvas", "up"), s = box.querySelector(".of"), im = box.querySelector("img"), g = c.getContext("2d"), P = new Path2D(f.o), b = { h: 0, to: 0, v: 0, th: 5 }, busy = false, last = 0;
    var R = f.o.split("M").slice(1).map(function (q) { return q.replace("Z", "").split("L").map(function (p) { return p.trim().split(" ").map(Number); }); });
    c.setAttribute("aria-hidden", "true"); box.insertBefore(c, s.nextSibling);
    if (im) im.addEventListener("load", function () { b.draw(); });
    /* seen from above and a little from the front: what stands up moves straight up the picture, and only the walls that face the reader show */
    b.draw = function () {
      var m = s.getScreenCTM(), z = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(z.width * d), h = Math.round(z.height * d), up = b.h * b.th, E = [], every = b.th >= 1.8 ? 1 : b.th >= .7 ? 5 : 10, k, X, Y, i;
      if (!m || !w) return;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); box.style.setProperty("--up", up.toFixed(1) + "px");
      if (up < .5) return;
      k = m.a; X = m.e - z.left; Y = m.f - z.top;
      g.fillStyle = "rgba(3,12,6,.15)";
      for (i = 1; i < 5; i++) { g.setTransform(d * k, 0, 0, d * k, d * (X + up * .14 * i), d * (Y + up * .02 * i)); g.fill(P, "evenodd"); }
      R.forEach(function (q) {
        var a = 0, o = q[q.length - 1];
        q.forEach(function (p, j) { var n = q[(j + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; });
        q.forEach(function (p, j) {
          var dx = p[0] - o[0], dy = p[1] - o[1], l = Math.sqrt(dx * dx + dy * dy);
          if (l * k < 1.1 && j < q.length - 1) return;
          if (l && (a > 0 ? dx < 0 : dx > 0) || (l && !dx)) E.push([X + k * o[0], Y + k * o[1], X + k * p[0], Y + k * p[1], (a > 0 ? dy : -dy) / l, Math.abs(dx) / l]);
          o = p;
        });
      });
      E.sort(function (p, q) { return p[1] + p[3] - q[1] - q[3]; });
      g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = "round";
      E.forEach(function (e) {
        var t = .60 + .40 * Math.max(0, .9 * e[5] - .5 * e[4]);                 // the light comes from the left
        g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[2], e[3]); g.lineTo(e[2], e[3] - up); g.lineTo(e[0], e[1] - up); g.closePath();
        g.fillStyle = g.strokeStyle = "rgb(" + [236, 203, 150].map(function (n) { return Math.round(n * t); }) + ")"; g.lineWidth = .7; g.fill(); g.stroke();
        g.beginPath(); for (i = every; i < b.h - .05; i += every) { g.moveTo(e[0], e[1] - i * b.th); g.lineTo(e[2], e[3] - i * b.th); }
        g.strokeStyle = "rgba(96,56,20," + (.62 * t).toFixed(2) + ")"; g.lineWidth = Math.max(.6, Math.min(1.4, b.th * every * .2)); g.stroke();
      });
      g.setTransform(d * k, 0, 0, d * k, d * X, d * (Y - up)); g.save(); g.clip(P, "evenodd");
      if (im && im.complete && im.naturalWidth) { g.drawImage(im, 0, 0, 1000, 750); g.fillStyle = "rgba(255,248,220,.12)"; g.fillRect(0, 0, 1000, 750); }
      else { g.fillStyle = "#357c4e"; g.fillRect(-20, -20, 1100, 1100); g.rotate(.49); g.fillStyle = "#40905c"; for (i = -40; i < 60; i++) g.fillRect(-900, i * 30, 2800, 13); }
      g.restore(); g.strokeStyle = "#ffd95a"; g.lineWidth = (box.offsetWidth < 200 ? 2 : 3) / k; g.lineJoin = "round"; g.stroke(P);
    };
    b.rise = function (n, now) {
      b.to = n;
      if (now || CALM) { b.h = n; b.v = 0; b.draw(); } else if (!busy) { busy = true; last = 0; requestAnimationFrame(go); }
    };
    function go(ts) {                                      // a spring, so that it lands with a little bounce
      var dt = last ? Math.min(.034, (ts - last) / 1000) : .016, was = Math.floor(b.h), i;
      last = ts; if (!c.isConnected) { busy = false; return; }
      for (i = 0; i < 4; i++) { b.v += ((b.to - b.h) * 430 - b.v * 27) * dt / 4; b.h = Math.max(0, b.h + b.v * dt / 4); }
      if (Math.abs(b.to - b.h) < .02 && Math.abs(b.v) < .15) { b.h = b.to; b.v = 0; busy = false; }
      if (Math.floor(b.h) !== was) SND.layer(b.h);
      b.draw(); if (busy) requestAnimationFrame(go);
    }
    return b;
  }
  /* how thick a layer is drawn, in pixels: the same for every block that stands beside another one */
  function thick(box, most, room) { var h = box.clientHeight; return Math.min(h * .0145, h * room / Math.max(1, most)); }

  /* ---- sounds, made here and not loaded: wood for the layers, a thud for the label, two notes for a right answer ---- */
  var SND = (function () {
    var A = null, out, noise, t0 = 0;
    function ready() {
      var C = window.AudioContext || window.webkitAudioContext, i, a;
      if (S.q || !C) return false;
      if (!A) {
        try { A = new C(); } catch (e) { return false; }
        out = A.createGain(); out.gain.value = .32; out.connect(A.destination);
        noise = A.createBuffer(1, A.sampleRate * .3, A.sampleRate); a = noise.getChannelData(0); for (i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      if (A.state === "suspended") A.resume();
      return A.state === "running";
    }
    function tone(f, at, len, v, to) {
      var o = A.createOscillator(), g = A.createGain(), t = A.currentTime + at;
      o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(.0005, t + len);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
    }
    function hiss(f, at, len, v) {
      var n = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime + at;
      n.buffer = noise; q.type = "bandpass"; q.frequency.value = f; q.Q.value = .8;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); n.connect(q); q.connect(g); g.connect(out); n.start(t, Math.random() * .1, len);
    }
    function wood(f, at, v) { tone(f, at, .07, v); tone(f * 2.76, at, .035, v * .4); hiss(f * 3, at, .02, v * .5); }
    function bar(n, at, v) { var f = 440 * Math.pow(2, (n - 69) / 12); tone(f, at, .5, v); tone(f * 4, at, .12, v * .25); hiss(f * 4, at, .015, v * .2); }     // a marimba
    return {
      wake: ready,
      layer: function (h) { if (!ready() || A.currentTime - t0 < .028) return; t0 = A.currentTime; wood(430 * Math.pow(2, Math.min(36, h) / 16), 0, .34); },
      knock: function () { if (ready()) { wood(300, 0, .8); wood(280, .13, .7); } },
      sold: function (pts) {
        if (!ready()) return;
        tone(150, 0, .24, 1, 46); hiss(900, 0, .07, .9); hiss(2600, .004, .03, .5);
        (pts >= 95 ? [62, 66, 69, 74, 78] : pts >= 60 ? [62, 66, 69] : pts >= 35 ? [62, 64] : [57]).forEach(function (n, i) { bar(n, .16 + .075 * i, .5); });
      },
      yes: function (run) { var up = [0, 2, 4, 7, 9][run % 5] + (run > 4 ? 5 : 0); if (ready()) { bar(69 + up, 0, .5); bar(74 + up, .09, .55); } },
      no: function () { if (ready()) { bar(57, 0, .6); bar(53, .14, .6); tone(110, .14, .25, .5, 60); } }
    };
  })();
  function mute() { var b = $("g-snd"), on = !S.q; b.setAttribute("aria-label", t().snd); b.title = t().snd; b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("off", !on); }

  /* ---- today's three ---- */
  function open(n) {
    N = n; view = "day"; tabs();
    K = done(n).length;
    if (K > 2) { summary(); return; }
    next();
  }
  function next() {
    var n = N, k = K;
    phase = "wait"; F = null;
    field(n, k).then(function (f) {
      if (N !== n || K !== k || view !== "day") return;
      F = f; pos = 500; moved = false; asked = 0; phase = "guess"; said = k ? "" : "hello";
      stage(); picture($("g-pic"), f); rising(f); ground(f); words(); label(el("img"));       // the label is fetched now, to be there in time
      if (top) { if ($("g-box").getBoundingClientRect().top < 0) $("g-box").scrollIntoView({ block: "start", behavior: CALM ? "auto" : "smooth" }); $("g-in").focus({ preventScroll: true }); }
    }).catch(function () { broken($("g-side"), next); });
  }
  function rising(f) {
    var box = $("g-pic"), u = unit(); B = block(box, f); box.classList.remove("out");
    B.per = layers(typical(u)) > 40 ? 10 : 1;              // in the great vineyards a layer is $10,000
    B.fit = function () { B.th = thick(box, tall(at(1000, unit())), .40); };
    B.fit(); box.appendChild(el("span", "lay")); legend();
  }
  function tall(v) { return layers(v) / B.per; }
  function legend() { var e = $("g-pic").querySelector(".lay"), u = unit(); if (e) e.textContent = fill(t().layer, { v: each(LAYER[u] * B.per, u) }); }
  function broken(box, fn) {
    box.textContent = ""; box.appendChild(el("p", "", t().err)); box.appendChild(btn("btn ghost", t().retry, fn));
  }
  function stage() {
    var s = $("g-side");
    $("g-box").hidden = false; if ($("g-sum")) $("g-sum").remove(); if ($("g-more")) $("g-more").hidden = true;
    $("g-pic").parentNode.hidden = false; s.hidden = false;
    s.innerHTML = '<div class="g-top' + (N === T ? "" : " old") + '"><span id="g-step"></span><div class="g-pt" id="g-pt"><b></b><i></i></div></div><h2 id="g-q"></h2>'
      + '<div class="g-num"><button type="button" id="g-dn">−</button><p id="g-v"></p><button type="button" id="g-up">+</button></div><p class="g-vs" id="g-vs"></p>'
      + '<div class="sl idle" id="g-sl"><i class="rail"></i><i class="fill" id="g-fill"></i><i class="mid"></i><span id="g-dots"></span>'
      + '<input type="range" id="g-in" min="0" max="1000" step="4" value="500"><span class="typ" id="g-typ"></span></div>'
      + '<div class="g-say" id="g-say" role="status"></div><div class="g-acts" id="g-acts"></div>';
    $("g-pt").lastChild.style.fontStyle = "normal";
    $("g-in").addEventListener("input", function () { move(+this.value); });
    $("g-in").addEventListener("pointerdown", function () { move(+this.value); });
    $("g-in").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); guess(); } });
    $("g-dn").addEventListener("click", function () { nudge(-1); }); $("g-up").addEventListener("click", function () { nudge(1); });
  }
  function move(p) {
    if (phase !== "guess") return;
    var first = !moved;
    pos = Math.max(0, Math.min(1000, p)); moved = true;
    if (first) words(); else value();
  }
  function nudge(d) {
    var u = unit(), v = nice(at(pos, u)), p = pos;
    do p += 2 * d; while (p > 0 && p < 1000 && nice(at(p, u)) === v);
    move(p); $("g-in").value = pos;
  }
  function value() {
    var u = unit(), v = nice(at(pos, u)), r = v / typical(u) - 1, c = 50 + (pos / 1000 - .5) * 100, f = $("g-fill");
    $("g-v").textContent = money(moved ? v : shown(F.a[0], F.a[1], u), u); $("g-v").className = moved ? "" : "un";
    $("g-vs").textContent = Math.abs(r) < .015 ? t().eq : fill(r > 0 ? t().up : t().dn, { p: pct(Math.abs(r)) });
    f.style.left = Math.min(50, c) + "%"; f.style.width = Math.abs(c - 50) + "%"; f.className = "fill" + (c > 50 ? " up" : "");
    $("g-in").setAttribute("aria-valuetext", each(v, u));
    if (moved && B) { $("g-pic").classList.add("out"); B.rise(tall(v)); }
  }
  function score(n) { var e = $("g-pt"); e.className = "g-pt" + band(n); e.firstChild.textContent = n; }
  function words() {
    var u = unit(), x = t(), s = $("g-say"), a = $("g-acts"), b, k, p;
    $("g-step").textContent = N === T ? fill(x.step, { i: K + 1 }) : fill(x.day, { d: dayname(N), i: K + 1 });
    $("g-q").dataset.i = K + 1 + "/3"; $("g-pt").lastChild.textContent = x.pts;
    $("g-typ").textContent = pick(F.a[2]) + (lang() === "fr" ? "\u00a0: " : ": "); $("g-typ").appendChild(el("b", "", money(shown(F.a[0], F.a[1], u), u)));
    if (phase === "run") return;
    if (phase === "result") { result(); return; }
    $("g-q").textContent = x.q[form(u)]; $("g-in").setAttribute("aria-label", x.q[form(u)]);
    $("g-dn").setAttribute("aria-label", x.less); $("g-up").setAttribute("aria-label", x.more);
    $("g-sl").classList.toggle("idle", !moved);
    score(100 - COST * asked); value();
    s.textContent = "";
    if (asked) {
      k = F.k[asked - 1]; p = el("p", "nb", fill(x.nb, { s: size(k[3], F.c, u), k: far(k[0], u), w: D.way[lang()][k[1]], v: each(shown(k[4], NAT[F.c], u), u), m: month(k[2]) }));
      if (k[5]) { p.appendChild(document.createTextNode(" ")); p.appendChild(el("span", "", fill(x.nbs, { x: pick(k[5]) }))); }
      s.appendChild(p);
    } else if (said === "hello") s.appendChild(el("p", "", x.hello));
    dots(asked);
    a.textContent = "";
    b = btn("btn ghost", asked < F.k.length ? x.ask + " " : x.none, ask); b.disabled = asked >= F.k.length;
    if (!b.disabled) b.appendChild(el("i", "", "−" + COST));
    a.appendChild(b);
    b = btn("btn primary", moved ? x.go : x.slide, guess); b.id = "g-go"; b.disabled = !moved; a.appendChild(b);
  }
  function dots(n) {
    var u = unit(), d = $("g-dots"), i, e;
    while (d.childNodes.length > n) d.lastChild.remove();
    for (i = 0; i < n; i++) {
      e = d.childNodes[i] || d.appendChild(el("span", "dot at"));
      e.style.setProperty("--p", where(conv(F.k[i][4], NAT[F.c], u), u) / 1000);
    }
  }
  function ask() {
    if (phase !== "guess" || asked >= F.k.length) return;
    asked++; words(); SND.knock();
    var e = $("g-pt"); e.classList.remove("hop"); void e.offsetWidth; e.classList.add("hop"); near($("g-go"));
  }
  function mark(cls, p, label) {
    var m = $("g-sl").querySelector(".mk." + cls) || $("g-sl").appendChild(el("span", "mk at " + cls));
    m.textContent = label; m.style.setProperty("--p", p / 1000);
    m.classList.toggle("l", p < 90); m.classList.toggle("r", p > 910);
    return m;
  }
  /* the two names under the bar: the longer one goes a line lower where they would touch */
  function fit() {
    var y = $("g-sl") && $("g-sl").querySelector(".mk.you"), m = $("g-sl") && $("g-sl").querySelector(".mk.fu"), a, b;
    if (!y || !m) return;
    a = y.getBoundingClientRect(); b = m.getBoundingClientRect(); m.classList.toggle("low", a.left < b.right + 8 && b.left < a.right + 8);
  }
  function guess() {
    if (phase !== "guess" || !moved) return;
    var u = unit(), v = nice(at(pos, u)), p = conv(F.p, NAT[F.c], u), q = conv(F.q, NAT[F.c], u), base = points(v, p), x = t();
    var from = where(v, u), to = where(p, u), t0 = null, ms = CALM ? 0 : 420 + 1500 * Math.min(1, Math.abs(to - from) / 450);
    S.g[N] = done(N).concat([[v, u, asked, Math.max(0, base - COST * asked), off(v, p) <= off(q, p) ? 1 : 0]]); save();
    phase = "run"; top = true;
    $("g-in").disabled = true; $("g-in").hidden = true; $("g-dn").style.visibility = $("g-up").style.visibility = "hidden";
    $("g-acts").textContent = ""; $("g-say").textContent = ""; $("g-fill").style.width = 0;
    $("g-q").textContent = x.was[form(u)]; $("g-vs").textContent = ""; $("g-v").className = "";
    $("g-sl").classList.add("done"); mark("you", from, x.you); mark("sold", from, x.sold);
    if (K < 2) field(N, K + 1).then(function (f) { new Image().src = IMG + f.id + ".webp"; }).catch(function () {});
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = ms ? Math.min(1, (ts - t0) / ms) : 1, e = 1 - Math.pow(1 - k, 3), at_ = from + (to - from) * e, w = k < 1 ? at(at_, u) : p;
      mark("sold", at_, x.sold); $("g-v").textContent = money(k < 1 ? nice(w) : price(F, u), u); score(Math.max(0, points(v, w) - COST * asked)); if (B) B.rise(tall(w));
      if (k < 1) requestAnimationFrame(step); else sold(base);
    }
    requestAnimationFrame(step);
  }
  /* the red label on a sold field, a picture in the reader's language (game/sold/make.py) */
  function label(im) { var l = lang(); im.className = "stamp " + l; im.alt = t().stamp; im.src = IMG + "sold-" + l + ".webp"; return im; }
  function sold(base) {
    var s = label(el("img")), b = $("g-pic"), i, c, a;
    phase = "result"; s.classList.add("in"); b.appendChild(s); SND.sold(base);
    try { if (navigator.vibrate) navigator.vibrate(18); } catch (x) {}
    if (base >= 95 && !CALM && s.animate) for (i = 0; i < 34; i++) {
      c = el("i", "bit"); c.style.background = ["#ffd95a", "#f3edda", "#8cc080", "#e2a23a"][i % 4]; b.appendChild(c); a = Math.random() * 6.283;
      c.animate([{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: "translate(" + Math.cos(a) * (90 + 190 * Math.random()) + "px," + (Math.sin(a) * 150 + 110) + "px) rotate(" + (Math.random() * 900 - 450) + "deg)", opacity: 0 }],
        { duration: 900 + 500 * Math.random(), easing: "cubic-bezier(.15,.7,.5,1)" }).onfinish = function () { this.effect.target.remove(); };
    }
    words();
    if ($("g-next")) { $("g-next").focus({ preventScroll: true }); near($("g-next")); }
  }
  function result() {
    var g = done(N)[K], u = unit(), x = t(), p = conv(F.p, NAT[F.c], u), q = conv(F.q, NAT[F.c], u), v = g[1] === u ? g[0] : shown(g[0], g[1], u), r = g[0] / conv(F.p, NAT[F.c], g[1]);
    var s = $("g-say"), a = $("g-acts"), base = points(r, 1), w = Math.round(100 * Math.abs(r - 1)), z = Math.round(100 * Math.abs(F.q / F.p - 1)), l, c, i;
    $("g-q").textContent = x.was[form(u)]; $("g-v").textContent = money(price(F, u), u); $("g-v").className = "";
    $("g-vs").textContent = fill(!w ? x.hit : r > 1 ? x.hi : x.lo, { v: money(v, u), p: pct(w / 100) });
    if (B) B.rise(tall(p));
    score(g[3]); dots(g[2]); $("g-typ").hidden = true; $("g-sl").classList.add("done");
    var py = where(conv(g[0], g[1], u), u), pf = where(q, u), m = mark("fu", pf, x.fu);
    mark("sold", where(p, u), x.sold); mark("you", py, x.you);
    m.classList.toggle("l", pf < 160); m.classList.toggle("r", pf > 840); fit();
    l = base >= 95 ? "a" : base >= 80 ? "b" : base >= 60 ? "c" : base >= 35 ? "d" : r > 1 ? "h" : "l";
    s.textContent = "";
    c = el("p"); c.appendChild(el("b", g[4] ? "won" : "", x.quip[l][(N + K) % x.quip[l].length])); c.appendChild(document.createTextNode(" " + fill(!z ? x.exact : g[4] ? x.win : x.lost, { v: money(shown(F.q, NAT[F.c], u), u), p: pct(z / 100) }))); s.appendChild(c);
    l = F.k.map(function (k) { return k[4]; });
    c = el("p", "sm", fill(x.near, { b: money(shown(Math.min.apply(0, l), NAT[F.c], u), u), c: money(shown(Math.max.apply(0, l), NAT[F.c], u), u) })); s.appendChild(c);
    a.textContent = "";
    i = btn("btn primary", K < 2 ? x.next : x.end, function () { K++; if (K > 2) { summary(); reach(); } else next(); }); i.id = "g-next"; a.appendChild(i);
  }
  function near(e) { e.scrollIntoView({ block: "nearest", behavior: CALM ? "auto" : "smooth" }); }   // only if it is off the screen
  function reach() { if ($("g-box").getBoundingClientRect().top < 0) $("g-box").scrollIntoView({ block: "start" }); }

  /* ---- how it went ---- */
  function days() { return Object.keys(S.g).filter(function (k) { return done(k).length > 2; }); }
  function total(n) { return done(n).reduce(function (a, g) { return a + g[3]; }, 0); }
  function older() { for (var i = T - 1; i > 0 && i > T - D.n; i--) if (done(i).length < 3) return i; return 0; }
  function summary() {
    var n = N;
    phase = "wait";
    Promise.all([0, 1, 2].map(function (k) { return field(n, k); })).then(function (f) {
      if (N !== n || view !== "day") return;
      phase = "sum"; F = f; $("g-box").hidden = false; if ($("g-more")) $("g-more").hidden = true;
      $("g-pic").parentNode.hidden = true; $("g-side").hidden = true;
      report();
    }).catch(function () { $("g-side").hidden = false; broken($("g-side"), summary); });
  }
  function report() {
    var x = t(), u = unit(), g = done(N), box = $("g-sum") || $("g-box").appendChild(el("div", "g-sum")), l = el("div"), r = el("ol", "g-list"), e, c, best = 0, three = [];
    var own = F.reduce(function (a, f) { return a + points(f.q, f.p); }, 0);
    box.id = "g-sum"; box.textContent = "";
    e = el("p", "g-tot", String(total(N))); e.appendChild(el("span", "", x.of)); l.appendChild(e);
    l.appendChild(el("h2", "", x.beat[g.reduce(function (a, b) { return a + b[4]; }, 0)]));
    e = el("div", "bt"); c = btn("btn primary", x.share, share); c.id = "g-share"; e.appendChild(c); e.appendChild(btn("btn ghost", x.keep, function () { more("more"); })); l.appendChild(e);
    days().forEach(function (d) { best = Math.max(best, total(d)); });
    l.appendChild(el("p", "q", fill(x.own, { n: own }) + " " + (N === T && x.tom ? x.tom + " " : "") + fill(x.st, { n: days().length, b: best })));
    if (N !== T) l.appendChild(btn("lk", x.now, function () { open(T); }));
    if (D.fixed) l.appendChild(btn("lk", x.again, function () { delete S.g[N]; save(); top = true; open(N); }));
    if (older()) { if (N !== T) l.appendChild(document.createTextNode(" \u00a0 ")); l.appendChild(btn("lk", x.old, function () { top = true; open(older()); })); }
    F.forEach(function (f, k) {
      var li = el("li"), pic = el("div", "pic"), p = el("p"), a = el("a", "", fill(x.lnk, { n: pick(f.u[1]) })), m = el("div", "n" + band(g[k][3]), String(g[k][3]));
      picture(pic, f, true); li.appendChild(pic); three.push([pic, block(pic, f), layers(conv(f.p, NAT[f.c], u))]);
      p.appendChild(el("b", "", pick(f.n))); p.appendChild(document.createTextNode(fill(x.row, { a: each(price(f, u), u), b: money(g[k][1] === u ? g[k][0] : shown(g[k][0], g[k][1], u), u) }) + " "));
      if (g[k][4]) p.appendChild(el("span", "won", x.won));
      a.href = SITE + f.u[0]; p.appendChild(a); li.appendChild(p);
      li.appendChild(m); r.appendChild(li);
    });
    box.appendChild(l); box.appendChild(r);
    three.forEach(function (q, k) { q[1].th = thick(q[0], Math.max(three[0][2], three[1][2], three[2][2]), .26); setTimeout(function () { q[1].rise(q[2]); }, CALM ? 0 : 250 + 220 * k); });
  }
  function share() {
    var x = t(), l = lang(), g = done(N), b = $("g-share");
    var beat = g.reduce(function (a, c) { return a + c[4]; }, 0);
    var s = "Acre a Day" + (D.fixed ? "" : " #" + N) + "\n" + F.map(function (f, k) { return f.e + " " + g[k][3]; }).join("  ") + "  = " + total(N) + "/300\n"
      + (beat ? fill(x.sh, { b: beat }) + "\n" : "") + SITE + "/acre-a-day" + (l === "en" ? "" : "#" + l);
    function ok() { b.textContent = x.copied; setTimeout(function () { if (b.isConnected) b.textContent = t().share; }, 2500); }
    function old() {
      var a = el("textarea"); a.value = s; a.style.cssText = "position:fixed;top:0;opacity:0"; document.body.appendChild(a); a.select();
      try { if (document.execCommand("copy")) ok(); } catch (e) {} a.remove();
    }
    if (navigator.share && window.matchMedia("(pointer:coarse)").matches) { navigator.share({ text: s }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok, old); else old();
  }

  /* ---- More or less? and Countries. The last one stays, the next one comes, and it goes on until the first miss ---- */
  function usd(f) { return f.eur ? f.usd : conv(f.p, NAT[f.c], "a"); }
  /* a country's price is the table's own column, a field's is the one in the register */
  function tagged(f, u) { return !f.eur ? price(f, u) : u === "a" ? f.usd : u === "h" ? f.eur : shown(f.eur, "h", u); }
  function more(v) {
    view = v; G = DUEL[v]; tabs(); $("g-box").hidden = true;
    var m = $("g-more") || $("g-box").parentNode.insertBefore(el("div", "mo"), $("g-box").nextSibling);
    m.id = "g-more"; m.hidden = false;
    json(G.f).then(function (p) {
      if (view !== v) return;
      G.pool = p;
      if (G.turn === "run" && G.ok) { G.A = G.B; G.B = other(G.A); }              // the reader left while the price was still running
      else if (G.turn !== "ask") { fresh(); return; }
      duel();
    }).catch(function () { if (view === v) broken(m, function () { more(v); }); });
  }
  function fresh() { G.run = 0; G.seen = G.seen || []; G.A = G.pool[Math.floor(Math.random() * G.pool.length)]; G.seen.push(G.A.id); G.B = other(G.A); duel(true); }
  function other(a) { var c = ACRE.rival(G, a, usd, Math.random); if (!c.eur) new Image().src = IMG + c.id + ".webp"; return c; }
  function duel(fade) {
    var m = $("g-more"), g = el("div", "mo-g" + (fade ? " go" : "")), s = el("div", "mo-s"), x = t(), u = unit(), b;
    G.turn = "ask"; G.n = (G.n || 0) + 1; m.textContent = "";
    [G.A, G.B].forEach(function (f, i) {
      var p = el("div", "pic"), y = el("div", "tag", i ? "?" : money(tagged(f, u), u)); g.appendChild(p); (f.eur ? country : picture)(p, f); y.appendChild(el("span", "", x.per[form(u)])); p.appendChild(y);
    });
    s.appendChild(el("h2", "", G.A.eur ? x.cq : x.mq)); b = el("div", "bt");
    b.appendChild(btn("btn primary", "▲ " + x.m1, function () { call(true); })); b.appendChild(btn("btn ghost", "▼ " + x.m0, function () { call(false); }));
    s.appendChild(b); s.appendChild(count()); m.appendChild(g); m.appendChild(s);
    G.up2 = [G.A, G.B].map(function (f, i) { return block(g.children[i], f); }); scale(0); G.up2[0].rise(layers(tagged(G.A, u)), G.run > 0);
  }
  /* both blocks in one scale. k: how far the second price is known, 0 to 1, so that the scale never gives it away */
  function scale(k) {
    var p = $("g-more").querySelector(".pic"), u = unit(), room = G.A.eur ? .27 : .19, a = layers(tagged(G.A, u)), b = Math.max(a, layers(tagged(G.B, u))), x0 = thick(p, a, room), x1 = thick(p, b, room);
    x0 += (x1 - x0) * k; if (G.up2[0].th === x0) return;
    G.up2.forEach(function (q) { q.th = x0; q.draw(); });
  }
  function count() { var p = el("p", "cnt"), x = t(), n = S[G.b]; p.appendChild(el("b", "", fill(x.run, { n: G.run }))); if (n) p.appendChild(document.createTextNode(" · " + fill(x.best, { n: n }))); return p; }
  function call(up) {
    if (G.turn !== "ask") return;
    var g = G, n = g.n, u = unit(), x = t(), a = tagged(g.A, u), b = tagged(g.B, u), y = $("g-more").querySelectorAll(".tag")[1], s = $("g-more").querySelector(".mo-s"), t0 = null, ms = CALM ? 0 : 650;
    g.turn = "run"; g.ok = usd(g.B) > usd(g.A) === up;
    if (g.ok) { g.run++; if (g.run > (S[g.b] || 0)) { S[g.b] = g.run; save(); } }
    function here() { return G === g && view === g.f && g.n === n; }              // if not, more() goes on from here when the reader comes back
    [].forEach.call(s.querySelectorAll("button"), function (q) { q.disabled = true; });
    function step(ts) {
      if (!here()) return;
      if (t0 === null) t0 = ts;
      var k = ms ? Math.min(1, (ts - t0) / ms) : 1, e = 1 - Math.pow(1 - k, 3);
      y.firstChild.nodeValue = money(k < 1 ? nice(a * Math.pow(b / a, e)) : b, u);
      scale(e); g.up2[1].rise(layers(k < 1 ? a * Math.pow(b / a, e) : b));
      if (k < 1) { requestAnimationFrame(step); return; }
      y.classList.add(g.ok ? "ok" : "ko"); if (g.ok) SND.yes(g.run); else SND.no();
      if (!g.ok) { over(up); return; }
      s.firstChild.textContent = x.yes[g.run % x.yes.length]; s.replaceChild(count(), s.lastChild);
      setTimeout(function () { if (!here()) return; g.A = g.B; g.B = other(g.A); duel(true); }, CALM ? 900 : 1050);
    }
    requestAnimationFrame(step);
  }
  function over(up) {
    var s = $("g-more").querySelector(".mo-s"), x = t(), b = el("div", "bt"), w = G.A.eur, best = S[G.b], c;
    G.turn = "over"; G.up = up; s.textContent = "";
    s.appendChild(el("h2", "", (w ? x.cno : x.no)[up ? 0 : 1] + (G.run ? " " + fill(x.over, { n: G.run }) + (G.run === best ? " " + x.rec : "") : "")));
    c = btn("btn primary", x.again, function () { fresh(); }); b.appendChild(c); s.appendChild(b); s.appendChild(el("p", "cnt", best ? fill(x.best, { n: best }) : "\u00a0"));
    if (w) { b = el("a", "lk", x.all); b.href = SITE + "/farmland-price-index"; s.appendChild(b); }
    c.focus({ preventScroll: true });
  }

  /* ---- switches ---- */
  function tabs() { [].forEach.call($("g-tabs").children, function (b, i) { var on = b.dataset.v === view; b.textContent = t().tabs[i]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }
  function units() { var u = unit(); $("g-unit").setAttribute("aria-label", t().unit); [].forEach.call($("g-unit").children, function (b) { var on = b.dataset.u === u; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }
  function redraw() {                                    // the language or the unit changed
    $("g-sub").textContent = t().sub; tabs(); units(); mute();
    if (view !== "day") {
      if (!G.B || G.turn === "run") return;
      if (G.turn === "over") { scale(1); G.up2[0].rise(layers(tagged(G.A, unit())), true); G.up2[1].rise(layers(tagged(G.B, unit())), true); [].forEach.call($("g-more").querySelectorAll(".pic"), function (p, i) { var f = i ? G.B : G.A, y = p.querySelector(".tag"); caption(p, f); y.firstChild.nodeValue = money(tagged(f, unit()), unit()); y.lastChild.textContent = t().per[form(unit())]; }); over(G.up); } else duel();
    } else if (phase === "sum") report();
    else if (phase === "guess" || phase === "result") { caption($("g-pic"), F); if (B) B.fit(); legend(); ground(F); words(); label($("g-pic").querySelector(".stamp") || el("img")); }
  }
  $("g-tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || b.dataset.v === view) return; if (b.dataset.v === "day") open(N); else more(b.dataset.v); });
  $("g-unit").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || (view === "day" ? phase === "run" : G.turn === "run")) return; S.u = b.dataset.u; save(); redraw(); });
  document.addEventListener("keydown", function (e) {
    if (view === "day" || G.turn !== "ask" || (e.key !== "ArrowUp" && e.key !== "ArrowDown") || e.target.closest("input,select,textarea")) return;
    e.preventDefault(); call(e.key === "ArrowUp");
  });
  document.addEventListener("fu-lang", redraw);
  window.addEventListener("resize", function () {
    fit(); if (B && B.fit && view === "day" && phase !== "sum") { B.fit(); B.draw(); }
    if (view !== "day" && G && G.up2) { scale(G.turn === "ask" ? 0 : 1); G.up2.forEach(function (q) { q.draw(); }); }
  });
  (function () {                                         // the button for the sound, beside the units
    var b = btn("ga-s", "", function () { S.q = S.q ? 0 : 1; save(); mute(); if (!S.q) SND.yes(1); }); b.id = "g-snd";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="w" d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.6a7.7 7.7 0 0 1 0 10.8"/><path class="z" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>';
    $("g-unit").parentNode.insertBefore(b, $("g-unit"));
    ["pointerdown", "pointerup", "click", "keydown"].forEach(function (e) { document.addEventListener(e, function () { SND.wake(); }, { passive: true }); });
  })();
  if ($("langsw")) $("langsw").addEventListener("click", function () { POLISH = false; });
  setInterval(function () {                              // midnight: new fields for whoever is between two days
    var n = today(); if (n === T) return;
    var was = N === T; T = n; if (view === "day" && was && (phase === "sum" || !done(N).length)) open(T);
  }, 20000);
  function link() { if (/^#countries\b/.test(location.hash) && view !== "world") more("world"); }
  window.addEventListener("hashchange", link);
  document.addEventListener("click", function (e) {      // the link in "How to play"
    if (!e.target.closest('a[href="#countries"]')) return;
    e.preventDefault(); if (view !== "world") more("world"); $("g-tabs").scrollIntoView({ block: "center", behavior: CALM ? "auto" : "smooth" });
  });
  redraw(); open(T); link();                             // /acre-a-day#countries opens that round

  /* a link ending in #fr or #es opens the page in that language, and nothing is stored */
  var h = /^#(fr|es)$/.exec(location.hash), kept = null, sc;
  try { kept = localStorage.getItem("fu_lang"); } catch (x) {}
  if (h && !kept && !D.fixed) {
    sc = document.createElement("script"); sc.src = "/i18n/" + h[1] + ".js";
    sc.onload = function () {
      var G = window.FU_I18N; if (!G || !G.has(h[1])) return;
      G.apply(h[1]);
      [].forEach.call(document.querySelectorAll("#langsw button"), function (b) { var on = b.dataset.l === h[1]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    };
    document.head.appendChild(sc);
  }
})();
