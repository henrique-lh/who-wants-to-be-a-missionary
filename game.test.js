import assert from 'node:assert/strict'
import { ATE_LINES, BIBLE_BOOKS, CHAPTERS, LINKS, MapId, PAGE_TITLES, VERSES, Water } from './bible.js'
import {
  BOOKS, GEM_SLOTS, axisOf, colourOf, concordanceOf, isLinked, Key, Mode, Tile, currentStep, findTile, foundPagesOf, houseEntry, initialState, interactable, BOARD_ROW, KEEPERS_ROW, keepersOf, isNpc, isTyping, SEARCH_ROW, isReading, linksOf, pagesOf, readSave, restore, shardsOf, StartOption, startMenu, chooseStart, puzzleOf, rowsOf, tileAt, typeText, update,
  visibleItems, waterOf,
} from './game.js'

const AREAS = [MapId.CREATION, MapId.FALL, MapId.FLOOD]
for (const area of AREAS) {
  const rows = rowsOf(area)
  const tiles = rows.join('')
  const { puzzles, readings, clues } = CHAPTERS[area]
  assert(rows.every((row) => row.length === rows[0].length), `${area} rows must have equal length`)
  for (const letter of Object.keys(puzzles)) assert(tiles.includes(letter), `landmark ${letter} on ${area}`)
  for (const key of Object.keys(readings)) assert(tiles.includes(key), `reading ${key} on ${area}`)
  for (const key of Object.keys(clues)) assert(tiles.includes(key), `clue ${key} on ${area}`)
  for (const { ref } of Object.values(readings)) assert(VERSES[ref], `${ref} in the verse file`)
  assert(tiles.includes(Tile.SPAWN) && tiles.includes(Tile.EXIT), `${area} has a start and a way out`)
}
// what is read and opened is not kept per map, so no two maps share a landmark letter, a reading or a clue key, and no door is a tile
const keys = AREAS.flatMap((area) => ['puzzles', 'readings', 'clues'].flatMap((kind) => Object.keys(CHAPTERS[area][kind])).map((key) => key.toUpperCase()))
assert.equal(new Set(keys).size, keys.length)
assert(keys.every((key) => !Object.values(Tile).includes(key)), 'no door or reading is a tile character')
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
const positionsOf = (map, tile) => rowsOf(map).flatMap((row, y) => [...row].flatMap((found, x) => (found === tile ? [{ x, y }] : [])))
const around = ({ x, y }) => [[0, 1], [0, -1], [-1, 0], [1, 0]].map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
// Open ground next to a spot, below it first. A landmark or a tree may take several tiles.
const openAround = (map, spot) => around(spot).filter(({ x, y }) => [Tile.PATH, Tile.GRASS, Tile.CRACKED].includes(tileAt(map, x, y)))
const openBeside = (map, spot) => openAround(map, spot)[0]
// Beside a stone or landmark, away from any other stone or landmark, which Z would reach first.
const besideStone = (state, key) => ({
  ...state,
  player: positionsOf(state.map, key).flatMap((spot) => openAround(state.map, spot))
    .find((spot) => !around(spot).some(({ x, y }) => tileAt(state.map, x, y) !== key && (isNpc(state.map, tileAt(state.map, x, y)) || isReading(state.map, tileAt(state.map, x, y))))),
})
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
// Step beside a stone, read it (filling its blank if it has one), and come back.
const readStone = (state, key) => ({ ...settle(update(besideStone(state, key), Key.CONFIRM)), player: state.player })
const foundRefs = (state, book) => foundPagesOf(state, book).map(({ ref }) => ref)
const lockRefs = (area) => Object.values(CHAPTERS[area].puzzles).flatMap(({ pages }) => pages?.refs ?? [])
const bookOf = (state, ref) => BOOKS.find((book) => foundRefs(state, book).includes(ref))
const openAt = (state, ref) => ({ ...state, mode: Mode.NOTEBOOK, notebook: { back: Mode.MAP, book: null, cursor: 0, board: true, notes: false, card: ref } })
// A house's door is its bottom-left tile; the player walks up into it from the tile below.
const doorsOf = (map) =>
  rowsOf(map).flatMap((row, y) => [...row].flatMap((_, x) => (tileAt(map, x, y - 1) === Tile.HOUSE && tileAt(map, x + 1, y) === Tile.HOUSE ? [{ x, y }] : [])))
const goInside = (state, door = doorsOf(state.map)[0]) => update({ ...state, player: { x: door.x, y: door.y + 1 } }, Key.UP)
const leaveHouse = (state) => update({ ...state, player: houseEntry() }, Key.DOWN)
const table = findTile(MapId.HOUSE, Tile.TABLE)
const atTable = (state) => ({ ...state, player: { x: table.x, y: table.y + 1 } })
const takeGem = (state) => leaveHouse(settle(update(atTable(goInside(state)), Key.CONFIRM)))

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

// each built trail leaves the valley eastward into the west end of its area, and the west end leads back beside it
const trailOf = (area) => Object.keys(trails).find((letter) => trails[letter].map === area)
const besideTrail = (area) => ({ x: findTile(MapId.VALLEY, trailOf(area)).x - 1, y: findTile(MapId.VALLEY, trailOf(area)).y })
const enter = (state, area) => finishDialogue(update({ ...state, map: MapId.VALLEY, player: besideTrail(area) }, Key.RIGHT))
for (const area of AREAS) {
  const entered = enter(home, area)
  assert.equal(entered.map, area)
  assert.deepEqual(entered.player, findTile(area, Tile.SPAWN))
  const goneBack = update(entered, Key.LEFT)
  assert.deepEqual(goneBack.dialogue.lines, CHAPTERS[area].exitLines)
  assert.equal(goneBack.map, MapId.VALLEY)
  assert.deepEqual(goneBack.player, besideTrail(area))
}

