// 工具函数模块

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
  weapon: { name: '兵器', icon: '⚔' },
  fist: { name: '拳掌', icon: '👊' },
  hidden: { name: '暗器', icon: '🗡' },
  armor: { name: '防具', icon: '🛡' },
  accessory: { name: '饰品', icon: '💍' }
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

// 装备名称
const EQUIP_NAMES = {
  weapon: ['木剑', '铁剑', '钢剑', '银剑', '金剑', '倚天剑', '屠龙刀', '轩辕剑'],
  fist: ['布拳套', '皮手套', '铁手套', '银手镯', '金护臂', '天蚕手套', '软猬手套', '金丝手套'],
  hidden: ['飞镖', '飞刀', '飞针', '袖箭', '铁蒺藜', '孔雀翎', '暴雨梨花针', '天魔针'],
  armor: ['布衣', '皮甲', '铁甲', '银甲', '金甲', '天蚕衣', '软猬甲', '金丝甲'],
  accessory: ['戒指', '玉佩', '护符', '项链', '手镯', '令牌', '宝石', '灵珠']
};

// 武学名称
const MARTIAL_ART_NAMES = {
  weapon: ['基础剑术', '狂风刀法', '八卦游龙掌', '太极剑', '九阴真经', '六脉神剑', '降龙十八掌', '葵花宝典'],
  fist: ['基础拳法', '太祖长拳', '七伤拳', '铁砂掌', '摧心掌', '液化拳', '太极拳', '八荒六合功'],
  hidden: ['暗器基础', '满天花雨', '漫天花雨', '飞花摘叶', '天女散花', '万箭齐发', '星河倒影', '天外飞仙'],
  internal: ['吐纳功', '易筋经', '九阳神功', '北冥神功', '吸星大法', '太玄经', '神照经', '混天功'],
  lightness: ['轻功基础', '梯云纵', '凌波微步', '神行百变', '踏雪无痕', '缩地成寸', '纵意登仙', '逍遥游']
};

// 根据品质获取属性倍数
function getQualityMultiplier(quality) {
  return QUALITY_MULTIPLIERS[quality] || 1;
}

// 生成装备
export function generateEquipment(slot, quality) {
  const multiplier = getQualityMultiplier(quality);
  const base = BASE_ATTRS[slot] || { attack: 0, defense: 0, dodge: 0 };
  const names = EQUIP_NAMES[slot] || ['装备'];

  return {
    id: generateId(),
    name: names[Math.floor(Math.random() * names.length)],
    quality: quality,
    slot: slot,
    attrs: {
      attack: Math.floor(base.attack * multiplier),
      defense: Math.floor(base.defense * multiplier),
      dodge: Math.floor(base.dodge * multiplier)
    }
  };
}

// 生成武学
export function generateMartialArt(category, quality) {
  const multiplier = getQualityMultiplier(quality);
  const base = MARTIAL_ART_BASE_ATTRS[category] || { attack: 0, defense: 0, dodge: 0, physique: 0 };
  const names = MARTIAL_ART_NAMES[category] || ['武学'];

  return {
    id: generateId(),
    name: names[Math.floor(Math.random() * names.length)],
    category: category,
    quality: quality,
    level: 1,
    attrs: {
      attack: Math.floor(base.attack * multiplier),
      defense: Math.floor(base.defense * multiplier),
      dodge: Math.floor(base.dodge * multiplier),
      physique: Math.floor(base.physique * multiplier)
    },
    isEquipped: false
  };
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
  try {
    const data = tt.getStorageSync(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (e) {
    console.error('读取数据失败:', e);
    return defaultValue;
  }
}
