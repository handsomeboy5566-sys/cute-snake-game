# 🎮 可爱贪吃蛇游戏部署指南

本项目是一个纯前端的静态网页应用，可以非常方便地部署到各种免费的静态托管服务上。

## 🚀 推荐部署方式

### 1. GitHub Pages（最简单）

如果你的代码托管在 GitHub 上：
1. 进入你的 GitHub 仓库页面
2. 点击 **Settings**（设置） -> **Pages**（页面）
3. 在 **Source** 下选择 `Deploy from a branch`
4. 在 **Branch** 下选择 `main` 分支（或你使用的分支）和 `/` (root) 目录
5. 点击 **Save**
6. 等待几分钟，GitHub 会提供一个访问链接（如 `https://username.github.io/repo-name/`）

### 2. Vercel（速度快，自动化）

1. 访问 [Vercel](https://vercel.com/) 并使用 GitHub 账号登录
2. 点击 **Add New...** -> **Project**
3. 导入你的 GitHub 仓库
4. 保持默认设置，点击 **Deploy**
5. 部署完成后即可获得访问链接

### 3. Netlify（功能丰富）

1. 访问 [Netlify](https://www.netlify.com/) 并登录
2. 点击 **Add new site** -> **Import an existing project**
3. 连接 GitHub 并选择你的仓库
4. 点击 **Deploy site**

## 🐳 Docker 部署（自托管）

如果你有自己的服务器或想使用容器化部署：

1. **构建镜像**：
   ```bash
   docker build -t cute-snake-game .
   ```

2. **运行容器**：
   ```bash
   docker run -d -p 8080:80 --name snake-game cute-snake-game
   ```

3. **访问游戏**：
   打开浏览器访问 `http://localhost:8080`（或服务器 IP）

## 🖥️ 传统服务器部署 (Nginx/Apache)

只需将项目中的所有文件（`index.html`, `style.css`, `game.js`）上传到 Web 服务器的根目录（如 `/var/www/html`）即可。

### Nginx 配置示例：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /path/to/your/project;
        index index.html;
    }
}
```
