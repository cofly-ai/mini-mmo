// TabViewport - 带标签栏的视口基类
// 提供分类标签的渲染和点击检测功能

import { Viewport } from './viewport';

export class TabViewport extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = options.name || 'tabViewport';

    // 标签配置
    this.tabs = options.tabs || [];
    this.activeTab = options.activeTab || '';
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

  // 处理标签点击（默认实现）
  handleTabClick(tabKey) {
    // 子类重写此方法处理标签切换
  }

  // 获取标签的x坐标范围
  getTabRange(tabs, tabY) {
    const tabWidth = 55;
    const tabGap = 8;
    const totalTabWidth = tabWidth * tabs.length + tabGap * (tabs.length - 1);
    const tabStartX = (this.width - totalTabWidth) / 2;
    return { tabY, tabStartX, tabWidth, tabGap };
  }
}
