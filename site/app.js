/* =========================================================================
   Sanskar Tech — app.js  (Corporate minimalist premium)
   Vanilla JS. Progressive enhancement: content is visible via CSS without JS;
   JS only ADDS a quiet loader overlay + understated motion. All motion gated
   by prefers-reduced-motion.
   ========================================================================= */
(function () {
  "use strict";

  var docEl = document.documentElement;

  // Opt into JS-hidden states ONLY now that this script is running. Doing it here
  // (rather than an inline <head> tag) guarantees the reveal-hide can never outlive
  // the code that clears it: if app.js fails to load/parse/throw before this line,
  // .js never appears and every [data-reveal] element stays fully visible.
  docEl.classList.add("js");

  // Safety net: even with .js applied, force every reveal element visible after a
  // short delay, no matter what happens with IntersectionObserver (unsupported,
  // never-fired, or a later throw). Content is never permanently hidden.
  var revealSafety = window.setTimeout(function () {
    var els = document.querySelectorAll("[data-reveal]");
    for (var i = 0; i < els.length; i++) els[i].classList.add("is-in");
  }, 3000);

  var prefersReduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Footer year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---- Header hairline on scroll ---- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onHeaderScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onHeaderScroll();
    window.addEventListener("scroll", onHeaderScroll, { passive: true });
  }

  /* ---- Hero stagger container ---- */
  var staggerEls = document.querySelectorAll("[data-stagger]");
  staggerEls.forEach(function (el) {
    el.style.setProperty("--s", el.getAttribute("data-stagger"));
  });
  // Mark hero region as a stagger group so CSS hides members (only when JS runs).
  var heroSection = document.querySelector(".hero");
  if (heroSection && !prefersReduced) heroSection.classList.add("stagger");

  function playHeroStagger() {
    if (heroSection) heroSection.classList.add("play");
  }

  /* =========================================================================
     Loader — quiet: thin progress fills, then a calm fade-out
     ========================================================================= */
  var loader = document.getElementById("loader");

  // Make the app shell inert while the loader overlays it, so keyboard focus
  // can't reach obscured controls behind the overlay. Guarded for inert support.
  var inertTargets = [];
  var supportsInert = ("inert" in HTMLElement.prototype);
  function setShellInert(on) {
    if (!supportsInert) return;
    if (!inertTargets.length) {
      inertTargets = [
        document.querySelector(".site-header"),
        document.getElementById("main"),
        document.querySelector(".site-footer")
      ].filter(Boolean);
    }
    inertTargets.forEach(function (el) { el.inert = !!on; });
  }

  function startLoader() {
    // Skip the overlay entirely when we can't do it accessibly:
    //  - reduced-motion preference, or
    //  - no `inert` support (an opaque overlay we can't make inert would hide
    //    content from AT / non-Tab navigation for ~1s). Reveal the hero directly.
    if (!loader || prefersReduced || !supportsInert) {
      playHeroStagger();
      return;
    }
    loader.hidden = false;
    setShellInert(true);

    var fill = document.getElementById("loaderFill");
    var pct = 0;
    var done = false;
    var rafId = null;
    var startTs = null;
    var DURATION = 1000;

    function finish() {
      if (done) return;
      done = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (fill) fill.style.width = "100%";
      // calm fade-out, then reveal hero stagger, then remove overlay
      loader.classList.add("is-hidden");
      window.setTimeout(playHeroStagger, 120);
      window.setTimeout(function () {
        loader.hidden = true;
        setShellInert(false);
      }, 460);
      teardown();
    }

    function tick(ts) {
      if (startTs === null) startTs = ts;
      var elapsed = ts - startTs;
      pct = Math.min(100, Math.round((elapsed / DURATION) * 100));
      if (fill) fill.style.width = pct + "%";
      if (pct >= 100) { finish(); return; }
      rafId = requestAnimationFrame(tick);
    }

    // Skippable: click / any key / hard timeout. (The loader only runs when `inert`
    // is supported, so the shell behind it is already removed from the tab order.)
    function onKey() { finish(); }
    function onClick() { finish(); }
    var hardTimeout = window.setTimeout(finish, 1600);

    function teardown() {
      window.removeEventListener("keydown", onKey);
      loader.removeEventListener("click", onClick);
      window.clearTimeout(hardTimeout);
    }

    window.addEventListener("keydown", onKey);
    loader.addEventListener("click", onClick);
    rafId = requestAnimationFrame(tick);
  }

  startLoader();

  /* =========================================================================
     Scroll reveal (IntersectionObserver, one-shot, sequenced)
     ========================================================================= */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    window.clearTimeout(revealSafety);
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        // sequence siblings within the same parent ~55ms apart
        var el = entry.target;
        var parent = el.parentElement;
        var sibs = parent ? parent.querySelectorAll("[data-reveal]") : [el];
        var idx = Array.prototype.indexOf.call(sibs, el);
        el.style.transitionDelay = (Math.max(0, idx) * 55) + "ms";
        el.classList.add("is-in");
        obs.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revObserver.observe(el); });
    // Observer is live and watching every element — the blanket safety net is no
    // longer needed (and would otherwise reveal below-fold content prematurely).
    window.clearTimeout(revealSafety);
  }

  /* =========================================================================
     Smooth in-page anchor scrolling (JS fallback; gated by reduced-motion)
     ========================================================================= */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start"
      });
      if (target.id) {
        history.replaceState(null, "", "#" + target.id);
      }
    });
  });
})();
