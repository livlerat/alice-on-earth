const canvas = document.querySelector("#fireflies");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// SETTINGS

const COUNT = 200;          // how many fireflies
const DIM = 0.08;            // opacity when they are off
const MAX_SPEED = 1.2;      // px per frame
const FLASH_TIME = 1000;    // ms of full light after a click
const TRAIL = 0.15;         // motion blur: lower = longer trails
const COLOR = "rgb(247, 255, 90)";

// FIREFLIES

const fireflies = [];

for (let i = 0; i < COUNT; i++) {
  fireflies.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * MAX_SPEED,
    vy: (Math.random() - 0.5) * MAX_SPEED,
    r: 2 + Math.random() * 3,
  });
}

let flashUntil = 0;


// ANIMATION

function animate(now) {
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = `rgba(0, 0, 0, ${TRAIL})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "source-over";

  // fireflies: dim, or full light during a flash
  ctx.globalAlpha = now < flashUntil ? 1 : DIM;
  ctx.fillStyle = COLOR;
  ctx.shadowColor = COLOR;
  ctx.shadowBlur = 12;

  for (const f of fireflies) {
    // wander: a small random change of direction every frame
    f.vx += (Math.random() - 0.5) * 0.1;
    f.vy += (Math.random() - 0.5) * 0.1;

    // speed limit
    const speed = Math.hypot(f.vx, f.vy);
    if (speed > MAX_SPEED) {
      f.vx = f.vx / speed * MAX_SPEED;
      f.vy = f.vy / speed * MAX_SPEED;
    }

    f.x += f.vx;
    f.y += f.vy;

    // out of one side, back in from the other
    if (f.x < 0) f.x += canvas.width;
    if (f.x > canvas.width) f.x -= canvas.width;
    if (f.y < 0) f.y += canvas.height;
    if (f.y > canvas.height) f.y -= canvas.height;

    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// CLICK

canvas.addEventListener("click", e => {
  const hit = fireflies.some(f =>
    Math.hypot(f.x - e.clientX, f.y - e.clientY) < f.r + 12
  );
  if (hit) flash();
});


// BACKGROUNDS

const forest = document.querySelector("#forest");

const backgrounds = [
  "../assets/img/fireflies-room/forest-1.jpeg",
  "../assets/img/fireflies-room/forest-2.jpeg",
  "../assets/img/fireflies-room/forest-3.jpeg",
];

let bgIndex = 0;
let flashTimer;

// load them now, so the first click has no delay
for (const src of backgrounds) {
  new Image().src = src;
}

function flash() {
  flashUntil = performance.now() + FLASH_TIME;

  forest.style.backgroundImage = `url("${backgrounds[bgIndex]}")`;
  bgIndex = (bgIndex + 1) % backgrounds.length;

  forest.classList.add("lit");
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => forest.classList.remove("lit"), FLASH_TIME);
}