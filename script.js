/* =========================================================
   Hafiz Hashmat Haideri — Portfolio interactions
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Contact email used by the contact form
  const CONTACT_EMAIL = "hasmatullahhaideri@gmail.com";

  /* ---------- Year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  $("#themeToggle").addEventListener("click", () => {
    const light = root.classList.toggle("light");
    localStorage.setItem("theme", light ? "light" : "dark");
    $('meta[name="theme-color"]').setAttribute("content", light ? "#fbfaf8" : "#0b0b0d");
  });

  /* ---------- Nav: scrolled state + mobile menu ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const menuBtn = $("#menuBtn");
  const navLinks = $("#navLinks");
  const setMenu = (open) => {
    navLinks.classList.toggle("open", open);
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  $$("a", navLinks).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) setMenu(false);
  });

  /* ---------- Active nav link on scroll ---------- */
  const linkMap = new Map($$("a[href^='#']", navLinks).map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        $$("a", navLinks).forEach((a) => a.classList.remove("active"));
        const link = linkMap.get(e.target.id);
        if (link && !link.classList.contains("nav-cta")) link.classList.add("active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          // small stagger for siblings in the same grid
          const siblings = $$(".reveal", e.target.parentElement);
          const i = Math.max(0, siblings.indexOf(e.target));
          e.target.style.transitionDelay = Math.min(i * 70, 350) + "ms";
          e.target.classList.add("in");
          ro.unobserve(e.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => ro.observe(el));
  }

  /* ---------- Count-up stats ---------- */
  const counters = $$("[data-count]");
  const countUp = (el) => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now(), dur = 1400;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const co = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach((el) => co.observe(el));

  /* ---------- Card spotlight follows the mouse ---------- */
  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- Project filter ---------- */
  const filters = $$(".filter");
  const projects = $$(".project");
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.toggle("active", b === btn));
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.cat.split(" ").includes(f);
        p.classList.toggle("hide", !show);
        if (show) p.classList.add("in");
      });
    })
  );

  /* ---------- Featured project video ---------- */
  const video = $("#autoSprayVideo");
  if (video) {
    const media = video.parentElement;
    const start = () => {
      media.classList.add("playing");
      video.controls = true;
      video.play();
    };
    $(".pf-play", media).addEventListener("click", start);
    video.addEventListener("play", () => media.classList.add("playing"));
    // pause automatically when scrolled out of view
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && !video.paused) video.pause(); }, { threshold: 0.2 }).observe(video);
  }

  /* ---------- Silent looping demo videos: play only while visible ---------- */
  $$(".autoplay-video").forEach((v) => {
    if (reduceMotion) { v.controls = true; return; }
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => { v.controls = true; });
      else v.pause();
    }, { threshold: 0.35 }).observe(v);
  });

  /* ---------- Contact form (opens email app) ---------- */
  const form = $("#contactForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    const note = $("#formNote");
    if (!ok) { note.textContent = "Please fill in all fields with a valid email."; return; }
    const d = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(`[Portfolio] ${d.type} — ${d.name}`);
    const body = encodeURIComponent(`${d.message}\n\n— ${d.name}\n${d.email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    note.textContent = "Your email app should open now. Thanks for reaching out!";
  });

})();
