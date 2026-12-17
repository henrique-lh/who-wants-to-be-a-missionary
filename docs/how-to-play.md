# How to play

## Start

### The desktop game (beta)

Download the file for your system and run it in place. There is nothing to install. The game is not signed, so each system warns you once:

- **Windows 10 or 11:** double-click `missionario.exe`. When SmartScreen says Windows protected your PC, click **More info**, then **Run anyway**.
- **macOS (Intel or Apple Silicon):** unzip `Missionario-macos.zip` and open `Missionario.app`. macOS refuses it the first time. Open System Settings, Privacy & Security, scroll down, click **Open Anyway** next to Missionario, and confirm.
- **Linux (Ubuntu 22.04 or later):** mark the AppImage executable (`chmod +x Missionario_*.AppImage`, or Properties, Permissions, "Allow executing file as program") and run it. If it does not open and the error mentions FUSE, install it with `sudo apt install libfuse2` on Ubuntu 22.04, or `sudo apt install libfuse2t64` on 24.04 and later.

The game opens on a start screen. **Continuar** takes you back to where you were; it only shows when there is a save. **Novo jogo** starts the prologue. When a save exists it asks first, because the new game replaces the save: Z starts over, X goes back. The build number, for example `beta 0.1`, is at the bottom left. Put it in every bug report.

The game saves by itself whenever you read, examine, open, take or eat something and whenever you change maps, so closing the window, a crash or a reboot keeps your place. A puzzle, the notebook or a dialogue that was open comes back closed, with nothing you solved lost. There is one save, `save.json`, in a folder the system hides:

| System | Save file |
|---|---|
| Windows | `%APPDATA%\com.missionario.jogo\save.json` (paste the folder into the Explorer address bar) |
| macOS | `~/Library/Application Support/com.missionario.jogo/save.json` (Finder, Go, Go to Folder) |
| Linux | `~/.local/share/com.missionario.jogo/save.json` (in the file manager, Ctrl+H shows hidden folders) |

A `save.json.partial` beside it is a save caught mid-write and is ignored. Attach `save.json` to a bug report, so the author can load the exact situation. Delete it to start with no save. F11 toggles fullscreen; on a Mac, use the window's green button.

### The browser (development)

Run `python3 serve.py` in the project folder and open `localhost:8000`. Reloading the page picks up any change to the game, and Continuar on the start screen keeps your place. The browser keeps the save in the tab, so a new tab has no save.

### Building the desktop game

**From GitHub Actions (all three systems).** The Desktop build workflow builds the Windows, macOS and Linux files. It runs whenever `src-tauri/` changes, and by hand with **Run workflow** in the Actions tab once the workflow is on `main`. Open the run and scroll to **Artifacts** at the bottom, or download them all with `gh run download <run id> -D builds`. Downloading needs a GitHub login with access to the repository, so outside testers get the files from the author.

GitHub zips each artifact:

- `missionario-Windows` holds `missionario.exe`.
- `missionario-macOS` holds `Missionario-macos.zip`. Unzip that too to get `Missionario.app`; it is zipped twice because GitHub's own zip would break the app.
- `missionario-Linux` holds the AppImage. GitHub's zip drops its executable bit, so `chmod +x` it before running.

Artifacts expire after the repository's retention period (90 days by default). Run the workflow again for a fresh build.

**On your own machine (Linux only).** Each system builds only its own file, so Windows and macOS come from GitHub Actions. Install the build packages once, on Ubuntu 22.04 or later (Rust comes from rustup):

```bash
sudo apt install libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev \
  libxdo-dev libssl-dev libdbus-1-dev pkg-config patchelf build-essential
```

Then build from the project root. The build copies the game files from the folder it runs in, so it fails from anywhere else:

```bash
npx @tauri-apps/cli@2 build --no-bundle      # program only: src-tauri/target/release/missionario
npx @tauri-apps/cli@2 build --bundles appimage   # what testers get: src-tauri/target/release/bundle/appimage/
```

