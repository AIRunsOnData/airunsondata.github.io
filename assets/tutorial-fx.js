// AI Runs on Data: extras for the Starlight tutorials. Reading progress bar, a course label
// above the title, a button for "Start with Lesson 1", soft reveal, and a faint live network.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  // Reading progress
  const bar = document.createElement("div");
  bar.id = "ard-progress";
  document.body.prepend(bar);
  const onScroll = () => {
    const max = root.scrollHeight - root.clientHeight;
    bar.style.transform = `scaleX(${max > 0 ? root.scrollTop / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Course label above the page title: "Python from Scratch · Lesson 12"
  const h1 = document.getElementById("_top");
  const course = (document.querySelector(".site-title") || {}).textContent;
  if (h1 && course) {
    const m = location.pathname.match(/\/(\d\d)-[^/]+\/?$/);
    const k = document.createElement("div");
    k.className = "ard-kicker";
    k.textContent = course.trim() + (m ? ` \u00b7 Lesson ${+m[1]}` : " \u00b7 Course overview");
    h1.before(k);
  }

  // "Start with Lesson 1" becomes a button
  for (const a of document.querySelectorAll(".sl-markdown-content a")) {
    if (/^start with lesson 1$/i.test(a.textContent.trim())) a.classList.add("ard-start");
  }

  if (reduce) return;

  // Soft reveal of lesson blocks as they scroll in
  if ("IntersectionObserver" in window) {
    const els = [...document.querySelectorAll(".sl-markdown-content > *")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => { el.classList.add("ard-rv"); io.observe(el); });
  }

  // Faint live data network behind the page
  const cv = document.createElement("canvas");
  cv.id = "ard-net";
  cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const ctx = cv.getContext("2d");
  let w = 0, h = 0, nodes = [];
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = Array.from({ length: Math.min(60, Math.round((w * h) / 24000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
    }));
  };
  size();
  let lastW = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === lastW) { h = innerHeight; const dpr = Math.min(devicePixelRatio || 1, 2); cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    else { lastW = innerWidth; size(); }
  });
  let on = !document.hidden;
  document.addEventListener("visibilitychange", () => { on = !document.hidden; if (on) requestAnimationFrame(frame); });
  function frame() {
    if (!on) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) { ctx.strokeStyle = `rgba(34,211,238,${(1 - d / 140) * 0.25})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    ctx.fillStyle = "rgba(94,234,212,.7)";
    for (const p of nodes) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, 6.283); ctx.fill(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
