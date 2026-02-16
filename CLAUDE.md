# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A WuXia (martial arts) idle game for the Douyin mini-game platform. Players equip martial arts and equipment to increase combat power, progress through infinite battle levels, and build industries for passive income.

## Technical Stack

- Native Canvas 2D rendering
- Pure JavaScript with ES6 Modules
- Douyin Mini Game API (`tt.*`)
- Browser testing via polyfill in `src/main.js` (tt.* API shims)

## Commands

This is a Douyin mini-game project. Development uses their IDE/CLI tools:
- Build and preview via Douyin DevTools
- No npm/node-based build system in this project
- Browser testing: Open `game.js` in browser or use local server

## Project Structure

```
mini-mmo/
├── game.js              # Game entry point - initializes Game instance
├── game.json            # Douyin mini-game config
├── project.config.json  # Project configuration
├── design.md           # Product design document (用户需求)
├── engine.md           # UI engine design document (引擎设计)
└── src/
    ├── main.js          # Game class - orchestrates all modules, runs game loop
    ├── player.js        # PlayerManager - player data, equipment, martial arts, battle system
    ├── equipment.js     # EquipmentSystem - inventory management, equipment generation
    ├── martialArts.js   # MartialArtsSystem - martial arts management, upgrades
    ├── industry.js      # IndustrySystem - 4 industries for passive income
    ├── ui.js            # UIManager - UI rendering coordination
    ├── rank.js          # RankManager - leaderboard local storage
    ├── utils.js         # Helper functions, constants, generators
    ├── data/
    │   ├── martialArtsDB.js   # Martial arts name database
    │   ├── equipmentDB.js    # Equipment name database
    │   └── affixes.js        # Equipment affix system
    └── ui/
        ├── base.js           # BaseComponent - common rendering methods, banner, modal
        ├── mainView.js       # Main game view - battle interface
        ├── martialArtsView.js # Martial arts management UI
        ├── marketView.js     # Market/shop UI
        ├── industryView.js   # Industry management UI
        └── inventoryView.js  # Inventory UI
```

## Documentation

- **design.md**: Product requirements and game design (用户需求和产品设计)
- **engine.md**: UI engine module design (UI引擎模块设计)

## Data Flow

1. **Game Loop**: `main.js` runs a requestAnimationFrame loop calling `update(dt)` then `render()`
2. **Update**: Updates animations, auto-battle, industry income (per second), auto-saves (every 10s)
3. **Render**: Gathers data from all managers, passes to `UIManager.render()` which delegates to view components
4. **Interaction**: Clicks handled in view components, actions returned to `Game.handleInteraction()`

## Persistence

- Uses `tt.setStorageSync` / `tt.getStorageSync`
- Keys:
  - `wuxia_player_data` - Player data (equipment, martial arts, battle state)
  - `wuxia_inventory_data` - Inventory items
  - `wuxia_martial_arts_data` - Learned martial arts
  - `wuxia_industry_data` - Industry levels
  - `wuxia_industry_items_data` - Industry upgrade items
  - `wuxia_rank_data` - Local leaderboard
- Auto-saves every 10 seconds and on app hide

## Core Systems

### Combat Power System

**Combat Power Formula**:
```
Combat Power = Attack + Defense + Dodge
Attack Coefficient = 1 + (Total Physique / 1000), rounded to 1 decimal
Damage = Combat Power × Attack Coefficient
```

**Attribute Sources**:
- Equipped martial arts (5 slots: weapon, fist, hidden, internal, lightness)
- Equipped equipment (10 slots: weapon, fist, hidden, head, chest, legs, feet, necklace, ring1, ring2)
- Physique comes from ALL learned martial arts (not just equipped)

### Battle System

- Infinite levels, auto-battle mode (30 seconds per battle)
- Player must click "Challenge" button to start battle
- Level requirement: `level × 10`
- Boss HP: `level × 300`
- Reward: `50 + level × 50` silver
- **Win**: Boss HP reaches 0, full reward, stay at current level, click "Challenge Again" to advance
- **Lose**: Time runs out, 10% reward, automatically fall back to previous level and auto-start battle (level 1 stays)

### Equipment System

**Slots (10 total)**:
| Slot | Type | Main Attr |
|------|------|-----------|
| weapon | Weapon | Attack |
| fist | Weapon | Attack |
| hidden | Weapon | Attack |
| head | Armor | Defense |
| chest | Armor | Defense |
| legs | Armor | Defense |
| feet | Armor | Defense |
| necklace | Accessory | Dodge |
| ring1 | Accessory | Dodge |
| ring2 | Accessory | Dodge |

