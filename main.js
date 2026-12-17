import { CHAPTERS, LINKS, MapId, PuzzleType, quote, Water } from './bible.js'
import {
  BOOKS, GEM_SLOTS, Key, Mode, Tile, altarOf, colourOf, findTile, foundPagesOf, gemOnTable, interactable, isEaten, isBridgeUp, isHouseDoor, isNpc, isReading, isShut, isTrail, isTyping,
  axisOf, concordanceOf, isLinked, keepersOf, linksOf, pagesOf, puzzleOf, puzzlesOf,
  readingsOf, readSave, rowsOf, StartOption, startMenu, chooseStart, tileAt, typeText, update, visibleItems, isFlooded, isGateOpen, waterOf,
} from './game.js'

// Shown on the start screen and kept in the save, so every bug report names its build.
const BUILD = 'beta 0.1'
const SCALE = 6
const STEP_MS = 350
const TILE = 16
const VIEW_W = 15
const VIEW_H = 10
const LINE = 9
// `gap` is the margin between cells in the sheet.
const sheet = (src, columns, gap = 0) => ({ image: Object.assign(new Image(), { src }), columns, gap })
const TOWN = sheet('assets/town.png', 12)
const RPG = sheet('assets/rpg.png', 57, 1)
const SPRITES = sheet('assets/sprites.png', 9)
const cell = (from, index) => ({ sheet: from, index })
const rpg = (column, row) => cell(RPG, row * RPG.columns + column)
const GRASS = cell(TOWN, 0)
const PATH = cell(TOWN, 25)
const EXIT = cell(TOWN, 109)
const DAY_STONE = rpg(46, 16)
const SLAB = rpg(44, 17)
// Ground comes in variants picked by position, so the garden gets tufts, flowers and fallen leaves.
const SURFACES = {
  [Tile.GRASS]: [
    ...Array(24).fill([GRASS]), [cell(TOWN, 1)], [cell(TOWN, 2)], [GRASS, rpg(29, 9)], [GRASS, rpg(30, 9)], [GRASS, rpg(31, 9)],
    [GRASS, rpg(28, 9)], [GRASS, rpg(43, 23)], [GRASS, rpg(22, 10)],
  ],
  [Tile.CRACKED]: [[rpg(6, 0)]],
  [Tile.FLOOR]: [[rpg(8, 2)]],
  [Tile.WALL]: [[rpg(34, 16)]],
  [Tile.GATE]: [[rpg(34, 16)]],
  // The reservoir's bed, dry once most of its water is let down.
  [Tile.SHORE]: [[rpg(6, 0)]],
}
// Objects stand on the ground around them, in variants picked by position.
const OBJECTS = {
  [Tile.TREE]: [rpg(13, 9), rpg(15, 9), rpg(16, 9), rpg(18, 9), rpg(13, 9), rpg(14, 9), rpg(19, 9), rpg(24, 9)],
  [Tile.ROCK]: [rpg(55, 21), rpg(54, 22), rpg(54, 19)],
  [Tile.DEAD_TREE]: [rpg(27, 9)],
  [Tile.TABLE]: [rpg(20, 6)],
}
// Landmarks, and the keepers' things beside their houses: a notebook of stars, a lamp, an axe in a stump, a barrel.
const BIG_STONE = rpg(50, 16)
const OLIVE_LETTER = 'x'
const LANDMARKS = { a: rpg(48, 16), b: BIG_STONE, d: BIG_STONE, z: BIG_STONE, [OLIVE_LETTER]: rpg(16, 9), N: rpg(42, 15), L: rpg(52, 17), P: rpg(53, 21), Q: rpg(23, 0) }
// The stump and the barrel are brown like the dry ground, so they stand on a patch of grass to be seen.
const ON_GRASS = new Set(['P', 'Q'])
// A landmark that takes a block of tiles is one image, cut into a cell per tile.
const BIG_LANDMARKS = { c: sheet('assets/knowledge-tree.png', 4) }
// A tall tree stands on two tiles of the same character: the upper one is its top.
// The tree of life is two of them side by side, hung with golden fruit.
const TALL = { [Tile.LIFE_TREE]: [rpg(23, 10), rpg(23, 11)] }
const GOLDEN_FRUITS = ['', '', '', '....yw..........', '....yy......yw..', '............yy..', '', '........yw......', '........yy......']
// Planks laid across the river while the orchard's bridge is up.
const PLANKS = ['', '', 'oooooooooooooooo', ...Array(10).fill('pbppbppbppbppbpp'), 'oooooooooooooooo']
const FRUIT_TREE = rpg(23, 9)
// Ripe fruit drawn over a fruit tree that was not eaten from, so the trees stand out in the orchard.
const FRUITS = ['', '', '', '', '..........rw....', '...rw.....rr....', '...rr...........', '.......rw.......', '.......rr...rw..', '............rr..']
// Dark olives on the keeper's olive tree.
const OLIVES = ['', '', '', '....o.....o.....', '.......o.....o..', '..o.....o.......', '.....o......o...', '.........o......']
const EATEN_TREE = rpg(13, 9)
const WATER_SHALLOW = '#6fb8ee'
const WATER_DEEP = '#4d97dd'
const WATER_BANK = '#47324b'
const WATER_FOAM = '#a8dcf7'
const WATER_RIPPLE = '#8cc9f0'
const RIPPLE_MS = 700
// The summit is seen at night.
const NIGHT = 'rgba(20, 24, 70, 0.45)'
const MIST = 'rgba(235, 240, 245, 0.85)'
const SPRAY = 'rgba(255, 255, 255, 0.6)'
const NEIGHBORS = [[0, -1], [1, 0], [0, 1], [-1, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]
// Hand-drawn pixels, one character per pixel. '.' is transparent.
const PIXEL_COLORS = {
  o: '#47324b', y: '#ffd54f', w: '#ffffff', s: '#f0c8a0', r: '#e5533d', l: '#d8e2ee', b: '#7a5230', g: '#5d7a2e', p: '#c8925a',
  u: WATER_SHALLOW,
}
const CHERUB = [
  '................', '.yy..........yy.', 'yyyy..oooo..yyyy', 'yyyyyossssoyyyyy', '.yyyyossssoyyyy.', '.yyyyoossooyyyy.',
  '..yyyowwwwoyyy..', '..yyowwwwwwoyy..', '...yowwwwwwoy...', '....owwwwwwo....', '....owwwwwwo....', '...owwwwwwwwo...',
  '...owwwwwwwwo...', '...oooooooooo...', '....oo....oo....',
]
// The village's boathouse, dovecote, the keeper's net, his holed boat and his note on a post.
const BOATHOUSE = [
  '................', '.......oo.......', '.....obbbbo.....', '...obbbbbbbbo...', '.obbbbbbbbbbbbo.', 'oooooooooooooooo', '.oppppppppppppo.',
  '.oppppppppppppo.', '.opoooooooooopo.', '.opobbbbbbbbopo.', '.opobbbbbbbbopo.', '.opobbbbbbbbopo.', '.opobbbbbbbbopo.', '.opobbbbbbbbopo.',
  '.oooooooooooooo.',
]
const DOVECOTE = [
  '................', '.....oooooo.....', '....obbbbbbo....', '...obbbbbbbbo...', '...oppppppppo...', '...opoooooopo...', '...opoooooopo...',
  '...oppppppppo...', '...oooooooooo...', '.......ob.......', '.......ob.......', '.......ob.......', '.......ob.......', '.......ob.......',
  '......oooo......',
]
const NET = [
  '................', '................', '.o............o.', '.oooooooooooooo.', '.ol.l.l.l.l.l.o.', '.o.l.l.l.l.l.lo.', '.ol.l.l.l.l.l.o.',
  '.o.l.l.l.l.l.lo.', '.ol.l.l.l.l.l.o.', '.o.l.l.l.l.l.lo.', '.ol.l.l.l.l.l.o.', '.o............o.', '.o............o.', '.o............o.',
  'oo............oo',
]
const BOAT = [
  '', '', '', '', '', '..oooooooooooo..', '.obbbbbbbbbbbbo.', 'obbbbbbbbbbbbbbo', 'obpbpbpbpbpbpbbo', 'obbbbbobbbbbbbbo', 'obbbbbbbbbbbbbbo',
  '.oooooooooooooo.',
]
const NOTE = [
  '................', '................', '....oooooooo....', '....owwwwwwo....', '....owoowowo....', '....owwwwwwo....', '....owooowwo....',
  '....owwwwwwo....', '....oooooooo....', '.......ob.......', '.......ob.......', '.......ob.......', '.......ob.......', '.......ob.......',
  '......oooo......',
]
// The dove sits on its dovecote, with an olive leaf in its beak once it came back with one.
const DOVECOTE_LETTER = 'w'
const DOVE = ['....ww...', '.wwwwwy..', 'wwwww....', '..o.o....']
const DOVE_WITH_LEAF = ['....ww...', '.wwwwwygg', 'wwwww..g.', '..o.o....']
// A gate in the dam, under the wheel that turns it: its planks down, or raised with the water running under them.
const GATE_WHEEL = ['.....oooooo.....', '....ob....bo....', '....o.bbbb.o....', '....ob....bo....', '.....oooooo.....', '.......oo.......']
const GATE_SHUT = [...GATE_WHEEL, '..oooooooooooo..', ...Array(8).fill('..obpbpbpbpbpo..'), '..oooooooooooo..']
const GATE_OPEN = [
  ...GATE_WHEEL, '..oooooooooooo..', '..obpbpbpbpbpo..', '..oooooooooooo..', '..ouuwuuuuwuuo..', '..ouuuuwuuuuuo..', '..owuuuuuwuuuo..',
  '..ouuuwuuuuuwo..', '..ouwuuuuwuuuo..', '..ouuuuuuuuuuo..',
]
// Stones drawn by hand: the angels on the orchard's far bank. And the village's things.
const DRAWN_LANDMARKS = { V: CHERUB, u: BOATHOUSE, [DOVECOTE_LETTER]: DOVECOTE, E: NET, I: BOAT, G: NOTE }
// A lock that is the door tile of a house: the house is drawn over it, boarded up until the lock opens.
const DOOR_LOCKS = new Set(['k', 'j'])
// Wooden planks over the doorway of the house's bottom-left quarter, while the keeper's house is shut.
const CLOSED_DOOR = ['bbbb', 'bobb', 'bobb', 'bobb', 'bobb', 'bobb', 'bobb', 'bobb', 'bobb', 'bbbb']
const CLOSED_DOOR_AT = { x: 6, y: 4 }
const FLAMING_SWORD = [
  '.......rr.......', '......ryyr......', '.....ryllyr.....', '......rllr......', '.....ryllyr.....', '......rllr......',
  '.....ryllyr.....', '......rllr......', '.......ll.......', '.......ll.......', '....oooooooo....', '.......oo.......',
  '.......oo.......', '......oyyo......', '.......oo.......',
]
const THORNS = [
  '................', '................', '...b......b.....', '.b..b..b..b..b..', '..bbgb.b.bgbb...', 'b..bggbbbggb..b.',
  '.b.gbgbgbgbgb.b.', '..bbgbbgbbgbbb..', '.bgbbggbggbbgb..', 'bggbgbbgbbgbggb.', '.gbbgbgbgbgbbg..', '..bgbbgbbgbgb...',
  '...bbgbbgbbb....',
]
const CRACKS = [
  '................', '..b.............', '...b.......b....', '...bb.....b.....', '.....b...b......', '......bbb.......',
  '......b.........', '.....b..........', '....b.......b...', '............b...', '...........b.b..', '..........b...b.',
]
// The serpent slides out of a hollow in its tree and back in, head first. It also sits beside the prompt of its puzzle.
const SERPENT = ['..oooo.......', '.oggggooooooo', 'rogoggggggggg', '.ogggyyyyyyyy', '..ooooooooooo']
const HOLLOW = ['.oo', 'ooo', 'ooo', 'ooo', 'ooo', 'ooo', '.oo']
// Where the hollow is, in pixels from the top left of the tree.
const HOLLOW_AT = { x: 41, y: 26 }
const SERPENT_MS = 900
const PORTRAITS = { c: SERPENT }
// A house, drawn over its 2x2 tiles: the elder's, where the game starts at its door, and each keeper's.
const HOUSE = [
  '................................',
  '................................',
  '..............oooo..............',
  '.............obpbpo.............',
  '............obbbbbbo............',
  '...........obbbbbbbbo...........',
  '.........obpbpbpbpbpbpo.........',
  '........obbbbbbbbbbbbbbo........',
  '.......obbbbbbbbbbbbbbbbo.......',
  '.....obpbpbpbpbpbpbpbpbpbpo.....',
  '....obbbbbbbbbbbbbbbbbbbbbbo....',
  '...obbbbbbbbbbbbbbbbbbbbbbbbo...',
  '.obpbpbpbpbpbpbpbpbpbpbpbpbpbpo.',
  '.obbbbbbbbbbbbbbbbbbbbbbbbbbbbo.',
  'oooooooooooooooooooooooooooooooo',
  '..oppppppppppppppppppppppppppo..',
  '..oppppppppppppppppppppppppppo..',
  '..oppppppppppppppppppppppppppo..',
  '..oppppppppppppppppbbbbbbbbppo..',
  '..oppbbbbbbppppppppboobboobppo..',
  '..oppboooobppppppppboobboobppo..',
  '..oppboooobppppppppbbbbbbbbppo..',
  '..oppboooobppppppppboobboobppo..',
  '..oppboooobppppppppboobboobppo..',
  '..oppboooobppppppppbbbbbbbbppo..',
  '..oppboooobppppppppppppppppppo..',
  '..oppboooobppppppppppppppppppo..',
  '..oppboooobppppppppppppppppppo..',
  '..oppboooobppppppppppppppppppo..',
  '..oppboooobppppppppppppppppppo..',
  '..oooooooooooooooooooooooooooo..',
  '................................',
]
// A signpost at the end of each trail out of the valley.
const SIGNPOST = [
  '................', '................', '..ooooooooooo...', '..oppppppppppo..', '..opbbpbpbbppoo.', '..oppppppppppppo', '..opbpbbpbbpppo.', '..oppppppppppo..',
  '..ooooooooooo...', '......obo.......', '......obo.......', '......obo.......', '......obo.......', '......obo.......', '.....ooooo......', '................',
]
// A door lock is a landmark letter, so it only counts on a map where that letter is a landmark (the valley's k is a trail).
const isHouse = (map, tile) => tile === Tile.HOUSE || (DOOR_LOCKS.has(tile) && isNpc(map, tile))
const houseQuarter = (map, x, y) => {
  const column = isHouse(map, tileAt(map, x - 1, y)) ? TILE : 0
  const row = isHouse(map, tileAt(map, x, y - 1)) ? TILE : 0
  return HOUSE.slice(row, row + TILE).map((line) => line.slice(column, column + TILE))
}
// Lit lines carved on a big stone whose puzzle is solved.
const INSCRIBED = [...Array(6).fill(''), '.....yy.yyy.....', '', '.....yyy.yy.....', '', '.....y.yyy......']
// A lit mark on a day stone that was filled in.
const LIT = [...Array(8).fill(''), '........yy......', '.......ywwy.....', '.......ywwy.....', '........yy......']
// One color per gem, in the order of the pedestals' needs. Placed gems fly one by one into a ring of sockets.
const GEM_COLORS = ['#fff59d', '#81d4fa', '#9ccc65', '#ffb74d', '#4db6ac', '#e57373', '#ce93d8']
const GEM_RING = 6
const GEM_STAGGER_MS = 160
const GEM_FLIGHT_MS = 450
const CROSS = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const FACING_COLUMN = { [Key.DOWN]: 0, [Key.UP]: 1, [Key.LEFT]: 2, [Key.RIGHT]: 2 }
const WALK_FRAMES = [0, 1, 0, 2]
const KEYS = {
  ArrowUp: Key.UP, w: Key.UP, ArrowDown: Key.DOWN, s: Key.DOWN, ArrowLeft: Key.LEFT, a: Key.LEFT,
  ArrowRight: Key.RIGHT, d: Key.RIGHT, z: Key.CONFIRM, Enter: Key.CONFIRM, x: Key.CANCEL, Escape: Key.CANCEL, c: Key.NOTEBOOK,
  Tab: Key.NOTEBOOK, Backspace: Key.ERASE,
}

const ctx = document.querySelector('canvas').getContext('2d')
ctx.scale(SCALE, SCALE)
ctx.imageSmoothingEnabled = false
ctx.font = '7px monospace'
ctx.textBaseline = 'top'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const snap = (value) => Math.round(value * SCALE) / SCALE

function wrap(text, width) {
  return text.split(' ').reduce((lines, word) => {
    const last = lines.at(-1)
    const candidate = last ? `${last} ${word}` : word
    return !last || ctx.measureText(candidate).width <= width ? [...lines.slice(0, -1), candidate] : [...lines, word]
  }, [])
}

const drawText = (text, x, y, width) =>
  wrap(text, width).reduce((top, line) => {
    ctx.fillText(line, x, top)
    return top + LINE
  }, y)

function drawBox(x, y, width, height) {
  ctx.fillStyle = '#fff'
  ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = '#000'
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
  ctx.fillStyle = '#000'
}

const mix = (x, y, salt) => Math.imul(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(salt, 83492791), 2654435761) >>> 0

function surfaceKind(map, x, y) {
  const kinds = [1, 2, 3].flatMap((reach) => CROSS.map(([dx, dy]) => tileAt(map, x + dx * reach, y + dy * reach)))
  return kinds.find((tile) => tile === Tile.GRASS || tile === Tile.CRACKED || tile === Tile.FLOOR) ?? Tile.GRASS
}

const isWet = (state, x, y) =>
  tileAt(state.map, x, y) === Tile.WATER || tileAt(state.map, x, y) === Tile.BRIDGE || isFlooded(state, { x, y })
const variantOf = (cells, x, y) => cells[mix(x, y, 0) % cells.length]

function tileCells(state, tile, x, y) {
  const { map } = state
  if (isWet(state, x, y)) return []
  if (SURFACES[tile]) return variantOf(SURFACES[tile], x, y)
  if (tile === Tile.PATH || tile === Tile.SPAWN || tile === Tile.FAR_BANK || tile === Tile.FORD || isTrail(map, tile)) return [PATH]
  if (tile === Tile.EXIT) return [EXIT]
  const ground = SURFACES[surfaceKind(map, x, y)][0]
  if (OBJECTS[tile]) return [...ground, variantOf(OBJECTS[tile], x, y)]
  if (LANDMARKS[tile]) return [...(ON_GRASS.has(tile) ? [GRASS] : ground), LANDMARKS[tile]]
  if (BIG_LANDMARKS[tile]) {
    const origin = findTile(map, tile)
    return [...ground, cell(BIG_LANDMARKS[tile], (y - origin.y) * BIG_LANDMARKS[tile].columns + x - origin.x)]
  }
  if (TALL[tile]) return [...ground, TALL[tile][tileAt(map, x, y + 1) === tile ? 0 : 1]]
  if (tile === Tile.FRUIT_TREE) return [...ground, isEaten(state, { x, y }) ? EATEN_TREE : FRUIT_TREE]
  if (isReading(map, tile) && !DRAWN_LANDMARKS[tile]) return [...ground, /\d/.test(tile) ? DAY_STONE : SLAB]
  return ground
}

const isLit = ({ map, read }, tile) => isReading(map, tile) && Boolean(readingsOf(map)[tile].puzzle) && read.includes(tile)

function drawPixels(pattern, left, top, width = Infinity) {
  pattern.forEach((line, row) => [...line].forEach((pixel, column) => {
    if (pixel === '.' || column >= width) return
    ctx.fillStyle = PIXEL_COLORS[pixel]
    ctx.fillRect(left + column, top + row, 1, 1)
  }))
}

function drawWater(state, mapX, mapY, left, top) {
  const [up, right, down, west, northWest, northEast, southEast, southWest] = NEIGHBORS.map(
    ([dx, dy]) => !isWet(state, mapX + dx, mapY + dy),
  )
  const paint = (color, [x, y, width, height]) => {
    ctx.fillStyle = color
    ctx.fillRect(left + x, top + y, width, height)
  }
  paint([up, right, down, west, northWest, northEast, southEast, southWest].some(Boolean) ? WATER_SHALLOW : WATER_DEEP, [0, 0, TILE, TILE])
  const phase = Math.floor(performance.now() / RIPPLE_MS) % 2
  const seed = (mapX * 7 + mapY * 13) % 5
  paint(WATER_RIPPLE, [3 + seed + phase * 2, 4 + (seed % 3) * 3, 3, 1])
  paint(WATER_RIPPLE, [8 - seed + phase * 2, 11 - (seed % 2) * 4, 3, 1])
  const banks = [
    [up, [0, 1, TILE, 1], [0, 0, TILE, 1]],
    [down, [0, TILE - 2, TILE, 1], [0, TILE - 1, TILE, 1]],
    [west, [1, 0, 1, TILE], [0, 0, 1, TILE]],
    [right, [TILE - 2, 0, 1, TILE], [TILE - 1, 0, 1, TILE]],
  ]
  banks.filter(([isLand]) => isLand).forEach(([, foam, bank]) => {
    paint(WATER_FOAM, foam)
    paint(WATER_BANK, bank)
  })
  const corners = [
    [northWest, up, west, [0, 0]], [northEast, up, right, [TILE - 1, 0]],
    [southEast, down, right, [TILE - 1, TILE - 1]], [southWest, down, west, [0, TILE - 1]],
  ]
  corners.filter(([diagonal, a, b]) => diagonal && !a && !b).forEach(([, , , [x, y]]) => paint(WATER_BANK, [x, y, 1, 1]))
}

function drawCell({ sheet: from, index }, x, y) {
  const column = index % from.columns
  const row = Math.floor(index / from.columns)
  ctx.drawImage(from.image, column * (TILE + from.gap), row * (TILE + from.gap), TILE, TILE, x, y, TILE, TILE)
}

function drawPlayer({ player, facing }, x, y) {
  const walking = held.length > 0 && state.mode === Mode.MAP
  const frame = walking ? WALK_FRAMES[Math.floor((player.x + player.y) * 2) & 3] : 0
  const sprite = cell(SPRITES, FACING_COLUMN[facing] * 3 + frame)
  ctx.save()
  ctx.translate(facing === Key.LEFT ? x + TILE : x, y)
  ctx.scale(facing === Key.LEFT ? -1 : 1, 1)
  drawCell(sprite, 0, 0)
  ctx.restore()
}

let seenAt = {}

// Time since an opened tile was first drawn, so its animation plays when the player can see it.
function sinceSeen(tile) {
  const now = performance.now()
  if (!seenAt[tile]) seenAt = { ...seenAt, [tile]: now }
  return now - seenAt[tile]
}

// Drawn after the tiles, because the serpent crosses from one tile of its tree into the next.
function drawSerpents(map, camX, camY) {
  Object.entries(PORTRAITS).filter(([letter]) => isNpc(map, letter)).forEach(([letter, serpent]) => {
    const tree = findTile(map, letter)
    const left = snap((tree.x - camX) * TILE) + HOLLOW_AT.x
    const top = snap((tree.y - camY) * TILE) + HOLLOW_AT.y
    const reach = clamp(Math.round(Math.sin(performance.now() / SERPENT_MS) * 10 + 6), 0, serpent[0].length)
    drawPixels(HOLLOW, left, top)
    drawPixels(serpent, left - reach, top + 1, reach)
  })
}

function drawSocket(x, y) {
  ctx.fillStyle = PIXEL_COLORS.o
  ctx.fillRect(x - 1, y, 3, 1)
  ctx.fillRect(x, y - 1, 1, 3)
}

function drawGem(color, x, y) {
  ctx.fillStyle = PIXEL_COLORS.o
  ctx.fillRect(x - 2, y - 1, 5, 3)
  ctx.fillRect(x - 1, y - 2, 3, 5)
  ctx.fillStyle = color
  ctx.fillRect(x - 1, y, 3, 1)
  ctx.fillRect(x, y - 1, 1, 3)
  ctx.fillStyle = PIXEL_COLORS.w
  ctx.fillRect(x, y - 1, 1, 1)
}

// The pedestals show a ring of empty sockets until the gems are placed; then each gem flies in from the player.
function drawAltar({ map, opened }, camX, camY, from) {
  const letter = altarOf(map)
  if (!letter) return
  const { needs } = puzzlesOf(map)[letter]
  const { x, y } = findTile(map, letter)
  const centre = { x: snap((x - camX) * TILE) + 8, y: snap((y - camY) * TILE) + 8 }
  const since = opened.includes(letter.toUpperCase()) ? sinceSeen(letter) : -Infinity
  needs.forEach((_, index) => {
    const angle = (index / needs.length) * 2 * Math.PI - Math.PI / 2
    const slot = { x: centre.x + Math.round(Math.cos(angle) * GEM_RING), y: centre.y + Math.round(Math.sin(angle) * GEM_RING) }
    const flight = clamp((since - index * GEM_STAGGER_MS) / GEM_FLIGHT_MS, 0, 1)
    if (!flight) return drawSocket(slot.x, slot.y)
    drawGem(GEM_COLORS[index], snap(from.x + (slot.x - from.x) * flight), snap(from.y + (slot.y - from.y) * flight))
  })
}

// While the pedestals wait, the gems already earned show at the top left.
function drawCarried({ map, read, opened }) {
  const letter = altarOf(map)
  if (!letter) return
  const { needs } = puzzlesOf(map)[letter]
  if (opened.includes(letter.toUpperCase()) || !needs.some((need) => read.includes(need))) return
  drawBox(4, 4, needs.length * 7 + 5, 11)
  drawDayGems(needs, read, 9, 9)
}

// A row of day gems: the ones earned, and a socket for each one still missing.
const drawDayGems = (needs, read, x, y) =>
  needs.forEach((need, index) => (read.includes(need) ? drawGem(GEM_COLORS[index], x + index * 7, y) : drawSocket(x + index * 7, y)))

// Once the player is across, mist covers the garden west of the river, and the flaming sword guards the garden's end of the
// bridge (Gênesis 3:24).
function drawClosedGarden(map, camX, camY) {
  const bridge = findTile(map, Tile.BRIDGE)
  ctx.fillStyle = MIST
  ctx.fillRect(0, 0, snap((bridge.x - camX) * TILE), VIEW_H * TILE)
  drawPixels(FLAMING_SWORD, snap((bridge.x - 1 - camX) * TILE), snap((bridge.y - camY) * TILE))
}

// With every gate open, the water throws up a cloud below the dam, and the bow shows in it (Gênesis 9:13).
const BOW_RADIUS = 26
function drawCloud(map, camX, camY) {
  const first = findTile(map, Tile.GATE)
  const left = snap((first.x - camX) * TILE)
  const right = snap((rowsOf(map)[first.y].lastIndexOf(Tile.GATE) + 1 - camX) * TILE)
  const top = snap((first.y + 1 - camY) * TILE)
  ctx.fillStyle = SPRAY
  ctx.fillRect(left, top, right - left, TILE)
  RAINBOW.forEach((color, band) => {
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.arc((left + right) / 2, top + TILE / 2, BOW_RADIUS - band, Math.PI, 2 * Math.PI)
    ctx.stroke()
  })
}

function drawMap(state) {
  const { map, opened, player } = state
  const rows = rowsOf(map)
  const camX = clamp(player.x - 7, 0, rows[0].length - VIEW_W)
  const camY = clamp(player.y - 4, 0, rows.length - VIEW_H)
  for (let ty = 0; ty <= VIEW_H; ty++) {
    for (let tx = 0; tx <= VIEW_W; tx++) {
      const mapX = Math.floor(camX) + tx
      const mapY = Math.floor(camY) + ty
      const tile = tileAt(map, mapX, mapY)
      const left = snap((mapX - camX) * TILE)
      const top = snap((mapY - camY) * TILE)
      if (isWet(state, mapX, mapY)) drawWater(state, mapX, mapY, left, top)
      tileCells(state, tile, mapX, mapY).forEach((layer) => drawCell(layer, left, top))
      if (tile === Tile.CRACKED && mix(mapX, mapY, 1) % 2) drawPixels(CRACKS, left, top)
      if (tile === Tile.THORNS) drawPixels(THORNS, left, top)
      if (isHouse(map, tile)) drawPixels(houseQuarter(map, mapX, mapY), left, top)
      if (isHouseDoor(map, { x: mapX, y: mapY }) && isShut(state, map)) drawPixels(CLOSED_DOOR, left + CLOSED_DOOR_AT.x, top + CLOSED_DOOR_AT.y)
      if (isTrail(map, tile)) drawPixels(SIGNPOST, left, top)
      if (isLit(state, tile)) drawPixels(LIT, left, top)
      if (tile === Tile.FRUIT_TREE && !isEaten(state, { x: mapX, y: mapY })) drawPixels(FRUITS, left, top)
      if (LANDMARKS[tile] === BIG_STONE && opened.includes(tile.toUpperCase())) drawPixels(INSCRIBED, left, top)
      if (DRAWN_LANDMARKS[tile]) drawPixels(DRAWN_LANDMARKS[tile], left, top)
      if (tile === DOVECOTE_LETTER) drawPixels(opened.includes(DOVECOTE_LETTER.toUpperCase()) ? DOVE_WITH_LEAF : DOVE, left + 4, top - 2)
      if (tile === OLIVE_LETTER) drawPixels(OLIVES, left, top)
      if (tile === Tile.GATE) drawPixels(isGateOpen(state, { x: mapX, y: mapY }) ? GATE_OPEN : GATE_SHUT, left, top)
      if (tile === Tile.LIFE_TREE) drawPixels(GOLDEN_FRUITS, left, top)
      if (tile === Tile.BRIDGE && isBridgeUp(state)) drawPixels(PLANKS, left, top)
    }
  }
  // After the Fall the orchard is grey, and each page of its book found lets some colour back (Ap 22:3 answers Gn 3).
  if (map === MapId.FALL) {
    ctx.save()
    ctx.globalCompositeOperation = 'saturation'
    ctx.globalAlpha = 1 - colourOf(state, map)
    ctx.fillStyle = 'grey'
    ctx.fillRect(0, 0, VIEW_W * TILE, VIEW_H * TILE)
    ctx.restore()
  }
  if (map === MapId.FLOOD && waterOf(state) === Water.LOW) drawCloud(map, camX, camY)
  drawSerpents(map, camX, camY)
  if (state.expelled && isBridgeUp(state)) drawClosedGarden(map, camX, camY)
  const playerLeft = snap((player.x - camX) * TILE)
  const playerTop = snap((player.y - camY) * TILE)
  drawPlayer(state, playerLeft, playerTop)
  drawAltar(state, camX, camY, { x: playerLeft + 8, y: playerTop + 6 })
  if (gemOnTable(state)) {
    const table = findTile(map, Tile.TABLE)
    drawGem(SHARD_COLORS[1], snap((table.x - camX) * TILE) + 8, snap((table.y - camY) * TILE) + 5)
  }
  if (map === MapId.CREATION) {
    ctx.fillStyle = NIGHT
    ctx.fillRect(0, 0, VIEW_W * TILE, VIEW_H * TILE)
  }
}

// A small box at the right edge names the buttons for what the player can do now.
function drawHint(text, top) {
  const width = Math.ceil(ctx.measureText(text).width) + 12
  drawBox(236 - width, top, width, 14)
  ctx.fillText(text, 242 - width, top + 4)
}

// What Z does beside a fruit tree, a gate or the keeper's table; any other stone reads and any landmark is examined.
const ACTION_HINTS = { [Tile.FRUIT_TREE]: 'Z: comer', [Tile.TABLE]: 'Z: pegar', [Tile.GATE]: 'Z: girar' }
const HINTS = {
  [PuzzleType.ORDER]: 'Z: escolher  X: sair  C: caderno',
  [PuzzleType.SORT]: 'Z: trocar  X: sair  C: caderno',
  [PuzzleType.CHOICE]: 'Z: escolher  X: sair  C: caderno',
  [PuzzleType.TYPE]: 'Enter: gravar  Tab: caderno  Esc: sair',
}

function drawPrompt(state) {
  const tile = interactable(state)
  if (tile) drawHint(ACTION_HINTS[tile] ?? (isReading(state.map, tile) ? 'Z: ler' : 'Z: examinar'), 142)
}

const drawSlots = ({ slots, items }, { picked, typed }, top) =>
  slots.reduce((y, slot, index) => drawText(
    picked.includes(index) ? `✓ ${slot}: ${items[index]}` : index === picked.length ? `> ${slot}: ${typed}_` : `· ${slot}:`,
    10, y + 2, 220,
  ), top)

// A typed word is refused at once. The other puzzles only answer when everything is placed, and never say what was wrong.
const WRONG = { [PuzzleType.TYPE]: 'Não é isso.' }
const NOT_YET = 'Ainda não está certo.'
const CHECK = 'Conferir'
// A SORT row shows who the sentence is given to, or a question mark.
const rowOf = ({ items, groups }, { given }, item) => (groups ? `${items[item]} [${groups[given[item]]?.name ?? '?'}]` : items[item])

function drawPuzzle(state) {
  const { puzzle } = state
  const definition = puzzleOf(state)
  drawBox(4, 4, 232, 152)
  const portrait = PORTRAITS[puzzle.id]
  const indent = portrait ? 16 : 0
  const afterPrompt = drawText(definition.prompt, 10 + indent, 10, 220 - indent)
  if (definition.type === PuzzleType.TYPE) drawSlots(definition, puzzle, afterPrompt + 2)
  else drawChoices(definition, puzzle, afterPrompt)
  if (puzzle.wrong) drawText(WRONG[definition.type] ?? NOT_YET, 10, 140 - LINE - 3, 220)
  drawHint(HINTS[definition.type], 140)
  if (portrait) drawPixels(portrait, 10, 11)
}

function drawChoices(definition, puzzle, afterPrompt) {
  const afterPicked = puzzle.picked.length
    ? drawText(`Montado: ${puzzle.picked.map((item) => definition.items[item]).join(' ')}`, 10, afterPrompt + 2, 220)
    : afterPrompt
  const rows = [...visibleItems(puzzle).map((item) => rowOf(definition, puzzle, item)), ...(definition.groups ? [CHECK] : [])]
  rows.reduce((top, row, index) => drawText(`${index === puzzle.cursor ? '>' : ' '} ${row}`, 10, top + 2, 220), afterPicked + 2)
}

// Four titles leave room under the list for the longest verse, which takes seven rows.
const NOTEBOOK_ROWS = 4
const INK = '#000'
const PAPER = '#f1e2b8'
const SHEET = '#fffaf0'
const SHEET_SHADE = '#c9b27c'
// A gem is a diamond cut into a piece per shard of its area: halves for two shards, quarters for four.
const SHARD_COLORS = ['#ef7f8e', '#d84a5f', '#b83248', '#d84a5f']
const EMPTY_SHARD = '#dcc893'
const PAGE = ['ooo.', 'owoo', 'owwo', 'owwo', 'oooo']
const MISSING_PAGE = ['ppp.', 'p.pp', 'p..p', 'p..p', 'pppp']
const BOOK = ['oooooo', 'obbbbo', 'obwwbo', 'obbbbo', 'oooooo']
const BOARD_ICON = ['oooooo', 'ow..wo', 'o.ww.o', 'ow..wo', 'oooooo']
const KEEPER_ICON = ['..ss..', '..ss..', '.bbbb.', 'b.bb.b', '.b..b.']
const LENS_ICON = ['.ooo..', 'owwwo.', 'owwwo.', '.oooo.', '....oo']

// A sheet of paper with a shadow under it and a torn bottom edge.
function drawSheet(x, y, width, height) {
  ctx.fillStyle = SHEET_SHADE
  ctx.fillRect(x + 1, y + 1, width, height)
  ctx.fillStyle = SHEET
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = PAPER
  for (let notch = x; notch < x + width; notch += 5) {
    ctx.fillRect(notch, y + height - 1, 3, 2)
    ctx.fillRect(notch + 1, y + height - 2, 1, 1)
  }
}

// The gem of an area, `reach` pixels from its centre to a tip. Shards found fill their piece; once the keeper's lock gives the gem
// the seams close and it shines. An area that is not built yet has no map: its slot is an empty diamond with no seams.
function drawAreaGem({ opened, gems }, map, centreX, centreY, reach) {
  const found = map ? CHAPTERS[map].shards.map((door) => opened.includes(door)) : []
  const whole = Boolean(map) && gems.includes(gemOf(map))
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      const distance = Math.abs(dx) + Math.abs(dy)
      if (distance > reach) continue
      const piece = dy < 0 ? (dx < 0 ? 0 : 1) : (dx < 0 ? 3 : 2)
      const seam = dy === 0 || (dx === 0 && found.length > 2)
      const outline = distance === reach || (map && !whole && seam)
      const shine = whole && dx + dy === -Math.floor(reach / 2) && dx < 0 && dy < 0
      const shard = found[Math.floor((piece * found.length) / 4)]
      ctx.fillStyle = outline ? PIXEL_COLORS.o : shine ? PIXEL_COLORS.w : shard ? SHARD_COLORS[piece] : EMPTY_SHARD
      ctx.fillRect(centreX + dx, centreY + dy, 1, 1)
    }
  }
}

