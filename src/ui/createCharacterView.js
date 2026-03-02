// 创建角色视图

import { TALENT_LIST, TALENTS } from '../data/talents';
import { ORIGIN_LIST, ORIGINS } from '../data/origins';
import { generateRandomName } from '../data/names';
import { Tiles } from '../engine/tiles';

export class CreateCharacterView {
  constructor(options) {
    this.x = options.x || 0;
    this.y = options.y || 0;
    this.width = options.width || 400;
    this.height = options.height || 600;

    // 角色创建状态
    this.gender = 'male';           // male | female
    this.avatarIndex = 0;           // 头像索引（0-63）
    this.name = '';                 // 姓名
    this.selectedTalent = null;     // 选中的天赋ID
    this.selectedOrigin = null;     // 选中的出身ID

    // 头像图块（用于渲染头像）
    this.characterTiles = new Tiles({
      imageSrc: './src/assets/characters.jpg',
      tileWidth: 128,
      tileHeight: 128,
      columns: 8,
      rows: 8
    });
  }

  // 渲染内容
  renderContent(ctx, viewData) {
    const { width, height } = this;
    const colors = viewData.colors || {};

    // 内容区域偏移为0（覆盖全屏）
    // 顶部安全区域偏移
    const topSafeArea = 60;
    const contentOffsetY = topSafeArea;

    // 标题
    ctx.fillStyle = colors.textPrimary || '#E1E1E1';
    ctx.font = 'bold 24px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('创建侠客', width / 2, 40 + contentOffsetY);

    let yPos = 80 + contentOffsetY;

    // ===== 性别选择 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('性别', 20, yPos);
    yPos += 25;

    const genderOptions = [
      { id: 'male', name: '男性', icon: '👤' },
      { id: 'female', name: '女性', icon: '👤' }
    ];

    const genderBtnWidth = 80;
    const genderBtnHeight = 40;
    const genderGap = 20;
    const genderStartX = (width - (genderOptions.length * genderBtnWidth + (genderOptions.length - 1) * genderGap)) / 2;

    genderOptions.forEach((option, index) => {
      const x = genderStartX + index * (genderBtnWidth + genderGap);
      const isSelected = this.gender === option.id;

      // 按钮背景
      ctx.fillStyle = isSelected ? (colors.accent || '#C43A3A') : (colors.panel || '#2D231E');
      this._drawRoundedRect(ctx, x, yPos, genderBtnWidth, genderBtnHeight, 8);
      ctx.fill();

      // 按钮边框
      ctx.strokeStyle = isSelected ? (colors.gold || '#CDB089') : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isSelected ? 2 : 1;
      this._drawRoundedRect(ctx, x, yPos, genderBtnWidth, genderBtnHeight, 8);
      ctx.stroke();

      // 按钮文字
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(option.name, x + genderBtnWidth / 2, yPos + 25);
    });

    yPos += genderBtnHeight + 20;

    // ===== 头像选择 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('头像', 20, yPos);
    yPos += 25;

    // 头像网格
    // 男性头像索引0-31，女性头像索引32-63
    const avatarStartIndex = this.gender === 'male' ? 0 : 32;
    const gridSize = 32;
    const cols = 8;
    const rows = 4;
    const gridStartX = (width - (cols * gridSize + (cols - 1) * 2)) / 2;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const index = avatarStartIndex + row * cols + col;
        const x = gridStartX + col * (gridSize + 2);
        const y = yPos + row * (gridSize + 2);

        // 头像背景
        if (this.characterTiles && this.characterTiles.loaded) {
          this.characterTiles.drawTile(ctx, index, x, y, gridSize, gridSize);
        } else {
          ctx.fillStyle = colors.bgLight || '#16213e';
          ctx.fillRect(x, y, gridSize, gridSize);
        }

        // 选中边框
        if (index === this.avatarIndex) {
          ctx.strokeStyle = colors.gold || '#CDB089';
          ctx.lineWidth = 2;
          ctx.strokeRect(x - 2, y - 2, gridSize + 4, gridSize + 4);
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.2)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, gridSize, gridSize);
        }
      }
    }

    yPos += rows * (gridSize + 2) + 20;

    // ===== 姓名输入 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('姓名', 20, yPos);
    yPos += 25;

    // 姓名输入框
    const nameInputWidth = width - 120;
    const nameInputHeight = 40;
    const nameInputX = 20;

    ctx.fillStyle = colors.panel || '#2D231E';
    this._drawRoundedRect(ctx, nameInputX, yPos, nameInputWidth, nameInputHeight, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    this._drawRoundedRect(ctx, nameInputX, yPos, nameInputWidth, nameInputHeight, 8);
    ctx.stroke();

    // 输入框文字
    ctx.fillStyle = this.name ? (colors.textPrimary || '#E1E1E1') : (colors.textSecondary || '#8C7F73');
    ctx.font = '16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.name || '请输入姓名', nameInputX + 10, yPos + 26);

    // 随机按钮
    const randomBtnX = nameInputX + nameInputWidth + 10;
    const randomBtnWidth = 80;
    const randomBtnHeight = 40;

    ctx.fillStyle = colors.accent || '#C43A3A';
    this._drawRoundedRect(ctx, randomBtnX, yPos, randomBtnWidth, randomBtnHeight, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎲 随机', randomBtnX + randomBtnWidth / 2, yPos + 26);

    yPos += nameInputHeight + 25;

    // ===== 天赋选择 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('天赋', 20, yPos);
    yPos += 25;

    const talentBtnWidth = (width - 60) / 3;
    const talentBtnHeight = 70;
    const talentGap = 10;

    TALENT_LIST.forEach((talent, index) => {
      const x = 20 + index * (talentBtnWidth + talentGap);
      const isSelected = this.selectedTalent === talent.id;

      // 按钮背景
      ctx.fillStyle = isSelected ? (colors.accent || '#C43A3A') : (colors.panel || '#2D231E');
      this._drawRoundedRect(ctx, x, yPos, talentBtnWidth, talentBtnHeight, 8);
      ctx.fill();

      // 选中边框
      ctx.strokeStyle = isSelected ? (colors.gold || '#CDB089') : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isSelected ? 2 : 1;
      this._drawRoundedRect(ctx, x, yPos, talentBtnWidth, talentBtnHeight, 8);
      ctx.stroke();

      // 天赋图标和名称
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${talent.icon} ${talent.name}`, x + talentBtnWidth / 2, yPos + 25);

      // 天赋描述
      ctx.fillStyle = colors.textSecondary || '#8C7F73';
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(talent.desc, x + talentBtnWidth / 2, yPos + 42);

      // 天赋加成
      const bonusText = this._getTalentBonusText(talent);
      ctx.fillStyle = colors.attack || '#E94560';
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(bonusText, x + talentBtnWidth / 2, yPos + 58);
    });

    yPos += talentBtnHeight + 25;

    // ===== 出身选择 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('出身', 20, yPos);
    yPos += 25;

    const originBtnWidth = (width - 60) / 3;
    const originBtnHeight = 70;
    const originGap = 10;

    ORIGIN_LIST.forEach((origin, index) => {
      const x = 20 + index * (originBtnWidth + originGap);
      const isSelected = this.selectedOrigin === origin.id;

      // 按钮背景
      ctx.fillStyle = isSelected ? (colors.accent || '#C43A3A') : (colors.panel || '#2D231E');
      this._drawRoundedRect(ctx, x, yPos, originBtnWidth, originBtnHeight, 8);
      ctx.fill();

      // 选中边框
      ctx.strokeStyle = isSelected ? (colors.gold || '#CDB089') : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isSelected ? 2 : 1;
      this._drawRoundedRect(ctx, x, yPos, originBtnWidth, originBtnHeight, 8);
      ctx.stroke();

      // 出身图标和名称
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${origin.icon} ${origin.name}`, x + originBtnWidth / 2, yPos + 25);

      // 出身描述
      ctx.fillStyle = colors.textSecondary || '#8C7F73';
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(origin.desc, x + originBtnWidth / 2, yPos + 42);

      // 出身加成
      const bonusText = this._getOriginBonusText(origin);
      ctx.fillStyle = colors.defense || '#3B9DFE';
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(bonusText, x + originBtnWidth / 2, yPos + 58);
    });

    yPos += originBtnHeight + 30;

    // ===== 开始江湖按钮 =====
    const startBtnWidth = width - 80;
    const startBtnHeight = 50;
    const startBtnX = 40;
    const startBtnY = yPos;

    const canStart = this.name.length >= 2 && this.selectedTalent && this.selectedOrigin;

    ctx.fillStyle = canStart ? (colors.success || '#5FB344') : 'rgba(95, 179, 68, 0.5)';
    this._drawRoundedRect(ctx, startBtnX, startBtnY, startBtnWidth, startBtnHeight, 12);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('开始江湖', startBtnX + startBtnWidth / 2, startBtnY + 32);

    // 保存按钮区域供点击检测
    // 加上顶部安全区域60px的偏移
    const topSafeArea = 60;
    const genderBtnY = 105 + topSafeArea;  // 性别按钮
    const avatarGridY = 190 + topSafeArea;  // 头像网格
    const nameInputY = 346 + topSafeArea;  // 姓名输入框
    const talentBtnY = 436 + topSafeArea;  // 天赋按钮
    const originBtnY = 556 + topSafeArea;  // 出身按钮

    this._buttonAreas = {
      gender: [],
      avatar: [],
      nameInput: { x: nameInputX, y: nameInputY, width: nameInputWidth, height: nameInputHeight },
      randomName: { x: randomBtnX, y: nameInputY, width: randomBtnWidth, height: randomBtnHeight },
      talents: [],
      origins: [],
      startButton: { x: startBtnX, y: startBtnY + topSafeArea, width: startBtnWidth, height: startBtnHeight }
    };

    // 保存性别按钮区域
    genderOptions.forEach((option, index) => {
      this._buttonAreas.gender.push({
        id: option.id,
        x: genderStartX + index * (genderBtnWidth + genderGap),
        y: genderBtnY,
        width: genderBtnWidth,
        height: genderBtnHeight
      });
    });

    // 保存头像按钮区域
    const avatarStartIndex = this.gender === 'male' ? 0 : 32;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const index = avatarStartIndex + row * cols + col;
        const x = gridStartX + col * (gridSize + 2);
        const y = avatarGridY + row * (gridSize + 2);
        this._buttonAreas.avatar.push({
          index: index,
          x: x,
          y: y,
          width: gridSize,
          height: gridSize
        });
      }
    }

    // 保存天赋按钮区域
    TALENT_LIST.forEach((talent, index) => {
      this._buttonAreas.talents.push({
        id: talent.id,
        x: 20 + index * (talentBtnWidth + talentGap),
        y: talentBtnY,
        width: talentBtnWidth,
        height: talentBtnHeight
      });
    });

    // 保存出身按钮区域
    ORIGIN_LIST.forEach((origin, index) => {
      this._buttonAreas.origins.push({
        id: origin.id,
        x: 20 + index * (originBtnWidth + originGap),
        y: originBtnY,
        width: originBtnWidth,
        height: originBtnHeight
      });
    });
  }

  // 处理点击
  handleClick(x, y) {
    if (!this._buttonAreas) return null;

    // 检查性别按钮
    for (const btn of this._buttonAreas.gender) {
      if (this._isInArea(x, y, btn)) {
        this.gender = btn.id;
        // 重置头像到该性别的第一个
        this.avatarIndex = btn.id === 'male' ? 0 : 32;
        return { type: 'createCharacter', action: 'selectGender', gender: btn.id };
      }
    }

    // 检查头像按钮
    for (const btn of this._buttonAreas.avatar) {
      if (this._isInArea(x, y, btn)) {
        this.avatarIndex = btn.index;
        return { type: 'createCharacter', action: 'selectAvatar', index: btn.index };
      }
    }

    // 检查随机姓名按钮
    if (this._isInArea(x, y, this._buttonAreas.randomName)) {
      this.name = generateRandomName(this.gender);
      return { type: 'createCharacter', action: 'randomName', name: this.name };
    }

    // 检查天赋按钮
    for (const btn of this._buttonAreas.talents) {
      if (this._isInArea(x, y, btn)) {
        this.selectedTalent = btn.id;
        return { type: 'createCharacter', action: 'selectTalent', talentId: btn.id };
      }
    }

    // 检查出身按钮
    for (const btn of this._buttonAreas.origins) {
      if (this._isInArea(x, y, btn)) {
        this.selectedOrigin = btn.id;
        return { type: 'createCharacter', action: 'selectOrigin', originId: btn.id };
      }
    }

    // 检查开始按钮
    if (this._isInArea(x, y, this._buttonAreas.startButton)) {
      if (this.name.length >= 2 && this.selectedTalent && this.selectedOrigin) {
        return {
          type: 'createCharacter',
          action: 'create',
          data: {
            name: this.name,
            gender: this.gender,
            avatarIndex: this.avatarIndex,
            talent: this.selectedTalent,
            origin: this.selectedOrigin
          }
        };
      }
    }

    return null;
  }

  // 设置姓名（用于输入框处理）
  setName(name) {
    this.name = name;
  }

  // 获取天赋加成文本
  _getTalentBonusText(talent) {
    const bonuses = [];
    if (talent.attackBonus > 0) bonuses.push(`攻击+${talent.attackBonus * 100}%`);
    if (talent.physiqueBonus > 0) bonuses.push(`根骨+${talent.physiqueBonus * 100}%`);
    if (talent.dropBonus > 0) bonuses.push(`掉落+${talent.dropBonus * 100}%`);
    if (talent.critBonus > 0) bonuses.push(`暴击+${talent.critBonus * 100}%`);
    if (talent.silverBonus > 0) bonuses.push(`银两+${talent.silverBonus * 100}%`);
    return bonuses.join(' ');
  }

  // 获取出身加成文本
  _getOriginBonusText(origin) {
    const bonuses = [];
    if (origin.attackBonus > 0) bonuses.push(`攻击+${origin.attackBonus * 100}%`);
    if (origin.physiqueBonus > 0) bonuses.push(`根骨+${origin.physiqueBonus * 100}%`);
    if (origin.dropBonus > 0) bonuses.push(`掉落+${origin.dropBonus * 100}%`);
    if (origin.critBonus > 0) bonuses.push(`暴击+${origin.critBonus * 100}%`);
    if (origin.silverBonus > 0) bonuses.push(`银两+${origin.silverBonus * 100}%`);
    return bonuses.join(' ');
  }

  // 检查坐标是否在区域内
  _isInArea(x, y, area) {
    return x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;
  }

  // 绘制圆角矩形
  _drawRoundedRect(ctx, x, y, width, height, radius) {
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
