// The abandoned orchard, where the keeper of Gênesis 3 hid it. One character per tile, see Tile in game.js.
// The green orchard (west) is ringed off from the dry land (east) by a river. The player starts in the orchard (@). Its bridge (+)
// rises once the big tree's puzzle is solved and sinks once the player steps on the far bank (&), so the orchard is never reached
// again. Back from the valley after that, the player arrives on &. The dry land leaves to the valley by > at the bottom, always open.
// Lowercase letter = landmark with a puzzle; E = the way out east, guarded by the cherub (e) beside the keeper's house (^, 2x2),
// whose door stays shut until the cherub lets the player pass. P, Q = the keeper's things beside the house (clues in bible.js).
// S, M, H = stones read into the notebook (readings in bible.js). The two V are the angels who guard the tree of life (*, 2x2) from
// the far bank, read the same way. F = a fruit tree the player can eat from. The four by four block of c is the tree of the
// knowledge of good and evil.
export const ROWS = [
  'TTTTTTTTTTTTTTTTTTTTT~~~YYYYYYYYYYYYYYYYYYYYYYYYY',
  'TggTggggTggggggggggTg~~~::::%:::Y::::%:Y::::Y:::Y',
  'TggggFgggggTggggggggg~~~::::::S::::%:::::::::::YY',
  'TgTggggTgggggggTFgggg~~~:Y:%:::::Y:::::%::::::::Y',
  'TgggggggFgRgggggggggg~~~::::::::::%:::::Y::Y::::Y',
  'TggggggggggT......T**~~~%::Y::%::::M::%:::::^^::Y',
  'Tggggggggggg.cccc.g**~~~:::::::Y:::::::::::P^^Q:Y',
  'TgTggggggggg.cccc.ggg~~~V:%::Y:::%:::Y:::d:::e:YY',
  '>@...........cccc....+++&......................E>',
  'TggggggggggT.cccc.Tgg~~~V:.%:::Y::::%::::::::::YY',
  'TggTgggggggg......ggg~~~:Y.:::::::::::Y:::::Y:::Y',
  'TggggggTgggggggggFggg~~~::.%:H::%::Y::::%:::::::Y',
  'TgggTggggFggg~~~ggggF~~~::.::::::::%:::::::::Y::Y',
  'TggFgggggTgg~~~~~gggg~~~:Y.:%:::Y:::::%:::::::::Y',
  'TTggggggggggg~~~ggggg~~~::.:::%:::Y::::::::Y::::Y',
  'TggggggTggggggFgggTgg~~~::.::::Y:::::%:Y:Y::::Y:Y',
  'TTTTTTTTTTTTTTTTTTTTT~~~YY>YYYYYYYYYYYYYYYYYYYYYY',
]
