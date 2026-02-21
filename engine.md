# UI 引擎模块设计文档

基于 Canvas 2D 渲染的游戏 UI 引擎，提供常用控件封装。

## 1. 模块概述

UI 引擎模块提供游戏界面所需的常用控件。所有控件继承自基类 `BaseComponent`，支持事件处理、样式定制和布局管理。

## 2. 核心类设计

```
UIEngine/
├── index.js            # 主入口，UIEngine 类
├── base.js            # 基类 BaseComponent
├── button.js          # 按钮控件
├── textBlock.js       # 文本控件
├── tabView.js         # 标签页视图
├── listView.js        # 列表视图
├── treeView.js        # 树形视图
├── tablePanel.js      # 表格面板
├── scrollView.js      # 滚动视图
├── progressBar.js     # 进度条
├── image.js           # 图片和图标
├── panel.js           # 面板和模态框
└── layout.js         # 布局容器
```

## 3. 视口 Viewport（场景视图基类）

所有游戏场景视图都应继承自 `Viewport` 类，建立统一的组件管理规范。

### 设计规范

```
1. 所有游戏视图(Scene)都应继承自 Viewport
2. 所有子控件都应通过 addChild() 方法添加
3. 事件处理通过组件的 contains 方法检测
4. 渲染时自动渲染所有子控件
```

### Viewport API

```javascript
class Viewport extends Container {
  constructor(options) {
    this.name = options.name || 'viewport';  // 视图名称
    this.visible = true;                      // 是否可见
    this.enabled = true;                      // 是否启用
    this.scrollOffset = { x: 0, y: 0 };      // 滚动偏移
  }

  // 设置渲染上下文
  setContext(ctx, width, height)

  // 渲染视口内容（子类重写）
  renderContent(ctx)

  // 处理点击事件
  handleClick(x, y)

  // 处理滚动
  handleScroll(deltaY)

  // 获取子控件
  getChild(name)

  // 清除所有子控件
  clearChildren()

  // 启用/禁用视口
  setEnabled(enabled)

  // 显示/隐藏视口
  setVisible(visible)
}
```

### 使用示例

```javascript
import { Viewport, Button, TextBlock } from '../engine';

// 创建游戏场景视图
class MainView extends Viewport {
  constructor(ctx, width, height) {
    super({ name: 'main', width, height });
    this.ctx = ctx;

    // 通过 addChild 添加子控件
    this.title = new TextBlock({
      name: 'title',
      x: 100, y: 50,
      text: '主界面'
    });
    this.addChild(this.title);

    // 添加按钮
    this.challengeBtn = new Button({
      name: 'challengeBtn',
      x: 100, y: 100,
      width: 200, height: 40,
      text: '挑战',
      action: 'challenge'
    });
    this.addChild(this.challengeBtn);
  }

  // 渲染内容
  renderContent(ctx) {
    // 绘制背景等
  }

  // 处理点击
  handleClick(x, y) {
    const result = super.handleClick(x, y);
    if (result && result.action) {
      return result.action;
    }
    return null;
  }
}
```

## 4. 基类 BaseComponent

所有 UI 控件继承以下属性和方法：

```javascript
class BaseComponent {
  // 属性
  x, y, width, height       // 位置和尺寸
  visible                    // 是否可见
  enabled                    // 是否启用
  backgroundColor           // 背景色
  borderColor               // 边框色
  borderWidth               // 边框宽度
  padding                   // 内边距
  margin                    // 外边距
  opacity                   // 透明度 (0-1)
  rotation                  // 旋转角度
  zIndex                    // 层级

  // 方法
  render(ctx)               // 渲染方法
  update(dt)                // 更新方法
  contains(x, y)            // 检测点是否在控件范围内
  onClick(handler)          // 点击事件
  onHover(handler)          // 悬停事件
  setPosition(x, y)         // 设置位置
  setSize(width, height)    // 设置尺寸
}
```

## 5. 控件详细设计

### 4.1 Button (按钮)

