# Alice on Earth

A website for a creative coding course, by Olivia Missale.
Inspired by *Alice's Adventures in Wonderland*: a white rabbit leads the visitor
through the real wonders and fun facts of our world, with no need for an invented one.
Every wonder is a **room** with its own rules, which the visitor discovers by playing.

## How to work with Olivia

- **Explanations in Italian, code in English.** Variable names, function names,
  comments, commit messages and documentation are all in English.
- **Step by step.** Olivia wants to understand what she writes. Explain each step,
  what every new line does and why, then say what she should see when she tests it.
- **Olivia writes the code herself.** Tell her what to add and where;
  do not edit files unless she asks for it. When she asks for a complete file, give it whole.
- **Do not decide the interactions for her.** She designs the rooms; suggest only when asked.
- **Ask before guessing** times, sizes or behaviours she has not specified.
- Keep her own comments when rewriting her code.

## Folder structure

```
index.html                  the home page (the lawn)
rooms/                      one HTML page per room
assets/css/style.css        shared reset and base styles
assets/js/<room>.js         one script per page, same name as the page
assets/img/<room>/          images of each page
assets/audio/               sounds
```

- The same name is used everywhere for a room: `rooms/fireflies-room.html`,
  `assets/js/fireflies-room.js`, `assets/img/fireflies-room/`.
- File names: lowercase, words joined by hyphens, no spaces.
- Each page has its own `<style>` block in the `<head>` for room-specific CSS.

## Paths

Every path starts from the file it is written in, except paths inside JS strings,
which start from the HTML page that loads the script.

- From `index.html`: `assets/...`, links `rooms/<room>.html`
- From a room page: `../assets/...`, link back `../index.html`
- In `style.css`: `../img/...`

## Patterns used in the site

- Elements placed on a background image use a container with `position: relative`
  and the image's `aspect-ratio`; children use `position: absolute` with
  `calc(px / frameSize * 100%)` values taken from Figma.
- Show/hide and states are done by adding/removing classes from JS (`classList`),
  with the look and the transitions in CSS.
- Pixel-precise selection of transparent PNGs: read the alpha of the pixel under
  the mouse through a hidden canvas (`makeMask`, `isOpaque`). Needs a local server
  (Live Server), not `file://`.
- Sound needs a user click first (browser autoplay rule); the microphone needs
  `localhost` or `https`.

## Rooms

- **Home / lawn** (`index.html`, `assets/js/index.js`): top-down lawn collage
  (1920 × 3667 frame), the page opens scrolled to the bottom behind a
  "Follow the white rabbit" button. A rabbit (`#rabbit-1`) runs to the next spot
  on hover, along a list of spots, until it goes into the rabbit hole; then the hole
  becomes clickable and shows the white rabbit.
- **Otters** (`rooms/otters-room.html`): two sleeping otters on a water tile.
  Both can be dragged; the other one follows like a magnet. The pair floats and
  tilts as one block (`.lake`), and separates only while one is dragged.
- **Synchronous fireflies** (`rooms/fireflies-room.html`): canvas with dim wandering
  fireflies and motion-blur trails. Clicking a firefly lights them all for a second
  and shows the next forest background in a cycle.
- **Lyrebird** (`rooms/lyrebird-room.html`): record a sound, the bird repeats it;
  click the bird to hear it again. "Start a bird jam" opens six coloured birds,
  each with its own recording, and a 16-step sequencer (Web Audio API, lookahead scheduler).
- **Queen of the Night** (`rooms/queen-of-the-night-room.html`): 41 frames
  (`frame_002 copia.png` … `frame_042 copia.png`) chosen by the visitor's clock
  through `TIMELINE`: bud all day, opens from 21:00, full bloom at 22:00,
  wilted by 02:00, bud again at 06:00. Add `?time=HH:MM` to the address to test.

## Open points

- Lyrebird jam: the image is `lyrebird.webp`, but the mask in the CSS and
  `BIRD_IMAGE` in the JS still point to `lyrebird.png`, so the six jam birds do not show.
- `deleted.html` is an old scratch file with outdated paths.
- Working files (`.psd`) sit inside `assets/img/`; they should move out of the repo.
- Many images are heavy (multi-MB PNG/JPEG); backgrounds should be exported
  around 2500 px wide as JPG/WebP.