// --- Criação, the summit ---
const summit = enter(home, MapId.CREATION)
const { puzzles: summitPuzzles, readings: dayStones } = CHAPTERS[MapId.CREATION]
assert.equal(shardsOf(summit), 0)
assert.deepEqual(summit.gems, [])
// The first puzzle is the pedestals: the day stones only speak after the player examines them.
const visitAltar = (state) => settle(visitLandmark(state, 'a'))

// a day stone stays silent until the player examines the pedestals, then Z opens its blank
assert.equal(interactable(besideStone(summit, '1')), undefined)
assert.equal(update(besideStone(summit, '1'), Key.CONFIRM).mode, Mode.MAP)
assert.equal(update(besideStone(visitAltar(summit), '1'), Key.CONFIRM).mode, Mode.PUZZLE)

// stones and landmarks are solid
const belowStone = besideStone(summit, '1')
assert.deepEqual(update(belowStone, Key.UP).player, belowStone.player)

// from the side, an object only stops the middle of the player, while a house stops the whole hitbox
const leftOfStone = { ...summit, player: { x: findTile(MapId.CREATION, '1').x - 1, y: findTile(MapId.CREATION, '1').y } }
assert.equal(update(leftOfStone, Key.RIGHT, 0.4).player.x, leftOfStone.player.x + 0.4)
const leftOfHouse = { ...summit, player: { x: findTile(MapId.CREATION, Tile.HOUSE).x - 1, y: findTile(MapId.CREATION, Tile.HOUSE).y } }
assert.deepEqual(update(leftOfHouse, Key.RIGHT, 0.4).player, leftOfHouse.player)

// movement is continuous: any direction responds at once, by the distance given
const nudged = update(update(summit, Key.RIGHT, 0.2), Key.DOWN, 0.2)
assert.deepEqual(nudged.player, { x: summit.player.x + 0.2, y: summit.player.y + 0.2 })

// the pedestals wait for all seven day stones and say how many are missing
const early = visitLandmark(readStone(visitAltar(summit), '1'), 'a')
assert.equal(early.mode, Mode.DIALOGUE)
assert.deepEqual(early.dialogue.lines, summitPuzzles.a.missingLines(6))
assert.equal(finishDialogue(early).mode, Mode.MAP)

// the bottom prompt knows what the player stands next to
assert.equal(interactable(besideStone(visitAltar(summit), '1')), '1')
assert.equal(interactable(summit), undefined)

// reading a stone adds it to the notebook once
assert.deepEqual(readStone(readStone(visitAltar(summit), '1'), '1').read, ['1'])

// a day stone hides its verse behind a blank to fill from the Bible: a wrong word keeps the text to fix,
// accents and case do not matter, and only the right word reads the stone into the notebook
const blank = update(besideStone(visitAltar(summit), '1'), Key.CONFIRM)
assert.equal(blank.mode, Mode.PUZZLE)
assert.doesNotMatch(puzzleOf(blank).prompt, /Gênesis/)
const missed = update(typeText(blank, 'trevas'), Key.CONFIRM)
assert.equal(missed.puzzle.wrong, true)
assert.deepEqual(missed.read, [])
assert.equal(update(missed, Key.ERASE).puzzle.typed, 'treva')
const filled = update(typeText(blank, 'A LUZ'), Key.CONFIRM)
assert.equal(filled.mode, Mode.DIALOGUE)
assert.deepEqual(finishDialogue(filled).read, ['1'])
const answers = (key, typed) => update(typeText(update(besideStone(visitAltar(summit), key), Key.CONFIRM), typed), Key.CONFIRM).mode
assert.equal(answers('2', 'Céus'), Mode.DIALOGUE)
// day five takes any creature of its passage, day seven any form of resting
for (const typed of ['aves', 'animais marinhos', 'seres vivos', 'peixes']) assert.equal(answers('5', typed), Mode.DIALOGUE, typed)
for (const typed of ['descansou', 'descansar', 'descansando', 'descansa']) assert.equal(answers('7', typed), Mode.DIALOGUE, typed)
assert.equal(typeText(summit, 'x'), summit)

// each filled day stone gives a gem; the pedestals take all seven and hand over the pages of Gênesis 1 with a shard
const sixDays = ['1', '2', '3', '4', '5', '6'].reduce(readStone, visitAltar(summit))
assert.deepEqual(visitLandmark(sixDays, 'a').dialogue.lines, summitPuzzles.a.missingLines(1))
const days = readStone(sixDays, '7')
assert.deepEqual(days.opened, [])
const placed = visitLandmark(days, 'a')
assert.deepEqual(placed.dialogue.lines, summitPuzzles.a.solvedLines)
assert.deepEqual(placed.opened, ['A'])
assert.equal(shardsOf(placed), 1)
assert(placed.dialogue.lines.some((line) => line.includes(summitPuzzles.a.pages.portion)), 'the altar names its portion')
assert(summitPuzzles.a.pages.refs.every((ref) => foundRefs(placed, MapId.CREATION).includes(ref)), 'the altar pages are in the book')

// an order puzzle takes every pick in silence: a wrong order is refused only once every item is placed, and then all come back
let puzzle = finishDialogue(visitLandmark(days, 'b'))
assert.equal(puzzle.mode, Mode.PUZZLE)
puzzle = wrongPick(puzzle)
assert.equal(puzzle.puzzle.wrong, false)
assert.equal(puzzle.puzzle.picked.length, 1)
const misplaced = summitPuzzles.b.items.slice(1).reduce((placing) => update(placing, Key.CONFIRM), puzzle)
assert.equal(misplaced.mode, Mode.PUZZLE)
assert.equal(misplaced.puzzle.wrong, true)
assert.deepEqual(misplaced.puzzle.picked, [])
assert.equal(visibleItems(misplaced.puzzle).length, summitPuzzles.b.items.length)

