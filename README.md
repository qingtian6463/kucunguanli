# 库存管理系统

基于 Svelte + Node.js + Express + Prisma + MySQL 的全栈库存管理系统。

## 技术栈

### 前端
- **Svelte** - 前端框架
- **Tailwind CSS** - CSS 框架
- **Chart.js** - 图表库
- **Axios** - HTTP 客户端
- **svelte-routing** - 路由
- **Vite** - 构建工具

### 后端
- **Node.js + Express** - 服务端框架
- **Prisma** - ORM
- **JWT** - 身份认证
- **bcrypt.js** - 密码加密
- **MySQL** - 数据库

## 功能特性

### 用户权限管理
- 用户注册/登录
- JWT 令牌鉴权
- 双角色系统：
  - **管理员 (ADMIN)**: 所有权限（管理用户、产品、入库/出库、查看报表）
  - **仓库员 (WAREHOUSE)**: 仅可操作入库/出库、查看库存列表，不可管理产品基础信息

### 产品管理（仅管理员）
- 添加产品
- 编辑产品
- 删除产品
- 查看产品列表

### 库存管理
- 入库操作：创建入库单，自动增加产品库存
- 出库操作：创建出库单，校验库存充足后自动扣减库存
- 入库/出库记录查看

### 低库存预警
- 自动检测库存量低于或等于预警阈值的产品
- 列表和仪表盘突出显示低库存产品

### 月度报表（仅管理员）
- 月度入库/出库总量统计
- 每日入库/出库对比折线图
- 各产品入库量柱状图
- 各产品出库量柱状图
- 产品出入库明细表格

## 项目结构

```
kucunguanli/
├── client/                    # 前端项目
│   ├── src/
│   │   ├── components/        # 公共组件
│   │   │   └── Layout.svelte  # 主布局组件
│   │   ├── pages/             # 页面组件
│   │   │   ├── Login.svelte
│   │   │   ├── Register.svelte
│   │   │   ├── Dashboard.svelte
│   │   │   ├── ProductList.svelte
│   │   │   ├── ProductForm.svelte
│   │   │   ├── StockIn.svelte
│   │   │   ├── StockOut.svelte
│   │   │   ├── InventoryList.svelte
│   │   │   └── Reports.svelte
│   │   ├── stores/            # 状态管理
│   │   │   └── user.js
│   │   ├── utils/             # 工具函数
│   │   │   ├── auth.js
│   │   │   └── axios.js
│   │   ├── App.svelte
│   │   ├── app.css
│   │   └── main.js
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── server/                    # 后端项目
    ├── prisma/
    │   └── schema.prisma      # 数据模型
    ├── middleware/
    │   └── auth.js            # 认证中间件
    ├── routes/
    │   ├── auth.js            # 认证接口
    │   ├── products.js        # 产品管理接口
    │   ├── stock.js           # 出入库接口
    │   ├── reports.js         # 报表接口
    │   └── dashboard.js       # 仪表盘接口
    ├── index.js               # 服务入口
    ├── .env                   # 环境变量
    └── package.json
```

## 数据库表结构

### User 表
- id, username(唯一), password, role(ADMIN/WAREHOUSE), createdAt

### Product 表
- id, name, sku(唯一), category, unit, stock(默认0), warningThreshold(默认10), createdAt, updatedAt

### StockIn 表
- id, productId, quantity, operatorId, remark, createdAt

### StockOut 表
- id, productId, quantity, operatorId, remark, createdAt

## API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 产品接口（需要认证）
- `GET /api/products` - 获取产品列表（所有登录用户）
- `GET /api/products/low-stock` - 获取低库存产品（管理员）
- `POST /api/products` - 创建产品（管理员）
- `PUT /api/products/:id` - 更新产品（管理员）
- `DELETE /api/products/:id` - 删除产品（管理员）

### 库存接口（需要认证）
- `POST /api/stock/in` - 入库操作
- `POST /api/stock/out` - 出库操作（校验库存）
- `GET /api/stock/in` - 获取入库记录
- `GET /api/stock/out` - 获取出库记录

### 报表接口（需要管理员权限）
- `GET /api/reports/monthly?year=2024&month=6` - 月度统计报表

### 仪表盘接口（需要认证）
- `GET /api/dashboard/stats` - 获取仪表盘统计数据

## 部署步骤

### 重要提示：Prisma 7.x 配置变更

Prisma 7.x 有重大变更，以下是关键变化：
1. **ESM 模块**：后端使用 `"type": "module"`，所有文件使用 ESM 语法
2. **驱动适配器**：使用 `@prisma/adapter-mariadb` 连接 MySQL（无需手动创建连接池，直接传连接字符串给 `PrismaMariaDb`）
3. **新配置文件**：`prisma.config.ts` 替代 `schema.prisma` 中的 `url` 配置
4. **生成器**：使用 `prisma-client` 生成器（生成 TypeScript 文件，Node.js 22+ 可用 `--experimental-strip-types` 直接运行）
5. **生成目录**：Prisma Client 生成到 `./generated/prisma` 目录
6. **运行命令**：由于 PowerShell 执行策略限制，需使用 `npm.cmd run prisma:generate` 代替 `npx prisma generate`
7. **Node.js 标志**：启动时需添加 `--experimental-strip-types` 以支持 TypeScript 导入
8. **数据库连接**：建议使用 `127.0.0.1` 替代 `localhost` 避免 IPv6 解析问题

### 1. 配置 MySQL 数据库

确保 MySQL 服务已启动，创建数据库：

```sql
CREATE DATABASE inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

修改 `server/.env` 文件中的数据库连接信息：

```
DATABASE_URL="mysql://用户名:密码@localhost:3306/inventory_db"
JWT_SECRET="your_jwt_secret_key_here_2024"
PORT=3001
```

### 2. 初始化数据库

```bash
cd server
npm install
npm run prisma:generate
npm run prisma:migrate
```

**注意**：
- `npm run prisma:generate` 会自动创建 `./generated/prisma` 目录并生成 Prisma Client 代码
- 如果 PowerShell 执行策略限制，使用 `npm.cmd run prisma:generate` 替代

### 3. 启动后端服务

```bash
cd server
npm start
```

后端服务将在 `http://localhost:3001` 启动。

### 4. 启动前端服务

```bash
cd client
npm install
npm run dev
```

前端服务将在 `http://localhost:5173` 启动。

### 5. 初始化管理员账号

系统启动后，先通过注册接口创建一个仓库员账号，然后手动在数据库中将其角色改为 ADMIN：

```sql
UPDATE User SET role = 'ADMIN' WHERE username = '你的用户名';
```

或者使用 curl 直接创建管理员：

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123","role":"ADMIN"}'
```

## 使用说明

### 管理员功能
1. 登录系统
2. 在"产品管理"页面添加产品基础信息
3. 仓库员可以进行入库/出库操作
4. 在"报表统计"页面查看月度报表
5. 在"仪表盘"查看低库存预警

### 仓库员功能
1. 登录系统
2. 在"入库管理"页面进行入库操作
3. 在"出库管理"页面进行出库操作
4. 在"库存列表"页面查看库存状态和低库存预警
5. 在"仪表盘"查看概览数据

## 安全特性

- JWT 令牌认证，令牌有效期 7 天
- 密码使用 bcrypt 加密存储
- 接口级别的角色权限校验
- 路由级别的权限守卫
- CORS 跨域配置
- 统一的错误处理

## 开发说明

### 后端开发
```bash
cd server
npm run dev
```

### 前端开发
```bash
cd client
npm run dev
```

### 前端构建
```bash
cd client
npm run build
```
