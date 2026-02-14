// 游戏主逻辑模块

import { PlayerManager } from './player';
import { EquipmentSystem } from './equipment';
import { MartialArtsSystem } from './martialArts';
import { IndustrySystem } from './industry';
import { UIManager } from './ui';
import { RankManager } from './rank';

// 兼容浏览器测试环境 - 设置全局tt对象
if (typeof tt === 'undefined') {
  window.tt = {
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
    createCanvas: () => {
      const canvas = document.createElement('canvas');
      canvas.width = 375;
      canvas.height = 667;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      document.body.appendChild(canvas);
      return canvas;
    },
    onTouchStart: (cb) => {
      document.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          cb({ touches: [e.touches[0]] });
        }
      });
    },
    onShow: (cb) => { window.addEventListener('focus', cb); },
    onHide: (cb) => { window.addEventListener('blur', cb); },
    setStorageSync: (k, v) => localStorage.setItem(k, v),
    getStorageSync: (k) => localStorage.getItem(k),
    showToast: (opts) => console.log('Toast:', opts.title),
    createSelectorQuery: () => ({
      select: () => ({ node: (cb) => cb({}) }),
      exec: () => {}
    })
  };
}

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
  }

  // 初始化游戏
  init() {
    // 获取系统信息
    const systemInfo = tt.getSystemInfoSync();
    this.width = systemInfo.windowWidth;
    this.height = systemInfo.windowHeight;

    // 创建画布
    this.canvas = tt.createCanvas();
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    if (this.canvas.type !== undefined) {
      this.canvas.type = '2d';
    }
    this.ctx = this.canvas.getContext('2d');

    // 初始化各个模块
    this.playerManager = new PlayerManager();
    this.equipmentSystem = new EquipmentSystem();
    this.martialArtsSystem = new MartialArtsSystem();
    this.industrySystem = new IndustrySystem();
    this.rankManager = new RankManager();
    this.uiManager = new UIManager(this.ctx, this.width, this.height);
    this.uiManager.onInteraction = (action) => this.handleInteraction(action);

    // 生成初始装备和武学（如果是新玩家）
    this.tryGenerateStarterItems();

    // 同步已装备的武学数据（确保引用正确的对象）
    this.syncEquippedMartialArts();

    // 设置定期保存和收入
    this.lastSaveTime = Date.now();
    this.lastIncomeTime = Date.now();

    // 启动游戏循环
    this.start();

    console.log('游戏初始化完成');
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

    // 如果没有装备，生成初始装备并自动装备
    if (!hasEquipment) {
      const starterEquipment = this.equipmentSystem.generateStarterEquipment();
      starterEquipment.forEach(eq => {
        this.playerManager.equip(eq);
      });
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

  // 触发银两增加动画
  triggerSilverAnimation(amount) {
    this.silverChange = { amount, time: Date.now() };
  }

  // 游戏更新
  update(deltaTime) {
    // 更新动画
    this.uiManager.updateAnimation(deltaTime);

    // 记录上一帧战斗状态，用于检测状态变化
    const prevBattle = this.playerManager.getBattle();
    const prevState = prevBattle.state;

    // 计算所有已学会武学的根骨总和
    const totalPhysique = this.calculateTotalPhysique();

    // 更新战斗（传入总根骨用于计算战斗系数）
    this.playerManager.updateBattle(deltaTime, totalPhysique);

    // 检测战斗状态变化，触发银两动画
    const battle = this.playerManager.getBattle();
    if (prevState !== 'win' && battle.state === 'win') {
      // 战斗胜利，触发银两动画
      const reward = 50 + (battle.level - 1) * 50;
      this.triggerSilverAnimation(reward);
    } else if (prevState !== 'lose' && battle.state === 'lose') {
      // 战斗失败，触发鼓励奖动画
      const reward = Math.floor((50 + battle.level * 50) * 0.1);
      if (reward > 0) {
        this.triggerSilverAnimation(reward);
      }
    }

    // 自动开始战斗：任何战力都可开始（当前空闲时）

    if (battle.state === 'idle') {
      this.playerManager.startBattle();
    }

    // 产业被动收入（每秒）
    const now = Date.now();
    if (now - this.lastIncomeTime >= 1000) {
      const income = this.industrySystem.getTotalIncome();
      if (income > 0) {
        this.playerManager.addSilver(income);
      }
      this.lastIncomeTime = now;
    }

    // 自动保存
    const now = Date.now();
    if (now - this.lastSaveTime > this.saveInterval) {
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

    // 准备渲染数据
    const viewData = {
      currentView: this.uiManager.currentView,
      player: player,
      equipment: equipment,
      martialArts: martialArts,
      inventory: inventory,
      martialArtsList: martialArtsList,
      inventorySize: this.equipmentSystem.getInventorySize(),
      maxInventorySize: this.equipmentSystem.getMaxInventorySize(),
      combatPower: combatPower,
      coefficient: combatPower.coefficient,
      industries: this.industrySystem.getIndustries(),
      industryItems: this.equipmentSystem.getIndustryItems(),
      rankData: this.rankManager.getLocalRank(),
      battle: battle,
      levelRequirement: levelRequirement,
      silverChange: this.silverChange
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
        this.uiManager.currentView = action.view;
        break;
      case 'equipItem':
        this.handleEquipItem(action.item);
        break;
      case 'unequipItem':
        this.handleUnequipItem(action.slot);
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
        // 关闭人物详情弹层
        const mainView = this.uiManager.views.main;
        if (mainView) {
          mainView.showPlayerDetail = false;
        }
        break;
    }
  }

  // 删除存档
  handleDeleteSave() {
    // 清除所有存储数据
    tt.setStorageSync('wuxia_player_data', '');
    tt.setStorageSync('wuxia_inventory_data', '');
    tt.setStorageSync('wuxia_martial_arts_data', '');
    tt.setStorageSync('wuxia_industry_data', '');
    tt.setStorageSync('wuxia_industry_items_data', '');

    // 重新初始化玩家数据
    this.playerManager = new PlayerManager();
    this.equipmentSystem = new EquipmentSystem();
    this.martialArtsSystem = new MartialArtsSystem();
    this.industrySystem = new IndustrySystem();

    // 生成初始装备和武学
    this.tryGenerateStarterItems();

    // 同步已装备的武学数据
    this.syncEquippedMartialArts();

    // 关闭弹层
    const mainView = this.uiManager.views.main;
    if (mainView) {
      mainView.showPlayerDetail = false;
    }

    console.log('存档已删除并重新初始化');
  }

  // 装备物品
  handleEquipItem(item) {
    this.playerManager.equip(item);
    this.equipmentSystem.removeItem(item.id);
  }

  // 卸下装备
  handleUnequipItem(slot) {
    const equipment = this.playerManager.getEquipment();
    const item = equipment[slot];
    if (item) {
      this.playerManager.unequip(slot);
      this.equipmentSystem.addItem(item);
    }
  }

  // 装备武学
  handleEquipMartialArt(martialArt) {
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
  }

  // 卸下武学
  handleUnequipMartialArt(category) {
    this.playerManager.unequipMartialArt(category);
  }

  // 升级武学
  handleUpgradeMartialArt(martialArtId) {
    const cost = this.martialArtsSystem.getUpgradeCost(martialArtId);
    if (this.playerManager.spendSilver(cost)) {
      this.martialArtsSystem.upgradeMartialArt(martialArtId);
      // 同步更新已装备的武学数据
      this.syncEquippedMartialArts();
    }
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
