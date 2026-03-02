// UI渲染模块 - 基于 UIEngine

import { UIEngine, Tiles } from './engine';
import { TextBlock } from './engine/textBlock.js';
import { MainView } from './ui/mainView';
import { MartialArtsView } from './ui/martialArtsView';
import { MarketView } from './ui/marketView';
import { InventoryView } from './ui/inventoryView';
import { IndustryView } from './ui/industryView';
import { CreateCharacterView } from './ui/createCharacterView';
import { formatNumber } from './utils';

export class UIManager extends UIEngine {
  constructor(canvas, canvasWidth, canvasHeight) {
    // 调用父类构造函数
    super(canvas, canvasWidth, canvasHeight);

    // 公共UI状态
    this.showPlayerDetail = false;
    this.showAvatarPicker = false; // 是否显示头像选择器
    this.showCreateCharacter = false; // 是否显示创建角色界面

    // 创建角色视图（覆盖全屏）
    this.createCharacterView = new CreateCharacterView({ x: 0, y: 0, width: canvasWidth, height: canvasHeight });
    this.createCharacterView.visible = false;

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

    // 1. 如果是创建角色模式，优先处理创建角色界面的点击
    if (this.showCreateCharacter) {
      const createAction = this.createCharacterView.handleClick(x, y);
      if (createAction) {
        return createAction;
      }
      return;
    }

    // 2. 先处理公共UI的点击（人物详情弹层、头像、底部导航）
    const commonAction = this._handleCommonClick(x, y);
    if (commonAction !== undefined) {
      return commonAction;
    }

    // 3. 传递给当前视图处理特定逻辑（按照 UIEngine 模式）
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
      const panelHeight = this.showAvatarPicker ? 520 : 450;
      const panelX = 20;
      const panelY = 80;

      // 点击遮罩关闭（如果在选择头像模式，先关闭选择器）
      const pWidth = this.width - 40;
      if (!this._isInPanel(x, y, panelX, panelY, pWidth, panelHeight)) {
        if (this.showAvatarPicker) {
          this.showAvatarPicker = false;
        } else {
          this.showPlayerDetail = false;
        }
        return { type: 'closePlayerDetail' };
      }

      // 关闭按钮
      if (this._isCloseButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        this.showAvatarPicker = false;
        return true;
      }

      // 换头像按钮
      if (this._isChangeAvatarButtonClicked(x, y, panelHeight)) {
        this.showAvatarPicker = !this.showAvatarPicker;
        return true;
      }

      // 头像选择器
      if (this.showAvatarPicker) {
        const avatarIndex = this._getAvatarIndexFromClick(x, y, panelX, panelY, panelHeight);
        if (avatarIndex !== null) {
          this.showAvatarPicker = false;
          this.showPlayerDetail = false;
          return { type: 'selectAvatar', index: avatarIndex };
        }
      }

      // 删除存档按钮
      if (this._isDeleteButtonClicked(x, y, panelHeight)) {
        this.showPlayerDetail = false;
        this.showAvatarPicker = false;
        return { type: 'deleteSave' };
      }

      return true;
    }

    // 检测头像点击
    if (this._isAvatarClicked(x, y)) {
      this.showPlayerDetail = true;
      this.showAvatarPicker = false;
      return;
    }

    // 检测底部导航按钮点击
    const bottomView = this._detectBottomButtonClick(x, y);
    if (bottomView) {
      return { type: 'switchView', view: bottomView };
    }

