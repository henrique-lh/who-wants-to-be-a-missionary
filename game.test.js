import assert from 'node:assert/strict'
import { ATE_LINES, CHAPTERS, MapId, VERSES } from './bible.js'
import {
  BOOKS, GEM_SLOTS, Key, Mode, Tile, currentStep, findTile, foundPagesOf, initialState, interactable, isDoor, isNpc, isReading, pagesOf, restore, shardsOf, puzzleOf, rowsOf, tileAt, typeText, update,
  visibleItems,
} from './game.js'

const map = MapId.EDEN
const rows = rowsOf(map)
const { puzzles, readings } = CHAPTERS[map]
const tiles = rows.join('')
assert(rows.every((row) => row.length === rows[0].length), 'map rows must have equal length')
for (const letter of Object.keys(puzzles)) {
  assert(tiles.includes(letter), `landmark ${letter} on the map`)
  assert(tiles.includes(letter.toUpperCase()), `door for ${letter}`)
}
assert.equal(new Set([...tiles].filter((tile) => isDoor(map, tile))).size, Object.keys(puzzles).length)
for (const key of Object.keys(readings)) assert(tiles.includes(key), `reading ${key} on the map`)
for (const { ref } of Object.values(readings)) assert(VERSES[ref], `${ref} in the verse file`)
const valley = rowsOf(MapId.VALLEY)
const { trails } = CHAPTERS[MapId.VALLEY]
assert(valley.every((row) => row.length === valley[0].length), 'valley rows must have equal length')
for (const letter of Object.keys(trails)) {
  assert(valley.join('').includes(letter), `trail ${letter} on the valley`)
  assert(!Object.values(Tile).includes(letter), `trail ${letter} is not a tile character`)
}

const press = (state, ...keys) => keys.reduce((s, key) => update(s, key), state)
const finishDialogue = (state) => (state.mode === Mode.DIALOGUE ? finishDialogue(update(state, Key.CONFIRM)) : state)
const walkTo = (state, x) => press(state, ...Array(Math.max(0, x - state.player.x)).fill(Key.RIGHT))
const positionOf = (tile) => findTile(map, tile)
const positionsOf = (tile) => rows.flatMap((row, y) => [...row].flatMap((found, x) => (found === tile ? [{ x, y }] : [])))
// Open ground next to a spot, below it when there is some. A landmark or a tree may take several tiles.
const openBeside = ({ x, y }) =>
  [[0, 1], [0, -1], [-1, 0], [1, 0]].map(([dx, dy]) => ({ x: x + dx, y: y + dy })).find((spot) => [Tile.PATH, Tile.GRASS, Tile.CRACKED].includes(tileAt(map, spot.x, spot.y)))
const besideStone = (state, key) => ({ ...state, player: positionsOf(key).map(openBeside).find(Boolean) })
const lane = positionOf('@').y
const visitLandmark = (state, letter) => update(besideStone(state, letter), Key.CONFIRM)

function pickAt(state, wanted) {
  const visible = visibleItems(state.puzzle)
  return press(state, ...Array(visible.indexOf(wanted(visible))).fill(Key.DOWN), Key.CONFIRM)
}
const correctPick = (state) => pickAt(state, (visible) => visible.find((item) => currentStep(puzzleOf(state), state.puzzle.picked).answers.includes(item)))
const wrongPick = (state) => pickAt(state, (visible) => visible.find((item) => !currentStep(puzzleOf(state), state.puzzle.picked).answers.includes(item)))
const typeAnswer = (state) =>
  update(typeText(state, puzzleOf(state).keywords[currentStep(puzzleOf(state), state.puzzle.picked).answers[0]][0]), Key.CONFIRM)
// A sort puzzle has a row per item and a last row that checks.
const moveTo = (state, row) => {
  const count = puzzleOf(state).items.length + 1
  return press(state, ...Array((row - state.puzzle.cursor + count) % count).fill(Key.DOWN))
}
// Each press of Z hands the item to the next group, starting from none.
const give = (state, item, group) => {
  const count = puzzleOf(state).groups.length
  const turns = ((group - (state.puzzle.given[item] ?? -1) - 1 + count) % count) + 1
  return press(moveTo(state, state.puzzle.order.indexOf(item)), ...Array(turns).fill(Key.CONFIRM))
}
const check = (state) => update(moveTo(state, puzzleOf(state).items.length), Key.CONFIRM)
const sortAll = (state) =>
  check(puzzleOf(state).items.reduce((sorting, _, item) => give(sorting, item, puzzleOf(state).groups.findIndex(({ answers }) => answers.includes(item))), state))
