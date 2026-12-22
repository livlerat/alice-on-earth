const MAGNET = 0.06;
const DRIFT = 90;    // how far they float, in px
const TILT = 6;      // how much they rotate, in degrees
const SPEED = 0.5;     // floating speed

const lake = document.querySelector(".lake");
const images = document.querySelectorAll(".otters");
const otters = [...images].map(img => ({ img, dx: 0, dy: 0 }));

let dragging = false;
let grab = { x: 0, y: 0, dx: 0, dy: 0 };
let leader = otters[0];
let topLayer = 1;

let time = 0;
let lastNow = 0;
let floatAngle = 0;

// grab: find the otter with a full pixel under the mouse

lake.addEventListener("pointerdown", e => {
  const otter = document.elementsFromPoint(e.clientX, e.clientY)
    .map(el => otters.find(o => o.img === el))
    .find(o => o && isOpaque(o, e.clientX, e.clientY));

  if (!otter) return;

  topLayer += 1;
  otter.img.style.zIndex = topLayer;
  leader = otter;
  dragging = true;
  grab = { x: e.clientX, y: e.clientY, dx: otter.dx, dy: otter.dy };
  otter.img.setPointerCapture(e.pointerId);
});

// drag: mouse movement turned into the lake's rotated direction

for (const otter of otters) {
  otter.img.addEventListener("pointermove", e => {
    if (!dragging) return;
    const mx = e.clientX - grab.x;
    const my = e.clientY - grab.y;
    const a = -floatAngle * Math.PI / 180;
    otter.dx = grab.dx + mx * Math.cos(a) - my * Math.sin(a);
    otter.dy = grab.dy + mx * Math.sin(a) + my * Math.cos(a);
  });

  otter.img.addEventListener("pointerup", () => dragging = false);
  otter.img.addEventListener("pointercancel", () => dragging = false);
}

// animation

function animate(now) {
  if (!dragging) time += (now - lastNow) * SPEED;
  lastNow = now;

  const driftX = DRIFT * (Math.sin(time * 0.0003) + 0.5 * Math.sin(time * 0.00077)) / 1.5;
  const driftY = DRIFT * (Math.sin(time * 0.00023 + 1) + 0.5 * Math.sin(time * 0.00061)) / 1.5;
  floatAngle = TILT * Math.sin(time * 0.0009);
  lake.style.transform =
    `translate(-50%, -50%) translate(${driftX}px, ${driftY}px) rotate(${floatAngle}deg)`;

  for (const otter of otters) {
    if (otter !== leader) {
      otter.dx += (leader.dx - otter.dx) * MAGNET;
      otter.dy += (leader.dy - otter.dy) * MAGNET;
    }
    otter.img.style.transform = `translate(${otter.dx}px, ${otter.dy}px)`;
  }
  requestAnimationFrame(animate);
}

// solving problem with bounding box

function makeMask(img) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  return ctx;
}

function isOpaque(otter, x, y) {
  if (!otter.mask) otter.mask = makeMask(otter.img);

  const rect = otter.img.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const a = -floatAngle * Math.PI / 180;
  const vx = x - cx;
  const vy = y - cy;
  const rx = vx * Math.cos(a) - vy * Math.sin(a);
  const ry = vx * Math.sin(a) + vy * Math.cos(a);

  const w = otter.img.offsetWidth;
  const h = otter.img.offsetHeight;
  const px = Math.floor((rx + w / 2) / w * otter.img.naturalWidth);
  const py = Math.floor((ry + h / 2) / h * otter.img.naturalHeight);

  if (px < 0 || py < 0 || px >= otter.img.naturalWidth || py >= otter.img.naturalHeight) return false;
  return otter.mask.getImageData(px, py, 1, 1).data[3] > 20;
}

// start only when everything (images included) is loaded

window.addEventListener("load", () => {
  lastNow = performance.now();
  requestAnimationFrame(animate);
});