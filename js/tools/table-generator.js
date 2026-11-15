/* ============================================
   DevTools Hub - Table & CSV / JSON / SQL Studio
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'Table & CSV/JSON/SQL Studio',
    icon: '📋',
    category: 'Formatter',
    version: '0.7.1',
    description: 'Trình tạo bảng trực quan kết hợp chuyển đổi 2 chiều CSV/TSV ↔ JSON và xuất Markdown, HTML, SQL INSERT',

    render(container) {
        if (!document.getElementById('table-studio-style')) {
            const style = document.createElement('style');
            style.id = 'table-studio-style';
            style.textContent = `
                .tgs-mode-tabs { display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
                .tgs-mode-tab { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-secondary); color: var(--text-secondary); font-weight: 600; font-size: var(--fs-sm); cursor: pointer; }
                .tgs-mode-tab.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); }
                .tgs-table-wrap { overflow-x: auto; margin: 0.75rem 0; border: 1px solid var(--border-color); border-radius: 8px; }
                .tgs-table { width: 100%; border-collapse: collapse; min-width: 440px; }
                .tgs-table th, .tgs-table td { border: 1px solid var(--border-color); padding: 0; }
                .tgs-table th { background: var(--bg-tertiary); }
                .tgs-cell { width: 100%; padding: 8px 12px; border: none; background: transparent; color: var(--text-primary); font-family: var(--font-primary); font-size: var(--fs-sm); outline: none; min-width: 90px; }
                .tgs-cell:focus { box-shadow: inset 0 0 0 2px var(--accent-primary); }
                .tgs-th-cell { font-weight: 700; }
                .tgs-exp-tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--border-color); margin-bottom: 0.75rem; flex-wrap: wrap; }
                .tgs-exp-tab { padding: 7px 14px; cursor: pointer; border: none; background: none; color: var(--text-secondary); font-size: var(--fs-sm); font-weight: 600; border-bottom: 2px solid transparent; }
                .tgs-exp-tab.active { color: var(--accent-primary); border-bottom-color: var(--accent-primary); }
                .tgs-split { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
                @media (max-width: 860px) { .tgs-split { grid-template-columns: 1fr; } }
            `;
            document.head.appendChild(style);
        }

        let currentExportTab = 'markdown';
        const data = {
            headers: ['id', 'full_name', 'email', 'role', 'active'],
            rows: [
                ['101', 'Nguyễn Văn An', 'an.nguyen@example.com', 'admin', 'true'],
                ['102', 'Trần Thị Bích', 'bich.tran@example.com', 'developer', 'true'],
                ['103', 'Lê Hoàng Nam', 'nam.le@example.com', 'designer', 'false']
            ]
        };

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>📋 Table Editor & CSV ↔ JSON / SQL Studio</h2>
                    <p class="tool-description">Chỉnh sửa dữ liệu dạng bảng trực quan (hỗ trợ phím Tab) hoặc chuyển đổi hàng loạt giữa CSV/TSV, JSON Array, Markdown, HTML Table và câu lệnh SQL INSERT INTO.</p>
                </div>

                <div class="tool-body">
                    <div class="tgs-mode-tabs" id="tgs-mode-tabs">
                        <button type="button" class="tgs-mode-tab active" data-mode="visual">📊 Trình sửa bảng trực quan (Visual Grid)</button>
                        <button type="button" class="tgs-mode-tab" data-mode="bulk">🔀 Chuyển đổi hàng loạt CSV / TSV ↔ JSON / SQL</button>
                    </div>

                    <!-- MODE 1: VISUAL TABLE -->
                    <div id="tgs-sec-visual">
                        <div class="tool-actions" style="justify-content:space-between; flex-wrap:wrap;">
                            <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                                <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="tgs-add-row">+ Thêm hàng</button>
                                <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="tgs-add-col">+ Thêm cột</button>
                                <button type="button" class="tool-btn tool-btn-danger tool-btn-sm" id="tgs-rm-row">− Xóa hàng</button>
                                <button type="button" class="tool-btn tool-btn-danger tool-btn-sm" id="tgs-rm-col">− Xóa cột</button>
                                <button type="button" class="tool-btn tool-btn-sm" id="tgs-sample">📝 Dữ liệu mẫu</button>
                                <button type="button" class="tool-btn tool-btn-sm" id="tgs-clear">🗑️ Làm trống</button>
                            </div>
                            <div style="display:flex; align-items:center; gap:0.4rem;">
                                <label style="font-size:var(--fs-xs); color:var(--text-secondary);">Tên bảng SQL:</label>
                                <input type="text" id="tgs-sql-table" class="tool-input" value="users" style="width:110px; padding:5px 8px; font-family:var(--font-mono); font-size:12px;">
                            </div>
                        </div>

                        <div class="tgs-table-wrap">
                            <table class="tgs-table" id="tgs-table"></table>
                        </div>
                    </div>

                    <!-- MODE 2: BULK CONVERTER -->
                    <div id="tgs-sec-bulk" style="display:none; margin-bottom:1rem;">
                        <div style="background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:8px; padding:1rem;">
                            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:0.75rem;">
                                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                                    <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="tgs-parse-csv">📥 Nạp CSV / TSV vào Bảng & Xuất</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="tgs-parse-json">📥 Nạp JSON Array vào Bảng & Xuất</button>
                                </div>
                                <div style="display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap; font-size:var(--fs-xs); color:var(--text-secondary);">
                                    <label>Phân cách CSV:
                                        <select id="tgs-delim" class="tool-select" style="padding:3px 24px 3px 8px; font-size:12px;">
                                            <option value="auto" selected>Tự nhận diện</option>
                                            <option value=",">Dấu phẩy (,)</option>
                                            <option value=";">Chấm phẩy (;)</option>
                                            <option value="tab">Tab (TSV)</option>
                                        </select>
                                    </label>
                                    <label style="cursor:pointer; display:flex; align-items:center; gap:0.3rem;">
                                        <input type="checkbox" id="tgs-autocast" checked style="accent-color:var(--accent-primary);"> Tự ép kiểu Number/Boolean
                                    </label>
                                </div>
                            </div>
                            <textarea id="tgs-bulk-input" class="tool-textarea" rows="7" style="font-family:var(--font-mono); font-size:13px;" placeholder="Dán dữ liệu CSV, TSV hoặc mảng JSON ([{...}]) vào đây rồi bấm Nạp..."></textarea>
                        </div>
                    </div>

                    <!-- UNIFIED EXPORT SECTION -->
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                            <div class="tgs-exp-tabs" id="tgs-exp-tabs" style="margin-bottom:0;">
                                <button type="button" class="tgs-exp-tab active" data-tab="markdown">Markdown Table</button>
                                <button type="button" class="tgs-exp-tab" data-tab="json">JSON Array</button>
                                <button type="button" class="tgs-exp-tab" data-tab="csv">CSV</button>
                                <button type="button" class="tgs-exp-tab" data-tab="sql">SQL INSERT</button>
                                <button type="button" class="tgs-exp-tab" data-tab="html">HTML &lt;table&gt;</button>
                            </div>
                            <div style="display:flex; gap:0.4rem;">
                                <button type="button" class="tool-btn tool-btn-sm" id="tgs-btn-download">💾 Tải file</button>
                                <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="tgs-btn-copy">📋 Copy Kết Quả</button>
                            </div>
                        </div>
                        <textarea id="tgs-output" class="tool-textarea" rows="10" readonly style="margin-top:0.65rem; font-family:var(--font-mono); font-size:13px;"></textarea>
                    </div>
                </div>
            </div>
        `;

        const tableEl = container.querySelector('#tgs-table');
        const outputEl = container.querySelector('#tgs-output');
        const sqlTableEl = container.querySelector('#tgs-sql-table');
        const bulkInput = container.querySelector('#tgs-bulk-input');
        const delimEl = container.querySelector('#tgs-delim');
        const autoCastEl = container.querySelector('#tgs-autocast');
        const secVisual = container.querySelector('#tgs-sec-visual');
        const secBulk = container.querySelector('#tgs-sec-bulk');

        function escapeAttr(str) {
            return String(str ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        function castVal(val) {
            const s = String(val ?? '').trim();
            if (!autoCastEl.checked) return String(val ?? '');
            if (s === '') return null;
            if (s.toLowerCase() === 'true') return true;
            if (s.toLowerCase() === 'false') return false;
            if (s.toLowerCase() === 'null') return null;
            if (/^-?\d+(\.\d+)?$/.test(s)) {
                const n = Number(s);
                if (!Number.isNaN(n) && Number.isSafeInteger(Math.trunc(n))) return n;
            }
            return String(val ?? '');
        }

        function renderTable() {
            let html = '<thead><tr>';
            for (let c = 0; c < data.headers.length; c++) {
                html += `<th><input class="tgs-cell tgs-th-cell" data-type="header" data-col="${c}" value="${escapeAttr(data.headers[c])}" placeholder="Col ${c + 1}"></th>`;
            }
            html += '</tr></thead><tbody>';
            for (let r = 0; r < data.rows.length; r++) {
                html += '<tr>';
                for (let c = 0; c < data.headers.length; c++) {
                    const val = (data.rows[r] && data.rows[r][c]) || '';
                    html += `<td><input class="tgs-cell" data-type="cell" data-row="${r}" data-col="${c}" value="${escapeAttr(val)}" placeholder="..."></td>`;
                }
                html += '</tr>';
            }
            html += '</tbody>';
            tableEl.innerHTML = html;

            tableEl.querySelectorAll('.tgs-cell').forEach(cell => {
                cell.addEventListener('input', function () {
                    const col = parseInt(this.dataset.col, 10);
                    if (this.dataset.type === 'header') {
                        data.headers[col] = this.value;
                    } else {
                        const row = parseInt(this.dataset.row, 10);
                        if (!data.rows[row]) data.rows[row] = [];
                        data.rows[row][col] = this.value;
                    }
                    updateExport();
                });

                cell.addEventListener('keydown', function (e) {
                    if (e.key === 'Tab') {
                        e.preventDefault();
                        const all = Array.from(tableEl.querySelectorAll('.tgs-cell'));
                        const idx = all.indexOf(this);
                        const next = e.shiftKey ? idx - 1 : idx + 1;
                        if (next >= 0 && next < all.length) {
                            all[next].focus();
                            all[next].select();
                        }
                    }
                });
            });

            updateExport();
        }

        function exportMarkdown() {
            const widths = data.headers.map((h, i) => {
                let m = String(h || '').length;
                data.rows.forEach(r => { m = Math.max(m, String(r[i] || '').length); });
                return Math.max(m, 3);
            });
            const head = '| ' + data.headers.map((h, i) => String(h || '').padEnd(widths[i], ' ')).join(' | ') + ' |';
            const sep = '| ' + widths.map(w => '-'.repeat(w)).join(' | ') + ' |';
            const body = data.rows.map(r => '| ' + data.headers.map((_, i) => String(r[i] || '').padEnd(widths[i], ' ')).join(' | ') + ' |');
            return [head, sep, ...body].join('\n');
        }

        function exportJSON() {
            const arr = data.rows.map(r => {
                const obj = {};
                data.headers.forEach((h, i) => {
                    obj[h || `col_${i + 1}`] = castVal(r[i] ?? '');
                });
                return obj;
            });
            return JSON.stringify(arr, null, 2);
        }

        function exportCSV() {
            const esc = (v) => {
                const s = String(v ?? '');
                return (s.includes(',') || s.includes('"') || s.includes('\n')) ? `"${s.replace(/"/g, '""')}"` : s;
            };
            const lines = [data.headers.map(esc).join(',')];
            data.rows.forEach(r => {
                lines.push(data.headers.map((_, i) => esc(r[i])).join(','));
            });
            return lines.join('\n');
        }

        function exportSQL() {
            const tbl = (sqlTableEl.value.trim() || 'my_table').replace(/[^a-zA-Z0-9_]/g, '_');
            const cols = data.headers.map((h, i) => `\`${(h || `col_${i + 1}`).replace(/`/g, '')}\``).join(', ');
            const vals = data.rows.map(r => {
                const rowVals = data.headers.map((_, i) => {
                    const v = castVal(r[i] ?? '');
                    if (v === null) return 'NULL';
                    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
                    if (typeof v === 'number') return String(v);
                    return `'${String(v).replace(/'/g, "''")}'`;
                });
                return `  (${rowVals.join(', ')})`;
            });
            return `INSERT INTO \`${tbl}\` (${cols})\nVALUES\n${vals.join(',\n')};`;
        }

        function exportHTML() {
            let out = '<table>\n  <thead>\n    <tr>\n';
            data.headers.forEach(h => { out += `      <th>${escapeAttr(h)}</th>\n`; });
            out += '    </tr>\n  </thead>\n  <tbody>\n';
            data.rows.forEach(r => {
                out += '    <tr>\n';
                data.headers.forEach((_, i) => { out += `      <td>${escapeAttr(r[i] || '')}</td>\n`; });
                out += '    </tr>\n';
            });
            out += '  </tbody>\n</table>';
            return out;
        }

        function updateExport() {
            if (currentExportTab === 'markdown') outputEl.value = exportMarkdown();
            else if (currentExportTab === 'json') outputEl.value = exportJSON();
            else if (currentExportTab === 'csv') outputEl.value = exportCSV();
            else if (currentExportTab === 'sql') outputEl.value = exportSQL();
            else if (currentExportTab === 'html') outputEl.value = exportHTML();
        }

        // RFC 4180 CSV parser
        function parseCsvText(text, delimChoice) {
            let delim = delimChoice;
            if (delim === 'tab') delim = '\t';
            else if (delim === 'auto') {
                const first = text.split('\n')[0] || '';
                if (first.split('\t').length > first.split(',').length) delim = '\t';
                else if (first.split(';').length > first.split(',').length) delim = ';';
                else delim = ',';
            }

            const rows = [];
            let row = [];
            let cur = '';
            let inQuotes = false;
            for (let i = 0; i < text.length; i++) {
                const ch = text[i];
                const next = text[i + 1];
                if (inQuotes) {
                    if (ch === '"' && next === '"') { cur += '"'; i++; }
                    else if (ch === '"') inQuotes = false;
                    else cur += ch;
                } else {
                    if (ch === '"') inQuotes = true;
                    else if (ch === delim) { row.push(cur); cur = ''; }
                    else if (ch === '\r' && next === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; i++; }
                    else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
                    else cur += ch;
                }
            }
            if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
            return rows.filter(r => !(r.length === 1 && r[0].trim() === ''));
        }

        container.querySelector('#tgs-mode-tabs').addEventListener('click', (e) => {
            const btn = e.target.closest('.tgs-mode-tab');
            if (!btn) return;
            container.querySelectorAll('.tgs-mode-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const isVisual = btn.dataset.mode === 'visual';
            secVisual.style.display = isVisual ? '' : 'none';
            secBulk.style.display = isVisual ? 'none' : '';
            if (!isVisual && !bulkInput.value.trim()) {
                bulkInput.value = exportCSV();
            }
        });

        container.querySelector('#tgs-parse-csv').addEventListener('click', () => {
            const raw = bulkInput.value.trim();
            if (!raw) return;
            const parsed = parseCsvText(raw, delimEl.value);
            if (parsed.length < 1) return;
            data.headers = parsed[0].map((h, idx) => h.trim() || `col_${idx + 1}`);
            data.rows = parsed.slice(1).map(r => {
                const cells = [...r];
                while (cells.length < data.headers.length) cells.push('');
                return cells;
            });
            if (data.rows.length === 0) data.rows.push(new Array(data.headers.length).fill(''));
            renderTable();
            window.showToast?.(`Đã nạp ${data.rows.length} dòng × ${data.headers.length} cột!`, 'success');
        });

        container.querySelector('#tgs-parse-json').addEventListener('click', () => {
            try {
                const parsed = JSON.parse(bulkInput.value.trim());
                const arr = Array.isArray(parsed) ? parsed : [parsed];
                if (!arr.length || typeof arr[0] !== 'object') throw new Error('Cần mảng các Object JSON');
                const hSet = new Set();
                arr.forEach(obj => { if (obj && typeof obj === 'object') Object.keys(obj).forEach(k => hSet.add(k)); });
                data.headers = Array.from(hSet);
                data.rows = arr.map(obj => data.headers.map(h => obj[h] === null || obj[h] === undefined ? '' : (typeof obj[h] === 'object' ? JSON.stringify(obj[h]) : String(obj[h]))));
                renderTable();
                window.showToast?.(`Đã nạp ${data.rows.length} bản ghi JSON vào bảng!`, 'success');
            } catch (e) {
                window.showToast?.('Lỗi JSON: ' + e.message, 'error');
            }
        });

        container.querySelector('#tgs-add-row').addEventListener('click', () => {
            data.rows.push(new Array(data.headers.length).fill(''));
            renderTable();
        });
        container.querySelector('#tgs-add-col').addEventListener('click', () => {
            data.headers.push(`col_${data.headers.length + 1}`);
            data.rows.forEach(r => r.push(''));
            renderTable();
        });
        container.querySelector('#tgs-rm-row').addEventListener('click', () => {
            if (data.rows.length > 1) { data.rows.pop(); renderTable(); }
        });
        container.querySelector('#tgs-rm-col').addEventListener('click', () => {
            if (data.headers.length > 1) { data.headers.pop(); data.rows.forEach(r => r.pop()); renderTable(); }
        });
        container.querySelector('#tgs-clear').addEventListener('click', () => {
            data.headers = ['col_1', 'col_2', 'col_3'];
            data.rows = [['', '', ''], ['', '', '']];
            renderTable();
        });
        container.querySelector('#tgs-sample').addEventListener('click', () => {
            data.headers = ['id', 'full_name', 'email', 'role', 'active'];
            data.rows = [
                ['101', 'Nguyễn Văn An', 'an.nguyen@example.com', 'admin', 'true'],
                ['102', 'Trần Thị Bích', 'bich.tran@example.com', 'developer', 'true'],
                ['103', 'Lê Hoàng Nam', 'nam.le@example.com', 'designer', 'false']
            ];
            renderTable();
        });

        container.querySelector('#tgs-exp-tabs').addEventListener('click', (e) => {
            const tab = e.target.closest('.tgs-exp-tab');
            if (!tab) return;
            container.querySelectorAll('.tgs-exp-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentExportTab = tab.dataset.tab;
            updateExport();
        });

        [sqlTableEl, autoCastEl].forEach(el => {
            el.addEventListener('input', updateExport);
            el.addEventListener('change', updateExport);
        });

        container.querySelector('#tgs-btn-copy').addEventListener('click', (e) => {
            if (outputEl.value) window.copyToClipboard?.(outputEl.value, e.currentTarget);
        });

        container.querySelector('#tgs-btn-download').addEventListener('click', () => {
            if (!outputEl.value) return;
            const extMap = { markdown: 'md', json: 'json', csv: 'csv', sql: 'sql', html: 'html' };
            const blob = new Blob([outputEl.value], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `table-export.${extMap[currentExportTab] || 'txt'}`;
            a.click();
            URL.revokeObjectURL(url);
        });

        renderTable();
    }
});
