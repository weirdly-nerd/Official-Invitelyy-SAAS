/* A painted tile picture: a white church, palms, the river and a sun, in cobalt on white glaze. */
window.AzulejoTiles = (function () {
  'use strict';

  const { svg } = window.InviteStage;
  const DEEP = '#1d3f94';
  const MID = '#5e86cf';
  const PALE = '#c3d5f0';
  const GLAZE = '#fafbf7';
  const YELLOW = '#efb82a';
  const COLUMNS = 3;
  const ROWS = 4;
  const SIDE = 100;

  const path = (d, fill = 'none', stroke = 'none', width = 0) => svg('path', { d, fill, stroke, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });

  function palm(x, y, lean) {
    const top = { x: x + lean, y: y - 128 };
    const fronds = [[-46, -4], [-40, -28], [-14, -42], [16, -42], [42, -26], [46, 0], [-30, 20], [32, 22]];
    return [
      path(`M${x} ${y}Q${x + lean * 0.2} ${y - 70} ${top.x} ${top.y}`, 'none', DEEP, 7),
      ...fronds.map(([dx, dy], i) => path(`M${top.x} ${top.y}Q${top.x + dx * 0.5} ${top.y + dy - 14} ${top.x + dx} ${top.y + dy}Q${top.x + dx * 0.5} ${top.y + dy * 0.6 + 4} ${top.x} ${top.y}Z`, i % 2 ? MID : DEEP))
    ];
  }

  function church() {
    const windows = [[118, 200], [170, 200]].map(([x, y]) => path(`M${x} ${y}v-14a6 6 0 0 1 12 0v14z`, DEEP));
    return [
      path('M92 262V158H112V136L118 118L124 136V150Q150 118 150 96Q150 118 176 150V136L182 118L188 136V158H208V262Z', GLAZE, DEEP, 4),
      path('M150 96V70M140 80H160', 'none', DEEP, 4),
      path('M92 158H208M92 212H208M112 158V262M188 158V262', 'none', MID, 2.5),
      path('M136 262V236a14 14 0 0 1 28 0V262Z', DEEP), ...windows,
      path('M150 168m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0Z', MID, DEEP, 2.5),
      path('M74 280H226M82 271H218M90 262H210', 'none', DEEP, 4)
    ];
  }

  function picture() {
    const rays = Array.from({ length: 24 }, (_, i) => path('M0 -58L4 -84L-4 -84Z', i % 2 ? YELLOW : MID)).map((ray, i) => {
      ray.setAttribute('transform', `translate(150 92) rotate(${i * 15})`);
      return ray;
    });
    const waves = Array.from({ length: 5 }, (_, i) => path(`M0 ${312 + i * 16}${'q12.5 -12 25 0t25 0'.repeat(6)}`, 'none', i % 2 ? MID : DEEP, 4));
    const corner = (x, y, turn) => svg('g', { transform: `translate(${x} ${y}) rotate(${turn})` }, [
      path('M8 8H70Q58 24 38 22Q24 24 22 38Q24 58 8 70Z', PALE, DEEP, 3), path('M16 16Q40 16 36 36Q16 40 16 16Z', YELLOW, DEEP, 2.5)
    ]);
    return [
      path('M0 0H300V400H0Z', GLAZE), path('M0 296H300V400H0Z', PALE), ...rays, ...palm(48, 286, -14), ...palm(252, 286, 16), ...church(), ...waves,
      path('M118 366Q150 392 186 366L176 366L178 330L150 352L134 366Z', GLAZE, DEEP, 4),
      corner(0, 0, 0), corner(300, 0, 90), corner(300, 400, 180), corner(0, 400, 270), path('M4 4H296V396H4Z', 'none', DEEP, 5)
    ];
  }

  /* The picture cut into tiles. Each tile shows its own piece, so turning one breaks the drawing. */
  function cut() {
    return Array.from({ length: COLUMNS * ROWS }, (_, i) => svg('svg', {
      class: 'tile', viewBox: `${(i % COLUMNS) * SIDE} ${Math.floor(i / COLUMNS) * SIDE} ${SIDE} ${SIDE}`
    }, picture()));
  }

  return { picture, cut, COLUMNS };
})();
