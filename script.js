/* =========================
   APP ICONS → OPEN WINDOWS
========================= */

document.querySelectorAll(".icon").forEach(icon => {
  icon.addEventListener("click", () => {
    const app = icon.dataset.app;
    const win = document.getElementById(`window-${app}`);
    if (!win) return;

    win.hidden = false;
    bringToFront(win);

    // Reset mail UI when opening mail window
    if (app === "mail") {
      resetMailState();
    }
  });
});


/* =========================
   WINDOW CONTROLS
========================= */

document.querySelectorAll(".close, .minimize").forEach(btn => {
  btn.addEventListener("click", e => {
    const win = e.target.closest(".window");
    if (win) win.hidden = true;
  });
});

/* =========================
   WINDOW Z-INDEX MANAGEMENT
========================= */

let topZ = 10;

function bringToFront(win) {
  topZ++;
  win.style.zIndex = topZ;
}

document.querySelectorAll(".window").forEach(win => {
  win.addEventListener("mousedown", () => bringToFront(win));
});


/* =========================
   DRAGGABLE WINDOWS (BOUNDED)
========================= */

document.querySelectorAll(".window").forEach(makeDraggable);

function makeDraggable(windowEl) {
  const header = windowEl.querySelector(".window-header");
  if (!header) return;

  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  header.addEventListener("mousedown", startDrag);
  header.addEventListener("touchstart", startDrag, { passive: false });

  function startDrag(e) {
    e.preventDefault();
    isDragging = true;
    bringToFront(windowEl);
    document.body.classList.add("dragging-window");

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const rect = windowEl.getBoundingClientRect();
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;

    document.addEventListener("mousemove", onDrag);
    document.addEventListener("mouseup", stopDrag);
    document.addEventListener("touchmove", onDrag, { passive: false });
    document.addEventListener("touchend", stopDrag);
  }

  function onDrag(e) {
    if (!isDragging) return;
    e.preventDefault();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    let x = clientX - offsetX;
    let y = clientY - offsetY;

    const desktop = document.querySelector(".desktop");
    const desktopRect = desktop.getBoundingClientRect();
    const winRect = windowEl.getBoundingClientRect();

    const minX = desktopRect.left;
    const maxX = desktopRect.right - winRect.width;
    const minY = desktopRect.top;
    const maxY = desktopRect.bottom - winRect.height;

    x = Math.max(minX, Math.min(x, maxX));
    y = Math.max(minY, Math.min(y, maxY));

    windowEl.style.left = `${x}px`;
    windowEl.style.top = `${y}px`;
    windowEl.style.transform = "none";
  }

  function stopDrag() {
    isDragging = false;
    document.body.classList.remove("dragging-window");
    document.removeEventListener("mousemove", onDrag);
    document.removeEventListener("mouseup", stopDrag);
    document.removeEventListener("touchmove", onDrag);
    document.removeEventListener("touchend", stopDrag);
  }
}


/* =========================
   MAIL ENVELOPE + CARD LOGIC
========================= */

const envelopeImg = document.getElementById("envelopeImg");
const cardStage = document.getElementById("cardStage");

let envelopeState = "closed"; 
// closed -> open -> card

if (envelopeImg) {
  envelopeImg.addEventListener("click", () => {
    if (envelopeState === "closed") {
      envelopeImg.src = "assets/icons/Mail2.png";
      envelopeState = "open";
    } else if (envelopeState === "open") {
      showCard();
      envelopeState = "card";
    }
  });
}

function showCard() {
  cardStage.hidden = false;
  cardStage.classList.add("active"); // trigger animation
}

function closeCard() {
  cardStage.hidden = true;
  cardStage.classList.remove("active");

  // Hide envelope after decision
  envelopeImg.style.display = "none";
}

/* =========================
   MAIL VIEW STATE MACHINE
========================= */

const mailInbox = document.getElementById("mailInbox");
const mailMessage = document.getElementById("mailMessage");
const openMessage = document.getElementById("openMessage");

