"use strict";

// Events only change the state; the render loop in main.js reads it and draws.

const animation = {
  playing: true,
  speed: 1,
  direction: 1,    // 1 = forward, -1 = reverse
  zoom: 1          // camera distance
};

const STEP = Math.PI / 36;   // 5 degrees per key press

const playButton    = document.getElementById("playBtn");
const reverseButton = document.getElementById("reverseBtn");
const speedSlider   = document.getElementById("speedSlider");
const speedValue    = document.getElementById("speedValue");

function togglePlay() {
  animation.playing = !animation.playing;
  playButton.textContent = animation.playing ? "Pause" : "Play";
}

function reverseDirection() {
  animation.direction = -animation.direction;
}

function setSpeed(value) {
  animation.speed = Math.min(3, Math.max(0.25, value));
  speedSlider.value = animation.speed;
  speedValue.textContent = animation.speed.toFixed(2) + "x";
}

playButton.addEventListener("click", togglePlay);
reverseButton.addEventListener("click", reverseDirection);
speedSlider.addEventListener("input", () => setSpeed(parseFloat(speedSlider.value)));

window.addEventListener("keydown", function (e) {
  if (e.key === " ") { e.preventDefault(); togglePlay(); }
  if (e.key === "ArrowUp")   setSpeed(animation.speed + 0.25);
  if (e.key === "ArrowDown") setSpeed(animation.speed - 0.25);
  if (e.key === "r" || e.key === "R") reverseDirection();

  // The Dome carries its child, the Telescope
  if (e.key === "a" || e.key === "A") domeAngle += STEP;
  if (e.key === "d" || e.key === "D") domeAngle -= STEP;
  if (e.key === "w" || e.key === "W") telescopeTilt = Math.min(TILT_MAX, telescopeTilt + STEP);
  if (e.key === "s" || e.key === "S") telescopeTilt = Math.max(TILT_MIN, telescopeTilt - STEP);
});

// Mouse wheel: zoom
document.getElementById("gl").addEventListener("wheel", function (e) {
  e.preventDefault();   // do not scroll the page
  animation.zoom = Math.min(1.5, Math.max(0.6, animation.zoom + (e.deltaY > 0 ? 0.05 : -0.05)));
}, { passive: false });
