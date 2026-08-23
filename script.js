/* ==========================================================================
   HUANG · Personal Site — Interactions
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const rIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal--show");
          rIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => rIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("reveal--show"));
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Cover switcher (books / films) ---------- */
  document.querySelectorAll(".media[data-switcher]").forEach((box) => {
    const main = box.querySelector(".media__main");
    const cap = box.querySelector(".media__cap");
    const list = box.querySelector(".editor-list");
    const rail = box.querySelector(".media__rail");
    if (!main || !list || !rail) return;
    const items = Array.from(list.querySelectorAll(".editor-item"));
    const thumbs = Array.from(rail.querySelectorAll(".rail-thumb"));

    const activate = (title, img, meta) => {
      if (img) { main.src = img; main.alt = title; }
      if (cap) cap.textContent = "《" + title + "》 · " + (meta || "");
      items.forEach((it) => it.classList.toggle("is-active", it.dataset.title === title));
      thumbs.forEach((t) => t.classList.toggle("is-active", t.dataset.title === title));
      if (!reduced) {
        main.classList.remove("pop");
        void main.offsetWidth;
        main.classList.add("pop");
      }
    };

    items.forEach((it) =>
      it.addEventListener("click", (e) => {
        e.preventDefault();
        activate(it.dataset.title, it.dataset.img, it.dataset.meta || "");
      })
    );
    thumbs.forEach((t) =>
      t.addEventListener("click", () => {
        const item = items.find((i) => i.dataset.title === t.dataset.title);
        activate(t.dataset.title, item ? item.dataset.img : t.src, item ? item.dataset.meta : "");
      })
    );
  });

  /* ---------- Works lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbCap = document.getElementById("lightboxCap");
  const closeLb = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  };
  if (lightbox) {
    document.querySelectorAll(".work").forEach((work) => {
      work.addEventListener("click", (e) => {
        e.preventDefault();
        const img = work.querySelector(".work__cover img");
        if (img) lbImg.src = img.src;
        lbImg.alt = work.dataset.title || "";
        lbCap.textContent = work.dataset.title || "";
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
      });
    });
    document.getElementById("lightboxClose").addEventListener("click", closeLb);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });
  }

  /* ---------- Smooth anchors (skip href="#") ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    });
  });

  /* ---------- Scroll progress + nav scrollspy ---------- */
  const progress = document.getElementById("progress");
  const navLinks = Array.from(document.querySelectorAll(".nav__links a"));
  const spySections = ["works", "books", "films", "system", "about", "showcase", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
    let current = "";
    spySections.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= 120) current = sec.id;
    });
    navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + current));
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Cursor glow ---------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches && !reduced) {
    let raf = null, tx = -200, ty = -200, cx = -200, cy = -200;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX - 200;
      ty = e.clientY - 200;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    function loop() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      glow.style.transform = "translate(" + cx + "px," + cy + "px)";
      if (Math.abs(tx - cx) < 0.5 && Math.abs(ty - cy) < 0.5) {
        raf = null;
        return;
      }
      raf = requestAnimationFrame(loop);
    }
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll(".hero__stat-num, .stat-bar__num");
  if (counters.length && "IntersectionObserver" in window && !reduced) {
    const cIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cIO.observe(c));
  }

  function animateCounter(el) {
    const text = el.textContent.trim();
    const m = text.match(/^(\d+)([\u4e00-\u9fa5%+]*)$/);
    if (!m) return;
    const end = parseInt(m[1], 10);
    const suffix = m[2] || "";
    const dur = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = end + suffix;
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Nav background on scroll ---------- */
  const nav = document.querySelector(".nav");
  if (nav) {
    const navBg = () => {
      nav.style.background = scrollY > 20 ? "rgba(10, 17, 13, 0.35)" : "transparent";
    };
    navBg();
    window.addEventListener("scroll", navBg, { passive: true });
  }
})();
