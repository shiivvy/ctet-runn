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
404.html              shown by GitHub Pages for a wrong link
sw.js                 offline copy of the site (generated, see tools/mksw.py)
manifest.webmanifest  lets phones install the site as an app
icons/                app icons and the link-preview picture
courses.js            course registry (one entry per course)
core/engine.js        shared lesson engine: routing, canvas scenes, sliders/toggles, question bank, saved progress
core/globe.js         real Earth / Moon spheres drawn from NASA maps (day, city lights, moon)
core/tex/             the NASA texture maps (public domain)
core/style.css        shared styles
courses/<course>/
  index.html          loads core/ + the course's own files
  course.js           title, colours, storage id, intro text
  chN-M.js            chapters: each pushes { n, title, color, blurb, scenes, quiz } into CH
  quiz.js             questions per chapter (generated, see tools/)
  coasts.js           real coastlines for small maps (generated, see tools/)
  img/                images used by scenes
tools/
  mkmaps.py           draws the India maps and river paths from Natural Earth data
  mkquiz.py           builds quiz.js from the chapter notes
  mkcoasts.py         cuts coastlines (Panama, Gibraltar) from Natural Earth for coasts.js
  mksw.py             rebuilds sw.js from sw-template.js: lists every file for offline use
```

## Add a new course

1. Copy `courses/class6-geography/` to a new folder, e.g. `courses/class7-history/`.
2. In `course.js` set a new `id` (it keys the saved progress), title and intro text.
3. Replace the chapter files. A scene is an object:
   ```js
   { t: 'Title', d: 'Subtitle', why: '<p>Explanation</p>', key: 'Exam point',
     ctl: [{ k: 'x', label: 'Slider', min: 0, max: 100, v: 50 }],   // optional sliders
     // add auto: units per second (and bounce: true, hold: seconds) to make a slider play by itself;
     // it moves smoothly and stops auto-playing once the learner drags it
     tog: [{ k: 'on', label: ['Off text', 'On text'], v: 0 }],      // optional toggles
     draw(c, st, t, dt) { /* draw on a 400 x 300 canvas; st.x, st.on hold control values */ },
     tap(x, y, st) { /* optional */ } }
   ```
   Drawing helpers are in `D` (`D.circ`, `D.line`, `D.arrow`, `D.txt`, `D.label`, `D.rect`, `D.curve`, `D.sky`, ...).
   For loops without jumps use `D.swing(t, period, hold)` (0→1→0) or `D.build(t, run, hold)` (grow, rest, fade).
   `Globe.draw(c, x, y, r, { rot, tilt, roll, sun, lights, map: 'moon' })` draws a real Earth or Moon.
4. Add the course to `courses.js`.
5. Run `python tools/mksw.py` so the new files work offline.

**Before every push:** run `python tools/mksw.py`. It changes the offline version, so phones pick up the new files.

Pages: `#/c/N` chapter, `#/c/N/s/i` animation, `#/c/N/q/k` question k (direct link), `#/bank/<all|real|bad|todo>` all questions with filters and search.

Keys: ← → move between animations or questions, Space pauses, 1-4 answers, Esc goes back.

Quiz items look like `{ q, o: [four options], a: correctIndex, e: 'explanation', tag: 'Real CTET Jan 2024' }`.

## Run locally

Any static server from the repo root, e.g. `python -m http.server 8000`, then open http://localhost:8000.

## Maps

The India maps are drawn by `tools/mkmaps.py` from [Natural Earth](https://www.naturalearthdata.com/) (public domain), using its India point-of-view boundaries. Physical regions are schematic.

## Image credits

Earth (day), Earth at night and Moon maps: NASA Goddard / NASA Earth Observatory / NASA LRO, public domain. Coastlines and India maps: Natural Earth, public domain.
