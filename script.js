(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var nav = document.getElementById("nav");
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("scrolled", window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  if (burger && navLinks) {
    var closeMenu = function () {
      burger.classList.remove("open");
      navLinks.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    };
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  var typed = document.getElementById("typed");
  if (typed) {
    var phrases = [
      "construyo aplicaciones full-stack",
      "React + Django + Node.js",
      "código pensado desde la seguridad",
      "disponible para tu proyecto",
    ];
    var pi = 0, ci = 0, deleting = false;
    var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      typed.textContent = phrases[0];
    } else {
      (function tick() {
        var word = phrases[pi];
        ci += deleting ? -1 : 1;
        typed.textContent = word.slice(0, ci);
        var delay = deleting ? 35 : 75;
        if (!deleting && ci === word.length) { delay = 1800; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
        setTimeout(tick, delay);
      })();
    }
  }

  var filters = document.querySelectorAll(".filter");
  var projects = document.querySelectorAll("#projectGrid .project");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var f = btn.dataset.filter;
      projects.forEach(function (p) {
        var cat = p.dataset.cat;
        var show = f === "all" || cat === f || cat === "all";
        p.style.display = show ? "" : "none";
      });
    });
  });

  var accHeads = document.querySelectorAll(".acc__head");
  accHeads.forEach(function (head) {
    head.addEventListener("click", function () {
      var panel = head.nextElementSibling;
      var isOpen = head.getAttribute("aria-expanded") === "true";
      accHeads.forEach(function (h) {
        h.setAttribute("aria-expanded", "false");
        h.nextElementSibling.style.maxHeight = null;
      });
      if (!isOpen) {
        head.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  var accResizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(accResizeTimer);
    accResizeTimer = setTimeout(function () {
      accHeads.forEach(function (h) {
        if (h.getAttribute("aria-expanded") === "true") {
          var p = h.nextElementSibling;
          p.style.maxHeight = p.scrollHeight + "px";
        }
      });
    }, 120);
  }, { passive: true });

  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  var form = document.getElementById("contactForm");
  var statusEl = document.getElementById("formStatus");
  var submitBtn = document.getElementById("formSubmit");

  if (form && statusEl && submitBtn && window.fetch) {
    var setStatus = function (msg, type) {
      statusEl.textContent = msg;
      statusEl.className = "form__status is-visible is-" + type;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var ajaxUrl = form.action.replace("formsubmit.co/", "formsubmit.co/ajax/");
      submitBtn.setAttribute("aria-busy", "true");
      statusEl.className = "form__status";

      fetch(ajaxUrl, {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      })
        .then(function (res) {
          if (!res.ok) { throw new Error("HTTP " + res.status); }
          form.reset();
          setStatus("¡Mensaje enviado!", "success");
        })
        .catch(function () {
          setStatus(
            "No se pudo enviar. Escríbeme directamente a nicolasnyt22@gmail.com",
            "error"
          );
        })
        .then(function () {
          submitBtn.removeAttribute("aria-busy");
        });
    });
  }
})();

