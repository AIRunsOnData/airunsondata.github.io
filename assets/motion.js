// AI Runs on Data: site behaviour. Navigation, search, copy and back-to-top work for everyone;
// the decorative motion is skipped when the visitor prefers reduced motion.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------- Keyboard hint: Ctrl K on Windows/Linux, ⌘K on Mac ----------
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    $$(".kbd-k").forEach((k) => (k.textContent = "\u2318K"));
  }

  // ---------- Scroll progress: top bar and back-to-top ring ----------
  const bar = document.createElement("div");
  bar.className = "progress";
  document.body.prepend(bar);
  const top = $(".to-top");
  const ring = top && $(".ring .fill", top);
  const onScroll = () => {
    const max = root.scrollHeight - root.clientHeight;
    const k = max > 0 ? root.scrollTop / max : 0;
    bar.style.transform = `scaleX(${k})`;
    if (ring) ring.style.strokeDashoffset = String(125.7 * (1 - k));
    if (top) top.classList.toggle("show", root.scrollTop > 600);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top && top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  // ---------- Header: solid on scroll, mega menus, phone sheet ----------
  const hdr = $(".bar");
  const onHdr = () => hdr && hdr.classList.toggle("solid", scrollY > 20);
  addEventListener("scroll", onHdr, { passive: true }); onHdr();
  const megas = $$(".menu > li.has-mega");
  let megaTimer;
  const closeMegas = () => megas.forEach((li) => { li.classList.remove("open"); $("button", li).setAttribute("aria-expanded", "false"); });
  const openMega = (li) => {
    closeMegas(); li.classList.add("open"); $("button", li).setAttribute("aria-expanded", "true");
    $$(".stagger", li).forEach((el, i) => (el.style.transitionDelay = `${0.04 * i}s`));
  };
  for (const li of megas) {
    $("button", li).addEventListener("click", () => (li.classList.contains("open") ? closeMegas() : openMega(li)));
    if (fine) {
      li.addEventListener("pointerenter", () => { clearTimeout(megaTimer); openMega(li); });
      li.addEventListener("pointerleave", () => { megaTimer = setTimeout(closeMegas, 180); });
    }
  }
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu")) closeMegas(); });
  const burger = $(".burger"), sheet = $("#sheet");
  const setSheet = (open) => {
    if (!burger || !sheet) return;
    sheet.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("locked", open);
  };
  burger && burger.addEventListener("click", () => setSheet(!sheet.classList.contains("open")));
  sheet && sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setSheet(false); });
  if (!$("#palette")) addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMegas(); setSheet(false); } });
  addEventListener("resize", () => { if (innerWidth > 900) setSheet(false); });

  // ---------- Copy buttons ----------
  for (const b of $$("[data-copy]")) {
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = "Copied";
        b.classList.add("done");
      } catch {
        b.textContent = "Press Ctrl C";
      }
      setTimeout(() => { b.textContent = "Copy"; b.classList.remove("done"); }, 1800);
    });
  }

  // ---------- Command palette ----------
  const pal = $("#palette");
  const q = $("#pal-q");
  const list = $("#pal-results");
  const count = $("#pal-count");
  let data = null, items = [], sel = 0;
  const ICONS = { Pages: "#", Projects: "&#9670;", Links: "&nearr;" };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const hi = (t, terms) => {
    const words = terms.filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!words.length) return esc(t);
    // one pass over the raw text, so a later word never matches inside an earlier <mark> or an entity
    return t.split(new RegExp(`(${words.join("|")})`, "ig")).map((s, i) => (i % 2 ? `<mark>${esc(s)}</mark>` : esc(s))).join("");
  };
  async function load() {
    if (data) return data;
    try { data = await (await fetch("/assets/search.json")).json(); } catch { data = []; }
    return data;
  }
  function render() {
    const raw = q.value.trim().toLowerCase();
    const terms = raw.split(/\s+/).filter(Boolean);
    let res;
    if (!terms.length) {
      res = data.filter((d) => d.s === "Pages" || d.s === "Projects" || /course overview/.test(d.t));
    } else {
      res = data
        .map((d) => {
          const hay = `${d.t} ${d.s}`.toLowerCase();
          if (!terms.every((w) => hay.includes(w))) return null;
          const t = d.t.toLowerCase();
          let score = 0;
          for (const w of terms) score += t.startsWith(w) ? 3 : t.includes(` ${w}`) ? 2 : t.includes(w) ? 1 : 0;
          if (d.s === "Pages" || d.s === "Projects") score += 1.5;
          return { d, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 40)
        .map((r) => r.d);
    }
    items = res;
    sel = 0;
    if (!res.length) {
      list.innerHTML = `<li class="none">No results for \u201c${esc(q.value)}\u201d</li>`;
      count.textContent = "";
      return;
    }
    const groups = [];
    for (const d of res) {
      let g = groups.find((x) => x.s === d.s);
      if (!g) groups.push((g = { s: d.s, list: [] }));
      g.list.push(d);
    }
    items = groups.flatMap((g) => g.list);
    let i = 0;
    list.innerHTML = groups
      .map((g) => `<li class="grp" role="presentation">${esc(g.s)}</li>` + g.list.map((d) => {
        const ico = ICONS[d.s] || (d.t.match(/^(\d\d)\./) || [, "&#9656;"])[1];
        const ext = /^(https?:|mailto:)/.test(d.u);
        return `<li role="presentation"><a role="option" id="pal-${i}" data-i="${i++}" href="${esc(d.u)}"${ext ? ' rel="noopener"' : ""} aria-selected="false"><span class="ico">${ico}</span><span class="t">${hi(d.t.replace(/^\d\d\.\s/, ""), terms)}</span><span class="go">\u21b5</span></a></li>`;
      }).join(""))
      .join("");
    count.textContent = `${items.length} result${items.length === 1 ? "" : "s"}`;
    mark();
  }
  function mark() {
    $$("a[role=option]", list).forEach((a) => a.setAttribute("aria-selected", String(+a.dataset.i === sel)));
    const cur = $(`#pal-${sel}`);
    if (cur) { cur.scrollIntoView({ block: "nearest" }); q.setAttribute("aria-activedescendant", cur.id); }
  }
  async function openPalette() {
    if (!pal || pal.open) return;
    setSheet(false);
    pal.showModal();
    q.value = "";
    await load();
    render();
    q.focus();
  }
  if (pal) {
    $$("[data-palette]").forEach((b) => b.addEventListener("click", openPalette));
    q.addEventListener("input", render);
    q.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); if (items.length) { sel = (sel + 1) % items.length; mark(); } }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (items.length) { sel = (sel - 1 + items.length) % items.length; mark(); } }
      else if (e.key === "Enter") { const a = $(`#pal-${sel}`); if (a) { e.preventDefault(); a.click(); } }
    });
    list.addEventListener("mousemove", (e) => {
      const a = e.target.closest("a[role=option]");
      if (a && +a.dataset.i !== sel) { sel = +a.dataset.i; mark(); }
    });
    list.addEventListener("click", (e) => { if (e.target.closest("a")) pal.close(); });
    pal.addEventListener("click", (e) => { if (e.target === pal) pal.close(); });
    addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); pal.open ? pal.close() : openPalette(); }
      else if (e.key === "/" && !typing && !pal.open) { e.preventDefault(); openPalette(); }
      else if (e.key === "Escape" && pal.open) { e.preventDefault(); pal.close(); }
      else if (e.key === "Escape") { closeMegas(); setSheet(false); }
    });
  }

  // ---------- About page: highlight the section in view ----------
  const sub = $(".subnav");
  if (sub && "IntersectionObserver" in window) {
    const links = $$("a", sub);
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${e.target.id}`));
      }
    }, { rootMargin: "-35% 0px -60% 0px" });
    links.forEach((a) => { const s = document.getElementById(a.getAttribute("href").slice(1)); s && spy.observe(s); });
  }

  if (reduce) { drawNetwork(true); return; }

  // ---------- Live data network behind the page ----------
  drawNetwork(false);

  // ---------- Cursor light ----------
  if (fine) {
    const glow = document.createElement("div");
    glow.className = "glow";
    document.body.prepend(glow);
    let gx = -9999, gy = -9999, tx = gx, ty = gy, moving = false;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (gx < -999) { gx = tx; gy = ty; }
      if (!moving) { moving = true; requestAnimationFrame(follow); }
    }, { passive: true });
    function follow() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      if (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) requestAnimationFrame(follow); else moving = false;
    }
  }

  // ---------- Hero artwork: slight 3D tilt toward the pointer ----------
  const art = $("[data-parallax]");
  if (art && fine) {
    addEventListener("pointermove", (e) => {
      const r = art.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      art.style.setProperty("--ry", `${(dx * 14).toFixed(2)}deg`);
      art.style.setProperty("--rx", `${(-dy * 10).toFixed(2)}deg`);
    }, { passive: true });
  }

  // ---------- Scroll reveal ----------
  if ("IntersectionObserver" in window) {
    root.classList.add("js");
    const targets = $$(
      "main section:not(.hero) .section-head, main .strip-head, main .tile, main .card, main .panel, main .timeline > li, main .skill-groups > div, main .socials, main .prose > *, main .empty, main .page-head, main .subnav"
    ).filter((el) => !el.closest(".side"));
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    targets.forEach((el, i) => {
      el.classList.add("rv");
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      seen.observe(el);
    });
    addEventListener("transitionend", (e) => {
      const t = e.target;
      if (t.classList && t.classList.contains("rv") && t.classList.contains("in")) {
        t.style.transitionDelay = "";
        t.classList.remove("rv", "in");
      }
    });
  }

  // ---------- Cards: cursor spotlight and a slight 3D tilt ----------
  if (fine) {
    for (const card of $$(".card, .tile")) {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        if (card.tagName === "A" && !card.classList.contains("rv")) {
          const rx = ((y / r.height) - 0.5) * -5, ry = ((x / r.width) - 0.5) * 5;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        }
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    }
  }

  function drawNetwork(still) {
    const canvas = document.createElement("canvas");
    canvas.id = "net";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, nodes = [], packets = [];
    const mouse = { x: -9999, y: -9999 };
    const LINK = 150;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - d / LINK) * 0.22})`;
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
      ctx.fillStyle = "rgba(94, 234, 212, .75)";
      for (const p of nodes) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    }
    size();
    let lastW = innerWidth;
    addEventListener("resize", () => {
      if (innerWidth === lastW) { // height only: keep the nodes, just fit the canvas
        h = innerHeight; const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else { lastW = innerWidth; size(); }
      if (still) frame();
    });
    if (still) { frame(); return; }
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    let running = true;
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
    const loop = () => { if (!running) return; frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
