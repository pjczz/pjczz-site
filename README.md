# Pjczz 个人站（React + Java Spring Boot）

一个面向长期扩展设计的模块化个人站点，当前包含 **博客**、**收藏网站导航站** 与 **在线工具站** 三大核心模块。

## 功能特性

- **博客模块（已迁移老服务器文章）**
  - 已从老服务器 `101.37.14.121` 自动提取并导入历史文章（含《AI时代一个中级菜鸡前端的思考》《micro微前端调研》《ellipsis如何判断是否触发》《ES6 语法笔记》等 6 篇文章）。
  - 支持分类筛选、标签检索、关键词搜索、置顶、阅读计数、Markdown 渲染与在线写作/编辑/删除。
- **网站导航站（支持随时添加网站）**
  - 按分类分组展示常用收藏网站，自动解析网站 Favicon（加载失败时优雅降级为首字母头像）。
  - 支持新增网站（可选择已有分类或直接新建分类）、编辑、删除、置顶、搜索与访问次数统计。
- **在线工具站**
  - 内置 8 个开箱即用的本地工具：JSON 格式化/压缩、时间戳转换、Base64 编解码、URL 编解码、UUID/随机密码生成、正则测试器、颜色格式转换、文本统计与转换。
  - 通过 `frontend/src/modules/tools/registry.ts` 注册扩展新工具。
- **易于扩展的模块化架构**
  - 后端按业务域分包：`com.pjczz.site.module.{blog,bookmark,site}`。
  - 前端通过 `frontend/src/config/modules.ts` 集中管理导航与模块，后续扩展相册、项目集、健身记录等模块无需改动核心框架。

## 技术栈

- **前端**：React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + React Router 7 + Lucide Icons
- **后端**：Java 17 + Spring Boot 3.4 + Spring Data JPA + H2（本地零配置持久化文件库）/ MySQL（生产配置就绪）

## 本地快速启动

### 1. 启动后端（端口 `8080`）

```bash
cd backend
mvn spring-boot:run
```

> 首次启动会自动创建 `./data/pjczz_site` 本地持久化数据库，并自动导入老服务器迁移的 6 篇博客文章与默认导航收藏。
>
> 生产环境切换 MySQL：
> ```bash
> java -jar target/pjczz-site-backend-1.0.0.jar --spring.profiles.active=prod \
>   --DB_URL="jdbc:mysql://127.0.0.1:3306/pjczz_site?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai" \
>   --DB_USER=root --DB_PASS=your_password
> ```

### 2. 启动前端（端口 `5173`）

```bash
cd frontend
npm install
npm run dev
```

打开浏览器访问 `http://localhost:5173` 即可使用（Vite 已配置 `/api` 代理至 `http://localhost:8080`）。
