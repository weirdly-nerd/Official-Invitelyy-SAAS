/* Marigolds, drawn as sprites for canvas and as SVG. Shared by the designs that hang flowers. */
(function (root) {
  'use strict';

  const { svg, seeded } = root.InviteStage;
  const TONES = [['#f58a07', '#d95f02', '#ffb52e'], ['#ffc22e', '#ee9a09', '#ffe07a'], ['#e8590c', '#b83d06', '#ff8b3d']];
  const RINGS = [[1, 16], [0.8, 14], [0.6, 11], [0.4, 8], [0.2, 5]];

  function drawRing(context, middle, radius, [share, count], [base, dark, light], random) {
    const away = radius * share * 0.74;
    const petal = radius * 0.27;
    Array.from({ length: count }, (_, i) => {
      const angle = ((i + share) / count) * Math.PI * 2 + (random() - 0.5) * 0.16;
      const x = middle + Math.cos(angle) * away;
      const y = middle + Math.sin(angle) * away;
      context.fillStyle = dark;
      context.beginPath();
      context.arc(x, y + petal * 0.14, petal, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = share < 0.5 ? light : base;
      context.beginPath();
      context.arc(x, y, petal * 0.88, 0, Math.PI * 2);
      context.fill();
    });
  }

  /* One picture per tone, drawn once and stamped many times. */
  function sprites(size) {
    return TONES.map((tones, index) => {
      const canvas = document.createElement('canvas');
      Object.assign(canvas, { width: size, height: size });
      const context = canvas.getContext('2d');
      const random = seeded(`marigold ${index}`);
      RINGS.forEach((ring) => drawRing(context, size / 2, size / 2 - 1, ring, tones, random));
      return canvas;
    });
  }

  /* A large ruffled flower, for looking at closely. */
  function bloom(seed, tone = 0) {
    const [base, dark, light] = TONES[tone % TONES.length];
    const random = seeded(seed);
    const rings = [96, 82, 68, 54, 41, 28, 16].flatMap((away, ring) => {
      const count = Math.max(6, Math.round(away / 4.2));
      return Array.from({ length: count }, (_, i) => {
        const turn = (360 / count) * i + ring * 9 + random() * 7;
        const wide = 11 + away * 0.06;
        return svg('path', {
          d: `M0 0C${-wide} ${-away * 0.5} ${-wide} ${-away} ${-wide * 0.35} ${-away}L0 ${-away * 0.93}L${wide * 0.35} ${-away}C${wide} ${-away} ${wide} ${-away * 0.5} 0 0Z`,
          transform: `rotate(${turn})`, fill: random() > 0.45 ? base : light, stroke: dark, 'stroke-width': 1
        });
      });
    });
    return svg('svg', { class: 'bloom', viewBox: '-100 -100 200 200' }, rings);
  }

  root.InviteMarigold = { sprites, bloom, TONES };
})(window);