The first build compiles Tauri and takes a few minutes; later ones are quick. The game files are built into the program, so run `./src-tauri/target/release/missionario` directly. A local build uses the same `save.json` as any other copy on the machine. There is no live reload: after changing the game, build again, or play it in the browser.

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
- Walk into a signpost to take its trail. The three trails on the east side lead to the fishing village below the dam (Dilúvio), the abandoned orchard (Queda) and the summit (Criação), from north to south. The other areas are not built yet: their signposts say where they lead and you stay in the valley.
- When you leave an area, you come back to the valley next to the trail you took. The notebook (C) works in the valley too.
- The areas can be done in any order.
- Walk up into the door of any house to go inside. Every house has the same room. Walk out through its doorway to come back out in front of the door.

## Every area

- You enter at the west end. Walk back out west to return to the valley at any time.
- Grey stones hold verses. Stand next to one and press Z to read it. What you read goes into the notebook.
- A landmark gives a puzzle. Some puzzles only start after you read the stones they need. Each one gives what its keeper hid there: the pages of a portion of Genesis and a shard of the area's gem.
- Beside the keeper's house stand a few of the keeper's things. Stand next to one and press Z to examine it: it tells who the keeper was and what they feared, and goes into the notebook's Guardiões page.
- The keeper's house stays shut until the area's main lock opens. Opening it tells what happened to the keeper after the elder left. At the summit and in the village the lock is on the house and takes the area's shards; in the orchard it is the cracked stone. Inside, the area's gem waits on the table: stand next to it and press Z (the box shows **Z: pegar**).
- Standing next to a stone or landmark shows a small box at the bottom right with the button to press. Puzzles show their buttons the same way. When two things are next to you, Z acts on the one you face.
- A big stone whose puzzle you solved shows lit lines carved on it.

## The summit (Criação)

- It is night on the summit. Examine the pedestals first: the day stones stay silent until you do.
- Seven day stones each give a hint about one day and ask what God made on it. No passage is named: the inscription on the pedestals ("No princípio...") points to where to look in your own Bible. The right word lights the stone, gives you that day's gem (shown at the top left) and puts the verse in the notebook.
- Bring all seven gems to the pedestals and press Z: they fly into the ring of sockets, and you get the pages of Gênesis 1.
- The large stone asks for the account of Gênesis 2 in order, and gives the pages of Gênesis 2.
- The keeper's house door is boarded up. Press Z at it: it takes the two shards and the door opens.

## The orchard (Queda)

- You arrive in an orchard. A river runs between it and the dry land to the east, where the rest of the area is.
- The whole area is drawn in grey. Each page of its book you find brings some colour back, and it is in full colour once the book is complete, the moment its name lights up on the board.
- The path goes around the tree of the knowledge of good and evil, and it asks one question. Examine it first: only then can you eat from the fruit trees around the orchard (stand next to one and press Z, the box shows **Z: comer**). Solving the tree gives God's command (Gênesis 2:16-17) with its pages.
- The tree of life stands beside the tree of the knowledge of good and evil.
- Once the tree is solved, a bridge crosses the river. As soon as you step on the far bank, two angels explain that sin closed the garden (Gênesis 3:24). Mist covers the orchard, a flaming sword guards its end of the bridge, and the angels never let you back over it.
- Press Z beside the angels to read the tree of life's page (Gênesis 2:9). It is optional.
- A path south from the far bank leads back to the valley at any time. Once you have crossed, coming back to the area brings you in through that path.
- Among the thorns, the cracked stone asks what was said to each one in Gênesis 3:14-19, once you read the three stones around it.
- The cracked stone is the orchard's last lock. After the three stones it also asks for the orchard's three links, complete on the board: Gênesis 2:16-17 with 3:3, Gênesis 2:16-17 with 3:4, and Gênesis 2:7 with 3:19. Gênesis 2:7 is a page of the summit, so the stone waits until you have climbed there. Solving it opens the keeper's house, where the gem waits.

## The village below the dam (Dilúvio)

