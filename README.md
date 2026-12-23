# SW5e Tools

Two browser apps for a Star Wars 5e (SW5e) table, hosted with GitHub Pages.

- `player/`: SW5e Character Tracker (character sheet, actions this turn, powers, level ups, notes, dice).
- `gm/`: SW5e GM Tracker (party, battles and turn order, enemy actions, XP and loot, NPCs, shops, notes).

Plain HTML, CSS and JavaScript with no build step needed to run: open a folder's `index.html`, or visit the Pages site. Each person's data is saved in their own browser (localStorage), never on the site. Export and Import move it between browsers and make backups.

## Updating

1. Change the app files and push to `main`. Pages redeploys in a minute or two; everyone gets the new version the next time they load the page.
2. Bump `version` (format `YYYY.MM.DD`, add `.2` for a second update the same day) and add a `notes` entry in the `window.SITE` line of that app's `index.html`. Players see a one-time "Updated, what's new" banner.
3. Never change the localStorage keys (`sw5e-tracker-v1`, `sw5e-gm-tracker-v1`) or remove fields people's saved data depends on.

The GM app's code lives in `gm/src/`; run `sh tools/build.sh` from `gm/` to rebuild `app.js` and `app.css`.

## Shared files

- `site.js`: offline install (service worker), the what's new banner and a backup reminder every 14 days.
- `player/sw.js`, `gm/sw.js`: network-first cache, so updates show up right away and the apps still open offline.

## Rules data

From the SW5e Foundry VTT project (github.com/sw5e-foundry/sw5e):

```
git clone https://github.com/sw5e-foundry/sw5e
python3 player/tools/build_data.py sw5e/packs player/data.js
python3 gm/tools/build_gm_data.py sw5e/packs gm/data.js
```

## Live game

`net.js` links a GM Tracker (host) with player trackers (guests) peer to peer over WebRTC, using PeerJS (vendored in `vendor/`, MIT) and the free PeerJS cloud server for matchmaking only. The GM presses Host game and shares the room code; players press Join game. Players send their HP, AC, level and rolls; the GM sends the turn order, initiative requests, HP changes and the shared roll log. Nothing is stored online.

For local testing, run a PeerServer and add `?peer=127.0.0.1:9000` to both app URLs.

Rewards: Award XP, Split credits and Give loot also send a `give` message to each linked player (matched by `srcId`). Linked players who are offline get it queued on the GM side (`player.pending`) and delivered when they rejoin.

GM Share: while hosting, shops, NPCs and Library entries have a 📤 Share button. The GM sends `{t:'share', s:{kind,title,html,at}}`; the player app sanitizes the HTML and shows it in the GM Share tab, which keeps only the latest share. NPC secrets and GM notes are never sent.
