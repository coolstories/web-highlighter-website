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
