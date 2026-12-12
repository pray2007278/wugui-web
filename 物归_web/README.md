# 物归 · 校园失物招领（手机端 Web 原型）

这是一个纯静态的手机端 Web 原型：首页、发布、详情、认领验证、我的认领、交接完成。
数据存在浏览器 `localStorage`，不需要后端；照片只在本机预览，不会上传。

## 本地打开

在 `物归_web` 目录下执行：

```bash
python -m http.server 8000
```

然后电脑浏览器打开 `http://127.0.0.1:8000/`。
手机和电脑连同一个 Wi-Fi，手机浏览器打开 `http://电脑局域网IP:8000/`（电脑上 `ipconfig` 查 IPv4）。

> 直接双击 `index.html` 也能看，但部分浏览器会限制 `localStorage`，建议用上面的本地服务。

## 演示答案（认领验证用）

- 白色 AirPods：`小熊` / `左耳` / `A1B2`
- 钥匙串：`蓝色` / `3` / `钥匙扣`
- 蓝色围巾：`蓝色` / `操场` / `格子`
- 身份证：`0421` / `行政楼` / `卡套`

答对 2 个即通过；连续 3 次失败会提示冷却。

## 部署到公网（Vercel，推荐）

1. 注册/登录 [vercel.com](https://vercel.com)。
2. 点 **Add New → Project**，选择 **Deploy from Git**（先把本文件夹推到 GitHub），或用 Vercel CLI：
   ```bash
   npm i -g vercel
   cd 物归_web
   vercel --prod
   ```
3. 框架选 **Other**，Build Command 留空，Output Directory 填 `.`。
4. 部署完成后得到 `https://xxx.vercel.app`，手机浏览器打开即可；Safari/Chrome 可“添加到主屏幕”。

## 部署到 GitHub Pages

1. 新建仓库，把本文件夹全部文件推到 `main`。
2. 仓库 **Settings → Pages → Deploy from a branch → main / root**。
3. 地址：`https://你的用户名.github.io/仓库名/`。

## 文件说明

- `index.html`：页面骨架
- `styles.css`：手机端样式
- `app.js`：页面渲染、mock 数据、认领验证、localStorage
- `manifest.webmanifest` / `icon-*.png`：添加到主屏幕
- `vercel.json`：Vercel 静态部署配置

## 说明

这是课程设计演示原型，不是生产系统：没有真实账号、后端、图片识别和 AI 匹配；照片识别、匹配分数为预置/模拟数据。真实版本需要后端、数据库、对象存储和模型 API。
