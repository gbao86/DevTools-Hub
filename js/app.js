/* ============================================
   DevTools Hub - Main Application Controller
   V2: Command Palette Navigation
   ============================================ */

(function () {
    'use strict';

    // Category definitions for organizing tools
    const CATEGORIES = {
        'Encode / Decode': { icon: '🔄', order: 1 },
        'Formatter': { icon: '✨', order: 2 },
        'Generator': { icon: '⚙️', order: 3 },
        'Converter': { icon: '🔀', order: 4 },
        'Text': { icon: '📝', order: 5 },
        'Web': { icon: '🌐', order: 6 },
        'Tester': { icon: '🧪', order: 7 },
        'Reference': { icon: '📖', order: 8 },
    };

    // Current release version: tools matching this version automatically receive the "MỚI" badge
    const CURRENT_VERSION = '0.7.2';

    // Legacy hash aliases for consolidated All-in-One tools (backward compatibility)
    const LEGACY_HASH_ALIASES = {
        'base64-encodedecode': 'base64-studio-text-image',
        'image-to-base64': 'base64-studio-text-image',
        'hash-generator': 'hash-hmac-aes-crypto',
        'hmac-aes-crypto': 'hash-hmac-aes-crypto',
        'json-formatter': 'json-formatter-path-finder',
        'json-path-finder': 'json-formatter-path-finder',
        'table-generator': 'table-csvjsonsql-studio',
        'csv-json-sql-converter': 'table-csvjsonsql-studio',
        'uuid-generator': 'uuid-ulid-nanoid',
        'ulid-uuid-v7-nanoid': 'uuid-ulid-nanoid',
        'json-schema-generator': 'json-to-ts-schema',
        'json-to-typescript': 'json-to-ts-schema',
        'string-case-converter': 'string-case-slugify',
        'slugify-text-sanitizer': 'string-case-slugify',
    };

    function isNewTool(tool) {
        if (!tool) return false;
        return tool.version === CURRENT_VERSION;
    }

    const ICONS = {
        '📋': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>',
        '🔐': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
        '🔗': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>',
        '🔑': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z"></path><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"></circle></svg>',
        '🧪': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3H15"></path><path d="M10 9l-4.79 9.58c-.5.99-.07 2.42 1.09 2.42h11.4c1.16 0 1.59-1.43 1.09-2.42L14 9V3"></path><path d="M6 14h12"></path></svg>',
        '🎨': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c1.38 0 2.5-1.12 2.5-2.5 0-.53-.21-1.04-.56-1.41-.32-.35-.77-.59-1.24-.59h-2.1c-1.1 0-2-.9-2-2 0-.28.05-.54.14-.78.22-.55.8-1.22 1.76-1.22h6c2.76 0 5-2.24 5-5 0-3.31-4.48-6-10-6z"></path><circle cx="6.5" cy="11.5" r="1.5"></circle><circle cx="10.5" cy="7.5" r="1.5"></circle><circle cx="14.5" cy="8.5" r="1.5"></circle></svg>',
        '📝': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="17" x2="20" y2="17"></line></svg>',
        '⏰': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
        '🎫': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2" ry="2"></rect><path d="M2 12h20"></path></svg>',
        '🔍': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
        '📖': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
        '🆔': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"></path><path d="M9 20h6"></path><path d="M12 4v16"></path></svg>',
        '🔢': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="16" y1="14" x2="16" y2="18"></line></svg>',
        '📐': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3l-2.6-2.6a2 2 0 0 0-2.8 0l-5.6 5.6a2 2 0 0 0 0 2.8l2.6 2.6a2 2 0 0 0 2.8 0l5.6-5.6a2 2 0 0 0 0-2.8z"></path><path d="M14.5 18.5l-2.8-2.8"></path><path d="M10.7 2.7l2.6 2.6a2 2 0 0 1 0 2.8l-5.6 5.6a2 2 0 0 1-2.8 0l-2.6-2.6a2 2 0 0 1 0-2.8l5.6-5.6a2 2 0 0 1 2.8 0z"></path></svg>',
        '🔄': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>',
        '✨': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
        '⚙️': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
        '🔀': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"></path><path d="M4 20L21 3"></path><path d="M21 16v5h-5"></path><path d="M15 15l6 6"></path><path d="M4 4l5 5"></path></svg>',
        '🌐': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
        '📁': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>',
        '🏠': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
        '✅': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        '❌': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
        'ℹ️': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
        '⚠️': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
        '🔒': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
        '🔓': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
        '📱': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="9" y="9" width="6" height="6"></rect></svg>',
        '🔲': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg>',
        '🎬': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>',
        '🖼️': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
        '⭐': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
        '🕵️': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20"></path><path d="M20 12v8H4v-8"></path><circle cx="8" cy="16" r="2"></circle><circle cx="16" cy="16" r="2"></circle><path d="M12 2a4 4 0 0 1 4 4v2H8V6a4 4 0 0 1 4-4z"></path></svg>',
        '🐙': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 9a9 9 0 0 1 9 9"></path><line x1="6" y1="9" x2="6" y2="21"></line></svg>',
        '🤖': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg>',
        'default': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
    };

    function getIcon(emoji) {
        return ICONS[emoji] || ICONS['default'];
    }

    // All registered tools
    const tools = window.DevTools || [];

    // DOM elements
    const toolsGrid = document.getElementById('tools-grid');
    const welcomeScreen = document.getElementById('welcome-screen');
    const toolContainer = document.getElementById('tool-container');
    const toolContent = document.getElementById('tool-content');
    const topbarBreadcrumb = document.getElementById('topbar-breadcrumb');
    const themeToggleBtn = document.getElementById('theme-toggle');

    // Hero search & filter elements
    const heroSearchInput = document.getElementById('hero-search-input');
    const heroSearchClear = document.getElementById('hero-search-clear');
    const categoryPills = document.getElementById('category-pills');
    const toolsCountBadge = document.getElementById('tools-count-badge');

    // Command palette elements
    const cmdOverlay = document.getElementById('cmd-overlay');
    const cmdPalette = document.getElementById('cmd-palette');
    const cmdSearchInput = document.getElementById('cmd-search-input');
    const cmdList = document.getElementById('cmd-list');
    const toolsMenuBtn = document.getElementById('tools-menu-btn');
    const topbarHome = document.getElementById('topbar-home');

    let activeTool = null;
    let focusedIndex = -1;
    let visibleItems = [];
    let currentCategory = 'all';
    let currentSearch = '';

    // --- Initialization ---
    function init() {
        renderCommandPalette();
        renderToolsGrid();
        bindEvents();
        handleRoute();
    }

    function escapeHtml(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // --- Render Command Palette Items ---
    function renderCommandPalette() {
        // Group tools by category
        const grouped = {};
        tools.forEach(tool => {
            const cat = tool.category || 'Other';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push(tool);
        });

        // Sort categories by order
        const sortedCategories = Object.keys(grouped).sort((a, b) => {
            const orderA = (CATEGORIES[a] && CATEGORIES[a].order) || 99;
            const orderB = (CATEGORIES[b] && CATEGORIES[b].order) || 99;
            return orderA - orderB;
        });

        let html = '';
        sortedCategories.forEach(cat => {
            const catInfo = CATEGORIES[cat] || { icon: '📁' };
            html += `
                <div class="cmd-category" data-category="${cat}">
                    <div class="cmd-category-title">${getIcon(catInfo.icon)} ${cat}</div>
                </div>
            `;
            grouped[cat].forEach(tool => {
                const slug = toSlug(tool.name);
                const isNew = isNewTool(tool);
                html += `
                    <div class="cmd-item" data-tool="${slug}" data-category="${cat}" data-name="${tool.name.toLowerCase()}">
                        <span class="cmd-item-icon">${getIcon(tool.icon)}</span>
                        <span class="cmd-item-name">${tool.name}</span>
                        ${isNew ? '<span class="cmd-item-new">MỚI</span>' : ''}
                        <span class="cmd-item-badge">${cat}</span>
                    </div>
                `;
            });
        });

        cmdList.innerHTML = html;
    }

    // --- Category Filter Pills ---
    function renderCategoryPills() {
        if (!categoryPills) return;
        const counts = { all: tools.length };
        tools.forEach(t => {
            const c = t.category || 'Other';
            counts[c] = (counts[c] || 0) + 1;
        });

        const sortedCats = Object.keys(CATEGORIES).sort((a, b) => {
            const orderA = (CATEGORIES[a] && CATEGORIES[a].order) || 99;
            const orderB = (CATEGORIES[b] && CATEGORIES[b].order) || 99;
            return orderA - orderB;
        });

        let html = `
            <button class="category-pill ${currentCategory === 'all' ? 'active' : ''}" data-category="all">
                <span>Tất cả</span>
                <span class="pill-count">${counts.all || 0}</span>
            </button>
        `;

        sortedCats.forEach(cat => {
            if (!counts[cat]) return;
            const catInfo = CATEGORIES[cat] || { icon: '📁' };
            const isActive = currentCategory === cat ? 'active' : '';
            html += `
                <button class="category-pill ${isActive}" data-category="${cat}">
                    <span class="pill-icon">${getIcon(catInfo.icon)}</span>
                    <span>${cat}</span>
                    <span class="pill-count">${counts[cat]}</span>
                </button>
            `;
        });

        categoryPills.innerHTML = html;
    }

    // --- Filter Tools Grid ---
    function filterToolsGrid() {
        const q = currentSearch.toLowerCase().trim();
        const cat = currentCategory;
        let visibleCount = 0;

        const cards = toolsGrid.querySelectorAll('.tool-card');
        cards.forEach(card => {
            const name = card.dataset.name || '';
            const desc = card.dataset.desc || '';
            const cardCat = card.dataset.category || '';

            const matchCat = (cat === 'all' || cardCat === cat);
            const matchSearch = (!q || name.includes(q) || desc.includes(q) || cardCat.toLowerCase().includes(q));

            if (matchCat && matchSearch) {
                card.style.display = '';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Handle empty state
        const existingEmpty = toolsGrid.querySelector('.tools-empty');
        if (existingEmpty) existingEmpty.remove();

        if (visibleCount === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'tools-empty';
            emptyDiv.innerHTML = `
                <div class="tools-empty-title">🔍 Không tìm thấy công cụ nào</div>
                <p style="font-size: var(--fs-sm); margin-bottom: var(--space-md);">Không có kết quả nào khớp với "${escapeHtml(q)}".</p>
                <button class="tool-btn tool-btn-sm" id="btn-reset-filters">Xóa bộ lọc</button>
            `;
            toolsGrid.appendChild(emptyDiv);

            const resetBtn = emptyDiv.querySelector('#btn-reset-filters');
            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    if (heroSearchInput) heroSearchInput.value = '';
                    if (heroSearchClear) heroSearchClear.style.display = 'none';
                    currentSearch = '';
                    currentCategory = 'all';
                    if (categoryPills) {
                        categoryPills.querySelectorAll('.category-pill').forEach(p => {
                            p.classList.toggle('active', p.dataset.category === 'all');
                        });
                    }
                    filterToolsGrid();
                });
            }
        }

        if (toolsCountBadge) {
            toolsCountBadge.textContent = visibleCount;
        }
    }

    // --- Render Tools Grid on Welcome Page ---
    function renderToolsGrid() {
        renderCategoryPills();
        let html = '';
        tools.forEach(tool => {
            const slug = toSlug(tool.name);
            const isNew = isNewTool(tool);
            html += `
                <div class="tool-card spotlight-card card-shine visible" data-tool="${slug}" data-category="${tool.category || 'Other'}" data-name="${tool.name.toLowerCase()}" data-desc="${(tool.description || '').toLowerCase()}">
                    <div class="tool-card-top">
                        <span class="tool-card-category">${tool.category || 'Other'}</span>
                        ${isNew ? '<span class="tool-badge-new">✨ MỚI</span>' : ''}
                    </div>
                    <div class="tool-card-icon">${getIcon(tool.icon)}</div>
                    <div class="tool-card-title">${tool.name}</div>
                    <div class="tool-card-desc">${tool.description || ''}</div>
                </div>
            `;
        });
        toolsGrid.innerHTML = html;
        filterToolsGrid();
    }

    // --- Command Palette Controls ---
    function openCommandPalette() {
        cmdOverlay.classList.add('active');
        cmdPalette.classList.add('active');
        cmdSearchInput.value = '';
        filterCommandPalette('');
        focusedIndex = -1;
        updateFocus();

        // Delay focus to after animation
        requestAnimationFrame(() => {
            cmdSearchInput.focus();
        });
    }

    function closeCommandPalette() {
        cmdOverlay.classList.remove('active');
        cmdPalette.classList.remove('active');
        cmdSearchInput.blur();
        focusedIndex = -1;
    }

    function isCommandPaletteOpen() {
        return cmdPalette.classList.contains('active');
    }

    function filterCommandPalette(query) {
        const items = cmdList.querySelectorAll('.cmd-item');
        const categories = cmdList.querySelectorAll('.cmd-category');
        const q = query.toLowerCase().trim();

        items.forEach(item => {
            const name = item.dataset.name;
            const cat = item.dataset.category.toLowerCase();
            const match = !q || name.includes(q) || cat.includes(q);
            item.classList.toggle('hidden', !match);
        });

        // Show/hide category headers
        categories.forEach(catEl => {
            const catName = catEl.dataset.category;
            let nextEl = catEl.nextElementSibling;
            let hasVisible = false;
            while (nextEl && nextEl.classList.contains('cmd-item')) {
                if (!nextEl.classList.contains('hidden')) hasVisible = true;
                nextEl = nextEl.nextElementSibling;
            }
            catEl.classList.toggle('hidden', !hasVisible);
        });

        // Show empty state if no results
        const existingEmpty = cmdList.querySelector('.cmd-empty');
        if (existingEmpty) existingEmpty.remove();

        const anyVisible = cmdList.querySelector('.cmd-item:not(.hidden)');
        if (!anyVisible && q) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'cmd-empty';
            emptyDiv.textContent = `Không tìm thấy "${query}"`;
            cmdList.appendChild(emptyDiv);
        }

        // Update visible items list for keyboard navigation
        visibleItems = Array.from(cmdList.querySelectorAll('.cmd-item:not(.hidden)'));
        focusedIndex = visibleItems.length > 0 ? 0 : -1;
        updateFocus();
    }

    function updateFocus() {
        const items = cmdList.querySelectorAll('.cmd-item');
        items.forEach(item => item.classList.remove('focused'));

        if (focusedIndex >= 0 && focusedIndex < visibleItems.length) {
            const focused = visibleItems[focusedIndex];
            focused.classList.add('focused');
            // Scroll into view
            focused.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
    }

    function selectFocusedItem() {
        if (focusedIndex >= 0 && focusedIndex < visibleItems.length) {
            const slug = visibleItems[focusedIndex].dataset.tool;
            closeCommandPalette();
            navigateToTool(slug);
        }
    }

    // --- Bind Events ---
    function bindEvents() {
        // Tool navigation (grid cards)
        toolsGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.tool-card');
            if (card) {
                const slug = card.dataset.tool;
                navigateToTool(slug);
            }
        });

        // Category filter pills
        if (categoryPills) {
            categoryPills.addEventListener('click', (e) => {
                const pill = e.target.closest('.category-pill');
                if (pill) {
                    categoryPills.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
                    pill.classList.add('active');
                    currentCategory = pill.dataset.category || 'all';
                    filterToolsGrid();
                }
            });
        }

        // Hero search input
        if (heroSearchInput) {
            heroSearchInput.addEventListener('input', (e) => {
                currentSearch = e.target.value;
                if (heroSearchClear) {
                    heroSearchClear.style.display = currentSearch ? 'inline-block' : 'none';
                }
                filterToolsGrid();
            });

            heroSearchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    heroSearchInput.value = '';
                    if (heroSearchClear) heroSearchClear.style.display = 'none';
                    currentSearch = '';
                    filterToolsGrid();
                }
            });
        }

        // Hero search clear button
        if (heroSearchClear) {
            heroSearchClear.addEventListener('click', () => {
                heroSearchInput.value = '';
                heroSearchClear.style.display = 'none';
                currentSearch = '';
                heroSearchInput.focus();
                filterToolsGrid();
            });
        }

        // Open command palette
        toolsMenuBtn.addEventListener('click', () => {
            if (isCommandPaletteOpen()) {
                closeCommandPalette();
            } else {
                openCommandPalette();
            }
        });

        // Close command palette on overlay click
        cmdOverlay.addEventListener('click', closeCommandPalette);

        // Command palette search
        cmdSearchInput.addEventListener('input', (e) => {
            filterCommandPalette(e.target.value);
        });

        // Command palette keyboard navigation
        cmdSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (visibleItems.length > 0) {
                    focusedIndex = Math.min(focusedIndex + 1, visibleItems.length - 1);
                    updateFocus();
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (visibleItems.length > 0) {
                    focusedIndex = Math.max(focusedIndex - 1, 0);
                    updateFocus();
                }
            } else if (e.key === 'Enter') {
                e.preventDefault();
                selectFocusedItem();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                closeCommandPalette();
            }
        });

        // Command palette item click
        cmdList.addEventListener('click', (e) => {
            const item = e.target.closest('.cmd-item');
            if (item) {
                const slug = item.dataset.tool;
                closeCommandPalette();
                navigateToTool(slug);
            }
        });

        // Command palette item hover -> update focused index
        cmdList.addEventListener('mousemove', (e) => {
            const item = e.target.closest('.cmd-item');
            if (item && !item.classList.contains('hidden')) {
                const idx = visibleItems.indexOf(item);
                if (idx !== -1 && idx !== focusedIndex) {
                    focusedIndex = idx;
                    updateFocus();
                }
            }
        });

        // Home button
        topbarHome.addEventListener('click', (e) => {
            e.preventDefault();
            navigateHome();
        });

        // Theme Toggle
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                
                if (newTheme === 'light') {
                    document.documentElement.setAttribute('data-theme', 'light');
                    localStorage.setItem('theme', 'light');
                } else {
                    document.documentElement.removeAttribute('data-theme');
                    localStorage.setItem('theme', 'dark');
                }
            });
        }

        // Keyboard shortcut Ctrl+K to open command palette
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                if (isCommandPaletteOpen()) {
                    closeCommandPalette();
                } else {
                    openCommandPalette();
                }
            }

            // Escape to close palette or go home
            if (e.key === 'Escape') {
                if (isCommandPaletteOpen()) {
                    closeCommandPalette();
                } else if (activeTool) {
                    navigateHome();
                }
            }
        });

        // Hash change
        window.addEventListener('hashchange', handleRoute);
    }

    // --- Navigate to a Tool ---
    function navigateToTool(slug) {
        window.location.hash = slug;
    }

    function navigateHome() {
        window.location.hash = '';
    }

    // --- Handle URL Route ---
    function handleRoute() {
        const rawHash = window.location.hash.slice(1);
        const hash = LEGACY_HASH_ALIASES[rawHash] || rawHash;
        if (hash) {
            const tool = tools.find(t => toSlug(t.name) === hash);
            if (tool) {
                showTool(tool);
                return;
            }
        }
        showWelcome();
    }

    // --- Show Welcome Screen ---
    function showWelcome() {
        activeTool = null;
        welcomeScreen.style.display = '';
        toolContainer.style.display = 'none';

        // Clear breadcrumb
        topbarBreadcrumb.innerHTML = '';

        // Update active state in command palette
        cmdList.querySelectorAll('.cmd-item').forEach(item => {
            item.classList.remove('active');
        });

        document.title = 'DevTools Hub - 52 Công cụ Dev miễn phí, 100% Offline';
        updateMetaDescription('DevTools Hub - Bộ 52 công cụ phát triển web miễn phí, chạy 100% offline trên trình duyệt. JSON Formatter, Base64, Regex Tester, JWT Decoder, Hash Generator, QR Code, SQL Formatter và nhiều hơn nữa.');
    }

    function updateMetaDescription(text) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta && text) {
            meta.setAttribute('content', text);
        }
    }

    // --- Show a Tool ---
    function showTool(tool) {
        activeTool = tool;
        const slug = toSlug(tool.name);

        // Update UI
        welcomeScreen.style.display = 'none';
        toolContainer.style.display = '';

        // Breadcrumb in topbar
        topbarBreadcrumb.innerHTML = `
            <a onclick="window.location.hash=''" style="cursor:pointer;">${getIcon('🏠')} Trang chủ</a>
            <span class="separator">/</span>
            <span class="current"><span class="breadcrumb-icon">${getIcon(tool.icon)}</span> ${tool.name}</span>
        `;

        // Render tool
        toolContent.innerHTML = '';
        toolContent.classList.add('scale-in');
        try {
            tool.render(toolContent);
        } catch (err) {
            toolContent.innerHTML = `
                <div class="tool-info" style="color: var(--accent-danger);">
                    ❌ Lỗi khi tải công cụ: ${err.message}
                </div>
            `;
            console.error('Tool render error:', err);
        }

        // Update active state in command palette
        cmdList.querySelectorAll('.cmd-item').forEach(item => {
            item.classList.toggle('active', item.dataset.tool === slug);
        });

        // Update title & meta description
        document.title = `${tool.name} - DevTools Hub`;
        if (tool.description) {
            updateMetaDescription(`${tool.name}: ${tool.description} — Miễn phí, 100% offline trên DevTools Hub.`);
        }

        // Scroll to top
        window.scrollTo(0, 0);
    }

    // --- Utility: Create slug from name ---
    function toSlug(name) {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim();
    }

    // --- Global utility: Show toast notification ---
    window.showToast = function (message, type = 'info') {
        const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️' };
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span class="toast-icon">${getIcon(icons[type] || icons.info)}</span> ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    // --- Global utility: Copy to clipboard ---
    window.copyToClipboard = function (text, btn) {
        navigator.clipboard.writeText(text).then(() => {
            if (btn) {
                const original = btn.innerHTML;
                btn.innerHTML = getIcon('✅');
                btn.classList.add('copied');
                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.classList.remove('copied');
                }, 1500);
            }
            showToast('Đã copy vào clipboard!', 'success');
        }).catch(() => {
            showToast('Không thể copy. Hãy copy thủ công.', 'error');
        });
    };

    // --- Initialize when DOM is ready ---
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
