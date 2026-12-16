# CTET Run

CTET Paper 2 (Social Studies) study site. Each NCERT chapter becomes a set of small animations you can play, pause and drag, followed by practice questions. Questions tagged **Real CTET** use the official answer key.

Plain HTML, CSS and JavaScript, with no build step and no dependencies. It runs as a static site (GitHub Pages) and the same files run inside an Android WebView.

## Courses

| Course | Folder | Chapters | Animations | Questions |
|---|---|---|---|---|
| Class 6 Geography (NCERT *The Earth: Our Habitat*) | `courses/class6-geography/` | 8 | 29 | 121 |

## Layout

```
index.html            home page: lists every course from courses.js
courses.js            course registry (one entry per course)
core/engine.js        shared lesson engine: routing, canvas scenes, sliders/toggles, quiz, saved progress
core/style.css        shared styles
courses/<course>/
  index.html          loads core/ + the course's own files
  course.js           title, colours, storage id, intro text
  chN-M.js            chapters: each pushes { n, title, color, blurb, scenes, quiz } into CH
  quiz.js             questions per chapter (generated, see tools/)
  img/                images used by scenes
tools/
  mkmaps.py           draws the India maps and river paths from Natural Earth data
  mkquiz.py           builds quiz.js from the chapter notes
```

## Add a new course

1. Copy `courses/class6-geography/` to a new folder, e.g. `courses/class7-history/`.
2. In `course.js` set a new `id` (it keys the saved progress), title and intro text.
3. Replace the chapter files. A scene is an object:
   ```js
   { t: 'Title', d: 'Subtitle', why: '<p>Explanation</p>', key: 'Exam point',
     ctl: [{ k: 'x', label: 'Slider', min: 0, max: 100, v: 50 }],   // optional sliders
     tog: [{ k: 'on', label: ['Off text', 'On text'], v: 0 }],      // optional toggles
     draw(c, st, t, dt) { /* draw on a 400 x 300 canvas; st.x, st.on hold control values */ },
     tap(x, y, st) { /* optional */ } }
   ```
   Drawing helpers are in `D` (`D.circ`, `D.line`, `D.arrow`, `D.txt`, `D.label`, `D.rect`, ...).
4. Add the course to `courses.js`.

Quiz items look like `{ q, o: [four options], a: correctIndex, e: 'explanation', tag: 'Real CTET Jan 2024' }`.

## Run locally

Any static server from the repo root, e.g. `python -m http.server 8000`, then open http://localhost:8000.

## Maps

The India maps are drawn by `tools/mkmaps.py` from [Natural Earth](https://www.naturalearthdata.com/) (public domain), using its India point-of-view boundaries. Physical regions are schematic.
