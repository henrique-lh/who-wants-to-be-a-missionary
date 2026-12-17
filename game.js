import { ATE_LINES, BIBLE_BOOKS, CHAPTERS, DONE_LINES, LINKS, MapId, PAGE_TITLES, PuzzleType, quote, VERSES, Water } from './bible.js'
import { ROWS as CREATION } from './creation.js'
import { ROWS as FALL } from './fall.js'
import { ROWS as FLOOD } from './flood.js'
import { ROWS as HOUSE } from './house.js'
import { ROWS as VALLEY } from './valley.js'

export const Mode = Object.freeze({ DIALOGUE: 'dialogue', MAP: 'map', PUZZLE: 'puzzle', NOTEBOOK: 'notebook' })
export const Key = Object.freeze({
  UP: 'up', DOWN: 'down', LEFT: 'left', RIGHT: 'right', CONFIRM: 'confirm', CANCEL: 'cancel', NOTEBOOK: 'notebook', ERASE: 'erase',
})
export const Tile = Object.freeze({
  WALL: '#', TREE: 'T', WATER: '~', GRASS: 'g', ROCK: 'R', PATH: '.', EXIT: '>', SPAWN: '@',
  CRACKED: ':', DEAD_TREE: 'Y', THORNS: '%', HOUSE: '^', FRUIT_TREE: 'F', FLOOR: '_', TABLE: '=',
  LIFE_TREE: '*', BRIDGE: '+', FAR_BANK: '&', GATE: '|', SHORE: ',', FORD: ';',
})

// Player position is the tile's top-left corner, in tiles. The hitbox is a small square around the tile centre, so a few pixels of drift never snag on a neighbour.
const HITBOX = 0.15
const SOLID = new Set([
  Tile.WALL, Tile.TREE, Tile.WATER, Tile.ROCK, Tile.DEAD_TREE, Tile.THORNS, Tile.HOUSE, Tile.FRUIT_TREE, Tile.TABLE, Tile.LIFE_TREE, Tile.GATE,
])
const STEP = { [Key.UP]: [0, -1], [Key.DOWN]: [0, 1], [Key.LEFT]: [-1, 0], [Key.RIGHT]: [1, 0] }
const ROWS = { [MapId.VALLEY]: VALLEY, [MapId.CREATION]: CREATION, [MapId.FALL]: FALL, [MapId.FLOOD]: FLOOD, [MapId.HOUSE]: HOUSE }

export const rowsOf = (mapId) => ROWS[mapId]
export const readingsOf = (mapId) => CHAPTERS[mapId].readings
export const puzzlesOf = (mapId) => CHAPTERS[mapId].puzzles
// A puzzle belongs to a landmark, or to a stone with a blank to fill.
export const puzzleOf = (state) => puzzlesOf(state.map)[state.puzzle.id] ?? readingsOf(state.map)[state.puzzle.id].puzzle
export const findTile = (mapId, tile) => {
  const y = rowsOf(mapId).findIndex((row) => row.includes(tile))
  return { x: rowsOf(mapId)[y].indexOf(tile), y }
}
// The altar is the landmark that takes the day gems: it needs the stones that have a blank to fill.
export const altarOf = (mapId) =>
  Object.keys(puzzlesOf(mapId)).find((letter) => puzzlesOf(mapId)[letter].needs.some((need) => readingsOf(mapId)[need]?.puzzle))
const trailsOf = (mapId) => CHAPTERS[mapId].trails ?? {}
export const isTrail = (mapId, tile) => Object.hasOwn(trailsOf(mapId), tile)
// The path tile next to the trail into an area: where the player comes back to the valley.
const pathBeside = (mapId, { x, y }) =>
  Object.values(STEP).map(([dx, dy]) => ({ x: x + dx, y: y + dy })).find((spot) => tileAt(mapId, spot.x, spot.y) === Tile.PATH)