(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var LINK = 145;
  var MOUSE_LINK = 190;
  var MOUSE_REPEL = 120;
  var REPEL_FORCE = 0.7;
  var SPEED_MIN = 0.12;
  var SPEED_MAX = 0.40;
  var MOTION = prefersReduced ? 0.25 : 1;

  function createField(host) {
    var canvas = document.createElement("canvas");
    canvas.className = "cells-canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.insertBefore(canvas, host.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 0, h = 0, dpr = 1;
    var particles = [];
    var mouse = { x: 0, y: 0, active: false };
    var raf = null;
    var visible = true;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    }

    function initParticles() {
      var count = Math.round((w * h) / 17000);
      count = Math.max(28, Math.min(80, count));
      particles = [];
      for (var i = 0; i < count; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = SPEED_MIN + Math.random() * (SPEED_MAX - SPEED_MIN);
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: Math.random() * 1.6 + 1.0
        });
      }
    }

    function clampSpeed(p) {
      var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (sp === 0) { p.vx = SPEED_MIN; return; }
      var target = sp < SPEED_MIN ? SPEED_MIN : (sp > SPEED_MAX ? SPEED_MAX : sp);
      var k = target / sp;
      p.vx *= k;
      p.vy *= k;
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      var i, p;
      for (i = 0; i < particles.length; i++) {
        p = particles[i];

        p.vx += (Math.random() - 0.5) * 0.04;
        p.vy += (Math.random() - 0.5) * 0.04;

        if (mouse.active) {
          var dx = p.x - mouse.x;
          var dy = p.y - mouse.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MOUSE_REPEL && dist > 0.5) {
            var force = (1 - dist / MOUSE_REPEL) * REPEL_FORCE;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        clampSpeed(p);

        p.x += p.vx * MOTION;
        p.y += p.vy * MOTION;

        if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx); }
        else if (p.x > w) { p.x = w; p.vx = -Math.abs(p.vx); }
        if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy); }
        else if (p.y > h) { p.y = h; p.vy = -Math.abs(p.vy); }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(139, 92, 255, 0.85)";
        ctx.fill();
      }

      for (i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var a = particles[i], b = particles[j];
          var ex = a.x - b.x, ey = a.y - b.y;
          var ed = Math.sqrt(ex * ex + ey * ey);
          if (ed < LINK) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = "rgba(139, 92, 255, " + (1 - ed / LINK) * 0.45 + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (mouse.active) {
        for (i = 0; i < particles.length; i++) {
          p = particles[i];
          var mx = p.x - mouse.x, my = p.y - mouse.y;
          var md = Math.sqrt(mx * mx + my * my);
          if (md < MOUSE_LINK) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = "rgba(183, 148, 255, " + (1 - md / MOUSE_LINK) * 0.8 + ")";
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(183, 148, 255, 0.95)";
        ctx.fill();
      }
    }

    function loop() { draw(); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && visible) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    function setFromClient(cx, cy) {
      var rect = host.getBoundingClientRect();
      mouse.x = cx - rect.left;
      mouse.y = cy - rect.top;
      mouse.active = mouse.x >= 0 && mouse.x <= rect.width &&
        mouse.y >= 0 && mouse.y <= rect.height;
    }

    host.addEventListener("mousemove", function (e) { setFromClient(e.clientX, e.clientY); }, { passive: true });
    host.addEventListener("mouseleave", function () { mouse.active = false; }, { passive: true });

    host.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches[0]) {
        setFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    host.addEventListener("touchend", function () { mouse.active = false; }, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0 }).observe(host);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }, { passive: true });

    resize();
    start();
  }

  document.querySelectorAll("[data-cells]").forEach(createField);
})();

