export function initProductTourPage() {
  // 1. Sticky Elevator Floor Indicator Scroll Spy (used by building_floors template)
  const floorSections = Array.from(document.querySelectorAll<HTMLElement>("[data-tour-floor]"));
  const elevatorBtns = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-elevator-btn]"));

  const setActiveFloor = (code: string) => {
    elevatorBtns.forEach((btn) => {
      const isAct = btn.dataset.elevatorBtn === code;
      btn.classList.toggle("bg-[#6027ff]", isAct);
      btn.classList.toggle("text-white", isAct);
      btn.classList.toggle("shadow-md", isAct);
      btn.classList.toggle("text-[#eef0f4]/70", !isAct);
    });
  };

  if (floorSections.length > 0 && "IntersectionObserver" in window) {
    const floorObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const code = (entry.target as HTMLElement).dataset.tourFloor;
            if (code) setActiveFloor(code);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );
    floorSections.forEach((sec) => floorObserver.observe(sec));
  }

  // 2. Live Interactive Calculator (- / + stepper + optional add-on checkbox + thermal receipt)
  const calcEl = document.querySelector<HTMLElement>("[data-product-calc]");
  if (calcEl && calcEl.dataset.calcBound !== "true") {
    calcEl.dataset.calcBound = "true";
    let qty = Number(calcEl.dataset.calcQty || "4");
    const min = Number(calcEl.dataset.calcMin || "1");
    const max = Number(calcEl.dataset.calcMax || "100");
    const step = Number(calcEl.dataset.calcStep || "1");
    const unitPrice = Number(calcEl.dataset.calcUnitPrice || "100");
    const extraFee = Number(calcEl.dataset.calcExtraFee || "0");
    const unitCost = Number(calcEl.dataset.calcUnitCost || "50");
    const fixedCost = Number(calcEl.dataset.calcFixedCost || "0");
    const addonPrice = Number(calcEl.dataset.calcAddonPrice || "0");

    const qtyDisplay = calcEl.querySelector<HTMLElement>("[data-calc-qty-display]");
    const line1 = calcEl.querySelector<HTMLElement>("[data-calc-line1]");
    const addonRow = calcEl.querySelector<HTMLElement>("[data-calc-addon-row]");
    const addonAmt = calcEl.querySelector<HTMLElement>("[data-calc-addon-amt]");
    const addonToggle = calcEl.querySelector<HTMLInputElement>("[data-calc-addon-toggle]");
    const totalEl = calcEl.querySelector<HTMLElement>("[data-calc-total]");
    const costEl = calcEl.querySelector<HTMLElement>("[data-calc-cost]");
    const netEl = calcEl.querySelector<HTMLElement>("[data-calc-net]");

    const renderCalc = () => {
      const includeAddon = Boolean(addonToggle?.checked && addonPrice > 0);
      const addonTotal = includeAddon ? qty * addonPrice : 0;
      const subtotal = qty * unitPrice;
      const total = subtotal + extraFee + addonTotal;
      const varCost = qty * unitCost;
      const net = total - varCost - fixedCost;

      if (qtyDisplay) qtyDisplay.textContent = String(qty);
      if (line1) line1.innerHTML = `${qty} &times; $${unitPrice.toLocaleString()}`;
      if (addonRow) addonRow.classList.toggle("hidden", !includeAddon);
      if (addonAmt) addonAmt.textContent = `$${addonTotal.toLocaleString()}`;
      if (totalEl) totalEl.textContent = `$${total.toLocaleString()}`;
      if (costEl) costEl.textContent = `-$${varCost.toLocaleString()}`;
      if (netEl) netEl.textContent = `$${net.toLocaleString()}`;
    };

    calcEl.querySelector("[data-calc-dec]")?.addEventListener("click", () => {
      qty = Math.max(min, qty - step);
      renderCalc();
    });
    calcEl.querySelector("[data-calc-inc]")?.addEventListener("click", () => {
      qty = Math.min(max, qty + step);
      renderCalc();
    });
    addonToggle?.addEventListener("change", renderCalc);
    renderCalc();
  }

  // 3. Interactive Split FAQ Switcher
  const faqWrap = document.querySelector<HTMLElement>("[data-tour-faq]");
  if (faqWrap && faqWrap.dataset.faqBound !== "true") {
    faqWrap.dataset.faqBound = "true";
    const btns = Array.from(faqWrap.querySelectorAll<HTMLButtonElement>("[data-tour-faq-btn]"));
    const qEl = faqWrap.querySelector<HTMLElement>("[data-tour-faq-question]");
    const aEl = faqWrap.querySelector<HTMLElement>("[data-tour-faq-answer]");
    const countEl = faqWrap.querySelector<HTMLElement>("[data-tour-faq-counter]");

    btns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        btns.forEach((b, i) => {
          const isAct = i === idx;
          b.classList.toggle("bg-primary", isAct);
          b.classList.toggle("text-white", isAct);
          b.classList.toggle("border-primary", isAct);
          b.classList.toggle("shadow-md", isAct);
          b.classList.toggle("bg-box-bg", !isAct);
          b.classList.toggle("text-heading-1", !isAct);
          b.classList.toggle("border-box-border", !isAct);
        });
        if (qEl) qEl.textContent = btn.dataset.faqQ || "";
        if (aEl) aEl.textContent = btn.dataset.faqA || "";
        if (countEl) countEl.textContent = `${idx + 1} / ${btns.length}`;
      });
    });
  }
}

if (typeof document !== "undefined") {
  initProductTourPage();
}
