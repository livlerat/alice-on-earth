/* PATRICK
const sound = new Audio("assets/audio/patrick-rabbit.mp3");
const rabbits = document.querySelectorAll(".rabbits");

for (const rabbit of rabbits) {
  rabbit.addEventListener("mouseenter", () => {
    sound.currentTime = 0;
    sound.play().catch(() => {});
  });
}
*/

//PULSANTE

/*
document.querySelector("#start").addEventListener("click", e => {
  e.currentTarget.remove();
});
*/

// the page opens at the bottom of the lawn
history.scrollRestoration = "manual";
window.scrollTo(0, document.documentElement.scrollHeight);

//Primo coniglio

const rabbit = document.querySelector("#rabbit-1");

const hole = document.querySelector("#rabbit-hole");
const holeRabbit = document.querySelector("#whiterabbit");

// the hole becomes clickable: one click shows the new rabbit
function openHole() {
  hole.classList.add("active");
  hole.addEventListener("click", () => {
    holeRabbit.classList.add("visible");
    hole.classList.remove("active");
  }, { once: true });
}

// positions in px on the 1920 x 3667 frame (from Figma)
// first one = where it starts, last one = the rabbit hole
const spots = [
  { x: 133,  y: 3187 },
  { x: 504,  y: 3070 },
  { x: 854,  y: 3104 },
  { x: 1279, y: 2924 },
  { x: 1326, y: 2468 },
  { x: 920,  y: 2373 },
  { x: 577,  y: 2294 },
  { x: 260,  y: 1856 },
  { x: 631, y: 1625 },
  { x: 921, y: 1331 },
  { x: 1230, y: 1136 },
  { x: 1539, y: 898 },
  { x: 1181, y: 601 },
  { x: 1466, y: 230 },  
];

let step = 0;

function placeRabbit() {
  rabbit.style.left = spots[step].x / 1920 * 100 + "%";
  rabbit.style.top = spots[step].y / 3667 * 100 + "%";
}
placeRabbit();


  rabbit.addEventListener("mouseenter", () => {
  step += 1;
  if (step === spots.length) {
    rabbit.remove();   // it went into the hole
    openHole();
    return;
  }
  placeRabbit();
});