// the keeper's house lock waits for the summit's two shards, then gives the Criação gem
assert.equal(visitLandmark(finishDialogue(placed), 'k').dialogue.lines.at(-1), 'Ainda falta 1 fragmento.')
const unlocked = ['a', 'b', 'k'].reduce((solving, letter) => settle(visitLandmark(solving, letter)), Object.keys(dayStones).reduce(readStone, visitAltar(summit)))
assert.deepEqual(unlocked.opened, ['A', 'B', 'K'])
assert.deepEqual(unlocked.gems, [])
// the keeper's door is the lock: shut until it opens, then the house holds the Criação gem on its table, taken once
assert.equal(goInside(finishDialogue(placed)).map, MapId.CREATION)
const keeperInside = goInside(unlocked)
assert.equal(keeperInside.map, MapId.HOUSE)
assert.equal(interactable(atTable(keeperInside)), Tile.TABLE)
const gemTaken = update(atTable(keeperInside), Key.CONFIRM)
assert.deepEqual(gemTaken.dialogue.lines, summitPuzzles.k.takenLines)
assert.deepEqual(gemTaken.gems, ['Criação'])
assert.equal(interactable(finishDialogue(gemTaken)), undefined)
// beside the keeper's house, the keeper's things tell who he was before the lock opens; the lock tells what happened to him
const { N: starBook } = CHAPTERS[MapId.CREATION].clues
assert.deepEqual(keepersOf(summit), [])
const examined = update(besideStone(summit, 'N'), Key.CONFIRM)
assert.deepEqual(examined.dialogue.lines, [`${starBook.title}.`, starBook.text])
assert.deepEqual(keepersOf(examined), [{ name: summitPuzzles.k.keeper.name, known: [starBook.text] }])
assert.deepEqual(readStone(settle(examined), 'N').read, ['N'])
assert.equal(summitPuzzles.k.solvedLines.at(-1), summitPuzzles.k.keeper.fate)
assert.deepEqual(keepersOf({ ...unlocked, read: [...unlocked.read, 'N'] })[0].known, [starBook.text, summitPuzzles.k.keeper.fate])
assert.deepEqual(keepersOf(unlocked)[0].known, [summitPuzzles.k.keeper.fate])
const climb = (state) =>
  takeGem(['a', 'b', 'k'].reduce((solving, letter) => settle(visitLandmark(solving, letter)), Object.keys(dayStones).reduce(readStone, visitAltar(state))))
const summitDone = climb(summit)
assert.equal(summitDone.map, MapId.CREATION)
assert.deepEqual(summitDone.player, { x: findTile(MapId.CREATION, 'k').x, y: findTile(MapId.CREATION, 'k').y + 1 })
assert.deepEqual(summitDone.opened, ['A', 'B', 'K'])
assert.deepEqual(summitDone.gems, ['Criação'])
assert.equal(shardsOf(summitDone), 2)
// the summit's locks hand over the pages of Gênesis 1 and 2, and its book holds Gênesis 1 to 2 only
assert.deepEqual(lockRefs(MapId.CREATION), ['Gênesis 1:31', 'Gênesis 2:7', 'Gênesis 2:23'])
assert(foundRefs(summitDone, MapId.CREATION).every((ref) => /^Gênesis [12]:/.test(ref)))
assert.equal(foundRefs(summitDone, MapId.CREATION).length, pagesOf(summitDone, MapId.CREATION).length)

// --- Queda, the orchard ---
const orchard = enter(home, MapId.FALL)
const { puzzles: orchardPuzzles, readings: orchardStones } = CHAPTERS[MapId.FALL]
const fruitTrees = positionsOf(MapId.FALL, Tile.FRUIT_TREE)

// the orchard has no day stones, so its stones speak at once
assert.equal(interactable(besideStone(orchard, 'S')), 'S')

// the big tree asks at once: the serpent speaks before the choice, and the big tree is solid on every tile it takes
assert(positionsOf(MapId.FALL, 'c').length > 1, 'the big tree takes several tiles')
const asked = visitLandmark(orchard, 'c')
assert.deepEqual(asked.dialogue.lines, orchardPuzzles.c.introLines)
const atTree = finishDialogue(asked)
assert.equal(atTree.mode, Mode.PUZZLE)
assert.deepEqual(visibleItems(atTree.puzzle).map((item) => orchardPuzzles.c.items[item]), ['Não', 'Sim'])
// refusing before eating from every other tree opens nothing
const refusedEarly = update(atTree, Key.CONFIRM)
assert.deepEqual(refusedEarly.dialogue.lines, orchardPuzzles.c.earlyLines)
assert.deepEqual(finishDialogue(refusedEarly).opened, [])
assert.equal(finishDialogue(refusedEarly).mode, Mode.MAP)

// the fruit can only be eaten once the big tree was examined; then Z beside a fruit tree eats from it once
assert(fruitTrees.length >= 5, 'five fruit trees in the orchard')
assert.equal(interactable({ ...orchard, player: openBeside(MapId.FALL, fruitTrees[0]) }), undefined)
const reader = readStone(finishDialogue(refusedEarly), 'S')
const underFruit = { ...reader, player: openBeside(MapId.FALL, fruitTrees[0]) }
assert.equal(interactable(underFruit), Tile.FRUIT_TREE)
const ate = update(underFruit, Key.CONFIRM)
assert.deepEqual(ate.dialogue.lines, ATE_LINES)
assert.equal(ate.eaten.length, 1)
assert.equal(interactable(finishDialogue(ate)), undefined)
assert.equal(update(finishDialogue(ate), Key.CONFIRM).eaten.length, 1)
const eatAll = (state) =>
  fruitTrees.reduce((fed, tree) => ({ ...finishDialogue(update({ ...fed, player: openBeside(MapId.FALL, tree) }, Key.CONFIRM)), player: fed.player }), state)
assert.equal(eatAll(reader).eaten.length, fruitTrees.length)