function drawPage() {
  ctx.fillStyle = PIXEL_COLORS.b
  ctx.fillRect(4, 4, 232, 152)
  ctx.fillStyle = PAPER
  ctx.fillRect(5, 5, 230, 150)
  ctx.fillStyle = INK
}

// The shelf: a slot for the gem of every area, found or not, and under it the Bible, the board, the keepers and the concordance.
// In the order of the shelf rows in game.js: the Bible first, then BOARD_ROW, KEEPERS_ROW and SEARCH_ROW.
const SHELVED = [['Bíblia', BOOK], ['Quadro de ligações', BOARD_ICON], ['Guardiões', KEEPER_ICON], ['Concordância', LENS_ICON]]
function drawShelf(state) {
  drawPage()
  ctx.fillText('Caderno (C fecha)', 10, 10)
  ctx.fillText('Gemas', 10, 24)
  ctx.fillText('Z: abrir', 10, 144)
  SHELVED.forEach(([title], row) => ctx.fillText(`${row === state.notebook.cursor ? '>' : ' '}    ${title}`, 10, 60 + row * 20))
  SHELVED.forEach(([, icon], row) => drawPixels(icon, 17, 61 + row * 20))
  GEM_SLOTS.forEach((map, slot) => drawAreaGem(state, map, 16 + slot * 14, 41, 5))
}

