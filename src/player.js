// 玩家数据管理模块

import { loadData, saveData } from './utils';

const PLAYER_KEY = 'wuxia_player_data';

// 默认玩家数据
function createDefaultPlayer() {
  return {
    name: '侠客',
    silver: 1000,            // 银两
    equipment: {
      weapon: null,          // 兵器
      fist: null,            // 拳掌
      hidden: null,          // 暗器
      armor: null,           // 防具
      accessory: null        // 饰品
    },
    equippedMartialArts: {
      weapon: null,          // 兵器武学
      fist: null,            // 拳脚武学
      hidden: null,          // 暗器武学
      internal: null,        // 内功
      lightness: null         // 轻功
    },
    lastSaveTime: Date.now()
  };
}

export class PlayerManager {
  constructor() {
    this.player = this.loadPlayer();
  }

  // 加载玩家数据
  loadPlayer() {
    const saved = loadData(PLAYER_KEY);
    const defaultPlayer = createDefaultPlayer();

    if (saved) {
      // 确保数据结构完整 - 使用默认数据结构覆盖不存在的字段
      saved.equipment = { ...defaultPlayer.equipment, ...saved.equipment };
      saved.equippedMartialArts = { ...defaultPlayer.equippedMartialArts, ...saved.equippedMartialArts };
      return saved;
    }
    return defaultPlayer;
  }

  // 保存玩家数据
  savePlayer() {
    this.player.lastSaveTime = Date.now();
    saveData(PLAYER_KEY, this.player);
  }

  // 获取玩家数据
  getPlayer() {
    return this.player;
  }

  // 获取玩家名称
  getName() {
    return this.player.name;
  }

  // 设置玩家名称
  setName(name) {
    this.player.name = name;
    this.savePlayer();
  }

  // 获取银两
  getSilver() {
    return this.player.silver;
  }

  // 增加银两
  addSilver(amount) {
    this.player.silver += amount;
    this.savePlayer();
  }

  // 消耗银两
  spendSilver(amount) {
    if (this.player.silver >= amount) {
      this.player.silver -= amount;
      this.savePlayer();
      return true;
    }
    return false;
  }

  // 获取装备
  getEquipment() {
    return this.player.equipment;
  }

  // 获取已装备的武学
  getEquippedMartialArts() {
    return this.player.equippedMartialArts;
  }

  // 穿戴装备
  equip(item) {
    if (item && item.slot) {
      this.player.equipment[item.slot] = item;
      this.savePlayer();
      return true;
    }
    return false;
  }

  // 卸下装备
  unequip(slot) {
    if (this.player.equipment[slot]) {
      this.player.equipment[slot] = null;
      this.savePlayer();
      return true;
    }
    return false;
  }

  // 装备武学
  equipMartialArt(martialArt) {
    if (martialArt && martialArt.category) {
      this.player.equippedMartialArts[martialArt.category] = martialArt;
      this.savePlayer();
      return true;
    }
    return false;
  }

  // 卸下武学
  unequipMartialArt(category) {
    if (this.player.equippedMartialArts[category]) {
      this.player.equippedMartialArts[category] = null;
      this.savePlayer();
      return true;
    }
    return false;
  }

  // 计算战力
  calculateCombatPower() {
    const martialArts = this.player.equippedMartialArts;
    let totalAttack = 0;
    let totalDefense = 0;
    let totalDodge = 0;
    let totalPhysique = 0;

    // 遍历所有已装备的武学
    Object.values(martialArts).forEach(ma => {
      if (ma && ma.attrs) {
        totalAttack += ma.attrs.attack || 0;
        totalDefense += ma.attrs.defense || 0;
        totalDodge += ma.attrs.dodge || 0;
        totalPhysique += ma.attrs.physique || 0;
      }
    });

    return {
      attack: totalAttack,
      defense: totalDefense,
      dodge: totalDodge,
      physique: totalPhysique,
      total: totalAttack + totalDefense + totalDodge
    };
  }

  // 获取战力（兼容旧接口）
  getCombatPower() {
    return this.calculateCombatPower();
  }
}
