// ============ SHARED ============

// MICROPHONE: one stream, shared by the single bird and the jam birds

let micStream = null;

async function getMic() {
  if (!micStream) {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  }
  return micStream;
}


// ============ SINGLE BIRD ============

// ELEMENTS

const recordButton = document.querySelector("#record");
const bird = document.querySelector("#lyrebird");

// STATE

let recorder = null;          // the MediaRecorder, created on the first click
let chunks = [];              // pieces of the recording, put together at the end
let recording = false;
let lastUrl = null;           // address of the last recording, null when there is none
const voice = new Audio();    // the bird's voice: it plays the last recording

// RECORDER: created the first time the button is clicked

async function setupRecorder() {
  const stream = await getMic();
  recorder = new MediaRecorder(stream);

  // every piece of sound the recorder gives us goes into chunks
  recorder.addEventListener("dataavailable", e => {
    chunks.push(e.data);
  });

  // when the recording stops, the bird keeps it and repeats it
  recorder.addEventListener("stop", () => {
    const blob = new Blob(chunks, { type: recorder.mimeType });
    chunks = [];

    lastUrl = URL.createObjectURL(blob);
    voice.src = lastUrl;
    bird.classList.add("has-voice");

    sing();   // delete this line if the bird should wait to be clicked
  });
}

// MEMORY: the bird forgets the last recording

function forget() {
  voice.pause();
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = null;
  voice.removeAttribute("src");
  voice.load();
  bird.classList.remove("has-voice", "singing");
}

// PLAYBACK: the bird repeats what it heard

function sing() {
  if (!lastUrl) return;   // nothing recorded yet
  voice.currentTime = 0;
  voice.play();
}

// the bird moves only while its voice is playing
voice.addEventListener("play", () => bird.classList.add("singing"));
voice.addEventListener("pause", () => bird.classList.remove("singing"));
voice.addEventListener("ended", () => bird.classList.remove("singing"));

// BIRD: click it to hear the last recording again

bird.addEventListener("click", sing);

// BUTTON

recordButton.addEventListener("click", async () => {
  // first click: ask for the microphone
  if (!recorder) {
    try {
      await setupRecorder();
    } catch (err) {
      recordButton.textContent = "Microphone blocked";
      return;
    }
  }

  if (!recording) {
    forget();   // a new recording replaces the old one
    recorder.start();
    recording = true;
    recordButton.textContent = "Stop";
  } else {
    recorder.stop();
    recording = false;
    recordButton.textContent = "Record";
  }
});


// ============ BIRD JAM ============

// SETTINGS

const COLORS = ["#ff4d6d", "#ff9f1c", "#ffd60a", "#2ec4b6", "#3a86ff", "#9d4edd"];
const STEPS = 16;                  // steps in one bar
const LOOKAHEAD = 0.1;             // seconds of sound scheduled in advance
const TICK = 25;                   // ms between two scheduler checks

// one photo per bird, in the same order as COLORS
const BIRD_IMAGES = [
  "../assets/img/lyrebird-room/lyrebird-red.png",
  "../assets/img/lyrebird-room/lyrebird-orange.png",
  "../assets/img/lyrebird-room/lyrebird-yellow.png",
  "../assets/img/lyrebird-room/lyrebird-green.png",
  "../assets/img/lyrebird-room/lyrebird-blue.png",
  "../assets/img/lyrebird-room/lyrebird-purple.png",
];

// ELEMENTS

const stage = document.querySelector(".stage");
const jam = document.querySelector("#jam");
const jamToggle = document.querySelector("#jam-toggle");
const jamBirds = document.querySelector("#jam-birds");
const sequencer = document.querySelector("#sequencer");
const playButton = document.querySelector("#play");
const tempoInput = document.querySelector("#tempo");
const tempoValue = document.querySelector("#tempo-value");

// AUDIO ENGINE: the Web Audio clock is precise enough for a beat

let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioContext();
  audioCtx.resume();
  return audioCtx;
}

// play a recorded sound at an exact time (in audio-clock seconds)
function playBuffer(buffer, time) {
  if (!buffer) return;
  const ctx = getAudioCtx();
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(time);
}

// run a visual change exactly when its sound plays
function atTime(time, fn) {
  const delay = (time - getAudioCtx().currentTime) * 1000;
  setTimeout(fn, Math.max(0, delay));
}

// BIRDS: one object per colour, with its photo, its sound and its 16 steps

const birds = COLORS.map((color, i) => ({
  color,
  image: BIRD_IMAGES[i],               // the photo in this colour
  buffer: null,                        // the recorded sound, ready to play
  steps: new Array(STEPS).fill(false), // which steps are on
}));

const columns = Array.from({ length: STEPS }, () => []); // step elements, by column

