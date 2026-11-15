/* ============================================
   DevTools Hub - CSS Clip-Path & Organic Blob Builder
   ============================================ */

window.DevTools = window.DevTools || [];
window.DevTools.push({
    name: 'CSS Clip-Path & Blob',
    icon: '🎨',
    category: 'Web',
    version: '0.7.1',
    description: 'Thiết kế trực quan CSS clip-path (Polygon, Circle, Inset) và Organic 8-Point Border-Radius Blob với preview kéo thả',

    render(container) {
        if (!document.getElementById('clippath-tool-style')) {
            const style = document.createElement('style');
            style.id = 'clippath-tool-style';
            style.textContent = `
                .cp-layout { display: grid; grid-template-columns: 360px 1fr; gap: 1.5rem; align-items: start; }
                @media (max-width: 900px) { .cp-layout { grid-template-columns: 1fr; } }
                .cp-stage-wrap { background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.25rem; display: flex; flex-direction: column; align-items: center; }
                .cp-stage { width: 280px; height: 280px; position: relative; border: 1px dashed var(--border-color); background-image: radial-gradient(var(--border-color) 1px, transparent 1px); background-size: 20px 20px; border-radius: 6px; user-select: none; touch-action: none; }
                .cp-shape { position: absolute; inset: 0; background: linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%); transition: border-radius 0.15s ease; }
                .cp-handle { position: absolute; width: 16px; height: 16px; border-radius: 50%; background: #ffffff; border: 2px solid #111827; box-shadow: 0 2px 5px rgba(0,0,0,0.45); transform: translate(-50%, -50%); cursor: grab; z-index: 5; }
                .cp-handle:active { cursor: grabbing; transform: translate(-50%, -50%) scale(1.2); }
                .cp-presets { display: flex; flex-wrap: wrap; gap: 0.45rem; }
                .cp-sliders-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
                @media (max-width: 600px) { .cp-sliders-grid { grid-template-columns: 1fr; } }
            `;
            document.head.appendChild(style);
        }

        const polygonPresets = {
            triangle: { name: '▲ Triangle', pts: [[50, 5], [5, 95], [95, 95]] },
            rhombus: { name: '◆ Rhombus', pts: [[50, 5], [95, 50], [50, 95], [5, 50]] },
            hexagon: { name: '⬢ Hexagon', pts: [[25, 5], [75, 5], [98, 50], [75, 95], [25, 95], [2, 50]] },
            octagon: { name: '⯃ Octagon', pts: [[30, 5], [70, 5], [95, 30], [95, 70], [70, 95], [30, 95], [5, 70], [5, 30]] },
            chevron: { name: '❯ Chevron', pts: [[75, 5], [100, 50], [75, 95], [5, 95], [30, 50], [5, 5]] },
            message: { name: '💬 Speech Bubble', pts: [[5, 5], [95, 5], [95, 75], [60, 75], [40, 98], [40, 75], [5, 75]] },
            star: { name: '★ Star', pts: [[50, 2], [63, 36], [98, 36], [70, 58], [81, 93], [50, 72], [19, 93], [30, 58], [2, 36], [37, 36]] }
        };

        let mode = 'clip'; // 'clip' | 'blob'
        let points = polygonPresets.hexagon.pts.map(p => [...p]);
        let blobRadii = [60, 40, 30, 70, 60, 30, 70, 40];

        container.innerHTML = `
            <div class="tool-panel">
                <div class="tool-header">
                    <h2>🎨 CSS Clip-Path & Organic Blob Generator</h2>
                    <p class="tool-description">Kéo thả các đỉnh đa giác để tạo hình học CSS <code>clip-path: polygon(...)</code> hoặc tạo hình khối mềm mại với 8-point <code>border-radius</code>.</p>
                </div>

                <div class="tool-body">
                    <div class="tool-actions">
                        <button type="button" class="tool-btn tool-btn-primary" id="cp-mode-clip">📐 Chế độ Clip-Path Polygon (Kéo thả đỉnh)</button>
                        <button type="button" class="tool-btn" id="cp-mode-blob">🫧 Chế độ Organic Blob (8-value Border Radius)</button>
                    </div>

                    <div class="cp-layout">
                        <!-- Interactive Canvas Stage -->
                        <div class="cp-stage-wrap">
                            <div class="cp-stage" id="cp-stage">
                                <div class="cp-shape" id="cp-shape"></div>
                                <div id="cp-handles"></div>
                            </div>
                            <span id="cp-stage-hint" style="font-size: var(--fs-xs); color: var(--text-tertiary); margin-top: 0.75rem;">💡 Kéo thả các chấm tròn để thay đổi tọa độ đỉnh</span>
                        </div>

                        <!-- Controls & Output -->
                        <div style="display:flex; flex-direction:column; gap: 1rem;">
                            <div id="cp-clip-controls" style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem;">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem; flex-wrap:wrap; gap:0.5rem;">
                                    <span style="font-size:var(--fs-sm); font-weight:600;">Hình mẫu (Polygon Presets)</span>
                                    <div style="display:flex; gap:0.4rem;">
                                        <button type="button" class="tool-btn tool-btn-sm" id="cp-add-pt">+ Thêm đỉnh</button>
                                        <button type="button" class="tool-btn tool-btn-sm" id="cp-del-pt">- Bớt đỉnh</button>
                                    </div>
                                </div>
                                <div class="cp-presets">
                                    ${Object.entries(polygonPresets).map(([k, v]) => `<button type="button" class="tool-btn tool-btn-sm cp-preset-btn" data-key="${k}">${v.name}</button>`).join('')}
                                </div>
                            </div>

                            <div id="cp-blob-controls" style="display:none; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem;">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
                                    <span style="font-size:var(--fs-sm); font-weight:600;">Điều chỉnh độ cong 8 góc (Organic Blob)</span>
                                    <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="cp-random-blob">🎲 Ngẫu nhiên Blob</button>
                                </div>
                                <div class="cp-sliders-grid" id="cp-blob-sliders"></div>
                            </div>

                            <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem;">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
                                    <label class="tool-label">Mã CSS xuất ra</label>
                                    <button type="button" class="tool-btn tool-btn-primary tool-btn-sm" id="cp-copy-css">📋 Copy CSS</button>
                                </div>
                                <textarea id="cp-css-output" class="tool-textarea" rows="5" readonly style="font-family: monospace; font-size: 13px;"></textarea>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const stage = container.querySelector('#cp-stage');
        const shapeEl = container.querySelector('#cp-shape');
        const handlesEl = container.querySelector('#cp-handles');
        const stageHint = container.querySelector('#cp-stage-hint');
        const clipControls = container.querySelector('#cp-clip-controls');
        const blobControls = container.querySelector('#cp-blob-controls');
        const blobSliders = container.querySelector('#cp-blob-sliders');
        const cssOutput = container.querySelector('#cp-css-output');
        const modeClipBtn = container.querySelector('#cp-mode-clip');
        const modeBlobBtn = container.querySelector('#cp-mode-blob');

        let draggingIdx = -1;

        function renderHandles() {
            if (mode !== 'clip') {
                handlesEl.innerHTML = '';
                return;
            }
            handlesEl.innerHTML = points.map((pt, idx) => `
                <div class="cp-handle" data-idx="${idx}" style="left:${pt[0]}%; top:${pt[1]}%;" title="Đỉnh #${idx + 1}: ${pt[0]}% ${pt[1]}%"></div>
            `).join('');
        }

        function updatePreview() {
            if (mode === 'clip') {
                const poly = `polygon(${points.map(p => `${p[0]}% ${p[1]}%`).join(', ')})`;
                shapeEl.style.borderRadius = '0';
                shapeEl.style.clipPath = poly;
                shapeEl.style.webkitClipPath = poly;
                cssOutput.value = `.custom-shape {\n  -webkit-clip-path: ${poly};\n  clip-path: ${poly};\n}`;
            } else {
                const [tl1, tr1, br1, bl1, tl2, tr2, br2, bl2] = blobRadii;
                const br = `${tl1}% ${100 - tl1}% ${br1}% ${100 - br1}% / ${tl2}% ${tr2}% ${100 - tr2}% ${100 - tl2}%`;
                shapeEl.style.clipPath = 'none';
                shapeEl.style.webkitClipPath = 'none';
                shapeEl.style.borderRadius = br;
                cssOutput.value = `.organic-blob {\n  border-radius: ${br};\n}`;
            }
        }

        function initBlobSliders() {
            const labels = ['Góc Trên-Trái X', 'Góc Dưới-Phải X', 'Độ uốn Trái Y', 'Độ uốn Phải Y'];
            const indices = [0, 2, 4, 5];
            blobSliders.innerHTML = indices.map((rIdx, i) => `
                <div class="tool-group">
                    <label class="tool-label" style="justify-content:space-between;">
                        <span>${labels[i]}</span>
                        <span class="blob-val-txt" data-ridx="${rIdx}">${blobRadii[rIdx]}%</span>
                    </label>
                    <input type="range" class="cp-blob-range" data-ridx="${rIdx}" min="10" max="90" value="${blobRadii[rIdx]}" style="accent-color:var(--accent-primary);">
                </div>
            `).join('');

            blobSliders.querySelectorAll('.cp-blob-range').forEach(rng => {
                rng.addEventListener('input', () => {
                    const rIdx = parseInt(rng.dataset.ridx, 10);
                    blobRadii[rIdx] = parseInt(rng.value, 10);
                    const txt = blobSliders.querySelector(`.blob-val-txt[data-ridx="${rIdx}"]`);
                    if (txt) txt.textContent = `${blobRadii[rIdx]}%`;
                    updatePreview();
                });
            });
        }

        handlesEl.addEventListener('pointerdown', (e) => {
            const h = e.target.closest('.cp-handle');
            if (!h) return;
            draggingIdx = parseInt(h.dataset.idx, 10);
            stage.setPointerCapture(e.pointerId);
        });

        stage.addEventListener('pointermove', (e) => {
            if (draggingIdx < 0 || mode !== 'clip') return;
            const rect = stage.getBoundingClientRect();
            const x = Math.round(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)));
            const y = Math.round(Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)));
            points[draggingIdx] = [x, y];
            const h = handlesEl.querySelector(`.cp-handle[data-idx="${draggingIdx}"]`);
            if (h) {
                h.style.left = `${x}%`;
                h.style.top = `${y}%`;
            }
            updatePreview();
        });

        stage.addEventListener('pointerup', () => {
            draggingIdx = -1;
        });

        modeClipBtn.addEventListener('click', () => {
            mode = 'clip';
            modeClipBtn.classList.add('tool-btn-primary');
            modeBlobBtn.classList.remove('tool-btn-primary');
            clipControls.style.display = '';
            blobControls.style.display = 'none';
            stageHint.textContent = '💡 Kéo thả các chấm tròn để thay đổi tọa độ đỉnh';
            renderHandles();
            updatePreview();
        });

        modeBlobBtn.addEventListener('click', () => {
            mode = 'blob';
            modeBlobBtn.classList.add('tool-btn-primary');
            modeClipBtn.classList.remove('tool-btn-primary');
            clipControls.style.display = 'none';
            blobControls.style.display = '';
            stageHint.textContent = '🫧 Kéo thanh trượt hoặc bấm Ngẫu nhiên để tạo hình Blob';
            renderHandles();
            updatePreview();
        });

        container.querySelectorAll('.cp-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                points = polygonPresets[btn.dataset.key].pts.map(p => [...p]);
                renderHandles();
                updatePreview();
            });
        });

        container.querySelector('#cp-add-pt').addEventListener('click', () => {
            if (points.length >= 16) return;
            points.push([50, 50]);
            renderHandles();
            updatePreview();
        });

        container.querySelector('#cp-del-pt').addEventListener('click', () => {
            if (points.length <= 3) return;
            points.pop();
            renderHandles();
            updatePreview();
        });

        container.querySelector('#cp-random-blob').addEventListener('click', () => {
            const rand = new Uint8Array(8);
            crypto.getRandomValues(rand);
            blobRadii = Array.from(rand).map(b => 20 + (b % 65));
            initBlobSliders();
            updatePreview();
        });

        container.querySelector('#cp-copy-css').addEventListener('click', (e) => {
            window.copyToClipboard?.(cssOutput.value, e.currentTarget);
        });

        initBlobSliders();
        renderHandles();
        updatePreview();
    }
});