// eating from it loses the fruit eaten so far and puts the player back at the orchard's entrance
const fell = press(finishDialogue(visitLandmark(finishDialogue(ate), 'c')), Key.DOWN, Key.CONFIRM)
assert.deepEqual(fell.dialogue.lines, orchardPuzzles.c.fallLines)
assert.deepEqual(fell.eaten, [])
assert.deepEqual(fell.player, findTile(MapId.FALL, Tile.SPAWN))
assert.deepEqual(finishDialogue(fell).opened, [])
// refusing after eating from every other tree opens the tree's hiding place, which holds God's command
const refused = update(finishDialogue(visitLandmark(eatAll(reader), 'c')), Key.CONFIRM)
assert.deepEqual(refused.dialogue.lines, orchardPuzzles.c.solvedLines)
assert.deepEqual(refused.opened, ['C'])
assert(foundRefs(refused, MapId.FALL).includes('Gênesis 2:16-17'))
// every line the serpent says is one of its two, word for word
assert.deepEqual(orchardPuzzles.c.introLines.filter((line) => line.startsWith('A serpente')), [
  'A serpente: "Deus realmente disse que vocês não podem comer o fruto de algumas árvores do jardim?"',
  'A serpente: "Certamente vocês não morrerão"',
])

// the river parts the orchard from the dry land: its bridge rises once the big tree is solved; on the far bank the angels explain
// that sin closed the garden, and they stop the player from walking back over the bridge, so the orchard is never reached again
const bridge = positionsOf(MapId.FALL, Tile.BRIDGE)
const beforeBridge = { x: bridge[0].x - 1, y: bridge[0].y }
assert.deepEqual(update({ ...orchard, player: beforeBridge }, Key.RIGHT).player, beforeBridge)
const crossed = walkTo({ ...refused, mode: Mode.MAP, dialogue: null, player: beforeBridge }, findTile(MapId.FALL, Tile.FAR_BANK).x)
assert.deepEqual(crossed.dialogue.lines, CHAPTERS[MapId.FALL].expelledLines)
assert.equal(crossed.expelled, true)
const exiled = finishDialogue(crossed)
const turnedBack = update(exiled, Key.LEFT)
assert.deepEqual(turnedBack.player, exiled.player)
assert.deepEqual(turnedBack.dialogue.lines, CHAPTERS[MapId.FALL].guardedLines)
// on the far bank two angels guard the tree of life across the river, and give its page
assert.equal(positionsOf(MapId.FALL, 'V').length, 2)
assert(readStone(exiled, 'V').read.includes('V'))
// the dry land always leads back to the valley, and once across, coming back arrives through that way out
const dryExit = positionsOf(MapId.FALL, Tile.EXIT).find(({ y }) => y === rowsOf(MapId.FALL).length - 1)
const insideDryExit = { x: dryExit.x, y: dryExit.y - 1 }
const outOfDry = update({ ...exiled, player: insideDryExit }, Key.DOWN)
assert.equal(finishDialogue(outOfDry).map, MapId.VALLEY)
assert.deepEqual(enter(finishDialogue(outOfDry), MapId.FALL).player, insideDryExit)
assert.deepEqual(restore({ ...exiled, player: positionsOf(MapId.FALL, 'c')[0] }).player, insideDryExit)

// a sort puzzle gives each sentence to one of three, turn by turn, and its last row checks everything at once
const sorting = finishDialogue(visitLandmark({ ...orchard, read: ['S', 'M', 'H'], opened: ['C', 'B'] }, 'd'))
assert.equal(sorting.mode, Mode.PUZZLE)
assert.equal(moveTo(sorting, orchardPuzzles.d.items.length).puzzle.cursor, orchardPuzzles.d.items.length)
assert.equal(update(moveTo(sorting, orchardPuzzles.d.items.length), Key.DOWN).puzzle.cursor, 0)
assert.deepEqual([1, 2, 3, 4].map((turns) => press(sorting, ...Array(turns).fill(Key.CONFIRM)).puzzle.given[sorting.puzzle.order[0]]), [0, 1, 2, 0])
// nothing leaves the list, and a wrong check says only that it is not right yet
const unchecked = check(give(give(sorting, 0, 0), 1, 1))
assert.equal(unchecked.mode, Mode.PUZZLE)
assert.equal(unchecked.puzzle.wrong, true)
assert.deepEqual(unchecked.puzzle.given, { 0: 0, 1: 1 })
assert.equal(visibleItems(unchecked.puzzle).length, orchardPuzzles.d.items.length)
assert.equal(give(unchecked, 1, 0).puzzle.wrong, false)
const sortedOut = sortAll(unchecked)
assert.deepEqual(sortedOut.dialogue.lines, orchardPuzzles.d.solvedLines)
assert.deepEqual(sortedOut.opened, ['C', 'B', 'D'])

// the stone is the orchard's last lock: after its three readings it waits for the orchard's three links, which complete themselves
// as their pages are found; opening it tells what happened to the keeper and opens her house, where the gem waits
const examineTree = (state) => update(finishDialogue(visitLandmark(state, 'c')), Key.CANCEL)
const harvest = (state) =>
  ['c', 'd'].reduce((solving, letter) => settle(visitLandmark(solving, letter)), eatAll(examineTree(Object.keys(orchardStones).reduce(readStone, state))))
