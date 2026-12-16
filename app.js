(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG || {};
  const guestOverride = window.GUEST_INVITE || null;

  function resolveGuestName() {
    if (guestOverride && typeof guestOverride.name === "string" && guestOverride.name.trim()) {
      return guestOverride.name.trim();
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get("to") || params.get("guest") || "").trim();
      if (q) return q;
    } catch (_) {}
    return "";
  }

  function resolveAssetPath(path) {
    if (!path || typeof path !== "string") return path;
    const base = guestOverride && guestOverride.assetBase ? guestOverride.assetBase : "";
    if (base && path.startsWith("./")) {
      return base + path.slice(2);
    }
    return path;
  }

  /* =========================================================
     1. POPULATE CONTENT FROM config.js
     ========================================================= */
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && typeof text === "string") {
      el.textContent = text;
    }
  }

  function renderHearts(id, count) {
    const el = document.getElementById(id);
    if (!el) return;
    const total = Number(count) || 8;
    el.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const span = document.createElement("span");
      span.textContent = "♥";
      el.appendChild(span);
    }
  }

  function applyConfig() {
    if (cfg.envelope) {
      setText("envelope-line1", cfg.envelope.titleLine1);
      setText("envelope-line2", cfg.envelope.titleLine2);
      setText("envelope-hint-text", cfg.envelope.hintText);
    }

    if (cfg.letter) {
      setText("letter-greeting", cfg.letter.greeting);

      const bodyEl = document.getElementById("letter-body");
      if (bodyEl && Array.isArray(cfg.letter.paragraphs)) {
        bodyEl.innerHTML = "";
        cfg.letter.paragraphs.forEach((text) => {
          const p = document.createElement("p");
          p.textContent = text;
          bodyEl.appendChild(p);
        });
      }

      setText("letter-closing", cfg.letter.closing);
      renderHearts("letter-hearts", cfg.letter.heartsCount);
    }

    if (cfg.invitation) {
      setText("inv-header", cfg.invitation.header);
      setText("inv-name", cfg.invitation.graduateName);

      const msgEl = document.getElementById("inv-message");
      if (msgEl && Array.isArray(cfg.invitation.messageLines)) {
        msgEl.innerHTML = "";
        cfg.invitation.messageLines.forEach((line, idx) => {
          msgEl.appendChild(document.createTextNode(line));
          if (idx < cfg.invitation.messageLines.length - 1) {
            msgEl.appendChild(document.createElement("br"));
          }
        });
      }

      if (cfg.invitation.date) {
        setText("inv-month", cfg.invitation.date.month);
        setText("inv-day-of-week", cfg.invitation.date.dayOfWeek);
        setText("inv-day-number", cfg.invitation.date.dayNumber);
        setText("inv-time", cfg.invitation.date.timeRange);
        setText("inv-year", cfg.invitation.date.year);
      }

      setText("inv-venue", cfg.invitation.venue);
      renderHearts("inv-hearts", cfg.invitation.heartsCount);

      if (cfg.invitation.graduateName) {
        document.title = `Graduation Invitation — ${cfg.invitation.graduateName}`;
      }
    }

    if (cfg.directions) {
      setText("dir-title", cfg.directions.title);
      const iframe = document.getElementById("dir-map-iframe");
      if (iframe && cfg.directions.mapEmbedUrl) {
        iframe.src = cfg.directions.mapEmbedUrl;
      }
      const badge = document.getElementById("dir-map-badge");
      const venueLink = document.getElementById("dir-venue-link");
      if (badge && cfg.directions.mapDirectUrl) {
        badge.href = cfg.directions.mapDirectUrl;
      }
      if (venueLink) {
        venueLink.textContent = cfg.directions.venueLabel || "";
        if (cfg.directions.mapDirectUrl) {
          venueLink.href = cfg.directions.mapDirectUrl;
        }
      }
      const contactLink = document.getElementById("dir-contact-link");
      if (contactLink) {
        if (cfg.directions.contactPhone) {
          setText("dir-contact-label", cfg.directions.contactLabel || "Liên hệ:");
          setText("dir-contact-phone", cfg.directions.contactPhone);
          const cleanTel = cfg.directions.contactPhone.replace(/[^+\d]/g, "");
          contactLink.href = `tel:${cleanTel}`;
          contactLink.style.display = "inline-flex";
        } else {
          contactLink.style.display = "none";
        }
      }
      renderHearts("dir-hearts", cfg.directions.heartsCount);
    }

    if (cfg.rsvp) {
      setText("rsvp-title", cfg.rsvp.title);
      setText("rsvp-name-label", cfg.rsvp.nameLabel);
      setText("rsvp-attendance-label", cfg.rsvp.attendanceLabel);
      setText("rsvp-accept-label", cfg.rsvp.acceptOption?.label);
      setText("rsvp-decline-label", cfg.rsvp.declineOption?.label);
      setText("rsvp-message-label", cfg.rsvp.messageLabel);
      setText("rsvp-submit-btn", cfg.rsvp.submitText);
      setText("rsvp-footer-note", cfg.rsvp.footerNote);
      setText("rsvp-success-title", cfg.rsvp.successTitle);
      setText("rsvp-notes-btn-text", cfg.rsvp.viewNotesButtonText);

      const nameInput = document.getElementById("guest-name");
      if (nameInput && cfg.rsvp.namePlaceholder) {
        nameInput.placeholder = cfg.rsvp.namePlaceholder;
      }
      const msgInput = document.getElementById("guest-message");
      if (msgInput && cfg.rsvp.messagePlaceholder) {
        msgInput.placeholder = cfg.rsvp.messagePlaceholder;
      }
    }

    if (cfg.notes) {
      setText("notes-title", cfg.notes.title);
      setText("notes-subtitle", cfg.notes.subtitle);

      const listEl = document.getElementById("notes-list");
      if (listEl && Array.isArray(cfg.notes.items)) {
        listEl.innerHTML = "";
        cfg.notes.items.forEach((text) => {
          const li = document.createElement("li");
          li.className = "notes-item";
          li.textContent = text;
          listEl.appendChild(li);
        });
      }

      setText("notes-closing", cfg.notes.closing);
      renderHearts("notes-hearts", cfg.notes.heartsCount);
    }

    // Personalize invitation when opened for a specific guest
    const guestName = resolveGuestName();
    if (guestName) {
      const graduate = cfg.invitation?.graduateName || "Ngọc Mỹ";
      document.title = `Thiệp mời tốt nghiệp gửi ${guestName} — ${graduate}`;

      // 1. Envelope personal badge
      const envGuestBadge = document.getElementById("envelope-guest-badge");
      const envGuestName = document.getElementById("envelope-guest-name");
      if (envGuestBadge && envGuestName) {
        envGuestName.textContent = guestName;
        envGuestBadge.style.display = "block";
      }

      // 2. Open Letter personalized greeting
      setText("letter-greeting", `Gửi ${guestName},`);

      // 3. Main Invitation subtle personal line
      const invGuestLine = document.getElementById("inv-guest-line");
      const invGuestName = document.getElementById("inv-guest-name");
      if (invGuestLine && invGuestName) {
        invGuestName.textContent = guestName;
        invGuestLine.style.display = "block";
      }

      // 4. Pre-fill RSVP guest name for 1-tap confirmation
      const rsvpNameInput = document.getElementById("guest-name");
      if (rsvpNameInput && !rsvpNameInput.value) {
        rsvpNameInput.value = guestName;
      }
    }
  }

  /* =========================================================
     2. PROCEDURAL INTRICATE WHITE LACE DOILY SVG FRAME
        Generates true transparent diamond fishnet mesh +
        scalloped outer lace + inner scalloped eyelet paper!
     ========================================================= */
  function buildScallopedRectPath(x, y, w, h, targetStep, cornerCut) {
    const c = cornerCut;
    const horizLen = Math.max(10, w - 2 * c);
    const vertLen = Math.max(10, h - 2 * c);

    const nx = Math.max(4, Math.round(horizLen / targetStep));
    const ny = Math.max(4, Math.round(vertLen / targetStep));
    const dx = horizLen / nx;
    const dy = vertLen / ny;
    const rx = dx / 2;
    const ry = dy / 2;
    const rc = c * 0.78;

    const points = [];
    let d = `M ${(x + c).toFixed(2)} ${y.toFixed(2)}`;

    // Top edge (left -> right, bulging outward up)
    for (let i = 0; i < nx; i++) {
      const xStart = x + c + i * dx;
      const xEnd = xStart + dx;
      d += ` A ${rx.toFixed(2)} ${rx.toFixed(2)} 0 0 1 ${xEnd.toFixed(2)} ${y.toFixed(2)}`;
      points.push({ x: xStart + rx, y: y + 1.2 });
    }

    // Top-right corner scallop
    d += ` A ${rc.toFixed(2)} ${rc.toFixed(2)} 0 0 1 ${(x + w).toFixed(2)} ${(y + c).toFixed(2)}`;
    points.push({ x: x + w - c * 0.35, y: y + c * 0.35 });

    // Right edge (top -> bottom, bulging outward right)
    for (let i = 0; i < ny; i++) {
      const yStart = y + c + i * dy;
      const yEnd = yStart + dy;
      d += ` A ${ry.toFixed(2)} ${ry.toFixed(2)} 0 0 1 ${(x + w).toFixed(2)} ${yEnd.toFixed(2)}`;
      points.push({ x: x + w - 1.2, y: yStart + ry });
    }

    // Bottom-right corner scallop
    d += ` A ${rc.toFixed(2)} ${rc.toFixed(2)} 0 0 1 ${(x + w - c).toFixed(2)} ${(y + h).toFixed(2)}`;
    points.push({ x: x + w - c * 0.35, y: y + h - c * 0.35 });

    // Bottom edge (right -> left, bulging outward down)
    for (let i = 0; i < nx; i++) {
      const xStart = x + w - c - i * dx;
      const xEnd = xStart - dx;
      d += ` A ${rx.toFixed(2)} ${rx.toFixed(2)} 0 0 1 ${xEnd.toFixed(2)} ${(y + h).toFixed(2)}`;
      points.push({ x: xStart - rx, y: y + h - 1.2 });
    }

    // Bottom-left corner scallop
    d += ` A ${rc.toFixed(2)} ${rc.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${(y + h - c).toFixed(2)}`;
    points.push({ x: x + c * 0.35, y: y + h - c * 0.35 });

    // Left edge (bottom -> top, bulging outward left)
    for (let i = 0; i < ny; i++) {
      const yStart = y + h - c - i * dy;
      const yEnd = yStart - dy;
      d += ` A ${ry.toFixed(2)} ${ry.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${yEnd.toFixed(2)}`;
      points.push({ x: x + 1.2, y: yStart - ry });
    }

    // Top-left corner scallop
    d += ` A ${rc.toFixed(2)} ${rc.toFixed(2)} 0 0 1 ${(x + c).toFixed(2)} ${y.toFixed(2)} Z`;
    points.push({ x: x + c * 0.35, y: y + c * 0.35 });

    return { d, eyeletPoints: points };
  }

  function renderLaceFrame(wrapper, index) {
    const svg = wrapper.querySelector(".lace-frame-svg");
    if (!svg) return;

    const W = Math.round(wrapper.offsetWidth);
    const H = Math.round(wrapper.offsetHeight);
    if (W < 80 || H < 80) return;

    const uid = `lace-${index}`;
    const s = Math.min(1.08, Math.max(0.84, W / 385));
    const outerInset = Math.round(17 * s);
    const innerInset = Math.round(36 * s);
    const dotInset = Math.round(45 * s);

    const outerScallop = buildScallopedRectPath(
      outerInset,
      outerInset,
      W - outerInset * 2,
      H - outerInset * 2,
      28 * s,
      9.5 * s
    );

    const innerScallop = buildScallopedRectPath(
      innerInset,
      innerInset,
      W - innerInset * 2,
      H - innerInset * 2,
      15.5 * s,
      5.5 * s
    );

    const eyeletCircles = innerScallop.eyeletPoints
      .map(
        (pt) =>
          `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="2.1" fill="#000000" />`
      )
      .join("");

    const dotRectW = W - dotInset * 2;
    const dotRectH = H - dotInset * 2;

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `
      <defs>
        <!-- Crisp 45-degree white diamond fishnet lace pattern -->
        <pattern id="${uid}-mesh" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M 0 0 L 12 0 M 0 0 L 0 12" fill="none" stroke="rgba(252, 248, 241, 0.92)" stroke-width="1.45" />
        </pattern>

        <!-- Clip for outer scalloped diamond lace mesh -->
        <clipPath id="${uid}-outer-clip">
          <path d="${outerScallop.d}" />
        </clipPath>

        <!-- Mask for inner cream doily with real transparent eyelet pinholes & dotted lace frame -->
        <mask id="${uid}-paper-mask">
          <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" />
          ${eyeletCircles}
          <rect
            x="${dotInset}"
            y="${dotInset}"
            width="${dotRectW}"
            height="${dotRectH}"
            rx="1"
            fill="none"
            stroke="#000000"
            stroke-width="2.1"
            stroke-dasharray="2.1 4.4"
            stroke-linecap="round"
          />
        </mask>

        <!-- Subtle warm ivory paper gradient -->
        <linearGradient id="${uid}-paper-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FEFBF5" />
          <stop offset="55%" stop-color="#FCF7EE" />
          <stop offset="100%" stop-color="#F8F0E3" />
        </linearGradient>
      </defs>

      <!-- Layer 1: Transparent outer diamond fishnet lace -->
      <rect
        x="0"
        y="0"
        width="${W}"
        height="${H}"
        fill="url(#${uid}-mesh)"
        clip-path="url(#${uid}-outer-clip)"
      />

      <!-- Outer scalloped lace stitched border -->
      <path
        d="${outerScallop.d}"
        fill="none"
        stroke="rgba(254, 251, 245, 0.96)"
        stroke-width="2.1"
        stroke-linejoin="round"
      />

      <!-- Subtle double lace thread inside outer scallops -->
      <rect
        x="${innerInset - 3}"
        y="${innerInset - 3}"
        width="${W - (innerInset - 3) * 2}"
        height="${H - (innerInset - 3) * 2}"
        fill="none"
        stroke="rgba(254, 251, 245, 0.55)"
        stroke-width="1"
      />

      <!-- Layer 2: Solid warm ivory inner scalloped lace card with punched transparent eyelets -->
      <path
        d="${innerScallop.d}"
        fill="url(#${uid}-paper-grad)"
        mask="url(#${uid}-paper-mask)"
      />

      <!-- Inner delicate dark stitch accent & hairline frame -->
      <rect
        x="${dotInset}"
        y="${dotInset}"
        width="${dotRectW}"
        height="${dotRectH}"
        rx="1"
        fill="none"
        stroke="rgba(56, 20, 16, 0.25)"
        stroke-width="0.9"
        stroke-dasharray="2.1 4.4"
        stroke-linecap="round"
      />
      <rect
        x="${dotInset + 4.5}"
        y="${dotInset + 4.5}"
        width="${dotRectW - 9}"
        height="${dotRectH - 9}"
        rx="1"
        fill="none"
        stroke="rgba(104, 33, 27, 0.22)"
        stroke-width="0.7"
      />
    `;
  }

  function renderAllLaceFrames() {
    const cards = document.querySelectorAll("[data-lace-card]");
    cards.forEach((card, i) => renderLaceFrame(card, i));
  }

  /* =========================================================
     3. INTERACTIVE ENVELOPE OPENING
     ========================================================= */
  function setupEnvelopeInteraction() {
    const trigger = document.getElementById("envelope-trigger");
    const targetSection =
      document.getElementById("section-letter") ||
      document.getElementById("section-invitation");
    if (!trigger || !targetSection) return;

    function openEnvelope() {
      trigger.classList.add("is-opening");
      setTimeout(() => {
        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => {
          trigger.classList.remove("is-opening");
        }, 700);
      }, 260);
    }

    trigger.addEventListener("click", openEnvelope);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });

    const letterNextBtn = document.getElementById("letter-next-btn");
    const invitationSection = document.getElementById("section-invitation");
    if (letterNextBtn && invitationSection) {
      letterNextBtn.addEventListener("click", () => {
        invitationSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /* =========================================================
     4. SCROLL REVEAL & NAVIGATION DOTS
     ========================================================= */
  function setupObservers() {
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
            }
          });
        },
        { threshold: 0.16 }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }

    const dots = document.querySelectorAll(".section-nav-dot");
    const sections = document.querySelectorAll(".invite-section");

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const targetId = dot.getAttribute("data-target");
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    if ("IntersectionObserver" in window && sections.length && dots.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              dots.forEach((dot) => {
                dot.classList.toggle(
                  "is-active",
                  dot.getAttribute("data-target") === id
                );
              });
            }
          });
        },
        { threshold: 0.45 }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  /* =========================================================
     5. RSVP FORM INTERACTION (Image 4)
     ========================================================= */
  function setupRsvpForm() {
    const form = document.getElementById("rsvp-form");
    const options = document.querySelectorAll(".attendance-option");
    const errorBox = document.getElementById("rsvp-error");
    const submitBtn = document.getElementById("rsvp-submit-btn");
    const successBox = document.getElementById("rsvp-success");
    const successText = document.getElementById("rsvp-success-text");
    const notesBtn = document.getElementById("rsvp-notes-btn");
    const notesSection = document.getElementById("section-notes");
    const resetBtn = document.getElementById("rsvp-reset-btn");

    if (!form) return;

    if (notesBtn && notesSection) {
      notesBtn.addEventListener("click", () => {
        notesSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    function syncSelectedClass() {
      options.forEach((opt) => {
        const radio = opt.querySelector('input[type="radio"]');
        opt.classList.toggle("is-selected", Boolean(radio && radio.checked));
      });
    }

    options.forEach((opt) => {
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) {
        radio.addEventListener("change", () => {
          syncSelectedClass();
          if (errorBox) errorBox.classList.remove("is-visible");
        });
      }
    });

    function showError(msg) {
      if (!errorBox) return;
      errorBox.textContent = msg;
      errorBox.classList.add("is-visible");
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errorBox) errorBox.classList.remove("is-visible");

      const name = (form.guestName.value || "").trim();
      const selectedRadio = form.querySelector('input[name="attendance"]:checked');
      const attendance = selectedRadio ? selectedRadio.value : "";
      const message = (form.message.value || "").trim();

      if (!name) {
        showError("Vui lòng nhập họ tên của bạn.");
        form.guestName.focus();
        return;
      }

      if (!attendance) {
        showError("Vui lòng chọn xác nhận tham dự.");
        return;
      }

      const payload = {
        name,
        attendance,
        attendanceLabel:
          attendance === "accept"
            ? cfg.rsvp?.acceptOption?.label || "Joyfully accepts"
            : cfg.rsvp?.declineOption?.label || "Regretfully declines",
        message,
        submittedAt: new Date().toISOString(),
      };

      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Đang gửi...";

      try {
        const currentCfg = window.INVITATION_CONFIG || cfg;
        const endpoint = (currentCfg.rsvp?.endpointUrl || "").trim();

        if (!endpoint) {
          throw new Error("Chưa cấu hình endpointUrl trong config.js");
        }

        const isGoogleAppsScript = endpoint.includes("script.google.com");
        const response = await fetch(endpoint, {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          redirect: "follow",
          headers: isGoogleAppsScript
            ? { "Content-Type": "text/plain;charset=utf-8" }
            : {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const rawText = await response.text();
        if (isGoogleAppsScript) {
          let result = null;
          try {
            result = JSON.parse(rawText);
          } catch (_) {
            throw new Error("Phản hồi từ Google Apps Script không hợp lệ");
          }
          if (!result || result.ok !== true) {
            throw new Error(result?.error || "Google Sheet không ghi nhận được dữ liệu");
          }
        }

        form.style.display = "none";
        if (successText) {
          const msgBody =
            attendance === "accept"
              ? currentCfg.rsvp?.successAcceptMessage ||
                "Rất mong được đón tiếp bạn trong buổi lễ tốt nghiệp!"
              : currentCfg.rsvp?.successDeclineMessage ||
                "Cảm ơn lời chúc tốt đẹp của bạn!";
          successText.textContent = `${name} — ${msgBody}`;
        }
        if (notesBtn) {
          notesBtn.style.display = attendance === "accept" ? "inline-flex" : "none";
        }
        successBox.classList.add("is-visible");
      } catch (err) {
        console.error("RSVP submit error:", err);
        showError(
          `Không thể gửi phản hồi (${err && err.message ? err.message : "Lỗi mạng"}). Vui lòng thử lại nhé!`
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        syncSelectedClass();
        if (notesBtn) notesBtn.style.display = "none";
        successBox.classList.remove("is-visible");
        form.style.display = "";
      });
    }
  }

  /* =========================================================
     6. SUBTLE TWINKLING STARDUST PARTICLES
     ========================================================= */
  function setupSparkles() {
    const canvas = document.getElementById("sparkle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 38;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.6 + 0.5,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -(Math.random() * 0.18 + 0.04),
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.025 + 0.012,
        });
      }
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -6) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;

        const alpha = 0.18 + ((Math.sin(p.phase) + 1) / 2) * 0.65;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 251, 242, ${alpha.toFixed(2)})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    initParticles();
    tick();

    window.addEventListener("resize", () => {
      resize();
      initParticles();
    });
  }

  /* =========================================================
     7. BACKGROUND VIOLIN MUSIC (ALWAYS ON, HIDDEN CONTROLS)
     ========================================================= */
  function setupMusicPlayer() {
    const audio = document.getElementById("bgm-audio");
    if (!audio) return;

    const musicCfg = cfg.music || {};
    if (musicCfg.enabled === false || !musicCfg.src) {
      audio.removeAttribute("src");
      audio.pause();
      return;
    }

    const resolvedMusicSrc = resolveAssetPath(musicCfg.src);
    if (audio.getAttribute("src") !== resolvedMusicSrc) {
      audio.src = resolvedMusicSrc;
    }
    audio.loop = true;

    const targetVolume =
      typeof musicCfg.volume === "number"
        ? Math.min(1, Math.max(0.05, musicCfg.volume))
        : 0.55;
    const startTime =
      typeof musicCfg.startTime === "number" && musicCfg.startTime > 0
        ? musicCfg.startTime
        : 0;

    let isPlaying = false;
    let hasSeekedStart = false;
    let fadeTimer = null;

    function applyStartTime() {
      if (hasSeekedStart || startTime <= 0) return;
      if (audio.duration && startTime < audio.duration - 5) {
        try {
          audio.currentTime = startTime;
          hasSeekedStart = true;
        } catch (_) {}
      }
    }

    audio.addEventListener("loadedmetadata", applyStartTime);

    function fadeVolumeTo(target, durationMs) {
      if (fadeTimer) clearInterval(fadeTimer);
      const start = audio.volume;
      const steps = 16;
      const stepTime = Math.max(15, Math.round(durationMs / steps));
      let step = 0;
      fadeTimer = setInterval(() => {
        step += 1;
        const progress = Math.min(1, step / steps);
        audio.volume = Math.max(
          0,
          Math.min(1, start + (target - start) * progress)
        );
        if (progress >= 1) {
          clearInterval(fadeTimer);
          fadeTimer = null;
        }
      }, stepTime);
    }

    const unlockEvents = [
      "pointerdown",
      "touchstart",
      "touchend",
      "click",
      "keydown",
    ];

    function detachUnlockListeners() {
      unlockEvents.forEach((evt) => {
        window.removeEventListener(evt, tryAutoPlay, true);
      });
    }

    function tryAutoPlay() {
      if (isPlaying) {
        detachUnlockListeners();
        return;
      }
      applyStartTime();
      audio.muted = false;
      audio.volume = 0.08;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            isPlaying = true;
            applyStartTime();
            fadeVolumeTo(targetVolume, 850);
            detachUnlockListeners();
          })
          .catch(() => {
            // Trình duyệt yêu cầu 1 tương tác đầu tiên (chạm mở phong bì / chạm trang)
          });
      }
    }

    // 1. Thử phát ngay lập tức khi trang vừa mở
    tryAutoPlay();
    audio.addEventListener("canplay", tryAutoPlay, { once: true });

    // 2. Nếu trình duyệt chặn autoplay khi chưa chạm trang,
    //    phát ngay lập tức ở cú chạm đầu tiên (capture phase để chạy đồng bộ với thao tác chạm mở phong bì)
    unlockEvents.forEach((evt) => {
      window.addEventListener(evt, tryAutoPlay, { capture: true, passive: true });
    });

    // 3. Tự tạm dừng khi ẩn tab và phát tiếp khi quay lại trang
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (isPlaying) audio.pause();
      } else if (isPlaying) {
        audio.play().catch(() => {});
      }
    });
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    applyConfig();
    setupEnvelopeInteraction();
    setupObservers();
    setupRsvpForm();
    setupSparkles();
    setupMusicPlayer();

    // Render lace frames after layout & fonts settle
    renderAllLaceFrames();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(renderAllLaceFrames);
    }

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => renderAllLaceFrames());
      document.querySelectorAll("[data-lace-card]").forEach((el) => ro.observe(el));
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderAllLaceFrames, 120);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
