// The opening film, rendered in Blender and scrubbed by scroll. 120 steps long:
// every step while the tiles sink, every second one elsewhere. The shader blends between them.
// A small shader keeps the water moving while the page stands still.
(function () {
  var sec = document.getElementById("film"), cv = document.getElementById("filmCanvas");
  if (!sec || document.documentElement.classList.contains("still")) return;
  var cfg = JSON.parse(document.getElementById("cfg").textContent);
  var N = 120, port = matchMedia("(max-aspect-ratio: 4/5)"), dir, W, H;
  var gl = cv.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) { cv.remove(); }
  var saver = navigator.connection && navigator.connection.saveData;

  var caps = [].map.call(sec.querySelectorAll("[data-cap]"), function (el) {
    var r = el.getAttribute("data-cap").split(","); return { el: el, a: +r[0], b: +r[1], v: -1 };
  });
  var cue = sec.querySelector(".cue");
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var ease = function (x) { x = clamp(x); return x * x * (3 - 2 * x); };

  // ---- frames: compressed blobs stay in memory, only a few are decoded
  var up = [-1, -1], wake = function () {}, blobs, bitmaps, pending, gen = 0, meta = null, maskTex = null;
  function url(i) { return cfg.base + "film/" + dir + "/" + ("00" + i).slice(-3) + ".webp"; }
  function exists(i) { return i % 2 === 0 || i === N - 1 || (i > 16 && i < 56); }
  function start() {
    gen++; var g = gen;
    dir = port.matches ? "port" : "land"; W = port.matches ? 720 : 1536; H = port.matches ? 1280 : 864;
    if (bitmaps) Object.keys(bitmaps).forEach(function (k) { bitmaps[k].close && bitmaps[k].close(); });
    blobs = new Array(N); bitmaps = {}; pending = {}; meta = null; up = [-1, -1]; maskReady = 0;
    var order = [], seen = {}, steps = saver ? [16, 8, 4] : [16, 8, 4, 2, 1];
    steps.forEach(function (st) { for (var i = 0; i < N; i += st) if (!seen[i] && exists(i)) { seen[i] = 1; order.push(i); } if (!seen[N - 1]) { seen[N - 1] = 1; order.push(N - 1); } });
    // Every 4th frame first (enough for the whole shot); the rest once the visitor scrolls.
    var at = 0, idle = [], coarse = 31;
    wake = function () { coarse = 1e9; idle.splice(0).forEach(function (f) { f(); }); };
    if (scrollY > 40) coarse = 1e9;
    function next() {
      if (g !== gen || at >= order.length) return;
      if (at >= coarse) { idle.push(next); return; }
      var i = order[at++];
      fetch(url(i)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { if (g === gen) { blobs[i] = b; dirty = 1; } }).catch(function () {}).then(next);
    }
    for (var k = 0; k < 6; k++) next();
    fetch(cfg.base + "film/film.json").then(function (r) { return r.json(); }).then(function (j) { if (g === gen) meta = j[dir]; }).catch(function () {});
    var im = new Image(); im.onload = function () {
      if (g !== gen || !gl) return;
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); maskReady = 1;
    }; im.src = cfg.base + "film/" + dir + "/mask.webp";
  }
  function below(i) { for (; i >= 0; i--) if (blobs[i]) return i; return -1; }
  function above(i) { for (; i < N; i++) if (blobs[i]) return i; return -1; }
  function near(i) { var a = below(Math.floor(i)), b = above(Math.ceil(i)); return a < 0 ? b : b < 0 ? a : i - a < b - i ? a : b; }
  function want(i) {
    if (i < 0 || bitmaps[i] || pending[i] || !blobs[i]) return;
    pending[i] = 1; var g = gen;
    createImageBitmap(blobs[i]).then(function (b) { if (g !== gen) { b.close(); return; } delete pending[i]; bitmaps[i] = b; dirty = 1; }).catch(function () { delete pending[i]; });
  }
  function trim(c) { Object.keys(bitmaps).forEach(function (k) { if (Math.abs(k - c) > 9) { bitmaps[k].close(); delete bitmaps[k]; } }); }

  // ---- shader
  var maskReady = 0, dirty = 1, U = {}, tex = [];
  if (gl) {
    var vs = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
    var fs = "precision highp float;varying vec2 v;uniform sampler2D A,B,M;uniform float mixv,t,hz,has;uniform vec2 sc,of,ma,mb,mouse,cell;" +
      "float obj(vec2 u,vec2 c){vec2 q=clamp(u,.02,.98);return texture2D(M,(c+q)*cell).r;}" +
      "void main(){vec2 u=v*sc+of;" +
      "float o=has*max(obj(u,ma),obj(u,mb));float d=clamp((u.y-hz)/(1.-hz),0.,1.);float w=smoothstep(0.,.05,d)*(1.-smoothstep(.12,.6,o));" +
      "float z=1./(d*3.+.16);" +
      "vec2 f=vec2(sin(u.y*150.*z*.55+t*1.7+sin(u.x*19.+t*.6)*1.6)+.6*sin(u.x*42.-t*1.15+u.y*70.),cos(u.x*31.+t*1.25+u.y*60.)*.6);" +
      "u+=f*w*(.0011+.0042*d);u+=mouse*mix(.0035,.0075,max(o,d));" +
      "vec3 a=texture2D(A,u).rgb,b=texture2D(B,u).rgb;vec3 c=mix(a,b,mixv);" +
      "float l=dot(c,vec3(.3,.6,.1));c*=1.+w*.30*smoothstep(.25,.9,l)*sin(t*2.3+u.x*90.+u.y*140.);" +
      "float n=fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.022;" +
      "gl_FragColor=vec4(c,1.);}";
    var sh = function (ty, s) { var o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    ["A", "B", "M", "mixv", "t", "hz", "has", "sc", "of", "ma", "mb", "mouse", "cell"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    for (var i = 0; i < 3; i++) { tex[i] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); }
    maskTex = tex[2]; gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.M, 2);
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); gl = null; cv.style.display = "none"; });
  }
  function put(slot, i) { if (up[slot] === i) return true; if (!bitmaps[i]) return false; gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, tex[slot]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bitmaps[i]); up[slot] = i; return true; }

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, port.matches ? 2 : 1.5), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = 1; }
  }
  var cur = 0, pos = 0, mx = 0, my = 0, tx = 0, ty = 0, vis = true, raf = 0, last = 0;
  function target() { var r = sec.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); }
  function captions(p) {
    caps.forEach(function (c) {
      var v = Math.min(c.a < 0 ? 1 : ease((p - c.a) / .035), c.b > 1 ? 1 : 1 - ease((p - c.b) / .035));
      if (Math.abs(v - c.v) < .002) return; c.v = v;
      c.el.style.opacity = v; c.el.style.visibility = v < .01 ? "hidden" : "visible";
      c.el.style.transform = "translate3d(0," + ((p < (c.a + c.b) / 2 ? 1 : -1) * (1 - v) * 38).toFixed(1) + "px,0)";
    });
    cue.style.opacity = 1 - ease(p / .05);
  }
  function draw(now) {
    raf = vis ? requestAnimationFrame(draw) : 0;
    var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    var tg = target(); cur += (tg - cur) * (1 - Math.exp(-dt * 9)); if (Math.abs(tg - cur) < .00005) cur = tg;
    captions(cur);
    if (!gl) return;
    size(); mx += (tx - mx) * .06; my += (ty - my) * .06;
    // Come to rest on a real frame: half-way between two frames everything would show double.
    var stop = near(tg * (N - 1)); if (stop < 0) return;
    pos += (stop - pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(stop - pos) < .02) pos = stop;
    var f = pos, a = below(Math.floor(f)), b = above(Math.floor(f) + 1); if (a < 0) a = b; if (b < 0) b = a;
    var way = stop >= pos ? 1 : -1; want(a); want(b); for (var k = 1; k < 5; k++) want(near(Math.max(0, Math.min(N - 1, Math.floor(f) + k * way))));
    trim(Math.floor(f));
    var ok;
    if (up[1] === a && up[0] === b) ok = 2; else if (up[0] === a && put(1, b)) ok = 1; else if (up[1] === a && put(0, b)) ok = 2; else if (up[1] === b && put(0, a)) ok = 1; else if (up[0] === b && put(1, a)) ok = 2; else if (bitmaps[a] && bitmaps[b]) { put(0, a); put(1, b); ok = 1; }
    var A = up[0], B = up[1]; if (A < 0) return; if (B < 0) B = A;
    var mixv = !ok ? 0 : a === b ? (ok === 1 ? 0 : 1) : ease((f - a) / (b - a)); if (ok === 2 && a !== b) mixv = 1 - mixv; if (up[1] < 0) mixv = 0;
    var ca = cv.width / cv.height, ia = W / H, sx = 1, sy = 1; if (ca > ia) sy = ia / ca; else sx = ca / ia;
    sx *= .985; sy *= .985;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.sc, sx, sy); gl.uniform2f(U.of, (1 - sx) * (port.matches ? .5 : .62), (1 - sy) * .5);
    gl.uniform1f(U.mixv, mixv); gl.uniform1f(U.t, now / 1000 % 1000); gl.uniform1f(U.hz, meta ? meta[Math.round(f)] : .5); gl.uniform1f(U.has, maskReady);
    gl.uniform2f(U.mouse, -mx, -my); gl.uniform2f(U.cell, 1 / 12, 1 / 10); gl.uniform2f(U.ma, A % 12, Math.floor(A / 12)); gl.uniform2f(U.mb, B % 12, Math.floor(B / 12));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener("scroll", function () { wake(); }, { passive: true, once: true });
  start(); port.addEventListener("change", start);
  cur = target(); pos = cur * (N - 1);
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) { last = 0; raf = requestAnimationFrame(draw); } }).observe(sec);
})();
