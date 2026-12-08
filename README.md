# Mountain Observatory & Campsite — Hierarchical WebGL Model

A 3D scene built with **WebGL + gl-matrix only** (no Three.js).
A flat-topped mountain carries an observatory and a campsite on its grassy top, with the Sun and Moon in the sky.
It is animated: the Sun and Moon cross the sky as day turns to night, the observatory's dome turns, its telescope tilts and the campfire flickers.

**Course:** Computer Graphics — Dr. Eman Naser Karajah

## Team

- Malak Battatt
- Mayar Battat
- Rand Hussain
- Dina Deek

## How to run

1. Open the `source code` folder in VS Code.
2. Right-click `index.html` → **Open with Live Server**.

> Don't open it by double-clicking: `fetch()` can't load the `.glsl` files from `file://`.

## Project files

```
source code/
├── index.html
├── main.js
├── shaders/   vertex.glsl, fragment.glsl
├── libs/      gl-matrix.js
├── js/        shapes.js, environment.js, observatory.js, campsite.js, controls.js
└── assets/    planetarium.png
```

| File | Content |
|---|---|
| `index.html` | Canvas, controls + script loading order |
| `main.js` | WebGL setup, camera (View + Projection), matrix stack, `drawPart()`, `drawScene()`, animation loop |
| `shaders/vertex.glsl`, `shaders/fragment.glsl` | Shaders |
| `libs/gl-matrix.js` | Matrix library (v2.8.1) |
| `js/shapes.js` | The basic shapes: cylinder, cone, prism |
| `js/environment.js` | Mountain (root), Grass Top, Sun → Moon |
| `js/observatory.js` | Tower → Dome → Telescope |
| `js/campsite.js` | Tent, Fire Pit → Flame |
| `js/controls.js` | Buttons, slider, keyboard and mouse wheel |
| `assets/planetarium.png` | Page icon |

---

# Part 1 — Hierarchical Model Structure (static)

![Part 1 screenshot](Screenshot.png)

## Hierarchy diagram

Also available as an image: [`hierarchy-diagram.png`](hierarchy-diagram.png).

```mermaid
graph TD
  M[Mountain - ROOT] --> G[Grass Top]
  M --> T[Observatory Tower]
  T --> D[Dome]
  D --> S[Telescope]
  M --> TE[Tent]
  M --> F[Fire Pit]
  F --> FL[Flame]
  M --> SU[Sun]
  SU --> MO[Moon]
```

```
Mountain (ROOT)               level 1
├── Grass Top                 level 2
├── Observatory Tower         level 2
│   └── Dome                  level 3
│       └── Telescope         level 4
├── Tent                      level 2
├── Fire Pit                  level 2
│   └── Flame                 level 3
└── Sun                       level 2
    └── Moon                  level 3
```

## Requirement checklist

| Requirement | Where |
|---|---|
| index.html, main.js, vertex.glsl, fragment.glsl, gl-matrix.js | `source code/` (shaders in `shaders/`, gl-matrix in `libs/`) |
| 6–10 parts | 10 parts |
| At least 3 levels | 4 levels: Mountain → Tower → Dome → Telescope |
| A parent with several children | Mountain has 5 children |
| Scale, Rotate, Translate; M = T × R × S | every part (table below) |
| Matrix stack with arrays + `mat4.clone` | `pushMatrix` / `popMatrix` in `main.js` |
| Model, View, Projection matrices | `shaders/vertex.glsl` + `setCamera()` in `main.js` |
| `gl.TRIANGLES` + a color per part | `drawPart()` in `main.js` |
| No animation | Part 1 drew the scene once (animation came in Part 2) |

## Transformations of each part

Each part's final matrix is **Parent × (its own T × R) × S**.

- **T and R** form each part's own **local matrix** (`mat4.create`, `translate`, `rotate`). `mat4.multiply(modelMatrix, modelMatrix, local)` turns it into the part's world matrix, which the children inherit.
- **S** (the size) is applied inside `drawPart()` to a **copy** of the matrix, so the children don't get stretched.

| Part | Parent | Local matrix (T × R) | Scale (size) | Shape |
|---|---|---|---|---|
| Mountain | — (root) | Identity | (30, 5, 30) | cylinder with top 40% as wide |
| Grass Top | Mountain | T(0, 5, 0) | (11.4, 0.1, 11.4) | cylinder |
| Observatory Tower | Mountain | T(2.4, 5.1, -1.6) | (1.6, 2.4, 1.6) | cylinder |
| Dome | Tower | T(0, 2.4, 0) · Ry(150°) | (1.9, 1.1, 1.9) | cone |
| Telescope | Dome | T(0, 0.5, 0) · Rz(-40°) | (0.25, 1.6, 0.25) | cylinder |
| Tent | Mountain | T(-2, 5.1, 0.8) · Ry(25°) | (2.2, 1.5, 2.8) | prism |
| Fire Pit | Mountain | T(0.6, 5.1, 2.4) | (1.1, 0.25, 1.1) | cylinder |
| Flame | Fire Pit | T(0, 0.25, 0) · Ry(20°) | (0.6, 0.9, 0.6) | cone |
| Sun | Mountain | T(0, 5.1, -6) · Rz(35°) · T(7, 0, 0) | (1.4, 0.2, 1.4) disc | cylinder |
| Moon | Sun | T(-7, 0, 0) · Rz(90°) · T(7, 0, 0) | (1, 0.2, 1) disc | cylinder |

The rotation angles above are the Part 1 values; Part 2 animates them.

## Explanation

**Model.** The Mountain is the root and uses the identity matrix, so it sits at the center of the world. Its 5 children are positioned relative to it:

