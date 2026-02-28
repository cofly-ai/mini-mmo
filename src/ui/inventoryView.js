// 行囊界面组件
// 继承自 TabViewport

import { TabViewport } from '../engine/tabViewport';
import { ListView } from '../engine/listView.js';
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

export class InventoryView extends TabViewport {
  constructor(options = {}) {
    // 标签配置
    const tabs = [
      { key: 'all', name: '全部' },
      { key: 'weapon', name: '武器' },
      { key: 'armor', name: '防具' },
      { key: 'accessory', name: '饰品' },
      { key: 'other', name: '其他' }
    ];

    super({
      ...options,
      tabs: tabs,
      activeTab: 'all',
      tabYOffset: 10
    });

    this.name = 'inventoryView';

    // 当前选中的物品
    this.selectedItem = null;

    // 槽位分类映射
    this.slotCategories = {
      weapon: ['weapon', 'fist', 'hidden'],
      armor: ['head', 'chest', 'legs', 'feet'],
      accessory: ['necklace', 'ring1', 'ring2']
    };

    // 预创建装备/卸下按钮（在构造函数中创建，渲染时更新属性）
    this.equipBtn = new Button({
      text: '装备',
      normalColor: '#e94560',
      pressedColor: '#c73e54',
      textColor: '#ffffff',
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 8,
      visible: false
    });
    this.addChild(this.equipBtn);

    // 预创建出售按钮
    this.sellBtn = new Button({
      text: '出售',
      normalColor: '#f59e0b',
      pressedColor: '#d97706',
      textColor: '#1a1a2e',
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 8,
      visible: false
    });
    this.addChild(this.sellBtn);

    // ListView 实例（物品列表）
    this.itemsListView = new ListView({
      itemHeight: 48,
      fieldColors: { field: 'quality', colors: QUALITY_COLORS },
      showIndicator: true,
      selectedIndicator: ' ',
      unselectedIndicator: ' ',
      rowBgColor: 'transparent',
      rowAltBgColor: 'transparent',
      selectedBgColor: this.colors.bgDark,
      action: 'selectInventoryItem',
      actionDataFn: (item) => ({ itemId: item.id }),
      onItemClick: (item, index) => {
        this.selectedItem = item;
      }
    });
    this.addChild(this.itemsListView);

    // 自定义渲染：显示物品信息
    this.itemsListView.itemRenderer = (ctx, item, index, state) => {
      const slot = EQUIP_SLOTS[item.slot];
      const icon = slot ? slot.icon : '?';

      // 物品图标
      ctx.fillStyle = QUALITY_COLORS[item.quality] || state.textColor;
      ctx.font = '18px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(icon, state.x + 18, state.y + state.height / 2 + 6);

      // 物品名称
      ctx.fillStyle = QUALITY_COLORS[item.quality] || state.textColor;
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(item.name.substring(0, 5), state.x + 45, state.y + state.height / 2 - 8);

      // 已装备标记或品质
      if (item.isEquipped) {
        ctx.fillStyle = '#5fb344';
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText('[已装备]', state.x + 45, state.y + state.height / 2 + 12);
      } else {
        ctx.fillStyle = '#888888';
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText(QUALITY_NAMES[item.quality] || item.quality, state.x + 45, state.y + state.height / 2 + 12);
      }
    };

    // 设置 tab 切换回调
    this.onTabChange = (tabKey) => {
      this.activeTab = tabKey;
      this.selectedItem = null;
    };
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
    if (this.activeTab === 'weapon') {
      filtered = filtered.filter(item => this.slotCategories.weapon.includes(item.slot));
    } else if (this.activeTab === 'armor') {
      filtered = filtered.filter(item => this.slotCategories.armor.includes(item.slot));
    } else if (this.activeTab === 'accessory') {
      filtered = filtered.filter(item => this.slotCategories.accessory.includes(item.slot));
    } else if (this.activeTab === 'other') {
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
    const { ctx, x, y, width, height, padding, colors } = this;

    // 保存viewData供点击处理使用
    this.lastViewData = viewData;

    // 渲染标签栏
    const tabY = this.renderTabBar();

    // 过滤物品
    const filteredItems = this.filterItems(inventory, equipment);

    // 如果选中的物品不在过滤后的列表中，清除选中状态
    if (this.selectedItem && !filteredItems.some(item => item.id === this.selectedItem.id)) {
      this.selectedItem = null;
    }

    // 列表和详情的分割线（左右贴近边缘，中间10px间距）
    const detailGap = 10;
    const listPanelWidth = Math.floor(width * 0.38);
    const detailPanelX = listPanelWidth + detailGap;
    const detailPanelWidth = width - detailPanelX;

    // 列表区域
    const listStartY = tabY + 40;
    const bottomGap = 10;
    const listPanelHeight = height - (listStartY - y) - bottomGap;
    const listPanelPadding = 10;

    // 列表背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, 0, listStartY, listPanelWidth, listPanelHeight, 8);
    ctx.fill();

    // 设置 ListView 位置
    this.itemsListView.x = 0;
    this.itemsListView.y = listStartY;
    this.itemsListView.width = listPanelWidth;
    this.itemsListView.height = listPanelHeight;

    // 设置排序函数：已装备的在前，然后按品质排序
    this.itemsListView.sortFn = (a, b) => {
      if (a.isEquipped && !b.isEquipped) return -1;
      if (!a.isEquipped && b.isEquipped) return 1;
      return (QUALITY_ORDER[b.quality] || 0) - (QUALITY_ORDER[a.quality] || 0);
    };

    // 设置数据并渲染
    this.itemsListView.setItems(filteredItems);

    // 同步选中状态
    if (this.selectedItem) {
      const selectedIndex = this.itemsListView._sortedItems.findIndex(item => item.id === this.selectedItem.id);
      if (selectedIndex !== -1) {
        this.itemsListView.selectedIndex = selectedIndex;
      }
    }

    this.itemsListView.render(ctx);

    // 渲染右侧详情面板
    const detailPanelY = listStartY;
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

      // 按钮区域（位于 detail panel 底部，居中平铺，边缘20px间距）
      const btnMargin = 20;
      const btnGap = 10;
      const btnWidth = (detailPanelWidth - btnMargin * 2 - btnGap) / 2;
      const btnHeight = 36;
      const btnY = detailPanelY + detailPanelHeight - btnHeight - btnMargin;

      // 检查是否已装备
      const isEquipped = Object.values(equipment).some(eq => eq && eq.id === item.id);

      // 更新装备/卸下按钮属性并渲染
      this.equipBtn.x = detailPanelX + btnMargin;
      this.equipBtn.y = btnY;
      this.equipBtn.width = btnWidth;
      this.equipBtn.height = btnHeight;
      this.equipBtn.text = isEquipped ? '卸 下' : '装 备';
      this.equipBtn.normalColor = isEquipped ? colors.defense : colors.accent;
      this.equipBtn.pressedColor = isEquipped ? colors.defense : colors.accent;
      this.equipBtn.textColor = colors.text;
      this.equipBtn.borderColor = colors.border;
      this.equipBtn.borderWidth = 1;
      this.equipBtn.action = isEquipped ? 'unequipItem' : 'equipItem';
      this.equipBtn.actionData = { slot: item.slot, item: item };
      this.equipBtn.visible = true;
      this.equipBtn.render(ctx);

      // 更新出售按钮属性并渲染
      this.sellBtn.x = detailPanelX + btnMargin + btnWidth + btnGap;
      this.sellBtn.y = btnY;
      this.sellBtn.width = btnWidth;
      this.sellBtn.height = btnHeight;
      this.sellBtn.normalColor = colors.gold;
      this.sellBtn.pressedColor = colors.gold;
      this.sellBtn.textColor = colors.text;
      this.sellBtn.action = 'sellItem';
      this.sellBtn.actionData = { item: item };
      this.sellBtn.visible = true;
      this.sellBtn.render(ctx);
    } else {
      // 未选中物品，隐藏按钮
      this.equipBtn.visible = false;
      this.sellBtn.visible = false;

      ctx.fillStyle = colors.textSecondary;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('选择一个物品查看详情', detailPanelX + detailPanelWidth / 2, detailPanelY + detailPanelHeight / 2);
    }
  }

}
