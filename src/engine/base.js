// UI Engine - 基础组件基类

export class BaseComponent {
  constructor(options = {}) {
    this.x = options.x || 0;
    this.y = options.y || 0;
    this.width = options.width || 100;
    this.height = options.height || 40;
    this.visible = options.visible !== false;
    this.enabled = options.enabled !== false;
    this.backgroundColor = options.backgroundColor || 'transparent';
    this.borderColor = options.borderColor || 'transparent';
    this.borderWidth = options.borderWidth || 0;
    this.borderRadius = options.borderRadius || 0;
    this.padding = options.padding || 0;
    this.opacity = options.opacity !== undefined ? options.opacity : 1;
    this.zIndex = options.zIndex || 0;

    // 事件处理
    this._eventListeners = {};

    // 子控件
    this.children = [];
    this.parent = null;
  }

  // 添加子控件
  addChild(child) {
    child.parent = this;
    this.children.push(child);
  }

  // 移除子控件
  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index !== -1) {
      this.children.splice(index, 1);
      child.parent = null;
    }
  }

  // 渲染方法（子类重写）
  render(ctx) {
    if (!this.visible) return;

    ctx.save();
    ctx.globalAlpha = this.opacity;

    // 绘制背景
    this.renderBackground(ctx);

    // 绘制边框
    this.renderBorder(ctx);

    // 渲染子控件
    this.renderChildren(ctx);

    ctx.restore();
  }

  // 渲染背景
  renderBackground(ctx) {
    if (this.backgroundColor && this.backgroundColor !== 'transparent') {
      ctx.fillStyle = this.backgroundColor;
      this.drawRoundedRect(ctx, this.x, this.y, this.width, this.height, this.borderRadius);
      ctx.fill();
    }
  }

  // 渲染边框
  renderBorder(ctx) {
    if (this.borderWidth > 0 && this.borderColor !== 'transparent') {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = this.borderWidth;
      this.drawRoundedRect(ctx, this.x, this.y, this.width, this.height, this.borderRadius);
      ctx.stroke();
    }
  }

  // 渲染子控件
  renderChildren(ctx) {
    // 子类可以重写
  }

  // 更新方法
  update(dt) {
    // 子类可以重写
  }

  // 检测点是否在控件范围内
  contains(x, y) {
    if (!this.visible) return false;

    const halfBorder = this.borderWidth / 2;
    return x >= this.x - halfBorder &&
           x <= this.x + this.width + halfBorder &&
           y >= this.y - halfBorder &&
           y <= this.y + this.height + halfBorder;
  }

  // 设置位置
  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  // 设置尺寸
  setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  // 事件处理
  on(eventType, handler) {
    if (!this._eventListeners[eventType]) {
      this._eventListeners[eventType] = [];
    }
    this._eventListeners[eventType].push(handler);
  }

  off(eventType, handler) {
    if (!this._eventListeners[eventType]) return;

    if (handler) {
      const index = this._eventListeners[eventType].indexOf(handler);
      if (index !== -1) {
        this._eventListeners[eventType].splice(index, 1);
      }
    } else {
      this._eventListeners[eventType] = [];
    }
  }

  emit(eventType, event) {
    if (!this._eventListeners[eventType]) return;

    this._eventListeners[eventType].forEach(handler => {
      handler(event);
    });
  }

  // 派发事件到父控件
  dispatchEvent(eventType, event) {
    event.target = this;
    this.emit(eventType, event);

    if (event.bubbles !== false && this.parent) {
      this.parent.dispatchEvent(eventType, event);
    }
  }

  // 绘制圆角矩形
  drawRoundedRect(ctx, x, y, width, height, radius) {
    if (radius <= 0) {
      ctx.rect(x, y, width, height);
      return;
    }

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
  }
}