```javascript
class Button extends BaseComponent {
  // 属性
  text                      // 按钮文字
  textColor                 // 文字颜色
  font                      // 字体
  icon                      // 图标 (可选)
  state                     // 状态: normal | pressed | disabled | hover

  // 样式
  normalColor               // 正常状态背景色
  pressedColor              // 按下状态背景色
  hoverColor                // 悬停状态背景色
  disabledColor             // 禁用状态背景色
  borderRadius              // 圆角

  // 方法
  setText(text)             // 设置按钮文字
  setIcon(icon)             // 设置图标
  setState(state)           // 设置状态
}
```

**渲染效果**：
- 圆角矩形背景
- 文字居中显示
- 点击时有颜色反馈
- 禁用状态显示灰色

### 4.2 TextBlock (文本)

```javascript
class TextBlock extends BaseComponent {
  // 属性
  text                      // 文本内容
  color                     // 文字颜色
  font                      // 字体 (如 "14px PingFang SC")
  textAlign                 // 对齐方式: left | center | right
  verticalAlign             // 垂直对齐: top | middle | bottom
  maxWidth                  // 最大宽度 (超出自动换行)
  lineHeight                // 行高
  wordWrap                  // 是否自动换行
  overflow                  // 溢出处理: visible | hidden | ellipsis

  // 方法
  setText(text)             // 设置文本
  setColor(color)           // 设置颜色
  setFont(font)             // 设置字体
  measureText(ctx)          // 测量文本尺寸
}
```

### 4.3 TabView (标签页)

```javascript
class TabView extends BaseComponent {
  // 属性
  tabs                      // 标签数组 [{id, title, icon}]
  activeTab                 // 当前激活的标签ID
  tabPosition               // 标签位置: top | bottom
  tabHeight                 // 标签栏高度

  // 样式
  tabBgColor               // 标签背景色
  activeTabBgColor         // 激活标签背景色
  tabTextColor             // 标签文字颜色
  activeTabTextColor       // 激活标签文字颜色

  // 子控件
  contentPanel              // 内容面板容器

  // 方法
  addTab(id, title, icon)  // 添加标签
  removeTab(id)            // 移除标签
  setActiveTab(id)         // 激活标签
  getActiveTab()           // 获取当前激活标签
  onTabChange(handler)     // 标签切换事件
}
```

### 4.4 TablePanel (表格面板)

```javascript
class TablePanel extends BaseComponent {
  // 属性
  columns                   // 列配置 [{width, title, align}]
  rows                      // 行数据
  rowHeight                 // 行高
  headerHeight              // 表头高度
  showHeader                // 是否显示表头

  // 样式
  headerBgColor            // 表头背景色
  rowBgColor               // 行背景色 (交替)
  rowAltBgColor            // 交替行背景色
  gridColor                // 网格线颜色
  gridWidth                // 网格线宽度

  // 方法
  setColumns(columns)      // 设置列配置
  setRows(rows)            // 设置行数据
  addRow(row)              // 添加行
  removeRow(index)         // 移除行
  getCell(row, col)        // 获取单元格
  setCell(row, col, value) // 设置单元格值
}
```

### 4.5 ListView (列表视图)

```javascript
class ListView extends BaseComponent {
  // 属性
  items                     // 列表项数据
  itemHeight                // 项高度
  itemRenderer              // 项渲染器 (函数)
  selectedIndex             // 选中的索引
  multiSelect               // 是否支持多选
  selectedItems             // 选中的项集合

  // 滚动
  scrollY                   // 滚动位置
  maxScrollY                // 最大滚动位置
  scrollSpeed               // 滚动速度

  // 事件
  onItemClick(handler)      // 项点击事件
  onItemSelect(handler)     // 项选中事件
  onScroll(handler)         // 滚动事件

  // 方法
  setItems(items)           // 设置列表项
  addItem(item)             // 添加项
  removeItem(index)         // 移除项
  scrollTo(index)           // 滚动到指定项
  scrollToTop()             // 滚动到顶部
  scrollToBottom()          // 滚动到底部
  clearSelection()          // 清除选择
}
```

