// 头像选择弹层视图

import { Viewport } from '../engine/viewport';
import { Tiles } from '../engine/tiles';

export class AvatarPickerView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'avatarPickerView';

    // 当前性别
    this.gender = 'male'; // male | female

    // 头像图块
    this.characterTiles = new Tiles({
      imageSrc: './src/assets/characters.jpg',
      tileWidth: 256,
      tileHeight: 256,
      columns: 8,
      rows: 8
    });

    // 顶部安全区域
    this.topSafeArea = 60;

    // 回调函数
    this.onSelect = null; // (avatarIndex, gender) => void
    this.onClose = null; // () => void

    // 按钮点击区域
    this._buttonAreas = {};
  }

  // 初始化按钮区域
  _initButtonAreas() {
    const { width, height } = this;
    const colors = this.colors || {};
    const ctx = this.ctx;
    const panelWidth = width - 40;
    const panelHeight = 400;
    const panelX = 20;
    const panelY = 100;
    const topSafeArea = this.topSafeArea;

    this._buttonAreas = {};

    // 关闭按钮
    this._buttonAreas.close = {
      x: panelX + panelWidth - 60,
      y: panelY + 15,
      width: 40,
      height: 25
    };

    // 性别切换按钮
    const genderOptions = [
      { id: 'male', name: '男' },
      { id: 'female', name: '女' }
    ];
    const genderBtnWidth = 60;
    const genderBtnHeight = 30;
    const genderGap = 10;
    const genderStartX = panelX + panelWidth / 2 - genderBtnWidth - genderGap / 2;

    this._buttonAreas.genderButtons = genderOptions.map((option, index) => ({
      id: option.id,
      x: genderStartX + index * (genderBtnWidth + genderGap),
      y: panelY + 50,
      width: genderBtnWidth,
      height: genderBtnHeight
    }));

    // 头像网格区域 - 4列8行
    const gridSize = 60;
    const gridGap = 8;
    const cols = 4;
    const rows = 8;
    const gridWidth = cols * gridSize + (cols - 1) * gridGap;
    const gridStartX = panelX + (panelWidth - gridWidth) / 2;
    const gridStartY = panelY + 95;

    this._buttonAreas.avatars = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        this._buttonAreas.avatars.push({
          index: index,
          x: gridStartX + col * (gridSize + gridGap),
          y: gridStartY + row * (gridSize + gridGap),
          width: gridSize,
          height: gridSize
        });
      }
    }
  }

  // 设置玩家数据（用于初始性别和头像）
  setPlayerData(player) {
    this.gender = player?.gender || 'male';
    // 计算当前头像对应的性别
    const avatarIndex = player?.avatarIndex || 0;
    if (avatarIndex >= 32) {
      this.gender = 'female';
    }
  }

  // 处理点击
  handleClick(x, y) {
    this._initButtonAreas();

    // 关闭按钮
    if (this._isInArea(x, y, this._buttonAreas.close)) {
      if (this.onClose) this.onClose();
      return true;
    }

    // 性别切换按钮
    const genderBtn = this._buttonAreas.genderButtons?.find(btn => this._isInArea(x, y, btn));
    if (genderBtn) {
      this.gender = genderBtn.id;
      return true;
    }

    // 头像点击
    const avatarBtn = this._buttonAreas.avatars?.find(btn => this._isInArea(x, y, btn));
    if (avatarBtn) {
      // 计算实际头像索引
      const actualIndex = this.gender === 'male' ? avatarBtn.index : avatarBtn.index + 32;
      // 保存选中的头像索引，用于外部获取
      this._selectedAvatar = actualIndex;
      if (this.onSelect) {
        this.onSelect(actualIndex, this.gender);
      }
      return true;
    }

    // 点击遮罩关闭
    const panelWidth = this.width - 40;
    const panelHeight = 400;
    const panelX = 20;
    const panelY = 100;
    if (x < panelX || x > panelX + panelWidth || y < panelY || y > panelY + panelHeight) {
      if (this.onClose) this.onClose();
      return true;
    }

    return false;
  }

  // 检查坐标是否在区域内
  _isInArea(x, y, area) {
    return area && x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;
  }

  // 渲染内容
  renderContent(viewData) {
    const { width, height } = this;
    const colors = this.colors || {};
    const ctx = this.ctx;
    const panelWidth = width - 40;
    const panelHeight = 670;
    const panelX = 20;
    const panelY = 100;
    const topSafeArea = this.topSafeArea;

    // 初始化按钮区域
    this._initButtonAreas();

    // 遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, width, height);

    // 面板背景
    ctx.fillStyle = colors.panel || '#2D231E';
    this._drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text || '#E1E1E1';
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('选择头像', width / 2, panelY + 35);

    // 关闭按钮
    ctx.fillStyle = colors.accent || '#C43A3A';
    this._drawRoundedRect(ctx, panelX + panelWidth - 60, panelY + 15, 40, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('关闭', panelX + panelWidth - 40, panelY + 32);

    // 性别切换按钮
    const genderOptions = [
      { id: 'male', name: '男' },
      { id: 'female', name: '女' }
    ];
    const genderBtnWidth = 60;
    const genderBtnHeight = 30;
    const genderGap = 10;
    const genderStartX = panelX + panelWidth / 2 - genderBtnWidth - genderGap / 2;

    genderOptions.forEach((option, index) => {
      const x = genderStartX + index * (genderBtnWidth + genderGap);
      const y = panelY + 50;
      const isSelected = this.gender === option.id;

      // 按钮背景
      ctx.fillStyle = isSelected ? (colors.accent || '#C43A3A') : (colors.panel || '#2D231E');
      this._drawRoundedRect(ctx, x, y, genderBtnWidth, genderBtnHeight, 5);
      ctx.fill();

      // 按钮边框
      ctx.strokeStyle = isSelected ? (colors.gold || '#CDB089') : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isSelected ? 2 : 1;
      this._drawRoundedRect(ctx, x, y, genderBtnWidth, genderBtnHeight, 5);
      ctx.stroke();

      // 按钮文字
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(option.name, x + genderBtnWidth / 2, y + 20);
    });

    // 头像网格 - 4列8行
    const gridSize = 60;
    const gridGap = 8;
    const cols = 4;
    const rows = 8;
    const gridWidth = cols * gridSize + (cols - 1) * gridGap;
    const gridStartX = panelX + (panelWidth - gridWidth) / 2;
    const gridStartY = panelY + 95;
    const startIndex = this.gender === 'male' ? 0 : 32;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        const actualIndex = startIndex + index;
        const x = gridStartX + col * (gridSize + gridGap);
        const y = gridStartY + row * (gridSize + gridGap);

        // 头像背景
        if (this.characterTiles && this.characterTiles.loaded) {
          this.characterTiles.drawTile(ctx, actualIndex, x, y, gridSize, gridSize);
        } else {
          ctx.fillStyle = colors.bgLight || '#3D3330';
          ctx.fillRect(x, y, gridSize, gridSize);
        }

        // 边框
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, gridSize, gridSize);
      }
    }

    ctx.textAlign = 'left';
  }

  // 绘制圆角矩形
  _drawRoundedRect(ctx, x, y, width, height, radius) {
    if (radius <= 0) {
      ctx.rect(x, y, width, height);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
