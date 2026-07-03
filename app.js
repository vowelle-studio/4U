const TYPEWRITER_TEXT = "Initializing heart.PROTOCOL_v2.0...";
const HEART_TEXT = "i love you";
const FONT_SIZE = 14;

let consoleFinished = false;
let heartAnimationId = null;
let heartPoints = [];

const consoleStage = document.getElementById("console-stage");
const revealStage = document.getElementById("reveal-stage");
const typewriterEl = document.getElementById("typewriter");
const statusEl = document.getElementById("status");
const actionsEl = document.getElementById("actions");
const decryptBtn = document.getElementById("decrypt-btn");
const backBtn = document.getElementById("back-btn");
const canvas = document.getElementById("heart-canvas");

function typewriter(text, delay, onComplete) {
  let index = 0;
  typewriterEl.textContent = "";

  function tick() {
    if (index < text.length) {
      typewriterEl.textContent += text[index++];
      setTimeout(tick, delay);
    } else if (onComplete) {
      onComplete();
    }
  }

  tick();
}

function onConsoleReady() {
  consoleFinished = true;
  statusEl.classList.remove("hidden");
  actionsEl.classList.remove("hidden");
  consoleStage.classList.add("ready");
}

function showReveal() {
  if (!consoleFinished) return;

  consoleStage.classList.add("hidden");
  revealStage.classList.remove("hidden");
  startHeartAnimation();
}

function showConsole() {
  if (heartAnimationId) {
    cancelAnimationFrame(heartAnimationId);
    heartAnimationId = null;
  }

  revealStage.classList.add("hidden");
  consoleStage.classList.remove("hidden");
}

function initHeartPoints(ctx, width, height) {
  heartPoints = [];
  const centerX = width / 2;
  const centerY = height / 2;
  const scale = Math.min(width, height) / 45;

  function addPoint(t, s) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

    heartPoints.push({
      x: centerX + x * scale * s,
      y: centerY + y * scale * s,
      alpha: 0,
      targetAlpha: (s < 1 ? 0.4 : 0.8) + Math.random() * 0.2,
      delay: Math.random() * (s < 1 ? 3000 : 2000),
    });
  }

  for (let t = 0; t < Math.PI * 2; t += 0.05) {
    addPoint(t, 1);
  }

  for (let s = 0.2; s < 1; s += 0.2) {
    for (let t = 0; t < Math.PI * 2; t += 0.1) {
      addPoint(t, s);
    }
  }
}

function startHeartAnimation() {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let start = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initHeartPoints(ctx, canvas.width, canvas.height);
    start = null;
  }

  function draw(time) {
    if (!start) start = time;
    const elapsed = time - start;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${FONT_SIZE}px "Fira Code", monospace`;

    for (const p of heartPoints) {
      if (elapsed > p.delay) {
        p.alpha += (p.targetAlpha - p.alpha) * 0.02;
      }

      ctx.fillStyle = `rgba(255, 77, 109, ${p.alpha})`;
      const textWidth = ctx.measureText(HEART_TEXT).width;
      ctx.fillText(HEART_TEXT, p.x - textWidth / 2, p.y);
    }

    heartAnimationId = requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  heartAnimationId = requestAnimationFrame(draw);

  revealStage._cleanup = () => {
    window.removeEventListener("resize", resize);
    if (heartAnimationId) cancelAnimationFrame(heartAnimationId);
  };
}

decryptBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  showReveal();
});

consoleStage.addEventListener("click", showReveal);

backBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (revealStage._cleanup) revealStage._cleanup();
  showConsole();
});

typewriter(TYPEWRITER_TEXT, 30, onConsoleReady);
