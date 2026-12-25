// The captions of the opening film, and the switch that starts the live sea (sea.js).
// Without WebGL 2, or if the sea fails to load, the page falls back to still pictures.
(function () {
  var sec = document.getElementById("film"), root = document.documentElement;
  if (!sec || root.classList.contains("still")) return;
  var gl = null; try { gl = document.createElement("canvas").getContext("webgl2"); } catch (e) {}
  if (gl) { var lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }

  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var ease = function (x) { x = clamp(x); return x * x * (3 - 2 * x); };
  var caps = [].map.call(sec.querySelectorAll("[data-cap]"), function (el) {
    var r = el.getAttribute("data-cap").split(","); return { el: el, a: +r[0], b: +r[1], v: -1 };
  });
  var cue = sec.querySelector(".cue");
  window.swayFilm = function (p) {
    caps.forEach(function (c) {
      var v = Math.min(c.a < 0 ? 1 : ease((p - c.a) / .035), c.b > 1 ? 1 : 1 - ease((p - c.b) / .035));
      if (v === c.v || Math.abs(v - c.v) < .002 && v > 0 && v < 1) return; c.v = v;
      c.el.style.opacity = v; c.el.style.visibility = v < .01 ? "hidden" : "visible";
      c.el.style.transform = "translate3d(0," + ((p < (c.a + c.b) / 2 ? 1 : -1) * (1 - v) * 38).toFixed(1) + "px,0)";
    });
    cue.style.opacity = 1 - ease(p / .05);
  };

  function flat() { root.classList.remove("live3d"); root.classList.add("flat"); }
  function read() { if (!root.classList.contains("live3d")) { var r = sec.getBoundingClientRect(); window.swayFilm(clamp(-r.top / (r.height - innerHeight))); } }
  addEventListener("scroll", read, { passive: true }); read();
  if (!gl) { flat(); return; }
  import("./sea.js?v=6").then(function (m) { return m.start(); }).catch(function (e) { console.error(e); flat(); });
})();