function besideTrail(area) {
  const [letter] = Object.entries(trailsOf(MapId.VALLEY)).find(([, trail]) => trail.map === area)
  return pathBeside(MapId.VALLEY, findTile(MapId.VALLEY, letter))
}

export const isNpc = (mapId, tile) => Object.hasOwn(puzzlesOf(mapId), tile)
export const isReading = (mapId, tile) => Object.hasOwn(readingsOf(mapId), tile)
const cluesOf = (mapId) => CHAPTERS[mapId].clues ?? {}
const isClue = (mapId, tile) => Object.hasOwn(cluesOf(mapId), tile)
export const tileAt = (mapId, x, y) => rowsOf(mapId)[y]?.[x] ?? Tile.WALL
const blocks = (mapId, tile) => SOLID.has(tile) || isNpc(mapId, tile) || isReading(mapId, tile) || isClue(mapId, tile)
const spotsTouching = ({ x, y }, reach = HITBOX) =>
  [-HITBOX, HITBOX].flatMap((dy) => [-reach, reach].map((dx) => ({ x: Math.floor(x + 0.5 + dx), y: Math.floor(y + 0.5 + dy) })))
const touching = (mapId, at, reach) => spotsTouching(at, reach).map(({ x, y }) => tileAt(mapId, x, y))
// The dam's gates are told apart by where they stand. Most of them open lets the reservoir down off its bed; all of them open
// sends the water down the river, over its ford.
// shortcut: `gates` is not kept per map, so only one map may have gates; key it by map once a second one does.
const placeKey = ({ x, y }) => `${x},${y}`
const countOf = (mapId, tile) => rowsOf(mapId).join('').split(tile).length - 1
// Counted once, since the water is checked for every tile drawn.
const GATE_COUNTS = Object.fromEntries(Object.keys(ROWS).map((mapId) => [mapId, countOf(mapId, Tile.GATE)]))
export function waterOf({ map, gates }) {
  const total = GATE_COUNTS[map]
  return gates.length === total ? Water.LOW : gates.length * 2 > total ? Water.ABATED : Water.HIGH
}
export const isGateOpen = (state, spot) => state.gates.includes(placeKey(spot))
export function isFlooded(state, { x, y }) {
  const tile = tileAt(state.map, x, y)
  return (tile === Tile.SHORE && waterOf(state) === Water.HIGH) || (tile === Tile.FORD && waterOf(state) === Water.LOW)
}
// Walls, water, gates, flooded ground and houses fill their tile and stop the whole hitbox. Objects are drawn narrower than their tile, so from the side
// they only stop the middle of the player.
const TERRAIN = new Set([Tile.WALL, Tile.WATER, Tile.HOUSE, Tile.GATE])
const isBlocked = (state, at) =>
  touching(state.map, at).some((tile) => TERRAIN.has(tile)) || spotsTouching(at).some((spot) => isFlooded(state, spot))
  || touching(state.map, at, 0).some((tile) => blocks(state.map, tile))
// A house's door is its bottom-left tile. Every house opens into the same room.
export const isHouseDoor = (mapId, { x, y }) => tileAt(mapId, x, y - 1) === Tile.HOUSE && tileAt(mapId, x + 1, y) === Tile.HOUSE
export const houseEntry = () => ({ ...findTile(MapId.HOUSE, Tile.EXIT), y: findTile(MapId.HOUSE, Tile.EXIT).y - 1 })
const keeperOf = (mapId) => Object.keys(puzzlesOf(mapId)).find((letter) => puzzlesOf(mapId)[letter].gem)
// A keeper is met once one of their things is examined or their lock opens. What is known is each thing examined and, once the lock
// opens, what happened to them.
export const keepersOf = ({ read, opened }) => BOOKS.filter(keeperOf).map((map) => {
  const { keeper } = puzzlesOf(map)[keeperOf(map)]
  const clues = Object.entries(cluesOf(map)).filter(([key]) => read.includes(key)).map(([, { text }]) => text)
  return { name: keeper.name, known: [...clues, ...(opened.includes(keeperOf(map).toUpperCase()) ? [keeper.fate] : [])] }
}).filter(({ known }) => known.length)
// shortcut: every house of an area with a keeper lock is the keeper's; tie a lock to its house once such an area has two houses.
export const isShut = ({ opened }, mapId) => Boolean(keeperOf(mapId)) && !opened.includes(keeperOf(mapId).toUpperCase())
// In the keeper's house, the area's gem waits on the table until the player takes it.
export function gemOnTable({ map, outside, gems }) {
  const keeper = map === MapId.HOUSE ? puzzlesOf(outside.map)[keeperOf(outside.map)] : undefined
  return keeper && !gems.includes(keeper.gem) ? keeper : undefined
}
export const visibleItems = (puzzle) => puzzle.order.filter((item) => !puzzle.picked.includes(item))

