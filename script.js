/* Web Highlighter — site interactions */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- nav ---------------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  menuBtn.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileMenu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------------- count-up stats ---------------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const dur = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && !reduceMotion) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            runCount(e.target);
            cio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach((el) => {
      const d = parseInt(el.dataset.decimals || "0", 10);
      el.textContent = parseFloat(el.dataset.count).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    });
  }

  /* ---------------- hero animation loop ---------------- */
  const heroBrowser = document.getElementById("heroBrowser");
  const targets = heroBrowser ? Array.from(heroBrowser.querySelectorAll(".hl-t")) : [];
  const palette = document.getElementById("miniPalette");
  const toast = document.getElementById("savedToast");
  const dashList = document.getElementById("dashList");
  const dashCount = document.getElementById("dashCount");

  const dashData = [
    { text: "“up to 70% of new information”", c: "#FFDE38" },
    { text: "“actively marking what matters”", c: "#8CE99A" },
    { text: "“retain dramatically more”", c: "#FFB3D1" },
  ];

  let heroTimers = [];
  let heroVisible = false;
  const later = (fn, ms) => heroTimers.push(setTimeout(fn, ms));

  const positionPalette = (target) => {
    const body = heroBrowser.querySelector(".browser-body");
    const tr = target.getBoundingClientRect();
    const br = body.getBoundingClientRect();
    palette.style.left = Math.max(8, tr.left - br.left) + "px";
    palette.style.top = tr.top - br.top - 46 + "px";
  };

  const addDashItem = (i) => {
    const li = document.createElement("li");
    li.textContent = dashData[i].text;
    li.style.setProperty("--c", dashData[i].c);
    dashList.appendChild(li);
    dashCount.textContent = String(dashList.children.length);
  };

  const heroCycle = () => {
    if (!heroVisible) return;
    later(() => {
      positionPalette(targets[0]);
      palette.classList.add("show");
    }, 500);
    later(() => palette.classList.remove("show"), 1500);
    later(() => { targets[0].classList.add("on"); addDashItem(0); }, 1200);
    later(() => toast.classList.add("show"), 1700);
    later(() => toast.classList.remove("show"), 3100);
    later(() => { targets[1].classList.add("on"); addDashItem(1); }, 2700);
    later(() => { targets[2].classList.add("on"); addDashItem(2); }, 4100);
    later(() => {
      targets.forEach((t) => t.classList.remove("on"));
      dashList.innerHTML = "";
      dashCount.textContent = "0";
    }, 7600);
    later(heroCycle, 8600);
  };

  if (heroBrowser && targets.length === 3 && !reduceMotion) {
    const hio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !heroVisible) {
            heroVisible = true;
            heroCycle();
          } else if (!e.isIntersecting && heroVisible) {
            heroVisible = false;
            heroTimers.forEach(clearTimeout);
            heroTimers = [];
            targets.forEach((t) => t.classList.remove("on"));
            palette.classList.remove("show");
            toast.classList.remove("show");
            dashList.innerHTML = "";
            dashCount.textContent = "0";
          }
        });
      },
      { threshold: 0.35 }
    );
    hio.observe(heroBrowser);
  } else if (heroBrowser) {
    targets.forEach((t) => t.classList.add("on"));
    dashData.forEach((_, i) => addDashItem(i));
  }

  /* ---------------- interactive demo ---------------- */
  const demoText = document.getElementById("demoText");
  const swatches = document.querySelectorAll(".swatch");
  const demoCounter = document.getElementById("demoCounter");
  const demoCta = document.getElementById("demoCta");
  const demoHint = document.getElementById("demoHint");
  let currentColor = "#FFDE38";
  let highlightCount = 0;

  swatches.forEach((s) =>
    s.addEventListener("click", () => {
      swatches.forEach((x) => x.classList.remove("active"));
      s.classList.add("active");
      currentColor = s.dataset.color;
    })
  );

  const updateDemoUI = () => {
    demoCounter.textContent =
      highlightCount + (highlightCount === 1 ? " highlight made" : " highlights made");
    if (highlightCount >= 2) demoCta.classList.add("show");
    if (highlightCount >= 1) demoHint.textContent = "nice. that's the whole learning curve.";
  };

  const wrapSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!demoText.contains(range.commonAncestorContainer)) return;
    if (!String(sel).trim()) return;

    const mark = document.createElement("mark");
    mark.className = "demo-mark";
    mark.style.setProperty("--c", currentColor);
    try {
      mark.appendChild(range.extractContents());
      range.insertNode(mark);
    } catch (err) {
      return; // odd selection shape — just bail quietly
    }
    // flatten any nested marks from overlapping selections
    mark.querySelectorAll("mark").forEach((m) => {
      while (m.firstChild) m.parentNode.insertBefore(m.firstChild, m);
      m.remove();
    });
    sel.removeAllRanges();
    highlightCount++;
    updateDemoUI();
  };

  if (demoText) {
    demoText.addEventListener("pointerup", () => setTimeout(wrapSelection, 10));
    // click a highlight to erase it
    demoText.addEventListener("click", (e) => {
      const mark = e.target.closest("mark.demo-mark");
      if (!mark) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) return; // was selecting, not clicking
      const parent = mark.parentNode;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      mark.remove();
      parent.normalize();
      highlightCount = Math.max(0, highlightCount - 1);
      updateDemoUI();
    });
  }

  /* ---------------- flashcard ---------------- */
  const flashcard = document.getElementById("flashcard");
  if (flashcard) flashcard.addEventListener("click", () => flashcard.classList.toggle("flipped"));

  /* ---------------- quiz ---------------- */
  const quiz = document.getElementById("quiz");
  if (quiz) {
    const result = document.getElementById("quizResult");
    quiz.querySelectorAll(".quiz-opt").forEach((opt) =>
      opt.addEventListener("click", () => {
        if (opt.dataset.ok === "true") {
          quiz.querySelectorAll(".quiz-opt").forEach((o) => o.classList.remove("wrong"));
          opt.classList.add("correct");
          result.textContent = "Correct — and the extension schedules that for you.";
        } else {
          opt.classList.add("wrong");
          result.textContent = "";
          setTimeout(() => opt.classList.remove("wrong"), 500);
        }
      })
    );
  }

  /* ---------------- FAQ smooth accordion ---------------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const summary = item.querySelector("summary");
    const content = item.querySelector(".faq-a");
    summary.addEventListener("click", (e) => {
      if (reduceMotion) return; // let native <details> handle it
      e.preventDefault();
      if (item.open) {
        content.style.overflow = "hidden";
        const anim = content.animate(
          [{ height: content.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 220, easing: "ease" }
        );
        anim.onfinish = () => {
          item.open = false;
          content.style.overflow = "";
        };
      } else {
        // close any other open item
        document.querySelectorAll(".faq-item[open]").forEach((other) => (other.open = false));
        item.open = true;
        content.style.overflow = "hidden";
        const anim = content.animate(
          [{ height: "0px", opacity: 0 }, { height: content.offsetHeight + "px", opacity: 1 }],
          { duration: 280, easing: "ease" }
        );
        anim.onfinish = () => (content.style.overflow = "");
      }
    });
  });
})();

/* Homepage extras: select-anywhere highlighting, hero tilt */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- select-anywhere highlighting ---------------- */
  var pop = document.getElementById("selPop");
  if (pop) {
    var demoText = document.getElementById("demoText");
    var snack = document.getElementById("hlSnack");
    var snackN = document.getElementById("snackN");
    var snackX = document.getElementById("snackX");
    var mainEl = document.querySelector("main");
    var BLOCKS = "p, h1, h2, h3, blockquote, figcaption, li, summary";
    var savedRange = null;
    var pageMarks = 0;
    var snackShown = false;

    var hidePop = function () {
      pop.classList.remove("show");
      savedRange = null;
    };

    var maybeShow = function (e) {
      if (e && e.target && e.target.closest && e.target.closest("#selPop")) return;
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount || !String(sel).trim()) { hidePop(); return; }
      var range = sel.getRangeAt(0);
      var node = range.commonAncestorContainer;
      var el = node.nodeType === 1 ? node : node.parentElement;
      if (!el || !el.closest) { hidePop(); return; }
      // single text block inside <main>, not the demo card (it has its own flow),
      // and nothing interactive — keeps the DOM safe to wrap
      var block = el.closest(BLOCKS);
      if (!block || !mainEl.contains(block) ||
          (demoText && demoText.contains(block)) ||
          el.closest("a, button, .btn, .demo-toolbar")) { hidePop(); return; }
      savedRange = range.cloneRange();
      pop.classList.add("show");
      var r = range.getBoundingClientRect();
      var x = Math.min(Math.max(10, r.left + r.width / 2 - pop.offsetWidth / 2), innerWidth - pop.offsetWidth - 10);
      var y = r.top - pop.offsetHeight - 10;
      if (y < 84) y = r.bottom + 10; // don't collide with the fixed nav
      pop.style.left = x + "px";
      pop.style.top = y + "px";
    };

    document.addEventListener("pointerup", function (e) {
      if (e.pointerType === "touch") return; // native selection UI owns touch
      setTimeout(function () { maybeShow(e); }, 10);
    });
    document.addEventListener("keyup", function (e) {
      if (e.key === "Escape") { hidePop(); return; }
      if (e.shiftKey || e.key === "Shift") setTimeout(function () { maybeShow(e); }, 10);
    });
    addEventListener("scroll", hidePop, { passive: true });

    pop.querySelectorAll("button").forEach(function (b) {
      // keep the selection alive while clicking the palette
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        if (!savedRange) return;
        var mark = document.createElement("mark");
        mark.className = "page-mark";
        mark.style.setProperty("--c", b.dataset.color);
        try {
          mark.appendChild(savedRange.extractContents());
          savedRange.insertNode(mark);
        } catch (err) { hidePop(); return; }
        mark.querySelectorAll("mark").forEach(function (m) {
          while (m.firstChild) m.parentNode.insertBefore(m.firstChild, m);
          m.remove();
        });
        var sel = window.getSelection();
        if (sel) sel.removeAllRanges();

        var mr = mark.getBoundingClientRect();
        var chip = document.createElement("div");
        chip.className = "mini-saved";
        chip.textContent = "Saved ✓";
        chip.style.left = Math.max(10, Math.min(mr.right - 24, innerWidth - 90)) + "px";
        chip.style.top = Math.max(10, mr.top - 32) + "px";
        document.body.appendChild(chip);
        setTimeout(function () { chip.remove(); }, 1050);

        hidePop();
        pageMarks++;
        if (pageMarks >= 3 && !snackShown && snack) {
          snackShown = true;
          snackN.textContent = String(pageMarks);
          setTimeout(function () { snack.classList.add("show"); }, 400);
        }
      });
    });

    // click a highlight to erase it
    document.addEventListener("click", function (e) {
      var m = e.target.closest && e.target.closest("mark.page-mark");
      if (!m) return;
      var sel = window.getSelection();
      if (sel && !sel.isCollapsed) return; // selecting, not clicking
      var parent = m.parentNode;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      m.remove();
      parent.normalize();
      pageMarks = Math.max(0, pageMarks - 1);
    });

    if (snackX) snackX.addEventListener("click", function () { snack.classList.remove("show"); });
  }

  /* ---------------- hero mockup tilt ---------------- */
  var vis = document.querySelector(".hero-visual");
  var browser = document.getElementById("heroBrowser");
  var dash = document.getElementById("dashCard");
  if (vis && browser && !reduceMotion && matchMedia("(hover: hover)").matches) {
    var raf = null, tx = 0, ty = 0;
    var apply = function () {
      raf = null;
      browser.style.transform =
        "perspective(950px) rotateX(" + (-ty * 4.5).toFixed(2) + "deg) rotateY(" + (tx * 5.5).toFixed(2) + "deg)";
      if (dash) dash.style.transform =
        "rotate(1.5deg) translate(" + (tx * -8).toFixed(1) + "px," + (ty * -6).toFixed(1) + "px)";
    };
    vis.addEventListener("pointermove", function (e) {
      var r = vis.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    vis.addEventListener("pointerenter", function () {
      browser.style.transition = "";
      if (dash) dash.style.transition = "";
    });
    vis.addEventListener("pointerleave", function () {
      tx = 0; ty = 0;
      browser.style.transition = "transform .6s cubic-bezier(.22,.9,.3,1)";
      if (dash) dash.style.transition = "transform .6s cubic-bezier(.22,.9,.3,1)";
      apply();
    });
  }
})();
