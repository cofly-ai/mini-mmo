// 行囊界面组件
// 继承自 TabViewport

import { TabViewport } from '../engine/tabViewport';
import { ListView } from '../engine/listView.js';
import { TextBlock } from '../engine/textBlock.js';
import { QUALITY_COLORS, QUALITY_NAMES, EQUIP_SLOTS, ATTR_COLORS } from '../utils';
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

    // 当前装备数据（供itemRenderer使用）
    this.currentEquipment = {};

    // 槽位分类映射
    this.slotCategories = {
      weapon: ['weapon', 'fist', 'hidden'],
      armor: ['head', 'chest', 'legs', 'feet'],
      accessory: ['necklace', 'ring']
    };

    // 预创建装备/卸下按钮（在构造函数中创建，渲染时更新属性）
    this.equipBtn = new Button({
      text: '装备',
      normalColor: null, // 使用 theme accent
      pressedColor: null,
      textColor: null,
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 8,
      visible: false
    });
    this.addChild(this.equipBtn);

    // 预创建出售按钮
    this.sellBtn = new Button({
      text: '出售',
      normalColor: null, // 使用 theme gold
      pressedColor: null,
      textColor: null,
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
      selectedBgColor: (this.colors || {}).bgDark || '#1a1a2e',
      action: 'selectInventoryItem',
      actionDataFn: (item) => ({ itemId: item.id }),
      onItemClick: (item, index) => {
        this.selectedItem = item;
      }
    });
    this.addChild(this.itemsListView);

    // ===== TextBlock 组件（详情面板用）=====
    // 物品名称
    this.itemNameText = new TextBlock({
      font: 'bold 18px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.itemNameText);

    // 品质
    this.itemQualityText = new TextBlock({
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.itemQualityText);

    // 槽位
    this.itemSlotText = new TextBlock({
      color: '#888888',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.itemSlotText);

    // 基础属性标题
    this.baseAttrTitleText = new TextBlock({
      color: '#ffffff',
      font: 'bold 13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.baseAttrTitleText);

    // 基础属性 - 攻击力
    this.baseAttackText = new TextBlock({
      color: '#e94560',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.baseAttackText);

    // 基础属性 - 防御力
    this.baseDefenseText = new TextBlock({
      color: '#3b9dfe',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.baseDefenseText);

    // 基础属性 - 回避力
    this.baseDodgeText = new TextBlock({
      color: '#5fb344',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.baseDodgeText);

    // 词缀标题
    this.affixTitleText = new TextBlock({
      color: '#ffffff',
      font: 'bold 13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.affixTitleText);

    // 总属性标题
    this.totalAttrTitleText = new TextBlock({
      color: '#ffffff',
      font: 'bold 13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.totalAttrTitleText);

    // 总属性 - 攻击力
    this.totalAttackText = new TextBlock({
      color: '#e94560',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.totalAttackText);

    // 总属性 - 防御力
    this.totalDefenseText = new TextBlock({
      color: '#3b9dfe',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.totalDefenseText);

    // 总属性 - 回避力
    this.totalDodgeText = new TextBlock({
      color: '#5fb344',
      font: '13px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.totalDodgeText);

    // 未选中提示
    this.hintText = new TextBlock({
      color: '#888888',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'center'
    });
    this.addChild(this.hintText);

    // 词缀 TextBlock 数组（动态创建）
    this.affixTexts = [];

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

      // 计算物品战力
      const itemPower = (item.attrs?.attack || 0) + (item.attrs?.defense || 0) + (item.attrs?.dodge || 0);

      // 检查是否可以替换（未装备且比当前装备战力高）
      // 检查是否可以升级
      let canUpgrade = false;
      if (!item.isEquipped && this.currentEquipment && this.currentEquipment[item.slot]) {
        const equippedItem = this.currentEquipment[item.slot];
        const equippedPower = (equippedItem.attrs?.attack || 0) + (equippedItem.attrs?.defense || 0) + (equippedItem.attrs?.dodge || 0);
        if (itemPower > equippedPower) {
          canUpgrade = true;
        }
      }

      // 显示升级箭头（战力高于当前装备）- 贴近右侧，padding 20，垂直居中
      const arrowX = state.x + state.width - 20;
      const arrowY = state.y + state.height / 2;
      if (!item.isEquipped && this.currentEquipment && this.currentEquipment[item.slot]) {
        // 有装备时比较战力
        const equippedItem = this.currentEquipment[item.slot];
        const equippedPower = (equippedItem.attrs?.attack || 0) + (equippedItem.attrs?.defense || 0) + (equippedItem.attrs?.dodge || 0);
        if (itemPower > equippedPower) {
          ctx.fillStyle = '#5fb344';
          ctx.font = 'bold 14px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('▲', arrowX, arrowY);
        }
      } else if (!item.isEquipped && this.currentEquipment && !this.currentEquipment[item.slot]) {
        // 空槽位时显示绿色箭头（新装备）
        ctx.fillStyle = '#5fb344';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('▲', arrowX, arrowY);
      }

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
    const { player, equipment, inventory, inventorySize, maxInventorySize, combatPower } = viewData;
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

    // 保存当前装备数据供itemRenderer使用
    this.currentEquipment = equipment;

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

      // 隐藏提示文字
      this.hintText.visible = false;

      const detailPadding = 18;
      let currentY = detailPanelY + detailPadding;

      // 物品名称
      this.itemNameText.setText(item.name);
      this.itemNameText.setColor(QUALITY_COLORS[item.quality]);
      this.itemNameText.setPosition(detailPanelX + detailPadding, currentY);
      this.itemNameText.visible = true;
      this.itemNameText.render(ctx);
      currentY += 28;

      // 品质
      this.itemQualityText.setText(`品质: ${QUALITY_NAMES[item.quality] || item.quality}`);
      this.itemQualityText.setColor(QUALITY_COLORS[item.quality]);
      this.itemQualityText.setPosition(detailPanelX + detailPadding, currentY);
      this.itemQualityText.visible = true;
      this.itemQualityText.render(ctx);
      currentY += 24;

      // 槽位
      this.itemSlotText.setText(`槽位: ${slotName}`);
      this.itemSlotText.setPosition(detailPanelX + detailPadding, currentY);
      this.itemSlotText.visible = true;
      this.itemSlotText.render(ctx);
      currentY += 30;

      // 基础属性标题
      this.baseAttrTitleText.setText('── 基础属性 ──');
      this.baseAttrTitleText.setPosition(detailPanelX + detailPadding, currentY);
      this.baseAttrTitleText.visible = true;
      this.baseAttrTitleText.render(ctx);
      currentY += 25;

      // 基础属性
      this.baseAttackText.setText(`攻击力: +${item.baseAttrs?.attack || item.attrs?.attack || 0}`);
      this.baseAttackText.setPosition(detailPanelX + detailPadding, currentY);
      this.baseAttackText.visible = true;
      this.baseAttackText.render(ctx);
      currentY += 22;

      this.baseDefenseText.setText(`防御力: +${item.baseAttrs?.defense || item.attrs?.defense || 0}`);
      this.baseDefenseText.setPosition(detailPanelX + detailPadding, currentY);
      this.baseDefenseText.visible = true;
      this.baseDefenseText.render(ctx);
      currentY += 22;

      this.baseDodgeText.setText(`回避力: +${item.baseAttrs?.dodge || item.attrs?.dodge || 0}`);
      this.baseDodgeText.setPosition(detailPanelX + detailPadding, currentY);
      this.baseDodgeText.visible = true;
      this.baseDodgeText.render(ctx);
      currentY += 30;

      // 词缀加成
      const affixes = item.affixes || [];
      if (affixes.length > 0) {
        this.affixTitleText.setText('── 词缀加成 ──');
        this.affixTitleText.setPosition(detailPanelX + detailPadding, currentY);
        this.affixTitleText.visible = true;
        this.affixTitleText.render(ctx);
        currentY += 25;

        // 确保有足够的词缀 TextBlock
        while (this.affixTexts.length < affixes.length) {
          const affixText = new TextBlock({
            font: '12px PingFang SC, Microsoft YaHei, sans-serif',
            textAlign: 'left'
          });
          this.affixTexts.push(affixText);
          this.addChild(affixText);
        }

        affixes.forEach((affix, index) => {
          const affixColor = affix.attr === 'attack' ? ATTR_COLORS.attack : affix.attr === 'defense' ? ATTR_COLORS.defense : ATTR_COLORS.dodge;
          const prefix = affix.type === 'prefix' ? '【' : '【';
          const suffix = affix.type === 'suffix' ? '】' : '】';
          this.affixTexts[index].setText(`${prefix}${affix.name}${suffix} +${affix.value}`);
          this.affixTexts[index].setColor(affixColor);
          this.affixTexts[index].setPosition(detailPanelX + detailPadding, currentY);
          this.affixTexts[index].visible = true;
          this.affixTexts[index].render(ctx);
          currentY += 22;
        });
        currentY += 10;
      } else {
        this.affixTitleText.visible = false;
      }

      // 总属性标题
      this.totalAttrTitleText.setText('── 总属性 ──');
      this.totalAttrTitleText.setPosition(detailPanelX + detailPadding, currentY);
      this.totalAttrTitleText.visible = true;
      this.totalAttrTitleText.render(ctx);
      currentY += 25;

      // 总属性
      const totalAttack = item.attrs?.attack || 0;
      const totalDefense = item.attrs?.defense || 0;
      const totalDodge = item.attrs?.dodge || 0;

      this.totalAttackText.setText(`攻击力: ${totalAttack}`);
      this.totalAttackText.setPosition(detailPanelX + detailPadding, currentY);
      this.totalAttackText.visible = true;
      this.totalAttackText.render(ctx);
      currentY += 22;

      this.totalDefenseText.setText(`防御力: ${totalDefense}`);
      this.totalDefenseText.setPosition(detailPanelX + detailPadding, currentY);
      this.totalDefenseText.visible = true;
      this.totalDefenseText.render(ctx);
      currentY += 22;

      this.totalDodgeText.setText(`回避力: ${totalDodge}`);
      this.totalDodgeText.setPosition(detailPanelX + detailPadding, currentY);
      this.totalDodgeText.visible = true;
      this.totalDodgeText.render(ctx);
      currentY += 35;

      // 按钮区域（位于 detail panel 底部，居中平铺，边缘20px间距）
      const btnMargin = 20;
      const btnGap = 10;
      const btnWidth = (detailPanelWidth - btnMargin * 2 - btnGap) / 2;
      const btnHeight = 36;
      const btnY = detailPanelY + detailPanelHeight - btnHeight - btnMargin;

      // 检查是否已装备
      const isEquipped = Object.values(equipment).some(eq => eq && eq.id === item.id);

      // 计算战力变化（如果不 已装备）
      let powerChangeText = '';
      if (!isEquipped && combatPower && item.attrs) {
        // 计算新装备带来的属性变化
        const newAttack = item.attrs.attack || 0;
        const newDefense = item.attrs.defense || 0;
        const newDodge = item.attrs.dodge || 0;

        // 获取当前槽位的旧装备
        const currentEquip = equipment[item.slot];
        const oldAttack = currentEquip && currentEquip.attrs ? (currentEquip.attrs.attack || 0) : 0;
        const oldDefense = currentEquip && currentEquip.attrs ? (currentEquip.attrs.defense || 0) : 0;
        const oldDodge = currentEquip && currentEquip.attrs ? (currentEquip.attrs.dodge || 0) : 0;

        // 计算属性变化
        const attackDiff = newAttack - oldAttack;
        const defenseDiff = newDefense - oldDefense;
        const dodgeDiff = newDodge - oldDodge;
        const totalDiff = attackDiff + defenseDiff + dodgeDiff;

        if (totalDiff !== 0) {
          const sign = totalDiff > 0 ? '+' : '';
          powerChangeText = ` (${sign}${totalDiff})`;
        }
      }

      // 计算卸下时的战力变化
      let unequipPowerChangeText = '';
      if (isEquipped && combatPower && item.attrs) {
        // 卸下时战力会减少
        const unequipAttack = item.attrs.attack || 0;
        const unequipDefense = item.attrs.defense || 0;
        const unequipDodge = item.attrs.dodge || 0;
        const unequipTotal = unequipAttack + unequipDefense + unequipDodge;

        if (unequipTotal !== 0) {
          const sign = unequipTotal > 0 ? '-' : '+';
          unequipPowerChangeText = ` (${sign}${unequipTotal})`;
        }
      }

      // 更新装备/卸下按钮属性并渲染
      this.equipBtn.x = detailPanelX + btnMargin;
      this.equipBtn.y = btnY;
      this.equipBtn.width = btnWidth;
      this.equipBtn.height = btnHeight;
      this.equipBtn.text = isEquipped ? `卸下${unequipPowerChangeText}` : `装备${powerChangeText}`;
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
      // 未选中物品，隐藏详情面板的 TextBlock
      this.itemNameText.visible = false;
      this.itemQualityText.visible = false;
      this.itemSlotText.visible = false;
      this.baseAttrTitleText.visible = false;
      this.baseAttackText.visible = false;
      this.baseDefenseText.visible = false;
      this.baseDodgeText.visible = false;
      this.affixTitleText.visible = false;
      this.totalAttrTitleText.visible = false;
      this.totalAttackText.visible = false;
      this.totalDefenseText.visible = false;
      this.totalDodgeText.visible = false;
      // 隐藏所有词缀 TextBlock
      this.affixTexts.forEach(text => text.visible = false);
      this.equipBtn.visible = false;
      this.sellBtn.visible = false;

      // 显示提示文字
      this.hintText.setText('选择一个物品查看详情');
      this.hintText.setPosition(detailPanelX + detailPanelWidth / 2, detailPanelY + detailPanelHeight / 2);
      this.hintText.visible = true;
      this.hintText.render(ctx);
    }
  }

}
