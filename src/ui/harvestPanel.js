// 收获面板 - 显示挂机收益

import { BaseComponent } from '../engine/base';

export class HarvestPanel extends BaseComponent {
  constructor(options = {}) {
    super(options);
  }

  render(viewData) {
    const colors = this.colors || {};
    const ctx = this.ctx;
    if (!ctx) return;

    // 使用 contentOffset 作为内容起始位置
    const contentOffset = viewData.contentOffset || 0;

    const padding = 15;
    const width = this.width;
    const panelWidth = width - padding * 2;
    const panelHeight = 120;
    const panelY = contentOffset + 20;

    // 背景面板
    ctx.fillStyle = colors.panel || '#16213e';
    this.drawRoundedRect(ctx, padding, panelY, panelWidth, panelHeight, 10);

    // 标题
    ctx.fillStyle = colors.text || '#ffffff';
    ctx.font = '16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('收获挂机收益', padding + 15, panelY + 15);

    // 收益说明
    ctx.fillStyle = colors.textSecondary || '#8892b0';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText('离线收益将在下次登录时自动领取', padding + 15, panelY + 45);

    // 产业收入
    const industryIncome = viewData.industryIncome || 0;
    ctx.fillStyle = '#5fb344';
    ctx.font = '24px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`+${industryIncome}/秒`, padding + 15, panelY + 80);

    // 恢复 textBaseline 避免影响后续渲染
    ctx.textBaseline = 'alphabetic';
  }

  drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
  }
}
