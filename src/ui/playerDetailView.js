// 玩家详情弹层视图

import { Viewport } from '../engine/viewport';
import { Tiles } from '../engine/tiles';
import { TALENTS } from '../data/talents';
import { ORIGINS } from '../data/origins';
import { ATTR_COLORS, formatNumber } from '../utils';

export class PlayerDetailView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'playerDetailView';

    // 头像图块
    this.characterTiles = new Tiles({
      imageSrc: './src/assets/characters.jpg',
      tileWidth: 256,
      tileHeight: 256,
      columns: 8,
      rows: 8
    });

    // 回调函数
    this.onClose = null;
    this.onDeleteSave = null;
    this.onChangeAvatar = null;

    // 按钮点击区域
    this._buttonAreas = {};
  }

  // 初始化按钮区域
  _initButtonAreas(panelX, panelY, panelWidth, panelHeight) {
    this._buttonAreas = {};

    // 关闭按钮
    this._buttonAreas.close = {
      x: panelX + panelWidth - 60,
      y: panelY + 10,
      width: 40,
      height: 25
    };

    // 删除存档按钮
    this._buttonAreas.deleteSave = {
      x: panelX + 20,
      y: panelY + panelHeight - 35,
      width: panelWidth - 40,
      height: 30
    };
  }

  // 生成属性加成文本（带颜色）
  _getBonusTextWithColor(bonusData) {
    const bonuses = [];
    if (bonusData.attackBonus) bonuses.push({ text: `攻击+${(bonusData.attackBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.attack });
    if (bonusData.defenseBonus) bonuses.push({ text: `防御+${(bonusData.defenseBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.defense });
    if (bonusData.dodgeBonus) bonuses.push({ text: `闪避+${(bonusData.dodgeBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.dodge });
    if (bonusData.physiqueBonus) bonuses.push({ text: `根骨+${(bonusData.physiqueBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.physique });
    if (bonusData.dropBonus) bonuses.push({ text: `掉落+${(bonusData.dropBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.dropBonus });
    if (bonusData.critBonus) bonuses.push({ text: `暴击+${(bonusData.critBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.crit });
    if (bonusData.silverBonus) bonuses.push({ text: `银两+${(bonusData.silverBonus * 100).toFixed(0)}%`, color: ATTR_COLORS.silverBonus });
    return bonuses;
  }

  // 渲染带颜色的加成文本
  _renderBonusText(ctx, bonuses, x, y, fontSize = '10px') {
    if (!bonuses || bonuses.length === 0) return;

    ctx.font = `${fontSize} PingFang SC, Microsoft YaHei, sans-serif`;
    ctx.textAlign = 'left';

    // 计算总宽度
    let totalWidth = 0;
    bonuses.forEach(bonus => {
      totalWidth += ctx.measureText(bonus.text).width;
    });
    bonuses.forEach((bonus, index) => {
      if (index > 0) {
        totalWidth += 4; // 空格宽度
      }
    });

    // 从左向右绘制
    let currentX = x;
    bonuses.forEach((bonus, index) => {
      ctx.fillStyle = bonus.color;
      ctx.fillText(bonus.text, currentX, y);
      currentX += ctx.measureText(bonus.text).width;
      if (index < bonuses.length - 1) {
        currentX += 4; // 空格
      }
    });
  }

  // 处理点击
  handleClick(x, y) {
    // 关闭按钮
    if (this._buttonAreas.close && this._isInArea(x, y, this._buttonAreas.close)) {
      if (this.onClose) this.onClose();
      return true;
    }

    // 删除存档按钮
    if (this._buttonAreas.deleteSave && this._isInArea(x, y, this._buttonAreas.deleteSave)) {
      if (this.onDeleteSave) this.onDeleteSave();
      return true;
    }

    return false;
  }

  // 检查坐标是否在区域内
  _isInArea(x, y, area) {
    if (!area) return false;
    return x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;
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

  // 渲染内容
  renderContent(viewData) {
    const { player, combatPower } = viewData;
    const { ctx, width, height } = this;
    const colors = this.colors || {};
    const panelWidth = width - 40;
    const panelHeight = 440;
    const panelX = 20;
    const panelY = 90;

    // 初始化按钮区域
    this._initButtonAreas(panelX, panelY, panelWidth, panelHeight);

    // 获取天赋和出身信息
    const talent = player?.talent ? TALENTS[player.talent] : null;
    const origin = player?.origin ? ORIGINS[player.origin] : null;
    const genderText = player?.gender === 'female' ? '女性' : '男性';

    // 遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, width, height);

    // 面板背景
    ctx.fillStyle = colors.panel || '#2D231E';
    this._drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 关闭按钮
    ctx.fillStyle = colors.accent || '#C43A3A';
    this._drawRoundedRect(ctx, panelX + panelWidth - 60, panelY + 10, 40, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('关闭', panelX + panelWidth - 40, panelY + 27);

    // 左侧区域：头像
    const leftPanelX = panelX + 20;
    const leftPanelWidth = 110;
    const avatarSize = 70;
    const avatarX = leftPanelX + leftPanelWidth / 2;
    const avatarY = panelY + 75;

    // 绘制头像（大尺寸）
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (this.characterTiles && this.characterTiles.loaded) {
      const avatarIndex = player?.avatarIndex || 0;
      this.characterTiles.drawTile(ctx, avatarIndex, avatarX - avatarSize / 2, avatarY - avatarSize / 2, avatarSize, avatarSize);
    } else {
      ctx.fillStyle = colors.accent || '#C43A3A';
      ctx.fillRect(avatarX - avatarSize / 2, avatarY - avatarSize / 2, avatarSize, avatarSize);
    }
    ctx.restore();

    // 头像边框
    ctx.strokeStyle = colors.accent || '#C43A3A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarSize / 2, 0, Math.PI * 2);
    ctx.stroke();

    // 头像下方提示
    ctx.fillStyle = colors.textSecondary || '#8C7F73';
    ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('点击头像更换', avatarX, avatarY + avatarSize / 2 + 18);

    // 标题（玩家名字）
    ctx.fillStyle = colors.text || '#E1E1E1';
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`${player?.name || '侠'}`, avatarX, avatarY + avatarSize + 10);

    // 右侧区域：属性信息
    const rightPanelX = leftPanelX + leftPanelWidth + 15;
    const rightPanelWidth = panelWidth - leftPanelWidth - 50;
    const lineHeight = 22;
    let currentY = panelY + 55;

    // 总战力（白色）
    ctx.fillStyle = ATTR_COLORS.combatPower;
    ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`总战力  ${formatNumber(combatPower?.total || 0)}`, rightPanelX, currentY);

    // 分隔线
    ctx.strokeStyle = colors.border || 'rgba(205, 176, 137, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rightPanelX, currentY + 10);
    ctx.lineTo(rightPanelX + rightPanelWidth, currentY + 10);
    ctx.stroke();

    currentY += lineHeight + 15;

    // 攻击
    ctx.fillStyle = ATTR_COLORS.attack;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`攻击  ${formatNumber(combatPower?.attack || 0)}`, rightPanelX, currentY);
    currentY += lineHeight;

    // 防御
    ctx.fillStyle = ATTR_COLORS.defense;
    ctx.fillText(`防御  ${formatNumber(combatPower?.defense || 0)}`, rightPanelX, currentY);
    currentY += lineHeight;

    // 闪避
    ctx.fillStyle = ATTR_COLORS.dodge;
    ctx.fillText(`闪避  ${formatNumber(combatPower?.dodge || 0)}`, rightPanelX, currentY);
    currentY += lineHeight;

    // 根骨
    ctx.fillStyle = ATTR_COLORS.physique;
    ctx.fillText(`根骨  ${formatNumber(combatPower?.physique || 0)}`, rightPanelX, currentY);
    currentY += lineHeight;

    // 攻速
    ctx.fillStyle = ATTR_COLORS.attackSpeed;
    ctx.fillText(`攻速  ${(combatPower?.attackSpeed || 1).toFixed(1)}x`, rightPanelX, currentY);
    currentY += lineHeight;

    // 暴击
    ctx.fillStyle = ATTR_COLORS.crit;
    ctx.fillText(`暴击  ${(combatPower?.critRate || 5).toFixed(0)}%`, rightPanelX, currentY);
    currentY += lineHeight;

    // 爆伤
    ctx.fillStyle = ATTR_COLORS.critDamage;
    ctx.fillText(`爆伤  ${((combatPower?.critDamage || 1.5) * 100).toFixed(0)}%`, rightPanelX, currentY);
    currentY += lineHeight;

    // 掉落
    ctx.fillStyle = ATTR_COLORS.dropBonus;
    ctx.fillText(`掉落  +${((combatPower?.dropBonus || 0) * 100).toFixed(0)}%`, rightPanelX, currentY);
    currentY += lineHeight;

    // 银两
    ctx.fillStyle = ATTR_COLORS.silverBonus;
    ctx.fillText(`银两  +${((combatPower?.silverBonus || 0) * 100).toFixed(0)}%`, rightPanelX, currentY);
    currentY += lineHeight + 8;

    // 背景条用于天赋/出身区域
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    this._drawRoundedRect(ctx, rightPanelX - 10, currentY - 5, rightPanelWidth + 10, 100, 6);
    ctx.fill();

    // 天赋信息（垂直排列）
    const talentY = currentY + 10;
    if (talent) {
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`天赋  ${talent.icon} ${talent.name}`, rightPanelX, talentY);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(talent.desc, rightPanelX, talentY + 14);
      // 加成（使用统一配色）
      const bonuses = this._getBonusTextWithColor(talent);
      if (bonuses.length > 0) {
        this._renderBonusText(ctx, bonuses, rightPanelX, talentY + 28, '10px');
      }
    }

    // 出身信息（天赋下方）
    const originY = talentY + 50;
    if (origin) {
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`出身  ${origin.icon} ${origin.name}`, rightPanelX, originY);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(origin.desc, rightPanelX, originY + 14);
      // 加成（使用统一配色）
      const bonuses = this._getBonusTextWithColor(origin);
      if (bonuses.length > 0) {
        this._renderBonusText(ctx, bonuses, rightPanelX, originY + 28, '10px');
      }
    }

    // 性别（头像右下角，用符号显示）
    const genderEmoji = player?.gender === 'female' ? '♀️' : '♂️';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(genderEmoji, avatarX + avatarSize / 2 - 5, avatarY + avatarSize / 2 + 5);

    // 删除存档按钮
    const deleteBtnY = panelY + panelHeight - 35;
    ctx.fillStyle = colors.attack || '#e94560';
    this._drawRoundedRect(ctx, panelX + 20, deleteBtnY, panelWidth - 40, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    // 测量文字宽度进行居中
    const deleteTextWidth = ctx.measureText('删除存档').width;
    ctx.fillText('删除存档', panelX + panelWidth / 2, deleteBtnY + 20);

    ctx.textAlign = 'left';
  }
}
