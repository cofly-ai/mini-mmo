// 详细属性卡片组件

import { BaseComponent } from './base';

export class DetailedAttrCard extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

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
    this.drawRoundedRect(padding, detailPanelY, width - padding * 2, this.cardHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('详细属性', padding + 15, detailPanelY + 18);

    // 计算总根骨（从所有已学会的武学）
    let totalPhysique = 0;
    if (martialArtsList && Array.isArray(martialArtsList)) {
      martialArtsList.forEach(ma => {
        if (ma && ma.attrs && ma.attrs.physique) {
          totalPhysique += ma.attrs.physique;
        }
      });
    }

    // 计算伤害系数
    const coef = Math.round((1 + totalPhysique / 1000) * 10) / 10;

    // 属性显示
    const totalAttack = combatPower.attack || 0;
    const totalDefense = combatPower.defense || 0;
    const totalDodge = combatPower.dodge || 0;

    const detailStartX = padding + 35;
    const detailStartY = detailPanelY + 35;
    const detailPadding = 70;

    ctx.textBaseline = 'middle';
    ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    // 第一行：攻击、防御、回避、根骨
    ctx.fillStyle = colors.attack;
    ctx.fillText(`攻击 ${totalAttack}`, detailStartX, detailStartY);

    ctx.fillStyle = colors.defense;
    ctx.fillText(`防御 ${totalDefense}`, detailStartX + detailPadding, detailStartY);

    ctx.fillStyle = colors.dodge;
    ctx.fillText(`回避 ${totalDodge}`, detailStartX + detailPadding * 2, detailStartY);

    ctx.fillStyle = colors.physique;
    ctx.fillText(`根骨 ${totalPhysique}`, detailStartX + detailPadding * 3, detailStartY);

    // 第二行：暴击、爆伤、系数
    ctx.fillStyle = colors.crit;
    ctx.fillText(`暴击 ${combatPower.critRate || 5}%`, detailStartX, detailStartY + 20);

    ctx.fillStyle = colors.critDamage;
    ctx.fillText(`爆伤 ${Math.round((combatPower.critDamage || 1.5) * 100)}%`, detailStartX + detailPadding, detailStartY + 20);

    ctx.fillStyle = colors.coefficient;
    ctx.fillText(`系数 ${coef.toFixed(1)}x`, detailStartX + detailPadding * 2, detailStartY + 20);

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
