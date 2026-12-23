# SW5e Character Tracker

A character sheet and play tracker for Star Wars 5e (SW5e). Open `index.html` in any browser; no install needed.

- **Sheet**: ability scores, saves, skills, AC, HP, hit dice, force/tech points, superiority dice, conditions, short and long rests.
- **Actions**: everything you can do right now, grouped into Action, Bonus Action, Reaction and Free/triggered. Includes your equipped weapons, features, class options, maneuvers and the powers you know, with uses and points left. Tick off your action economy each turn.
- **Features**: every class, archetype, species and chosen feature with full rules text and use trackers. Pick class options (auras, exploits, discoveries…), feats, fighting styles, masteries, lightsaber forms and maneuvers.
- **Powers**: learn force and tech powers, cast them (points are spent automatically, including overpowering), concentration tracking.
- **Level Up**: XP tracker with a "!" when you can level up, a level-up flow that shows what you gain, and a list of every choice still waiting (archetype, ASI or feat, class options, powers, maneuvers). Custom features for choices written inside rules text.
- **Library**: browse, sort and filter species, classes, archetypes, backgrounds, feats, force and tech powers, maneuvers, class options, styles and equipment, and add them to your character.
- **Notes**: named sections and dated session notes, searchable and sortable.
- **Dice**: build a dice pool with modifiers and advantage, animated roll pop-out with the total, roll history. 🎲 buttons on the Actions tab (attacks, damage, powers, features) and the Sheet (checks, saves, skills, initiative) roll with your bonuses filled in.
- **NPCs** (in Notes): Ally / Neutral / Enemy lists with species, alignment, role, faction, location, status and notes.
- **Custom features with formulas**: build numbers (like a save DC) or rolls from your stats; they update as you level.
- **Description**: personality, ideal, bond, flaw, looks, backstory, languages and proficiencies.
- **Players** (in Notes) and a **Calculator** tab. Credits sit at the top of the Sheet with an add/subtract pop-up.
- **Want**: a wish list of feats, maneuvers, powers, items, species, backgrounds and archetypes you're considering (☆ Want buttons in the Library and pop-ups).
- **Advantages & disadvantages** on the Sheet: add your own, see what your conditions impose, and get suggestions when a power or feature you use mentions advantage.
- **Inventory**: the full SW5e equipment list, equip armor and weapons, credits, weight.
- **Export / Import**: share a character as a file or as copied text.

Characters save in the browser you use. Export to back up or move to another device.

Rules data comes from the SW5e Foundry VTT project (github.com/sw5e-foundry/sw5e). To refresh it:
`git clone https://github.com/sw5e-foundry/sw5e && python3 tools/build_data.py sw5e/packs data.js`
