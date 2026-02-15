// UI渲染模块

import { BaseComponent } from './ui/base';
import { MainView } from './ui/mainView';
import { MartialArtsView } from './ui/martialArtsView';
import { MarketView } from './ui/marketView';
import { InventoryView } from './ui/inventoryView';
import { IndustryView } from './ui/industryView';

export class UIManager extends BaseComponent {
  constructor(ctx, canvasWidth, canvasHeight) {
    super(ctx, canvasWidth, canvasHeight);

    // 界面状态
    this.currentView = 'main'; // main, martialArts, market, industry, inventory
    this.lastClickTime = 0;

    // 公共UI状态
    this.showPlayerDetail = false;

    // 创建各个视图组件（不继承BaseComponent的渲染方法）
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
    // 触摸开始
    tt.onTouchStart((e) => {
      const touch = e.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
      this.lastTouchY = touch.clientY;
      this.touchStartTime = Date.now();
      this.isScrolling = false;
    });

    // 触摸移动 - 用于滚动列表
    tt.onTouchMove((e) => {
      if (this.lastTouchY !== undefined) {
        const touch = e.touches[0];
        const deltaY = this.lastTouchY - touch.clientY;
        this.lastTouchY = touch.clientY;

        // 如果移动超过一定距离，认为是滚动
        const totalDeltaY = Math.abs(touch.clientY - this.touchStartY);
        if (totalDeltaY > 10) {
          this.isScrolling = true;
        }

        // 传递给当前视图处理滚动
        const view = this.views[this.currentView];
        if (view && view.handleScroll) {
          view.handleScroll(deltaY);
        }
      }
    });

    // 触摸结束 - 判断是点击还是滚动
    tt.onTouchEnd((e) => {
      const touch = e.changedTouches[0];
      const deltaX = Math.abs(touch.clientX - this.touchStartX);
      const deltaY = Math.abs(touch.clientY - this.touchStartY);
      const deltaTime = Date.now() - this.touchStartTime;

      // 如果移动距离很小且时间短，认为是点击
      if (!this.isScrolling && deltaX < 10 && deltaY < 10 && deltaTime < 300) {
        const action = this.handleClick(this.touchStartX, this.touchStartY);
        if (action && this.onInteraction) {
          this.onInteraction(action);
        }
      }

      this.lastTouchY = undefined;
      this.touchStartX = undefined;
      this.touchStartY = undefined;
      this.touchStartTime = undefined;
      this.isScrolling = false;
    });
  }

  // 处理点击
  handleClick(x, y) {
    this.lastClickTime = Date.now();

    // 1. 先处理公共UI的点击（人物详情弹层、头像、底部导航）
    const commonAction = this.handleCommonClick(x, y);
    if (commonAction !== undefined) {
      console.log('commonAction:', commonAction);
      return commonAction;
    }

    // 2. 传递给当前视图处理特定逻辑
    const view = this.views[this.currentView];
    console.log('currentView:', this.currentView, 'has handleClick:', !!view?.handleClick);
    if (view && view.handleClick) {
      const viewAction = view.handleClick(x, y);
      console.log('viewAction:', viewAction);
      if (viewAction) {
        return viewAction;
      }
    }
  }

  // 处理公共UI点击（banner、底部导航、弹层）
  handleCommonClick(x, y) {
    // 处理人物详情弹层
    if (this.showPlayerDetail) {
      const panelHeight = 450;

      // 关闭按钮
      if (this.isCloseButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        return true;
      }

      // 删除存档按钮
      if (this.isDeleteButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        return { type: 'deleteSave' };
      }

      // 点击遮罩关闭
      this.showPlayerDetail = false;
      return { type: 'closePlayerDetail' };
    }

    // 检测头像点击
    if (this.isAvatarClicked(x, y)) {
      this.showPlayerDetail = true;
      return;
    }

    // 检测底部导航按钮点击
    const bottomView = this.detectBottomButtonClick(x, y);
    if (bottomView) {
      return { type: 'switchView', view: bottomView };
    }

    return;
  }

  // 更新动画
  updateAnimation(deltaTime) {
    // 目前没有动画需要更新
  }

  // 渲染
  render(viewData) {
    const { player, combatPower, coefficient, silverChange, combatPowerChange, equipment, martialArts } = viewData;

    // 1. 渲染背景
    this.ctx.fillStyle = this.colors.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 2. 渲染统一顶部Banner
    this.renderBanner(player, combatPower, coefficient, silverChange, combatPowerChange);

    // 3. 渲染当前视图内容（只渲染内容区域，不渲染banner和底部）
    const view = this.views[this.currentView];
    if (view && view.renderContent) {
      view.renderContent(viewData);
    }

    // 4. 渲染底部导航
    this.renderBottomButtons(this.currentView);

    // 5. 渲染人物详情弹层
    if (this.showPlayerDetail) {
      this.renderPlayerDetailModal(player, combatPower, equipment, martialArts);
    }
  }

  // 调整尺寸
  resize(width, height) {
    super.resize(width, height);

    // 更新所有视图的尺寸
    Object.values(this.views).forEach(view => {
      if (view.resize) {
        view.resize(width, height);
      }
    });
  }
}