**Affix System**:
- Prefix and suffix affixes
- Max 3 prefixes + 3 suffixes per equipment
- Generated based on quality

**Quality Tiers**:
| English | Chinese | Color | Multiplier |
|---------|---------|-------|------------|
| novice | 凡品 | #BFBFBF | 1x |
| refined | 精品 | #5FB344 | 2x |
| epic | 珍品 | #3B9DFE | 4x |
| legendary | 极品 | #A855F7 | 8x |
| divine | 神品 | #F59E0B | 16x |

### Martial Arts System

**Categories (5)**:
| Category | Chinese | Main Attribute |
|----------|---------|----------------|
| weapon | 兵器 | Attack |
| fist | 拳脚 | Attack |
| hidden | 暗器 | Attack |
| internal | 内功 | Defense |
| lightness | 轻功 | Dodge |

**Upgrade System**:
- Cost formula: `100 × level^1.5`
- Upgrade increase:
  - novice/refined: +1
  - epic/legendary: +2
  - divine: +3
- Both main attribute and physique increase

### Industry System

**4 Industries**:
| Industry | Chinese | Upgrade Items |
|----------|---------|---------------|
| inn | 客栈 | 木材→砖瓦→桌椅→客房→招牌 |
| restaurant | 酒楼 | 食材→调料→餐具→佳酿→玉液 |
| pawnshop | 当铺 | 抵押→珠宝→古玩→契约→天机 |
| musicHall | 乐坊 | 乐器→舞谱→舞衣→脂粉→花灯 |

**Income Formula** (updated: 每10级指数翻倍，每级+2):
```
Per Second = base + offset × 2
base = 10 × 2^tier
tier = floor(level / 10)
offset = level % 10 (非10的倍数) 或 0 (10的倍数)

Examples:
- Level 1: 10/s
- Level 2: 12/s (+2)
- Level 9: 26/s
- Level 10: 20/s (翻倍!)
- Level 11: 22/s (+2)
- Level 20: 40/s (翻倍!)
- Level 100: 10240/s
```

## UI Layout

- Canvas resolution: Full screen (windowWidth × windowHeight)
- Safe area: 60px top (notch), 80px bottom (navigation)
- 5-tab navigation: MartialArts (武学), Market (坊市), Main (江湖), Industry (产业), Inventory (行囊)

### Unified Banner
- Left: Avatar circle (50×50) with player name initial
- Right of avatar: Combat power (purple), Coefficient (pink)
- Right side: Silver amount with 💰 icon
- Click avatar opens player detail modal

### Main View (江湖)
- Battle area: Level, Boss HP bar, Time remaining, Challenge button
- Combat stats: Requirement, Current combat power, Damage
- Equipment slots display (10 slots)
- Equipped martial arts display (5 slots)

### Martial Arts View (武学)
- 5 category tabs: 兵器, 拳脚, 暗器, 内功, 轻功
- Left: Martial arts list (sorted by quality)
- Right: Selected martial art details, Equip/Unequip buttons, Upgrade button

### Market View (坊市)
- 5 category tabs: 兵器, 拳掌, 暗器, 防具, 武学
- Item cards: Icon, Name, Quality, Price, Attributes, Buy button

### Industry View (产业)
- 4 industry cards: Name, Level, Income/s, Description, Upgrade button
- Total income display at bottom

### Inventory View (行囊)
- 5 filter tabs: 全部, 武器, 防具, 饰品, 其他
- Left: Item list (equipped items first, sorted by quality)
- Right: Selected item details, Equip/Unequip, Sell buttons

## Color Palette

| Usage | Color |
|-------|-------|
| Background | #1a1a2e |
| Card Background | #16213e |
| Attack | #e94560 |
| Defense | #3b9dfe |
| Dodge | #5fb344 |
| Combat Power | #a855f7 |
| Silver | #f59e0b |

## Key Files Reference

- `src/main.js:42` - Game class initialization
- `src/main.js:138` - Main game loop
- `src/player.js:196` - Combat power calculation
- `src/player.js:253` - Battle system
- `src/equipment.js:138` - Equipment/inventory sync
- `src/martialArts.js:99` - Martial art upgrade
- `src/industry.js:51` - Industry income calculation (updated: 每10级翻倍，每级+2)
- `src/ui.js:154` - UI rendering pipeline
