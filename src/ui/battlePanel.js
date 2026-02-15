// 战斗区域组件

import { BaseComponent } from './base';
import { formatNumber } from '../utils';

export class BattlePanel extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染战斗面板
  render(viewData) {
    const { battle, combatPower, maxUnlockedLevel, levelRequirement } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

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

    // 战力要求 vs 伤害
    const requirementY = battlePanelY + 145;
    ctx.textAlign = 'left';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`战力要求: ${formatNumber(levelRequirement)}`, hpBarX, requirementY);

    ctx.textAlign = 'right';
    ctx.fillStyle = colors.green;
    ctx.fillText(`伤害: ${formatNumber(combatPower.damage)}`, hpBarX + hpBarWidth, requirementY);

    // 挑战按钮
    const buttonY = battlePanelY + 180;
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

    // 绘制按钮
    ctx.fillStyle = buttonEnabled ? colors.accent : colors.textSecondary;
    this.drawRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 8);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(buttonText, buttonX + buttonWidth / 2, buttonY + buttonHeight / 2);
    ctx.textBaseline = 'alphabetic';

    // 保存按钮区域
    this.challengeButton = { x: buttonX, y: buttonY, width: buttonWidth, height: buttonHeight, action: buttonAction, enabled: buttonEnabled };

    // 状态文字说明
    const hintY = battlePanelY + 230;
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
}
