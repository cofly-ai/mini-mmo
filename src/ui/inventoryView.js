// 背包界面组件

import { BaseComponent } from './base';
import { QUALITY_COLORS, EQUIP_SLOTS } from '../utils';

export class InventoryView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染背包界面
  render(viewData) {
    const { player, equipment, inventory, inventorySize, maxInventorySize, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 渲染统一顶部Banner
    this.renderBanner(player, combatPower, coefficient, silverChange);

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 标题栏（在Banner下方）
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`行囊 (${inventorySize}/${maxInventorySize})`, width / 2, contentStartY + 20);

    // 装备网格
    const itemSize = 65;
    const gap = 8;
    const cols = 4;
    const startX = (width - (itemSize + gap) * cols + gap) / 2;
    const startY = contentStartY + 35;

    // 渲染背包物品
    inventory.forEach((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = startX + col * (itemSize + gap);
      const y = startY + row * (itemSize + gap);

      // 物品背景
      ctx.fillStyle = colors.bgLight;
      this.drawRoundedRect(x, y, itemSize, itemSize, 8);
      ctx.fill();

      // 物品边框
      ctx.strokeStyle = QUALITY_COLORS[item.quality] || colors.border;
      ctx.lineWidth = 2;
      this.drawRoundedRect(x, y, itemSize, itemSize, 8);
      ctx.stroke();

      // 物品图标
      ctx.fillStyle = QUALITY_COLORS[item.quality] || colors.text;
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      const slot = EQUIP_SLOTS[item.slot];
      const icon = slot ? slot.icon : '?';
      ctx.fillText(icon, x + itemSize / 2, y + itemSize / 2 + 7);

      // 物品名称
      ctx.fillStyle = colors.text;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(item.name.substring(0, 4), x + itemSize / 2, y + itemSize + 12);
    });

    // 底部按钮
    this.renderBottomButtons('inventory');
  }

  // 处理点击
  handleClick(x, y) {
    const btnY = this.height - 60;
    const btnWidth = 60;
    const gap = 10;
    const totalWidth = btnWidth * 5 + gap * 4;
    const startX = (this.width - totalWidth) / 2;

    // 底部按钮
    if (x >= startX && x <= startX + btnWidth && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'martialArts' };
    }
    if (x >= startX + btnWidth + gap && x <= startX + btnWidth * 2 + gap && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'market' };
    }
    if (x >= startX + (btnWidth + gap) * 2 && x <= startX + btnWidth * 3 + gap * 2 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'main' };
    }
    if (x >= startX + (btnWidth + gap) * 3 && x <= startX + btnWidth * 4 + gap * 3 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'industry' };
    }
    if (x >= startX + (btnWidth + gap) * 4 && x <= startX + btnWidth * 5 + gap * 4 && y >= btnY && y <= btnY + 40) {
      return { type: 'switchView', view: 'inventory' };
    }
  }
}
