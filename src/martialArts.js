// 武学系统模块

import { generateMartialArt, generateStarterMartialArts, getMartialArtMainAttr, calcUpgradeCost, getUpgradeIncrease, QUALITY_COLORS, QUALITY_NAMES, loadData, saveData } from './utils';

const MARTIAL_ARTS_KEY = 'wuxia_martial_arts_data';

// 武学分类配置
export const MARTIAL_ART_CATEGORIES = {
  weapon: { name: '兵器', mainAttr: 'attack' },
  fist: { name: '拳脚', mainAttr: 'attack' },
  hidden: { name: '暗器', mainAttr: 'attack' },
  internal: { name: '内功', mainAttr: 'defense' },
  lightness: { name: '轻功', mainAttr: 'dodge' }
};

export class MartialArtsSystem {
  constructor() {
    this.martialArts = this.loadMartialArts();
  }

  // 重置数据（用于删除存档后）
  reset() {
    this.martialArts = [];
  }

  // 加载武学数据
  loadMartialArts() {
    const saved = loadData(MARTIAL_ARTS_KEY);
    return saved || [];
  }

  // 保存武学数据
  saveMartialArts() {
    saveData(MARTIAL_ARTS_KEY, this.martialArts);
  }

  // 获取所有武学
  getMartialArts() {
    return [...this.martialArts];
  }

  // 获取指定分类的武学
  getMartialArtsByCategory(category) {
    return this.martialArts.filter(ma => ma.category === category);
  }

  // 获取指定武学
  getMartialArt(id) {
    return this.martialArts.find(ma => ma.id === id) || null;
  }

  // 根据名称、分类、品质查找武学（用于判断是否已学过）
  findMartialArt(name, category, quality) {
    return this.martialArts.find(ma => ma.name === name && ma.category === category && ma.quality === quality) || null;
  }

  // 添加或升级武学（已学过则升级，否则添加）
  // 返回: { action: 'added' | 'upgraded', martialArt: object }
  addOrUpgradeMartialArt(martialArt) {
    const existing = this.findMartialArt(martialArt.name, martialArt.category, martialArt.quality);
    if (existing) {
      // 已学过，升级
      this.upgradeMartialArt(existing.id);
      return { action: 'upgraded', martialArt: existing };
    } else {
      // 未学过，添加
      this.addMartialArt(martialArt);
      return { action: 'added', martialArt };
    }
  }

  // 添加武学
  addMartialArt(martialArt) {
    this.martialArts.push(martialArt);
    this.saveMartialArts();
    return true;
  }

  // 移除武学
  removeMartialArt(id) {
    const index = this.martialArts.findIndex(ma => ma.id === id);
    if (index !== -1) {
      this.martialArts.splice(index, 1);
      this.saveMartialArts();
      return true;
    }
    return false;
  }

  // 生成新武学
  generateNewMartialArt(category, quality) {
    return generateMartialArt(category, quality);
  }

  // 尝试添加新武学到背包
  tryAddMartialArt(category, quality, existingMartialArt = null) {
    let martialArt;
    if (existingMartialArt) {
      // 使用已存在的武学
      martialArt = existingMartialArt;
    } else {
      // 生成新的武学
      martialArt = this.generateNewMartialArt(category, quality);
    }
    this.addMartialArt(martialArt);
    return martialArt;
  }

  // 生成初始武学（每个分类一个novice + 一个随机refined）
  generateStarterMartialArts() {
    // 使用utils中的函数生成
    // 每个分类会生成：1本novice + 1本随机refined
    const martialArts = generateStarterMartialArts();

    // 添加到系统中
    martialArts.forEach(ma => {
      this.tryAddMartialArt(ma.category, ma.quality, ma);
    });

    return martialArts;
  }

  // 升级武学
  upgradeMartialArt(martialArtId) {
    const martialArt = this.getMartialArt(martialArtId);
    if (!martialArt) return null;

    const currentLevel = martialArt.level || 1;
    const mainAttr = getMartialArtMainAttr(martialArt.category);
    const increase = getUpgradeIncrease(martialArt.quality);

    // 增加主属性（按品质）和根骨（固定+1）
    martialArt.attrs[mainAttr] += increase;
    martialArt.attrs.physique += 1;
    martialArt.level = currentLevel + 1;

    this.saveMartialArts();
    return martialArt;
  }

  // 获取武学升级费用
  getUpgradeCost(martialArtId) {
    const martialArt = this.getMartialArt(martialArtId);
    if (!martialArt) return 0;

    const currentLevel = martialArt.level || 1;
    return calcUpgradeCost(currentLevel, martialArt.quality);
  }
}
