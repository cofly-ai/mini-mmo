# 8. 统一界面配色规范

## 8.1 属性颜色

游戏中所有界面使用的属性颜色保持统一：

| 属性 | 颜色代码 | 用途 |
|------|----------|------|
| 攻击力 | #E94560 | 攻击相关数值 |
| 防御力 | #3B9DFE | 防御相关数值 |
| 回避 | #5FB344 | 回避/闪避相关数值 |
| 根骨 | #00FFE1 | 根骨属性 |
| 战力 | #FFFFFF | 总战力（白色）|
| 攻速 | #FF69B4 | 战斗系数（粉色）|
| 暴击 | #FFD700 | 暴击率（金黄色）|
| 爆伤 | #FFA500 | 暴击伤害（橙色）|
| 掉落 | #50C878 | 物品掉落加成（翡翠绿）|
| 银两 | #FFD700 | 银两加成（金色）|

## 8.2 界面背景色

| 名称 | 颜色代码 | 用途 |
|------|----------|------|
| 主背景 | #1a1a2e | 游戏主背景 |
| 卡片背景 | #16213e | 卡片、面板背景 |
| 面板背景 | #2D231E | 卡片、弹层背景 |
| 深色背景 | #120D0B | 选中项、强调区域 |

## 8.3 文字色

| 名称 | 颜色代码 | 用途 |
|------|----------|------|
| 主文字 | #E1E1E1 | 主要文字内容 |
| 次要文字 | #8C7F73 | 辅助说明、时间戳 |
| 暗色文字 | #5A5A5A | 日志时间戳 |

## 8.4 强调色

| 名称 | 颜色代码 | 用途 |
|------|----------|------|
| 主强调 | #C43A3A | 血条、按钮背景、失败状态 |
| 亮强调 | #E94560 | 悬停、选中状态 |
| 成功/产出 | #5FB344 | 胜利状态、收入显示 |
| 金色 | #CDB089 | 战力图标、银两、关卡标题、按钮边框 |
| 系数/高亮 | #FF69B4 | 战斗系数显示 |
| 紫色 | #A855F7 | 武学格子发光 |
| 蓝色 | #3B9DFE | 防御属性、珍品品质 |

## 8.5 品质颜色

| 品质 | 颜色代码 | 用途 |
|------|----------|------|
| 凡品 | #BFBFBF | 最低品质装备 |
| 精品 | #5FB344 | 绿色品质 |
| 珍品 | #3B9DFE | 蓝色品质 |
| 极品 | #A855F7 | 紫色品质 |
| 神品 | #CDB089 | 金色品质（古铜金）|

## 8.6 战斗特效

| 名称 | 颜色代码 | 用途 |
|------|----------|------|
| 亮蓝色 | #6AE7FB | 战斗特效动画 |

## 8.7 日志颜色

| 名称 | 颜色代码 | 用途 |
|------|----------|------|
| 时间戳 | #5A5A5A | 日志时间 |
| 高亮强调 | #FFD700 | 日志中的重要信息 |

## 8.8 统一配色使用规范

**所有界面渲染属性颜色时，必须使用 `ATTR_COLORS` 工具类（定义于 `src/utils.js`），禁止硬编码颜色值。**

使用方式：
```javascript
import { ATTR_COLORS } from '../utils';

// 在渲染代码中使用
ctx.fillStyle = ATTR_COLORS.attack;    // 攻击颜色
ctx.fillStyle = ATTR_COLORS.defense;   // 防御颜色
ctx.fillStyle = ATTR_COLORS.dodge;     // 回避颜色
ctx.fillStyle = ATTR_COLORS.physique;   // 根骨颜色
ctx.fillStyle = ATTR_COLORS.combatPower; // 战力颜色
ctx.fillStyle = ATTR_COLORS.attackSpeed; // 攻速颜色
ctx.fillStyle = ATTR_COLORS.crit;       // 暴击颜色
ctx.fillStyle = ATTR_COLORS.critDamage; // 爆伤颜色
ctx.fillStyle = ATTR_COLORS.dropBonus;  // 掉落颜色
ctx.fillStyle = ATTR_COLORS.silverBonus; // 银两颜色
```

**涉及的文件范围**：
- `src/ui.js` - 玩家详情弹层
- `src/ui/battlePanel.js` - 战斗面板
- `src/ui/martialArtsView.js` - 武学界面
- `src/ui/inventoryView.js` - 行囊界面
- `src/ui/detailedAttrCard.js` - 详细属性卡片
- `src/ui/createCharacterView.js` - 创建角色界面
