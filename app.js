// 聊天应用程序主类
class ChatApp {
    constructor() {
        this.supabaseClient = null;
        this.apiConfig = null;
        this.isConfigured = false;
        
        // DOM元素引用
        this.elements = {
            settingsBtn: document.getElementById('settingsBtn'),
            settingsPanel: document.getElementById('settingsPanel'),
            closeSettingsBtn: document.getElementById('closeSettingsBtn'),
            settingsForm: document.getElementById('settingsForm'),
            cancelBtn: document.getElementById('cancelBtn'),
            messageInput: document.getElementById('messageInput'),
            sendBtn: document.getElementById('sendBtn'),
            messageQueue: document.getElementById('messageQueue'),
            loadingOverlay: document.getElementById('loadingOverlay')
        };
        
        this.init();
    }
    
    // 初始化应用
    async init() {
        this.bindEvents();
        await this.initSupabase();
        await this.loadConfiguration();
        
        // 如果没有配置，显示设置面板
        if (!this.isConfigured) {
            this.showSettingsPanel();
        }
    }
    
    // 初始化Supabase客户端
    async initSupabase() {
        try {
            // 这里需要用户配置自己的Supabase URL和Key
            // 暂时使用占位符，实际使用时需要替换
            const supabaseUrl = 'YOUR_SUPABASE_URL';
            const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
            
            if (supabaseUrl !== 'YOUR_SUPABASE_URL' && supabaseKey !== 'YOUR_SUPABASE_ANON_KEY') {
                this.supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
                console.log('Supabase客户端初始化成功');
            } else {
                console.warn('请配置Supabase URL和Key');
            }
        } catch (error) {
            console.error('Supabase初始化失败:', error);
        }
    }
    
    // 绑定事件监听器
    bindEvents() {
        // 设置按钮事件
        this.elements.settingsBtn.addEventListener('click', () => this.showSettingsPanel());
        this.elements.closeSettingsBtn.addEventListener('click', () => this.hideSettingsPanel());
        this.elements.cancelBtn.addEventListener('click', () => this.hideSettingsPanel());
        
        // 设置表单提交事件
        this.elements.settingsForm.addEventListener('submit', (e) => this.handleSettingsSubmit(e));
        
        // 消息发送事件
        this.elements.sendBtn.addEventListener('click', () => this.sendMessage());
        this.elements.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // 点击遮罩关闭设置面板
        this.elements.settingsPanel.addEventListener('click', (e) => {
            if (e.target === this.elements.settingsPanel) {
                this.hideSettingsPanel();
            }
        });
    }
    
    // 显示设置面板
    showSettingsPanel() {
        this.elements.settingsPanel.classList.remove('hidden');
        
        // 如果有现有配置，填充表单
        if (this.apiConfig) {
            document.getElementById('apiUrl').value = this.apiConfig.apiUrl || '';
            document.getElementById('modelName').value = this.apiConfig.modelName || '';
            // 不显示API密钥以保护隐私
        }
    }
    
    // 隐藏设置面板
    hideSettingsPanel() {
        this.elements.settingsPanel.classList.add('hidden');
    }
    
    // 处理设置表单提交
    async handleSettingsSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const config = {
            apiUrl: formData.get('apiUrl'),
            apiKey: formData.get('apiKey'),
            modelName: formData.get('modelName')
        };
        
        // 验证配置
        if (!this.validateConfiguration(config)) {
            return;
        }
        
        this.showLoading();
        
