-- 聊天应用程序数据库表结构
-- 使用PostgreSQL语法，适用于Supabase

-- 创建API配置表
CREATE TABLE IF NOT EXISTS api_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_session VARCHAR(255) UNIQUE NOT NULL,
    api_url TEXT NOT NULL,
    api_key TEXT NOT NULL,
    model_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建消息历史表
CREATE TABLE IF NOT EXISTS message_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_session VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    sender VARCHAR(50) NOT NULL CHECK (sender IN ('user', 'ai', 'system')),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (user_session) REFERENCES api_configurations(user_session) ON DELETE CASCADE
);

-- 创建索引以优化查询性能
CREATE INDEX IF NOT EXISTS idx_api_config_session ON api_configurations(user_session);
CREATE INDEX IF NOT EXISTS idx_message_history_session ON message_history(user_session);
CREATE INDEX IF NOT EXISTS idx_message_history_timestamp ON message_history(timestamp);

-- 创建更新时间戳的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为api_configurations表创建更新时间戳触发器
CREATE TRIGGER update_api_configurations_updated_at 
    BEFORE UPDATE ON api_configurations 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 启用行级安全性（RLS）
ALTER TABLE api_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_history ENABLE ROW LEVEL SECURITY;

-- 创建RLS策略（允许用户访问自己的数据）
-- 注意：在实际应用中，您可能需要根据具体的认证方案调整这些策略

-- API配置表的RLS策略
CREATE POLICY "Users can view own api configurations" ON api_configurations
    FOR SELECT USING (true); -- 暂时允许所有访问，实际应用中应该基于用户认证

CREATE POLICY "Users can insert own api configurations" ON api_configurations
    FOR INSERT WITH CHECK (true); -- 暂时允许所有插入，实际应用中应该基于用户认证

CREATE POLICY "Users can update own api configurations" ON api_configurations
    FOR UPDATE USING (true); -- 暂时允许所有更新，实际应用中应该基于用户认证

CREATE POLICY "Users can delete own api configurations" ON api_configurations
    FOR DELETE USING (true); -- 暂时允许所有删除，实际应用中应该基于用户认证

-- 消息历史表的RLS策略
CREATE POLICY "Users can view own message history" ON message_history
    FOR SELECT USING (true); -- 暂时允许所有访问，实际应用中应该基于用户认证

CREATE POLICY "Users can insert own message history" ON message_history
    FOR INSERT WITH CHECK (true); -- 暂时允许所有插入，实际应用中应该基于用户认证

CREATE POLICY "Users can update own message history" ON message_history
    FOR UPDATE USING (true); -- 暂时允许所有更新，实际应用中应该基于用户认证

CREATE POLICY "Users can delete own message history" ON message_history
    FOR DELETE USING (true); -- 暂时允许所有删除，实际应用中应该基于用户认证

-- 插入示例数据（可选，用于测试）
-- INSERT INTO api_configurations (user_session, api_url, api_key, model_name) 
-- VALUES ('test_user_123', 'https://api.openai.com/v1/chat/completions', 'your-api-key-here', 'gpt-3.5-turbo');

-- 查询示例
-- SELECT * FROM api_configurations WHERE user_session = 'test_user_123';
-- SELECT * FROM message_history WHERE user_session = 'test_user_123' ORDER BY timestamp DESC;