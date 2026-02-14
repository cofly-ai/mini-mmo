// 武侠装备名称数据库
// 按品质分类，每种品质对应具体的装备名称

// ==================== 品质定义 ====================

export const QUALITY_ORDER = ['novice', 'refined', 'epic', 'legendary', 'divine'];

export const QUALITY_NAMES = {
  novice: '凡品',
  refined: '精品',
  epic: '珍品',
  legendary: '极品',
  divine: '神品'
};

// ==================== 武器 - 刀剑类 ====================

export const WEAPON_NAMES = {
  novice: ['竹剑', '木剑', '铁剑', '钢剑', '长剑', '木刀', '铁刀', '钢刀', '朴刀', '大刀'],
  refined: ['青锋剑', '银光剑', '龙泉剑', '太阿剑', '湛卢剑', '雁翎刀', '斩马刀', '青龙刀', '九环刀', '金丝大环刀'],
  epic: ['紫郢剑', '赤霄剑', '干将剑', '莫邪剑', '七星剑', '血刀', '冷月刀', '霸刀', '狂风刀', '奔雷刀'],
  legendary: ['倚天剑', '屠龙剑', '君子剑', '淑女剑', '玄铁剑', '屠龙刀', '绝刀', '天刀', '虎刀', '龙刀'],
  divine: ['孤独九剑', '六脉神剑', '太极剑', '辟邪剑', '玉女素心剑', '血刀经', '圆月弯刀', '割鹿刀', '神刀斩', '如意天机']
};

// ==================== 武器 - 拳掌类 ====================

export const FIST_NAMES = {
  novice: ['布拳套', '皮手套', '麻手套', '绳手套', '棉手套'],
  refined: ['铁手套', '钢拳套', '金刚拳套', '霹雳手套', '雷电拳套'],
  epic: ['天蚕手套', '寒铁拳套', '玄冰手套', '烈焰手套', '九阴手套'],
  legendary: ['金刚不坏手套', '软猬手套', '北极寒光手套', '南帝烈焰手套', '七伤拳套'],
  divine: ['九阴真经手套', '易筋经手套', '洗髓经手套', '神照经手套', '先天功手套']
};

// ==================== 武器 - 暗器类 ====================

export const HIDDEN_NAMES = {
  novice: ['飞镖', '飞刀', '飞针', '飞蝗石', '袖箭'],
  refined: ['铁蒺藜', '梅花镖', '金钱镖', '柳叶飞刀', '毒砂'],
  epic: ['孔雀翎', '暴雨梨花针', '天魔针', '追魂钉', '无常夺命针'],
  legendary: ['生死符', '含沙射影', '阴阳透骨钉', '五毒神针', '天罗地网'],
  divine: ['小李飞刀', '孔雀翎王', '千机弩', '天机神针', '如意袖箭']
};

// ==================== 防具 - 头部 ====================

export const HEAD_NAMES = {
  novice: ['头巾', '布帽', '皮帽', '毡帽', '斗笠'],
  refined: ['铁盔', '银冠', '金冠', '玉冠', '锦绣冠'],
  epic: ['天蚕帽', '软猬帽', '七星帽', '九宫帽', '太乙帽'],
  legendary: ['紫金冠', '白金盔', '龙鳞帽', '凤羽冠', '天魔帽'],
  divine: ['金刚不坏冠', '先天无极冠', '混元金冠', '太极天元冠', '九转灵童帽']
};

// ==================== 防具 - 上身 ====================

export const CHEST_NAMES = {
  novice: ['布衣', '麻衣', '皮甲', '铁甲', '棉甲'],
  refined: ['银甲', '金甲', '鳞甲', '锁子甲', '连环甲'],
  epic: ['天蚕衣', '软猬甲', '金丝甲', '玄冰甲', '烈焰甲'],
  legendary: ['紫金宝甲', '白金战甲', '龙鳞甲', '凤羽衣', '天魔甲'],
  divine: ['金刚不坏甲', '先天无极甲', '混元金甲', '太极天元甲', '九转灵宝甲']
};

// ==================== 防具 - 下身 ====================

export const LEGS_NAMES = {
  novice: ['布裤', '麻裤', '皮裤', '铁裤', '棉裤'],
  refined: ['银裤', '金裤', '鳞裤', '锁腿', '连环裤'],
  epic: ['天蚕裤', '软猬裤', '金丝裤', '玄冰裤', '烈焰裤'],
  legendary: ['紫金护腿', '白金护腿', '龙鳞裤', '凤羽裤', '天魔裤'],
  divine: ['金刚不坏腿', '先天无极腿', '混元金腿', '太极天元腿', '九转灵护腿']
};

// ==================== 防具 - 脚部 ====================