// The Bible: a book per map with a small page for each page it can hold, filled once found.
function drawBible(state) {
  drawPage()
  ctx.fillText('Bíblia (X: estante)', 10, 10)
  ctx.fillText('Z: abrir', 10, 144)
  BOOKS.forEach((book, row) => ctx.fillText(`${row === state.notebook.cursor ? '>' : ' '}    ${CHAPTERS[book].title}`, 10, 24 + row * 20))
  BOOKS.forEach((book, row) => {
    drawPixels(BOOK, 17, 25 + row * 20)
    pagesOf(state, book).forEach(({ found }, page) => drawPixels(found ? PAGE : MISSING_PAGE, 27 + page * 6, 34 + row * 20))
  })
}

// A book: the gem of its map piece by piece, the day gems still carried there, and each page found on its own sheet.
function drawBook(state) {
  const { read, opened, notebook } = state
  const { book, cursor } = notebook
  const pages = foundPagesOf(state, book)
  const first = clamp(cursor - 2, 0, Math.max(0, pages.length - NOTEBOOK_ROWS))
  const listed = pages.slice(first, first + NOTEBOOK_ROWS)
  const gem = gemOf(book)
  drawPage()
  if (pages.length) drawSheet(7, 78, 226, 70)
  ctx.fillStyle = INK
  ctx.fillText(`${CHAPTERS[book].title} (X: livros)`, 10, 10)
  if (gem) ctx.fillText(gem, 202, 30)
  if (!pages.length) ctx.fillText('Nenhuma página ainda.', 10, 40)
  listed.forEach(({ title }, row) => ctx.fillText(`${first + row === cursor ? '>' : ' '}   ${title}`, 10, 40 + row * LINE))
  if (pages.length) drawText(quote(pages[cursor].ref), 10, 82, 220)
  listed.forEach((_, row) => drawPixels(PAGE, 17, 41 + row * LINE))
  const altar = altarOf(book)
  const needs = altar ? puzzlesOf(book)[altar].needs : []
  if (altar && !opened.includes(altar.toUpperCase()) && needs.some((need) => read.includes(need))) drawDayGems(needs, read, 14, 26)
  if (gem) drawAreaGem(state, book, 217, 19, 8)
}

