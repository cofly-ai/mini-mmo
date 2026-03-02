// 详细属性卡片组件

import { BaseComponent } from '../engine/base';
import { ATTR_COLORS } from '../utils';

export class DetailedAttrCard extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 布局常量
    this.cardHeight = 70;
  }

  // 渲染详细属性卡片
  render(viewData) {
    const { martialArtsList, combatPower } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;

    const slotSize = 36;
    const slotGap = 10;
    const rowGap = 7;
    const cardPadding = 12;
    const equipCardHeight = cardPadding * 2 + slotSize * 3 + rowGap * 4;

    // 详细属性卡片位置
    const detailPanelY = contentStartY + battlePanelHeight + 15 + equipCardHeight + 15;

    // 详细属性面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, padding, detailPanelY, width - padding * 2, this.cardHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('详细属性', padding + 15, detailPanelY + 18);

    // 使用 combatPower 中已包含加成的值
    const totalAttack = combatPower.attack || 0;
    const totalDefense = combatPower.defense || 0;
    const totalDodge = combatPower.dodge || 0;
    const totalPhysique = combatPower.physique || 0; // 已包含加成
    const attackSpeed = combatPower.attackSpeed || 1;
    const critRate = combatPower.critRate || 5;

    const detailStartX = padding + 35;
    const detailStartY = detailPanelY + 35;
    const detailPadding = 80;

    ctx.textBaseline = 'middle';
    ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    // 第一行：攻击、防御、回避、根骨
    ctx.fillStyle = ATTR_COLORS.attack;
    ctx.fillText(`攻击 ${totalAttack}`, detailStartX, detailStartY);

    ctx.fillStyle = ATTR_COLORS.defense;
    ctx.fillText(`防御 ${totalDefense}`, detailStartX + detailPadding, detailStartY);

    ctx.fillStyle = ATTR_COLORS.dodge;
    ctx.fillText(`回避 ${totalDodge}`, detailStartX + detailPadding * 2, detailStartY);

    ctx.fillStyle = ATTR_COLORS.physique;
    ctx.fillText(`根骨 ${totalPhysique}`, detailStartX + detailPadding * 3, detailStartY);

    // 第二行：暴击、爆伤、攻速
    ctx.fillStyle = ATTR_COLORS.crit;
    ctx.fillText(`暴击 ${critRate.toFixed(0)}%`, detailStartX, detailStartY + 20);

    ctx.fillStyle = ATTR_COLORS.critDamage;
    ctx.fillText(`爆伤 ${Math.round((combatPower.critDamage || 1.5) * 100)}%`, detailStartX + detailPadding, detailStartY + 20);

    ctx.fillStyle = ATTR_COLORS.attackSpeed;
    ctx.fillText(`攻速 ${attackSpeed.toFixed(1)}x`, detailStartX + detailPadding * 2, detailStartY + 20);

    // 恢复默认
    ctx.textBaseline = 'alphabetic';

    // 保存区域
    this.cardArea = {
      x: padding,
      y: detailPanelY,
      width: width - padding * 2,
      height: this.cardHeight
    };
  }

  // 获取高度
  getHeight() {
    return this.cardHeight;
  }
}
