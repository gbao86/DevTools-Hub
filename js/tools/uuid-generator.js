/* ============================================
   DevTools Hub - UUID / ULID / NanoID / ObjectId Generator & Inspector
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'UUID / ULID / NanoID',
    icon: '🆔',
    category: 'Generator',
    version: '0.7.1',
    description: 'Sinh hàng loạt UUID v4, UUID v7, ULID, NanoID, MongoDB ObjectId (tùy chỉnh hoa/thường, bỏ gạch ngang) và giải mã Timestamp',

    render(container) {
        if (!document.getElementById('uuid-suite-style')) {
            const style = document.createElement('style');
            style.id = 'uuid-suite-style';
            style.textContent = `
                .uid-grid { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 1.25rem; align-items: start; }
                @media (max-width: 960px) { .uid-grid { grid-template-columns: 1fr; } }
                .uid-card { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.15rem; }
                .uid-type-tabs { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 0.5rem; margin-bottom: 1rem; }
                .uid-type-btn { padding: 0.6rem 0.75rem; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-primary); cursor: pointer; text-align: left; transition: all 0.15s ease; }
                .uid-type-btn:hover { border-color: var(--border-hover); }
                .uid-type-btn.active { border-color: var(--accent-primary); background: var(--bg-tertiary); }
                .uid-type-title { font-weight: 700; font-size: var(--fs-sm); color: var(--text-primary); }
                .uid-type-sub { font-size: 11px; color: var(--text-tertiary); margin-top: 2px; }
                .uid-controls-bar { display: flex; flex-wrap: wrap; gap: 0.85rem; align-items: flex-end; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.85rem; margin-bottom: 1rem; }
                .uid-list { display: flex; flex-direction: column; gap: 6px; max-height: 280px; overflow-y: auto; padding-right: 4px; margin-top: 0.75rem; }
                .uid-item { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; background: var(--bg-primary); border: 1px solid var(--border-color); padding: 7px 12px; border-radius: 6px; font-family: var(--font-mono); font-size: 13px; color: var(--text-primary); cursor: pointer; transition: all 0.15s ease; word-break: break-all; }
                .uid-item:hover { border-color: var(--accent-primary); background: var(--bg-card-hover); }
                .uid-inspect-row { display: flex; justify-content: space-between; gap: 0.5rem; padding: 0.55rem 0; border-bottom: 1px dashed var(--border-color); font-size: var(--fs-sm); flex-wrap: wrap; }
                .uid-inspect-row:last-child { border-bottom: none; }
                .uid-inspect-val { font-family: var(--font-mono); font-weight: 600; color: var(--text-primary); word-break: break-all; }
            `;
            document.head.appendChild(style);
        }

        const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
        let currentType = 'uuidv4';

        let objCounter = (() => {
            const b = new Uint8Array(3);
            crypto.getRandomValues(b);
            return (b[0] << 16) | (b[1] << 8) | b[2];
        })();

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🆔 UUID / ULID / NanoID / ObjectId Suite</h2>
                    <p class="tool-description">Sinh hàng loạt định dạng khóa chính ngẫu nhiên & có thứ tự thời gian (UUID v4, UUID v7, ULID, NanoID, MongoDB ObjectId) bằng <code>crypto.getRandomValues()</code> kèm trình giải mã Timestamp.</p>
                </div>

                <div class="tool-body">
                    <div class="uid-grid">
                        <!-- Left: Generator -->
                        <div class="uid-card">
                            <div class="uid-type-tabs" id="uid-type-tabs">
                                <button type="button" class="uid-type-btn active" data-type="uuidv4">
                                    <div class="uid-type-title">UUID v4</div>
                                    <div class="uid-type-sub">122-bit Random RFC 4122</div>
                                </button>
                                <button type="button" class="uid-type-btn" data-type="uuidv7">
                                    <div class="uid-type-title">UUID v7</div>
                                    <div class="uid-type-sub">48-bit Time + 74-bit Rand</div>
                                </button>
                                <button type="button" class="uid-type-btn" data-type="ulid">
                                    <div class="uid-type-title">ULID (26 chars)</div>
                                    <div class="uid-type-sub">Sortable Crockford Base32</div>
                                </button>
                                <button type="button" class="uid-type-btn" data-type="nanoid">
                                    <div class="uid-type-title">NanoID</div>
                                    <div class="uid-type-sub">Compact URL-safe ID</div>
                                </button>
                                <button type="button" class="uid-type-btn" data-type="objectid">
                                    <div class="uid-type-title">MongoDB ObjectId</div>
                                    <div class="uid-type-sub">24-char Hex (Time + Seq)</div>
                                </button>
                            </div>

                            <div class="uid-controls-bar">
                                <div class="tool-group">
                                    <label class="tool-label">Số lượng</label>
                                    <div style="display:flex; gap:0.4rem;">
                                        <select class="tool-select" id="uid-amount-select" style="padding: 7px 28px 7px 10px;">
                                            <option value="1">1 ID</option>
                                            <option value="5">5 IDs</option>
                                            <option value="10" selected>10 IDs</option>
                                            <option value="50">50 IDs</option>
                                            <option value="100">100 IDs</option>
                                            <option value="custom">Tùy chỉnh...</option>
                                        </select>
                                        <input type="number" id="uid-amount-custom" class="tool-input" min="1" max="500" value="10" style="display:none; width:90px; padding:7px 8px;">
                                    </div>
                                </div>

                                <div class="tool-group" id="uid-uuid-opts" style="display:flex; flex-direction:row; gap:0.85rem; align-items:center; padding-bottom:4px;">
                                    <label class="tool-checkbox" style="cursor:pointer; font-size:var(--fs-xs); display:flex; align-items:center; gap:0.35rem;">
                                        <input type="checkbox" id="uid-uppercase" style="accent-color:var(--accent-primary);"> IN HOA (Uppercase)
                                    </label>
                                    <label class="tool-checkbox" id="uid-nodashes-wrap" style="cursor:pointer; font-size:var(--fs-xs); display:flex; align-items:center; gap:0.35rem;">
                                        <input type="checkbox" id="uid-nodashes" style="accent-color:var(--accent-primary);"> Bỏ dấu gạch ngang (-)
                                    </label>
                                </div>

                                <div class="tool-group" id="uid-nanoid-opts" style="display:none;">
                                    <label class="tool-label">Độ dài NanoID (6-64)</label>
                                    <input type="number" id="uid-nano-len" class="tool-input" value="21" min="6" max="64" style="width:90px; padding:7px 8px;">
                                </div>

                                <div style="margin-left:auto; display:flex; gap:0.5rem;">
                                    <button type="button" class="tool-btn tool-btn-primary" id="uid-btn-gen">⚡ Tạo mới</button>
                                    <button type="button" class="tool-btn tool-btn-sm" id="uid-btn-copy-all">📋 Copy Tất Cả</button>
                                </div>
                            </div>

                            <div class="tool-stats" style="margin-bottom: 0.75rem;">
                                <div class="tool-stat">
                                    <div class="tool-stat-value" id="uid-stat-count">10</div>
                                    <div class="tool-stat-label">Số lượng</div>
                                </div>
                                <div class="tool-stat">
                                    <div class="tool-stat-value" id="uid-stat-type">UUID v4</div>
                                    <div class="tool-stat-label">Chuẩn ID</div>
                                </div>
                                <div class="tool-stat">
                                    <div class="tool-stat-value" id="uid-stat-format">lowercase</div>
                                    <div class="tool-stat-label">Định dạng</div>
                                </div>
                            </div>

                            <div class="tool-group">
                                <label class="tool-label">Kết quả (Mỗi ID 1 dòng)</label>
                                <textarea id="uid-output" class="tool-textarea" rows="7" readonly style="font-family: var(--font-mono); font-size: 13px;"></textarea>
                            </div>

                            <div class="tool-group" style="margin-top:0.75rem;">
                                <label class="tool-label">Danh sách tương tác (Click vào từng dòng để Copy nhanh & Giải mã)</label>
                                <div id="uid-items-list" class="uid-list"></div>
                            </div>
                        </div>

                        <!-- Right: ID Inspector -->
                        <div class="uid-card">
                            <h3 style="font-size: var(--fs-base); margin-bottom: 0.35rem;">🔍 Giải mã & Kiểm tra ID (ID Inspector)</h3>
                            <p style="font-size: var(--fs-xs); color: var(--text-secondary); margin-bottom: 0.85rem;">Dán UUID (v1/v4/v7), ULID hoặc MongoDB ObjectId để kiểm tra tính hợp lệ và trích xuất thời gian khởi tạo.</p>

                            <div class="tool-group" style="margin-bottom: 1rem;">
                                <label class="tool-label">Chuỗi ID cần phân tích</label>
                                <input type="text" id="uid-inspect-input" class="tool-input" style="font-family: var(--font-mono);" placeholder="Dán UUID, ULID hoặc ObjectId...">
                            </div>

                            <div id="uid-inspect-result" style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.85rem 1rem;"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const amountSelect = container.querySelector('#uid-amount-select');
        const amountCustom = container.querySelector('#uid-amount-custom');
        const uppercaseCb = container.querySelector('#uid-uppercase');
        const noDashesCb = container.querySelector('#uid-nodashes');
        const noDashesWrap = container.querySelector('#uid-nodashes-wrap');
        const nanoOpts = container.querySelector('#uid-nanoid-opts');
        const nanoLenEl = container.querySelector('#uid-nano-len');
        const outputEl = container.querySelector('#uid-output');
        const itemsList = container.querySelector('#uid-items-list');
        const statCount = container.querySelector('#uid-stat-count');
        const statType = container.querySelector('#uid-stat-type');
        const statFormat = container.querySelector('#uid-stat-format');
        const inspectInput = container.querySelector('#uid-inspect-input');
        const inspectResult = container.querySelector('#uid-inspect-result');

        function generateUuidV4() {
            if (typeof crypto.randomUUID === 'function') {
                return crypto.randomUUID();
            }
            const bytes = new Uint8Array(16);
            crypto.getRandomValues(bytes);
            bytes[6] = (bytes[6] & 0x0f) | 0x40;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;
            const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
            return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
        }

        function generateUuidV7(nowMs) {
            const bytes = new Uint8Array(16);
            crypto.getRandomValues(bytes);
            const ts = BigInt(nowMs);
            bytes[0] = Number((ts >> 40n) & 0xffn);
            bytes[1] = Number((ts >> 32n) & 0xffn);
            bytes[2] = Number((ts >> 24n) & 0xffn);
            bytes[3] = Number((ts >> 16n) & 0xffn);
            bytes[4] = Number((ts >> 8n) & 0xffn);
            bytes[5] = Number(ts & 0xffn);
            bytes[6] = (bytes[6] & 0x0f) | 0x70;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;
            const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
            return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
        }

        function generateUlid(nowMs) {
            let time = nowMs;
            let timeChars = '';
            for (let i = 0; i < 10; i++) {
                timeChars = CROCKFORD[time % 32] + timeChars;
                time = Math.floor(time / 32);
            }
            const randBytes = new Uint8Array(16);
            crypto.getRandomValues(randBytes);
            let randChars = '';
            for (let i = 0; i < 16; i++) randChars += CROCKFORD[randBytes[i] & 31];
            return timeChars + randChars;
        }

        function generateNanoId(size) {
            const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';
            const bytes = new Uint8Array(size);
            crypto.getRandomValues(bytes);
            let id = '';
            for (let i = 0; i < size; i++) id += alphabet[bytes[i] & 63];
            return id;
        }

        function generateObjectId(nowMs) {
            const sec = Math.floor(nowMs / 1000);
            const buf = new Uint8Array(12);
            buf[0] = (sec >>> 24) & 0xff;
            buf[1] = (sec >>> 16) & 0xff;
            buf[2] = (sec >>> 8) & 0xff;
            buf[3] = sec & 0xff;
            const rand = new Uint8Array(5);
            crypto.getRandomValues(rand);
            buf.set(rand, 4);
            objCounter = (objCounter + 1) & 0xffffff;
            buf[9] = (objCounter >>> 16) & 0xff;
            buf[10] = (objCounter >>> 8) & 0xff;
            buf[11] = objCounter & 0xff;
            return Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
        }

        function generateAll() {
            let amount = amountSelect.value === 'custom'
                ? (parseInt(amountCustom.value, 10) || 10)
                : (parseInt(amountSelect.value, 10) || 10);
            amount = Math.max(1, Math.min(500, amount));

            const isUpper = uppercaseCb.checked;
            const isNoDashes = noDashesCb.checked;
            const baseNow = Date.now();
            const list = [];

            for (let i = 0; i < amount; i++) {
                let raw = '';
                if (currentType === 'uuidv4') raw = generateUuidV4();
                else if (currentType === 'uuidv7') raw = generateUuidV7(baseNow + i);
                else if (currentType === 'ulid') raw = generateUlid(baseNow + i);
                else if (currentType === 'nanoid') {
                    const len = Math.min(64, Math.max(6, parseInt(nanoLenEl.value, 10) || 21));
                    raw = generateNanoId(len);
                } else if (currentType === 'objectid') raw = generateObjectId(baseNow + i);

                if ((currentType === 'uuidv4' || currentType === 'uuidv7') && isNoDashes) {
                    raw = raw.replace(/-/g, '');
                }
                if (currentType !== 'nanoid') {
                    raw = isUpper ? raw.toUpperCase() : raw.toLowerCase();
                }
                list.push(raw);
            }

            outputEl.value = list.join('\n');
            statCount.textContent = amount;
            const typeNames = { uuidv4: 'UUID v4', uuidv7: 'UUID v7', ulid: 'ULID', nanoid: 'NanoID', objectid: 'ObjectId' };
            statType.textContent = typeNames[currentType] || currentType;
            statFormat.textContent = currentType === 'nanoid' ? `${nanoLenEl.value} chars` : (isUpper ? 'UPPERCASE' : 'lowercase');

            itemsList.innerHTML = '';
            list.slice(0, 100).forEach(idStr => {
                const item = document.createElement('div');
                item.className = 'uid-item';
                const textSpan = document.createElement('span');
                textSpan.textContent = idStr;
                const badge = document.createElement('span');
                badge.className = 'tool-badge';
                badge.style.cssText = 'background:var(--bg-tertiary); color:var(--text-secondary); flex-shrink:0;';
                badge.textContent = '📋 Copy';
                item.appendChild(textSpan);
                item.appendChild(badge);

                item.addEventListener('click', () => {
                    inspectInput.value = idStr;
                    inspectId(idStr);
                    window.copyToClipboard?.(idStr, badge);
                });
                itemsList.appendChild(item);
            });

            if (list[0]) {
                inspectInput.value = list[0];
                inspectId(list[0]);
            }
        }

        function inspectId(raw) {
            const s = (raw || '').trim();
            if (!s) {
                inspectResult.innerHTML = `<div style="color:var(--text-tertiary); font-size:var(--fs-xs);">Nhập một ID để xem phân tích chi tiết.</div>`;
                return;
            }

            let detected = 'NanoID / Custom ID';
            let timestampMs = null;

            const uuidClean = s.replace(/-/g, '');
            if (/^[0-9a-f]{32}$/i.test(uuidClean) && (s.length === 36 || s.length === 32)) {
                const ver = parseInt(uuidClean[12], 16);
                detected = `UUID v${ver} (128-bit)`;
                if (ver === 7) {
                    timestampMs = parseInt(uuidClean.slice(0, 12), 16);
                }
            } else if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(s)) {
                detected = 'ULID (128-bit Crockford Base32)';
                const timePart = s.slice(0, 10).toUpperCase();
                let ts = 0;
                for (let i = 0; i < 10; i++) ts = ts * 32 + CROCKFORD.indexOf(timePart[i]);
                timestampMs = ts;
            } else if (/^[0-9a-f]{24}$/i.test(s)) {
                detected = 'MongoDB ObjectId (96-bit Hex)';
                timestampMs = parseInt(s.slice(0, 8), 16) * 1000;
            }

            const dateStr = timestampMs !== null ? new Date(timestampMs).toISOString() : 'Không nhúng Timestamp (Pure Random)';
            const localStr = timestampMs !== null ? new Date(timestampMs).toLocaleString('vi-VN') : '—';

            inspectResult.innerHTML = `
                <div class="uid-inspect-row"><span style="color:var(--text-secondary);">Định dạng:</span><span class="uid-inspect-val">${detected}</span></div>
                <div class="uid-inspect-row"><span style="color:var(--text-secondary);">Độ dài:</span><span class="uid-inspect-val">${s.length} ký tự</span></div>
                <div class="uid-inspect-row"><span style="color:var(--text-secondary);">Unix Timestamp (ms):</span><span class="uid-inspect-val">${timestampMs !== null ? timestampMs : 'N/A'}</span></div>
                <div class="uid-inspect-row"><span style="color:var(--text-secondary);">Thời gian UTC (ISO):</span><span class="uid-inspect-val">${dateStr}</span></div>
                <div class="uid-inspect-row"><span style="color:var(--text-secondary);">Giờ địa phương:</span><span class="uid-inspect-val">${localStr}</span></div>
            `;
        }

        container.querySelector('#uid-type-tabs').addEventListener('click', (e) => {
            const btn = e.target.closest('.uid-type-btn');
            if (!btn) return;
            container.querySelectorAll('.uid-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentType = btn.dataset.type;

            const isUuid = currentType === 'uuidv4' || currentType === 'uuidv7';
            noDashesWrap.style.display = isUuid ? 'flex' : 'none';
            nanoOpts.style.display = currentType === 'nanoid' ? '' : 'none';
            if (currentType === 'ulid') uppercaseCb.checked = true;
            else if (isUuid || currentType === 'objectid') uppercaseCb.checked = false;

            generateAll();
        });

        amountSelect.addEventListener('change', () => {
            amountCustom.style.display = amountSelect.value === 'custom' ? 'inline-block' : 'none';
            generateAll();
        });
        [amountCustom, uppercaseCb, noDashesCb, nanoLenEl].forEach(el => {
            el.addEventListener('change', generateAll);
            el.addEventListener('input', generateAll);
        });

        container.querySelector('#uid-btn-gen').addEventListener('click', generateAll);
        container.querySelector('#uid-btn-copy-all').addEventListener('click', (e) => {
            if (outputEl.value) window.copyToClipboard?.(outputEl.value, e.currentTarget);
        });
        inspectInput.addEventListener('input', () => inspectId(inspectInput.value));

        generateAll();
    }
});
