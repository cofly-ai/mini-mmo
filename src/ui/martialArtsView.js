// 武学界面组件
// 继承自 TabViewport

import { TabViewport } from '../engine/tabViewport';
import { ListView } from '../engine/listView.js';
import { TextBlock } from '../engine/textBlock.js';
import { formatNumber, QUALITY_COLORS, QUALITY_NAMES, ATTR_COLORS, getMartialArtMainAttr, calcUpgradeCost } from '../utils';
import { Button } from '../engine/button.js';
import { martialArts as martialArtsDB, growthRates } from '../data/martialArtsDB.js';

// 计算招式实际效果值
function calculateSkillValue(baseValue, quality, level) {
  const growthRate = growthRates[quality] || 0.01;
  return baseValue * (1 + growthRate * (level - 1));
}

export class MartialArtsView extends TabViewport {
  constructor(options = {}) {
    // 分类配置
    const categories = [
      { key: 'weapon', name: '兵器' },
      { key: 'fist', name: '拳脚' },
      { key: 'hidden', name: '暗器' },
      { key: 'internal', name: '内功' },
      { key: 'lightness', name: '轻功' }
    ];

    super({
      ...options,
      tabs: categories,
      activeTab: 'weapon',
      tabYOffset: 10
    });

    this.name = 'martialArtsView';

    // 武学界面状态（使用 activeTab 作为选中的分类）
    this.selectedMartialArt = null;
    this.lastViewData = null;

    // 按钮组件引用（在构造函数中预创建，渲染时更新位置和action）
    // 使用 null 表示使用 theme 颜色
    this.upgradeBtn = new Button({
      text: '升级',
      normalColor: null, // 使用 theme gold
      pressedColor: null,
      textColor: null, // 使用 theme text
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 8,
      visible: false
    });
    this.addChild(this.upgradeBtn);

    this.equipBtn = new Button({
      text: '装备',
      normalColor: null, // 使用 theme accent
      pressedColor: null,
      textColor: null, // 使用 theme text
      font: 'bold 14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 8,
      visible: false
    });
    this.addChild(this.equipBtn);

    // 设置 tab 切换回调
    this.onTabChange = (tabKey) => {
      this.activeTab = tabKey;
      this.selectedMartialArt = null;
    };

    // ListView 实例（在构造函数中初始化）
    this.martialArtsListView = new ListView({
      itemHeight: 35,
      fieldColors: { field: 'quality', colors: QUALITY_COLORS },
      showIndicator: true,
      selectedIndicator: '',
      unselectedIndicator: '',
      rowBgColor: 'transparent',
      rowAltBgColor: 'transparent',
      selectedBgColor: (this.colors || {}).bgDark || '#1a1a2e',
      action: 'selectMartialArt',  // UIEngine 事件冒泡用
      actionDataFn: (item) => ({ martialArtId: item.id }),
      onItemClick: (item, index) => {
        this.selectedMartialArt = item;
      }
    });
    // 添加到子控件（事件冒泡用）
    this.addChild(this.martialArtsListView);

    // ===== TextBlock 组件（详情面板用）=====
    // 武学名称
    this.maNameText = new TextBlock({
      font: 'bold 18px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.maNameText);

    // 品质
    this.maQualityText = new TextBlock({
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.maQualityText);

    // 等级
    this.maLevelText = new TextBlock({
      color: '#888888',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.maLevelText);

    // 描述
    this.maDescText = new TextBlock({
      color: '#888888',
      font: '12px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.maDescText);

    // 主属性
    this.maMainAttrText = new TextBlock({
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.maMainAttrText);

    // 根骨
    this.maPhysiqueText = new TextBlock({
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'left'
    });
    this.addChild(this.maPhysiqueText);

    // 升级消耗
    this.upgradeCostText = new TextBlock({
      color: '#f59e0b',
      font: '12px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'center'
    });
    this.addChild(this.upgradeCostText);

    // 未选中提示
    this.hintText = new TextBlock({
      color: '#888888',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      textAlign: 'center'
    });
    this.addChild(this.hintText);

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
    this.activeTab = category;
    this.selectedMartialArt = null;
  }

  // 渲染武学界面内容
  renderContent(viewData) {
    // 保存viewData供点击处理使用
    this.lastViewData = viewData;

    const { player, martialArts, martialArtsList, combatPower, attackSpeed, silverChange } = viewData;
    const { ctx, x, y, width, height, padding, colors } = this;

    ctx.save();

    // 渲染标签栏
    const tabY = this.renderTabBar();

    // 筛选当前分类的武学
    const filteredMartialArts = martialArtsList.filter(ma => ma.category === this.activeTab);

    // 获取当前分类已装备的武学
    const equippedMa = martialArts[this.activeTab];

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

    // 左侧列表区域（占40%宽度）
    const listPanelX = 0;
    const listPanelY = tabY + 40;
    const listPanelWidth = Math.floor(width * 0.4);
    const bottomGap = 10;
    // 列表高度 = view高度 - 列表顶部距离view顶部的距离 - 底部间距
    const listPanelHeight = height - (listPanelY - y) - bottomGap;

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

    // 右侧详情区域（占60%宽度，中间10px间距）
    const detailGap = 10;
    const detailPanelX = listPanelX + listPanelWidth + detailGap;
    const detailPanelWidth = width - detailPanelX;
    const detailPanelY = listPanelY;
    const detailPanelHeight = listPanelHeight;

    // 详情背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, detailPanelX, detailPanelY, detailPanelWidth, detailPanelHeight, 8);
    ctx.fill();

    if (this.selectedMartialArt) {
      const ma = this.selectedMartialArt;
      const level = ma.level || 1;

      // 隐藏提示文字
      this.hintText.visible = false;

      // 武学名称
      this.maNameText.setText(ma.name);
      this.maNameText.setColor(QUALITY_COLORS[ma.quality]);
      this.maNameText.setPosition(detailPanelX + 15, detailPanelY + 30);
      this.maNameText.visible = true;
      this.maNameText.render(ctx);

      // 品质
      this.maQualityText.setText(`品质: ${QUALITY_NAMES[ma.quality] || ma.quality}`);
      this.maQualityText.setColor(QUALITY_COLORS[ma.quality] || colors.textSecondary);
      this.maQualityText.setPosition(detailPanelX + 15, detailPanelY + 55);
      this.maQualityText.visible = true;
      this.maQualityText.render(ctx);

      // 等级
      this.maLevelText.setText(`等级: ${level}`);
      this.maLevelText.setPosition(detailPanelX + 100, detailPanelY + 55);
      this.maLevelText.visible = true;
      this.maLevelText.render(ctx);

      // 描述
      if (ma.description) {
        this.maDescText.setText(ma.description);
        this.maDescText.setPosition(detailPanelX + 15, detailPanelY + 75);
        this.maDescText.visible = true;
        this.maDescText.render(ctx);
      } else {
        this.maDescText.visible = false;
      }

      // 查找招式信息
      const categoryData = martialArtsDB[ma.category];
      let skillInfo = null;
      if (categoryData && categoryData[ma.quality]) {
        // 通过名称匹配（玩家的武学ID是随机生成的，与数据库不同）
        const martialArtData = categoryData[ma.quality].find(m => m.name === ma.name);
        if (martialArtData && martialArtData.skill) {
          skillInfo = martialArtData.skill;
        }
      }

      // 属性位置（固定在描述下方）
      const attrY = detailPanelY + (ma.description ? 130 : 110);
      const mainAttr = getMartialArtMainAttr(ma.category);
      const mainAttrName = mainAttr === 'attack' ? '攻击力' : mainAttr === 'defense' ? '防御力' : '回避';

      // 主属性 - 根据类型显示不同颜色
      let mainAttrColor;
      if (mainAttr === 'attack') {
        mainAttrColor = ATTR_COLORS.attack;
      } else if (mainAttr === 'defense') {
        mainAttrColor = ATTR_COLORS.defense;
      } else {
        mainAttrColor = ATTR_COLORS.dodge;
      }
      this.maMainAttrText.setText(`${mainAttrName}: +${ma.attrs[mainAttr] || 0}`);
      this.maMainAttrText.setColor(mainAttrColor);
      this.maMainAttrText.setPosition(detailPanelX + 15, attrY);
      this.maMainAttrText.visible = true;
      this.maMainAttrText.render(ctx);

      // 根骨
      this.maPhysiqueText.setText(`根骨: +${ma.attrs.physique || 0}`);
      this.maPhysiqueText.setColor(colors.physique);
      this.maPhysiqueText.setPosition(detailPanelX + 15, attrY + 30);
      this.maPhysiqueText.visible = true;
      this.maPhysiqueText.render(ctx);

      // 招式显示（在属性下方，用色块包装）
      if (skillInfo) {
        const skillBoxY = attrY + 70;
        const skillBoxPadding = 10;
        const skillBoxMargin = 15;

        // 获取武学等级
        const skillLevel = ma.level || 1;

        // 计算招式需要显示的行数（使用实际数值）
        const skillLines = [];
        if (skillInfo.type === 'active') {
          // 主动招式
          skillLines.push({ text: `【${skillInfo.name}】主动 Lv.${skillLevel}`, color: '#f59e0b' });

          // 主效果
          if (skillInfo.mainEffect) {
            const mainTypeNames = {
              extraDamage: '额外伤害',
              critDamage: '暴击伤害',
              combo: '连击'
            };
            const mainValue = calculateSkillValue(skillInfo.mainEffect.baseValue, ma.quality, skillLevel);
            skillLines.push({ text: `${mainTypeNames[skillInfo.mainEffect.type] || ''}+${mainValue.toFixed(1)}%`, color: '#e94560' });
          }

          // 增益效果
          if (skillInfo.buffEffects && skillInfo.buffEffects.length > 0) {
            const buffTypeNames = {
              attackUp: '攻击力',
              critRateUp: '暴击率',
              critDamageUp: '暴击伤害',
              speedUp: '攻速',
              combo: '连击',
              instantKill: '直接斩杀'
            };
            skillInfo.buffEffects.forEach(buff => {
              const buffValue = calculateSkillValue(buff.baseValue, ma.quality, skillLevel);
              const prefix = buff.type === 'combo' ? '' : '+';
              skillLines.push({ text: `${buffTypeNames[buff.type] || buff.type}${prefix}${buffValue.toFixed(1)}%(${buff.duration}回合)`, color: '#5fb344' });
            });
          }

          // 减益效果
          if (skillInfo.debuffEffects && skillInfo.debuffEffects.length > 0) {
            const debuffTypeNames = {
              enemyDefenseDown: '敌人防御',
              enemyDodgeDown: '敌人回避',
              enemyAttackDown: '敌人攻击'
            };
            skillInfo.debuffEffects.forEach(debuff => {
              const debuffValue = calculateSkillValue(debuff.baseValue, ma.quality, skillLevel);
              skillLines.push({ text: `${debuffTypeNames[debuff.type] || debuff.type}-${debuffValue.toFixed(1)}%(${debuff.duration}回合)`, color: '#e94560' });
            });
          }
        } else {
          // 被动招式
          skillLines.push({ text: `【${skillInfo.name}】被动`, color: '#f59e0b' });
          if (skillInfo.effects && skillInfo.effects.length > 0) {
            const attrNames = {
              attack: '攻击+',
              defense: '防御+',
              dodge: '回避+',
              critRate: '暴击率+',
              critDamage: '暴击伤害+',
              attackSpeed: '攻速+',
              dropBonus: '掉落+',
              silverBonus: '银两+'
            };
            skillInfo.effects.forEach(e => {
              const effectValue = calculateSkillValue(e.baseValue, ma.quality, skillLevel);
              skillLines.push({ text: `${attrNames[e.attr] || e.attr}${effectValue.toFixed(1)}%`, color: ATTR_COLORS[e.attr] || '#ffffff' });
            });
          }
        }

        // 绘制色块背景
        if (skillLines.length > 0) {
          const lineHeight = 20;
          const boxHeight = skillLines.length * lineHeight + skillBoxPadding * 2;
          const boxWidth = detailPanelWidth - skillBoxMargin * 2;
          const boxX = detailPanelX + skillBoxMargin;

          // 绘制背景色块
          ctx.fillStyle = 'rgba(30, 30, 50, 0.8)';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1;
          this.drawRoundedRect(ctx, boxX, skillBoxY, boxWidth, boxHeight, 6);
          ctx.fill();
          ctx.stroke();

          // 绘制招式文字（多行）
          skillLines.forEach((line, index) => {
            ctx.fillStyle = line.color;
            ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(line.text, boxX + skillBoxPadding, skillBoxY + skillBoxPadding + 14 + index * lineHeight);
          });
        }
      }

      // 装备状态
      const equippedMa = martialArts[ma.category];
      const isEquipped = equippedMa && equippedMa.id === ma.id;

      // 按钮区域（位于 detail panel 底部，居中平铺，边缘20px间距）
      const btnMargin = 20;
      const btnGap = 10;
      const btnWidth = (detailPanelWidth - btnMargin * 2 - btnGap) / 2;
      const btnHeight = 40;
      const btnY = detailPanelY + detailPanelHeight - btnHeight - btnMargin;

      // 更新升级按钮属性并渲染
      this.upgradeBtn.x = detailPanelX + btnMargin;
      this.upgradeBtn.y = btnY;
      this.upgradeBtn.width = btnWidth;
      this.upgradeBtn.height = btnHeight;
      this.upgradeBtn.normalColor = colors.gold;
      this.upgradeBtn.pressedColor = colors.gold;
      this.upgradeBtn.action = 'upgradeMartialArt';
      this.upgradeBtn.actionData = { martialArtId: ma.id };
      this.upgradeBtn.visible = true;
      this.upgradeBtn.render(ctx);

      // 升级消耗（显示在升级按钮上方）
      const upgradeCost = calcUpgradeCost(level, ma.quality);
      this.upgradeCostText.setText(`💰 ${formatNumber(upgradeCost)}`);
      this.upgradeCostText.setPosition(detailPanelX + 10, btnY - 18);
      this.upgradeCostText.visible = true;
      this.upgradeCostText.render(ctx);

      // 更新装备/卸下按钮属性并渲染
      const btn2X = detailPanelX + btnMargin + btnWidth + btnGap;
      const isEquip = !isEquipped;

      this.equipBtn.x = btn2X;
      this.equipBtn.y = btnY;
      this.equipBtn.width = btnWidth;
      this.equipBtn.height = btnHeight;
      this.equipBtn.text = isEquip ? '装备' : '卸下';
      this.equipBtn.normalColor = isEquip ? colors.accent : colors.defense;
      this.equipBtn.pressedColor = isEquip ? colors.accent : colors.defense;
      this.equipBtn.action = isEquip ? 'equipMartialArt' : 'unequipMartialArt';
      this.equipBtn.actionData = isEquip ? { martialArt: ma } : { category: ma.category };
      this.equipBtn.visible = true;
      this.equipBtn.render(ctx);
    } else {
      // 没有选中武学，隐藏详情面板的 TextBlock
      this.maNameText.visible = false;
      this.maQualityText.visible = false;
      this.maLevelText.visible = false;
      this.maDescText.visible = false;
      this.maMainAttrText.visible = false;
      this.maPhysiqueText.visible = false;
      this.upgradeCostText.visible = false;
      this.upgradeBtn.visible = false;
      this.equipBtn.visible = false;

      // 显示提示文字
      this.hintText.setText('选择一个武学查看详情');
      this.hintText.setPosition(detailPanelX + detailPanelWidth / 2, detailPanelY + 50);
      this.hintText.visible = true;
      this.hintText.render(ctx);
    }
  }
}
