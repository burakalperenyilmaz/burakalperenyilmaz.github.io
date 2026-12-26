(function () {
  var root = document.documentElement, still = root.classList.contains("still");
  var cfg = JSON.parse(document.getElementById("cfg").textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return x < a ? a : x > b ? b : x; };
  var TAU = Math.PI * 2;

  // Run fn on every frame while el is on screen. Draws once when motion is reduced.
  function live(el, fn) {
    var on = false, id = 0;
    function tick(t) { id = 0; if (!on) return; fn(t / 1000); if (!still) id = requestAnimationFrame(tick); }
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !id) id = requestAnimationFrame(tick); }, { rootMargin: "80px" }).observe(el);
    return function () { if (still && !id) id = requestAnimationFrame(tick); };
  }
  function fit(cv, max) {
    var d = Math.min(devicePixelRatio || 1, max || 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); return c;
  }

  // ---- language: remember the choice, offer the visitor's own language once
  (function () {
    var KEY = "sway-lang", get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
    var links = $$("[data-lang]"), menu = $("#langs"), hint = $("#langHint"), a = $("a", hint);
    links.forEach(function (l) { l.addEventListener("click", function () { set(l.getAttribute("data-lang")); }); });
    document.addEventListener("click", function (e) { if (!menu.contains(e.target)) menu.open = false; });
    menu.addEventListener("keydown", function (e) { if (e.key === "Escape") { menu.open = false; $("summary", menu).focus(); } });
    var own = (navigator.languages || [navigator.language || "en"]).map(function (x) { return x.slice(0, 2).toLowerCase(); }).filter(function (x) { return x === cfg.lang || cfg.hints[x]; })[0];
    if (get() || !own || own === cfg.lang) return;
    var to = links.filter(function (l) { return l.getAttribute("data-lang") === own; })[0];
    a.textContent = cfg.hints[own]; a.href = to.getAttribute("href"); a.lang = own; a.addEventListener("click", function () { set(own); });
    hint.hidden = false; addEventListener("scroll", function gone() { if (scrollY > innerHeight * .6) { hint.hidden = true; removeEventListener("scroll", gone); } }, { passive: true }); $("#langHintClose").addEventListener("click", function () { set(cfg.lang); hint.hidden = true; });
  })();

  // ---- nav: steps aside on the way down
  (function () {
    var nav = $("#nav"), last = 0;
    addEventListener("scroll", function () {
      var y = scrollY, film = $("#film").offsetHeight - innerHeight;
      if (Math.abs(y - last) < 6) return;
      nav.classList.toggle("away", y > last && y > 120); nav.classList.toggle("solid", y > film + innerHeight * 1.05); last = y;
    }, { passive: true });
  })();

  // ---- widgets: one block and one night, moved by the same slider. It plays once when it comes into view.
  (function () {
    var sec = $("#widgets"), input = $("#wtime"), w = cfg.wid, all = function (s) { return $$(s, sec); }, one = function (s) { return $(s, sec); };
    var tide = all(".w-tide > img"), lit = all(".lit"), clocks = all("[data-wclock]"), lefts = all("[data-left]"), today = all(".wl")[4], dial = one("[data-dial]"), marks = $$(":scope > path", dial), night = one(".w-night"), touched = false;
    var pad = function (n) { return ("0" + n).slice(-2); }, clock = function (m) { m = Math.floor(m + .001) % 1440; return Math.floor(m / 60) + ":" + pad(m % 60); }, put = function (el, t) { if (el.textContent !== t) el.textContent = t; };
    var hm = function (m) { return (m < 60 ? w.m : w.hm.replace("{}", Math.floor(m / 60))).replace("{}", m % 60); }, units = function (t) { return t.replace(/[^\d]+/g, "<small>$&</small>"); };
    function show(p) {
      var fin = p >= 1, s = Math.round(1500 * (1 - p)), left = Math.floor(s / 60) + ":" + pad(s % 60), k = fin ? 10 : Math.min(9, Math.round(p * 9)), now = clock(581 + 25 * p), min = Math.round(450 * p);
      sec.classList.toggle("fin", fin); sec.style.setProperty("--p", (p * 100).toFixed(2) + "%");
      tide.forEach(function (e, i) { e.classList.toggle("on", i <= k); }); lit.forEach(function (e) { e.classList.toggle("on", fin); });
      clocks.forEach(function (e) { put(e, now); }); lefts.forEach(function (e) { put(e, fin ? "✓" : left); }); input.setAttribute("aria-valuetext", now);
      put(one("[data-title]"), fin ? w.done : w.task); one("[data-big]").innerHTML = fin ? units(hm(25)) : left; one("[data-week]").innerHTML = units(hm(fin ? 425 : 400)); today.style.setProperty("--w", ((34 + 34 * (fin ? 1 : 95 / 120)) / 3.93).toFixed(2) + "cqw");
      marks.forEach(function (e, i) { e.setAttribute("opacity", i / 24 < p ? 1 : .3); });
      put(one("[data-nclock]"), clock(1410 + min)); put(one("[data-nday]"), w.d[min < 30 ? 0 : 1]); put(one("[data-nleft]"), hm(450 - min)); night.style.setProperty("--dawn", clamp((p - .72) / .28).toFixed(3));
    }
    input.addEventListener("input", function () { touched = true; show(input.value / 1000); });
    if (still) { show(.36); return; }
    input.value = 0; show(0);
    var run = 0, last = 0;
    live($("#wrow"), function (t) {
      var dt = Math.min(.05, t - last); last = t; if (touched || run >= 1) return;
      var r = $("#wrow").getBoundingClientRect(); if (r.top > innerHeight * .55) return;
      run = Math.min(1, run + dt / 11); input.value = Math.round(run * 1000); show(run);
    });
  })();

  // ---- the mascot: a jelly on springs, as in the app. Touch squashes it, a pull stretches it, a stroke brings hearts.
  (function () {
    var sec = $("#pet"), stage = $("#petStage"), body = $(".pet-body", sec), air = $(".pet-air", sec), shade = $(".pet-shade", sec), pics = $$(":scope > img", body), leaf = $(".pet-leaf", body), tops = $$("img", leaf), btns = $$(".pet-moods button", sec), says = $$(".pet-say p", sec);
    var mood = "asleep", face = "", until = 0, now = 0, lastAir = 0, hop = -9, held = null, rub = 0, rubX = 0;
    var FACE = { asleep: "asleep", awake: "awake", breathe: "awake", bloom: "happy", night: "night" };
    var S = { v: 0, x: 0, to: 0, hz: 2.5, d: .12 }, L = { v: 0, x: 0, to: 0, hz: 1.9, d: .1 }, F = { v: 0, x: 0, to: 0, hz: 1.4, d: .13 };
    function spring(s, dt) { var w = s.hz * TAU, n = Math.ceil(dt / .004), h = dt / n; while (n--) { s.v += (w * w * (s.to - s.x) - 2 * s.d * w * s.v) * h; s.x += s.v * h; } }
    function wear(n) { if (n === face) return; face = n; pics.forEach(function (e) { e.classList.toggle("on", e.getAttribute("data-p") === n); }); }
    function bit(kind, x, y, s) { // a heart, a z or a bubble that floats up and is gone
      if (still || air.childElementCount > 14) return; var e = document.createElement("i"); e.className = kind; e.style.cssText = "left:" + x + "%;top:" + y + "%;--s:" + s + ";--w:" + ((Math.random() - .5) * 40).toFixed(0) + "px";
      e.addEventListener("animationend", function () { e.remove(); }); air.appendChild(e);
    }
    function react(n, sec_) { wear(n); until = now + sec_; }
    btns.forEach(function (b, i) { b.addEventListener("click", function () {
      mood = b.getAttribute("data-m"); sec.setAttribute("data-mood", mood); until = 0; wear(FACE[mood]);
      btns.forEach(function (e) { e.setAttribute("aria-pressed", e === b); }); says.forEach(function (e, j) { e.classList.toggle("on", j === i); });
      tops.forEach(function (e, j) { e.classList.toggle("on", mood !== "night" && j === (mood === "bloom" ? 1 : 0)); }); S.v -= 1.5; F.v += 3; if (mood === "bloom") hop = now;
    }); });
    var at = function (e) { var r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5]; };
    stage.addEventListener("pointerdown", function (e) { held = { p: at(e), far: 0 }; if (e.pointerType === "mouse") { e.preventDefault(); stage.setPointerCapture(e.pointerId); } S.to = -.1; });
    stage.addEventListener("pointermove", function (e) {
      var p = at(e);
      if (held) { var dx = p[0] - held.p[0], dy = p[1] - held.p[1]; held.far = Math.max(held.far, Math.hypot(dx, dy)); L.to = clamp(dx, -.45, .45) * .95; S.to = clamp(-dy * .9 - .06, -.34, .42); return; }
      rub += Math.abs(p[0] - rubX); rubX = p[0]; if (rub > 1.1) { rub = 0; heart(p); }
    });
    function heart(p) { bit("heart", 50 + p[0] * 60, 34, (.8 + Math.random() * .5).toFixed(2)); if (mood !== "night" && mood !== "bloom") react(mood === "asleep" ? "asleep" : "happy", 1.4); }
    function let_go(e) {
      if (!held) return; var tap = held.far < .03, p = held.p; held = null; S.to = L.to = 0;
      if (e.type !== "pointerup") return;
      if (tap) { S.v -= 5.2; L.v -= p[0] * 5; F.v -= (p[0] < 0 ? -1 : 1) * 4; if (mood === "asleep") react("yawn", 1.3); else if (mood === "awake" || mood === "breathe") react("happy", 1.3); else if (mood === "bloom") { hop = now; heart(p); } }
      else if (mood === "asleep") react("awake", 1.1);
    }
    ["pointerup", "pointercancel"].forEach(function (n) { stage.addEventListener(n, let_go); });
    wear("asleep");
    function pose(t) {
      var slow = mood === "breathe", b = slow ? .075 * Math.sin(t * TAU / 8) : .017 * Math.sin(t * TAU / 4), h = t - hop, up = h < 3 ? Math.abs(Math.sin(h * 4.6)) * Math.exp(-h * 1.3) : 0;
      var y = clamp(1 + b + S.x, .5, 1.6), x = 1 / Math.sqrt(y);
      body.style.transform = "translate3d(0," + (-up * 20).toFixed(2) + "%,0) skewX(" + (-L.x * 34).toFixed(2) + "deg) scale(" + x.toFixed(4) + "," + y.toFixed(4) + ")"; shade.style.transform = "scale(" + (x * (1 - up * .3)).toFixed(3) + ")"; shade.style.opacity = 1 - up * .5;
    }
    if (still) return;
    live(stage, function (t) {
      var dt = Math.min(.05, t - now); now = t; spring(S, dt); spring(L, dt); F.to = L.x * 1.2 + .035 * Math.sin(t * 1.3); spring(F, dt); leaf.style.transform = "rotate(" + (F.x * 40).toFixed(2) + "deg)"; if (until && t > until && !held) { until = 0; wear(FACE[mood]); S.v -= .8; } pose(t);
      if (t - lastAir > (mood === "breathe" ? .5 : 1.7)) { lastAir = t; if ((mood === "asleep" || mood === "night") && face !== "yawn") bit("z", 80, 30, .8 + Math.random() * .5); if (mood === "breathe" && Math.cos(t * TAU / 8) < -.2) bit("bub", 57 + Math.random() * 6, 62, (.6 + Math.random() * .7).toFixed(2)); }
    });
  })();

  // ---- entrances
  (function () {
    var groups = [".show h2", ".modes h2,.mode-row article", ".twin-copy>*", ".guess-copy>*,.gcard", ".letter-copy>*", ".duo h2,.duo-top p,.duo article", ".pet-top>*", ".wid-top>*,.wrow figcaption", ".year-copy>*", ".priv h2,.priv article", ".price>div", ".faq h2,details"];
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -9% 0px" });
    groups.forEach(function (g) { $$(g).forEach(function (el, i) { el.classList.add("rise"); el.style.setProperty("--i", Math.min(i, 5)); io.observe(el); }); });
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("seen"); }); }, { threshold: .35 });
    $$(".mode-row,.price-a").forEach(function (el) { io2.observe(el); });
  })();

  // ---- one day. Every bit of scroll moves the clock; the sky (sea.js) and the phone follow it.
  (function () {
    var sec = $("#dia"), input = $("#hour"), skies = $$(".sky", sec), stops = $$(".stops li", sec), scr = $$(".scr", sec), clock = $("[data-clock]", sec), stage = $(".stage", sec), timer = $("[data-timer]", sec), arc = $(".arc", sec), tide = $(".s-focus", sec), nights = $$(".s-sleep .shot", sec), phone = $("[data-ptime]", sec);
    // scroll position, minutes since midnight: blocks run slowly, the time between them runs fast
    var MAP = [[0, 420], [.19, 540], [.40, 590], [.60, 1080], [.80, 1130], [.90, 1365], [1, 1410]], SKY = [420, 540, 780, 1110, 1365];
    var state = -1, shown = "", manual = 0, pad = function (n) { return ("0" + n).slice(-2); };
    var minutes = function (p) { for (var i = 1; i < MAP.length - 1 && p > MAP[i][0]; i++); var a = MAP[i - 1], b = MAP[i]; return a[1] + (b[1] - a[1]) * clamp((p - a[0]) / (b[0] - a[0])); };
    function show(p) { // p: 0..1, returns the hour
      var m = minutes(p), w = Math.floor(m + .001), txt = pad(Math.floor(w / 60)) + ":" + pad(w % 60);
      // what the phone shows, and which text goes with it
      var s = m < 540 ? 0 : m < 590 ? 1 : m < 1080 ? 2 : m < 1130 ? 3 : m < 1365 ? 5 : 4, i = s === 5 ? 2 : s;
      if (txt !== shown) { shown = txt; clock.textContent = txt; phone.textContent = Math.floor(w / 60) + ":" + pad(w % 60); input.setAttribute("aria-valuetext", txt); }
      if (s === 1) { var left = Math.max(0, (590 - m) * 60); timer.textContent = pad(Math.floor(left / 60)) + ":" + pad(Math.floor(left % 60)); arc.style.setProperty("--p", (1 - left / 3000) * 100); tide.style.setProperty("--f", (1 - left / 3000).toFixed(4)); }
      if (s === 4) { var n = clamp(Math.floor((m - 1365) / 15), 0, 3); nights.forEach(function (e, j) { e.classList.toggle("now", j === n); }); }
      if (s !== state) {
        state = s;
        stops.forEach(function (e, j) { e.classList.toggle("on", j === i); }); scr.forEach(function (e, j) { e.classList.toggle("on", j === s); });
      }
      var dark = m > 505 && m < 1062; stage.style.setProperty("--dk", dark ? "#04222b" : "#fff"); stage.style.setProperty("--sc", dark ? 0 : 1);
      if (still || root.classList.contains("flat")) { for (var k = 0; k < 3 && m > SKY[k + 1]; k++); var f = clamp((m - SKY[k]) / (SKY[k + 1] - SKY[k])); skies.forEach(function (e, j) { e.style.opacity = j === k ? 1 : j === k + 1 ? f : 0; }); }
      if (Date.now() - manual > 250) input.value = Math.round(p * 1000);
      return m / 60;
    }
    function place(y) { return clamp((y / (sec.offsetHeight - innerHeight) - .02) / .95); }
    if (!still) window.swayDay = function (d) { return show(clamp((d - .02) / .95)); };
    addEventListener("scroll", function () { if (!still && !root.classList.contains("live3d")) show(place(-sec.getBoundingClientRect().top)); }, { passive: true });
    input.addEventListener("input", function () {
      manual = Date.now(); var p = input.value / 1000;
      if (still) { show(p); return; }
      scrollTo({ top: scrollY + sec.getBoundingClientRect().top + (p * .95 + .02) * (sec.offsetHeight - innerHeight), behavior: "instant" });
    });
    show(0);
  })();

  // ---- twin: the app's own form, fully grown (seeded genes, strands, dust, rings, lights)
  (function () {
    var cv = $("#twin"), txt = $("#knotText"), btns = $$(".knot"), sel = 1;
    function hash(s) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return ((h1 >>> 0) ^ (h2 >>> 0)) >>> 0; }
    function rng(a) { a = a >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function dna(s) {
      var r = rng(hash(s)), d = { seed: s }; r(); d.family = ["bloom", "knot", "coil", "mesh"][Math.floor(r() * 4)]; d.n = 7 + Math.floor(r() * 6); d.sym = 3 + Math.floor(r() * 5); d.curl = .25 + r() * .6; d.twist = r() * 2 - 1; d.bias = r(); d.rhythm = 8 + r() * 10; d.accent = ["52,211,153", "20,184,166", "6,182,212"][Math.floor(r() * 3)]; d.spread = .85 + r() * .3; d.g = [r(), r(), r()]; d.yaw = r() * TAU;
      d.ph = []; for (var i = 0; i < 16; i++) d.ph.push(r() * TAU); d.p = d.g[0] < .5 ? 2 : 3; if (d.family === "knot" && d.sym % d.p === 0) d.sym++;
      d.knots = [0, 1, 2].map(function (i) { var h = hash("k" + i + s); return { k: (h % d.n + i * 3) % d.n, u: .2 + ((h >>> 8) % 1000) / 1000 * .6 }; });
      // centre and size, measured over a few moments so the form never jumps
      d.c = [0, 0, 0]; d.r = 1; var lo = [9, 9, 9], hi = [-9, -9, -9], all = [];
      [0, 5, 13].forEach(function (t) { genes(d, t); for (var k = 0; k < d.n; k++) for (var j = 0; j <= 24; j++) { var q = pt(d, k, j / 24, t); all.push(q); for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); } } });
      var c = [0, 1, 2].map(function (a) { return (lo[a] + hi[a]) / 2; }), m = 0; all.forEach(function (q) { m = Math.max(m, Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])); }); d.c = c; d.r = m; return d;
    }
    // the form keeps changing slowly while it is on screen
    function genes(d, t) { d.a = [[3, 14], [5, 11], [7, 18]].map(function (q, i) { return clamp(d.g[i] + .18 * Math.sin(t * TAU / q[1])); }); }
    function pt(d, k, u, t) {
      var a = k / d.n * TAU + d.ph[k % 16] * .12, g1 = d.a[0], g2 = d.a[1], g3 = d.a[2], x, y, z, ang, rr, lat;
      if (d.family === "bloom") { // petals that open from one pole and close at the other
        lat = Math.PI * u; rr = Math.pow(clamp(Math.sin(lat)), .7 + .7 * g3) * (1 + (.12 + .22 * g3) * Math.sin(d.sym * a + d.ph[1])) * (.78 + .3 * g2) * (1 + .1 * Math.sin(d.sym * lat + d.ph[2]));
        ang = a + d.twist * (.8 + 1.2 * g1) * Math.sin((u - .5) * Math.PI); x = rr * Math.cos(ang); z = rr * Math.sin(ang); y = -Math.cos(lat) * (.95 - .2 * g2);
      } else if (d.family === "knot") { // one closed path, every strand widens the ribbon
        var phi = TAU * u + k * .05, tube = .23 + .12 * g2 + .035 * Math.sin(k * 1.7 + d.ph[k % 16]), ring = .5 + .14 * g3, w = d.sym * phi;
        x = (ring + tube * Math.cos(w)) * Math.cos(d.p * phi); y = tube * Math.sin(w) * (1.5 + .7 * g2); z = (ring + tube * Math.cos(w)) * Math.sin(d.p * phi);
      } else if (d.family === "coil") { // strands wind the same way around a full body
        var two = d.g[2] > .5; ang = a * (two ? .5 : 1) + (two && k % 2 ? Math.PI : 0) + (.8 + d.sym * .22) * TAU * u * (d.twist > 0 ? 1 : -1);
        rr = (.1 + .78 * Math.pow(clamp(Math.sin(Math.PI * u)), .5 + g1)) * (.75 + .35 * g2) * (1 - .34 * g3 * Math.exp(-Math.pow((u - .5) * 5, 2))); x = rr * Math.cos(ang); z = rr * Math.sin(ang); y = (u - .5) * 1.9;
      } else { // strands wind both ways and cross into a net
        lat = Math.PI * (.04 + .92 * u); ang = Math.floor(k / 2) / Math.max(1, Math.floor((d.n + 1) / 2)) * TAU + (k % 2 ? -1 : 1) * (.7 + .9 * g1) * Math.PI * (u - .5) * 2 + d.ph[0];
        rr = Math.sin(lat) * (.82 + .16 * Math.cos(2 * lat) * (g3 * 2 - 1)) * (1 + .07 * Math.sin(d.sym * ang)); x = rr * Math.cos(ang); z = rr * Math.sin(ang); y = -Math.cos(lat) * (.75 + .3 * g2) + .14 * rr * (g3 - .5);
      }
      var loop = d.family === "knot", amp = d.curl * .085 * (loop ? 1 : Math.min(1, 6 * u * (1 - u))), v = t * TAU / d.rhythm, br = 1 + .035 * Math.sin(v); // a closed path meets itself, open strands meet at the poles
      return [((x + amp * Math.sin(v + u * (loop ? TAU : 7.1) + k * 1.3 + d.ph[k % 16])) * br * d.spread - d.c[0]) / d.r, ((y + amp * Math.sin(v * .8 + u * (loop ? TAU : 5.3) + k * 2.1)) * br - d.c[1]) / d.r, ((z + amp * Math.cos(v * 1.1 + u * (loop ? TAU : 6.2) + k * .7)) * br * d.spread - d.c[2]) / d.r];
    }
    var DEF = "sway-1", A = dna(DEF), B = null, mixT = 1, yaw = A.yaw, pitch = .28, vy = 0, drag = null, hits = [], lastT = 0, col = ["236,248,242", "176,168,255", "52,211,153"];
    var kick = live(cv, frame);
    var noise = (function () { var r = rng(7), a = []; for (var i = 0; i < 6800; i++) a.push(r()); return a; })(), LV = 8, NV = 4;
    function frame(t) {
      var dt = Math.min(.05, t - lastT || .016); lastT = t; var c = fit(cv), w = cv.clientWidth, h = cv.clientHeight, R = Math.min(w, h) * .372, cx = w / 2, cy0 = h / 2, i, j, k, q; if (!w || !h) return;
      if (still) t = 2;
      if (B) { mixT += dt / 1.1; if (mixT >= 1 || still) { A = B; B = null; mixT = 1; } }
      var m = B ? mixT * mixT * (3 - 2 * mixT) : 0, surge = B ? Math.sin(m * Math.PI) : 0, D = B || A;
      if (!drag) { yaw += (still ? 0 : dt * .16) + vy; vy *= .94; }
      genes(A, t); if (B) genes(B, t);
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      function proj(a) { var x = a[0] * cy + a[2] * sy, z = -a[0] * sy + a[2] * cy, y = a[1] * cp - z * sp; z = a[1] * sp + z * cp; var s = 3.2 / (3.2 + z); return [cx + x * R * s, cy0 + y * R * s, z, s]; }
      function at(k, u) { var a = pt(A, k % A.n, u, t); if (B) { var b = pt(B, k % B.n, u, t); a = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m]; } return a; }
      var pal = [D.accent, "16,185,129", "110,231,183", "248,250,252"].map(function (p) { // from the far side to the near side: dim, then leaning to white
        p = p.split(","); var o = []; for (var e = 0; e < NV; e++) { var nr = e / (NV - 1), k1 = .55 + .45 * nr, k2 = .28 * nr * nr; o.push([5, 8, 7].map(function (z, x) { var v = z + (p[x] - z) * k1; return Math.round(v + ([248, 250, 252][x] - v) * k2); }).join()); } return o;
      });
      var px = Math.max(1.1, Math.min(1.9, R / 135)), lines = [], dots = [], nearOf = function (z) { return clamp((1 - z) / 2); };
      for (i = 0; i < 4 * NV * LV; i++) { lines.push([]); dots.push([]); }
      var slot = function (tone, nr, al) { return (tone * NV + Math.round(nr * (NV - 1))) * LV + clamp(Math.ceil(al * LV), 1, LV) - 1; };
      c.clearRect(0, 0, w, h); c.lineCap = "butt"; c.lineJoin = "round";
      var glow = c.createRadialGradient(cx, cy0, 0, cx, cy0, R * 1.5); glow.addColorStop(0, "rgba(16,185,129,.1)"); glow.addColorStop(1, "rgba(16,185,129,0)"); c.fillStyle = glow; c.fillRect(0, 0, w, h);
      var nu = 1.8 * R * (.24 + .1 * surge) * (1 + .06 * Math.sin(t * TAU / D.rhythm)), core = c.createRadialGradient(cx, cy0, 0, cx, cy0, nu); [[0, "186,241,219,.8"], [.1, "110,231,183,.42"], [.28, "16,185,129,.2"], [.6, "16,185,129,.06"], [1, "16,185,129,0"]].forEach(function (g) { core.addColorStop(g[0], "rgba(" + g[1] + ")"); }); c.fillStyle = core; c.beginPath(); c.arc(cx, cy0, nu, 0, TAU); c.fill();
      c.globalCompositeOperation = "lighter";
      // outer strands, then a second and a third layer inside them that turn the other way
      var knot = D.family === "knot", n = D.n, total = n * 2 + (n >> 1), host = {}, la = 1.25 * Math.sqrt(8 / n) * (knot ? .62 : 1), per = Math.round((w < 420 ? 900 : 1500) / total); D.knots.forEach(function (q) { host[q.k] = 1; });
      for (var s = 0; s < total; s++) {
        var layer = s < n ? 0 : s < n * 2 ? 1 : 2; k = layer === 0 ? s : layer === 1 ? s - n : (s - n * 2) * 2; var on = !layer && host[k], size = [1, .56, .3][layer], seg = Math.round((R > 200 ? 130 : 96) * (layer ? .6 : 1) * (knot ? 1.6 : 1)), P = [], turn = t * (layer === 1 ? -.11 : .19) + layer, tc = Math.cos(turn), ts = Math.sin(turn);
        for (j = 0; j <= seg; j++) { q = at(k, j / seg); if (layer) q = [(q[0] * tc + q[2] * ts) * size, -q[1] * size, (q[2] * tc - q[0] * ts) * size]; P.push(proj(q)); }
        var tone = on ? 2 : k % 3 ? 0 : 1, str = la * (on ? 1.4 : layer ? .6 : 1), ph = D.ph[k % 16], runs = !still && (on || s === 0), head = runs ? (t / (4.5 + ph * .4) + ph) % 1.5 - .1 : -1;
        if (!layer) { var cut = knot ? 0 : Math.round(seg * .07), G0 = P.slice(cut, seg + 1 - cut); c.strokeStyle = "rgba(" + pal[tone][2] + "," + (on ? .022 : .011) + ")"; [13, 10, 7.5, 5, 3].forEach(function (lw) { c.lineWidth = lw * px; c.beginPath(); G0.forEach(function (q, i) { c[i ? "lineTo" : "moveTo"](q[0], q[1]); }); c.stroke(); }); }
        for (j = 1; j <= seg; j++) {
          var a = P[j - 1], b = P[j], u = j / seg, nr = nearOf(b[2]), dist = Math.min(1, Math.hypot(b[0] - cx, b[1] - cy0) / R), tail = knot ? 1 : clamp(Math.min(u, 1 - u) / .09); tail *= 2 - tail;
          lines[slot(tone, nr, tail * str * (.16 + .84 * nr * nr) * (.35 + .65 * (D.bias * dist + (1 - D.bias) * (1 - dist))))].push(a[0], a[1], b[0], b[1]);
          var back = head - u; if (runs && back > 0 && back < .24) { var cm = Math.pow(1 - back / .24, 2); c.lineWidth = (on ? 1.25 : .96) * px * b[3] * (1 + .6 * cm); c.strokeStyle = "rgba(" + pal[2][3] + "," + .62 * cm * tail + ")"; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } // the light that runs along a learned strand
        }
        // dust rides the strand
        for (i = 0; i < per; i++) { var o = (s * 137 + i) * 4 % 6800, n0 = noise[o], an = noise[o + 1] * TAU + t * (.12 + .2 * n0), far = noise[o + 2], kind = noise[o + 3], al1 = (n0 + t * (.006 + .016 * kind)) % 1, pos = al1 * seg, l = Math.min(Math.floor(pos), seg - 1), f = pos - l, off = R * (.02 + .22 * surge) * (.25 + 1.6 * far * far), a0 = P[l], b0 = P[l + 1], nd = nearOf(a0[2]), big = kind > .965; dots[slot(big ? 3 : kind > .72 ? 2 : tone, nd, (.14 + .5 * nd) * (.7 + .3 * Math.sin(t * (.8 + 2 * far) + n0 * 60)) * (knot ? 1 : clamp(Math.min(al1, 1 - al1) / .05)))].push(a0[0] + (b0[0] - a0[0]) * f + Math.cos(an) * off, a0[1] + (b0[1] - a0[1]) * f + Math.sin(an) * off, (big ? .75 : .4 + .35 * n0) * a0[3] * px); }
      }
      // growth rings: one more orbit for every thirty blocks, inside the glass
      for (i = 0; i < 3; i++) { var lean = .35 + i * .52 + D.ph[8 + i] * .08, face = D.ph[i] + i * 1.1, fc = Math.cos(face), fs = Math.sin(face), pr = null, end = i === 2 ? 95 : 150; for (j = 0; j <= end; j++) { var nn = (i * 211 + j) * 4 % 6800, ag = j / 150 * TAU + t * (i % 2 ? -.05 : .07), rd = .97 + .12 * surge, ox = Math.cos(ag) * rd, oy = Math.sin(ag) * rd * Math.sin(lean), oz = Math.sin(ag) * rd * Math.cos(lean), op = i === 2 ? .25 + .75 * j / end : 1; q = proj([ox * fc + oz * fs, oy, oz * fc - ox * fs]); var dp = nearOf(q[2]); if (noise[nn] < .3) dots[slot(2, dp, op * (.12 + .5 * dp))].push(q[0], q[1], (.4 + .4 * noise[nn + 1]) * q[3] * px); if (pr) lines[slot(1, dp, op * (.06 + .34 * dp * dp))].push(pr[0], pr[1], q[0], q[1]); pr = q; } }
      for (i = 0; i < 4 * NV * LV; i++) {
        var tn = Math.floor(i / LV / NV), nv = Math.floor(i / LV) % NV, L = lines[i], G = dots[i], col4 = "rgba(" + pal[tn][nv] + "," + ((i % LV + .55) / LV).toFixed(3) + ")";
        if (L.length) { c.strokeStyle = col4; c.lineWidth = (tn === 2 ? 1.25 : .96) * px * (.76 + .56 * nv / (NV - 1)); c.beginPath(); for (j = 0; j < L.length; j += 4) { if (!j || L[j] !== L[j - 2] || L[j + 1] !== L[j - 1]) c.moveTo(L[j], L[j + 1]); c.lineTo(L[j + 2], L[j + 3]); } c.stroke(); }
        if (G.length) { c.fillStyle = col4; c.beginPath(); for (j = 0; j < G.length; j += 3) { c.moveTo(G[j] + G[j + 2], G[j + 1]); c.arc(G[j], G[j + 1], G[j + 2], 0, TAU); } c.fill(); }
      }
      hits = D.knots.map(function (kn, i) {
        var q = proj(at(kn.k, kn.u)), on = i === sel, r = (on ? 9 : 6) + (on ? Math.sin(t * 2.4) * 1.3 : 0), gl = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * (on ? 5 : 3.6));
        gl.addColorStop(0, "rgba(" + col[i] + ",.9)"); gl.addColorStop(.18, "rgba(" + col[i] + ",.5)"); gl.addColorStop(1, "rgba(" + col[i] + ",0)"); c.fillStyle = gl; c.beginPath(); c.arc(q[0], q[1], r * 5, 0, TAU); c.fill();
        c.fillStyle = "rgb(" + col[i] + ")"; c.beginPath(); c.arc(q[0], q[1], r * .5, 0, TAU); c.fill();
        if (i === 1) { c.strokeStyle = "rgba(" + col[i] + ",.85)"; c.lineWidth = 1.3; c.setLineDash([3, 3]); c.lineDashOffset = -t * 8; c.beginPath(); c.arc(q[0], q[1], r * 1.5, 0, TAU); c.stroke(); c.setLineDash([]); } // a guess is still open
        if (on) { c.strokeStyle = "rgba(" + col[i] + ",.6)"; c.lineWidth = 1.3; c.beginPath(); c.arc(q[0], q[1], r * 2.3, 0, TAU); c.stroke(); }
        return q;
      });
      c.globalCompositeOperation = "source-over";
    }
    function pick(i) { sel = i; btns.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i); }); txt.textContent = cfg.knots[i][1]; kick(); }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
    cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, m: 0 }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; yaw -= dx * .008; vy = -dx * .0035; if (e.pointerType === "mouse") pitch = clamp(pitch - dy * .006, -1.1, 1.1); kick(); });
    cv.addEventListener("pointercancel", function () { drag = null; });
    cv.addEventListener("pointerup", function (e) { if (drag && drag.m < 8) { var r = cv.getBoundingClientRect(), best = -1, bd = 44; hits.forEach(function (q, i) { var d = Math.hypot(q[0] - (e.clientX - r.left), q[1] - (e.clientY - r.top)); if (d < bd) { bd = d; best = i; } }); if (best >= 0) pick(best); } drag = null; });
    var nm = $("#nm"), wait; nm.addEventListener("input", function () { clearTimeout(wait); wait = setTimeout(function () { var s = nm.value.trim().toLowerCase() || DEF; if (s === (B || A).seed) return; if (B) A = B; B = dna(s); mixT = 0; kick(); }, 220); });
  })();

  // ---- a guess, tested on three blocks
  (function () {
    var card = $("#gcard"), bars = $$(".gbar i", card), st = $(".gstate", card), b = $$("button", card), n = 0, y = 0;
    card.addEventListener("click", function (e) {
      var g = e.target.getAttribute && e.target.getAttribute("data-g"); if (!g) return;
      if (g === "r") { n = y = 0; bars.forEach(function (x) { x.className = ""; }); card.classList.remove("done"); b[0].hidden = b[1].hidden = false; b[2].hidden = true; st.textContent = cfg.g.gof.replace("{n}", 1); b[0].focus({ preventScroll: true }); return; }
      bars[n].className = g === "1" ? "y" : "n"; y += +g; n++;
      if (n < 3) { st.textContent = cfg.g.gof.replace("{n}", n + 1); return; }
      card.classList.add("done"); st.textContent = y >= 2 ? cfg.g.gheld : cfg.g.gclosed; b[0].hidden = b[1].hidden = true; b[2].hidden = false; b[2].focus({ preventScroll: true });
    });
  })();

  // ---- phones turn as they pass
  (function () {
    var box = $("#phones"), a = $(".a", box), b = $(".b", box);
    if (still) return;
    live(box, function () { var r = box.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height)) - .5; a.style.transform = "translate3d(0," + (p * 70).toFixed(1) + "px,0) rotate(" + (-p * 3).toFixed(2) + "deg)"; b.style.transform = "translate3d(0," + (-p * 120).toFixed(1) + "px,0) rotate(" + (p * 3).toFixed(2) + "deg)"; });
  })();

  // ---- the two phones of the company section drift apart
  (function () {
    var row = $(".duo-row"), im = $$(".dph", row); if (still) return;
    live(row, function () { var r = row.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height)) - .5; im.forEach(function (e, i) { e.style.transform = "translate3d(0," + ((i ? -1 : 1) * p * 70).toFixed(1) + "px,0)"; }); });
  })();

  // ---- the app's screens open like a hand of cards
  (function () {
    var fan = $("#fan"); if (still) return;
    live(fan, function () { var r = fan.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight * .75)); fan.style.setProperty("--s", (1 - Math.pow(1 - p, 2.2)).toFixed(3)); });
  })();

  // ---- the sea: your light, and the lighthouse
  (function () {
    var scene = $("#sea"), radios = $$(".picker button"), me = $(".f3"), bar = $("#goalBar"), num = $("#goalNum"), st = $("#goalState"), add = $("#addMin"), done = 850, goal = 900;
    function choose(i, focus) { radios.forEach(function (r, j) { r.setAttribute("aria-checked", j === i); r.tabIndex = j === i ? 0 : -1; }); if (focus) radios[i].focus(); $$("img", me).forEach(function (im) { im.src = cfg.base + "lights/light_" + i + ".webp"; }); me.classList.remove("pop"); void me.offsetWidth; me.classList.add("pop"); }
    radios.forEach(function (r, i) {
      r.addEventListener("click", function () { choose(i); });
      r.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); choose((i + d + 12) % 12, true); } });
    });
    function paint() { var h = Math.floor(done / 60), m = done % 60; num.textContent = h + cfg.unit[0] + (m ? " " + m : "") + " / 15" + cfg.unit[0]; bar.style.width = done / goal * 100 + "%"; var lit = done >= goal; scene.classList.toggle("is-lit", lit); add.textContent = lit ? cfg.sea.relight : cfg.sea.add; st.textContent = lit ? cfg.sea.lit : cfg.sea.togo.replace("{t}", goal - done + cfg.unit[1]); }
    add.addEventListener("click", function () { done = done >= goal ? 850 : done + 25; paint(); });
  })();

  // ---- night: four sounds made in the browser, and their weather
  (function () {
    var ch = $$(".mixer input"), btn = $("#play"), label = $("span", btn), ac, gains = [], master, on = false, crack;
    var vol = function (i) { return ch[i].value / 100; };
    function buffer(kind) { var n = ac.sampleRate * 6, b = ac.createBuffer(2, n, ac.sampleRate); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), l = 0, p = [0, 0, 0]; for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; if (kind === "white") d[i] = w * .5; else if (kind === "brown") { l = (l + .02 * w) / 1.02; d[i] = l * 3.4; } else { p[0] = .99765 * p[0] + w * .099046; p[1] = .963 * p[1] + w * .2965164; p[2] = .57 * p[2] + w * 1.0526913; d[i] = (p[0] + p[1] + p[2] + w * .1848) * .16; } } var f = ac.sampleRate * .25; for (i = 0; i < f; i++) { var q = i / f; d[i] = d[i] * q + d[n - f + i | 0] * (1 - q); } } return b; }
    function src(kind, end) { var s = ac.createBufferSource(); s.buffer = buffer(kind); s.loop = true; s.loopEnd = 5.75; s.connect(end); s.start(); return s; }
    function filt(type, f, q, to) { var x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; }
    function build() {
      ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      for (var i = 0; i < 4; i++) { gains[i] = ac.createGain(); gains[i].connect(master); }
      src("pink", filt("highpass", 900, .3, gains[0])); src("white", filt("bandpass", 5200, .5, (function () { var g = ac.createGain(); g.gain.value = .22; g.connect(gains[0]); return g; })()));
      var sw = ac.createGain(); sw.gain.value = .55; sw.connect(gains[1]); var lp = filt("lowpass", 620, .4, sw); src("brown", lp); src("pink", (function () { var g = ac.createGain(); g.gain.value = .25; g.connect(lp); return g; })());
      [[.09, .42, sw.gain], [.09, 380, lp.frequency]].forEach(function (o) { var os = ac.createOscillator(), g = ac.createGain(); os.frequency.value = o[0]; g.gain.value = o[1]; os.connect(g); g.connect(o[2]); os.start(); });
      src("brown", filt("lowpass", 260, .5, gains[2])); src("white", (function () { var g = ac.createGain(); g.gain.value = .55; g.connect(gains[3]); return g; })());
      var pop = ac.createBuffer(1, ac.sampleRate * .05, ac.sampleRate), d = pop.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * .006));
      crack = function () { if (!on) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = pop; s.playbackRate.value = .5 + Math.random() * 1.6; g.gain.value = .15 + Math.random() * Math.random() * 1.3; s.connect(filt("bandpass", 1400 + Math.random() * 2600, .8, g)); g.connect(gains[2]); s.start(); setTimeout(crack, 40 + Math.random() * Math.random() * 520); };
    }
    function levels() { if (!ac) return; [.55, .95, .8, .32].forEach(function (k, i) { gains[i].gain.setTargetAtTime(vol(i) * vol(i) * k, ac.currentTime, .08); }); }
    function set(v) { on = v; btn.setAttribute("aria-pressed", v); label.textContent = v ? cfg.stop : cfg.play; if (v) { if (!ac) build(); ac.resume(); levels(); crack(); } if (ac) master.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .25); if (!v && ac) setTimeout(function () { if (!on) ac.suspend(); }, 1200); }
    btn.addEventListener("click", function () { set(!on); }); ch.forEach(function (c) { c.addEventListener("input", function () { levels(); kick(); }); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && on) set(false); });

    var cv = $("#nightFx"), moon = $(".bigmoon"), drops = [], em = [], stars = []; for (var i = 0; i < 190; i++) drops.push([Math.random(), Math.random(), .5 + Math.random()]); for (i = 0; i < 70; i++) em.push([Math.random(), Math.random(), Math.random()]); for (i = 0; i < 130; i++) stars.push([Math.random(), Math.random() * .8, Math.random()]);
    var kick = live(cv, function (t) {
      var c = fit(cv), w = cv.clientWidth, h = cv.clientHeight, r = vol(0), wv = vol(1), fi = vol(2), no = vol(3), i, k; c.clearRect(0, 0, w, h);
      stars.forEach(function (s) { c.fillStyle = "rgba(220,215,255," + (.15 + .5 * s[2] * (.6 + .4 * Math.sin(t * 1.3 + s[2] * 40))) + ")"; c.fillRect(s[0] * w, s[1] * h, 1 + s[2], 1 + s[2]); });
      if (fi > .02) { var g = c.createRadialGradient(w * .5, h * 1.02, 0, w * .5, h * 1.02, w * .62); g.addColorStop(0, "rgba(255,132,40," + fi * (.30 + .05 * Math.sin(t * 7) + .04 * Math.sin(t * 11.3)) + ")"); g.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); em.slice(0, Math.round(fi * 70)).forEach(function (e) { var l = (t * (.05 + e[2] * .09) + e[1]) % 1; c.fillStyle = "rgba(255," + (150 + e[2] * 60 | 0) + ",80," + (1 - l) * .9 + ")"; c.beginPath(); c.arc((.15 + e[0] * .7) * w + Math.sin(t * 1.2 + e[1] * 20) * 26 * l, h - l * h * .72, 1 + e[2] * 1.7, 0, TAU); c.fill(); }); }
      if (wv > .02) for (k = 0; k < 4; k++) { c.beginPath(); var by = h - 26 - k * 26 * (.6 + wv); for (i = 0; i <= 60; i++) { var x = i / 60 * w; c.lineTo(x, by + Math.sin(i * .22 + t * (.5 + k * .13) + k * 2) * 20 * wv + Math.sin(i * .09 - t * .4 + k) * 15 * wv); } c.lineTo(w, h); c.lineTo(0, h); c.fillStyle = "rgba(92,110,214," + .075 * (1 + wv) + ")"; c.fill(); }
      if (r > .02) { c.strokeStyle = "rgba(196,200,255,.34)"; c.lineWidth = 1; c.beginPath(); drops.slice(0, Math.round(r * 190)).forEach(function (d) { var y = ((d[1] + t * d[2] * .95) % 1) * (h + 60) - 40, x = d[0] * w * 1.1 - y * .06; c.moveTo(x, y); c.lineTo(x - 2.2, y + 17 + d[2] * 18); }); c.stroke(); }
      if (no > .02) { for (i = 0; i < no * 420; i++) { c.fillStyle = "rgba(225,222,255," + Math.random() * .34 * no + ")"; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }
      if (!still) { var q = $("#noite").getBoundingClientRect(), p = clamp((innerHeight - q.top) / (innerHeight + q.height)) - .5; moon.style.transform = "translate3d(0," + (-p * 120).toFixed(1) + "px,0) rotate(" + (p * 10).toFixed(2) + "deg)"; }
    });
  })();

  // ---- a year in one ring (sample data)
  (function () {
    var cv = $("#ring"), d = [], s = 7, rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (var i = 0; i < 365; i++) { var wk = i % 7 > 4 ? .35 : 1, run = .35 + .65 * Math.pow(Math.sin(i / 365 * Math.PI * 2.6 + .5), 2) * (.6 + .4 * i / 365); d.push(rnd() < .14 ? 0 : clamp((.25 + rnd() * .75) * wk * run + .05)); }
    var p = still ? 1 : 0, hover = -1; cv.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) + Math.PI / 2; hover = ((a + TAU) % TAU) / TAU * 365; }); cv.addEventListener("pointerleave", function () { hover = -1; });
    live(cv, function (t) {
      var c = fit(cv), w = cv.clientWidth, h = cv.clientHeight, R = Math.min(w, h) / 2, r = cv.getBoundingClientRect(); if (!still) p = Math.max(p, clamp((innerHeight - r.top) / (innerHeight * .55 + r.height * .5)));
      c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.lineCap = "round";
      for (var i = 0; i < 365; i++) {
        var k = clamp(p * 1.25 * 365 - i * 1, 0, 40) / 40; if (!k) break; k = 1 - Math.pow(1 - k, 3);
        var a = i / 365 * TAU - Math.PI / 2, near = hover < 0 ? 0 : Math.max(0, 1 - Math.min(Math.abs(i - hover), 365 - Math.abs(i - hover)) / 9), L = R * (.035 + d[i] * .40) * k * (1 + near * .3), r0 = R * .47, f = i / 365;
        c.strokeStyle = d[i] === 0 ? "rgba(170,205,190,.25)" : "hsla(" + (158 - 12 * Math.sin(f * TAU)) + "," + (55 + 25 * d[i]) + "%," + (38 + 34 * d[i] + near * 18) + "%,1)"; c.lineWidth = Math.max(1.2, R * .0092);
        c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * (r0 + L), Math.sin(a) * (r0 + L)); c.stroke();
      }
      c.fillStyle = "#a9c1b7"; c.font = "500 13px Inter,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; cfg.yearm.forEach(function (m, i) { var a = i / 4 * TAU - Math.PI / 2; c.fillText(m, Math.cos(a) * R * .39, Math.sin(a) * R * .39); });
      c.restore();
    });
  })();
})();