for (const jamBird of birds) {
  // the bird with its photo and its record button
  const box = document.createElement("div");
  box.className = "jam-bird";
  box.style.setProperty("--color", jamBird.color);
  box.innerHTML = `
    <div class="jam-bird-picture"><img src="${jamBird.image}" alt="A lyrebird"></div>
    <button>Record</button>
  `;
  jamBirds.appendChild(box);

  jamBird.picture = box.querySelector(".jam-bird-picture");
  jamBird.button = box.querySelector("button");

  jamBird.picture.addEventListener("click", () => {
    playBuffer(jamBird.buffer, getAudioCtx().currentTime);
  });
  jamBird.button.addEventListener("click", () => toggleJamRecording(jamBird));

  // its row in the sequencer: a coloured label + 16 steps
  const label = document.createElement("div");
  label.className = "row-label";
  label.style.setProperty("--color", jamBird.color);
  sequencer.appendChild(label);

  for (let i = 0; i < STEPS; i++) {
    const step = document.createElement("button");
    step.className = "step";
    step.style.setProperty("--color", jamBird.color);
    step.addEventListener("click", () => {
      jamBird.steps[i] = !jamBird.steps[i];
      step.classList.toggle("on", jamBird.steps[i]);
    });
    sequencer.appendChild(step);
    columns[i].push(step);
  }
}

// RECORDING: one jam bird at a time

let jamRecorder = null;
let jamRecordingBird = null;

async function toggleJamRecording(jamBird) {
  getAudioCtx();

  // this bird is recording: stop it
  if (jamRecordingBird === jamBird) {
    jamRecorder.stop();
    return;
  }

  // another bird is recording: wait
  if (jamRecorder) return;

  let stream;
  try {
    stream = await getMic();
  } catch (err) {
    jamBird.button.textContent = "Mic blocked";
    return;
  }

  const jamChunks = [];
  const rec = new MediaRecorder(stream);
  jamRecorder = rec;
  jamRecordingBird = jamBird;
  jamBird.button.textContent = "Stop";

  rec.addEventListener("dataavailable", e => jamChunks.push(e.data));

  rec.addEventListener("stop", async () => {
    jamRecorder = null;
    jamRecordingBird = null;
    jamBird.button.textContent = "Record";

    // turn the recording into a sound the audio engine can play
    const blob = new Blob(jamChunks, { type: rec.mimeType });
    const data = await blob.arrayBuffer();
    const buffer = await getAudioCtx().decodeAudioData(data);

    jamBird.buffer = trimStart(buffer);   // the new sound replaces the old one
    playBuffer(jamBird.buffer, getAudioCtx().currentTime);
  });

  rec.start();
}

// cut the silence before the sound starts, so every hit lands on the beat
function trimStart(buffer, threshold = 0.02) {
  const data = buffer.getChannelData(0);
  let start = 0;
  while (start < data.length && Math.abs(data[start]) < threshold) start++;
  if (start === 0 || start >= data.length) return buffer;

  const trimmed = getAudioCtx().createBuffer(
    buffer.numberOfChannels, buffer.length - start, buffer.sampleRate
  );
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    trimmed.copyToChannel(buffer.getChannelData(c).subarray(start), c);
  }
  return trimmed;
}

// SEQUENCER: plays the pattern in a loop

let playing = false;
let currentStep = 0;
let nextStepTime = 0;
let schedulerTimer = null;

// one step = a sixteenth note: a quarter of a beat
function stepDuration() {
  return 60 / Number(tempoInput.value) / 4;
}

// every TICK ms: schedule every step that falls in the next LOOKAHEAD seconds
function scheduler() {
  while (nextStepTime < getAudioCtx().currentTime + LOOKAHEAD) {
    scheduleStep(currentStep, nextStepTime);
    nextStepTime += stepDuration();
    currentStep = (currentStep + 1) % STEPS;
  }
}

function scheduleStep(step, time) {
  for (const jamBird of birds) {
    if (jamBird.steps[step] && jamBird.buffer) {
      playBuffer(jamBird.buffer, time);
      atTime(time, () => {
        jamBird.picture.classList.add("hit");
        setTimeout(() => jamBird.picture.classList.remove("hit"), 100);
      });
    }
  }

  // move the playhead to this column when it sounds
  atTime(time, () => {
    if (!playing) return;
    clearPlayhead();
    for (const el of columns[step]) el.classList.add("now");
  });
}

function clearPlayhead() {
  for (const el of document.querySelectorAll(".step.now")) el.classList.remove("now");
}

function startBeat() {
  playing = true;
  currentStep = 0;
  nextStepTime = getAudioCtx().currentTime + 0.05;
  schedulerTimer = setInterval(scheduler, TICK);
  playButton.textContent = "Stop";
}

function stopBeat() {
  playing = false;
  clearInterval(schedulerTimer);
  clearPlayhead();
  playButton.textContent = "Play";
}

playButton.addEventListener("click", () => {
  getAudioCtx();
  if (playing) stopBeat();
  else startBeat();
});

tempoInput.addEventListener("input", () => {
  tempoValue.textContent = tempoInput.value;
});

// JAM TOGGLE: one bird <-> six birds

jamToggle.addEventListener("click", () => {
  getAudioCtx();
  const opening = jam.hidden;

  jam.hidden = !opening;
  stage.hidden = opening;
  jamToggle.textContent = opening ? "Back to one bird" : "Start a bird jam";

  if (!opening && playing) stopBeat();
});