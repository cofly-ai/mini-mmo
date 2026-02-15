// 主界面组件 - 战斗界面

import { BaseComponent } from './base';
import { formatNumber, QUALITY_COLORS, EQUIP_SLOTS, MARTIAL_ART_CATEGORIES } from '../utils';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 战斗日志滚动偏移量
    this.logScrollOffset = 0;

    // 日志类型筛选
    this.logFilter = 'all'; // all | pickup | battle | system

    // 日志类型标签配置
    this.logTabs = [
      { key: 'all', name: '全部' },
      { key: 'pickup', name: '拾取' },
      { key: 'battle', name: '战斗' },
      { key: 'system', name: '系统' }
    ];
  }

  // 渲染主界面内容（不包含banner和底部导航）
  renderContent(viewData) {
    const { player, combatPower, battle, maxUnlockedLevel, levelRequirement, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 战斗区域
    const battlePanelX = padding;
    const battlePanelY = contentStartY + 10;
    const battlePanelWidth = width - padding * 2;
    const battlePanelHeight = 260;

    // 战斗面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(battlePanelX, battlePanelY, battlePanelWidth, battlePanelHeight, 12);
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    this.drawRoundedRect(battlePanelX, battlePanelY, battlePanelWidth, battlePanelHeight, 12);
    ctx.stroke();

    // 关卡标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`第 ${battle.level} 关`, width / 2, battlePanelY + 30);

    // 战斗状态
    let statusText = '';
    let statusColor = colors.textSecondary;

    if (battle.state === 'idle') {
      // 判断是否已通关当前关卡
      const isLevelCleared = battle.level <= maxUnlockedLevel;
      if (isLevelCleared && battle.level < battle.maxBossHp / 300) {
        // 已通关过，显示等待玩家挑战
        statusText = '已通关，等待挑战';
      } else {
        statusText = '等待挑战...';
      }
    } else if (battle.state === 'fighting') {
      statusText = '战斗中...';
      statusColor = colors.accent;
    } else if (battle.state === 'win') {
      statusText = '胜利！';
      statusColor = colors.green;
    } else if (battle.state === 'lose') {
      statusText = '挑战失败';
      statusColor = colors.attack;
    }

    ctx.fillStyle = statusColor;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(statusText, width / 2, battlePanelY + 55);

    // BOSS血量条
    const hpBarX = battlePanelX + 20;
    const hpBarY = battlePanelY + 75;
    const hpBarWidth = battlePanelWidth - 40;
    const hpBarHeight = 20;

    // 血条背景
    ctx.fillStyle = colors.bgLight;
    this.drawRoundedRect(hpBarX, hpBarY, hpBarWidth, hpBarHeight, 4);
    ctx.fill();

    // 血条前景
    const hpPercent = battle.bossHp / battle.maxBossHp;
    const hpWidth = hpBarWidth * hpPercent;

    if (hpPercent > 0.6) {
      ctx.fillStyle = colors.green;
    } else if (hpPercent > 0.3) {
      ctx.fillStyle = colors.gold;
    } else {
      ctx.fillStyle = colors.attack;
    }

    if (hpWidth > 0) {
      this.drawRoundedRect(hpBarX, hpBarY, hpWidth, hpBarHeight, 4);
      ctx.fill();
    }

    // 血量文字（垂直居中）
    ctx.fillStyle = colors.text;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${formatNumber(Math.ceil(battle.bossHp))} / ${formatNumber(battle.maxBossHp)}`, hpBarX + hpBarWidth / 2, hpBarY + hpBarHeight / 2);
    ctx.textBaseline = 'alphabetic';

    // 剩余时间（仅战斗进行中显示）
    if (battle.state === 'fighting') {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`剩余时间: ${Math.ceil(battle.timeLeft)}秒`, width / 2, battlePanelY + 120);
    }

    // 战力要求 vs 伤害
    const requirementY = battlePanelY + 145;
    ctx.textAlign = 'left';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`战力要求: ${formatNumber(levelRequirement)}`, hpBarX, requirementY);

    ctx.textAlign = 'right';
    ctx.fillStyle = colors.green;
    // 显示伤害
    ctx.fillText(`伤害: ${formatNumber(combatPower.damage)}`, hpBarX + hpBarWidth, requirementY);

    // 挑战按钮区域
    const buttonY = battlePanelY + 180;
    const buttonWidth = 140;
    const buttonHeight = 35;
    const buttonX = (width - buttonWidth) / 2;

    // 按钮文本和状态
    let buttonText = '挑战';
    let buttonEnabled = true;
    let buttonAction = 'challenge'; // challenge | advanceLevel | giveUp

    if (battle.state === 'idle' || battle.state === 'fighting') {
      if (battle.isLooping) {
        // 在循环模式：显示"挑战下一关"
        buttonText = '挑战下一关';
        buttonAction = 'advanceLevel';
      } else {
        // 正常模式：显示"放弃"
        buttonText = '放弃';
        buttonAction = 'giveUp';
      }
    } else if (battle.state === 'win') {
      // 战斗胜利后
      if (battle.isLooping) {
        // 在循环模式：继续自动战斗
        buttonText = '即将再次挑战';
        buttonEnabled = false;
      } else {
        // 正常模式：自动进入下一关
        buttonText = '自动进入下一关';
        buttonEnabled = false;
      }
    } else if (battle.state === 'lose') {
      // 战斗失败后
      if (battle.isLooping) {
        // 在循环模式：显示"挑战下一关"
        buttonText = '挑战下一关';
        buttonAction = 'advanceLevel';
      } else {
        // 正常模式：显示"放弃"
        buttonText = '放弃';
        buttonAction = 'giveUp';
      }
    }

    // 绘制按钮
    if (buttonEnabled) {
      ctx.fillStyle = colors.accent;
    } else {
      ctx.fillStyle = colors.textSecondary;
    }
    this.drawRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(buttonText, buttonX + buttonWidth / 2, buttonY + buttonHeight / 2);
    ctx.textBaseline = 'alphabetic';

    // 保存按钮区域供点击检测
    this.challengeButton = { x: buttonX, y: buttonY, width: buttonWidth, height: buttonHeight, action: buttonAction, enabled: buttonEnabled };

    // 战斗状态文字说明
    const hintY = battlePanelY + 230;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';

    if (battle.state === 'idle' || battle.state === 'fighting') {
      if (battle.isLooping) {
        ctx.fillText('点击挑战下一关进入新关卡', width / 2, hintY);
      } else {
        const isLevelCleared = battle.level <= maxUnlockedLevel;
        if (isLevelCleared) {
          ctx.fillText('点击放弃返回上一关，点击挑战继续', width / 2, hintY);
        } else {
          ctx.fillText('点击放弃返回上一关，点击挑战继续', width / 2, hintY);
        }
      }
    } else if (battle.state === 'win') {
      if (battle.isLooping) {
        ctx.fillText(`战斗胜利！再次挑战第${battle.level}关 +${formatNumber(50 + battle.level * 50)}银两`, width / 2, hintY);
      } else {
        ctx.fillText(`战斗胜利！自动进入第${battle.level + 1}关 +${formatNumber(50 + battle.level * 50)}银两`, width / 2, hintY);
      }
    } else if (battle.state === 'lose') {
      // 失败获得10%奖励
      const reward = Math.floor((50 + battle.level * 50) * 0.1);
      if (battle.isLooping) {
        ctx.fillText(`挑战失败，返回上一关循环战斗 +${formatNumber(reward)}银两`, width / 2, hintY);
      } else {
        ctx.fillText(`挑战失败 +${formatNumber(reward)}银两`, width / 2, hintY);
      }
    }

    // 装备与武学展示区域（合并为一个卡片）
    this.renderEquipAndMartialCard(viewData);

    // 详细属性展示区域
    this.renderDetailedAttributes(viewData);

    // 战斗日志区域
    this.renderBattleLogs(viewData);
  }

  // 渲染装备与武学卡片（合并）
  renderEquipAndMartialCard(viewData) {
    const { equipment, martialArts, combatPower, coefficient } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;
    const cardPanelY = contentStartY + battlePanelHeight + 15;

    const slotSize = 36;
    const slotGap = 10;
    const rowGap = 7;
    const cardPadding = 12;
    const cardHeight = cardPadding * 2 + slotSize * 3 + rowGap * 4;

    // 合并后的卡片背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(padding, cardPanelY, width - padding * 2, cardHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('装备与武学', padding + 15, cardPanelY + 20);

    // ===== 左侧：装备槽位 =====
    const equipStartX = padding + 35;
    const cardStartY = cardPanelY + 48;
    const cardWidth = 4 * slotSize + 3 * slotGap;

    // 第一行：武器（3个槽位）
    const weaponSlots = ['weapon', 'fist', 'hidden'];
    const row1Y = cardStartY;
    weaponSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (slotSize + slotGap);
      this.drawEquipSlot(ctx, x, row1Y, slotSize, equipment[slotKey], slotKey);
    });

    // 第二行：防具（4个槽位）
    const armorSlots = ['head', 'chest', 'legs', 'feet'];
    const row2Y = cardStartY + slotSize + rowGap;
    armorSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (slotSize + slotGap);
      this.drawEquipSlot(ctx, x, row2Y, slotSize, equipment[slotKey], slotKey);
    });

    // 第三行：饰品（3个槽位）
    const accessorySlots = ['necklace', 'ring1', 'ring2'];
    const row3Y = cardStartY + (slotSize + rowGap) * 2;
    accessorySlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (slotSize + slotGap);
      this.drawEquipSlot(ctx, x, row3Y, slotSize, equipment[slotKey], slotKey);
    });

    // ===== 右侧：武学槽位 =====
    const martialStartX = equipStartX + cardWidth + 15;

    // 武学分类配置
    const martialCategories = [
      { key: 'weapon', name: '兵器', icon: '⚔' },
      { key: 'fist', name: '拳脚', icon: '👊' },
      { key: 'hidden', name: '暗器', icon: '🗡️' },
      { key: 'internal', name: '内功', icon: '🧘' },
      { key: 'lightness', name: '轻功', icon: '🪶' }
    ];

    // 第一行：兵器、拳脚、暗器
    martialCategories.slice(0, 3).forEach((cat, index) => {
      const x = martialStartX + index * (slotSize + slotGap);
      const martialArt = martialArts ? martialArts[cat.key] : null;
      this.drawMartialSlot(ctx, x, row1Y, slotSize, martialArt, cat);
    });

    // 第二行：内功、轻功
    const secondRowStartX = martialStartX + slotSize + slotGap;
    martialCategories.slice(3).forEach((cat, index) => {
      const x = secondRowStartX + index * (slotSize + slotGap);
      const martialArt = martialArts ? martialArts[cat.key] : null;
      this.drawMartialSlot(ctx, x, row2Y, slotSize, martialArt, cat);
    });

    // 恢复默认
    ctx.textBaseline = 'alphabetic';
  }

  // 渲染详细属性卡片
  renderDetailedAttributes(viewData) {
    const { martialArtsList, combatPower, coefficient } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;

    const slotSize = 36;
    const slotGap = 10;
    const rowGap = 7;
    const cardPadding = 12;
    const cardHeight = cardPadding * 2 + slotSize * 3 + rowGap * 4;

    // 详细属性卡片位置
    const detailPanelY = contentStartY + battlePanelHeight + 15 + cardHeight + 15;
    const detailPanelHeight = 70;

    // 详细属性面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(padding, detailPanelY, width - padding * 2, detailPanelHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('详细属性', padding + 15, detailPanelY + 18);

    // 计算总根骨（从所有已学会的武学）
    let totalPhysique = 0;
    if (martialArtsList && Array.isArray(martialArtsList)) {
      martialArtsList.forEach(ma => {
        if (ma && ma.attrs && ma.attrs.physique) {
          totalPhysique += ma.attrs.physique;
        }
      });
    }

    // 计算伤害系数
    const coef = Math.round((1 + totalPhysique / 1000) * 10) / 10;

    // 属性显示
    const totalAttack = combatPower.attack || 0;
    const totalDefense = combatPower.defense || 0;
    const totalDodge = combatPower.dodge || 0;

    const detailStartX = padding + 35;
    const detailStartY = detailPanelY + 35;
    const detailPadding = 70;

    ctx.textBaseline = 'middle';
    ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    // 第一行：攻击、防御、回避、根骨
    ctx.fillStyle = colors.attack;
    ctx.fillText(`攻击 ${totalAttack}`, detailStartX, detailStartY);

    ctx.fillStyle = colors.defense;
    ctx.fillText(`防御 ${totalDefense}`, detailStartX + detailPadding, detailStartY);

    ctx.fillStyle = colors.dodge;
    ctx.fillText(`回避 ${totalDodge}`, detailStartX + detailPadding * 2, detailStartY);

    ctx.fillStyle = colors.physique;
    ctx.fillText(`根骨 ${totalPhysique}`, detailStartX + detailPadding * 3, detailStartY);

    // 第二行：暴击、爆伤、系数
    ctx.fillStyle = colors.crit;
    ctx.fillText(`暴击 ${combatPower.crit || 5}%`, detailStartX, detailStartY + 20);

    ctx.fillStyle = colors.critDamage;
    ctx.fillText(`爆伤 ${Math.round((combatPower.critDamage || 1.5) * 100)}%`, detailStartX + detailPadding, detailStartY + 20);

    ctx.fillStyle = colors.coefficient;
    ctx.fillText(`系数 ${coef.toFixed(1)}x`, detailStartX + detailPadding * 2, detailStartY + 20);

    // 恢复默认
    ctx.textBaseline = 'alphabetic';

    // 保存详细属性卡片区域供点击处理
    this.detailedAttrCard = {
      x: padding,
      y: detailPanelY,
      width: width - padding * 2,
      height: detailPanelHeight
    };
  }

  // 绘制单个武学槽位
  drawMartialSlot(ctx, x, y, size, martialArt, category) {
    // 槽位背景
    ctx.fillStyle = martialArt ? (QUALITY_COLORS[martialArt.quality] || this.colors.bgLight) : this.colors.bgDark;
    this.drawRoundedRect(x - size / 2, y - size / 2, size, size, 4);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = martialArt ? (QUALITY_COLORS[martialArt.quality] || this.colors.border) : this.colors.border;
    ctx.lineWidth = martialArt ? 2 : 1;
    this.drawRoundedRect(x - size / 2, y - size / 2, size, size, 4);
    ctx.stroke();

    // 武学图标/文字
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (martialArt) {
      // 显示武学名称首字
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
      const firstChar = martialArt.name ? martialArt.name.charAt(0) : category.icon;
      ctx.fillText(firstChar, x, y);
    } else {
      // 未装备显示分类图标
      ctx.fillStyle = this.colors.textSecondary;
      ctx.font = '16px Arial';
      ctx.fillText(category.icon, x, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  // 渲染战斗日志区域
  renderBattleLogs(viewData) {
    const { battleLogs } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;

    // 计算装备卡片区域高度
    const slotSize = 36;
    const slotGap = 10;
    const rowGap = 7;
    const cardPadding = 12;
    const cardHeight = cardPadding * 2 + slotSize * 3 + rowGap * 4;

    // 详细属性卡片高度
    const detailCardHeight = 70;

    // 战斗日志面板位置（装备与武学卡片下方 + 详细属性卡片下方 + 间距）
    const logPanelY = contentStartY + battlePanelHeight + 15 + cardHeight + 15 + detailCardHeight + 15;
    const logPanelHeight = 120;

    // 战斗日志面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(padding, logPanelY, width - padding * 2, logPanelHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('日志', padding + 15, logPanelY + 18);

    // 渲染日志类型标签
    const tabY = logPanelY + 5;
    const tabStartX = padding + 55;
    const tabWidth = 35;
    const tabGap = 3;
    const tabs = this.logTabs;

    // 标签背景
    tabs.forEach((tab, index) => {
      const x = tabStartX + index * (tabWidth + tabGap);
      const isActive = this.logFilter === tab.key;

      ctx.fillStyle = isActive ? colors.accent : colors.bgLight;
      this.drawRoundedRect(x, tabY, tabWidth, 18, 4);
      ctx.fill();

      ctx.fillStyle = isActive ? colors.text : colors.textSecondary;
      ctx.font = '9px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tab.name, x + tabWidth / 2, tabY + 9);
    });
    ctx.textBaseline = 'alphabetic';

    // 保存标签区域供点击处理
    this.logTabArea = {
      x: tabStartX,
      y: tabY,
      width: tabWidth,
      height: 18,
      tabs: tabs,
      gap: tabGap
    };

    // 获取所有日志并按类型筛选
    const allLogs = battleLogs || [];
    let filteredLogs = allLogs;
    if (this.logFilter !== 'all') {
      filteredLogs = allLogs.filter(log => log.type === this.logFilter);
    }

    const logItemHeight = 16;
    const maxVisibleLogs = Math.floor((logPanelHeight - 40) / logItemHeight);
    const canScroll = filteredLogs.length > maxVisibleLogs;

    // 如果筛选后的日志数量减少，需要重置滚动偏移
    if (this.lastFilteredCount !== filteredLogs.length) {
      this.logScrollOffset = 0;
    }
    this.lastFilteredCount = filteredLogs.length;

    // 如果有新的日志，自动滚动到底部
    if (this.lastLogCount !== allLogs.length && allLogs.length > 0) {
      this.logScrollOffset = Math.max(0, filteredLogs.length - maxVisibleLogs);
    }
    this.lastLogCount = allLogs.length;

    // 确保滚动偏移在有效范围内
    if (this.logScrollOffset < 0) this.logScrollOffset = 0;
    if (canScroll && this.logScrollOffset > filteredLogs.length - maxVisibleLogs) {
      this.logScrollOffset = Math.max(0, filteredLogs.length - maxVisibleLogs);
    }

    // 绘制滚动箭头
    if (this.logScrollOffset > 0) {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('▲', width - padding - 15, logPanelY + 18);
    }

    if (canScroll && this.logScrollOffset < filteredLogs.length - maxVisibleLogs) {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('▼', width - padding - 15, logPanelY + logPanelHeight - 8);
    }

    // 日志内容区域
    const logContentY = logPanelY + 28;
    const logContentHeight = logPanelHeight - 40;

    // 获取可见的日志条目（根据滚动偏移）
    const displayLogs = canScroll
      ? filteredLogs.slice(this.logScrollOffset, this.logScrollOffset + maxVisibleLogs)
      : filteredLogs.slice(-maxVisibleLogs);

    // 绘制日志内容
    ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    displayLogs.forEach((log, index) => {
      const y = logContentY + index * logItemHeight + 12;

      // 根据日志类型设置颜色前缀
      let typeLabel = '';
      let typeColor = colors.textSecondary;

      if (log.type === 'pickup') {
        typeLabel = '[拾取] ';
        typeColor = colors.gold;
      } else if (log.type === 'battle') {
        typeLabel = '[战斗] ';
        typeColor = colors.accent;
      } else if (log.type === 'system') {
        typeLabel = '[系统] ';
        typeColor = colors.defense;
      }

      // 根据日志内容设置颜色
      if (log.message.includes('胜利')) {
        ctx.fillStyle = colors.green;
      } else if (log.message.includes('失败')) {
        ctx.fillStyle = colors.attack;
      } else if (log.message.includes('BOSS剩余')) {
        ctx.fillStyle = colors.textSecondary;
      } else if (log.message.includes('造成')) {
        ctx.fillStyle = colors.accent;
      } else if (log.message.includes('出现')) {
        ctx.fillStyle = colors.gold;
      } else {
        ctx.fillStyle = colors.textSecondary;
      }

      // 格式化时间戳为 MM:SS
      const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      };

      // 构建日志文本：时间戳 + 类型标签 + 消息
      const timeStr = log.battleTime !== undefined && log.battleTime !== null
        ? `[${formatTime(log.battleTime)}] `
        : '';
      const fullMessage = timeStr + typeLabel + log.message;

      // 绘制日志文本（移除字符限制，让文字完整显示）
      ctx.fillText(fullMessage, padding + 15, y);
    });

    // 如果没有日志
    if (displayLogs.length === 0) {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      const emptyText = this.logFilter === 'all' ? '等待战斗开始...' : '暂无此类日志...';
      ctx.fillText(emptyText, width / 2, logContentY + 25);
    }

    // 保存日志面板区域供手势滚动处理
    this.battleLogPanel = {
      x: padding,
      y: logPanelY,
      width: width - padding * 2,
      height: logPanelHeight,
      canScroll: canScroll,
      totalLogs: filteredLogs.length,
      maxVisible: maxVisibleLogs
    };
  }

  // 绘制单个装备槽位
  drawEquipSlot(ctx, x, y, size, equip, slotKey) {
    const slotConfig = EQUIP_SLOTS[slotKey];

    // 槽位背景
    ctx.fillStyle = equip ? (QUALITY_COLORS[equip.quality] || this.colors.bgLight) : this.colors.bgDark;
    this.drawRoundedRect(x - size / 2, y - size / 2, size, size, 4);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = equip ? (QUALITY_COLORS[equip.quality] || this.colors.border) : this.colors.border;
    ctx.lineWidth = equip ? 2 : 1;
    this.drawRoundedRect(x - size / 2, y - size / 2, size, size, 4);
    ctx.stroke();

    // 装备图标/文字
    if (equip) {
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = slotConfig ? slotConfig.icon : '?';
      ctx.fillText(icon, x, y);
    } else {
      ctx.fillStyle = this.colors.textSecondary;
      ctx.font = '8px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slotConfig ? slotConfig.name : '?', x, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  // 处理手势滚动（用于战斗日志）
  handleScroll(deltaY) {
    // 检查是否在战斗日志面板区域内
    const panel = this.battleLogPanel;
    if (!panel || !panel.canScroll) return;

    // 每滚动 20 像素移动一行
    const scrollAmount = Math.ceil(Math.abs(deltaY) / 20);
    if (deltaY > 0) {
      // 向上滚动（查看更早的日志）
      this.logScrollOffset = Math.max(0, this.logScrollOffset - scrollAmount);
    } else if (deltaY < 0) {
      // 向下滚动（查看最新的日志）
      this.logScrollOffset = Math.min(this.logScrollOffset + scrollAmount, panel.totalLogs - panel.maxVisible);
    }
  }

  // 处理点击
  handleClick(x, y) {
    // 检查是否点击了日志类型标签
    if (this.logTabArea) {
      const tab = this.logTabArea;
      for (let i = 0; i < tab.tabs.length; i++) {
        const tabX = tab.x + i * (tab.width + tab.gap);
        if (x >= tabX && x <= tabX + tab.width && y >= tab.y && y <= tab.y + tab.height) {
          const newFilter = tab.tabs[i].key;
          if (newFilter !== this.logFilter) {
            this.logFilter = newFilter;
            this.logScrollOffset = 0;
            return;
          }
        }
      }
    }

    // 检查是否点击了挑战按钮
    if (this.challengeButton) {
      const btn = this.challengeButton;
      // 增加点击区域范围以确保更容易点击
      const padding = 20;
      const inButton = x >= btn.x - padding && x <= btn.x + btn.width + padding &&
                       y >= btn.y - padding && y <= btn.y + btn.height + padding;
      if (inButton) {
        // 只有启用状态才能点击
        if (btn.enabled) {
          return { type: btn.action };
        }
      }
    }
    return null;
  }
}
