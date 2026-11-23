import assert from 'node:assert/strict'
import { CHAPTERS, MapId, VERSES } from './bible.js'
import {
  Key, Mode, Tile, currentStep, findTile, initialState, interactable, isDoor, isNpc, isReading, shardsOf, puzzleOf, rowsOf, tileAt, typeText, update,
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
// Every stone has open ground below it.
const besideStone = (state, key) => ({ ...state, player: { x: positionOf(key).x, y: positionOf(key).y + 1 } })
const lane = positionOf('@').y
const visitLandmark = (state, letter) => update(walkTo(state, positionOf(letter).x), Key.CONFIRM)

function pickAt(state, wanted) {
  const visible = visibleItems(state.puzzle)
  return press(state, ...Array(visible.indexOf(wanted(visible))).fill(Key.DOWN), Key.CONFIRM)
}
const correctPick = (state) => pickAt(state, (visible) => visible.find((item) => currentStep(puzzleOf(state), state.puzzle.picked).answers.includes(item)))
const wrongPick = (state) => pickAt(state, (visible) => visible.find((item) => !currentStep(puzzleOf(state), state.puzzle.picked).answers.includes(item)))
const typeAnswer = (state) =>
  update(typeText(state, puzzleOf(state).keywords[currentStep(puzzleOf(state), state.puzzle.picked).answers[0]][0]), Key.CONFIRM)
const settle = (state) =>
  state.mode === Mode.DIALOGUE ? settle(update(state, Key.CONFIRM))
  : state.mode === Mode.PUZZLE ? settle(puzzleOf(state).keywords ? typeAnswer(state) : correctPick(state))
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
const command = { ...start, opened: ['A', 'B'], player: { x: positionOf('c').x - 3, y: lane } }
assert.deepEqual(visitLandmark(command, 'c').dialogue.lines, puzzles.c.missingLines(1))
// it sets God's words beside the speeches, and every quote of God in it comes from the command
const quotesOfGod = puzzles.c.steps.flatMap(({ label }) => [...label.matchAll(/Deus: "([^"]+)"/g)].map(([, words]) => words))
assert(quotesOfGod.length > 0, 'the tree puzzle quotes the command')
for (const words of quotesOfGod) assert(VERSES['Gênesis 2:16-17'].includes(words), words)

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

// wrong answer keeps progress and flags a hint
let puzzle = finishDialogue(visitLandmark({ ...days, player: { x: positionOf('b').x, y: lane } }, 'b'))
assert.equal(puzzle.mode, Mode.PUZZLE)
puzzle = correctPick(puzzle)
puzzle = wrongPick(puzzle)
assert.equal(puzzle.mode, Mode.PUZZLE)
assert.equal(puzzle.puzzle.wrong, true)
assert.equal(puzzle.puzzle.picked.length, 1)

// the notebook opens inside a puzzle and closes back to it without losing progress
const reading = update(puzzle, Key.NOTEBOOK)
assert.equal(reading.mode, Mode.NOTEBOOK)
assert.equal(update(reading, Key.DOWN).notebook.cursor, 1)
const back = update(update(reading, Key.DOWN), Key.NOTEBOOK)
assert.equal(back.mode, Mode.PUZZLE)
assert.deepEqual(back.puzzle, puzzle.puzzle)

// a reload keeps the game: the state survives being stored as text
for (const saved of [newGame, early, puzzle, reading]) assert.deepEqual(JSON.parse(JSON.stringify(saved)), saved)

// full run: read every stone, solve every puzzle along the path, leave through the gate
let state = Object.keys(readings).reduce(readStone, visitAltar(start))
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