### 4.6 ListItem (列表项)

```javascript
class ListItem extends BaseComponent {
  // 属性
  data                      // 绑定的数据
  index                     // 索引
  selected                  // 是否选中
  hover                     // 是否悬停

  // 样式
  selectedBgColor          // 选中背景色
  hoverBgColor             // 悬停背景色

  // 子控件
  icon                      // 图标组件
  title                     // 标题文本
  subtitle                  // 副标题文本
  accessory                 // 附件 (如箭头、复选框)

  // 方法
  setData(data)            // 设置数据
  setSelected(selected)    // 设置选中状态
}
```

### 4.7 TreeView (树形视图)

```javascript
class TreeView extends BaseComponent {
  // 属性
  root                      // 根节点
  expandedNodes             // 展开的节点集合
  indent                    // 缩进距离
  nodeHeight                // 节点高度

  // 样式
  nodeIconColor            // 节点图标颜色
  expandIcon               // 展开图标
  collapseIcon             // 收起图标
  selectedBgColor          // 选中背景色
  hoverBgColor             // 悬停背景色

  // 事件
  onNodeClick(handler)     // 节点点击事件
  onNodeExpand(handler)    // 节点展开事件
  onNodeCollapse(handler)  // 节点收起事件

  // 方法
  setRoot(root)            // 设置根节点
  expandNode(node)         // 展开节点
  collapseNode(node)       // 收起节点
  toggleNode(node)         // 切换节点状态
  getExpandedNodes()       // 获取展开的节点
}
```

### 4.8 TreeItem (树形项)

```javascript
class TreeItem extends BaseComponent {
  // 属性
  data                      // 节点数据
  children                  // 子节点数组
  depth                     // 深度
  expanded                  // 是否展开
  selected                  // 是否选中

  // 子控件
  expandIcon                // 展开/收起图标
  icon                      // 节点图标
  label                     // 节点标签
  checkbox                  // 复选框 (可选)

  // 方法
  addChild(child)           // 添加子节点
  removeChild(child)        // 移除子节点
  setExpanded(expanded)     // 设置展开状态
  setSelected(selected)     // 设置选中状态
  getChildren()            // 获取子节点
}
```

### 4.9 ScrollView (滚动视图)

```javascript
class ScrollView extends BaseComponent {
  // 属性
  content                   // 内容组件
  scrollX                   // 水平滚动位置
  scrollY                   // 垂直滚动位置
  maxScrollX                // 最大水平滚动
  maxScrollY                // 最大垂直滚动

  // 滚动条
  showScrollBar            // 是否显示滚动条
  scrollBarWidth           // 滚动条宽度
  scrollBarColor           // 滚动条颜色

  // 事件
  onScroll(handler)         // 滚动事件

  // 方法
  scrollTo(x, y)            // 滚动到指定位置
  scrollBy(deltaX, deltaY) // 滚动指定增量
  setContent(content)       // 设置内容
}
```

### 4.10 ProgressBar (进度条)

```javascript
class ProgressBar extends BaseComponent {
  // 属性
  value                     // 当前值
  min                       // 最小值
  max                       // 最大值
  direction                 // 方向: horizontal | vertical

  // 样式
  trackColor               // 轨道颜色
  progressColor            // 进度颜色
  borderRadius              // 圆角

  // 方法
  setValue(value)           // 设置值
  setProgress(percent)      // 设置百分比 (0-100)
  getValue()                // 获取当前值
  getPercent()             // 获取百分比
}
```

## 6. 布局系统

### 5.1 布局容器

```javascript
// 水平布局
class HBox extends BaseComponent {
  gap                       // 元素间距
  align                     // 对齐方式: top | middle | bottom
  justify                   // 主轴分布: start | center | end | space-between
}

// 垂直布局
class VBox extends BaseComponent {
  gap                       // 元素间距
  align                     // 对齐方式: left | center | right
  justify                   // 主轴分布: start | center | end | space-between
}

// 绝对定位
class Container extends BaseComponent {
  // 子控件使用 x, y 绝对定位
}
```

## 7. 事件系统

```javascript
// 事件类型
const EventType = {
  CLICK: 'click',
  HOVER: 'hover',
  CHANGE: 'change',
  SCROLL: 'scroll',
  KEYDOWN: 'keydown',
  KEYUP: 'keyup',
  FOCUS: 'focus',
  BLUR: 'blur'
};

// 事件处理
component.on(EventType.CLICK, (event) => {
  console.log('Clicked at:', event.x, event.y);
});

// 事件冒泡
event.stopPropagation()      // 停止冒泡
event.preventDefault()      // 阻止默认行为
```

## 8. UIEngine 核心组件

UIEngine 是整个游戏 UI 的核心组件，负责管理所有视图、处理用户输入和渲染循环。

### 主要功能

| 功能 | 说明 |
|------|------|
| 视图管理 | 注册、切换、获取游戏视图 |
| 事件处理 | 统一处理点击、触摸、鼠标事件 |
| 动画系统 | 管理 Tween 和 Particle 系统 |
| 渲染循环 | 统一的更新和渲染循环 |
| 尺寸调整 | 响应窗口大小变化 |

### UIEngine API

```javascript
// 创建 UIEngine
const uiEngine = new UIEngine(canvas, {
  theme: { ... },  // 自定义主题
  backgroundColor: '#1a1a2e'
});

// 注册视图
uiEngine.registerView('main', mainView);
uiEngine.registerView('martialArts', martialArtsView);

// 批量注册
uiEngine.registerViews({
  main: mainView,
  martialArts: martialArtsView,
  industry: industryView,
  inventory: inventoryView
});

// 设置当前视图
uiEngine.setCurrentView('main');

// 设置交互回调
uiEngine.onInteraction = (action) => {
  // 处理游戏交互
  game.handleInteraction(action);
};

// 开始渲染循环
uiEngine.start();

// 渲染（带游戏数据）
uiEngine.renderWithData(viewData);

// 切换视图
uiEngine.setCurrentView('martialArts');

// 调整尺寸
uiEngine.resize(newWidth, newHeight);
```

### 设计规范

```
1. 所有游戏视图都应继承自 Viewport
2. 使用 addChild() 添加子控件
3. 交互回调统一通过 onInteraction 处理
4. 渲染使用 renderWithData(viewData) 方法
```

## 9. 使用示例

```javascript
// 创建带标签页的界面
const tabView = new TabView({
  x: 0, y: 60,
  width: 400, height: 600,
  tabs: [
    { id: 'weapon', title: '兵器', icon: '⚔' },
    { id: 'fist', title: '拳脚', icon: '👊' },
    { id: 'hidden', title: '暗器', icon: '🗡' }
  ]
});

// 创建列表视图
const listView = new ListView({
  x: 20, y: 100,
  width: 150, height: 400,
  itemHeight: 50,
  itemRenderer: (item, index) => ({
    icon: item.icon,
    title: item.name,
    subtitle: item.desc
  })
});

// 创建按钮
const upgradeBtn = new Button({
  x: 280, y: 400,
  width: 80, height: 32,
  text: '升级',
  onClick: () => handleUpgrade()
});
```

## 9. 补间动画系统

```javascript
// 缓动函数
import { Easing, Tween, TweenManager } from './tween.js';

const tweenManager = new TweenManager();

// 创建补间动画
const tween = tweenManager.create(sprite, {
  to: { x: 200, y: 100, alpha: 1 },
  duration: 1000,
  easing: Easing.quadOut,
  delay: 0,
  repeat: 0,
  yoyo: false
}).play();

// 快捷方法
tweenManager.to(sprite, { x: 200, y: 100 }, 1000, Easing.elasticOut);

// 监听事件
tween.on('complete', () => {
  console.log('Animation complete!');
});

tween.on('update', ({ progress, target }) => {
  console.log(`Progress: ${progress * 100}%`);
});
```

