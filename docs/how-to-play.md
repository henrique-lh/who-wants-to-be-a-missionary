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
- Walk into a signpost to take its trail. The two trails on the east side lead to the summit (Criação) and to the abandoned orchard (Queda). The other areas are not built yet: their signposts say where they lead and you stay in the valley.
- When you leave an area, you come back to the valley next to the trail you took. The notebook (C) works in the valley too.
- The two areas can be done in any order.
- Walk up into the door of any house to go inside. Every house has the same room. Walk out through its doorway to come back out in front of the door.

## Every area

- You enter at the west end. Walk back out west to return to the valley at any time.
- Grey stones hold verses. Stand next to one and press Z to read it. What you read goes into the notebook.
- A landmark gives a puzzle. Some puzzles only start after you read the stones they need. Each one gives what its keeper hid there: the pages of a portion of Genesis and a shard of the area's gem.
- Beside the keeper's house stand a few of the keeper's things. Stand next to one and press Z to examine it: it tells who the keeper was and what they feared, and goes into the notebook's Guardiões page.
- The keeper's house has the main lock, and its door stays shut until the lock opens. Opening it tells what happened to the keeper after the elder left. The lock opens once you bring it the area's two shards; before that it says how many shards are still missing. Inside, the area's gem waits on the table: stand next to it and press Z (the box shows **Z: pegar**).
- Standing next to a stone or landmark shows a small box at the bottom right with the button to press. Puzzles show their buttons the same way.

## The summit (Criação)

- It is night on the summit. Examine the pedestals first: the day stones stay silent until you do.
- Seven day stones each give a hint about one day and ask what God made on it. No passage is named: the inscription on the pedestals ("No princípio...") points to where to look in your own Bible. The right word lights the stone, gives you that day's gem (shown at the top left) and puts the verse in the notebook.
- Bring all seven gems to the pedestals and press Z: they fly into the ring of sockets, and you get the pages of Gênesis 1.
- The large stone asks for the account of Gênesis 2 in order, and gives the pages of Gênesis 2.
- A padlock glows on the keeper's house door. It takes the two shards, comes off, and the door opens.

## The orchard (Queda)

- The path goes around the tree of the knowledge of good and evil. Fruit trees stand around the orchard: stand next to one and press Z to eat (the box shows **Z: comer**). The tall tree beside the big one is the tree of life, read like a stone from its east side.
- Read God's command near the entrance. The big tree asks one question, and the command in your notebook tells you what to do.
- Among the thorns, the cracked stone asks what was said to each one in Gênesis 3:14-19, once you read the three stones around it.
- At the east end, an angel stands beside the keeper's house and a flaming sword closes the way out. The angel takes the two shards, then asks for the orchard's three links, firm in the notebook: Gênesis 2:16-17 with 3:3, Gênesis 2:16-17 with 3:4, and Gênesis 2:7 with 3:19. Gênesis 2:7 is a page of the summit, so the house and the way east stay shut until you have climbed there. With the shards and the links, the angel opens the house and the way east. The way east takes you back to the valley.

## Puzzles

1. Stand next to a landmark and press Z. Read the dialogue (Z) until the puzzle appears.
2. Order puzzles: move the `>` cursor with Up and Down and press Z on the item that comes next. The picked items show above the list as "Montado". Nothing is checked until the last item is placed. A wrong order puts every item back and says "Ainda não está certo.", without telling which ones were right.
3. The sentences puzzle: press Z on a sentence to change who it was said to (serpente, mulher, homem). When every sentence has a name, move to "Conferir" and press Z. It only says whether everything is right.
4. Blanks: type a word (accents and case do not matter) and press Enter. Letters go into the answer, so use Tab for the notebook and Esc to leave.
5. A wrong word shows "Não é isso.". There is no game over, try again.
6. The big tree asks "Comer do fruto?" once. "Sim" loses the fruit you ate and puts you back at the orchard's entrance.
7. Each puzzle names the portion of Genesis its keeper hid there (for example "Gênesis 2"). The pages are the verses quoted when the puzzle opens, and they go into the area's book. Press X to leave a puzzle without solving it.

The notebook (C) has four pages.

- **The shelf.** A row of gem slots, one for every area the valley leads to. A slot stays empty until its area gives a gem, so the row shows how much is left to explore. Below it is one book per area you can read stones in, with a small page for each page it can hold: filled once found, hollow until then. Under the books are the board and the keepers. Z opens the one under the cursor.
- **A book.** The pages you found in that area, from stones you read and from region puzzles you solved, in Bible order whatever order you found them in, with the verse of the page under the cursor on a sheet of paper. Its top shows the area's gem in two halves, one per shard, that join and shine once the keeper's lock gives the gem, and the day gems you still carry. X goes back to the shelf.
- **The board (Quadro de ligações).** Every page you found is a card, in a block coloured by its area, at its place in Bible order. Arrows move to the nearest card that way. Under the board, the elder's notes on the card under the cursor are clues, "O ancião anotou: <nota>", and do not name the other page. A page a note points to that you have not found yet shows as "?". X goes back to the shelf.
- **The keepers (Guardiões).** Each keeper you met, by a thing of theirs you examined or by their lock. Up and Down pick a keeper, and a sheet shows what you know of them: what their things told you and, once their lock opens, what happened to them. X goes back to the shelf.
- **Proposing links.** On the board, Z on a card picks it (it fills with its area's colour), and Z on a second card, from the same area or another, proposes the link, drawn as a dashed string. Z on the picked card lets it go. The top of the board says how many proposals wait. The third proposal checks all three at once: the game says how many are right ("2 de 3"), not which. Only three right links become firm, drawn as solid strings, and their notes then read "Ligada a <referência>: <nota>". Any other batch is cleared and you propose again.

Inside an area, C opens that area's book directly. In the valley it opens the shelf. C closes the notebook from either page.
