// Scrolling stays native (compositor-smooth, no wheel hijack = no lag). Anchors glide via CSS; this only reveals sections.
(() => {
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) }
  }), { threshold: .1 });
  document.querySelectorAll('.sec:not(.in)').forEach(s => io.observe(s));
})();