- The village sits below a dam. North of it, the reservoir covers its own bank, and the river that leaves the dam runs down the east side of the village. The path north crosses the river at a ford, then goes up the east side to the bank.
- The dam has three gates. Stand below one and press Z (the box shows **Z: girar**) to open or close it; the line says where the water stands. With fewer than two open the reservoir still covers its bank. With all three open the river rises over the ford. With two open both are dry. A wrong level ends on the keeper's carving, "Gênesis 8.", and Gênesis 8:11 tells how much of the water went down.
- The gates stay as you leave them, also after a reload.
- On the dried bank, the boathouse gives the pages of Gênesis 7 and a shard.
- The dovecote in the village sends the dove out. Before the boathouse is open it comes back with nothing; after, it brings an olive leaf, and the old olive tree on the bank gives the pages of Gênesis 8 and a shard.
- Below the gates, a stone carved with a bow points to Gênesis 9:13. It opens only in the cloud of water that all three gates open throw up, where a rainbow shows, and gives the pages of Gênesis 9 and a shard.
- Beside the keeper's house, his net and his boat tell who he was, and his note on a post holds 1 Pedro 3:19-20. Read it: the house lock takes the three shards and also waits for the link between that note and Gênesis 7:13, complete on the board. Opening it tells what happened to the keeper, and the Dilúvio gem waits on the table.
- The village's book keeps its Genesis pages first and the note from 1 Pedro after them, in Bible order.

## Puzzles

1. Stand next to a landmark and press Z. Read the dialogue (Z) until the puzzle appears.
2. Order puzzles: move the `>` cursor with Up and Down and press Z on the item that comes next. The picked items show above the list as "Montado". Nothing is checked until the last item is placed. A wrong order puts every item back and says "Ainda não está certo.", without telling which ones were right.
3. The sentences puzzle: press Z on a sentence to change who it was said to (serpente, mulher, homem). When every sentence has a name, move to "Conferir" and press Z. It only says whether everything is right.
4. Blanks: type a word (accents and case do not matter) and press Enter. Letters go into the answer, so use Tab for the notebook and Esc to leave.
5. A wrong word shows "Não é isso.". There is no game over, try again.
6. The big tree asks "Comer do fruto?" once. "Sim" loses the fruit you ate and puts you back at the orchard's entrance.
7. Each puzzle names the portion of Genesis its keeper hid there (for example "Gênesis 2"). The pages are the verses quoted when the puzzle opens, and they go into the area's book. Press X to leave a puzzle without solving it.

The notebook (C) has six pages.

- **The shelf.** A row of gem slots, one for every area the valley leads to. A slot stays empty until its area gives a gem, so the row shows how much is left to explore. Below it are the Bible, the board, the keepers and the concordance. Z opens the one under the cursor.
- **The Bible (Bíblia).** One book per area you can read stones in, with a small page for each page it can hold: filled once found, hollow until then. Z opens the book under the cursor. X goes back to the shelf.
- **A book.** The pages you found in that area, from stones you read and from region puzzles you solved, in Bible order whatever order you found them in, with the verse of the page under the cursor on a sheet of paper. Its top shows the area's gem in two halves, one per shard, that join and shine once the keeper's lock gives the gem, and the day gems you still carry. X goes back to the Bible.
- **The board (Quadro de ligações).** Every page of every book on one line, in Bible order, after Chris Harrison's chart of the Bible's cross-references. A page is a grey tick until you find it. When both pages of one of the elder's links are found, an arc joins them by itself, in a colour of the rainbow that goes from red for pages close together to violet for pages far apart. An area's name lights up once every page of it is found. Left and Right step through the pages you found; under the board you read the page's summary and its verse, and Z turns to the elder's notes on it. A note names its other page once that page is found; before that it reads "O ancião anotou: <nota>", a clue to what is still missing. X goes back to the shelf.
- **The keepers (Guardiões).** Each keeper you met, by a thing of theirs you examined or by their lock. Up and Down pick a keeper, and a sheet shows what you know of them: what their things told you and, once their lock opens, what happened to them. X goes back to the shelf.
- **The concordance (Concordância).** A search box over every page you found, in every book. Type a word (accents and case do not matter) and it lists, in Bible order, each found page whose verse holds the whole word, with the verse of the one under the cursor on a sheet. A word in nothing found says "Nada encontrado.". Backspace erases, Up and Down pick a page, X goes back to the shelf, and Tab closes the notebook, since letters go into the search.

C always opens the shelf and closes the notebook from any page but the concordance, where letters go into the search and Tab closes it.