### 缓动函数

| 函数 | 描述 |
|------|------|
| linear | 线性 |
| quadIn/quadOut/quadInOut | 二次 |
| cubicIn/cubicOut/cubicInOut | 三次 |
| sineIn/sineOut/sineInOut | 正弦 |
| expoIn/expoOut/expoInOut | 指数 |
| circIn/circOut/circInOut | 圆 |
| backIn/backOut/backInOut | 回退 |
| elasticIn/elasticOut/elasticInOut | 弹性 |
| bounceIn/bounceOut/bounceInOut | 弹跳 |

## 10. 粒子系统

```javascript
import { Particle, Emitter, ParticleSystem } from './particle.js';

const particleSystem = new ParticleSystem();

// 创建发射器
const emitter = particleSystem.createEmitter({
  x: 100,
  y: 100,
  particleCount: 50,
  emissionRate: 20,
  minLife: 500,
  maxLife: 1000,
  minSize: 5,
  maxSize: 10,
  colors: ['#ff0000', '#ff8800', '#ffff00'],
  startColors: ['#ff0000', '#ff8800'],
  endColors: ['#880000', '#444400'],
  gravity: 100,
  friction: 0.95
});

// 快捷效果
particleSystem.explode(200, 200, {
  count: 30,
  colors: ['#ffcc00', '#ff6600', '#ff0000'],
  speed: 150
});

particleSystem.fire(150, 300);
particleSystem.smoke(150, 350);

// 在游戏循环中更新和渲染
function gameLoop(dt) {
  particleSystem.update(dt);
  particleSystem.render(ctx);
}
```

### Emitter 配置

| 属性 | 描述 | 默认值 |
|------|------|--------|
| x, y | 发射位置 | 0, 0 |
| emissionRate | 每秒发射数量 | 10 |
| particleCount | 最大粒子数 | 100 |
| minLife, maxLife | 粒子生命周期(毫秒) | 500, 1000 |
| minSize, maxSize | 粒子尺寸范围 | 5, 10 |
| minSpeed, maxSpeed | 粒子速度范围 | 50, 100 |
| speedAngle | 发射角度(弧度) | 0 |
| speedAngleRange | 角度范围 | Math.PI * 2 |
| colors | 粒子颜色数组 | ['#ffffff'] |
| gravity | 重力加速度 | 0 |
| friction | 摩擦系数 | 1 |

## 11. 精灵和动画

```javascript
import { Sprite, SpriteAnimation } from './sprite.js';

// 使用精灵图
const player = new SpriteAnimation({
  x: 100,
  y: 100,
  width: 64,
  height: 64,
  imageSrc: 'player.png',
  frameWidth: 64,
  frameHeight: 64,
  totalFrames: 8,
  columns: 4,
  frameTime: 100,
  loop: true
});

// 播放控制
player.play();
player.puse();
player.stop();
player.gotoFrame(0);
player.playBackward();

// 变换
player.scaleX = 2;
player.scaleY = 2;
player.rotation = 45;
player.flipX = true;
```

### Sprite 类

| 属性 | 描述 |
|------|------|
| frames | 帧数组 [{x, y, width, height}] |
| currentFrame | 当前帧索引 |
| frameTime | 每帧时间(毫秒) |
| playing | 是否播放 |
| loop | 是否循环 |
| scaleX, scaleY | 缩放 |
| rotation | 旋转角度 |
| flipX, flipY | 镜像 |

| 方法 | 描述 |
|------|------|
| play() | 播放 |
| pause() | 暂停 |
| stop() | 停止 |
| nextFrame() | 下一帧 |
| gotoFrame(n) | 跳到指定帧 |
| playBackward() | 倒放 |
| setFrameRate(fps) | 设置帧率 |
| setLoop(loop) | 设置循环 |
