// 主界面组件 - 战斗界面

import { BaseComponent } from './base';
import { formatNumber } from '../utils';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染主界面内容（不包含banner和底部导航）
  renderContent(viewData) {
    const { player, combatPower, battle, levelRequirement, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 战斗区域
    const battlePanelX = padding;
    const battlePanelY = contentStartY + 10;
    const battlePanelWidth = width - padding * 2;
    const battlePanelHeight = 200;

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
      statusText = '等待战斗...';
    } else if (battle.state === 'fighting') {
      statusText = '战斗中...';
      statusColor = colors.accent;
    } else if (battle.state === 'win') {
      statusText = '胜利！';
      statusColor = colors.green;
    } else if (battle.state === 'lose') {
      statusText = '挑战失败';
      statusColor = '#e94560';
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
      ctx.fillStyle = '#e94560';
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

    // 剩余时间
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`剩余时间: ${Math.ceil(battle.timeLeft)}秒`, width / 2, battlePanelY + 120);

    // 战力要求 vs 伤害
    const requirementY = battlePanelY + 150;
    ctx.textAlign = 'left';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`战力要求: ${formatNumber(levelRequirement)}`, hpBarX, requirementY);

    ctx.textAlign = 'right';
    ctx.fillStyle = colors.green;
    // 显示伤害
    ctx.fillText(`伤害: ${formatNumber(combatPower.damage)}`, hpBarX + hpBarWidth, requirementY);

    // 战斗状态文字说明
    const hintY = battlePanelY + 175;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';

    if (battle.state === 'idle') {
      ctx.fillText('自动战斗进行中', width / 2, hintY);
    } else if (battle.state === 'fighting') {
      ctx.fillText('自动战斗中进行中', width / 2, hintY);
    } else if (battle.state === 'win') {
      ctx.fillText(`获得银两 +${formatNumber(50 + battle.level * 50)}`, width / 2, hintY);
    } else if (battle.state === 'lose') {
      // 失败获得10%奖励
      const reward = Math.floor((50 + battle.level * 50) * 0.1);
      ctx.fillText(`挑战失败，获得鼓励奖 +${formatNumber(reward)}银两`, width / 2, hintY);
    }
  }

  // 处理点击（主界面没有特定的点击逻辑，公共逻辑在UIManager处理）
  handleClick(x, y) {
    // 主界面的点击已被UIManager统一处理
    return null;
  }
}