// Open the message from inbox
if (openMessage) {
  openMessage.addEventListener("click", () => {
    mailInbox.hidden = true;
    mailMessage.hidden = false;
  });
}


/* =========================
   MAIL RESET (IMPORTANT FIX)
========================= */

function resetMailState() {
  envelopeState = "closed";

  // Reset views
  mailInbox.hidden = false;
  mailMessage.hidden = true;
  cardStage.hidden = true;
  cardStage.classList.remove("active");

  if (envelopeImg) {
    envelopeImg.src = "assets/icons/Mail1.png";
    envelopeImg.style.display = "block";
  }
}

/* =========================
   YES / NO HANDLERS
========================= */

const virusPopups = document.querySelectorAll(".virus-popup");

let noClickCount = 0;
const errorSound = new Audio(
  "https://www.myinstants.com/media/sounds/erro.mp3"
);
const restartSound = new Audio(
  "https://www.myinstants.com/media/sounds/windows-xp-startup.mp3"
);
const crashSound = new Audio(
  "https://us-tuna-sounds-files.voicemod.net/e4dca635-9c77-481d-a1a7-2acb1760665d-1699811602679.mp3"
);
const yesSound = new Audio(
  "https://www.myinstants.com/media/sounds/19640985_1568405033280635_6520909452353208320_n-1_PPMxfQm.mp3"
);
const confettiSound = new Audio (
  "https://www.myinstants.com/media/sounds/1gift-confetti.mp3"
);

// optional tweaks
errorSound.volume = 0.6;
restartSound.volume = 0.6;
crashSound.volume = 0.6;
yesSound.volume = 0.6;
confettiSound.volume = 0.8;

function triggerVirusPopups() {

  noClickCount++;

  // 1 → 6 spawn one popup each time
  if (noClickCount <= virusPopups.length) {

    const popup = virusPopups[noClickCount - 1];

    if (popup) {
      popup.style.display = "block";
      errorSound.currentTime = 0; // restart sound instantly
      errorSound.play();
    }

    return;
  }

  // 7th click → SYSTEM FAILURE 😈
  if (noClickCount === virusPopups.length + 1) {
    triggerBlueScreen();
    closeCard();
  }
}

const blueScreen = document.getElementById("blueScreen");

function triggerBlueScreen() {

  blueScreen.hidden = false;

  // disable interaction
  document.body.style.pointerEvents = "none";
  crashSound.currentTime = 0; // restart sound instantly
  crashSound.play();
  simulateCrashSequence();
}

function simulateCrashSequence() {

  const rebootText = document.querySelector(".reboot-text");

  let progress = 0;
  const progressText = blueScreen.querySelector("p:nth-child(3)");

  const interval = setInterval(() => {

    progress += Math.floor(Math.random() * 20);

    if (progress >= 100) {
      progress = 100;
      progressText.textContent = "Collecting error data... 100%";
      clearInterval(interval);

      rebootText.hidden = false;
      restartSound.currentTime = 0; // restart sound instantly
      restartSound.play();

      setTimeout(rebootSystem, 3000);
      return;
    }

    progressText.textContent = `Collecting error data... ${progress}%`;

  }, 400);
}

function rebootSystem() {

  // hide BSOD
  blueScreen.hidden = true;

  // restore interaction
  document.body.style.pointerEvents = "";

  // Reset NO counter
  noClickCount = 0;

  // Hide virus popups
  document.querySelectorAll(".virus-popup").forEach(p => {
    p.style.display = "none";
  });

  // Reset mail UI
  resetMailState();

  // Close all windows
  document.querySelectorAll(".window").forEach(w => {
    w.hidden = true;
  });

  // Reset envelope/card visuals
  if (envelopeImg) {
    envelopeImg.src = "assets/icons/Mail1.png";
    envelopeImg.style.display = "block";
  }

}


