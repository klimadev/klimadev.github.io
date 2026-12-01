(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const mobileBar = document.getElementById("barra-mobile");
  const tabs = Array.from(document.querySelectorAll(".console-tab"));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  /* Scroll: header border + mobile action bar (rAF throttled) */
  let scrollQueued = false;

  const syncScrollState = () => {
    const y = window.scrollY || 0;
    const viewport = window.innerHeight || 1;
    const pageHeight = document.documentElement.scrollHeight;

    if (header) {
      header.classList.toggle("is-scrolled", y > 12);
    }

    if (mobileBar) {
      const pastHero = y > Math.max(viewport * 0.62, 380);
      const beforeFooter = y + viewport < pageHeight - 24;
      const visible = pastHero && beforeFooter;
      mobileBar.classList.toggle("is-visible", visible);
      mobileBar.setAttribute("aria-hidden", visible ? "false" : "true");
    }

    scrollQueued = false;
  };

  const queueScrollState = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(syncScrollState);
  };

  window.addEventListener("scroll", queueScrollState, { passive: true });
  window.addEventListener("resize", queueScrollState, { passive: true });
  syncScrollState();

  /* Demo console: tabs with roving focus and arrow-key navigation */
  if (tabs.length && panels.every(Boolean)) {
    const activateTab = (activeTab, moveFocus = false) => {
      tabs.forEach((tab, index) => {
        const selected = tab === activeTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[index].hidden = !selected;
      });

      if (moveFocus) activeTab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));

      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;

        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex === null) return;
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      });
    });
  }

  /* Progressive reveal; content remains visible without JS */
  const revealTargets = Array.from(
    document.querySelectorAll(
      ".section-head, .diag-grid, .flow-wrap, .case-copy, .console, .steps .step, .offer, .faq-intro, .faq-list, .final-grid"
    )
  );

  if ("IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach((element) => element.classList.add("reveal"));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  /* Meta Pixel + Clarity custom event on WhatsApp intent */
  const planValues = {
    site: 387,
    sistema: 5847,
    combo: 3487,
    geral: 3487,
    case: 3487,
    sticky: 3487,
    duvida: 0
  };

  const trackedPlans = new Set();

  document.querySelectorAll("[data-plan]").forEach((link) => {
    link.addEventListener("click", () => {
      const plan = link.getAttribute("data-plan");
      if (!plan || trackedPlans.has(plan)) return;
      trackedPlans.add(plan);

      if (typeof window.fbq === "function") {
        window.fbq("track", "Lead", {
          content_name: plan,
          content_category: "oficina_fim_de_ano",
          value: planValues[plan] || 0,
          currency: "BRL"
        });
      }

      if (typeof window.clarity === "function") {
        window.clarity("event", "whatsapp_" + plan);
      }
    });
  });
})();
