// The abandoned orchard, where the keeper of Gênesis 3 hid it. One character per tile, see Tile in game.js.
// Lowercase letter = landmark with a puzzle; E = the way out east, guarded by the cherub (e) beside the keeper's house (^, 2x2),
// whose door stays shut until the cherub lets the player pass.
// O, S, M, H = stones read into the notebook (readings in bible.js). V = the tree of life, read the same way.
// P, Q = the keeper's things beside the house (clues in bible.js).
// F = a fruit tree the player can eat from. The four by four block of c is the tree of the knowledge of good and evil.
export const ROWS = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TggTggggTggggggggggTgggggg::%gggY::gg%gYggggTgggT',
  'TggggggggggTggggggggggTgg::::gSg:::%gg::gggggggTT',
  'TgTggggTgggggggTgggggFgggY:%::g::Y:::g:%ggggggggT',
  'TgggggggFgRggggggggggggggg::::::::%:::::YggTggggT',
  'TggOgggggggT......Tggggg%g:Y::%::::Mg:%:gggg^^ggT',
  'Tggggggggggg.cccc.Vgggggg::::::Y:::::::::ggP^^QgT',
  'TgTggggggggg.cccc.Vggggggg%::Y:::%:::Y::gdgggegTT',
  '>@...........cccc..............................E>',
  'TggggggggggT.cccc.Tgggggg::%:::Y::::%:::gggggggTT',
  'TggTgggggggg......gggggggY::::::::::::Y:ggggTgggT',
  'TggggggTggggggggggggggRgg::%:H::%::Y::::%gggggggT',
  'TgggTggggFggg~~~ggggFggggg:::::::::%:::::ggggTggT',
  'TggggggggTgg~~~~~ggggTgggY::%:::Y:::::%::gggggggT',
  'TTggggggggggg~~~ggggggggg:::::%:::Y::::::ggTggggT',
  'TggggggTggggggFgggTggggTgg%:gggY:::gg%:Y:TggggTgT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
]