// The notebook keeps one book per map that has stones. A book holds every page of its map in Bible order: the stones, found
// once read, and the pages each region lock hides, found once it opens. Nothing new is stored, so older saves get their pages.
export const BOOKS = Object.keys(CHAPTERS).filter((mapId) => Object.keys(readingsOf(mapId)).length)
function placeOf(ref) {
  const [, book, chapter, verse] = ref.match(/^(.+) (\d+):(\d+)/)
  return [BIBLE_BOOKS.indexOf(book), Number(chapter), Number(verse)]
}
const inBibleOrder = (a, b) => {
  const [first, second] = [placeOf(a.ref), placeOf(b.ref)]
  return first[0] - second[0] || first[1] - second[1] || first[2] - second[2]
}
export const pagesOf = ({ read, opened }, book) => [
  ...Object.entries(readingsOf(book)).map(([key, { title, ref }]) => ({ title, ref, found: read.includes(key) })),
  ...Object.entries(puzzlesOf(book)).flatMap(([letter, { pages }]) =>
    (pages?.refs ?? []).map((ref) => ({ title: PAGE_TITLES[ref], ref, found: opened.includes(letter.toUpperCase()) }))),
].sort(inBibleOrder)
export const foundPagesOf = (state, book) => pagesOf(state, book).filter(({ found }) => found)
// How much colour an area has back: the share of its book's pages found, from 0 (grey) to 1 (complete).
export const colourOf = (state, book) => foundPagesOf(state, book).length / pagesOf(state, book).length
// The board lines up every page of every book in Bible order. A link is complete once both its pages are found.
export const axisOf = (state) => BOOKS.flatMap((book) => pagesOf(state, book).map((page) => ({ ...page, book })))
const foundRefsOf = (state) => axisOf(state).filter(({ found }) => found).map(({ ref }) => ref)
export const isLinked = (state, { refs }) => refs.every((ref) => foundRefsOf(state).includes(ref))
// A page's links name the page at their other end and whether it is found yet.
export const linksOf = (state, ref) =>
  LINKS.filter(({ refs }) => refs.includes(ref)).map(({ refs, note }) => {
    const other = refs.find((end) => end !== ref)
    return { ref: other, note, found: foundRefsOf(state).includes(other) }
  })
// One gem per area the valley leads to: the map of an area that is built, or nothing for one that is not.
export const GEM_SLOTS = Object.values(CHAPTERS[MapId.VALLEY].trails).map(({ map }) => map ?? null)

// Shards are carried between maps, so the notebook finds them in every chapter.
// shortcut: `read` and `opened` are not kept per map, so reading keys and landmark letters must be unique across maps; key them by
// map once two areas would share one.
export const SHARDS = Object.values(CHAPTERS).flatMap(({ shards }) => shards)
export const shardsOf = (state) => SHARDS.filter((door) => state.opened.includes(door)).length

// A TYPE puzzle is one step per item, in sequence.
const stepsOf = (definition) => definition.items.map((_, index) => ({ answers: [index] }))
export const currentStep = (definition, picked) =>
  stepsOf(definition).find(({ answers }) => !answers.every((answer) => picked.includes(answer)))

