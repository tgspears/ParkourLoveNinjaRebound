# ParkourLoveNinja — Roadmap

A running list of milestones from skeleton to shippable game. Each phase should be playable before the next begins.

---

## Phase 1 — Foundation ✅
- [x] Project scaffold (Phaser 3 + Vite + TypeScript)
- [x] Scene architecture: Boot → Menu → Game
- [x] Shared game config (resolution, physics constants)
- [x] Dev server with hot module reload

---

## Phase 2 — Core Mechanics ✅
- [x] Player character class with Arcade Physics body
- [x] Movement: run, charge jump (hold → release), wall jump, air acceleration
- [x] Landing momentum preservation (100ms hold, 250ms bleed)
- [x] Camera: follow player, world bounds
- [x] Ground/wall/ceiling collision
- [x] Death plane (fall out of bounds → respawn)
- [x] Level exit trigger (reach goal → level complete)

---

## Phase 3 — Art Direction & Visual Identity
*This is the primary learning focus of the project.*

- [ ] Choose and document an art style (pixel art, vector, hand-painted, etc.)
- [ ] Color palette definition
- [ ] Player sprite + animations: idle, run, jump, fall, land, death
- [ ] Environment tileset (foreground, midground, background layers)
- [ ] Parallax background system
- [ ] Particle effects: dust on landing, trail on dash, death burst
- [ ] Screen transitions between scenes (fade, slide, wipe)

---

## Phase 4 — Game Systems
- [ ] Timer: starts on first move, stops on level exit
- [ ] Personal best (PB) tracking per level — localStorage
- [ ] Death counter per run
- [ ] Pause menu (resume, restart, quit to menu)
- [ ] Level complete screen (time, PB, deaths)
- [ ] Respawn system (checkpoint or full restart)

---

## Phase 5 — Level Design
- [ ] Tiled editor workflow established (tileset, layers, objects) — moved from Phase 2; requires Phase 3 art before it's useful
- [ ] Level 1 layout (tutorial pacing, introduce mechanics one at a time)
- [ ] Level 2–N (increasing complexity, new movement challenges)
- [ ] Level select screen with completion state + PB display
- [ ] Progression gating (unlock next level on completion)

---

## Phase 6 — High Scores & Records
- [ ] Global leaderboard structure (local-first, one entry per level)
- [ ] High score screen (sorted by time, displays deaths)
- [ ] Time trial mode (ghost replay or just best-time comparison)
- [ ] Record display on level select (medal tiers: gold/silver/bronze)

---

## Phase 7 — Audio
- [ ] SFX: jump, land, dash, death, level complete
- [ ] Background music per zone/level
- [ ] Volume controls in pause menu / settings screen

---

## Phase 8 — Polish & Juice
- [ ] Screen shake on death / heavy landing
- [ ] Hit-stop / freeze frames on impactful moments
- [ ] UI animations (buttons, number counters, score popups)
- [ ] Settings screen (audio, controls)
- [ ] Accessibility: key rebinding

---

## Phase 9 — Build & Ship
- [ ] Production build (`npm run build`)
- [ ] Choose deployment target (itch.io, GitHub Pages, self-hosted)
- [ ] Deploy and share

---

## Deferred / Nice to Have
- Online leaderboard (requires backend)
- Speedrun mode (full-game timer, category splits)
- Level editor / custom levels
- Mobile / gamepad input support
- Replay system (record inputs, play back ghost)