// The board, after Chris Harrison's chart of the Bible's cross-references: every page in Bible order on one line, grey until found,
// and an arc over each complete link, in a colour of the rainbow by how far apart its pages are. Under it, the page under the
// cursor: its summary and its verse, or the elder's notes on it.
const BOARD_SKY = '#141428'
const DIM = '#5a5a78'
const RAINBOW = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa']
const AREA_COLORS = { [MapId.CREATION]: '#fdd835', [MapId.FALL]: '#e53935', [MapId.FLOOD]: '#1e88e5' }
const AXIS = { left: 12, width: 216, y: 58, arcHeight: 42 }

function drawArc(fromX, toX, color, width) {
  const radius = Math.abs(toX - fromX) / 2
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.ellipse((fromX + toX) / 2, AXIS.y, radius, Math.min(radius, AXIS.arcHeight), 0, Math.PI, 2 * Math.PI)
  ctx.stroke()
  ctx.lineWidth = 1
}

const noteOf = (axis, { ref, note, found }) =>
  (found ? `${axis.find((page) => page.ref === ref).title} (${ref}): ${note}` : `O ancião anotou: ${note}`)

function drawBoard(state) {
  const { notebook } = state
  const axis = axisOf(state)
  const xOf = (ref) => AXIS.left + (axis.findIndex((page) => page.ref === ref) * AXIS.width) / Math.max(1, axis.length - 1)
  drawPage()
  ctx.fillStyle = BOARD_SKY
  ctx.fillRect(5, 5, 230, 150)
  ctx.fillStyle = SHEET
  ctx.fillText('Quadro (X: estante)', 10, 8)
  if (notebook.card) ctx.fillText(notebook.notes ? 'Z: versículo' : 'Z: notas', 176, 8)
  LINKS.filter((link) => isLinked(state, link)).forEach(({ refs }) => {
    const [from, to] = refs
    const reach = Math.abs(xOf(to) - xOf(from)) / AXIS.width
    drawArc(xOf(from), xOf(to), RAINBOW[Math.min(RAINBOW.length - 1, Math.floor(reach * RAINBOW.length))], refs.includes(notebook.card) ? 2 : 1)
  })
  axis.forEach(({ ref, found }) => {
    ctx.fillStyle = ref === notebook.card ? RAINBOW[2] : found ? SHEET : DIM
    ctx.fillRect(Math.round(xOf(ref)), AXIS.y + 1, 1, ref === notebook.card ? 6 : found ? 4 : 2)
  })
  // Each area's name sits under its pages, grey until every page of it is found.
  BOOKS.forEach((book) => {
    ctx.fillStyle = colourOf(state, book) === 1 ? AREA_COLORS[book] : DIM
    ctx.fillText(CHAPTERS[book].title, xOf(axis.find((page) => page.book === book).ref), AXIS.y + 8)
  })
  ctx.fillStyle = SHEET
  if (!notebook.card) return ctx.fillText('Nenhuma página ainda.', 10, 76)
  const page = axis.find(({ ref }) => ref === notebook.card)
  ctx.fillStyle = RAINBOW[2]
  ctx.fillText(page.title, 10, 74)
  ctx.fillStyle = SHEET
  if (!notebook.notes) return drawText(quote(page.ref), 10, 84, 220)
  const notes = linksOf(state, page.ref).map((link) => noteOf(axis, link))
  if (!notes.length) return ctx.fillText('O ancião não anotou nada nesta página.', 10, 84)
  notes.reduce((top, note) => drawText(note, 10, top, 220) + 2, 84)
}

