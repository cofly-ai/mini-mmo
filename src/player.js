// 玩家数据管理模块

import { loadData, saveData, formatNumber, generateEquipment, generateMartialArt, generateStarterMartialArts } from './utils';
import { TALENTS } from './data/talents';
import { ORIGINS } from './data/origins';
import { martialArts as martialArtsDB, growthRates } from './data/martialArtsDB';

const PLAYER_KEY = 'wuxia_player_data';

// 掉落系统配置
const DROP_CONFIG = {
  baseRates: {
    novice: 10,      // 凡品 10%
    refined: 3,      // 精品 3%
    epic: 1,         // 珍品 1%
    legendary: 0.5,  // 极品 0.5%
    divine: 0.01     // 神品 0.01%
  },
  rateIncreasePerLevel: 0.001,  // 每关增加 0.001%
  types: ['equipment', 'martialArt', 'industryItem'],
  equipmentSlots: ['weapon', 'fist', 'hidden', 'head', 'chest', 'legs', 'feet', 'necklace', 'ring'],
  martialArtCategories: ['weapon', 'fist', 'hidden', 'internal', 'lightness'],
  industryTypes: ['inn', 'restaurant', 'pawnshop', 'musicHall']
};

// 默认玩家数据
function createDefaultPlayer() {
  return {
    name: '侠客',
    gender: 'male',          // 性别：male | female
    silver: 1000,            // 银两
    avatarIndex: 0,          // 头像索引（0-63）
    crit: 5,                // 暴击率（默认5%）
    critDamage: 1.5,         // 暴击伤害（默认150%）

    // 天赋数据（独立乘区加成）
    talent: null,           // martial_genius | lucky_boy | rich_boss

    // 出身数据（独立乘区加成）
    origin: null,           // commoner | merchant | martial_family

    equipment: {
      // 武器
      weapon: null,          // 兵器
      fist: null,            // 拳掌
      hidden: null,          // 暗器
      // 防具
      head: null,            // 头部
      chest: null,           // 上身
      legs: null,            // 下身
      feet: null,            // 脚部
      // 饰品
      necklace: null,        // 项链
      ring: null           // 戒指
    },
    equippedMartialArts: {
      weapon: null,          // 兵器武学
      fist: null,            // 拳脚武学
      hidden: null,          // 暗器武学
      internal: null,        // 内功
      lightness: null         // 轻功
    },
    // 战斗系统数据
    battle: {
      level: 1,              // 当前关卡
      maxUnlockedLevel: 1,   // 最高通关关卡
      bossHp: 300,          // BOSS当前血量
      maxBossHp: 300,      // BOSS最大血量
      timeLeft: 30,         // 剩余时间（秒）
      battleTime: 0,         // 战斗已进行时间（秒）
      state: 'idle',         // 战斗状态: idle, fighting, win, lose
      lastUpdate: Date.now(), // 上次更新时间
      isLooping: false,      // 是否处于循环模式（失败后在上一关循环）
      logs: [],             // 战斗日志数组
      lastAttackTime: 0  // 上次攻击的时间
    },

    // 游历系统数据
    travel: {
      currentArea: 'baiyun/baiyunentrance',
      visitedAreas: ['baiyun/baiyunentrance'],
      moveCount: 0
    },

    lastSaveTime: Date.now()
  };
}

// 战斗系统工具函数
export function getLevelRequirement(level) {
  return level * 10;
}

export function getBossHp(level) {
  return level * 300;
}

export function getLevelReward(level) {
  return 50 + level * 50;
}

// 计算招式实际效果值（根据武学等级和品质成长）
function calculateSkillValue(baseValue, quality, level) {
  const growthRate = growthRates[quality] || 0.01;
  return baseValue * (1 + growthRate * (level - 1));
}

// 获取已装备武学的被动加成
function getPassiveBonuses(player) {
  const bonuses = {
    critRate: 0,
    critDamage: 0,
    attackSpeed: 0,
    dropBonus: 0,
    silverBonus: 0
  };

  // 遍历所有已装备的武学
  Object.values(player.equippedMartialArts).forEach(equipped => {
    if (!equipped) return;

    // 从武学数据库获取招式信息
    const categoryData = martialArtsDB[equipped.category];
    if (!categoryData) return;

    const qualityList = categoryData[equipped.quality];
    if (!qualityList) return;

    const martialArt = qualityList.find(ma => ma.name === equipped.name);
    if (!martialArt || !martialArt.skill || martialArt.skill.type !== 'passive') return;

    const skill = martialArt.skill;
    if (!skill.effects || skill.effects.length === 0) return;

    const level = equipped.level || 1;
    const quality = equipped.quality;

    // 计算被动效果值
    skill.effects.forEach(effect => {
      const value = calculateSkillValue(effect.baseValue, quality, level);
      if (effect.attr === 'critRate') {
        bonuses.critRate += value;
      } else if (effect.attr === 'critDamage') {
        bonuses.critDamage += value;
      } else if (effect.attr === 'attackSpeed') {
        bonuses.attackSpeed += value;
      } else if (effect.attr === 'dropBonus') {
        bonuses.dropBonus += value;
      } else if (effect.attr === 'silverBonus') {
        bonuses.silverBonus += value;
      }
    });
  });

  return bonuses;
}