        try {
            await this.saveConfiguration(config);
            this.apiConfig = config;
            this.isConfigured = true;
            
            // 启用聊天功能
            this.enableChatInterface();
            this.hideSettingsPanel();
            
            // 清除欢迎消息
            this.clearWelcomeMessage();
            
            this.showMessage('配置保存成功！现在可以开始聊天了。', 'system');
        } catch (error) {
            console.error('保存配置失败:', error);
            alert('保存配置失败，请检查网络连接或稍后重试。');
        } finally {
            this.hideLoading();
        }
    }
    
    // 验证配置
    validateConfiguration(config) {
        if (!config.apiUrl || !config.apiKey || !config.modelName) {
            alert('请填写所有必需的配置项');
            return false;
        }
        
        // 验证URL格式
        try {
            new URL(config.apiUrl);
        } catch {
            alert('请输入有效的API地址');
            return false;
        }
        
        return true;
    }
    
    // 保存配置到数据库
    async saveConfiguration(config) {
        if (!this.supabaseClient) {
            // 如果没有Supabase客户端，保存到localStorage作为备选
            localStorage.setItem('chatAppConfig', JSON.stringify({
                apiUrl: config.apiUrl,
                modelName: config.modelName,
                // 不保存API密钥到localStorage以保护安全
                hasApiKey: !!config.apiKey
            }));
            
            // 将API密钥保存到sessionStorage（会话结束后清除）
            sessionStorage.setItem('chatAppApiKey', config.apiKey);
            return;
        }
        
        // 生成用户会话ID
        const userSession = this.getUserSession();
        
        const { error } = await this.supabaseClient
            .from('api_configurations')
            .upsert({
                user_session: userSession,
                api_url: config.apiUrl,
                api_key: config.apiKey, // 在实际应用中应该加密存储
                model_name: config.modelName,
                updated_at: new Date().toISOString()
            });
        
        if (error) {
            throw error;
        }
    }
    
    // 加载配置
    async loadConfiguration() {
        if (!this.supabaseClient) {
            // 从localStorage加载配置
            const savedConfig = localStorage.getItem('chatAppConfig');
            const savedApiKey = sessionStorage.getItem('chatAppApiKey');
            
            if (savedConfig) {
                const config = JSON.parse(savedConfig);
                if (config.hasApiKey && savedApiKey) {
                    this.apiConfig = {
                        ...config,
                        apiKey: savedApiKey
                    };
                    this.isConfigured = true;
                    this.enableChatInterface();
                    this.clearWelcomeMessage();
                }
            }
            return;
        }
        
        try {
            const userSession = this.getUserSession();
            const { data, error } = await this.supabaseClient
                .from('api_configurations')
                .select('*')
                .eq('user_session', userSession)
                .single();
            
            if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
                throw error;
            }
            
            if (data) {
                this.apiConfig = {
                    apiUrl: data.api_url,
                    apiKey: data.api_key,
                    modelName: data.model_name
                };
                this.isConfigured = true;
                this.enableChatInterface();
                this.clearWelcomeMessage();
            }
        } catch (error) {
            console.error('加载配置失败:', error);
        }
    }
    
    // 获取用户会话ID
    getUserSession() {
        let session = localStorage.getItem('userSession');
        if (!session) {
            session = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('userSession', session);
        }
        return session;
    }
    
    // 启用聊天界面
    enableChatInterface() {
        this.elements.messageInput.disabled = false;
        this.elements.sendBtn.disabled = false;
        this.elements.messageInput.placeholder = '输入您的消息...';
    }
    
    // 清除欢迎消息
    clearWelcomeMessage() {
        const welcomeMessage = this.elements.messageQueue.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }
    }
    
    // 发送消息
    async sendMessage() {
        const message = this.elements.messageInput.value.trim();
        if (!message || !this.isConfigured) {
            return;
        }
        
        // 显示用户消息
        this.displayMessage(message, 'user');
        this.elements.messageInput.value = '';
        
        // 禁用输入以防止重复发送
        this.elements.messageInput.disabled = true;
        this.elements.sendBtn.disabled = true;
        
        try {
            // 发送到AI API
            const response = await this.callAIAPI(message);
            this.displayMessage(response, 'ai');
        } catch (error) {
            console.error('发送消息失败:', error);
            this.displayMessage('抱歉，发送消息时出现错误。请检查您的API配置或网络连接。', 'system');
        } finally {
            // 重新启用输入
            this.elements.messageInput.disabled = false;
            this.elements.sendBtn.disabled = false;
            this.elements.messageInput.focus();
        }
    }
    
    // 调用AI API
    async callAIAPI(message) {
        if (!this.apiConfig) {
            throw new Error('API配置未找到');
        }
        
        const response = await fetch(this.apiConfig.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiConfig.apiKey}`
            },
            body: JSON.stringify({
                model: this.apiConfig.modelName,
                messages: [
                    {
                        role: 'user',
                        content: message
                    }
                ],
                max_tokens: 1000,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // 根据不同API提供商的响应格式进行适配
        if (data.choices && data.choices[0] && data.choices[0].message) {
            return data.choices[0].message.content;
        } else if (data.response) {
            return data.response;
        } else if (data.text) {
            return data.text;
        } else {
            throw new Error('无法解析API响应');
        }
    }
    
    // 显示消息
    displayMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'message-bubble';
        bubbleDiv.textContent = content;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(bubbleDiv);
        messageDiv.appendChild(timeDiv);
        
        this.elements.messageQueue.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    // 显示系统消息
    showMessage(content, type = 'info') {
        this.displayMessage(content, 'system');
    }
    
    // 滚动到底部
    scrollToBottom() {
        this.elements.messageQueue.scrollTop = this.elements.messageQueue.scrollHeight;
    }
    
    // 显示加载状态
    showLoading() {
        this.elements.loadingOverlay.classList.remove('hidden');
    }
    
    // 隐藏加载状态
    hideLoading() {
        this.elements.loadingOverlay.classList.add('hidden');
    }
}

// 当DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.chatApp = new ChatApp();
});

// 导出类以便测试
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ChatApp };
}