// Z acts on what the player faces first: below the barrel, beside a stone, facing up reads the barrel
const belowBarrel = { ...orchard, player: { x: findTile(MapId.FALL, 'Q').x, y: findTile(MapId.FALL, 'Q').y + 1 } }
assert.equal(interactable(belowBarrel), 'M')
assert.equal(interactable(update(belowBarrel, Key.UP)), 'Q')
const harvested = harvest(orchard)
assert.deepEqual(LINKS.filter((link) => isLinked(harvested, link)).map(({ id }) => id), ['ordem', 'morte'])
// the third ends on Gênesis 2:7, a page of the summit, so the stone and the house wait for the summit's account
assert.deepEqual(visitLandmark(harvested, 'd').dialogue.lines, orchardPuzzles.d.unlinkedLines(1))
assert.deepEqual(harvested.opened, ['C'])
assert.equal(goInside(harvested).map, MapId.FALL)
assert.equal(bookOf(harvested, 'Gênesis 2:7'), undefined)
const withSummit = enter(climb(enter(harvested, MapId.CREATION)), MapId.FALL)
const sorted = settle(visitLandmark(withSummit, 'd'))
assert.equal(orchardPuzzles.d.solvedLines.at(-1), orchardPuzzles.d.keeper.fate)
assert.equal(goInside(sorted).map, MapId.HOUSE)
const orchardDone = takeGem(sorted)
assert.deepEqual(orchardDone.opened, ['C', 'A', 'B', 'K', 'D'])
assert.deepEqual(orchardDone.gems, ['Criação', 'Queda'])
assert.equal(shardsOf(orchardDone), 4)
// the orchard's locks hand over God's command and the pages of Gênesis 3
assert.deepEqual(lockRefs(MapId.FALL), ['Gênesis 2:16-17', 'Gênesis 3:3', 'Gênesis 3:4', 'Gênesis 3:6', 'Gênesis 3:7', 'Gênesis 3:23'])
assert(lockRefs(MapId.FALL).every((ref) => foundRefs(orchardDone, MapId.FALL).includes(ref)))
assert(!isNpc(MapId.FALL, Tile.EXIT) && !isReading(MapId.FALL, Tile.EXIT))
// the dry land's only way out comes back to the valley beside the orchard's trail, and the trail leads back to a solved orchard
assert.deepEqual(positionsOf(MapId.FALL, Tile.EXIT).filter(({ x }) => x > bridge[0].x), [dryExit])
const left = update({ ...orchardDone, player: { x: dryExit.x, y: dryExit.y - 1 } }, Key.DOWN)
assert.deepEqual(left.dialogue.lines, CHAPTERS[MapId.FALL].exitLines)
assert.equal(finishDialogue(left).map, MapId.VALLEY)
assert.deepEqual(finishDialogue(left).player, besideTrail(MapId.FALL))
assert.deepEqual(update(finishDialogue(left), Key.RIGHT).opened, orchardDone.opened)

// --- both areas, in either order; the orchard's stone waits for the summit either way ---
const summitFirst = takeGem(harvest(enter(climb(summit), MapId.FALL)))
const orchardFirst = orchardDone
assert.deepEqual(summitFirst.gems, ['Criação', 'Queda'])
// with both locks open, the notebook knows both keepers and what happened to them
assert.deepEqual(keepersOf(summitFirst).map(({ known }) => known.at(-1)), [summitPuzzles.k.keeper.fate, orchardPuzzles.d.keeper.fate])
assert.deepEqual(keepersOf(readStone(orchard, 'Q')).map(({ name }) => name), [orchardPuzzles.d.keeper.name])
for (const done of [summitFirst, orchardFirst]) {
  for (const area of [MapId.CREATION, MapId.FALL]) assert.equal(foundRefs(done, area).length, pagesOf(done, area).length, `${area} book complete`)
  assert.equal(shardsOf(done), 4)
}
// the orchard is grey with none of its pages found, partly coloured with some, and in full colour once its book is complete
assert.equal(colourOf(orchard, MapId.FALL), 0)
assert(colourOf(harvested, MapId.FALL) > 0 && colourOf(harvested, MapId.FALL) < 1)
assert.equal(colourOf(orchardDone, MapId.FALL), 1)

// --- Dilúvio, the village below the dam ---
const village = enter(home, MapId.FLOOD)
const { puzzles: villagePuzzles, gateLines, waterLines } = CHAPTERS[MapId.FLOOD]
const gates = positionsOf(MapId.FLOOD, Tile.GATE)
const belowGate = (state, gate) => ({ ...state, player: { x: gate.x, y: gate.y + 1 }, facing: Key.UP })
// Turn a gate from the walk below the dam, and come back.
const turnGate = (state, gate) => ({ ...finishDialogue(update(belowGate(state, gate), Key.CONFIRM)), player: state.player })
const turnGates = (state, count) => gates.slice(0, count).reduce(turnGate, state)
const ford = positionsOf(MapId.FLOOD, Tile.FORD)[0]
const shore = positionsOf(MapId.FLOOD, Tile.SHORE).find(({ x, y }) => tileAt(MapId.FLOOD, x + 1, y) === Tile.GRASS)
// Whether a step left from beside a tile lands on it.
const stepsOnto = (state, { x, y }) => update({ ...state, player: { x: x + 1, y } }, Key.LEFT).player.x === x

// the dam has three gates; Z below one turns it, and the line says where the water stands, pointing to Gênesis 8 when it is wrong
assert.equal(gates.length, 3)
assert.deepEqual(village.gates, [])
assert.equal(interactable(belowGate(village, gates[0])), Tile.GATE)
const oneOpen = update(belowGate(village, gates[0]), Key.CONFIRM)
assert.deepEqual(oneOpen.dialogue.lines, [gateLines.opened, ...waterLines[Water.HIGH]])
assert(waterLines[Water.HIGH].some((line) => line.includes('Gênesis 8')))
assert(waterLines[Water.LOW].some((line) => line.includes('Gênesis 8')))
assert.deepEqual(update(belowGate(finishDialogue(oneOpen), gates[0]), Key.CONFIRM).dialogue.lines, [gateLines.closed, ...waterLines[Water.HIGH]])
assert.deepEqual(turnGate(turnGate(village, gates[0]), gates[0]).gates, [])
// too little let down, the reservoir covers its bed; most of it down, the bed and the ford are dry; every gate open, the river covers the ford
assert.deepEqual([0, 1, 2, 3].map((count) => waterOf(turnGates(village, count))), [Water.HIGH, Water.HIGH, Water.ABATED, Water.LOW])
assert.deepEqual([0, 1, 2, 3].map((count) => stepsOnto(turnGates(village, count), shore)), [false, false, true, true])
assert.deepEqual([0, 1, 2, 3].map((count) => stepsOnto(turnGates(village, count), ford)), [true, true, true, false])
assert.deepEqual(update(belowGate(turnGates(village, 1), gates[1]), Key.CONFIRM).dialogue.lines, [gateLines.opened, ...waterLines[Water.ABATED]])
const abated = turnGates(village, 2)