const gemOf = (map) => Object.values(puzzlesOf(map)).find((landmark) => landmark.gem)?.gem

// The keepers met so far, and on a sheet what is known of the one under the cursor.
function drawKeepers(state) {
  const keepers = keepersOf(state)
  drawPage()
  ctx.fillText('Guardiões (X: estante)', 10, 10)
  if (!keepers.length) return ctx.fillText('Nenhum guardião ainda.', 10, 26)
  keepers.forEach(({ name }, row) => ctx.fillText(`${row === state.notebook.cursor ? '>' : ' '} ${name}`, 10, 24 + row * LINE))
  const top = 28 + keepers.length * LINE
  drawSheet(7, top, 226, 150 - top)
  ctx.fillStyle = INK
  keepers[state.notebook.cursor].known.reduce((y, text) => drawText(text, 10, y, 220) + 3, top + 4)
}

// The concordance: the word typed so far, the found pages that hold it, and on a sheet the verse of the one under the cursor.
function drawConcordance(state) {
  const { search, cursor } = state.notebook
  const pages = concordanceOf(state)
  const first = clamp(cursor - 2, 0, Math.max(0, pages.length - NOTEBOOK_ROWS))
  const listed = pages.slice(first, first + NOTEBOOK_ROWS)
  drawPage()
  if (pages.length) drawSheet(7, 78, 226, 70)
  ctx.fillStyle = INK
  ctx.fillText('Concordância (X: estante)', 10, 10)
  ctx.fillText(`Palavra: ${search}_`, 10, 24)
  if (search.trim() && !pages.length) ctx.fillText('Nada encontrado.', 10, 40)
  listed.forEach(({ title }, row) => ctx.fillText(`${first + row === cursor ? '>' : ' '}   ${title}`, 10, 40 + row * LINE))
  if (pages.length) drawText(quote(pages[cursor].ref), 10, 82, 220)
  listed.forEach((_, row) => drawPixels(PAGE, 17, 41 + row * LINE))
}

