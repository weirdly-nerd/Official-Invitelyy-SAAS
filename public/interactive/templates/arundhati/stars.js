/* The seven stars of Saptarishi at their real positions (right ascension in hours, declination in degrees),
   turned the way they stand in the north-east when they rise: bowl on top, tail towards the ground. */
window.ArundhatiStars = (function () {
  'use strict';

  const { svg, seeded } = window.InviteStage;
  const SEVEN = [
    { name: 'Kratu', ra: 11.062, dec: 61.75, bright: 1 },
    { name: 'Pulaha', ra: 11.031, dec: 56.38, bright: 0.85 },
    { name: 'Pulastya', ra: 11.897, dec: 53.69, bright: 0.85 },
    { name: 'Atri', ra: 12.257, dec: 57.03, bright: 0.62 },
    { name: 'Angiras', ra: 12.9, dec: 55.96, bright: 1 },
    { name: 'Vashistha', ra: 13.399, dec: 54.93, bright: 0.9 },
    { name: 'Marichi', ra: 13.792, dec: 49.31, bright: 0.95 }
  ];
  const CENTRE = { ra: 12.4, dec: 56 };
  const RAD = Math.PI / 180;
  const UNITS_PER_DEGREE = 24;
  const VASHISTHA = 5;

  /* Gnomonic projection: the usual way to lay a small piece of sky flat. */
  function project({ ra, dec }) {
    const [a, d, d0] = [(ra - CENTRE.ra) * 15 * RAD, dec * RAD, CENTRE.dec * RAD];
    const c = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a);
    const east = (Math.cos(d) * Math.sin(a)) / c;
    const north = (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a)) / c;
    return { x: (-north / RAD) * UNITS_PER_DEGREE, y: (east / RAD) * UNITS_PER_DEGREE };
  }

  const points = SEVEN.map((star) => ({ ...star, ...project(star) }));
  /* Really a fifth of a degree away. Drawn further off here, so that a phone can show both. */
  const arundhati = { name: 'Arundhati', x: points[VASHISTHA].x - 25, y: points[VASHISTHA].y - 13 };

  const glow = (id) => svg('radialGradient', { id }, [[0, 1], [0.12, 0.9], [0.3, 0.22], [1, 0]].map(([offset, opacity]) => svg('stop', { offset, 'stop-color': '#dff6e6', 'stop-opacity': opacity })));

  function star({ x, y }, size, glowId) {
    return svg('g', { class: 'star', transform: `translate(${x} ${y})` }, [
      svg('circle', { class: 'star__glow', r: size * 4.4, fill: `url(#${glowId})` }), svg('circle', { class: 'star__core', r: size })
    ]);
  }

  function dust(count, { x, y, width, height }, seed) {
    const random = seeded(seed);
    return Array.from({ length: count }, () => svg('circle', { class: 'dust', cx: x + random() * width, cy: y + random() * height, r: 0.5 + random() ** 3 * 1.8, opacity: 0.25 + random() * 0.6 }));
  }

  return { points, arundhati, star, glow, dust, VASHISTHA };
})();
