// The giant MacBook's run (src/components/Laptop.astro): where the browser can't drive its
// keyframes by the scroll, the run's progress goes into --lp once a frame while it's in view,
// and its CSS holds every keyframe at that point. Nothing else is restyled.
export function lapRun() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const run = document.querySelector<HTMLElement>(".lap-run")!;
  if (!CSS.supports("animation-timeline: view()") && !reduce.matches) {
    let near = false, raf = 0;
    const step = () => {
      raf = 0;
      const r = run.getBoundingClientRect(), span = r.height - innerHeight;
      run.style.setProperty("--lp", String(span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0));
    };
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) step(); }).observe(run);
    addEventListener("scroll", () => { if (near && !raf) raf = requestAnimationFrame(step); }, { passive: true });
  }
}
