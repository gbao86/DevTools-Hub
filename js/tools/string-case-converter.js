/* ============================================
   DevTools Hub - String Case & Slugify Converter
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'String Case & Slugify',
    icon: '📝',
    category: 'Text',
    version: '0.7.1',
    description: 'Chuyển đổi 16 định dạng chữ hoa/thường (camelCase, snake_case, kebab-case...) và tạo URL Slug khử dấu Tiếng Việt',

    render(container) {
        if (!document.getElementById('case-slug-style')) {
            const style = document.createElement('style');
            style.id = 'case-slug-style';
            style.textContent = `
                .cs-toolbar { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem 1rem; }
                .cs-opt { display: flex; align-items: center; gap: 0.4rem; font-size: var(--fs-xs); color: var(--text-secondary); }
                .cs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0.75rem; }
                .cs-card { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.85rem 1rem; display: flex; flex-direction: column; gap: 0.45rem; }
                .cs-card-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
                .cs-card-name { font-weight: 600; font-size: var(--fs-sm); color: var(--text-primary); }
                .cs-card-desc { font-size: var(--fs-xs); color: var(--text-muted); }
                .cs-card-val { background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.55rem 0.75rem; font-family: var(--font-mono); font-size: var(--fs-sm); color: var(--text-primary); word-break: break-all; min-height: 38px; display: flex; align-items: center; }
            `;
            document.head.appendChild(style);
        }

        const vnMap = {
            'à':'a','á':'a','ạ':'a','ả':'a','ã':'a','â':'a','ầ':'a','ấ':'a','ậ':'a','ẩ':'a','ẫ':'a',
            'ă':'a','ằ':'a','ắ':'a','ặ':'a','ẳ':'a','ẵ':'a',
            'è':'e','é':'e','ẹ':'e','ẻ':'e','ẽ':'e','ê':'e','ề':'e','ế':'e','ệ':'e','ể':'e','ễ':'e',
            'ì':'i','í':'i','ị':'i','ỉ':'i','ĩ':'i',
            'ò':'o','ó':'o','ọ':'o','ỏ':'o','õ':'o','ô':'o','ồ':'o','ố':'o','ộ':'o','ổ':'o','ỗ':'o',
            'ơ':'o','ờ':'o','ớ':'o','ợ':'o','ở':'o','ỡ':'o',
            'ù':'u','ú':'u','ụ':'u','ủ':'u','ũ':'u','ư':'u','ừ':'u','ứ':'u','ự':'u','ử':'u','ữ':'u',
            'ỳ':'y','ý':'y','ỵ':'y','ỷ':'y','ỹ':'y','đ':'d',
            'À':'A','Á':'A','Ạ':'A','Ả':'A','Ã':'A','Â':'A','Ầ':'A','Ấ':'A','Ậ':'A','Ẩ':'A','Ẫ':'A',
            'Ă':'A','Ằ':'A','Ắ':'A','Ặ':'A','Ẳ':'A','Ẵ':'A',
            'È':'E','É':'E','Ẹ':'E','Ẻ':'E','Ẽ':'E','Ê':'E','Ề':'E','Ế':'E','Ệ':'E','Ể':'E','Ễ':'E',
            'Ì':'I','Í':'I','Ị':'I','Ỉ':'I','Ĩ':'I',
            'Ò':'O','Ó':'O','Ọ':'O','Ỏ':'O','Õ':'O','Ô':'O','Ồ':'O','Ố':'O','Ộ':'O','Ổ':'O','Ỗ':'O',
            'Ơ':'O','Ờ':'O','Ớ':'O','Ợ':'O','Ở':'O','Ỡ':'O',
            'Ù':'U','Ú':'U','Ụ':'U','Ủ':'U','Ũ':'U','Ư':'U','Ừ':'U','Ứ':'U','Ự':'U','Ử':'U','Ữ':'U',
            'Ỳ':'Y','Ý':'Y','Ỵ':'Y','Ỷ':'Y','Ỹ':'Y','Đ':'D'
        };

        function stripVietnamese(str) {
            let out = '';
            for (let i = 0; i < str.length; i++) out += vnMap[str[i]] || str[i];
            return out;
        }

        const formats = [
            { id: 'url-slug', name: 'URL Slug', desc: 'Tối ưu SEO URL', fn: (w, raw, sep, max) => {
                const r = w.map(x => x.toLowerCase()).join(sep);
                return max > 0 ? r.slice(0, max) : r;
            }},
            { id: 'camel', name: 'camelCase', desc: 'Biến JS / TS / Java', fn: (w) => w.map((x, i) => i === 0 ? x.toLowerCase() : x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join('') },
            { id: 'pascal', name: 'PascalCase', desc: 'Class / React Component', fn: (w) => w.map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join('') },
            { id: 'snake', name: 'snake_case', desc: 'Python / Database Column', fn: (w) => w.map(x => x.toLowerCase()).join('_') },
            { id: 'screaming_snake', name: 'CONSTANT_CASE', desc: 'Hằng số / .env', fn: (w) => w.map(x => x.toUpperCase()).join('_') },
            { id: 'kebab', name: 'kebab-case', desc: 'HTML / CSS / CLI Flag', fn: (w) => w.map(x => x.toLowerCase()).join('-') },
            { id: 'screaming_kebab', name: 'COBOL-CASE', desc: 'Kebab hoa', fn: (w) => w.map(x => x.toUpperCase()).join('-') },
            { id: 'css-class', name: 'CSS Selector', desc: '.class-name', fn: (w) => w.length ? '.' + w.map(x => x.toLowerCase()).join('-') : '' },
            { id: 'filename', name: 'File Name', desc: 'ten_file_chuan', fn: (w, raw, sep, max) => {
                const r = w.map(x => x.toLowerCase()).join('_');
                return max > 0 ? r.slice(0, max) : r;
            }},
            { id: 'dot', name: 'dot.case', desc: 'Package / Property path', fn: (w) => w.map(x => x.toLowerCase()).join('.') },
            { id: 'path', name: 'path/case', desc: 'URL / File path', fn: (w) => w.map(x => x.toLowerCase()).join('/') },
            { id: 'title', name: 'Title Case', desc: 'Viết Hoa Chữ Cái Đầu', fn: (w) => w.map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join(' ') },
            { id: 'sentence', name: 'Sentence case', desc: 'Viết hoa đầu câu', fn: (w) => {
                if (!w.length) return '';
                const s = w.join(' ').toLowerCase();
                return s.charAt(0).toUpperCase() + s.slice(1);
            }},
            { id: 'upper', name: 'UPPERCASE', desc: 'IN HOA TOÀN BỘ', fn: (w, raw) => raw.toUpperCase() },
            { id: 'lower', name: 'lowercase', desc: 'chữ thường toàn bộ', fn: (w, raw) => raw.toLowerCase() },
            { id: 'swap', name: 'sWAP cASE', desc: 'Đảo hoa ↔ thường', fn: (w, raw) => raw.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('') }
        ];

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>📝 String Case & Slugify Converter</h2>
                    <p class="tool-description">Chuyển đổi tức thì chuỗi văn bản sang 16 định dạng (URL Slug, camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case...) tích hợp bộ khử dấu Tiếng Việt tự động.</p>
                </div>

                <div class="tool-body">
                    <div class="tool-group">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                            <label class="tool-label">Văn bản đầu vào (Input Text)</label>
                            <div style="display:flex; gap:0.4rem;">
                                <button type="button" class="tool-btn tool-btn-sm" id="cs-btn-sample">📝 Mẫu Tiếng Việt</button>
                                <button type="button" class="tool-btn tool-btn-danger tool-btn-sm" id="cs-btn-clear">Xóa</button>
                            </div>
                        </div>
                        <textarea id="cs-input" class="tool-textarea" rows="3" placeholder="Nhập văn bản cần chuyển đổi (VD: Xin Chào Thế Giới - DevTools Hub 2026!)"></textarea>
                    </div>

                    <div class="cs-toolbar">
                        <label class="cs-opt" style="cursor:pointer;">
                            <input type="checkbox" id="cs-strip-vn" checked style="accent-color:var(--accent-primary);">
                            <strong>Khử dấu Tiếng Việt (Remove Diacritics)</strong>
                        </label>
                        <div class="cs-opt">
                            <label>Phân cách URL Slug:</label>
                            <select id="cs-sep" class="tool-select" style="padding:4px 26px 4px 8px; font-size:12px;">
                                <option value="-" selected>Gạch ngang (-)</option>
                                <option value="_">Gạch dưới (_)</option>
                                <option value=".">Dấu chấm (.)</option>
                            </select>
                        </div>
                        <div class="cs-opt">
                            <label>Giới hạn ký tự Slug (0 = KGH):</label>
                            <input type="number" id="cs-maxlen" class="tool-input" value="0" min="0" max="500" style="width:75px; padding:4px 8px; font-size:12px;">
                        </div>
                        <span id="cs-stats" style="margin-left:auto; font-family:var(--font-mono); font-size:var(--fs-xs); color:var(--text-tertiary);">0 ký tự | 0 từ | 0 dấu đã khử</span>
                    </div>

                    <div class="cs-grid" id="cs-grid">
                        ${formats.map(f => `
                            <div class="cs-card">
                                <div class="cs-card-head">
                                    <div>
                                        <span class="cs-card-name">${f.name}</span>
                                        <span class="cs-card-desc"> · ${f.desc}</span>
                                    </div>
                                    <button type="button" class="tool-btn tool-btn-sm cs-copy-btn" data-id="${f.id}">📋 Copy</button>
                                </div>
                                <div class="cs-card-val" id="cs-res-${f.id}"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        const inputEl = container.querySelector('#cs-input');
        const stripVnEl = container.querySelector('#cs-strip-vn');
        const sepEl = container.querySelector('#cs-sep');
        const maxlenEl = container.querySelector('#cs-maxlen');
        const statsEl = container.querySelector('#cs-stats');
        const gridEl = container.querySelector('#cs-grid');

        const resultEls = {};
        formats.forEach(f => {
            resultEls[f.id] = container.querySelector(`#cs-res-${f.id}`);
        });

        function extractWords(str) {
            if (!str) return [];
            return str
                .replace(/([a-z])([A-Z])/g, '$1 $2')
                .replace(/[^a-zA-Z0-9\u00C0-\u1EF9\s]+/g, ' ')
                .trim()
                .split(/\s+/)
                .filter(Boolean);
        }

        function process() {
            const raw = inputEl.value;
            const stripped = stripVietnamese(raw);
            let diacriticsRemoved = 0;
            for (let i = 0; i < raw.length; i++) {
                if (raw[i] !== stripped[i]) diacriticsRemoved++;
            }

            const baseText = stripVnEl.checked ? stripped : raw;
            const words = extractWords(baseText);
            const slugWords = extractWords(stripped);
            const sep = sepEl.value;
            const max = parseInt(maxlenEl.value, 10) || 0;

            formats.forEach(f => {
                if (!raw.trim()) {
                    resultEls[f.id].textContent = '';
                    return;
                }
                const targetWords = (f.id === 'url-slug' || f.id === 'filename' || f.id === 'css-class') ? slugWords : words;
                resultEls[f.id].textContent = f.fn(targetWords, baseText, sep, max);
            });

            statsEl.textContent = `${raw.length} ký tự | ${words.length} từ | ${diacriticsRemoved} dấu Tiếng Việt`;
        }

        [inputEl, stripVnEl, sepEl, maxlenEl].forEach(el => {
            el.addEventListener('input', process);
            el.addEventListener('change', process);
        });

        container.querySelector('#cs-btn-sample').addEventListener('click', () => {
            inputEl.value = 'Xin Chào Thế Giới - Bộ Công Cụ DevTools Hub 2026!';
            process();
        });

        container.querySelector('#cs-btn-clear').addEventListener('click', () => {
            inputEl.value = '';
            process();
            inputEl.focus();
        });

        gridEl.addEventListener('click', (e) => {
            const btn = e.target.closest('.cs-copy-btn');
            if (!btn) return;
            const text = resultEls[btn.dataset.id]?.textContent || '';
            if (text) window.copyToClipboard?.(text, btn);
        });

        inputEl.value = 'Xin Chào Thế Giới - Bộ Công Cụ DevTools Hub 2026!';
        process();
    }
});
