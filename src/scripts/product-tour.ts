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

    const pulseCalcFeedback = () => {
      if (netEl) {
        netEl.classList.remove("scale-110");
        void netEl.offsetWidth;
        netEl.classList.add("transition-transform", "duration-200", "scale-110");
        window.setTimeout(() => netEl.classList.remove("scale-110"), 220);
      }
      const truckMover = calcEl.querySelector<SVGGElement>("[data-calc-truck-mover]");
      if (truckMover) {
        const span = Math.max(1, max - min);
        const ratio = Math.max(0, Math.min(1, (qty - min) / span));
        // Drive smoothly from Start (-22px) -> Park at Live Calc (0px) -> Toward Verified Receipt (+44px)
        const targetX = (-22 + ratio * 66).toFixed(1);
        truckMover.classList.remove("calc-truck-cruise");
        truckMover.style.transition = "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)";
        truckMover.style.transform = `translateX(${targetX}px)`;
      }
    };

    calcEl.querySelector("[data-calc-dec]")?.addEventListener("click", () => {
      qty = Math.max(min, qty - step);
      renderCalc();
      pulseCalcFeedback();
    });
    calcEl.querySelector("[data-calc-inc]")?.addEventListener("click", () => {
      qty = Math.min(max, qty + step);
      renderCalc();
      pulseCalcFeedback();
    });
    addonToggle?.addEventListener("change", () => {
      renderCalc();
      pulseCalcFeedback();
    });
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

  // 4. Interactive Hero View Switcher ("3D Building View" <-> "Dashboard Screenshot")
  document.querySelectorAll<HTMLElement>("[data-hero-view-switcher]").forEach((wrap) => {
    if (wrap.dataset.switchBound === "true") return;
    wrap.dataset.switchBound = "true";
    const tabs = Array.from(wrap.querySelectorAll<HTMLButtonElement>("[data-hero-view-tab]"));
    const panes = Array.from(wrap.querySelectorAll<HTMLElement>("[data-hero-view-pane]"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.heroViewTab || "3d";
        tabs.forEach((b) => {
          const isAct = b.dataset.heroViewTab === target;
          b.classList.toggle("bg-primary", isAct);
          b.classList.toggle("text-white", isAct);
          b.classList.toggle("shadow-md", isAct);
          b.classList.toggle("text-white/70", !isAct);
          b.classList.toggle("hover:text-white", !isAct);
        });
        panes.forEach((p) => {
          p.classList.toggle("hidden", p.dataset.heroViewPane !== target);
        });
      });
    });
  });

  // 5. Interactive Real Spotlight Dashboard (Sidebar Tabs, Real Portal View Toggle, Hover Chart Bars, Row Details & Actions)
  document.querySelectorAll<HTMLElement>("[data-interactive-dashboard]").forEach((dash) => {
    if (dash.dataset.dashBound === "true") return;
    dash.dataset.dashBound = "true";

    // A. Mode Toggle: "Interactive App" <-> "Real Portal View"
    const modeBtns = Array.from(dash.querySelectorAll<HTMLButtonElement>("[data-dash-mode]"));
    const views = Array.from(dash.querySelectorAll<HTMLElement>("[data-dash-view]"));
    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.dashMode || "live";
        modeBtns.forEach((b) => {
          const act = b.dataset.dashMode === mode;
          b.classList.toggle("bg-[#6027ff]", act);
          b.classList.toggle("text-white", act);
          b.classList.toggle("text-[#130c2d]/70", !act);
        });
        views.forEach((v) => v.classList.toggle("hidden", v.dataset.dashView !== mode));
      });
    });

    // B. Clickable Sidebar Workspace Tabs
    const tabBtns = Array.from(dash.querySelectorAll<HTMLButtonElement>("[data-dash-tab]"));
    const panels = Array.from(dash.querySelectorAll<HTMLElement>("[data-dash-panel]"));
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.dashTab || "overview";
        // Ensure Interactive App mode is visible when a sidebar tab is clicked
        modeBtns.forEach((b) => {
          const isLive = b.dataset.dashMode === "live";
          b.classList.toggle("bg-[#6027ff]", isLive);
          b.classList.toggle("text-white", isLive);
          b.classList.toggle("text-[#130c2d]/70", !isLive);
        });
        views.forEach((v) => v.classList.toggle("hidden", v.dataset.dashView !== "live"));

        tabBtns.forEach((b) => {
          const act = b.dataset.dashTab === target;
          b.classList.toggle("bg-[#6027ff]", act);
          b.classList.toggle("text-white", act);
          b.classList.toggle("text-[#130c2d]/75", !act);
        });
        panels.forEach((p) => {
          const show = p.dataset.dashPanel === target;
          p.classList.toggle("hidden", !show);
          if (show) {
            p.classList.remove("jsom-pop-in");
            void p.offsetWidth;
            p.classList.add("jsom-pop-in");
          }
        });
      });
    });

    // C. Hoverable & Clickable Chart Bars with Live Value Readout
    const readout = dash.querySelector<HTMLElement>("[data-dash-chart-readout]");
    dash.querySelectorAll<HTMLButtonElement>("[data-dash-bar]").forEach((bar) => {
      const updateReadout = () => {
        if (!readout) return;
        const lbl = bar.dataset.barLabel || "";
        const val = bar.dataset.barVal || "";
        const sub = bar.dataset.barSub || "";
        readout.textContent = `${lbl}: ${val} • ${sub}`;
      };
      bar.addEventListener("mouseenter", updateReadout);
      bar.addEventListener("focus", updateReadout);
      bar.addEventListener("click", updateReadout);
    });

    // D. Clickable Activity Feed Rows -> Update Detail Inspector
    const rowBtns = Array.from(dash.querySelectorAll<HTMLButtonElement>("[data-dash-activity-row]"));
    const rowDetail = dash.querySelector<HTMLElement>("[data-dash-row-detail]");
    rowBtns.forEach((row) => {
      row.addEventListener("click", () => {
        rowBtns.forEach((r) => {
          r.classList.remove("border-[#6027ff]");
          r.classList.add("border-black/10");
        });
        row.classList.remove("border-black/10");
        row.classList.add("border-[#6027ff]");
        if (rowDetail && row.dataset.rowNote) {
          rowDetail.textContent = row.dataset.rowNote;
        }
      });
    });

    // E. Interactive Demo Buttons inside ZUST Contributions Portal
    dash.querySelector<HTMLButtonElement>('[data-dash-action="pass-preview"]')?.addEventListener("click", () => {
      const toast = dash.querySelector<HTMLElement>("[data-dash-toast]");
      if (!toast) return;
      toast.textContent = "Official ZUST Baidoa Semester 6 Clearance Pass (QR #CS-2026-042) verified & ready for PDF print ✓";
      toast.classList.remove("hidden");
    });
    dash.querySelector<HTMLButtonElement>('[data-dash-action="send-private-ping"]')?.addEventListener("click", () => {
      const toast = dash.querySelector<HTMLElement>("[data-dash-private-toast]");
      if (!toast) return;
      toast.textContent = "Private confirmation sent securely to Student Portal only — never posted to any public WhatsApp group ✓";
      toast.classList.remove("hidden");
    });

    // F. Scroll-Triggered Chart Bar Rise Animation
    const barFills = Array.from(dash.querySelectorAll<HTMLElement>("[data-bar-fill]"));
    if (
      barFills.length > 0 &&
      "IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      barFills.forEach((el) => {
        el.style.height = "8%";
      });
      const chartObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            barFills.forEach((el) => {
              el.style.height = el.dataset.targetHeight || "60%";
            });
            chartObs.disconnect();
          });
        },
        { threshold: 0.25 }
      );
      chartObs.observe(dash);
    }
  });

  // 6. Interactive 3-Stop Forward-Moving Highway Controller (Start Bay -> Park at Dashboard -> Final Report Hub)
  document.querySelectorAll<HTMLElement>("[data-wf-journey]").forEach((journey) => {
    if (journey.dataset.wfBound === "true") return;
    journey.dataset.wfBound = "true";

    const truck = journey.querySelector<SVGGElement>("[data-wf-truck]");
    const statusText = journey.querySelector<HTMLElement>("[data-wf-status-text]");
    const defaultStatus = statusText?.textContent || "";
    const stopBtns = Array.from(journey.querySelectorAll<HTMLButtonElement>("[data-wf-stop]"));
    const section = journey.closest("section");
    const stepCards = section
      ? Array.from(section.querySelectorAll<HTMLElement>("[data-wf-step-card]"))
      : [];
    const stations = Array.from(journey.querySelectorAll<SVGGElement>("[data-wf-station]"));

    const stopOffsets: Record<string, number> = { "0": 0, "1": 268, "2": 528 };

    const driveToStop = (stopId: string) => {
      stopBtns.forEach((b) => {
        const act = b.dataset.wfStop === stopId;
        b.classList.toggle("bg-primary", act);
        b.classList.toggle("text-white", act);
        b.classList.toggle("bg-white/10", !act);
        b.classList.toggle("text-white/80", !act);
      });
      stepCards.forEach((c) => {
        const act = c.dataset.wfStepCard === stopId;
        c.classList.toggle("border-[#6027ff]", act);
        c.classList.toggle("bg-white/10", act);
      });

      if (!truck) return;
      if (stopId === "auto") {
        truck.classList.remove("wf-truck-manual");
        truck.style.transform = "";
        truck.classList.add("wf-truck-auto");
        if (statusText) statusText.textContent = defaultStatus;
        return;
      }

      const x = stopOffsets[stopId] ?? 0;
      truck.classList.remove("wf-truck-auto");
      truck.classList.add("wf-truck-manual");
      truck.style.transform = `translateX(${x}px)`;

      const matchingBtn = stopBtns.find((b) => b.dataset.wfStop === stopId);
      if (statusText && matchingBtn?.dataset.wfNote) {
        statusText.textContent = matchingBtn.dataset.wfNote;
      }
    };

    stopBtns.forEach((btn) => {
      btn.addEventListener("click", () => driveToStop(btn.dataset.wfStop || "auto"));
    });
    stations.forEach((st) => {
      st.addEventListener("click", () => driveToStop(st.dataset.wfStation || "0"));
    });
    stepCards.forEach((card) => {
      card.addEventListener("click", () => driveToStop(card.dataset.wfStepCard || "0"));
      card.addEventListener("mouseenter", () => driveToStop(card.dataset.wfStepCard || "0"));
    });
  });
}

if (typeof document !== "undefined") {
  initProductTourPage();
}
