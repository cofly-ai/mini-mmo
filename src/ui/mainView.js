// 主界面组件 - 战斗界面
// 继承自 TabViewport，使用标准标签系统

import { TabViewport } from '../engine/tabViewport';
import { AdventurePanel } from './adventurePanel';
import { PlaceholderPanel } from './placeholderPanel';
import { TravelPanel } from './travelPanel';
import { HarvestPanel } from './harvestPanel';

export class MainView extends TabViewport {
  constructor(options = {}) {
    // 江湖界面子标签
    const subTabs = [
      { key: 'adventure', name: '闯荡' },
      { key: 'travel', name: '游历' },
      { key: 'base', name: '据点' },
      { key: 'harvest', name: '收获' }
    ];

    super({
      ...options,
      tabs: subTabs,
      activeTab: 'adventure',
      tabYOffset: 10,
      name: 'mainView'
    });

    // 创建子面板组件（使用旧的子组件，保持原有布局）
    // 注意：这些子组件复用现有的 battlePanel, equipMartialCard, battleLogPanel
    // 以保持原有的位置计算逻辑不变
    this.adventurePanel = this.addChild(new AdventurePanel({ width: this.width, height: this.height }));
    this.travelPanel = this.addChild(new TravelPanel({ width: this.width, height: this.height }));
    this.basePanel = this.addChild(new PlaceholderPanel({
      width: this.width,
      height: this.height,
      title: '据点',
      message: '暂无据点建设'
    }));
    this.harvestPanel = this.addChild(new HarvestPanel({ width: this.width, height: this.height }));
  }

  // 渲染主界面内容
  renderContent(viewData) {
    // 渲染标签栏（使用 TabViewport 标准方法）
    const tabY = this.renderTabBar();
    const tabHeight = 30;
    const contentOffset = tabY + tabHeight;

    // 扩展 viewData，添加内容偏移量
    const contentViewData = { ...viewData, contentOffset };

    // 根据选中标签渲染对应面板
    switch (this.activeTab) {
      case 'adventure':
        this.adventurePanel.render(contentViewData);
        break;
      case 'travel':
        this.travelPanel.render(contentViewData);
        break;
      case 'base':
        this.basePanel.render(contentViewData);
        break;
      case 'harvest':
        this.harvestPanel.render(contentViewData);
        break;
    }
  }

  // 处理手势滚动
  handleScroll(deltaY) {
    if (this.activeTab === 'adventure') {
      this.adventurePanel.handleScroll(deltaY);
    }
  }

  // 处理点击
  handleClick(x, y) {
    // 使用 TabViewport 标准方法检测标签点击
    if (this.detectAndHandleTabClick(x, y)) {
      return;
    }

    // 转发到对应面板
    switch (this.activeTab) {
      case 'adventure':
        return this.adventurePanel.handleClick(x, y);
      case 'travel':
        return this.travelPanel.handleClick(x, y);
      case 'base':
        // 占位面板不处理点击
        break;
      case 'harvest':
        // 收获面板暂无点击交互
        break;
    }

    return null;
  }

  // 调整尺寸
  resize(width, height) {
    this.width = width;
    this.height = height;

    this.adventurePanel.resize(width, height);
    this.travelPanel.resize(width, height);
    this.basePanel.resize(width, height);
    this.harvestPanel.resize(width, height);
  }
}
