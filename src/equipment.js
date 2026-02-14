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
  ring1: { name: '戒指1', icon: '💍', type: 'accessory' },
  ring2: { name: '戒指2', icon: '💍', type: 'accessory' }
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
    // 去除重复物品（根据ID去重）
    if (saved && saved.length > 0) {
      const seen = new Set();
      const unique = [];
      saved.forEach(item => {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          unique.push(item);
        }
      });
      if (unique.length !== saved.length) {
        console.log(`去重：${saved.length} -> ${unique.length}`);
        saveData(INVENTORY_KEY, unique);
        return unique;
      }
      return saved;
    }
    return [];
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
    // 检查是否已存在相同ID的物品
    if (this.inventory.some(existing => existing.id === item.id)) {
      console.log(`物品 ${item.name} 已存在，跳过添加`);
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

  // 同步行囊中所有物品的装备状态
  // 根据当前装备槽位中的物品ID，更新行囊物品的 isEquipped 字段
  syncEquipStatus(equipment) {
    // 收集所有已装备物品的ID
    const equippedIds = new Set();
    Object.values(equipment).forEach(item => {
      if (item && item.id) {
        equippedIds.add(item.id);
      }
    });

    // 更新行囊中每个物品的 isEquipped 状态
    let changed = false;
    this.inventory.forEach(item => {
      const shouldBeEquipped = equippedIds.has(item.id);
      if (item.isEquipped !== shouldBeEquipped) {
        item.isEquipped = shouldBeEquipped;
        changed = true;
      }
    });

    // 如果有变化，保存
    if (changed) {
      this.saveInventory();
    }

    return changed;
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
    // 只生成武器（兵器、拳掌、暗器），不包含防具和饰品
    const slots = [
      'weapon', 'fist', 'hidden'  // 武器
    ];
    const results = [];

    slots.forEach(slot => {
      const { equipment, added } = this.tryAddEquipment(slot, 'novice');
      if (added) {
        results.push(equipment);
      }
    });

    return results;
  }
}