// the boathouse on the dried bank gives Gênesis 7 and a shard
const boathouse = settle(visitLandmark(abated, 'u'))
assert.deepEqual(boathouse.opened, ['U'])
assert.deepEqual(foundRefs(boathouse, MapId.FLOOD), ['Gênesis 7:13'])
// the dove comes back with nothing until the boathouse is open, then with an olive leaf, and only then the olive tree gives Gênesis 8
assert.deepEqual(visitLandmark(abated, 'w').dialogue.lines, villagePuzzles.w.missingLines(1))
assert.deepEqual(visitLandmark(boathouse, 'x').dialogue.lines, villagePuzzles.x.missingLines(1))
const doveBack = settle(visitLandmark(boathouse, 'w'))
assert.deepEqual(doveBack.opened, ['U', 'W'])
const olive = settle(visitLandmark(doveBack, 'x'))
assert.deepEqual(olive.opened, ['U', 'W', 'X'])
assert(foundRefs(olive, MapId.FLOOD).includes('Gênesis 8:11'))
// the bow stone opens only in the cloud every open gate throws up, and gives Gênesis 9
assert.deepEqual(visitLandmark(olive, 'z').dialogue.lines, villagePuzzles.z.clearLines)
const bow = settle(visitLandmark(turnGate(olive, gates[2]), 'z'))
assert(bow.opened.includes('Z'))
assert(foundRefs(bow, MapId.FLOOD).includes('Gênesis 9:13'))
// the keeper's house takes the three shards, then waits for the link between his note and Gênesis 7:13
assert.equal(visitLandmark(olive, 'j').dialogue.lines.at(-1), 'Ainda falta 1 fragmento.')
assert.deepEqual(visitLandmark(bow, 'j').dialogue.lines, villagePuzzles.j.unlinkedLines(1))
assert.equal(goInside(bow).map, MapId.FLOOD)
const noted = readStone(bow, 'G')
assert(isLinked(noted, LINKS.find(({ id }) => id === 'oito')))
const villageDone = takeGem(settle(visitLandmark(noted, 'j')))
assert.deepEqual(villageDone.gems, ['Dilúvio'])
assert.deepEqual(keepersOf(villageDone).map(({ known }) => known.at(-1)), [villagePuzzles.j.keeper.fate])
// the book holds Gênesis 6 to 9 and the keeper's note from 1 Pedro, in Bible order, and the gem fills its slot
assert.deepEqual(foundRefs(villageDone, MapId.FLOOD), ['Gênesis 7:13', 'Gênesis 8:11', 'Gênesis 9:13', '1 Pedro 3:19-20'])
assert.equal(foundRefs(villageDone, MapId.FLOOD).length, pagesOf(villageDone, MapId.FLOOD).length)
for (const { ref } of axisOf(home)) assert(BIBLE_BOOKS.some((book) => ref.startsWith(`${book} `)), `${ref} names a ranked book`)
// the gates stay as they were left across a reload, and a save from before the village starts it with every gate shut
assert.deepEqual(restore(JSON.parse(JSON.stringify(abated))).gates, abated.gates)
const { gates: _gates, ...beforeVillage } = summitDone
assert.deepEqual(readSave(JSON.stringify(beforeVillage)).gates, [])
assert.equal(waterOf(enter(readSave(JSON.stringify(beforeVillage)), MapId.FLOOD)), Water.HIGH)

// --- the notebook ---
// it opens inside a puzzle and closes back to it without losing progress
const reading = update(puzzle, Key.NOTEBOOK)
assert.equal(reading.mode, Mode.NOTEBOOK)
assert.equal(update(reading, Key.DOWN).notebook.cursor, 1)
const back = update(update(reading, Key.DOWN), Key.NOTEBOOK)
assert.equal(back.mode, Mode.PUZZLE)
assert.deepEqual(back.puzzle, puzzle.puzzle)

