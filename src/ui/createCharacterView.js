// 创建角色视图 - 使用UI引擎控件作为辅助

import { Viewport } from '../engine/viewport';
import { Button } from '../engine/button';
import { Tiles } from '../engine/tiles';
import { TALENT_LIST, TALENTS } from '../data/talents';
import { ORIGIN_LIST, ORIGINS } from '../data/origins';
import { generateRandomName } from '../data/names';
import { ATTR_COLORS } from '../utils';

export class CreateCharacterView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'createCharacterView';

    // 角色创建状态
    this.gender = 'male';           // male | female
    this.avatarIndex = 0;           // 头像索引（0-63）
    this.name = '';                 // 姓名
    this.selectedTalent = null;     // 选中的天赋ID
    this.selectedOrigin = null;     // 选中的出身ID

    // 头像图块（用于渲染头像）
    this.characterTiles = new Tiles({
      imageSrc: './src/assets/characters.jpg',
      tileWidth: 256,
      tileHeight: 256,
      columns: 8,
      rows: 8
    });

    // 顶部安全区域
    this.topSafeArea = 60;

    // 按钮点击区域（手动维护，与渲染位置一致）
    this._buttonAreas = {};
  }

  // 渲染内容
  renderContent(viewData) {
    const { width, height } = this;
    const colors = this.colors || {};
    const ctx = this.ctx;

    // 重新初始化按钮区域
    this._initButtonAreas();

    // ===== 标题 =====
    ctx.fillStyle = colors.text || '#E1E1E1';
    ctx.font = 'bold 24px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('创建侠客', width / 2, this.topSafeArea + 30);

    let yPos = this.topSafeArea + 60;

    // ===== 性别选择 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('性别', 20, yPos);
    yPos += 25;

    const genderOptions = [
      { id: 'male', name: '男性' },
      { id: 'female', name: '女性' }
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

    // 更新性别按钮区域
    this._buttonAreas.gender = genderOptions.map((option, index) => ({
      id: option.id,
      x: genderStartX + index * (genderBtnWidth + genderGap),
      y: yPos,
      width: genderBtnWidth,
      height: genderBtnHeight
    }));

    yPos += genderBtnHeight + 20;

    // ===== 头像选择 =====
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('头像', 20, yPos);
    yPos += 25;

    // 头像网格
    const avatarStartIndex = this.gender === 'male' ? 0 : 32;
    const gridSize = 32;
    const cols = 8;
    const rows = 4;
    const gridStartX = (width - (cols * gridSize + (cols - 1) * 2)) / 2;

    this._buttonAreas.avatar = [];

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

        // 保存头像按钮区域
        this._buttonAreas.avatar.push({
          index: index,
          x: x,
          y: y,
          width: gridSize,
          height: gridSize
        });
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
    ctx.fillStyle = this.name ? (colors.text || '#E1E1E1') : (colors.textSecondary || '#8C7F73');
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

    // 保存姓名按钮区域
    this._buttonAreas.nameInput = { x: nameInputX, y: yPos, width: nameInputWidth, height: nameInputHeight };
    this._buttonAreas.randomName = { x: randomBtnX, y: yPos, width: randomBtnWidth, height: randomBtnHeight };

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

    this._buttonAreas.talents = [];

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

      // 天赋加成（使用统一配色）
      const bonuses = this._getTalentBonusText(talent);
      ctx.textAlign = 'center';
      this._renderBonusText(ctx, bonuses, x + talentBtnWidth / 2, yPos + 58, '10px');

      // 保存天赋按钮区域
      this._buttonAreas.talents.push({
        id: talent.id,
        x: x,
        y: yPos,
        width: talentBtnWidth,
        height: talentBtnHeight
      });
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

    this._buttonAreas.origins = [];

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

      // 出身加成（使用统一配色）
      const bonuses = this._getOriginBonusText(origin);
      ctx.textAlign = 'center';
      this._renderBonusText(ctx, bonuses, x + originBtnWidth / 2, yPos + 58, '10px');

      // 保存出身按钮区域
      this._buttonAreas.origins.push({
        id: origin.id,
        x: x,
        y: yPos,
        width: originBtnWidth,
        height: originBtnHeight
      });
    });

    yPos += originBtnHeight + 30;

    // ===== 开始江湖按钮 =====
    const startBtnWidth = width - 80;
    const startBtnHeight = 50;
    const startBtnX = 40;
    const startBtnY = yPos;

    const canStart = this.name.length >= 2 && this.selectedTalent && this.selectedOrigin;

    ctx.fillStyle = canStart ? (colors.green || '#5FB344') : 'rgba(95, 179, 68, 0.5)';
    this._drawRoundedRect(ctx, startBtnX, startBtnY, startBtnWidth, startBtnHeight, 12);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('开始江湖', startBtnX + startBtnWidth / 2, startBtnY + 32);

    // 保存开始按钮区域
    this._buttonAreas.startButton = { x: startBtnX, y: startBtnY, width: startBtnWidth, height: startBtnHeight };
  }

  // 初始化按钮区域（备用）
  _initButtonAreas() {
    this._buttonAreas = {
      gender: [],
      avatar: [],
      nameInput: null,
      randomName: null,
      talents: [],
      origins: [],
      startButton: null
    };
  }

  // 处理点击
  handleClick(x, y) {
    if (!this._buttonAreas || !this._buttonAreas.gender) return null;
    const ctx = this.ctx;

    // 检查性别按钮
    for (const btn of this._buttonAreas.gender || []) {
      if (this._isInArea(x, y, btn)) {
        this.gender = btn.id;
        this.avatarIndex = btn.id === 'male' ? 0 : 32;
        return { type: 'createCharacter', action: 'selectGender', gender: btn.id };
      }
    }

    // 检查头像按钮
    for (const btn of this._buttonAreas.avatar || []) {
      if (this._isInArea(x, y, btn)) {
        this.avatarIndex = btn.index;
        return { type: 'createCharacter', action: 'selectAvatar', index: btn.index };
      }
    }

    // 检查随机姓名按钮
    if (this._buttonAreas.randomName && this._isInArea(x, y, this._buttonAreas.randomName)) {
      this.name = generateRandomName(this.gender);
      return { type: 'createCharacter', action: 'randomName', name: this.name };
    }

    // 检查天赋按钮
    for (const btn of this._buttonAreas.talents || []) {
      if (this._isInArea(x, y, btn)) {
        this.selectedTalent = btn.id;
        return { type: 'createCharacter', action: 'selectTalent', talentId: btn.id };
      }
    }

    // 检查出身按钮
    for (const btn of this._buttonAreas.origins || []) {
      if (this._isInArea(x, y, btn)) {
        this.selectedOrigin = btn.id;
        return { type: 'createCharacter', action: 'selectOrigin', originId: btn.id };
      }
    }

    // 检查开始按钮
    if (this._buttonAreas.startButton && this._isInArea(x, y, this._buttonAreas.startButton)) {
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

  // 获取天赋加成文本（返回带颜色的文本数组）
  _getTalentBonusText(talent) {
    const bonuses = [];
    if (talent.attackBonus > 0) bonuses.push({ text: `攻击+${talent.attackBonus * 100}%`, color: ATTR_COLORS.attack });
    if (talent.physiqueBonus > 0) bonuses.push({ text: `根骨+${talent.physiqueBonus * 100}%`, color: ATTR_COLORS.physique });
    if (talent.dropBonus > 0) bonuses.push({ text: `掉落+${talent.dropBonus * 100}%`, color: ATTR_COLORS.dropBonus });
    if (talent.critBonus > 0) bonuses.push({ text: `暴击+${talent.critBonus * 100}%`, color: ATTR_COLORS.crit });
    if (talent.silverBonus > 0) bonuses.push({ text: `银两+${talent.silverBonus * 100}%`, color: ATTR_COLORS.silverBonus });
    return bonuses;
  }

  // 获取出身加成文本（返回带颜色的文本数组）
  _getOriginBonusText(origin) {
    const bonuses = [];
    if (origin.attackBonus > 0) bonuses.push({ text: `攻击+${origin.attackBonus * 100}%`, color: ATTR_COLORS.attack });
    if (origin.physiqueBonus > 0) bonuses.push({ text: `根骨+${origin.physiqueBonus * 100}%`, color: ATTR_COLORS.physique });
    if (origin.dropBonus > 0) bonuses.push({ text: `掉落+${origin.dropBonus * 100}%`, color: ATTR_COLORS.dropBonus });
    if (origin.critBonus > 0) bonuses.push({ text: `暴击+${origin.critBonus * 100}%`, color: ATTR_COLORS.crit });
    if (origin.silverBonus > 0) bonuses.push({ text: `银两+${origin.silverBonus * 100}%`, color: ATTR_COLORS.silverBonus });
    return bonuses;
  }

  // 渲染带颜色的加成文本（居中对齐）
  _renderBonusText(ctx, bonuses, centerX, y, fontSize = '10px') {
    if (!bonuses || bonuses.length === 0) return;

    ctx.font = `${fontSize} PingFang SC, Microsoft YaHei, sans-serif`;
    ctx.textAlign = 'left';

    // 计算总宽度
    let totalWidth = 0;
    bonuses.forEach((bonus, index) => {
      totalWidth += ctx.measureText(bonus.text).width;
      if (index < bonuses.length - 1) {
        totalWidth += 4; // 空格宽度
      }
    });

    // 从中心向左偏移开始绘制
    let currentX = centerX - totalWidth / 2;

    bonuses.forEach((bonus, index) => {
      ctx.fillStyle = bonus.color;
      ctx.fillText(bonus.text, currentX, y);
      currentX += ctx.measureText(bonus.text).width;
      if (index < bonuses.length - 1) {
        currentX += 4; // 空格
      }
    });
  }

  // 检查坐标是否在区域内
  _isInArea(x, y, area) {
    if (!area) return false;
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
