import { ATE_LINES, CHAPTERS, DONE_LINES, LINKS, MapId, PROPOSED_LINES, PuzzleType, checkedLines, quote } from './bible.js'
import { ROWS as CREATION } from './creation.js'
import { ROWS as FALL } from './fall.js'
import { ROWS as HOUSE } from './house.js'
import { ROWS as VALLEY } from './valley.js'

export const Mode = Object.freeze({ DIALOGUE: 'dialogue', MAP: 'map', PUZZLE: 'puzzle', NOTEBOOK: 'notebook' })
export const Key = Object.freeze({
  UP: 'up', DOWN: 'down', LEFT: 'left', RIGHT: 'right', CONFIRM: 'confirm', CANCEL: 'cancel', NOTEBOOK: 'notebook', ERASE: 'erase',
})
export const Tile = Object.freeze({
  WALL: '#', TREE: 'T', WATER: '~', GRASS: 'g', ROCK: 'R', PATH: '.', EXIT: '>', SPAWN: '@',
  CRACKED: ':', DEAD_TREE: 'Y', THORNS: '%', HOUSE: '^', FRUIT_TREE: 'F', FLOOR: '_', TABLE: '=',
})

// Player position is the tile's top-left corner, in tiles. The hitbox is a small square around the tile centre, so a few pixels of drift never snag on a neighbour.
const HITBOX = 0.15
const SOLID = new Set([Tile.WALL, Tile.TREE, Tile.WATER, Tile.ROCK, Tile.DEAD_TREE, Tile.THORNS, Tile.HOUSE, Tile.FRUIT_TREE, Tile.TABLE])
const STEP = { [Key.UP]: [0, -1], [Key.DOWN]: [0, 1], [Key.LEFT]: [-1, 0], [Key.RIGHT]: [1, 0] }
const ROWS = { [MapId.VALLEY]: VALLEY, [MapId.CREATION]: CREATION, [MapId.FALL]: FALL, [MapId.HOUSE]: HOUSE }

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
function besideTrail(area) {
  const [letter] = Object.entries(trailsOf(MapId.VALLEY)).find(([, trail]) => trail.map === area)
  const { x, y } = findTile(MapId.VALLEY, letter)
  return Object.values(STEP).map(([dx, dy]) => ({ x: x + dx, y: y + dy })).find((spot) => tileAt(MapId.VALLEY, spot.x, spot.y) === Tile.PATH)
}

export const isNpc = (mapId, tile) => Object.hasOwn(puzzlesOf(mapId), tile)
export const isDoor = (mapId, tile) => tile === tile.toUpperCase() && isNpc(mapId, tile.toLowerCase())
export const isReading = (mapId, tile) => Object.hasOwn(readingsOf(mapId), tile)
const cluesOf = (mapId) => CHAPTERS[mapId].clues ?? {}
const isClue = (mapId, tile) => Object.hasOwn(cluesOf(mapId), tile)
export const tileAt = (mapId, x, y) => rowsOf(mapId)[y]?.[x] ?? Tile.WALL
const blocks = (mapId, tile) => SOLID.has(tile) || isNpc(mapId, tile) || isReading(mapId, tile) || isClue(mapId, tile)
const spotsTouching = ({ x, y }) =>
  [-HITBOX, HITBOX].flatMap((dy) => [-HITBOX, HITBOX].map((dx) => ({ x: Math.floor(x + 0.5 + dx), y: Math.floor(y + 0.5 + dy) })))
