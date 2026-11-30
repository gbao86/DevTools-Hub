/* ============================================
   DevTools Hub - JSON to TypeScript & JSON Schema Generator
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'JSON to TS & Schema',
    icon: '📐',
    category: 'Converter',
    version: '0.7.1',
    description: 'Tự động suy luận kiểu từ JSON sang TypeScript (interface/type) và chuẩn JSON Schema (Draft-07 / 2020-12) kèm Validator',

    render(container) {
        if (!document.getElementById('jts-schema-style')) {
            const style = document.createElement('style');
            style.id = 'jts-schema-style';
            style.textContent = `
                .jts-tabs { display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
                .jts-tab { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-secondary); color: var(--text-secondary); font-weight: 600; font-size: var(--fs-sm); cursor: pointer; }
                .jts-tab.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); }
                .jts-options-bar { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem 1rem; margin-bottom: 1rem; font-size: var(--fs-xs); color: var(--text-secondary); }
                .jts-split { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
                @media (max-width: 860px) { .jts-split { grid-template-columns: 1fr; } }
                .jts-val-box { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-top: 1rem; }
            `;
            document.head.appendChild(style);
        }

        const sampleData = {
            id: 1001,
            name: "DevTools Hub",
            isActive: true,
            contactEmail: "support@devtoolshub.com",
            homepage: "https://dev-tools-hub-tan.vercel.app",
            createdAt: "2026-11-15T12:00:00Z",
            tags: ["developer", "tools", "offline"],
            author: {
                name: "Trịnh Gia Bảo",
                github: "https://github.com/gbao86",
                verified: true
            }
        };

        let mode = 'ts'; // 'ts' | 'schema'

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>📐 JSON to TypeScript & JSON Schema Generator</h2>
                    <p class="tool-description">Nhập dữ liệu JSON một lần để tự động sinh định nghĩa <strong>TypeScript Interface / Type</strong> hoặc tài liệu chuẩn <strong>JSON Schema (Draft-07 / 2020-12)</strong> kèm trình kiểm thử dữ liệu.</p>
                </div>

                <div class="tool-body">
                    <div class="jts-tabs" id="jts-tabs">
                        <button type="button" class="jts-tab active" data-mode="ts">🟦 JSON → TypeScript (Interface / Type)</button>
                        <button type="button" class="jts-tab" data-mode="schema">📐 JSON → JSON Schema (Draft-07 / 2020-12) + Validator</button>
                    </div>

                    <!-- Options for TypeScript -->
                    <div id="jts-opts-ts" class="jts-options-bar">
                        <label style="display:flex; align-items:center; gap:0.4rem;">
                            Root Name:
                            <input type="text" id="jts-root-name" class="tool-input" value="RootObject" style="width:140px; padding:4px 8px; font-family:var(--font-mono); font-size:12px;">
                        </label>
                        <label style="cursor:pointer; display:flex; align-items:center; gap:0.35rem;">
                            <input type="checkbox" id="jts-use-interface" checked style="accent-color:var(--accent-primary);"> Dùng <code>interface</code> (bỏ chọn = <code>type</code>)
                        </label>
                        <label style="cursor:pointer; display:flex; align-items:center; gap:0.35rem;">
                            <input type="checkbox" id="jts-export" checked style="accent-color:var(--accent-primary);"> Thêm từ khóa <code>export</code>
                        </label>
                    </div>

                    <!-- Options for JSON Schema -->
                    <div id="jts-opts-schema" class="jts-options-bar" style="display:none;">
                        <label style="display:flex; align-items:center; gap:0.4rem;">
                            Chuẩn Draft:
                            <select id="jts-draft" class="tool-select" style="padding:4px 24px 4px 8px; font-size:12px;">
                                <option value="2020-12" selected>Draft 2020-12</option>
                                <option value="draft-07">Draft-07</option>
                            </select>
                        </label>
                        <label style="cursor:pointer; display:flex; align-items:center; gap:0.35rem;">
                            <input type="checkbox" id="jts-req-all" checked style="accent-color:var(--accent-primary);"> Bắt buộc mọi thuộc tính (<code>required</code>)
                        </label>
                        <label style="cursor:pointer; display:flex; align-items:center; gap:0.35rem;">
                            <input type="checkbox" id="jts-detect-fmt" checked style="accent-color:var(--accent-primary);"> Nhận diện format (<code>email</code>, <code>uri</code>, <code>date-time</code>, <code>uuid</code>)
                        </label>
                    </div>

                    <div class="tool-actions" style="justify-content:space-between; flex-wrap:wrap;">
                        <div style="display:flex; gap:0.5rem;">
                            <button type="button" class="tool-btn tool-btn-primary" id="jts-btn-run">⚡ Chuyển đổi</button>
                            <button type="button" class="tool-btn" id="jts-btn-sample">📝 Dữ liệu mẫu</button>
                            <button type="button" class="tool-btn tool-btn-danger" id="jts-btn-clear">Xóa</button>
                        </div>
                        <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="jts-btn-copy">📋 Copy Output</button>
                    </div>

                    <div class="jts-split">
                        <div class="tool-group">
                            <label class="tool-label">Dữ liệu JSON đầu vào</label>
                            <textarea id="jts-input" class="tool-textarea" rows="16" style="font-family:var(--font-mono); font-size:13px;"></textarea>
                        </div>
                        <div class="tool-group">
                            <label class="tool-label" id="jts-out-label">Kết quả TypeScript</label>
                            <textarea id="jts-output" class="tool-textarea" rows="16" readonly style="font-family:var(--font-mono); font-size:13px;"></textarea>
                        </div>
                    </div>

                    <!-- Schema Validator Box -->
                    <div id="jts-val-box" class="jts-val-box" style="display:none;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; flex-wrap:wrap; gap:0.5rem;">
                            <strong style="font-size:var(--fs-sm);">🧪 Kiểm thử JSON Payload với Schema vừa tạo</strong>
                            <span id="jts-val-badge" style="font-size:var(--fs-xs); font-weight:600; color:var(--accent-success);">Sẵn sàng</span>
                        </div>
                        <div style="display:grid; grid-template-columns: 1fr auto; gap:0.75rem; align-items:start;">
                            <textarea id="jts-test-in" class="tool-textarea" rows="4" style="font-family:var(--font-mono); font-size:12.5px;" placeholder="Dán JSON cần kiểm tra khớp với Schema..."></textarea>
                            <button type="button" class="tool-btn tool-btn-primary" id="jts-btn-validate">Kiểm tra</button>
                        </div>
                        <div id="jts-val-errors" style="display:none; margin-top:0.5rem; font-size:var(--fs-xs); color:var(--accent-danger);"></div>
                    </div>
                </div>
            </div>
        `;

        const inputEl = container.querySelector('#jts-input');
        const outputEl = container.querySelector('#jts-output');
        const outLabel = container.querySelector('#jts-out-label');
        const optsTs = container.querySelector('#jts-opts-ts');
        const optsSchema = container.querySelector('#jts-opts-schema');
        const valBox = container.querySelector('#jts-val-box');

        const rootNameEl = container.querySelector('#jts-root-name');
        const useInterfaceEl = container.querySelector('#jts-use-interface');
        const exportEl = container.querySelector('#jts-export');
        const draftEl = container.querySelector('#jts-draft');
        const reqAllEl = container.querySelector('#jts-req-all');
        const detectFmtEl = container.querySelector('#jts-detect-fmt');

        function toPascal(s) {
            return String(s || 'Item').replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('') || 'Item';
        }

        function buildTypeScript(parsed) {
            const rootName = rootNameEl.value.trim() || 'RootObject';
            const useInterface = useInterfaceEl.checked;
            const exp = exportEl.checked ? 'export ' : '';
            const blocks = [];
            const used = {};

            function uniqueName(n) {
                if (!used[n]) { used[n] = 1; return n; }
                return `${n}${++used[n]}`;
            }

            function infer(val, keyName) {
                if (val === null || val === undefined) return 'null';
                if (typeof val === 'string') return 'string';
                if (typeof val === 'number') return 'number';
                if (typeof val === 'boolean') return 'boolean';
                if (Array.isArray(val)) {
                    if (!val.length) return 'unknown[]';
                    const types = new Set();
                    let mergedObj = null;
                    val.forEach(item => {
                        if (item && typeof item === 'object' && !Array.isArray(item)) {
                            mergedObj = Object.assign(mergedObj || {}, item);
                        } else {
                            types.add(infer(item, keyName));
                        }
                    });
                    if (mergedObj) {
                        const subName = uniqueName(toPascal(keyName));
                        emitObject(mergedObj, subName);
                        types.add(subName);
                    }
                    const arr = Array.from(types);
                    return arr.length === 1 ? `${arr[0]}[]` : `(${arr.join(' | ')})[]`;
                }
                if (typeof val === 'object') {
                    const subName = uniqueName(toPascal(keyName));
                    emitObject(val, subName);
                    return subName;
                }
                return 'unknown';
            }

            function emitObject(obj, name) {
                const lines = Object.keys(obj).map(k => {
                    const safeK = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `'${k}'`;
                    return `  ${safeK}: ${infer(obj[k], k)};`;
                });
                if (useInterface) {
                    blocks.push(`${exp}interface ${name} {\n${lines.join('\n')}\n}`);
                } else {
                    blocks.push(`${exp}type ${name} = {\n${lines.join('\n')}\n};`);
                }
            }

            if (Array.isArray(parsed)) {
                const t = infer(parsed, rootName + 'Item');
                blocks.push(`${exp}type ${rootName} = ${t};`);
            } else if (parsed && typeof parsed === 'object') {
                emitObject(parsed, rootName);
            } else {
                blocks.push(`${exp}type ${rootName} = ${typeof parsed};`);
            }
            return blocks.join('\n\n');
        }

        function detectStringFormat(str) {
            if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str)) return 'uuid';
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) return 'email';
            if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(str)) return 'date-time';
            if (/^https?:\/\//i.test(str)) return 'uri';
            return null;
        }

        function buildSchemaNode(val) {
            if (val === null) return { type: 'null' };
            if (typeof val === 'boolean') return { type: 'boolean' };
            if (typeof val === 'number') return { type: Number.isInteger(val) ? 'integer' : 'number' };
            if (typeof val === 'string') {
                const s = { type: 'string' };
                if (detectFmtEl.checked) {
                    const f = detectStringFormat(val);
                    if (f) s.format = f;
                }
                return s;
            }
            if (Array.isArray(val)) {
                return {
                    type: 'array',
                    items: val.length ? buildSchemaNode(val[0]) : {}
                };
            }
            if (typeof val === 'object') {
                const props = {};
                const keys = Object.keys(val);
                keys.forEach(k => { props[k] = buildSchemaNode(val[k]); });
                const res = { type: 'object', properties: props };
                if (reqAllEl.checked && keys.length) res.required = keys;
                return res;
            }
            return {};
        }

        function convert() {
            const raw = inputEl.value.trim();
            if (!raw) { outputEl.value = ''; return; }
            try {
                const parsed = JSON.parse(raw);
                if (mode === 'ts') {
                    outLabel.textContent = 'Kết quả TypeScript';
                    outputEl.value = buildTypeScript(parsed);
                } else {
                    outLabel.textContent = 'Kết quả JSON Schema';
                    const schemaUrl = draftEl.value === '2020-12'
                        ? 'https://json-schema.org/draft/2020-12/schema'
                        : 'http://json-schema.org/draft-07/schema#';
                    const full = Object.assign({ $schema: schemaUrl, title: rootNameEl.value.trim() || 'RootObject' }, buildSchemaNode(parsed));
                    outputEl.value = JSON.stringify(full, null, 2);
                }
            } catch (e) {
                outputEl.value = `// ❌ Lỗi cú pháp JSON: ${e.message}`;
            }
        }

        container.querySelector('#jts-tabs').addEventListener('click', (e) => {
            const btn = e.target.closest('.jts-tab');
            if (!btn) return;
            container.querySelectorAll('.jts-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            mode = btn.dataset.mode;
            optsTs.style.display = mode === 'ts' ? '' : 'none';
            optsSchema.style.display = mode === 'schema' ? '' : 'none';
            valBox.style.display = mode === 'schema' ? '' : 'none';
            convert();
        });

        [inputEl, rootNameEl, useInterfaceEl, exportEl, draftEl, reqAllEl, detectFmtEl].forEach(el => {
            el.addEventListener('input', convert);
            el.addEventListener('change', convert);
        });

        container.querySelector('#jts-btn-run').addEventListener('click', convert);
        container.querySelector('#jts-btn-sample').addEventListener('click', () => {
            inputEl.value = JSON.stringify(sampleData, null, 2);
            convert();
        });
        container.querySelector('#jts-btn-clear').addEventListener('click', () => {
            inputEl.value = '';
            outputEl.value = '';
        });
        container.querySelector('#jts-btn-copy').addEventListener('click', (e) => {
            if (outputEl.value) window.copyToClipboard?.(outputEl.value, e.currentTarget);
        });

        // Schema validation
        container.querySelector('#jts-btn-validate').addEventListener('click', () => {
            const errEl = container.querySelector('#jts-val-errors');
            const badge = container.querySelector('#jts-val-badge');
            try {
                const schema = JSON.parse(outputEl.value);
                const data = JSON.parse(container.querySelector('#jts-test-in').value);
                const errs = [];
                if (schema.required && typeof data === 'object' && data !== null) {
                    schema.required.forEach(k => { if (!(k in data)) errs.push(`Thiếu trường bắt buộc: "${k}"`); });
                }
                if (schema.properties && typeof data === 'object' && data !== null) {
                    Object.entries(schema.properties).forEach(([k, prop]) => {
                        if (k in data && prop.type) {
                            const actual = Array.isArray(data[k]) ? 'array' : (data[k] === null ? 'null' : typeof data[k]);
                            if (prop.type === 'integer' && !Number.isInteger(data[k])) errs.push(`Trường "${k}" phải là integer`);
                            else if (prop.type !== 'integer' && prop.type !== actual) errs.push(`Trường "${k}": cần ${prop.type}, nhận được ${actual}`);
                        }
                    });
                }
                if (!errs.length) {
                    badge.textContent = '✅ Hợp lệ (Valid)';
                    badge.style.color = 'var(--accent-success)';
                    errEl.style.display = 'none';
                } else {
                    badge.textContent = `❌ ${errs.length} lỗi không khớp`;
                    badge.style.color = 'var(--accent-danger)';
                    errEl.style.display = 'block';
                    errEl.style.whiteSpace = 'pre-line';
                    errEl.textContent = errs.join('\n');
                }
            } catch (e) {
                badge.textContent = '❌ Lỗi cú pháp JSON kiểm thử';
                badge.style.color = 'var(--accent-danger)';
            }
        });

        inputEl.value = JSON.stringify(sampleData, null, 2);
        container.querySelector('#jts-test-in').value = JSON.stringify(sampleData, null, 2);
        convert();
    }
});
