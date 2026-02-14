// 词缀数据库
// 参考暗黑破坏神/POE体系设计

// 属性类型
export const ATTR_TYPES = {
  ATTACK: 'attack',
  DEFENSE: 'defense',
  DODGE: 'dodge'
};

// 词缀类型
export const AFFIX_TYPES = {
  PREFIX: 'prefix',
  SUFFIX: 'suffix'
};

// 前缀词缀池（按属性类型分类）
export const PREFIX_AFFIXES = {
  // 攻击型前缀
  attack: [
    // 力量型
    { name: '刚猛', attr: ATTR_TYPES.ATTACK, value: 5, weight: 10 },
    { name: '威猛', attr: ATTR_TYPES.ATTACK, value: 8, weight: 8 },
    { name: '猛烈', attr: ATTR_TYPES.ATTACK, value: 12, weight: 6 },
    { name: '狂暴', attr: ATTR_TYPES.ATTACK, value: 18, weight: 4 },
    { name: '毁灭', attr: ATTR_TYPES.ATTACK, value: 25, weight: 2 },
    // 技巧型
    { name: '精准', attr: ATTR_TYPES.ATTACK, value: 4, weight: 10 },
    { name: '锋利', attr: ATTR_TYPES.ATTACK, value: 7, weight: 8 },
    { name: '锐利', attr: ATTR_TYPES.ATTACK, value: 10, weight: 6 },
    { name: '穿刺', attr: ATTR_TYPES.ATTACK, value: 15, weight: 4 },
    { name: '破甲', attr: ATTR_TYPES.ATTACK, value: 20, weight: 2 },
    // 元素攻击
    { name: '炽热', attr: ATTR_TYPES.ATTACK, value: 6, weight: 8 },
    { name: '冰霜', attr: ATTR_TYPES.ATTACK, value: 6, weight: 8 },
    { name: '雷鸣', attr: ATTR_TYPES.ATTACK, value: 6, weight: 8 },
    { name: '毒液', attr: ATTR_TYPES.ATTACK, value: 6, weight: 8 },
    { name: '烈焰', attr: ATTR_TYPES.ATTACK, value: 10, weight: 5 },
    { name: '寒冰', attr: ATTR_TYPES.ATTACK, value: 10, weight: 5 },
    { name: '闪电', attr: ATTR_TYPES.ATTACK, value: 10, weight: 5 },
    { name: '剧毒', attr: ATTR_TYPES.ATTACK, value: 10, weight: 5 },
  ],
  // 防御型前缀
  defense: [
    // 护甲型
    { name: '坚固', attr: ATTR_TYPES.DEFENSE, value: 5, weight: 10 },
    { name: '厚重', attr: ATTR_TYPES.DEFENSE, value: 8, weight: 8 },
    { name: '磐石', attr: ATTR_TYPES.DEFENSE, value: 12, weight: 6 },
    { name: '铁壁', attr: ATTR_TYPES.DEFENSE, value: 18, weight: 4 },
    { name: '不动', attr: ATTR_TYPES.DEFENSE, value: 25, weight: 2 },
    // 闪避型
    { name: '灵巧', attr: ATTR_TYPES.DODGE, value: 4, weight: 10 },
    { name: '敏捷', attr: ATTR_TYPES.DODGE, value: 7, weight: 8 },
    { name: '灵活', attr: ATTR_TYPES.DODGE, value: 10, weight: 6 },
    { name: '迅捷', attr: ATTR_TYPES.DODGE, value: 15, weight: 4 },
    { name: '鬼魅', attr: ATTR_TYPES.DODGE, value: 20, weight: 2 },
  ],
  // 综合型前缀
  hybrid: [
    // 攻守兼备
    { name: '均衡', attr: ATTR_TYPES.ATTACK, value: 3, weight: 10 },
    { name: '协调', attr: ATTR_TYPES.ATTACK, value: 5, weight: 8 },
    { name: '完美', attr: ATTR_TYPES.ATTACK, value: 8, weight: 5 },
    // 攻闪
    { name: '飘逸', attr: ATTR_TYPES.ATTACK, value: 4, weight: 8 },
    { name: '逍遥', attr: ATTR_TYPES.ATTACK, value: 7, weight: 5 },
    // 防闪
    { name: '轻灵', attr: ATTR_TYPES.DEFENSE, value: 3, weight: 8 },
    { name: '无相', attr: ATTR_TYPES.DEFENSE, value: 5, weight: 5 },
  ]
};

