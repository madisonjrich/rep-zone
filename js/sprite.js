/* sprite.js
   The moving pixel figure. Two drawings, swapped back and forth by CSS.
*/

// ===================================================================
//  THE MOVING GRAPHIC: two frames of pixel art, flipped by CSS
// ===================================================================
const FRAME_UP = [
  '........................',
  '........................',
  '........................',
  '...................oo...',
  '..................oooo..',
  '..................oooo..',
  '..............#####.....',
  '..........####...#......',
  '......####.......#......',
  '...###...........#......',
  '.##..............##.....',
  '========================',
];
const FRAME_DOWN = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '...................oo...',
  '..................oooo..',
  '...............#..oooo..',
  '........##########......',
  '.#######.........##.....',
  '========================',
];
// colors = which color each letter in the pixel art gets:  # body, o head, = floor
function frameSVG(rows, cls, colors) {
  let r = `<g class="${cls}">`;
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (colors[c]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"/>`;
  }));
  return r + '</g>';
}
function drawSprite(colors) {
  document.getElementById('sprite').innerHTML = frameSVG(FRAME_UP, 'f1', colors) + frameSVG(FRAME_DOWN, 'f2', colors);
}

