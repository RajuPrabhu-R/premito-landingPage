gsap.registerPlugin(ScrollTrigger);

    // 1. SMOOTH SCROLL (LENIS)
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        e.preventDefault();
        lenis.scrollTo(anchor.getAttribute("href"));
      });
    });

    // 2. KINETIC SCRAMBLE ENGINE
    const chars = "abcdefghijklmnopqrstuvwxyz()$0123456789";
    function scrambleText(el, finalStr, duration = 650) {
      if (!el || el.dataset.scrambling === "true") return;
      el.dataset.scrambling = "true";
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const revealedCount = Math.floor(progress * finalStr.length);
        let output = "";

        for (let i = 0; i < finalStr.length; i++) {
          if (finalStr[i] === " ") {
            output += " ";
          } else if (i < revealedCount) {
            output += finalStr[i];
          } else {
            output += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        el.textContent = output;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = finalStr;
          el.dataset.scrambling = "false";
        }
      }
      requestAnimationFrame(tick);
    }

    // 3. HERO ENTRANCE CHOREOGRAPHY
    const heroTl = gsap.timeline({ defaults: { ease: "expo.out" } });

    heroTl
      .from(".pill-nav", { y: -40, opacity: 0, duration: 0.9 })
      .from(".hero-line", {
        yPercent: 115,
        duration: 1.1,
        stagger: 0.1
      }, "-=0.55")
      .from(".hero .orbit-wrapper", {
        scale: 0.4,
        opacity: 0,
        rotation: () => gsap.utils.random(-25, 25),
        duration: 1.1,
        stagger: 0.08,
        ease: "back.out(1.4)"
      }, "-=0.85")
      .from(".hero-fade", {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1
      }, "-=0.7");

    const heroScramble = document.getElementById("scrambleWord");
    setTimeout(() => scrambleText(heroScramble, "(move it)", 750), 900);
    setInterval(() => scrambleText(heroScramble, "(move it)", 650), 4200);
    heroScramble.addEventListener("mouseenter", () => scrambleText(heroScramble, "(move it)", 550));

    // Ambient floating loop for orbiting cards
    gsap.utils.toArray(".orbit-card").forEach((card, i) => {
      gsap.to(card, {
        y: i % 2 === 0 ? -12 : 12,
        rotation: `+=${i % 2 === 0 ? 4 : -4}`,
        duration: 2.6 + (i % 3) * 0.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });

    // 4. SMART MORPHING CURSOR, MAGNETIC BUTTONS & MOUSE PARALLAX
    const dot = document.getElementById("cursorDot");
    const dotX = gsap.quickTo(dot, "left", { duration: 0.14, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "top", { duration: 0.14, ease: "power3.out" });

    window.addEventListener("mousemove", (e) => {
      dotX(e.clientX);
      dotY(e.clientY);

      const normX = (e.clientX / window.innerWidth - 0.5) * 45;
      const normY = (e.clientY / window.innerHeight - 0.5) * 45;

      gsap.to(".orbit-wrapper", {
        x: (i) => (i % 2 === 0 ? normX : -normX * 0.85),
        y: (i) => (i % 2 === 0 ? normY : -normY * 0.85),
        duration: 0.9,
        ease: "power2.out"
      });
    });

    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        dot.textContent = el.dataset.cursor;
        dot.classList.add("expanded");
      });
      el.addEventListener("mouseleave", () => {
        dot.textContent = "";
        dot.classList.remove("expanded");
      });
    });

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.28;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
        gsap.to(btn, { x, y, duration: 0.35, ease: "power2.out" });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
      });
    });

    // 5. DIAGONAL 3D PRESET WALL WITH VELOCITY SKEW
    gsap.to(".row-forward", {
      xPercent: -24,
      ease: "none",
      scrollTrigger: {
        trigger: ".preset-wall-section",
        start: "top bottom",
        end: "bottom top",
        scrub: 0.5
      }
    });

    gsap.fromTo(".row-reverse",
      { xPercent: -24 },
      {
        xPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".preset-wall-section",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.5
        }
      }
    );

    gsap.to(".row-forward-slow", {
      xPercent: -16,
      ease: "none",
      scrollTrigger: {
        trigger: ".preset-wall-section",
        start: "top bottom",
        end: "bottom top",
        scrub: 0.5
      }
    });

    let skewProxy = { skew: 0 };
    const setSkew = gsap.quickSetter("#diagonalStage", "skewY", "deg");
    ScrollTrigger.create({
      trigger: ".preset-wall-section",
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const velSkew = gsap.utils.clamp(-5, 5, self.getVelocity() / -350);
        if (Math.abs(velSkew) > Math.abs(skewProxy.skew)) {
          skewProxy.skew = velSkew;
          gsap.to(skewProxy, {
            skew: 0,
            duration: 0.7,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => setSkew(skewProxy.skew)
          });
        }
      }
    });

    // 6. SECTION HEADINGS & COPY REVEAL ON SCROLL
    gsap.utils.toArray(".reveal-title").forEach((title) => {
      gsap.from(title, {
        y: 48,
        opacity: 0,
        duration: 0.95,
        ease: "expo.out",
        scrollTrigger: {
          trigger: title,
          start: "top 85%",
          once: true
        }
      });
    });

    gsap.utils.toArray(".reveal-fade").forEach((el) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });

    // 7. LIVING STICKY EDITOR + RULER PROGRESS + PLAYHEAD SCRUB
    const stepItems = document.querySelectorAll(".step-item");
    const editorImg = document.getElementById("editorPreviewImg");
    const editorLabel = document.getElementById("editorStepLabel");
    const editorCanvas = document.getElementById("editorCanvasArea");
    const typeOverlay = document.getElementById("canvasTypeOverlay");

    gsap.to("#rulerProgress", {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "#stepsCol",
        start: "top 60%",
        end: "bottom 60%",
        scrub: true
      }
    });

    gsap.to("#editorPlayhead", {
      left: "88%",
      ease: "none",
      scrollTrigger: {
        trigger: "#stepsCol",
        start: "top 60%",
        end: "bottom 60%",
        scrub: true
      }
    });

    function activateStep(item) {
      const idx = Number(item.dataset.stepIndex);
      stepItems.forEach((s) => s.classList.remove("active"));
      item.classList.add("active");
      editorLabel.textContent = item.dataset.step;

      gsap.fromTo(
        editorImg,
        { scale: 0.88, opacity: 0.35, y: 10 },
        { scale: 1, opacity: 1, y: 0, duration: 0.48, ease: "back.out(1.4)" }
      );
      editorImg.src = item.dataset.img;

      if (idx === 1) {
        gsap.to(typeOverlay, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.6)" });
      } else {
        gsap.to(typeOverlay, { opacity: 0, scale: 0.85, y: 12, duration: 0.25 });
      }

      if (idx === 2) {
        editorCanvas.classList.add("backdrop-mode");
      } else {
        editorCanvas.classList.remove("backdrop-mode");
      }
    }

    stepItems.forEach((item) => {
      item.addEventListener("click", () => activateStep(item));
      ScrollTrigger.create({
        trigger: item,
        start: "top 58%",
        end: "bottom 58%",
        onEnter: () => activateStep(item),
        onEnterBack: () => activateStep(item)
      });
    });

    // 8. NEW: INTERACTIVE BEFORE / AFTER COMPARISON SLIDER
    const compareStage = document.getElementById("compareStage");
    const compareMotionLayer = document.getElementById("compareMotionLayer");
    const compareDivider = document.getElementById("compareDivider");
    let isDraggingCompare = false;

    function updateComparePosition(clientX) {
      const rect = compareStage.getBoundingClientRect();
      const pct = gsap.utils.clamp(6, 94, ((clientX - rect.left) / rect.width) * 100);
      compareMotionLayer.style.clipPath = `inset(0 0 0 ${pct}%)`;
      compareDivider.style.left = `${pct}%`;
    }

    compareStage.addEventListener("pointerdown", (e) => {
      isDraggingCompare = true;
      updateComparePosition(e.clientX);
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDraggingCompare) return;
      updateComparePosition(e.clientX);
    });

    window.addEventListener("pointerup", () => {
      isDraggingCompare = false;
    });

    // 9. NEW: BENTO GRID STAGGER & STAT COUNTERS
    gsap.from(".bento-reveal", {
      y: 32,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".bento-grid",
        start: "top 82%",
        once: true
      }
    });

    document.querySelectorAll(".stat-num").forEach((numEl) => {
      const target = Number(numEl.dataset.target);
      const counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: numEl,
          start: "top 86%",
          once: true
        },
        onUpdate: () => {
          numEl.textContent = Math.round(counter.val);
        }
      });
    });

    // 10. MCP SEQUENCE BUILDER STAGGER
    gsap.from(".mcp-card", {
      y: 36,
      scale: 0.92,
      opacity: 0,
      duration: 0.75,
      stagger: 0.14,
      ease: "back.out(1.3)",
      scrollTrigger: {
        trigger: "#mcpFrame",
        start: "top 80%",
        once: true
      }
    });

    // 11. 3D SCROLL TILT ON IPHONE MOCKUP
    gsap.fromTo("#iphoneFrame",
      { rotateX: 16, rotateY: -12, y: 50, scale: 0.94 },
      {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".device-section",
          start: "top 85%",
          end: "center center",
          scrub: 0.7
        }
      }
    );

    gsap.from(".p-card", {
      y: 22,
      opacity: 0,
      duration: 0.65,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#iphoneFrame",
        start: "top 72%",
        once: true
      }
    });

    // 12. NEW: PRICING BILLING TOGGLE
    const billingBtns = document.querySelectorAll(".billing-btn");
    const proPriceValue = document.getElementById("proPriceValue");
    const proPricePeriod = document.getElementById("proPricePeriod");

    billingBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        billingBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const isAnnual = btn.dataset.billing === "annual";
        scrambleText(proPriceValue, isAnnual ? "$12" : "$16", 420);
        proPricePeriod.textContent = isAnnual ? "/ month, billed annually" : "/ month";
      });
    });

    // 13. NEW: FAQ ACCORDION
    document.querySelectorAll(".faq-item").forEach((item) => {
      const btn = item.querySelector(".faq-question");
      const answer = item.querySelector(".faq-answer");

      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");

        document.querySelectorAll(".faq-item").forEach((other) => {
          if (other !== item && other.classList.contains("open")) {
            other.classList.remove("open");
            gsap.to(other.querySelector(".faq-answer"), { height: 0, duration: 0.35, ease: "power2.inOut" });
          }
        });

        if (isOpen) {
          item.classList.remove("open");
          gsap.to(answer, { height: 0, duration: 0.35, ease: "power2.inOut" });
        } else {
          item.classList.add("open");
          gsap.set(answer, { height: "auto" });
          gsap.from(answer, { height: 0, duration: 0.4, ease: "power3.out" });
        }
      });
    });

    // 14. CLOSING CTA CONVERGING CARDS & SCRAMBLE
    const closingScramble = document.getElementById("closingScramble");
    ScrollTrigger.create({
      trigger: "#closingCta",
      start: "top 65%",
      once: true,
      onEnter: () => scrambleText(closingScramble, "(moves)", 850)
    });
    closingScramble.addEventListener("mouseenter", () => scrambleText(closingScramble, "(moves)", 550));

    gsap.from(".closing-cta .orbit-wrapper", {
      scale: 0.5,
      opacity: 0,
      duration: 1,
      stagger: 0.12,
      ease: "back.out(1.5)",
      scrollTrigger: {
        trigger: "#closingCta",
        start: "top 75%",
        once: true
      }
    });

    // 15. OVERLAY MENU & SANDBOX MODAL
    let menuOpen = false;
    const menuBtn = document.getElementById("menuBtn");
    menuBtn.addEventListener("click", () => {
      menuOpen = !menuOpen;
      menuBtn.classList.toggle("is-open", menuOpen);
      gsap.to("#overlayMenu", {
        y: menuOpen ? "0%" : "-100%",
        duration: 0.65,
        ease: "expo.inOut"
      });
      if (menuOpen) {
        gsap.fromTo(".menu-link",
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.05, delay: 0.18, ease: "expo.out" }
        );
      }
    });

    document.querySelectorAll(".menu-link").forEach((link) => {
      link.addEventListener("click", () => {
        menuOpen = false;
        menuBtn.classList.remove("is-open");
        gsap.to("#overlayMenu", { y: "-100%", duration: 0.5, ease: "expo.inOut" });
      });
    });

    document.querySelectorAll(".open-studio").forEach((btn) => {
      btn.addEventListener("click", () => {
        gsap.to("#studioModalBg", { opacity: 1, pointerEvents: "auto", duration: 0.3 });
        gsap.to("#studioModal", { y: 0, scale: 1, duration: 0.45, ease: "back.out(1.4)" });
      });
    });

    function closeModal() {
      gsap.to("#studioModal", { y: 24, scale: 0.96, duration: 0.25 });
      gsap.to("#studioModalBg", { opacity: 0, pointerEvents: "none", duration: 0.25 });
    }

    document.getElementById("closeStudioModal").addEventListener("click", closeModal);
    document.getElementById("launchNowBtn").addEventListener("click", closeModal);

    document.querySelectorAll(".format-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".format-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });