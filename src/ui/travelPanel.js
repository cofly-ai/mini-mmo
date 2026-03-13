// 游历面板 - 显示地图区域和可移动方向

import { BaseComponent } from '../engine/base';
import { AREAS, getExits, DIRECTIONS } from '../data/travelMap';

export class TravelPanel extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 区域信息
    this.currentArea = null;
    this.exits = [];

    // 点击区域
    this.exitButtons = [];
  }

  render(viewData) {
    const ctx = this.ctx;
    if (!ctx) return;

    // 使用 contentOffset 作为内容起始位置
    const contentOffset = viewData.contentOffset || 0;
    const width = this.width;
    const height = this.height;

    // 获取玩家游历数据
    const player = viewData.player;
    const travel = player.travel || {};
    const currentAreaId = travel.currentArea || 'baiyun/baiyunentrance';

    // 获取当前区域数据
    this.currentArea = AREAS[currentAreaId] || AREAS['baiyun/baiyunentrance'];
    this.exits = getExits(currentAreaId);

    // 渲染背景
    ctx.fillStyle = '#16213e';
    ctx.fillRect(this.x, contentOffset, width, height - contentOffset);

    // 上部 - 区域介绍
    this.renderAreaInfo(ctx, contentOffset, width);

    // 下部分割线
    const dividerY = contentOffset + 180;
    ctx.strokeStyle = '#2a3f5f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x + 20, dividerY);
    ctx.lineTo(this.x + width - 20, dividerY);
    ctx.stroke();

    // 下部左边 - 可移动区域（出口列表）
    this.renderExits(ctx, contentOffset, width, height, dividerY);

    // 恢复 textBaseline
    ctx.textBaseline = 'alphabetic';
  }

  // 渲染区域信息
  renderAreaInfo(ctx, contentOffset, width) {
    if (!this.currentArea) return;

    // 区域名称
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 24px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(this.currentArea.name, this.x + width / 2, contentOffset + 20);

    // 区域描述（自动换行）
    ctx.fillStyle = '#a8b2d1';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    const desc = this.currentArea.description || '暂无描述';
    const maxWidth = width - 40;
    const lineHeight = 22;
    const startX = this.x + 20;
    const startY = contentOffset + 60;

    this.wrapText(ctx, desc, startX, startY, maxWidth, lineHeight);

    // 已访问次数
    ctx.fillStyle = '#5fb344';
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`已移动 ${this.currentArea.moveCount || 0} 次`, this.x + width - 20, contentOffset + 20);
  }

  // 自动换行渲染文字
  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const lines = [];
    let line = '';

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const testLine = line + char;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && line !== '') {
        lines.push(line);
        line = char;
      } else {
        line = testLine;
      }
    }
    if (line) {
      lines.push(line);
    }

    lines.forEach((l, index) => {
      ctx.fillText(l, x, y + index * lineHeight);
    });
  }

  // 渲染出口列表
  renderExits(ctx, contentOffset, width, height, dividerY) {
    const listWidth = width - 40;
    const listHeight = height - contentOffset - dividerY - 20;
    const startY = dividerY + 15;

    // 重置按钮列表
    this.exitButtons = [];

    if (this.exits.length === 0) {
      ctx.fillStyle = '#8892b0';
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('此区域暂无出路', this.x + width / 2, startY + 30);
      return;
    }

    // 渲染每个出口按钮
    const buttonWidth = listWidth;
    const buttonHeight = 40;
    const gap = 10;

    this.exits.forEach((exit, index) => {
      const buttonY = startY + index * (buttonHeight + gap);

      // 按钮背景
      const isHovered = this.hoveredButtonIndex === index;
      ctx.fillStyle = isHovered ? '#2a4a6e' : '#1e2d4a';
      ctx.strokeStyle = isHovered ? '#3b9dfe' : '#2a3f5f';
      ctx.lineWidth = 2;

      // 绘制圆角矩形
      const radius = 8;
      this.drawRoundRect(ctx, this.x + 20, buttonY, buttonWidth, buttonHeight, radius);
      ctx.fill();
      ctx.stroke();

      // 方向文字（左侧）
      ctx.fillStyle = '#3b9dfe';
      ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(exit.directionName + '：', this.x + 35, buttonY + buttonHeight / 2);

      // 目标区域名称（右侧）
      ctx.fillStyle = '#e8e8e8';
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(exit.targetArea, this.x + width - 35, buttonY + buttonHeight / 2);

      // 保存按钮区域用于点击检测
      this.exitButtons.push({
        x: this.x + 20,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight,
        direction: exit.direction,
        targetAreaId: this.currentArea.exits[exit.direction]
      });
    });
  }

  // 绘制圆角矩形
  drawRoundRect(ctx, x, y, width, height, radius) {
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
  }

  // 处理点击
  handleClick(x, y) {
    // 检查出口按钮点击
    for (let i = 0; i < this.exitButtons.length; i++) {
      const btn = this.exitButtons[i];
      if (x >= btn.x && x <= btn.x + btn.width &&
          y >= btn.y && y <= btn.y + btn.height) {
        // 返回移动事件
        return {
          type: 'travelMove',
          direction: btn.direction,
          targetAreaId: btn.targetAreaId
        };
      }
    }
    return null;
  }

  // 处理鼠标移动（用于悬停效果）
  handleMouseMove(x, y) {
    let hoveredIndex = -1;
    for (let i = 0; i < this.exitButtons.length; i++) {
      const btn = this.exitButtons[i];
      if (x >= btn.x && x <= btn.x + btn.width &&
          y >= btn.y && y <= btn.y + btn.height) {
        hoveredIndex = i;
        break;
      }
    }

    if (this.hoveredButtonIndex !== hoveredIndex) {
      this.hoveredButtonIndex = hoveredIndex;
      return true; // 需要重绘
    }
    return false;
  }
}
