// The abandoned orchard, where the keeper of Gênesis 3 hid it. One character per tile, see Tile in game.js.
// The green orchard (west) is ringed off from the dry land (east) by a river. The player starts in the orchard (@). Its bridge (+)
// rises once the big tree's puzzle is solved. On the far bank (&) the two angels (V) explain why the garden is closed, and from then
// on they never let the player back over the bridge. The dry land leaves to the valley by > at the bottom, always open, and from
// then on the player comes back from the valley through it.
// Lowercase letter = landmark with a puzzle. The four by four block of c is the tree of the knowledge of good and evil, beside the
// tree of life (*, 2x2). d is the stone that opens the keeper's house (^, 2x2). P, Q = the keeper's things beside the house (clues
// in bible.js). S, M, H = stones read into the notebook, and V reads the same way (readings in bible.js). F = a fruit tree.
export const ROWS = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTT~~~YYYYYYYYYYYYYYYYYYY',
  'TggTggggTggggggggggTggggTgg~~~::::%:::Y::::%::::Y',
  'TggggFgggggTggggggggggFgggg~~~::::::S::::%:::::YY',
  'TgTggggTgggggggTFggggggggTg~~~:Y:%:::::Y:::::%::Y',
  'TgggggggFgRgggggggggggggggg~~~::::::::::%::::Y::Y',
  'TggggggggggT......Tg**ggggg~~~%::Y::%::::^^:::::Y',
  'Tggggggggggg.cccc.gg**ggTgg~~~:::::::Y::P^^Q::::Y',
  'TgTggggggggg.cccc.ggggggggg~~~V:%::Y:::%::::M:::Y',
  '>@...........cccc..........+++&.................Y',
  'TggggggggggT.cccc.Tgggggggg~~~V:.%:::Y::::::::::Y',
  'TggTgggggggg......gggggTggg~~~:Y.:::::::d::::Y::Y',
  'TggggggTgggggggggFgggFggggg~~~::.%:H::%::Y::::%:Y',
  'TgggTggggFggg~~~gggggggggFg~~~::.:::::::::%:::Y:Y',
  'TggFgggggTgg~~~~~gggggTgggg~~~:Y.:%:::Y:::::%:::Y',
  'TTggggggggggg~~~ggggggggggg~~~::.:::%:::Y:::::Y:Y',
  'TggggggTggggggFgggTgggggggg~~~::.::::Y:::::%:Y::Y',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTT~~~YY>YYYYYYYYYYYYYYYY',
]