export function pick(definition, picked, index) {
  const correct = currentStep(definition, picked).answers.includes(index)
  const next = correct ? [...picked, index] : picked
  return { picked: next, correct, solved: !currentStep(definition, next) }
}

const normalized = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
// A typed answer is right when one of its words is a keyword of the current step; otherwise it picks nothing (-1).
function typedPick(definition, { picked, typed }) {
  const [index] = currentStep(definition, picked).answers
  const words = normalized(typed).split(/\s+/)
  return definition.keywords[index].some((keyword) => words.includes(keyword)) ? index : -1
}

// The concordance lists every found page, from any book, whose verse holds the typed word whole.
export function concordanceOf(state) {
  const word = normalized(state.notebook.search.trim())
  return word ? axisOf(state).filter(({ found, ref }) => found && normalized(VERSES[ref]).split(/[^\p{L}\d]+/u).includes(word)) : []
}

const isSearching = (state) => state.mode === Mode.NOTEBOOK && state.notebook.search != null
export const isTyping = (state) => isSearching(state) || (state.mode === Mode.PUZZLE && puzzleOf(state).type === PuzzleType.TYPE)
export function typeText(state, text) {
  if (isSearching(state)) return { ...state, notebook: { ...state.notebook, search: state.notebook.search + text, cursor: 0 } }
  return isTyping(state) ? { ...state, puzzle: { ...state.puzzle, typed: state.puzzle.typed + text, wrong: false } } : state
}

const shuffled = (count) =>
  [...Array(count).keys()].map((index) => [Math.random(), index]).sort(([a], [b]) => a - b).map(([, index]) => index)

const orderOf = ({ type, items }) => (type === PuzzleType.CHOICE ? [...items.keys()] : shuffled(items.length))
const opening = (id, definition) => ({ id, picked: [], given: {}, order: orderOf(definition), cursor: 0, wrong: false, typed: '' })
const missingOf = (state, { needs }) => needs.filter((need) => !state.read.includes(need) && !state.opened.includes(need))

const say = (state, lines, then = { mode: Mode.MAP }) => ({ ...state, mode: Mode.DIALOGUE, dialogue: { lines, then } })

export const initialState = () => say(
  {
    map: MapId.VALLEY, player: findTile(MapId.VALLEY, Tile.SPAWN), opened: [], read: [], gems: [], eaten: [], puzzle: null, notebook: null,
    visited: [], outside: null, facing: Key.DOWN, expelled: false, gates: [],
  },
  CHAPTERS[MapId.VALLEY].introLines,
)

// A stored game from before a change may lack a field, stand where the map now has something solid, be on a map that is gone,
// or be inside a puzzle or a notebook whose shape changed. Neither is resumed: the player is back on the map, at the start of it
// when blocked, and at the elder's house when the map is gone.
export function restore(stored) {
  const saved = { ...initialState(), ...stored }
  const state = rowsOf(saved.map) ? saved : { ...saved, map: MapId.VALLEY, player: findTile(MapId.VALLEY, Tile.SPAWN) }
  const blocked = isBlocked(state, state.player)
  if (state === saved && !blocked && !state.puzzle && !state.notebook && !state.dialogue?.then.puzzle) return state
  const start = state.map === MapId.HOUSE ? houseEntry() : startOf(state, state.map)
  const player = blocked ? start : state.player
  return { ...state, mode: Mode.MAP, dialogue: null, puzzle: null, notebook: null, player }
}

// The save file as a game to continue. A missing, empty or broken file is no save.
export function readSave(text) {
  try {
    const stored = JSON.parse(text)
    return stored?.constructor === Object ? restore(stored) : null
  } catch {
    return null
  }
}

export const StartOption = Object.freeze({ CONTINUE: 'continue', NEW: 'new' })
export const startMenu = (saved) =>
  ({ saved, options: saved ? [StartOption.CONTINUE, StartOption.NEW] : [StartOption.NEW], cursor: 0, confirming: false })

