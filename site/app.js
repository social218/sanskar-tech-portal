/* =========================================================================
   Sanskar Tech — app.js  ("Blueprint")
   Vanilla JS. Progressive enhancement: content is visible via CSS without JS;
   JS only ADDS the loader overlay + motion. All motion gated by reduced-motion.
   ========================================================================= */
(function () {
  "use strict";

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
  var heroCopy = document.querySelector(".hero-frame");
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
     Loader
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
    if (!loader || prefersReduced) {
      playHeroStagger();
      return;
    }
    loader.hidden = false;
    setShellInert(true);

    var fill = document.getElementById("loaderFill");
    var count = document.getElementById("loaderCount");
    var pct = 0;
    var done = false;
    var rafId = null;
    var startTs = null;
    var DURATION = 1700;

    function pad(n) { return ("00" + n).slice(-3); }

    function finish() {
      if (done) return;
      done = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (fill) fill.style.width = "100%";
      if (count) count.textContent = "100";
      loader.classList.add("is-done");
      // split shutter after brief beat
      window.setTimeout(function () { loader.classList.add("is-split"); }, 120);
      // reveal hero stagger as shutter opens
      window.setTimeout(playHeroStagger, 260);
      // remove overlay + restore the shell to the tab order
      window.setTimeout(function () {
        loader.classList.add("is-hidden");
        loader.hidden = true;
        setShellInert(false);
      }, 820);
      teardown();
    }

    function tick(ts) {
      if (startTs === null) startTs = ts;
      var elapsed = ts - startTs;
      pct = Math.min(100, Math.round((elapsed / DURATION) * 100));
      if (fill) fill.style.width = pct + "%";
      if (count) count.textContent = pad(pct);
      if (pct >= 100) { finish(); return; }
      rafId = requestAnimationFrame(tick);
    }

    // Skippable: click / any key / Esc / hard timeout
    function onKey() { finish(); }
    function onClick() { finish(); }
    var hardTimeout = window.setTimeout(finish, 2200);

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
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        // sequence siblings within the same parent ~60ms apart
        var el = entry.target;
        var parent = el.parentElement;
        var sibs = parent ? parent.querySelectorAll("[data-reveal]") : [el];
        var idx = Array.prototype.indexOf.call(sibs, el);
        el.style.transitionDelay = (Math.max(0, idx) * 60) + "ms";
        el.classList.add("is-in");
        obs.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revObserver.observe(el); });
  }

  /* =========================================================================
     Pinned DocFill showcase — scroll-driven state (0→1)
     ========================================================================= */
  var track = document.getElementById("showcaseTrack");
  var showcaseApp = document.getElementById("showcaseApp");
  var steps = Array.prototype.slice.call(document.querySelectorAll("#showcaseSteps .step"));
  var scTabs = showcaseApp ? Array.prototype.slice.call(showcaseApp.querySelectorAll(".app-tab")) : [];
  var scFields = showcaseApp ? Array.prototype.slice.call(showcaseApp.querySelectorAll(".form-field")) : [];

  if (track && showcaseApp && !prefersReduced) {
    var scTicking = false;

    function renderShowcase(p) {
      // p: 0..1 progress through the pinned track
      // Stage boundaries: 3 steps
      var stage = p < 0.34 ? 0 : (p < 0.67 ? 1 : 2);

      steps.forEach(function (s, i) { s.classList.toggle("is-active", i === stage); });

      // sidebar tab: Templates(0) -> Records(1) -> Export(2)
      scTabs.forEach(function (t, i) { t.classList.toggle("is-active", i === stage); });

      // fields populate progressively across the whole scroll (5 fields)
      var filledCount = Math.round(Math.min(1, Math.max(0, (p - 0.12) / 0.6)) * scFields.length);
      scFields.forEach(function (f, i) { f.classList.toggle("is-filled", i < filledCount); });

      // parallax tilt tracks progress — felt, not imperceptible, with a depth cue
      var tilt = (p - 0.5) * 12;   // -6deg..+6deg
      var shift = (p - 0.5) * -40; // -20px..+20px
      var scale = 1 + Math.abs(p - 0.5) * 0.04; // slight bulge toward the ends for depth
      showcaseApp.style.transform = "perspective(1200px) rotateX(" + tilt.toFixed(2) +
        "deg) translateY(" + shift.toFixed(1) + "px) scale(" + scale.toFixed(3) + ")";
    }

    function computeProgress() {
      var rect = track.getBoundingClientRect();
      var vh = window.innerHeight;
      var total = rect.height - vh;
      if (total <= 0) return 0;
      var p = (0 - rect.top) / total;
      return Math.min(1, Math.max(0, p));
    }

    function onShowcaseScroll() {
      if (scTicking) return;
      scTicking = true;
      requestAnimationFrame(function () {
        renderShowcase(computeProgress());
        scTicking = false;
      });
    }

    window.addEventListener("scroll", onShowcaseScroll, { passive: true });
    window.addEventListener("resize", onShowcaseScroll, { passive: true });
    renderShowcase(computeProgress());
  } else if (showcaseApp) {
    // Reduced motion / no-pin: show final state, all fields filled, last step active.
    scFields.forEach(function (f) { f.classList.add("is-filled"); });
    steps.forEach(function (s, i) { s.classList.toggle("is-active", i === steps.length - 1); });
    scTabs.forEach(function (t, i) { t.classList.toggle("is-active", i === scTabs.length - 1); });
  }

  /* =========================================================================
     Magnetic spring on primary hero CTA
     ========================================================================= */
  var magnet = document.getElementById("heroPrimary");
  if (magnet && !prefersReduced) {
    var mRaf = null;
    function moveMagnet(e) {
      var rect = magnet.getBoundingClientRect();
      var mx = e.clientX - (rect.left + rect.width / 2);
      var my = e.clientY - (rect.top + rect.height / 2);
      if (mRaf) cancelAnimationFrame(mRaf);
      mRaf = requestAnimationFrame(function () {
        magnet.style.transform = "translate(" + (mx * 0.18).toFixed(1) + "px," +
          (my * 0.24).toFixed(1) + "px)";
      });
    }
    function resetMagnet() {
      if (mRaf) cancelAnimationFrame(mRaf);
      magnet.style.transform = "translate(0,0)";
    }
    magnet.addEventListener("mousemove", moveMagnet);
    magnet.addEventListener("mouseleave", resetMagnet);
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
