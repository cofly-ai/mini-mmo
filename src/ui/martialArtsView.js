// 武学界面组件
// 继承自 Viewport，使用 addChild 添加子控件

import { Viewport } from '../engine/viewport';
import { ListView } from '../engine/listView.js';
import { formatNumber, QUALITY_COLORS, QUALITY_NAMES, getMartialArtMainAttr, calcUpgradeCost } from '../utils';
import { Button } from '../engine/button.js';

export class MartialArtsView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'martialArtsView';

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

    // 按钮组件引用（通过 addChild 添加）
    this.upgradeBtn = null;
    this.equipBtn = null;

    // ListView 实例（在构造函数中初始化）
    this.martialArtsListView = new ListView({
      itemHeight: 35,
      fieldColors: { field: 'quality', colors: QUALITY_COLORS },
      showIndicator: true,
      selectedIndicator: '',
      unselectedIndicator: '',
      rowBgColor: 'transparent',
      rowAltBgColor: 'transparent',
      selectedBgColor: this.colors.bgDark,
      onItemClick: (item, index) => {
        this.selectedMartialArt = item;
      }
    });

    // 自定义渲染：显示装备状态
    this.martialArtsListView.itemRenderer = (ctx, item, index, state) => {
      const martialArts = this.lastViewData?.martialArts || {};
      const isEquipped = martialArts[item.category] && martialArts[item.category].id === item.id;
      const equippedTag = isEquipped ? '[启用] ' : '';

      ctx.fillStyle = state.textColor;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${equippedTag}${item.name.substring(0, 4)}`, state.x + 10 + state.indicatorOffset, state.y + state.height / 2 + 4);
    };
  }

  // 设置选中的分类
  setCategory(category) {
    this.selectedCategory = category;
    this.selectedMartialArt = null;
  }

  // 渲染武学界面内容
  renderContent(viewData) {
    // 保存viewData供点击处理使用
    this.lastViewData = viewData;

    const { player, martialArts, martialArtsList, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, height, padding, colors, topSafeArea } = this;

    ctx.save();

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

    // 设置 ListView 位置
    this.martialArtsListView.x = listPanelX;
    this.martialArtsListView.y = listPanelY;
    this.martialArtsListView.width = listPanelWidth;
    this.martialArtsListView.height = listPanelHeight;

    // 设置排序函数：已装备的在前
    this.martialArtsListView.sortFn = (a, b) => {
      const aEquipped = martialArts[a.category] && martialArts[a.category].id === a.id;
      const bEquipped = martialArts[b.category] && martialArts[b.category].id === b.id;
      if (aEquipped && !bEquipped) return -1;
      if (!aEquipped && bEquipped) return 1;
      return 0;
    };

    // 设置数据并渲染
    this.martialArtsListView.setItems(filteredMartialArts);

    // 同步选中状态
    if (this.selectedMartialArt) {
      const selectedIndex = this.martialArtsListView._sortedItems.findIndex(item => item.id === this.selectedMartialArt.id);
      if (selectedIndex !== -1) {
        this.martialArtsListView.selectedIndex = selectedIndex;
      }
    }

    this.martialArtsListView.render(ctx);

    // 右侧详情区域
    const detailPanelX = listPanelX + listPanelWidth + 10;
    const detailPanelWidth = width - detailPanelX - padding;
    const detailPanelY = listPanelY;
    const detailPanelHeight = listPanelHeight;

    // 详情背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, detailPanelX, detailPanelY, detailPanelWidth, detailPanelHeight, 8);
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
        mainAttrColor = this.colors.attack;
      } else if (mainAttr === 'defense') {
        mainAttrColor = this.colors.defense;
      } else {
        mainAttrColor = this.colors.dodge;
      }
      ctx.fillStyle = mainAttrColor;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`${mainAttrName}: +${ma.attrs[mainAttr] || 0}`, detailPanelX + 15, attrY);

      // 根骨
      ctx.fillStyle = colors.physique;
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

      // 升级按钮（使用Button组件）
      const btnY = attrY + 120;
      const btnWidth = 70;
      const btnHeight = 35;

      this.upgradeBtn = new Button({
        x: detailPanelX + 15,
        y: btnY,
        width: btnWidth,
        height: btnHeight,
        text: '升级',
        normalColor: colors.gold,
        pressedColor: colors.gold,
        textColor: colors.text,
        font: '14px PingFang SC, Microsoft YaHei, sans-serif',
        borderRadius: 8,
        action: 'upgradeMartialArt',
        actionData: { martialArtId: ma.id }
      });
      this.upgradeBtn.render(ctx);

      // 装备/卸下按钮（使用Button组件）
      const btn2Y = btnY + 45;
      const btn2X = detailPanelX + 15;
      const isEquip = !isEquipped;

      this.equipBtn = new Button({
        x: btn2X,
        y: btn2Y,
        width: btnWidth,
        height: btnHeight,
        text: isEquip ? '装备' : '卸下',
        normalColor: isEquip ? colors.accent : colors.bgLight,
        pressedColor: isEquip ? colors.accent : colors.bgLight,
        textColor: colors.text,
        font: '14px PingFang SC, Microsoft YaHei, sans-serif',
        borderRadius: 8,
        borderColor: isEquip ? 'transparent' : colors.border,
        borderWidth: isEquip ? 0 : 1,
        action: isEquip ? 'equipMartialArt' : 'unequipMartialArt',
        actionData: isEquip ? { martialArt: ma } : { category: ma.category }
      });
      this.equipBtn.render(ctx);
    } else {
      // 没有选中武学
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('选择一个武学查看详情', detailPanelX + detailPanelWidth / 2, detailPanelY + 50);
    }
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

    // 列表点击（委托给 ListView）
    const listPanelX = this.padding;
    const listPanelY = tabY + 40;
    const listPanelWidth = 140;
    const listPanelHeight = this.height - 300;

    if (x >= listPanelX && x <= listPanelX + listPanelWidth && y >= listPanelY && y <= listPanelY + listPanelHeight) {
      if (this.martialArtsListView) {
        const result = this.martialArtsListView.handleClick(x, y);
        if (result && result.item) {
          this.selectedMartialArt = result.item;
        }
      }
    }

    // 详情面板中的升级按钮点击（使用Button的contains方法）
    if (this.selectedMartialArt && this.upgradeBtn && this.upgradeBtn.contains && this.upgradeBtn.contains(x, y)) {
      return { type: 'upgradeMartialArt', martialArtId: this.selectedMartialArt.id };
    }

    // 详情面板中的装备/卸下按钮点击（使用Button的contains方法）
    if (this.selectedMartialArt && this.equipBtn && this.equipBtn.contains && this.equipBtn.contains(x, y)) {
      const equippedMa = this.lastViewData ? this.lastViewData.martialArts[this.selectedMartialArt.category] : null;
      const isEquipped = equippedMa && equippedMa.id === this.selectedMartialArt.id;

      if (isEquipped) {
        return { type: 'unequipMartialArt', category: this.selectedMartialArt.category };
      } else {
        return { type: 'equipMartialArt', martialArt: this.selectedMartialArt };
      }
    }
  }
}