// Novo jogo over a save asks first, since the new game replaces it. A picked game is in `chosen`.
export function chooseStart(menu, key) {
  if (menu.confirming) {
    return key === Key.CONFIRM ? { ...menu, chosen: initialState() } : key === Key.CANCEL ? { ...menu, confirming: false } : menu
  }
  if (key === Key.UP || key === Key.DOWN) return { ...menu, cursor: (menu.cursor + 1) % menu.options.length }
  if (key !== Key.CONFIRM) return menu
  if (menu.options[menu.cursor] === StartOption.CONTINUE) return { ...menu, chosen: menu.saved }
  return menu.saved ? { ...menu, confirming: true } : { ...menu, chosen: initialState() }
}

export function update(state, key, distance = 1) {
  if (key === Key.NOTEBOOK && (state.mode === Mode.MAP || state.mode === Mode.PUZZLE)) {
    return { ...state, mode: Mode.NOTEBOOK, notebook: { book: null, cursor: 0, back: state.mode } }
  }
  switch (state.mode) {
    case Mode.NOTEBOOK: return browse(state, key)
    case Mode.MAP: return key === Key.CONFIRM ? talk(state) : move(STEP[key] ? { ...state, facing: key } : state, key, distance)
    case Mode.DIALOGUE: return key === Key.CONFIRM ? advance(state) : state
    case Mode.PUZZLE: return choose(state, key)
    default: return state
  }
}

function advance(state) {
  const [, ...rest] = state.dialogue.lines
  return rest.length
    ? { ...state, dialogue: { ...state.dialogue, lines: rest } }
    : { ...state, dialogue: null, ...state.dialogue.then }
}

function move(state, key, distance) {
  const step = STEP[key]
  if (!step) return state
  const next = { x: state.player.x + step[0] * distance, y: state.player.y + step[1] * distance }
  const touched = touching(state.map, next)
  const trail = touched.find((tile) => isTrail(state.map, tile))
  if (trail) return enter(state, trailsOf(state.map)[trail])
  const door = key === Key.UP && spotsTouching(next).find((spot) => isHouseDoor(state.map, spot))
  if (door && !isShut(state, state.map)) {
    const outside = { map: state.map, player: { x: door.x, y: door.y + 1 } }
    return { ...state, map: MapId.HOUSE, player: houseEntry(), outside }
  }
  if (touched.includes(Tile.BRIDGE) && state.expelled) return say(state, CHAPTERS[state.map].guardedLines)
  if (isBlocked(state, next) || (touched.includes(Tile.BRIDGE) && !isBridgeUp(state))) return state
  if (!state.expelled && touched.every((tile) => tile === Tile.FAR_BANK)) {
    return say({ ...state, player: next, expelled: true }, CHAPTERS[state.map].expelledLines)
  }
  if (touched.includes(Tile.EXIT) && state.outside) return { ...state, ...state.outside, outside: null }
  if (touched.includes(Tile.EXIT)) return say({ ...state, map: MapId.VALLEY, player: besideTrail(state.map) }, CHAPTERS[state.map].exitLines)
  return { ...state, player: next }
}

// Once expelled from the orchard, the player comes back through the dry land's way out, the last exit of the map with a far bank.
// shortcut: `expelled` is not kept per map, so only one map may have a bridge; key it by map once a second one does.
function lastExit(mapId) {
  const y = rowsOf(mapId).findLastIndex((row) => row.includes(Tile.EXIT))
  return { x: rowsOf(mapId)[y].lastIndexOf(Tile.EXIT), y }
}
const startOf = ({ expelled }, map) =>
  expelled && rowsOf(map).some((row) => row.includes(Tile.FAR_BANK)) ? pathBeside(map, lastExit(map)) : findTile(map, Tile.SPAWN)
const enter = (state, { map, closedLines }) =>
  map ? say({ ...state, map, player: startOf(state, map) }, CHAPTERS[map].introLines) : say(state, closedLines)

