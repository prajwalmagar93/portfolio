/* Small, dependency-free enhancements. The site is fully readable without JavaScript. */
(function () {
  "use strict";

  // Nepal time (Asia/Kathmandu) in the header and footer
  var clocks = document.querySelectorAll("[data-nepal-time]");
  function tick() {
    var t;
    try { t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(new Date()); }
    catch (e) { t = ""; }
    clocks.forEach(function (el) { el.textContent = t; });
  }
  if (clocks.length) { tick(); setInterval(tick, 30000); }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  // Menu
  var btn = document.querySelector("[data-menu-toggle]");
  var menu = document.getElementById("site-menu");
  if (btn && menu) {
    var label = btn.querySelector("[data-menu-label]");
    var openText = label ? label.textContent : "Menu";
    function setMenu(open) {
      btn.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
      if (label) label.textContent = open ? "Close menu" : openText;
    }
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); btn.focus(); } });
  }

  // Reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add("in"); }); }

  // Pause the bouncing pills when off screen
  var tramp = document.querySelector(".trampoline");
  if (tramp && "IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      tramp.style.setProperty("--play", en[0].isIntersecting ? "running" : "paused");
      tramp.querySelectorAll(".pill-bounce,.spring path").forEach(function (n) { n.style.animationPlayState = en[0].isIntersecting ? "running" : "paused"; });
    }).observe(tramp);
  }

  // Work filter
  var filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    var cards = document.querySelectorAll(".cards .card");
    var count = document.querySelector("[data-count]");
    var countLabel = document.querySelector("[data-count-label]");
    var empty = document.querySelector("[data-empty]");
    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter"), n = 0;
        filters.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        cards.forEach(function (c) {
          var show = f === "*" || c.getAttribute("data-categories").split("|").indexOf(f) > -1;
          c.hidden = !show; if (show) n++;
        });
        if (count) count.textContent = n;
        if (countLabel) countLabel.textContent = n === 1 ? "project" : "projects";
        if (empty) empty.hidden = n !== 0;
      });
    });
  }

  // Lightbox
  var lb = document.querySelector(".lightbox");
  if (lb) {
    var zooms = Array.prototype.slice.call(document.querySelectorAll("[data-zoom]"));
    var im = lb.querySelector("img"), cap = lb.querySelector("figcaption"), cur = 0, last = null;
    function show(i) {
      cur = (i + zooms.length) % zooms.length;
      im.src = zooms[cur].getAttribute("data-zoom");
      im.alt = zooms[cur].getAttribute("data-alt") || "";
      cap.textContent = im.alt;
    }
    function open(i) { last = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); }
    function close() { lb.hidden = true; document.body.style.overflow = ""; if (last) last.focus(); }
    zooms.forEach(function (z, i) { z.addEventListener("click", function () { open(i); }); });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  // Contact form. This is a static site, so the form opens the visitor's email app with the
  // message filled in. It never claims a message was sent.
  var form = document.querySelector("form[data-mailto]");
  if (form) {
    var copy = {};
    try { copy = JSON.parse(document.getElementById("form-copy").textContent); } catch (e) {}
    var note = form.querySelector("[data-note]");
    function fail(id, msg) {
      var f = document.getElementById(id), er = document.getElementById(id + "-err");
      f.setAttribute("aria-invalid", "true"); f.parentNode.classList.add("invalid");
      er.textContent = msg; er.hidden = false;
    }
    function clear() {
      form.querySelectorAll(".field").forEach(function (x) { x.classList.remove("invalid"); });
      form.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
      form.querySelectorAll(".err").forEach(function (x) { x.hidden = true; });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); clear();
      var v = function (id) { return form.elements[id].value.trim(); };
      var bad = false;
      if (!v("name")) { fail("name", copy.name); bad = true; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) { fail("email", copy.email); bad = true; }
      if (v("message").length < 20) { fail("message", copy.message); bad = true; }
      if (bad) { var first = form.querySelector("[aria-invalid]"); if (first) first.focus(); return; }
      var lines = ["Name: " + v("name"), "Email: " + v("email")];
      if (v("company")) lines.push("Company: " + v("company"));
      if (v("projectType")) lines.push("Project type: " + v("projectType"));
      if (v("budget")) lines.push("Budget: " + v("budget"));
      lines.push("", v("message"));
      window.location.href = "mailto:" + form.getAttribute("data-mailto") + "?subject=" + encodeURIComponent(form.getAttribute("data-subject")) + "&body=" + encodeURIComponent(lines.join("\n"));
      note.textContent = "Your email app should open with the message ready to send. Nothing is sent until you press send there. If it didn't open, email me directly at " + form.getAttribute("data-mailto") + ".";
      note.hidden = false;
    });
  }
})();
