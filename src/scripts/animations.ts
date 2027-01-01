let revealObserver: IntersectionObserver | null = null;
let statsObserver: IntersectionObserver | null = null;
let scrollBound = false;
let pointerGlowBound = false;
let tilt3DBound = false;
let filterAnimBound = false;

/**
 * Automatically tags section headers, hero elements, grid cards, feature rows,
 * FAQ accordions, CTA banners, and footer columns across EVERY page so all
 * pages enjoy smooth JTech-style staggered entrance animations.
 */
function tagPageElementsForAnimation() {
  // 1. Hero copy choreography
  const heroHeading = document.querySelector("section h1");
  if (heroHeading && !heroHeading.hasAttribute("data-jsom-tagged")) {
    heroHeading.setAttribute("data-jsom-tagged", "true");
    heroHeading.classList.add("jsom-reveal");
    heroHeading.setAttribute("data-animate-delay", "40");

    const heroCol = heroHeading.parentElement;
    if (heroCol) {
      Array.from(heroCol.children).forEach((child, idx) => {
        if (child === heroHeading) return;
        const el = child as HTMLElement;
        if (!el.classList.contains("jsom-reveal")) {
          el.classList.add("jsom-reveal");
          el.setAttribute("data-animate-delay", String(120 + idx * 80));
        }
      });
    }
  }

  // 2. Section intro headers (Title + Subtitle + Eyebrow)
  document.querySelectorAll<HTMLElement>("main section").forEach((sec) => {
    const headerBlock = sec.querySelector<HTMLElement>(":scope > div > div.text-center");
    if (headerBlock && !headerBlock.hasAttribute("data-jsom-tagged")) {
      headerBlock.setAttribute("data-jsom-tagged", "true");
      headerBlock.classList.add("jsom-reveal");
    }
  });

  // 3. Staggered cards & interactive spotlight across all grids (including Tour Bento, Features & Services 3D Pillars)
  const gridSelectors = [
    "[data-service-pillars] > *",
    "[data-services-grid] > *",
    "[data-products-hub] > *",
    "[data-products-grid] > *",
    "[data-projects-grid] > *",
    "[data-pricing-grid] > *",
    "[data-highlights-grid] > *",
    "[data-testimonials-grid] > *",
    "[data-blog-layout] > *",
    "[data-figures-bento] > *",
    "[data-talk-switcher] > *",
    "[data-about-cards] > *",
    "[data-bento-grid] > *",
    "[data-team-features] > *",
    "[data-workflow-steps] > *",
    "[data-faq-list] > details",
    "[data-features-list] > li",
  ];

  gridSelectors.forEach((sel) => {
    document.querySelectorAll<HTMLElement>(sel).forEach((el, idx) => {
      if (!el.classList.contains("img-reveal") && !el.classList.contains("jsom-reveal")) {
        el.classList.add("jsom-reveal");
      }
      if (!el.dataset.animateDelay) {
        el.dataset.animateDelay = String((idx % 6) * 75);
      }
      if (el.tagName !== "LI") {
        el.classList.add("jsom-card-glow");
      }
    });
  });

  // 3b. Tour Floor Chapters (Left copy glides from left, Right 3D Cutaway Room glides from right + 3D tilt!)
  document.querySelectorAll<HTMLElement>("[data-tour-floor]").forEach((article) => {
    const cols = Array.from(article.children) as HTMLElement[];
    if (cols[0] && !cols[0].classList.contains("jsom-reveal-left")) {
      cols[0].classList.add("jsom-reveal-left");
      cols[0].dataset.animateDelay = "40";
    }
    if (cols[1] && !cols[1].classList.contains("jsom-reveal-right")) {
      cols[1].classList.add("jsom-reveal-right");
      cols[1].dataset.animateDelay = "140";
    }
  });

  // 3c. Tour Spotlight Dashboard, Calculator, Workflow Skyline, FAQ & Bottom Orbit CTA
  document
    .querySelectorAll<HTMLElement>(
      "[data-interactive-dashboard], [data-workflow-banner], [data-product-calc] > *, [data-tour-faq] > *, [data-cta-orbit]"
    )
    .forEach((el, idx) => {
      if (!el.classList.contains("jsom-reveal")) {
        el.classList.add("jsom-reveal");
        el.dataset.animateDelay = String((idx % 4) * 80);
      }
    });

  // 4. Stats bar, About text column, Features text column, CTA banner, and Footer columns
  document
    .querySelectorAll<HTMLElement>(
      "[data-stats-grid], #cta > div > div, footer > div > div.grid > *"
    )
    .forEach((el, idx) => {
      if (!el.classList.contains("jsom-reveal")) {
        el.classList.add("jsom-reveal");
        el.dataset.animateDelay = String((idx % 4) * 75);
      }
    });
}

function animateCounterElement(el: HTMLElement, rawText: string) {
  const match = rawText.trim().match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return;

  const [, prefix, numStr, suffix] = match;
  const target = Number(numStr);
  if (!Number.isFinite(target) || target <= 0) return;

  const isDecimal = numStr.includes(".");
  const decimals = isDecimal ? (numStr.split(".")[1]?.length || 1) : 0;
  const duration = 1350;
  const start = performance.now();

  const step = (now: number) => {
    const elapsed = Math.min(1, (now - start) / duration);
    // Ease-out quint
    const eased = 1 - Math.pow(1 - elapsed, 4);
    const current = target * eased;
    const formatted = isDecimal ? current.toFixed(decimals) : String(Math.round(current));
    el.textContent = `${prefix}${formatted}${suffix}`;
    if (elapsed < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = rawText;
    }
  };

  window.requestAnimationFrame(step);
}

