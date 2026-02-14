// 主界面组件 - 战斗界面

import { BaseComponent } from './base';
import { formatNumber, QUALITY_COLORS, EQUIP_SLOTS } from '../utils';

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

    // 装备展示区域 - 人物身体形状
    this.renderEquipmentDisplay(viewData);
  }

  // 渲染装备展示区域
  renderEquipmentDisplay(viewData) {
    const { equipment, combatPower } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 200;
    const equipPanelY = contentStartY + battlePanelHeight + 15;

    // 计算装备卡片区域高度（只占用3行）
    const slotSize = 36;
    const slotGap = 5;
    const rowGap = 7;
    const cardPadding = 12;
    const cardHeight = cardPadding * 2 + slotSize * 3 + rowGap * 2;

    // 装备展示面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(padding, equipPanelY, width - padding * 2, cardHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('装备属性', padding + 12, equipPanelY + 15);

    // 装备卡片区域 - 居中放置
    const cardStartX = padding + 15;
    const cardStartY = equipPanelY + 28;

    // 第一行：武器（3个槽位）
    const weaponSlots = ['weapon', 'fist', 'hidden'];
    const row1Y = cardStartY;
    weaponSlots.forEach((slotKey, index) => {
      const x = cardStartX + index * (slotSize + slotGap);
      this.drawEquipSlot(ctx, x, row1Y, slotSize, equipment[slotKey], slotKey);
    });

    // 第二行：防具（4个槽位）
    const armorSlots = ['head', 'chest', 'legs', 'feet'];
    const row2Y = cardStartY + slotSize + rowGap;
    armorSlots.forEach((slotKey, index) => {
      const x = cardStartX + index * (slotSize + slotGap);
      this.drawEquipSlot(ctx, x, row2Y, slotSize, equipment[slotKey], slotKey);
    });

    // 第三行：饰品（3个槽位）
    const accessorySlots = ['necklace', 'ring1', 'ring2'];
    const row3Y = cardStartY + (slotSize + rowGap) * 2;
    accessorySlots.forEach((slotKey, index) => {
      const x = cardStartX + index * (slotSize + slotGap);
      this.drawEquipSlot(ctx, x, row3Y, slotSize, equipment[slotKey], slotKey);
    });

    // 右边：属性数值展示 - 靠近装备卡片，与装备行对齐
    // 防具行最宽：4 * 36 + 3 * 5 = 144 + 15 = 159
    const rightPanelX = cardStartX + 162;  // 紧挨着装备卡片

    // 装备提供的属性 - 与三行装备对应
    const equipAttack = combatPower.attack || 0;
    const equipDefense = combatPower.defense || 0;
    const equipDodge = combatPower.dodge || 0;

    // 计算属性文字的垂直位置，使其与装备行中心对齐
    const attrSpacing = slotSize + rowGap;  // 与装备行间距一致

    // 第一行位置（武器）
    ctx.fillStyle = '#e94560';
    ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`攻击 ${equipAttack}`, rightPanelX, row1Y + slotSize / 2 + 4);

    // 第二行位置（防具）- 与第一行的间距等于装备行间距
    ctx.fillStyle = '#3b9dfe';
    ctx.fillText(`防御 ${equipDefense}`, rightPanelX, row1Y + slotSize / 2 + 4 + attrSpacing);

    // 第三行位置（饰品）- 与第二行的间距等于装备行间距
    ctx.fillStyle = '#5fb344';
    ctx.fillText(`回避 ${equipDodge}`, rightPanelX, row1Y + slotSize / 2 + 4 + attrSpacing * 2);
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

  // 处理点击（主界面没有特定的点击逻辑，公共逻辑在UIManager处理）
  handleClick(x, y) {
    // 主界面的点击已被UIManager统一处理
    return null;
  }
}
