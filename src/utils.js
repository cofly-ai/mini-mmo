// 工具函数模块

// 导入武学数据库
import { martialArts as martialArtsDB } from './data/martialArtsDB';

// 格式化数字
export function formatNumber(num) {
  if (num >= 1e8) {
    return (num / 1e8).toFixed(2) + '亿';
  } else if (num >= 1e4) {
    return (num / 1e4).toFixed(2) + '万';
  }
  return Math.floor(num).toString();
}

// 生成随机ID
export function generateId() {
  return 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// 装备槽位配置
export const EQUIP_SLOTS = {
  // 武器
  weapon: { name: '兵器', icon: '⚔' },
  fist: { name: '拳掌', icon: '👊' },
  hidden: { name: '暗器', icon: '🗡' },
  // 防具
  head: { name: '头部', icon: '⛑' },
  chest: { name: '上身', icon: '🛡' },
  legs: { name: '下身', icon: '👖' },
  feet: { name: '脚部', icon: '👢' },
  // 饰品
  necklace: { name: '项链', icon: '📿' },
  ring: { name: '戒指', icon: '💍' }
};

// 武学分类配置
export const MARTIAL_ART_CATEGORIES = {
  weapon: { name: '兵器', mainAttr: 'attack' },
  fist: { name: '拳脚', mainAttr: 'attack' },
  hidden: { name: '暗器', mainAttr: 'attack' },
  internal: { name: '内功', mainAttr: 'defense' },
  lightness: { name: '轻功', mainAttr: 'dodge' }
};

// 装备品质颜色
export const QUALITY_COLORS = {
  novice: '#BFBFBF',
  refined: '#5FB344',
  epic: '#3B9DFE',
  legendary: '#A855F7',
  divine: '#F59E0B'
};

// 属性颜色（统一界面配色）
export const ATTR_COLORS = {
  attack: '#E94560',      // 攻击（红色）
  defense: '#3B9DFE',     // 防御（蓝色）
  dodge: '#5FB344',       // 回避/闪避（绿色）
  physique: '#00FFE1',    // 根骨（青色）
  combatPower: '#FFFFFF', // 战力（白色）
  attackSpeed: '#FF69B4', // 攻速（粉色）
  crit: '#FFD700',        // 暴击（金黄色）
  critDamage: '#FFA500',  // 爆伤（橙色）
  power: '#CDB089',       // 战力（金色）
  dropBonus: '#50C878',   // 掉落（翡翠绿）
  silverBonus: '#FFD700'   // 银两（金色）
};

// 装备品质名称
export const QUALITY_NAMES = {
  novice: '凡品',
  refined: '精品',
  epic: '珍品',
  legendary: '极品',
  divine: '神品'
};

// 品质数组（用于遍历）
export const QUALITIES = ['novice', 'refined', 'epic', 'legendary', 'divine'];

// 装备槽位名称
export const SLOT_NAMES = {
  weapon: '兵器',
  fist: '拳掌',
  hidden: '暗器',
  armor: '防具',
  accessory: '饰品'
};

// 武学分类名称
export const CATEGORY_NAMES = {
  weapon: '兵器',
  fist: '拳脚',
  hidden: '暗器',
  internal: '内功',
  lightness: '轻功'
};

// 产业类型
export const INDUSTRY_TYPES = {
  inn: { name: '客栈' },
  restaurant: { name: '酒楼' },
  pawnshop: { name: '当铺' },
  musicHall: { name: '乐坊' }
};

// 产业升级道具（按品质）
export const INDUSTRY_ITEMS = {
  inn: {
    novice: '木材',
    refined: '砖瓦',
    epic: '桌椅',
    legendary: '客房',
    divine: '招牌'
  },
  restaurant: {
    novice: '食材',
    refined: '调料',
    epic: '餐具',
    legendary: '佳酿',
    divine: '玉液'
  },
  pawnshop: {
    novice: '抵押',
    refined: '珠宝',
    epic: '古玩',
    legendary: '契约',
    divine: '天机'
  },
  musicHall: {
    novice: '乐器',
    refined: '舞谱',
    epic: '舞衣',
    legendary: '脂粉',
    divine: '花灯'
  }
};

// 品质属性倍数
const QUALITY_MULTIPLIERS = {
  novice: 1,
  refined: 2,
  epic: 4,
  legendary: 8,
  divine: 16
};

// 基础属性
const BASE_ATTRS = {
  weapon: { attack: 10, defense: 0, dodge: 0 },
  fist: { attack: 8, defense: 0, dodge: 0 },
  hidden: { attack: 12, defense: 0, dodge: 0 },
  armor: { attack: 0, defense: 15, dodge: 0 },
  accessory: { attack: 5, defense: 5, dodge: 5 }
};

// 武学基础属性（初始等级1的属性）
const MARTIAL_ART_BASE_ATTRS = {
  weapon: { attack: 5, defense: 0, dodge: 0, physique: 5 },
  fist: { attack: 5, defense: 0, dodge: 0, physique: 5 },
  hidden: { attack: 5, defense: 0, dodge: 0, physique: 5 },
  internal: { attack: 0, defense: 8, dodge: 0, physique: 8 },
  lightness: { attack: 0, defense: 0, dodge: 5, physique: 5 }
};

// 品质每次升级增加的数值
const UPGRADE_INCREASE = {
  novice: 1,
  refined: 1,
  epic: 2,
  legendary: 2,
  divine: 3
};

// 升级基础银两消耗
const UPGRADE_BASE_COST = 100;

// 获取武学主属性名
export function getMartialArtMainAttr(category) {
  const mainAttrs = {
    weapon: 'attack',
    fist: 'attack',
    hidden: 'attack',
    internal: 'defense',
    lightness: 'dodge'
  };
  return mainAttrs[category] || 'attack';
}

// 计算武学升级银两消耗
export function calcUpgradeCost(level, quality) {
  return Math.floor(UPGRADE_BASE_COST * Math.pow(level, 1.5));
}

// 计算升级增加的数值
export function getUpgradeIncrease(quality) {
  return UPGRADE_INCREASE[quality] || 1;
}

// 导入装备数据库
import { getRandomEquipName, getBaseAttrs, QUALITY_MULTIPLIERS } from './data/equipmentDB';

// 导入词缀系统
import { generateAffixes } from './data/affixes';

// 装备槽位分组
const SLOT_GROUPS = {
  weapon: ['sword', 'blade', 'fist', 'hidden'],
  armor: ['head', 'chest', 'legs', 'feet'],
  accessory: ['necklace', 'ring']
};

// 根据品质获取属性倍数
function getQualityMultiplier(quality) {
  return QUALITY_MULTIPLIERS[quality] || 1;
}

// 生成装备
export function generateEquipment(slot, quality) {
  const multiplier = getQualityMultiplier(quality);
  const base = getBaseAttrs(slot);

  // 获取随机名称
  const name = getRandomEquipName(slot, quality);

  // 基础属性
  const baseAttrs = {
    attack: Math.floor(base.attack * multiplier),
    defense: Math.floor(base.defense * multiplier),
    dodge: Math.floor(base.dodge * multiplier)
  };

  // 生成词缀
  const affixes = generateAffixes(quality, slot);

  // 计算词缀属性加成
  const affixBonus = { attack: 0, defense: 0, dodge: 0 };
  affixes.forEach(affix => {
    if (affix.attr === 'attack') {
      affixBonus.attack += affix.value;
    } else if (affix.attr === 'defense') {
      affixBonus.defense += affix.value;
    } else if (affix.attr === 'dodge') {
      affixBonus.dodge += affix.value;
    }
  });

  // 总属性 = 基础属性 + 词缀加成
  const totalAttrs = {
    attack: baseAttrs.attack + affixBonus.attack,
    defense: baseAttrs.defense + affixBonus.defense,
    dodge: baseAttrs.dodge + affixBonus.dodge
  };

  return {
    id: generateId(),
    name: name,
    quality: quality,
    slot: slot,
    baseAttrs: baseAttrs,
    affixes: affixes,
    attrs: totalAttrs
  };
}

// 获取装备槽位列表
export function getEquipSlots() {
  return ['weapon', 'fist', 'hidden', 'head', 'chest', 'legs', 'feet', 'necklace', 'ring'];
}

// 判断槽位是否属于某类型
export function isSlotType(slot, type) {
  return SLOT_GROUPS[type]?.includes(slot) || false;
}

// 从数据库获取武学数据
function getMartialArtFromDB(category, quality) {
  const dbCategory = martialArtsDB[category];
  if (!dbCategory) return null;

  const dbQuality = dbCategory[quality];
  if (!dbQuality || dbQuality.length === 0) return null;

  // 随机选择一个
  const dbData = dbQuality[Math.floor(Math.random() * dbQuality.length)];
  return dbData;
}

// 生成武学（使用数据库）
export function generateMartialArt(category, quality, useDB = true) {
  const multiplier = getQualityMultiplier(quality);
  const categoryBase = MARTIAL_ART_BASE_ATTRS[category] || { attack: 0, defense: 0, dodge: 0, physique: 0 };

  // 优先从数据库获取
  let name = '武学';
  let dbBaseAttrs = null;
  let description = '';

  if (useDB) {
    const dbData = getMartialArtFromDB(category, quality);
    if (dbData) {
      name = dbData.name;
      dbBaseAttrs = dbData.baseAttrs;
      description = dbData.description || '';
    }
  }

  // 合并属性：数据库提供的属性优先，否则使用分类默认值
  const baseAttrs = {
    attack: (dbBaseAttrs?.attack ?? categoryBase.attack),
    defense: (dbBaseAttrs?.defense ?? categoryBase.defense),
    dodge: (dbBaseAttrs?.dodge ?? categoryBase.dodge),
    physique: (dbBaseAttrs?.physique ?? categoryBase.physique)
  };

  return {
    id: generateId(),
    name: name,
    description: description,
    category: category,
    quality: quality,
    level: 1,
    attrs: {
      attack: Math.floor(baseAttrs.attack * multiplier),
      defense: Math.floor(baseAttrs.defense * multiplier),
      dodge: Math.floor(baseAttrs.dodge * multiplier),
      physique: Math.floor(baseAttrs.physique * multiplier)
    },
    isEquipped: false
  };
}

// 生成初始武学（每个分类一个novice）
export function generateStarterMartialArts() {
  const categories = ['weapon', 'fist', 'hidden', 'internal', 'lightness'];
  const results = [];

  categories.forEach(category => {
    // 每个分类生成一本novice武学
    const noviceMa = generateMartialArt(category, 'novice', true);
    noviceMa.isEquipped = true;
    results.push(noviceMa);
  });

  return results;
}

// 保存数据到本地存储
export function saveData(key, data) {
  try {
    tt.setStorageSync(key, JSON.stringify(data));
  } catch (e) {
    console.error('保存数据失败:', e);
  }
}

// 从本地存储读取数据
export function loadData(key, defaultValue = null) {
  const maxRetries = 3;
  const retryDelay = 50;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const data = tt.getStorageSync(key);
      // 如果数据存在且有效（不是 null/undefined/空字符串），则解析返回
      if (data !== null && data !== undefined && data !== '') {
        return JSON.parse(data);
      }
      // 如果是空值，说明没有存档，返回默认值
      return defaultValue;
    } catch (e) {
      console.warn(`读取数据失败 (尝试 ${attempt + 1}/${maxRetries}):`, e);
      // 如果是最后一次尝试，返回默认值
      if (attempt === maxRetries - 1) {
        console.error('读取数据最终失败:', e);
        return defaultValue;
      }
      // 否则短暂延迟后重试
      const start = Date.now();
      while (Date.now() - start < retryDelay) { /* busy wait */ }
    }
  }
  return defaultValue;
}