function bindStatCounters() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const counterContainers = document.querySelectorAll<HTMLElement>(
    "[data-stats-grid], [data-figures-bento]"
  );
  if (counterContainers.length === 0) return;

  if (statsObserver) {
    statsObserver.disconnect();
  }

  const runForContainer = (container: HTMLElement) => {
    if (container.dataset.countersAnimated === "true") return;
    container.dataset.countersAnimated = "true";
    const selector = container.hasAttribute("data-figures-bento")
      ? "[data-figure-counter]"
      : "div > p:first-child";
    container.querySelectorAll<HTMLElement>(selector).forEach((p) => {
      const original = p.dataset.statTarget || p.textContent || "";
      p.dataset.statTarget = original;
      animateCounterElement(p, original);
    });
  };

  if (!("IntersectionObserver" in window)) {
    counterContainers.forEach(runForContainer);
    return;
  }

  statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          runForContainer(target);
          statsObserver?.unobserve(target);
        }
      });
    },
    { threshold: 0.2 }
  );

  counterContainers.forEach((container) => statsObserver?.observe(container));
}

export function refreshImageAnimations() {
  tagPageElementsForAnimation();

  const revealEls = document.querySelectorAll<HTMLElement>(
    "[data-animate-image], .img-reveal, .jsom-reveal, .jsom-reveal-left, .jsom-reveal-right"
  );
  if (revealEls.length === 0) return;

  if (revealObserver) {
    revealObserver.disconnect();
  }

  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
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
    { threshold: 0.1, rootMargin: "0px 0px -28px 0px" }
  );

  revealEls.forEach((el) => {
    if (el.classList.contains("is-visible")) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
      const delay = el.dataset.animateDelay;
      if (delay) el.style.transitionDelay = `${delay}ms`;
      el.classList.add("is-visible");
    } else {
      revealObserver?.observe(el);
    }
  });

  bindStatCounters();
}

function bindScrollAndHeaderEffects() {
  if (scrollBound) return;
  scrollBound = true;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ticking = false;

  const updateOnScroll = () => {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    // 1. Sticky frosted-glass header state
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }

    // 2. Top scroll progress bar & Back-to-Top button
    const progressBar = document.querySelector<HTMLElement>("[data-scroll-progress]");
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
    const topBtn = document.querySelector<HTMLButtonElement>("[data-back-to-top]");
    if (topBtn) {
      const showTop = scrollY > 380;
      topBtn.classList.toggle("hidden", !showTop);
      topBtn.classList.toggle("inline-flex", showTop);
    }

    // 3. Smooth image parallax
    if (!reduceMotion) {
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
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );

  document.querySelector("[data-back-to-top]")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  updateOnScroll();
}

function bindCardPointerSpotlight() {
  if (pointerGlowBound) return;
  pointerGlowBound = true;

  if (!window.matchMedia("(pointer: fine)").matches) return;

  document.addEventListener(
    "pointermove",
    (e) => {
      const card = (e.target as HTMLElement | null)?.closest?.(".jsom-card-glow") as HTMLElement | null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${(e.clientX - rect.left).toFixed(0)}px`);
      card.style.setProperty("--mouse-y", `${(e.clientY - rect.top).toFixed(0)}px`);
    },
    { passive: true }
  );
}

function bindFilterPopAnimations() {
  if (filterAnimBound) return;
  filterAnimBound = true;

  document.addEventListener("click", (e) => {
    const filterBtn = (e.target as HTMLElement | null)?.closest?.(
      "[data-filter-category], [data-product-filter]"
    );
    if (!filterBtn) return;

    window.requestAnimationFrame(() => {
      document
        .querySelectorAll<HTMLElement>("[data-project-card]:not(.hidden), [data-product-card]:not(.hidden)")
        .forEach((card, idx) => {
          card.classList.remove("jsom-pop-in");
          void card.offsetWidth;
          card.style.animationDelay = `${(idx % 6) * 45}ms`;
          card.classList.add("jsom-pop-in");
        });
    });
  });
}

function bind3DMouseTilt() {
  if (tilt3DBound) return;
  tilt3DBound = true;

  if (
    !window.matchMedia("(pointer: fine)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  let activeEl: HTMLElement | null = null;

  const resetEl = (el: HTMLElement | null) => {
    if (!el) return;
    el.style.transform = "";
  };

  document.addEventListener(
    "pointermove",
    (e) => {
      const target = (e.target as HTMLElement | null)?.closest?.("[data-tilt-3d]") as HTMLElement | null;
      if (activeEl && activeEl !== target) {
        resetEl(activeEl);
      }
      activeEl = target;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const maxTilt = Math.min(3, Number(target.dataset.tiltMax || "3"));
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rotY = (px * maxTilt * 2).toFixed(2);
      const rotX = (-py * maxTilt * 2).toFixed(2);

      target.style.willChange = "transform";
      target.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    resetEl(activeEl);
    activeEl = null;
  });
}

export function initPortfolioAnimations() {
  refreshImageAnimations();
  bindScrollAndHeaderEffects();
  bindCardPointerSpotlight();
  bind3DMouseTilt();
  bindFilterPopAnimations();
}

initPortfolioAnimations();