// 获取已装备武学的招式信息
function getEquippedSkill(player, category) {
  const equipped = player.equippedMartialArts[category];
  if (!equipped) return null;

  // 从武学数据库获取招式信息
  const categoryData = martialArtsDB[category];
  if (!categoryData) return null;

  // 查找对应品质的武学
  const qualityList = categoryData[equipped.quality];
  if (!qualityList) return null;

  // 查找具体武学（通过名称匹配，因为玩家的武学ID是随机生成的）
  const martialArt = qualityList.find(ma => ma.name === equipped.name);
  if (!martialArt || !martialArt.skill) return null;

  // 复制招式数据并计算实际效果值
  const skill = { ...martialArt.skill };
  const level = equipped.level || 1;
  const quality = equipped.quality;

  // 计算主效果实际值
  if (skill.mainEffect) {
    skill.mainEffect.value = calculateSkillValue(
      skill.mainEffect.baseValue,
      quality,
      level
    );
  }

  // 计算增益效果实际值
  if (skill.buffEffects && skill.buffEffects.length > 0) {
    skill.buffEffects = skill.buffEffects.map(effect => ({
      ...effect,
      value: calculateSkillValue(
        effect.baseValue,
        quality,
        level
      )
    }));
  }

  // 计算减益效果实际值
  if (skill.debuffEffects && skill.debuffEffects.length > 0) {
    skill.debuffEffects = skill.debuffEffects.map(effect => ({
      ...effect,
      value: calculateSkillValue(
        effect.baseValue,
        quality,
        level
      )
    }));
  }

  // 被动招式计算
  if (skill.type === 'passive' && skill.effects) {
    skill.effects = skill.effects.map(effect => ({
      ...effect,
      value: calculateSkillValue(
        effect.baseValue,
        quality,
        level
      )
    }));
  }

  return skill;
}

// 获取银两加成
function getSilverBonus(player) {
  let silverBonus = 0;
  const talent = player.talent ? TALENTS[player.talent] : null;
  const origin = player.origin ? ORIGINS[player.origin] : null;
  if (talent) silverBonus += talent.silverBonus || 0;
  if (origin) silverBonus += origin.silverBonus || 0;
  // 加上被动武学加成
  const passiveBonuses = getPassiveBonuses(player);
  silverBonus += passiveBonuses.silverBonus / 100; // 被动加成是百分比，需要转为小数
  return silverBonus;
}

// 获取掉落加成
function getDropBonus(player) {
  let dropBonus = 0;
  const talent = player.talent ? TALENTS[player.talent] : null;
  const origin = player.origin ? ORIGINS[player.origin] : null;
  if (talent) dropBonus += talent.dropBonus || 0;
  if (origin) dropBonus += origin.dropBonus || 0;
  // 加上被动武学加成
  const passiveBonuses = getPassiveBonuses(player);
  dropBonus += passiveBonuses.dropBonus / 100; // 被动加成是百分比，需要转为小数
  return dropBonus;
}

export class PlayerManager {
  constructor() {
    this.player = this.loadPlayer();
    this.onSilverChange = null; // 银两变化回调
    this.onAttack = null; // 攻击回调 (damage, isCrit)
    this.onDrop = null; // 掉落回调
  }

  // 设置银两变化回调
  setSilverChangeCallback(callback) {
    this.onSilverChange = callback;
  }

  // 设置攻击回调
  setAttackCallback(callback) {
    this.onAttack = callback;
  }

  // 设置掉落回调
  setDropCallback(callback) {
    this.onDrop = callback;
  }

  // 重置玩家数据（用于删除存档后）
  resetPlayer() {
    const defaultPlayer = createDefaultPlayer();
    this.player = defaultPlayer;
  }

