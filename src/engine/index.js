// UI Engine - 主入口文件

// 导入内部组件
import { Container } from './layout.js';
import { EventManager, EventType } from './event.js';
import { TweenManager } from './tween.js';
import { ParticleSystem } from './particle.js';

// 导出所有组件
export { BaseComponent } from './base.js';
export { Button } from './button.js';
export { TextBlock } from './textBlock.js';
export { TabView } from './tabView.js';
export { ListView } from './listView.js';
export { ProgressBar } from './progressBar.js';
export { ScrollView } from './scrollView.js';
export { HBox, VBox, Container } from './layout.js';
export { Image, Icon } from './image.js';
export { TreeView, TreeItem } from './treeView.js';
export { Panel, Modal, Dialog } from './panel.js';
export { TablePanel } from './tablePanel.js';
export { Sprite, SpriteAnimation } from './sprite.js';
export { Viewport, Scene } from './viewport.js';

// 导出事件系统
export { EventType, UIEvent, EventManager, EventEmitter } from './event.js';

// 导出动画系统
export { Easing, Tween, TweenManager } from './tween.js';

// 导出粒子系统
export { Particle, Emitter, ParticleSystem } from './particle.js';

// 版本信息
export const VERSION = '1.0.0';
export const ENGINE_NAME = 'WuXia UI Engine';

// 默认颜色主题
export const DEFAULT_THEME = {
  // 背景色
  bg: '#1a1a2e',
  bgLight: '#16213e',
  bgDark: '#0f0f1a',

  // 文字色
  text: '#ffffff',
  textSecondary: '#8892b0',

  // 强调色
  accent: '#e94560',
  accentLight: '#ff6b6b',

  // 功能色
  green: '#5fb344',
  gold: '#f59e0b',
  purple: '#a855f7',
  pink: '#ff69b4',

  // 属性色
  attack: '#e94560',
  defense: '#3b9dfe',
  dodge: '#5fb344',
  physique: '#00ffe1',
  crit: '#ffae00',
  critDamage: '#fff200',
  power: '#a855f7',
  coefficient: '#ff69b4',

  // 面板色
  panel: 'rgba(22, 33, 62, 0.95)',
  border: 'rgba(233, 69, 96, 0.3)'
};

// UIEngine 主类 - 游戏UI核心组件
//
// 功能:
// - 管理所有游戏视图(Viewport)
// - 处理用户输入事件
// - 管理动画系统
// - 统一渲染循环
export class UIEngine {
  constructor(canvasOrCtx, widthOrOptions, height) {
    // 兼容两种构造方式:
    // 1. UIEngine(canvas) - 纯UI引擎方式
    // 2. UIEngine(ctx, width, height) - 兼容现有架构，供UIManager继承使用

    let canvas = null;
    let ctx = null;
    let width = 800;
    let height = 600;

    if (typeof canvasOrCtx === 'object') {
      if (canvasOrCtx.getContext) {
        // 方式1: canvas对象
        canvas = canvasOrCtx;
        ctx = canvas.getContext('2d');
        width = canvas.width || 800;
        height = canvas.height || 600;
      } else {
        // 方式2: ctx对象，第二个参数是width，第三个是height
        ctx = canvasOrCtx;
        width = widthOrOptions || 800;
        height = height || 600;
      }
    }

    this.canvas = canvas;
    this.ctx = ctx;
    this.width = width;
    this.height = height;

    // 根容器
    this.root = new Container({
      x: 0,
      y: 0,
      width: this.width,
      height: this.height,
      backgroundColor: DEFAULT_THEME.bg
    });

    // 事件管理器
    this.eventManager = new EventManager();

    // 主题
    this.theme = { ...DEFAULT_THEME };

    // 动画系统
    this.tweenManager = new TweenManager();
    this.particleSystem = new ParticleSystem();

    // 视图管理
    this.views = {};           // 所有视图 { name: Viewport }
    this.currentView = null;   // 当前显示的视图
    this.currentViewName = ''; // 当前视图名称

    // 交互回调
    this.onInteraction = null; // 点击交互回调 (action) => void

    // 动画帧
    this.lastTime = 0;
    this.running = false;

    // 绑定事件（仅在有canvas时）
    if (canvas && canvas.addEventListener) {
      this._bindEvents();
    }
  }

  // 注册视图
  registerView(name, view) {
    this.views[name] = view;
    // 如果没有当前视图，默认设为第一个
    if (!this.currentView) {
      this.setCurrentView(name);
    }
    return this;
  }

  // 批量注册视图
  registerViews(viewMap) {
    for (const [name, view] of Object.entries(viewMap)) {
      this.registerView(name, view);
    }
    return this;
  }

  // 设置当前视图
  setCurrentView(name) {
    if (this.views[name]) {
      this.currentViewName = name;
      this.currentView = this.views[name];
      // 设置渲染上下文
      if (this.currentView.setContext) {
        this.currentView.setContext(this.ctx, this.width, this.height);
      }
    }
    return this;
  }

  // 获取当前视图
  getCurrentView() {
    return this.currentView;
  }

