// 坊市界面组件

import { BaseComponent } from './base';
import { formatNumber } from '../utils';

export class MarketView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 顶部安全区域高度
    this.topSafeArea = 60;
  }

  // 渲染坊市界面
  render(viewData) {
    const { player } = viewData;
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
    ctx.fillText('坊市', width / 2, topSafeArea + 25);

    // 返回按钮
    this.renderSmallButton(padding, topSafeArea / 2 - 17, 60, 35, '返回');

    // 银两（带图标）
    ctx.fillStyle = colors.gold;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText('💰', width - padding - 70, topSafeArea + 25);
    ctx.fillText(formatNumber(player.silver), width - padding - 45, topSafeArea + 25);

    // 提示信息
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('武学商店功能开发中...', width / 2, this.height / 2);

    // 底部按钮
    this.renderBottomButtons('market');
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
