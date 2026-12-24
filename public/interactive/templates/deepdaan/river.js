/* The river at night: sky, far steps, moving light on the water, and any number of lamps. */
window.DeepdaanRiver = (function () {
  'use strict';

  const { seeded, clamp } = window.InviteStage;
  const LAMP_PIXELS = 160;
  const STARS = 70;
  const SPARKLES = 150;

  function createLamp() {
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: LAMP_PIXELS, height: LAMP_PIXELS });
    const c = canvas.getContext('2d');
    const glow = c.createRadialGradient(80, 66, 2, 80, 66, 78);
    [[0, 'rgba(255,214,130,.95)'], [0.14, 'rgba(255,170,70,.5)'], [0.45, 'rgba(255,140,50,.14)'], [1, 'rgba(255,140,50,0)']].forEach(([at, colour]) => glow.addColorStop(at, colour));
    c.fillStyle = glow;
    c.fillRect(0, 0, LAMP_PIXELS, LAMP_PIXELS);
    const shape = (colour, path) => {
      c.fillStyle = colour;
      c.fill(new Path2D(path));
    };
    shape('#2f5d3a', 'M38 92Q80 128 122 92Q112 82 80 84Q48 82 38 92Z');
    Array.from({ length: 9 }, (_, i) => shape(i % 2 ? '#ff8a1f' : '#ffc23d', `M${46 + i * 8.5} 92m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0Z`));
    shape('#a5482a', 'M56 82Q80 108 104 82Q80 88 56 82Z');
    shape('#ffcf66', 'M80 40Q95 64 80 82Q65 64 80 40Z');
    shape('#fffbe6', 'M80 56Q88 70 80 81Q72 70 80 56Z');
    return canvas;
  }
  const lamp = createLamp();

  function drawLamp(context, x, y, size) {
    context.drawImage(lamp, x - size / 2, y - size * 0.56, size, size);
  }

  /* depth 0 is the far bank, 1 is the nearest water. */
  const waterY = (depth, height, horizon) => horizon + (height - horizon) * clamp(depth) ** 1.5;

  function drawBank(context, width, horizon) {
    const random = seeded('ghats');
    context.fillStyle = '#070a1f';
    context.fillRect(0, horizon - 9, width, 10);
    const lights = [];
    let x = -20;
    while (x < width + 20) {
      const wide = 26 + random() * 46;
      const tall = 14 + random() * 30;
      context.fillStyle = '#0a0e28';
      context.fillRect(x, horizon - tall, wide, tall);
      if (random() > 0.55) {
        context.beginPath();
        context.moveTo(x + wide * 0.2, horizon - tall);
        context.quadraticCurveTo(x + wide * 0.42, horizon - tall - 18, x + wide / 2, horizon - tall - 34 - random() * 18);
        context.quadraticCurveTo(x + wide * 0.58, horizon - tall - 18, x + wide * 0.8, horizon - tall);
        context.fill();
      }
      lights.push({ x: x + wide * random(), y: horizon - 4 - random() * (tall - 6) }, { x: x + wide * random(), y: horizon - 3 });
      x += wide + 1;
    }
    context.fillStyle = '#ffbf5e';
    lights.forEach((light) => context.fillRect(light.x, light.y, 2, 2));
  }

  function drawScene(context, width, height, { time = 0, lamps = [], horizonAt = 0.42 }) {
    const horizon = height * horizonAt;
    const sky = context.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#0d1230');
    sky.addColorStop(1, '#3a2a57');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, horizon + 1);
    const water = context.createLinearGradient(0, horizon, 0, height);
    water.addColorStop(0, '#3b2a55');
    water.addColorStop(0.35, '#1b2150');
    water.addColorStop(1, '#0d1230');
    context.fillStyle = water;
    context.fillRect(0, horizon, width, height - horizon);
    const random = seeded('night');
    context.fillStyle = '#fff';
    Array.from({ length: STARS }, () => {
      context.globalAlpha = 0.2 + random() * 0.6;
      context.fillRect(random() * width, random() * horizon * 0.85, 1.4, 1.4);
    });
    context.fillStyle = '#ffb45e';
    Array.from({ length: SPARKLES }, () => {
      const depth = random();
      const phase = random() * 6.3;
      context.globalAlpha = Math.max(0, Math.sin(time * 1.4 + phase)) * 0.3 * (1.1 - depth);
      const long = 4 + depth * 34;
      context.fillRect(random() * width + Math.sin(time * 0.5 + phase) * 8, waterY(depth, height, horizon), long, 1 + depth);
    });
    context.globalAlpha = 1;
    drawBank(context, width, horizon);
    [...lamps].sort((a, b) => a.depth - b.depth).forEach(({ x, depth, phase = 0 }) => {
      const bob = Math.sin(time * 1.3 + phase) * 3 * depth;
      drawLamp(context, x * width, waterY(depth, height, horizon) + bob, 12 + depth * Math.min(170, width * 0.42));
    });
  }

  return { drawScene, drawLamp };
})();
