"use strict";

// Mountain -> Tower -> Dome -> Telescope

const TOWER_HEIGHT = 2.4;
const DOME_HEIGHT  = 1.1;

const TOWER_WHITE    = [0.92, 0.92, 0.90];
const DOME_SILVER    = [0.70, 0.74, 0.80];
const TELESCOPE_GREY = [0.25, 0.27, 0.32];

// Dome: rotation with acceleration and friction
let domeAngle    = 150 * Math.PI / 180;
let domeVelocity = 0;
const DOME_ACCELERATION = 0.0000006;
const FRICTION          = 0.98;

// Telescope: tilts between two limits (constraint)
let telescopeTilt = 40 * Math.PI / 180;
let tiltDirection = 1;
const TILT_SPEED = 0.0003;
const TILT_MIN   = 20 * Math.PI / 180;
const TILT_MAX   = 65 * Math.PI / 180;

function updateObservatory(delta) {
  // Dome: acceleration only while playing, friction always -> it starts and stops smoothly
  const acceleration = animation.playing ? DOME_ACCELERATION * animation.speed * animation.direction : 0;
  domeVelocity += acceleration * delta;
  domeVelocity *= FRICTION;
  domeAngle    += domeVelocity * delta;

  // Telescope: child of the moving Dome, with its own motion
  if (animation.playing) {
    telescopeTilt += TILT_SPEED * animation.speed * animation.direction * tiltDirection * delta;
    if (telescopeTilt > TILT_MAX) { telescopeTilt = TILT_MAX; tiltDirection = -tiltDirection; }
    if (telescopeTilt < TILT_MIN) { telescopeTilt = TILT_MIN; tiltDirection = -tiltDirection; }
  }
}

function drawObservatory(modelMatrix) {
  // Tower (child of Mountain)
  const towerLocal = mat4.create();
  mat4.translate(towerLocal, towerLocal, [2.4, MOUNTAIN_TOP, -1.6]);
  mat4.multiply(modelMatrix, modelMatrix, towerLocal);   // world = parent x local
  drawPart(shapes.cylinder, modelMatrix, [1.6, TOWER_HEIGHT, 1.6], TOWER_WHITE);
  pushMatrix(modelMatrix);   // save Tower

    // Dome (child of Tower)
    const domeLocal = mat4.create();
    mat4.translate(domeLocal, domeLocal, [0, TOWER_HEIGHT, 0]);
    mat4.rotateY(domeLocal, domeLocal, domeAngle);
    mat4.multiply(modelMatrix, modelMatrix, domeLocal);
    drawPart(shapes.cone, modelMatrix, [1.9, DOME_HEIGHT, 1.9], DOME_SILVER);
    pushMatrix(modelMatrix);   // save Dome

      // Telescope (child of Dome)
      const telescopeLocal = mat4.create();
      mat4.translate(telescopeLocal, telescopeLocal, [0, 0.5, 0]);
      mat4.rotateZ(telescopeLocal, telescopeLocal, -telescopeTilt);
      mat4.multiply(modelMatrix, modelMatrix, telescopeLocal);
      drawPart(shapes.cylinder, modelMatrix, [0.25, 1.6, 0.25], TELESCOPE_GREY);

    modelMatrix = popMatrix();   // back to Dome
  modelMatrix = popMatrix();     // back to Tower
}
