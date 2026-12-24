/* Turns words into tie-dye dots, by drawing them large, unseen, and keeping a dot wherever there is ink. */
window.BandhejDots = (function () {
  'use strict';

  const SAMPLE_SIZE = 200;
  const PADDING = 20;
  const INK = 110;
  const SMALLEST_WITH_MIDDLE = 3.4;

  function sample(text, rows) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const font = `600 ${SAMPLE_SIZE}px Hind, sans-serif`;
    context.font = font;
    const box = context.measureText(text);
    const width = Math.ceil(box.width) + PADDING * 2;
    const height = Math.ceil(box.actualBoundingBoxAscent + box.actualBoundingBoxDescent) + PADDING * 2;
    Object.assign(canvas, { width, height });
    context.font = font;
    context.lineJoin = 'round';
    context.lineWidth = 5;
    context.fillText(text, PADDING, PADDING + box.actualBoundingBoxAscent);
    context.strokeText(text, PADDING, PADDING + box.actualBoundingBoxAscent);
    const step = SAMPLE_SIZE / rows;
    const { data } = context.getImageData(0, 0, width, height);
    const dots = [];
    for (let row = 0; row * step * 0.866 < height; row += 1) {
      for (let column = 0; column * step < width; column += 1) {
        const x = (column + (row % 2) / 2) * step;
        const y = row * step * 0.866;
        if (data[(Math.floor(y) * width + Math.floor(Math.min(x, width - 1))) * 4 + 3] > INK) dots.push({ x, y });
      }
    }
    return { width, height, step, dots };
  }

  /* A bandhej dot is a ring of undyed cloth with a speck of dye in the middle. */
  function dot(context, x, y, radius, colour, middle) {
    context.fillStyle = colour;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    if (radius < SMALLEST_WITH_MIDDLE) return;
    context.fillStyle = middle;
    context.beginPath();
    context.arc(x, y, radius * 0.36, 0, Math.PI * 2);
    context.fill();
  }

  return { sample, dot };
})();
