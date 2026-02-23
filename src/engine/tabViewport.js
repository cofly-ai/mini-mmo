// TabViewport - 带标签栏的视口基类
// 提供分类标签的渲染和点击检测功能

import { Viewport } from './viewport';

export class TabViewport extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = options.name || 'tabViewport';

    // 标签配置
    this.tabs = options.tabs || [];
    this.activeTab = options.activeTab || this.tabs[0]?.key || '';

    // tab 距离顶部的偏移
    this.tabYOffset = options.tabYOffset !== undefined ? options.tabYOffset : 10;

    // tab 切换回调
    this.onTabChange = options.onTabChange || null;
  }

  // 渲染分类标签（居中显示）
  renderTabs(tabs, activeTab, tabY) {
    const { ctx, width, colors } = this;
    const tabWidth = 55;
    const tabGap = 8;
    const totalTabWidth = tabWidth * tabs.length + tabGap * (tabs.length - 1);
    const tabStartX = (width - totalTabWidth) / 2;

    tabs.forEach((tab, index) => {
      const x = tabStartX + index * (tabWidth + tabGap);
      const isActive = activeTab === tab.key;

      // 标签背景
      ctx.fillStyle = isActive ? colors.accent : colors.bgLight;
      this.drawRoundedRect(ctx, x, tabY, tabWidth, 30, 5);
      ctx.fill();

      // 标签文字
      ctx.fillStyle = colors.text;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tab.name, x + tabWidth / 2, tabY + 15);
      ctx.textBaseline = 'alphabetic';
    });
  }

  // 检测标签点击
  detectTabClick(x, y, tabs, tabY, tabStartX, tabWidth, tabGap) {
    for (let i = 0; i < tabs.length; i++) {
      const tabX = tabStartX + i * (tabWidth + tabGap);
      if (x >= tabX && x <= tabX + tabWidth && y >= tabY && y <= tabY + 30) {
        return tabs[i].key;
      }
    }
    return null;
  }

  // 获取标签的x坐标范围
  getTabRange(tabs, tabY) {
    const tabWidth = 55;
    const tabGap = 8;
    const totalTabWidth = tabWidth * tabs.length + tabGap * (tabs.length - 1);
    const tabStartX = (this.width - totalTabWidth) / 2;
    return { tabY, tabStartX, tabWidth, tabGap };
  }

  // 获取 tab Y 坐标
  getTabY() {
    return this.y + this.tabYOffset;
  }

  // 渲染标签栏（供子类在 renderContent 中调用）
  renderTabBar() {
    if (this.tabs.length === 0) return;
    const tabY = this.getTabY();
    this.renderTabs(this.tabs, this.activeTab, tabY);
    return tabY;
  }

  // 处理标签点击
  handleTabClick(tabKey) {
    if (this.onTabChange) {
      this.onTabChange(tabKey);
    }
  }

  // 检测并处理标签点击（供子类在 handleClick 中调用）
  detectAndHandleTabClick(x, y) {
    if (this.tabs.length === 0) return false;

    const tabY = this.getTabY();
    const { tabStartX, tabWidth, tabGap } = this.getTabRange(this.tabs, tabY);
    const clickedTab = this.detectTabClick(x, y, this.tabs, tabY, tabStartX, tabWidth, tabGap);

    if (clickedTab && clickedTab !== this.activeTab) {
      this.handleTabClick(clickedTab);
      return true;
    }
    return false;
  }
}