const celebrationOverlay = document.getElementById("celebrationOverlay");
const mailWindow = document.getElementById("window-mail");

function playYesSound() {

  yesSound.currentTime = 0;
  yesSound.play();

  confettiSound.currentTime = 0;
  confettiSound.play();

  // Stop after 4 seconds
  setTimeout(() => {
    yesSound.pause();
    yesSound.currentTime = 0;
  }, 4000);

}

document.addEventListener("click", e => {

  if (e.target.classList.contains("yes-btn")) {

    closeCard();
    resetMailState();

    // close window
    if (mailWindow) mailWindow.hidden = true;

    // show celebration
    celebrationOverlay.hidden = false;
    celebrationOverlay.style.display = 'block';
    
    playYesSound();
    createConfetti();
  }

  if (e.target.classList.contains("no-btn")) {
    triggerVirusPopups();
  }

});

/* =========================
   START MENU LOGIC
========================= */

const startBtn = document.querySelector(".start-btn");
const startMenu = document.getElementById("startMenu");

// Toggle Start Menu
startBtn.addEventListener("click", e => {
  e.stopPropagation();
  startMenu.hidden = !startMenu.hidden;
});

// Clicking anywhere else closes Start Menu
document.addEventListener("click", () => {
  startMenu.hidden = true;
});

// Prevent clicks inside menu from closing it
startMenu.addEventListener("click", e => {
  e.stopPropagation();
});

// Start Menu app clicks
document.querySelectorAll(".start-item").forEach(item => {
  item.addEventListener("click", () => {
    const app = item.dataset.app;
    const win = document.getElementById(`window-${app}`);
    if (!win) return;

    win.hidden = false;
    bringToFront(win);

    if (app === "mail") {
      resetMailState();
    }

    startMenu.hidden = true;
  });
});

/* =========================
   CARD 3D/PARALLAX HOVER LOGIC
========================= */

const card = document.querySelector(".card");

if (card) {
  card.addEventListener("mousemove", e => {
    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = -(y - centerY) / 15;
    const rotateY = (x - centerX) / 15;

    card.style.transform = `
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale(1.03)
    `;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = `
      rotateX(0deg)
      rotateY(0deg)
      scale(1)
    `;
  });
}

/* =========================
   SYSTEM CLOCK
========================= */

const systemClock = document.getElementById("systemClock");

function updateClock() {

  const now = new Date();

  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");

  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  hours = hours ? hours : 12; // convert 0 → 12

  systemClock.textContent = `${hours}:${minutes} ${ampm}`;
}

// update immediately
updateClock();

// update every second (for realism)
setInterval(updateClock, 1000);


/* =========================
   CONFETTI ENGINE
========================= */

const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

let confettiPieces = [];

function createConfetti() {

  confettiPieces = [];

  for (let i = 0; i < 120; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * -confettiCanvas.height,
      size: Math.random() * 6 + 4,
      speed: Math.random() * 3 + 2,
      color: ["#ff77aa","#ff99cc","#ffffff","#ffd1e8"][Math.floor(Math.random()*4)]
    });
  }

  animateConfetti();
}

function animateConfetti() {

  ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);

  confettiPieces.forEach(p => {
    p.y += p.speed;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  });

  requestAnimationFrame(animateConfetti);
}

/* =========================
   GLOBAL CLICK SOUND
========================= */

const clickSound = new Audio(
  "https://www.myinstants.com/media/sounds/mouse-click-by-ek6_VR0O6PL.mp3"
);

clickSound.volume = 0.5;

// Define what counts as interactive
const interactiveSelector = `
  button,
  .icon,
  .start-btn,
  .start-item,
  .mail-item,
  .window-controls button,
  .envelope-stage,
  .yes-btn,
  .no-btn
`;

document.addEventListener("pointerdown", (e) => {

  if (e.target.closest(interactiveSelector)) {

    // restart sound instantly for rapid clicks
    clickSound.currentTime = 0;
    clickSound.play();

  }

});
