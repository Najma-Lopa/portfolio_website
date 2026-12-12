/* =========================================================
   Story mode animations (GSAP + ScrollTrigger)
   Content stays visible if GSAP fails to load or the visitor
   prefers reduced motion.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Photo fallback */
  const img = $("#sPhoto");
  const noImg = () => $("#introPhoto").classList.add("no-img");
  img.addEventListener("error", noImg);
  if (img.complete && img.naturalWidth === 0) noImg();

  /* Wrap words of the scrub paragraph (also used as fallback styling) */
  const scrub = $("#scrubText");
  scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map((w) => `<span class="sw">${w}</span>`).join(" ");

  /* Chapter dots: active state works with or without GSAP */
  const dots = $$(".s-dots a");
  const chapters = $$(".chapter");
  const dotIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      dots.forEach((d) => d.classList.toggle("active", d.getAttribute("href") === "#" + e.target.id));
      const root = document.documentElement.style;
      root.setProperty("--a1", e.target.dataset.a1);
      root.setProperty("--a2", e.target.dataset.a2);
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  chapters.forEach((c) => dotIO.observe(c));

  if (!window.gsap || !window.ScrollTrigger || reduce) {
    document.documentElement.classList.add("no-gsap");
    $$(".sw").forEach((w) => (w.style.opacity = 1));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scrolling (Lenis) driven by GSAP's ticker so scroll and animations share one frame loop */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* Progress bar */
  gsap.to("#sProgress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

  /* ---------- Prologue ---------- */
  gsap.from(".intro-quote .w", { yPercent: 120, opacity: 0, rotate: 6, duration: 1.1, stagger: 0.08, ease: "expo.out", delay: 0.2 });
  gsap.from(".intro-kicker, .scroll-hint", { opacity: 0, y: 20, duration: 1, delay: 1, stagger: 0.15 });

  const intro = gsap.timeline({
    scrollTrigger: { trigger: "#intro", start: "top top", end: "+=150%", scrub: true, pin: true, anticipatePin: 1 },
  });
  intro
    .to(".scroll-hint, .intro-kicker", { opacity: 0, duration: 0.2 }, 0)
    .to(".intro-quote", { scale: 0.85, yPercent: -20, opacity: 0, duration: 0.6 }, 0)
    .fromTo("#introPhoto", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 1, ease: "power2.inOut" }, 0.15)
    .fromTo("#introPhoto img", { scale: 1.35 }, { scale: 1, duration: 1.1 }, 0.15)
    .from(".intro-name > *", { y: 60, opacity: 0, stagger: 0.12, duration: 0.4 }, 0.8);

  /* ---------- Chapter titles: split into words ---------- */
  $$(".split").forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word"><span>${w}</span></span>`).join(" ");
    gsap.from($$(".word > span", el), {
      yPercent: 110, rotate: 4, duration: 1, stagger: 0.06, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });
  $$(".ch-label").forEach((el) => gsap.from(el, { x: -40, opacity: 0, duration: 0.8, scrollTrigger: { trigger: el, start: "top 90%" } }));

  /* Big outline numbers drift for parallax */
  $$(".ch-num").forEach((n) => gsap.fromTo(n, { yPercent: 30 }, { yPercent: -40, ease: "none", scrollTrigger: { trigger: n.closest(".chapter"), start: "top bottom", end: "bottom top", scrub: true } }));

  /* Generic reveals */
  gsap.set("[data-reveal]", { y: 70, opacity: 0, scale: 0.96 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, scale: 1, duration: 1, stagger: 0.12, ease: "expo.out", overwrite: true }),
    once: true,
  });

  /* Counters */
  $$(".count").forEach((el) => {
    const to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10);
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => (el.textContent = o.v.toFixed(dec)) });
  });

  /* ---------- University: horizontal years (desktop) ---------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    const track = $("#hTrack");
    const dist = () => track.scrollWidth - window.innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: "#hWrap", start: "center center", end: () => "+=" + dist(), scrub: true, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
    });
  });
  mm.add("(max-width: 900px)", () => {
    $$(".year-panel").forEach((p) => gsap.from(p, { x: -60, opacity: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 85%" } }));
  });

  /* CGPA ring scrubs with scroll */
  const arc = $("#cgpaArc"), num = $("#cgpaNum");
  const C = 603.2, target = 3.819 / 4;
  const st = { p: 0 };
  gsap.to(st, {
    p: 1, ease: "power2.out",
    scrollTrigger: { trigger: ".cgpa-big", start: "top 80%", end: "top 30%", scrub: 1 },
    onUpdate: () => {
      arc.style.strokeDashoffset = C * (1 - target * st.p);
      num.textContent = (3.819 * st.p).toFixed(3);
    },
  });
  gsap.from(".medal-row i", { y: -120, rotate: -40, opacity: 0, stagger: 0.18, duration: 1, ease: "bounce.out", scrollTrigger: { trigger: ".medal-row", start: "top 85%" } });

  /* ---------- Research: word-by-word highlight ---------- */
  gsap.to(".scrub-text .sw", {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: "#scrubText", start: "top 75%", end: "bottom 40%", scrub: true },
  });

  /* ---------- Building: stacking cards ---------- */
  const cards = $$(".stack-card");
  cards.forEach((card, i) => {
    if (i === cards.length - 1) return;
    ScrollTrigger.create({ trigger: card, start: "top 12%", endTrigger: cards[cards.length - 1], end: "top 12%", pin: true, pinSpacing: false });
    gsap.to(card, {
      scale: 0.88 + i * 0.015, opacity: 0.35, ease: "none",
      scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 12%", scrub: true },
    });
  });
  cards.forEach((card) => gsap.from(card.querySelector(".sc-ico"), { rotate: -30, scale: 0.5, opacity: 0, scrollTrigger: { trigger: card, start: "top 70%", end: "top 20%", scrub: true } }));

  /* ---------- Leading: marquee rows move with scroll ---------- */
  gsap.fromTo(".m-row.r1", { xPercent: 0 }, { xPercent: -35, ease: "none", scrollTrigger: { trigger: ".m-rows", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".m-row.r2", { xPercent: -35 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".m-rows", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".win i", { scale: 0, rotate: 180, stagger: 0.12, duration: 0.9, ease: "back.out(2)", scrollTrigger: { trigger: ".win-grid", start: "top 85%" } });

  /* ---------- Finale: courses fly in from everywhere ---------- */
  gsap.from("#courseCloud span", {
    x: () => gsap.utils.random(-400, 400), y: () => gsap.utils.random(-200, 300), rotate: () => gsap.utils.random(-60, 60),
    opacity: 0, scale: 0.4, duration: 1.2, ease: "expo.out", stagger: 0.04,
    scrollTrigger: { trigger: "#courseCloud", start: "top 85%" },
  });
  gsap.from(".the-end", { opacity: 0, letterSpacing: "0.6em", duration: 1.6, scrollTrigger: { trigger: ".the-end", start: "top 95%" } });

  /* Dots scroll smoothly to chapters (pins change offsets, so use ScrollTrigger positions) */
  dots.forEach((d) => d.addEventListener("click", (e) => {
    const target = $(d.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const top = target.id === "intro" ? 0 : target.getBoundingClientRect().top + window.scrollY - 40;
    if (lenis) lenis.scrollTo(top, { duration: 1.6 }); else window.scrollTo({ top, behavior: "smooth" });
  }));

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
