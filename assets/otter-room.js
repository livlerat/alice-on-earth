const MAGNET = 0.06;

const images = document.querySelectorAll(".otters");
console.log(images);

const otters = [...images].map(img => ({ img, dx: 0, dy: 0 }));

let dragging = false;

let grabOffset = { x: 0, y: 0 };

let leader = otters[0];

let topLayer = 1;

for (const otter of otters) {
  otter.img.addEventListener("pointerdown", e => {
    topLayer += 1;
    otter.img.style.zIndex = topLayer;
    leader = otter;
    dragging = true;
    grabOffset = { x: e.clientX - otter.dx, y: e.clientY - otter.dy };
    otter.img.setPointerCapture(e.pointerId);
  });

  otter.img.addEventListener("pointermove", e => {
    if (!dragging) return;
    otter.dx = e.clientX - grabOffset.x;
    otter.dy = e.clientY - grabOffset.y;
  });

  otter.img.addEventListener("pointerup", () => dragging = false);
  otter.img.addEventListener("pointercancel", () => dragging = false);
}

// animation

function animate() {
  for (const otter of otters) {
    if (otter !== leader) {
    otter.dx += (leader.dx - otter.dx) * MAGNET;
    otter.dy += (leader.dy - otter.dy) * MAGNET;
    }
    otter.img.style.transform = `translate(${otter.dx}px, ${otter.dy}px)`;
  }
  requestAnimationFrame(animate);
}
animate();

// solving problem with bounding box

function makeMask(img) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  return ctx;
}