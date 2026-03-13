// 占位面板 - 用于待实现的功能界面

import { BaseComponent } from '../engine/base';

export class PlaceholderPanel extends BaseComponent {
  constructor(options = {}) {
    super(options);

    this.title = options.title || '待实现';
    this.message = options.message || '功能开发中';
  }

  render(viewData) {
    const colors = this.colors || {};
    const ctx = this.ctx;
    if (!ctx) return;

    // 使用 contentOffset 作为内容起始位置
    const contentOffset = viewData.contentOffset || 0;

    ctx.fillStyle = colors.textSecondary || '#8892b0';
    ctx.font = '18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.title, this.x + this.width / 2, contentOffset + 50);

    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(this.message, this.x + this.width / 2, contentOffset + 80);

    // 恢复 textBaseline 避免影响后续渲染
    ctx.textBaseline = 'alphabetic';
  }
}
