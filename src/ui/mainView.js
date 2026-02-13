// 主界面组件

import { BaseComponent } from './base';
import { formatNumber, EQUIP_SLOTS, QUALITY_COLORS } from '../utils';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 是否显示人物详情弹层
    this.showPlayerDetail = false;
  }

  // 渲染主界面
  render(viewData) {
    const { player, equipment, martialArts, combatPower } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 渲染统一顶部Banner
    this.renderBanner(player, combatPower);

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 战斗区域（预留，中间留空）
    const battleAreaY = contentStartY + 10;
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

    // 属性 - 攻击(红)、防御(蓝)、回避(绿)
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e94560'; // 红色 - 攻击
    ctx.fillText(`攻击: ${formatNumber(combatPower.attack)}`, padding + 15, panelY + 50);
    ctx.fillStyle = '#3b9dfe'; // 蓝色 - 防御
    ctx.fillText(`防御: ${formatNumber(combatPower.defense)}`, padding + 95, panelY + 50);
    ctx.fillStyle = '#5fb344'; // 绿色 - 回避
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
