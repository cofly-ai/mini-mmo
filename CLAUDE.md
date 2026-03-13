# CLAUDE.md

Project-specific instructions for Claude Code working in this repository.

## Project

WuXia idle game for Douyin mini-game platform.

## Rules

### Environment
- Native Canvas 2D rendering, pure JavaScript with ES6 Modules
- Douyin Mini Game API (`tt.*`), browser testing via polyfill in `src/main.js`
- No npm/node build system - use Douyin DevTools

### Code Style
- Use ES6 Modules (`import`/`export`)
- Class-based components extending `BaseComponent` or engine classes
- Canvas rendering: use `ctx.save()`/`ctx.restore()` for state changes
- Always reset `ctx.textBaseline` to `'alphabetic'` after rendering text with different baseline

### Data Flow
1. Game loop in `main.js`: `update(dt)` → `render()`
2. Update: animations, auto-battle, industry income (per second), auto-save (10s)
3. Render: gather data → `UIManager.render()` → delegate to view components
4. Interaction: clicks in views → return actions to `Game.handleInteraction()`

### Persistence
- Use `tt.setStorageSync` / `tt.getStorageSync`
- Keys: `wuxia_player_data`, `wuxia_inventory_data`, `wuxia_martial_arts_data`, `wuxia_industry_data`, `wuxia_industry_items_data`, `wuxia_rank_data`
- Auto-save every 10s and on app hide

### Combat Power Formula
```
Combat Power = Attack + Defense + Dodge
Attack Coefficient = 1 + (Total Physique / 1000), rounded to 1 decimal
Damage = Combat Power × Attack Coefficient
```

### Battle System
- Infinite levels, 30 seconds per battle
- Level requirement: `level × 10`, Boss HP: `level × 300`
- Reward: `50 + level × 50` silver
- Win: full reward, stay at level, click to advance
- Lose: 10% reward, fall back one level, auto-restart (level 1 stays)

### Equipment Slots (10)
| Slot | Type | Main Attr |
|------|------|-----------|
| weapon, fist, hidden | Weapon | Attack |
| head, chest, legs, feet | Armor | Defense |
| necklace, ring1, ring2 | Accessory | Dodge |

### Quality Tiers
| English | Chinese | Color | Multiplier |
|---------|---------|-------|------------|
| novice | 凡品 | #BFBFBF | 1x |
| refined | 精品 | #5FB344 | 2x |
| epic | 珍品 | #3B9DFE | 4x |
| legendary | 极品 | #A855F7 | 8x |
| divine | 神品 | #F59E0B | 16x |

### Martial Arts Categories (5)
| Category | Chinese | Main Attribute |
|----------|---------|----------------|
| weapon | 兵器 | Attack |
| fist | 拳脚 | Attack |
| hidden | 暗器 | Attack |
| internal | 内功 | Defense |
| lightness | 轻功 | Dodge |

### Industry Income Formula
```
Per Second = base + offset × 2
base = 10 × 2^tier (tier = floor(level / 10))
offset = level % 10 (非10的倍数) 或 0 (10的倍数)
```

### UI Layout
- Canvas: full screen, safe area 60px top, 60px bottom
- 5-tab navigation: 产业, 江湖, 武学, 坊市, 行囊 (left to right)

### Key Files
| File | Purpose |
|------|---------|
| `src/main.js:42` | Game class init |
| `src/main.js:138` | Game loop |
| `src/player.js:196` | Combat power calculation |
| `src/player.js:253` | Battle system |
| `src/equipment.js:138` | Equipment/inventory sync |
| `src/martialArts.js:99` | Martial art upgrade |
| `src/industry.js:51` | Industry income |
| `src/ui.js:154` | UI rendering pipeline |

### Colors
| Usage | Color |
|-------|-------|
| Background | #1a1a2e |
| Card | #16213e |
| Attack | #e94560 |
| Defense | #3b9dfe |
| Dodge | #5fb344 |
| Combat Power | #a855f7 |
| Silver | #f59e0b |

## File Structure
```
mini-mmo/
├── game.js              # Entry point
├── game.json            # Douyin config
├── project.config.json  # Project config
├── design.md           # Product design
├── engine.md           # UI engine design
└── src/
    ├── main.js          # Game orchestration
    ├── player.js        # Player, equipment, martial arts, battle
    ├── equipment.js     # Inventory, equipment generation
    ├── martialArts.js   # Martial arts management
    ├── industry.js      # 4 industries
    ├── ui.js            # UI rendering
    ├── rank.js          # Leaderboard
    ├── utils.js         # Helpers
    ├── data/
    │   ├── martialArtsDB.js
    │   ├── equipmentDB.js
    │   └── affixes.js
    └── ui/
        ├── base.js
        ├── mainView.js
        ├── martialArtsView.js
        ├── marketView.js
        ├── industryView.js
        └── inventoryView.js
```
