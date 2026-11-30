/* ============================================
   DevTools Hub - AI Context, Token & Secret Redactor Studio
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'AI Context & Secret Redactor',
    icon: '🤖',
    category: 'Text',
    version: '0.7.2',
    description: 'Ẩn danh API Key/PII 2 chiều (Unmask cục bộ), ước lượng Token & chi phí LLM, nén ngữ cảnh và tạo MCP / Function-Calling Schema',

    render(container) {
        if (!document.getElementById('ai-ctx-studio-style')) {
            const style = document.createElement('style');
            style.id = 'ai-ctx-studio-style';
            style.textContent = `
                .acs-tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; }
                .acs-tab { padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-primary); color: var(--text-secondary); font-size: var(--fs-sm); font-weight: 600; cursor: pointer; transition: all 0.15s ease; }
                .acs-tab:hover { border-color: var(--accent-primary); color: var(--text-primary); }
                .acs-tab.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); }
                .acs-pane { display: none; }
                .acs-pane.active { display: block; }
                .acs-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
                @media (max-width: 860px) { .acs-grid-2 { grid-template-columns: 1fr; } }
                .acs-card { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
                .acs-card-title { font-size: var(--fs-sm); font-weight: 600; color: var(--text-primary); margin-bottom: 0.65rem; display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
                .acs-checks { display: flex; flex-wrap: wrap; gap: 0.6rem 1rem; margin-bottom: 0.75rem; font-size: var(--fs-xs); color: var(--text-secondary); }
                .acs-checks label { display: inline-flex; align-items: center; gap: 0.35rem; cursor: pointer; user-select: none; }
                .acs-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 0.75rem; margin-bottom: 1rem; }
                .acs-stat-box { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; }
                .acs-stat-label { font-size: 11px; color: var(--text-tertiary); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.25rem; }
                .acs-stat-val { font-size: 1.15rem; font-weight: 700; color: var(--text-primary); font-family: var(--font-mono); }
                .acs-progress-track { width: 100%; height: 10px; background: var(--bg-tertiary); border-radius: 999px; overflow: hidden; margin: 0.5rem 0; }
                .acs-progress-fill { height: 100%; width: 0%; background: var(--accent-success); transition: width 0.2s ease, background 0.2s ease; }
                .acs-vault-table { width: 100%; border-collapse: collapse; font-size: var(--fs-xs); }
                .acs-vault-table th, .acs-vault-table td { text-align: left; padding: 0.45rem 0.6rem; border-bottom: 1px solid var(--border-color); }
                .acs-vault-table th { color: var(--text-tertiary); font-weight: 600; }
                .acs-pill { display: inline-block; padding: 2px 7px; border-radius: 4px; font-family: var(--font-mono); font-size: 11px; background: rgba(99, 102, 241, 0.14); color: var(--accent-primary); font-weight: 600; }
                .acs-param-row { display: grid; grid-template-columns: 1.1fr 0.9fr 1.6fr auto auto; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem; }
                @media (max-width: 720px) { .acs-param-row { grid-template-columns: 1fr 1fr; } }
                .acs-badge-ok { display: inline-flex; align-items: center; gap: 0.3rem; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgba(16, 185, 129, 0.15); color: var(--accent-success); border: 1px solid rgba(16, 185, 129, 0.3); }
                .acs-badge-warn { display: inline-flex; align-items: center; gap: 0.3rem; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgba(245, 158, 11, 0.15); color: var(--accent-warning); border: 1px solid rgba(245, 158, 11, 0.3); }
            `;
            document.head.appendChild(style);
        }

        const MODELS = [
            { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', ctx: 2000000, inPerM: 1.25, outPerM: 10.0, cacheDiscount: 0.75 },
            { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', ctx: 1000000, inPerM: 0.15, outPerM: 0.60, cacheDiscount: 0.75 },
            { id: 'claude-4-sonnet', name: 'Claude 4 Sonnet', ctx: 200000, inPerM: 3.00, outPerM: 15.0, cacheDiscount: 0.90 },
            { id: 'gpt-5', name: 'GPT-5 / o3', ctx: 200000, inPerM: 2.50, outPerM: 10.0, cacheDiscount: 0.50 },
            { id: 'deepseek-r1', name: 'DeepSeek V3 / R1', ctx: 128000, inPerM: 0.55, outPerM: 2.19, cacheDiscount: 0.75 },
            { id: 'custom', name: 'Tùy chỉnh (Custom)', ctx: 128000, inPerM: 1.00, outPerM: 4.00, cacheDiscount: 0.50 }
        ];

        const SAMPLE_SECRET_LOG = `[2026-11-30 10:42:18] ERROR PaymentService failed for user nguyen.van.a@company.vn (phone: 0912345678)
Request IP: 192.168.10.45 -> Upstream 10.0.4.22
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQyIiwicm9sZSI6ImFkbWluIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
OPENAI_API_KEY=sk-proj-9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a
GITHUB_TOKEN=ghp_1234567890abcdef1234567890abcdef1234
DATABASE_URL=postgres://admin:S3cr3tPass!@db.internal.prod:5432/payments_prod`;

        const MCP_PRESETS = {
            weather: {
                name: 'get_weather_forecast',
                desc: 'Lấy thông tin thời tiết hiện tại và dự báo theo tên thành phố.',
                params: [
                    { name: 'city', type: 'string', required: true, desc: 'Tên thành phố (VD: Ho Chi Minh City, Hanoi)' },
                    { name: 'days', type: 'integer', required: false, desc: 'Số ngày dự báo (1-7)' },
                    { name: 'unit', type: 'string', required: false, desc: 'Đơn vị nhiệt độ: celsius hoặc fahrenheit' }
                ]
            },
            sql: {
                name: 'run_readonly_sql',
                desc: 'Thực thi truy vấn SELECT chỉ đọc trên cơ sở dữ liệu phân tích.',
                params: [
                    { name: 'query', type: 'string', required: true, desc: 'Câu lệnh SQL SELECT hợp lệ' },
                    { name: 'limit', type: 'integer', required: false, desc: 'Giới hạn số dòng trả về (mặc định 100)' },
                    { name: 'params', type: 'array', required: false, desc: 'Danh sách tham số bind cho câu truy vấn' }
                ]
            },
            github: {
                name: 'create_github_issue',
                desc: 'Tạo một GitHub issue mới trong repository được chỉ định.',
                params: [
                    { name: 'repo', type: 'string', required: true, desc: 'Tên repo dạng owner/name' },
                    { name: 'title', type: 'string', required: true, desc: 'Tiêu đề issue' },
                    { name: 'body', type: 'string', required: false, desc: 'Nội dung mô tả chi tiết (Markdown)' },
                    { name: 'labels', type: 'array', required: false, desc: 'Danh sách nhãn gắn cho issue' },
                    { name: 'is_priority', type: 'boolean', required: false, desc: 'Đánh dấu ưu tiên cao' }
                ]
            }
        };

        // In-memory reversible vault (never persisted to disk/localStorage)
        let vaultPlaceholderToReal = new Map();
        let vaultRealToPlaceholder = new Map();
        let vaultEntries = [];

        // MCP Schema state
        let mcpParams = JSON.parse(JSON.stringify(MCP_PRESETS.weather.params));
        let currentSchemaFormat = 'mcp';

        // Accurate client-side token estimator (distinguishes ASCII words, code punctuation, Vietnamese/Unicode)
        function estimateTokens(text) {
            if (!text) return 0;
            let tokens = 0;
            const chunks = text.match(/[\x00-\x7F]+|[^\x00-\x7F]+/g) || [];
            for (const chunk of chunks) {
                if (chunk.charCodeAt(0) < 128) {
                    const words = chunk.match(/[A-Za-z0-9_]+|[^\sA-Za-z0-9_]/g) || [];
                    for (const w of words) {
                        if (w.length <= 4) tokens += 1;
                        else tokens += Math.ceil(w.length / 3.8);
                    }
                } else {
                    // Non-ASCII (Vietnamese diacritics, CJK, emojis) averages ~1.5 chars per token in BPE
                    tokens += Math.ceil(chunk.length / 1.5);
                }
            }
            return tokens;
        }

        function maskPreview(val) {
            if (val.length <= 8) return '••••••';
            return val.slice(0, 4) + '••••' + val.slice(-3);
        }

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🤖 AI Context & Secret Redactor Studio</h2>
                    <p class="tool-description">Ẩn danh API Key/JWT/PII 2 chiều an toàn trước khi dán vào AI (100% Offline trong RAM), ước lượng Token & chi phí LLM, nén ngữ cảnh và tạo MCP / Function-Calling Schema.</p>
                </div>

                <div class="tool-body">
                    <div class="acs-tabs" role="tablist">
                        <button type="button" class="acs-tab active" data-tab="redact">🛡️ Ẩn danh Secret & PII (2 chiều)</button>
                        <button type="button" class="acs-tab" data-tab="tokens">🧮 Token, Chi phí & Nén Context</button>
                        <button type="button" class="acs-tab" data-tab="mcp">🧩 MCP & Tool Schema Builder</button>
                    </div>

                    <!-- TAB 1: SECRET & PII SCRUBBER -->
                    <div class="acs-pane active" id="acs-pane-redact">
                        <div class="acs-card">
                            <div class="acs-card-title">
                                <span>Tùy chọn nhận diện tự động (100% Offline, chỉ lưu Vault trong RAM)</span>
                                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-sample">📄 Dữ liệu mẫu</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-send-token">➡️ Đưa sang tính Token</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-clear-vault">🗑️ Xóa Vault</button>
                                </div>
                            </div>
                            <div class="acs-checks">
                                <label><input type="checkbox" id="acs-chk-keys" checked> API Keys / Bearer</label>
                                <label><input type="checkbox" id="acs-chk-jwt" checked> JWT Tokens</label>
                                <label><input type="checkbox" id="acs-chk-priv" checked> Private Keys</label>
                                <label><input type="checkbox" id="acs-chk-db" checked> DB / Connection URLs</label>
                                <label><input type="checkbox" id="acs-chk-email" checked> Email</label>
                                <label><input type="checkbox" id="acs-chk-ip" checked> IPv4</label>
                                <label><input type="checkbox" id="acs-chk-phone" checked> Số điện thoại</label>
                            </div>
                            <div class="acs-grid-2">
                                <div class="tool-group" style="margin:0;">
                                    <label class="tool-label">Văn bản / Log / Code gốc (chứa dữ liệu nhạy cảm)</label>
                                    <textarea id="acs-redact-in" class="tool-textarea" style="min-height:200px; font-family:var(--font-mono); font-size:12.5px;" placeholder="Dán log lỗi, file .env, JSON hoặc code cần ẩn danh trước khi gửi cho AI..."></textarea>
                                </div>
                                <div class="tool-group" style="margin:0;">
                                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.35rem;">
                                        <label class="tool-label" style="margin:0;">Kết quả an toàn để dán vào AI</label>
                                        <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-copy-redacted">📋 Copy kết quả</button>
                                    </div>
                                    <textarea id="acs-redact-out" class="tool-textarea" readonly style="min-height:200px; font-family:var(--font-mono); font-size:12.5px;" placeholder="Chuỗi đã thay thế bằng <API_KEY_1>, <EMAIL_1>..."></textarea>
                                </div>
                            </div>
                        </div>

                        <div class="acs-grid-2">
                            <div class="acs-card">
                                <div class="acs-card-title">
                                    <span>🔐 Bảng ánh xạ Vault (RAM-only)</span>
                                    <span id="acs-vault-count" class="acs-badge-ok">0 mục đã ẩn</span>
                                </div>
                                <div style="max-height:210px; overflow:auto;">
                                    <table class="acs-vault-table">
                                        <thead>
                                            <tr><th>Placeholder</th><th>Loại</th><th>Giá trị gốc (ẩn bớt)</th></tr>
                                        </thead>
                                        <tbody id="acs-vault-tbody">
                                            <tr><td colspan="3" style="color:var(--text-muted); text-align:center;">Chưa phát hiện dữ liệu nhạy cảm nào</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div class="acs-card">
                                <div class="acs-card-title">
                                    <span>🔓 Khôi phục câu trả lời từ AI (Unmask cục bộ)</span>
                                    <div style="display:flex; gap:0.4rem;">
                                        <button type="button" class="tool-btn tool-btn-sm tool-btn-primary" id="acs-btn-unmask">🔓 Khôi phục</button>
                                        <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-copy-unmasked">📋 Copy</button>
                                    </div>
                                </div>
                                <textarea id="acs-unmask-in" class="tool-textarea" style="min-height:92px; font-family:var(--font-mono); font-size:12.5px; margin-bottom:0.5rem;" placeholder="Dán câu trả lời từ AI có chứa <API_KEY_1>, <DB_URL_1>... vào đây"></textarea>
                                <textarea id="acs-unmask-out" class="tool-textarea" readonly style="min-height:92px; font-family:var(--font-mono); font-size:12.5px;" placeholder="Kết quả sau khi khôi phục giá trị thật sẽ hiện ở đây..."></textarea>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: TOKEN, COST & CONTEXT COMPACTOR -->
                    <div class="acs-pane" id="acs-pane-tokens">
                        <div class="acs-card">
                            <div class="acs-card-title">
                                <span>Cấu hình Model LLM (2026–2027)</span>
                                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-compact">🗜️ Nén Log / JSON</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-copy-token-text">📋 Copy văn bản</button>
                                </div>
                            </div>
                            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap:0.75rem; margin-bottom:0.85rem;">
                                <div class="tool-group" style="margin:0;">
                                    <label class="tool-label">Model</label>
                                    <select id="acs-model-select" class="tool-select">
                                        ${MODELS.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="tool-group" style="margin:0;">
                                    <label class="tool-label">Context Window (tokens)</label>
                                    <input type="number" id="acs-ctx-limit" class="tool-input" min="1024" max="10000000" value="2000000">
                                </div>
                                <div class="tool-group" style="margin:0;">
                                    <label class="tool-label">Giá Input ($ / 1M tok)</label>
                                    <input type="number" id="acs-price-in" class="tool-input" step="0.01" min="0" value="1.25">
                                </div>
                                <div class="tool-group" style="margin:0;">
                                    <label class="tool-label">Giá Output ($ / 1M tok)</label>
                                    <input type="number" id="acs-price-out" class="tool-input" step="0.01" min="0" value="10.00">
                                </div>
                                <div class="tool-group" style="margin:0;">
                                    <label class="tool-label">Dự kiến Output (tokens)</label>
                                    <input type="number" id="acs-est-out" class="tool-input" min="0" max="1000000" value="1000">
                                </div>
                            </div>

                            <div class="acs-stats-grid">
                                <div class="acs-stat-box">
                                    <div class="acs-stat-label">Token ước lượng</div>
                                    <div class="acs-stat-val" id="acs-st-tokens">0</div>
                                </div>
                                <div class="acs-stat-box">
                                    <div class="acs-stat-label">Ký tự / Dòng</div>
                                    <div class="acs-stat-val" id="acs-st-chars">0 / 0</div>
                                </div>
                                <div class="acs-stat-box">
                                    <div class="acs-stat-label">Chi phí Input</div>
                                    <div class="acs-stat-val" id="acs-st-cost-in">$0.0000</div>
                                </div>
                                <div class="acs-stat-box">
                                    <div class="acs-stat-label">Input có Cache</div>
                                    <div class="acs-stat-val" id="acs-st-cost-cache">$0.0000</div>
                                </div>
                                <div class="acs-stat-box">
                                    <div class="acs-stat-label">Tổng (In + Out)</div>
                                    <div class="acs-stat-val" id="acs-st-cost-total" style="color:var(--accent-primary);">$0.0000</div>
                                </div>
                            </div>

                            <div style="display:flex; justify-content:space-between; font-size:var(--fs-xs); color:var(--text-secondary);">
                                <span>Mức sử dụng Context Window</span>
                                <strong id="acs-ctx-pct">0.00%</strong>
                            </div>
                            <div class="acs-progress-track">
                                <div class="acs-progress-fill" id="acs-ctx-bar"></div>
                            </div>

                            <textarea id="acs-token-in" class="tool-textarea" style="min-height:220px; font-family:var(--font-mono); font-size:12.5px; margin-top:0.5rem;" placeholder="Dán prompt, mã nguồn, log hoặc JSON vào đây để đo số lượng token và ước lượng chi phí..."></textarea>
                            <div id="acs-compact-info" style="font-size:var(--fs-xs); color:var(--accent-success); margin-top:0.4rem; display:none;"></div>
                        </div>
                    </div>

                    <!-- TAB 3: MCP & FUNCTION-CALLING SCHEMA BUILDER -->
                    <div class="acs-pane" id="acs-pane-mcp">
                        <div class="acs-grid-2">
                            <div class="acs-card">
                                <div class="acs-card-title">
                                    <span>Định nghĩa Tool / Function</span>
                                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                                        <button type="button" class="tool-btn tool-btn-sm acs-mcp-preset" data-preset="weather">🌤️ Weather</button>
                                        <button type="button" class="tool-btn tool-btn-sm acs-mcp-preset" data-preset="sql">🗄️ SQL</button>
                                        <button type="button" class="tool-btn tool-btn-sm acs-mcp-preset" data-preset="github">🐙 GitHub</button>
                                    </div>
                                </div>

                                <div class="tool-group">
                                    <label class="tool-label">Tên Tool (chỉ gồm a-z, 0-9, _, -)</label>
                                    <input type="text" id="acs-mcp-name" class="tool-input" value="get_weather_forecast" placeholder="vd: search_database">
                                </div>
                                <div class="tool-group">
                                    <label class="tool-label">Mô tả cho LLM hiểu khi nào gọi Tool</label>
                                    <input type="text" id="acs-mcp-desc" class="tool-input" value="Lấy thông tin thời tiết hiện tại và dự báo theo tên thành phố.">
                                </div>

                                <div style="display:flex; justify-content:space-between; align-items:center; margin:0.75rem 0 0.4rem;">
                                    <label class="tool-label" style="margin:0;">Tham số đầu vào (Parameters)</label>
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-add-param">+ Thêm tham số</button>
                                </div>
                                <div id="acs-params-list"></div>

                                <div style="margin-top:0.85rem; padding-top:0.75rem; border-top:1px dashed var(--border-color);">
                                    <label class="tool-label">Hoặc nhập nhanh từ JSON mẫu</label>
                                    <div style="display:flex; gap:0.5rem;">
                                        <input type="text" id="acs-json-import" class="tool-input" placeholder='{"query": "laptop", "limit": 10, "in_stock": true}'>
                                        <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-import-json">⚡ Suy diễn</button>
                                    </div>
                                </div>
                            </div>

                            <div class="acs-card">
                                <div class="acs-card-title">
                                    <span>Xuất Schema chuẩn AI</span>
                                    <span id="acs-schema-tokens" class="acs-badge-ok">~0 tokens overhead</span>
                                </div>
                                <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.75rem;">
                                    <button type="button" class="tool-btn tool-btn-sm tool-btn-primary acs-fmt-btn" data-fmt="mcp">MCP (JSON-RPC 2.0)</button>
                                    <button type="button" class="tool-btn tool-btn-sm acs-fmt-btn" data-fmt="openai">OpenAI</button>
                                    <button type="button" class="tool-btn tool-btn-sm acs-fmt-btn" data-fmt="anthropic">Anthropic</button>
                                    <button type="button" class="tool-btn tool-btn-sm acs-fmt-btn" data-fmt="gemini">Gemini</button>
                                </div>
                                <textarea id="acs-mcp-out" class="tool-textarea" readonly style="min-height:300px; font-family:var(--font-mono); font-size:12.5px;"></textarea>
                                <div style="display:flex; gap:0.5rem; margin-top:0.6rem;">
                                    <button type="button" class="tool-btn tool-btn-sm tool-btn-primary" id="acs-btn-copy-mcp">📋 Copy Schema</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="acs-btn-dl-mcp">💾 Tải .json</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // --- Tab Switching ---
        const tabs = container.querySelectorAll('.acs-tab');
        const panes = container.querySelectorAll('.acs-pane');
        tabs.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab;
                tabs.forEach(t => t.classList.toggle('active', t === btn));
                panes.forEach(p => p.classList.toggle('active', p.id === `acs-pane-${target}`));
            });
        });

        // ============================================
        // TAB 1: SECRET & PII SCRUBBER
        // ============================================
        const redactIn = container.querySelector('#acs-redact-in');
        const redactOut = container.querySelector('#acs-redact-out');
        const vaultTbody = container.querySelector('#acs-vault-tbody');
        const vaultCount = container.querySelector('#acs-vault-count');
        const unmaskIn = container.querySelector('#acs-unmask-in');
        const unmaskOut = container.querySelector('#acs-unmask-out');

        const chkKeys = container.querySelector('#acs-chk-keys');
        const chkJwt = container.querySelector('#acs-chk-jwt');
        const chkPriv = container.querySelector('#acs-chk-priv');
        const chkDb = container.querySelector('#acs-chk-db');
        const chkEmail = container.querySelector('#acs-chk-email');
        const chkIp = container.querySelector('#acs-chk-ip');
        const chkPhone = container.querySelector('#acs-chk-phone');

        function runRedaction() {
            const raw = redactIn.value;
            vaultPlaceholderToReal = new Map();
            vaultRealToPlaceholder = new Map();
            vaultEntries = [];

            if (!raw) {
                redactOut.value = '';
                renderVaultTable();
                return;
            }

            const counters = Object.create(null);
            const registerSecret = (value, typeLabel, tagPrefix) => {
                if (vaultRealToPlaceholder.has(value)) {
                    return vaultRealToPlaceholder.get(value);
                }
                counters[tagPrefix] = (counters[tagPrefix] || 0) + 1;
                const placeholder = `<${tagPrefix}_${counters[tagPrefix]}>`;
                vaultRealToPlaceholder.set(value, placeholder);
                vaultPlaceholderToReal.set(placeholder, value);
                vaultEntries.push({ placeholder, type: typeLabel, preview: maskPreview(value) });
                return placeholder;
            };

            let result = raw;

            // Ordered from most specific/multi-line to general to prevent partial overlaps
            const rules = [];
            if (chkPriv.checked) {
                rules.push({
                    regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
                    type: 'Private Key',
                    tag: 'PRIVATE_KEY'
                });
            }
            if (chkJwt.checked) {
                rules.push({
                    regex: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
                    type: 'JWT Token',
                    tag: 'JWT'
                });
            }
            if (chkDb.checked) {
                rules.push({
                    regex: /\b(?:postgres|postgresql|mysql|mongodb(?:\+srv)?|redis|rediss|amqp):\/\/[^\s"'`<>]+/gi,
                    type: 'DB URL',
                    tag: 'DB_URL'
                });
            }
            if (chkKeys.checked) {
                rules.push({
                    regex: /\b(?:sk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[0-9A-Za-z-]{10,}|pk_(?:live|test)_[0-9A-Za-z]{16,})\b/g,
                    type: 'API Key',
                    tag: 'API_KEY'
                });
                rules.push({
                    regex: /(Bearer\s+)([A-Za-z0-9._~+/=-]{16,})/gi,
                    type: 'Bearer Token',
                    tag: 'BEARER_TOKEN',
                    keepPrefix: true
                });
            }
            if (chkEmail.checked) {
                rules.push({
                    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
                    type: 'Email',
                    tag: 'EMAIL'
                });
            }
            if (chkIp.checked) {
                rules.push({
                    regex: /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g,
                    type: 'IPv4',
                    tag: 'IP'
                });
            }
            if (chkPhone.checked) {
                rules.push({
                    regex: /(?<!\d)(?:\+84|0)(?:3|5|7|8|9)\d{8}(?!\d)/g,
                    type: 'Phone',
                    tag: 'PHONE'
                });
            }

            for (const rule of rules) {
                if (rule.keepPrefix) {
                    result = result.replace(rule.regex, (m, prefix, secret) => {
                        if (secret.startsWith('<') && secret.endsWith('>')) return m;
                        return prefix + registerSecret(secret, rule.type, rule.tag);
                    });
                } else {
                    result = result.replace(rule.regex, (match) => registerSecret(match, rule.type, rule.tag));
                }
            }

            redactOut.value = result;
            renderVaultTable();
        }

        function renderVaultTable() {
            vaultTbody.innerHTML = '';
            vaultCount.textContent = `${vaultEntries.length} mục đã ẩn`;
            vaultCount.className = vaultEntries.length > 0 ? 'acs-badge-warn' : 'acs-badge-ok';

            if (vaultEntries.length === 0) {
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = 3;
                td.style.cssText = 'color:var(--text-muted); text-align:center;';
                td.textContent = 'Chưa phát hiện dữ liệu nhạy cảm nào';
                tr.appendChild(td);
                vaultTbody.appendChild(tr);
                return;
            }

            vaultEntries.forEach(entry => {
                const tr = document.createElement('tr');
                const tdPh = document.createElement('td');
                const pill = document.createElement('span');
                pill.className = 'acs-pill';
                pill.textContent = entry.placeholder;
                tdPh.appendChild(pill);

                const tdType = document.createElement('td');
                tdType.textContent = entry.type;

                const tdPrev = document.createElement('td');
                tdPrev.style.fontFamily = 'var(--font-mono)';
                tdPrev.style.color = 'var(--text-secondary)';
                tdPrev.textContent = entry.preview;

                tr.appendChild(tdPh);
                tr.appendChild(tdType);
                tr.appendChild(tdPrev);
                vaultTbody.appendChild(tr);
            });
        }

        function runUnmask() {
            const text = unmaskIn.value;
            if (!text) {
                unmaskOut.value = '';
                return;
            }
            let restored = text;
            let count = 0;
            vaultPlaceholderToReal.forEach((realVal, placeholder) => {
                if (restored.includes(placeholder)) {
                    restored = restored.split(placeholder).join(realVal);
                    count++;
                }
            });
            unmaskOut.value = restored;
            if (window.showToast) {
                window.showToast(count > 0 ? `Đã khôi phục ${count} mục từ Vault cục bộ!` : 'Không tìm thấy placeholder nào khớp với Vault hiện tại.', count > 0 ? 'success' : 'info');
            }
        }

        redactIn.addEventListener('input', runRedaction);
        [chkKeys, chkJwt, chkPriv, chkDb, chkEmail, chkIp, chkPhone].forEach(c => c.addEventListener('change', runRedaction));

        container.querySelector('#acs-btn-sample').addEventListener('click', () => {
            redactIn.value = SAMPLE_SECRET_LOG;
            runRedaction();
            unmaskIn.value = 'Hãy kiểm tra kết nối <DB_URL_1> và rotate khóa <API_KEY_1> cho người dùng <EMAIL_1>.';
        });

        container.querySelector('#acs-btn-copy-redacted').addEventListener('click', (e) => {
            if (redactOut.value && window.copyToClipboard) window.copyToClipboard(redactOut.value, e.currentTarget);
        });

        container.querySelector('#acs-btn-unmask').addEventListener('click', runUnmask);
        container.querySelector('#acs-btn-copy-unmasked').addEventListener('click', (e) => {
            if (unmaskOut.value && window.copyToClipboard) window.copyToClipboard(unmaskOut.value, e.currentTarget);
        });

        container.querySelector('#acs-btn-clear-vault').addEventListener('click', () => {
            redactIn.value = '';
            redactOut.value = '';
            unmaskIn.value = '';
            unmaskOut.value = '';
            vaultPlaceholderToReal.clear();
            vaultRealToPlaceholder.clear();
            vaultEntries = [];
            renderVaultTable();
            if (window.showToast) window.showToast('Đã xóa sạch Vault trong RAM!', 'info');
        });

        // ============================================
        // TAB 2: TOKEN, COST & CONTEXT COMPACTOR
        // ============================================
        const modelSel = container.querySelector('#acs-model-select');
        const ctxLimitEl = container.querySelector('#acs-ctx-limit');
        const priceInEl = container.querySelector('#acs-price-in');
        const priceOutEl = container.querySelector('#acs-price-out');
        const estOutEl = container.querySelector('#acs-est-out');
        const tokenIn = container.querySelector('#acs-token-in');
        const stTokens = container.querySelector('#acs-st-tokens');
        const stChars = container.querySelector('#acs-st-chars');
        const stCostIn = container.querySelector('#acs-st-cost-in');
        const stCostCache = container.querySelector('#acs-st-cost-cache');
        const stCostTotal = container.querySelector('#acs-st-cost-total');
        const ctxPctEl = container.querySelector('#acs-ctx-pct');
        const ctxBarEl = container.querySelector('#acs-ctx-bar');
        const compactInfo = container.querySelector('#acs-compact-info');

        function updateTokenStats() {
            const text = tokenIn.value;
            const tokens = estimateTokens(text);
            const lines = text ? text.split(/\r?\n/).length : 0;
            const ctxLimit = Math.max(1024, parseInt(ctxLimitEl.value, 10) || 128000);
            const pIn = Math.max(0, parseFloat(priceInEl.value) || 0);
            const pOut = Math.max(0, parseFloat(priceOutEl.value) || 0);
            const outTokens = Math.max(0, parseInt(estOutEl.value, 10) || 0);

            const modelObj = MODELS.find(m => m.id === modelSel.value) || MODELS[0];
            const costIn = (tokens / 1e6) * pIn;
            const costCache = costIn * (1 - modelObj.cacheDiscount);
            const costOut = (outTokens / 1e6) * pOut;
            const total = costIn + costOut;

            stTokens.textContent = tokens.toLocaleString('en-US');
            stChars.textContent = `${text.length.toLocaleString('en-US')} / ${lines.toLocaleString('en-US')}`;
            stCostIn.textContent = `$${costIn.toFixed(5)}`;
            stCostCache.textContent = `$${costCache.toFixed(5)}`;
            stCostTotal.textContent = `$${total.toFixed(5)}`;

            const pct = (tokens / ctxLimit) * 100;
            ctxPctEl.textContent = `${pct.toFixed(2)}% (${tokens.toLocaleString('en-US')} / ${ctxLimit.toLocaleString('en-US')})`;
            ctxBarEl.style.width = `${Math.min(100, pct)}%`;
            if (pct >= 90) ctxBarEl.style.background = 'var(--accent-danger)';
            else if (pct >= 70) ctxBarEl.style.background = 'var(--accent-warning)';
            else ctxBarEl.style.background = 'var(--accent-success)';
        }

        modelSel.addEventListener('change', () => {
            const m = MODELS.find(x => x.id === modelSel.value);
            if (m && m.id !== 'custom') {
                ctxLimitEl.value = m.ctx;
                priceInEl.value = m.inPerM;
                priceOutEl.value = m.outPerM;
            }
            updateTokenStats();
        });

        [ctxLimitEl, priceInEl, priceOutEl, estOutEl, tokenIn].forEach(el => {
            el.addEventListener('input', () => {
                compactInfo.style.display = 'none';
                updateTokenStats();
            });
        });

        container.querySelector('#acs-btn-send-token').addEventListener('click', () => {
            tokenIn.value = redactOut.value || redactIn.value;
            updateTokenStats();
            tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === 'tokens'));
            panes.forEach(p => p.classList.toggle('active', p.id === 'acs-pane-tokens'));
        });

        container.querySelector('#acs-btn-compact').addEventListener('click', () => {
            const raw = tokenIn.value;
            if (!raw.trim()) return;
            const beforeTok = estimateTokens(raw);
            let compacted = raw;

            // If valid JSON, minify it
            try {
                const parsed = JSON.parse(raw);
                compacted = JSON.stringify(parsed);
            } catch (_) {
                // Otherwise compact logs/text: trim trailing spaces, collapse blank lines & consecutive duplicates
                const rawLines = raw.replace(/\r\n?/g, '\n').split('\n');
                const outLines = [];
                let prevLine = null;
                let dupCount = 0;

                const flushDup = () => {
                    if (dupCount > 0) {
                        outLines.push(`... (lặp lại ${dupCount} lần)`);
                        dupCount = 0;
                    }
                };

                for (const line of rawLines) {
                    const trimmed = line.replace(/[ \t]+$/g, '');
                    if (trimmed === '' && outLines[outLines.length - 1] === '') continue;
                    if (trimmed !== '' && trimmed === prevLine) {
                        dupCount++;
                        continue;
                    }
                    flushDup();
                    outLines.push(trimmed);
                    prevLine = trimmed;
                }
                flushDup();
                compacted = outLines.join('\n').trim();
            }

            tokenIn.value = compacted;
            const afterTok = estimateTokens(compacted);
            const saved = Math.max(0, beforeTok - afterTok);
            const savedPct = beforeTok > 0 ? ((saved / beforeTok) * 100).toFixed(1) : '0.0';
            updateTokenStats();
            compactInfo.textContent = `✅ Đã nén ngữ cảnh: tiết kiệm ${saved.toLocaleString('en-US')} tokens (~${savedPct}%).`;
            compactInfo.style.display = 'block';
        });

        container.querySelector('#acs-btn-copy-token-text').addEventListener('click', (e) => {
            if (tokenIn.value && window.copyToClipboard) window.copyToClipboard(tokenIn.value, e.currentTarget);
        });

        // ============================================
        // TAB 3: MCP & TOOL-CALLING SCHEMA BUILDER
        // ============================================
        const mcpNameEl = container.querySelector('#acs-mcp-name');
        const mcpDescEl = container.querySelector('#acs-mcp-desc');
        const paramsListEl = container.querySelector('#acs-params-list');
        const mcpOutEl = container.querySelector('#acs-mcp-out');
        const schemaTokensEl = container.querySelector('#acs-schema-tokens');
        const jsonImportEl = container.querySelector('#acs-json-import');

        function renderParams() {
            paramsListEl.innerHTML = '';
            mcpParams.forEach((p, idx) => {
                const row = document.createElement('div');
                row.className = 'acs-param-row';

                const inpName = document.createElement('input');
                inpName.type = 'text';
                inpName.className = 'tool-input';
                inpName.placeholder = 'Tên tham số';
                inpName.value = p.name;
                inpName.addEventListener('input', () => { p.name = inpName.value; updateMcpSchema(); });

                const selType = document.createElement('select');
                selType.className = 'tool-select';
                ['string', 'number', 'integer', 'boolean', 'array', 'object'].forEach(t => {
                    const opt = document.createElement('option');
                    opt.value = t;
                    opt.textContent = t;
                    if (p.type === t) opt.selected = true;
                    selType.appendChild(opt);
                });
                selType.addEventListener('change', () => { p.type = selType.value; updateMcpSchema(); });

                const inpDesc = document.createElement('input');
                inpDesc.type = 'text';
                inpDesc.className = 'tool-input';
                inpDesc.placeholder = 'Mô tả tham số...';
                inpDesc.value = p.desc;
                inpDesc.addEventListener('input', () => { p.desc = inpDesc.value; updateMcpSchema(); });

                const lblReq = document.createElement('label');
                lblReq.style.cssText = 'display:inline-flex; align-items:center; gap:4px; font-size:11px; color:var(--text-secondary); cursor:pointer;';
                const chkReq = document.createElement('input');
                chkReq.type = 'checkbox';
                chkReq.checked = !!p.required;
                chkReq.addEventListener('change', () => { p.required = chkReq.checked; updateMcpSchema(); });
                lblReq.appendChild(chkReq);
                lblReq.appendChild(document.createTextNode('Req'));

                const btnDel = document.createElement('button');
                btnDel.type = 'button';
                btnDel.className = 'tool-btn tool-btn-sm';
                btnDel.textContent = '✕';
                btnDel.title = 'Xóa tham số';
                btnDel.addEventListener('click', () => {
                    mcpParams.splice(idx, 1);
                    renderParams();
                    updateMcpSchema();
                });

                row.appendChild(inpName);
                row.appendChild(selType);
                row.appendChild(inpDesc);
                row.appendChild(lblReq);
                row.appendChild(btnDel);
                paramsListEl.appendChild(row);
            });
        }

        function updateMcpSchema() {
            const safeName = (mcpNameEl.value.trim() || 'my_tool').replace(/[^a-zA-Z0-9_-]/g, '_');
            const desc = mcpDescEl.value.trim() || 'Tool description';

            const properties = {};
            const required = [];
            mcpParams.forEach(p => {
                const key = p.name.trim();
                if (!key) return;
                const propDef = { type: p.type };
                if (p.desc.trim()) propDef.description = p.desc.trim();
                if (p.type === 'array') propDef.items = { type: 'string' };
                properties[key] = propDef;
                if (p.required) required.push(key);
            });

            const jsonSchema = {
                type: 'object',
                properties,
                ...(required.length ? { required } : {}),
                additionalProperties: false
            };

            let payload;
            if (currentSchemaFormat === 'mcp') {
                payload = {
                    jsonrpc: '2.0',
                    id: 1,
                    result: {
                        tools: [{
                            name: safeName,
                            description: desc,
                            inputSchema: jsonSchema
                        }]
                    }
                };
            } else if (currentSchemaFormat === 'openai') {
                payload = {
                    type: 'function',
                    function: {
                        name: safeName,
                        description: desc,
                        strict: true,
                        parameters: jsonSchema
                    }
                };
            } else if (currentSchemaFormat === 'anthropic') {
                payload = {
                    name: safeName,
                    description: desc,
                    input_schema: jsonSchema
                };
            } else {
                const geminiProps = {};
                Object.entries(properties).forEach(([k, v]) => {
                    geminiProps[k] = {
                        type: v.type.toUpperCase(),
                        ...(v.description ? { description: v.description } : {})
                    };
                });
                payload = {
                    name: safeName,
                    description: desc,
                    parameters: {
                        type: 'OBJECT',
                        properties: geminiProps,
                        ...(required.length ? { required } : {})
                    }
                };
            }

            const formatted = JSON.stringify(payload, null, 2);
            mcpOutEl.value = formatted;
            const tok = estimateTokens(formatted);
            schemaTokensEl.textContent = `~${tok} tokens overhead`;
        }

        mcpNameEl.addEventListener('input', updateMcpSchema);
        mcpDescEl.addEventListener('input', updateMcpSchema);

        container.querySelector('#acs-btn-add-param').addEventListener('click', () => {
            mcpParams.push({ name: `param_${mcpParams.length + 1}`, type: 'string', required: false, desc: '' });
            renderParams();
            updateMcpSchema();
        });

        container.querySelectorAll('.acs-mcp-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const pr = MCP_PRESETS[btn.dataset.preset];
                if (!pr) return;
                mcpNameEl.value = pr.name;
                mcpDescEl.value = pr.desc;
                mcpParams = JSON.parse(JSON.stringify(pr.params));
                renderParams();
                updateMcpSchema();
            });
        });

        container.querySelectorAll('.acs-fmt-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentSchemaFormat = btn.dataset.fmt;
                container.querySelectorAll('.acs-fmt-btn').forEach(b => b.classList.toggle('tool-btn-primary', b === btn));
                updateMcpSchema();
            });
        });

        container.querySelector('#acs-btn-import-json').addEventListener('click', () => {
            try {
                const obj = JSON.parse(jsonImportEl.value.trim());
                if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
                    throw new Error('Cần một JSON Object');
                }
                mcpParams = Object.entries(obj).map(([k, v]) => {
                    let t = 'string';
                    if (typeof v === 'boolean') t = 'boolean';
                    else if (typeof v === 'number') t = Number.isInteger(v) ? 'integer' : 'number';
                    else if (Array.isArray(v)) t = 'array';
                    else if (v && typeof v === 'object') t = 'object';
                    return { name: k, type: t, required: true, desc: '' };
                });
                renderParams();
                updateMcpSchema();
                if (window.showToast) window.showToast(`Đã suy diễn ${mcpParams.length} tham số từ JSON!`, 'success');
            } catch (err) {
                if (window.showToast) window.showToast('JSON mẫu không hợp lệ!', 'error');
            }
        });

        container.querySelector('#acs-btn-copy-mcp').addEventListener('click', (e) => {
            if (mcpOutEl.value && window.copyToClipboard) window.copyToClipboard(mcpOutEl.value, e.currentTarget);
        });

        container.querySelector('#acs-btn-dl-mcp').addEventListener('click', () => {
            const safeName = (mcpNameEl.value.trim() || 'tool').replace(/[^a-zA-Z0-9_-]/g, '_');
            const blob = new Blob([mcpOutEl.value], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${safeName}-${currentSchemaFormat}-schema.json`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });

        // Initial render
        redactIn.value = SAMPLE_SECRET_LOG;
        runRedaction();
        tokenIn.value = redactOut.value;
        updateTokenStats();
        renderParams();
        updateMcpSchema();
    }
});
