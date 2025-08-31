# AI私董會 CRM 系統

用於管理AI私董會會員的CRM系統，支援會員管理、活動規劃、郵件通知等功能。

## 功能特色

- 👥 **會員管理**: 新增、編輯、查看會員資料
- 📅 **活動管理**: 建立活動、管理參與者
- 📧 **郵件通知**: 批量發送通知給會員
- 🗓️ **月曆檢視**: 在月曆上查看活動時間
- 🔐 **用戶認證**: 登入/註冊、JWT認證、權限管理

## 技術架構

- **後端**: Node.js + Express
- **資料庫**: PostgreSQL
- **前端**: 純HTML/CSS/JavaScript
- **郵件服務**: Nodemailer

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 環境配置

複製 `.env.example` 為 `.env` 並填入配置：

```bash
cp .env.example .env
```

修改 `.env` 中的資料庫和郵件設定。

### 3. 初始化資料庫

確保PostgreSQL服務運行，然後執行：

```bash
npm run init-db
```

### 4. 啟動服務

```bash
npm run dev
```

訪問 `http://localhost:3000` 查看系統。

## 🚀 Zeabur部署

詳細部署指南請參考 [DEPLOY_ZEABUR.md](./DEPLOY_ZEABUR.md)

**快速步驟**:
1. 推送代碼到GitHub
2. 在Zeabur部署PostgreSQL + Node.js
3. 設置環境變數
4. 初始化資料庫: `npm run setup`

**預設管理員帳戶**: admin / admin123

## API端點

### 會員管理
- `GET /api/members` - 獲取所有會員
- `POST /api/members` - 新增會員
- `PUT /api/members/:id` - 更新會員
- `DELETE /api/members/:id` - 刪除會員

### 活動管理
- `GET /api/activities` - 獲取所有活動
- `POST /api/activities` - 新增活動
- `POST /api/activities/:id/register` - 註冊參與活動

### 郵件通知
- `POST /api/email/send` - 發送批量郵件
- `POST /api/email/send-activity-notification` - 發送活動通知

### 用戶認證
- `POST /api/auth/register` - 用戶註冊
- `POST /api/auth/login` - 用戶登入
- `POST /api/auth/logout` - 用戶登出
- `GET /api/auth/me` - 獲取當前用戶資訊