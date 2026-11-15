/* ============================================
   DevTools Hub - CSP & Security Headers Builder
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'CSP & Security Headers',
    icon: '🔐',
    category: 'Web',
    version: '0.7.1',
    description: 'Thiết kế Content-Security-Policy (CSP), HSTS, CORS, X-Frame-Options và xuất cấu hình Nginx, Apache, Vercel, HTML',

    render(container) {
        if (!document.getElementById('csp-headers-style')) {
            const style = document.createElement('style');
            style.id = 'csp-headers-style';
            style.textContent = `
                .csp-layout { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 1.25rem; }
                @media (max-width: 960px) { .csp-layout { grid-template-columns: 1fr; } }
                .csp-card { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; }
                .csp-card-title { font-size: var(--fs-sm); font-weight: 600; color: var(--text-primary); margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center; }
                .csp-dir-row { display: grid; grid-template-columns: 130px 1fr; gap: 0.75rem; align-items: start; padding: 0.55rem 0; border-bottom: 1px dashed var(--border-color); }
                .csp-dir-row:last-child { border-bottom: none; }
                @media (max-width: 600px) { .csp-dir-row { grid-template-columns: 1fr; gap: 0.35rem; } }
                .csp-dir-name { font-family: monospace; font-size: var(--fs-xs); font-weight: 600; color: var(--text-primary); padding-top: 0.35rem; }
                .csp-chips { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.4rem; }
                .csp-chip { padding: 3px 8px; font-family: monospace; font-size: 11px; border: 1px solid var(--border-color); border-radius: 4px; background: var(--bg-primary); color: var(--text-secondary); cursor: pointer; user-select: none; transition: all 0.15s ease; }
                .csp-chip.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); font-weight: 600; }
                .csp-tabs { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
                .csp-tab { padding: 5px 12px; font-size: var(--fs-xs); font-weight: 600; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-primary); color: var(--text-secondary); cursor: pointer; }
                .csp-tab.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); }
                .csp-score-badge { display: inline-flex; align-items: center; gap: 0.35rem; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 700; }
                .csp-score-good { background: rgba(16, 185, 129, 0.15); color: var(--accent-success); border: 1px solid rgba(16, 185, 129, 0.3); }
                .csp-score-warn { background: rgba(245, 158, 11, 0.15); color: var(--accent-warning); border: 1px solid rgba(245, 158, 11, 0.3); }
            `;
            document.head.appendChild(style);
        }

        const directives = [
            { id: 'default-src', label: 'default-src', tokens: ["'self'", "'none'", "https:"], defaultTokens: ["'self'"], placeholder: 'VD: https://*.example.com' },
            { id: 'script-src', label: 'script-src', tokens: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "'strict-dynamic'", "https:"], defaultTokens: ["'self'"], placeholder: 'VD: https://cdn.jsdelivr.net' },
            { id: 'style-src', label: 'style-src', tokens: ["'self'", "'unsafe-inline'", "https:"], defaultTokens: ["'self'", "'unsafe-inline'"], placeholder: 'VD: https://fonts.googleapis.com' },
            { id: 'img-src', label: 'img-src', tokens: ["'self'", "data:", "blob:", "https:"], defaultTokens: ["'self'", "data:", "https:"], placeholder: 'VD: https://images.unsplash.com' },
            { id: 'font-src', label: 'font-src', tokens: ["'self'", "data:", "https:"], defaultTokens: ["'self'", "https:", "data:"], placeholder: 'VD: https://fonts.gstatic.com' },
            { id: 'connect-src', label: 'connect-src', tokens: ["'self'", "https:", "wss:"], defaultTokens: ["'self'"], placeholder: 'VD: https://api.example.com' },
            { id: 'frame-ancestors', label: 'frame-ancestors', tokens: ["'none'", "'self'"], defaultTokens: ["'none'"], placeholder: 'Chống Clickjacking' },
            { id: 'base-uri', label: 'base-uri', tokens: ["'self'", "'none'"], defaultTokens: ["'self'"], placeholder: '' },
            { id: 'form-action', label: 'form-action', tokens: ["'self'", "'none'"], defaultTokens: ["'self'"], placeholder: '' }
        ];

        const state = {
            format: 'nginx',
            upgradeInsecure: true,
            hstsMaxAge: '31536000',
            hstsSubdomains: true,
            hstsPreload: true,
            xFrame: 'DENY',
            xContentType: true,
            referrer: 'strict-origin-when-cross-origin',
            permissions: 'camera=(), microphone=(), geolocation=()',
            corsOrigin: '',
            dirs: {}
        };

        directives.forEach(d => {
            state.dirs[d.id] = {
                tokens: new Set(d.defaultTokens),
                custom: ''
            };
        });

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🔐 CSP & HTTP Security Headers Builder</h2>
                    <p class="tool-description">Thiết kế chính sách bảo mật Content-Security-Policy (CSP), HSTS, X-Frame-Options, Referrer-Policy và xuất cấu hình cho Nginx, Apache, Vercel, Cloudflare hoặc HTML Meta.</p>
                </div>

                <div class="tool-body">
                    <div class="tool-actions" style="justify-content: space-between; flex-wrap: wrap;">
                        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                            <span style="font-size:var(--fs-xs); color:var(--text-tertiary); align-self:center;">Mẫu cấu hình (Presets):</span>
                            <button type="button" class="tool-btn tool-btn-sm csp-preset" data-preset="strict">🛡️ Strict SPA / API</button>
                            <button type="button" class="tool-btn tool-btn-sm csp-preset" data-preset="modern">🌐 Web + Google Fonts + CDN</button>
                            <button type="button" class="tool-btn tool-btn-sm csp-preset" data-preset="relaxed">⚡ Balanced / Legacy</button>
                        </div>
                        <span id="csp-audit-badge" class="csp-score-badge csp-score-good">✅ Bảo mật tốt</span>
                    </div>

                    <div class="csp-layout">
                        <!-- Left: Directives & Security Headers -->
                        <div>
                            <div class="csp-card">
                                <div class="csp-card-title">
                                    <span>1. Content-Security-Policy (CSP) Directives</span>
                                    <label style="font-size:var(--fs-xs); font-weight:400; display:flex; align-items:center; gap:0.35rem; cursor:pointer;">
                                        <input type="checkbox" id="csp-upgrade-insecure" checked style="accent-color:var(--accent-primary);">
                                        upgrade-insecure-requests
                                    </label>
                                </div>
                                <div id="csp-directives-list">
                                    ${directives.map(d => `
                                        <div class="csp-dir-row" data-dir="${d.id}">
                                            <div class="csp-dir-name">${d.label}</div>
                                            <div>
                                                <div class="csp-chips">
                                                    ${d.tokens.map(t => `<span class="csp-chip ${d.defaultTokens.includes(t) ? 'active' : ''}" data-dir="${d.id}" data-token="${t}">${t}</span>`).join('')}
                                                </div>
                                                ${d.placeholder ? `<input type="text" class="tool-input csp-custom-domain" data-dir="${d.id}" placeholder="${d.placeholder}" style="padding: 5px 8px; font-size: 12px; font-family: monospace;">` : ''}
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>

                            <div class="csp-card">
                                <div class="csp-card-title"><span>2. Các HTTP Security Headers thiết yếu khác</span></div>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                                    <div class="tool-group">
                                        <label class="tool-label">Strict-Transport-Security (HSTS)</label>
                                        <select id="csp-hsts-age" class="tool-select">
                                            <option value="31536000" selected>1 năm (31536000s - Khuyên dùng)</option>
                                            <option value="63072000">2 năm (63072000s - Preload chuẩn)</option>
                                            <option value="86400">1 ngày (86400s - Testing)</option>
                                            <option value="0">Tắt HSTS</option>
                                        </select>
                                    </div>
                                    <div class="tool-group">
                                        <label class="tool-label">X-Frame-Options</label>
                                        <select id="csp-xframe" class="tool-select">
                                            <option value="DENY" selected>DENY (Chặn mọi iframe)</option>
                                            <option value="SAMEORIGIN">SAMEORIGIN (Chỉ cùng domain)</option>
                                            <option value="">Không xuất</option>
                                        </select>
                                    </div>
                                    <div class="tool-group">
                                        <label class="tool-label">Referrer-Policy</label>
                                        <select id="csp-referrer" class="tool-select">
                                            <option value="strict-origin-when-cross-origin" selected>strict-origin-when-cross-origin</option>
                                            <option value="no-referrer">no-referrer</option>
                                            <option value="same-origin">same-origin</option>
                                            <option value="origin-when-cross-origin">origin-when-cross-origin</option>
                                        </select>
                                    </div>
                                    <div class="tool-group">
                                        <label class="tool-label">CORS Access-Control-Allow-Origin</label>
                                        <input type="text" id="csp-cors" class="tool-input" placeholder="Để trống hoặc nhập https://app.com, *" style="font-family: monospace;">
                                    </div>
                                </div>
                                <div class="tool-group" style="margin-top:0.75rem;">
                                    <label class="tool-label">Permissions-Policy</label>
                                    <input type="text" id="csp-permissions" class="tool-input" value="camera=(), microphone=(), geolocation=()" style="font-family: monospace; font-size: 12px;">
                                </div>
                            </div>
                        </div>

                        <!-- Right: Output & Audit -->
                        <div>
                            <div class="csp-card" style="position: sticky; top: 72px;">
                                <div class="csp-card-title">
                                    <span>3. Xuất cấu hình (Export Target)</span>
                                    <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="csp-btn-copy">📋 Copy cấu hình</button>
                                </div>

                                <div class="csp-tabs" id="csp-format-tabs">
                                    <button type="button" class="csp-tab active" data-fmt="nginx">Nginx</button>
                                    <button type="button" class="csp-tab" data-fmt="vercel">vercel.json</button>
                                    <button type="button" class="csp-tab" data-fmt="apache">Apache (.htaccess)</button>
                                    <button type="button" class="csp-tab" data-fmt="cloudflare">Cloudflare / Express</button>
                                    <button type="button" class="csp-tab" data-fmt="html">HTML &lt;meta&gt;</button>
                                </div>

                                <textarea id="csp-output" class="tool-textarea" rows="18" readonly style="font-family: monospace; font-size: 12.5px; line-height: 1.55;"></textarea>

                                <div id="csp-warnings" style="margin-top: 0.75rem; font-size: var(--fs-xs); color: var(--text-secondary); line-height: 1.5;"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const outputEl = container.querySelector('#csp-output');
        const warningsEl = container.querySelector('#csp-warnings');
        const auditBadge = container.querySelector('#csp-audit-badge');
        const upgradeEl = container.querySelector('#csp-upgrade-insecure');
        const hstsAgeEl = container.querySelector('#csp-hsts-age');
        const xframeEl = container.querySelector('#csp-xframe');
        const referrerEl = container.querySelector('#csp-referrer');
        const corsEl = container.querySelector('#csp-cors');
        const permsEl = container.querySelector('#csp-permissions');
        const copyBtn = container.querySelector('#csp-btn-copy');

        function buildCspString() {
            const parts = [];
            directives.forEach(d => {
                const entry = state.dirs[d.id];
                const tokens = Array.from(entry.tokens);
                const custom = (entry.custom || '').trim();
                const all = tokens.concat(custom ? custom.split(/\s+/) : []);
                if (all.length > 0) {
                    parts.push(`${d.label} ${all.join(' ')}`);
                }
            });
            if (upgradeEl.checked) {
                parts.push('upgrade-insecure-requests');
            }
            return parts.join('; ');
        }

        function buildHeadersMap() {
            const headers = {};
            const csp = buildCspString();
            if (csp) headers['Content-Security-Policy'] = csp;

            const maxAge = parseInt(hstsAgeEl.value, 10);
            if (maxAge > 0) {
                headers['Strict-Transport-Security'] = `max-age=${maxAge}; includeSubDomains; preload`;
            }
            if (xframeEl.value) {
                headers['X-Frame-Options'] = xframeEl.value;
            }
            headers['X-Content-Type-Options'] = 'nosniff';
            if (referrerEl.value) {
                headers['Referrer-Policy'] = referrerEl.value;
            }
            if (permsEl.value.trim()) {
                headers['Permissions-Policy'] = permsEl.value.trim();
            }
            if (corsEl.value.trim()) {
                headers['Access-Control-Allow-Origin'] = corsEl.value.trim();
            }
            return headers;
        }

        function renderOutput() {
            const headers = buildHeadersMap();
            const csp = headers['Content-Security-Policy'] || '';
            let out = '';

            if (state.format === 'nginx') {
                out = `# Nginx Security Headers (đặt trong block server hoặc location)\n`;
                Object.entries(headers).forEach(([k, v]) => {
                    out += `add_header ${k} "${v}" always;\n`;
                });
            } else if (state.format === 'apache') {
                out = `# Apache .htaccess Security Headers (yêu cầu mod_headers)\n<IfModule mod_headers.c>\n`;
                Object.entries(headers).forEach(([k, v]) => {
                    out += `    Header always set ${k} "${v}"\n`;
                });
                out += `</IfModule>`;
            } else if (state.format === 'vercel') {
                const obj = {
                    headers: [
                        {
                            source: '/(.*)',
                            headers: Object.entries(headers).map(([key, value]) => ({ key, value }))
                        }
                    ]
                };
                out = JSON.stringify(obj, null, 2);
            } else if (state.format === 'cloudflare') {
                out = `// Node.js / Express / Cloudflare Workers middleware\nconst securityHeaders = ${JSON.stringify(headers, null, 2)};\n\n// Express.js:\napp.use((req, res, next) => {\n  Object.entries(securityHeaders).forEach(([k, v]) => res.setHeader(k, v));\n  next();\n});`;
            } else if (state.format === 'html') {
                out = `<!-- Đặt trong thẻ <head> (Lưu ý: frame-ancestors và HSTS chỉ hoạt động qua HTTP Header) -->\n`;
                out += `<meta http-equiv="Content-Security-Policy" content="${csp}">\n`;
                if (headers['Referrer-Policy']) {
                    out += `<meta name="referrer" content="${headers['Referrer-Policy']}">`;
                }
            }

            outputEl.value = out;
            auditPolicy(csp);
        }

        function auditPolicy(csp) {
            const issues = [];
            if (csp.includes("'unsafe-eval'")) {
                issues.push("⚠️ <code>'unsafe-eval'</code> cho phép thực thi chuỗi JS động (eval), làm tăng nguy cơ XSS.");
            }
            if (state.dirs['script-src'].tokens.has("'unsafe-inline'")) {
                issues.push("⚠️ <code>script-src 'unsafe-inline'</code> làm giảm hiệu quả chống XSS; nên dùng nonce hoặc hash nếu có thể.");
            }
            if (corsEl.value.trim() === '*') {
                issues.push("⚠️ <code>Access-Control-Allow-Origin: *</code> cho phép mọi domain gọi API public.");
            }

            if (issues.length === 0) {
                auditBadge.className = 'csp-score-badge csp-score-good';
                auditBadge.textContent = '✅ Chính sách CSP an toàn (Grade A+)';
                warningsEl.innerHTML = '💡 Mẹo: Sử dụng <code>Content-Security-Policy-Report-Only</code> trước khi áp dụng chính thức trên Production.';
            } else {
                auditBadge.className = 'csp-score-badge csp-score-warn';
                auditBadge.textContent = `⚠️ Có ${issues.length} lưu ý bảo mật`;
                warningsEl.innerHTML = issues.join('<br>');
            }
        }

        container.querySelector('#csp-directives-list').addEventListener('click', (e) => {
            const chip = e.target.closest('.csp-chip');
            if (!chip) return;
            const dirId = chip.dataset.dir;
            const token = chip.dataset.token;
            const set = state.dirs[dirId].tokens;

            if (set.has(token)) {
                set.delete(token);
                chip.classList.remove('active');
            } else {
                if (token === "'none'") {
                    set.clear();
                    chip.parentElement.querySelectorAll('.csp-chip').forEach(c => c.classList.remove('active'));
                } else {
                    set.delete("'none'");
                    const noneChip = chip.parentElement.querySelector('[data-token="\'none\'"]');
                    if (noneChip) noneChip.classList.remove('active');
                }
                set.add(token);
                chip.classList.add('active');
            }
            renderOutput();
        });

        container.querySelectorAll('.csp-custom-domain').forEach(inp => {
            inp.addEventListener('input', () => {
                state.dirs[inp.dataset.dir].custom = inp.value;
                renderOutput();
            });
        });

        [upgradeEl, hstsAgeEl, xframeEl, referrerEl, corsEl, permsEl].forEach(el => {
            el.addEventListener('input', renderOutput);
            el.addEventListener('change', renderOutput);
        });

        container.querySelector('#csp-format-tabs').addEventListener('click', (e) => {
            const btn = e.target.closest('.csp-tab');
            if (!btn) return;
            container.querySelectorAll('.csp-tab').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            state.format = btn.dataset.fmt;
            renderOutput();
        });

        container.querySelectorAll('.csp-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const p = btn.dataset.preset;
                directives.forEach(d => {
                    state.dirs[d.id].tokens.clear();
                    state.dirs[d.id].custom = '';
                });

                if (p === 'strict') {
                    state.dirs['default-src'].tokens.add("'none'");
                    state.dirs['script-src'].tokens.add("'self'");
                    state.dirs['style-src'].tokens.add("'self'");
                    state.dirs['img-src'].tokens.add("'self'");
                    state.dirs['font-src'].tokens.add("'self'");
                    state.dirs['connect-src'].tokens.add("'self'");
                    state.dirs['frame-ancestors'].tokens.add("'none'");
                    state.dirs['base-uri'].tokens.add("'self'");
                    state.dirs['form-action'].tokens.add("'self'");
                } else if (p === 'modern') {
                    state.dirs['default-src'].tokens.add("'self'");
                    state.dirs['script-src'].tokens.add("'self'");
                    state.dirs['script-src'].custom = 'https://cdn.jsdelivr.net';
                    state.dirs['style-src'].tokens.add("'self'");
                    state.dirs['style-src'].tokens.add("'unsafe-inline'");
                    state.dirs['style-src'].custom = 'https://fonts.googleapis.com';
                    state.dirs['font-src'].tokens.add("'self'");
                    state.dirs['font-src'].tokens.add('data:');
                    state.dirs['font-src'].custom = 'https://fonts.gstatic.com';
                    state.dirs['img-src'].tokens.add("'self'");
                    state.dirs['img-src'].tokens.add('data:');
                    state.dirs['img-src'].tokens.add('https:');
                    state.dirs['connect-src'].tokens.add("'self'");
                    state.dirs['connect-src'].tokens.add('https:');
                    state.dirs['frame-ancestors'].tokens.add("'none'");
                } else {
                    state.dirs['default-src'].tokens.add("'self'");
                    state.dirs['script-src'].tokens.add("'self'");
                    state.dirs['script-src'].tokens.add("'unsafe-inline'");
                    state.dirs['style-src'].tokens.add("'self'");
                    state.dirs['style-src'].tokens.add("'unsafe-inline'");
                    state.dirs['img-src'].tokens.add("'self'");
                    state.dirs['img-src'].tokens.add('data:');
                    state.dirs['img-src'].tokens.add('https:');
                    state.dirs['frame-ancestors'].tokens.add("'self'");
                }

                // Sync UI chips & inputs
                container.querySelectorAll('.csp-chip').forEach(chip => {
                    const has = state.dirs[chip.dataset.dir].tokens.has(chip.dataset.token);
                    chip.classList.toggle('active', has);
                });
                container.querySelectorAll('.csp-custom-domain').forEach(inp => {
                    inp.value = state.dirs[inp.dataset.dir].custom || '';
                });

                renderOutput();
                window.showToast?.('Đã áp dụng mẫu cấu hình!', 'success');
            });
        });

        copyBtn.addEventListener('click', () => {
            window.copyToClipboard?.(outputEl.value, copyBtn);
        });

        renderOutput();
    }
});
