// UI Engine - 列表视图组件

import { BaseComponent } from './base';

export class ListView extends BaseComponent {
  constructor(options = {}) {
    super(options);

    this.items = options.items || [];
    this.itemHeight = options.itemHeight || 50;
    this.itemRenderer = options.itemRenderer || null;
    this.selectedIndex = options.selectedIndex || -1;
    this.multiSelect = options.multiSelect || false;
    this.selectedItems = options.selectedItems || new Set();

    // 滚动
    this.scrollY = 0;
    this.maxScrollY = 0;
    this.scrollSpeed = 300; // 像素/秒

    // 样式
    this.rowBgColor = options.rowBgColor || '#16213e';
    this.rowAltBgColor = options.rowAltBgColor || '#1a1a2e';
    this.selectedBgColor = options.selectedBgColor || '#e94560';
    this.hoverBgColor = options.hoverBgColor || '#2a2a4e';

    // 内部状态
    this._hoveredIndex = -1;
    this._isDragging = false;
    this._lastY = 0;

    // 事件回调
    this.onItemClick = options.onItemClick || null;
    this.onItemSelect = options.onItemSelect || null;
    this.onScroll = options.onScroll || null;
  }

  // 渲染
  render(ctx) {
    if (!this.visible) return;

    ctx.save();

    // 裁剪内容区域
    ctx.beginPath();
    ctx.rect(this.x, this.y, this.width, this.height);
    ctx.clip();

    // 渲染列表项
    this._renderItems(ctx);

    // 渲染滚动条
    this._renderScrollBar(ctx);

    ctx.restore();
  }

  // 渲染列表项
  _renderItems(ctx) {
    const visibleStart = Math.floor(this.scrollY / this.itemHeight);
    const visibleEnd = Math.ceil((this.scrollY + this.height) / this.itemHeight);

    for (let i = visibleStart; i < visibleEnd && i < this.items.length; i++) {
      const itemY = this.y + i * this.itemHeight - this.scrollY;

      // 跳过不可见的项
      if (itemY + this.itemHeight < this.y || itemY > this.y + this.height) {
        continue;
      }

      // 背景色
      let bgColor = i % 2 === 0 ? this.rowBgColor : this.rowAltBgColor;
      if (i === this.selectedIndex) {
        bgColor = this.selectedBgColor;
      } else if (i === this._hoveredIndex) {
        bgColor = this.hoverBgColor;
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(this.x, itemY, this.width, this.itemHeight);

      // 渲染项内容
      if (this.itemRenderer) {
        const itemData = this.items[i];
        this.itemRenderer(ctx, itemData, i, {
          x: this.x,
          y: itemY,
          width: this.width,
          height: this.itemHeight,
          selected: i === this.selectedIndex,
          hovered: i === this._hoveredIndex
        });
      }
    }
  }

  // 渲染滚动条
  _renderScrollBar(ctx) {
    if (this.maxScrollY <= 0) return;

    const scrollBarWidth = 8;
    const scrollBarX = this.x + this.width - scrollBarWidth - 2;
    const scrollBarHeight = this.height * (this.height / (this.items.length * this.itemHeight));
    const scrollBarY = this.y + (this.scrollY / this.maxScrollY) * (this.height - scrollBarHeight);

    // 滚动条背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(scrollBarX, this.y, scrollBarWidth, this.height);

    // 滚动条
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(scrollBarX, scrollBarY, scrollBarWidth, scrollBarHeight);
  }

  // 设置列表项
  setItems(items) {
    this.items = items;
    this._updateMaxScroll();
    this.selectedIndex = -1;
    this.selectedItems.clear();
  }

  // 添加项
  addItem(item) {
    this.items.push(item);
    this._updateMaxScroll();
  }

  // 移除项
  removeItem(index) {
    if (index >= 0 && index < this.items.length) {
      this.items.splice(index, 1);
      if (this.selectedIndex === index) {
        this.selectedIndex = -1;
      } else if (this.selectedIndex > index) {
        this.selectedIndex--;
      }
      this._updateMaxScroll();
    }
  }

  // 滚动到指定项
  scrollToIndex(index) {
    const targetY = index * this.itemHeight;
    this.scrollY = Math.max(0, Math.min(targetY, this.maxScrollY));

    if (this.onScroll) {
      this.onScroll(this.scrollY);
    }
  }

  // 滚动到顶部
  scrollToTop() {
    this.scrollY = 0;
    if (this.onScroll) {
      this.onScroll(this.scrollY);
    }
  }

  // 滚动到底部
  scrollToBottom() {
    this.scrollY = this.maxScrollY;
    if (this.onScroll) {
      this.onScroll(this.scrollY);
    }
  }

  // 更新最大滚动值
  _updateMaxScroll() {
    const contentHeight = this.items.length * this.itemHeight;
    this.maxScrollY = Math.max(0, contentHeight - this.height);
  }

  // 清除选择
  clearSelection() {
    this.selectedIndex = -1;
    this.selectedItems.clear();
  }

  // 处理点击
  handleClick(x, y) {
    if (!this.enabled) return null;

    const itemIndex = this._getItemIndexAt(y);
    if (itemIndex >= 0 && itemIndex < this.items.length) {
      this.selectedIndex = itemIndex;

      if (this.onItemClick) {
        this.onItemClick(this.items[itemIndex], itemIndex);
      }

      return { type: 'itemClick', item: this.items[itemIndex], index: itemIndex };
    }

    return null;
  }

  // 处理鼠标移动
  handleMouseMove(x, y) {
    if (!this.enabled) return false;

    const oldHovered = this._hoveredIndex;
    this._hoveredIndex = this._getItemIndexAt(y);

    if (this._hoveredIndex !== oldHovered) {
      return true; // 需要重绘
    }

    return false;
  }

  // 处理鼠标按下（开始拖拽滚动）
  handleMouseDown(x, y) {
    if (!this.enabled) return false;

    if (this.maxScrollY > 0 && x >= this.x + this.width - 15) {
      this._isDragging = true;
      this._lastY = y;
      return true;
    }

    return false;
  }

  // 处理鼠标拖拽
  handleDrag(x, y, deltaY) {
    if (!this.enabled || this.maxScrollY <= 0) return;

    this.scrollY = Math.max(0, Math.min(this.scrollY - deltaY, this.maxScrollY));

    if (this.onScroll) {
      this.onScroll(this.scrollY);
    }
  }

  // 处理鼠标释放
  handleMouseUp(x, y) {
    this._isDragging = false;
  }

  // 获取指定Y坐标对应的项索引
  _getItemIndexAt(y) {
    const itemY = y - this.y + this.scrollY;
    return Math.floor(itemY / this.itemHeight);
  }

  // 更新
  update(dt) {
    // 可以添加滚动动画等
  }
}
