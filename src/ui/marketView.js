// 坊市界面组件

import { BaseComponent } from './base';

export class MarketView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);
  }

  // 渲染坊市界面内容
  renderContent(viewData) {
    const { player, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, colors, topSafeArea } = this;

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 提示信息
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('武学商店功能开发中...', width / 2, contentStartY + 60);
  }

  // 处理点击
  handleClick(x, y) {
    // 坊市界面没有特定点击逻辑
    return null;
  }
}
