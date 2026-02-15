// 玩家数据管理模块

import { loadData, saveData, formatNumber } from './utils';

const PLAYER_KEY = 'wuxia_player_data';

// 默认玩家数据
function createDefaultPlayer() {
  return {
    name: '侠客',
    silver: 1000,            // 银两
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
      ring1: null,          // 戒指1
      ring2: null            // 戒指2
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
      maxBossHp: 300,       // BOSS最大血量
      timeLeft: 30,         // 剩余时间（秒）
      state: 'idle',         // 战斗状态: idle, fighting, win, lose
      lastUpdate: Date.now(), // 上次更新时间
      isLooping: false,      // 是否处于循环模式（失败后在上一关循环）
      logs: []              // 战斗日志数组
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

export class PlayerManager {
  constructor() {
    this.player = this.loadPlayer();
    this.onSilverChange = null; // 银两变化回调
  }

  // 设置银两变化回调
  setSilverChangeCallback(callback) {
    this.onSilverChange = callback;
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

      // 兼容旧存档：stayOnCurrentLevel 迁移到 isLooping
      if (saved.battle.stayOnCurrentLevel !== undefined) {
        saved.battle.isLooping = saved.battle.stayOnCurrentLevel;
        delete saved.battle.stayOnCurrentLevel;
      }

      // 只有当存档中的状态是 fighting 时才重置为 idle
      // 保留 win 和 lose 状态，让玩家可以继续操作
      if (saved.battle.state === 'fighting') {
        saved.battle.state = 'idle';
        saved.battle.bossHp = saved.battle.maxBossHp;
        saved.battle.timeLeft = 30;
      }
      saved.battle.lastUpdate = Date.now();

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

    // 战斗系数 = 1 + (根骨 / 1000)，保留1位小数
    // 每100点根骨增加0.1系数
    const attackCoefficient = Math.round((1 + totalPhysique / 1000) * 10) / 10;

    // 基础战力
    const basePower = totalAttack + totalDefense + totalDodge;

    // 伤害 = 战力 × 系数
    const damage = Math.floor(basePower * attackCoefficient);

    return {
      attack: totalAttack,
      defense: totalDefense,
      dodge: totalDodge,
      physique: totalPhysique,
      coefficient: attackCoefficient,
      damage: damage,
      total: basePower  // 战力 = 攻击 + 防御 + 回避（不含系数）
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

    // 清空并开始新的战斗日志
    this.clearBattleLogs();
    this.addBattleLog(`第${level}关 BOSS出现`);

    battle.level = level;
    battle.bossHp = maxHp;
    battle.maxBossHp = maxHp;
    battle.timeLeft = 30;
    battle.state = 'fighting';
    battle.lastUpdate = Date.now();
    battle.isLooping = isLooping;
    battle.maxUnlockedLevel = maxUnlockedLevel;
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

    // 更新时间
    battle.timeLeft -= elapsed;

    // 扣除BOSS血量（使用伤害）
    const combatPower = this.calculateCombatPower(totalPhysique);
    const damage = combatPower.damage * elapsed;
    const prevBossHp = battle.bossHp;
    battle.bossHp -= damage;

    // 记录伤害日志（每秒记录一次，避免日志过多）
    if (elapsed >= 0.5 || battle.bossHp <= 0) {
      const actualDamage = prevBossHp - Math.max(0, battle.bossHp);
      if (actualDamage > 0) {
        this.addBattleLog(`造成 ${formatNumber(Math.floor(actualDamage))} 伤害`);
        if (battle.bossHp > 0) {
          this.addBattleLog(`BOSS剩余 ${formatNumber(Math.ceil(battle.bossHp))} 血量`);
        }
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
      // 发放奖励
      const reward = getLevelReward(battle.level);
      this.addSilver(reward);

      // 战斗胜利日志
      this.addBattleLog(`战斗胜利！获得 ${formatNumber(reward)} 银两`);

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

      // 发放10%奖励
      const reward = getLevelReward(battle.level);
      const partialReward = Math.floor(reward * 0.1);
      if (partialReward > 0) {
        this.addSilver(partialReward);
      }

      // 战斗失败日志
      this.addBattleLog(`挑战失败！获得 ${formatNumber(partialReward)} 银两`);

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
    battle.state = 'fighting';
    battle.lastUpdate = Date.now();
    // 保持 isLooping 状态
  }

  // 获取战斗日志
  getBattleLogs() {
    return this.player.battle.logs || [];
  }

  // 添加战斗日志
  addBattleLog(message) {
    const battle = this.player.battle;
    if (!battle.logs) {
      battle.logs = [];
    }
    battle.logs.push({
      time: Date.now(),
      message: message
    });
    // 最多保留100条日志
    if (battle.logs.length > 100) {
      battle.logs = battle.logs.slice(-100);
    }
  }

  // 清空战斗日志
  clearBattleLogs() {
    this.player.battle.logs = [];
  }
}
