# Tale Glitch

A shared-screen storytelling game for 1–9 friends. Nine cubes, 54 permanent symbols, and a 1990s arcade attitude. No accounts, external assets, or internet connection needed.

## Run locally

Requires Node.js 20 or newer. From this folder, run:

```powershell
npm start
```

Open **http://127.0.0.1:4173** in your browser. No `npm install` is needed. Stop the server with Ctrl+C in its terminal.

If that port is already in use, choose another:

```powershell
$env:PORT = "4174"; npm start
```

The server accepts connections only from this computer. Friends play together around the same screen; there is no remote multiplayer.

## Play

1. Add 1–9 player names in the left panel, in your preferred turn order.
2. Click **Start Game** to roll all nine cubes.
3. The highlighted player clicks an available cube. A **30-second countdown** appears inside it while they tell their part of the story.
4. Finished speaking? **Click the selected cube again** to end your turn immediately, or let it finish automatically at zero. That cube is used, its chapter is recorded and the next player chooses. Other cubes stay locked during your countdown. If there are fewer than nine players, the roster loops.
5. Finishing the ninth turn completes the story.

**Play Again** rolls a new round with the same players. **Clear** removes every player and resets the board, even during a roll or countdown. Refreshing the page also resets the game. Help does not pause the countdown; returning from a background tab catches up to the elapsed time.

Names must be distinct (ignoring capitalization), nonblank, and at most 24 characters. Players cannot be added or removed during a round.

The instruction button includes the full, fixed symbol catalog. Interpret symbols freely: there are no points or wrong answers. The interface stays in light mode, and animations respect your device's reduced-motion preference.

## Screen sizes

The laptop layout is validated from a **1024 × 700 CSS-pixel browser viewport**, including all nine players. It uses the available height; longer player lists scroll inside their panel. Below that height, the page scrolls instead of shrinking the cubes below 100 pixels.

The phone layout is validated from **360 × 640 CSS pixels**. Add players first, then Start switches to the current player and remaining cubes. The selected cube stays visible during its countdown; tap it again to finish early. Used cubes disappear when the turn ends. Clear and Help stay available. The final screen shows the story's chapters with Play Again and Clear. A full roster or enlarged text can scroll rather than being clipped.

Resizing or rotating the screen preserves the round. These sizes describe the browser's usable area, not the physical screen resolution. To open the loopback-only app on a phone, run it locally on that device; the computer's `127.0.0.1` address is not reachable from another device.

## Fixed cube themes

| Cube | Six permanent faces |
|---|---|
| The wild | Sun, Moon, Mountain, Tree, Lightning, Wave |
| The wanderer | Key, Compass, Map, Door, Boot, Signpost |
| The creature | Cat, Bird, Fish, Butterfly, Dragon, Footprint |
| The unknown | Ghost, UFO, Eye, Crystal, Magic wand, Portal |
| The relic | Crown, Sword, Shield, Treasure, Hourglass, Scroll |
| The world | Castle, Rocket, Sailboat, House, Bridge, Planet |
| The feeling | Heart, Mask, Handshake, Broken heart, Music, Speech |
| The everyday | Book, Clock, Letter, Camera, Umbrella, Lantern |
| The twist | Dice, Fire, Lock, Potion, Storm cloud, Gift |

## Development

```powershell
npm test
```

The application uses native browser modules and Node.js built-ins, without a build step. `game.mjs` owns round rules; `symbols.mjs` owns the original vector symbols; `app.mjs` renders the UI; `server.mjs` serves only public application files.
