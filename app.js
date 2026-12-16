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
  // Tránh tình trạng rớt 1 chữ duy nhất xuống cuối dòng (orphan word)
  function preventOrphan(text) {
    if (typeof text !== "string") return text;
    // Loại bỏ khoảng trắng thừa trước dấu chấm than/hỏi
    const cleaned = text.trim().replace(/\s+([!?.:,;])/g, "$1");
    const words = cleaned.split(/\s+/);
    if (words.length < 4) return cleaned;

    // Gắn 2 từ cuối (hoặc 3 từ cuối nếu từ cuối ngắn <= 6 ký tự) bằng non-breaking space
    const lastWord = words[words.length - 1];
    const joinCount = lastWord.length <= 6 && words.length >= 5 ? 3 : 2;
    const head = words.slice(0, words.length - joinCount).join(" ");
    const tail = words.slice(words.length - joinCount).join("\u00A0");
    return `${head} ${tail}`;
  }

  function setText(id, text, keepTogether) {
    const el = document.getElementById(id);
    if (el && typeof text === "string") {
      el.textContent = keepTogether ? preventOrphan(text) : text;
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
          p.textContent = preventOrphan(text);
          bodyEl.appendChild(p);
        });
      }

      setText("letter-closing", cfg.letter.closing, true);
      renderHearts("letter-hearts", cfg.letter.heartsCount);
    }

    if (cfg.invitation) {
      setText("inv-header", cfg.invitation.header);
      setText("inv-name", cfg.invitation.graduateName);

      const msgEl = document.getElementById("inv-message");
      if (msgEl && Array.isArray(cfg.invitation.messageLines)) {
        msgEl.innerHTML = "";
        cfg.invitation.messageLines.forEach((line, idx) => {
          msgEl.appendChild(document.createTextNode(preventOrphan(line)));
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

      setText("inv-venue", cfg.invitation.venue, true);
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
        const rawVenue = cfg.directions.venueLabel || "";
        venueLink.innerHTML = "";
        const lines = rawVenue.split("\n");
        lines.forEach((line, idx) => {
          venueLink.appendChild(document.createTextNode(line.trim()));
          if (idx < lines.length - 1) {
            venueLink.appendChild(document.createElement("br"));
          }
        });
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
      setText("rsvp-footer-note", cfg.rsvp.footerNote, true);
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
      setText("notes-subtitle", cfg.notes.subtitle, true);

      const listEl = document.getElementById("notes-list");
      if (listEl && Array.isArray(cfg.notes.items)) {
        listEl.innerHTML = "";
        cfg.notes.items.forEach((text) => {
          const li = document.createElement("li");
          li.className = "notes-item";
          li.textContent = preventOrphan(text);
          listEl.appendChild(li);
        });
      }

      setText("notes-closing", cfg.notes.closing, true);
      renderHearts("notes-hearts", cfg.notes.heartsCount);
    }

    if (cfg.wishes) {
      setText("wishes-title", cfg.wishes.title);
      setText("wishes-subtitle", cfg.wishes.subtitle, true);
      setText("wishes-write-btn-text", cfg.wishes.writeButtonText);
      renderHearts("wishes-hearts", cfg.wishes.heartsCount);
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
      if (typeof window.launchCelebrationConfetti === "function") {
        window.launchCelebrationConfetti("envelope");
      }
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
          successText.textContent = preventOrphan(`${name} — ${msgBody}`);
        }
        if (notesBtn) {
          notesBtn.style.display = attendance === "accept" ? "inline-flex" : "none";
        }
        successBox.classList.add("is-visible");
        if (
          attendance === "accept" &&
          typeof window.launchCelebrationConfetti === "function"
        ) {
          window.launchCelebrationConfetti("celebrate");
        }
        if (message && typeof window.prependFriendWish === "function") {
          window.prependFriendWish(message);
        }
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
     6. STARDUST + FLOATING LUXURY BALLOONS + CONFETTI BURSTS
     ========================================================= */
  function setupSparkles() {
    const canvas = document.getElementById("sparkle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let width = 0;
    let height = 0;
    const stars = [];
    const balloons = [];
    const ambientConfetti = [];
    const burstConfetti = [];

    const STAR_COUNT = 30;
    const BALLOON_COUNT = 7;
    const AMBIENT_CONFETTI_COUNT = 18;

    // Luxury champagne, pearl ivory, rose-gold & soft burgundy palette
    const BALLOON_PALETTES = [
      { hi: "rgba(255, 253, 246, 0.72)", mid: "rgba(235, 214, 174, 0.36)", lo: "rgba(180, 148, 98, 0.22)" },
      { hi: "rgba(255, 252, 248, 0.76)", mid: "rgba(246, 238, 224, 0.34)", lo: "rgba(195, 184, 168, 0.2)" },
      { hi: "rgba(255, 240, 236, 0.68)", mid: "rgba(218, 165, 158, 0.32)", lo: "rgba(145, 76, 70, 0.22)" },
      { hi: "rgba(248, 251, 255, 0.68)", mid: "rgba(196, 210, 232, 0.3)", lo: "rgba(116, 134, 168, 0.18)" },
    ];

    const CONFETTI_COLORS = [
      "#f5e1b8", // champagne gold
      "#fff8eb", // pearl ivory
      "#d9b678", // antique gold
      "#e8c2b9", // rose blush
      "#9d423a", // soft burgundy
      "#cfd9eb", // silver mist
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function pickEdgeX() {
      // Ưu tiên mép trái/phải để bong bóng trang trí đẹp mà không che chữ giữa thiệp
      const onLeft = Math.random() < 0.5;
      if (onLeft) {
        return width * (0.04 + Math.random() * 0.2);
      }
      return width * (0.76 + Math.random() * 0.2);
    }

    function createBalloon(randomY) {
      const r = 13 + Math.random() * 12;
      return {
        baseX: pickEdgeX(),
        y: randomY ? Math.random() * (height + 120) - 60 : height + r * 2.8 + Math.random() * 80,
        r,
        vy: -(0.24 + Math.random() * 0.28),
        swayAmp: 6 + Math.random() * 10,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.01,
        stringPhase: Math.random() * Math.PI * 2,
        palette: BALLOON_PALETTES[Math.floor(Math.random() * BALLOON_PALETTES.length)],
      };
    }

    function createAmbientConfetti(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        w: 4.5 + Math.random() * 4.5,
        h: 2.6 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.38,
        vy: 0.42 + Math.random() * 0.52,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.04 + Math.random() * 0.06,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        alpha: 0.52 + Math.random() * 0.34,
      };
    }

    function initAll() {
      stars.length = 0;
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.5 + 0.45,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -(Math.random() * 0.16 + 0.04),
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.025 + 0.012,
        });
      }

      balloons.length = 0;
      for (let i = 0; i < BALLOON_COUNT; i++) {
        balloons.push(createBalloon(true));
      }

      ambientConfetti.length = 0;
      for (let i = 0; i < AMBIENT_CONFETTI_COUNT; i++) {
        ambientConfetti.push(createAmbientConfetti(true));
      }
    }

    function launchCelebrationConfetti(mode) {
      const isGrand = mode === "celebrate";
      const total = isGrand ? 88 : 42;

      for (let i = 0; i < total; i++) {
        const fromLeft = i % 2 === 0;
        const originX = isGrand
          ? fromLeft
            ? width * 0.08
            : width * 0.92
          : width * (0.2 + Math.random() * 0.6);
        const originY = isGrand ? height * 0.72 : height * 0.36;

        const angle = isGrand
          ? fromLeft
            ? -Math.PI * (0.28 + Math.random() * 0.24)
            : -Math.PI * (0.48 + Math.random() * 0.24)
          : -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = isGrand ? 5.2 + Math.random() * 5.8 : 2.2 + Math.random() * 3.8;

        burstConfetti.push({
          x: originX,
          y: originY,
          w: 5 + Math.random() * 5.5,
          h: 3 + Math.random() * 3.2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.11 + Math.random() * 0.05,
          drag: 0.985,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.18,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 0.09 + Math.random() * 0.1,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          life: 1,
          decay: 0.0055 + Math.random() * 0.004,
        });
      }
    }

    window.launchCelebrationConfetti = launchCelebrationConfetti;

    function drawBalloon(b) {
      const cx = b.baseX + Math.sin(b.swayPhase) * b.swayAmp;
      const cy = b.y;
      const rx = b.r * 0.86;
      const ry = b.r * 1.06;

      ctx.save();

      // Delicate wavy ribbon string underneath
      ctx.beginPath();
      ctx.moveTo(cx, cy + ry + 2);
      const s1 = Math.sin(b.stringPhase) * 5;
      const s2 = Math.cos(b.stringPhase * 0.8) * 6;
      ctx.bezierCurveTo(
        cx + s1,
        cy + ry + b.r * 1.1,
        cx - s2,
        cy + ry + b.r * 2.1,
        cx + s1 * 0.6,
        cy + ry + b.r * 3.0
      );
      ctx.strokeStyle = "rgba(252, 245, 232, 0.22)";
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Balloon body with soft 3D radial pearl gradient
      const grad = ctx.createRadialGradient(
        cx - rx * 0.34,
        cy - ry * 0.34,
        rx * 0.08,
        cx,
        cy,
        ry * 1.1
      );
      grad.addColorStop(0, b.palette.hi);
      grad.addColorStop(0.55, b.palette.mid);
      grad.addColorStop(1, b.palette.lo);

      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 250, 242, 0.28)";
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Tiny glossy specular highlight on upper-left of balloon
      ctx.beginPath();
      ctx.ellipse(
        cx - rx * 0.34,
        cy - ry * 0.32,
        rx * 0.16,
        ry * 0.28,
        -0.45,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      ctx.fill();

      // Small knot at bottom
      ctx.beginPath();
      ctx.moveTo(cx - 2.4, cy + ry + 2.4);
      ctx.lineTo(cx + 2.4, cy + ry + 2.4);
      ctx.lineTo(cx, cy + ry - 0.6);
      ctx.closePath();
      ctx.fillStyle = b.palette.mid;
      ctx.fill();

      ctx.restore();
    }

    function drawConfettiPiece(c, alpha) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      const scaleY = Math.cos(c.tilt);
      ctx.scale(1, Math.abs(scaleY) < 0.18 ? 0.18 : scaleY);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      // 1. Twinkling stardust
      for (const p of stars) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -6) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;

        const alpha = 0.18 + ((Math.sin(p.phase) + 1) / 2) * 0.62;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 251, 242, ${alpha.toFixed(2)})`;
        ctx.fill();
      }

      // 2. Floating pearl & champagne balloons
      for (let i = 0; i < balloons.length; i++) {
        const b = balloons[i];
        b.y += b.vy;
        b.swayPhase += b.swaySpeed;
        b.stringPhase += 0.032;

        if (b.y < -b.r * 4.2) {
          balloons[i] = createBalloon(false);
        }
        drawBalloon(b);
      }

      // 3. Gentle falling metallic confetti
      for (let i = 0; i < ambientConfetti.length; i++) {
        const c = ambientConfetti[i];
        c.x += c.vx + Math.sin(c.tilt) * 0.28;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tilt += c.vTilt;

        if (c.y > height + 16) {
          ambientConfetti[i] = createAmbientConfetti(false);
        }
        drawConfettiPiece(c, c.alpha);
      }

      // 4. Celebratory confetti bursts (envelope open & RSVP accept)
      for (let i = burstConfetti.length - 1; i >= 0; i--) {
        const c = burstConfetti[i];
        c.vx *= c.drag;
        c.vy = c.vy * c.drag + c.gravity;
        c.x += c.vx + Math.sin(c.tilt) * 0.4;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tilt += c.vTilt;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > height + 30) {
          burstConfetti.splice(i, 1);
          continue;
        }
        drawConfettiPiece(c, c.life);
      }

      requestAnimationFrame(tick);
    }

    resize();
    initAll();
    tick();

    window.addEventListener("resize", () => {
      resize();
      initAll();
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
     8. 3D PARALLAX TILT & PEARLESCENT SHEEN (MOUSE + PHONE GYRO + TOUCH)
     ========================================================= */
  function setup3DTilt() {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const targets = [];
    let gyroHasData = false;

    function registerCard(el, maxTilt, mobileMaxTilt, isEnvelope) {
      if (!el) return;
      if (!el.querySelector(":scope > .tilt-glare")) {
        const glare = document.createElement("div");
        glare.className = "tilt-glare";
        glare.setAttribute("aria-hidden", "true");
        el.appendChild(glare);
      }

      const item = {
        el,
        maxTilt,
        mobileMaxTilt,
        isEnvelope: Boolean(isEnvelope),
        curX: 0,
        curY: 0,
        tarX: 0,
        tarY: 0,
        glareX: 50,
        glareY: 50,
        active: false,
      };
      targets.push(item);

      const hoverTarget = isEnvelope ? el.closest(".envelope-stage") || el : el;

      function applyPointTilt(clientX, clientY, targetNode, useMobileStrength) {
        if (
          (targetNode &&
            (targetNode.closest(".map-frame-box") ||
              targetNode.closest(".wishes-list"))) ||
          el.contains(document.activeElement)
        ) {
          item.tarX = 0;
          item.tarY = 0;
          item.active = false;
          el.classList.remove("is-tilting");
          scheduleTick();
          return;
        }

        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        const strength = useMobileStrength ? item.mobileMaxTilt : item.maxTilt;

        item.tarY = (px - 0.5) * 2 * strength;
        item.tarX = (0.5 - py) * 2 * strength;
        item.glareX = px * 100;
        item.glareY = py * 100;
        item.active = true;
        el.classList.add("is-tilting");
        scheduleTick();
      }

      function resetTilt() {
        item.tarX = 0;
        item.tarY = 0;
        item.active = false;
        el.classList.remove("is-tilting");
        scheduleTick();
      }

      // Desktop mouse tilt
      hoverTarget.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        applyPointTilt(e.clientX, e.clientY, e.target, false);
      });

      hoverTarget.addEventListener("pointerleave", resetTilt);

      // Touch-drag fallback tilt (hoạt động mượt ngay cả khi không có cảm biến nghiêng)
      hoverTarget.addEventListener(
        "touchmove",
        (e) => {
          if (gyroHasData || !e.touches || !e.touches.length) return;
          const t = e.touches[0];
          applyPointTilt(t.clientX, t.clientY, e.target, true);
        },
        { passive: true }
      );

      hoverTarget.addEventListener(
        "touchend",
        () => {
          if (!gyroHasData) resetTilt();
        },
        { passive: true }
      );

      el.addEventListener("focusin", resetTilt);
    }

    registerCard(document.querySelector(".envelope-visual"), 9.5, 14, true);
    document
      .querySelectorAll("[data-lace-card]")
      .forEach((card) => registerCard(card, 7.5, 11.5, false));
    registerCard(document.querySelector(".rsvp-card"), 4.5, 6.5, false);

    if (!targets.length) return;

    let rafId = null;

    function tick() {
      let needsMore = false;
      for (const item of targets) {
        const dx = item.tarX - item.curX;
        const dy = item.tarY - item.curY;
        item.curX += dx * 0.14;
        item.curY += dy * 0.14;

        if (Math.abs(dx) > 0.03 || Math.abs(dy) > 0.03) {
          needsMore = true;
        } else {
          item.curX = item.tarX;
          item.curY = item.tarY;
        }

        const isResting =
          !item.active &&
          Math.abs(item.curX) < 0.02 &&
          Math.abs(item.curY) < 0.02;

        if (isResting) {
          item.el.style.transform = "";
        } else {
          const lift = item.isEnvelope ? " translateY(-4px)" : "";
          item.el.style.transform = `rotateX(${item.curX.toFixed(2)}deg) rotateY(${item.curY.toFixed(2)}deg)${lift}`;
          item.el.style.setProperty("--glare-x", `${item.glareX.toFixed(1)}%`);
          item.el.style.setProperty("--glare-y", `${item.glareY.toFixed(1)}%`);
        }
      }

      if (needsMore) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function scheduleTick() {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    // Cảm biến nghiêng điện thoại (Gyroscope) có tự động căn chuẩn tư thế cầm máy
    let gyroBound = false;
    let baseBeta = null;
    let baseGamma = null;

    function bindGyro() {
      if (gyroBound) return;
      gyroBound = true;
      window.addEventListener(
        "deviceorientation",
        (ev) => {
          if (ev.beta == null || ev.gamma == null) return;
          gyroHasData = true;

          // Tự ghi nhận góc cầm ban đầu và bám chậm theo tư thế người dùng
          if (baseBeta === null || baseGamma === null) {
            baseBeta = ev.beta;
            baseGamma = ev.gamma;
          } else {
            baseBeta += (ev.beta - baseBeta) * 0.015;
            baseGamma += (ev.gamma - baseGamma) * 0.015;
          }

          const deltaGamma = ev.gamma - baseGamma;
          const deltaBeta = ev.beta - baseBeta;

          // Nhạy và rõ rệt trong khoảng nghiêng ±20 độ quanh góc cầm tự nhiên
          const normY = Math.max(-1, Math.min(1, deltaGamma / 20));
          const normX = Math.max(-1, Math.min(1, deltaBeta / 20));

          const vh = window.innerHeight || 800;
          for (const item of targets) {
            if (item.el.contains(document.activeElement)) continue;
            const rect = item.el.getBoundingClientRect();
            const inView = rect.bottom > 0 && rect.top < vh;
            if (!inView) continue;

            item.tarY = normY * item.mobileMaxTilt;
            item.tarX = -normX * item.mobileMaxTilt * 0.85;
            item.glareX = 50 + normY * 44;
            item.glareY = 50 + normX * 44;
            item.active = true;
            item.el.classList.add("is-tilting");
          }
          scheduleTick();
        },
        { passive: true }
      );
    }

    if (typeof window.DeviceOrientationEvent !== "undefined") {
      if (typeof window.DeviceOrientationEvent.requestPermission === "function") {
        // iOS 13+ Safari yêu cầu gọi requestPermission đồng bộ trong sự kiện click/touchend
        let iosPermissionRequested = false;
        const requestIosGyro = () => {
          if (iosPermissionRequested) return;
          iosPermissionRequested = true;
          window.DeviceOrientationEvent.requestPermission()
            .then((state) => {
              if (state === "granted") {
                bindGyro();
              }
            })
            .catch(() => {
              iosPermissionRequested = false;
            });
          window.removeEventListener("click", requestIosGyro, true);
          window.removeEventListener("touchend", requestIosGyro, true);
        };
        window.addEventListener("click", requestIosGyro, {
          capture: true,
          passive: true,
        });
        window.addEventListener("touchend", requestIosGyro, {
          capture: true,
          passive: true,
        });
      } else {
        // Android & trình duyệt không cần xin quyền -> kích hoạt ngay
        bindGyro();
      }
    }
  }

  /* =========================================================
     9. LIVE COUNTDOWN TIMER TO CEREMONY
     ========================================================= */
  function setupCountdown() {
    const container = document.getElementById("inv-countdown");
    const grid = document.getElementById("countdown-grid");
    const finishedEl = document.getElementById("countdown-finished");
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");

    if (!container || !grid || !daysEl || !hoursEl || !minutesEl || !secondsEl) {
      return;
    }

    const targetIso =
      cfg.invitation?.countdownTarget || "2026-12-27T13:00:00+07:00";
    const targetMs = new Date(targetIso).getTime();
    if (Number.isNaN(targetMs)) {
      container.style.display = "none";
      return;
    }

    const finishedText =
      cfg.invitation?.countdownFinishedText || "Buổi lễ tốt nghiệp đã bắt đầu!";

    function pad(n) {
      return String(n).padStart(2, "0");
    }

    let timerId = null;

    function update() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        grid.style.display = "none";
        if (finishedEl) {
          finishedEl.textContent = finishedText;
          finishedEl.style.display = "block";
        }
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    }

    update();
    timerId = setInterval(update, 1000);
  }

  /* =========================================================
     10. ANONYMOUS FRIEND WISHES WALL (READ FROM GOOGLE SHEETS)
     ========================================================= */
  function setupWishesWall() {
    const listEl = document.getElementById("wishes-list");
    const writeBtn = document.getElementById("wishes-write-btn");
    const rsvpSection = document.getElementById("section-rsvp");
    if (!listEl) return;

    if (writeBtn && rsvpSection) {
      writeBtn.addEventListener("click", () => {
        rsvpSection.scrollIntoView({ behavior: "smooth", block: "start" });
        const msgInput = document.getElementById("guest-message");
        if (msgInput) {
          setTimeout(() => msgInput.focus({ preventScroll: true }), 650);
        }
      });
    }

    const wishesCfg = cfg.wishes || {};
    const staticItems = Array.isArray(wishesCfg.staticItems)
      ? wishesCfg.staticItems.map((s) => String(s || "").trim()).filter(Boolean)
      : [];

    let currentWishes = [...staticItems];

    function renderWishes(items) {
      listEl.innerHTML = "";
      if (!items.length) {
        const empty = document.createElement("p");
        empty.className = "wishes-status";
        empty.textContent = preventOrphan(
          wishesCfg.emptyText ||
            "Chưa có lời chúc nào được hiển thị. Hãy là người đầu tiên gửi lời chúc đến Ngọc Mỹ nhé!"
        );
        listEl.appendChild(empty);
        renderAllLaceFrames();
        return;
      }

      items.forEach((text) => {
        const div = document.createElement("div");
        div.className = "wish-bubble";
        div.textContent = preventOrphan(text);
        listEl.appendChild(div);
      });
      renderAllLaceFrames();
    }

    window.prependFriendWish = function (text) {
      const cleaned = String(text || "").trim();
      if (!cleaned) return;
      currentWishes = [cleaned, ...currentWishes.filter((w) => w !== cleaned)];
      renderWishes(currentWishes);
    };

    const endpoint = (cfg.rsvp?.endpointUrl || "").trim();
    if (!endpoint || !endpoint.includes("script.google.com")) {
      renderWishes(currentWishes);
      return;
    }

    // Hiển thị trạng thái đang tải
    listEl.innerHTML = "";
    const loading = document.createElement("p");
    loading.className = "wishes-status";
    loading.textContent = wishesCfg.loadingText || "Đang tải lời chúc...";
    listEl.appendChild(loading);

    const getUrl = `${endpoint}${endpoint.includes("?") ? "&" : "?"}t=${Date.now()}`;
    fetch(getUrl, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      redirect: "follow",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.wishes)) {
          const remoteWishes = data.wishes
            .map((w) => String(w || "").trim())
            .filter(Boolean);
          // Kết hợp lời chúc mới nhất từ Google Sheets + lời chúc mẫu (nếu có), lọc trùng
          const merged = [...remoteWishes];
          staticItems.forEach((s) => {
            if (!merged.includes(s)) merged.push(s);
          });
          currentWishes = merged;
        }
        renderWishes(currentWishes);
      })
      .catch(() => {
        renderWishes(currentWishes);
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
    setup3DTilt();
    setupCountdown();
    setupWishesWall();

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
