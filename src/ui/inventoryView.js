// 背包界面组件

import { BaseComponent } from './base';
import { QUALITY_COLORS, EQUIP_SLOTS } from '../utils';

export class InventoryView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染背包界面内容
  renderContent(viewData) {
    const { player, equipment, inventory, inventorySize, maxInventorySize, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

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
  }

  // 处理点击
  handleClick(x, y) {
    // 背包界面没有特定点击逻辑
    return null;
  }
}
