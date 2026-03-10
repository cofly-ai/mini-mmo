// 装备与武学卡片组件

import { BaseComponent } from '../engine/base';
import { QUALITY_COLORS, EQUIP_SLOTS, getMartialArtMainAttr } from '../utils';

export class EquipMartialCard extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 布局常量
    this.slotSize = 36;
    this.slotGap = 10;
    this.rowGap = 7;
    this.cardPadding = 12;
    this.cardHeight = this.cardPadding * 2 + this.slotSize * 3 + this.rowGap * 4;
  }

  // 渲染装备与武学卡片
  render(viewData) {
    const { equipment, martialArts, martialArtsList } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;
    const cardPanelY = contentStartY + battlePanelHeight + 15;

    // 卡片背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, padding, cardPanelY, width - padding * 2, this.cardHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('装备与武学', padding + 15, cardPanelY + 15);

    // ===== 左侧：装备槽位 =====
    const equipStartX = padding + 55;
    const cardStartY = cardPanelY + 48;
    const cardWidth = 4 * this.slotSize + 3 * this.slotGap;

    // 第一行：武器
    const weaponSlots = ['weapon', 'fist', 'hidden'];
    const row1Y = cardStartY;
    weaponSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (this.slotSize + this.slotGap);
      this.drawEquipSlot(ctx, x, row1Y, this.slotSize, equipment[slotKey], slotKey);
    });

    // 第二行：防具
    const armorSlots = ['head', 'chest', 'legs'];
    const row2Y = cardStartY + this.slotSize + this.rowGap;
    armorSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (this.slotSize + this.slotGap);
      this.drawEquipSlot(ctx, x, row2Y, this.slotSize, equipment[slotKey], slotKey);
    });

    // 第三行：脚部 + 饰品
    const thirdRowSlots = ['feet', 'necklace', 'ring'];
    const row3Y = cardStartY + (this.slotSize + this.rowGap) * 2;
    thirdRowSlots.forEach((slotKey, index) => {
      const x = equipStartX + index * (this.slotSize + this.slotGap);
      this.drawEquipSlot(ctx, x, row3Y, this.slotSize, equipment[slotKey], slotKey);
    });

    // ===== 右侧：武学雷达图 =====
    // 雷达图位置：卡片中心向右偏移
    const radarCenterX = padding + (width - padding * 2) * 0.7;
    const radarCenterY = cardStartY + this.slotSize + this.rowGap;
    const radarRadius = 50;

    // 计算各分类的综合评价值
    // 10点方向开始，顺时针：兵器、拳脚、轻功、内功、暗器
    // 对应索引：0(10点)=weapon, 1(2点)=fist, 2(4点)=lightness, 3(6点)=internal, 4(8点)=hidden
    const martialCategories = ['weapon', 'fist', 'lightness', 'internal', 'hidden'];
    const categoryNames = ['兵器', '拳脚', '轻功', '内功', '暗器'];
    const categoryValues = martialCategories.map(category => {
      return this.calcCategoryValue(category, martialArts, martialArtsList);
    });
    // 绘制雷达图
    this.drawRadarChart(ctx, radarCenterX, radarCenterY, radarRadius, categoryNames, categoryValues);

    // 恢复默认
    ctx.textBaseline = 'alphabetic';
  }

  // 计算某分类的综合评价值
  // = 已装备武学的主属性 + 未装备武学的根骨之和
  // 主属性：兵器/拳脚/暗器=攻击，内功=防御，轻功=回避
  calcCategoryValue(category, equippedMartialArts, allMartialArts) {
    const mainAttr = getMartialArtMainAttr(category);
    let equippedMainAttr = 0;
    let unEquippedPhysique = 0;

    // 已装备武学的主属性（从 attrs 获取）
    const equipped = equippedMartialArts ? equippedMartialArts[category] : null;
    if (equipped && equipped.attrs) {
      equippedMainAttr = equipped.attrs[mainAttr] || 0;
    }

    // 所有未装备武学的根骨之和（从 attrs 获取）
    if (allMartialArts && Array.isArray(allMartialArts)) {
      allMartialArts.forEach(ma => {
        if (ma.category === category) {
          // 如果不是当前装备的武学，则累加根骨
          if (!equipped || equipped.id !== ma.id) {
            unEquippedPhysique += (ma.attrs && ma.attrs.physique) || 0;
          }
        }
      });
    }

    return equippedMainAttr + unEquippedPhysique;
  }

  // 绘制五维雷达图
  drawRadarChart(ctx, centerX, centerY, radius, labels, values) {
    const colors = this.colors || {};
    const numPoints = 5;
    const angleStep = (Math.PI * 2) / numPoints;

    // 找到最大值用于归一化（以最高的一项为满值100%）
    const maxValue = Math.max(...values, 1);

    // 绘制背景网格
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // 绘制同心五边形
    for (let level = 1; level <= 4; level++) {
      const levelRadius = (radius / 4) * level;
      ctx.beginPath();
      for (let i = 0; i <= numPoints; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * levelRadius;
        const y = centerY + Math.sin(angle) * levelRadius;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.stroke();
    }

    // 绘制从中心到各顶点的线
    for (let i = 0; i < numPoints; i++) {
      const angle = i * angleStep - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
      ctx.stroke();
    }

    // 计算数据点的位置
    const points = values.map((value, i) => {
      const normalizedValue = value / maxValue;
      const angle = i * angleStep - Math.PI / 2;
      return {
        x: centerX + Math.cos(angle) * radius * normalizedValue,
        y: centerY + Math.sin(angle) * radius * normalizedValue,
        value: value
      };
    });

    // 绘制数据区域
    ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
    ctx.beginPath();
    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.closePath();
    ctx.fill();

    // 绘制数据点的连线
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制顶点标签
    ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    labels.forEach((label, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const labelRadius = radius + 15;
      const labelX = centerX + Math.cos(angle) * labelRadius;
      const labelY = centerY + Math.sin(angle) * labelRadius;

      // 绘制标签
      ctx.fillStyle = colors.textSecondary || '#8892b0';
      ctx.fillText(label, labelX, labelY);
    });
  }

  // 绘制装备槽位
  drawEquipSlot(ctx, x, y, size, equip, slotKey) {
    const slotConfig = EQUIP_SLOTS[slotKey];
    const colors = this.colors || {};

    // 槽位背景
    ctx.fillStyle = equip ? (QUALITY_COLORS[equip.quality] || colors.bgLight || '#16213e') : (colors.bgDark || '#1a1a2e');
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = equip ? (QUALITY_COLORS[equip.quality] || colors.border || 'rgba(233,69,96,0.3)') : (colors.border || 'rgba(233,69,96,0.3)');
    ctx.lineWidth = equip ? 2 : 1;
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.stroke();

    // 装备图标
    if (equip) {
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = slotConfig ? slotConfig.icon : '?';
      ctx.fillText(icon, x, y);
    } else {
      ctx.fillStyle = colors.textSecondary || '#8892b0';
      ctx.font = '8px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slotConfig ? slotConfig.name : '?', x, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  // 绘制武学槽位
  drawMartialSlot(ctx, x, y, size, martialArt, category) {
    const colors = this.colors || {};

    // 槽位背景
    ctx.fillStyle = martialArt ? (QUALITY_COLORS[martialArt.quality] || colors.bgLight || '#16213e') : (colors.bgDark || '#1a1a2e');
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = martialArt ? (QUALITY_COLORS[martialArt.quality] || colors.border || 'rgba(233,69,96,0.3)') : (colors.border || 'rgba(233,69,96,0.3)');
    ctx.lineWidth = martialArt ? 2 : 1;
    this.drawRoundedRect(ctx, x - size / 2, y - size / 2, size, size, 4);
    ctx.stroke();

    // 武学图标
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (martialArt) {
      ctx.fillStyle = colors.text || '#ffffff';
      ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
      const firstChar = martialArt.name ? martialArt.name.charAt(0) : category.icon;
      ctx.fillText(firstChar, x, y);
    } else {
      ctx.fillStyle = colors.textSecondary || '#8892b0';
      ctx.font = '16px Arial';
      ctx.fillText(category.icon, x, y);
    }
    ctx.textBaseline = 'alphabetic';
  }

  // 获取高度
  getHeight() {
    return this.cardHeight;
  }
}