// the notebook is a shelf whose Bible holds one book per area; C always opens it on the shelf
assert.deepEqual(BOOKS, AREAS)
assert.equal(reading.notebook.book, null)
assert.equal(update(orchard, Key.NOTEBOOK).notebook.book, null)
const shelf = update(home, Key.NOTEBOOK)
assert.equal(shelf.notebook.book, null)
// first on the shelf, Z opens the Bible and Z the book under the cursor; X goes back a page at a time and then out, C closes from anywhere
const bible = update(shelf, Key.CONFIRM)
assert.equal(bible.notebook.bible, true)
assert.equal(bible.notebook.book, null)
assert.equal(press(bible, ...BOOKS.map(() => Key.DOWN)).notebook.cursor, 0)
const opened = update(bible, Key.CONFIRM)
assert.equal(opened.notebook.book, MapId.CREATION)
assert.equal(press(bible, Key.DOWN, Key.CONFIRM).notebook.book, MapId.FALL)
assert.equal(update(opened, Key.CANCEL).notebook.book, null)
assert.equal(update(opened, Key.CANCEL).notebook.bible, true)
assert.equal(press(bible, Key.DOWN, Key.CONFIRM, Key.CANCEL).notebook.cursor, 1)
assert.equal(update(bible, Key.CANCEL).notebook.bible, false)
assert.equal(update(bible, Key.CANCEL).notebook.cursor, 0)
assert.equal(press(opened, Key.CANCEL, Key.CANCEL, Key.CANCEL).mode, Mode.MAP)
assert.equal(update(opened, Key.NOTEBOOK).mode, Mode.MAP)
assert.equal(press(shelf, Key.DOWN, Key.DOWN, Key.DOWN, Key.DOWN).notebook.cursor, 0)
// under the Bible the shelf holds the board, which opens on the first card and goes back to the shelf with X
const boardOpen = press({ ...shelf, read: summitFirst.read, opened: summitFirst.opened }, Key.UP, Key.UP, Key.UP, Key.CONFIRM)
assert.equal(boardOpen.notebook.board, true)
assert.equal(boardOpen.notebook.card, 'Gênesis 1:3')
assert.equal(update(boardOpen, Key.CANCEL).notebook.board, false)
assert.equal(update(boardOpen, Key.CANCEL).notebook.cursor, BOARD_ROW)
assert.equal(press(update(shelf, Key.UP), Key.UP, Key.UP, Key.CONFIRM, Key.RIGHT, Key.CONFIRM).notebook.card, null)
// under the board, the keepers' page lists each keeper met, and X goes back to the shelf
const keepersOpen = press({ ...shelf, read: summitFirst.read, opened: summitFirst.opened }, Key.UP, Key.UP, Key.CONFIRM)
assert.equal(keepersOpen.notebook.keepers, true)
assert.equal(update(keepersOpen, Key.DOWN).notebook.cursor, 1)
assert.equal(update(keepersOpen, Key.CANCEL).notebook.keepers, false)
assert.equal(update(keepersOpen, Key.CANCEL).notebook.cursor, KEEPERS_ROW)
// last on the shelf, the concordance: a typed word finds every found page that holds it, from any book, whatever its accents and case
const searchOpen = press({ ...shelf, read: ['V', '7', '3', '1'], opened: ['C'] }, Key.UP, Key.CONFIRM)
const searchFor = (state, word) => concordanceOf(typeText(state, word)).map(({ ref }) => ref)
assert(isTyping(searchOpen))
assert.deepEqual(concordanceOf(searchOpen), [])
assert.deepEqual(searchFor(searchOpen, 'Árvore'), ['Gênesis 2:9', 'Gênesis 2:16-17', 'Gênesis 3:6'])
assert.deepEqual(searchFor(press({ ...shelf, opened: ['C'] }, Key.UP, Key.CONFIRM), 'arvore'), ['Gênesis 2:16-17', 'Gênesis 3:6'])
assert.deepEqual(searchFor(searchOpen, 'DEUS'), ['Gênesis 1:3', 'Gênesis 1:9', 'Gênesis 2:2', 'Gênesis 2:9', 'Gênesis 2:16-17', 'Gênesis 3:3'])
// a word must be whole, and one in nothing found finds nothing
assert.deepEqual(searchFor(searchOpen, 'arv'), [])
assert.deepEqual(searchFor(searchOpen, 'cordeiro'), [])
// Backspace erases, Up and Down pick a match, a new letter starts the list again, and X goes back to the shelf
const searched = typeText(searchOpen, 'arvorex')
assert.equal(update(searched, Key.ERASE).notebook.search, 'arvore')
assert.equal(press(searched, Key.ERASE, Key.DOWN, Key.DOWN).notebook.cursor, 2)
assert.equal(typeText(press(searched, Key.ERASE, Key.DOWN), ' ').notebook.cursor, 0)
assert.equal(update(searched, Key.CANCEL).notebook.cursor, SEARCH_ROW)
assert(!isTyping(update(searched, Key.CANCEL)))
// a book holds the pages found in its area, in Bible order whatever the order they were read in
assert.deepEqual(foundRefs({ ...home, read: ['7', '3', '1'] }, MapId.CREATION), ['Gênesis 1:3', 'Gênesis 1:9', 'Gênesis 2:2'])
assert.deepEqual(foundRefs({ ...home, read: ['S', 'V'] }, MapId.FALL), ['Gênesis 2:9', 'Gênesis 3:14-15'])
assert.deepEqual(foundRefs(home, MapId.CREATION), [])
// the pages a lock hands over sit among the stones in Bible order
assert.deepEqual(foundRefs({ ...home, read: ['7', '1'], opened: ['B'] }, MapId.CREATION), ['Gênesis 1:3', 'Gênesis 2:2', 'Gênesis 2:7', 'Gênesis 2:23'])
assert.deepEqual(foundRefs({ ...home, read: ['S'], opened: ['C'] }, MapId.FALL), ['Gênesis 2:16-17', 'Gênesis 3:3', 'Gênesis 3:4', 'Gênesis 3:6', 'Gênesis 3:7', 'Gênesis 3:14-15'])
// a book knows every page it can hold, found or not: its stones and the pages of its region locks
for (const area of AREAS) {
  assert.equal(pagesOf(home, area).length, Object.keys(CHAPTERS[area].readings).length + lockRefs(area).length)
  for (const ref of lockRefs(area)) assert(VERSES[ref], `${ref} in the verse file`)
}
// the elder's notes: a page's links name the page at their other end, which counts once it is found in any book
assert.deepEqual(linksOf({ ...home, read: ['H'] }, 'Gênesis 3:19').map(({ ref, found }) => [ref, found]), [['Gênesis 2:7', false]])
assert.deepEqual(linksOf(home, 'Gênesis 1:3'), [])
assert.deepEqual(linksOf({ ...home, opened: ['C'] }, 'Gênesis 3:3').map(({ ref, found }) => [ref, found]), [['Gênesis 2:16-17', true]])
// a link joins pages of two books: the dust of the orchard's stone and the dust of the summit's account
assert.deepEqual(linksOf(home, 'Gênesis 3:19').map(({ ref }) => ref), ['Gênesis 2:7'])
// every end of a link is a page some book holds
const holdable = BOOKS.flatMap((book) => pagesOf(home, book)).map(({ ref }) => ref)
for (const { refs } of LINKS) for (const ref of refs) assert(holdable.includes(ref), `${ref} is a page`)
// every page a region lock hides has a summary, as the stones have titles
for (const area of AREAS) for (const ref of lockRefs(area)) assert(PAGE_TITLES[ref], `${ref} has a summary`)
// the board lines up every page of every book in Bible order, found or not
assert.deepEqual(axisOf(home).map(({ ref }) => ref), BOOKS.flatMap((book) => pagesOf(home, book).map(({ ref }) => ref)))
// Left and Right step through the found pages only, around the ends; Z turns between the verse and the notes
const fewFound = { ...home, read: ['1', 'V'] }
assert.equal(update(openAt(fewFound, 'Gênesis 1:3'), Key.RIGHT).notebook.card, 'Gênesis 2:9')
assert.equal(update(openAt(fewFound, 'Gênesis 1:3'), Key.LEFT).notebook.card, 'Gênesis 2:9')
assert.equal(update(openAt(fewFound, 'Gênesis 1:3'), Key.UP).notebook.card, 'Gênesis 1:3')
assert.equal(update(openAt(fewFound, 'Gênesis 1:3'), Key.CONFIRM).notebook.notes, true)
assert.equal(press(openAt(fewFound, 'Gênesis 1:3'), Key.CONFIRM, Key.CONFIRM).notebook.notes, false)
assert.equal(update({ ...opened, read: ['7', '1'] }, Key.DOWN).notebook.cursor, 1)
assert.equal(update(opened, Key.DOWN).notebook.cursor, 0)
// there is a gem slot for every area the valley leads to, built or not
assert.equal(GEM_SLOTS.length, Object.keys(trails).length)
assert.deepEqual(GEM_SLOTS.filter(Boolean), AREAS)

