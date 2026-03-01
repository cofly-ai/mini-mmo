// 装备与武学卡片组件

import { BaseComponent } from '../engine/base';
import { QUALITY_COLORS, EQUIP_SLOTS } from '../utils';

export class EquipMartialCard extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 布局常量
    this.slotSize = 36;
    this.slotGap = 10;
    this.rowGap = 7;
    this.cardPadding = 12;
    this.cardHeight = this.cardPadding * 2 + this.slotSize * 3 + this.rowGap * 4;
  }

  // 渲染装备与武学卡片
  render(viewData) {
    const { equipment, martialArts } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;
    const cardPanelY = contentStartY + battlePanelHeight + 15;

    // 卡片背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, padding, cardPanelY, width - padding * 2, this.cardHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('装备与武学', padding + 15, cardPanelY + 20);

    // ===== 左侧：装备槽位 =====
    const equipStartX = padding + 35;
    const cardStartY = cardPanelY + 48;
    const cardWidth = 4 * this.slotSize + 3 * this.slotGap;

    // 第一行：武器
    const weaponSlots = ['weapon', 'fist', 'hidden'];
    const row1Y = cardStartY;
    weaponSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (this.slotSize + this.slotGap);
      this.drawEquipSlot(ctx, x, row1Y, this.slotSize, equipment[slotKey], slotKey);
    });

    // 第二行：防具
    const armorSlots = ['head', 'chest', 'legs', 'feet'];
    const row2Y = cardStartY + this.slotSize + this.rowGap;
    armorSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (this.slotSize + this.slotGap);
      this.drawEquipSlot(ctx, x, row2Y, this.slotSize, equipment[slotKey], slotKey);
    });

    // 第三行：饰品
    const accessorySlots = ['necklace', 'ring1', 'ring2'];
    const row3Y = cardStartY + (this.slotSize + this.rowGap) * 2;
    accessorySlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (this.slotSize + this.slotGap);
      this.drawEquipSlot(ctx, x, row3Y, this.slotSize, equipment[slotKey], slotKey);
    });

    // ===== 右侧：武学槽位 =====
    const martialStartX = equipStartX + cardWidth + 15;

    const martialCategories = [
      { key: 'weapon', name: '兵器', icon: '⚔' },
      { key: 'fist', name: '拳脚', icon: '👊' },
      { key: 'hidden', name: '暗器', icon: '🗡️' },
      { key: 'internal', name: '内功', icon: '🧘' },
      { key: 'lightness', name: '轻功', icon: '🪶' }
    ];

    // 第一行：兵器、拳脚、暗器
    martialCategories.slice(0, 3).forEach((cat, index) => {
      const x = martialStartX + index * (this.slotSize + this.slotGap);
      const martialArt = martialArts ? martialArts[cat.key] : null;
      this.drawMartialSlot(ctx, x, row1Y, this.slotSize, martialArt, cat);
    });

    // 第二行：内功、轻功
    const secondRowStartX = martialStartX + this.slotSize + this.slotGap;
    martialCategories.slice(3).forEach((cat, index) => {
      const x = secondRowStartX + index * (this.slotSize + this.slotGap);
      const martialArt = martialArts ? martialArts[cat.key] : null;
      this.drawMartialSlot(ctx, x, row2Y, this.slotSize, martialArt, cat);
    });

    // 恢复默认
    ctx.textBaseline = 'alphabetic';
  }

  // 绘制装备槽位
  drawEquipSlot(ctx, x, y, size, equip, slotKey) {
    const slotConfig = EQUIP_SLOTS[slotKey];
    const colors = this.colors || {};

    // 槽位背景
    ctx.fillStyle = equip ? (QUALITY_COLORS[equip.quality] || colors.bgLight || '#16213e') : (colors.bgDark || '#1a1a2e');
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = equip ? (QUALITY_COLORS[equip.quality] || colors.border || 'rgba(233,69,96,0.3)') : (colors.border || 'rgba(233,69,96,0.3)');
    ctx.lineWidth = equip ? 2 : 1;
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.stroke();

    // 装备图标
    if (equip) {
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = slotConfig ? slotConfig.icon : '?';
      ctx.fillText(icon, x, y);
    } else {
      ctx.fillStyle = colors.textSecondary || '#8892b0';
      ctx.font = '8px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slotConfig ? slotConfig.name : '?', x, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  // 绘制武学槽位
  drawMartialSlot(ctx, x, y, size, martialArt, category) {
    const colors = this.colors || {};

    // 槽位背景
    ctx.fillStyle = martialArt ? (QUALITY_COLORS[martialArt.quality] || colors.bgLight || '#16213e') : (colors.bgDark || '#1a1a2e');
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = martialArt ? (QUALITY_COLORS[martialArt.quality] || colors.border || 'rgba(233,69,96,0.3)') : (colors.border || 'rgba(233,69,96,0.3)');
    ctx.lineWidth = martialArt ? 2 : 1;
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.stroke();

    // 武学图标
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (martialArt) {
      ctx.fillStyle = colors.text || '#ffffff';
      ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
      const firstChar = martialArt.name ? martialArt.name.charAt(0) : category.icon;
      ctx.fillText(firstChar, x, y);
    } else {
      ctx.fillStyle = colors.textSecondary || '#8892b0';
      ctx.font = '16px Arial';
      ctx.fillText(category.icon, x, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  // 获取高度
  getHeight() {
    return this.cardHeight;
  }
}
