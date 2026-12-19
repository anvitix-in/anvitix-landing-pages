// Anvitix website interactions
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  var hero = document.querySelector(".hero");
  var stepLists = document.querySelectorAll(".steps");
  var toTop = document.querySelector(".back-to-top");
  var isHome = document.body.classList.contains("home");

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ----- Theme (light / dark) -----
  var themeBtn = document.querySelector(".theme-toggle");
  function currentTheme() { return root.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  function labelThemeBtn() {
    if (!themeBtn) return;
    var dark = currentTheme() === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.setAttribute("aria-pressed", String(dark));
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
      labelThemeBtn();
    });
    labelThemeBtn();
  }
  // Follow the device setting while the visitor has not picked a theme
  if (window.matchMedia) {
    var scheme = window.matchMedia("(prefers-color-scheme: dark)");
    var onScheme = function (e) {
      var saved = null;
      try { saved = localStorage.getItem("theme"); } catch (err) { /* ignore */ }
      if (!saved) { root.setAttribute("data-theme", e.matches ? "dark" : "light"); labelThemeBtn(); }
    };
    if (scheme.addEventListener) scheme.addEventListener("change", onScheme);
  }

  // ----- Scroll-linked effects (progress bar, hero parallax, process line) -----
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = root.scrollHeight - vh;

    if (isHome) header.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > vh * 0.8);

    if (reduceMotion.matches) return;

    root.style.setProperty("--scroll", max > 0 ? (y / max).toFixed(4) : 0);

    if (hero) {
      var h = hero.offsetHeight;
      if (y < h) hero.style.setProperty("--hero", clamp(y / h).toFixed(4));
    }

    stepLists.forEach(function (steps) {
      var r = steps.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      // 0 when the list's top reaches 85% of the viewport, 1 when its bottom reaches 55%
      var start = vh * 0.85, end = vh * 0.55;
      steps.style.setProperty("--progress", clamp((start - r.top) / (start - end + r.height)).toFixed(4));
    });
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  // ----- Mobile menu -----
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    header.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      header.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // ----- Staggered groups: children reveal one after another -----
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.classList.add("reveal");
      child.style.setProperty("--d", Math.min(i, 8) * 90 + "ms");
    });
  });

  var reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    // Home page: highlight the nav link of the section in view
    if (isHome) {
      var links = document.querySelectorAll(".nav-menu > li > .nav-link");
      var sections = ["home", "services", "about", "contact"]
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);
      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          links.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + id);
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach(function (s) { navObserver.observe(s); });
    }

    // Reveal elements as they enter the viewport
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  // ----- Contact form: compose an email via mailto (static site, no backend) -----
  var form = document.getElementById("contact-form");
  if (form) {
    var errorEl = form.querySelector(".form-error");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var service = form.elements.service.value;
      var message = form.elements.message.value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailOk || !message) {
        errorEl.hidden = false;
        return;
      }
      errorEl.hidden = true;

      var subject = "[" + service + "] Enquiry from " + name;
      var body = message + "\n\n--\n" + name + "\n" + email;
      window.location.href =
        "mailto:connect@anvitix.in?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    });
  }

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