    return;
  }

  // 计算面板宽度
  panelWidth(panelHeight) {
    return this.width - 40;
  }

  // 检查坐标是否在面板内
  _isInPanel(x, y, panelX, panelY, panelWidth, panelHeight) {
    return x >= panelX && x <= panelX + panelWidth && y >= panelY && y <= panelY + panelHeight;
  }

  // 检测换头像按钮点击
  _isChangeAvatarButtonClicked(x, y, panelHeight) {
    const panelX = 20;
    const panelY = 80;
    const leftPanelX = panelX + 20;
    const leftPanelWidth = 120;
    const avatarX = leftPanelX + leftPanelWidth / 2;
    const avatarY = panelY + 80;
    const avatarSize = 64;

    const changeAvatarBtnY = avatarY + avatarSize / 2 + 15;
    const changeAvatarBtnWidth = 80;
    const changeAvatarBtnHeight = 28;
    const changeAvatarBtnX = avatarX - changeAvatarBtnWidth / 2;

    return x >= changeAvatarBtnX && x <= changeAvatarBtnX + changeAvatarBtnWidth &&
           y >= changeAvatarBtnY && y <= changeAvatarBtnY + changeAvatarBtnHeight;
  }

  // 从点击坐标获取头像索引
  _getAvatarIndexFromClick(x, y, panelX, panelY, panelHeight) {
    const pickerY = panelY + 220;
    const gridSize = 32;
    const cols = 8;
    const rows = 8;
    const startX = panelX + 30;
    const startY = pickerY;

    // 检查是否在头像网格范围内
    const gridWidth = cols * (gridSize + 4);
    const gridHeight = rows * (gridSize + 4);

    if (x < startX || x > startX + gridWidth || y < startY || y > startY + gridHeight) {
      return null;
    }

    const col = Math.floor((x - startX) / (gridSize + 4));
    const row = Math.floor((y - startY) / (gridSize + 4));

    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      return row * cols + col;
    }

    return null;
  }

  // 渲染（覆盖父类方法）
  render(viewData) {
    const { player, combatPower, coefficient, silverChange, combatPowerChange, equipment, martialArts, inventorySize, maxInventorySize } = viewData;

    // 1. 渲染背景
    this.ctx.fillStyle = this.colors.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 2. 如果是创建角色模式，渲染创建角色界面
    if (this.showCreateCharacter) {
      this.createCharacterView.visible = true;
      this.createCharacterView.renderContent(this.ctx, { colors: this.colors });
      return;
    }

    this.createCharacterView.visible = false;

    // 3. 渲染统一顶部Banner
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
      // 8x8 矩阵头像，每个32x32，根据 avatarIndex 显示
      const avatarIndex = player?.avatarIndex || 0;
      characterTiles.drawTile(ctx, avatarIndex, avatarX - 25, avatarY - 25, 50, 50);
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
    const { ctx, width, colors, characterTiles, showAvatarPicker } = this;
    const panelWidth = width - 40;
    const panelHeight = showAvatarPicker ? 520 : 450;
    const panelX = 20;
    const panelY = 80;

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

    // 左侧区域：头像
    const leftPanelX = panelX + 20;
    const leftPanelWidth = 120;
    const avatarSize = 64;
    const avatarX = leftPanelX + leftPanelWidth / 2;
    const avatarY = panelY + 80;

    // 绘制头像（大尺寸）
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (characterTiles && characterTiles.loaded) {
      const avatarIndex = player?.avatarIndex || 0;
      characterTiles.drawTile(ctx, avatarIndex, avatarX - avatarSize / 2, avatarY - avatarSize / 2, avatarSize, avatarSize);
    } else {
      ctx.fillStyle = colors.accent;
      ctx.fillRect(avatarX - avatarSize / 2, avatarY - avatarSize / 2, avatarSize, avatarSize);
    }
    ctx.restore();

    // 头像边框
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarSize / 2, 0, Math.PI * 2);
    ctx.stroke();

    // 换头像按钮
    const changeAvatarBtnY = avatarY + avatarSize / 2 + 15;
    const changeAvatarBtnWidth = 80;
    const changeAvatarBtnHeight = 28;
    const changeAvatarBtnX = avatarX - changeAvatarBtnWidth / 2;

    ctx.fillStyle = colors.accent;
    this._drawRoundedRect(changeAvatarBtnX, changeAvatarBtnY, changeAvatarBtnWidth, changeAvatarBtnHeight, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('换头像', avatarX, changeAvatarBtnY + 18);

    // 右侧区域：属性信息
    const rightPanelX = leftPanelX + leftPanelWidth + 20;
    const rightPanelWidth = panelWidth - leftPanelWidth - 60;

    // 总战力
    this.detailTotalPowerText.setText(`总战力: ${formatNumber(combatPower?.total || 0)}`);
    this.detailTotalPowerText.setPosition(rightPanelX, panelY + 60);
    this.detailTotalPowerText.render(ctx);

    // 分隔线
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rightPanelX, panelY + 75);
    ctx.lineTo(rightPanelX + rightPanelWidth, panelY + 75);
    ctx.stroke();

    // 攻击
    this.detailAttackText.setText(`攻击: ${formatNumber(combatPower?.attack || 0)}`);
    this.detailAttackText.setPosition(rightPanelX, panelY + 95);
    this.detailAttackText.render(ctx);

    // 防御
    this.detailDefenseText.setText(`防御: ${formatNumber(combatPower?.defense || 0)}`);
    this.detailDefenseText.setPosition(rightPanelX, panelY + 120);
    this.detailDefenseText.render(ctx);

    // 闪避
    this.detailDodgeText.setText(`闪避: ${formatNumber(combatPower?.dodge || 0)}`);
    this.detailDodgeText.setPosition(rightPanelX, panelY + 145);
    this.detailDodgeText.render(ctx);

    // 根骨（使用绿色）
    ctx.fillStyle = '#00ffe1';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`根骨: ${formatNumber(combatPower?.physique || 0)}`, rightPanelX, panelY + 170);

    // 系数（使用粉色）
    ctx.fillStyle = colors.pink || '#ff69b4';
    ctx.fillText(`系数: ${(combatPower?.coefficient || 1).toFixed(1)}x`, rightPanelX, panelY + 195);

    // 关闭按钮
    ctx.fillStyle = colors.accent;
    const closeBtnX = panelX + panelWidth - 60;
    const closeBtnY = panelY + 15;
    this._drawRoundedRect(closeBtnX, closeBtnY, 40, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('关闭', closeBtnX + 20, closeBtnY + 17);

    // 头像选择器
    if (showAvatarPicker) {
      this._renderAvatarPicker(ctx, panelX, panelY, panelWidth, panelHeight, player?.avatarIndex || 0);
    }

    // 删除存档按钮
    const deleteBtnY = panelY + panelHeight - 50;
    ctx.fillStyle = colors.attack;
    this._drawRoundedRect(panelX + 20, deleteBtnY, panelWidth - 40, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('删除存档', panelX + panelWidth / 2, deleteBtnY + 20);

    ctx.textAlign = 'left';
  }

  // 渲染头像选择器
  _renderAvatarPicker(ctx, panelX, panelY, panelWidth, panelHeight, selectedIndex) {
    const { ctx: _ctx, width, colors, characterTiles } = this;
    const pickerY = panelY + 220;
    const pickerHeight = panelHeight - 280;
    const gridSize = 32; // 每个头像网格大小
    const cols = 8;
    const rows = 8;
    const startX = panelX + 30;
    const startY = pickerY;

    // 标题
    ctx.fillStyle = colors.textSecondary;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('选择头像:', startX, pickerY - 8);

    // 绘制 8x8 头像网格
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        const x = startX + col * (gridSize + 4);
        const y = startY + row * (gridSize + 4);

        // 头像背景
        if (characterTiles && characterTiles.loaded) {
          characterTiles.drawTile(ctx, index, x, y, gridSize, gridSize);
        } else {
          ctx.fillStyle = colors.bgLight;
          ctx.fillRect(x, y, gridSize, gridSize);
        }

        // 选中边框
        if (index === selectedIndex) {
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 2;
          ctx.strokeRect(x - 2, y - 2, gridSize + 4, gridSize + 4);
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.2)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, gridSize, gridSize);
        }
      }
    }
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
