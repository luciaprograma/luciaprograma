/* Lucia Guzman — story portfolio
   No framework, no build step. Three jobs only:
   1. reveal blocks as they enter the viewport
   2. keep the rail + top nav in sync with the chapter on screen
   3. arrow-key navigation between chapters

   Everything the page says lives in the HTML, not here: the story stays
   readable to a crawler and to a browser with JavaScript switched off. */

(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stops = ["#top", "#ch1", "#ch2", "#ch3", "#ch4", "#ch5", "#ch6"];

  /* ------------------------------------------------------- 0. the switch

     This single line is the contract between this file and the stylesheet.
     Without .js-anim on <html>, every .reveal block is plain visible text.
     With it, the CSS may hide a block — and this file is then responsible
     for showing it again. It runs first, from a blocking <script> in <head>,
     so it is applied before the first paint. If this file never arrives,
     the class is never added and the page simply reads. */

  document.documentElement.className += " js-anim";

  // The rest needs the DOM, so it waits.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  function start() {

  /* ---------------------------------------------------------- 1. reveal */

  var blocks = document.querySelectorAll(".reveal");

  if (reduced || !("IntersectionObserver" in window)) {
    blocks.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    blocks.forEach(function (el) { revealer.observe(el); });
  }

  /* ------------------------------------------------- 2. active chapter */

  var railButtons = Array.prototype.slice.call(
    document.querySelectorAll("#rail button")
  );
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll("#barNav a")
  );
  var bar = document.getElementById("bar");
  var current = "#top";

  function setActive(hash) {
    if (hash === current) return;
    current = hash;

    railButtons.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-go") === hash);
    });
    navLinks.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === hash);
    });
  }

  // The section occupying the middle of the viewport is the one being read.
  var watcher = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive("#" + entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
  );

  stops.forEach(function (hash) {
    var el = document.querySelector(hash);
    if (el) watcher.observe(el);
  });

  railButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      go(b.getAttribute("data-go"));
    });
  });

  setActive("#top");

  /* ---------------------------------------------------- 3. keyboard nav */

  function go(hash) {
    var el = document.querySelector(hash);
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    // Keep the URL shareable without adding a history entry per keypress.
    if (history.replaceState) history.replaceState(null, "", hash);
    setActive(hash);
  }

  function step(delta) {
    var i = stops.indexOf(current);
    if (i === -1) return;
    var next = i + delta;
    if (next < 0 || next >= stops.length) return;
    go(stops[next]);
  }

  document.addEventListener("keydown", function (e) {
    // Never hijack keys while someone is typing or using a modifier.
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); step(-1); }
    if (e.key === "Home") { e.preventDefault(); go("#top"); }
  });

  /* ------------------------------------------------------ 4. header line */

  var ticking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        bar.classList.toggle("is-scrolled", window.scrollY > 24);
        ticking = false;
      });
    },
    { passive: true }
  );

  } // end start()
})();
