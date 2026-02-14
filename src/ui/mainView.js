// 主界面组件 - 战斗界面

import { BaseComponent } from './base';
import { formatNumber, QUALITY_COLORS } from '../utils';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 是否显示人物详情弹层
    this.showPlayerDetail = false;
  }

  // 渲染主界面（战斗界面）
  render(viewData) {
    const { player, combatPower, battle, levelRequirement, coefficient, equipment, martialArts, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 渲染统一顶部Banner
    this.renderBanner(player, combatPower, coefficient, silverChange);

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

    // 底部按钮
    this.renderBottomButtons('main');

    // 渲染人物详情弹层
    if (this.showPlayerDetail) {
      this.renderPlayerDetailModal(player, combatPower, equipment, martialArts);
    }
  }

  // 处理点击
  handleClick(x, y) {
    // 如果弹层显示中，先处理弹层按钮点击
    if (this.showPlayerDetail) {
      const panelHeight = 450;

      // 关闭按钮
      if (this.isCloseButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        return;
      }

      // 删除存档按钮
      if (this.isDeleteButtonClicked(x, y, panelHeight)) {
        return { type: 'deleteSave' };
      }

      // 点击遮罩关闭
      return { type: 'closePlayerDetail' };
    }

    // 检测头像点击
    if (this.isAvatarClicked(x, y)) {
      this.showPlayerDetail = true;
      return;
    }

    const btnY = this.height - 60;
    const btnWidth = 60;
    const gap = 10;
    const totalWidth = btnWidth * 5 + gap * 4;
    const startX = (this.width - totalWidth) / 2;

    // 武学按钮
    if (x >= startX && x <= startX + btnWidth && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'martialArts' };
    }
    // 坊市按钮
    if (x >= startX + btnWidth + gap && x <= startX + btnWidth * 2 + gap && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'market' };
    }
    // 江湖按钮
    if (x >= startX + (btnWidth + gap) * 2 && x <= startX + btnWidth * 3 + gap * 2 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'main' };
    }
    // 产业按钮
    if (x >= startX + (btnWidth + gap) * 3 && x <= startX + btnWidth * 4 + gap * 3 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'industry' };
    }
    // 行囊按钮
    if (x >= startX + (btnWidth + gap) * 4 && x <= startX + btnWidth * 5 + gap * 4 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'inventory' };
    }
  }
}
