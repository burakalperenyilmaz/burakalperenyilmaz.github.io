// Sway's symbols drawn in star dust over the night sea. Every grain has a place
// in every shape; the button sends it from one shape to the next.
(function () {
  var sec = document.getElementById("po"), cv = document.getElementById("dust"), btn = document.getElementById("turn");
  if (!sec) return;
  var still = document.documentElement.classList.contains("still");
  var gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return;
  sec.hidden = false;

  var TAU = Math.PI * 2, small = Math.min(innerWidth, innerHeight) < 700, N = small ? 34000 : 72000, NW = small ? 15000 : 34000;
  var seed = 7, rnd = function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  var texts = [].slice.call(sec.querySelectorAll(".dtext>div")), ring = btn.querySelector(".fg");
  // glow behind each shape, and the colour of the button
  var GLOW = [[.95, .30, .24], [.16, .80, .52], [.46, .58, 1], [.66, .60, 1], [1, .66, .28]], CSS = ["#ff7a66", "#34d399", "#8fb0ff", "#b9b0ff", "#ffb45c"];

  // ---- shapes: each fills N grains with place, colour, size and what moves it (0 rests, 1 sways, 2 is the lighthouse beam)
  function shape(fn) {
    var p = new Float32Array(N * 4), c = new Uint8Array(N * 4), i = 0;
    var put = function (x, y, z, r, g, b, s, k) {
      if (i >= N) return; p[i * 4] = x; p[i * 4 + 1] = y; p[i * 4 + 2] = z; p[i * 4 + 3] = k || 0;
      c[i * 4] = Math.min(255, r * 255); c[i * 4 + 1] = Math.min(255, g * 255); c[i * 4 + 2] = Math.min(255, b * 255); c[i * 4 + 3] = Math.min(255, (s || 1) * 80); i++;
    };
    fn(put); // called with the share of grains each part wants
    while (i < N) { // the rest hangs in the air around the shape
      var a = rnd() * TAU, r = 1.3 + 2.6 * Math.pow(rnd(), 1.4), y = .1 + 3.4 * rnd(); put(Math.cos(a) * r, y, Math.sin(a) * r, .5, .66, .72, .5, 1);
    }
    // shuffle, so that neighbours do not travel together
    for (var n = N - 1; n > 0; n--) { var m = Math.floor(rnd() * (n + 1)), t, q; for (q = 0; q < 4; q++) { t = p[n * 4 + q]; p[n * 4 + q] = p[m * 4 + q]; p[m * 4 + q] = t; t = c[n * 4 + q]; c[n * 4 + q] = c[m * 4 + q]; c[m * 4 + q] = t; } }
    return [p, c];
  }
  var part = function (f, fn) { for (var i = 0, n = Math.floor(N * f); i < n; i++) fn(i / n, i); };
  var mixc = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  // a point on the edge of a rounded rectangle, u 0..1
  function edge(w, h, r, u) {
    var a = 2 * (w - 2 * r), b = 2 * (h - 2 * r), q = TAU * r, d = u * (a + b + q), s, k = Math.PI / 2 * r;
    var side = [[w - 2 * r, function (t) { return [-w / 2 + r + t, h / 2]; }], [k, function (t) { return [w / 2 - r + Math.sin(t / r) * r, h / 2 - r + Math.cos(t / r) * r]; }],
      [h - 2 * r, function (t) { return [w / 2, h / 2 - r - t]; }], [k, function (t) { return [w / 2 - r + Math.cos(t / r) * r, -h / 2 + r - Math.sin(t / r) * r]; }],
      [w - 2 * r, function (t) { return [w / 2 - r - t, -h / 2]; }], [k, function (t) { return [-w / 2 + r - Math.sin(t / r) * r, -h / 2 + r - Math.cos(t / r) * r]; }],
      [h - 2 * r, function (t) { return [-w / 2, -h / 2 + r + t]; }], [k, function (t) { return [-w / 2 + r - Math.cos(t / r) * r, h / 2 - r + Math.sin(t / r) * r]; }]];
    for (s = 0; s < 8; s++) { if (d <= side[s][0] || s === 7) return side[s][1](d); d -= side[s][0]; }
  }

  var clamp01 = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var CY = 1.86; // height of the shapes over the water
  function phone(put) {
    var W = 1.34, H = 2.76, D = .16;
    part(.17, function () { var e = edge(W, H, .25, rnd()), z = (rnd() - .5) * D; put(e[0], CY + e[1], z, .72, .86, .86, .8); });
    part(.05, function () { var e = edge(W - .1, H - .1, .2, rnd()); put(e[0], CY + e[1], D / 2, .5, .7, .72, .6); });
    part(.05, function () { put((rnd() - .5) * (W - .12), CY + (rnd() - .5) * (H - .14), D / 2, .16, .26, .3, .6); });
    // app icons, all with a badge
    var col = [[1, .30, .28], [1, .62, .2], [.98, .3, .56], [.3, .62, 1], [1, .42, .24], [.7, .42, 1]];
    for (var a = 0; a < 5; a++) for (var b = 0; b < 3; b++) (function (x, y, c) {
      part(.0135, function (u, i) { var e = i % 3 ? [(rnd() - .5) * .26, (rnd() - .5) * .26] : edge(.28, .28, .07, rnd()), k = i % 3 ? .5 : 1; put(x + e[0], y + e[1], D / 2 + .01, c[0] * k, c[1] * k, c[2] * k, .8); });
      part(.0028, function () { var r = Math.sqrt(rnd()) * .06, t = rnd() * TAU; put(x + .14 + r * Math.cos(t), y + .14 + r * Math.sin(t), D / 2 + .05, 1, .24, .2, 1.1); });
    })((b - 1) * .39, CY + .92 - a * .44, col[(a * 3 + b * 2) % 6]);
    // the calls: bubbles flying out on every side
    for (var n = 0; n < 13; n++) (function (n) {
      var t = n * 2.39996, r = 1.25 + .85 * ((n * .618) % 1), x = Math.cos(t) * r * 1.18, y = CY + Math.sin(t) * r * .82 + .1, z = Math.sin(n * 1.7) * .8 + .2, w = .62 + .22 * ((n * .37) % 1), h = .25, c = col[n % 6];
      if (y < .35) y = .35 + (n % 3) * .12;
      part(.0115, function () { var e = edge(w, h, .11, rnd()); put(x + e[0], y + e[1], z, c[0], c[1], c[2], .9, 1); });
      part(.004, function () { var q = rnd() * .7; put(x - w / 2 + .2 + q * (w - .3), y + (rnd() > .5 ? .045 : -.05), z, .95, .86, .84, .8, 1); });
      part(.002, function () { var q = Math.sqrt(rnd()) * .05, v = rnd() * TAU; put(x - w / 2 + .1 + q * Math.cos(v), y + q * Math.sin(v), z, 1, .9, .86, 1, 1); });
    })(n);
  }
  function sleeper(put) { // the mascot: a soft dome with closed eyes, cheeks and a sprout
    var K = 1.3, Y = CY - 1.12, HT = 1.32, foot = [.02, .34, .22], mid = [.12, .74, .46], top = [.66, 1, .84], ink = [.96, 1, .98], z0 = .66;
    var reach = function (y) { return y >= 0 ? Math.pow(Math.cos(Math.asin(Math.pow(Math.min(1, y / HT), 1 / .95))), .62) : Math.pow(1 - y * y / .1296, .4); };
    var front = function (x, y) { var r = reach(y); return .92 * Math.sqrt(Math.max(0, r * r - x * x / 1.2544)); };
    var on = function (x, y, z, c, s, m) { put(x * K, Y + y * K, z * K, c[0], c[1], c[2], s, m); };
    part(.60, function () { // the skin, lit from above and bright at the rim
      var y, t = rnd() * TAU, r; do { y = -.3 + (HT + .3) * rnd(); } while (rnd() > .55 + .45 * y / HT); r = reach(y);
      var c = y < .55 ? mixc(foot, mid, clamp01((y + .1) / .65)) : mixc(mid, top, clamp01((y - .55) / .77)), k = .62 + .5 * rnd() * (.4 + .6 * Math.abs(Math.cos(t))); on(1.12 * r * Math.cos(t), y, .92 * r * Math.sin(t), [c[0] * k, c[1] * k, c[2] * k], .85);
    });
    part(.05, function () { var x = (rnd() - .5) * 1.1, y = HT * (.985 - Math.abs(x) * .06 * rnd()); on(x, y, (rnd() - .5) * .8, top, .8); }); // crown
    var arc = function (cx, cy, w, h, n) { part(n, function () { var a = (200 + 140 * rnd()) * Math.PI / 180, v = rnd() * TAU, q = .036 * Math.sqrt(rnd()), x = cx + w * Math.cos(a) + q * Math.cos(v), y = cy + h * Math.sin(a) + q * Math.sin(v); on(x, y, front(x, y) + .05, ink, 1.35); }); };
    arc(-.4, z0 + .06, .165, .13, .055); arc(.4, z0 + .06, .165, .13, .055); arc(0, z0 - .14, .075, .075, .024);
    [-1, 1].forEach(function (s) { part(.016, function () { var r = Math.sqrt(rnd()), t = rnd() * TAU, x = s * .67 + .1 * r * Math.cos(t), y = z0 - .125 + .062 * r * Math.sin(t); on(x, y, front(x, y) + .04, [1, .26, .22], .9); }); });
    part(.012, function () { var u = rnd(); on(.02 * Math.sin(3 * u) + (rnd() - .5) * .04, HT + .16 * u, (rnd() - .5) * .04, [.2, .8, .5], .9, 1); });
    [-1, 1].forEach(function (s) { part(.05, function () { // two leaves
      var u = rnd(), w = .125 * Math.pow(Math.sin(Math.PI * Math.pow(u, .85)), .8), v = rnd() * 2 - 1, x = .38 * u, y = .05 * Math.sin(Math.PI * u) + w * v, a = .46; on(s * (x * Math.cos(a) - y * Math.sin(a)) + .02, HT + .15 + x * Math.sin(a) + y * Math.cos(a), (rnd() - .5) * .05, Math.abs(v) < .1 ? [.3, .85, .58] : [.58, 1, .78], .9, 1); }); });
    [[1.25, 1.35, .17], [1.5, 1.62, .23], [1.8, 1.95, .3]].forEach(function (q) { part(.007, function (u, i) { var e = rnd() * 3, x = e < 1 ? e : e < 2 ? 2 - e : e - 2, y = e < 1 ? 1 : e < 2 ? e - 1 : 0; if (e >= 1 && e < 2) x = y; on(q[0] + q[2] * x * .8, q[1] + q[2] * y, .1, [.55, .95, .85], .8, 1); }); }); // z z z
  }
  function twin(put) { // the app's twin: strands wound both ways, two layers inside them, growth rings and what it has learned
    var n = 10, R = 1.42, cols = [[.93, 1, .97], [.72, .68, 1], [.24, .88, .6]], ca = Math.cos(.55), sa = Math.sin(.55);
    var at = function (k, u, size, turn) {
      var lat = Math.PI * (.03 + .94 * u), a = Math.floor(k / 2) / (n / 2) * TAU + (k % 2 ? -1 : 1) * 1.25 * Math.PI * (u - .5) * 2, r = Math.sin(lat) * (.86 + .1 * Math.cos(2 * lat)) * (1 + .02 * Math.sin(3 * a)) + .035 * Math.sin(u * 7.1 + k * 1.3);
      var x = r * Math.cos(a + turn) * size * R, z = r * Math.sin(a + turn) * size * R, y = -Math.cos(lat) * size * R * .98 * (size < 1 ? -1 : 1); return [x, y * ca - z * sa, y * sa + z * ca];
    };
    var dot = function (q, j, c, k, w, m) { put(q[0] + (rnd() - .5) * j, CY + q[1] + (rnd() - .5) * j, q[2] + (rnd() - .5) * j, c[0] * k, c[1] * k, c[2] * k, w, m); };
    [[.46, 1, 0], [.17, .56, .7], [.07, .3, 1.9]].forEach(function (l) {
      part(l[0], function (u, i) { var k = i % n, v = rnd(), stray = rnd() > .86 ? .22 : .016, c = k === 2 || k === 5 ? [.62, 1, .84] : k % 3 ? mixc([.12, .72, .48], [.10, .70, .66], (k % 5) / 4) : [.24, .84, .58]; dot(at(k, v, l[1], l[2]), stray, c, 1, .72); });
    });
    part(.03, function () { var r = .3 * Math.pow(rnd(), 1.4), t = rnd() * TAU, q = rnd() * 2 - 1, h = Math.sqrt(1 - q * q); put(r * h * Math.cos(t), CY + r * q, r * h * Math.sin(t), .4, .95, .7, .8); });
    [[2, .3], [5, .62], [7, .45], [1, .72], [8, .2]].forEach(function (g, i) { var q = at(g[0], g[1], 1, 0), c = cols[i % 3]; part(.012, function () { var r = .1 * Math.pow(rnd(), 1.6), t = rnd() * TAU, v = rnd() * 2 - 1, h = Math.sqrt(1 - v * v); put(q[0] + r * h * Math.cos(t), CY + q[1] + r * v, q[2] + r * h * Math.sin(t), c[0], c[1], c[2], 1.3); }); });
    [0, 1, 2].forEach(function (i) { var lean = .35 + i * .62, f = i * 1.3, fc = Math.cos(f), fs = Math.sin(f); part(.022, function () { var t = rnd() * TAU * (i === 2 ? .64 : 1), x = Math.cos(t) * 1.6, y = Math.sin(t) * 1.6 * Math.sin(lean), z = Math.sin(t) * 1.6 * Math.cos(lean); put(x * fc + z * fs, CY + y, z * fc - x * fs, .2, .76, .54, .6); }); });
  }
  function moon(put) {
    var R = 1.3, a = -.42, ca = Math.cos(a), sa = Math.sin(a), n = 0, want = Math.floor(N * .74), craters = [];
    for (var i = 0; i < 16; i++) craters.push([rnd() * 2 - 1, rnd() * 2 - 1, .07 + .15 * rnd()]);
    while (n < want) { // a ball with a second ball bitten out of it
      var y = rnd() * 2 - 1, t = rnd() * TAU, q = Math.sqrt(1 - y * y), x = q * Math.cos(t), z = q * Math.sin(t), dx = x - .52, dy = y - .16, inner = dx * dx + dy * dy;
      if (inner < .74) { continue; }
      var k = .5 + .5 * Math.max(0, -x * .8 + y * .25 + Math.abs(z) * .5), rim = Math.exp(-(inner - .74) * 9) * .5;
      for (i = 0; i < 16; i++) { var d = Math.hypot(x - craters[i][0], y - craters[i][1]) / craters[i][2]; if (d < 1) k *= d > .8 ? 1.3 : .62; }
      k *= .8 + .4 * rnd(); put(R * (x * ca - y * sa) + .25, CY + R * (x * sa + y * ca), R * z * .62, .74 * k + rim * .5, .70 * k + rim * .5, 1 * k + rim * .5, .85); n++;
    }
    part(.1, function () { var y = rnd() * 2 - 1, t = rnd() * TAU, q = Math.sqrt(1 - y * y), r = R * (1.02 + .22 * Math.pow(rnd(), 3)); put(r * q * Math.cos(t) + .1, CY + r * y, r * q * Math.sin(t) * .5, .42, .38, .74, .5, 1); });
    for (i = 0; i < 5; i++) (function (x, y, s) { part(.008, function (u, j) { var k = Math.pow(rnd(), 1.5) * s * (rnd() > .5 ? 1 : -1), l = (rnd() - .5) * .05 * (1 - Math.abs(k) / s); put(x + (j % 2 ? k : l), y + (j % 2 ? l : k), .1, 1, .94, .82, .9, 1); }); })([.72, 1.5, 1.1, 1.75, .45][i], CY + [.42, .95, -.35, .1, -.02][i], [.24, .17, .15, .12, .12][i]);
  }
  function lighthouse(put) {
    var base = .42, top = 2.62, rad = function (h) { return .40 - .17 * h; }, dark = function (t) { return .42 + .58 * Math.max(0, Math.cos(t - 2.2)); };
    part(.40, function () { var h = rnd(), t = rnd() * TAU, r = rad(h), b = Math.floor(h * 5), c = b % 2 ? [.90, .94, .88] : [.10, .62, .40], k = dark(t) * (.86 + .28 * rnd()); put(r * Math.cos(t), base + h * (top - base), r * Math.sin(t), c[0] * k, c[1] * k, c[2] * k, .82); });
    part(.03, function (u, i) { var w = [[.12, .3], [.5, .27], [.82, .24]][i % 3]; put((rnd() - .5) * .09, base + (w[0] + rnd() * .07) * (top - base), rad(w[0]) + .015, 1, .76, .36, 1.1); });
    part(.05, function () { var t = rnd() * TAU, r = .33 + .02 * rnd(); put(r * Math.cos(t), top + (rnd() > .5 ? .02 : .17) + rnd() * .02, r * Math.sin(t), .72, .82, .76, .8); });
    part(.03, function (u, i) { var t = (i % 14) / 14 * TAU; put(.34 * Math.cos(t), top + rnd() * .17, .34 * Math.sin(t), .6, .7, .66, .6); });
    part(.09, function () { var r = .15 * Math.pow(rnd(), .7), t = rnd() * TAU, q = rnd() * 2 - 1, s = Math.sqrt(1 - q * q); put(r * s * Math.cos(t), top + .27 + r * q * 1.3, r * s * Math.sin(t), 1, .84, .5, 1.5); });
    part(.03, function (u, i) { var t = (i % 8) / 8 * TAU; put(.2 * Math.cos(t), top + .06 + rnd() * .44, .2 * Math.sin(t), .3, .5, .42, .7); });
    part(.05, function () { var h = rnd(), t = rnd() * TAU, r = .27 * (1 - h); put(r * Math.cos(t), top + .5 + h * .3, r * Math.sin(t), .12, .66, .42, .8); });
    part(.13, function () { // rocks: rough ground, brighter on its upper faces
      var t = rnd() * TAU, r = Math.pow(rnd(), .6), n = Math.sin(t * 3 + 1) * .5 + Math.sin(t * 7 + r * 9) * .3 + Math.sin(t * 13 - r * 14) * .2, h = Math.max(0, (1 - Math.pow(r, 1.5)) * .5 + n * .13 * (1 - r * .6)), k = (.45 + .4 * n + .5 * rnd()) * (.7 + h);
      put(r * (1.12 + n * .12) * Math.cos(t), h * (.75 + .25 * rnd()), r * (.85 + n * .1) * Math.sin(t), .30 * k, .42 * k, .42 * k, .8);
    });
    part(.15, function (u, i) { var s = i % 2 ? 1 : -1, l = .25 + 5.2 * Math.pow(rnd(), .8), a = (rnd() + rnd() - 1) * .085, b = (rnd() + rnd() - 1) * .07, f = .85 / (1 + l * .5); put(s * l, l * b, l * a, 1 * f, .78 * f, .42 * f, .8, 2); });
  }
  var shapes = [phone, sleeper, twin, moon, lighthouse].map(shape);
  var LAMP = 2.89;

  // ---- programs
  function prog(v, f) {
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s[1]); gl.compileShader(o); gl.attachShader(p, o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); });
    for (var i = 0; i < 5; i++) gl.bindAttribLocation(p, i, ["aP", "aC", "bP", "bC", "aR"][i]);
    gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); } return { p: p, u: u };
  }
  var WAVE = "uniform float T;uniform vec4 rip[5];\nfloat wave(vec2 p){float h=.030*sin(p.x*1.7+T*.9+p.y*.6)+.022*sin(p.y*2.9-T*1.2+p.x*.8)+.012*sin(p.x*5.1+p.y*4.3+T*1.7);for(int i=0;i<5;i++){float a=T-rip[i].z;if(a>0.&&a<5.){float d=length(p-rip[i].xy);h+=rip[i].w*sin(d*9.-a*8.)*exp(-pow(d-a*.95,2.)*3.2)*exp(-a*.85);}}return h;}\n";
  var VIEW = "uniform mat4 VP;uniform vec3 eye;uniform float px;\n";
  var DOT = "in vec4 vC;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=exp(-r*3.6)-.027;o=vec4(vC.rgb*vC.a*a,1.);}";
  var sky = prog("out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0,1);}",
    "in vec2 q;out vec4 o;uniform vec3 glow;uniform vec2 at;uniform float hz,asp,pw;float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float y=q.y-hz;vec3 c=y>0.?mix(vec3(.020,.082,.094),vec3(.006,.022,.034),smoothstep(0.,.6,y)):mix(vec3(.020,.082,.094),vec3(.004,.020,.027),smoothstep(.01,-.32,y));vec2 d=vec2((q.x-at.x)*asp,q.y-at.y);float r=length(d);float g=exp(-r*r*7.)*.20+exp(-r*3.2)*.10,gs=g;if(y<0.){vec2 m=vec2((q.x-at.x)*asp,q.y-(2.*hz-at.y));g=exp(-dot(m*vec2(1.5,.8),m*vec2(1.5,.8))*6.)*.15;g=mix(gs,g,smoothstep(0.,-.05,y));}c+=glow*g*pw;c+=glow*.05*exp(-abs(y)*26.);c+=(h1(gl_FragCoord.xy)-.5)/200.;o=vec4(c,1);}");
  var grains = prog(VIEW + WAVE + "in vec4 aP,aC,bP,bC,aR;uniform float m,yaw,mirror,lampA,lampB,sizeK;uniform vec2 sw;out vec4 vC;\n" +
    "vec3 pose(vec4 p,float lamp){vec3 q=p.xyz;if(p.w>1.5){float a=T*.42;q=vec3(q.x*cos(a)-q.z*sin(a),q.y," + "q.x*sin(a)+q.z*cos(a));q.y+=" + LAMP.toFixed(2) + ";}else{if(p.w>.5)q+=vec3(sin(T*.8+aR.x*6.3+q.y*2.),cos(T*.7+q.x*2.3),sin(T*.6+aR.y*6.3))*.05;}return q;}\n" +
    "void main(){float d=aR.x*.42,t=clamp((m-d)/.58,0.,1.),e=t*t*(3.-2.*t),fly=sin(3.14159*t);\n" +
    "vec3 a=pose(aP,0.),b=pose(bP,0.);vec3 p=mix(a,b,e);\n" +
    // on the way a grain falls to the water, drifts round and rises again
    "float an=fly*(1.1+1.9*aR.y)*(aR.z>.5?1.:-1.);float c=cos(an),s=sin(an);p.xz=mat2(c,s,-s,c)*p.xz*(1.+fly*(.35+aR.w*.9));p.y=mix(p.y,.05+aR.w*aR.w*1.5,fly*.86);\n" +
    "p+=fly*.22*vec3(sin(p.y*3.+T+aR.x*9.),sin(p.x*3.1+T*1.1),cos(p.z*2.7+T*.9+aR.y*9.));\n" +
    "p+=.006*vec3(sin(T*1.3+aR.x*40.),cos(T*1.1+aR.y*40.),sin(T*1.7+aR.z*40.));\n" +
    "float beam=max(aP.w>1.5?1.-e:0.,bP.w>1.5?e:0.);float cy=cos(yaw*(1.-beam)),sy=sin(yaw*(1.-beam));p.xz=mat2(cy,sy,-sy,cy)*p.xz;\n" +
    "float k=1.;p.y=max(p.y,.012+wave(p.xz));if(mirror<0.){float w=wave(p.xz*vec2(1.,1.6)+vec2(0.,p.y));k=.30*exp(-p.y*.32);p.y=-p.y;p.x+=w*(1.2+abs(p.y)*1.3);p.y+=w*.9;}\n" +
    "vec4 col=mix(aC,bC,e);gl_Position=VP*vec4(p,1);float dist=length(eye-p);float tw=.78+.22*sin(T*(1.2+aR.z*2.4)+aR.w*40.);\n" +
    "float z=col.a*255./80.;gl_PointSize=clamp(px*sizeK*z*(mirror<0.?1.55:1.)*(1.+fly*.25)/dist,1.2,26.);vC=vec4(col.rgb,k*tw*(1.+fly*.5));}", DOT);
  var water = prog(VIEW + WAVE + "in vec4 aR;uniform vec3 glow;uniform float pw;out vec4 vC;void main(){float z=mix(5.2,-17.,pow(aR.x,1.5)),x=(aR.y*2.-1.)*(2.6+abs(z-6.)*.95);vec2 p=vec2(x,z);float h=wave(p);gl_Position=VP*vec4(x,h,z,1);float dist=length(eye-vec3(x,h,z));float s=wave(p+vec2(.03,.05))-h;float gl=exp(-x*x/(.5+.05*dist*dist))*.9;float tw=pow(.5+.5*sin(T*(.8+aR.z*2.)+aR.w*60.),3.);vec3 c=mix(vec3(.10,.30,.32),glow*.8+.12,clamp(gl,0.,1.));float r=0.;for(int i=0;i<5;i++){float a=T-rip[i].z;if(a>0.&&a<5.){float d=length(p-rip[i].xy);r+=rip[i].w*8.*exp(-pow(d-a*.95,2.)*9.)*exp(-a*.8);}}vC=vec4(c,(.30+gl*1.25*pw+r)*(.40+tw)*clamp(1.+s*34.,.15,2.4)*smoothstep(24.,9.,dist));gl_PointSize=clamp(px*.0165*(.7+aR.w)/dist,1.3,10.);}", DOT);
  var stars = prog(VIEW + "uniform float T;in vec4 aR;out vec4 vC;void main(){float a=(aR.x-.5)*2.6,y=.02+pow(aR.y,1.3)*.9;vec3 p=eye+vec3(sin(a),y,-cos(a))*40.;gl_Position=VP*vec4(p,1);float k=pow(aR.z,5.);vC=vec4(mix(vec3(.6,.8,.9),vec3(1.,.9,.8),aR.w),(.16+.8*k)*(.7+.3*sin(T*(.5+aR.w*2.)+aR.x*90.))*smoothstep(.02,.14,y));gl_PointSize=max(1.3,px*.0016*(.6+1.6*k));}", DOT);

  // ---- buffers
  var buf = function (d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  var rand = new Float32Array(Math.max(N, NW) * 4); for (var i = 0; i < rand.length; i++) rand[i] = rnd();
  var bufs = shapes.map(function (s) { return [buf(s[0]), buf(s[1])]; }), rb = buf(rand), vao = gl.createVertexArray(), vaoR = gl.createVertexArray(); shapes = null;
  gl.bindVertexArray(vaoR); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0);
  function bind(a, b) {
    gl.bindVertexArray(vao);
    [[0, bufs[a][0], 0], [1, bufs[a][1], 1], [2, bufs[b][0], 0], [3, bufs[b][1], 1], [4, rb, 0]].forEach(function (x) { gl.bindBuffer(gl.ARRAY_BUFFER, x[1]); gl.enableVertexAttribArray(x[0]); if (x[2]) gl.vertexAttribPointer(x[0], 4, gl.UNSIGNED_BYTE, true, 0, 0); else gl.vertexAttribPointer(x[0], 4, gl.FLOAT, false, 0, 0); });
  }

  // ---- state
  var from = 0, to = 0, m = 1, t0 = 0, T = 0, last = 0, yaw = 0, vy = 0, pitch = 0, touched = false, wait = 0, rip = new Float32Array(20), rn = 0, DUR = 3.6, first = true, q = 1, slow = 0;
  for (i = 0; i < 5; i++) rip[i * 4 + 2] = -99;
  bind(0, 0);
  function go() {
    if (m < 1) return;
    from = to; to = (to + 1) % 5; bind(from, to); m = still ? 1 : 0; t0 = T; wait = 0;
    texts.forEach(function (e, j) { e.classList.toggle("on", j === to); }); btn.style.setProperty("--c", CSS[to]); btn.setAttribute("aria-disabled", !still);
    if (!still) splash(0, 0, .05); else draw();
  }
  function splash(x, z, a) { rip.set([x, z, T, a], rn * 4); rn = (rn + 1) % 5; }
  btn.style.setProperty("--c", CSS[0]);
  btn.addEventListener("click", function () { touched = true; go(); });

  // ---- camera
  var VP = new Float32Array(16), eye = [0, 0, 0], cam = {};
  function camera() {
    var w = cv.width, h = cv.height, asp = w / h, tall = asp < .8, f = 1 / Math.tan((tall ? 40 : 34) * Math.PI / 360), D = tall ? Math.max(10, 5.8 / asp) : 10.4, ey = 1.75 + pitch, ty = tall ? 1.2 : 1.24, sh = asp > 1.25 ? .17 : 0;
    eye[0] = 0; eye[1] = ey; eye[2] = D;
    var dy = ty - ey, l = Math.hypot(dy, D), c = D / l, s = dy / l; // looks along (0, s, -c)
    var n = .1, far = 80, A = (far + n) / (n - far), B = 2 * far * n / (n - far);
    // rows of the view: x, up (0,c,s), back (0,-s,c)
    var ex = -(c * ey + s * D), ez = -(-s * ey + c * D);
    VP.set([f / asp, 0, 0, 0, sh * s, f * c, A * -s, s, -sh * c, f * s, A * c, -c, -sh * ez, f * ex, A * ez + B, -ez]);
    cam = { sh: sh, f: f, asp: asp, c: c, s: s, D: D, ey: ey, hz: .5 + .5 * f * (-s / c), at: .5 + .5 * f * ((c * (CY - ey) - s * D) / (c * D + s * (CY - ey))) };
  }
  function onWater(px, py) { // screen to water
    var r = cv.getBoundingClientRect(), x = ((px - r.left) / r.width * 2 - 1 - cam.sh) * cam.asp / cam.f, y = (1 - (py - r.top) / r.height * 2) / cam.f, dy = y * cam.c + cam.s, dz = y * cam.s - cam.c;
    if (dy > -.02) return null; var t = -cam.ey / dy; return [x * t, cam.D + dz * t];
  }

  // ---- hands
  var down = null;
  cv.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: Date.now() }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", function (e) { if (!down) return; touched = true; vy = (e.clientX - down.x) * .007; yaw += vy; if (e.pointerType === "mouse") pitch = Math.max(-.7, Math.min(1.6, pitch + (e.clientY - down.y) * .006)); down.x = e.clientX; down.y = e.clientY; if (still) draw(); });
  cv.addEventListener("pointerup", function (e) {
    if (!down) return; var tap = Math.hypot(e.clientX - down.sx, e.clientY - down.sy) < 8 && Date.now() - down.t < 500; down = null;
    if (tap) { var p = onWater(e.clientX, e.clientY); if (p && Math.abs(p[1]) < 18) splash(p[0], p[1], .09); else go(); }
  });
  cv.addEventListener("pointercancel", function () { down = null; });

  // ---- drawing
  function use(p) { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.VP, false, VP); gl.uniform3fv(p.u.eye, eye); gl.uniform1f(p.u.px, cv.height * cam.f * .5); gl.uniform1f(p.u.T, T); if (p.u.rip) gl.uniform4fv(p.u.rip, rip); }
  function draw() {
    var d = Math.min(devicePixelRatio || 1, 2) * q, w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    camera(); gl.viewport(0, 0, w, h);
    var e = m * m * (3 - 2 * m), glow = GLOW[from].map(function (v, j) { return v + (GLOW[to][j] - v) * e; }), pw = 1 - .45 * Math.sin(Math.PI * m) * (m < 1 ? 1 : 0);
    gl.disable(gl.BLEND); gl.useProgram(sky.p); gl.bindVertexArray(vaoR); gl.uniform3fv(sky.u.glow, glow); gl.uniform2f(sky.u.at, .5 + cam.sh / 2, cam.at); gl.uniform1f(sky.u.hz, cam.hz); gl.uniform1f(sky.u.asp, cam.asp); gl.uniform1f(sky.u.pw, pw); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    use(stars); gl.drawArrays(gl.POINTS, 0, small ? 500 : 1100);
    gl.bindVertexArray(vao); use(grains); gl.uniform1f(grains.u.m, m); gl.uniform1f(grains.u.yaw, yaw); gl.uniform1f(grains.u.sizeK, small ? .021 : .0165);
    gl.uniform1f(grains.u.mirror, -1); gl.drawArrays(gl.POINTS, 0, small ? N : N * .6 | 0);
    gl.bindVertexArray(vaoR); use(water); gl.uniform3fv(water.u.glow, glow); gl.uniform1f(water.u.pw, pw); gl.drawArrays(gl.POINTS, 0, NW);
    gl.bindVertexArray(vao); use(grains); gl.uniform1f(grains.u.mirror, 1); gl.drawArrays(gl.POINTS, 0, N);
    btn.style.setProperty("--p", (m < 1 ? m * 100 : touched ? 0 : Math.min(100, wait / 6.5 * 100)).toFixed(1));
  }
  var on = false, id = 0;
  function tick(ms) {
    id = 0; if (!on) return; var now = ms / 1000, dt = Math.min(.05, last ? now - last : .016), real = last ? now - last : 0; last = now; T += dt;
    // slower than 40 frames a second for a while: fewer pixels
    if (real > .025 && real < .3) { if (++slow > 40 && q > .75) { q -= .15; slow = 0; } } else if (slow > 0) slow -= .5;
    if (m < 1) { m = Math.min(1, (T - t0) / DUR); if (m === 1) btn.removeAttribute("aria-disabled"); }
    else if (!touched && !down) { wait += dt; if (wait > 6.5) go(); }
    if (!down) { yaw += vy; vy *= .94; if (Math.abs(vy) < .0004) { if (touched && Math.abs(yaw) > Math.PI) yaw -= Math.round(yaw / TAU) * TAU; yaw += (Math.sin(T * .32) * .42 - yaw) * dt * .45; } }
    draw(); id = requestAnimationFrame(tick);
  }
  new IntersectionObserver(function (es) {
    on = es[es.length - 1].isIntersecting; last = 0; if (!on) return;
    if (still) { T = 8; btn.removeAttribute("aria-disabled"); draw(); } else if (!id) id = requestAnimationFrame(tick);
  }, { rootMargin: "60px" }).observe(sec);
  addEventListener("resize", function () { if (still && on) draw(); });
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); on = false; sec.hidden = true; });
})();
