/* ============================================
   DevTools Hub - MIME Types & File Signatures (Magic Bytes)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'MIME Types & Magic Bytes',
    icon: '📁',
    category: 'Reference',
    version: '0.7.1',
    description: 'Tra cứu bảng chuẩn MIME Content-Type, chữ ký Hex (Magic Bytes) và kiểm tra định dạng thực của file bằng cách đọc byte đầu',

    render(container) {
        if (!document.getElementById('mime-magic-style')) {
            const style = document.createElement('style');
            style.id = 'mime-magic-style';
            style.textContent = `
                .mime-dropzone { background: var(--bg-secondary); border: 2px dashed var(--border-color); border-radius: 8px; padding: 1.25rem; text-align: center; cursor: pointer; transition: all 0.2s ease; }
                .mime-dropzone:hover, .mime-dropzone.dragover { border-color: var(--accent-primary); background: var(--bg-tertiary); }
                .mime-inspect-card { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-top: 0.85rem; font-size: var(--fs-sm); }
                .mime-table-wrap { overflow-x: auto; border: 1px solid var(--border-color); border-radius: 8px; }
                .mime-table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
                .mime-table th, .mime-table td { padding: 0.65rem 0.85rem; text-align: left; border-bottom: 1px solid var(--border-color); }
                .mime-table th { background: var(--bg-secondary); font-size: var(--fs-xs); text-transform: uppercase; color: var(--text-secondary); }
                .mime-table tr:hover td { background: var(--bg-secondary); }
                .mime-ext { font-family: monospace; font-weight: 700; color: var(--text-primary); background: var(--bg-tertiary); padding: 2px 6px; border-radius: 4px; }
                .mime-hex { font-family: monospace; font-size: 12px; color: var(--accent-warning); }
                .mime-type-str { font-family: monospace; font-size: 12.5px; color: var(--accent-success); cursor: pointer; }
            `;
            document.head.appendChild(style);
        }

        const mimeCatalog = [
            { ext: '.png', mime: 'image/png', cat: 'Image', magic: '89 50 4E 47 0D 0A 1A 0A', ascii: '.PNG....', desc: 'Portable Network Graphics' },
            { ext: '.jpg / .jpeg', mime: 'image/jpeg', cat: 'Image', magic: 'FF D8 FF', ascii: 'ÿØÿ', desc: 'JPEG Image' },
            { ext: '.gif', mime: 'image/gif', cat: 'Image', magic: '47 49 46 38 39 61', ascii: 'GIF89a', desc: 'Graphics Interchange Format' },
            { ext: '.webp', mime: 'image/webp', cat: 'Image', magic: '52 49 46 46 ?? ?? ?? ?? 57 45 42 50', ascii: 'RIFF....WEBP', desc: 'Google WebP Image' },
            { ext: '.avif', mime: 'image/avif', cat: 'Image', magic: '00 00 00 ?? 66 74 79 70 61 76 69 66', ascii: '....ftypavif', desc: 'AV1 Image File Format' },
            { ext: '.svg', mime: 'image/svg+xml', cat: 'Image', magic: '3C 73 76 67', ascii: '<svg', desc: 'Scalable Vector Graphics' },
            { ext: '.ico', mime: 'image/x-icon', cat: 'Image', magic: '00 00 01 00', ascii: '....', desc: 'Windows Icon / Favicon' },
            { ext: '.pdf', mime: 'application/pdf', cat: 'Document', magic: '25 50 44 46 2D', ascii: '%PDF-', desc: 'Adobe Portable Document Format' },
            { ext: '.zip', mime: 'application/zip', cat: 'Archive', magic: '50 4B 03 04', ascii: 'PK..', desc: 'ZIP Archive (hoặc DOCX/XLSX/JAR)' },
            { ext: '.gz', mime: 'application/gzip', cat: 'Archive', magic: '1F 8B 08', ascii: '...', desc: 'GZIP Compressed Archive' },
            { ext: '.7z', mime: 'application/x-7z-compressed', cat: 'Archive', magic: '37 7A BC AF 27 1C', ascii: "7z¼¯'.", desc: '7-Zip Archive' },
            { ext: '.rar', mime: 'application/vnd.rar', cat: 'Archive', magic: '52 61 72 21 1A 07', ascii: 'Rar!..', desc: 'RAR Archive' },
            { ext: '.wasm', mime: 'application/wasm', cat: 'Web / Binary', magic: '00 61 73 6D', ascii: '.asm', desc: 'WebAssembly Binary Module' },
            { ext: '.mp4', mime: 'video/mp4', cat: 'Audio / Video', magic: '00 00 00 ?? 66 74 79 70', ascii: '....ftyp', desc: 'MPEG-4 Video Container' },
            { ext: '.mp3', mime: 'audio/mpeg', cat: 'Audio / Video', magic: '49 44 33', ascii: 'ID3', desc: 'MP3 Audio (ID3v2 Tag)' },
            { ext: '.wav', mime: 'audio/wav', cat: 'Audio / Video', magic: '52 49 46 46 ?? ?? ?? ?? 57 41 56 45', ascii: 'RIFF....WAVE', desc: 'Waveform Audio' },
            { ext: '.woff2', mime: 'font/woff2', cat: 'Font', magic: '77 4F 46 32', ascii: 'wOF2', desc: 'Web Open Font Format 2.0' },
            { ext: '.ttf', mime: 'font/ttf', cat: 'Font', magic: '00 01 00 00 00', ascii: '.....', desc: 'TrueType Font' },
            { ext: '.sqlite', mime: 'application/vnd.sqlite3', cat: 'Database', magic: '53 51 4C 69 74 65 20 66 6F 72 6D 61 74 20 33', ascii: 'SQLite format 3', desc: 'SQLite 3 Database File' },
            { ext: '.parquet', mime: 'application/vnd.apache.parquet', cat: 'Database', magic: '50 41 52 31', ascii: 'PAR1', desc: 'Apache Parquet Columnar Data' },
            { ext: '.json', mime: 'application/json', cat: 'Web / Data', magic: '7B / 5B (UTF-8 Text)', ascii: '{ or [', desc: 'JavaScript Object Notation' },
            { ext: '.csv', mime: 'text/csv', cat: 'Web / Data', magic: 'Text UTF-8', ascii: 'text', desc: 'Comma-Separated Values' },
            { ext: '.html', mime: 'text/html; charset=utf-8', cat: 'Web / Data', magic: '3C 21 44 4F 43 54 59 50 45', ascii: '<!DOCTYPE', desc: 'HTML Document' },
            { ext: '.js / .mjs', mime: 'text/javascript', cat: 'Web / Data', magic: 'Text UTF-8', ascii: 'text', desc: 'ECMAScript / JavaScript Module' },
            { ext: '.css', mime: 'text/css', cat: 'Web / Data', magic: 'Text UTF-8', ascii: 'text', desc: 'Cascading Style Sheets' },
            { ext: '.exe / .dll', mime: 'application/vnd.microsoft.portable-executable', cat: 'Web / Binary', magic: '4D 5A', ascii: 'MZ', desc: 'Windows PE Executable' },
            { ext: '.elf', mime: 'application/x-elf', cat: 'Web / Binary', magic: '7F 45 4C 46', ascii: '.ELF', desc: 'Linux ELF Executable' }
        ];

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>📁 MIME Types & File Magic Bytes Inspector</h2>
                    <p class="tool-description">Tra cứu chuẩn HTTP <code>Content-Type</code>, chữ ký Hex đầu file (Magic Numbers) và kiểm tra trực tiếp định dạng thực của file để phát hiện file giả mạo phần mở rộng.</p>
                </div>

                <div class="tool-body">
                    <!-- File Magic Byte Inspector -->
                    <div>
                        <div class="mime-dropzone" id="mime-dropzone">
                            <input type="file" id="mime-file-input" style="display:none;">
                            <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem;">🔍 Kéo thả hoặc bấm vào đây để chọn 1 file bất kỳ (Kiểm tra Magic Bytes 100% Offline)</div>
                            <div style="font-size: var(--fs-xs); color: var(--text-secondary);">Chỉ đọc 32 bytes đầu tiên trong RAM để đối chiếu chữ ký Hex — không tải file đi đâu</div>
                        </div>
                        <div id="mime-inspect-box" class="mime-inspect-card" style="display:none;"></div>
                    </div>

                    <!-- Search & Filter -->
                    <div style="display:grid; grid-template-columns: 1fr 220px; gap: 0.75rem;">
                        <input type="text" id="mime-search" class="tool-input" placeholder="Tìm theo đuôi file (.webp, .wasm, .pdf), MIME type hoặc mã Hex (89 50 4E 47)...">
                        <select id="mime-cat-filter" class="tool-select">
                            <option value="all">Tất cả danh mục (${mimeCatalog.length})</option>
                            <option value="Image">Image (Hình ảnh)</option>
                            <option value="Web / Data">Web / Data</option>
                            <option value="Archive">Archive (Nén)</option>
                            <option value="Audio / Video">Audio / Video</option>
                            <option value="Font">Font chữ</option>
                            <option value="Database">Database / BigData</option>
                            <option value="Web / Binary">Binary / Executable</option>
                        </select>
                    </div>

                    <div class="mime-table-wrap">
                        <table class="mime-table">
                            <thead>
                                <tr>
                                    <th>Đuôi file</th>
                                    <th>MIME Content-Type (Bấm để Copy)</th>
                                    <th>Magic Bytes (Hex Signature)</th>
                                    <th>ASCII</th>
                                    <th>Mô tả</th>
                                </tr>
                            </thead>
                            <tbody id="mime-tbody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        const searchEl = container.querySelector('#mime-search');
        const catEl = container.querySelector('#mime-cat-filter');
        const tbody = container.querySelector('#mime-tbody');
        const dropzone = container.querySelector('#mime-dropzone');
        const fileInput = container.querySelector('#mime-file-input');
        const inspectBox = container.querySelector('#mime-inspect-box');

        function renderTable() {
            const q = searchEl.value.toLowerCase().trim();
            const c = catEl.value;

            const filtered = mimeCatalog.filter(item => {
                const matchCat = c === 'all' || item.cat === c;
                const matchQ = !q ||
                    item.ext.toLowerCase().includes(q) ||
                    item.mime.toLowerCase().includes(q) ||
                    item.magic.toLowerCase().includes(q) ||
                    item.desc.toLowerCase().includes(q);
                return matchCat && matchQ;
            });

            tbody.innerHTML = filtered.map(item => `
                <tr>
                    <td><span class="mime-ext">${item.ext}</span></td>
                    <td><span class="mime-type-str" data-copy="${item.mime}" title="Bấm để copy Content-Type">${item.mime} 📋</span></td>
                    <td><span class="mime-hex">${item.magic}</span></td>
                    <td style="font-family:monospace; color:var(--text-secondary);">${item.ascii.replace(/</g, '&lt;')}</td>
                    <td style="color:var(--text-secondary);">${item.desc}</td>
                </tr>
            `).join('');
        }

        function detectSignature(bytes) {
            const hexArr = Array.from(bytes).map(b => b.toString(16).toUpperCase().padStart(2, '0'));
            const hexStr = hexArr.join(' ');

            if (hexStr.startsWith('89 50 4E 47')) return { mime: 'image/png', name: 'PNG Image' };
            if (hexStr.startsWith('FF D8 FF')) return { mime: 'image/jpeg', name: 'JPEG Image' };
            if (hexStr.startsWith('47 49 46 38')) return { mime: 'image/gif', name: 'GIF Image' };
            if (hexStr.startsWith('25 50 44 46')) return { mime: 'application/pdf', name: 'PDF Document' };
            if (hexStr.startsWith('50 4B 03 04')) return { mime: 'application/zip', name: 'ZIP / Office OpenXML / JAR' };
            if (hexStr.startsWith('1F 8B 08')) return { mime: 'application/gzip', name: 'GZIP Archive' };
            if (hexStr.startsWith('00 61 73 6D')) return { mime: 'application/wasm', name: 'WebAssembly Binary (.wasm)' };
            if (hexStr.startsWith('77 4F 46 32')) return { mime: 'font/woff2', name: 'WOFF2 Font' };
            if (hexStr.startsWith('53 51 4C 69 74 65')) return { mime: 'application/vnd.sqlite3', name: 'SQLite 3 Database' };
            if (hexStr.startsWith('4D 5A')) return { mime: 'application/vnd.microsoft.portable-executable', name: 'Windows Executable (EXE/DLL)' };
            if (hexStr.startsWith('7F 45 4C 46')) return { mime: 'application/x-elf', name: 'Linux ELF Binary' };
            if (hexStr.startsWith('52 49 46 46') && hexArr.slice(8, 12).join(' ') === '57 45 42 50') {
                return { mime: 'image/webp', name: 'WebP Image' };
            }
            return { mime: 'text/plain hoặc định dạng khác', name: 'Text / Unknown Binary Signature' };
        }

        function inspectFile(file) {
            if (!file) return;
            const slice = file.slice(0, 16);
            const reader = new FileReader();
            reader.onload = () => {
                const bytes = new Uint8Array(reader.result);
                const hex = Array.from(bytes).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
                const ascii = Array.from(bytes).map(b => (b >= 32 && b <= 126) ? String.fromCharCode(b) : '.').join('');
                const det = detectSignature(bytes);

                inspectBox.style.display = 'block';
                inspectBox.innerHTML = '';

                const rows = [
                    ['Tên file & Kích thước:', `${file.name} (${file.size.toLocaleString('en-US')} bytes)`],
                    ['MIME trình duyệt báo (theo đuôi file):', file.type || '(Trống)'],
                    ['16 Bytes đầu (Hex Signature):', hex],
                    ['ASCII Header:', ascii],
                    ['Định dạng thực tế (Magic Bytes):', `✅ ${det.name} (${det.mime})`]
                ];

                rows.forEach(([label, val]) => {
                    const row = document.createElement('div');
                    row.style.cssText = 'display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; padding: 0.35rem 0; border-bottom: 1px dashed var(--border-color);';
                    const lSpan = document.createElement('span');
                    lSpan.style.color = 'var(--text-secondary)';
                    lSpan.textContent = label;
                    const vSpan = document.createElement('span');
                    vSpan.style.cssText = 'font-family:monospace; font-weight:600; color:var(--text-primary);';
                    vSpan.textContent = val;
                    row.appendChild(lSpan);
                    row.appendChild(vSpan);
                    inspectBox.appendChild(row);
                });
            };
            reader.readAsArrayBuffer(slice);
        }

        searchEl.addEventListener('input', renderTable);
        catEl.addEventListener('change', renderTable);

        tbody.addEventListener('click', (e) => {
            const el = e.target.closest('.mime-type-str');
            if (el) window.copyToClipboard?.(el.dataset.copy, el);
        });

        dropzone.addEventListener('click', (e) => {
            if (e.target !== fileInput) fileInput.click();
        });
        fileInput.addEventListener('change', () => {
            if (fileInput.files[0]) inspectFile(fileInput.files[0]);
        });
        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        });
        dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            if (e.dataTransfer.files[0]) inspectFile(e.dataTransfer.files[0]);
        });

        renderTable();
    }
});