// 后缀词缀池
export const SUFFIX_AFFIXES = {
  // 攻击型后缀
  attack: [
    // 增伤
    { name: '强化的', attr: ATTR_TYPES.ATTACK, value: 5, weight: 10 },
    { name: '增强的', attr: ATTR_TYPES.ATTACK, value: 8, weight: 8 },
    { name: '强力的', attr: ATTR_TYPES.ATTACK, value: 12, weight: 6 },
    { name: '极限的', attr: ATTR_TYPES.ATTACK, value: 18, weight: 4 },
    { name: '终极的', attr: ATTR_TYPES.ATTACK, value: 25, weight: 2 },
    // 暴击相关
    { name: '致命的', attr: ATTR_TYPES.ATTACK, value: 6, weight: 8 },
    { name: '残忍的', attr: ATTR_TYPES.ATTACK, value: 10, weight: 6 },
    { name: '嗜血的', attr: ATTR_TYPES.ATTACK, value: 15, weight: 4 },
    // 元素伤害
    { name: '火焰的', attr: ATTR_TYPES.ATTACK, value: 5, weight: 8 },
    { name: '冰冻的', attr: ATTR_TYPES.ATTACK, value: 5, weight: 8 },
    { name: '闪电的', attr: ATTR_TYPES.ATTACK, value: 5, weight: 8 },
    { name: '腐蚀的', attr: ATTR_TYPES.ATTACK, value: 5, weight: 8 },
  ],
  // 防御型后缀
  defense: [
    // 护甲
    { name: '保护的', attr: ATTR_TYPES.DEFENSE, value: 5, weight: 10 },
    { name: '守护的', attr: ATTR_TYPES.DEFENSE, value: 8, weight: 8 },
    { name: '保卫的', attr: ATTR_TYPES.DEFENSE, value: 12, weight: 6 },
    { name: '捍卫的', attr: ATTR_TYPES.DEFENSE, value: 18, weight: 4 },
    { name: '庇护的', attr: ATTR_TYPES.DEFENSE, value: 25, weight: 2 },
    // 闪避
    { name: '躲避的', attr: ATTR_TYPES.DODGE, value: 4, weight: 10 },
    { name: '闪避的', attr: ATTR_TYPES.DODGE, value: 7, weight: 8 },
    { name: '规避的', attr: ATTR_TYPES.DODGE, value: 10, weight: 6 },
    { name: '回避的', attr: ATTR_TYPES.DODGE, value: 15, weight: 4 },
    { name: '免疫的', attr: ATTR_TYPES.DODGE, value: 20, weight: 2 },
    // 生命
    { name: '生命的', attr: ATTR_TYPES.DEFENSE, value: 8, weight: 6 },
    { name: '活力的', attr: ATTR_TYPES.DEFENSE, value: 12, weight: 4 },
    { name: '永生的', attr: ATTR_TYPES.DEFENSE, value: 18, weight: 2 },
  ],
  // 综合型后缀
  hybrid: [
    // 攻守
    { name: '平衡的', attr: ATTR_TYPES.ATTACK, value: 3, weight: 10 },
    { name: '调和的', attr: ATTR_TYPES.ATTACK, value: 5, weight: 8 },
    { name: '和谐的', attr: ATTR_TYPES.ATTACK, value: 8, weight: 5 },
    // 攻闪
    { name: '风之', attr: ATTR_TYPES.ATTACK, value: 4, weight: 8 },
    { name: '云之', attr: ATTR_TYPES.ATTACK, value: 7, weight: 5 },
    // 防闪
    { name: '水之', attr: ATTR_TYPES.DEFENSE, value: 3, weight: 8 },
    { name: '土之', attr: ATTR_TYPES.DEFENSE, value: 5, weight: 5 },
    // 全属性
    { name: '天元的', attr: ATTR_TYPES.ATTACK, value: 2, weight: 6 },
    { name: '混元的', attr: ATTR_TYPES.ATTACK, value: 3, weight: 4 },
  ]
};

// 根据品质获取词条数量
export function getAffixCountByQuality(quality) {
  const counts = {
    novice: 2,     // 凡品
    refined: 3,    // 精品
    epic: 4,       // 珍品
    legendary: 5,  // 极品
    divine: 6      // 神品
  };
  return counts[quality] || 2;
}

// 根据装备类型获取合适的词缀池
export function getAffixPoolBySlot(slot) {
  // 武器类型
  const weaponSlots = ['weapon', 'fist', 'hidden'];
  // 防具类型
  const armorSlots = ['head', 'chest', 'legs', 'feet'];
  // 饰品类型
  const accessorySlots = ['necklace', 'ring1', 'ring2'];

  if (weaponSlots.includes(slot)) {
    return { prefixes: 'attack', suffixes: 'attack' };
  } else if (armorSlots.includes(slot)) {
    return { prefixes: 'defense', suffixes: 'defense' };
  } else if (accessorySlots.includes(slot)) {
    return { prefixes: 'hybrid', suffixes: 'hybrid' };
  }
  return { prefixes: 'hybrid', suffixes: 'hybrid' };
}

// 随机获取指定数量的不重复词条
export function getRandomAffixes(quality, slot, count, type) {
  const affixPool = getAffixPoolBySlot(slot);
  const pool = type === 'prefix' ? PREFIX_AFFIXES : SUFFIX_AFFIXES;
  const poolKey = type === 'prefix' ? affixPool.prefixes : affixPool.suffixes;
  const sourceList = pool[poolKey] || pool.hybrid;

  // 按权重随机选择
  const selected = [];
  const available = [...sourceList];

  for (let i = 0; i < count && available.length > 0; i++) {
    const totalWeight = available.reduce((sum, a) => sum + a.weight, 0);
    let random = Math.random() * totalWeight;

    for (let j = 0; j < available.length; j++) {
      random -= available[j].weight;
      if (random <= 0) {
        selected.push({
          type: type,
          name: available[j].name,
          attr: available[j].attr,
          value: available[j].value
        });
        available.splice(j, 1);
        break;
      }
    }
  }

  return selected;
}

// 生成完整词条（包括前缀和后缀）
export function generateAffixes(quality, slot) {
  const count = getAffixCountByQuality(quality);

  // 分配：前缀占60%，后缀占40%
  const prefixCount = Math.ceil(count * 0.6);
  const suffixCount = count - prefixCount;

  const prefixes = getRandomAffixes(quality, slot, prefixCount, 'prefix');
  const suffixes = getRandomAffixes(quality, slot, suffixCount, 'suffix');

  return [...prefixes, ...suffixes];
}
