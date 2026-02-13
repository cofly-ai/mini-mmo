// 主界面组件

import { BaseComponent } from './base';
import { formatNumber, EQUIP_SLOTS, QUALITY_COLORS } from '../utils';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 顶部安全区域高度
    this.topSafeArea = 60;
    // 头像尺寸
    this.avatarSize = 50;
  }

  // 渲染主界面
  render(viewData) {
    const { player, equipment, martialArts, combatPower } = viewData;
    const { ctx, width, padding, colors, topSafeArea, avatarSize } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 顶部安全区域背景
    ctx.fillStyle = colors.bgLight;
    ctx.fillRect(0, 0, width, topSafeArea);

    // 左侧头像区域
    const avatarX = padding + 5;
    const avatarY = topSafeArea / 2 - avatarSize / 2;

    // 绘制头像背景（圆形）
    ctx.fillStyle = colors.panel;
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 头像内显示角色名首字
    ctx.fillStyle = colors.accent;
    ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(player.name.charAt(0), avatarX + avatarSize / 2, avatarY + avatarSize / 2);
    ctx.textBaseline = 'alphabetic';

    // 头像右侧：战力
    const statsX = avatarX + avatarSize + 15;
    const statsY = topSafeArea / 2 - 8;

    ctx.fillStyle = colors.purple;
    ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`战力: ${formatNumber(combatPower.total)}`, statsX, statsY);

    // 屏幕居中偏右：银两（带银锭图标）
    const silverX = width / 2 + 20;
    const silverY = statsY;

    ctx.fillStyle = colors.gold;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    // 银锭图标
    ctx.fillText('💰', silverX, silverY);
    // 银两数值
    ctx.fillStyle = colors.gold;
    ctx.fillText(formatNumber(player.silver), silverX + 22, silverY);

    // 战斗区域（预留，中间留空）
    const battleAreaY = topSafeArea + 10;
    const battleAreaHeight = 80;

    // 战斗区域占位提示（后续功能）
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('战斗区域（即将开放）', width / 2, battleAreaY + battleAreaHeight / 2);

    // 战后面板
    const panelY = battleAreaY + battleAreaHeight + 10;
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(padding, panelY, width - padding * 2, 90, 10);
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    this.drawRoundedRect(padding, panelY, width - padding * 2, 90, 10);
    ctx.stroke();

    // 玩家名
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(player.name, padding + 15, panelY + 22);

    // 属性
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`攻击: ${formatNumber(combatPower.attack)}`, padding + 15, panelY + 50);
    ctx.fillText(`防御: ${formatNumber(combatPower.defense)}`, padding + 95, panelY + 50);
    ctx.fillText(`回避: ${formatNumber(combatPower.dodge)}`, padding + 175, panelY + 50);

    // 装备槽位标题
    ctx.fillStyle = colors.text;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('装备', width / 2, panelY + 78);

    // 装备槽位（5个）
    const slots = [
      { key: 'weapon', name: '兵器' },
      { key: 'fist', name: '拳掌' },
      { key: 'hidden', name: '暗器' },
      { key: 'armor', name: '防具' },
      { key: 'accessory', name: '饰品' }
    ];

    const slotSize = 50;
    const slotGap = 8;
    const totalSlotWidth = slotSize * 3 + slotGap * 2;
    const startX = (width - totalSlotWidth) / 2;
    const slotY = panelY + 105;

    // 第一行3个
    slots.slice(0, 3).forEach((slot, index) => {
      const x = startX + index * (slotSize + slotGap);
      const equip = equipment[slot.key];
      this.renderSlot(x, slotY, slotSize, slot.name, equip, EQUIP_SLOTS);
    });

    // 第二行2个
    const row2StartX = startX + slotSize / 2 + slotGap / 2;
    const row2Y = slotY + slotSize + 8;
    slots.slice(3, 5).forEach((slot, index) => {
      const x = row2StartX + index * (slotSize + slotGap);
      const equip = equipment[slot.key];
      this.renderSlot(x, row2Y, slotSize, slot.name, equip, EQUIP_SLOTS);
    });

    // 已装备武学显示
    const maY = row2Y + slotSize + 15;
    ctx.fillStyle = colors.text;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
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

    const maY2 = maY + 20;
    const maItemWidth = (width - padding * 2 - 20) / 5;
    maCategories.forEach((cat, index) => {
      const ma = martialArts[cat.key];
      const x = padding + 10 + index * maItemWidth;
      ctx.fillStyle = ma ? QUALITY_COLORS[ma.quality] : colors.textSecondary;
      ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      const maName = ma ? ma.name : '未装备';
      // 截断过长的名字
      const displayName = maName.length > 4 ? maName.substring(0, 3) + '..' : maName;
      ctx.fillText(`${cat.name}:${displayName}`, x + maItemWidth / 2, maY2);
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