const START_LABELS = { [StartOption.CONTINUE]: 'Continuar', [StartOption.NEW]: 'Novo jogo' }

function drawStart({ options, cursor, confirming }) {
  drawPage()
  ctx.fillText(document.title, 10, 10)
  options.forEach((option, row) => ctx.fillText(`${row === cursor ? '>' : ' '} ${START_LABELS[option]}`, 10, 40 + row * LINE))
  if (confirming) drawText('O novo jogo apaga o jogo salvo. Começar de novo?', 10, 70, 220)
  ctx.fillText(BUILD, 10, 144)
  drawHint(confirming ? 'Z: sim  X: não' : 'Z: escolher', 140)
}

const drawNotebook = (state) => {
  const { bible, board, keepers, book, search } = state.notebook
  if (search != null) return drawConcordance(state)
  if (book) return drawBook(state)
  return bible ? drawBible(state) : board ? drawBoard(state) : keepers ? drawKeepers(state) : drawShelf(state)
}

// The dialogue box holds five rows. A longer line is shown a page at a time, and Z turns the page.
const DIALOGUE_ROWS = 5
const dialoguePages = (text) => Math.ceil(wrap(text, 220).length / DIALOGUE_ROWS)

function drawDialogue(text) {
  drawBox(4, 100, 232, 56)
  wrap(text, 220).slice(page * DIALOGUE_ROWS, (page + 1) * DIALOGUE_ROWS).forEach((row, index) => ctx.fillText(row, 10, 106 + index * LINE))
  drawHint('Z: continuar', 86)
}

