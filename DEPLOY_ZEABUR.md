# Zeabur 部署指南

## 🚀 快速部署步驟

### 1. 準備Git倉庫
```bash
# 初始化git倉庫
git init
git add .
git commit -m "Initial commit - AI CRM System"

# 推送到GitHub (建議)
git remote add origin https://github.com/your-username/ai-crm-system.git
git push -u origin main
```

### 2. 登入Zeabur
1. 前往 [Zeabur官網](https://zeabur.com)
2. 使用GitHub帳戶登入
3. 建立新專案

### 3. 部署PostgreSQL資料庫
1. 在Zeabur專案中點擊「Add Service」
2. 選擇「PostgreSQL」
3. 部署完成後，複製資料庫連接資訊

### 4. 部署Node.js應用
1. 點擊「Add Service」→「Git」
2. 選擇您的GitHub倉庫
3. Zeabur會自動偵測Node.js專案並部署

### 5. 設定環境變數
在Node.js服務的「Variables」頁面添加以下環境變數：

```
PORT=3000
DB_HOST=資料庫服務的內部域名
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=資料庫密碼
JWT_SECRET=your-super-secret-jwt-key-change-this
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

⚠️ **重要**: JWT_SECRET請設置為複雜的隨機字串

### 6. 初始化資料庫
部署完成後，需要初始化資料庫：

**方法1: 使用Zeabur Terminal**
1. 進入Node.js服務
2. 開啟Terminal
3. 執行: `npm run setup`

**方法2: 本地連接**
```bash
# 使用Zeabur提供的資料庫連接資訊
psql -h your-db-host -U postgres -d postgres < init.sql
```

### 7. 訪問應用
- 應用網址: Zeabur會自動生成域名
- 預設管理員: username: `admin`, password: `admin123`

## 🔧 環境變數詳解

| 變數名 | 說明 | 範例值 |
|-------|------|--------|
| PORT | 應用端口 | 3000 |
| DB_HOST | 資料庫主機 | postgresql.zeabur.com |
| DB_PORT | 資料庫端口 | 5432 |
| DB_NAME | 資料庫名稱 | postgres |
| DB_USER | 資料庫用戶 | postgres |
| DB_PASSWORD | 資料庫密碼 | 由Zeabur生成 |
| JWT_SECRET | JWT密鑰 | 請設置複雜字串 |

## 📧 郵件配置 (可選)
如需郵件功能，請配置：
- EMAIL_HOST: SMTP服務器
- EMAIL_PORT: SMTP端口
- EMAIL_USER: 郵件帳戶
- EMAIL_PASS: 應用密碼

## ⚡ 自動部署
一旦設置完成，每次推送到GitHub都會自動觸發重新部署。

## 🔍 故障排除
1. **資料庫連接失敗**: 檢查環境變數是否正確
2. **應用無法啟動**: 查看Zeabur的部署日誌
3. **初始化失敗**: 確保資料庫服務已正常運行

## 📝 部署後檢查清單
- [ ] 應用可正常訪問
- [ ] 能使用admin/admin123登入
- [ ] 會員管理功能正常
- [ ] 活動管理功能正常
- [ ] 郵件功能正常（如已配置）

## 🚨 安全建議
1. 修改預設管理員密碼
2. 使用強壯的JWT_SECRET
3. 定期更新依賴套件
4. 監控應用日誌