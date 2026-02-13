// 背包界面组件

import { BaseComponent } from './base';
import { formatNumber, QUALITY_COLORS, EQUIP_SLOTS } from '../utils';

export class InventoryView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 顶部安全区域高度
    this.topSafeArea = 60;
  }

  // 渲染背包界面
  render(viewData) {
    const { player, equipment, inventory, inventorySize, maxInventorySize } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 顶部安全区域背景
    ctx.fillStyle = colors.bgLight;
    ctx.fillRect(0, 0, width, topSafeArea);

    // 标题栏
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`行囊 (${inventorySize}/${maxInventorySize})`, width / 2, topSafeArea + 25);

    // 返回按钮
    this.renderSmallButton(padding, topSafeArea / 2 - 17, 60, 35, '返回');

    // 银两（带图标）
    ctx.fillStyle = colors.gold;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText('💰', width - padding - 70, topSafeArea + 25);
    ctx.fillText(formatNumber(player.silver), width - padding - 45, topSafeArea + 25);

    // 装备网格
    const itemSize = 65;
    const gap = 8;
    const cols = 4;
    const startX = (width - (itemSize + gap) * cols + gap) / 2;
    const startY = topSafeArea + 40;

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
    const topSafeArea = 60;

    // 返回按钮
    if (x >= this.padding && x <= this.padding + 60 && y >= topSafeArea / 2 - 17 && y <= topSafeArea / 2 + 18) {
      return { type: 'switchView', view: 'main' };
    }

    // 底部按钮
    const btnY = this.height - 60;
    const btnWidth = 70;
    const gap = 10;
    const totalWidth = btnWidth * 4 + gap * 3;
    const startX = (this.width - totalWidth) / 2;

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
      return { type: 'switchView', view: 'inventory' };
    }
  }
}