const touching = (mapId, at) => spotsTouching(at).map(({ x, y }) => tileAt(mapId, x, y))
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
// shortcut: compares chapter and verse only, so a map's pages must come from one Bible book; rank the books once one does not.
const placeOf = (ref) => ref.match(/\d+/g).slice(0, 2).map(Number)
const inBibleOrder = (a, b) => placeOf(a.ref)[0] - placeOf(b.ref)[0] || placeOf(a.ref)[1] - placeOf(b.ref)[1]
export const pagesOf = ({ read, opened }, book) => [
  ...Object.entries(readingsOf(book)).map(([key, { title, ref }]) => ({ title, ref, found: read.includes(key) })),
  ...Object.entries(puzzlesOf(book)).flatMap(([letter, { pages }]) =>
    (pages?.refs ?? []).map((ref) => ({ title: ref, ref, found: opened.includes(letter.toUpperCase()) }))),
].sort(inBibleOrder)
export const foundPagesOf = (state, book) => pagesOf(state, book).filter(({ found }) => found)
// A page's links name the page at their other end, which stays a clue until a checked batch makes the link firm.
export const linksOf = ({ linked }, ref) =>
  LINKS.filter(({ refs }) => refs.includes(ref)).map(({ id, refs, note }) => ({ ref: refs.find((end) => end !== ref), note, firm: linked.includes(id) }))
// The board lays every page of every book on a grid, a block of columns per book, at its place in Bible order, so a page keeps its
// spot as the board fills in. Found pages are cards. A page not found yet shows as "?" once a found page's note points to it.
export const BOARD_COLUMNS = 3
export function cardsOf(state) {
  const found = BOOKS.flatMap((book) => foundPagesOf(state, book)).map(({ ref }) => ref)
  const clued = found.flatMap((ref) => linksOf(state, ref).map((link) => link.ref))
  return BOOKS.flatMap((book, block) => pagesOf(state, book).map((page, index) =>
    ({ ...page, book, x: block * BOARD_COLUMNS + (index % BOARD_COLUMNS), y: Math.floor(index / BOARD_COLUMNS) })))
    .filter(({ found, ref }) => found || clued.includes(ref))
}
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

export const isTyping = (state) => state.mode === Mode.PUZZLE && puzzleOf(state).type === PuzzleType.TYPE
export const typeText = (state, text) =>
  isTyping(state) ? { ...state, puzzle: { ...state.puzzle, typed: state.puzzle.typed + text, wrong: false } } : state

const shuffled = (count) =>
  [...Array(count).keys()].map((index) => [Math.random(), index]).sort(([a], [b]) => a - b).map(([, index]) => index)

const orderOf = ({ type, items }) => (type === PuzzleType.CHOICE ? [...items.keys()] : shuffled(items.length))
const opening = (id, definition) => ({ id, picked: [], given: {}, order: orderOf(definition), cursor: 0, wrong: false, typed: '' })
const missingOf = (state, { needs }) => needs.filter((need) => !state.read.includes(need) && !state.opened.includes(need))

const say = (state, lines, then = { mode: Mode.MAP }) => ({ ...state, mode: Mode.DIALOGUE, dialogue: { lines, then } })

export const initialState = () => say(
  {
    map: MapId.VALLEY, player: findTile(MapId.VALLEY, Tile.SPAWN), opened: [], read: [], gems: [], eaten: [], puzzle: null, notebook: null,
    visited: [], outside: null, proposed: [], linked: [],
  },
  CHAPTERS[MapId.VALLEY].introLines,
)

// A stored game from before a change may lack a field, stand where the map now has something solid, be on a map that is gone,
// or be inside a puzzle or a notebook whose shape changed. Neither is resumed: the player is back on the map, at the start of it
// when blocked, and at the elder's house when the map is gone.
export function restore(stored) {
  const saved = { ...initialState(), ...stored }
  const state = rowsOf(saved.map) ? saved : { ...saved, map: MapId.VALLEY, player: findTile(MapId.VALLEY, Tile.SPAWN) }
  const blocked = touching(state.map, state.player).some((tile) => blocks(state.map, tile))
  if (state === saved && !blocked && !state.puzzle && !state.notebook && !state.dialogue?.then.puzzle) return state
  const start = state.map === MapId.HOUSE ? houseEntry() : findTile(state.map, Tile.SPAWN)
  const player = blocked ? start : state.player
  return { ...state, mode: Mode.MAP, dialogue: null, puzzle: null, notebook: null, player }
}