// --- houses ---
// walking up into the door of any house goes into the one room every house shares; its way out leads back below the door
const inside = update(home, Key.UP)
assert.equal(inside.map, MapId.HOUSE)
assert.deepEqual(inside.player, houseEntry())
const backOut = leaveHouse(inside)
assert.equal(backOut.map, MapId.VALLEY)
assert.deepEqual(backOut.player, home.player)
assert.equal(backOut.outside, null)
// a house with no keeper has nothing on its table
assert.equal(interactable(atTable(inside)), undefined)
// every door has open ground below it, so the player can reach it and come back out
for (const map of [MapId.VALLEY, ...AREAS]) {
  for (const door of doorsOf(map)) assert([Tile.PATH, Tile.GRASS, Tile.CRACKED, Tile.SPAWN].includes(tileAt(map, door.x, door.y + 1)), `door ${door.x},${door.y} on ${map}`)
}

// --- reloads ---
// a stored game from before a change gets the fields it lacks, and a player the map now blocks goes back to the start
const { eaten: _, ...stored } = reader
assert.deepEqual(restore(stored).eaten, [])
assert.deepEqual(restore({ ...reader, player: positionsOf(MapId.FALL, 'c')[0] }).player, findTile(MapId.FALL, Tile.SPAWN))
assert.deepEqual(restore(JSON.parse(JSON.stringify(reader))), reader)
// a game saved in the garden, which is now two areas, is back at the elder's house with what it found
const inGarden = restore({ ...reader, map: 'eden', mode: Mode.DIALOGUE, dialogue: { lines: ['...'], then: { mode: Mode.MAP } } })
assert.equal(inGarden.map, MapId.VALLEY)
assert.equal(inGarden.mode, Mode.MAP)
assert.deepEqual(inGarden.player, findTile(MapId.VALLEY, Tile.SPAWN))
assert.deepEqual(inGarden.read, reader.read)
// a puzzle in progress is not resumed, because its shape may have changed: the player is back on the map beside it
const resumed = restore(JSON.parse(JSON.stringify(atTree)))
assert.equal(resumed.mode, Mode.MAP)
assert.equal(resumed.puzzle, null)
assert.deepEqual(resumed.player, atTree.player)
assert.equal(restore(JSON.parse(JSON.stringify(asked))).mode, Mode.MAP)
assert.deepEqual(restore(null), initialState())
// a save file that is missing, empty or broken is no save, so the game offers only Novo jogo
for (const text of [null, '', '{"map":', '3', 'null']) assert.equal(readSave(text), null, `${text} is no save`)
// a save written by an older build, before the keepers, the landmarks and the bridge were kept, still continues
const { visited: _v, expelled: _e, outside: _o, facing: _f, gems: _g, ...older } = reader
assert.deepEqual(readSave(JSON.stringify(older)), { ...reader, visited: [], facing: Key.DOWN })
// without a save the start menu has Novo jogo only, and it starts the prologue
const fresh = startMenu(null)
assert.deepEqual(fresh.options, [StartOption.NEW])
assert.deepEqual(chooseStart(fresh, Key.CONFIRM).chosen, initialState())
// with a save, Continuar comes first and resumes it; Novo jogo asks first, and cancelling keeps the save
const withSave = startMenu(readSave(JSON.stringify(reader)))
assert.deepEqual(withSave.options, [StartOption.CONTINUE, StartOption.NEW])
assert.deepEqual(chooseStart(withSave, Key.CONFIRM).chosen, reader)
const askedNew = chooseStart(chooseStart(withSave, Key.DOWN), Key.CONFIRM)
assert.equal(askedNew.confirming, true)
assert.equal(askedNew.chosen, undefined)
assert.deepEqual(chooseStart(askedNew, Key.CONFIRM).chosen, initialState())
assert.deepEqual(chooseStart(askedNew, Key.CANCEL), { ...askedNew, confirming: false })
assert.equal(chooseStart(chooseStart(withSave, Key.UP), Key.UP).cursor, 0)
// an open notebook is not resumed after a reload
assert.equal(restore(JSON.parse(JSON.stringify(opened))).mode, Mode.MAP)
// a reload keeps the game: the state survives being stored as text
for (const saved of [newGame, early, puzzle, reading, unchecked, boardOpen]) assert.deepEqual(JSON.parse(JSON.stringify(saved)), saved)
console.log('ok')
