# Block Wonderland · 积木奇境

Android 3D 积木游戏，当前版本 0.16。应用内名称为橡果积木屋。

支持自由搭建、物理试玩、作品库、地面 / 天空 / 宇宙编辑和合成预览。内置儿童医院、消防车和花草地。存档保存在设备本地。

## 本地试玩

使用支持 WebGL 的 Chrome 打开 assets/index.html。Three.js 和 Cannon.js 已随项目提供，许可文件位于 assets 下。

## Windows 调试构建

1. 安装 JDK 8，将 java、javac 和 keytool 加到 PATH。
2. 把 Android SDK Build Tools 29.0.3 的内容放到仓库根目录的 android-10 文件夹中，使 android-10/aapt.exe 可用。将 Android SDK 平台的 android.jar 放在仓库根目录。
3. 在仓库根目录用 PowerShell 运行 ./build.ps1，产物为 Acorn.apk。首次构建将生成本地调试签名，覆盖安装已有版本需要使用相同签名。

Main.java 加载本地 WebView。assets/index.html 包含搭建和物理逻辑，town.js 和 realms.js 负责世界编辑，preview.js 负责合成预览，paper.js 包含自定义模型。

## 双人比赛

进入世界，点“双人比赛”。消防车与蓝色小车同屏轮流摇骰子，先到或超过终点获胜。默认 28 格，也可以点击相邻空格自铺 8 到 36 格路线。开赛时保存路线。比赛不会改写世界存档。

医院、大树、船前进两格，消防车前进三格，水塘后退两格，路口或信号灯暂停一轮，小车使下一次步数翻倍，小花草地可再摇一次。按建筑位置分配附近格子，只有停留触发，额外移动不连锁。退出比赛不保存对局。

浏览器冒烟测试需要本机 Chrome 和 playwright-core。运行 npm install --no-save playwright-core 后执行 node race-test.cjs。
## 0.16 编辑与运行

启动后先选择或新建世界。宽度可选 64、128、256，高度基准可调 0 到 128。旧世界沿用 64。共享作品库和自制积木，比赛路线按世界保存。

- 在搭建页打开造积木，逐层点选 5×5 格，最多 16 层。支持向上复制、等轴预览和六种预设。
- 选中模型后按轴微调 0.25 格。多选后从工具箱复制、组合、解组、锁定。组合与缩放围绕当前选中件。
- 画笔可连续铺设地块，点运行观看小镇。道路车辆沿相邻道路往返，未接入公路的独立车辆短距离演示，人物和建筑有循环动画。停止后位置复原。
- IndexedDB 存放世界内容、路线、模型和自制形状。世界索引和设置沿用 localStorage。选择世界页的本机备份可恢复为副本，卸载或清理应用数据会移除备份。
- 使用 Chrome 和 playwright-core 运行 node worlds-test.cjs、node studio-test.cjs 和 node race-test.cjs。

