# Block Wonderland · 积木奇境

Android 3D 积木游戏，当前版本 0.8。应用内名称为橡果积木屋。

支持自由搭建、物理试玩、作品库、地面 / 天空 / 宇宙编辑和合成预览。内置儿童医院、消防车和花草地。存档保存在设备本地。

## 本地试玩

使用支持 WebGL 的 Chrome 打开 assets/index.html。Three.js 和 Cannon.js 已随项目提供，许可文件位于 assets 下。

## Windows 调试构建

1. 安装 JDK 8，将 java、javac 和 keytool 加到 PATH。
2. 把 Android SDK Build Tools 29.0.3 的内容放到仓库根目录的 android-10 文件夹中，使 android-10/aapt.exe 可用。将 Android SDK 平台的 android.jar 放在仓库根目录。
3. 在仓库根目录用 PowerShell 运行 ./build.ps1，产物为 Acorn.apk。首次构建将生成本地调试签名，覆盖安装已有版本需要使用相同签名。

Main.java 加载本地 WebView。assets/index.html 包含搭建和物理逻辑，town.js 和 realms.js 负责世界编辑，preview.js 负责合成预览，paper.js 包含自定义模型。
