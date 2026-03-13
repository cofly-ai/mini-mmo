// 游戏主逻辑模块

import { PlayerManager } from './player';
import { EquipmentSystem } from './equipment';
import { MartialArtsSystem } from './martialArts';
import { IndustrySystem, INDUSTRY_ITEMS } from './industry';
import { UIManager } from './ui';
import { RankManager } from './rank';
import { loadData } from './utils';
import { TALENTS } from './data/talents';
import { ORIGINS } from './data/origins';

const PLAYER_KEY = 'wuxia_player_data';

export class Game {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.width = 0;
    this.height = 0;

    // 游戏模块
    this.playerManager = null;
    this.equipmentSystem = null;
    this.martialArtsSystem = null;
    this.industrySystem = null;
    this.uiManager = null;
    this.rankManager = null;

    // 游戏循环
    this.isRunning = false;
    this.lastTime = 0;
    this.animationFrameId = null;

    // 游戏状态
    this.lastSaveTime = 0;
    this.saveInterval = 10000; // 10秒保存一次
    this.lastIncomeTime = 0; // 上次收入时间

    // 银两动画状态
    this.silverChange = { amount: 0, time: 0 };

    // 战力变化动画状态
    this.combatPowerChange = { amount: 0, time: 0 };
  }

  // 初始化游戏
  init() {
    // 获取系统信息
    const systemInfo = tt.getSystemInfoSync();
    this.width = systemInfo.windowWidth;
    this.height = systemInfo.windowHeight;
 
    // 创建画布
    this.canvas = tt.createCanvas();
    this.canvas.width = systemInfo.windowWidth;
    this.canvas.height = systemInfo.windowHeight;

    this.ctx = this.canvas.getContext('2d');

    // 初始化各个模块
    this.playerManager = new PlayerManager();
    this.equipmentSystem = new EquipmentSystem();
    this.martialArtsSystem = new MartialArtsSystem();
    this.industrySystem = new IndustrySystem();
    this.rankManager = new RankManager();
    this.uiManager = new UIManager(this.canvas, this.width, this.height);
    this.uiManager.onInteraction = (action) => this.handleInteraction(action);

    // 监听窗口大小变化（仅浏览器环境）
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('resize', () => {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.uiManager.resize(this.width, this.height);
      });
    }

    // 设置银两变化统一回调（触发动画）
    this.playerManager.setSilverChangeCallback((amount) => {
      this.triggerSilverAnimation(amount);
    });

    // 设置攻击回调（触发战斗动画）
    this.playerManager.setAttackCallback((damage, isCrit, skillName) => {
      const mainView = this.uiManager.views.main;
      if (mainView && mainView.adventurePanel && mainView.adventurePanel.battlePanel) {
        mainView.adventurePanel.battlePanel.triggerAttack(damage, isCrit, skillName);
      }
    });

    // 设置掉落回调（处理战斗掉落）
    this.playerManager.setDropCallback((drops) => {
      drops.forEach(drop => {
        const qualityNames = { novice: '凡品', refined: '精品', epic: '珍品', legendary: '极品', divine: '神品' };
        const qualityName = qualityNames[drop.quality];

        if (drop.type === 'equipment') {
          this.equipmentSystem.addItem(drop.item);
          this.playerManager.addPickupLog(`获得 ${qualityName}${drop.item.name}`);
        } else if (drop.type === 'martialArt') {
          const result = this.martialArtsSystem.addOrUpgradeMartialArt(drop.item);
          if (result.action === 'upgraded') {
            const upgradedMa = this.martialArtsSystem.getMartialArt(result.martialArt.id);
            const newLevel = upgradedMa ? upgradedMa.level : 1;
            this.playerManager.addPickupLog(`${drop.item.name}升级至Lv.${newLevel}`);
            // 同步已装备的武学数据（可能正在装备此武学）
            this.syncEquippedMartialArts();
          } else {
            this.playerManager.addPickupLog(`学会 ${qualityName}${drop.item.name}`);
          }
        } else if (drop.type === 'industryItem') {
          this.equipmentSystem.addIndustryItem(drop.item.type, drop.item.quality, drop.item.count);
          const itemNames = INDUSTRY_ITEMS[drop.item.type] || {};
          const itemName = itemNames[drop.item.quality] || '产业道具';
          this.playerManager.addPickupLog(`获得 ${qualityName}${itemName}`);
        }
      });
    });

    // 检测是否需要创建角色（存档为空时显示创建角色界面）
    const savedPlayer = loadData(PLAYER_KEY);
    if (!savedPlayer) {
      // 显示创建角色界面
      this.uiManager.showCreateCharacter = true;
      // 不生成初始装备，等待角色创建完成
      return;
    }

    // 生成初始装备和武学（如果是新玩家）
    this.tryGenerateStarterItems();

    // 同步已装备的武学数据（确保引用正确的对象）
    this.syncEquippedMartialArts();

    // 设置定期保存和收入
    this.lastSaveTime = Date.now();
    this.lastIncomeTime = Date.now();

    // 启动游戏循环
    this.start();
  }

  // 启动游戏循环
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop();
  }

  // 停止游戏循环
  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  // 主循环
  loop() {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // 限制最大deltaTime，防止切后台后时间跳跃过大
    const dt = Math.min(deltaTime, 0.1);

    // 更新
    this.update(dt);

    // 渲染
    this.render();

    // 继续循环
    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  // 尝试生成初始物品
  tryGenerateStarterItems() {
    const player = this.playerManager.getPlayer();

    // 检查是否有任何装备
    const equipment = this.playerManager.getEquipment();
    const hasEquipment = Object.values(equipment).some(eq => eq !== null);

    // 检查是否有任何武学
    const martialArts = this.martialArtsSystem.getMartialArts();
    const hasMartialArts = martialArts.length > 0;

    // 同步行囊数据：更新已装备物品的 isEquipped 状态（修复旧数据不一致问题）
    this.equipmentSystem.syncEquipStatus(equipment);

    // 如果没有装备，生成初始装备并自动装备
    if (!hasEquipment) {
      const starterEquipment = this.equipmentSystem.generateStarterEquipment();
      starterEquipment.forEach(eq => {
        // 添加到行囊
        this.equipmentSystem.addItem(eq);
        // 装备到玩家身上
        this.playerManager.equip(eq);
      });
      // 同步初始装备的装备状态
      this.equipmentSystem.syncEquipStatus(this.playerManager.getEquipment());
    }

    // 如果没有武学，生成初始武学并自动装备
    if (!hasMartialArts) {
      const starterMartialArts = this.martialArtsSystem.generateStarterMartialArts();
      starterMartialArts.forEach(ma => {
        this.playerManager.equipMartialArt(ma);
      });
    }

    // 上报战力到排行榜
    const totalPhysique = this.calculateTotalPhysique();
    const combatPower = this.playerManager.getCombatPower(totalPhysique);
    this.rankManager.reportScore(combatPower.total, player.name);
  }

  // 计算所有已学会武学的根骨总和
  calculateTotalPhysique() {
    const allMartialArts = this.martialArtsSystem.getMartialArts();
    let totalPhysique = 0;
    allMartialArts.forEach(ma => {
      if (ma && ma.attrs) {
        totalPhysique += ma.attrs.physique || 0;
      }
    });
    return totalPhysique;
  }

  // 触发银两变化动画
  triggerSilverAnimation(amount) {
    this.silverChange = { amount, time: Date.now() };
  }

  // 触发战力变化动画
  triggerCombatPowerAnimation(amount) {
    this.combatPowerChange = { amount, time: Date.now() };
  }

  // 计算并触发战力变化（传入旧战力，返回新战力）
  calculateCombatPowerChange(oldCombatPower, newCombatPower) {
    const diff = newCombatPower.total - oldCombatPower.total;
    if (diff !== 0) {
      this.triggerCombatPowerAnimation(diff);
    }
    return newCombatPower;
  }

  // 游戏更新
  update(deltaTime) {
    // 更新动画
    this.uiManager.updateAnimation(deltaTime);

    // 更新战斗面板动画
    const mainView = this.uiManager.views.main;
    if (mainView && mainView.adventurePanel && mainView.adventurePanel.battlePanel) {
      mainView.adventurePanel.battlePanel.updateAnimation(deltaTime);
    }

    // 战斗系统（创建角色界面时不进行战斗）
    if (!this.uiManager.showCreateCharacter) {
      // 记录上一帧战斗状态
      const prevBattle = this.playerManager.getBattle();

      // 计算所有已学会武学的根骨总和
      const totalPhysique = this.calculateTotalPhysique();

      // 更新战斗（传入总根骨用于计算战斗系数）
      // 战斗胜利/失败的银两奖励通过 PlayerManager.addSilver 回调自动触发动画
      this.playerManager.updateBattle(deltaTime, totalPhysique);

      // 自动开始战斗：idle 状态时自动开始
      const battle = this.playerManager.getBattle();
      if (battle.state === 'idle') {
        this.playerManager.startBattle();
      }
    }

    // 产业被动收入（创建角色界面时不产生收入）
    const now = Date.now();
    if (!this.uiManager.showCreateCharacter && now - this.lastIncomeTime >= 1000) {
      const income = this.industrySystem.getTotalIncome();
      if (income > 0) {
        this.playerManager.addSilver(income); // 通过回调触发动画
      }
      this.lastIncomeTime = now;
    }

    // 自动保存（创建角色界面时不保存）
    if (!this.uiManager.showCreateCharacter && now - this.lastSaveTime > this.saveInterval) {
      this.saveGame();
      this.lastSaveTime = now;
    }
  }

  // 游戏渲染
  render() {
    const player = this.playerManager.getPlayer();
    const equipment = this.playerManager.getEquipment();
    const martialArts = this.playerManager.getEquippedMartialArts();
    const inventory = this.equipmentSystem.getInventory();
    const martialArtsList = this.martialArtsSystem.getMartialArts();

    // 计算所有已学会武学的根骨总和
    const totalPhysique = this.calculateTotalPhysique();
    const combatPower = this.playerManager.getCombatPower(totalPhysique);

    const battle = this.playerManager.getBattle();
    const levelRequirement = this.playerManager.getLevelRequirement();
    const industryIncome = this.industrySystem.getTotalIncome();

    // 准备渲染数据
    const viewData = {
      currentView: this.uiManager.currentViewName,
      player: player,
      equipment: equipment,
      martialArts: martialArts,
      inventory: inventory,
      martialArtsList: martialArtsList,
      inventorySize: this.equipmentSystem.getInventorySize(),
      maxInventorySize: this.equipmentSystem.getMaxInventorySize(),
      combatPower: combatPower,
      attackSpeed: combatPower.attackSpeed,
      industries: this.industrySystem.getIndustries(),
      industryItems: this.equipmentSystem.getIndustryItems(),
      industryIncome: industryIncome,
      rankData: this.rankManager.getLocalRank(),
      battle: battle,
      battleLogs: this.playerManager.getBattleLogs(),
      maxUnlockedLevel: this.playerManager.getMaxUnlockedLevel(),
      levelRequirement: levelRequirement,
      silverChange: this.silverChange,
      combatPowerChange: this.combatPowerChange
    };

    this.uiManager.render(viewData);
  }

  // 保存游戏
  saveGame() {
    this.playerManager.savePlayer();
    this.equipmentSystem.saveInventory();
    this.equipmentSystem.saveIndustryItems();
    this.martialArtsSystem.saveMartialArts();
    this.industrySystem.saveIndustries();

    // 上报战力
    const totalPhysique = this.calculateTotalPhysique();
    const combatPower = this.playerManager.getCombatPower(totalPhysique);
    this.rankManager.reportScore(combatPower.total, this.playerManager.getName());
  }

  // 处理用户交互
  handleInteraction(action) {
    if (!action) return;

    switch (action.type) {
      case 'switchView':
        this.uiManager.setCurrentView(action.view);
        break;
      case 'equipItem':
        this.handleEquipItem(action.item);
        break;
      case 'unequipItem':
        this.handleUnequipItem(action.slot);
        break;
      case 'sellItem':
        this.handleSellItem(action.item);
        break;
      case 'equipMartialArt':
        this.handleEquipMartialArt(action.martialArt);
        break;
      case 'unequipMartialArt':
        this.handleUnequipMartialArt(action.category);
        break;
      case 'upgradeMartialArt':
        this.handleUpgradeMartialArt(action.martialArtId);
        break;
      case 'upgradeIndustry':
        this.handleUpgradeIndustry(action.industryType);
        break;
      case 'deleteSave':
        this.handleDeleteSave();
        break;
      case 'closePlayerDetail':
        // 关闭人物详情弹层（已在UIManager中处理）
        break;
      case 'selectAvatar':
        // 玩家选择头像
        if (action.index !== undefined) {
          this.playerManager.setAvatarIndex(action.index);
          // 同时保存性别
          if (action.gender) {
            this.playerManager.setGender(action.gender);
          }
        }
        break;
      case 'challenge':
        // 玩家点击"挑战"按钮
        if (this.playerManager.getBattle().state === 'idle') {
          this.playerManager.startBattle();
        }
        break;
      case 'advanceLevel':
        // 玩家点击"挑战下一关"按钮，进入下一关并开始战斗
        if (this.playerManager.advanceToNextLevel()) {
          this.playerManager.startBattle();
        }
        break;
      case 'giveUp':
        // 玩家点击"放弃"按钮，返回上一关并进入循环模式
        this.playerManager.giveUp();
        break;
      case 'createCharacter':
        this.handleCreateCharacter(action);
        break;
      case 'travelMove':
        this.handleTravelMove(action);
        break;
    }
  }

  // 处理游历移动
  handleTravelMove(action) {
    const { direction, targetAreaId } = action;
    if (!targetAreaId) return;

    const player = this.playerManager.getPlayer();
    if (!player.travel) {
      player.travel = {
        currentArea: 'baiyun/baiyunentrance',
        visitedAreas: ['baiyun/baiyunentrance'],
        moveCount: 0
      };
    }

    // 更新当前位置
    player.travel.currentArea = targetAreaId;
    player.travel.moveCount = (player.travel.moveCount || 0) + 1;

    // 添加到已访问列表
    if (!player.travel.visitedAreas.includes(targetAreaId)) {
      player.travel.visitedAreas.push(targetAreaId);
    }

    // 标记需要重新渲染
    this.uiManager.needsRender = true;
  }

  // 处理创建角色
  handleCreateCharacter(action) {
    if (action.action === 'create') {
      const { name, gender, avatarIndex, talent, origin } = action.data;

      // 获取天赋和出身配置
      const talentConfig = TALENTS[talent];
      const originConfig = ORIGINS[origin];

      // 设置玩家数据
      const player = this.playerManager.getPlayer();
      player.name = name;
      player.gender = gender;
      player.avatarIndex = avatarIndex;
      player.talent = talent;
      player.origin = origin;

      // 根据出身设置初始银两
      const baseSilver = 50; // 基础银两
      player.silver = baseSilver + (originConfig ? originConfig.initialSilver : 0);

      // 保存玩家数据
      this.playerManager.savePlayer();

      // 关闭创建角色界面
      this.uiManager.showCreateCharacter = false;

      // 生成初始装备和武学
      this.tryGenerateStarterItems();

      // 同步已装备的武学数据
      this.syncEquippedMartialArts();

      // 启动游戏循环（如果是首次创建角色，循环尚未启动）
      if (!this.isRunning) {
        this.lastSaveTime = Date.now();
        this.lastIncomeTime = Date.now();
        this.start();
      }
    } else if (action.action === 'randomName') {
      // 更新创建角色视图中的姓名
      if (this.uiManager.createCharacterView) {
        this.uiManager.createCharacterView.setName(action.name);
      }
    }
  }

  // 删除存档
  handleDeleteSave() {
    // 清除所有存储数据（完全删除，而不是设置为空字符串）
    tt.removeStorageSync('wuxia_player_data');
    tt.removeStorageSync('wuxia_inventory_data');
    tt.removeStorageSync('wuxia_martial_arts_data');
    tt.removeStorageSync('wuxia_industry_data');
    tt.removeStorageSync('wuxia_industry_items_data');

    // 显示创建角色界面
    this.uiManager.showCreateCharacter = true;

    // 重置所有模块数据（保留模块实例，回调仍然有效）
    this.playerManager.resetPlayer();
    this.equipmentSystem.reset();
    this.martialArtsSystem.reset();
    this.industrySystem.reset();

    // 注意：不生成初始装备，等待角色创建完成

    // 关闭弹层
    const mainView = this.uiManager.views.main;
    if (mainView) {
      mainView.showPlayerDetail = false;
    }
  }

  // 装备物品
  handleEquipItem(item) {
    // 获取装备前的战力
    const oldCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());

    const equipment = this.playerManager.getEquipment();
    const currentEquipped = equipment[item.slot];
    const isAlreadyEquipped = currentEquipped && currentEquipped.id === item.id;

    // 如果槽位已有装备，直接替换（不需要从行囊移除旧装备，因为它们都在行囊中）
    this.playerManager.equip(item);

    // 同步更新行囊中所有物品的装备状态
    this.equipmentSystem.syncEquipStatus(this.playerManager.getEquipment());

    // 获取装备后的战力并触发动画
    const newCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
    this.calculateCombatPowerChange(oldCombatPower, newCombatPower);
  }

  // 卸下装备
  handleUnequipItem(slot) {
    const equipment = this.playerManager.getEquipment();
    const item = equipment[slot];
    if (item) {
      // 获取卸下前的战力
      const oldCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());

      this.playerManager.unequip(slot);

      // 同步更新行囊中所有物品的装备状态
      this.equipmentSystem.syncEquipStatus(this.playerManager.getEquipment());

      // 获取卸下后的战力并触发动画
      const newCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
      this.calculateCombatPowerChange(oldCombatPower, newCombatPower);
    }
  }

  // 出售物品
  handleSellItem(item) {
    if (!item) return;

    // 计算售价：基于品质和基础属性
    const sellPrice = this.calculateSellPrice(item);
    if (sellPrice <= 0) return;

    // 检查物品是否已装备
    const equipment = this.playerManager.getEquipment();
    const isEquipped = Object.values(equipment).some(eq => eq && eq.id === item.id);

    // 如果已装备，先获取战力变化
    let oldCombatPower = null;
    let newCombatPower = null;
    if (isEquipped) {
      oldCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
      this.playerManager.unequip(item.slot);
      newCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
    }

    // 从背包移除物品
    this.equipmentSystem.removeItem(item.id);

    // 增加银两
    this.playerManager.addSilver(sellPrice);

    // 触发动画
    if (isEquipped && oldCombatPower && newCombatPower) {
      this.calculateCombatPowerChange(oldCombatPower, newCombatPower);
    }
  }

  // 计算物品售价
  calculateSellPrice(item) {
    // 品质基础价格
    const qualityPrices = {
      novice: 10,
      refined: 50,
      epic: 200,
      legendary: 1000,
      divine: 5000
    };

    const basePrice = qualityPrices[item.quality] || 10;

    // 加上装备属性加成
    const attrs = item.attrs || {};
    const attrBonus = (attrs.attack || 0) + (attrs.defense || 0) + (attrs.dodge || 0);

    // 词缀加成
    const affixBonus = (item.affixes || []).reduce((sum, affix) => sum + (affix.value || 0), 0);

    return basePrice + attrBonus + affixBonus;
  }

  // 装备武学
  handleEquipMartialArt(martialArt) {
    // 获取装备前的战力
    const oldCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());

    // 从martialArtsSystem获取最新武学数据
    const latestMa = this.martialArtsSystem.getMartialArt(martialArt.id);

    // 先卸下该分类当前装备的武学
    const currentMa = this.playerManager.getEquippedMartialArts()[martialArt.category];
    if (currentMa) {
      this.playerManager.unequipMartialArt(martialArt.category);
    }

    // 装备新的武学
    if (latestMa) {
      this.playerManager.equipMartialArt(latestMa);
    }

    // 获取装备后的战力并触发动画
    const newCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
    this.calculateCombatPowerChange(oldCombatPower, newCombatPower);
  }

  // 卸下武学
  handleUnequipMartialArt(category) {
    // 获取卸下前的战力
    const oldCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());

    this.playerManager.unequipMartialArt(category);

    // 获取卸下后的战力并触发动画
    const newCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
    this.calculateCombatPowerChange(oldCombatPower, newCombatPower);
  }

  // 升级武学
  handleUpgradeMartialArt(martialArtId) {
    // 获取升级前的战力
    const oldCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());

    const cost = this.martialArtsSystem.getUpgradeCost(martialArtId);
    if (this.playerManager.spendSilver(cost)) {
      this.martialArtsSystem.upgradeMartialArt(martialArtId);
      // 同步更新已装备的武学数据
      this.syncEquippedMartialArts();
    }

    // 获取升级后的战力并触发动画
    const newCombatPower = this.playerManager.getCombatPower(this.calculateTotalPhysique());
    this.calculateCombatPowerChange(oldCombatPower, newCombatPower);
  }

  // 升级产业
  handleUpgradeIndustry(industryType) {
    const industryItems = this.equipmentSystem.getIndustryItems();
    const success = this.industrySystem.upgradeIndustry(industryType, industryItems);
    if (success) {
      this.equipmentSystem.saveIndustryItems();
    }
  }

  // 同步已装备的武学数据（确保使用最新数据）
  syncEquippedMartialArts() {
    const equipped = this.playerManager.getEquippedMartialArts();
    Object.keys(equipped).forEach(category => {
      const ma = equipped[category];
      if (ma) {
        // 从martialArtsSystem获取最新数据
        const latestMa = this.martialArtsSystem.getMartialArt(ma.id);
        if (latestMa) {
          this.playerManager.equipMartialArt(latestMa);
        }
      }
    });
  }

  // 暂停游戏（切后台时调用）
  onPause() {
    this.stop();
    this.saveGame();
  }

  // 恢复游戏（切回前台时调用）
  onResume() {
    this.start();
  }

  // 销毁游戏
  destroy() {
    this.saveGame();
    this.stop();
  }
}
