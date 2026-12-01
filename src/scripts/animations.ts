let revealObserver: IntersectionObserver | null = null;
let scrollBound = false;

export function refreshImageAnimations() {
  const revealEls = document.querySelectorAll<HTMLElement>("[data-animate-image]");
  if (revealEls.length === 0) return;

  if (revealObserver) {
    revealObserver.disconnect();
  }

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const delay = el.dataset.animateDelay;
          if (delay) el.style.transitionDelay = `${delay}ms`;
          el.classList.add("is-visible");
          revealObserver?.unobserve(el);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      el.classList.add("is-visible");
    } else {
      revealObserver?.observe(el);
    }
  });
}

function bindParallaxScroll() {
  if (scrollBound) return;
  scrollBound = true;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let ticking = false;

  const updateParallax = () => {
    ticking = false;
    const wrappers = document.querySelectorAll<HTMLElement>("[data-parallax-wrapper]");
    const vh = window.innerHeight || 800;

    wrappers.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const speed = Number(el.dataset.parallaxSpeed || "0.06");
      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      const shift = Math.max(-22, Math.min(22, -centerOffset * speed));
      el.style.setProperty("--parallax-y", `${shift.toFixed(1)}px`);
    });
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );

  updateParallax();
}

export function initPortfolioAnimations() {
  refreshImageAnimations();
  bindParallaxScroll();
}

initPortfolioAnimations();
