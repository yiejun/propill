(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Old single-page links (index.html#features etc.) now live on their own pages
  const legacy = {
    "#features": "features.html",
    "#technology": "technology.html",
    "#ai-routes": "ai-routes.html",
    "#benefits": "benefits.html",
  };
  if (legacy[location.hash]) {
    location.replace(legacy[location.hash]);
    return;
  }

  // Nav: shadow on scroll + mobile menu
  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) toggle.click();
    });
  }

  // Reveal on scroll
  const targets = document.querySelectorAll(".reveal, .pill-grid, .facts, .route, .benefit-item");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            if (!entry.target.classList.contains("route")) io.unobserve(entry.target);
          } else if (entry.target.classList.contains("route")) {
            // pause the looping route animation when it leaves the screen
            entry.target.classList.remove("is-in");
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  // Hero phones: gentle 3D tilt that follows the pointer
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".phone").forEach((phone) => {
      const tilt = phone.querySelector(".phone-tilt");
      phone.addEventListener("pointermove", (e) => {
        const r = phone.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty("--ry", `${x * 14}deg`);
        tilt.style.setProperty("--rx", `${y * -10}deg`);
      });
      phone.addEventListener("pointerleave", () => {
        tilt.style.setProperty("--ry", "0deg");
        tilt.style.setProperty("--rx", "0deg");
      });
    });
  }

  // Features: press a blister pocket and the capsule pops
  document.querySelectorAll(".dome").forEach((dome) => {
    dome.addEventListener("click", () => {
      if (reduceMotion) return;
      dome.classList.remove("is-popped");
      void dome.offsetWidth; // restart the animation
      dome.classList.add("is-popped");
    });
    dome.addEventListener("animationend", (e) => {
      if (e.animationName === "pop") dome.classList.remove("is-popped");
    });
  });
})();