const besides = ({ player }) => Object.values(STEP).map(([dx, dy]) => ({ x: Math.round(player.x) + dx, y: Math.round(player.y) + dy }))
const faced = ({ player, facing }) => ({ x: Math.round(player.x) + STEP[facing][0], y: Math.round(player.y) + STEP[facing][1] })
// Fruit trees are told apart by where they stand.
export const isEaten = (state, spot) => state.eaten.includes(placeKey(spot))
// The orchard's tree asks whether to eat (the map's CHOICE landmark). Its bridge rises once that tree is solved and stays, but once
// the player reaches the far bank its angels never let them back. The fruit can be eaten once the player has examined that tree.
const choiceOf = (mapId) => Object.keys(puzzlesOf(mapId)).find((letter) => puzzlesOf(mapId)[letter].type === PuzzleType.CHOICE)
export const isBridgeUp = (state) => state.opened.includes(choiceOf(state.map)?.toUpperCase())
const isFruit = (state, spot) =>
  tileAt(state.map, spot.x, spot.y) === Tile.FRUIT_TREE && !isEaten(state, spot) && state.visited.includes(choiceOf(state.map))
const fruitBeside = (state) => [faced(state), ...besides(state)].find((spot) => isFruit(state, spot))
const gateBeside = (state) => [faced(state), ...besides(state)].find(({ x, y }) => tileAt(state.map, x, y) === Tile.GATE)
const fruitLeft = ({ map, eaten }) => countOf(map, Tile.FRUIT_TREE) > eaten.length

// The landmark, stone, keeper's thing, fruit tree, gate or keeper's table on these spots, in that order.
// Day stones (readings with a puzzle) only answer once the player has examined the altar that holds the gems.
function reachable(state, spots) {
  const around = spots.map(({ x, y }) => tileAt(state.map, x, y))
  const npc = around.find((tile) => isNpc(state.map, tile))
  if (npc) return npc
  const altar = altarOf(state.map)
  const unlocked = !altar || state.visited.includes(altar)
  const stone = around.find((tile) => isReading(state.map, tile) && (unlocked || !readingsOf(state.map)[tile].puzzle))
  const clue = around.find((tile) => isClue(state.map, tile))
  const fruit = spots.some((spot) => isFruit(state, spot))
  const gate = around.includes(Tile.GATE) ? Tile.GATE : undefined
  return stone ?? clue ?? (fruit ? Tile.FRUIT_TREE : undefined) ?? gate ?? (gemOnTable(state) && around.includes(Tile.TABLE) ? Tile.TABLE : undefined)
}
// What the player faces comes first, then anything beside them.
export const interactable = (state) => reachable(state, [faced(state)]) ?? reachable(state, besides(state))

function talk(state) {
  const tile = interactable(state)
  if (!tile) return state
  if (tile === Tile.FRUIT_TREE) return say({ ...state, eaten: [...state.eaten, placeKey(fruitBeside(state))] }, ATE_LINES)
  if (tile === Tile.GATE) return turnGate(state, placeKey(gateBeside(state)))
  if (tile === Tile.TABLE) return say({ ...state, gems: [...state.gems, gemOnTable(state).gem] }, gemOnTable(state).takenLines)
  if (isClue(state.map, tile)) return examine(state, tile)
  return isNpc(state.map, tile) ? visit(state, tile) : read(state, tile)
}

// A gate opens or closes, and the area says where the water stands now.
function turnGate(state, gate) {
  const { gateLines, waterLines } = CHAPTERS[state.map]
  const open = state.gates.includes(gate)
  const turned = { ...state, gates: open ? state.gates.filter((key) => key !== gate) : [...state.gates, gate] }
  return say(turned, [open ? gateLines.closed : gateLines.opened, ...waterLines[waterOf(turned)]])
}

// A keeper's thing is kept in `read`, like a stone, so the notebook knows it was examined.
function examine(state, key) {
  const { title, text } = cluesOf(state.map)[key]
  return say(state.read.includes(key) ? state : { ...state, read: [...state.read, key] }, [`${title}.`, text])
}

