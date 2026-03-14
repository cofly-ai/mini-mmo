# 2. 核心系统设计

## 2.1 数据结构

### 玩家数据 (Player)

```javascript
{
  name: string,           // 侠客名字，默认"侠客"
  silver: number,         // 银两，货币
  equipment: {            // 装备
    weapon: Equipment,    // 兵器
    fist: Equipment,      // 拳掌
    hidden: Equipment,    // 暗器
    armor: Equipment,     // 防具
    accessory: Equipment  // 饰品
  },
  equippedMartialArts: {  // 当前装备的武学
    weapon: MartialArt,   // 兵器武学（关联兵器装备）
    fist: MartialArt,     // 拳脚武学（关联拳掌装备）
    hidden: MartialArt,   // 暗器武学（关联暗器装备）
    internal: MartialArt, // 内功
    lightness: MartialArt // 轻功
  },
  inventory: [Item],      // 背包物品
  lastSaveTime: number    // 上次保存时间戳
}
```

### 装备数据 (Equipment)

```javascript
{
  id: string,            // 唯一ID
  name: string,          // 装备名称
  quality: string,       // 品质：white|green|blue|purple|orange
  slot: string,         // 槽位：weapon|fist|hidden|armor|accessory
  martialArtId: string, // 关联的武学ID
  attrs: {              // 属性加成
    attack: number,
    defense: number,
    dodge: number
  }
}
```

### 物品数据 (Item)

```javascript
{
  id: string,            // 唯一ID
  name: string,          // 物品名称
  type: string,          // 类型：equipment|martial_art
  slot: string,          // 装备槽位
  quality: string,       // 品质
  martialArtId: string,  // 关联武学ID
  attrs: {},             // 属性
  count: number          // 数量
}
```

### 武学数据 (MartialArt)

```javascript
{
  id: string,            // 唯一ID
  name: string,          // 武学名称
  category: string,      // 分类：weapon|fist|hidden|internal|lightness
  quality: string,       // 品质
  level: number,         // 武学等级，初始1
  attrs: {              // 属性加成
    attack: number,      // 攻击力（兵器、拳脚、暗器主属性）
    defense: number,    // 防御力（内功主属性）
    dodge: number,      // 回避（轻功主属性）
    physique: number    // 根骨（升级额外获得，数值等于主属性）
  },
  isEquipped: boolean   // 是否已装备
}
```

## 2.2 核心模块架构

| 模块 | 职责 | 关键类/函数 |
|------|------|-------------|
| Game | 游戏主循环、逻辑协调 | `Game` class |
| PlayerManager | 玩家数据管理、战力计算 | `PlayerManager` class |
| EquipmentSystem | 装备生成、穿戴、属性加成 | `EquipmentSystem` class |
| MartialArtsSystem | 武学系统（学习、装备） | `MartialArtsSystem` class |
| UIManager | 界面渲染 | `UIManager` class |
| RankManager | 排行榜接入 | `RankManager` class |

## 2.3 全局数据规范

**数据引用原则**：

- 所有共享配置数据（如品质成长率、品质颜色、品质名称等）必须从统一的 `data/*.js` 模块导出
- 业务逻辑模块（如 `player.js`）和 UI 模块（如 `martialArtsView.js`）必须从同一数据源导入引用
- 禁止在多个文件中重复定义相同的配置数据

**示例**：

```javascript
// src/data/martialArtsDB.js
export const growthRates = {
  novice: 0.01,
  refined: 0.02,
  epic: 0.03,
  legendary: 0.04,
  divine: 0.05
};

// src/player.js - 从数据库导入
import { growthRates } from './data/martialArtsDB';

// src/ui/martialArtsView.js - 从数据库导入（与player.js保持一致）
import { growthRates } from '../data/martialArtsDB';
```
