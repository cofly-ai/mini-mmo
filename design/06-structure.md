# 6. 文件结构

```
mini-mmo/
├── game.js              # 游戏入口
├── game.json            # 配置文件
├── project.config.json  # 项目配置
├── engine.md           # UI引擎设计文档
├── design.md           # 产品设计文档
├── design/             # 设计文档章节
│   ├── 01-overview.md
│   ├── 02-system.md
│   ├── 03-gameplay.md
│   ├── 04-ui.md
│   ├── 05-platform.md
│   ├── 06-structure.md
│   ├── 07-balance.md
│   ├── 08-colors.md
│   └── 09-future.md
└── src/
    ├── main.js          # 游戏主逻辑
    ├── player.js        # 玩家数据管理
    ├── equipment.js     # 装备系统
    ├── martialArts.js   # 武学系统
    ├── industry.js      # 产业系统
    ├── ui.js            # UI渲染入口
    ├── rank.js          # 排行榜系统
    ├── utils.js         # 工具函数
    ├── data/            # 数据文件
    │   ├── travelMap.js
    │   ├── martialArtsDB.js
    │   ├── equipmentDB.js
    │   ├── affixes.js
    │   ├── talents.js
    │   └── origins.js
    ├── engine/          # UI引擎
    │   ├── viewport.js
    │   ├── base.js
    │   ├── tabViewport.js
    │   └── ...
    └── ui/              # UI组件
        ├── mainView.js
        ├── adventurePanel.js
        ├── travelPanel.js
        ├── harvestPanel.js
        ├── martialArtsView.js
        ├── marketView.js
        ├── industryView.js
        ├── inventoryView.js
        └── ...
```
