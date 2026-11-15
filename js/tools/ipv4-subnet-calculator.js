/* ============================================
   DevTools Hub - IPv4 / CIDR Subnet Calculator
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'IPv4 Subnet Calculator',
    icon: '🌐',
    category: 'Converter',
    version: '0.7.1',
    description: 'Tính toán dải mạng IPv4/CIDR, Subnet Mask, Wildcard, nhị phân 32-bit và chia nhỏ mạng con (Subnet Splitter)',

    render(container) {
        if (!document.getElementById('ipv4-subnet-style')) {
            const style = document.createElement('style');
            style.id = 'ipv4-subnet-style';
            style.textContent = `
                .ipv4-top-bar { display: grid; grid-template-columns: 1fr 200px auto; gap: 0.75rem; align-items: end; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; }
                @media (max-width: 768px) { .ipv4-top-bar { grid-template-columns: 1fr; } }
                .ipv4-presets { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
                .ipv4-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 0.75rem; }
                .ipv4-card { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.9rem 1rem; display: flex; flex-direction: column; gap: 0.25rem; position: relative; }
                .ipv4-card-label { font-size: var(--fs-xs); color: var(--text-tertiary); text-transform: uppercase; letter-spacing: 0.04em; font-weight: 600; }
                .ipv4-card-val { font-family: monospace; font-size: var(--fs-base); font-weight: 600; color: var(--text-primary); word-break: break-all; }
                .ipv4-card-sub { font-size: var(--fs-xs); color: var(--text-secondary); }
                .ipv4-card-copy { position: absolute; top: 0.6rem; right: 0.6rem; background: transparent; border: 1px solid transparent; color: var(--text-tertiary); cursor: pointer; padding: 3px 6px; border-radius: 4px; font-size: 11px; }
                .ipv4-card-copy:hover { border-color: var(--border-color); color: var(--text-primary); background: var(--bg-tertiary); }
                .ipv4-bits-box { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; font-family: monospace; font-size: 13px; overflow-x: auto; }
                .ipv4-bit-net { color: var(--accent-success); font-weight: 600; }
                .ipv4-bit-host { color: var(--accent-warning); }
                .ipv4-table-wrap { overflow-x: auto; border: 1px solid var(--border-color); border-radius: 8px; }
                .ipv4-table { width: 100%; border-collapse: collapse; font-size: 13px; font-family: monospace; }
                .ipv4-table th, .ipv4-table td { padding: 0.6rem 0.85rem; text-align: left; border-bottom: 1px solid var(--border-color); }
                .ipv4-table th { background: var(--bg-secondary); color: var(--text-secondary); font-family: var(--font-primary); font-weight: 600; font-size: var(--fs-xs); text-transform: uppercase; }
                .ipv4-table tr:last-child td { border-bottom: none; }
                .ipv4-table tr:hover td { background: var(--bg-secondary); }
                .ipv4-badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; background: rgba(16, 185, 129, 0.15); color: var(--accent-success); border: 1px solid rgba(16, 185, 129, 0.3); }
            `;
            document.head.appendChild(style);
        }

        function intToIp(intVal) {
            const u = intVal >>> 0;
            return [
                (u >>> 24) & 255,
                (u >>> 16) & 255,
                (u >>> 8) & 255,
                u & 255
            ].join('.');
        }

        function cidrToMask(cidr) {
            if (cidr <= 0) return 0;
            if (cidr >= 32) return 0xFFFFFFFF >>> 0;
            return (0xFFFFFFFF << (32 - cidr)) >>> 0;
        }

        let maskOptions = '';
        for (let c = 32; c >= 1; c--) {
            const m = cidrToMask(c);
            maskOptions += `<option value="${c}" ${c === 24 ? 'selected' : ''}>/${c} — ${intToIp(m)}</option>`;
        }

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🌐 IPv4 / CIDR Subnet Calculator</h2>
                    <p class="tool-description">Tính toán chi tiết dải mạng IPv4, Subnet Mask, Wildcard Mask, biểu diễn nhị phân 32-bit và chia nhỏ mạng con (Subnetting) cho VPC, Docker, LAN.</p>
                </div>

                <div class="tool-body">
                    <div>
                        <div class="ipv4-top-bar">
                            <div class="tool-group">
                                <label class="tool-label">Địa chỉ IPv4 (hoặc nhập kèm /CIDR)</label>
                                <input type="text" id="ipv4-input" class="tool-input" value="192.168.1.10/24" placeholder="VD: 192.168.1.10 hoặc 10.0.0.0/16" style="font-family: monospace;">
                            </div>
                            <div class="tool-group">
                                <label class="tool-label">Prefix / Subnet Mask</label>
                                <select id="ipv4-cidr" class="tool-select" style="font-family: monospace;">${maskOptions}</select>
                            </div>
                            <div style="display:flex; gap:0.5rem;">
                                <button type="button" class="tool-btn tool-btn-primary" id="ipv4-btn-calc">⚡ Tính toán</button>
                                <button type="button" class="tool-btn" id="ipv4-btn-copy-json">📋 Copy JSON</button>
                            </div>
                        </div>

                        <div class="ipv4-presets">
                            <span style="font-size: var(--fs-xs); color: var(--text-tertiary); align-self: center;">Presets nhanh:</span>
                            <button type="button" class="tool-btn tool-btn-sm ipv4-preset" data-val="192.168.1.0/24">🏠 LAN /24</button>
                            <button type="button" class="tool-btn tool-btn-sm ipv4-preset" data-val="10.0.0.0/16">☁️ AWS VPC /16</button>
                            <button type="button" class="tool-btn tool-btn-sm ipv4-preset" data-val="172.17.0.1/16">🐳 Docker Bridge /16</button>
                            <button type="button" class="tool-btn tool-btn-sm ipv4-preset" data-val="10.244.0.0/24">☸️ K8s Pod Subnet /24</button>
                            <button type="button" class="tool-btn tool-btn-sm ipv4-preset" data-val="100.64.0.1/10">📡 CGNAT /10</button>
                            <button type="button" class="tool-btn tool-btn-sm ipv4-preset" data-val="192.168.10.5/30">🔗 Point-to-Point /30</button>
                        </div>
                    </div>

                    <div id="ipv4-error" style="display:none; padding: 0.75rem 1rem; border-radius: 6px; background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3); color: var(--accent-danger); font-size: var(--fs-sm);"></div>

                    <!-- Results Grid -->
                    <div id="ipv4-results-grid" class="ipv4-grid"></div>

                    <!-- Binary Visualization -->
                    <div class="ipv4-bits-box" id="ipv4-bits-box"></div>

                    <!-- Subnet Splitter -->
                    <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom: 0.85rem;">
                            <div>
                                <h3 style="font-size: var(--fs-base); margin:0;">✂️ Chia nhỏ mạng con (Subnet Splitter)</h3>
                                <p style="font-size: var(--fs-xs); color: var(--text-secondary); margin:0;">Chia mạng hiện tại thành các mạng con nhỏ hơn (tối đa hiển thị 64 mạng con đầu tiên)</p>
                            </div>
                            <div style="display:flex; align-items:center; gap:0.5rem;">
                                <label style="font-size: var(--fs-xs); color: var(--text-secondary);">Chia tới Prefix:</label>
                                <select id="ipv4-split-select" class="tool-select" style="padding: 6px 28px 6px 10px; font-family: monospace;"></select>
                            </div>
                        </div>
                        <div class="ipv4-table-wrap">
                            <table class="ipv4-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Subnet CIDR</th>
                                        <th>Dải Host khả dụng (Usable Range)</th>
                                        <th>Broadcast</th>
                                        <th>Số Host</th>
                                    </tr>
                                </thead>
                                <tbody id="ipv4-split-tbody"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const ipInput = container.querySelector('#ipv4-input');
        const cidrSelect = container.querySelector('#ipv4-cidr');
        const calcBtn = container.querySelector('#ipv4-btn-calc');
        const copyJsonBtn = container.querySelector('#ipv4-btn-copy-json');
        const errorBox = container.querySelector('#ipv4-error');
        const resultsGrid = container.querySelector('#ipv4-results-grid');
        const bitsBox = container.querySelector('#ipv4-bits-box');
        const splitSelect = container.querySelector('#ipv4-split-select');
        const splitTbody = container.querySelector('#ipv4-split-tbody');

        let lastResult = null;

        function ipToInt(ip) {
            const parts = ip.trim().split('.');
            if (parts.length !== 4) return null;
            let num = 0;
            for (let i = 0; i < 4; i++) {
                if (!/^\d+$/.test(parts[i])) return null;
                const octet = parseInt(parts[i], 10);
                if (octet < 0 || octet > 255) return null;
                num = ((num << 8) | octet) >>> 0;
            }
            return num >>> 0;
        }

        function intToBinDotted(intVal) {
            const u = intVal >>> 0;
            return [
                ((u >>> 24) & 255).toString(2).padStart(8, '0'),
                ((u >>> 16) & 255).toString(2).padStart(8, '0'),
                ((u >>> 8) & 255).toString(2).padStart(8, '0'),
                (u & 255).toString(2).padStart(8, '0')
            ].join('.');
        }

        function detectIpScope(ipInt) {
            const first = (ipInt >>> 24) & 255;
            const second = (ipInt >>> 16) & 255;

            let ipClass = 'Class A';
            if (first >= 128 && first <= 191) ipClass = 'Class B';
            else if (first >= 192 && first <= 223) ipClass = 'Class C';
            else if (first >= 224 && first <= 239) ipClass = 'Class D (Multicast)';
            else if (first >= 240) ipClass = 'Class E (Experimental)';

            let scope = 'Public IP (Internet)';
            if (first === 10) scope = 'Private Network (RFC 1918)';
            else if (first === 172 && second >= 16 && second <= 31) scope = 'Private Network (RFC 1918)';
            else if (first === 192 && second === 168) scope = 'Private Network (RFC 1918)';
            else if (first === 127) scope = 'Loopback (Host Local)';
            else if (first === 169 && second === 254) scope = 'APIPA / Link-Local (RFC 3927)';
            else if (first === 100 && second >= 64 && second <= 127) scope = 'Carrier-Grade NAT (RFC 6598)';
            else if (first >= 224 && first <= 239) scope = 'Multicast Address';

            return { ipClass, scope };
        }

        function calculate() {
            const raw = ipInput.value.trim();
            let ipPart = raw;
            let cidr = parseInt(cidrSelect.value, 10);

            if (raw.includes('/')) {
                const sp = raw.split('/');
                ipPart = sp[0].trim();
                const parsedCidr = parseInt(sp[1], 10);
                if (!isNaN(parsedCidr) && parsedCidr >= 1 && parsedCidr <= 32) {
                    cidr = parsedCidr;
                    cidrSelect.value = String(cidr);
                } else {
                    showError('CIDR prefix không hợp lệ (phải từ /1 đến /32).');
                    return;
                }
            }

            const ipInt = ipToInt(ipPart);
            if (ipInt === null) {
                showError('Địa chỉ IPv4 không hợp lệ. Vui lòng nhập đúng định dạng 4 octet (0-255), ví dụ: 192.168.1.10');
                return;
            }

            errorBox.style.display = 'none';

            const maskInt = cidrToMask(cidr);
            const wildcardInt = (~maskInt) >>> 0;
            const netInt = (ipInt & maskInt) >>> 0;
            const bcastInt = (netInt | wildcardInt) >>> 0;

            const totalHosts = Math.pow(2, 32 - cidr);
            let usableHosts = totalHosts - 2;
            let firstHostInt = (netInt + 1) >>> 0;
            let lastHostInt = (bcastInt - 1) >>> 0;

            if (cidr === 31) {
                usableHosts = 2;
                firstHostInt = netInt;
                lastHostInt = bcastInt;
            } else if (cidr === 32) {
                usableHosts = 1;
                firstHostInt = netInt;
                lastHostInt = netInt;
            }

            const { ipClass, scope } = detectIpScope(ipInt);

            lastResult = {
                inputIp: intToIp(ipInt),
                cidr: `/${cidr}`,
                networkAddress: intToIp(netInt),
                broadcastAddress: intToIp(bcastInt),
                subnetMask: intToIp(maskInt),
                wildcardMask: intToIp(wildcardInt),
                firstUsableHost: intToIp(firstHostInt),
                lastUsableHost: intToIp(lastHostInt),
                totalHosts,
                usableHosts: Math.max(0, usableHosts),
                ipClass,
                scope,
                integerValue: ipInt,
                hexValue: '0x' + ipInt.toString(16).toUpperCase().padStart(8, '0')
            };

            const cards = [
                { label: 'Địa chỉ Network (CIDR)', val: `${lastResult.networkAddress}/${cidr}`, sub: `IP gốc: ${lastResult.inputIp}` },
                { label: 'Subnet Mask', val: lastResult.subnetMask, sub: `Wildcard: ${lastResult.wildcardMask}` },
                { label: 'Dải Host khả dụng (First - Last)', val: `${lastResult.firstUsableHost} → ${lastResult.lastUsableHost}`, sub: `${lastResult.usableHosts.toLocaleString('en-US')} Usable Hosts` },
                { label: 'Broadcast Address', val: lastResult.broadcastAddress, sub: `Tổng số địa chỉ: ${lastResult.totalHosts.toLocaleString('en-US')}` },
                { label: 'Phân loại & Phạm vi', val: lastResult.scope, sub: `${lastResult.ipClass}` },
                { label: 'Số nguyên 32-bit / Hex', val: `${lastResult.integerValue}`, sub: `Hex: ${lastResult.hexValue} | PTR: ${intToIp(ipInt).split('.').reverse().join('.')}.in-addr.arpa` }
            ];

            resultsGrid.innerHTML = cards.map(c => `
                <div class="ipv4-card">
                    <button type="button" class="ipv4-card-copy" data-copy="${c.val}" title="Copy">📋</button>
                    <span class="ipv4-card-label">${c.label}</span>
                    <span class="ipv4-card-val">${c.val}</span>
                    <span class="ipv4-card-sub">${c.sub}</span>
                </div>
            `).join('');

            const rawBits = ipInt.toString(2).padStart(32, '0');
            let coloredBits = '';
            for (let i = 0; i < 32; i++) {
                if (i > 0 && i % 8 === 0) coloredBits += '<span style="color:var(--text-muted);">.</span>';
                const bit = rawBits[i];
                if (i < cidr) {
                    coloredBits += `<span class="ipv4-bit-net">${bit}</span>`;
                } else {
                    coloredBits += `<span class="ipv4-bit-host">${bit}</span>`;
                }
            }

            bitsBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem; font-family:var(--font-primary); font-size:var(--fs-xs);">
                    <span style="color:var(--text-secondary); font-weight:600;">BIỂU DIỄN NHỊ PHÂN 32-BIT (NETWORK vs HOST BITS)</span>
                    <span>
                        <span class="ipv4-bit-net">■ Network (${cidr} bits)</span> &nbsp;|&nbsp;
                        <span class="ipv4-bit-host">■ Host (${32 - cidr} bits)</span>
                    </span>
                </div>
                <div style="line-height:1.8;">
                    <div><span style="color:var(--text-tertiary); display:inline-block; width:125px;">IP Address:</span> ${coloredBits}</div>
                    <div><span style="color:var(--text-tertiary); display:inline-block; width:125px;">Subnet Mask:</span> <span style="color:var(--text-secondary);">${intToBinDotted(maskInt)}</span></div>
                    <div><span style="color:var(--text-tertiary); display:inline-block; width:125px;">Network Addr:</span> <span style="color:var(--text-secondary);">${intToBinDotted(netInt)}</span></div>
                </div>
            `;

            updateSplitOptions(cidr, netInt);
        }

        function updateSplitOptions(currentCidr, netInt) {
            let opts = '';
            if (currentCidr >= 32) {
                splitSelect.innerHTML = `<option value="32">/32 (Không thể chia nhỏ thêm)</option>`;
                renderSplitTable(32, 32, netInt);
                return;
            }
            for (let target = currentCidr + 1; target <= Math.min(32, currentCidr + 8); target++) {
                const numSubnets = Math.pow(2, target - currentCidr);
                opts += `<option value="${target}">/${target} (${numSubnets} mạng con)</option>`;
            }
            splitSelect.innerHTML = opts;
            const targetCidr = Math.min(32, currentCidr + 2 <= 32 ? currentCidr + 2 : currentCidr + 1);
            splitSelect.value = String(targetCidr);
            renderSplitTable(currentCidr, targetCidr, netInt);
        }

        function renderSplitTable(baseCidr, targetCidr, baseNetInt) {
            const count = Math.pow(2, targetCidr - baseCidr);
            const displayCount = Math.min(count, 64);
            const blockSize = Math.pow(2, 32 - targetCidr);
            let rows = '';

            for (let i = 0; i < displayCount; i++) {
                const subNet = (baseNetInt + i * blockSize) >>> 0;
                const subBcast = (subNet + blockSize - 1) >>> 0;
                const firstH = targetCidr >= 31 ? subNet : (subNet + 1) >>> 0;
                const lastH = targetCidr >= 31 ? subBcast : (subBcast - 1) >>> 0;
                const usable = targetCidr === 32 ? 1 : (targetCidr === 31 ? 2 : blockSize - 2);

                rows += `
                    <tr>
                        <td style="color:var(--text-tertiary);">#${i + 1}</td>
                        <td><span class="ipv4-badge">${intToIp(subNet)}/${targetCidr}</span></td>
                        <td>${intToIp(firstH)} – ${intToIp(lastH)}</td>
                        <td style="color:var(--text-secondary);">${intToIp(subBcast)}</td>
                        <td>${usable.toLocaleString('en-US')}</td>
                    </tr>
                `;
            }

            splitTbody.innerHTML = rows;
        }

        function showError(msg) {
            errorBox.textContent = '❌ ' + msg;
            errorBox.style.display = 'block';
        }

        calcBtn.addEventListener('click', calculate);
        ipInput.addEventListener('input', () => {
            const v = ipInput.value.trim();
            if (v.includes('/')) {
                const p = parseInt(v.split('/')[1], 10);
                if (!isNaN(p) && p >= 1 && p <= 32) cidrSelect.value = String(p);
            }
            calculate();
        });

        cidrSelect.addEventListener('change', () => {
            const raw = ipInput.value.trim().split('/')[0];
            ipInput.value = `${raw}/${cidrSelect.value}`;
            calculate();
        });

        splitSelect.addEventListener('change', () => {
            if (!lastResult) return;
            const baseCidr = parseInt(cidrSelect.value, 10);
            const targetCidr = parseInt(splitSelect.value, 10);
            const netInt = ipToInt(lastResult.networkAddress);
            if (netInt !== null) renderSplitTable(baseCidr, targetCidr, netInt);
        });

        resultsGrid.addEventListener('click', (e) => {
            const btn = e.target.closest('.ipv4-card-copy');
            if (btn) {
                window.copyToClipboard?.(btn.dataset.copy, btn);
            }
        });

        container.querySelectorAll('.ipv4-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                ipInput.value = btn.dataset.val;
                calculate();
            });
        });

        copyJsonBtn.addEventListener('click', () => {
            if (!lastResult) return;
            window.copyToClipboard?.(JSON.stringify(lastResult, null, 2), copyJsonBtn);
        });

        calculate();
    }
});
