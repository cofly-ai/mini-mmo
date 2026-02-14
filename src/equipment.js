// 装备系统模块

import { generateEquipment, QUALITY_COLORS, QUALITY_NAMES, loadData, saveData } from './utils';

const INVENTORY_KEY = 'wuxia_inventory_data';
const INDUSTRY_ITEMS_KEY = 'wuxia_industry_items_data';

// 装备槽位配置
export const EQUIP_SLOTS = {
  // 武器
  weapon: { name: '兵器', icon: '⚔', type: 'weapon' },
  fist: { name: '拳掌', icon: '👊', type: 'weapon' },
  hidden: { name: '暗器', icon: '🗡', type: 'weapon' },
  // 防具
  head: { name: '头部', icon: '⛑', type: 'armor' },
  chest: { name: '上身', icon: '🛡', type: 'armor' },
  legs: { name: '下身', icon: '👖', type: 'armor' },
  feet: { name: '脚部', icon: '👢', type: 'armor' },
  // 饰品
  necklace: { name: '项链', icon: '📿', type: 'accessory' },
  ring: { name: '戒指', icon: '💍', type: 'accessory' }
};

// 装备背包最大容量
const MAX_INVENTORY_SIZE = 50;

export class EquipmentSystem {
  constructor() {
    this.inventory = this.loadInventory();
    this.industryItems = this.loadIndustryItems();
  }

  // 加载背包数据
  loadInventory() {
    const saved = loadData(INVENTORY_KEY);
    return saved || [];
  }

  // 加载产业道具数据
  loadIndustryItems() {
    const saved = loadData(INDUSTRY_ITEMS_KEY);
    return saved || {};
  }

  // 保存产业道具数据
  saveIndustryItems() {
    saveData(INDUSTRY_ITEMS_KEY, this.industryItems);
  }

  // 获取产业道具数量
  getIndustryItemCount(type, quality) {
    const key = `${type}_${quality}`;
    return this.industryItems[key] || 0;
  }

  // 增加产业道具
  addIndustryItem(type, quality, count = 1) {
    const key = `${type}_${quality}`;
    this.industryItems[key] = (this.industryItems[key] || 0) + count;
    this.saveIndustryItems();
  }

  // 获取所有产业道具
  getIndustryItems() {
    return this.industryItems;
  }

  // 保存背包数据
  saveInventory() {
    saveData(INVENTORY_KEY, this.inventory);
  }

  // 获取背包
  getInventory() {
    return [...this.inventory];
  }

  // 获取背包大小
  getInventorySize() {
    return this.inventory.length;
  }

  // 获取背包最大容量
  getMaxInventorySize() {
    return MAX_INVENTORY_SIZE;
  }

  // 背包是否已满
  isInventoryFull() {
    return this.inventory.length >= MAX_INVENTORY_SIZE;
  }

  // 添加物品到背包
  addItem(item) {
    if (this.isInventoryFull()) {
      return false;
    }
    this.inventory.push(item);
    this.saveInventory();
    return true;
  }

  // 从背包移除物品
  removeItem(itemId) {
    const index = this.inventory.findIndex(item => item.id === itemId);
    if (index !== -1) {
      const item = this.inventory.splice(index, 1)[0];
      this.saveInventory();
      return item;
    }
    return null;
  }

  // 获取背包中指定物品
  getItem(itemId) {
    return this.inventory.find(item => item.id === itemId) || null;
  }

  // 生成新装备（根据槽位和品质）
  generateNewEquipment(slot, quality) {
    const equipment = generateEquipment(slot, quality);
    return equipment;
  }

  // 尝试添加新装备到背包
  tryAddEquipment(slot, quality) {
    const equipment = this.generateNewEquipment(slot, quality);
    const added = this.addItem(equipment);
    return { equipment, added };
  }

  // 生成初始装备
  generateStarterEquipment() {
    // 生成一套novice装（3武器+4防具+2饰品）
    const slots = [
      'weapon', 'fist', 'hidden',  // 武器
      'head', 'chest', 'legs', 'feet', // 防具
      'necklace', 'ring' // 饰品
    ];
    const results = [];

    slots.forEach(slot => {
      const { equipment, added } = this.tryAddEquipment(slot, 'novice');
      if (added) {
        results.push(equipment);
      }
    });

    // 添加一个随机武器
    const { equipment: extraEquip, added } = this.tryAddEquipment('weapon', 'novice');
    if (added) {
      results.push(extraEquip);
    }

    return results;
  }
}
