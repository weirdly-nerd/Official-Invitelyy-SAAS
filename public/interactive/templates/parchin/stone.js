/* Inlay work: petals and leaves cut from coloured stone, each with a hollow it sits in. */
window.ParchinStone = (function () {
  'use strict';

  const { svg, seeded } = window.InviteStage;
  const STONES = {
    lapis: ['#1d3d8f', '#3a62bd', '#0f2866'],
    carnelian: ['#c2452d', '#e07a4c', '#8f2b1a'],
    jade: ['#2f7d5b', '#66ab86', '#1c5a3f'],
    amber: ['#d9982b', '#f0c465', '#a96d12']
  };
  const PETAL = 'M0 0C-15 -14 -19 -38 0 -62C19 -38 15 -14 0 0Z';
  const LEAF = 'M0 0C-20 -8 -26 -34 -6 -58C14 -40 14 -14 0 0Z';
  let made = 0;

  /* One cut stone: a base colour, a paler face and two hairline veins. */
  function stone(shape, kind) {
    const [base, light, dark] = STONES[kind];
    const random = seeded(`${kind}${made}`);
    made += 1;
    const id = `cut-${made}`;
    const vein = () => `M${-24 + random() * 12} ${-10 - random() * 40}q${10 + random() * 10} ${-12 + random() * 20} 44 ${-14 + random() * 24}`;
    return svg('g', { class: 'stone' }, [
      svg('clipPath', { id }, [svg('path', { d: shape })]),
      svg('g', { 'clip-path': `url(#${id})` }, [
        svg('path', { d: shape, fill: base }),
        svg('path', { d: shape, fill: light, opacity: 0.5, transform: 'translate(-9 3)' }),
        svg('path', { d: vein(), fill: 'none', stroke: light, 'stroke-width': 1.4, opacity: 0.8 }),
        svg('path', { d: vein(), fill: 'none', stroke: dark, 'stroke-width': 1, opacity: 0.6 })
      ]),
      svg('path', { d: shape, fill: 'none', stroke: dark, 'stroke-width': 1.2 })
    ]);
  }

  const hollow = (shape) => svg('path', { class: 'hollow', d: shape });

  function piece({ shape, kind, transform }, hasHollow) {
    return svg('g', { class: 'piece', transform }, [hasHollow && hollow(shape), stone(shape, kind)]);
  }

  /* A lily seen from the front, as a list of pieces so a design can set them one at a time. */
  function flower({ x = 0, y = 0, size = 1, petals = 6, turn = 0, kinds = ['carnelian', 'amber'] }) {
    return Array.from({ length: petals }, (_, i) => ({
      shape: PETAL, kind: kinds[i % kinds.length],
      transform: `translate(${x} ${y}) rotate(${turn + (360 / petals) * i}) scale(${size}) translate(0 -7)`
    }));
  }

  const leaf = ({ x, y, turn, size = 1, flip = 1 }) => ({ shape: LEAF, kind: 'jade', transform: `translate(${x} ${y}) rotate(${turn}) scale(${size * flip} ${size})` });

  return { flower, leaf, piece, STONES };
})();
