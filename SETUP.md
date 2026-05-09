# 本地启动指南

第一次在新机器上跑这个项目，按这 4 步走。每一步独立，遇到错误先看对应小节的"踩坑记录"。

## 前置依赖

- Node.js 16+ （建议 18 LTS）
- 网络能连 fastdl.mongodb.org（下载 MongoDB 安装包）

## 步骤 1：安装并启动 MongoDB

项目数据库用本地 MongoDB（`.env` 里写死 `mongodb://127.0.0.1:27017/airModel`）。

### Apple Silicon (M 系列芯片)

```bash
mkdir -p ~/mongodb ~/mongodb-data ~/mongodb-logs
cd ~/mongodb
curl -fsSL -o mongodb.tgz "https://fastdl.mongodb.org/osx/mongodb-macos-arm64-7.0.14.tgz"
tar -xzf mongodb.tgz --strip-components=1
./bin/mongod --dbpath ~/mongodb-data --logpath ~/mongodb-logs/mongod.log --fork --bind_ip 127.0.0.1
```

### Intel Mac

把 URL 里的 `arm64` 换成 `x86_64`，其他相同。

### 验证

```bash
lsof -iTCP:27017 -sTCP:LISTEN
```

看到 `mongod` 进程在监听就 OK。

### 重启电脑后

MongoDB 不会自动启动，重新跑：

```bash
~/mongodb/bin/mongod --dbpath ~/mongodb-data --logpath ~/mongodb-logs/mongod.log --fork --bind_ip 127.0.0.1
```

要做开机自启请配 LaunchAgent（不在本指南范围）。

---

## 步骤 2：启动后端

```bash
cd web/web-server
npm install      # 第一次跑
npm start        # 监听 3005
```

### 验证

```bash
curl "http://localhost:3005/webapi/product/list?pageSize=1"
```

返回 `{"ActionType":"OK", ...}` 就 OK。

### 踩坑记录

- **`MongoDB连接断开 / ECONNREFUSED 27017`**：步骤 1 的 mongod 没起。
- **`Redis连接错误，验证码功能将使用模拟模式`**：可忽略，项目自动降级，不影响主流程（仅短信验证码功能受影响）。
- **`node-dev: Permission denied`**：用 `npm start`（直接走 node），不要用 `npm run dev`。

---

## 步骤 3：导入种子数据

新装的 MongoDB 是空库，API 会返回空列表，前端的"每日推荐 / 热销榜 / 精选"会一直转骨架。

```bash
cd web/web-server
node import-data.js
```

期望输出：

```
imported users.json     -> users:    3 docs
imported products.json  -> products: 9 docs
imported carts.json     -> carts:    5 docs
imported orders.json    -> orders:   5 docs
imported reviews.json   -> reviews:  5 docs
imported favorites.json -> favorites: 7 docs
done
```

数据源在 `sql/database-export/*.json`。

---

## 步骤 4：修图片路径（关键！）

导入完数据后，**商品/头像/评论图会全部 401 加载失败**。

**根因**：导出的 JSON 里 `cover` 等字段被剥掉了文件扩展名（存的是 `/productuploads/<hash>`），但实际文件带扩展名（`<hash>.png`）。`express.static` 找不到无扩展名文件 → 落到鉴权中间件 → 返回 401。

```bash
cd web/web-server
node fix-image-paths.js
```

期望输出：

```
indexed 121 files
products: scanned 9 docs
...
fixed 29 field(s)
```

这个脚本扫 `public/{product,avatar,review}uploads/` 下的实际文件，建立 `hash → hash.ext` 映射，递归修 DB 里所有 collection 的字段。

### 验证

```bash
# 拿一个 cover URL
curl -s "http://localhost:3005/webapi/product/list?pageSize=1" | grep -oE '/productuploads/[a-f0-9]+\.[a-z]+'
# 直接访问图片
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:3005/productuploads/<贴上面的 hash>.png"
# 应返回 200
```

---

## 步骤 5：启动前端

```bash
cd web/web_company
npm install
npm run serve     # 默认监听 8080，也可能是 3100
```

后台管理（可选）：

```bash
cd web/web-admin
npm install
npm run serve
```

### 前端代理

`web/web_company/vue.config.js` 里 `/webapi`、`/productuploads`、`/avataruploads`、`/reviewuploads`、`/alipay` 都代理到 `http://localhost:3005`。所以 **后端必须先起**。

---

## 完整启动顺序（每次开机）

```bash
# 1. 启 MongoDB（重启后必须重跑）
~/mongodb/bin/mongod --dbpath ~/mongodb-data --logpath ~/mongodb-logs/mongod.log --fork --bind_ip 127.0.0.1

# 2. 启后端
cd web/web-server && npm start

# 3. 启前端（另开终端）
cd web/web_company && npm run serve
```

数据导入和图片路径修复（步骤 3、4）只需做一次，除非清空数据库。

---

## 端口速查

| 端口 | 用途 |
|---|---|
| 27017 | MongoDB |
| 3005 | 后端 API + 静态资源 |
| 6379 | Redis（可选，未装会降级） |
| 8080 / 3100 | 前端 web_company（vue serve 默认） |

---

## 调试小贴士

### 后端日志

`npm start` 输出在前台。要后台运行：

```bash
npm start > /tmp/web-server.log 2>&1 &
tail -f /tmp/web-server.log
```

### 前端 API 请求看不到响应

打开浏览器 DevTools → Network → 看 `/webapi/...` 请求：

- 状态码 502/504 → 后端没起
- 状态码 401 → 鉴权问题（/webapi/* 应该不需要鉴权，看 `app.js` 第 85 行附近）
- 状态码 200 但 list 空 → 数据没导入（步骤 3）

### 图片 401

参见步骤 4。如果跑过 `fix-image-paths.js` 还 401，看 `web-server/public/productuploads/` 里有没有文件，没有的话说明图片资源缺失，需要找原始数据来源补齐。
