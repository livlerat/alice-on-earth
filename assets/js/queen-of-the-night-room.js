// QUEEN OF THE NIGHT
// The flower follows the visitor's real clock: a closed bud all day,
// it opens after 21:00, is in full bloom at 22:00, then closes and wilts.
// At 06:00 the closed bud is back and the cycle starts again.

// SETTINGS

const FOLDER = "../assets/img/queen-of-the-night-room/";
const CHECK_EVERY = 30 * 1000;   // ms between two clock checks
const FADE = 2000;               // ms, same as the transition in the CSS

// the day of the flower: in each part the frames go evenly
// from the first number to the second (same number = it stays still)
const TIMELINE = [
  { from: "06:00", to: "21:00", frames: [2, 2] },     // day: closed bud
  { from: "21:00", to: "22:00", frames: [3, 22] },    // it opens
  { from: "22:00", to: "02:00", frames: [22, 42] },   // full bloom, then it closes and wilts
  { from: "02:00", to: "06:00", frames: [42, 42] },   // wilted
];

// the highest frame number in the timeline (042)
const LAST_FRAME = Math.max(...TIMELINE.flatMap(part => part.frames));

// ELEMENTS

const frameNow = document.querySelector("#frame-now");
const frameNext = document.querySelector("#frame-next");
const clock = document.querySelector("#clock");

// FRAMES

// 22 -> "../assets/img/queen-of-the-night-room/frame_022%20copia.png"
function srcOf(frame) {
  const number = String(frame).padStart(3, "0");
  return FOLDER + encodeURIComponent(`frame_${number} copia.png`);
}

// TIME

// for testing: add ?time=22:00 to the page address to pretend it is 22:00
const testTime = new URLSearchParams(location.search).get("time");

// "22:30" -> 1350 (minutes since midnight)
function minutesOf(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

function nowInMinutes() {
  if (testTime) return minutesOf(testTime);
  const date = new Date();
  return date.getHours() * 60 + date.getMinutes();
}

// 1350 -> "22:30"
function formatTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mins = String(minutes % 60).padStart(2, "0");
  return `${hours}:${mins}`;
}

// minutes from one time of day to a later one, even across midnight
function minutesBetween(from, to) {
  return (to - from + 1440) % 1440;
}

// which frame belongs to a moment of the day
function frameFor(minutes) {
  for (const part of TIMELINE) {
    const start = minutesOf(part.from);
    const length = minutesBetween(start, minutesOf(part.to));
    const sinceStart = minutesBetween(start, minutes);

    if (sinceStart < length) {
      const [first, last] = part.frames;
      const progress = sinceStart / length;   // 0 at the start of the part, almost 1 at the end
      return Math.round(first + (last - first) * progress);
    }
  }
  return TIMELINE[0].frames[0];
}

// UPDATE

let shown = null;   // number of the frame on screen

function update() {
  const minutes = nowInMinutes();
  clock.textContent = formatTime(minutes);

  const frame = frameFor(minutes);
  if (frame === shown) return;

  // first frame: no fade
  if (shown === null) {
    frameNow.src = srcOf(frame);
  } else {
    // next frames: the new one fades in over the old one, then takes its place
    frameNext.onload = () => {
      frameNext.style.opacity = 1;
      setTimeout(() => {
        frameNow.src = frameNext.src;
        frameNext.style.opacity = 0;
      }, FADE);
    };
    frameNext.src = srcOf(frame);
  }
  shown = frame;

  // load the following frame in advance, so the next change has no delay
  if (frame < LAST_FRAME) new Image().src = srcOf(frame + 1);
}

update();
setInterval(update, CHECK_EVERY);