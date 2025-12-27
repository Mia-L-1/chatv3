# AI聊天应用程序

一个基于Web的AI聊天应用程序，支持自定义API配置和Supabase数据库集成。

## 功能特性

- 🎨 美观的现代化界面设计
- ⚙️ 可配置的API设置（地址、密钥、模型）
- 💬 实时聊天界面
- 🗄️ Supabase数据库集成
- 🔒 安全的配置存储
- 📱 响应式设计，支持移动设备

## 快速开始

### 1. 配置Supabase

1. 访问 [Supabase](https://supabase.com) 并创建新项目
2. 在项目设置中获取以下信息：
   - Project URL
   - Anon/Public Key
3. 在Supabase SQL编辑器中执行 `database.sql` 文件中的SQL语句

### 2. 配置应用程序

1. 打开 `app.js` 文件
2. 找到 `initSupabase()` 方法
3. 替换以下占位符：
   ```javascript
   const supabaseUrl = 'YOUR_SUPABASE_URL'; // 替换为您的Supabase项目URL
   const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'; // 替换为您的Supabase Anon Key
   ```

### 3. 运行应用程序

1. 将所有文件部署到Web服务器或直接在浏览器中打开 `index.html`
2. 首次访问时会自动显示设置面板
3. 配置您的AI API信息：
   - **API地址**: 如 `https://api.openai.com/v1/chat/completions`
   - **API密钥**: 您的AI服务提供商API密钥
   - **模型名称**: 如 `gpt-3.5-turbo`

## 支持的AI API

应用程序设计为兼容多种AI API格式，包括：

- OpenAI API
- Azure OpenAI
- Anthropic Claude API
- 其他兼容OpenAI格式的API

## 文件结构

```
Front/
├── index.html          # 主HTML文件
├── styles.css          # CSS样式文件
├── app.js             # JavaScript应用逻辑
├── database.sql       # Supabase数据库表结构
└── README.md          # 说明文档
```

## 数据库表结构

### api_configurations
存储用户的API配置信息
- `id`: 主键UUID
- `user_session`: 用户会话标识
- `api_url`: API地址
- `api_key`: API密钥
- `model_name`: 模型名称
- `created_at`: 创建时间
- `updated_at`: 更新时间

### message_history
存储聊天消息历史
- `id`: 主键UUID
- `user_session`: 用户会话标识
- `content`: 消息内容
- `sender`: 发送者类型（user/ai/system）
- `timestamp`: 消息时间戳

## 安全注意事项

1. **API密钥保护**: API密钥存储在数据库中，前端不会显示完整密钥
2. **会话管理**: 使用本地生成的会话ID来区分不同用户
3. **行级安全**: 数据库启用了RLS（Row Level Security）
4. **HTTPS**: 生产环境中请使用HTTPS协议

## 自定义配置

### 修改样式
编辑 `styles.css` 文件来自定义界面外观。

### 添加新功能
在 `app.js` 中的 `ChatApp` 类中添加新方法。

### 数据库扩展
在 `database.sql` 中添加新表或修改现有表结构。

## 故障排除

### 常见问题

1. **Supabase连接失败**
   - 检查URL和Key是否正确配置
   - 确认数据库表已正确创建

2. **API调用失败**
   - 验证API地址格式是否正确
   - 检查API密钥是否有效
   - 确认模型名称是否支持

3. **界面显示异常**
   - 检查浏览器控制台错误信息
   - 确认所有文件路径正确

### 开发者工具

使用浏览器开发者工具查看：
- 控制台日志
- 网络请求
- 本地存储数据

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request来改进这个项目。