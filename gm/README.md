# SW5e GM Tracker

A game master's companion for Star Wars 5e (SW5e). Open `index.html` in any browser; no install needed. Everything saves in that browser (use Export to back up or move it).

- **Players**: each character's name, player, species, class, archetype and level, plus AC, HP, passive Perception, initiative bonus, XP and credits. Party size, average level and encounter XP thresholds at the top. "Level up!" flags when a character has enough XP. **Import from player tracker** reads a character exported from the SW5e Character Tracker.
- **Battle**: add all players or one at a time, enemies from the bestiary (with a count), NPCs and custom creatures. Roll initiative for every enemy at once, type in player initiatives, and the order sorts itself (▲▼ to settle ties). Track HP, temp HP, conditions with round countdowns, concentration and defeated enemies. Difficulty meter, saved encounters, combat log.
- **Turn order**: round counter, current turn and an initiative ribbon showing who is up now and on deck.
- **Active**: whoever's turn it is. Enemies show their actions, bonus actions, reactions, legendary actions, powers and traits with 🎲 attack, damage and save buttons, Use buttons that spend the action, recharge abilities (rolled automatically at the start of the turn), x/day uses, force/tech points and legendary resistances. Players show "It's X's turn" with Check stats and End turn. Click anyone in the ribbon to peek at them (for reactions).
- **Rewards**: after End combat, the XP each player earned (one click to award it), possible loot drops per defeated enemy with Roll buttons (credits by CR, chance of a random item by rarity, or your own loot tables), loot assigned to players and credits split evenly. Past combats are kept.
- **NPCs**: name, species, alignment, role, faction, location, attitude, status, appearance, personality, backstory, goals, secrets; link a stat block from the bestiary and add powers; add them to a battle.
- **Shops**: named shops with owner, location, markup and stock from the item list; Randomize stock fills a shop by rarity counts (with presets); Sell 1 to count down stock. Rarity price ranges are editable.
- **Notes**: session notes (dated), sections, plot threads and locations; searchable and sortable.
- **Library**: bestiary (278 creatures), items with rarity, force and tech powers, species and conditions; sortable and filterable.
- **Dice**, **Calculator** and **Rules** (actions in combat, DCs, cover, concentration, death saves, encounter XP, conditions).
- **Player view**: opens a second window with only the turn order (enemy HP hidden) to put on a TV or second screen.

Rules data comes from the SW5e Foundry VTT project (github.com/sw5e-foundry/sw5e). To refresh it:
`git clone https://github.com/sw5e-foundry/sw5e && python3 tools/build_gm_data.py sw5e/packs data.js`
