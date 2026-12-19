// Anvitix landing page interactions
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  var links = document.querySelectorAll(".nav-link");
  var hero = document.querySelector(".hero");
  var steps = document.querySelector(".steps");
  var toTop = document.querySelector(".back-to-top");

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ----- Scroll-linked effects (progress bar, hero parallax, process line) -----
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = root.scrollHeight - vh;

    header.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > vh * 0.8);

    if (reduceMotion.matches) return;

    root.style.setProperty("--scroll", max > 0 ? (y / max).toFixed(4) : 0);

    if (hero) {
      var h = hero.offsetHeight;
      if (y < h) hero.style.setProperty("--hero", clamp(y / h).toFixed(4));
    }

    if (steps) {
      var r = steps.getBoundingClientRect();
      // 0 when the list's top reaches 85% of the viewport, 1 when its bottom reaches 55%
      var start = vh * 0.85, end = vh * 0.55;
      var p = (start - r.top) / (start - end + r.height);
      steps.style.setProperty("--progress", clamp(p).toFixed(4));
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  // ----- Mobile menu -----
  function closeMenu() {
    menu.classList.remove("open");
    header.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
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

  // ----- Staggered groups: children reveal one after another -----
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.classList.add("reveal");
      child.style.setProperty("--d", i * 90 + "ms");
    });
  });

  var reveals = document.querySelectorAll(".reveal");
  var sections = ["home", "services", "about", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + id);
    });
  }

  if ("IntersectionObserver" in window) {
    // Highlight the nav link of the section in view
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });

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
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var service = form.service.value;
      var message = form.message.value.trim();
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
