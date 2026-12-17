// The fishing village below the dam, where the keeper of Gênesis 6 to 9 hid them. One character per tile, see Tile in game.js.
// The dam (#) holds the reservoir (~) to the north, and its three gates (|) let it down. The reservoir's bed (,) is under water
// until most gates are open, and with every gate open the river below covers its ford (;). The path to the north bank goes over
// the ford and up the east side, so it is dry only when most of the water is down.
// Lowercase letter = landmark with a puzzle: u = the boathouse on the north bank, w = the dovecote, x = the olive tree, z = the
// stone carved with a bow, j = the door of the keeper's house (^, 2x2), which is its lock. E, I = the keeper's things beside the
// house (clues in bible.js). G = the keeper's note, read into the notebook (readings in bible.js).
export const ROWS = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTgxgggggggggugggggTT,,g.gggggT',
  'TTT,,,,,,,,,,,,,,,,,,,,,g.gTgggT',
  'TTT,~~~~~~~~~~~~~~~~~~~,g.ggggRT',
  'TTT,~~~~~~~~~~~~~~~~~~~,g.TggggT',
  'TTT####|###|###|########g.ggTggT',
  'Tgg...................~~g.gTgggT',
  'TgggTggggggzgggg.Tgggg~~g.ggRggT',
  'TgTgggggRggggggg.gggTg~~g.gTgggT',
  'Tggggggggggggggg.ggggg~~g.gggggT',
  '>@....................;;..gggggT',
  'TggTgggggggggggggggRgg~~ggggTggT',
  'Tggg^^ggGgggggggwggggg~~gggggggT',
  'TggEj^IggggTgggggggggg~~ggTggggT',
  'Tggggggggggggggggggggg~~gggggggT',
  'TTTTTTTTTTTTTTTTTTTTTT~~TTTTTTTT',
]
