// 主界面组件

import { BaseComponent } from './base';
import { formatNumber, EQUIP_SLOTS, QUALITY_COLORS } from '../utils';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染主界面
  render(viewData) {
    const { player, equipment, martialArts, combatPower } = viewData;
    const { ctx, width, padding, colors } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 标题栏
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 22px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('武侠放置', width / 2, 40);

    // 银两
    ctx.fillStyle = colors.gold;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`银两: ${formatNumber(player.silver)}`, width - padding - 20, 40);

    // 战力面板
    const panelY = 70;
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(padding, panelY, width - padding * 2, 100, 10);
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    this.drawRoundedRect(padding, panelY, width - padding * 2, 100, 10);
    ctx.stroke();

    // 玩家名
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(player.name, padding + 15, panelY + 25);

    // 战力
    ctx.fillStyle = colors.purple;
    ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`战力: ${formatNumber(combatPower.total)}`, width - padding - 15, panelY + 25);

    // 属性
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`攻击: ${formatNumber(combatPower.attack)}`, padding + 15, panelY + 55);
    ctx.fillText(`防御: ${formatNumber(combatPower.defense)}`, padding + 100, panelY + 55);
    ctx.fillText(`回避: ${formatNumber(combatPower.dodge)}`, padding + 185, panelY + 55);

    // 装备槽位标题
    ctx.fillStyle = colors.text;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('装备', width / 2, panelY + 85);

    // 装备槽位（5个）
    const slots = [
      { key: 'weapon', name: '兵器' },
      { key: 'fist', name: '拳掌' },
      { key: 'hidden', name: '暗器' },
      { key: 'armor', name: '防具' },
      { key: 'accessory', name: '饰品' }
    ];

    const slotSize = 55;
    const slotGap = 10;
    const totalSlotWidth = slotSize * 3 + slotGap * 2;
    const startX = (width - totalSlotWidth) / 2;
    const slotY = panelY + 115;

    // 第一行3个
    slots.slice(0, 3).forEach((slot, index) => {
      const x = startX + index * (slotSize + slotGap);
      const equip = equipment[slot.key];
      this.renderSlot(x, slotY, slotSize, slot.name, equip, EQUIP_SLOTS);
    });

    // 第二行2个
    const row2StartX = startX + slotSize / 2 + slotGap / 2;
    const row2Y = slotY + slotSize + 10;
    slots.slice(3, 5).forEach((slot, index) => {
      const x = row2StartX + index * (slotSize + slotGap);
      const equip = equipment[slot.key];
      this.renderSlot(x, row2Y, slotSize, slot.name, equip, EQUIP_SLOTS);
    });

    // 已装备武学显示
    const maY = row2Y + slotSize + 20;
    ctx.fillStyle = colors.text;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('已装备武学', width / 2, maY);

    // 显示5种武学
    const maCategories = [
      { key: 'weapon', name: '兵器' },
      { key: 'fist', name: '拳脚' },
      { key: 'hidden', name: '暗器' },
      { key: 'internal', name: '内功' },
      { key: 'lightness', name: '轻功' }
    ];

    const maY2 = maY + 25;
    maCategories.forEach((cat, index) => {
      const ma = martialArts[cat.key];
      const x = padding + 15 + index * 68;
      ctx.fillStyle = ma ? QUALITY_COLORS[ma.quality] : colors.textSecondary;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      const maName = ma ? ma.name : '未装备';
      ctx.fillText(`${cat.name}:${maName.substring(0, 4)}`, x, maY2);
    });

    // 底部按钮
    this.renderBottomButtons('main');
  }

  // 处理点击
  handleClick(x, y) {
    const btnY = this.height - 60;
    const btnWidth = 70;
    const gap = 10;
    const totalWidth = btnWidth * 4 + gap * 3;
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
    // 行囊按钮
    if (x >= startX + (btnWidth + gap) * 3 && x <= startX + btnWidth * 4 + gap * 3 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'inventory' };
    }
  }
}
