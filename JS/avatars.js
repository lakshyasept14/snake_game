// 30 Retro 8x8 Pixel-Art Avatars aligned with the Snake Game palette
const AVATAR_SPECS = [
  {
    name: 'Viper',
    palette: { g: '#2ecc40', d: '#0b5d1e', o: '#ff851b', r: '#ff4136' },
    grid: [
      '..dddd..',
      '.dggggd.',
      'dgogggod',
      'dggggggd',
      '.dggggd.',
      '..dggd..',
      '..d..r..',
      '.r.r....',
    ],
  },
  {
    name: 'Cobra',
    palette: { d: '#1f6f3b', l: '#638a1b', y: '#ffdc00', r: '#ff4136' },
    grid: [
      '..dddd..',
      '.dlllld.',
      'dlyddyld',
      'dllddlld',
      'dddddddd',
      '.dddddd.',
      '..drrd..',
      '..dddd..',
    ],
  },
  {
    name: 'Crown',
    palette: { y: '#ffdc00', o: '#ff851b', r: '#ff4136', b: '#7fdbff' },
    grid: [
      '........',
      'y..yy..y',
      'yy.yy.yy',
      'yyyyyyyy',
      'yrbyybyr',
      'yyyyyyyy',
      'oooooooo',
      '........',
    ],
  },
  {
    name: 'Apple',
    palette: { g: '#2ecc40', r: '#ff4136', o: '#ff851b', w: '#f0f8ff' },
    grid: [
      '....gg..',
      '...g....',
      '.rrrrrr.',
      'rworrrrr',
      'rrrrrrrr',
      'rrrrrrro',
      '.rrrrro.',
      '..oooo..',
    ],
  },
  {
    name: 'Skull',
    palette: { w: '#f0f8ff', s: '#b0c4de', d: '#230505' },
    grid: [
      '..wwww..',
      '.wwwwww.',
      'wwddwwdd',
      'wwddwwdd',
      '.wwwwww.',
      '..wddw..',
      '..wsws..',
      '..ssss..',
    ],
  },
  {
    name: 'Ghost',
    palette: { c: '#39cccc', w: '#f0f8ff', d: '#001f3f' },
    grid: [
      '..cccc..',
      '.cccccc.',
      'ccwwccww',
      'ccdwccdw',
      'cccccccc',
      'cccccccc',
      'cccccccc',
      'c.cc.cc.',
    ],
  },
  {
    name: 'Invader',
    palette: { l: '#01ff70', d: '#0b5d1e' },
    grid: [
      '..l..l..',
      '...ll...',
      '..llll..',
      '.llddll.',
      'llllllll',
      'l.llll.l',
      'l.l..l.l',
      '..l..l..',
    ],
  },
  {
    name: 'Bot',
    palette: { s: '#aaaaaa', w: '#f0f8ff', c: '#7fdbff', r: '#ff4136' },
    grid: [
      '...rr...',
      '...ss...',
      '.ssssss.',
      'ssccsscc',
      'ssssssss',
      'sswwwwss',
      '.ssssss.',
      '..s..s..',
    ],
  },
  {
    name: 'Frog',
    palette: { g: '#2ecc40', l: '#638a1b', w: '#f0f8ff', d: '#042105' },
    grid: [
      '.gg..gg.',
      'gwdggdwg',
      '.gggggg.',
      'gggggggg',
      'gddddddg',
      '.llllll.',
      'll....ll',
      '........',
    ],
  },
  {
    name: 'Cat',
    palette: { o: '#ff851b', y: '#ffdc00', d: '#3d1b1b', p: '#ff69b4' },
    grid: [
      'o......o',
      'oo....oo',
      'oooooooo',
      'oydooody',
      'ooopppoo',
      '.oooooo.',
      '.oo..oo.',
      '........',
    ],
  },
  {
    name: 'Fox',
    palette: { o: '#ff851b', w: '#f0f8ff', d: '#230505' },
    grid: [
      'o......o',
      'oo....oo',
      'oooooooo',
      'odoooood',
      'oowwwwoo',
      '.wwddww.',
      '..wwww..',
      '........',
    ],
  },
  {
    name: 'Owl',
    palette: { b: '#a0522d', y: '#ffdc00', w: '#f0f8ff', d: '#230505' },
    grid: [
      '.b....b.',
      '.bbbbbb.',
      'bwwbbwwb',
      'bwdbydwb',
      '.bbwwbb.',
      '.bwwwwb.',
      '..bbbb..',
      '..y..y..',
    ],
  },
  {
    name: 'Dragon',
    palette: { r: '#ff4136', o: '#ff851b', y: '#ffdc00', d: '#85144b' },
    grid: [
      '.y....y.',
      '.rrrrrr.',
      'rryrryrr',
      'rrrrrrrr',
      '.rrddrr.',
      '..roor..',
      '.oo..oo.',
      '........',
    ],
  },
  {
    name: 'Bat',
    palette: { p: '#b10dc9', d: '#4b0082', r: '#ff4136' },
    grid: [
      '..p..p..',
      'p.pppp.p',
      'ppprrppp',
      'pppppppp',
      'p.dddd.p',
      'p..dd..p',
      '........',
      '........',
    ],
  },
  {
    name: 'Spider',
    palette: { d: '#111111', r: '#ff4136', s: '#555555' },
    grid: [
      's......s',
      '.s.dd.s.',
      's.dddd.s',
      '.drrddrd',
      's.dddd.s',
      '.s.dd.s.',
      's......s',
      '........',
    ],
  },
  {
    name: 'Sword',
    palette: { w: '#f0f8ff', s: '#aaaaaa', y: '#ffdc00', b: '#8b4513' },
    grid: [
      '......ww',
      '.....wws',
      '....wws.',
      '...wws..',
      '.ywws...',
      '..yy....',
      '.b..y...',
      'b.......',
    ],
  },
  {
    name: 'Shield',
    palette: { y: '#ffdc00', r: '#85144b', w: '#f0f8ff' },
    grid: [
      '.yyyyyy.',
      'yrrrrrry',
      'yrrwwrry',
      'yrrwwrry',
      'yrrrrrry',
      '.yrrrry.',
      '..yrry..',
      '...yy...',
    ],
  },
  {
    name: 'Heart',
    palette: { r: '#ff4136', w: '#f0f8ff', d: '#85144b' },
    grid: [
      '.rr..rr.',
      'rwrr.rrr',
      'rrrrrrrr',
      'rrrrrrrr',
      '.rrrrrd.',
      '..rrrd..',
      '...rd...',
      '........',
    ],
  },
  {
    name: 'Star',
    palette: { y: '#ffdc00', o: '#ff851b', w: '#f0f8ff' },
    grid: [
      '...yy...',
      '...yw...',
      'yyyyyyyy',
      '.yyyyyo.',
      '..yyyy..',
      '.yy..yy.',
      'yy....yy',
      '........',
    ],
  },
  {
    name: 'Gem',
    palette: { g: '#01ff70', e: '#2ecc40', w: '#f0f8ff' },
    grid: [
      '..gggg..',
      '.gwgggg.',
      'gwggggge',
      'ggggggge',
      '.ggggge.',
      '..ggge..',
      '...ge...',
      '........',
    ],
  },
  {
    name: 'Potion',
    palette: { b: '#8b4513', w: '#f0f8ff', c: '#0074d9', l: '#7fdbff' },
    grid: [
      '...bb...',
      '...ww...',
      '..wwww..',
      '.wllllw.',
      '.wccccw.',
      '.wccccw.',
      '..wwww..',
      '........',
    ],
  },
  {
    name: 'Flame',
    palette: { r: '#ff4136', o: '#ff851b', y: '#ffdc00' },
    grid: [
      '...r....',
      '..rrr...',
      '..rorr..',
      '.rooor..',
      '.royoor.',
      '.ryyyor.',
      '..yyyy..',
      '........',
    ],
  },
  {
    name: 'Bolt',
    palette: { y: '#ffdc00', o: '#ff851b', w: '#f0f8ff' },
    grid: [
      '....yy..',
      '...yyw..',
      '..yyw...',
      '.yyyyyy.',
      '...yyo..',
      '..yyo...',
      '.yy.....',
      '........',
    ],
  },
  {
    name: 'Rocket',
    palette: { w: '#f0f8ff', r: '#ff4136', c: '#7fdbff', y: '#ffdc00' },
    grid: [
      '...rr...',
      '..rwwr..',
      '..wccw..',
      '..wwww..',
      '.rwwwwr.',
      'rrwwwwrr',
      '..y..y..',
      '..r..r..',
    ],
  },
  {
    name: 'Shroom',
    palette: { r: '#ff4136', w: '#f0f8ff', s: '#ffe4c4' },
    grid: [
      '..rrrr..',
      '.rwrrwr.',
      'rrrrrrwr',
      'rwrrrrrr',
      '..ssss..',
      '..ssss..',
      '..ssss..',
      '........',
    ],
  },
  {
    name: 'Trophy',
    palette: { y: '#ffdc00', o: '#ff851b' },
    grid: [
      '.yyyyyy.',
      'oyyyyyyo',
      'oyyyyyyo',
      '.yyyyyy.',
      '..yyyy..',
      '...yy...',
      '..oooo..',
      '.oooooo.',
    ],
  },
  {
    name: 'Key',
    palette: { y: '#ffdc00', o: '#ff851b' },
    grid: [
      '.yyy....',
      'y...y...',
      'y...yyyy',
      '.yyy..yo',
      '......y.',
      '........',
      '........',
      '........',
    ],
  },
  {
    name: 'Bomb',
    palette: { d: '#222222', s: '#777777', y: '#ffdc00', r: '#ff4136' },
    grid: [
      '.....ry.',
      '....y...',
      '..dddd..',
      '.dsdddd.',
      '.dddddd.',
      '.dddddd.',
      '..dddd..',
      '........',
    ],
  },
  {
    name: 'Cactus',
    palette: { g: '#2ecc40', d: '#0b5d1e', l: '#01ff70' },
    grid: [
      '...gg...',
      'g..gl..g',
      'g..gg..g',
      'gggggggg',
      '...gg...',
      '...gd...',
      '...gd...',
      '..dddd..',
    ],
  },
  {
    name: 'Ninja',
    palette: { d: '#111111', r: '#ff4136', s: '#ffe4c4', e: '#230505' },
    grid: [
      '..dddd..',
      '.drrrrd.',
      '.dssssd.',
      'ddesedd.',
      '.dddddd.',
      '..dddd..',
      '.dd..dd.',
      '........',
    ],
  },
];

const AVATAR_COUNT = AVATAR_SPECS.length;

function getAvatarName(avatarId) {
  return AVATAR_SPECS[avatarId]?.name ?? 'Avatar';
}

function createAvatarSvg(avatarId, className = 'avatar-svg') {
  const spec = AVATAR_SPECS[avatarId] ?? AVATAR_SPECS[0];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 8 8');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  if (className) {
    svg.setAttribute('class', className);
  }

  for (let y = 0; y < spec.grid.length; y++) {
    const row = spec.grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const color = spec.palette[ch];
      if (!color) continue;
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', '1');
      rect.setAttribute('height', '1');
      rect.setAttribute('fill', color);
      svg.appendChild(rect);
    }
  }
  return svg;
}
