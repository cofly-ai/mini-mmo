// 战斗区域组件

import { BaseComponent } from '../engine/base';
import { formatNumber } from '../utils';
import { Button } from '../engine/button.js';

export class BattlePanel extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 加载图片
    this.playerImg = null;
    this.bossImg = null;
    this.loadImages();

    // 动画状态
    this.attackState = 'idle'; // idle | attacking
    this.attackStartTime = 0;
    this.attackDuration = 500; // 攻击动画时长 500ms

    // 伤害飘字列表
    this.damageTexts = []; // {value, x, y, alpha, startTime, isCrit}
    this.damageTextDuration = 1500; // 飘字时长 1500ms

    // 挑战按钮（使用新Button组件）
    this.challengeButton = null;
    this._initChallengeButton();
  }

  // 初始化挑战按钮
  _initChallengeButton() {
    const colors = this.colors || {};
    const buttonY = 200; // 相对于battlePanelY
    const buttonWidth = 140;
    const buttonHeight = 35;
    const buttonX = (this.width - buttonWidth) / 2;

    this.challengeButton = new Button({
      x: buttonX,
      y: buttonY,
      width: buttonWidth,
      height: buttonHeight,
      text: '挑战',
      normalColor: colors.accent || '#e94560',
      pressedColor: colors.accent || '#c73e54',
      textColor: colors.text || '#ffffff',
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 8,
      action: 'challenge',
      actionData: {}
    });
  }

  // 加载图片
  loadImages() {
    // 创建 Image 对象
    this.playerImg = new Image();
    this.playerImg.src = './src/assets/player.png';

    this.bossImg = new Image();
    this.bossImg.src = './src/assets/boss.png';
  }

  // 触发攻击动画
  triggerAttack(damage, isCrit) {
    this.attackState = 'attacking';
    this.attackStartTime = Date.now();

    // 添加伤害飘字
    const bossCenterX = this.width * 0.75;
    const bossTopY = this.topSafeArea + 200;
    this.damageTexts.push({
      value: damage,
      x: bossCenterX,
      y: bossTopY,
      alpha: 1,
      startTime: Date.now(),
      isCrit: isCrit
    });

    // 限制飘字数量
    if (this.damageTexts.length > 10) {
      this.damageTexts.shift();
    }
  }

  // 更新动画状态
  updateAnimation(deltaTime) {
    const now = Date.now();

    // 更新攻击动画状态
    if (this.attackState === 'attacking') {
      const elapsed = now - this.attackStartTime;
      if (elapsed >= this.attackDuration) {
        this.attackState = 'idle';
      }
    }

    // 更新伤害飘字
    this.damageTexts = this.damageTexts.filter(dt => {
      const elapsed = now - dt.startTime;
      return elapsed < this.damageTextDuration;
    });
  }

  // 渲染战斗面板
  render(viewData) {
    const { battle, combatPower, maxUnlockedLevel, levelRequirement } = viewData;
    const { ctx, width, padding, topSafeArea } = this;
    const colors = this.colors || {};

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 战斗区域
    const battlePanelX = padding;
    const battlePanelY = contentStartY + 10;
    const battlePanelWidth = width - padding * 2;
    const battlePanelHeight = 260;

    // 战斗面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, battlePanelX, battlePanelY, battlePanelWidth, battlePanelHeight, 12);
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    this.drawRoundedRect(ctx, battlePanelX, battlePanelY, battlePanelWidth, battlePanelHeight, 12);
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
      const isLevelCleared = battle.level <= maxUnlockedLevel;
      if (isLevelCleared && battle.level < battle.maxBossHp / 300) {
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
    this.drawRoundedRect(ctx, hpBarX, hpBarY, hpBarWidth, hpBarHeight, 4);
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
      this.drawRoundedRect(ctx, hpBarX, hpBarY, hpWidth, hpBarHeight, 4);
      ctx.fill();
    }

    // 血量文字
    ctx.fillStyle = colors.text;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${formatNumber(Math.ceil(battle.bossHp))} / ${formatNumber(battle.maxBossHp)}`, hpBarX + hpBarWidth / 2, hpBarY + hpBarHeight / 2);
    ctx.textBaseline = 'alphabetic';

    // 剩余时间
    if (battle.state === 'fighting') {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`剩余时间: ${Math.ceil(battle.timeLeft)}秒`, width / 2, battlePanelY + 120);
    }

    // 战力要求（右上角）
    ctx.textAlign = 'right';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`战力要求: ${formatNumber(levelRequirement)}`, battlePanelX + battlePanelWidth - 30, battlePanelY + 35);

    // 渲染战斗角色图片（在血条下方）
    this.renderBattleCharacters(ctx, battlePanelX, battlePanelY, battlePanelWidth);

    // 渲染伤害飘字
    this.renderDamageTexts(ctx);

    // 挑战按钮（使用新Button组件）
    const buttonY = battlePanelY + 200;
    const buttonWidth = 140;
    const buttonHeight = 35;
    const buttonX = (width - buttonWidth) / 2;

    let buttonText = '挑战';
    let buttonEnabled = true;
    let buttonAction = 'challenge';

    if (battle.state === 'idle' || battle.state === 'fighting') {
      if (battle.isLooping) {
        buttonText = '挑战下一关';
        buttonAction = 'advanceLevel';
      } else {
        buttonText = '放弃';
        buttonAction = 'giveUp';
      }
    } else if (battle.state === 'win') {
      if (battle.isLooping) {
        buttonText = '即将再次挑战';
        buttonEnabled = false;
      } else {
        buttonText = '自动进入下一关';
        buttonEnabled = false;
      }
    } else if (battle.state === 'lose') {
      if (battle.isLooping) {
        buttonText = '挑战下一关';
        buttonAction = 'advanceLevel';
      } else {
        buttonText = '放弃';
        buttonAction = 'giveUp';
      }
    }

    // 更新Button组件属性
    if (this.challengeButton) {
      this.challengeButton.setPosition(buttonX, buttonY);
      this.challengeButton.setText(buttonText);
      this.challengeButton.setState(buttonEnabled ? 'normal' : 'disabled');
      this.challengeButton.setAction(buttonAction, {});
      this.challengeButton.normalColor = buttonEnabled ? colors.accent : colors.textSecondary;
      this.challengeButton._isPressed = false;
      this.challengeButton._isHovered = false;
      // 渲染Button
      this.challengeButton.render(ctx);
    }

    // 状态文字说明
    const hintY = battlePanelY + 250;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';

    if (battle.state === 'idle' || battle.state === 'fighting') {
      if (battle.isLooping) {
        ctx.fillText('点击挑战下一关进入新关卡', width / 2, hintY);
      } else {
        ctx.fillText('点击放弃返回上一关，点击挑战继续', width / 2, hintY);
      }
    } else if (battle.state === 'win') {
      if (battle.isLooping) {
        ctx.fillText(`战斗胜利！再次挑战第${battle.level}关 +${formatNumber(50 + battle.level * 50)}银两`, width / 2, hintY);
      } else {
        ctx.fillText(`战斗胜利！自动进入第${battle.level + 1}关 +${formatNumber(50 + battle.level * 50)}银两`, width / 2, hintY);
      }
    } else if (battle.state === 'lose') {
      const reward = Math.floor((50 + battle.level * 50) * 0.1);
      if (battle.isLooping) {
        ctx.fillText(`挑战失败，返回上一关循环战斗 +${formatNumber(reward)}银两`, width / 2, hintY);
      } else {
        ctx.fillText(`挑战失败 +${formatNumber(reward)}银两`, width / 2, hintY);
      }
    }

    return this.challengeButton;
  }

  // 获取高度
  getHeight() {
    return 260;
  }

  // 获取挑战按钮
  getChallengeButton() {
    return this.challengeButton;
  }

  // 渲染战斗角色图片
  renderBattleCharacters(ctx, panelX, panelY, panelWidth) {
    const colors = this.colors || {};
    const now = Date.now();
    const charSize = 60; // 角色图片大小
    const centerY = panelY + 155; // 垂直居中位置（在血条下方）

    // 计算攻击动画位移
    let playerOffsetX = 0;
    let bossOffsetX = 0;

    if (this.attackState === 'attacking') {
      const elapsed = now - this.attackStartTime;
      const progress = Math.min(elapsed / this.attackDuration, 1);

      if (progress < 0.4) {
        // 0-40%: 玩家向右移动 (0 -> 30px)
        const moveProgress = progress / 0.4;
        playerOffsetX = 30 * Math.sin(moveProgress * Math.PI / 2);
      } else if (progress < 0.6) {
        // 40-60%: 玩家返回，Boss受击移动
        const hitProgress = (progress - 0.4) / 0.2;
        playerOffsetX = 30 * Math.cos(hitProgress * Math.PI / 2);
        bossOffsetX = 10 * Math.sin(hitProgress * Math.PI);
      } else {
        // 60-100%: 全部返回
        const returnProgress = (progress - 0.6) / 0.4;
        playerOffsetX = 30 * Math.cos(returnProgress * Math.PI / 2) * 0.3;
        bossOffsetX = 10 * Math.cos(returnProgress * Math.PI) * 0.3;
      }
    }

    // 渲染玩家（左侧 1/4 处）
    const playerX = panelX + panelWidth * 0.25 - charSize / 2 + playerOffsetX;
    if (this.playerImg && this.playerImg.complete) {
      ctx.drawImage(this.playerImg, playerX, centerY - charSize / 2, charSize, charSize);
    } else {
      // 备用：绘制占位符
      ctx.fillStyle = colors.dodge || colors.green || '#5FB344';
      ctx.beginPath();
      ctx.arc(playerX + charSize / 2, centerY, charSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.text || '#ffffff';
      ctx.font = '20px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('侠', playerX + charSize / 2, centerY);
    }

    // 渲染Boss（右侧 1/4 处）
    const bossX = panelX + panelWidth * 0.75 - charSize / 2 + bossOffsetX;
    if (this.bossImg && this.bossImg.complete) {
      ctx.drawImage(this.bossImg, bossX, centerY - charSize / 2, charSize, charSize);
    } else {
      // 备用：绘制占位符
      ctx.fillStyle = colors.attack || '#e94560';
      ctx.beginPath();
      ctx.arc(bossX + charSize / 2, centerY, charSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.text || '#ffffff';
      ctx.font = '20px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BOSS', bossX + charSize / 2, centerY);
    }
  }

  // 渲染伤害飘字
  renderDamageTexts(ctx) {
    const colors = this.colors || {};
    const now = Date.now();

    this.damageTexts.forEach(dt => {
      const elapsed = now - dt.startTime;
      const progress = elapsed / this.damageTextDuration;

      // 计算透明度（淡出）
      const alpha = 1 - progress;

      // 计算向上移动
      const offsetY = progress * 50;

      // 设置样式
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';

      if (dt.isCrit) {
        // 暴击伤害样式
        ctx.fillStyle = colors.critDamage || '#FFF200';
        ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
      } else {
        // 普通伤害样式
        ctx.fillStyle = colors.text || '#ffffff';
        ctx.font = '16px PingFang SC, Microsoft YaHei, sans-serif';
      }

      // 绘制伤害数字
      const displayText = dt.isCrit ? `暴击! ${formatNumber(dt.value)}` : formatNumber(dt.value);
      ctx.fillText(displayText, dt.x, dt.y - offsetY);

      ctx.globalAlpha = 1;
    });
  }
}