function draw(state) {
  drawMap(state)
  if (state.mode === Mode.MAP || state.mode === Mode.DIALOGUE) drawCarried(state)
  if (state.mode === Mode.MAP) drawPrompt(state)
  if (state.mode === Mode.PUZZLE) drawPuzzle(state)
  if (state.mode === Mode.NOTEBOOK) drawNotebook(state)
  if (state.mode === Mode.DIALOGUE) drawDialogue(state.dialogue.lines[0])
}

const DIRECTIONS = [Key.UP, Key.DOWN, Key.LEFT, Key.RIGHT]
const MAX_FRAME_MS = 50
// Switching maps fades the old one to black, then the new one in.
const FADE_MS = 400

// The desktop build keeps the game in a save file through Tauri. The browser keeps it in the tab, for development.
const tauri = window.__TAURI__
const SAVE_KEY = 'state'
const loadSave = () => (tauri ? tauri.core.invoke('load_save') : sessionStorage.getItem(SAVE_KEY))
function writeSave(game) {
  const text = JSON.stringify({ ...game, build: BUILD })
  return tauri ? tauri.core.invoke('write_save', { text }).catch(console.error) : sessionStorage.setItem(SAVE_KEY, text)
}
// A desktop window can close or be killed without a pagehide, so every step forward is saved as it happens.
const PROGRESS = ['map', 'read', 'opened', 'visited', 'gems', 'eaten', 'expelled', 'gates']
let menu = startMenu(readSave(await loadSave()))
let state = null
let savedState = null
let held = []
let lastFrame = 0
let fade = null
let page = 0

