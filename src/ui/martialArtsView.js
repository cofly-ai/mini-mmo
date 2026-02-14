// 武学界面组件

import { BaseComponent } from './base';
import { formatNumber, QUALITY_COLORS, QUALITY_NAMES, getMartialArtMainAttr, calcUpgradeCost } from '../utils';

export class MartialArtsView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 武学界面状态
    this.selectedCategory = 'weapon';
    this.selectedMartialArt = null;
    this.lastViewData = null;

    // 分类配置
    this.categories = [
      { key: 'weapon', name: '兵器' },
      { key: 'fist', name: '拳脚' },
      { key: 'hidden', name: '暗器' },
      { key: 'internal', name: '内功' },
      { key: 'lightness', name: '轻功' }
    ];
  }

  // 设置选中的分类
  setCategory(category) {
    this.selectedCategory = category;
    this.selectedMartialArt = null;
  }

  // 渲染武学界面
  render(viewData) {
    // 保存viewData供点击处理使用
    this.lastViewData = viewData;

    const { player, martialArts, martialArtsList, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 渲染统一顶部Banner
    this.renderBanner(player, combatPower, coefficient, silverChange);

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 分类标签
    const tabY = contentStartY + 10;
    this.renderTabs(this.categories, this.selectedCategory, tabY);

    // 筛选当前分类的武学
    const filteredMartialArts = martialArtsList.filter(ma => ma.category === this.selectedCategory);

    // 获取当前分类已装备的武学
    const equippedMa = martialArts[this.selectedCategory];

    // 如果没有选中的武学，优先选中已装备的武学，否则选第一个
    if (!this.selectedMartialArt && filteredMartialArts.length > 0) {
      if (equippedMa) {
        // 选中已装备的武学
        this.selectedMartialArt = equippedMa;
      } else {
        this.selectedMartialArt = filteredMartialArts[0];
      }
    }

    // 检查选中的武学是否还在列表中，如果不在了则重新选择
    // 同时用列表中的最新数据更新选中的武学（确保显示升级后的属性）
    if (this.selectedMartialArt) {
      const latestMa = filteredMartialArts.find(ma => ma.id === this.selectedMartialArt.id);
      if (latestMa) {
        // 用最新数据更新选中的武学
        this.selectedMartialArt = latestMa;
      } else {
        // 不存在则重新选择
        if (equippedMa) {
          this.selectedMartialArt = equippedMa;
        } else {
          this.selectedMartialArt = filteredMartialArts.length > 0 ? filteredMartialArts[0] : null;
        }
      }
    }

    // 左侧列表区域
    const listPanelX = padding;
    const listPanelY = tabY + 40;
    const listPanelWidth = 140;
    const listPanelHeight = this.height - 300;

    // 列表背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(listPanelX, listPanelY, listPanelWidth, listPanelHeight, 8);
    ctx.fill();

    // 绘制武学列表 - 已装备的排在最前面
    const listItemHeight = 35;
    const listStartY = listPanelY + 15;
    const maxItems = Math.floor(listPanelHeight / listItemHeight);

    // 排序：已装备的在前
    const sortedMartialArts = [...filteredMartialArts].sort((a, b) => {
      const aEquipped = martialArts[a.category] && martialArts[a.category].id === a.id;
      const bEquipped = martialArts[b.category] && martialArts[b.category].id === b.id;
      if (aEquipped && !bEquipped) return -1;
      if (!aEquipped && bEquipped) return 1;
      return 0;
    });

    sortedMartialArts.slice(0, maxItems).forEach((ma, index) => {
      const y = listStartY + index * listItemHeight;
      const isSelected = this.selectedMartialArt && this.selectedMartialArt.id === ma.id;
      const isEquipped = martialArts[ma.category] && martialArts[ma.category].id === ma.id;

      // 选中背景
      if (isSelected) {
        ctx.fillStyle = colors.bgLight;
        this.drawRoundedRect(listPanelX + 5, y, listPanelWidth - 10, listItemHeight - 3, 5);
        ctx.fill();
      }

      // 武学名称（按品质着色）
      ctx.fillStyle = QUALITY_COLORS[ma.quality] || colors.text;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      const prefix = isSelected ? '●' : '○';
      const equippedTag = isEquipped ? '[启用] ' : '';
      ctx.fillText(`${prefix} ${equippedTag}${ma.name.substring(0, 4)}`, listPanelX + 10, y + 22);
    });

    // 右侧详情区域
    const detailPanelX = listPanelX + listPanelWidth + 10;
    const detailPanelWidth = width - detailPanelX - padding;
    const detailPanelY = listPanelY;
    const detailPanelHeight = listPanelHeight;

    // 详情背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(detailPanelX, detailPanelY, detailPanelWidth, detailPanelHeight, 8);
    ctx.fill();

    if (this.selectedMartialArt) {
      const ma = this.selectedMartialArt;

      // 武学名称
      ctx.fillStyle = QUALITY_COLORS[ma.quality];
      ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(ma.name, detailPanelX + 15, detailPanelY + 30);

      // 品质（使用品质颜色）
      ctx.fillStyle = QUALITY_COLORS[ma.quality] || colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`品质: ${QUALITY_NAMES[ma.quality] || ma.quality}`, detailPanelX + 15, detailPanelY + 55);

      // 等级
      const level = ma.level || 1;
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`等级: ${level}`, detailPanelX + 100, detailPanelY + 55);

      // 描述
      if (ma.description) {
        ctx.fillStyle = colors.textSecondary;
        ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText(ma.description, detailPanelX + 15, detailPanelY + 75);
      }

      // 属性
      const attrY = detailPanelY + (ma.description ? 110 : 90);
      const mainAttr = getMartialArtMainAttr(ma.category);
      const mainAttrName = mainAttr === 'attack' ? '攻击力' : mainAttr === 'defense' ? '防御力' : '回避';

      // 主属性 - 根据类型显示不同颜色
      let mainAttrColor;
      if (mainAttr === 'attack') {
        mainAttrColor = '#e94560'; // 红色 - 攻击
      } else if (mainAttr === 'defense') {
        mainAttrColor = '#3b9dfe'; // 蓝色 - 防御
      } else {
        mainAttrColor = '#5fb344'; // 绿色 - 回避
      }
      ctx.fillStyle = mainAttrColor;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`${mainAttrName}: +${ma.attrs[mainAttr] || 0}`, detailPanelX + 15, attrY);

      // 根骨 - 金色
      ctx.fillStyle = colors.gold;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`根骨: +${ma.attrs.physique || 0}`, detailPanelX + 15, attrY + 30);

      // 升级消耗
      const upgradeCost = calcUpgradeCost(level, ma.quality);
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`升级消耗: ${formatNumber(upgradeCost)}银两`, detailPanelX + 15, attrY + 70);

      // 装备状态
      const equippedMa = martialArts[ma.category];
      const isEquipped = equippedMa && equippedMa.id === ma.id;

      ctx.fillStyle = colors.textSecondary;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(isEquipped ? '已装备' : '未装备', detailPanelX + 15, attrY + 100);

      // 升级按钮
      const btnY = attrY + 120;
      const btnWidth = 70;

      // 升级按钮
      ctx.fillStyle = colors.gold;
      this.drawRoundedRect(detailPanelX + 15, btnY, btnWidth, 35, 8);
      ctx.fill();
      ctx.fillStyle = colors.text;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('升级', detailPanelX + 15 + btnWidth / 2, btnY + 17.5);

      // 装备/卸下按钮
      const btn2Y = btnY + 45;
      const btn2X = detailPanelX + 15;

      if (!isEquipped) {
        // 装备按钮
        ctx.fillStyle = colors.accent;
        this.drawRoundedRect(btn2X, btn2Y, btnWidth, 35, 8);
        ctx.fill();
        ctx.fillStyle = colors.text;
        ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('装备', btn2X + btnWidth / 2, btn2Y + 17.5);
      } else {
        // 卸下按钮
        ctx.fillStyle = colors.bgLight;
        this.drawRoundedRect(btn2X, btn2Y, btnWidth, 35, 8);
        ctx.fill();
        ctx.strokeStyle = colors.border;
        ctx.lineWidth = 1;
        this.drawRoundedRect(btn2X, btn2Y, btnWidth, 35, 8);
        ctx.stroke();
        ctx.fillStyle = colors.text;
        ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('卸下', btn2X + btnWidth / 2, btn2Y + 17.5);
      }
      ctx.textBaseline = 'alphabetic';
    } else {
      // 没有选中武学
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('选择一个武学查看详情', detailPanelX + detailPanelWidth / 2, detailPanelY + 50);
    }

    // 底部按钮
    this.renderBottomButtons('martialArts');
  }

  // 处理点击
  handleClick(x, y) {
    const topSafeArea = 60;
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 分类标签点击
    const tabY = contentStartY + 10;
    const tabWidth = 55;
    const tabGap = 8;
    const totalTabWidth = tabWidth * 5 + tabGap * 4;
    const tabStartX = (this.width - totalTabWidth) / 2;

    const clickedTab = this.detectTabClick(x, y, this.categories, tabY, tabStartX, tabWidth, tabGap);
    if (clickedTab) {
      this.selectedCategory = clickedTab;
      // 默认选中该分类中已装备的武学
      if (this.lastViewData) {
        const equippedMa = this.lastViewData.martialArts[clickedTab];
        if (equippedMa) {
          this.selectedMartialArt = equippedMa;
        } else {
          this.selectedMartialArt = null;
        }
      } else {
        this.selectedMartialArt = null;
      }
      return;
    }

    // 列表点击
    const listPanelX = this.padding;
    const listPanelY = tabY + 40;
    const listPanelWidth = 140;
    const listPanelHeight = this.height - 300;

    if (x >= listPanelX && x <= listPanelX + listPanelWidth && y >= listPanelY && y <= listPanelY + listPanelHeight) {
      if (this.lastViewData) {
        const filteredMartialArts = this.lastViewData.martialArtsList.filter(ma => ma.category === this.selectedCategory);
        const martialArts = this.lastViewData.martialArts;
        const listItemHeight = 35;
        const listStartY = listPanelY + 15;
        const clickIndex = Math.floor((y - listStartY) / listItemHeight);

        // 排序：已装备的在前
        const sortedMartialArts = [...filteredMartialArts].sort((a, b) => {
          const aEquipped = martialArts[a.category] && martialArts[a.category].id === a.id;
          const bEquipped = martialArts[b.category] && martialArts[b.category].id === b.id;
          if (aEquipped && !bEquipped) return -1;
          if (!aEquipped && bEquipped) return 1;
          return 0;
        });

        if (clickIndex >= 0 && clickIndex < sortedMartialArts.length) {
          this.selectedMartialArt = sortedMartialArts[clickIndex];
        }
      }
    }

    // 详情面板中的升级按钮点击
    const detailPanelX = listPanelX + listPanelWidth + 10;
    const detailPanelWidth = this.width - detailPanelX - this.padding;
    const detailPanelY = listPanelY;
    const hasDescription = this.selectedMartialArt && this.selectedMartialArt.description;
    const attrY = detailPanelY + (hasDescription ? 110 : 90);
    const upgradeBtnY = attrY + 120;
    const btnWidth = 70;

    if (this.selectedMartialArt && x >= detailPanelX + 15 && x <= detailPanelX + 15 + btnWidth && y >= upgradeBtnY && y <= upgradeBtnY + 35) {
      return { type: 'upgradeMartialArt', martialArtId: this.selectedMartialArt.id };
    }

    // 详情面板中的装备/卸下按钮点击
    const btn2Y = upgradeBtnY + 45;

    if (this.selectedMartialArt && x >= detailPanelX + 15 && x <= detailPanelX + 15 + btnWidth && y >= btn2Y && y <= btn2Y + 35) {
      const equippedMa = this.lastViewData ? this.lastViewData.martialArts[this.selectedMartialArt.category] : null;
      const isEquipped = equippedMa && equippedMa.id === this.selectedMartialArt.id;

      if (isEquipped) {
        return { type: 'unequipMartialArt', category: this.selectedMartialArt.category };
      } else {
        return { type: 'equipMartialArt', martialArt: this.selectedMartialArt };
      }
    }

    // 底部按钮
    const btnYBottom = this.height - 60;
    const btnWidthBottom = 60;
    const gapBottom = 10;
    const totalWidthBottom = btnWidthBottom * 5 + gapBottom * 4;
    const startXBottom = (this.width - totalWidthBottom) / 2;

    if (x >= startXBottom && x <= startXBottom + btnWidthBottom && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'martialArts' };
    }
    if (x >= startXBottom + btnWidthBottom + gapBottom && x <= startXBottom + btnWidthBottom * 2 + gapBottom && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'market' };
    }
    if (x >= startXBottom + (btnWidthBottom + gapBottom) * 2 && x <= startXBottom + btnWidthBottom * 3 + gapBottom * 2 && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'main' };
    }
    if (x >= startXBottom + (btnWidthBottom + gapBottom) * 3 && x <= startXBottom + btnWidthBottom * 4 + gapBottom * 3 && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'industry' };
    }
    if (x >= startXBottom + (btnWidthBottom + gapBottom) * 4 && x <= startXBottom + btnWidthBottom * 5 + gapBottom * 4 && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'inventory' };
    }
  }
}