export const FEET_NAMES = {
  novice: ['布鞋', '麻鞋', '草鞋', '皮靴', '棉靴'],
  refined: ['铁靴', '银靴', '金靴', '鳞靴', '风火靴'],
  epic: ['天蚕靴', '凌波靴', '登云靴', '追风靴', '逐日靴'],
  legendary: ['紫金靴', '白云靴', '龙影靴', '凤翅靴', '天魔靴'],
  divine: ['金刚不坏靴', '先天无极靴', '混元金靴', '太极天元靴', '九转凌天靴']
};

// ==================== 饰品 - 项链 ====================

export const NECKLACE_NAMES = {
  novice: ['木项链', '绳项链', '石项链', '贝项链', '骨项链'],
  refined: ['银项链', '铜项链', '玉项链', '珍珠项链', '珊瑚项链'],
  epic: ['宝石项链', '翡翠项链', '水晶项链', '玛瑙项链', '璇玑项链'],
  legendary: ['灵珠项链', '神珠项链', '龙珠项链', '凤珠项链', '天珠项链'],
  divine: ['金刚舍利', '先天灵珠', '混元灵宝', '太极天珠', '九转灵童链']
};

// ==================== 饰品 - 戒指 ====================

export const RING_NAMES = {
  novice: ['木戒指', '骨戒指', '石戒指', '铜戒指', '铁戒指'],
  refined: ['银戒指', '金戒指', '玉戒指', '宝石戒指', '翡翠戒指'],
  epic: ['灵珠戒指', '神珠戒指', '龙鳞戒指', '凤羽戒指', '天机戒指'],
  legendary: ['天蚕戒指', '北极寒光', '南帝烈焰', '东邪碧火', '西毒蓝冰'],
  divine: ['金刚戒指', '先天戒指', '混元戒指', '太极戒指', '九转灵戒']
};

// ==================== 装备数据库索引 ====================

// 按槽位索引
export const EQUIP_BY_SLOT = {
  weapon: WEAPON_NAMES,
  fist: FIST_NAMES,
  hidden: HIDDEN_NAMES,
  head: HEAD_NAMES,
  chest: CHEST_NAMES,
  legs: LEGS_NAMES,
  feet: FEET_NAMES,
  necklace: NECKLACE_NAMES,
  ring1: RING_NAMES,
  ring2: RING_NAMES
};

// 通用武器槽位映射
export const WEAPON_SLOTS = ['weapon', 'fist', 'hidden'];
export const ARMOR_SLOTS = ['head', 'chest', 'legs', 'feet'];
export const ACCESSORY_SLOTS = ['necklace', 'ring1', 'ring2'];

// ==================== 基础属性配置 ====================

// 武器基础属性（侧重攻击）
export const WEAPON_BASE_ATTRS = {
  weapon: { attack: 10, defense: 2, dodge: 2 },
  fist: { attack: 8, defense: 3, dodge: 3 },
  hidden: { attack: 15, defense: 0, dodge: 2 }
};

// 防具基础属性（侧重防御）
export const ARMOR_BASE_ATTRS = {
  head: { attack: 1, defense: 8, dodge: 3 },
  chest: { attack: 2, defense: 12, dodge: 2 },
  legs: { attack: 1, defense: 8, dodge: 3 },
  feet: { attack: 1, defense: 6, dodge: 5 }
};

// 饰品基础属性（侧重回避）
export const ACCESSORY_BASE_ATTRS = {
  necklace: { attack: 2, defense: 2, dodge: 8 },
  ring: { attack: 3, defense: 3, dodge: 6 }
};

// 品质属性倍数
export const QUALITY_MULTIPLIERS = {
  novice: 1,
  refined: 2,
  epic: 4,
  legendary: 8,
  divine: 16
};

// ==================== 工具函数 ====================

// 获取指定槽位和品质的随机装备名称
export function getRandomEquipName(slot, quality) {
  const namePool = EQUIP_BY_SLOT[slot];
  if (!namePool || !namePool[quality]) {
    return '装备';
  }

  const names = namePool[quality];
  return names[Math.floor(Math.random() * names.length)];
}

// 获取基础属性
export function getBaseAttrs(slot) {
  if (WEAPON_SLOTS.includes(slot)) {
    return WEAPON_BASE_ATTRS[slot] || { attack: 10, defense: 2, dodge: 2 };
  } else if (ARMOR_SLOTS.includes(slot)) {
    return ARMOR_BASE_ATTRS[slot] || { attack: 2, defense: 10, dodge: 2 };
  } else if (ACCESSORY_SLOTS.includes(slot)) {
    return ACCESSORY_BASE_ATTRS[slot] || { attack: 2, defense: 2, dodge: 10 };
  }
  return { attack: 5, defense: 5, dodge: 5 };
}
