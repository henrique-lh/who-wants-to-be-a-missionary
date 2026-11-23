# How to play

## Start

Run `python3 serve.py` in the project folder and open `localhost:8000`.

Reloading the page picks up any change to the game and keeps your place. A new tab starts a new game.

## Controls

| Action | Keys |
|---|---|
| Move | Arrow keys or W A S D |
| Confirm (advance dialogue, read, pick an answer) | **Z** or Enter |
| Cancel (leave a puzzle, go back in the notebook) | X or Esc |
| Notebook (open and close, also inside a puzzle) | **C**, or Tab while typing |
| Erase a typed letter | Backspace |

The game opens on a prologue. Arrow keys do nothing there. A small box above the dialogue shows **Z: continuar**. Press Z or Enter to read through it, then you can walk.

## The valley

- The character in the white robe is you. The game starts at the door of the elder's empty house, in the middle of the valley.
- Paths lead past the neighbours' houses to signposts at the edge of the valley. Each signpost is a trail to one area of the region.
- Walk into a signpost to take its trail. The trail on the east side leads to the Garden of Eden. The other areas are not built yet: their signposts say where they lead and you stay in the valley.
- When you leave an area, you come back to the valley next to the trail you took. The notebook (C) works in the valley too.

## The garden

- You enter the Garden of Eden at its west end. Walk back out west to return to the valley at any time.
- A river runs along the top and splits into four branches that cut the garden into four regions. The path crosses each branch where a wooden bridge is built, plank by plank, once the region's puzzle is solved.
- Grey stones hold verses. Stand next to one and press Z to read it. What you read goes into the notebook.
- In the first region, examine the pedestals first: the day stones stay silent until you do. Seven day stones each give a hint about one day and ask what God made on it. No passage is named: the inscription on the pedestals ("No principio...") points to where to look in your own Bible. The right word lights the stone, gives you that day's gem (shown at the top left) and puts the verse in the notebook. Bring all seven gems to the pedestals and press Z: they fly into the ring of sockets, then the bridge is built.
- A landmark in each of the other regions gives its puzzle: the large stone, the big tree with the serpent, the cracked stone. Some puzzles only start after you read the stones they need.
- In the third region the path goes around the tree of the knowledge of good and evil. Trees with fruit stand around it: stand next to one and press Z to eat (the box shows **Z: comer**). The tall tree beside the big one is the tree of life, read like a stone. The big tree asks one question, and God's command in your notebook tells you what to do in this region.
- Standing next to a stone or landmark shows a small box at the bottom right with the button to press. Puzzles show their buttons the same way.
- At the east end, angels and a flaming sword guard the way. They let you through once the four gem shards are fitted together in story order. The way east takes you back to the valley.

## Puzzles

1. Stand next to a landmark and press Z. Read the dialogue (Z) until the puzzle appears.
2. Order puzzles: move the `>` cursor with Up and Down and press Z on the item that comes next. The picked items show above the list as "Montado". Nothing is checked until the last item is placed. A wrong order puts every item back and says "Ainda não está certo.", without telling which ones were right.
3. The sentences puzzle: press Z on a sentence to change who it was said to (serpente, mulher, homem). When every sentence has a name, move to "Conferir" and press Z. It only says whether everything is right.
4. Blanks: type a word (accents and case do not matter) and press Enter. Letters go into the answer, so use Tab for the notebook and Esc to leave.
5. A wrong word shows "Não é isso.". There is no game over, try again.
6. The big tree asks "Comer do fruto?" once. "Sim" loses the fruit you ate in the region and puts you back at the bridge.
7. Each region puzzle opens the next crossing and gives what its keeper hid there: the pages of one portion of Genesis, named in the dialogue (for example "Gênesis 2"), and a shard of the Genesis gem. The pages are the verses quoted when the puzzle opens, and they go into the area's book. Press X to leave a puzzle without solving it.

The notebook (C) has two pages.

- **The shelf.** A row of gem slots, one for every area the valley leads to. A slot stays empty until its area gives a gem, so the row shows how much is left to explore. Below it is one book per area you can read stones in, with a small page for each page it can hold: filled once found, hollow until then. Z opens the book under the cursor.
- **A book.** The pages you found in that area, from stones you read and from region puzzles you solved, in Bible order whatever order you found them in, with the verse of the page under the cursor on a sheet of paper. Its top shows the area's gem in four pieces, one per shard, and the day gems you still carry. X goes back to the shelf.

Inside an area, C opens that area's book directly. In the valley it opens the shelf. C closes the notebook from either page.
