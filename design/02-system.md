# 2. 核心系统设计

## 2.1 数据结构

### 玩家数据 (Player)

```javascript
{
  name: string,           // 侠客名字，默认"侠客"
  gender: string,         // 性别: male | female
  avatarIndex: number,    // 头像索引（0-63）
  silver: number,         // 银两，货币
  crit: number,           // 暴击率（默认5）
  critDamage: number,     // 暴击伤害（默认1.5）

  // 天赋数据
  talent: object | null, // martial_genius | lucky_boy | rich_boss

  // 出身数据
  origin: object | null,  // commoner | merchant | martial_family

  equipment: {            // 装备
    weapon: Equipment,    // 兵器
    fist: Equipment,      // 拳掌
    hidden: Equipment,    // 暗器
    head: Equipment,     // 头部
    chest: Equipment,    // 上身
    legs: Equipment,     // 下身
    feet: Equipment,    // 脚部
    necklace: Equipment, // 项链
    ring: Equipment     // 戒指
  },

  equippedMartialArts: {  // 当前装备的武学
    weapon: MartialArt,   // 兵器武学
    fist: MartialArt,     // 拳脚武学
    hidden: MartialArt,   // 暗器武学
    internal: MartialArt, // 内功
    lightness: MartialArt // 轻功
  },

  // 战斗系统数据
  battle: {
    level: number,              // 当前关卡
    maxUnlockedLevel: number,   // 最高通关关卡
    bossHp: number,            // BOSS当前血量
    maxBossHp: number,         // BOSS最大血量
    timeLeft: number,           // 剩余时间（秒）
    battleTime: number,         // 战斗已进行时间（秒）
    state: string,              // 战斗状态: idle, fighting, win, lose
    lastUpdate: number,         // 上次更新时间
    isLooping: boolean,         // 是否处于循环模式
    logs: array,               // 战斗日志数组
    lastAttackTime: number      // 上次攻击的时间
  },

  // 游历系统数据
  travel: {
    currentArea: string,       // 当前区域ID
    visitedAreas: array,        // 已访问区域列表
    moveCount: number          // 移动次数
  },

  lastSaveTime: number         // 上次保存时间戳
}
```

### 装备数据 (Equipment)

```javascript
{
  id: string,            // 唯一ID
  name: string,          // 装备名称
  quality: string,      // 品质：novice|refined|epic|legendary|divine
  slot: string,         // 槽位：weapon|fist|hidden|head|chest|legs|feet|necklace|ring
  baseAttrs: {          // 基础属性
    attack: number,
    defense: number,
    dodge: number
  },
  affixes: [           // 词条数组
    {
      type: string,    // prefix | suffix
      name: string,    // 词条名称
      attr: string,    // 属性名
      value: number   // 属性值
    }
  ],
  attrs: {             // 总属性（基础+词条）
    attack: number,
    defense: number,
    dodge: number
  }
}
```

### 武学数据 (MartialArt)

```javascript
{
  id: string,            // 唯一ID
  name: string,          // 武学名称
  description: string,   // 描述
  category: string,      // 分类：weapon|fist|hidden|internal|lightness
  quality: string,       // 品质：novice|refined|epic|legendary|divine
  level: number,         // 武学等级，初始1
  attrs: {              // 属性加成
    attack: number,      // 攻击力
    defense: number,    // 防御力
    dodge: number,      // 回避
    physique: number    // 根骨
  },
  isEquipped: boolean   // 是否已装备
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
