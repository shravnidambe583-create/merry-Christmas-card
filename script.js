(() => {
  "use strict";

  /* ---------------------------------------------------------
   * Message presets (index 0-5 matches ?m= in share links)
   * ------------------------------------------------------- */
  const MESSAGES = [
    {
      label: "Cute",
      text: "Sending you a pocket full of twinkle lights, warm hugs, and the sweetest Christmas magic. You make every winter feel a little brighter!",
    },
    {
      label: "Caring",
      text: "I hope you rest your busy heart, eat all the good food, and feel how deeply you are loved. You deserve every happy moment.",
    },
    {
      label: "Cozy",
      text: "May your socks be fuzzy, your mug be full of hot cocoa, and your home glow softly with calm, comfort, and peace this Christmas.",
    },
    {
      label: "Blessing",
      text: "May this Christmas fill your home with grace, good health, and quiet joy, and may the year ahead bring gentle new beginnings.",
    },
    {
      label: "Funny",
      text: "Dear Santa: they tried their best this year—mostly! Wishing you extra cookies, zero stress, and a wonderfully silly Christmas!",
    },
    {
      label: "Friend",
      text: "So grateful for our laughs, late chats, and memories this year. Wishing my favorite human the happiest Christmas and brightest New Year!",
    },
  ];

  const CONFETTI_EMOJIS = ["🎁", "⭐", "🐱", "✨", "❄️", "🎄", "💖", "🐾"];
  const CONFETTI_COLORS = ["#f5c95b", "#ff4d5e", "#25d366", "#38bdf8", "#c084fc", "#ffffff", "#fb923c"];
  const LIGHT_COLORS = ["#ff4d5e", "#ffd166", "#22d3ee", "#4ade80", "#c084fc", "#fb923c"];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
   * DOM references
   * ------------------------------------------------------- */
  const homeScreen = document.getElementById("home-screen");
  const cardScreen = document.getElementById("card-screen");
  const cardForm = document.getElementById("card-form");
  const toInput = document.getElementById("to-input");
  const fromInput = document.getElementById("from-input");
  const toError = document.getElementById("to-error");
  const chipsContainer = document.getElementById("message-chips");
  const chipPreview = document.getElementById("chip-preview");

  const receiverNameEl = document.getElementById("receiver-name");
  const typedMessageEl = document.getElementById("typed-message");
  const senderLineEl = document.getElementById("sender-line");

  const giftBtn = document.getElementById("gift-btn");
  const whatsappBtn = document.getElementById("whatsapp-btn");
  const copyBtn = document.getElementById("copy-btn");
  const newCardBtn = document.getElementById("new-card-btn");

  const starsLayer = document.getElementById("stars-layer");
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  /* ---------------------------------------------------------
   * State
   * ------------------------------------------------------- */
  let selectedIndex = 0;
  let currentCard = { to: "", from: "", m: 0 };
  let typeTimer = null;
  let autoOpenTimer = null;
  let autoCloseTimer = null;
  let copyResetTimer = null;

  /* ---------------------------------------------------------
   * Sky atmosphere: 90 twinkling stars + blinking card lights
   * ------------------------------------------------------- */
  function buildStars() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 90; i++) {
      const star = document.createElement("span");
      star.className = "star";
      const size = 1.2 + Math.random() * 2.4;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty("--dur", `${2 + Math.random() * 3.5}s`);
      star.style.setProperty("--delay", `${-Math.random() * 4}s`);
      frag.appendChild(star);
    }
    starsLayer.appendChild(frag);
  }

  function buildGarlands() {
    const garlands = document.querySelectorAll(".lights-garland");
    garlands.forEach((garland) => {
      const frag = document.createDocumentFragment();
      const count = 13;
      for (let i = 0; i < count; i++) {
        const bulb = document.createElement("span");
        bulb.className = "light-bulb";
        const color = LIGHT_COLORS[i % LIGHT_COLORS.length];
        bulb.style.setProperty("--bulb-color", color);
        bulb.style.setProperty("--bulb-dur", `${0.9 + (i % 4) * 0.35}s`);
        bulb.style.setProperty("--bulb-delay", `${-(i * 0.27)}s`);
        frag.appendChild(bulb);
      }
      garland.appendChild(frag);
    });
  }

  /* ---------------------------------------------------------
   * Canvas Snowfall (~80 drifting flakes)
   * ------------------------------------------------------- */
  let snowW = 0;
  let snowH = 0;
  const flakes = [];

  function resizeCanvases() {
    snowW = snowCanvas.width = window.innerWidth;
    snowH = snowCanvas.height = window.innerHeight;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function initSnow() {
    flakes.length = 0;
    for (let i = 0; i < 80; i++) {
      flakes.push({
        x: Math.random() * snowW,
        y: Math.random() * snowH,
        r: 1.1 + Math.random() * 2.8,
        vy: 0.45 + Math.random() * 1.15,
        vx: 0.25 + Math.random() * 0.55,
        alpha: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function drawSnowFrame() {
    snowCtx.clearRect(0, 0, snowW, snowH);
    for (const f of flakes) {
      if (!prefersReducedMotion) {
        f.phase += 0.014;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.35;
        if (f.y > snowH + 8) {
          f.y = -8;
          f.x = Math.random() * snowW;
        }
        if (f.x > snowW + 8) f.x = -8;
      }
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 252, 245, ${f.alpha})`;
      snowCtx.fill();
    }
    if (!prefersReducedMotion) {
      requestAnimationFrame(drawSnowFrame);
    }
  }

  /* ---------------------------------------------------------
   * Confetti burst (coloured rectangles + emojis with gravity)
   * ------------------------------------------------------- */
  let particles = [];
  let confettiRaf = null;

  function launchConfetti(originX, originY) {
    if (prefersReducedMotion) return;

    const total = 46;
    for (let i = 0; i < total; i++) {
      const isEmoji = i % 3 === 0;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = 5.2 + Math.random() * 7.8;
      particles.push({
        x: originX + (Math.random() - 0.5) * 18,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        gravity: 0.22 + Math.random() * 0.1,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        life: 1,
        decay: 0.008 + Math.random() * 0.007,
        isEmoji,
        emoji: CONFETTI_EMOJIS[i % CONFETTI_EMOJIS.length],
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
      });
    }

    if (!confettiRaf) {
      confettiRaf = requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.992;
      p.rotation += p.spin;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > confettiCanvas.height + 40) return false;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);

      if (p.isEmoji) {
        confettiCtx.font = "20px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
        confettiCtx.textAlign = "center";
        confettiCtx.textBaseline = "middle";
        confettiCtx.fillText(p.emoji, 0, 0);
      } else {
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }

      confettiCtx.restore();
      return true;
    });

    if (particles.length > 0) {
      confettiRaf = requestAnimationFrame(stepConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ---------------------------------------------------------
   * Message Chips on Home Screen
   * ------------------------------------------------------- */
  function buildChips() {
    const frag = document.createDocumentFragment();
    MESSAGES.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", index === selectedIndex ? "true" : "false");
      btn.textContent = item.label;
      if (index === selectedIndex) btn.classList.add("selected");

      btn.addEventListener("click", () => selectChip(index));
      frag.appendChild(btn);
    });
    chipsContainer.appendChild(frag);
    chipPreview.textContent = MESSAGES[selectedIndex].text;
  }

  function selectChip(index) {
    selectedIndex = Math.max(0, Math.min(MESSAGES.length - 1, index));
    const chips = chipsContainer.querySelectorAll(".chip");
    chips.forEach((chip, i) => {
      const active = i === selectedIndex;
      chip.classList.toggle("selected", active);
      chip.setAttribute("aria-checked", active ? "true" : "false");
    });
    chipPreview.textContent = MESSAGES[selectedIndex].text;
  }

  /* ---------------------------------------------------------
   * Share URL Helpers (?to=Name&from=Name&m=3)
   * ------------------------------------------------------- */
  function buildShareUrl(to, from, m) {
    const base = window.location.href.split("#")[0].split("?")[0];
    const query = `to=${encodeURIComponent(to)}&from=${encodeURIComponent(from)}&m=${encodeURIComponent(String(m))}`;
    return `${base}?${query}`;
  }

  function safeMessageIndex(raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isNaN(n) || n < 0 || n >= MESSAGES.length) return 0;
    return n;
  }

  /* ---------------------------------------------------------
   * Gift Open / Close Choreography
   * ------------------------------------------------------- */
  function clearGiftTimers() {
    clearTimeout(autoOpenTimer);
    clearTimeout(autoCloseTimer);
    autoOpenTimer = null;
    autoCloseTimer = null;
  }

  function openGift() {
    clearTimeout(autoCloseTimer);
    giftBtn.classList.add("open");
    giftBtn.setAttribute("aria-expanded", "true");

    const rect = giftBtn.getBoundingClientRect();
    launchConfetti(rect.left + rect.width / 2, rect.top + 28);

    // Close again after about 5 seconds
    autoCloseTimer = setTimeout(closeGift, 5000);
  }

  function closeGift() {
    giftBtn.classList.remove("open");
    giftBtn.setAttribute("aria-expanded", "false");
  }

  giftBtn.addEventListener("click", openGift);

  /* ---------------------------------------------------------
   * Typewriter Message Effect
   * ------------------------------------------------------- */
  function typeMessage(text) {
    clearTimeout(typeTimer);
    if (prefersReducedMotion) {
      typedMessageEl.classList.remove("typing");
      typedMessageEl.textContent = text;
      return;
    }

    typedMessageEl.textContent = "";
    typedMessageEl.classList.add("typing");
    let idx = 0;

    function nextChar() {
      idx += 1;
      typedMessageEl.textContent = text.slice(0, idx);
      if (idx < text.length) {
        const ch = text[idx - 1];
        const delay = ch === "." || ch === "," || ch === "!" ? 140 : 28;
        typeTimer = setTimeout(nextChar, delay);
      } else {
        typedMessageEl.classList.remove("typing");
      }
    }

    typeTimer = setTimeout(nextChar, 320);
  }

  /* ---------------------------------------------------------
   * Screen Transitions
   * ------------------------------------------------------- */
  function showCardScreen(to, from, m, updateHistory = true) {
    const cleanTo = to.trim().slice(0, 24);
    const cleanFrom = from.trim().slice(0, 24);
    const msgIdx = safeMessageIndex(m);

    currentCard = { to: cleanTo, from: cleanFrom, m: msgIdx };

    if (updateHistory) {
      const shareQuery = `?to=${encodeURIComponent(cleanTo)}&from=${encodeURIComponent(cleanFrom)}&m=${encodeURIComponent(String(msgIdx))}`;
      try {
        window.history.replaceState({}, "", `${window.location.pathname}${shareQuery}`);
      } catch {
        // Ignore history restrictions on file:// URLs
      }
    }

    // Sanitized text updates using textContent only (never innerHTML)
    receiverNameEl.textContent = cleanTo;
    const displayFrom = cleanFrom || "a friend";
    senderLineEl.textContent = `with love, ${displayFrom} 💖`;

    // Switch screens cleanly and replay fade-up animation
    clearGiftTimers();
    closeGift();
    homeScreen.classList.add("hidden");
    cardScreen.classList.remove("hidden");
    cardScreen.style.animation = "none";
    void cardScreen.offsetWidth;
    cardScreen.style.animation = "";

    typeMessage(MESSAGES[msgIdx].text);

    // Open gift automatically ~2 seconds after the card appears
    autoOpenTimer = setTimeout(openGift, 2000);
  }

  function showHomeScreen() {
    clearGiftTimers();
    clearTimeout(typeTimer);
    closeGift();

    cardScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    toInput.value = "";
    fromInput.value = "";
    toInput.classList.remove("input-error");
    toError.hidden = true;
    selectChip(0);

    try {
      window.history.replaceState({}, "", window.location.pathname);
    } catch {
      // Ignore history restrictions on file:// URLs
    }

    toInput.focus();
  }

  /* ---------------------------------------------------------
   * Form Submission & Validation
   * ------------------------------------------------------- */
  toInput.addEventListener("input", () => {
    if (toInput.value.trim().length > 0) {
      toInput.classList.remove("input-error");
      toError.hidden = true;
    }
  });

  cardForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const toVal = toInput.value.trim();
    const fromVal = fromInput.value.trim();

    if (!toVal) {
      toInput.classList.add("input-error");
      toError.hidden = false;
      toInput.focus();
      return;
    }

    toInput.classList.remove("input-error");
    toError.hidden = true;
    showCardScreen(toVal, fromVal, selectedIndex, true);
  });

  /* ---------------------------------------------------------
   * Share on WhatsApp, Copy Link, Send Your Own
   * ------------------------------------------------------- */
  whatsappBtn.addEventListener("click", () => {
    const shareLink = buildShareUrl(currentCard.to, currentCard.from, currentCard.m);
    const senderText = currentCard.from || "Someone special";
    const message = `🎅🎄 Merry Christmas, ${currentCard.to}! 🎄🎁 ${senderText} sent you a little surprise from Santa. Tap the gift to open it 👇 ${shareLink}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  function showCopiedState() {
    clearTimeout(copyResetTimer);
    copyBtn.textContent = "Copied ✓";
    copyResetTimer = setTimeout(() => {
      copyBtn.textContent = "Copy link";
    }, 2000);
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    try {
      document.execCommand("copy");
    } catch {
      // Ignore if browser blocks programmatic copy
    }
    area.remove();
    showCopiedState();
  }

  copyBtn.addEventListener("click", async () => {
    const shareLink = buildShareUrl(currentCard.to, currentCard.from, currentCard.m);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(shareLink);
        showCopiedState();
        return;
      } catch {
        // Fall through to textarea fallback
      }
    }
    fallbackCopy(shareLink);
  });

  newCardBtn.addEventListener("click", showHomeScreen);

  /* ---------------------------------------------------------
   * Boot
   * ------------------------------------------------------- */
  resizeCanvases();
  initSnow();
  drawSnowFrame();
  window.addEventListener("resize", () => {
    resizeCanvases();
    initSnow();
    if (prefersReducedMotion) drawSnowFrame();
  });

  buildStars();
  buildGarlands();
  buildChips();

  // Check URL query parameters on load
  const params = new URLSearchParams(window.location.search);
  const urlTo = params.get("to");
  if (urlTo && urlTo.trim().length > 0) {
    const urlFrom = params.get("from") || "";
    const urlM = safeMessageIndex(params.get("m"));
    showCardScreen(urlTo, urlFrom, urlM, false);
  }
})();