function saveProgress() {
  if (PROGRESS.every((field) => state[field] === savedState[field])) return
  savedState = state
  writeSave(state)
}

function begin(game) {
  menu = null
  state = game
  savedState = game
  writeSave(game)
  // What was already open when the game loaded is drawn finished. Only what opens during play is animated.
  seenAt = Object.fromEntries(state.opened.flatMap((door) => [door, door.toLowerCase()]).map((tile) => [tile, -Infinity]))
}

function frame(now) {
  if (menu) {
    drawStart(menu)
    return requestAnimationFrame(frame)
  }
  const elapsed = Math.min(now - lastFrame, MAX_FRAME_MS)
  lastFrame = now
  const direction = held.at(-1)
  const before = state
  if (direction && state.mode === Mode.MAP) {
    state = update(state, direction, elapsed / STEP_MS)
    saveProgress()
  }
  if (state.map !== before.map) fade = { from: before, at: now }
  const progress = fade ? (now - fade.at) / FADE_MS : 1
  draw(progress < 0.5 ? fade.from : state)
  if (progress < 1) {
    ctx.fillStyle = `rgba(0, 0, 0, ${1 - Math.abs(1 - 2 * progress)})`
    ctx.fillRect(0, 0, VIEW_W * TILE, VIEW_H * TILE)
  }
  requestAnimationFrame(frame)
}

addEventListener('keydown', (event) => {
  if (event.key === 'F11' && tauri) {
    event.preventDefault()
    const appWindow = tauri.window.getCurrentWindow()
    appWindow.isFullscreen().then((full) => appWindow.setFullscreen(!full))
    return
  }
  if (!menu && isTyping(state) && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
    event.preventDefault()
    state = typeText(state, event.key)
    return
  }
  const key = KEYS[event.key]
  if (!key) return
  event.preventDefault()
  if (event.repeat && key !== Key.ERASE) return
  if (menu) {
    menu = chooseStart(menu, key)
    if (menu.chosen) begin(menu.chosen)
    return
  }
  const isDirection = DIRECTIONS.includes(key)
  if (isDirection) held = [...held.filter((heldKey) => heldKey !== key), key]
  if (state.mode === Mode.DIALOGUE && key === Key.CONFIRM) {
    page = page + 1 < dialoguePages(state.dialogue.lines[0]) ? page + 1 : 0
    if (page) return
  }
  if (!isDirection || state.mode !== Mode.MAP) state = update(state, key)
  saveProgress()
})
addEventListener('keyup', (event) => {
  held = held.filter((key) => key !== KEYS[event.key])
})
addEventListener('blur', () => {
  held = []
})
addEventListener('pagehide', () => state && writeSave(state))
// Closing the window fires no pagehide in a desktop web view, so the walk since the last step forward is saved here. Tauri closes once the save is written.
tauri?.window.getCurrentWindow().onCloseRequested(() => state && writeSave(state))
requestAnimationFrame(frame)
