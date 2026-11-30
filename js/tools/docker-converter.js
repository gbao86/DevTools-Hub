/* ============================================
   DevTools Hub - Docker Run ↔ Docker Compose Converter
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'Docker Run ↔ Compose',
    icon: '⚙️',
    category: 'Converter',
    version: '0.7.1',
    description: 'Chuyển đổi qua lại giữa lệnh CLI docker run và cấu hình docker-compose.yml kèm thư viện Stack mẫu',

    render(container) {
        if (!document.getElementById('docker-conv-style')) {
            const style = document.createElement('style');
            style.id = 'docker-conv-style';
            style.textContent = `
                .dk-presets { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
                .dk-split { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
                @media (max-width: 860px) { .dk-split { grid-template-columns: 1fr; } }
            `;
            document.head.appendChild(style);
        }

        const presets = {
            postgres: `docker run -d --name postgres-db --restart unless-stopped -p 5432:5432 -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=app_db -v pgdata:/var/lib/postgresql/data --network backend-net postgres:16-alpine`,
            redis: `docker run -d --name redis-cache --restart always -p 6379:6379 -v redis_data:/data redis:7-alpine redis-server --appendonly yes --requirepass myStrongRedisPass`,
            nginx: `docker run -d --name web-proxy --restart unless-stopped -p 80:80 -p 443:443 -v ./nginx.conf:/etc/nginx/nginx.conf:ro -v ./certs:/etc/nginx/certs:ro nginx:stable-alpine`,
            mysql: `docker run -d --name mysql-server --restart always -p 3306:3306 -e MYSQL_ROOT_PASSWORD=rootpass -e MYSQL_DATABASE=shop_db -v mysql_data:/var/lib/mysql mysql:8.0`
        };

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>⚙️ Docker Run ↔ Docker Compose Converter</h2>
                    <p class="tool-description">Chuyển đổi tức thì câu lệnh <code>docker run</code> phức tạp sang file <code>docker-compose.yml</code> chuẩn Compose v3/v2 (và ngược lại).</p>
                </div>

                <div class="tool-body">
                    <div>
                        <div style="font-size: var(--fs-xs); color: var(--text-tertiary); margin-bottom: 0.4rem;">Stack mẫu nhanh (Presets):</div>
                        <div class="dk-presets">
                            <button type="button" class="tool-btn tool-btn-sm dk-preset" data-key="postgres">🐘 PostgreSQL 16</button>
                            <button type="button" class="tool-btn tool-btn-sm dk-preset" data-key="redis">⚡ Redis 7 Cache</button>
                            <button type="button" class="tool-btn tool-btn-sm dk-preset" data-key="nginx">🌐 Nginx Reverse Proxy</button>
                            <button type="button" class="tool-btn tool-btn-sm dk-preset" data-key="mysql">🐬 MySQL 8.0</button>
                        </div>
                    </div>

                    <div class="tool-actions" style="justify-content: space-between; flex-wrap: wrap;">
                        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                            <button type="button" class="tool-btn tool-btn-primary" id="dk-btn-run2compose">🐳 docker run → docker-compose.yml</button>
                            <button type="button" class="tool-btn" id="dk-btn-compose2run">⌨️ docker-compose.yml → docker run</button>
                        </div>
                        <div style="display:flex; gap:0.5rem;">
                            <button type="button" class="tool-btn tool-btn-sm" id="dk-btn-copy-run">📋 Copy docker run</button>
                            <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="dk-btn-copy-compose">📋 Copy Compose YAML</button>
                        </div>
                    </div>

                    <div class="dk-split">
                        <div class="tool-group">
                            <label class="tool-label">Câu lệnh CLI <code>docker run</code></label>
                            <textarea id="dk-run-input" class="tool-textarea" rows="15" style="font-family: monospace; font-size: 13px;" placeholder="docker run -d --name my-app -p 8080:80 ...">${presets.postgres}</textarea>
                        </div>
                        <div class="tool-group">
                            <label class="tool-label">Nội dung <code>docker-compose.yml</code></label>
                            <textarea id="dk-compose-input" class="tool-textarea" rows="15" style="font-family: monospace; font-size: 13px;" placeholder="services:\n  app:\n    image: ..."></textarea>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const runEl = container.querySelector('#dk-run-input');
        const composeEl = container.querySelector('#dk-compose-input');

        function tokenizeCommand(cmd) {
            const clean = cmd.replace(/\\\r?\n/g, ' ').trim();
            const tokens = [];
            let cur = '';
            let quote = null;
            for (let i = 0; i < clean.length; i++) {
                const ch = clean[i];
                if (quote) {
                    if (ch === quote) quote = null;
                    else cur += ch;
                } else {
                    if (ch === '"' || ch === "'") quote = ch;
                    else if (/\s/.test(ch)) {
                        if (cur) { tokens.push(cur); cur = ''; }
                    } else cur += ch;
                }
            }
            if (cur) tokens.push(cur);
            return tokens;
        }

        function parseDockerRun(cmdStr) {
            const tokens = tokenizeCommand(cmdStr);
            let idx = 0;
            if (tokens[idx] === 'sudo') idx++;
            if (tokens[idx] === 'docker') idx++;
            if (tokens[idx] === 'container') idx++;
            if (tokens[idx] === 'run') idx++;

            const spec = {
                name: '',
                image: '',
                restart: '',
                network: '',
                workdir: '',
                user: '',
                hostname: '',
                privileged: false,
                ports: [],
                env: [],
                envFiles: [],
                volumes: [],
                labels: [],
                extraHosts: [],
                command: []
            };

            const unknownValueFlags = new Set([
                '-m', '--memory', '--memory-reservation', '--memory-swap', '--cpus', '--cpu-shares',
                '--cpuset-cpus', '--entrypoint', '--platform', '--pull', '--log-driver', '--log-opt',
                '--mount', '--cap-add', '--cap-drop', '--device', '--ulimit', '--shm-size', '--dns',
                '--dns-search', '--ip', '--ip6', '--mac-address', '--pid', '--ipc', '--uts',
                '--cgroup-parent', '--security-opt', '--tmpfs', '--health-cmd', '--health-interval',
                '--health-timeout', '--health-retries', '--health-start-period', '--stop-signal',
                '--stop-timeout', '--runtime', '--gpus', '--expose', '--link', '--volumes-from',
                '--cidfile', '--group-add', '--domainname', '--isolation', '--storage-opt'
            ]);

            while (idx < tokens.length) {
                const t = tokens[idx];
                if (!spec.image && t.startsWith('-')) {
                    const eqPos = t.indexOf('=');
                    const flag = eqPos !== -1 ? t.slice(0, eqPos) : t;
                    const inlineVal = eqPos !== -1 ? t.slice(eqPos + 1) : null;
                    const takeVal = () => {
                        if (inlineVal !== null) { idx++; return inlineVal; }
                        if (tokens[idx + 1] !== undefined) { const v = tokens[++idx]; idx++; return v; }
                        idx++;
                        return null;
                    };

                    if (flag === '-d' || flag === '--detach' || flag === '-it' || flag === '-ti' || flag === '-i' || flag === '-t' || flag === '--rm' || flag === '--init' || flag === '--read-only') {
                        idx++;
                    } else if (flag === '--privileged') {
                        spec.privileged = inlineVal !== 'false';
                        idx++;
                    } else if (flag === '--name') {
                        const v = takeVal(); if (v !== null) spec.name = v;
                    } else if (flag === '-p' || flag === '--publish') {
                        const v = takeVal(); if (v !== null) spec.ports.push(v);
                    } else if (flag === '-e' || flag === '--env') {
                        const v = takeVal(); if (v !== null) spec.env.push(v);
                    } else if (flag === '--env-file') {
                        const v = takeVal(); if (v !== null) spec.envFiles.push(v);
                    } else if (flag === '-v' || flag === '--volume') {
                        const v = takeVal(); if (v !== null) spec.volumes.push(v);
                    } else if (flag === '--restart') {
                        const v = takeVal(); if (v !== null) spec.restart = v;
                    } else if (flag === '--network' || flag === '--net') {
                        const v = takeVal(); if (v !== null) spec.network = v;
                    } else if (flag === '-w' || flag === '--workdir') {
                        const v = takeVal(); if (v !== null) spec.workdir = v;
                    } else if (flag === '-u' || flag === '--user') {
                        const v = takeVal(); if (v !== null) spec.user = v;
                    } else if (flag === '-h' || flag === '--hostname') {
                        const v = takeVal(); if (v !== null) spec.hostname = v;
                    } else if (flag === '-l' || flag === '--label') {
                        const v = takeVal(); if (v !== null) spec.labels.push(v);
                    } else if (flag === '--add-host') {
                        const v = takeVal(); if (v !== null) spec.extraHosts.push(v);
                    } else if (unknownValueFlags.has(flag)) {
                        takeVal();
                    } else {
                        idx++;
                    }
                } else if (!spec.image) {
                    spec.image = t;
                    idx++;
                } else {
                    spec.command.push(t);
                    idx++;
                }
            }

            if (!spec.image) spec.image = 'nginx:alpine';
            const serviceName = (spec.name || spec.image.split('/').pop().split(':')[0] || 'app').replace(/[^a-zA-Z0-9_-]/g, '-');

            let yml = `services:\n  ${serviceName}:\n    image: ${spec.image}\n`;
            if (spec.name) yml += `    container_name: ${spec.name}\n`;
            if (spec.restart) yml += `    restart: ${spec.restart}\n`;
            if (spec.privileged) yml += `    privileged: true\n`;
            if (spec.hostname) yml += `    hostname: ${spec.hostname}\n`;
            if (spec.user) yml += `    user: "${spec.user}"\n`;
            if (spec.workdir) yml += `    working_dir: ${spec.workdir}\n`;

            if (spec.ports.length > 0) {
                yml += `    ports:\n`;
                spec.ports.forEach(p => { yml += `      - "${p}"\n`; });
            }
            if (spec.envFiles.length > 0) {
                yml += `    env_file:\n`;
                spec.envFiles.forEach(ef => { yml += `      - ${ef}\n`; });
            }
            if (spec.env.length > 0) {
                yml += `    environment:\n`;
                spec.env.forEach(e => { yml += `      - ${e}\n`; });
            }
            if (spec.volumes.length > 0) {
                yml += `    volumes:\n`;
                spec.volumes.forEach(v => { yml += `      - ${v}\n`; });
            }
            if (spec.labels.length > 0) {
                yml += `    labels:\n`;
                spec.labels.forEach(l => { yml += `      - "${l}"\n`; });
            }
            if (spec.extraHosts.length > 0) {
                yml += `    extra_hosts:\n`;
                spec.extraHosts.forEach(eh => { yml += `      - "${eh}"\n`; });
            }
            if (spec.network) {
                yml += `    networks:\n      - ${spec.network}\n`;
            }
            if (spec.command.length > 0) {
                yml += `    command: ${spec.command.join(' ')}\n`;
            }

            // Declare named volumes & external networks at bottom if present
            const namedVols = spec.volumes
                .map(v => v.split(':')[0])
                .filter(src => src && !src.startsWith('.') && !src.startsWith('/') && !src.startsWith('~'));

            if (namedVols.length > 0) {
                yml += `\nvolumes:\n`;
                namedVols.forEach(nv => { yml += `  ${nv}:\n`; });
            }
            if (spec.network) {
                yml += `\nnetworks:\n  ${spec.network}:\n    driver: bridge\n`;
            }

            return yml;
        }

        function composeToRun(ymlText) {
            try {
                let doc = null;
                if (window.jsyaml) {
                    doc = window.jsyaml.load(ymlText);
                }
                if (!doc || !doc.services) {
                    window.showToast?.('Không tìm thấy mục services trong YAML!', 'warning');
                    return;
                }
                const cmds = [];
                Object.entries(doc.services).forEach(([svcName, svc]) => {
                    const parts = ['docker run -d'];
                    parts.push(`--name ${svc.container_name || svcName}`);
                    if (svc.restart) parts.push(`--restart ${svc.restart}`);
                    if (svc.privileged) parts.push(`--privileged`);
                    if (svc.hostname) parts.push(`-h ${svc.hostname}`);
                    if (svc.user) parts.push(`-u ${svc.user}`);
                    if (svc.working_dir) parts.push(`-w ${svc.working_dir}`);

                    if (Array.isArray(svc.ports)) {
                        svc.ports.forEach(p => parts.push(`-p ${p}`));
                    }
                    if (Array.isArray(svc.environment)) {
                        svc.environment.forEach(e => parts.push(`-e "${e}"`));
                    } else if (svc.environment && typeof svc.environment === 'object') {
                        Object.entries(svc.environment).forEach(([k, v]) => parts.push(`-e "${k}=${v}"`));
                    }
                    if (Array.isArray(svc.volumes)) {
                        svc.volumes.forEach(v => parts.push(`-v ${v}`));
                    }
                    if (Array.isArray(svc.networks) && svc.networks[0]) {
                        parts.push(`--network ${svc.networks[0]}`);
                    }
                    parts.push(svc.image || `${svcName}:latest`);
                    if (svc.command) {
                        parts.push(Array.isArray(svc.command) ? svc.command.join(' ') : String(svc.command));
                    }
                    cmds.push(parts.join(' \\\n  '));
                });
                runEl.value = cmds.join('\n\n');
            } catch (err) {
                window.showToast?.('Lỗi phân tích YAML: ' + err.message, 'error');
            }
        }

        function updateCompose() {
            composeEl.value = parseDockerRun(runEl.value);
        }

        container.querySelector('#dk-btn-run2compose').addEventListener('click', updateCompose);
        container.querySelector('#dk-btn-compose2run').addEventListener('click', () => composeToRun(composeEl.value));
        runEl.addEventListener('input', updateCompose);

        container.querySelectorAll('.dk-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                runEl.value = presets[btn.dataset.key];
                updateCompose();
            });
        });

        container.querySelector('#dk-btn-copy-run').addEventListener('click', (e) => {
            window.copyToClipboard?.(runEl.value, e.currentTarget);
        });

        container.querySelector('#dk-btn-copy-compose').addEventListener('click', (e) => {
            window.copyToClipboard?.(composeEl.value, e.currentTarget);
        });

        updateCompose();
    }
});
