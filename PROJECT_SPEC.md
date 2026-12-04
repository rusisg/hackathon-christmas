# PROJECT_SPEC.md — Nutcracker: Snowstorm Survivors

> **Instructions for Antigravity AI Agent:**
> Read this entire specification before generating any code. Build this project iteratively in clean, modular TypeScript. Prioritize **instant fun, bright high-contrast visuals, buttery 60 FPS performance, and zero runtime errors** at every milestone.

---

## 1. Project Overview & Hackathon Rules
* **Team:** №45 (Rasul Nurlybekov & Nursat Nurlanov)
* **Event:** Christmas GameDev Hackathon (Terricon Valley)
* **Theme №11:** The Nutcracker and the Mouse King (*Щелкунчик и Мышиный король*)
* **Twist №7:** **Snow Decides Everything** (*Всё решает снег*) — Snow must be the core gameplay mechanic: **build, roll, melt, slide**.
* **Genre:** Bright, High-Energy 2.5D Top-Down Action Survivors RPG (inspired by *Vampire Survivors*, *Heroes vs Hordes*, and *Megabonk*'s momentum/sliding feel).
* **Story Hook:** A 3-panel *Storyteller*-style illustrated comic card on the Start Screen (*1. Midnight strikes → 2. Mouse King steals the Christmas Star → 3. Nutcracker rolls into the snowstorm!*).
* **Target Session:** One tight, action-packed **4-minute run** ending in a **Mouse King Boss Fight**, designed so a judge understands and enjoys it within **10 seconds** with zero verbal explanation.

---

## 2. Tech Stack & Performance Constraints
* **Engine/Framework:** **Phaser 3 + Vite + TypeScript** (fast 2D WebGL rendering, built-in Arcade Physics, particle emitters, camera shake).
* **UI Layer (Figma-Friendly):** Clean **HTML/CSS Overlay** on top of the Phaser canvas for the Start Screen, HUD, 3-Card Level-Up Modal, and Victory/Game Over screens. *(Allows dropping in Figma layouts, SVGs, and custom CSS animations effortlessly).*
* **Audio:** Procedural Web Audio API synthesizer for bouncy SFX (snow crunch, ice whoosh, snow-wall build thump, punch impact, snowball pop, level-up fanfare, boss roar) + support for festive CC0 background music in `/public/audio/`.
* **Build Limits:** Web build `< 100 MB`, steady `>= 30 FPS` (target 60 FPS) on integrated laptop GPUs.
* **Controls:**
  * **Desktop:** `WASD` / `Arrow Keys` to move & ski, `Space` to **Build & Punch Snow Wall**, `R` for quick restart.
  * **Mobile (Bonus):** Auto-detected responsive **Virtual Thumbstick** (left) + **Build-Punch Action Button** (right).

---

## 3. Visual Style: "Bright Toybox Diorama"
Avoid dark/gloomy gothic colors. Make the game pop with vibrant, high-contrast cartoon toybox colors and crisp dark outlines (`#1E1B2E`):
* **Snow Arena Floor:** Crisp icy sky-white (`#EAF6FF`) & soft periwinkle snowdrifts (`#CBE4FF`).
* **Ice Trails (Slide Zones):** Electric cyan (`#38E8FF`) with glossy white specular streaks.
* **Heat / Melt Zones (Candles & Fireplaces):** Cozy golden-orange glow (`#FF9F1C`) with pulsing ember rings.
* **Nutcracker (Hero):** Punchy crimson (`#FF2E54`), bright gold (`#FFD166`), and crisp white trim.
* **Mouse Army (Enemies):** Deep royal purple (`#5F27CD`) & magenta-red elites (`#FF3CAC`) with glowing yellow eyes for instant readability against bright snow.
* **Game Feel ("Juice"):**
  * Bouncy squash-and-stretch walk cycle (characters tilt left/right as they move).
  * White hit-flash (60ms) + chunky knockback on every hit.
  * Colorful floating damage numbers (`12`, `CRIT 45!`, `RAMMED!`).
  * Micro screen-shake on Snow-Wall Punch launches, giant snowball impacts, and boss slams.
  * Confetti, snow-chunk bursts, and frost trail particles.

---

## 4. Core Gameplay — "Snow Decides Everything" (All 4 Verbs)
Snow is your weapon, your movement engine, and your crowd-clearing battering ram:

1. **ROLL («Катать») — Growing Snowball:**
   * Moving through **Deep Snowdrifts** packs snow onto your **Rolling Snowball** (which rolls ahead of or orbits the Nutcracker).
   * The more snow you gather, the **larger** the snowball grows (Levels 1–5), dealing massive area damage and bowling through mouse hordes with knockback.
2. **SLIDE / SKI («Скользить») — Turbo Ice-Drift (*Megabonk* Feel):**
   * Clearing snow or refreezing melted puddles creates glossy **Cyan Ice Trails**.
   * Stepping onto ice triggers a **Turbo Ski-Drift** (+45% speed boost, low-friction drift, sparkly frost trail), letting you kite massive swarms dynamically.
3. **BUILD («Строить») — Build & Punch Snow-Ram:**
   * Moving through snow fills your **Snow Meter** (0–100%).
   * Pressing **`Space`** (or tapping the Action Button) spends **50% Snow** to execute a snappy 2-step **Build & Punch Combo** in the hero's facing direction:
     * **Step 1 — Instant Build (0.12s):** A chunky, wide **Snow Wall / Ice-Reinforced Barricade** pops up right in front of the Nutcracker with a squash-and-stretch scale-up and snow-puff particles.
     * **Step 2 — Power Punch & Launch (0.15s windup → fast dash):** The Nutcracker winds back and **punches** the wall with a golden impact ring and micro screen-shake, launching the entire Snow Wall forward like a **high-speed snowplow / battering ram**!
     * **Effect:** As the punched wall rockets forward across the arena, it **bulldozes, crushes, and destroys** every mouse mob in its lane, leaving behind a fresh **Cyan Ice Trail** before shattering in an explosion of snow chunks at the end of its range (or upon hitting a Heat Zone / Boss).
4. **MELT («Таять») — Dynamic Heat Hazards:**
   * Glowing **Fireplace / Giant Candle Heat Zones** (and the Mouse King's lantern fireballs) actively **melt** launched Snow Walls early and **shrink** your Rolling Snowball.
   * Melted snow leaves water puddles that **refreeze into fresh Ice Trails** after 3 seconds—turning danger into a speed-boost opportunity!

---

## 5. 4-Minute Wave & Boss Timeline
* **0:00 – 0:45 (Wave 1 — Diegetic Tutorial):**
  * Floating in-world icon hints appear right on the snow: `[WASD] Move & Roll Snow`, `[ICE] Slide Fast!`, `[SPACE] Build & Punch Wall!`.
  * Slow Mouse Scouts spawn; player gets their first **3-Card Level-Up** at ~0:25.
* **0:45 – 2:00 (Wave 2 — Escalation):**
  * Fast Cheese-Runner Mice + Giant Candle Heat Zones appear on the arena.
  * Players kite across ice trails and line up huge hordes to wipe them out with **Build & Punch Snow-Rams**.
* **2:00 – 3:25 (Wave 3 — Toybox Chaos):**
  * Armored Tin-Shield Mice + Swarm Waves. High XP gem drops, rapid level-ups, screen-clearing snow combos.
* **3:30 – 4:00 (FINAL BOSS — The Mouse King):**
  * Dramatic banner alert: **"THE MOUSE KING ARRIVES!"**
  * Boss charges across the arena, summons mini-mice, and throws melting fire-lanterns.
  * Defeating the Mouse King shatters his crown, rescues the Christmas Star, and triggers the **Victory Screen + High Score Leaderboard**.

---

## 6. Juicy 3-Card Level-Up System (Auto-Pause on Level Up)
Collecting colorful XP Gems dropped by mice fills the top XP bar. On level-up, the game pauses and shows **3 vibrant upgrade cards**:
* **Avalanche Roller:** +25% Snowball max size & +30% knockback.
* **Turbo Ski-Blades:** +25% Ice Slide speed & leaves a freezing shockwave.
* **Mega Snow-Ram:** Punched Snow Walls are **40% wider**, travel faster, and pierce through Armored Mice without slowing down.
* **Twin-Wall Punch:** Punching a Snow Wall launches **two angled walls** in a V-formation to clear half the screen.
* **Frostbite Aura:** Chills and slows nearby mice in a sparkling blue ring.
* **Karaganda Buran *(Easter Egg Bonus)*:** Every 12s, unleashes a screen-wide turquoise-and-gold blizzard that freezes all mice for 2.5s.
* **Hot Tea & Baursak *(Easter Egg Bonus)*:** Instant +40% HP heal + 5-second golden speed burst.

---

## 7. Mandatory MVP & Bonus Checklist
### Mandatory (Must Work 100%)
- [ ] **Start Screen:** Title, 3-panel *Storyteller* comic intro, "Play" button, language toggle.
- [ ] **In-Game Tutorial:** Diegetic visual prompts in the first 30 seconds (zero text walls).
- [ ] **Complete Loop:** HP bar, 4-minute timer, Boss Victory screen, Game Over screen, Instant Restart.
- [ ] **Audio:** Toggleable festive BGM + crisp procedural SFX (especially the *thump-WHOOSH-smash* of Build & Punch).
- [ ] **Stability:** Zero crashes, clean state reset on restart, 60 FPS even with 80+ mice on screen (object pooling).

### Bonus Points (High-Value Additions)
- [ ] **Trilingual Localization (`i18n.ts`):** Instant toggle between **Қазақша (KZ)**, **Русский (RU)**, and **English (EN)**.
- [ ] **Score & Leaderboard:** Score counter (kills + multi-kill Snow-Ram combo + time bonus) saved in `localStorage` Top-5 table.
- [ ] **Mobile Support:** Responsive viewport + Virtual Thumbstick + Build-Punch button.
- [ ] **Kazakhstan / Karaganda Easter Eggs:** *Karaganda Buran* skill, *Hot Tea & Baursak* pickup, and a snow-covered *Terrikon* landmark on the arena map.
- [ ] **Pitch-Ready Architecture:** Clean `InputManager` separated from `Player` so Local 2-Player Co-op can be presented as the next roadmap step.

---

## 8. Recommended Folder Structure
```text
/src
  /core
    i18n.ts               # KZ / RU / EN dictionary
    AudioManager.ts       # Web Audio API synth SFX + BGM controller
    InputManager.ts       # Keyboard + Mobile Virtual Joystick abstraction
    Leaderboard.ts        # localStorage Top-5 high scores
  /scenes
    BootScene.ts          # Procedural vector/canvas texture generation (fast, crisp, zero broken URLs)
    GameScene.ts          # Main Phaser 3 arena, wave manager, collisions, camera shake
  /entities
    Player.ts             # Nutcracker movement, ice-slide physics, snow meter, punch animation, HP
    Snowball.ts           # Rolling, growing in snow, shrinking in heat, knockback
    SnowWallProjectile.ts # Spawned in front of hero -> punched forward -> bulldozes mobs -> leaves ice trail
    Enemy.ts              # Pooled Mouse Scouts, Runners, Armored Mice, Mouse King Boss
    XpGem.ts              # Magnetic colorful XP gems & Baursak heals
  /systems
    SnowGrid.ts           # Arena grid tracking Deep Snow, Ice Trails, Heat Zones, Puddles
    WaveManager.ts        # 4-minute escalating wave + Boss timeline
    UpgradeSystem.ts      # 3-card level-up pool & stat modifiers
  /ui
    UIManager.ts          # Controls HTML/CSS overlay (Start comic, HUD, Upgrade Cards, Win/Lose)
  main.ts                 # Phaser config + Vite entry point
index.html                # Canvas container + Figma-friendly HTML/CSS UI overlays
README.md                 # Team №45, controls, tech stack, asset licenses
```

---

## 9. Development Milestones for Antigravity (Checkpoint 2: Tomorrow 11:30 AM)
1. **Milestone 1 (Core Arena & Movement):** Scaffold Vite + Phaser 3 + TypeScript. Build `BootScene.ts` (crisp vector sprites in the bright toybox palette), `SnowGrid.ts` (snowdrifts + ice trails), and `Player.ts` with smooth WASD movement + turbo ice-sliding.
2. **Milestone 2 (All 4 Snow Verbs + Hordes):** Implement `Snowball.ts` (grow in snow, knockback mice), `SnowWallProjectile.ts` (2-step **Build in front + Punch forward** battering ram that bulldozes enemies and leaves an ice trail), Heat Zones (Melt snow → refreeze to ice), and `Enemy.ts` object-pooled mouse waves.
3. **Milestone 3 (Survivors Loop & Boss):** Add `XpGem.ts`, `UpgradeSystem.ts` (3-card HTML/CSS level-up modal including *Mega Snow-Ram*, *Twin-Wall Punch*, *Karaganda Buran* & *Baursak*), `WaveManager.ts`, and the **Mouse King Boss** at 3:30.
4. **Milestone 4 (UI, Audio, Mobile & Bonus):** Build the Start Screen (with 3-panel comic intro), diegetic tutorial hints, `AudioManager.ts`, `i18n.ts` (KZ/RU/EN), `Leaderboard.ts`, and mobile virtual joystick.
5. **Milestone 5 (Polish & Deploy):** Stress-test 60 FPS with 80+ mice, verify 4-minute balance, write `README.md`, and deploy live to Vercel / GitHub Pages before Checkpoint 2!