(function () {
  "use strict";

  var PROJECTS = {
    "tienda-pyme": {
      title: "Tienda Pyme",
      cat: "E-commerce Full-Stack",
      image: "img/tienda-pyme.jpg",
      url: "tienda-pyme.cl",
      desc: "Plataforma de e-commerce completa pensada para pequeñas y medianas empresas. " +
        "Permite publicar un catálogo profesional, gestionar un carrito inteligente y cobrar " +
        "online de forma segura, todo de extremo a extremo.",
      features: [
        "Catálogo con búsqueda, filtros y página de detalle de producto.",
        "Carrito persistente y checkout con pagos reales vía Stripe (modo test).",
        "API REST construida con Django REST Framework y autenticación JWT.",
        "Frontend en React + TypeScript, diseño responsive y accesible."
      ],
      tech: ["Django REST", "React", "TypeScript", "Stripe", "SQLite", "JWT"],
      code: "https://github.com/nicolas-torres3/tienda-pyme",
      demo: null
    },
    "reservas-bot": {
      title: "Reservas Bot",
      cat: "Bot de WhatsApp con IA",
      image: null,
      desc: "Asistente conversacional de WhatsApp impulsado por IA (Gemini) que gestiona las " +
        "reservas de un negocio de forma automática, acompañado de un panel web en tiempo real " +
        "para que el dueño vea y administre las citas.",
      features: [
        "Conversación natural por WhatsApp entendida con IA (Gemini).",
        "Gestión automática de reservas, horarios y disponibilidad.",
        "Panel web en tiempo real para ver y administrar las citas.",
        "Backend en Node.js con sesión de WhatsApp persistente."
      ],
      tech: ["Node.js", "WhatsApp", "Gemini IA", "WebSocket", "Express"],
      code: "https://github.com/nicolas-torres3/reservas-bot",
      demo: null
    },
    "ts-transporte": {
      title: "T&S Transporte",
      cat: "Landing Corporativa",
      image: "img/ts-transporte.jpg",
      url: "ts-transporte.cl",
      desc: "Landing corporativa para una empresa de transporte de personal en la Región de " +
        "Antofagasta. Diseño oscuro premium centrado en transmitir confianza y convertir " +
        "visitas en contactos comerciales.",
      features: [
        "Diseño oscuro premium, 100% responsive.",
        "Showroom visual de la flota de vehículos.",
        "Contacto directo por WhatsApp y formulario de cotización.",
        "Optimizada para velocidad de carga y SEO básico."
      ],
      tech: ["HTML5", "CSS3", "JavaScript", "Responsive", "FormSubmit"],
      code: "https://github.com/nicolas-torres3/landing-ts-transporte",
      demo: null
    }
  };

  var modal = document.getElementById("projectModal");
  if (!modal) return;

  var media = document.getElementById("modalMedia");
  var img = document.getElementById("modalImg");
  var elUrl = document.getElementById("modalUrl");
  var elScroll = document.getElementById("modalScroll");
  var elCat = document.getElementById("modalCat");
  var elTitle = document.getElementById("modalTitle");
  var elDesc = document.getElementById("modalDesc");
  var elFeatures = document.getElementById("modalFeatures");
  var elTags = document.getElementById("modalTags");
  var elLinks = document.getElementById("modalLinks");
  var closeBtn = modal.querySelector(".modal__close");
  var lastFocused = null;

  var githubIcon = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';

  function build(p) {
    elCat.textContent = p.cat;
    elTitle.textContent = p.title;
    elDesc.textContent = p.desc;

    if (p.image) {
      media.style.display = "";
      elUrl.textContent = p.url || "";
      img.alt = "Captura del proyecto " + p.title;
      img.onerror = function () { media.style.display = "none"; };
      img.src = p.image;
      if (elScroll) elScroll.scrollTop = 0;
    } else {
      media.style.display = "none";
      img.removeAttribute("src");
    }

    elFeatures.innerHTML = "";
    p.features.forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = f;
      elFeatures.appendChild(li);
    });

    elTags.innerHTML = "";
    p.tech.forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = t;
      elTags.appendChild(s);
    });

    elLinks.innerHTML = "";
    if (p.demo) {
      var demo = document.createElement("a");
      demo.href = p.demo;
      demo.target = "_blank";
      demo.rel = "noopener noreferrer";
      demo.className = "is-primary";
      demo.innerHTML = "Ver demo en vivo <span aria-hidden='true'>→</span>";
      elLinks.appendChild(demo);
    }
    var code = document.createElement("a");
    code.href = p.code;
    code.target = "_blank";
    code.rel = "noopener noreferrer";
    code.className = p.demo ? "is-ghost" : "is-primary";
    code.innerHTML = githubIcon + " Ver código";
    elLinks.appendChild(code);
  }

  function open(id) {
    var p = PROJECTS[id];
    if (!p) return;
    build(p);
    lastFocused = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    modal.scrollTop = 0;
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.querySelectorAll("[data-project]").forEach(function (btn) {
    btn.addEventListener("click", function () { open(btn.getAttribute("data-project")); });
  });

  modal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", close);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("open")) close();
  });

  modal.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !modal.classList.contains("open")) return;
    var focusables = modal.querySelectorAll('button, a[href]');
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
