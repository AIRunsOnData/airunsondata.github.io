// AI Runs on Data: page motion. Everything here is decoration: without JS, or with
// reduced motion, the page is fully readable and nothing is hidden.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const root = document.documentElement;

  // ---- Scroll progress bar ----
  const bar = document.createElement("div");
  bar.className = "progress";
  document.body.prepend(bar);
  const onScroll = () => {
    const max = root.scrollHeight - root.clientHeight;
    bar.style.transform = `scaleX(${max > 0 ? root.scrollTop / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- Live data network behind the page ----
  const canvas = document.createElement("canvas");
  canvas.id = "net";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, nodes = [], packets = [];
  const mouse = { x: -9999, y: -9999 };
  const LINK = 150;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(90, Math.round((w * h) / 16000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.4 + 0.6,
    }));
    packets = [];
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
    }
    const links = [];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < LINK) {
          const t = 1 - d / LINK;
          ctx.strokeStyle = `rgba(34, 211, 238, ${t * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          links.push([a, b]);
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 190) {
        ctx.strokeStyle = `rgba(191, 247, 255, ${(1 - md / 190) * 0.45})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    // Data packets: bright dots that travel along a link, like rows moving through a pipeline
    if (links.length && packets.length < 14 && Math.random() < 0.06) {
      const [a, b] = links[(Math.random() * links.length) | 0];
      packets.push({ a, b, t: 0, s: 0.008 + Math.random() * 0.01 });
    }
    packets = packets.filter((k) => (k.t += k.s) < 1);
    for (const k of packets) {
      const x = k.a.x + (k.b.x - k.a.x) * k.t, y = k.a.y + (k.b.y - k.a.y) * k.t;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
      g.addColorStop(0, "rgba(191, 247, 255, .95)"); g.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    }
    for (const p of nodes) {
      ctx.fillStyle = "rgba(94, 234, 212, .75)";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  size();
  addEventListener("resize", size);
  if (reduce) {
    frame();
  } else {
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    let running = true;
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
    const loop = () => { if (!running) return; frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  if (reduce) return;

  // ---- Scroll reveal ----
  if ("IntersectionObserver" in window) {
    root.classList.add("js");
    const targets = document.querySelectorAll(
      "main section:not(.hero) .section-head, main .card, main .stats, main .timeline > li, main .chips, main .socials, main .prose > *, main .empty, main .page-head"
    );
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((el, i) => {
      el.classList.add("rv");
      el.style.transitionDelay = `${(i % 3) * 90}ms`;
      seen.observe(el);
    });
    // Delay only the reveal, not later hover effects
    addEventListener("transitionend", (e) => {
      if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = "";
    });
  }

  // ---- Counters in the stats strip ----
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const run = (el) => {
      const end = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = performance.now(), dur = 1400;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    }, { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  }

  // ---- Cards: cursor spotlight and a slight 3D tilt ----
  if (fine) {
    for (const card of document.querySelectorAll(".card")) {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        if (card.tagName === "A") {
          const rx = ((y / r.height) - 0.5) * -5, ry = ((x / r.width) - 0.5) * 5;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        }
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    }
  }
})();
