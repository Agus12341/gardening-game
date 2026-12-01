# SUNROW: Four Seasons on Willowbrook Farm

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Agus12341/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Agus12341/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). It plays offline in a desktop browser from its own files - no network, no libraries, no build step.

## The game

You are Wren, keeper of Willowbrook Farm. Grow through **4 seasons x 5 days = 20 days** and earn **600 coins** before Winter ends.

- **6 crops on different schedules** - Radish (1 day, 6c), Lettuce (2 days, 12c), Carrot (2 days, 14c), Tomato (3 days, 24c), Sunflower (3 days, 26c), Pumpkin (4 days, 45c). Each crop has a favourite season that pays **double** - plant now for steady coins, or wait for the season that rewards the crop.
- **Water and soil carry between days** - every plot holds moisture; watered soil grows crops, dry soil stalls them, and a plot watered two days running grows a stage faster. Rain waters every bed for free; sun dries the soil faster.
- **24 beds, one click each** - click a plot to plant the selected seed, water a growing crop, or harvest a mature one. Mature crops left a day wilt. Weeds sprout on empty plots and aphids settle on Summer crops - click to clear them.
- **The season's calendar on screen** - a 20-day strip shows every day, season-coloured, with the current day outlined, plus the weather and market days (+25% at the dusk sale).
- **Day ends cleanly** - sleep at the farmhouse (or press N) for the day-end market: harvests sell, crops grow, tomorrow's weather is dealt. Synthesized WebAudio: water pours, plant thunks, harvest pops, coin chimes, birdsong, rain.

Win by earning 600 coins by the end of Winter. The year ends either way, with your final score and harvest count.

## Controls

WASD / arrows to move, mouse click to plant / water / harvest, 1-6 to pick a seed, B to buy a seed, Space to water, E to harvest, N to sleep at the farmhouse, P to pause, M to mute, R to restart on the year-end screen.

## Play it

Serve `game/` with any static server and open `game/index.html`, or open the file directly:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Screenshots

Real renders of the game's own code, taken in headless Chrome from deterministic `?shot=` states (`game/src/shots.js`):

1. `screenshots/1-spring.jpg` - Spring Day 3: beds with crops at four growth stages, Wren holding the watering can, seed and harvest inventories, the season calendar.
2. `screenshots/2-summer.jpg` - Summer: mature tomatoes and tall sunflowers, aphids to shoo, a full harvest basket.
3. `screenshots/3-autumn.jpg` - Autumn Day 4: big pumpkins mature, market stall, 412 coins, basket full.
4. `screenshots/4-winter.jpg` - Winter year-end: "A YEAR ON WILLOWBROOK", final score 684 coins, snow-dusted beds.

## Source layout

One job per file, named for what it does, under `game/src/`:

| File | Job |
| --- | --- |
| `config.js` | canvas/world size, tuning numbers, palette, crop table |
| `random.js` | seeded RNG (mulberry32) |
| `crops.js` | crop definitions, growth stages, season bonuses, values |
| `world.js` | garden layout: 6 beds x 4 plots, farmhouse, pond, market stall |
| `seasons.js` | season/day calendar, weather rolls, market days |
| `player.js` | Wren: movement, watering can, seed + harvest inventory |
| `pests.js` | weeds and aphids: spawn, clear, effects |
| `actions.js` | plant / water / harvest / clear, soil moisture, tilth |
| `render.js` | canvas drawing: beds, crops at every stage, weather, Wren |
| `hud.js` | coins, inventories, calendar strip, banners, day-end summary |
| `audio.js` | WebAudio synth: pour, thunk, pop, chime, birds, rain |
| `input.js` | keyboard + mouse |
| `shots.js` | deterministic `?shot=` states for the screenshots |
| `main.js` | boot, fixed-step loop, title/play/day-end/year-end screens, self-test hook |

`main.ts` at the repository root hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## License

MIT. See [LICENSE](LICENSE).
