// UI Engine - 按钮组件

import { BaseComponent } from './base';

export class Button extends BaseComponent {
  constructor(options = {}) {
    super(options);

    this.text = options.text || '';
    this.textColor = options.textColor || null; // 使用 theme
    this.font = options.font || '14px PingFang SC, Microsoft YaHei, sans-serif';
    this.icon = options.icon || null;
    this.state = options.state || 'normal';

    // 游戏交互action（用于与游戏handleInteraction系统集成）
    this.action = options.action || null;
    this.actionData = options.actionData || null;

    // 样式（使用 null 表示使用 theme 颜色）
    this.normalColor = options.normalColor || null;
    this.pressedColor = options.pressedColor || null;
    this.hoverColor = options.hoverColor || null;
    this.disabledColor = options.disabledColor || null;

    // 内部状态
    this._isPressed = false;
    this._isHovered = false;

    // 点击区域
    this._hitArea = {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  // 获取样式颜色
  _getStyleColor(color, defaultColor) {
    if (color) return color;
    const colors = this.colors || {};
    return colors.accent || defaultColor || '#e94560';
  }

  // 获取文字颜色
  _getTextColor() {
    if (this.textColor) return this.textColor;
    return this.colors?.text || '#ffffff';
  }

  // 获取点击后要执行的动作（用于游戏交互系统）
  getAction() {
    if (!this.enabled) return null;
    return {
      type: this.action,
      ...this.actionData
    };
  }

  // 设置动作
  setAction(action, data = {}) {
    this.action = action;
    this.actionData = data;
  }

  // 渲染
  render(ctx) {
    if (!this.visible) return;

    ctx.save();

    // 确定背景色
    let bgColor = this.normalColor;
    if (!this.enabled) {
      bgColor = this.disabledColor;
    } else if (this._isPressed) {
      bgColor = this.pressedColor;
    } else if (this._isHovered) {
      bgColor = this.hoverColor;
    }

    // 绘制背景
    const colors = this.colors || {};
    ctx.fillStyle = bgColor || colors.accent || '#e94560';
    this.drawRoundedRect(ctx, this.x, this.y, this.width, this.height, this.borderRadius || 6);
    ctx.fill();

    // 绘制边框
    if (this.borderWidth > 0 && this.borderColor) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = this.borderWidth;
      this.drawRoundedRect(ctx, this.x, this.y, this.width, this.height, this.borderRadius || 6);
      ctx.stroke();
    }

    // 绘制文字
    if (this.text || this.icon) {
      ctx.fillStyle = this.textColor || colors.text || '#ffffff';
      ctx.font = this.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const content = this.icon ? `${this.icon} ${this.text}` : this.text;
      ctx.fillText(content, this.x + this.width / 2, this.y + this.height / 2);
    }

    ctx.restore();
  }

  // 设置文本
  setText(text) {
    this.text = text;
  }

  // 设置普通状态颜色
  setNormalColor(color) {
    this.normalColor = color;
  }

  // 设置按下状态颜色
  setPressedColor(color) {
    this.pressedColor = color;
  }

  // 设置文字颜色
  setTextColor(color) {
    this.textColor = color;
  }

  // 设置是否启用
  setEnabled(enabled) {
    this.enabled = enabled;
  }

  // 设置状态
  setState(state) {
    this.state = state;
    this.enabled = state !== 'disabled';
  }

  // 鼠标按下
  handleMouseDown(x, y) {
    if (!this.enabled || !this.contains(x, y)) return false;

    this._isPressed = true;
    return true;
  }

  // 鼠标释放
  handleMouseUp(x, y) {
    if (!this.enabled) return false;

    const wasPressed = this._isPressed;
    this._isPressed = false;

    if (wasPressed && this.contains(x, y)) {
      const action = this.getAction();
      this.dispatchEvent('click', { x, y, button: this, action });
      return action || true;
    }
    return false;
  }

  // 鼠标移动
  handleMouseMove(x, y) {
    if (!this.enabled) return false;

    const wasHovered = this._isHovered;
    this._isHovered = this.contains(x, y);

    if (this._isHovered && !wasHovered) {
      this.dispatchEvent('mouseenter', { x, y });
    } else if (!this._isHovered && wasHovered) {
      this.dispatchEvent('mouseleave', { x, y });
    }

    return this._isHovered;
  }

  // 处理点击事件（供 UIEngine 事件冒泡使用）
  handleClick(x, y) {
    if (!this.enabled || !this.contains(x, y)) return null;

    // 返回标准化 action 格式
    if (this.action) {
      return {
        action: this.action,
        data: this.actionData || {}
      };
    }
    return { action: 'click', data: { button: this } };
  }

  // 更新尺寸时更新点击区域
  setSize(width, height) {
    super.setSize(width, height);
    this._hitArea.width = width;
    this._hitArea.height = height;
  }

  // 设置位置时更新点击区域
  setPosition(x, y) {
    super.setPosition(x, y);
    this._hitArea.x = x;
    this._hitArea.y = y;
  }
}
