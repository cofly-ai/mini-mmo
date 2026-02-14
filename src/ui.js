// UI渲染模块

import { BaseComponent } from './ui/base';
import { MainView } from './ui/mainView';
import { MartialArtsView } from './ui/martialArtsView';
import { MarketView } from './ui/marketView';
import { InventoryView } from './ui/inventoryView';
import { IndustryView } from './ui/industryView';

export class UIManager {
  constructor(ctx, canvasWidth, canvasHeight) {
    this.ctx = ctx;
    this.width = canvasWidth;
    this.height = canvasHeight;

    // 界面状态
    this.currentView = 'main'; // main, martialArts, market, industry, inventory
    this.lastClickTime = 0;

    // 创建各个视图组件
    this.views = {
      main: new MainView(ctx, canvasWidth, canvasHeight),
      martialArts: new MartialArtsView(ctx, canvasWidth, canvasHeight),
      market: new MarketView(ctx, canvasWidth, canvasHeight),
      industry: new IndustryView(ctx, canvasWidth, canvasHeight),
      inventory: new InventoryView(ctx, canvasWidth, canvasHeight)
    };

    // 绑定点击事件
    this.bindEvents();
  }

  // 绑定点击事件
  bindEvents() {
    tt.onTouchStart((e) => {
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;
      const action = this.handleClick(x, y);
      if (action && this.onInteraction) {
        this.onInteraction(action);
      }
    });
  }

  // 处理点击
  handleClick(x, y) {
    this.lastClickTime = Date.now();

    const view = this.views[this.currentView];
    if (view && view.handleClick) {
      return view.handleClick(x, y);
    }
  }

  // 更新动画
  updateAnimation(deltaTime) {
    // 目前没有动画需要更新
  }

  // 渲染
  render(viewData) {
    const view = this.views[this.currentView];
    if (view && view.render) {
      view.render(viewData);
    }
  }

  // 调整尺寸
  resize(width, height) {
    this.width = width;
    this.height = height;

    // 更新所有视图的尺寸
    Object.values(this.views).forEach(view => {
      if (view.resize) {
        view.resize(width, height);
      }
    });
  }
}
