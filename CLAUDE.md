# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A WuXia (martial arts) idle game for the Douyin mini-game platform. Players automatically cultivate, level up, and earn offline rewards. Built with native Canvas 2D rendering and pure JavaScript (ES6 Modules).

## Technical Stack

- Native Canvas 2D rendering
- Pure JavaScript with ES6 Modules
- Douyin Mini Game API (`tt.*`)

## Commands

This is a Douyin mini-game project. Development uses their IDE/CLI tools:
- Build and preview via Douyin DevTools
- No npm/node-based build system in this project

## Architecture

### Module Structure

```
game.js           # Entry point - creates Game instance, handles onShow/onHide lifecycle
src/
├── main.js       # Game class - orchestrates all modules, runs game loop (update/render)
├── player.js     # PlayerManager - player data, cultivation, leveling, equipment bonuses
├── equipment.js  # EquipmentSystem - inventory management, equipment generation
├── ui.js         # UIManager - all Canvas rendering, click handling, animations
├── offline.js    # OfflineSystem - offline time calculation, earnings computation
├── ad.js         # AdManager - reward video ad integration
├── rank.js       # RankManager - leaderboard reporting and local storage
└── utils.js      # Helper functions, constants, data persistence wrappers
```

### Data Flow

1. **Game Loop**: `main.js` runs a requestAnimationFrame loop calling `update(dt)` then `render()`
2. **Update**: Updates cultivation, checks level-ups, updates animations, auto-saves every 10s
3. **Render**: Gathers data from all managers, passes to `UIManager.render()`
4. **Interaction**: Clicks handled in `UIManager`, actions returned to `Game.handleInteraction()`

### Persistence

- Uses `tt.setStorageSync` / `tt.getStorageSync`
- Keys: `wuxia_player_data`, `wuxia_inventory_data`
- Auto-saves every 10 seconds and on app hide

### Core Systems Implemented

- **Cultivation**: Automatic XP gain based on cultivationRate (1/sec base, +1 every 5 levels)
- **Leveling**: Exp formula = `level * 100 * level^1.5`
- **Equipment**: Weapon (attack), Armor (defense+hp), Accessory (all attrs) - unlocks at levels 1/10/20
- **Quality tiers**: White → Green → Blue → Purple → Orange (unlocks at levels 1/10/40/70/100)
- **Offline**: Calculates earnings when returning (offlineSeconds * cultivationRate * 0.1)
- **Ads**: Reward video for 2x offline earnings

### UI Layout

- Single Canvas, 5-tab navigation: Main (江湖), Inventory (行囊), Rank (排行榜), Offline modal
- Dark theme: `#1a1a2e` background, `#e94560` accent
- Training animation: 8-frame character attacking wooden dummy

### Design Document

See `design.md` for full product specifications. Note: The design includes features not yet implemented (martial arts, market, business systems).