- **Children start where the parent ends.** Everything on the mountain stands at `MOUNTAIN_TOP` = 5.1: the mountain is 5 high, plus 0.1 of grass. The Dome moves up by the Tower's height (2.4). The Flame moves up by the Fire Pit's height (0.25).
- **Sun = orbit pattern** (the Solar System example from the lecture): move to the circle's center, rotate, then move out by the radius.
- **Moon = child of the Sun:** go back to the center, turn 90° more, go out again. So the Moon always stays a quarter circle behind the Sun.

**Matrix stack.** Before drawing a child we call `pushMatrix()` to save the parent's matrix. After the child we call `popMatrix()` to get it back. That way one child's transformations never affect its siblings. The stack is a JavaScript array, and `mat4.clone` copies each matrix because matrices are passed by reference.

**Camera.**
- **View matrix:** we place the camera like an object, `T(0, 10, 17) · Rx(-15°)`. The View matrix is the inverse of that (`mat4.invert`, Unit 3 – Lecture 3).
- **Projection matrix:** `mat4.perspective` with a 45° field of view.

**Shapes.** There are only 3 shape functions in `js/shapes.js`. Each shape stands on y = 0, its top is at y = 1, and it is 1 unit wide, so `scale([w, h, d])` gives the real size directly.

- **Cylinder / Cone:** a loop of 12 pieces using `Math.cos` and `Math.sin`.
- **Mountain:** the same cylinder function, but with the top circle only 40% as wide as the bottom: `buildCylinder(12, 0.4)`.
- **Prism (tent):** 2 triangles plus 3 rectangles.

Each face has a fixed brightness (`a_shade`) so the 3D form shows without lighting.

## Part 1 submission

- [x] Source code
- [x] Screenshot (`Screenshot.png`)
- [x] Hierarchy diagram (`hierarchy-diagram.png`)
- [x] Short explanation (above)

---

# Part 2 — Hierarchical Model Animation

![Animation demo](animation-demo.gif)

The same 10-part hierarchy from Part 1, now animated. The GIF shows one full day and night, sped up.

## Requirement checklist

| Requirement | Where |
|---|---|
| Animate at least 2 connected parts | Dome, Telescope, Sun (+ Moon), Flame |
| One animated part is a child of another animated part | the Telescope tilts while its parent, the Dome, turns |
| Hierarchy from Part 1 kept | same tree, same `pushMatrix` / `popMatrix`, same `world = parent × local` |
| Local matrices updated every frame | each part rebuilds its local matrix from its current angle in `drawScene()` |
| `requestAnimationFrame()` loop | `render(time)` in `main.js` |
| Time-based motion (not frame-based) | `delta = time − previousTime`; every motion is multiplied by `delta` |
| User control (Play/Pause, Speed or Reverse) | all three: buttons, a slider and keys (`js/controls.js`) |

## Animated components and transformations

| Part | Motion | Local matrix, rebuilt every frame | How the value changes |
|---|---|---|---|
| Dome | turns around Y | T(0, 2.4, 0) · Ry(`domeAngle`) | velocity + acceleration + friction (`velocity *= 0.98`) |
| Telescope | tilts up and down | T(0, 0.5, 0) · Rz(−`telescopeTilt`) | `± speed × delta`, kept between 20° and 65° |
| Sun | orbits the sky | T(0, 5.1, −6) · Rz(`sunAngle`) · T(7, 0, 0) | `+= speed × delta`, one day and night every 30 s |
| Moon | follows the Sun | T(−7, 0, 0) · Rz(180°) · T(7, 0, 0) | nothing: it moves because its parent moves |
| Flame | flickers | size (0.6, 0.9 × `flameScale`, 0.6) | grows and shrinks over time |

The sky color follows the Sun's height: day when it is high, night when it is below the horizon. The Moon is now opposite the Sun (180°, it was 90° in Part 1), so it rises when the Sun sets.

## The animation loop

```
render(time) → delta = time − previous → update(delta) → setCamera() + drawScene() → requestAnimationFrame(render)
```

- `update(delta)` only changes the animation values: `updateSky`, `updateObservatory`, `updateCampsite`.
- `drawScene()` only draws: it builds each local matrix from the current values and multiplies it onto its parent's matrix.
- `delta` is capped at 100 ms so the scene doesn't jump after the browser tab was hidden.

## How the parent–child relationships are kept

The tree, the matrix stack and the order of drawing are exactly the same as in Part 1. Only the angles inside the local matrices change. Because a child's world matrix is always **parent × local**, any motion of a parent reaches its children automatically:

- The Dome turns, so the Telescope turns with it, and it adds its own tilt on top.
- The Sun moves, so the Moon moves, even though the Moon's own local matrix never changes.

## Controls

| Control | Effect |
|---|---|
| **Pause / Play** button · `Space` | stop or start the animation |
| **Reverse** button · `R` | run the animation backwards |
| **Speed** slider · `↑` / `↓` | 0.25× to 3× |
| `A` / `D` | turn the Dome by 5° (the Telescope turns with it) |
| `W` / `S` | tilt the Telescope by 5° (within 20°–65°) |
| Mouse wheel | zoom the camera in and out |

Each event only changes a value (the state); the render loop reads it on the next frame and draws.

## Part 2 submission

- [x] Final source code (`source code/`)
- [x] Video or GIF of the animation (`animation-demo.gif`)
- [x] Short explanation (above, and the full presentation: [`Mountain Observatory & Campsite — Hierarchical WebGL Model.pdf`](<Mountain Observatory & Campsite — Hierarchical WebGL Model.pdf>))

## Credits

* Favicon: [Planetarium icons created by Magnific - Flaticon](https://www.flaticon.com/free-icons/planetarium)