export const linesOf = ({ title, ref }) => [`${title}.`, quote(ref)]

function read(state, key) {
  const reading = readingsOf(state.map)[key]
  if (state.read.includes(key)) return say(state, linesOf(reading))
  return reading.puzzle
    ? { ...state, mode: Mode.PUZZLE, puzzle: opening(key, reading.puzzle) }
    : say({ ...state, read: [...state.read, key] }, linesOf(reading))
}

function visit(before, letter) {
  const puzzle = puzzlesOf(before.map)[letter]
  const state = before.visited.includes(letter) ? before : { ...before, visited: [...before.visited, letter] }
  if (state.opened.includes(letter.toUpperCase())) return say(state, DONE_LINES)
  const missing = missingOf(state, puzzle)
  if (missing.length) return say(state, puzzle.missingLines(missing.length))
  const unlinked = (puzzle.links ?? []).filter((id) => !isLinked(state, LINKS.find((link) => link.id === id)))
  if (unlinked.length) return say(state, puzzle.unlinkedLines(unlinked.length))
  if (puzzle.cloud && waterOf(state) !== Water.LOW) return say(state, puzzle.clearLines)
  if (!puzzle.type) return solve({ ...state, puzzle: { id: letter } }, puzzle)
  return say(state, puzzle.introLines, { mode: Mode.PUZZLE, puzzle: opening(letter, puzzle) })
}

// The shelf lists the Bible, which holds one book per area, and under it the board, the keepers and the concordance.
export const BOARD_ROW = 1
export const KEEPERS_ROW = 2
export const SEARCH_ROW = 3
function browse(state, key) {
  const { notebook } = state
  const { bible, book, board, keepers, search } = notebook
  const searching = isSearching(state)
  const shelf = !bible && !board && !keepers && !searching
  if (key === Key.NOTEBOOK || (key === Key.CANCEL && shelf)) return { ...state, mode: notebook.back, notebook: null }
  if (key === Key.CANCEL && book) return { ...state, notebook: { ...notebook, book: null, cursor: BOOKS.indexOf(book) } }
  if (key === Key.CANCEL) {
    const cursor = board ? BOARD_ROW : keepers ? KEEPERS_ROW : searching ? SEARCH_ROW : 0
    return { ...state, notebook: { ...notebook, bible: false, board: false, keepers: false, search: null, cursor } }
  }
  if (searching && key === Key.ERASE) return { ...state, notebook: { ...notebook, search: search.slice(0, -1), cursor: 0 } }
  if (board) return onBoard(state, key)
  if (key === Key.CONFIRM && bible && !book) return { ...state, notebook: { ...notebook, book: BOOKS[notebook.cursor], cursor: 0 } }
  if (key === Key.CONFIRM && shelf && notebook.cursor === BOARD_ROW) {
    return { ...state, notebook: { ...notebook, board: true, notes: false, card: axisOf(state).find(({ found }) => found)?.ref ?? null } }
  }
  if (key === Key.CONFIRM && shelf && notebook.cursor === KEEPERS_ROW) return { ...state, notebook: { ...notebook, keepers: true, cursor: 0 } }
  if (key === Key.CONFIRM && shelf && notebook.cursor === SEARCH_ROW) return { ...state, notebook: { ...notebook, search: '', cursor: 0 } }
  if (key === Key.CONFIRM && shelf) return { ...state, notebook: { ...notebook, bible: true, cursor: 0 } }
  const rows = book ? foundPagesOf(state, book).length : bible ? BOOKS.length : keepers ? keepersOf(state).length : searching ? concordanceOf(state).length : SEARCH_ROW + 1
  if ((key !== Key.UP && key !== Key.DOWN) || !rows) return state
  return { ...state, notebook: { ...notebook, cursor: (notebook.cursor + (key === Key.UP ? -1 : 1) + rows) % rows } }
}