  // 加载玩家数据
  loadPlayer() {
    const saved = loadData(PLAYER_KEY);
    const defaultPlayer = createDefaultPlayer();

    if (saved) {
      // 确保数据结构完整 - 使用默认数据结构覆盖不存在的字段
      saved.equipment = { ...defaultPlayer.equipment, ...saved.equipment };
      saved.equippedMartialArts = { ...defaultPlayer.equippedMartialArts, ...saved.equippedMartialArts };
      saved.battle = { ...defaultPlayer.battle, ...saved.battle };

      // 兼容旧存档：如果没有maxUnlockedLevel，默认为1
      if (saved.battle.maxUnlockedLevel === undefined) {
        saved.battle.maxUnlockedLevel = 1;
      }

      // 兼容旧存档：如果没有isLooping，默认为false
      if (saved.battle.isLooping === undefined) {
        saved.battle.isLooping = false;
      }

      // 兼容旧存档：如果没有crit，默认为5
      if (saved.crit === undefined) {
        saved.crit = 5;
      }

      // 兼容旧存档：如果没有critDamage，默认为1.5
      if (saved.critDamage === undefined) {
        saved.critDamage = 1.5;
      }

      // 兼容旧存档：如果没有avatarIndex，默认为0
      if (saved.avatarIndex === undefined) {
        saved.avatarIndex = 0;
      }

      // 兼容旧存档：stayOnCurrentLevel 迁移到 isLooping
      if (saved.battle.stayOnCurrentLevel !== undefined) {
        saved.battle.isLooping = saved.battle.stayOnCurrentLevel;
        delete saved.battle.stayOnCurrentLevel;
      }

      // 只有当存档中的状态是 fighting 时才重置为 idle
      // 保留 win 和 lose 状态，让玩家可以继续操作
      if (saved.battle.state === 'fighting' || saved.battle.state === 'win' || saved.battle.state === 'lose') {
        saved.battle.state = 'idle';
        saved.battle.bossHp = saved.battle.maxBossHp;
        saved.battle.timeLeft = 30;
      }
      // 兼容旧存档：没有battleTime字段则初始化为0
      if (saved.battle.battleTime === undefined) {
        saved.battle.battleTime = 0;
      }
      saved.battle.lastUpdate = Date.now();

      return saved;
    }
    // 新存档：生成初始武学并保存
    const starterMartialArts = generateStarterMartialArts();
    const MARTIAL_ARTS_KEY = 'wuxia_martial_arts_data';
    saveData(MARTIAL_ARTS_KEY, starterMartialArts);

    // 设置已装备武学（存储完整的武学对象）
    const equipped = {};
    starterMartialArts.forEach(ma => {
      if (ma.isEquipped) {
        equipped[ma.category] = ma;
      }
    });
    defaultPlayer.equippedMartialArts = equipped;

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

  // 设置头像索引
  setAvatarIndex(index) {
    if (index >= 0 && index < 64) {
      this.player.avatarIndex = index;
      this.savePlayer();
    }
  }

  // 获取头像索引
  getAvatarIndex() {
    return this.player.avatarIndex || 0;
  }

  // 设置性别
  setGender(gender) {
    if (gender === 'male' || gender === 'female') {
      this.player.gender = gender;
      this.savePlayer();
    }
  }

  // 获取性别
  getGender() {
    return this.player.gender || 'male';
  }

  // 获取银两
  getSilver() {
    return this.player.silver;
  }

  // 获取暴击率
  getCrit() {
    return this.player.crit || 5;
  }

  // 获取暴击伤害
  getCritDamage() {
    return this.player.critDamage || 1.5;
  }

  // 增加银两
  addSilver(amount) {
    this.player.silver += amount;
    this.savePlayer();
    // 触发银两变化回调
    if (this.onSilverChange) {
      this.onSilverChange(amount);
    }
  }

  // 消耗银两
  spendSilver(amount) {
    if (this.player.silver >= amount) {
      this.player.silver -= amount;
      this.savePlayer();
      // 触发银两变化回调（负数表示减少）
      if (this.onSilverChange) {
        this.onSilverChange(-amount);
      }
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
  // totalPhysique: 来自所有已学会武学的根骨总和（不是只计算已装备的）
  // 战力 = (攻击力 × 系数 × 暴击期望) + 防御价值 + 回避价值
  // 暴击期望 = 1 + 暴击率 × (暴击伤害 - 1)
  calculateCombatPower(totalPhysique = 0) {
    const martialArts = this.player.equippedMartialArts;
    const equipment = this.player.equipment;
    let totalAttack = 0;
    let totalDefense = 0;
    let totalDodge = 0;

    // 遍历所有已装备的武学
    Object.values(martialArts).forEach(ma => {
      if (ma && ma.attrs) {
        totalAttack += ma.attrs.attack || 0;
        totalDefense += ma.attrs.defense || 0;
        totalDodge += ma.attrs.dodge || 0;
      }
    });

    // 遍历所有已穿戴的装备
    Object.values(equipment).forEach(equip => {
      if (equip && equip.attrs) {
        totalAttack += equip.attrs.attack || 0;
        totalDefense += equip.attrs.defense || 0;
        totalDodge += equip.attrs.dodge || 0;
      }
    });

    // 获取天赋和出身的属性加成（作为独立乘区）
    let attackBonus = 0;
    let defenseBonus = 0;
    let dodgeBonus = 0;
    let physiqueBonus = 0;
    let critBonus = 0;

    const talent = this.player.talent ? TALENTS[this.player.talent] : null;
    const origin = this.player.origin ? ORIGINS[this.player.origin] : null;

    if (talent) {
      attackBonus += talent.attackBonus || 0;
      defenseBonus += talent.defenseBonus || 0;
      dodgeBonus += talent.dodgeBonus || 0;
      physiqueBonus += talent.physiqueBonus || 0;
      critBonus += talent.critBonus || 0;
    }
    if (origin) {
      attackBonus += origin.attackBonus || 0;
      defenseBonus += origin.defenseBonus || 0;
      dodgeBonus += origin.dodgeBonus || 0;
      physiqueBonus += origin.physiqueBonus || 0;
      critBonus += origin.critBonus || 0;
    }

    // 获取掉落和银两加成（包括被动武学加成）
    let dropBonus = 0;
    let silverBonus = 0;
    // 获取被动武学加成（百分比形式）
    const passiveBonuses = getPassiveBonuses(this.player);
    if (talent) {
      dropBonus += talent.dropBonus || 0;
      silverBonus += talent.silverBonus || 0;
    }
    if (origin) {
      dropBonus += origin.dropBonus || 0;
      silverBonus += origin.silverBonus || 0;
    }
    // 加上被动武学加成（被动加成是百分比，需要转为小数）
    dropBonus += passiveBonuses.dropBonus / 100;
    silverBonus += passiveBonuses.silverBonus / 100;

    // 应用属性加成（乘区）
    totalAttack = Math.floor(totalAttack * (1 + attackBonus));
    totalDefense = Math.floor(totalDefense * (1 + defenseBonus));
    totalDodge = Math.floor(totalDodge * (1 + dodgeBonus));
    // 根骨加成应用到系数计算中
    const bonusPhysique = Math.floor(totalPhysique * physiqueBonus);
    const effectivePhysique = totalPhysique + bonusPhysique;

    // 获取暴击率和暴击伤害（应用暴击加成和被动武学加成）
    const baseCritRate = this.player.crit || 5;
    const critRate = baseCritRate + (critBonus * 100) + passiveBonuses.critRate; // 暴击加成转为百分比
    const critDamage = (this.player.critDamage || 1.5) + (passiveBonuses.critDamage / 100); // 被动暴击伤害是百分比

    // 战斗系数 = 1 + (根骨 / 1000)
    // 基础1.0 + 根骨加成（例如：100根骨 = 1.1，1000根骨 = 2.0）
    const attackCoefficient = 1 + effectivePhysique / 1000;

    // 暴击期望伤害加成 = 1 + 暴击率 × (暴击伤害 - 1)
    // 例如：5%暴击率，150%暴击伤害 = 1 + 0.05 × 0.5 = 1.025
    const critExpectation = 1 + (critRate / 100) * (critDamage - 1);

    // 有效攻击力 = 攻击力 × 系数 × 暴击期望
    const effectiveAttack = totalAttack * attackCoefficient * critExpectation;

    // 防御价值 = 防御力 × 0.3（防御提供生存能力）
    const defenseValue = totalDefense * 0.3;

    // 回避价值 = 回避 × 0.5（回避提供生存能力）
    const dodgeValue = totalDodge * 0.5;

    // 综合战力
    const total = Math.floor(effectiveAttack + defenseValue + dodgeValue);

    // 每次攻击伤害 = 攻击力 × 暴击期望（不含系数）
    const damagePerHit = Math.floor(totalAttack * critExpectation);

    // 每秒伤害 = 每次攻击伤害 × 系数 = 有效攻击力
    const damagePerSecond = Math.floor(effectiveAttack);

    // 攻速 = 基础系数(1.0) + 根骨加成 + 被动加成（所有加成使用加算）
    // 被动攻速加成是百分比形式，需要除以100转为小数
    const finalAttackSpeed = attackCoefficient + passiveBonuses.attackSpeed / 100;

    return {
      attack: totalAttack,
      defense: totalDefense,
      dodge: totalDodge,
      physique: effectivePhysique,
      attackSpeed: finalAttackSpeed,
      critRate: critRate,
      critDamage: critDamage,
      critExpectation: critExpectation,
      damagePerHit: damagePerHit,
      damagePerSecond: damagePerSecond,
      dropBonus: dropBonus,
      silverBonus: silverBonus,
      // 属性加成（供UI显示）
      attackBonus: attackBonus,
      defenseBonus: defenseBonus,
      dodgeBonus: dodgeBonus,
      physiqueBonus: physiqueBonus,
      critBonus: critBonus,
      total: total
    };
  }

  // 获取战力（兼容旧接口）
  getCombatPower(totalPhysique = 0) {
    return this.calculateCombatPower(totalPhysique);
  }

  // 获取战斗数据
  getBattle() {
    return this.player.battle;
  }

  // 开始战斗
  startBattle() {
    const battle = this.player.battle;
    const level = battle.level;
    const maxHp = getBossHp(level);

    // 保留 isLooping 和 maxUnlockedLevel
    const isLooping = battle.isLooping;
    const maxUnlockedLevel = battle.maxUnlockedLevel;

    // 记录BOSS出现日志（不清理之前的日志，保留跨关卡历史）
    this.addLog(`第${level}关 BOSS出现`, 'battle', 0);

    battle.level = level;
    battle.bossHp = maxHp;
    battle.maxBossHp = maxHp;
    battle.timeLeft = 30;
    battle.battleTime = 0;  // 重置战斗时间
    battle.state = 'fighting';
    battle.lastUpdate = Date.now();
    battle.isLooping = isLooping;
    battle.maxUnlockedLevel = maxUnlockedLevel;
    battle.lastAttackTime = Date.now(); // 重置攻击计时器
    battle.skillIndex = 0; // 招式轮换索引
    // 初始化增益/减益状态
    battle.playerBuffs = []; // 玩家增益: [{type, value, turns}]
    battle.enemyDebuffs = []; // 敌人减益: [{type, value, turns}]
    this.savePlayer();
  }

  // 更新战斗（每帧调用）
  // totalPhysique: 来自所有已学会武学的根骨总和
  updateBattle(deltaTime, totalPhysique = 0) {
    const battle = this.player.battle;

    // 只在战斗状态更新
    if (battle.state !== 'fighting') return;

    // 计算经过的时间（秒）
    const now = Date.now();
    const elapsed = (now - battle.lastUpdate) / 1000;
    battle.lastUpdate = now;

    // 更新剩余时间和已战斗时间
    battle.timeLeft -= elapsed;
    battle.battleTime += elapsed;

    // 获取战力（每秒伤害）
    const combatPower = this.calculateCombatPower(totalPhysique);
    const damagePerHit = combatPower.damagePerHit; // 每次攻击的伤害（不含系数）

    // 获取被动武学加成（用于暴击率和暴击伤害）
    const battlePassiveBonuses = getPassiveBonuses(this.player);

    // 攻速加成初始值（只包含增益效果，被动武学攻速已在combatPower.attackSpeed中）
    let attackSpeedBonus = 0;

    // 执行攻击
    if (!battle.lastAttackTime) {
      battle.lastAttackTime = now;
    }
    const timeSinceLastAttack = now - battle.lastAttackTime;

    // 攻速 = 基础攻速 + 增益攻速加成（被动攻速已在combatPower.attackSpeed中）
    // 使用加算：基础 + 增益加成（增益值是百分比，需要除以100）
    const effectiveAttackSpeed = (combatPower.attackSpeed || 1) + attackSpeedBonus / 100;
    const attackInterval = 1000 / effectiveAttackSpeed; // 攻击间隔（毫秒）= 1000 / 攻速

    // 如果距离上次攻击超过攻击间隔，执行攻击
    if (timeSinceLastAttack >= attackInterval) {
      // 获取暴击率和暴击伤害（包括被动武学加成）
      // 注意：被动攻速加成已经包含在combatPower.attackSpeed中，不需要再加
      let critRate = this.player.crit || 5;
      let critDamage = this.player.critDamage || 1.5;
      // 应用被动加成
      critRate += battlePassiveBonuses.critRate;
      critDamage += battlePassiveBonuses.critDamage / 100;

      // 获取当前使用的招式（轮换：兵器 -> 拳脚 -> 暗器 -> 兵器...）
      const skillCategories = ['weapon', 'fist', 'hidden'];
      const currentCategory = skillCategories[battle.skillIndex % 3];
      const currentSkill = getEquippedSkill(this.player, currentCategory);

      // 招式效果应用
      let skillExtraDamage = 0;
      let skillCritBonus = 0;
      let skillCritDamageBonus = 0;
      let skillName = '';
      let skillComboDamage = 0; // 连击伤害

      // 先减少现有增益/减益回合数（使UI显示正确的剩余回合）
      if (battle.playerBuffs) {
        battle.playerBuffs = battle.playerBuffs.filter(buff => {
          buff.turns--;
          return buff.turns > 0;
        });
      }
      if (battle.enemyDebuffs) {
        battle.enemyDebuffs = battle.enemyDebuffs.filter(debuff => {
          debuff.turns--;
          return debuff.turns > 0;
        });
      }

      // 应用现有增益效果到属性
      if (battle.playerBuffs) {
        battle.playerBuffs.forEach(buff => {
          if (buff.type === 'attackUp') {
            // 攻击力提升 - 增加基础伤害
            skillExtraDamage += Math.floor(damagePerHit * (buff.value / 100));
          } else if (buff.type === 'critRateUp') {
            // 暴击率提升
            critRate += buff.value;
          } else if (buff.type === 'critDamageUp') {
            // 暴击伤害提升
            critDamage += buff.value / 100;
          } else if (buff.type === 'speedUp') {
            // 攻速提升
            attackSpeedBonus += buff.value;
          }
        });
      }

      // 应用现有减益效果到敌人属性（降低敌人防御和回避）
      let enemyDefenseReduction = 0;
      let enemyDodgeReduction = 0;
      let enemyAttackReduction = 0;
      if (battle.enemyDebuffs) {
        battle.enemyDebuffs.forEach(debuff => {
          if (debuff.type === 'enemyDefenseDown') {
            enemyDefenseReduction = debuff.value / 100;
          } else if (debuff.type === 'enemyDodgeDown') {
            enemyDodgeReduction = debuff.value / 100;
          } else if (debuff.type === 'enemyAttackDown') {
            enemyAttackReduction = debuff.value / 100;
          }
        });
      }

      // 应用敌人减益到伤害计算（降低敌人防御）
      const effectiveDefense = this.player.defense * (1 - enemyDefenseReduction);

      if (currentSkill && currentSkill.type === 'active') {
        skillName = currentSkill.name || '';

        // 应用主效果
        if (currentSkill.mainEffect) {
          const mainEffect = currentSkill.mainEffect;
          if (mainEffect.type === 'extraDamage') {
            // 额外伤害 = 基础伤害 * 百分比
            skillExtraDamage = Math.floor(damagePerHit * (mainEffect.value / 100));
          } else if (mainEffect.type === 'critDamage') {
            // 暴击伤害加成
            skillCritDamageBonus = mainEffect.value / 100;
          } else if (mainEffect.type === 'combo') {
            // 连击 = 基础伤害 * 百分比
            skillComboDamage = Math.floor(damagePerHit * (mainEffect.value / 100));
          }
        }

        // 应用增益效果 - 添加到玩家增益列表
        if (currentSkill.buffEffects && currentSkill.buffEffects.length > 0) {
          currentSkill.buffEffects.forEach(buff => {
            // 检查是否已存在同类增益，存在则更新值，不存在则添加
            const existingBuff = battle.playerBuffs.find(b => b.type === buff.type);
            if (existingBuff) {
              existingBuff.value = buff.value;
              existingBuff.turns = buff.duration;
            } else {
              battle.playerBuffs.push({
                type: buff.type,
                value: buff.value,
                turns: buff.duration
              });
            }
          });
        }

        // 应用减益效果 - 添加到敌人减益列表
        if (currentSkill.debuffEffects && currentSkill.debuffEffects.length > 0) {
          currentSkill.debuffEffects.forEach(debuff => {
            // 检查是否已存在同类减益，存在则更新值，不存在则添加
            const existingDebuff = battle.enemyDebuffs.find(d => d.type === debuff.type);
            if (existingDebuff) {
              existingDebuff.value = debuff.value;
              existingDebuff.turns = debuff.duration;
            } else {
              battle.enemyDebuffs.push({
                type: debuff.type,
                value: debuff.value,
                turns: debuff.duration
              });
            }
          });
        }
      }

      // 计算暴击（考虑招式暴击加成）
      const effectiveCritRate = critRate + skillCritBonus * 100;
      const effectiveCritDamage = critDamage + skillCritDamageBonus;
      const isCrit = Math.random() * 100 < effectiveCritRate;

      // 计算伤害（暴击时伤害乘以暴击伤害系数 + 招式额外伤害）
      const critMultiplier = isCrit ? effectiveCritDamage : 1;
      const finalDamage = Math.floor((damagePerHit + skillExtraDamage) * critMultiplier);

      // 扣除BOSS血量
      const prevBossHp = battle.bossHp;
      battle.bossHp -= finalDamage;

      // 当前战力用于显示（不含系数）
      const currentPower = combatPower.total || 0;

      // 记录攻击日志
      const battleTime = Math.floor(battle.battleTime);
      let logMessage = '';

      if (skillName && skillExtraDamage > 0) {
        // 有招式伤害加成
        if (battle.bossHp > 0) {
          if (isCrit) {
            logMessage = `暴击！${skillName}造成 ${formatNumber(finalDamage)} 伤害，BOSS剩余 ${formatNumber(Math.ceil(battle.bossHp))} 血量`;
          } else {
            logMessage = `${skillName}造成 ${formatNumber(finalDamage)} 伤害，BOSS剩余 ${formatNumber(Math.ceil(battle.bossHp))} 血量`;
          }
        } else {
          battle.bossHp = 0;
          if (isCrit) {
            logMessage = `暴击！${skillName}造成 ${formatNumber(finalDamage)} 伤害，BOSS击败！`;
          } else {
            logMessage = `${skillName}造成 ${formatNumber(finalDamage)} 伤害，BOSS击败！`;
          }
        }
      } else {
        // 无招式或无额外伤害
        if (battle.bossHp > 0) {
          if (isCrit) {
            logMessage = `暴击！造成 ${formatNumber(finalDamage)} 伤害(战力${formatNumber(currentPower)})，BOSS剩余 ${formatNumber(Math.ceil(battle.bossHp))} 血量`;
          } else {
            logMessage = `你造成 ${formatNumber(finalDamage)} 伤害(战力${formatNumber(currentPower)})，BOSS剩余 ${formatNumber(Math.ceil(battle.bossHp))} 血量`;
          }
        } else {
          battle.bossHp = 0;
          if (isCrit) {
            logMessage = `暴击！造成 ${formatNumber(finalDamage)} 伤害(战力${formatNumber(currentPower)})，BOSS击败！`;
          } else {
            logMessage = `你造成 ${formatNumber(finalDamage)} 伤害(战力${formatNumber(currentPower)})，BOSS击败！`;
          }
        }
      }

      this.addLog(logMessage, 'battle');

      // 轮换到下一个招式
      battle.skillIndex = (battle.skillIndex + 1) % 3;
      battle.lastAttackTime = now;

      // 触发攻击回调（用于动画和显示）
      if (this.onAttack) {
        this.onAttack(finalDamage, isCrit, skillName);
      }
    }

    // 检查是否胜利
    if (battle.bossHp <= 0) {
      battle.bossHp = 0;
      battle.state = 'win';
      // 记录最高通关关卡
      if (battle.level >= battle.maxUnlockedLevel) {
        battle.maxUnlockedLevel = battle.level;
      }
      // 发放奖励（应用银两加成）
      const baseReward = getLevelReward(battle.level);
      const silverBonus = getSilverBonus(this.player);
      const reward = Math.floor(baseReward * (1 + silverBonus));
      this.addSilver(reward);

      // 战斗胜利日志
      const winBattleTime = Math.floor(battle.battleTime);
      this.addLog(`战斗胜利！获得 ${formatNumber(reward)} 银两${silverBonus > 0 ? ` (+${(silverBonus * 100).toFixed(0)}%)` : ''}`, 'pickup', winBattleTime);

      // 处理掉落
      if (this.onDrop) {
        const drops = this.handleBattleDrop(battle);
        if (drops.length > 0) {
          this.onDrop(drops);
        }
      }

      // 延迟后自动处理，让玩家有时间点击按钮
      setTimeout(() => {
        if (battle.state === 'win') { // 确认状态还是 win
          if (battle.isLooping) {
            // 在循环模式：战斗胜利后继续在当前关卡循环
            this.retryCurrentLevel();
          } else {
            // 不在循环模式：自动进入下一关
            this.advanceToNextLevel();
          }
          this.savePlayer();
        }
      }, 1500);
    }

    // 检查是否失败
    if (battle.timeLeft <= 0 && battle.state === 'fighting') {
      battle.timeLeft = 0;
      battle.state = 'lose';

      // 发放10%奖励（应用银两加成）
      const baseReward = getLevelReward(battle.level);
      const silverBonus = getSilverBonus(this.player);
      const partialReward = Math.floor(baseReward * 0.1 * (1 + silverBonus));
      if (partialReward > 0) {
        this.addSilver(partialReward);
      }

      // 战斗失败日志（也是拾取奖励）
      const loseBattleTime = Math.floor(battle.battleTime);
      this.addLog(`挑战失败！获得 ${formatNumber(partialReward)} 银两`, 'pickup', loseBattleTime);

      // 退回上一关（如果大于1）
      if (battle.level > 1) {
        battle.level--;
      }
      // 重置当前关卡战斗数据，进入循环模式
      const maxHp = getBossHp(battle.level);
      battle.bossHp = maxHp;
      battle.maxBossHp = maxHp;
      battle.timeLeft = 30;
      battle.state = 'idle';
      battle.isLooping = true;
      // 保存数据
      this.savePlayer();
    }
  }

  // 重新开始当前关卡
  restartBattle() {
    const battle = this.player.battle;
    const level = battle.level;
    const maxHp = getBossHp(level);

    // 保留 isLooping 和 maxUnlockedLevel
    const isLooping = battle.isLooping;
    const maxUnlockedLevel = battle.maxUnlockedLevel;

    battle.level = level;
    battle.bossHp = maxHp;
    battle.maxBossHp = maxHp;
    battle.timeLeft = 30;
    battle.battleTime = 0;  // 重置战斗时间
    battle.state = 'fighting';
    battle.lastUpdate = Date.now();
    battle.isLooping = isLooping;
    battle.maxUnlockedLevel = maxUnlockedLevel;
  }

  // 获取当前关卡
  getLevel() {
    return this.player.battle.level;
  }

  // 获取最高通关关卡
  getMaxUnlockedLevel() {
    return this.player.battle.maxUnlockedLevel;
  }

  // 获取当前关卡战力要求
  getLevelRequirement() {
    return getLevelRequirement(this.player.battle.level);
  }

  // 进入下一关（玩家主动点击时调用）
  advanceToNextLevel() {
    const battle = this.player.battle;
    // 兼容旧存档：确保 maxUnlockedLevel 存在
    if (battle.maxUnlockedLevel === undefined) {
      battle.maxUnlockedLevel = battle.level;
    }
    // 玩家可以进入下一关（最多到 maxUnlockedLevel + 1）
    if (battle.level < battle.maxUnlockedLevel + 1) {
      battle.level++;
      battle.maxBossHp = getBossHp(battle.level);
      battle.bossHp = battle.maxBossHp;
      battle.timeLeft = 30;
      battle.state = 'idle';
      battle.lastUpdate = Date.now();
      // 退出循环模式
      battle.isLooping = false;
      this.savePlayer();
      return true;
    }
    return false;
  }

  // 玩家主动放弃（返回上一关并进入循环模式）
  giveUp() {
    const battle = this.player.battle;
    // 退回上一关
    if (battle.level > 1) {
      battle.level--;
    }
    // 进入循环模式
    battle.isLooping = true;
    // 重置战斗数据
    battle.maxBossHp = getBossHp(battle.level);
    battle.bossHp = battle.maxBossHp;
    battle.timeLeft = 30;
    battle.state = 'idle';
    battle.lastUpdate = Date.now();
    this.savePlayer();
  }

  // 玩家选择挑战下一关（与 advanceToNextLevel 相同，但用于 UI）
  challengeNextLevel() {
    return this.advanceToNextLevel();
  }

  // 重新挑战当前关卡
  retryCurrentLevel() {
    const battle = this.player.battle;
    const maxHp = getBossHp(battle.level);
    battle.bossHp = maxHp;
    battle.maxBossHp = maxHp;
    battle.timeLeft = 30;
    battle.battleTime = 0;  // 重置战斗时间
    battle.state = 'fighting';
    battle.lastUpdate = Date.now();
    // 保持 isLooping 状态
  }

  // 获取战斗日志
  getBattleLogs() {
    return this.player.battle.logs || [];
  }

  // 添加日志
  // type: 'battle' | 'pickup' | 'system'
  // 日志自动记录真实时间戳
  addLog(message, type = 'battle') {
    const battle = this.player.battle;
    if (!battle.logs) {
      battle.logs = [];
    }
    battle.logs.push({
      time: Date.now(),
      message: message,
      type: type
    });
    // 最多保留200条日志
    if (battle.logs.length > 200) {
      battle.logs = battle.logs.slice(-200);
    }
  }

  // 添加战斗日志（兼容旧接口）
  addBattleLog(message) {
    this.addLog(message, 'battle');
  }

  // 添加拾取日志
  addPickupLog(message) {
    this.addLog(message, 'pickup');
  }

  // 添加系统日志
  addSystemLog(message) {
    this.addLog(message, 'system');
  }

  // 清空战斗日志
  clearBattleLogs() {
    this.player.battle.logs = [];
  }

  // 计算当前关卡的掉落率（应用掉落加成）
  calculateDropRates(level) {
    const dropBonus = getDropBonus(this.player);
    const increase = (level - 1) * DROP_CONFIG.rateIncreasePerLevel;
    const multiplier = 1 + dropBonus;
    return {
      novice: (DROP_CONFIG.baseRates.novice + increase) * multiplier,
      refined: (DROP_CONFIG.baseRates.refined + increase) * multiplier,
      epic: (DROP_CONFIG.baseRates.epic + increase) * multiplier,
      legendary: (DROP_CONFIG.baseRates.legendary + increase) * multiplier,
      divine: (DROP_CONFIG.baseRates.divine + increase) * multiplier
    };
  }

  // 随机选择掉落类型
  rollDropType() {
    return DROP_CONFIG.types[Math.floor(Math.random() * DROP_CONFIG.types.length)];
  }

  // 生成掉落物品
  generateDrop(level, dropType, quality) {
    if (dropType === 'equipment') {
      const slot = DROP_CONFIG.equipmentSlots[Math.floor(Math.random() * DROP_CONFIG.equipmentSlots.length)];
      return generateEquipment(slot, quality);
    } else if (dropType === 'martialArt') {
      const category = DROP_CONFIG.martialArtCategories[Math.floor(Math.random() * DROP_CONFIG.martialArtCategories.length)];
      return generateMartialArt(category, quality);
    } else { // industryItem
      const type = DROP_CONFIG.industryTypes[Math.floor(Math.random() * DROP_CONFIG.industryTypes.length)];
      return { type, quality, count: 1 };
    }
  }

  // 处理战斗掉落
  handleBattleDrop(battle) {
    const dropRates = this.calculateDropRates(battle.level);
    const drops = [];

    // 每种品质独立判定是否掉落
    const qualities = ['divine', 'legendary', 'epic', 'refined', 'novice'];
    qualities.forEach(quality => {
      if (Math.random() * 100 < dropRates[quality]) {
        const dropType = this.rollDropType();
        const drop = this.generateDrop(battle.level, dropType, quality);
        drops.push({ type: dropType, item: drop, quality });
      }
    });

    return drops;
  }
}
