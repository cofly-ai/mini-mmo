// 基础UI组件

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
      panel: 'rgba(22, 33, 62, 0.95)',
      border: 'rgba(233, 69, 96, 0.3)'
    };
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
    ctx.fillText(text, x + width / 2, y + height / 2 + 4);
  }

  // 渲染底部按钮
  renderBottomButtons(currentView) {
    const { ctx, width, height, padding, colors } = this;
    const btnY = height - 60;
    const btnWidth = 70;
    const gap = 10;
    const totalWidth = btnWidth * 4 + gap * 3;
    const startX = (width - totalWidth) / 2;

    const buttons = [
      { label: '武学', view: 'martialArts' },
      { label: '坊市', view: 'market' },
      { label: '江湖', view: 'main' },
      { label: '行囊', view: 'inventory' }
    ];

    buttons.forEach((btn, index) => {
      const x = startX + index * (btnWidth + gap);
      const isActive = currentView === btn.view;

      ctx.fillStyle = isActive ? colors.accent : colors.bgLight;
      this.drawRoundedRect(x, btnY, btnWidth, 40, 8);
      ctx.fill();

      ctx.fillStyle = colors.text;
      ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(btn.label, x + btnWidth / 2, btnY + 25);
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
      ctx.fillText(tab.name, x + tabWidth / 2, tabY + 20);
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