const solvePuzzle = (state) => (puzzleOf(state).keywords ? typeAnswer(state) : puzzleOf(state).groups ? sortAll(state) : correctPick(state))
const settle = (state) =>
  state.mode === Mode.DIALOGUE ? settle(update(state, Key.CONFIRM))
  : state.mode === Mode.PUZZLE ? settle(solvePuzzle(state))
  : state
// The first puzzle is the pedestals: the day stones only speak after the player examines them.
const visitAltar = (state) => settle(visitLandmark(state, 'a'))
// Step beside a stone, read it (filling its blank if it has one), and come back.
const readStone = (state, key) => ({ ...settle(update(besideStone(state, key), Key.CONFIRM)), player: state.player })

// a new game opens on the prologue at the elder's house, in the valley
const newGame = initialState()
assert.deepEqual(newGame.dialogue.lines, CHAPTERS[MapId.VALLEY].introLines)
const home = finishDialogue(newGame)
assert.equal(home.map, MapId.VALLEY)
assert.equal(tileAt(MapId.VALLEY, home.player.x, home.player.y - 1), Tile.HOUSE)

// a trail to an area not built yet speaks and keeps the player in the valley
const besideUnbuilt = { ...home, player: { x: findTile(MapId.VALLEY, 'h').x + 1, y: findTile(MapId.VALLEY, 'h').y } }
const unbuilt = update(besideUnbuilt, Key.LEFT)
assert.deepEqual(unbuilt.dialogue.lines, trails.h.closedLines)
assert.equal(finishDialogue(unbuilt).map, MapId.VALLEY)
assert.deepEqual(unbuilt.player, besideUnbuilt.player)

// the Eden trail leaves the valley eastward into the west end of the garden, where it starts
const edenTrail = findTile(MapId.VALLEY, 'e')
const besideEden = { x: edenTrail.x - 1, y: edenTrail.y }
const start = finishDialogue(update({ ...home, player: besideEden }, Key.RIGHT))
assert.equal(start.map, map)
assert.deepEqual(start.player, positionOf('@'))

// the garden's west end leads back to the valley before any puzzle is solved
const goneBack = update(start, Key.LEFT)
assert.deepEqual(goneBack.dialogue.lines, CHAPTERS[map].exitLines)
assert.equal(goneBack.map, MapId.VALLEY)
assert.deepEqual(goneBack.player, besideEden)
assert.equal(shardsOf(start), 0)
assert.deepEqual(start.gems, [])

// a day stone stays silent until the player examines the pedestals, then Z opens its blank
assert.equal(interactable(besideStone(start, '1')), undefined)
assert.equal(update(besideStone(start, '1'), Key.CONFIRM).mode, Mode.MAP)
assert.equal(update(besideStone(visitAltar(start), '1'), Key.CONFIRM).mode, Mode.PUZZLE)

// stones and landmarks are solid
const belowStone = besideStone(start, '1')
assert.deepEqual(update(belowStone, Key.UP).player, belowStone.player)

// movement is continuous: any direction responds at once, by the distance given
const nudged = update(update(start, Key.RIGHT, 0.2), Key.DOWN, 0.2)
assert.deepEqual(nudged.player, { x: start.player.x + 0.2, y: start.player.y + 0.2 })

// a closed river crossing blocks and points to the region's puzzle
const firstCrossing = positionOf('A').x
const bumped = update(walkTo(start, firstCrossing - 1), Key.RIGHT)
assert.equal(bumped.player.x, firstCrossing - 1)
assert.equal(bumped.mode, Mode.DIALOGUE)
assert.deepEqual(bumped.dialogue.lines, puzzles.a.closedLines)

// the pedestals wait for all seven day stones and say how many are missing
const early = visitLandmark(readStone(visitAltar(start), '1'), 'a')
assert.equal(early.mode, Mode.DIALOGUE)
assert.deepEqual(early.dialogue.lines, puzzles.a.missingLines(6))
assert.equal(finishDialogue(early).mode, Mode.MAP)

// the bottom prompt knows what the player stands next to
assert.equal(interactable(besideStone(visitAltar(start), '1')), '1')
assert.equal(interactable(start), undefined)

// reading a stone adds it to the notebook once
const twice = readStone(readStone(visitAltar(start), '1'), '1')
assert.deepEqual(twice.read, ['1'])

