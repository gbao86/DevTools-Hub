/* ============================================
   DevTools Hub - JSON Formatter & JSONPath Finder
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'JSON Formatter & Path Finder',
    icon: '📋',
    category: 'Formatter',
    version: '0.7.1',
    description: 'Format, validate, minify JSON kết hợp Tree View tương tác để tìm kiếm key và trích xuất biểu thức JSONPath tức thì',

    render(container) {
        if (!document.getElementById('json-fmt-path-style')) {
            const style = document.createElement('style');
            style.id = 'json-fmt-path-style';
            style.textContent = `
                .jfp-split { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: start; }
                @media (max-width: 900px) { .jfp-split { grid-template-columns: 1fr; } }
                .jfp-panel { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
                .jfp-panel-head { padding: 0.65rem 1rem; background: var(--bg-tertiary); border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
                .jfp-path-bar { display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1rem; background: var(--bg-primary); border-bottom: 1px solid var(--border-color); flex-wrap: wrap; }
                .jfp-tree-box { padding: 0.85rem 1rem; max-height: 460px; overflow: auto; font-family: var(--font-mono); font-size: var(--fs-sm); line-height: 1.65; }
                .jfp-node { margin-left: 16px; }
                .jfp-node.root { margin-left: 0; }
                .jfp-item { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border-radius: 4px; cursor: pointer; user-select: none; }
                .jfp-item:hover { background: var(--bg-tertiary); }
                .jfp-item.selected { background: rgba(99, 102, 241, 0.18); outline: 1px solid var(--accent-primary); }
                .jfp-item.hidden { display: none; }
                .jfp-toggler { display: inline-block; width: 14px; font-size: 10px; color: var(--text-tertiary); transition: transform 0.15s ease; text-align: center; }
                .jfp-toggler.collapsed { transform: rotate(-90deg); }
                .jfp-key { color: #a78bfa; font-weight: 500; }
                .jfp-val-string { color: #34d399; word-break: break-all; }
                .jfp-val-number { color: #38bdf8; }
                .jfp-val-boolean { color: #fbbf24; font-weight: 600; }
                .jfp-val-null { color: #f87171; font-weight: 600; }
                .jfp-children.collapsed { display: none; }
            `;
            document.head.appendChild(style);
        }

        const sampleJson = {
            store: {
                name: "DevTools Hub Store",
                isOpen: true,
                books: [
                    { id: 101, category: "architecture", author: "Martin Fowler", title: "Refactoring", price: 42.5 },
                    { id: 102, category: "security", author: "Bruce Schneier", title: "Applied Cryptography", price: 55.0 }
                ]
            },
            meta: { version: "0.7.1", updated: "2026-11-15" }
        };

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>📋 JSON Formatter, Validator & Path Finder</h2>
                    <p class="tool-description">Định dạng (Prettify), nén (Minify), kiểm tra lỗi cú pháp theo dòng/cột và duyệt cây JSON tương tác để lấy biểu thức <code>JSONPath</code> bằng 1 cú click.</p>
                </div>

                <div class="tool-body">
                    <!-- Top Toolbar -->
                    <div class="tool-actions" style="justify-content: space-between; flex-wrap: wrap;">
                        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                            <button type="button" class="tool-btn tool-btn-primary" id="jfp-btn-format">✨ Format (Prettify)</button>
                            <button type="button" class="tool-btn" id="jfp-btn-minify">⚡ Minify</button>
                            <button type="button" class="tool-btn" id="jfp-btn-validate">🔍 Validate</button>
                            <button type="button" class="tool-btn" id="jfp-btn-sample">💡 Ví dụ mẫu</button>
                            <button type="button" class="tool-btn tool-btn-danger" id="jfp-btn-clear">🗑️ Xóa</button>
                        </div>
                        <div style="display:flex; align-items:center; gap:0.5rem;">
                            <span style="font-size:var(--fs-xs); color:var(--text-secondary);">Thụt lề (Indent):</span>
                            <select id="jfp-indent" class="tool-select" style="padding: 6px 28px 6px 10px; font-size: var(--fs-xs);">
                                <option value="2" selected>2 spaces</option>
                                <option value="4">4 spaces</option>
                                <option value="tab">Tab</option>
                            </select>
                        </div>
                    </div>

                    <div id="jfp-status" style="display:none;"></div>

                    <div class="jfp-split">
                        <!-- Left: JSON Editor / Formatted Text -->
                        <div class="jfp-panel">
                            <div class="jfp-panel-head">
                                <span style="font-size:var(--fs-sm); font-weight:600;">📄 JSON Input / Formatted Text</span>
                                <button type="button" class="tool-btn tool-btn-sm" id="jfp-btn-copy-json">📋 Copy JSON</button>
                            </div>
                            <textarea id="jfp-input" class="tool-textarea" rows="19" spellcheck="false" style="border:none; border-radius:0; min-height:430px; font-family:var(--font-mono); font-size:13px;" placeholder="Dán hoặc nhập JSON vào đây..."></textarea>
                        </div>

                        <!-- Right: Interactive Tree & JSONPath Finder -->
                        <div class="jfp-panel">
                            <div class="jfp-panel-head">
                                <span style="font-size:var(--fs-sm); font-weight:600;">🌳 Tree View & JSONPath Finder</span>
                                <div style="display:flex; gap:0.4rem;">
                                    <button type="button" class="tool-btn tool-btn-sm" id="jfp-btn-expand">▼ Mở hết</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="jfp-btn-collapse">▶ Thu gọn</button>
                                </div>
                            </div>

                            <div class="jfp-path-bar">
                                <span style="font-size:var(--fs-xs); color:var(--text-tertiary); font-weight:600;">JSONPath:</span>
                                <input type="text" id="jfp-path-out" class="tool-input" readonly value="$" style="flex:1; padding:5px 10px; font-family:var(--font-mono); font-size:12.5px;">
                                <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="jfp-btn-copy-path">📋 Copy Path</button>
                                <button type="button" class="tool-btn tool-btn-sm" id="jfp-btn-copy-val" title="Copy giá trị của node đang chọn">Copy Value</button>
                            </div>

                            <div style="padding: 0.5rem 1rem; border-bottom: 1px solid var(--border-color); background: var(--bg-secondary);">
                                <input type="text" id="jfp-search" class="tool-input" placeholder="🔎 Lọc nhanh theo tên key trong cây JSON..." style="padding: 5px 10px; font-size: 12.5px;">
                            </div>

                            <div id="jfp-tree" class="jfp-tree-box"></div>
                        </div>
                    </div>

                    <!-- Stats -->
                    <div class="tool-stats" id="jfp-stats">
                        <div class="tool-stat">
                            <div class="tool-stat-value" id="jfp-stat-size">0 B</div>
                            <div class="tool-stat-label">Kích thước</div>
                        </div>
                        <div class="tool-stat">
                            <div class="tool-stat-value" id="jfp-stat-keys">0</div>
                            <div class="tool-stat-label">Tổng số Keys</div>
                        </div>
                        <div class="tool-stat">
                            <div class="tool-stat-value" id="jfp-stat-depth">0</div>
                            <div class="tool-stat-label">Độ sâu (Max Depth)</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const inputEl = container.querySelector('#jfp-input');
        const indentEl = container.querySelector('#jfp-indent');
        const statusEl = container.querySelector('#jfp-status');
        const treeEl = container.querySelector('#jfp-tree');
        const pathOutEl = container.querySelector('#jfp-path-out');
        const searchEl = container.querySelector('#jfp-search');
        const statSize = container.querySelector('#jfp-stat-size');
        const statKeys = container.querySelector('#jfp-stat-keys');
        const statDepth = container.querySelector('#jfp-stat-depth');

        let parsedData = null;
        let selectedVal = null;

        function getIndent() {
            return indentEl.value === 'tab' ? '\t' : (parseInt(indentEl.value, 10) || 2);
        }

        function formatBytes(bytes) {
            if (bytes === 0) return '0 B';
            const k = 1024;
            const sizes = ['B', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        }

        function countKeys(obj) {
            if (obj === null || typeof obj !== 'object') return 0;
            if (Array.isArray(obj)) return obj.reduce((acc, v) => acc + countKeys(v), 0);
            const keys = Object.keys(obj);
            return keys.length + keys.reduce((acc, k) => acc + countKeys(obj[k]), 0);
        }

        function calcDepth(obj) {
            if (obj === null || typeof obj !== 'object') return 0;
            const vals = Array.isArray(obj) ? obj : Object.values(obj);
            if (vals.length === 0) return 1;
            return 1 + Math.max(...vals.map(calcDepth));
        }

        function showStatus(ok, msg) {
            statusEl.style.display = 'block';
            statusEl.innerHTML = '';
            const box = document.createElement('div');
            if (ok) {
                box.style.cssText = 'padding:8px 12px; border-radius:6px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); color:var(--accent-success); font-size:var(--fs-xs);';
                box.appendChild(document.createTextNode('✅ '));
                const strong = document.createElement('strong');
                strong.textContent = 'JSON Hợp lệ: ';
                box.appendChild(strong);
                box.appendChild(document.createTextNode(String(msg ?? '')));
            } else {
                box.style.cssText = 'padding:8px 12px; border-radius:6px; background:rgba(239,68,68,0.12); border:1px solid rgba(239,68,68,0.3); color:var(--accent-danger); font-size:var(--fs-xs); font-family:var(--font-mono);';
                box.appendChild(document.createTextNode('❌ '));
                const strong = document.createElement('strong');
                strong.textContent = 'Lỗi cú pháp JSON: ';
                box.appendChild(strong);
                box.appendChild(document.createTextNode(String(msg ?? '')));
            }
            statusEl.appendChild(box);
        }

        function buildTreeDom(val, keyLabel, path, isRoot = false) {
            const node = document.createElement('div');
            node.className = 'jfp-node' + (isRoot ? ' root' : '');

            const isObj = val !== null && typeof val === 'object';
            const isArr = Array.isArray(val);

            const item = document.createElement('div');
            item.className = 'jfp-item';
            item.dataset.path = path;
            item.dataset.key = keyLabel !== null ? String(keyLabel).toLowerCase() : '';

            const toggler = document.createElement('span');
            toggler.className = 'jfp-toggler';
            if (isObj && Object.keys(val).length > 0) {
                toggler.textContent = '▼';
            } else {
                toggler.textContent = ' ';
            }
            item.appendChild(toggler);

            if (keyLabel !== null) {
                const kSpan = document.createElement('span');
                kSpan.className = 'jfp-key';
                kSpan.textContent = typeof keyLabel === 'number' ? `[${keyLabel}]:` : `"${keyLabel}":`;
                item.appendChild(kSpan);
            }

            if (isObj) {
                const count = isArr ? val.length : Object.keys(val).length;
                const bSpan = document.createElement('span');
                bSpan.style.color = 'var(--text-tertiary)';
                bSpan.textContent = isArr ? `[ ${count} items ]` : `{ ${count} keys }`;
                item.appendChild(bSpan);
            } else {
                const vSpan = document.createElement('span');
                const t = val === null ? 'null' : typeof val;
                vSpan.className = `jfp-val-${t}`;
                vSpan.textContent = t === 'string' ? `"${val}"` : String(val);
                item.appendChild(vSpan);
            }

            item.addEventListener('click', (e) => {
                e.stopPropagation();
                if (e.target === toggler && isObj) {
                    const ch = node.querySelector(':scope > .jfp-children');
                    if (ch) {
                        ch.classList.toggle('collapsed');
                        toggler.classList.toggle('collapsed');
                    }
                    return;
                }
                treeEl.querySelectorAll('.jfp-item.selected').forEach(el => el.classList.remove('selected'));
                item.classList.add('selected');
                pathOutEl.value = path;
                selectedVal = val;
            });

            node.appendChild(item);

            if (isObj && Object.keys(val).length > 0) {
                const children = document.createElement('div');
                children.className = 'jfp-children';
                if (isArr) {
                    val.forEach((child, idx) => {
                        children.appendChild(buildTreeDom(child, idx, `${path}[${idx}]`, false));
                    });
                } else {
                    Object.keys(val).forEach(k => {
                        const childPath = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k)
                            ? `${path}.${k}`
                            : `${path}["${k.replace(/"/g, '\\"')}"]`;
                        children.appendChild(buildTreeDom(val[k], k, childPath, false));
                    });
                }
                node.appendChild(children);
            }

            return node;
        }

        function processJson(mode = 'parse') {
            const raw = inputEl.value.trim();
            if (!raw) {
                treeEl.innerHTML = '';
                statusEl.style.display = 'none';
                statSize.textContent = '0 B';
                statKeys.textContent = '0';
                statDepth.textContent = '0';
                return;
            }
            try {
                parsedData = JSON.parse(raw);
                selectedVal = parsedData;
                if (mode === 'format') {
                    inputEl.value = JSON.stringify(parsedData, null, getIndent());
                } else if (mode === 'minify') {
                    inputEl.value = JSON.stringify(parsedData);
                }

                const bytes = new TextEncoder().encode(inputEl.value).length;
                statSize.textContent = formatBytes(bytes);
                statKeys.textContent = countKeys(parsedData).toLocaleString('en-US');
                statDepth.textContent = String(calcDepth(parsedData));

                showStatus(true, 'Cú pháp chuẩn — Click vào bất kỳ node nào bên phải để lấy JSONPath.');
                treeEl.innerHTML = '';
                treeEl.appendChild(buildTreeDom(parsedData, null, '$', true));
            } catch (err) {
                showStatus(false, err.message);
            }
        }

        container.querySelector('#jfp-btn-format').addEventListener('click', () => processJson('format'));
        container.querySelector('#jfp-btn-minify').addEventListener('click', () => processJson('minify'));
        container.querySelector('#jfp-btn-validate').addEventListener('click', () => {
            processJson('parse');
            if (parsedData) window.showToast?.('JSON hợp lệ!', 'success');
        });
        container.querySelector('#jfp-btn-sample').addEventListener('click', () => {
            inputEl.value = JSON.stringify(sampleJson, null, getIndent());
            processJson('parse');
        });
        container.querySelector('#jfp-btn-clear').addEventListener('click', () => {
            inputEl.value = '';
            processJson('parse');
        });

        inputEl.addEventListener('input', () => processJson('parse'));
        indentEl.addEventListener('change', () => processJson('format'));

        container.querySelector('#jfp-btn-expand').addEventListener('click', () => {
            treeEl.querySelectorAll('.jfp-children').forEach(c => c.classList.remove('collapsed'));
            treeEl.querySelectorAll('.jfp-toggler').forEach(t => t.classList.remove('collapsed'));
        });
        container.querySelector('#jfp-btn-collapse').addEventListener('click', () => {
            treeEl.querySelectorAll('.jfp-children').forEach(c => c.classList.add('collapsed'));
            treeEl.querySelectorAll('.jfp-toggler').forEach(t => t.classList.add('collapsed'));
        });

        searchEl.addEventListener('input', () => {
            const q = searchEl.value.toLowerCase().trim();
            const items = treeEl.querySelectorAll('.jfp-item');
            if (!q) {
                items.forEach(it => it.classList.remove('hidden'));
                return;
            }
            items.forEach(it => {
                const match = (it.dataset.key || '').includes(q) || (it.dataset.path || '').toLowerCase().includes(q);
                it.classList.toggle('hidden', !match);
            });
        });

        container.querySelector('#jfp-btn-copy-json').addEventListener('click', (e) => {
            if (inputEl.value) window.copyToClipboard?.(inputEl.value, e.currentTarget);
        });
        container.querySelector('#jfp-btn-copy-path').addEventListener('click', (e) => {
            window.copyToClipboard?.(pathOutEl.value, e.currentTarget);
        });
        container.querySelector('#jfp-btn-copy-val').addEventListener('click', (e) => {
            const str = typeof selectedVal === 'object' ? JSON.stringify(selectedVal, null, 2) : String(selectedVal ?? '');
            window.copyToClipboard?.(str, e.currentTarget);
        });

        inputEl.value = JSON.stringify(sampleJson, null, 2);
        processJson('parse');
    }
});
