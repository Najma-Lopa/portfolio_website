/* =========================================================
   Najma Akter Lopa · Portfolio scripts
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader ---------- */
  // Intro plays for at least ~1.9s, then fades once the page has loaded (max 4s).
  const introMin = reduceMotion ? 0 : 1900;
  const t0 = performance.now();
  const finishIntro = () => setTimeout(() => document.body.classList.add("loaded"), Math.max(0, introMin - (performance.now() - t0)));
  if (document.readyState === "complete") finishIntro(); else window.addEventListener("load", finishIntro);
  setTimeout(() => document.body.classList.add("loaded"), 4000); // safety net

  /* ---------- Smooth scrolling (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  // In-page links glide to their section (offset for the fixed navbar)
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const target = id === "#" ? null : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = id === "#home" ? 0 : target.getBoundingClientRect().top + window.scrollY - 70;
    if (lenis) lenis.scrollTo(top, { duration: 1.4 }); else window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", id);
  });

  /* ---------- Section titles: split into words for the slide-up reveal ---------- */
  $$(".section-head h2").forEach((h) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
            frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(h);
  });

  /* ---------- Profile photo fallback ---------- */
  const img = $("#profileImg");
  const showFallback = () => img.parentElement.classList.add("no-img");
  if (img) {
    img.addEventListener("error", showFallback);
    if (img.complete && img.naturalWidth === 0) showFallback();
  }

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  const themeBtn = $("#themeToggle");
  const setTheme = (t) => {
    root.setAttribute("data-theme", t);
    themeBtn.innerHTML = t === "dark" ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem("theme", t);
  };
  setTheme(localStorage.getItem("theme") || "dark");
  themeBtn.addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));

  /* ---------- Mobile menu ---------- */
  const menuBtn = $("#menuBtn");
  const navLinks = $("#navLinks");
  menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  $$("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
    })
  );

  /* ---------- Scroll: navbar, progress, active link ---------- */
  const nav = $("#nav");
  const progress = $("#progress");
  const topFab = $("#topFab"), tfFill = $("#tfFill");
  const sections = $$("main section[id]");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pr = h > 0 ? y / h : 0;
    progress.style.width = pr * 100 + "%";
    topFab.classList.toggle("on", y > 600);
    tfFill.style.strokeDashoffset = 131.9 * (1 - pr);
    let current = "";
    sections.forEach((s) => { if (y >= s.offsetTop - 140) current = s.id; });
    $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Typing effect ---------- */
  const words = ["Aspiring CSE Lecturer", "Machine Learning Researcher", "Explainable AI Enthusiast", "Software Developer", "Competitive Programmer"];
  const typed = $("#typed");
  let wi = 0, ci = 0, deleting = false;
  const type = () => {
    const w = words[wi];
    typed.textContent = w.slice(0, ci);
    if (!deleting && ci < w.length) ci++;
    else if (deleting && ci > 0) ci--;
    else if (!deleting) { deleting = true; return setTimeout(type, 1600); }
    else { deleting = false; wi = (wi + 1) % words.length; }
    setTimeout(type, deleting ? 45 : 85);
  };
  if (reduceMotion) typed.textContent = words[0]; else type();

  /* ---------- Reveal on scroll (with stagger) ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const siblings = $$(".reveal", el.parentElement).filter((s) => !s.classList.contains("show"));
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 90, 450) + "ms";
        el.classList.add("show");
        setTimeout(() => (el.style.transitionDelay = ""), 1400);
        io.unobserve(el);
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals || "0", 10);
        const suffix = el.dataset.suffix || "";
        const dur = 1800;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(dec) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countIO.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Skill bars ---------- */
  const barIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("show"); barIO.unobserve(e.target); } }),
    { threshold: 0.3 }
  );
  $$(".skill-card").forEach((el) => barIO.observe(el));

  /* ---------- Publication filter ---------- */
  $$("#pubFilters button").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$("#pubFilters button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      $$("#pubList .pub").forEach((p) => {
        const show = f === "all" || p.dataset.type === f;
        p.classList.toggle("hide", !show);
        if (show) {
          p.classList.add("show");
          p.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "ease-out" });
        }
      });
    })
  );

  /* ---------- 3D tilt (cards + photo) ---------- */
  const canHover = window.matchMedia("(hover: hover)").matches;
  if (canHover && !reduceMotion) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-6px)`;
        card.style.setProperty("--mx", x * 100 + "%");
        card.style.setProperty("--my", y * 100 + "%");
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });

    const photo = $("#tiltPhoto");
    const hero = $(".hero");
    hero.addEventListener("mousemove", (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      photo.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
    });
    hero.addEventListener("mouseleave", () => (photo.style.transform = ""));

    /* Soft glow that follows the mouse (cursor itself lives in cursor.js) */
    const glow = $(".cursor-glow");
    window.addEventListener("mousemove", (e) => { glow.style.transform = `translate(${e.clientX - 190}px, ${e.clientY - 190}px)`; }, { passive: true });
  }

  /* ---------- Particle network background ---------- */
  const canvas = $("#bg-canvas");
  const ctx = canvas.getContext("2d");
  let W, H, particles = [];
  const mouse = { x: -9999, y: -9999 };
  const resize = () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const n = Math.min(55, Math.floor((W * H) / 24000));
    particles = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 0.6,
    }));
  };
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  resize();
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const light = root.getAttribute("data-theme") === "light";
    const rgb = light ? "99,102,241" : "168,85,247";
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dmx = p.x - mouse.x, dmy = p.y - mouse.y, dm = Math.hypot(dmx, dmy);
      if (dm < 120) { p.x += dmx / dm; p.y += dmy / dm; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},0.7)`;
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 115) {
          ctx.strokeStyle = `rgba(${rgb},${(1 - d / 115) * 0.22})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };
  if (!reduceMotion) draw();

  /* ---------- Journey timeline fill ---------- */
  const jLine = $("#journeyLine"), jFill = $("#jFill");
  const jItems = $$("#journeyLine .j-item");
  const onJourney = () => {
    const r = jLine.getBoundingClientRect();
    const mid = window.innerHeight * 0.6;
    const p = Math.min(Math.max((mid - r.top) / r.height, 0), 1);
    jFill.style.height = p * 100 + "%";
    jItems.forEach((it) => it.classList.toggle("lit", it.getBoundingClientRect().top < mid));
  };
  window.addEventListener("scroll", onJourney, { passive: true });
  onJourney();

  /* ---------- Publication detail popup ---------- */
  const modal = $("#pubModal");
  let lastFocus = null;
  const openPub = (pub) => {
    lastFocus = document.activeElement;
    const tag = $(".pub-tag", pub);
    $("#mTag").textContent = tag.textContent;
    $("#mHero").className = "m-hero " + [...tag.classList].filter((c) => c !== "pub-tag").join(" ");
    $("#mIcon").className = "fa-solid " + (pub.dataset.icon || "fa-flask");
    const mImg = $("#mImg");
    if (pub.dataset.img) { mImg.src = pub.dataset.img; mImg.alt = $("h3", pub).textContent; mImg.hidden = false; mImg.onerror = () => (mImg.hidden = true); }
    else { mImg.hidden = true; mImg.removeAttribute("src"); }
    $("#mMeta").innerHTML = $(".pub-meta", pub).innerHTML;
    $("#mTitle").textContent = $("h3", pub).textContent;
    $("#mAuthors").innerHTML = $(".authors", pub).innerHTML;
    $("#mVenue").textContent = $(".venue", pub).textContent;
    $("#mSummary").textContent = pub.dataset.summary || "";
    const links = $$(".pub-link", pub).map((a) => a.outerHTML.replace('class="pub-link"', 'class="btn primary sm"')).join("");
    $("#mLinks").innerHTML = links;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".modal-x", modal).focus();
  };
  const closePub = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };
  $$("#pubList .pub").forEach((pub) => {
    pub.addEventListener("click", (e) => { if (!e.target.closest("a")) openPub(pub); });
  });
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closePub));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) closePub(); });

  /* ---------- Contact form (Formspree, falls back to email app) ---------- */
  const form = $("#contactForm");
  const status = $("#formStatus");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = form.elements;
    const notSetUp = form.action.includes("YOUR_FORM_ID");
    if (notSetUp) {
      const subject = f.subject.value || `Portfolio message from ${f.name.value}`;
      const body = `${f.message.value}\n\n— ${f.name.value} (${f.email.value})`;
      window.location.href = `mailto:najmalopa510@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }
    const btn = $("button[type=submit]", form);
    btn.disabled = true;
    status.className = "form-status";
    status.textContent = "Sending…";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      form.reset();
      status.className = "form-status ok";
      status.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thank you! Your message has been sent.';
    } catch {
      status.className = "form-status err";
      status.innerHTML = 'Sorry, the message could not be sent. Please email <a href="mailto:najmalopa510@gmail.com">najmalopa510@gmail.com</a>.';
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