// the tree puzzle needs God's command from the region before
const command = { ...start, opened: ['A', 'B'] }
assert.deepEqual(visitLandmark(command, 'c').dialogue.lines, puzzles.c.missingLines(1))

// Z beside a fruit tree eats from it once; after that the tree no longer answers
const fruitTrees = positionsOf(Tile.FRUIT_TREE)
assert(fruitTrees.length >= 5, 'five fruit trees in the garden')
const reader = { ...command, read: ['O'] }
const underFruit = { ...reader, player: openBeside(fruitTrees[0]) }
assert.equal(interactable(underFruit), Tile.FRUIT_TREE)
const ate = update(underFruit, Key.CONFIRM)
assert.deepEqual(ate.dialogue.lines, ATE_LINES)
assert.equal(ate.eaten.length, 1)
assert.equal(interactable(finishDialogue(ate)), undefined)
assert.equal(update(finishDialogue(ate), Key.CONFIRM).eaten.length, 1)
const eatAll = (state) =>
  fruitTrees.reduce((fed, tree) => ({ ...finishDialogue(update({ ...fed, player: openBeside(tree) }, Key.CONFIRM)), player: fed.player }), state)
assert.equal(eatAll(reader).eaten.length, fruitTrees.length)

// the big tree is solid on every tile it takes, and with the command read the serpent speaks before the choice
assert(positionsOf('c').length > 1, 'the big tree takes several tiles')
const asked = visitLandmark(reader, 'c')
assert.deepEqual(asked.dialogue.lines, puzzles.c.introLines)
const atTree = finishDialogue(asked)
assert.equal(atTree.mode, Mode.PUZZLE)
assert.deepEqual(visibleItems(atTree.puzzle).map((item) => puzzles.c.items[item]), ['Não', 'Sim'])
// refusing before eating from every other tree keeps the crossing closed
const refusedEarly = update(atTree, Key.CONFIRM)
assert.deepEqual(refusedEarly.dialogue.lines, puzzles.c.earlyLines)
assert.deepEqual(finishDialogue(refusedEarly).opened, ['A', 'B'])
assert.equal(finishDialogue(refusedEarly).mode, Mode.MAP)
// eating from it loses the fruit eaten so far and puts the player back at the bridge into the region
const fell = press(finishDialogue(visitLandmark(finishDialogue(ate), 'c')), Key.DOWN, Key.CONFIRM)
assert.deepEqual(fell.dialogue.lines, puzzles.c.fallLines)
assert.deepEqual(fell.eaten, [])
assert.deepEqual(fell.player, positionOf('B'))
assert.deepEqual(finishDialogue(fell).opened, ['A', 'B'])
// refusing after eating from every other tree opens the crossing
const refused = update(finishDialogue(visitLandmark(eatAll(reader), 'c')), Key.CONFIRM)
assert.deepEqual(refused.dialogue.lines, puzzles.c.solvedLines)
assert.deepEqual(refused.opened, ['A', 'B', 'C'])
// every line the serpent says is one of its two, word for word
const serpentLines = puzzles.c.introLines.filter((line) => line.startsWith('A serpente'))
assert.deepEqual(serpentLines, [
  'A serpente: "Deus realmente disse que vocês não podem comer o fruto de algumas árvores do jardim?"',
  'A serpente: "Certamente vocês não morrerão"',
])

// a stored game from before a change gets the fields it lacks, and a player the map now blocks goes back to the start
const { eaten: _, ...stored } = reader
assert.deepEqual(restore(stored).eaten, [])
assert.deepEqual(restore({ ...reader, player: positionOf('c') }).player, positionOf('@'))
assert.deepEqual(restore(JSON.parse(JSON.stringify(reader))), reader)
// a puzzle in progress is not resumed, because its shape may have changed: the player is back on the map beside it
const resumed = restore(JSON.parse(JSON.stringify(atTree)))
assert.equal(resumed.mode, Mode.MAP)
assert.equal(resumed.puzzle, null)
assert.deepEqual(resumed.player, atTree.player)
assert.equal(restore(JSON.parse(JSON.stringify(asked))).mode, Mode.MAP)
assert.deepEqual(restore(null), initialState())

