// Active section link highlight on scroll
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", () => {
  let currentId = "";
  sections.forEach((sec) => {
    const top = sec.offsetTop - 150;
    if (window.scrollY >= top) {
      currentId = sec.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${currentId}`) {
      link.classList.add("active");
    }
  });
});

// High-Speed Live Animated 18-Second Step Signal Flow
const TOTAL_TIME = 18.0;
let currentTimeSec = 0.0;
let isPlaying = true;
let lastFrameTime = null;

function drawSineSegment(ctx, x1, x2, yCenter, amp, freq, phase, color, lineWidth) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  for (let x = x1; x <= x2; x++) {
    const y = yCenter - Math.sin((x - x1) * freq - phase) * amp;
    if (x === x1) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawPulses(ctx, points, phase, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const spacing = 22;
    const steps = Math.max(1, Math.floor(dist / spacing));
    const offset = (phase * 28) % spacing;
    for (let s = 0; s < steps; s++) {
      const d = s * spacing + offset;
      if (d <= dist) {
        const ratio = d / dist;
        const px = x1 + (x2 - x1) * ratio;
        const py = y1 + (y2 - y1) * ratio;
        ctx.beginPath();
        ctx.arc(px, py, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function initAnimatedStepFlow() {
  const canvas = document.getElementById("signalFlowCanvas");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  const toggleBtn = document.getElementById("flow-toggle");
  const replayBtn = document.getElementById("flow-replay");
  const stageText = document.getElementById("flow-stage-text");
  const timeReadout = document.getElementById("flow-time-readout");
  const progressBar = document.getElementById("flow-progress-bar");

  const cardS1 = document.getElementById("card-s1");
  const cardS2 = document.getElementById("card-s2");
  const cardS3 = document.getElementById("card-s3");
  const cardS4 = document.getElementById("card-s4");

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      toggleBtn.textContent = isPlaying ? "Pause" : "Play";
      lastFrameTime = performance.now();
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      currentTimeSec = 0.0;
      isPlaying = true;
      if (toggleBtn) toggleBtn.textContent = "Pause";
      lastFrameTime = performance.now();
    });
  }

  function renderFrame(now) {
    if (lastFrameTime === null) lastFrameTime = now;
    const rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(rawDt, 0.1) : 0.016;

    if (isPlaying) {
      currentTimeSec = (currentTimeSec + dt) % TOTAL_TIME;
    }

    const t = currentTimeSec;
    const fastPhase = t * 14.0;

    if (timeReadout) timeReadout.textContent = `${t.toFixed(1)}s / 18.0s`;
    if (replayBtn) replayBtn.textContent = `Replay (${Math.floor(t)}s)`;
    if (progressBar) progressBar.style.width = `${(t / TOTAL_TIME) * 100}%`;

    [cardS1, cardS2, cardS3, cardS4].forEach((c) => {
      if (c) c.classList.remove("active-stage");
    });

    const isS1 = t < 4.0;
    const isS2 = t >= 4.0 && t < 9.0;
    const isS3 = t >= 9.0 && t < 14.0;
    const isS4 = t >= 14.0;

    if (isS1 && cardS1) cardS1.classList.add("active-stage");
    if (isS2 && cardS2) cardS2.classList.add("active-stage");
    if (isS3 && cardS3) cardS3.classList.add("active-stage");
    if (isS4 && cardS4) cardS4.classList.add("active-stage");

    if (stageText) {
      if (isS1) {
        stageText.textContent =
          "Stage 1 (0–4s): Weak AC Audio Enters via 10k\u03A9 Pot & 47\u03BCF Input Cap (Pin 3)";
      } else if (isS2) {
        stageText.textContent =
          "Stage 2 (4–9s): 9V DC Battery Powers Pin 6; 220\u03BCF Cap Filters Supply Ripple";
      } else if (isS3) {
        stageText.textContent =
          "Stage 3 (9–14s): 20x Gain at Pin 5 with +4.5V DC Offset; 47nF+100\u03A9 Stabilizes";
      } else {
        stageText.textContent =
          "Stage 4 (14–18s): 470\u03BCF Blocks +4.5V DC; Pure AC (0V DC) Drives 8\u03A9 Speaker";
      }
    }

    // Background
    ctx.fillStyle = "#060c18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 1. 9V DC Supply & 220uF Decoupling
    ctx.strokeStyle = isS2 ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(26, 26, 120, 46);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 16px Segoe UI, sans-serif";
    ctx.fillText("9V DC", 62, 55);

    ctx.strokeStyle = isS2 ? "#34d399" : "#64748b";
    ctx.beginPath();
    ctx.moveTo(146, 49);
    ctx.lineTo(298, 49);
    ctx.lineTo(298, 165);
    ctx.stroke();
    drawPulses(ctx, [[146, 49], [298, 49], [298, 165]], fastPhase, isS2 ? "#34d399" : "#f59e0b");

    // 220uF
    ctx.strokeStyle = isS2 ? "#34d399" : "#94a3b8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(235, 49);
    ctx.lineTo(235, 100);
    ctx.moveTo(217, 100);
    ctx.lineTo(253, 100);
    ctx.moveTo(217, 110);
    ctx.lineTo(253, 110);
    ctx.moveTo(235, 110);
    ctx.lineTo(235, 382);
    ctx.stroke();
    ctx.fillStyle = isS2 ? "#34d399" : "#cbd5e1";
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.fillText("220\u03BCF", 212, 86);

    // 2. Weak AC In + Fast Wave + 47uF Coupling Cap
    ctx.fillStyle = isS1 ? "#34d399" : "#e2e8f0";
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.fillText("Weak AC In", 24, 142);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 178);
    ctx.lineTo(124, 178);
    ctx.stroke();
    drawSineSegment(ctx, 20, 124, 178, 13, 0.22, fastPhase, isS1 ? "#34d399" : "#38bdf8", 3);

    ctx.strokeStyle = isS1 ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(20, 236);
    ctx.lineTo(128, 236);
    ctx.moveTo(128, 214);
    ctx.lineTo(128, 258);
    ctx.moveTo(144, 214);
    ctx.lineTo(144, 258);
    ctx.moveTo(144, 236);
    ctx.lineTo(214, 236);
    ctx.stroke();

    ctx.fillStyle = isS1 ? "#34d399" : "#f8fafc";
    ctx.fillText("47\u03BCF", 120, 202);
    drawPulses(ctx, [[20, 236], [214, 236]], fastPhase, "#34d399");

    // 3. LM386 Amplifier Triangle
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = isS3 ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(214, 130);
    ctx.lineTo(214, 342);
    ctx.lineTo(334, 236);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(252, 308);
    ctx.lineTo(252, 382);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Segoe UI, sans-serif";
    ctx.fillText("LM386", 229, 226);
    ctx.fillStyle = isS3 ? "#34d399" : "#38bdf8";
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.fillText("Gain 20x", 228, 250);

    // 4. Pin 5 Output with +4.5V DC Offset before 470uF
    const dcOffsetY = 204;
    const zeroDcY = 236;

    ctx.strokeStyle = isS3 ? "#34d399" : "#94a3b8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(334, 236);
    ctx.lineTo(432, 236);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(342, dcOffsetY);
    ctx.lineTo(428, dcOffsetY);
    ctx.stroke();
    ctx.restore();

    drawSineSegment(ctx, 342, 428, dcOffsetY, 16, 0.22, fastPhase, "#f59e0b", 2.5);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillText("+4.5V DC", 358, 178);

    // Zobel (47nF + 100 Ohm) placed cleanly to the right of triangle output
    ctx.strokeStyle = isS3 ? "#34d399" : "#94a3b8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(396, 236);
    ctx.lineTo(396, 282);
    ctx.moveTo(382, 282);
    ctx.lineTo(410, 282);
    ctx.moveTo(382, 292);
    ctx.lineTo(410, 292);
    ctx.moveTo(396, 292);
    ctx.lineTo(396, 314);
    ctx.stroke();
    ctx.strokeRect(387, 314, 18, 32);
    ctx.beginPath();
    ctx.moveTo(396, 346);
    ctx.lineTo(396, 382);
    ctx.stroke();

    ctx.fillStyle = isS3 ? "#34d399" : "#cbd5e1";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillText("47nF+100\u03A9", 316, 286);

    // 470uF Output Capacitor (Cleanly separated)
    ctx.strokeStyle = isS4 ? "#34d399" : "#e2e8f0";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(432, 214);
    ctx.lineTo(432, 258);
    ctx.moveTo(448, 214);
    ctx.lineTo(448, 258);
    ctx.moveTo(448, 236);
    ctx.lineTo(558, 236);
    ctx.stroke();

    ctx.fillStyle = isS4 ? "#34d399" : "#f8fafc";
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.fillText("470\u03BCF", 422, 198);
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.fillText("DC Blocked", 418, 274);

    // 5. Pure Amplified AC (0V DC) cleanly above the green wave
    drawSineSegment(ctx, 454, 554, zeroDcY, 20, 0.22, fastPhase, "#34d399", 3);
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillText("0V DC (Pure AC)", 466, 178);

    // Speaker 8 Ohm 2W
    ctx.strokeStyle = isS4 ? "#34d399" : "#cbd5e1";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(558, 212, 20, 48);
    ctx.beginPath();
    ctx.moveTo(578, 212);
    ctx.lineTo(610, 188);
    ctx.lineTo(610, 284);
    ctx.lineTo(578, 260);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(568, 260);
    ctx.lineTo(568, 382);
    ctx.stroke();

    ctx.fillStyle = isS4 ? "#34d399" : "#cbd5e1";
    ctx.font = "bold 15px Segoe UI, sans-serif";
    ctx.fillText("8\u03A9 2W", 558, 174);

    // Fast radiated sound waves from speaker
    for (let w = 0; w < 3; w++) {
      const waveProgress = ((t * 2.2 + w * 0.33) % 1);
      const radius = 14 + waveProgress * 44;
      const alpha = 1 - waveProgress;
      ctx.strokeStyle = `rgba(52, 211, 153, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(612, 236, radius, -0.55, 0.55);
      ctx.stroke();
    }

    // 6. Common Ground Bus
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(205, 382);
    ctx.lineTo(605, 382);
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.fillText("COMMON GROUND (0V REFERENCE)", 280, 412);

    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAnimatedStepFlow);
} else {
  initAnimatedStepFlow();
}