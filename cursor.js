/* =========================================================
   Custom cursor · shared by index.html and story.html
   Blend-mode ring, glowing dot, comet trail, hover labels,
   magnetic buttons. Mouse devices only; off for reduced motion.
   ========================================================= */
(() => {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;

  const css = `
  html.cx-on, html.cx-on body, html.cx-on a, html.cx-on button, html.cx-on .pub, html.cx-on [data-cursor] { cursor: none !important; }
  html.cx-on input, html.cx-on textarea, html.cx-on select { cursor: text !important; }
  .cx-ring, .cx-dot, .cx-trail { position: fixed; top: 0; left: 0; pointer-events: none; z-index: 100000; border-radius: 50%; will-change: transform; }
  /* Ring: spinning gradient outline + soft glow, readable on dark and light pages */
  .cx-ring {
    width: 46px; height: 46px; margin: -23px 0 0 -23px;
    display: grid; place-items: center;
    background: rgba(168, 85, 247, .08);
    box-shadow: 0 0 0 1px rgba(255,255,255,.25), 0 0 22px rgba(168, 85, 247, .55), inset 0 0 12px rgba(34, 211, 238, .25);
    transition: width .35s cubic-bezier(.2,.8,.2,1), height .35s cubic-bezier(.2,.8,.2,1), margin .35s cubic-bezier(.2,.8,.2,1), background .3s, box-shadow .3s, opacity .3s, border-radius .3s;
  }
  .cx-ring::before {
    content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 2.5px;
    background: conic-gradient(from var(--cx-a, 0deg), #22d3ee, #6366f1, #a855f7, #ec4899, #22d3ee);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
    animation: cx-spin 2.4s linear infinite;
  }
  @property --cx-a { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
  @keyframes cx-spin { to { --cx-a: 360deg; } }
  .cx-ring span { position: relative; font: 800 11px/1 Inter, system-ui, sans-serif; letter-spacing: 1.6px; text-transform: uppercase; color: #fff; opacity: 0; transition: opacity .25s; white-space: nowrap; }
  .cx-ring.hover { width: 72px; height: 72px; margin: -36px 0 0 -36px; background: rgba(168, 85, 247, .18); box-shadow: 0 0 0 1px rgba(255,255,255,.35), 0 0 34px rgba(168, 85, 247, .75), inset 0 0 18px rgba(34, 211, 238, .35); }
  .cx-ring.label { width: 94px; height: 94px; margin: -47px 0 0 -47px; background: linear-gradient(135deg, #6366f1, #a855f7 55%, #22d3ee); box-shadow: 0 14px 34px -8px rgba(168, 85, 247, .9); }
  .cx-ring.label::before { opacity: .0; }
  .cx-ring.label span { opacity: 1; }
  .cx-ring.text { width: 4px; height: 30px; margin: -15px 0 0 -2px; border-radius: 3px; background: linear-gradient(#22d3ee, #a855f7); box-shadow: 0 0 12px rgba(168,85,247,.8); }
  .cx-ring.text::before { opacity: 0; }
  .cx-ring.down { width: 34px; height: 34px; margin: -17px 0 0 -17px; }
  /* Dot: white with difference blend, so it inverts whatever is under it */
  .cx-dot { width: 10px; height: 10px; margin: -5px 0 0 -5px; background: #fff; mix-blend-mode: difference; transition: opacity .25s, width .25s, height .25s, margin .25s; }
  .cx-trail { width: 6px; height: 6px; margin: -3px 0 0 -3px; }
  html.cx-hide .cx-ring, html.cx-hide .cx-dot, html.cx-hide .cx-trail { opacity: 0 !important; }
  html.cx-busy .cx-trail { opacity: 0 !important; }
  html.cx-busy .cx-dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; }
  html.cx-label .cx-dot, html.cx-text .cx-dot { opacity: 0; }
  .cx-spark { position: fixed; pointer-events: none; z-index: 99999; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; box-shadow: 0 0 8px currentColor; }
  `;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  document.documentElement.classList.add("cx-on");

  const ring = document.createElement("div");
  ring.className = "cx-ring";
  ring.innerHTML = "<span></span>";
  const label = ring.firstChild;
  const dot = document.createElement("div");
  dot.className = "cx-dot";
  document.body.append(ring, dot);

  const N = 12;
  const trail = Array.from({ length: N }, (_, i) => {
    const t = document.createElement("div");
    t.className = "cx-trail";
    const k = 1 - i / N;
    t.style.opacity = (k * 0.8).toFixed(2);
    t.style.background = `hsl(${190 + i * 7} 95% 62%)`;
    t.style.boxShadow = `0 0 8px hsl(${190 + i * 7} 95% 62%)`;
    const sz = 3 + k * 6;
    t.style.width = t.style.height = sz + "px";
    t.style.margin = `${-sz / 2}px 0 0 ${-sz / 2}px`;
    document.body.appendChild(t);
    return { el: t, x: -100, y: -100 };
  });

  let mx = -100, my = -100, rx = -100, ry = -100;
  let magnet = null;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
  }, { passive: true });

  const tick = () => {
    let tx = mx, ty = my;
    if (magnet) {
      const r = magnet.getBoundingClientRect();
      tx = r.left + r.width / 2 + (mx - (r.left + r.width / 2)) * 0.25;
      ty = r.top + r.height / 2 + (my - (r.top + r.height / 2)) * 0.25;
    }
    rx += (tx - rx) * 0.2;
    ry += (ty - ry) * 0.2;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    let px = mx, py = my;
    trail.forEach((t) => {
      t.x += (px - t.x) * 0.38;
      t.y += (py - t.y) * 0.38;
      t.el.style.transform = `translate(${t.x}px, ${t.y}px)`;
      px = t.x; py = t.y;
    });
    requestAnimationFrame(tick);
  };
  tick();

  const MAGNETIC = ".btn, .icon-btn, .socials a, .to-top, .filters button, .s-dots a, .magnetic";
  const HOVER = "a, button, .pub, .project, .tilt, [data-cursor]";

  document.addEventListener("mouseover", (e) => {
    const t = e.target;
    const field = t.closest("input, textarea");
    const lab = t.closest("[data-cursor]");
    const hov = t.closest(HOVER);
    ring.classList.toggle("text", !!field);
    ring.classList.toggle("label", !field && !!lab);
    ring.classList.toggle("hover", !field && !lab && !!hov);
    if (lab) label.textContent = lab.dataset.cursor;
    else if (t.closest(".pub") && !t.closest("a")) { ring.classList.remove("hover"); ring.classList.add("label"); label.textContent = "Open"; }
    const H = document.documentElement.classList;
    H.toggle("cx-busy", !field && !!(lab || hov));
    H.toggle("cx-label", ring.classList.contains("label"));
    H.toggle("cx-text", !!field);

    const m = t.closest(MAGNETIC);
    if (m !== magnet) {
      if (magnet) magnet.style.transform = "";
      magnet = m;
    }
  });

  document.addEventListener("mousemove", (e) => {
    if (!magnet) return;
    const r = magnet.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    magnet.style.transform = `translate(${dx * 0.28}px, ${dy * 0.35}px)`;
  }, { passive: true });

  document.addEventListener("mousedown", (e) => {
    ring.classList.add("down");
    burst(e.clientX, e.clientY);
  });
  document.addEventListener("mouseup", () => ring.classList.remove("down"));
  document.documentElement.addEventListener("mouseleave", () => document.documentElement.classList.add("cx-hide"));
  document.documentElement.addEventListener("mouseenter", () => document.documentElement.classList.remove("cx-hide"));

  // Click burst of sparks
  function burst(x, y) {
    const colors = ["#6366f1", "#a855f7", "#22d3ee", "#fbbf24"];
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("span");
      s.className = "cx-spark";
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.background = s.style.color = colors[i % colors.length];
      document.body.appendChild(s);
      const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
      const d = 30 + Math.random() * 30;
      s.animate(
        [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(0)`, opacity: 0 }],
        { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" }
      ).onfinish = () => s.remove();
    }
  }
})();