// a day stone hides its verse behind a blank to fill from the Bible: a wrong word keeps the text to fix,
// accents and case do not matter, and only the right word reads the stone into the notebook
const blank = update(besideStone(visitAltar(start), '1'), Key.CONFIRM)
assert.equal(blank.mode, Mode.PUZZLE)
assert.doesNotMatch(puzzleOf(blank).prompt, /Gênesis/)
const missed = update(typeText(blank, 'trevas'), Key.CONFIRM)
assert.equal(missed.puzzle.wrong, true)
assert.deepEqual(missed.read, [])
assert.equal(update(missed, Key.ERASE).puzzle.typed, 'treva')
const filled = update(typeText(blank, 'A LUZ'), Key.CONFIRM)
assert.equal(filled.mode, Mode.DIALOGUE)
assert.deepEqual(finishDialogue(filled).read, ['1'])
assert.equal(update(typeText(update(besideStone(visitAltar(start), '2'), Key.CONFIRM), 'Céus'), Key.CONFIRM).mode, Mode.DIALOGUE)
// day five takes any creature of its passage, day seven any form of resting
const answers = (key, typed) => update(typeText(update(besideStone(visitAltar(start), key), Key.CONFIRM), typed), Key.CONFIRM).mode
for (const typed of ['aves', 'animais marinhos', 'seres vivos', 'peixes']) assert.equal(answers('5', typed), Mode.DIALOGUE, typed)
for (const typed of ['descansou', 'descansar', 'descansando', 'descansa']) assert.equal(answers('7', typed), Mode.DIALOGUE, typed)
assert.equal(typeText(start, 'x'), start)

// each filled day stone gives a gem; the pedestals take all seven and open the first crossing
const sixDays = ['1', '2', '3', '4', '5', '6'].reduce(readStone, visitAltar(start))
assert.deepEqual(visitLandmark(sixDays, 'a').dialogue.lines, puzzles.a.missingLines(1))
const days = readStone(sixDays, '7')
assert.deepEqual(days.opened, [])
const placed = visitLandmark(days, 'a')
assert.deepEqual(placed.dialogue.lines, puzzles.a.solvedLines)
assert.deepEqual(placed.opened, ['A'])
// opening a region lock says which portion its keeper hid there, and those pages join the area's book
const foundRefs = (state) => foundPagesOf(state, map).map(({ ref }) => ref)
assert(placed.dialogue.lines.some((line) => line.includes(puzzles.a.pages.portion)), 'the altar names its portion')
assert(puzzles.a.pages.refs.every((ref) => foundRefs(placed).includes(ref)), 'the altar pages are in the book')

// an order puzzle takes every pick in silence: a wrong order is refused only once every item is placed, and then all come back
let puzzle = finishDialogue(visitLandmark(days, 'b'))
assert.equal(puzzle.mode, Mode.PUZZLE)
puzzle = wrongPick(puzzle)
assert.equal(puzzle.puzzle.wrong, false)
assert.equal(puzzle.puzzle.picked.length, 1)
const misplaced = puzzles.b.items.slice(1).reduce((placing) => update(placing, Key.CONFIRM), puzzle)
assert.equal(misplaced.mode, Mode.PUZZLE)
assert.equal(misplaced.puzzle.wrong, true)
assert.deepEqual(misplaced.puzzle.picked, [])
assert.equal(visibleItems(misplaced.puzzle).length, puzzles.b.items.length)

// a sort puzzle gives each sentence to one of three, turn by turn, and its last row checks everything at once
const sorting = finishDialogue(visitLandmark({ ...start, read: ['S', 'M', 'H'] }, 'd'))
assert.equal(sorting.mode, Mode.PUZZLE)
assert.equal(moveTo(sorting, puzzles.d.items.length).puzzle.cursor, puzzles.d.items.length)
assert.equal(update(moveTo(sorting, puzzles.d.items.length), Key.DOWN).puzzle.cursor, 0)
assert.deepEqual([1, 2, 3, 4].map((turns) => press(sorting, ...Array(turns).fill(Key.CONFIRM)).puzzle.given[sorting.puzzle.order[0]]), [0, 1, 2, 0])
// nothing leaves the list, and a wrong check says only that it is not right yet
const unchecked = check(give(give(sorting, 0, 0), 1, 1))
assert.equal(unchecked.mode, Mode.PUZZLE)
assert.equal(unchecked.puzzle.wrong, true)
assert.deepEqual(unchecked.puzzle.given, { 0: 0, 1: 1 })
assert.equal(visibleItems(unchecked.puzzle).length, puzzles.d.items.length)
assert.equal(give(unchecked, 1, 0).puzzle.wrong, false)
const sortedOut = sortAll(unchecked)
assert.deepEqual(sortedOut.dialogue.lines, puzzles.d.solvedLines)
assert.deepEqual(sortedOut.opened, ['D'])

