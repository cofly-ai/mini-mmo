// 产业系统模块

import { loadData, saveData, generateId, QUALITY_NAMES, QUALITY_COLORS } from './utils';

const INDUSTRY_KEY = 'wuxia_industry_data';

// 产业配置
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

// 品质顺序
const QUALITY_ORDER = ['novice', 'refined', 'epic', 'legendary', 'divine'];

// 计算每秒收入
export function calculateIndustryIncome(level) {
  if (level <= 0) return 0;
  // design.md: 每10级指数翻倍，每级+2
  // tier: 1-9级=0, 10-19级=1, 20-29级=2, ...
  let tier = Math.floor(level / 10);
  const mod = level % 10;

  let offset;

  if (mod === 0) {
    // 10, 20, 30... 作为档次起点，offset=0
    offset = 0;
  } else {
    // 非10的倍数
    if (level <= 9) {
      offset = level - 1;
    } else {
      offset = mod;
    }
  }

  const base = 10 * Math.pow(2, tier);
  return base + offset * 2;
}

// 计算升级所需道具（需要传入产业类型）
export function getUpgradeItemRequirements(level, industryType = 'inn') {
  const requirements = [];

  // 获取产业对应的道具名
  const items = INDUSTRY_ITEMS[industryType] || INDUSTRY_ITEMS.inn;

  if (level >= 1 && level <= 10) {
    // 1-10级：凡品×1
    requirements.push({ quality: 'novice', name: items.novice, count: 1 });
  } else if (level >= 11 && level <= 20) {
    // 11-20级：凡品×2
    requirements.push({ quality: 'novice', name: items.novice, count: 2 });
  } else if (level >= 21 && level <= 30) {
    // 21-30级：凡品×4 + 精品×1
    requirements.push({ quality: 'novice', name: items.novice, count: 4 });
    requirements.push({ quality: 'refined', name: items.refined, count: 1 });
  } else if (level >= 31 && level <= 40) {
    // 31-40级：精品×2 + 珍品×1
    requirements.push({ quality: 'refined', name: items.refined, count: 2 });
    requirements.push({ quality: 'epic', name: items.epic, count: 1 });
  } else if (level >= 41 && level <= 50) {
    // 41-50级：精品×4 + 珍品×2
    requirements.push({ quality: 'refined', name: items.refined, count: 4 });
    requirements.push({ quality: 'epic', name: items.epic, count: 2 });
  } else if (level >= 51 && level <= 60) {
    // 51-60级：珍品×4 + 极品×1
    requirements.push({ quality: 'epic', name: items.epic, count: 4 });
    requirements.push({ quality: 'legendary', name: items.legendary, count: 1 });
  } else if (level >= 61 && level <= 70) {
    // 61-70级：极品×2 + 神品×1
    requirements.push({ quality: 'legendary', name: items.legendary, count: 2 });
    requirements.push({ quality: 'divine', name: items.divine, count: 1 });
  } else if (level >= 71 && level <= 80) {
    // 71-80级：极品×4 + 神品×2
    requirements.push({ quality: 'legendary', name: items.legendary, count: 4 });
    requirements.push({ quality: 'divine', name: items.divine, count: 2 });
  } else if (level >= 81 && level <= 90) {
    // 81-90级：极品×8 + 神品×4
    requirements.push({ quality: 'legendary', name: items.legendary, count: 8 });
    requirements.push({ quality: 'divine', name: items.divine, count: 4 });
  } else if (level >= 91 && level <= 100) {
    // 91-100级：神品×8
    requirements.push({ quality: 'divine', name: items.divine, count: 8 });
  }

  return requirements;
}

// 创建默认产业数据
function createDefaultIndustries() {
  return {
    inn: { type: 'inn', level: 1 },
    restaurant: { type: 'restaurant', level: 1 },
    pawnshop: { type: 'pawnshop', level: 1 },
    musicHall: { type: 'musicHall', level: 1 }
  };
}

export class IndustrySystem {
  constructor() {
    this.industries = this.loadIndustries();
  }

  // 加载产业数据
  loadIndustries() {
    const saved = loadData(INDUSTRY_KEY);
    if (saved) {
      // 合并默认数据确保结构完整
      const defaultIndustries = createDefaultIndustries();
      return { ...defaultIndustries, ...saved };
    }
    return createDefaultIndustries();
  }

  // 保存产业数据
  saveIndustries() {
    saveData(INDUSTRY_KEY, this.industries);
  }

  // 获取所有产业
  getIndustries() {
    return this.industries;
  }

  // 获取单个产业
  getIndustry(type) {
    return this.industries[type];
  }

  // 获取产业收入
  getTotalIncome() {
    let total = 0;
    Object.values(this.industries).forEach(ind => {
      total += calculateIndustryIncome(ind.level);
    });
    return total;
  }

  // 升级产业
  upgradeIndustry(type, inventoryItems) {
    const industry = this.industries[type];
    if (!industry) return false;

    const requirements = getUpgradeItemRequirements(industry.level, type);
    if (requirements.length === 0) {
      // 达到满级（100级）后无法再升级
      if (industry.level < 100) {
        industry.level++;
      }
      this.saveIndustries();
      return true;
    }

    // 检查道具是否足够
    for (const req of requirements) {
      const itemKey = `${type}_${req.quality}`;
      const hasCount = inventoryItems[itemKey] || 0;
      if (hasCount < req.count) {
        return false; // 道具不足
      }
    }

    // 消耗道具
    for (const req of requirements) {
      const itemKey = `${type}_${req.quality}`;
      inventoryItems[itemKey] -= req.count;
    }

    // 升级
    if (industry.level < 100) {
      industry.level++;
    }
    this.saveIndustries();
    return true;
  }

  // 获取升级所需道具信息
  getUpgradeRequirements(type) {
    const industry = this.industries[type];
    if (!industry) return [];
    return getUpgradeItemRequirements(industry.level, type);
  }
}
