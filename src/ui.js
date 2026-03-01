// UI渲染模块 - 基于 UIEngine

import { UIEngine, Tiles } from './engine';
import { TextBlock } from './engine/textBlock.js';
import { MainView } from './ui/mainView';
import { MartialArtsView } from './ui/martialArtsView';
import { MarketView } from './ui/marketView';
import { InventoryView } from './ui/inventoryView';
import { IndustryView } from './ui/industryView';
import { formatNumber } from './utils';

export class UIManager extends UIEngine {
  constructor(canvas, canvasWidth, canvasHeight) {
    // 调用父类构造函数
    super(canvas, canvasWidth, canvasHeight);

    // 公共UI状态
    this.showPlayerDetail = false;

    // 颜色主题（用于兼容现有渲染）
    this.colors = this.theme;

    // 内容区域边界
    const topSafeArea = 60;
    const bannerHeight = 50;
    const bottomSafeArea = 60;
    const contentX = 0;
    const contentY = topSafeArea + bannerHeight;
    const contentWidth = canvasWidth;
    const contentHeight = canvasHeight - topSafeArea - bannerHeight - bottomSafeArea;

    // 创建各个视图并注册（按照 UIEngine 模式）
    this.registerView('main', new MainView({ x: contentX, y: contentY, width: contentWidth, height: contentHeight }));
    this.registerView('martialArts', new MartialArtsView({ x: contentX, y: contentY, width: contentWidth, height: contentHeight }));
    this.registerView('market', new MarketView({ x: contentX, y: contentY, width: contentWidth, height: contentHeight }));
    this.registerView('industry', new IndustryView({ x: contentX, y: contentY, width: contentWidth, height: contentHeight }));
    this.registerView('inventory', new InventoryView({ x: contentX, y: contentY, width: contentWidth, height: contentHeight }));

    // 设置当前视图为 main（按照 UIEngine 模式）
    this.setCurrentView('main');

    // 绑定点击事件（小游戏环境）
    this._bindTouchEvents();

    // ===== TextBlock 组件（Banner 用）=====
    // 战力文字（银色，加大加粗）
    this.combatPowerText = new TextBlock({
      color: '#C0C0C0',
      font: 'bold 20px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });

    // 银两（金色）
    this.silverText = new TextBlock({
      color: '#FFD700',
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });

    // 行囊（白色）
    this.inventoryText = new TextBlock({
      color: '#ffffff',
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });

    // 加载头像图片（使用 Tiles 控件）
    this.characterTiles = new Tiles({
      imageSrc: './src/assets/characters.jpg',
      tileWidth: 128,
      tileHeight: 128,
      columns: 8,
      rows: 8
    });

    // ===== TextBlock 组件（玩家详情弹层用）=====
    // 标题
    this.detailTitleText = new TextBlock({
      color: '#ffffff',
      font: 'bold 18px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'center'
    });

    // 总战力
    this.detailTotalPowerText = new TextBlock({
      color: '#ffffff',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });

    // 攻击
    this.detailAttackText = new TextBlock({
      color: '#e94560',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });

    // 防御
    this.detailDefenseText = new TextBlock({
      color: '#3b9dfe',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });

    // 闪避
    this.detailDodgeText = new TextBlock({
      color: '#5fb344',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
  }

  // 绑定触摸事件（小游戏环境）
  _bindTouchEvents() {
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
        if (this.currentView && this.currentView.handleScroll) {
          this.currentView.handleScroll(deltaY);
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
        const action = this._handleInteraction(this.touchStartX, this.touchStartY);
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

  // 处理交互（替代 handleClick，避免与 UIEngine 冲突）
  _handleInteraction(x, y) {
    this.lastClickTime = Date.now();

    // 1. 先处理公共UI的点击（人物详情弹层、头像、底部导航）
    const commonAction = this._handleCommonClick(x, y);
    if (commonAction !== undefined) {
      return commonAction;
    }

    // 2. 传递给当前视图处理特定逻辑（按照 UIEngine 模式）
    if (this.currentView && this.currentView.handleClick) {
      const viewAction = this.currentView.handleClick(x, y);
      if (viewAction) {
        return viewAction;
      }
    }
  }

  // 处理公共UI点击（banner、底部导航、弹层）
  _handleCommonClick(x, y) {
    // 处理人物详情弹层
    if (this.showPlayerDetail) {
      const panelHeight = 450;

      // 关闭按钮
      if (this._isCloseButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        return true;
      }

      // 删除存档按钮
      if (this._isDeleteButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        return { type: 'deleteSave' };
      }

      // 点击遮罩关闭
      this.showPlayerDetail = false;
      return { type: 'closePlayerDetail' };
    }

    // 检测头像点击
    if (this._isAvatarClicked(x, y)) {
      this.showPlayerDetail = true;
      return;
    }

    // 检测底部导航按钮点击
    const bottomView = this._detectBottomButtonClick(x, y);
    if (bottomView) {
      return { type: 'switchView', view: bottomView };
    }

    return;
  }

  // 渲染（覆盖父类方法）
  render(viewData) {
    const { player, combatPower, coefficient, silverChange, combatPowerChange, equipment, martialArts, inventorySize, maxInventorySize } = viewData;

    // 1. 渲染背景
    this.ctx.fillStyle = this.colors.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 2. 渲染统一顶部Banner
    this._renderBanner(player, combatPower, silverChange, combatPowerChange, inventorySize, maxInventorySize);

    // 3. 渲染当前视图内容（视图使用构造时传入的 x, y, width, height）
    if (this.currentView && this.currentView.renderContent) {
      this.currentView.renderContent(viewData);
    }

    // 4. 渲染底部导航
    this._renderBottomButtons(this.currentViewName);

    // 5. 渲染人物详情弹层
    if (this.showPlayerDetail) {
      this._renderPlayerDetailModal(player, combatPower, equipment, martialArts);
    }
  }

  // 切换视图（供外部调用）
  switchView(viewName) {
    this.setCurrentView(viewName);
  }

  // 更新动画
  updateAnimation(deltaTime) {
    // 动画更新逻辑
  }

  // ===== 以下是从 base.js 移植的方法 =====

  // 渲染顶部Banner
  _renderBanner(player, combatPower, silverChange = null, combatPowerChange = null, inventorySize = 0, maxInventorySize = 50) {
    const { ctx, width, colors, characterTiles } = this;
    const topSafeArea = 60;
    const bannerHeight = 50;

    // Banner背景
    ctx.fillStyle = colors.bgLight;
    ctx.fillRect(0, 0, width, topSafeArea + bannerHeight);

    // 头像区域
    const avatarX = 35;
    const avatarY = topSafeArea + 25;
    const avatarRadius = 25;

    // 绘制圆形裁剪区域
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // 绘制头像图片或默认背景
    if (characterTiles && characterTiles.loaded) {
      // 8x8 矩阵头像，每个32x32，默认显示第1个（索引0）
      characterTiles.drawTile(ctx, 0, avatarX - 25, avatarY - 25, 50, 50);
    } else {
      // 默认背景
      ctx.fillStyle = colors.accent;
      ctx.fillRect(avatarX - 25, avatarY - 25, 50, 50);
    }
    ctx.restore();

    // 头像圆形边框
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
    ctx.stroke();

    // 头像右侧布局：战力在头像右侧30px，银两和行囊在战力右侧上下排列
    const combatPowerX = avatarX + 40;
    const combatPowerY = topSafeArea + 18;
    const rightMargin = 200;
    const rightColumnX = width - rightMargin;

    // 战力（银色，加大加粗）
    this.combatPowerText.setText(`⚔ ${formatNumber(combatPower.total)}`);
    this.combatPowerText.setPosition(combatPowerX, combatPowerY);
    this.combatPowerText.render(ctx);

    // 银两（金色）- 右侧列，上方
    const silver = player?.silver || 0;
    this.silverText.setText(`💰 ${formatNumber(silver)}`);
    this.silverText.setPosition(rightColumnX, topSafeArea + 10);
    this.silverText.render(ctx);

    // 行囊（白色）- 右侧列，下方
    this.inventoryText.setText(`👜 ${inventorySize}/${maxInventorySize}`);
    this.inventoryText.setPosition(rightColumnX, topSafeArea + 30);
    this.inventoryText.render(ctx);

    // 战力变化动画
    if (combatPowerChange && combatPowerChange.amount !== 0 && combatPowerChange.time > 0) {
      const progress = 1 - (Date.now() - combatPowerChange.time) / 1000;
      if (progress > 0) {
        ctx.globalAlpha = Math.min(1, progress * 2);
        ctx.fillStyle = combatPowerChange.amount > 0 ? colors.green : colors.attack;
        ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.textAlign = 'left';
        const changeText = combatPowerChange.amount > 0 ? `+${formatNumber(combatPowerChange.amount)}` : formatNumber(combatPowerChange.amount);
        ctx.fillText(changeText, combatPowerX + 60, combatPowerY);
        ctx.globalAlpha = 1;
      }
    }

    // 银两变化动画
    if (silverChange && silverChange.amount !== 0 && silverChange.time > 0) {
      const progress = 1 - (Date.now() - silverChange.time) / 1000;
      if (progress > 0) {
        ctx.globalAlpha = Math.min(1, progress * 2);
        ctx.fillStyle = silverChange.amount > 0 ? colors.gold : colors.attack;
        ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.textAlign = 'left';
        const changeText = silverChange.amount > 0 ? `+${formatNumber(silverChange.amount)}` : formatNumber(silverChange.amount);
        ctx.fillText(changeText, rightColumnX + 60, topSafeArea + 10);
        ctx.globalAlpha = 1;
      }
    }
  }

  // 渲染底部导航
  _renderBottomButtons(currentView) {
    const { ctx, width, height, colors } = this;
    const buttonCount = 5;
    const buttonWidth = width / buttonCount;
    // 底部安全区域 80px，按钮放在安全区域内
    const bottomSafeArea = 60;
    const buttonY = height - bottomSafeArea; // 在安全区域内垂直居中
    const buttonHeight = 40; // 按钮高度 40px

    const tabs = [
      { key: 'martialArts', name: '武学', icon: '🤺' },
      { key: 'market', name: '坊市', icon: '🏪' },
      { key: 'main', name: '江湖', icon: '⚔️' },
      { key: 'industry', name: '产业', icon: '🏡' },
      { key: 'inventory', name: '行囊', icon: '👜' }
    ];

    tabs.forEach((tab, index) => {
      const x = index * buttonWidth;
      const isActive = currentView === tab.key;

      // 按钮背景
      ctx.fillStyle = isActive ? colors.accent : colors.bgLight;
      ctx.fillRect(x, buttonY, buttonWidth, buttonHeight);

      // 按钮图标 + 文字（同一行）
      const text = `${tab.icon} ${tab.name}`;
      ctx.fillStyle = isActive ? '#ffffff' : colors.textSecondary;
      ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, x + buttonWidth / 2, buttonY + 26);
    });
  }

  // 渲染人物详情弹层
  _renderPlayerDetailModal(player, combatPower, equipment, martialArts) {
    const { ctx, width, colors } = this;
    const panelWidth = width - 40;
    const panelHeight = 450;
    const panelX = 20;
    const panelY = 100;

    // 遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, width, this.height);

    // 面板背景
    ctx.fillStyle = colors.panel;
    this._drawRoundedRect(panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 标题
    this.detailTitleText.setText(`${player?.name || '侠'} 的详情`);
    this.detailTitleText.setPosition(width / 2, panelY + 30);
    this.detailTitleText.render(ctx);

    // 战力信息
    this.detailTotalPowerText.setText(`总战力: ${combatPower?.total || 0}`);
    this.detailTotalPowerText.setPosition(panelX + 20, panelY + 70);
    this.detailTotalPowerText.render(ctx);

    this.detailAttackText.setText(`攻击: ${combatPower?.attack || 0}`);
    this.detailAttackText.setPosition(panelX + 20, panelY + 95);
    this.detailAttackText.render(ctx);

    this.detailDefenseText.setText(`防御: ${combatPower?.defense || 0}`);
    this.detailDefenseText.setPosition(panelX + 20, panelY + 120);
    this.detailDefenseText.render(ctx);

    this.detailDodgeText.setText(`闪避: ${combatPower?.dodge || 0}`);
    this.detailDodgeText.setPosition(panelX + 20, panelY + 145);
    this.detailDodgeText.render(ctx);

    // 关闭按钮
    ctx.fillStyle = colors.accent;
    const closeBtnX = panelX + panelWidth - 60;
    const closeBtnY = panelY + 15;
    this._drawRoundedRect(closeBtnX, closeBtnY, 40, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('关闭', closeBtnX + 20, closeBtnY + 17);

    // 删除存档按钮
    ctx.fillStyle = colors.attack;
    this._drawRoundedRect(panelX + 20, panelY + panelHeight - 50, panelWidth - 40, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('删除存档', panelX + panelWidth / 2, panelY + panelHeight - 30);

    ctx.textAlign = 'left';
  }

  // 检测头像点击
  _isAvatarClicked(x, y) {
    const topSafeArea = 60;
    const bannerHeight = 50;
    const avatarX = 35;
    const avatarY = topSafeArea + 25;
    const avatarRadius = 25;

    const dx = x - avatarX;
    const dy = y - avatarY;
    return dx * dx + dy * dy <= avatarRadius * avatarRadius;
  }

  // 检测底部按钮点击
  _detectBottomButtonClick(x, y) {
    const buttonCount = 5;
    const buttonWidth = this.width / buttonCount;
    const bottomSafeArea = 60;
    const buttonY = this.height - bottomSafeArea; // 与渲染保持一致
    const buttonHeight = 40;

    if (y < buttonY || y > buttonY + buttonHeight) return null;

    const index = Math.floor(x / buttonWidth);
    const tabs = ['martialArts', 'market', 'main', 'industry', 'inventory'];
    return tabs[index];
  }

  // 检测关闭按钮点击
  _isCloseButtonClicked(x, y, panelHeight) {
    const panelX = 20;
    const panelY = 100;
    const panelWidth = this.width - 40;
    const closeBtnX = panelX + panelWidth - 60;
    const closeBtnY = panelY + 15;

    return x >= closeBtnX && x <= closeBtnX + 40 && y >= closeBtnY && y <= closeBtnY + 25;
  }

  // 检测删除按钮点击
  _isDeleteButtonClicked(x, y, panelHeight) {
    const panelX = 20;
    const panelY = 100;
    const panelWidth = this.width - 40;

    return x >= panelX + 20 && x <= panelX + panelWidth - 20 &&
           y >= panelY + panelHeight - 50 && y <= panelY + panelHeight - 20;
  }

  // 绘制圆角矩形
  _drawRoundedRect(x, y, width, height, radius) {
    if (radius <= 0) {
      this.ctx.rect(x, y, width, height);
      return;
    }
    this.ctx.beginPath();
    this.ctx.moveTo(x + radius, y);
    this.ctx.lineTo(x + width - radius, y);
    this.ctx.arcTo(x + width, y, x + width, y + radius, radius);
    this.ctx.lineTo(x + width, y + height - radius);
    this.ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    this.ctx.lineTo(x + radius, y + height);
    this.ctx.arcTo(x, y + height, x, y + height - radius, radius);
    this.ctx.lineTo(x, y + radius);
    this.ctx.arcTo(x, y, x + radius, y, radius);
    this.ctx.closePath();
  }
}
