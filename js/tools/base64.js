/* ============================================
   DevTools Hub - Base64 Studio (Text & Image)
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'Base64 Studio (Text & Image)',
    icon: '🔐',
    category: 'Encode / Decode',
    version: '0.7.1',
    description: 'Mã hóa & giải mã Base64 cho cả Văn bản (UTF-8, URL-safe) và Hình ảnh/SVG (Data URL, HTML, CSS, Markdown)',

    render(container) {
        if (!document.getElementById('b64-studio-style')) {
            const style = document.createElement('style');
            style.id = 'b64-studio-style';
            style.textContent = `
                .b64-tabs { display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
                .b64-tab { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-secondary); color: var(--text-secondary); font-weight: 600; font-size: var(--fs-sm); cursor: pointer; }
                .b64-tab.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); }
                .b64-dropzone { border: 2px dashed var(--border-color); border-radius: 8px; padding: 1.5rem; text-align: center; cursor: pointer; background: var(--bg-secondary); transition: all 0.2s ease; }
                .b64-dropzone:hover, .b64-dropzone.dragover { border-color: var(--accent-primary); background: var(--bg-tertiary); }
                .b64-img-preview { max-width: 100%; max-height: 240px; object-fit: contain; border-radius: 6px; border: 1px solid var(--border-color); }
            `;
            document.head.appendChild(style);
        }

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🔐 Base64 Studio (Text · Image · Data URI)</h2>
                    <p class="tool-description">Mã hóa và giải mã Base64 toàn diện: Hỗ trợ chuỗi Unicode UTF-8, chuẩn URL-Safe Base64, chuyển đổi Hình ảnh/SVG sang Data URL, CSS, HTML và ngược lại.</p>
                </div>

                <div class="tool-body">
                    <div class="b64-tabs" id="b64-tabs">
                        <button type="button" class="b64-tab active" data-tab="text">📝 Văn bản ↔ Base64 (UTF-8 & URL-Safe)</button>
                        <button type="button" class="b64-tab" data-tab="img-enc">🖼️ Ảnh / SVG → Base64 Data URI</button>
                        <button type="button" class="b64-tab" data-tab="img-dec">🔍 Base64 → Xem & Tải Ảnh</button>
                    </div>

                    <!-- TAB 1: TEXT BASE64 -->
                    <div id="b64-sec-text">
                        <div class="tool-group" style="margin-bottom: 0.85rem;">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <label class="tool-label">Dữ liệu đầu vào (Văn bản hoặc Chuỗi Base64)</label>
                                <span id="b64-in-stat" style="font-size:var(--fs-xs); color:var(--text-tertiary); font-family:var(--font-mono);">0 ký tự | 0 B</span>
                            </div>
                            <textarea id="b64-text-in" class="tool-textarea" rows="6" placeholder="Nhập văn bản (để Encode) hoặc chuỗi Base64 (để Decode)..."></textarea>
                        </div>

                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom: 0.85rem;">
                            <div class="tool-actions">
                                <button type="button" class="tool-btn tool-btn-primary" id="b64-btn-enc">🔒 Encode (Mã hóa)</button>
                                <button type="button" class="tool-btn tool-btn-primary" id="b64-btn-dec">🔓 Decode (Giải mã)</button>
                                <button type="button" class="tool-btn" id="b64-btn-swap">🔀 Đảo Input ↔ Output</button>
                                <button type="button" class="tool-btn tool-btn-danger" id="b64-btn-clear">🗑️ Xóa</button>
                            </div>
                            <label class="tool-checkbox" style="cursor:pointer; font-size:var(--fs-xs); display:flex; align-items:center; gap:0.35rem;">
                                <input type="checkbox" id="b64-url-safe" style="accent-color:var(--accent-primary);">
                                <span>URL-safe Base64 (thay <code>+ /</code> bằng <code>- _</code>, bỏ <code>=</code>)</span>
                            </label>
                        </div>

                        <div class="tool-group">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <label class="tool-label">Kết quả (Output)</label>
                                <span id="b64-out-stat" style="font-size:var(--fs-xs); color:var(--text-tertiary); font-family:var(--font-mono);">0 ký tự | 0 B</span>
                            </div>
                            <div class="tool-result">
                                <textarea id="b64-text-out" class="tool-textarea" rows="6" readonly placeholder="Kết quả sẽ hiển thị ở đây..."></textarea>
                                <button type="button" class="tool-copy-btn" id="b64-btn-copy-text">📋 Copy</button>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: IMAGE TO BASE64 -->
                    <div id="b64-sec-img-enc" style="display:none;">
                        <div class="b64-dropzone" id="b64-dropzone">
                            <input type="file" id="b64-file-in" style="display:none;" accept="image/*">
                            <div style="font-size: 1.75rem; margin-bottom: 0.35rem;">📸</div>
                            <div style="font-weight: 600; color: var(--text-primary);">Kéo thả file ảnh vào đây, click để chọn hoặc nhấn Ctrl+V</div>
                            <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 0.25rem;">Hỗ trợ PNG, JPEG, WEBP, SVG, GIF, ICO — Xử lý 100% trên RAM trình duyệt</div>
                        </div>

                        <div id="b64-img-result" style="display:none; margin-top: 1rem; flex-direction: column; gap: 0.85rem;">
                            <div class="tool-split">
                                <div style="display:flex; align-items:center; justify-content:center; background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:8px; padding:0.75rem;">
                                    <img id="b64-preview-el" class="b64-img-preview" alt="Preview">
                                </div>
                                <div class="tool-stats" style="display:grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                                    <div class="tool-stat" style="grid-column: span 2;">
                                        <div class="tool-stat-label">Tên file & MIME</div>
                                        <div class="tool-stat-value" id="b64-img-meta" style="font-size:var(--fs-sm); word-break:break-all;">-</div>
                                    </div>
                                    <div class="tool-stat">
                                        <div class="tool-stat-label">Kích thước gốc</div>
                                        <div class="tool-stat-value" id="b64-img-size" style="font-size:var(--fs-sm);">-</div>
                                    </div>
                                    <div class="tool-stat">
                                        <div class="tool-stat-label">Độ phân giải</div>
                                        <div class="tool-stat-value" id="b64-img-dim" style="font-size:var(--fs-sm);">-</div>
                                    </div>
                                </div>
                            </div>

                            <div class="tool-group">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <label class="tool-label">Data URL (dùng cho <code>src</code>, CSS)</label>
                                    <button type="button" class="tool-btn tool-btn-sm b64-copy-target" data-target="b64-out-dataurl">📋 Copy Data URL</button>
                                </div>
                                <textarea id="b64-out-dataurl" class="tool-textarea" rows="3" readonly style="font-family:var(--font-mono); font-size:12px;"></textarea>
                            </div>

                            <div class="tool-group">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <label class="tool-label">HTML <code>&lt;img&gt;</code> &amp; CSS <code>background-image</code></label>
                                    <div style="display:flex; gap:0.4rem;">
                                        <button type="button" class="tool-btn tool-btn-sm b64-copy-target" data-target="b64-out-html">📋 Copy HTML</button>
                                        <button type="button" class="tool-btn tool-btn-sm b64-copy-target" data-target="b64-out-css">📋 Copy CSS</button>
                                    </div>
                                </div>
                                <input type="text" id="b64-out-html" class="tool-input" readonly style="font-family:var(--font-mono); font-size:12px; margin-bottom:0.4rem;">
                                <input type="text" id="b64-out-css" class="tool-input" readonly style="font-family:var(--font-mono); font-size:12px;">
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: BASE64 TO IMAGE -->
                    <div id="b64-sec-img-dec" style="display:none;">
                        <div class="tool-group" style="margin-bottom:0.75rem;">
                            <label class="tool-label">Dán chuỗi Base64 hoặc Data URL (<code>data:image/...;base64,...</code>)</label>
                            <textarea id="b64-dec-img-in" class="tool-textarea" rows="5" placeholder="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg..."></textarea>
                        </div>
                        <div class="tool-actions" style="margin-bottom:1rem;">
                            <button type="button" class="tool-btn tool-btn-primary" id="b64-btn-render-img">🖼️ Hiển thị Ảnh</button>
                            <button type="button" class="tool-btn" id="b64-btn-dl-img" style="display:none;">💾 Tải ảnh về máy</button>
                        </div>
                        <div id="b64-dec-img-box" style="display:none; text-align:center; background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:8px; padding:1rem;">
                            <img id="b64-dec-img-el" class="b64-img-preview" alt="Decoded">
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Tabs
        const secs = {
            text: container.querySelector('#b64-sec-text'),
            'img-enc': container.querySelector('#b64-sec-img-enc'),
            'img-dec': container.querySelector('#b64-sec-img-dec')
        };
        container.querySelector('#b64-tabs').addEventListener('click', (e) => {
            const btn = e.target.closest('.b64-tab');
            if (!btn) return;
            container.querySelectorAll('.b64-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            Object.entries(secs).forEach(([k, el]) => {
                el.style.display = k === btn.dataset.tab ? '' : 'none';
            });
        });

        function formatBytes(b) {
            if (!b) return '0 B';
            const k = 1024;
            const s = ['B', 'KB', 'MB'];
            const i = Math.floor(Math.log(b) / Math.log(k));
            return parseFloat((b / Math.pow(k, i)).toFixed(2)) + ' ' + s[i];
        }

        // Text Base64
        const textIn = container.querySelector('#b64-text-in');
        const textOut = container.querySelector('#b64-text-out');
        const urlSafeCb = container.querySelector('#b64-url-safe');
        const inStat = container.querySelector('#b64-in-stat');
        const outStat = container.querySelector('#b64-out-stat');

        function updateTextStats() {
            const inB = new TextEncoder().encode(textIn.value).length;
            const outB = new TextEncoder().encode(textOut.value).length;
            inStat.textContent = `${textIn.value.length} ký tự | ${formatBytes(inB)}`;
            outStat.textContent = `${textOut.value.length} ký tự | ${formatBytes(outB)}`;
        }

        function encodeText() {
            const str = textIn.value;
            if (!str) { textOut.value = ''; updateTextStats(); return; }
            const bytes = new TextEncoder().encode(str);
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            let b64 = btoa(bin);
            if (urlSafeCb.checked) {
                b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            }
            textOut.value = b64;
            updateTextStats();
        }

        function decodeText() {
            let str = textIn.value.trim();
            if (!str) { textOut.value = ''; updateTextStats(); return; }
            try {
                if (str.startsWith('data:')) {
                    const idx = str.indexOf(',');
                    if (idx !== -1) str = str.slice(idx + 1);
                }
                let clean = str.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
                while (clean.length % 4 !== 0) clean += '=';
                const bin = atob(clean);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                textOut.value = new TextDecoder().decode(bytes);
                updateTextStats();
            } catch (e) {
                window.showToast?.('Chuỗi Base64 không hợp lệ!', 'error');
            }
        }

        container.querySelector('#b64-btn-enc').addEventListener('click', encodeText);
        container.querySelector('#b64-btn-dec').addEventListener('click', decodeText);
        container.querySelector('#b64-btn-swap').addEventListener('click', () => {
            const t = textIn.value;
            textIn.value = textOut.value;
            textOut.value = t;
            updateTextStats();
        });
        container.querySelector('#b64-btn-clear').addEventListener('click', () => {
            textIn.value = '';
            textOut.value = '';
            updateTextStats();
        });
        container.querySelector('#b64-btn-copy-text').addEventListener('click', (e) => {
            if (textOut.value) window.copyToClipboard?.(textOut.value, e.currentTarget);
        });
        textIn.addEventListener('input', updateTextStats);
        urlSafeCb.addEventListener('change', () => { if (textIn.value) encodeText(); });

        // Image to Base64
        const dropzone = container.querySelector('#b64-dropzone');
        const fileIn = container.querySelector('#b64-file-in');
        const imgResBox = container.querySelector('#b64-img-result');
        const previewEl = container.querySelector('#b64-preview-el');
        const outDataUrl = container.querySelector('#b64-out-dataurl');
        const outHtml = container.querySelector('#b64-out-html');
        const outCss = container.querySelector('#b64-out-css');

        function handleImageFile(file) {
            if (!file || !file.type.startsWith('image/')) {
                window.showToast?.('Vui lòng chọn file hình ảnh hợp lệ!', 'error');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target.result;
                previewEl.src = dataUrl;
                const img = new Image();
                img.onload = () => {
                    container.querySelector('#b64-img-dim').textContent = `${img.width} × ${img.height} px`;
                };
                img.src = dataUrl;

                container.querySelector('#b64-img-meta').textContent = `${file.name} (${file.type})`;
                container.querySelector('#b64-img-size').textContent = `${formatBytes(file.size)} → Base64: ${formatBytes(dataUrl.length)}`;
                outDataUrl.value = dataUrl;
                outHtml.value = `<img src="${dataUrl}" alt="${file.name}" />`;
                outCss.value = `background-image: url("${dataUrl}");`;
                imgResBox.style.display = 'flex';
            };
            reader.readAsDataURL(file);
        }

        dropzone.addEventListener('click', () => fileIn.click());
        fileIn.addEventListener('change', () => { if (fileIn.files[0]) handleImageFile(fileIn.files[0]); });
        dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
        dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            if (e.dataTransfer.files[0]) handleImageFile(e.dataTransfer.files[0]);
        });

        container.querySelectorAll('.b64-copy-target').forEach(btn => {
            btn.addEventListener('click', () => {
                const el = container.querySelector('#' + btn.dataset.target);
                if (el && el.value) window.copyToClipboard?.(el.value, btn);
            });
        });

        // Base64 to Image
        const decImgIn = container.querySelector('#b64-dec-img-in');
        const decImgBox = container.querySelector('#b64-dec-img-box');
        const decImgEl = container.querySelector('#b64-dec-img-el');
        const dlImgBtn = container.querySelector('#b64-btn-dl-img');

        container.querySelector('#b64-btn-render-img').addEventListener('click', () => {
            let v = decImgIn.value.trim();
            if (!v) return;
            if (!v.startsWith('data:')) v = 'data:image/png;base64,' + v;
            decImgEl.onload = () => {
                decImgBox.style.display = 'block';
                dlImgBtn.style.display = 'inline-flex';
            };
            decImgEl.onerror = () => {
                decImgBox.style.display = 'none';
                dlImgBtn.style.display = 'none';
                window.showToast?.('Chuỗi Base64 không phải là hình ảnh hợp lệ!', 'error');
            };
            decImgEl.src = v;
        });

        dlImgBtn.addEventListener('click', () => {
            if (!decImgEl.src) return;
            const a = document.createElement('a');
            a.href = decImgEl.src;
            a.download = 'decoded-image.png';
            a.click();
        });
    }
});
