/* Ahmed Elgibaly — personal branding website
   Bilingual switcher (English / Arabic RTL) + image lightbox. */

(function () {
  var STORAGE_KEY = "ae-lang";

  function applyLanguage(lang) {
    var isAr = lang === "ar";
    document.documentElement.lang = isAr ? "ar" : "en";
    document.documentElement.dir = isAr ? "rtl" : "ltr";
    document.title = isAr
      ? "أحمد الجبالي — مطوّر برمجيات صيدلانية"
      : "Ahmed Elgibaly — Pharmaceutical Software Developer";

    document.querySelectorAll("[data-en]").forEach(function (el) {
      var text = isAr ? el.getAttribute("data-ar") : el.getAttribute("data-en");
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll("img[data-alt-en]").forEach(function (img) {
      var alt = isAr ? img.getAttribute("data-alt-ar") : img.getAttribute("data-alt-en");
      if (alt !== null) img.alt = alt;
    });

    var toggle = document.getElementById("lang-toggle");
    if (toggle) toggle.textContent = isAr ? "English" : "عربي";

    /* Keep the theme toggle label in the new language */
    updateThemeToggle();

    /* Re-render the demo verdicts in the new language */
    if (typeof updateDoseDemo === "function") updateDoseDemo();
    if (typeof updateInteractionDemo === "function") updateInteractionDemo();

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage unavailable */ }
  }

  var toggle = document.getElementById("lang-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = document.documentElement.lang === "ar" ? "en" : "ar";
      document.body.classList.add("lang-switching");
      applyLanguage(next);
      setTimeout(function () { document.body.classList.remove("lang-switching"); }, 200);
    });
  }

  /* ---------- Theme (light / dark) ---------- */
  /* The <head> script already applied the saved/system theme before first
     paint; this wires the toggle button and keeps its label bilingual. */
  var THEME_KEY = "ae-theme";
  var themeStrings = {
    en: { dark: "Dark mode", light: "Light mode" },
    ar: { dark: "الوضع الداكن", light: "الوضع الفاتح" }
  };

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function updateThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var lang = document.documentElement.lang === "ar" ? "ar" : "en";
    var next = currentTheme() === "dark" ? "light" : "dark";
    btn.textContent = themeStrings[lang][next];
    btn.setAttribute("aria-label", lang === "ar"
      ? (next === "dark" ? "التبديل إلى الوضع الداكن" : "التبديل إلى الوضع الفاتح")
      : (next === "dark" ? "Switch to dark mode" : "Switch to light mode"));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage unavailable */ }
    updateThemeToggle();
  }

  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }
  updateThemeToggle();

  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* storage unavailable */ }
  if (saved === "ar" || saved === "en") {
    applyLanguage(saved);
  } else if ((navigator.language || "").toLowerCase().indexOf("ar") === 0) {
    applyLanguage("ar");
  }

  /* Lightbox for gallery images */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var closeBtn = document.getElementById("lightbox-close");

  var loadTimer = null;

  // Size the lightbox image from its real dimensions, clamped to the same
  // 96vw x 82vh the CSS allows, then reveal it. Sizing explicitly (instead
  // of relying on the browser re-laying-out once the file arrives) makes the
  // result the same on every engine.
  function fitLightboxImage() {
    var nw = lightboxImg.naturalWidth, nh = lightboxImg.naturalHeight;
    if (nw > 0 && nh > 0) {
      var scale = Math.min(document.documentElement.clientWidth * 0.96 / nw,
                           document.documentElement.clientHeight * 0.82 / nh, 1);
      lightboxImg.style.width = Math.round(nw * scale) + "px";
      lightboxImg.style.height = Math.round(nh * scale) + "px";
    }
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    lightbox.classList.remove("loading");
  }

  function showLightboxImage(src) {
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    lightbox.classList.add("loading");
    lightboxImg.style.width = "";
    lightboxImg.style.height = "";
    lightboxImg.onload = fitLightboxImage;
    lightboxImg.onerror = fitLightboxImage;
    lightboxImg.src = src;
    if (lightboxImg.complete) {
      fitLightboxImage(); // Already cached: open instantly, no spinner flash.
    } else {
      // Safety net: never leave the spinner up forever if the file stalls.
      loadTimer = setTimeout(fitLightboxImage, 5000);
    }
  }

  function openLightbox(img) {
    var figure = img.closest("figure");
    var caption = figure ? figure.querySelector("figcaption") : null;
    lightboxImg.alt = img.alt || "";
    lightboxCaption.textContent = caption ? caption.textContent : "";
    lightbox.classList.add("open");
    document.documentElement.classList.add("lightbox-open"); // lock the page behind
    document.body.classList.add("lightbox-open");
    showLightboxImage(img.src);
  }

  function closeLightbox() {
    if (!lightbox.classList.contains("open")) return;
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    lightbox.classList.add("closing");
    setTimeout(function () {
      lightbox.classList.remove("open", "closing", "loading");
      document.documentElement.classList.remove("lightbox-open");
      document.body.classList.remove("lightbox-open");
      lightboxImg.onload = null;
      lightboxImg.onerror = null;
      lightboxImg.src = "";
      lightboxImg.style.width = "";
      lightboxImg.style.height = "";
    }, 240);
  }

  document.querySelectorAll(".gallery img, .featured-hero img, .work-card img").forEach(function (img) {
    img.addEventListener("click", function () { openLightbox(img); });
  });
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });

  // Keep the explicit fit correct if the viewport changes while open
  // (e.g. rotating the phone with the lightbox up).
  window.addEventListener("resize", function () {
    if (lightbox.classList.contains("open") && !lightbox.classList.contains("loading")) {
      fitLightboxImage();
    }
  });

  /* ---------- Motion: scroll reveal, stat counters ---------- */
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasObserver = "IntersectionObserver" in window;

  /* Scroll reveal: mark the blocks, stagger grid children, reveal on entry */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(
    ".about-photo, .about-text, .about-facts, .featured-project, .works-subhead, .work-card, " +
    ".skill-group, .stack-group, .service-card, .section-intro, .services-cta, .contact-intro, " +
    ".contact-links, .contact-location, .section > .container > h2"
  ));
  revealEls.forEach(function (el) { el.classList.add("reveal"); });
  [".works-grid", ".services-grid", ".skills-grid", ".stack-grid"].forEach(function (gridSel) {
    document.querySelectorAll(gridSel).forEach(function (grid) {
      Array.prototype.slice.call(grid.children).forEach(function (child, i) {
        if (child.classList.contains("reveal")) {
          child.style.setProperty("--reveal-delay", Math.min(i, 3) * 80 + "ms");
        }
      });
    });
  });
  if (reducedMotion || !hasObserver) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Animated stat counters (once, when the stats strip becomes visible) */
  var counterDds = Array.prototype.slice.call(document.querySelectorAll(".stat dd[data-count]"));
  function setCounterFinal(dd) {
    dd.textContent = dd.getAttribute("data-count") + (dd.getAttribute("data-suffix") || "");
  }
  function animateCounter(dd) {
    var target = parseInt(dd.getAttribute("data-count"), 10) || 0;
    var suffix = dd.getAttribute("data-suffix") || "";
    var start = null;
    var duration = 1100;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      dd.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (reducedMotion || window.matchMedia("print").matches) {
    counterDds.forEach(setCounterFinal);
  } else {
    counterDds.forEach(function (dd) {
      dd.textContent = "0" + (dd.getAttribute("data-suffix") || "");
    });
    var statsEl = document.querySelector(".stats");
    if (statsEl && hasObserver) {
      var statsObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            counterDds.forEach(animateCounter);
            obs.disconnect();
          }
        });
      }, { threshold: 0.4 });
      statsObserver.observe(statsEl);
    } else {
      counterDds.forEach(animateCounter);
    }
    /* Print/PDF: show final values, never a mid-count frame */
    window.addEventListener("beforeprint", function () { counterDds.forEach(setCounterFinal); });
  }

  /* ---------- Interactive dose-safety demo (Maulik.dev pattern) ---------- */
  var DEMO_MAX_MG = 2000; /* demo cap, from the site's own cefepime example */

  /* Pure calculation: total dose and whether it is over the demo cap. */
  function doseCheck(weightKg, dosePerKg, maxMg) {
    var total = weightKg * dosePerKg;
    return { total: total, over: total > maxMg };
  }

  var demoStrings = {
    en: {
      total: "Total dose: ",
      unit: " mg",
      ok: "Within the limit — the system allows this order (demo).",
      over: "Over the limit — the system stops this order (demo).",
      invalid: "Enter a weight and a dose per kg to see the check."
    },
    ar: {
      total: "الجرعة الكلية: ",
      unit: " ملغ",
      ok: "ضمن الحد — النظام يسمح بهذا الطلب (تجريبي).",
      over: "فوق الحد — النظام يوقف هذا الطلب (تجريبي).",
      invalid: "أدخل الوزن والجرعة لكل كغ لرؤية الفحص."
    }
  };

  var demoWeight = document.getElementById("demo-weight");
  var demoPerKg = document.getElementById("demo-perkg");
  var demoResult = document.getElementById("demo-result");

  function updateDoseDemo() {
    if (!demoWeight || !demoPerKg || !demoResult) return;
    var lang = document.documentElement.lang === "ar" ? "ar" : "en";
    var s = demoStrings[lang];
    var w = parseFloat(demoWeight.value);
    var p = parseFloat(demoPerKg.value);
    if (isNaN(w) || isNaN(p) || w <= 0 || p <= 0) {
      demoResult.innerHTML = '<p class="demo-explain">' + s.invalid + "</p>";
      return;
    }
    var r = doseCheck(w, p, DEMO_MAX_MG);
    /* Western digits in both languages, matching the site's Arabic copy */
    var totalText = Math.round(r.total).toLocaleString("en-US");
    demoResult.innerHTML =
      '<p class="demo-total">' + s.total + totalText + s.unit + "</p>" +
      '<p><span class="demo-verdict ' + (r.over ? "over" : "ok") + '">' +
      (r.over ? s.over : s.ok) + "</span></p>";
  }

  if (demoWeight && demoPerKg && demoResult) {
    demoWeight.addEventListener("input", updateDoseDemo);
    demoPerKg.addEventListener("input", updateDoseDemo);
    updateDoseDemo();
  }

  /* ---------- Interactive drug-interaction demo (Drug Index card) ---------- */
  /* Demo data only: fictional drugs, one fictional interaction pair (A + B).
     Never real drug interaction data. */
  var INTERACTION_PAIRS = { "A|B": true };

  /* Pure check: "invalid" (missing or same drug twice), "interaction", or "none". */
  function interactionCheck(drug1, drug2) {
    if (!drug1 || !drug2) return { status: "invalid" };
    if (drug1 === drug2) return { status: "invalid" };
    var key = [drug1, drug2].sort().join("|");
    return { status: INTERACTION_PAIRS[key] ? "interaction" : "none" };
  }

  var interactionStrings = {
    en: {
      invalid: "Pick two different demo drugs to see the check.",
      interaction: "Interaction found (demo): Demo Drug A and Demo Drug B interact — the system would flag this pair.",
      none: "No interaction in this demo list — the system allows this pair (demo)."
    },
    ar: {
      invalid: "اختر دواءين تجريبيين مختلفين لرؤية الفحص.",
      interaction: "تم العثور على تعارض (تجريبي): الدواء التجريبي أ والدواء التجريبي ب يتعارضان — النظام سينبّه إلى هذا الثنائي.",
      none: "لا يوجد تعارض في هذه القائمة التجريبية — النظام يسمح بهذا الثنائي (تجريبي)."
    }
  };

  var interactDrug1 = document.getElementById("interact-drug1");
  var interactDrug2 = document.getElementById("interact-drug2");
  var interactResult = document.getElementById("interaction-result");

  function updateInteractionDemo() {
    if (!interactDrug1 || !interactDrug2 || !interactResult) return;
    var lang = document.documentElement.lang === "ar" ? "ar" : "en";
    var s = interactionStrings[lang];
    var r = interactionCheck(interactDrug1.value, interactDrug2.value);
    if (r.status === "invalid") {
      interactResult.innerHTML = '<p class="demo-explain">' + s.invalid + "</p>";
    } else if (r.status === "interaction") {
      interactResult.innerHTML = '<p><span class="demo-verdict over">' + s.interaction + "</span></p>";
    } else {
      interactResult.innerHTML = '<p><span class="demo-verdict ok">' + s.none + "</span></p>";
    }
  }

  if (interactDrug1 && interactDrug2 && interactResult) {
    interactDrug1.addEventListener("change", updateInteractionDemo);
    interactDrug2.addEventListener("change", updateInteractionDemo);
    updateInteractionDemo();
  }
})();