// On the board, Left and Right step through the found pages and Z turns between the verse and the elder's notes.
function onBoard(state, key) {
  const { notebook } = state
  const found = foundRefsOf(state)
  const at = found.indexOf(notebook.card)
  if (at < 0) return state
  if (key === Key.CONFIRM) return { ...state, notebook: { ...notebook, notes: !notebook.notes } }
  const step = { [Key.LEFT]: -1, [Key.RIGHT]: 1 }[key]
  return step ? { ...state, notebook: { ...notebook, card: found[(at + step + found.length) % found.length] } } : state
}

function choose(state, key) {
  const { puzzle } = state
  const definition = puzzleOf(state)
  const typing = definition.type === PuzzleType.TYPE
  const visible = visibleItems(puzzle)
  // A SORT puzzle has one more row, under its items, that checks.
  const rows = visible.length + (definition.type === PuzzleType.SORT ? 1 : 0)
  if (key === Key.CANCEL) return { ...state, mode: Mode.MAP, puzzle: null }
  if (typing && key === Key.ERASE) return { ...state, puzzle: { ...puzzle, typed: puzzle.typed.slice(0, -1) } }
  if (!typing && (key === Key.UP || key === Key.DOWN)) {
    const offset = key === Key.UP ? -1 : 1
    return { ...state, puzzle: { ...puzzle, cursor: (puzzle.cursor + offset + rows) % rows } }
  }
  if (key !== Key.CONFIRM) return state
  const item = visible[puzzle.cursor]
  switch (definition.type) {
    case PuzzleType.CHOICE: return decide(state, definition, item)
    case PuzzleType.ORDER: return place(state, definition, item)
    case PuzzleType.SORT: return item === undefined ? check(state, definition) : give(state, definition, item)
    default: return answer(state, definition)
  }
}

function answer(state, definition) {
  const { puzzle } = state
  const result = pick(definition, puzzle.picked, typedPick(definition, puzzle))
  return result.solved
    ? solve(state, definition)
    : { ...state, puzzle: { ...puzzle, picked: result.picked, cursor: 0, wrong: !result.correct, typed: result.correct ? '' : puzzle.typed } }
}

// An ORDER puzzle takes every pick in silence and checks the whole order once the last item is placed. A wrong order puts
// every item back, without saying which were right.
function place(state, definition, item) {
  const picked = [...state.puzzle.picked, item]
  if (picked.length < definition.items.length) return { ...state, puzzle: { ...state.puzzle, picked, cursor: 0, wrong: false } }
  return picked.every((placed, index) => placed === index)
    ? solve(state, definition)
    : { ...state, puzzle: { ...state.puzzle, picked: [], cursor: 0, wrong: true } }
}

// A SORT puzzle gives the item to the next of its groups, turn by turn. Checking only says whether everything is right.
function give(state, { groups }, item) {
  const { puzzle } = state
  return { ...state, puzzle: { ...puzzle, wrong: false, given: { ...puzzle.given, [item]: ((puzzle.given[item] ?? -1) + 1) % groups.length } } }
}

const check = (state, definition) =>
  definition.groups.every(({ answers }, group) => answers.every((item) => state.puzzle.given[item] === group))
    ? solve(state, definition)
    : { ...state, puzzle: { ...state.puzzle, wrong: true } }

// The first item refuses the fruit, which only solves the puzzle once every fruit tree was eaten from. Any other item takes it.
function decide(state, definition, item) {
  if (item) return say({ ...state, puzzle: null, eaten: [], player: findTile(state.map, Tile.SPAWN) }, definition.fallLines)
  return fruitLeft(state) ? say({ ...state, puzzle: null }, definition.earlyLines) : solve(state, definition)
}

// A solved stone is read, a solved landmark is opened.
function solve(state, definition) {
  const { id } = state.puzzle
  const done = isReading(state.map, id)
    ? { ...state, read: [...state.read, id] }
    : { ...state, opened: [...state.opened, id.toUpperCase()] }
  return say({ ...done, puzzle: null }, definition.solvedLines)
}
