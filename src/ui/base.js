// 基础UI组件

import { formatNumber, QUALITY_COLORS } from '../utils';
import { Button } from '../engine/button.js';

export class BaseComponent {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.padding = 20;

    // 颜色主题
    this.colors = {
      bg: '#1a1a2e',
      bgLight: '#16213e',
      bgDark: '#0f0f1a',
      text: '#ffffff',
      textSecondary: '#8892b0',
      accent: '#e94560',
      accentLight: '#ff6b6b',
      green: '#5fb344',
      gold: '#f59e0b',
      purple: '#a855f7',
      pink: '#ff69b4',
      // 统一属性颜色
      attack: '#e94560',     // 攻击力
      defense: '#3b9dfe',    // 防御力
      dodge: '#5fb344',      // 回避
      physique: '#00ffe1',   // 根骨
      crit: '#ffae00',       // 暴击
      critDamage: '#fff200', // 爆伤
      power: '#a855f7',      // 战力
      coefficient: '#ff69b4', // 系数
      panel: 'rgba(22, 33, 62, 0.95)',
      border: 'rgba(233, 69, 96, 0.3)'
    };

    // 顶部安全区域高度
    this.topSafeArea = 60;
    // 头像尺寸
    this.avatarSize = 50;

    // 底部导航按钮（使用新Button组件）
    this._initBottomButtons();
  }

  // 初始化底部导航按钮
  _initBottomButtons() {
    const btnY = this.height - 60;
    const btnWidth = 60;
    const gap = 10;
    const totalWidth = btnWidth * 5 + gap * 4;
    const startX = (this.width - totalWidth) / 2;

    const buttonConfigs = [
      { label: '武学', view: 'martialArts', action: 'switchView' },
      { label: '坊市', view: 'market', action: 'switchView' },
      { label: '江湖', view: 'main', action: 'switchView' },
      { label: '产业', view: 'industry', action: 'switchView' },
      { label: '行囊', view: 'inventory', action: 'switchView' }
    ];

    this.bottomButtons = [];

    buttonConfigs.forEach((config, index) => {
      const x = startX + index * (btnWidth + gap);
      const btn = new Button({
        x,
        y: btnY,
        width: btnWidth,
        height: 40,
        text: config.label,
        normalColor: this.colors.bgLight,
        pressedColor: this.colors.accent,
        hoverColor: this.colors.bgLight,
        textColor: this.colors.text,
        font: '12px PingFang SC, Microsoft YaHei, sans-serif',
        borderRadius: 8,
        action: config.action,
        actionData: { view: config.view }
      });
      this.bottomButtons.push(btn);
    });
  }

  // 重新初始化底部按钮（用于窗口大小变化）
  _reinitBottomButtons() {
    this._initBottomButtons();
  }

  // 渲染统一顶部Banner
  renderBanner(player, combatPower, coefficient = 1, silverChange = null, combatPowerChange = null) {
    const { ctx, width, padding, colors, topSafeArea, avatarSize } = this;

    // 顶部安全区域留空（避开刘海屏）
    // Banner从安全区域下方开始

    // Banner背景（从安全区域下方开始）
    const bannerHeight = 50;
    const bannerY = topSafeArea;
    ctx.fillStyle = colors.bgLight;
    ctx.fillRect(0, bannerY, width, bannerHeight);

    // 左侧头像
    const avatarX = padding + 5;
    const avatarY = bannerY + bannerHeight / 2 - avatarSize / 2;

    // 头像圆形背景
    ctx.fillStyle = colors.panel;
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 头像内显示角色名首字
    ctx.fillStyle = colors.accent;
    ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(player.name.charAt(0), avatarX + avatarSize / 2, avatarY + avatarSize / 2);
    ctx.textBaseline = 'alphabetic';

    // 头像右侧两行：战力、系数
    const statsX = avatarX + avatarSize + 15;
    const centerY = bannerY + bannerHeight / 2;

    // 第一行：战力
    ctx.fillStyle = colors.power;
    ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`战力: ${formatNumber(combatPower.total)}`, statsX, centerY - 12);

    // 战力变化动画（显示在战力数值旁边）
    if (combatPowerChange && combatPowerChange.amount !== 0) {
      const elapsed = Date.now() - combatPowerChange.time;
      if (elapsed < 1500) {
        // 动画持续1.5秒
        const alpha = 1 - elapsed / 1500;
        // 增加时向上飘动，减少时向下飘动
        const offsetY = combatPowerChange.amount > 0 ? -elapsed / 15 : elapsed / 15;

        ctx.globalAlpha = alpha;
        // 绿色显示增加，红色显示减少
        ctx.fillStyle = combatPowerChange.amount > 0 ? colors.green : '#e94560';
        ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
        const prefix = combatPowerChange.amount > 0 ? '+' : '';
        ctx.fillText(`${prefix}${formatNumber(combatPowerChange.amount)}`, statsX + 70, centerY - 12 + offsetY);
        ctx.globalAlpha = 1;
      }
    }

    // 第二行：系数
    ctx.fillStyle = colors.coefficient;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`系数: ${coefficient.toFixed(1)}x`, statsX, centerY + 12);

    // 屏幕偏右：银两（带银锭图标，与头像垂直居中）
    const silverX = width / 2 + 20;

    ctx.fillStyle = colors.gold;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    // 银锭图标
    ctx.fillText('💰', silverX, centerY);
    // 银两数值
    ctx.fillText(formatNumber(player.silver), silverX + 22, centerY);

    // 银两变化动画（显示飘字 +X 或 -X）
    if (silverChange && silverChange.amount !== 0) {
      const elapsed = Date.now() - silverChange.time;
      if (elapsed < 1500) {
        // 动画持续1.5秒
        const alpha = 1 - elapsed / 1500;
        // 增加时向上飘动，减少时向下飘动
        const offsetY = silverChange.amount > 0 ? -elapsed / 15 : elapsed / 15;

        ctx.globalAlpha = alpha;
        // 绿色显示增加，红色显示减少
        ctx.fillStyle = silverChange.amount > 0 ? colors.green : '#e94560';
        ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
        // 显示在银两数值旁边
        const prefix = silverChange.amount > 0 ? '+' : '';
        ctx.fillText(`${prefix}${formatNumber(silverChange.amount)}`, silverX + 35, centerY + offsetY);
        ctx.globalAlpha = 1;
      }
    }
  }

  // 渲染人物详情弹层
  renderPlayerDetailModal(player, combatPower, equipment, martialArts) {
    const { ctx, width, height, colors } = this;

    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, width, height);

    // 弹层面板
    const panelWidth = width - 60;
    const panelHeight = 450;
    const panelX = 30;
    const panelY = (height - panelHeight) / 2 - 20;

    // 面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 玩家名
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 20px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(player.name, width / 2, panelY + 30);

    // 战力
    ctx.fillStyle = colors.power;
    ctx.font = 'bold 18px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`总战力: ${formatNumber(combatPower.total)}`, width / 2, panelY + 60);

    // 分隔线
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(panelX + 20, panelY + 75);
    ctx.lineTo(panelX + panelWidth - 20, panelY + 75);
    ctx.stroke();

    // 属性
    ctx.textAlign = 'left';
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    const attrY = panelY + 100;

    // 攻击力
    ctx.fillStyle = colors.attack;
    ctx.fillText(`攻击力: ${formatNumber(combatPower.attack)}`, panelX + 25, attrY);

    // 防御力
    ctx.fillStyle = colors.defense;
    ctx.fillText(`防御力: ${formatNumber(combatPower.defense)}`, panelX + panelWidth / 2, attrY);

    // 回避
    ctx.fillStyle = colors.dodge;
    ctx.fillText(`回避: ${formatNumber(combatPower.dodge)}`, panelX + 25, attrY + 25);

    // 根骨
    ctx.fillStyle = colors.physique;
    ctx.fillText(`根骨: ${formatNumber(combatPower.physique || 0)}`, panelX + panelWidth / 2, attrY + 25);

    // 暴击
    ctx.fillStyle = colors.crit;
    ctx.fillText(`暴击: ${combatPower.critRate || 5}%`, panelX + 25, attrY + 50);

    // 爆伤
    ctx.fillStyle = colors.critDamage;
    ctx.fillText(`爆伤: ${Math.round((combatPower.critDamage || 1.5) * 100)}%`, panelX + panelWidth / 2, attrY + 50);

    // 已装备武学标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText('已装备武学:', panelX + 25, attrY + 80);

    // 武学列表
    const maCategories = [
      { key: 'weapon', name: '兵器' },
      { key: 'fist', name: '拳脚' },
      { key: 'hidden', name: '暗器' },
      { key: 'internal', name: '内功' },
      { key: 'lightness', name: '轻功' }
    ];

    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    maCategories.forEach((cat, index) => {
      const ma = martialArts[cat.key];
      const x = panelX + 25 + (index % 2) * (panelWidth / 2 - 30);
      const y = attrY + 100 + Math.floor(index / 2) * 20;
      const maName = ma ? ma.name : '未装备';
      // 使用品质颜色
      ctx.fillStyle = ma ? (QUALITY_COLORS[ma.quality] || colors.textSecondary) : colors.textSecondary;
      ctx.fillText(`${cat.name}:${maName.substring(0, 4)}`, x, y);
    });

    // 已穿戴装备标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText('已穿戴装备:', panelX + 25, attrY + 175);

    // 装备列表 - 10个槽位
    const equipSlots = [
      { key: 'weapon', name: '兵器', icon: '⚔' },
      { key: 'fist', name: '拳掌', icon: '👊' },
      { key: 'hidden', name: '暗器', icon: '🗡' },
      { key: 'head', name: '头部', icon: '⛑' },
      { key: 'chest', name: '上身', icon: '🛡' },
      { key: 'legs', name: '下身', icon: '👖' },
      { key: 'feet', name: '脚部', icon: '👢' },
      { key: 'necklace', name: '项链', icon: '📿' },
      { key: 'ring1', name: '戒指1', icon: '💍' },
      { key: 'ring2', name: '戒指2', icon: '💍' }
    ];

    ctx.fillStyle = colors.textSecondary;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    equipSlots.forEach((slot, index) => {
      const equip = equipment[slot.key];
      const x = panelX + 25 + (index % 2) * (panelWidth / 2 - 30);
      const y = attrY + 195 + Math.floor(index / 2) * 20;
      const equipName = equip ? equip.name : '未装备';
      ctx.fillText(`${slot.icon}${equipName.substring(0, 3)}`, x, y);
    });

    // 删除存档按钮
    const deleteBtnY = panelY + panelHeight - 50;
    ctx.fillStyle = '#e94560';
    this.drawRoundedRect(panelX + 25, deleteBtnY, panelWidth - 50, 35, 8);
    ctx.fill();
    ctx.fillStyle = colors.text;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('删除存档', width / 2, deleteBtnY + 17.5);
    ctx.textBaseline = 'alphabetic';
  }

  // 检测头像点击区域
  isAvatarClicked(x, y) {
    const { padding, topSafeArea, avatarSize } = this;
    const bannerHeight = 50;
    const bannerY = topSafeArea;

    const avatarX = padding + 5;
    const avatarY = bannerY + bannerHeight / 2 - avatarSize / 2;

    // 简化的圆形点击检测
    const centerX = avatarX + avatarSize / 2;
    const centerY = avatarY + avatarSize / 2;
    const dx = x - centerX;
    const dy = y - centerY;

    return (dx * dx + dy * dy) <= (avatarSize / 2) * (avatarSize / 2);
  }

  // 检测底部导航按钮点击（使用新Button组件）
  detectBottomButtonClick(x, y) {
    if (!this.bottomButtons || this.bottomButtons.length === 0) {
      this._initBottomButtons();
    }

    for (const btn of this.bottomButtons) {
      if (btn.contains(x, y)) {
        return btn.actionData.view;
      }
    }
    return null;
  }

  // 检测关闭按钮点击
  isCloseButtonClicked(x, y, panelHeight) {
    const { width } = this;
    const closeBtnY = (this.height - panelHeight) / 2 - 20 + panelHeight + 15;
    return x >= width / 2 - 40 && x <= width / 2 + 40 && y >= closeBtnY && y <= closeBtnY + 35;
  }

  // 检测删除存档按钮点击
  isDeleteButtonClicked(x, y, panelHeight) {
    const { width, padding, height } = this;
    const panelY = (height - panelHeight) / 2 - 20;
    const deleteBtnY = panelY + panelHeight - 50;
    return x >= padding + 25 && x <= width - padding - 25 && y >= deleteBtnY && y <= deleteBtnY + 35;
  }

  // 绘制圆角矩形
  drawRoundedRect(x, y, width, height, radius) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
  }

  // 渲染小按钮
  renderSmallButton(x, y, width, height, text) {
    const { ctx, colors } = this;

    ctx.fillStyle = colors.bgLight;
    this.drawRoundedRect(x, y, width, height, 5);
    ctx.fill();

    ctx.fillStyle = colors.text;
    ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + width / 2, y + height / 2);
    ctx.textBaseline = 'alphabetic';
  }

  // 渲染底部按钮（使用新Button组件）
  renderBottomButtons(currentView) {
    const { ctx, bottomButtons, colors } = this;

    if (!this.bottomButtons || this.bottomButtons.length === 0) {
      this._initBottomButtons();
    }

    this.bottomButtons.forEach(btn => {
      const isActive = currentView === btn.actionData.view;
      // 更新激活状态颜色
      btn.normalColor = isActive ? colors.accent : colors.bgLight;
      btn._isPressed = false;
      btn._isHovered = false;
      // 渲染按钮
      btn.render(ctx);
    });
  }

  // 渲染分类标签
  renderTabs(tabs, activeTab, tabY) {
    const { ctx, width, colors } = this;
    const tabWidth = 55;
    const tabGap = 8;
    const totalTabWidth = tabWidth * tabs.length + tabGap * (tabs.length - 1);
    const tabStartX = (width - totalTabWidth) / 2;

    tabs.forEach((tab, index) => {
      const x = tabStartX + index * (tabWidth + tabGap);
      const isActive = activeTab === tab.key;

      // 标签背景
      ctx.fillStyle = isActive ? colors.accent : colors.bgLight;
      this.drawRoundedRect(x, tabY, tabWidth, 30, 5);
      ctx.fill();

      // 标签文字
      ctx.fillStyle = colors.text;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tab.name, x + tabWidth / 2, tabY + 15);
      ctx.textBaseline = 'alphabetic';
    });

    return { tabStartX, tabWidth, tabGap };
  }

  // 检测标签点击
  detectTabClick(x, y, tabs, tabY, tabStartX, tabWidth, tabGap) {
    for (let i = 0; i < tabs.length; i++) {
      const tabX = tabStartX + i * (tabWidth + tabGap);
      if (x >= tabX && x <= tabX + tabWidth && y >= tabY && y <= tabY + 30) {
        return tabs[i].key;
      }
    }
    return null;
  }

  // 渲染槽位
  renderSlot(x, y, size, name, equip, EQUIP_SLOTS) {
    const { ctx, colors } = this;

    // 槽位背景
    ctx.fillStyle = colors.bgLight;
    this.drawRoundedRect(x, y, size, size, 8);
    ctx.fill();

    // 槽位边框
    ctx.strokeStyle = equip ? (equip.quality ? colors[equip.quality] || colors.border : colors.border) : colors.border;
    ctx.lineWidth = 2;
    this.drawRoundedRect(x, y, size, size, 8);
    ctx.stroke();

    // 装备图标
    if (equip && equip.slot) {
      ctx.fillStyle = equip.quality ? (colors[equip.quality] || colors.textSecondary) : colors.textSecondary;
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      const slot = EQUIP_SLOTS[equip.slot];
      const icon = slot ? slot.icon : '?';
      ctx.fillText(icon, x + size / 2, y + size / 2 + 7);

      // 属性
      ctx.fillStyle = colors.text;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      let attrText = '';
      if (equip.attrs && equip.attrs.attack) attrText += `攻${equip.attrs.attack} `;
      if (equip.attrs && equip.attrs.defense) attrText += `防${equip.attrs.defense} `;
      if (equip.attrs && equip.attrs.dodge) attrText += `避${equip.attrs.dodge}`;
      ctx.fillText(attrText.trim(), x + size / 2, y + size + 15);
    } else {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name, x + size / 2, y + size / 2);
    }
  }

  // 更新尺寸
  resize(width, height) {
    this.width = width;
    this.height = height;
  }
}