  // 获取视图
  getView(name) {
    return this.views[name];
  }

  // 设置渲染上下文（兼容游戏架构）
  setContext(ctx, width, height) {
    this.ctx = ctx;
    if (width) this.width = width;
    if (height) this.height = height;

    // 同时更新当前视图的上下文
    if (this.currentView && this.currentView.setContext) {
      this.currentView.setContext(ctx, width, height);
    }
  }

  // 绑定Canvas事件
  _bindEvents() {
    // 检查是否支持浏览器事件（小游戏环境不支持）
    if (typeof this.canvas.getBoundingClientRect !== 'function') {
      return; // 小游戏环境不需要这些事件
    }

    // 点击事件
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleClick(x, y);
    });

    // 鼠标移动事件
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleMouseMove(x, y);
    });

    // 鼠标按下事件
    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleMouseDown(x, y);
    });

    // 鼠标释放事件
    this.canvas.addEventListener('mouseup', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleMouseUp(x, y);
    });

    // 鼠标离开事件
    this.canvas.addEventListener('mouseleave', () => {
      this._handleMouseLeave();
    });
  }

  // 处理点击 - 分发给当前视图
  _handleClick(x, y) {
    // 优先让当前视图处理点击
    if (this.currentView && this.currentView.handleClick) {
      const result = this.currentView.handleClick(x, y);
      if (result) {
        this.eventManager.emit(EventType.CLICK, result);
        // 触发交互回调
        if (this.onInteraction) {
          this.onInteraction(result);
        }
        return;
      }
    }

    // 然后让根容器处理
    const result = this.root.handleClick(x, y);
    if (result) {
      this.eventManager.emit(EventType.CLICK, result);
      if (this.onInteraction) {
        this.onInteraction(result);
      }
    }
  }

  // 处理鼠标移动
  _handleMouseMove(x, y) {
    this.root.handleMouseMove(x, y);
  }

  // 处理鼠标按下
  _handleMouseDown(x, y) {
    const result = this.root.handleMouseDown(x, y);
    if (result) {
      this.eventManager.emit(EventType.MOUSEDOWN, result);
    }
  }

  // 处理鼠标释放
  _handleMouseUp(x, y) {
    const result = this.root.handleMouseUp(x, y);
    if (result) {
      this.eventManager.emit(EventType.MOUSEUP, result);
    }
  }

  // 处理鼠标离开
  _handleMouseLeave() {
    // 清除所有悬停状态
  }

  // 添加根容器子控件
  addChild(child) {
    this.root.addChild(child);
  }

  // 移除根容器子控件
  removeChild(child) {
    this.root.removeChild(child);
  }

  // 开始渲染循环
  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this._loop();
  }

  // 停止渲染循环
  stop() {
    this.running = false;
  }

  // 渲染循环
  _loop() {
    if (!this.running) return;

    const currentTime = performance.now();
    const dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // 更新
    this.update(dt);

    // 渲染
    this.render();

    // 请求下一帧
    requestAnimationFrame(() => this._loop());
  }

  // 更新
  update(dt) {
    const dtMs = dt * 1000;
    this.tweenManager.update(dtMs);
    this.particleSystem.update(dtMs);

    // 更新当前视图
    if (this.currentView && this.currentView.update) {
      this.currentView.update(dt);
    }

    this.root.update(dt);
  }

  // 渲染（无数据版本）
  render() {
    // 清空画布
    this.ctx.fillStyle = this.theme.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 渲染粒子
    this.particleSystem.render(this.ctx);

    // 渲染当前视图
    if (this.currentView) {
      this.currentView.render(this.ctx);
    }

    // 渲染根容器
    this.root.render(this.ctx);
  }

  // 渲染（带数据版本）- 供游戏调用
  renderWithData(viewData) {
    // 清空画布
    this.ctx.fillStyle = this.theme.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 渲染粒子
    this.particleSystem.render(this.ctx);

    // 渲染当前视图（传入游戏数据）
    // 确保 currentView 及子组件有 ctx
    this._ensureContext(this.currentView);

    try {
      this.currentView.render(viewData);
    } catch (e) {
      console.error('Render error:', e);
    }

    // 渲染根容器
    this.root.render(this.ctx);
  }

  // 递归确保所有子组件有 ctx
  _ensureContext(component) {
    if (!component) return;
    // 确保总是有 ctx（即使之前是 null）
    if (this.ctx) {
      component.ctx = this.ctx;
    }
    if (component.children) {
      for (const child of component.children) {
        this._ensureContext(child);
      }
    }
  }

  // 调整尺寸
  resize(width, height) {
    this.width = width;
    this.height = height;
    if (this.canvas) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.root.setSize(width, height);

    // 更新所有视图的尺寸
    for (const view of Object.values(this.views)) {
      if (view.resize) {
        view.resize(width, height);
      }
    }
  }

  // 添加事件监听
  on(type, handler) {
    this.eventManager.on(type, handler);
  }

  // 移除事件监听
  off(type, handler) {
    this.eventManager.off(type, handler);
  }
}
