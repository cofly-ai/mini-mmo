// 行囊界面组件
// 继承自 Viewport，使用 addChild 添加子控件

import { Viewport } from '../engine/viewport';
import { QUALITY_COLORS, QUALITY_NAMES, EQUIP_SLOTS } from '../utils';
import { Button } from '../engine/button.js';

// 品质排序权重
const QUALITY_ORDER = {
  divine: 5,
  legendary: 4,
  epic: 3,
  refined: 2,
  novice: 1
};

export class InventoryView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'inventoryView';

    // 当前选中的标签
    this.selectedTab = 'all';

    // 当前选中的物品
    this.selectedItem = null;

    // 列表滚动偏移量
    this.scrollOffset = 0;

    // 标签配置
    this.tabs = [
      { key: 'all', name: '全部' },
      { key: 'weapon', name: '武器' },
      { key: 'armor', name: '防具' },
      { key: 'accessory', name: '饰品' },
      { key: 'other', name: '其他' }
    ];

    // 槽位分类映射
    this.slotCategories = {
      weapon: ['weapon', 'fist', 'hidden'],
      armor: ['head', 'chest', 'legs', 'feet'],
      accessory: ['necklace', 'ring1', 'ring2']
    };

    // 列表项点击区域
    this.listItems = [];
  }

  // 过滤物品
  filterItems(inventory, equipment) {
    let filtered = [...inventory];

    // 将已装备的物品也添加到列表中（如果不在行囊中）
    const equippedSlots = Object.values(equipment);
    equippedSlots.forEach(eq => {
      if (eq && !filtered.some(item => item.id === eq.id)) {
        filtered.push({ ...eq, isEquipped: true });
      }
    });

    // 标记已装备的物品
    filtered = filtered.map(item => {
      const isEquipped = equippedSlots.some(eq => eq && eq.id === item.id);
      return { ...item, isEquipped };
    });

    // 根据标签筛选
    if (this.selectedTab === 'weapon') {
      filtered = filtered.filter(item => this.slotCategories.weapon.includes(item.slot));
    } else if (this.selectedTab === 'armor') {
      filtered = filtered.filter(item => this.slotCategories.armor.includes(item.slot));
    } else if (this.selectedTab === 'accessory') {
      filtered = filtered.filter(item => this.slotCategories.accessory.includes(item.slot));
    } else if (this.selectedTab === 'other') {
      // 其他：不是装备的物品
      const allEquipSlots = [...this.slotCategories.weapon, ...this.slotCategories.armor, ...this.slotCategories.accessory];
      filtered = filtered.filter(item => !allEquipSlots.includes(item.slot));
    }

    // 排序：已装备的在前，然后按品质排序
    filtered.sort((a, b) => {
      if (a.isEquipped && !b.isEquipped) return -1;
      if (!a.isEquipped && b.isEquipped) return 1;
      return (QUALITY_ORDER[b.quality] || 0) - (QUALITY_ORDER[a.quality] || 0);
    });

    return filtered;
  }

  // 渲染行囊界面内容
  renderContent(viewData) {
    const { player, equipment, inventory, inventorySize, maxInventorySize } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 保存viewData供点击处理使用
    this.lastViewData = viewData;

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 标题栏
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`行囊 (${inventorySize}/${maxInventorySize})`, width / 2, contentStartY + 25);

    // 渲染标签菜单
    const tabY = contentStartY + 45;
    this.renderTabs(this.tabs, this.selectedTab, tabY);

    // 过滤物品
    const filteredItems = this.filterItems(inventory, equipment);

    // 如果选中的物品不在过滤后的列表中，清除选中状态
    if (this.selectedItem && !filteredItems.some(item => item.id === this.selectedItem.id)) {
      this.selectedItem = null;
    }

    // 列表和详情的分割线
    const listPanelWidth = width * 0.38;
    const detailPanelX = listPanelWidth + 20;
    const detailPanelWidth = width - listPanelWidth - padding * 2 - 20;

    // 重置列表项点击区域
    this.listItems = [];

    // 渲染左侧列表
    const listStartY = tabY + 55;
    const bottomNavHeight = 80;
    const listPanelPadding = 10;
    const listPanelHeight = this.height - listStartY - bottomNavHeight - listPanelPadding;
    const maxDetailHeight = listPanelHeight;
    const listItemHeight = 48;
    const listItemPadding = 5;
    const listItemTotalHeight = listItemHeight + listItemPadding;

    // 列表背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, padding, listStartY, listPanelWidth - 10, listPanelHeight - 10, 8);
    ctx.fill();

    // 渲染列表项
    const totalItems = filteredItems.length;
    const maxItems = Math.floor((listPanelHeight - listPanelPadding * 2) / listItemTotalHeight);
    const canScroll = totalItems > maxItems;

    // 确保滚动偏移在有效范围内
    if (this.scrollOffset < 0) this.scrollOffset = 0;
    if (maxItems > 0 && this.scrollOffset > totalItems - maxItems) {
      this.scrollOffset = Math.max(0, totalItems - maxItems);
    }

    // 保存滚动相关信息供点击处理使用
    this.listScrollInfo = {
      startY: listStartY + listPanelPadding,
      itemHeight: listItemTotalHeight,
      maxItems: maxItems,
      canScroll: canScroll,
      scrollOffset: this.scrollOffset,
      listPanelWidth: listPanelWidth - 10,
      x: padding,
      totalItems: totalItems
    };
    this.totalItems = totalItems;

    // 显示可滚动的物品
    const displayItems = filteredItems.slice(this.scrollOffset, this.scrollOffset + maxItems);
    displayItems.forEach((item, index) => {
      const y = listStartY + listPanelPadding + index * listItemTotalHeight;

      // 选中状态背景
      const isSelected = this.selectedItem && this.selectedItem.id === item.id;
      if (isSelected) {
        ctx.fillStyle = colors.bgLight;
        this.drawRoundedRect(ctx, padding + 5, y, listPanelWidth - 20, listItemHeight, 6);
        ctx.fill();
      }

      // 物品图标
      ctx.fillStyle = QUALITY_COLORS[item.quality] || colors.text;
      ctx.font = '18px Arial';
      ctx.textAlign = 'left';
      const slot = EQUIP_SLOTS[item.slot];
      const icon = slot ? slot.icon : '?';
      ctx.fillText(icon, padding + 18, y + 30);

      // 物品名称
      ctx.fillStyle = QUALITY_COLORS[item.quality] || colors.text;
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(item.name.substring(0, 5), padding + 45, y + 20);

      // 已装备标记
      if (item.isEquipped) {
        ctx.fillStyle = colors.green;
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText('[已装备]', padding + 45, y + 40);
      } else {
        ctx.fillStyle = colors.textSecondary;
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText(QUALITY_NAMES[item.quality] || item.quality, padding + 45, y + 40);
      }

      // 记录点击区域
      this.listItems.push({
        x: padding,
        y: y,
        width: listPanelWidth - 10,
        height: listItemTotalHeight,
        item: item
      });
    });


    // 渲染右侧详情面板
    const detailPanelY = listStartY;
    // 使用列表面板的完整高度，确保内容能完全显示
    const detailPanelHeight = listPanelHeight;

    // 详情背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, detailPanelX, detailPanelY, detailPanelWidth, detailPanelHeight, 8);
    ctx.fill();

    if (this.selectedItem) {
      const item = this.selectedItem;
      const slot = EQUIP_SLOTS[item.slot];
      const slotName = slot ? slot.name : item.slot;

      const detailPadding = 18;
      let currentY = detailPanelY + detailPadding;

      // 物品名称
      ctx.fillStyle = QUALITY_COLORS[item.quality];
      ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.name, detailPanelX + detailPadding, currentY);
      currentY += 28;

      // 品质和槽位
      ctx.fillStyle = QUALITY_COLORS[item.quality];
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`品质: ${QUALITY_NAMES[item.quality] || item.quality}`, detailPanelX + detailPadding, currentY);
      currentY += 24;

      // 槽位
      ctx.fillStyle = colors.textSecondary;
      ctx.fillText(`槽位: ${slotName}`, detailPanelX + detailPadding, currentY);
      currentY += 30;

      // 基础属性标题
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText('── 基础属性 ──', detailPanelX + detailPadding, currentY);
      currentY += 25;

      // 基础属性
      ctx.fillStyle = colors.attack;
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`攻击力: +${item.baseAttrs?.attack || item.attrs?.attack || 0}`, detailPanelX + detailPadding, currentY);
      currentY += 22;
      ctx.fillStyle = colors.defense;
      ctx.fillText(`防御力: +${item.baseAttrs?.defense || item.attrs?.defense || 0}`, detailPanelX + detailPadding, currentY);
      currentY += 22;
      ctx.fillStyle = colors.dodge;
      ctx.fillText(`回避力: +${item.baseAttrs?.dodge || item.attrs?.dodge || 0}`, detailPanelX + detailPadding, currentY);
      currentY += 30;

      // 词缀加成
      const affixes = item.affixes || [];
      if (affixes.length > 0) {
        ctx.fillStyle = colors.text;
        ctx.font = 'bold 13px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText('── 词缀加成 ──', detailPanelX + detailPadding, currentY);
        currentY += 25;

        affixes.forEach((affix) => {
          const affixColor = affix.attr === 'attack' ? colors.attack : affix.attr === 'defense' ? colors.defense : colors.dodge;
          ctx.fillStyle = affixColor;
          ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
          const prefix = affix.type === 'prefix' ? '【' : '【';
          const suffix = affix.type === 'suffix' ? '】' : '】';
          ctx.fillText(`${prefix}${affix.name}${suffix} +${affix.value}`, detailPanelX + detailPadding, currentY);
          currentY += 22;
        });
        currentY += 10;
      }

      // 总属性标题
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText('── 总属性 ──', detailPanelX + detailPadding, currentY);
      currentY += 25;

      // 总属性
      const totalAttack = item.attrs?.attack || 0;
      const totalDefense = item.attrs?.defense || 0;
      const totalDodge = item.attrs?.dodge || 0;

      ctx.fillStyle = colors.attack;
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`攻击力: ${totalAttack}`, detailPanelX + detailPadding, currentY);
      currentY += 22;
      ctx.fillStyle = colors.defense;
      ctx.fillText(`防御力: ${totalDefense}`, detailPanelX + detailPadding, currentY);
      currentY += 22;
      ctx.fillStyle = colors.dodge;
      ctx.fillText(`回避力: ${totalDodge}`, detailPanelX + detailPadding, currentY);
      currentY += 35;

      // 操作按钮 - 使用动态位置（使用Button组件）
      const btnHeight = 36;
      const btnGap = 15;
      const btnWidth = (detailPanelWidth - detailPadding * 2 - btnGap) / 2;
      const maxBtnY = detailPanelY + detailPanelHeight - btnHeight - 10;
      const btnY = Math.min(currentY, maxBtnY);

      // 检查是否已装备
      const isEquipped = Object.values(equipment).some(eq => eq && eq.id === item.id);

      // 装备/卸下按钮
      const equipBtnX = detailPanelX + detailPadding;
      this.equipBtn = new Button({
        x: equipBtnX,
        y: btnY,
        width: btnWidth,
        height: btnHeight,
        text: isEquipped ? '卸 下' : '装 备',
        normalColor: isEquipped ? colors.bgLight : colors.accent,
        pressedColor: isEquipped ? colors.bgLight : colors.accent,
        textColor: colors.text,
        font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
        borderRadius: 8,
        borderColor: colors.border,
        borderWidth: 1,
        action: isEquipped ? 'unequipItem' : 'equipItem',
        actionData: { slot: item.slot, item: item }
      });
      this.equipBtn.render(ctx);

      // 出售按钮
      const sellBtnX = detailPanelX + detailPadding + btnWidth + btnGap;
      this.sellBtn = new Button({
        x: sellBtnX,
        y: btnY,
        width: btnWidth,
        height: btnHeight,
        text: '出 售',
        normalColor: colors.gold,
        pressedColor: colors.gold,
        textColor: colors.text,
        font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
        borderRadius: 8,
        action: 'sellItem',
        actionData: { item: item }
      });
      this.sellBtn.render(ctx);

      // 记录按钮区域（保留给handleClick使用）
      this.lastActionBtns = {
        equip: this.equipBtn,
        sell: this.sellBtn
      };
    } else {
      // 未选中物品
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('选择一个物品查看详情', detailPanelX + detailPanelWidth / 2, detailPanelY + detailPanelHeight / 2);
    }
  }

  // 渲染标签
  renderTabs(tabs, selectedTab, tabY) {
    const { ctx, width, colors } = this;

    const tabWidth = 52;
    const tabGap = 5;
    const totalTabWidth = tabWidth * tabs.length + tabGap * (tabs.length - 1);
    const tabStartX = (width - totalTabWidth) / 2;

    tabs.forEach((tab, index) => {
      const x = tabStartX + index * (tabWidth + tabGap);
      const isSelected = tab.key === selectedTab;

      // 标签背景
      ctx.fillStyle = isSelected ? colors.accent : colors.bgLight;
      this.drawRoundedRect(ctx, x, tabY, tabWidth, 28, 6);
      ctx.fill();

      // 标签文字
      ctx.fillStyle = isSelected ? colors.text : colors.textSecondary;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tab.name, x + tabWidth / 2, tabY + 14);
      ctx.textBaseline = 'alphabetic';
    });
  }

  // 检测标签点击
  detectTabClick(x, y, tabs, tabY, tabStartX, tabWidth, tabGap) {
    for (let i = 0; i < tabs.length; i++) {
      const tx = tabStartX + i * (tabWidth + tabGap);
      if (x >= tx && x <= tx + tabWidth && y >= tabY && y <= tabY + 28) {
        return tabs[i].key;
      }
    }
    return null;
  }

  // 处理点击
  handleClick(x, y) {
    const { padding, width, colors, topSafeArea } = this;

    // 标签点击
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const tabY = contentStartY + 35;

    const tabWidth = 52;
    const tabGap = 5;
    const totalTabWidth = tabWidth * this.tabs.length + tabGap * (this.tabs.length - 1);
    const tabStartX = (width - totalTabWidth) / 2;

    const clickedTab = this.detectTabClick(x, y, this.tabs, tabY, tabStartX, tabWidth, tabGap);
    if (clickedTab && clickedTab !== this.selectedTab) {
      this.selectedTab = clickedTab;
      this.selectedItem = null;
      this.scrollOffset = 0; // 切换标签时重置滚动
      return;
    }

    // 列表项点击
    if (this.listItems && this.listItems.length > 0) {
      for (const item of this.listItems) {
        if (x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height) {
          this.selectedItem = item.item;
          return;
        }
      }
    }

    // 详情面板按钮点击
    if (this.lastActionBtns && this.lastViewData) {
      const { equipment } = this.lastViewData;

      // 装备/卸下按钮（使用Button的contains方法）
      const equipBtn = this.lastActionBtns.equip;
      if (equipBtn && equipBtn.contains && equipBtn.contains(x, y)) {
        const item = equipBtn.actionData.item;
        const isEquipped = Object.values(equipment).some(eq => eq && eq.id === item.id);

        if (isEquipped) {
          // 卸下装备
          return { type: 'unequipItem', slot: item.slot };
        } else {
          // 装备物品
          return { type: 'equipItem', item: item };
        }
      }

      // 出售按钮（使用Button的contains方法）
      const sellBtn = this.lastActionBtns.sell;
      if (sellBtn && sellBtn.contains && sellBtn.contains(x, y)) {
        const item = sellBtn.actionData.item;
        return { type: 'sellItem', item: item };
      }
    }
  }

  // 处理手势滚动
  handleScroll(deltaY) {
    // 只有在行囊界面且有列表时才滚动
    if (!this.listScrollInfo || !this.listScrollInfo.canScroll) return;

    const { maxItems, canScroll } = this.listScrollInfo;
    if (!canScroll) return;

    // 根据滚动距离调整滚动偏移
    // 每移动 30 像素滚动一项
    const scrollAmount = Math.ceil(Math.abs(deltaY) / 30);
    if (deltaY > 0) {
      // 向上滚动
      this.scrollOffset = Math.min(this.scrollOffset + scrollAmount, this.totalItems - maxItems);
    } else if (deltaY < 0) {
      // 向下滚动
      this.scrollOffset = Math.max(this.scrollOffset - scrollAmount, 0);
    }
  }
}