export function update(state, key, distance = 1) {
  if (key === Key.NOTEBOOK && (state.mode === Mode.MAP || state.mode === Mode.PUZZLE)) {
    return { ...state, mode: Mode.NOTEBOOK, notebook: { book: BOOKS.includes(state.map) ? state.map : null, cursor: 0, back: state.mode } }
  }
  switch (state.mode) {
    case Mode.NOTEBOOK: return browse(state, key)
    case Mode.MAP: return key === Key.CONFIRM ? talk(state) : move(state, key, distance)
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
  const closed = touched.find((tile) => isDoor(state.map, tile) && !state.opened.includes(tile))
  if (closed) return say(state, puzzlesOf(state.map)[closed.toLowerCase()].closedLines)
  const trail = touched.find((tile) => isTrail(state.map, tile))
  if (trail) return enter(state, trailsOf(state.map)[trail])
  const door = key === Key.UP && spotsTouching(next).find((spot) => isHouseDoor(state.map, spot))
  if (door && !isShut(state, state.map)) {
    const outside = { map: state.map, player: { x: door.x, y: door.y + 1 } }
    return { ...state, map: MapId.HOUSE, player: houseEntry(), outside }
  }
  if (touched.some((tile) => blocks(state.map, tile))) return state
  if (touched.includes(Tile.EXIT) && state.outside) return { ...state, ...state.outside, outside: null }
  if (touched.includes(Tile.EXIT)) return say({ ...state, map: MapId.VALLEY, player: besideTrail(state.map) }, CHAPTERS[state.map].exitLines)
  return { ...state, player: next }
}

const enter = (state, { map, closedLines }) =>
  map ? say({ ...state, map, player: findTile(map, Tile.SPAWN) }, CHAPTERS[map].introLines) : say(state, closedLines)

const besides = ({ player }) => Object.values(STEP).map(([dx, dy]) => ({ x: Math.round(player.x) + dx, y: Math.round(player.y) + dy }))
// Fruit trees are told apart by where they stand.
const fruitKey = ({ x, y }) => `${x},${y}`
export const isEaten = (state, spot) => state.eaten.includes(fruitKey(spot))
const fruitBeside = (state) => besides(state).find((spot) => tileAt(state.map, spot.x, spot.y) === Tile.FRUIT_TREE && !isEaten(state, spot))
const fruitLeft = ({ map, eaten }) => rowsOf(map).join('').split(Tile.FRUIT_TREE).length - 1 > eaten.length

// The landmark, stone, keeper's thing, fruit tree or keeper's table next to the player, in that order.
// Day stones (readings with a puzzle) only answer once the player has examined the altar that holds the gems.
export function interactable(state) {
  const around = besides(state).map(({ x, y }) => tileAt(state.map, x, y))
  const npc = around.find((tile) => isNpc(state.map, tile))
  if (npc) return npc
  const altar = altarOf(state.map)
  const unlocked = !altar || state.visited.includes(altar)
  const stone = around.find((tile) => isReading(state.map, tile) && (unlocked || !readingsOf(state.map)[tile].puzzle))
  const clue = around.find((tile) => isClue(state.map, tile))
  return stone ?? clue ?? (fruitBeside(state) && Tile.FRUIT_TREE) ?? (gemOnTable(state) && around.includes(Tile.TABLE) ? Tile.TABLE : undefined)
}

function talk(state) {
  const tile = interactable(state)
  if (!tile) return state
  if (tile === Tile.FRUIT_TREE) return say({ ...state, eaten: [...state.eaten, fruitKey(fruitBeside(state))] }, ATE_LINES)
  if (tile === Tile.TABLE) return say({ ...state, gems: [...state.gems, gemOnTable(state).gem] }, gemOnTable(state).takenLines)
  if (isClue(state.map, tile)) return examine(state, tile)
  return isNpc(state.map, tile) ? visit(state, tile) : read(state, tile)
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
  const unlinked = (puzzle.links ?? []).filter((id) => !state.linked.includes(id))
  if (unlinked.length) return say(state, puzzle.unlinkedLines(unlinked.length))
  if (!puzzle.type) return solve({ ...state, puzzle: { id: letter } }, puzzle)
  return say(state, puzzle.introLines, { mode: Mode.PUZZLE, puzzle: opening(letter, puzzle) })
}

// The shelf lists the books and, under them, the board and the keepers.
export const KEEPERS_ROW = BOOKS.length + 1
function browse(state, key) {
  const { notebook } = state
  const { book, board, keepers } = notebook
  const shelf = !book && !board && !keepers
  if (key === Key.NOTEBOOK || (key === Key.CANCEL && shelf)) return { ...state, mode: notebook.back, notebook: null }
  if (key === Key.CANCEL) {
    return { ...state, notebook: { ...notebook, book: null, board: false, keepers: false, cursor: board ? BOOKS.length : keepers ? KEEPERS_ROW : BOOKS.indexOf(book) } }
  }
  if (board) return onBoard(state, key)
  if (key === Key.CONFIRM && shelf && notebook.cursor === BOOKS.length) {
    return { ...state, notebook: { ...notebook, board: true, card: cardsOf(state).find(({ found }) => found)?.ref ?? null } }
  }
  if (key === Key.CONFIRM && shelf && notebook.cursor === KEEPERS_ROW) return { ...state, notebook: { ...notebook, keepers: true, cursor: 0 } }
  if (key === Key.CONFIRM && shelf) return { ...state, notebook: { ...notebook, book: BOOKS[notebook.cursor], cursor: 0 } }
  const rows = book ? foundPagesOf(state, book).length : keepers ? keepersOf(state).length : KEEPERS_ROW + 1
  if ((key !== Key.UP && key !== Key.DOWN) || !rows) return state
  return { ...state, notebook: { ...notebook, cursor: (notebook.cursor + (key === Key.UP ? -1 : 1) + rows) % rows } }
}

// An arrow goes to the nearest card that way, preferring one in line with the card the cursor is on.
function nearest(cards, from, [dx, dy]) {
  const scored = cards.map((card) => {
    const along = (card.x - from.x) * dx + (card.y - from.y) * dy
    const across = Math.abs((card.x - from.x) * dy) + Math.abs((card.y - from.y) * dx)
    return { card, score: along > 0 ? along + 2 * across : Infinity }
  })
  const [best] = scored.sort((a, b) => a.score - b.score)
  return best?.score < Infinity ? best.card : undefined
}

function onBoard(state, key) {
  const { notebook } = state
  const cards = cardsOf(state).filter(({ found }) => found)
  const at = cards.find(({ ref }) => ref === notebook.card)
  if (!at) return state
  if (key === Key.CONFIRM) return propose(state, at.ref)
  const next = STEP[key] && nearest(cards, at, STEP[key])
  return next ? { ...state, notebook: { ...notebook, card: next.ref } } : state
}

// Links are proposed one pair of pages at a time, and checked in batches of three: the player learns how many are right, not which.
// Only a batch that is all right makes its links firm. Any other batch is cleared.
export const BATCH = 3
const samePair = (pair, other) => pair.every((ref) => other.includes(ref))
const linkOf = (pair) => LINKS.find(({ refs }) => samePair(pair, refs))

function propose(state, ref) {
  const { notebook, proposed, linked } = state
  if (!notebook.picked || notebook.picked === ref) return { ...state, notebook: { ...notebook, picked: notebook.picked ? null : ref } }
  const pair = [notebook.picked, ref]
  const unpicked = { ...state, notebook: { ...notebook, picked: null } }
  const taken = [...proposed, ...LINKS.filter(({ id }) => linked.includes(id)).map(({ refs }) => refs)]
  if (taken.some((other) => samePair(pair, other))) return say(unpicked, PROPOSED_LINES, { mode: Mode.NOTEBOOK })
  const batch = [...proposed, pair]
  if (batch.length < BATCH) return { ...unpicked, proposed: batch }
  const right = batch.map(linkOf).filter(Boolean)
  const firm = right.length === BATCH ? right.map(({ id }) => id) : []
  return say({ ...unpicked, proposed: [], linked: [...linked, ...firm] }, checkedLines({ right: right.length, batch: BATCH }), { mode: Mode.NOTEBOOK })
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
