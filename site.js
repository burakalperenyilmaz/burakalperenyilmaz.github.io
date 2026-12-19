// Scroll reveal
(function () {
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("active"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  items.forEach(function (el) { io.observe(el); });
})();

// Language: remember the visitor's choice, and offer the other
// language once when the browser language does not match the page.
(function () {
  var KEY = "sway-lang";
  var store = {
    get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  };
  document.querySelectorAll("[data-lang]").forEach(function (a) {
    a.addEventListener("click", function () { store.set(a.getAttribute("data-lang")); });
  });

  var page = document.documentElement.lang.toLowerCase().indexOf("pt") === 0 ? "pt" : "en";
  var browser = (navigator.language || "").toLowerCase().indexOf("pt") === 0 ? "pt" : "en";
  var hint = document.getElementById("langHint");
  if (!hint || store.get() || browser === page) return;
  hint.hidden = false;
  document.getElementById("langHintClose").addEventListener("click", function () {
    store.set(page);
    hint.hidden = true;
  });
})();
