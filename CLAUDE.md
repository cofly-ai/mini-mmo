# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A WuXia (martial arts) idle game for the Douyin mini-game platform. Players equip martial arts to increase combat power. Built with native Canvas 2D rendering and pure JavaScript (ES6 Modules).

## Technical Stack

- Native Canvas 2D rendering
- Pure JavaScript with ES6 Modules
- Douyin Mini Game API (`tt.*`)

## Commands

This is a Douyin mini-game project. Development uses their IDE/CLI tools:
- Build and preview via Douyin DevTools
- No npm/node-based build system in this project
- Browser testing via polyfill in `main.js` (tt.* API shims)

## Architecture

### Module Structure

```
game.js           # Entry point - creates Game instance, handles onShow/onHide lifecycle
src/
├── main.js       # Game class - orchestrates all modules, runs game loop (update/render)
├── player.js     # PlayerManager - player data, equipment slots, combat power calculation
├── equipment.js  # EquipmentSystem - inventory management, 5 equipment slots
├── martialArts.js # MartialArtsSystem - martial arts management, upgrade system
├── ui/
│   ├── base.js         # BaseComponent - common UI rendering methods
│   ├── mainView.js     # Main game view - shows equipment slots, combat power
│   ├── martialArtsView.js # Martial arts management UI
│   ├── marketView.js   # Market/shop UI
│   └── inventoryView.js # Inventory UI
├── rank.js       # RankManager - leaderboard reporting and local storage
└── utils.js      # Helper functions, constants, quality definitions
```

### Data Flow

1. **Game Loop**: `main.js` runs a requestAnimationFrame loop calling `update(dt)` then `render()`
2. **Update**: Updates animations, auto-saves every 10s
3. **Render**: Gathers data from all managers, passes to `UIManager.render()` which delegates to view components
4. **Interaction**: Clicks handled in view components, actions returned to `Game.handleInteraction()`

### Persistence

- Uses `tt.setStorageSync` / `tt.getStorageSync`
- Keys: `wuxia_player_data`, `wuxia_inventory_data`, `wuxia_martial_arts_data`
- Auto-saves every 10 seconds and on app hide

### Core Systems

- **Combat Power**: `attack + defense + dodge` from equipped martial arts
- **Equipment**: 5 slots (weapon, fist, hidden, armor, accessory) - no direct combat bonuses
- **Martial Arts**: 5 categories (weapon, fist, hidden, internal, lightness), provides all combat attributes
- **Quality tiers**: novice → refined → epic → legendary → divine
- **Upgrade System**: Silver cost formula `100 * level^1.5`, increases main attribute + physique

### UI Layout

- Single Canvas, 4-tab navigation: MartialArts (武学), Market (坊市), Main (江湖), Inventory (行囊)
- Dark theme with quality-based coloring
- Tab-based navigation with detail panels

### Design Document

See `design.md` for full product specifications.

### Database

- `db.json` contains martial arts database with 125 martial arts (5 categories × 5 qualities × 5 names)
