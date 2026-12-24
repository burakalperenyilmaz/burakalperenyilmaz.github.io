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

  // ---- language: remember the choice, offer the other language once
  (function () {
    var KEY = "sway-lang", get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
    $$("[data-lang]").forEach(function (a) { a.addEventListener("click", function () { set(a.getAttribute("data-lang")); }); });
    var browser = (navigator.language || "").toLowerCase().indexOf("pt") === 0 ? "pt" : "en", hint = $("#langHint");
    if (get() || browser === cfg.lang) return;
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

  // ---- entrances
  (function () {
    var groups = [".show h2", ".modes h2,.mode-row article", ".twin-copy>*", ".guess-copy>*,.gcard", ".letter-copy>*", ".ways article", ".year-copy>*", ".priv h2,.priv article", ".price>div", ".faq h2,details"];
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

  // ---- twin: the app's own generator (seeded shape, strands, lights)
  (function () {
    var cv = $("#twin"), txt = $("#knotText"), btns = $$(".knot"), sel = 1;
    function hash(s) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return ((h1 >>> 0) ^ (h2 >>> 0)) >>> 0; }
    function rng(a) { a = a >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function dna(s) {
      var r = rng(hash(s)), d = { seed: s }; r(); d.family = ["bloom", "knot", "helix", "shell"][Math.floor(r() * 4)]; d.n = 14 + Math.floor(r() * 8); d.sym = 3 + Math.floor(r() * 5); d.curl = .25 + r() * .6; d.twist = r() * 2 - 1; r(); d.rhythm = 8 + r() * 10; r(); r(); d.accent = ["20,184,166", "6,182,212", "52,211,153"][Math.floor(r() * 3)]; d.spread = .85 + r() * .3; d.tilt = (r() - .5) * 1.1; d.g1 = r(); d.g2 = r(); d.g3 = r(); d.yaw = r() * TAU;
      d.ph = []; for (var i = 0; i < 16; i++) d.ph.push(r() * TAU); d.p = d.g1 < .5 ? 2 : 3; if (d.family === "knot" && d.sym % d.p === 0) d.sym++;
      d.knots = [0, 1, 2].map(function (i) { var h = hash("k" + i + s); return { k: h % d.n, u: .2 + ((h >>> 8) % 1000) / 1000 * .6 }; });
      d.fit = 1; var mx = 0, q; for (i = 0; i < d.n; i += 2) for (var j = 0; j <= 24; j++) { q = pt(d, i, j / 24, 0); mx = Math.max(mx, Math.hypot(q[0], q[1], q[2])); } d.fit = 1.02 / mx; return d;
    }
    function pt(d, k, u, t) {
      var a = k / d.n * TAU + d.ph[k % 16] * .12, x, y, z, ang, rr;
      if (d.family === "bloom") { var lat = Math.PI * (.1 * d.g1 + u * (1 - .38 * d.g1)); rr = Math.sin(lat) * (1 + (.12 + .3 * d.g3) * Math.sin(d.sym * a + d.ph[1])) * (.82 + .18 * Math.sin(d.sym * Math.PI * u + d.ph[k % 16])); ang = a + d.twist * u * 2.6; x = rr * Math.cos(ang); z = rr * Math.sin(ang); y = -Math.cos(lat) * .95 * (.7 + .5 * d.g2); }
      else if (d.family === "knot") { var phi = TAU * u + k * .035, r0 = .17 + .15 * d.g2 + .03 * Math.sin(k * 1.7 + d.ph[k % 16]), R0 = .48 + .2 * d.g3; x = (R0 + r0 * Math.cos(d.sym * phi)) * Math.cos(d.p * phi); y = r0 * Math.sin(d.sym * phi) * (.8 + .9 * d.g2); z = (R0 + r0 * Math.cos(d.sym * phi)) * Math.sin(d.p * phi); }
      else if (d.family === "helix") { var dbl = d.g3 > .5 && k % 2 ? Math.PI : 0; ang = a * (d.g3 > .5 ? .5 : 1) + dbl + (.8 + d.sym * .22) * TAU * u * (d.twist > 0 ? 1 : -1); rr = (.18 + .7 * Math.pow(Math.sin(Math.PI * u), .5 + d.g1)) * (.75 + .35 * d.g2); x = rr * Math.cos(ang); z = rr * Math.sin(ang); y = (u - .5) * 1.9; }
      else { ang = a * .5 + u * TAU * (1.2 + 1.4 * d.g1); rr = .1 + .88 * Math.pow(u, .9 + .8 * d.g2); x = rr * Math.cos(ang); z = rr * Math.sin(ang) * .9; y = (.5 - u) * (.5 + .9 * d.g3) + .2 * Math.sin(a * 2 + u * 3); }
      var amp = d.curl * .085, w = t * TAU / d.rhythm; x += amp * Math.sin(w + u * 7.1 + k * 1.3 + d.ph[k % 16]); y += amp * Math.sin(w * .8 + u * 5.3 + k * 2.1); z += amp * Math.cos(w * 1.1 + u * 6.2 + k * .7);
      return [x * d.spread * d.fit, y * d.fit, z * d.spread * d.fit];
    }
    var DEF = "sway-811", A = dna(DEF), B = null, mixT = 1, yaw = A.yaw, pitch = .28, vy = 0, drag = null, hits = [], lastT = 0, col = ["236,248,242", "176,168,255", "52,211,153"];
    var kick = live(cv, frame);
    function frame(t) {
      var dt = Math.min(.05, t - lastT || .016); lastT = t; var c = fit(cv), w = cv.clientWidth, h = cv.clientHeight, R = Math.min(w, h) * .385, i, k;
      if (B) { mixT += dt / 1.1; if (mixT >= 1 || still) { A = B; B = null; mixT = 1; } }
      var m = B ? mixT * mixT * (3 - 2 * mixT) : 0;
      if (!drag) { yaw += (still ? 0 : dt * .16) + vy; vy *= .94; }
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      function proj(k, u) { var a = pt(A, k % A.n, u, t); if (B) { var b = pt(B, k % B.n, u, t), tw = 1 + Math.sin(m * Math.PI) * .22; a = [(a[0] + (b[0] - a[0]) * m) * tw, (a[1] + (b[1] - a[1]) * m) * tw, (a[2] + (b[2] - a[2]) * m) * tw]; } var x = a[0] * cy - a[2] * sy, z = a[0] * sy + a[2] * cy, y = a[1] * cp - z * sp; z = a[1] * sp + z * cp; var s = 2.9 / (2.9 + z); return [w / 2 + x * R * s, h / 2 + y * R * s, z]; }
      c.clearRect(0, 0, w, h);
      var g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, R * 1.35); g.addColorStop(0, "rgba(" + A.accent + ",.24)"); g.addColorStop(.55, "rgba(" + A.accent + ",.07)"); g.addColorStop(1, "rgba(" + A.accent + ",0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter"; c.lineCap = "round";
      var n = B ? Math.max(A.n, B.n) : A.n, bands = 6;
      for (k = 0; k < n; k++) {
        var prev = proj(k, 0), run = -1, seg = (B || A).family === "knot" ? 190 : 88; c.beginPath();
        for (i = 1; i <= seg; i++) {
          var q = proj(k, i / seg), d = clamp((1.15 - q[2]) / 2.3), b = Math.floor(d * (bands - .01));
          if (b !== run) { if (run >= 0) c.stroke(); run = b; var f = (b + .7) / bands; c.beginPath(); c.moveTo(prev[0], prev[1]); c.strokeStyle = "rgba(" + (k % 4 === 0 ? A.accent : "62,220,150") + "," + (.13 + .74 * f * f).toFixed(3) + ")"; c.lineWidth = .8 + 1.7 * f; }
          c.lineTo(q[0], q[1]); prev = q;
        }
        c.stroke();
        var pu = (t * .045 * (1 + k % 3 * .3) + k * .37) % 1, pp = proj(k, pu); c.fillStyle = "rgba(190,255,225,.8)"; c.beginPath(); c.arc(pp[0], pp[1], 1.4, 0, TAU); c.fill();
      }
      hits = (B || A).knots.map(function (kn, i) {
        var q = proj(kn.k, kn.u), on = i === sel, r = (on ? 9 : 6) + (on ? Math.sin(t * 2.4) * 1.3 : 0), gl = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * (on ? 6 : 4));
        gl.addColorStop(0, "rgba(" + col[i] + ",.95)"); gl.addColorStop(.16, "rgba(" + col[i] + ",.6)"); gl.addColorStop(1, "rgba(" + col[i] + ",0)"); c.fillStyle = gl; c.beginPath(); c.arc(q[0], q[1], r * 6, 0, TAU); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(q[0], q[1], r * .42, 0, TAU); c.fill();
        if (on) { c.strokeStyle = "rgba(" + col[i] + ",.75)"; c.lineWidth = 1.3; c.beginPath(); c.arc(q[0], q[1], r * 2.1, 0, TAU); c.stroke(); }
        return q;
      });
      c.lineWidth = 2; [[-1.45, .55, .9], [.75, 2.2, .6], [2.45, 4.6, .16]].forEach(function (s) { c.strokeStyle = "rgba(62,220,150," + s[2] + ")"; c.beginPath(); c.arc(w / 2, h / 2, R * 1.17, s[0], s[1]); c.stroke(); });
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
    function paint() { var h = Math.floor(done / 60), m = done % 60; num.textContent = h + " h" + (m ? " " + m : "") + " / 15 h"; bar.style.width = done / goal * 100 + "%"; var lit = done >= goal; scene.classList.toggle("is-lit", lit); add.textContent = lit ? cfg.sea.relight : cfg.sea.add; st.textContent = lit ? cfg.sea.lit : cfg.sea.togo.replace("{t}", goal - done + " min"); }
    add.addEventListener("click", function () { done = done >= goal ? 850 : done + 25; paint(); });
    var cv = $("#beam");
    live(cv, function (t) {
      if (!scene.classList.contains("is-lit")) return;
      var c = fit(cv, 1), w = cv.clientWidth, h = cv.clientHeight, port = matchMedia("(max-aspect-ratio: 4/5)").matches, L = port ? cfg.lamp.port : cfg.lamp.land, ia = port ? 810 / 1440 : 1920 / 1080, s = Math.max(w / ia, h), iw = s * ia, x = (w - iw) / 2 + L[0] * iw, y = (h - s) / 2 + L[1] * s;
      c.clearRect(0, 0, w, h); c.globalCompositeOperation = "lighter";
      var a = still ? .5 : t * .42;
      for (var k = 0; k < 2; k++) {
        var th = a + k * Math.PI, dx = Math.cos(th), toward = Math.sin(th), len = Math.abs(dx) * w * .85 + 60, dir = dx < 0 ? -1 : 1, wide = (26 + 80 * Math.abs(dx)) * (1 + Math.max(0, toward) * 1.4), al = .5 * (toward < 0 ? 1 + toward * .55 : 1);
        for (var j = 0; j < 9; j++) { var ww = wide * (1 - j * .1), g = c.createLinearGradient(x, 0, x + dir * len, 0); g.addColorStop(0, "rgba(255,205,120," + al * .16 + ")"); g.addColorStop(1, "rgba(255,190,100,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x + dir * len, y - ww + toward * 14); c.lineTo(x + dir * len, y + ww + toward * 14); c.lineTo(x, y + 3); c.fill(); }
        if (toward > .6) { var f = (toward - .6) / .4, r = 40 + 150 * f, gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, "rgba(255,225,160," + .5 * f + ")"); gg.addColorStop(1, "rgba(255,190,100,0)"); c.fillStyle = gg; c.fillRect(x - r, y - r, r * 2, r * 2); }
      }
      c.globalCompositeOperation = "source-over";
    });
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
      var c = fit(cv, 1.5), w = cv.clientWidth, h = cv.clientHeight, r = vol(0), wv = vol(1), fi = vol(2), no = vol(3), i, k; c.clearRect(0, 0, w, h);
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
