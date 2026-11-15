/* ============================================
   DevTools Hub - Hash, HMAC & AES Crypto Suite
   Consolidated Suite (v0.7.1)
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'Hash, HMAC & AES Crypto',
    icon: '🔑',
    category: 'Encode / Decode',
    version: '0.7.1',
    description: 'Bộ công cụ mật mã học: Băm MD5/SHA-1/256/512, chữ ký xác thực HMAC và mã hóa đối xứng AES-256-GCM (Web Crypto API)',

    render(container) {
        if (!document.getElementById('hash-crypto-suite-style')) {
            const style = document.createElement('style');
            style.id = 'hash-crypto-suite-style';
            style.textContent = `
                .hcs-tabs { display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
                .hcs-tab { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-secondary); color: var(--text-secondary); font-weight: 600; font-size: var(--fs-sm); cursor: pointer; transition: all 0.15s ease; }
                .hcs-tab.active { background: var(--accent-primary); color: var(--btn-primary-text); border-color: var(--accent-primary); }
                .hcs-panel { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.25rem; }
                .hcs-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
                @media (max-width: 820px) { .hcs-grid-2 { grid-template-columns: 1fr; } }
                .hcs-hash-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem 1rem; display: flex; flex-direction: column; gap: 0.4rem; }
            `;
            document.head.appendChild(style);
        }

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🔑 Hash, HMAC & AES-256-GCM Crypto Suite</h2>
                    <p class="tool-description">Tích hợp 3 công cụ mật mã học thiết yếu: Băm dữ liệu một chiều (MD5, SHA-1, SHA-256, SHA-512), tạo chữ ký Webhook/JWT (HMAC) và mã hóa xác thực đối xứng AES-256-GCM.</p>
                </div>

                <div class="tool-body">
                    <div class="hcs-tabs" id="hcs-tabs">
                        <button type="button" class="hcs-tab active" data-tab="hash">#️⃣ Hash (MD5 · SHA-1 · SHA-256 · SHA-512)</button>
                        <button type="button" class="hcs-tab" data-tab="hmac">🔑 Chữ ký HMAC (Webhook / API Auth)</button>
                        <button type="button" class="hcs-tab" data-tab="aes">🛡️ Mã hóa & Giải mã AES-256-GCM</button>
                    </div>

                    <!-- TAB 1: HASH -->
                    <div id="hcs-sec-hash" class="hcs-panel">
                        <div class="tool-group" style="margin-bottom: 1rem;">
                            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                                <label class="tool-label">Văn bản đầu vào (Input Text)</label>
                                <div style="display:flex; align-items:center; gap:0.85rem;">
                                    <label class="tool-checkbox" style="cursor:pointer; font-size:var(--fs-xs); display:flex; align-items:center; gap:0.35rem;">
                                        <input type="checkbox" id="hcs-hash-upper" style="accent-color:var(--accent-primary);"> IN HOA (Uppercase)
                                    </label>
                                    <button type="button" class="tool-btn tool-btn-danger tool-btn-sm" id="hcs-hash-clear">Xóa</button>
                                </div>
                            </div>
                            <textarea id="hcs-hash-input" class="tool-textarea" rows="3" placeholder="Nhập chuỗi văn bản cần tính toán hash...">DevTools Hub 2026</textarea>
                        </div>

                        <div style="display:flex; flex-direction:column; gap:0.75rem;">
                            <div class="hcs-hash-card">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <span class="tool-label" style="color:var(--text-primary); font-weight:600;">MD5 <small style="color:var(--text-tertiary); font-weight:400;">(128-bit / 32 hex chars)</small></span>
                                    <button type="button" class="tool-btn tool-btn-sm hcs-copy-target" data-target="hcs-val-md5">📋 Copy</button>
                                </div>
                                <input type="text" id="hcs-val-md5" class="tool-input" readonly style="font-family:var(--font-mono); font-size:13px;">
                            </div>

                            <div class="hcs-hash-card">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <span class="tool-label" style="color:var(--text-primary); font-weight:600;">SHA-1 <small style="color:var(--text-tertiary); font-weight:400;">(160-bit / 40 hex chars)</small></span>
                                    <button type="button" class="tool-btn tool-btn-sm hcs-copy-target" data-target="hcs-val-sha1">📋 Copy</button>
                                </div>
                                <input type="text" id="hcs-val-sha1" class="tool-input" readonly style="font-family:var(--font-mono); font-size:13px;">
                            </div>

                            <div class="hcs-hash-card">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <span class="tool-label" style="color:var(--text-primary); font-weight:600;">SHA-256 <small style="color:var(--text-tertiary); font-weight:400;">(256-bit / 64 hex chars)</small></span>
                                    <button type="button" class="tool-btn tool-btn-sm hcs-copy-target" data-target="hcs-val-sha256">📋 Copy</button>
                                </div>
                                <input type="text" id="hcs-val-sha256" class="tool-input" readonly style="font-family:var(--font-mono); font-size:13px;">
                            </div>

                            <div class="hcs-hash-card">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <span class="tool-label" style="color:var(--text-primary); font-weight:600;">SHA-512 <small style="color:var(--text-tertiary); font-weight:400;">(512-bit / 128 hex chars)</small></span>
                                    <button type="button" class="tool-btn tool-btn-sm hcs-copy-target" data-target="hcs-val-sha512">📋 Copy</button>
                                </div>
                                <textarea id="hcs-val-sha512" class="tool-textarea" rows="2" readonly style="min-height:60px; font-family:var(--font-mono); font-size:13px;"></textarea>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: HMAC -->
                    <div id="hcs-sec-hmac" class="hcs-panel" style="display:none;">
                        <div class="hcs-grid-2" style="margin-bottom: 1rem;">
                            <div class="tool-group">
                                <label class="tool-label">Secret Key (Khóa bí mật)</label>
                                <div style="display:flex; gap:0.5rem;">
                                    <input type="text" id="hcs-hmac-secret" class="tool-input" value="my-webhook-secret-key-2026" style="font-family:var(--font-mono);">
                                    <button type="button" class="tool-btn tool-btn-sm" id="hcs-hmac-rand">🎲 Random</button>
                                </div>
                            </div>
                            <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                                <div class="tool-group">
                                    <label class="tool-label">Thuật toán</label>
                                    <select id="hcs-hmac-algo" class="tool-select">
                                        <option value="SHA-256" selected>HMAC-SHA256</option>
                                        <option value="SHA-384">HMAC-SHA384</option>
                                        <option value="SHA-512">HMAC-SHA512</option>
                                        <option value="SHA-1">HMAC-SHA1</option>
                                    </select>
                                </div>
                                <div class="tool-group">
                                    <label class="tool-label">Định dạng xuất</label>
                                    <select id="hcs-hmac-fmt" class="tool-select">
                                        <option value="hex" selected>Hex (lowercase)</option>
                                        <option value="HEX">HEX (UPPERCASE)</option>
                                        <option value="base64">Base64</option>
                                        <option value="base64url">Base64URL (JWT)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div class="hcs-grid-2">
                            <div class="tool-group">
                                <label class="tool-label">Payload / Thông điệp cần ký</label>
                                <textarea id="hcs-hmac-input" class="tool-textarea" rows="6">{"event":"payment.succeeded","amount":199000,"currency":"VND"}</textarea>
                            </div>
                            <div class="tool-group">
                                <label class="tool-label">Chữ ký HMAC (Signature)</label>
                                <textarea id="hcs-hmac-output" class="tool-textarea" rows="5" readonly style="font-family:var(--font-mono); font-size:13px;"></textarea>
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.4rem; flex-wrap:wrap; gap:0.5rem;">
                                    <span id="hcs-hmac-header" style="font-family:var(--font-mono); font-size:11px; color:var(--text-tertiary);"></span>
                                    <button type="button" class="tool-btn tool-btn-primary tool-btn-sm hcs-copy-target" data-target="hcs-hmac-output">📋 Copy HMAC</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: AES-256-GCM -->
                    <div id="hcs-sec-aes" class="hcs-panel" style="display:none;">
                        <div class="hcs-grid-2" style="margin-bottom: 1rem;">
                            <div class="tool-group">
                                <label class="tool-label">Passphrase / Khóa mật khẩu (PBKDF2 100,000 vòng → AES-256-GCM)</label>
                                <div style="display:flex; gap:0.5rem;">
                                    <input type="password" id="hcs-aes-pass" class="tool-input" value="CorrectHorseBatteryStaple!2026" style="font-family:var(--font-mono);">
                                    <button type="button" class="tool-btn tool-btn-sm" id="hcs-aes-toggle">👁️</button>
                                </div>
                            </div>
                            <div class="tool-group">
                                <label class="tool-label">Thao tác</label>
                                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                                    <button type="button" class="tool-btn tool-btn-primary" id="hcs-aes-enc">🔒 Mã hóa (Encrypt)</button>
                                    <button type="button" class="tool-btn" id="hcs-aes-dec">🔓 Giải mã (Decrypt)</button>
                                    <button type="button" class="tool-btn" id="hcs-aes-swap">⇄ Đưa sang Input</button>
                                </div>
                            </div>
                        </div>

                        <div class="hcs-grid-2">
                            <div class="tool-group">
                                <label class="tool-label">Dữ liệu đầu vào (Plaintext hoặc Ciphertext Base64)</label>
                                <textarea id="hcs-aes-input" class="tool-textarea" rows="7">Bí mật API Production: sk_live_987654321_devtoolshub</textarea>
                            </div>
                            <div class="tool-group">
                                <label class="tool-label">Kết quả (Output)</label>
                                <textarea id="hcs-aes-output" class="tool-textarea" rows="7" readonly style="font-family:var(--font-mono); font-size:13px;"></textarea>
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.4rem; flex-wrap:wrap; gap:0.5rem;">
                                    <span id="hcs-aes-status" style="font-size:var(--fs-xs); color:var(--text-secondary);">Gói tin: Base64(Salt[16B] + IV[12B] + Ciphertext + AuthTag[16B])</span>
                                    <button type="button" class="tool-btn tool-btn-primary tool-btn-sm hcs-copy-target" data-target="hcs-aes-output">📋 Copy kết quả</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Tabs
        const secs = {
            hash: container.querySelector('#hcs-sec-hash'),
            hmac: container.querySelector('#hcs-sec-hmac'),
            aes: container.querySelector('#hcs-sec-aes')
        };
        container.querySelector('#hcs-tabs').addEventListener('click', (e) => {
            const btn = e.target.closest('.hcs-tab');
            if (!btn) return;
            container.querySelectorAll('.hcs-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            Object.entries(secs).forEach(([k, el]) => {
                el.style.display = k === btn.dataset.tab ? '' : 'none';
            });
        });

        // Pure JS MD5
        function calculateMD5(string) {
            function cmn(q, a, b, x, s, t) {
                a = (a + q + x + t) | 0;
                return (((a << s) | (a >>> (32 - s))) + b) | 0;
            }
            function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
            function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
            function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
            function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }

            const bytes = new TextEncoder().encode(string);
            const len = bytes.length;
            const wordsCount = (((len + 8) >> 6) + 1) * 16;
            const words = new Int32Array(wordsCount);
            for (let i = 0; i < len; i++) words[i >> 2] |= bytes[i] << ((i % 4) * 8);
            words[len >> 2] |= 0x80 << ((len % 4) * 8);
            const bitLen = len * 8;
            words[wordsCount - 2] = bitLen & 0xffffffff;
            words[wordsCount - 1] = Math.floor(bitLen / 0x100000000);

            let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
            for (let i = 0; i < wordsCount; i += 16) {
                const olda = a, oldb = b, oldc = c, oldd = d;
                a = ff(a, b, c, d, words[i + 0], 7, -680876936); d = ff(d, a, b, c, words[i + 1], 12, -389564586); c = ff(c, d, a, b, words[i + 2], 17, 606105819); b = ff(b, c, d, a, words[i + 3], 22, -1044525330);
                a = ff(a, b, c, d, words[i + 4], 7, -176418897); d = ff(d, a, b, c, words[i + 5], 12, 1200080426); c = ff(c, d, a, b, words[i + 6], 17, -1473231341); b = ff(b, c, d, a, words[i + 7], 22, -45705983);
                a = ff(a, b, c, d, words[i + 8], 7, 1770035416); d = ff(d, a, b, c, words[i + 9], 12, -1958414417); c = ff(c, d, a, b, words[i + 10], 17, -42063); b = ff(b, c, d, a, words[i + 11], 22, -1990404162);
                a = ff(a, b, c, d, words[i + 12], 7, 1804603682); d = ff(d, a, b, c, words[i + 13], 12, -40341101); c = ff(c, d, a, b, words[i + 14], 17, -1502002290); b = ff(b, c, d, a, words[i + 15], 22, 1236535329);
                a = gg(a, b, c, d, words[i + 1], 5, -165796510); d = gg(d, a, b, c, words[i + 6], 9, -1069501632); c = gg(c, d, a, b, words[i + 11], 14, 643717713); b = gg(b, c, d, a, words[i + 0], 20, -373897302);
                a = gg(a, b, c, d, words[i + 5], 5, -701558691); d = gg(d, a, b, c, words[i + 10], 9, 38016083); c = gg(c, d, a, b, words[i + 15], 14, -660478335); b = gg(b, c, d, a, words[i + 4], 20, -405537848);
                a = gg(a, b, c, d, words[i + 9], 5, 568446438); d = gg(d, a, b, c, words[i + 14], 9, -1019803690); c = gg(c, d, a, b, words[i + 3], 14, -187363961); b = gg(b, c, d, a, words[i + 8], 20, 1163531501);
                a = gg(a, b, c, d, words[i + 13], 5, -144468057); d = gg(d, a, b, c, words[i + 2], 9, -51403784); c = gg(c, d, a, b, words[i + 7], 14, 1735328473); b = gg(b, c, d, a, words[i + 12], 20, -1926607734);
                a = hh(a, b, c, d, words[i + 5], 4, -378558); d = hh(d, a, b, c, words[i + 8], 11, -2022574463); c = hh(c, d, a, b, words[i + 13], 16, 1839030562); b = hh(b, c, d, a, words[i + 2], 23, -35309556);
                a = hh(a, b, c, d, words[i + 7], 4, -1530992060); d = hh(d, a, b, c, words[i + 12], 11, 1272893353); c = hh(c, d, a, b, words[i + 14], 16, -155497632); b = hh(b, c, d, a, words[i + 1], 23, -1094730640);
                a = hh(a, b, c, d, words[i + 6], 4, 680876936); d = hh(d, a, b, c, words[i + 11], 11, -358537222); c = hh(c, d, a, b, words[i + 0], 16, -722521979); b = hh(b, c, d, a, words[i + 5], 23, 76029189);
                a = hh(a, b, c, d, words[i + 10], 4, -640364409); d = hh(d, a, b, c, words[i + 15], 11, -389564586); c = hh(c, d, a, b, words[i + 4], 16, 606105819); b = hh(b, c, d, a, words[i + 9], 23, -1044525330);
                a = ii(a, b, c, d, words[i + 0], 6, -198630844); d = ii(d, a, b, c, words[i + 7], 10, 1126891415); c = ii(c, d, a, b, words[i + 14], 15, -1416354905); b = ii(b, c, d, a, words[i + 5], 21, -57434055);
                a = ii(a, b, c, d, words[i + 12], 6, 1700485571); d = ii(d, a, b, c, words[i + 3], 10, -1894980168); c = ii(c, d, a, b, words[i + 10], 15, -1051523); b = ii(b, c, d, a, words[i + 1], 21, -2054922799);
                a = ii(a, b, c, d, words[i + 8], 6, 1873313359); d = ii(d, a, b, c, words[i + 15], 10, -30611744); c = ii(c, d, a, b, words[i + 6], 15, -1560198380); b = ii(b, c, d, a, words[i + 13], 21, 1309151649);
                a = ii(a, b, c, d, words[i + 4], 6, -145523070); d = ii(d, a, b, c, words[i + 11], 10, -1120210379); c = ii(c, d, a, b, words[i + 2], 15, 718787259); b = ii(b, c, d, a, words[i + 9], 21, -343485551);
                a = (a + olda) | 0; b = (b + oldb) | 0; c = (c + oldc) | 0; d = (d + oldd) | 0;
            }
            function wordToHex(n) {
                let hex = '';
                for (let j = 0; j < 4; j++) {
                    const bByte = (n >> (j * 8)) & 0xff;
                    hex += (bByte < 16 ? '0' : '') + bByte.toString(16);
                }
                return hex;
            }
            return wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d);
        }

        function bufToHex(buf) {
            return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
        }

        function bufToBase64(buf) {
            let bin = '';
            const bytes = new Uint8Array(buf);
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            return btoa(bin);
        }

        const hashInput = container.querySelector('#hcs-hash-input');
        const hashUpper = container.querySelector('#hcs-hash-upper');
        const md5El = container.querySelector('#hcs-val-md5');
        const sha1El = container.querySelector('#hcs-val-sha1');
        const sha256El = container.querySelector('#hcs-val-sha256');
        const sha512El = container.querySelector('#hcs-val-sha512');

        async function updateHashes() {
            const text = hashInput.value;
            const up = hashUpper.checked;
            const fmt = s => up ? s.toUpperCase() : s.toLowerCase();

            md5El.value = fmt(calculateMD5(text));
            try {
                const data = new TextEncoder().encode(text);
                const [b1, b256, b512] = await Promise.all([
                    crypto.subtle.digest('SHA-1', data),
                    crypto.subtle.digest('SHA-256', data),
                    crypto.subtle.digest('SHA-512', data)
                ]);
                sha1El.value = fmt(bufToHex(b1));
                sha256El.value = fmt(bufToHex(b256));
                sha512El.value = fmt(bufToHex(b512));
            } catch (e) {
                sha256El.value = 'SubtleCrypto không khả dụng';
            }
        }

        hashInput.addEventListener('input', updateHashes);
        hashUpper.addEventListener('change', updateHashes);
        container.querySelector('#hcs-hash-clear').addEventListener('click', () => {
            hashInput.value = '';
            updateHashes();
            hashInput.focus();
        });

        // HMAC Logic
        const hmacSecret = container.querySelector('#hcs-hmac-secret');
        const hmacAlgo = container.querySelector('#hcs-hmac-algo');
        const hmacFmt = container.querySelector('#hcs-hmac-fmt');
        const hmacInput = container.querySelector('#hcs-hmac-input');
        const hmacOutput = container.querySelector('#hcs-hmac-output');
        const hmacHeader = container.querySelector('#hcs-hmac-header');

        async function computeHmac() {
            try {
                const enc = new TextEncoder();
                const key = await crypto.subtle.importKey(
                    'raw',
                    enc.encode(hmacSecret.value || ' '),
                    { name: 'HMAC', hash: { name: hmacAlgo.value } },
                    false,
                    ['sign']
                );
                const sig = await crypto.subtle.sign('HMAC', key, enc.encode(hmacInput.value));
                const fmt = hmacFmt.value;
                let res = '';
                if (fmt === 'hex') res = bufToHex(sig);
                else if (fmt === 'HEX') res = bufToHex(sig).toUpperCase();
                else if (fmt === 'base64') res = bufToBase64(sig);
                else res = bufToBase64(sig).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
                hmacOutput.value = res;
                hmacHeader.textContent = `X-Hub-Signature: ${hmacAlgo.value.toLowerCase().replace('-', '')}=${res.slice(0, 28)}...`;
            } catch (e) {
                hmacOutput.value = 'Lỗi: ' + e.message;
            }
        }

        [hmacSecret, hmacAlgo, hmacFmt, hmacInput].forEach(el => {
            el.addEventListener('input', computeHmac);
            el.addEventListener('change', computeHmac);
        });
        container.querySelector('#hcs-hmac-rand').addEventListener('click', () => {
            const arr = new Uint8Array(24);
            crypto.getRandomValues(arr);
            hmacSecret.value = 'whsec_' + bufToHex(arr);
            computeHmac();
        });

        // AES-GCM Logic
        const aesPass = container.querySelector('#hcs-aes-pass');
        const aesInput = container.querySelector('#hcs-aes-input');
        const aesOutput = container.querySelector('#hcs-aes-output');
        const aesStatus = container.querySelector('#hcs-aes-status');

        async function deriveAesKey(password, salt, usage) {
            const enc = new TextEncoder();
            const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
            return crypto.subtle.deriveKey(
                { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
                baseKey,
                { name: 'AES-GCM', length: 256 },
                false,
                [usage]
            );
        }

        container.querySelector('#hcs-aes-enc').addEventListener('click', async () => {
            if (!aesPass.value || !aesInput.value) {
                window.showToast?.('Vui lòng nhập mật khẩu và nội dung!', 'warning');
                return;
            }
            try {
                const salt = new Uint8Array(16);
                const iv = new Uint8Array(12);
                crypto.getRandomValues(salt);
                crypto.getRandomValues(iv);
                const key = await deriveAesKey(aesPass.value, salt, 'encrypt');
                const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(aesInput.value));
                const cipherBytes = new Uint8Array(cipherBuf);
                const packed = new Uint8Array(28 + cipherBytes.length);
                packed.set(salt, 0);
                packed.set(iv, 16);
                packed.set(cipherBytes, 28);
                aesOutput.value = bufToBase64(packed.buffer);
                aesStatus.textContent = `✅ Đã mã hóa AES-256-GCM thành công (${packed.length} bytes)`;
                aesStatus.style.color = 'var(--accent-success)';
            } catch (e) {
                aesStatus.textContent = '❌ Lỗi mã hóa: ' + e.message;
                aesStatus.style.color = 'var(--accent-danger)';
            }
        });

        container.querySelector('#hcs-aes-dec').addEventListener('click', async () => {
            if (!aesPass.value || !aesInput.value.trim()) {
                window.showToast?.('Vui lòng nhập mật khẩu và chuỗi Ciphertext!', 'warning');
                return;
            }
            try {
                const binStr = atob(aesInput.value.trim());
                const packed = new Uint8Array(binStr.length);
                for (let i = 0; i < binStr.length; i++) packed[i] = binStr.charCodeAt(i);
                if (packed.length < 29) throw new Error('Gói tin quá ngắn.');
                const key = await deriveAesKey(aesPass.value, packed.slice(0, 16), 'decrypt');
                const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: packed.slice(16, 28) }, key, packed.slice(28));
                aesOutput.value = new TextDecoder().decode(plainBuf);
                aesStatus.textContent = '✅ Giải mã xác thực (Authenticated Decrypt) thành công!';
                aesStatus.style.color = 'var(--accent-success)';
            } catch (e) {
                aesOutput.value = '';
                aesStatus.textContent = '❌ Giải mã thất bại: Sai mật khẩu hoặc dữ liệu đã bị thay đổi.';
                aesStatus.style.color = 'var(--accent-danger)';
            }
        });

        container.querySelector('#hcs-aes-swap').addEventListener('click', () => {
            if (!aesOutput.value) return;
            aesInput.value = aesOutput.value;
            aesOutput.value = '';
        });

        container.querySelector('#hcs-aes-toggle').addEventListener('click', () => {
            aesPass.type = aesPass.type === 'password' ? 'text' : 'password';
        });

        container.querySelectorAll('.hcs-copy-target').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = container.querySelector('#' + btn.dataset.target);
                if (target && target.value) window.copyToClipboard?.(target.value, btn);
            });
        });

        updateHashes();
        computeHmac();
    }
});
