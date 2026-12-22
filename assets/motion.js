// Scroll reveal: sections fade up as they come into view. Without JS everything is simply visible.
{
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    const targets = document.querySelectorAll(
      "main section:not(.hero) .section-head, main .card, main .timeline > li, main .chips, main .socials, main .prose > *, main .empty, main .page-head"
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
  }
}