// the notebook opens inside a puzzle and closes back to it without losing progress
const reading = update(puzzle, Key.NOTEBOOK)
assert.equal(reading.mode, Mode.NOTEBOOK)
assert.equal(update(reading, Key.DOWN).notebook.cursor, 1)
const back = update(update(reading, Key.DOWN), Key.NOTEBOOK)
assert.equal(back.mode, Mode.PUZZLE)
assert.deepEqual(back.puzzle, puzzle.puzzle)

// the notebook is a shelf with one book per map that has stones; in such a map it opens on that map's book
assert.deepEqual(BOOKS, [map])
assert.equal(reading.notebook.book, map)
const shelf = update(home, Key.NOTEBOOK)
assert.equal(shelf.notebook.book, null)
// Z opens the book under the cursor, X goes back to the shelf and then out, C closes from anywhere
const opened = update(shelf, Key.CONFIRM)
assert.equal(opened.notebook.book, map)
assert.equal(update(opened, Key.CANCEL).notebook.book, null)
assert.equal(update(update(opened, Key.CANCEL), Key.CANCEL).mode, Mode.MAP)
assert.equal(update(opened, Key.NOTEBOOK).mode, Mode.MAP)
assert.equal(update(shelf, Key.DOWN).notebook.cursor, 0)
// a book holds the pages found in its map, in Bible order whatever the order they were read in
assert.deepEqual(foundRefs({ ...home, read: ['7', 'S', '1', 'O'] }), ['Gênesis 1:3', 'Gênesis 2:2', 'Gênesis 2:16-17', 'Gênesis 3:14-15'])
assert.deepEqual(foundRefs(home), [])
// the pages a lock hands over sit among the stones in Bible order
assert.deepEqual(foundRefs({ ...home, read: ['7', 'S'], opened: ['B'] }), ['Gênesis 2:2', 'Gênesis 2:23', 'Gênesis 3:14-15'])
// the book knows every page it can hold, found or not: its stones and the pages of its region locks
const lockPages = Object.values(puzzles).flatMap(({ pages }) => pages?.refs ?? [])
assert.equal(pagesOf(home, map).length, Object.keys(readings).length + lockPages.length)
assert.equal(lockPages.length, 5)
for (const ref of lockPages) assert(VERSES[ref], `${ref} in the verse file`)
assert.equal(update({ ...opened, read: ['7', '1'] }, Key.DOWN).notebook.cursor, 1)
assert.equal(update(opened, Key.DOWN).notebook.cursor, 0)
// there is a gem slot for every area the valley leads to, built or not
assert.equal(GEM_SLOTS.length, Object.keys(trails).length)
assert.deepEqual(GEM_SLOTS.filter(Boolean), [map])
// an open notebook is not resumed after a reload
assert.equal(restore(JSON.parse(JSON.stringify(opened))).mode, Mode.MAP)

// a reload keeps the game: the state survives being stored as text
for (const saved of [newGame, early, puzzle, reading, unchecked]) assert.deepEqual(JSON.parse(JSON.stringify(saved)), saved)

// full run: read every stone, solve every puzzle along the path, leave through the gate
let state = eatAll(Object.keys(readings).reduce(readStone, visitAltar(start)))
for (const [index, letter] of Object.keys(puzzles).entries()) {
  state = settle(visitLandmark(state, letter))
  assert.equal(state.mode, Mode.MAP)
  assert.equal(state.opened.length, index + 1)
}
assert.equal(shardsOf(state), CHAPTERS[map].shards.length)
assert.deepEqual(state.gems, ['Gênesis'])
assert(!isNpc(map, '>') && !isReading(map, '>'))

// leaving the garden comes back to the valley beside the Eden trail, and the trail leads back to a solved garden
const left = walkTo(state, rows[lane].lastIndexOf('>'))
assert.deepEqual(left.dialogue.lines, CHAPTERS[map].exitLines)
state = finishDialogue(left)
assert.equal(state.map, MapId.VALLEY)
assert.deepEqual(state.player, besideEden)
const again = update(state, Key.RIGHT)
assert.equal(again.map, map)
assert.equal(again.opened.length, Object.keys(puzzles).length)
console.log('ok')
