// 坊市界面组件

import { BaseComponent } from './base';

export class MarketView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染坊市界面
  render(viewData) {
    const { player, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, colors, topSafeArea } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 渲染统一顶部Banner
    this.renderBanner(player, combatPower, coefficient, silverChange);

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 提示信息
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('武学商店功能开发中...', width / 2, contentStartY + 60);

    // 底部按钮
    this.renderBottomButtons('market');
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
