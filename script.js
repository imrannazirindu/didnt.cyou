/* didnt.cyou — interactions: cursor, particles, tilt, magnetic, reveal, counters */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Custom cursor ---------- */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  const glow = document.getElementById("cursorGlow");

  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let ringX = mouseX, ringY = mouseY, glowX = mouseX, glowY = mouseY;

  if (finePointer && !reduceMotion) {
    document.body.classList.add("has-cursor");
    requestAnimationFrame(() => document.body.classList.add("cursor-ready"));

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    }, { passive: true });

    document.addEventListener("mousedown", () => ring.classList.add("down"));
    document.addEventListener("mouseup", () => ring.classList.remove("down"));

    const hoverSel = "a, button, input, textarea, .tilt, .feature, .btn";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverSel)) ring.classList.add("hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverSel)) ring.classList.remove("hover");
    });

    const loopCursor = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      glow.style.transform = `translate(${glowX}px, ${glowY}px)`;
      requestAnimationFrame(loopCursor);
    };
    loopCursor();
  }

  /* ---------- Particles canvas ---------- */
  const canvas = document.getElementById("particles");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, particles = [];
    const COUNT = Math.min(120, Math.floor((innerWidth * innerHeight) / 13000));
    const colors = ["62,242,255", "139,92,255", "255,79,216"];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const make = () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      z: Math.random() * 0.8 + 0.2,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25 - 0.05,
      r: Math.random() * 1.8 + 0.4,
      c: colors[(Math.random() * colors.length) | 0],
      tw: Math.random() * Math.PI * 2,
    });

    const init = () => { resize(); particles = Array.from({ length: COUNT }, make); };

    const frame = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of particles) {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        p.tw += 0.02;
        // gentle pull away from cursor
        const dx = p.x - mouseX, dy = p.y - mouseY;
        const d2 = dx * dx + dy * dy;
        if (d2 < 22000) {
          const f = (22000 - d2) / 22000;
          p.x += (dx / Math.sqrt(d2 + 1)) * f * 1.2;
          p.y += (dy / Math.sqrt(d2 + 1)) * f * 1.2;
        }
        if (p.x < -10) p.x = innerWidth + 10;
        if (p.x > innerWidth + 10) p.x = -10;
        if (p.y < -10) p.y = innerHeight + 10;
        if (p.y > innerHeight + 10) p.y = -10;

        const alpha = (0.35 + Math.sin(p.tw) * 0.25) * p.z;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.z + 0.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},${alpha})`;
        ctx.shadowBlur = 12 * p.z;
        ctx.shadowColor = `rgba(${p.c},0.9)`;
        ctx.fill();
      }
      // constellation lines between near particles
      ctx.shadowBlur = 0;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = dx * dx + dy * dy;
          if (d < 9000) {
            ctx.strokeStyle = `rgba(62,242,255,${0.12 * (1 - d / 9000)})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(frame);
    };

    init();
    frame();
    window.addEventListener("resize", init);
  }

  /* ---------- Nav state ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
        // count-up any stats inside
        entry.target.querySelectorAll("[data-count]").forEach(countUp);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
  revealEls.forEach((el) => io.observe(el));

  /* ---------- Counters ---------- */
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split(".")[1] || "").length;
    const dur = 1600;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // hero stats animate on load
  setTimeout(() => document.querySelectorAll(".hero-stats [data-count]").forEach(countUp), 900);

  /* ---------- 3D tilt + spotlight ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach((card) => {
      const max = 9;
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * max;
        const ry = (px - 0.5) * max;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        card.style.setProperty("--sx", `${px * 100}%`);
        card.style.setProperty("--sy", `${py * 100}%`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    // spotlight for feature cards (uses --mx/--my via ::after)
    document.querySelectorAll(".feature, .btn").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = el.classList.contains("logo") ? 0.25 : 0.3;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * strength;
        const y = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Hero orb follows pointer ---------- */
  const heroVisual = document.getElementById("heroVisual");
  if (heroVisual && finePointer && !reduceMotion) {
    window.addEventListener("mousemove", (e) => {
      const nx = (e.clientX / innerWidth - 0.5);
      const ny = (e.clientY / innerHeight - 0.5);
      heroVisual.style.transform = `translate3d(${nx * 18}px, ${ny * 14}px, 0)`;
    }, { passive: true });
  }

  /* ---------- Live hero numbers ---------- */
  const visitorEl = document.getElementById("visitorCount");
  const reqEl = document.getElementById("reqStatus");
  if (visitorEl) {
    let visitors = 1284;
    setInterval(() => {
      // drift up or down by a few people at a time, staying in a realistic range
      visitors += Math.round((Math.random() - 0.5) * 16);
      visitors = Math.min(1600, Math.max(900, visitors));
      visitorEl.textContent = visitors.toLocaleString("en-US");
    }, 1500);
  }
  if (reqEl) {
    const statuses = ["200 OK", "200 OK", "200 OK", "304 Not Modified"];
    setInterval(() => {
      const ms = 6 + Math.floor(Math.random() * 28);
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      reqEl.textContent = `${status} · ${ms}ms`;
    }, 1200);
  }

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const setMenu = (open) => {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.classList.toggle("open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
  };
  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formNote");
  const sendBtn = document.getElementById("sendBtn");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      note.className = "form-note";
      note.textContent = "Sending your signal…";
      sendBtn.disabled = true;
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
        note.classList.add("ok");
        note.textContent = "Signal received. Didn't see you coming — but glad you're here.";
        form.reset();
      } catch (err) {
        note.classList.add("err");
        note.textContent = err.message || "Could not send. Please try again.";
      } finally {
        sendBtn.disabled = false;
      }
    });
  }
})();
