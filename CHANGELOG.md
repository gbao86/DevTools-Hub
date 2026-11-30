# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.7.2] - 2026-11-30

### 🤖 New AI Developer Tool (#52) & Comprehensive Security / Stability Audit (31 Critical & High Fixes)

Added **AI Context & Secret Redactor Studio** (bringing DevTools Hub to **52 tools**) tailored for modern LLM/Agentic workflows, and resolved **6 Critical** and **25 High** bugs discovered during a full codebase audit of all 51 existing tools.

### Added

- **🤖 AI Context & Secret Redactor (`js/tools/ai-context-studio.js`)**: A 100% offline, 3-tab AI engineering studio running strictly in browser RAM:
  - **Tab 1 — Reversible Secret & PII Scrubber**: Detects and redacts API keys (OpenAI, Anthropic, Google, GitHub, AWS, Stripe, Slack, Bearer), JWTs, Private Keys, DB connection URLs, emails, IPv4 addresses, and Vietnamese phone numbers into consistent placeholders (`<API_KEY_1>`, `<DB_URL_1>`, `<EMAIL_1>`), with 1-click local **Unmask** to restore real values in AI responses.
  - **Tab 2 — LLM Token, Cost & Context Compactor**: Estimates tokens across ASCII/code and Vietnamese/Unicode text, tracks context window usage and Input/Cached/Output cost across 2026–2027 models (Gemini 2.5 Pro/Flash, Claude 4 Sonnet, GPT-5/o3, DeepSeek V3/R1, Custom), and compacts repetitive logs or JSON payloads with token savings metrics.
  - **Tab 3 — MCP & Tool-Calling Schema Builder**: Visual builder and JSON-sample inferrer that outputs **MCP (JSON-RPC 2.0 `tools/list`)**, **OpenAI**, **Anthropic**, and **Google Gemini** tool schemas along with system-prompt token overhead estimation.
- **Icon Library (`js/app.js`)**: Added dedicated SVG icon mapping for `🤖` and bumped `CURRENT_VERSION` to `0.7.2` so the new tool automatically receives the `✨ MỚI` badge.

### Fixed (6 Critical + 25 High Bugs)

- **🔴 Critical Fixes:**
  - **Hash Generator (`js/tools/hash-generator.js`)**: Fixed 7 incorrect MD5 T-table constants and 14 Round-3 message-word indices in `calculateMD5` so MD5 digests match RFC 1321 for all inputs.
  - **Markdown Preview (`js/tools/markdown-preview.js`)**: Fixed an infinite loop that froze the browser tab when typing `#`, `#hashtag`, or incomplete fenced-code placeholders.
  - **MIME Types & Magic Bytes (`js/tools/mime-magic-bytes.js`)**: Fixed infinite click recursion (`RangeError`) on `#mime-dropzone` caused by `#mime-file-input` bubbling clicks back to its parent.
  - **cURL Converter (`js/tools/curl-converter.js`)**: Rewrote `highlightSyntax` as a single-pass tokenizer so `<span>` attributes are no longer corrupted by string-matching regexes, and preserved raw generated code for clipboard copy.
  - **SVG Optimizer & Converter (`js/tools/svg-optimizer-converter.js`)**: Eliminated direct XSS in live preview by rendering SVGs inside an `<img>` Blob URL instead of `previewContainer.innerHTML`.
  - **Keyboard Shortcuts (`js/tools/keyboard-shortcuts.js`)**: Eliminated immediate DOM XSS in empty search results and attribute-breakout XSS in the search input value via `escapeHtml()`.

- **🟠 High Fixes:**
  - **XSS & HTML Safety**: Escaped untrusted error messages in `json-formatter.js`, `customText` XML in `placeholder-image.js`, JSON key validation errors in `json-schema-generator.js`, and remote `response.statusText` in `api-tester.js`.
  - **SPA Resource Leaks**: Self-cleaned `setInterval` in `timestamp-converter.js`, global `document` `paste` listener in `qr-code.js`, and scoped `paste` listener to `.tool-panel` in `svg-optimizer-converter.js`.
  - **Algorithm & Parser Accuracy**: Fixed `cron-parser.js` (`range/step` upper bounds, Sunday `7`, and month/day/hour jumping for monthly/yearly crons), negative binary/octal/hex `BigInt` parsing in `number-base-converter.js`, SQL `--` comment preservation in `sql-formatter.js`, `js-axios` duplicate `require` & `-F` header preservation in `curl-converter.js`, Docker `--label` output / `--flag=value` / unknown value-taking flags in `docker-converter.js`, boolean attributes & void-element ordering in `html-to-jsx.js`, and Unicode Vietnamese case conversion + `Object.create(null)` prototype safety in `text-counter.js`.
  - **UI & DOM Stability**: Fixed literal entity rendering/copying in `html-entity.js`, exponential `.preset-btn` listener duplication and live `#gap-range` input destruction in `flexbox-playground.js`, detached keyframe drag marker in `css-animation-builder.js`, and `<tr>` destruction on copy in `unicode-table.js`.

---

## [0.7.1] - 2026-11-15

### 🧩 All-in-One Tool Suite Consolidation (58 → 51 High-Density Tools)

Consolidated 14 overlapping/fragmented tools into **7 cohesive All-in-One Studio Suites** to eliminate menu clutter, improve discoverability, and deliver a streamlined multi-tab workflow across Desktop, Tablet, and Mobile while preserving 100% of every feature.

### Consolidated & Upgraded (7 Unified Suites)

- **🆔 UUID / ULID / NanoID (`js/tools/uuid-generator.js`)**: Merged *UUID Generator* + *ULID / UUID v7 / NanoID* into a single ID Studio supporting **UUID v4**, **UUID v7**, **ULID**, **NanoID** (custom length & alphabet), and **MongoDB ObjectId**, with bulk generation, formatting toggles (hyphenless, uppercase, quotes, SQL list, JSON array), and an integrated **ID Timestamp Inspector**.
- **📝 String Case & Slugify (`js/tools/string-case-converter.js`)**: Merged *String Case Converter* + *Slugify / Text Sanitizer* into a dual-mode text transformation suite featuring **13 programming case conventions** (`camelCase`, `PascalCase`, `snake_case`, `SCREAMING_SNAKE_CASE`, `kebab-case`, `dot.case`, `path/case`, etc.) alongside a **Vietnamese Diacritics & URL Slug Sanitizer** with custom separator and word/char statistics.
- **🔒 Hash, HMAC & AES Crypto (`js/tools/hash-generator.js`)**: Merged *Hash Generator* + *HMAC & AES Crypto* into a 3-tab Cryptography Suite:
  - **Tab 1 — Hash & File Checksum**: Real-time MD5, SHA-1, SHA-256, SHA-512 for text & drag-and-drop binary files, plus a hash verification comparator.
  - **Tab 2 — HMAC Signature**: Web Crypto `HMAC-SHA256`, `SHA384`, `SHA512`, and `SHA1` in Hex, Base64, and Base64URL formats.
  - **Tab 3 — AES-256-GCM Cipher**: Authenticated symmetric encryption & decryption using PBKDF2 (100,000 iterations, random 16-byte Salt & 12-byte IV).
- **📋 JSON Formatter & Path Finder (`js/tools/json-formatter.js`)**: Merged *JSON Formatter* + *JSON Path Finder* into a unified JSON workspace. Format, validate, or minify JSON, then switch directly to the interactive **Tree View & Path Finder** (using the same JSON input without re-pasting) to search keys and click any node to copy its `$.json.path`, JS bracket path, or value.
- **📋 Table & CSV/JSON/SQL Studio (`js/tools/table-generator.js`)**: Merged *Table Generator* + *CSV ↔ JSON / SQL Converter* into a 2-tab Data Table Studio combining the interactive spreadsheet GUI editor with the RFC 4180-compliant bidirectional **CSV/TSV ↔ JSON ↔ SQL INSERT** batch converter (with one-click *"Load into Visual Editor"* sync).
- **🔐 Base64 Studio (Text & Image) (`js/tools/base64.js`)**: Merged *Base64 Encode/Decode* + *Image to Base64* into a 3-tab Base64 Studio: UTF-8 Text ↔ Base64 (with URL-Safe mode), Image Drag-and-Drop → Base64 (`Data URL`, `CSS background`, `HTML <img>`, `Markdown`), and Base64 → Image live preview & download.
- **📐 JSON to TS & Schema (`js/tools/json-schema-generator.js`)**: Merged *JSON to TypeScript* + *JSON Schema Generator* so a single JSON payload simultaneously generates **TypeScript `interface` / `type` definitions** and **JSON Schema (Draft 2020-12 / Draft-07)** with a built-in **Live Schema Validator**.

### Changed & Removed

- **Removed 7 Redundant Tool Files**: Deleted `modern-id-generator.js`, `slugify.js`, `hmac-aes-crypto.js`, `json-path-finder.js`, `csv-json-converter.js`, `image-to-base64.js`, and `json-to-typescript.js` after merging 100% of their logic into the 7 suites above.
- **Legacy Route Redirection (`js/app.js`)**: Added `LEGACY_HASH_ALIASES` routing map so existing bookmarks to old URL hashes (e.g., `#image-to-base64`, `#json-path-finder`, `#slugify-text-sanitizer`, `#json-to-typescript`, etc.) automatically open the corresponding consolidated tool.
- **Version Tagging (`0.7.1`)**: Bumped `CURRENT_VERSION` to `0.7.1` across `js/app.js`, the 7 newly consolidated suites, and the 5 standalone v0.7 tools so all 12 new/upgraded tools retain the `✨ MỚI` badge.

---

## [0.7.0] - 2026-11-15

### 🚀 58 Tools Expansion — 8 New DevOps, Security, Data & Frontend Tools

Expanded DevTools Hub from 50 to 58 tools with 8 essential developer utilities across Network/DevOps, Web Security, Cryptography, Data Conversion, Database IDs, and Frontend CSS.

### Added

- **🌐 IPv4 Subnet Calculator**: Full IPv4/CIDR subnet calculator displaying Network Address, Broadcast Address, First/Last Usable Host range, Subnet Mask, Wildcard Mask, Total/Usable Host counts, IP Class & RFC Scope detection (Private RFC 1918, Public, Loopback, Link-Local, CGNAT), color-coded 32-bit binary visualization (Network vs Host bits), and an interactive **Subnet Splitter** to divide networks into smaller prefixes.
- **🔐 CSP & Security Headers Builder**: Visual designer for `Content-Security-Policy` directives (`default-src`, `script-src`, `style-src`, `img-src`, `font-src`, `connect-src`, `frame-ancestors`, etc.) alongside essential HTTP security headers (`Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `CORS`). Includes real-time security auditing and 1-click export for **Nginx**, **Apache (`.htaccess`)**, **Vercel (`vercel.json`)**, **Cloudflare / Express.js**, and HTML `<meta>`.
- **🔒 HMAC & AES Crypto**: Client-side cryptography playground powered by the native **Web Crypto API**. Features HMAC signature generation (`HMAC-SHA256`, `SHA384`, `SHA512`, `SHA1` in Hex, Base64, and Base64URL formats) and authenticated symmetric encryption/decryption using **AES-256-GCM** with `PBKDF2` (100,000 iterations, random 16-byte Salt & 12-byte IV).
- **📋 CSV ↔ JSON / SQL Converter**: RFC 4180-compliant bidirectional converter between CSV/TSV, JSON arrays, and `INSERT INTO` SQL statements. Supports custom delimiters, automatic primitive type inference (numbers, booleans, nulls), JSON minification, and file download.
- **⚙️ Docker Run ↔ Compose Converter**: Bidirectional converter transforming complex `docker run` CLI commands (ports, volumes, environment variables, restart policies, networks, user/workdir) into clean `docker-compose.yml` specifications and vice versa, complete with ready-to-use stack presets (PostgreSQL, Redis, Nginx, MySQL).
- **🆔 ULID / UUID v7 / NanoID Generator & Inspector**: Cryptographically secure bulk generator for modern time-sortable database primary keys (**UUID v7**, **ULID**, **NanoID**, and **MongoDB ObjectId**) paired with a built-in **ID Timestamp Inspector** that extracts embedded creation timestamps down to the millisecond.
- **🎨 CSS Clip-Path & Organic Blob Builder**: Interactive visual canvas with draggable polygon vertices for `clip-path: polygon(...)` (with Triangle, Rhombus, Hexagon, Octagon, Chevron, Speech Bubble, and Star presets) plus an 8-point `border-radius` Organic Blob generator.
- **📁 MIME Types & Magic Bytes Reference**: Searchable reference of HTTP `Content-Type` headers, file extensions, and hexadecimal Magic Bytes signatures, featuring an offline **File Magic Byte Inspector** that reads the first 16 bytes of any dropped file in RAM to verify its true binary format.

### Changed & Improved

- **Version Auto-Tagging (`0.7.0`)**: Updated `CURRENT_VERSION` in `js/app.js` to `0.7.0` so all 8 newly added tools automatically display the `✨ MỚI` badge on the homepage grid and Command Palette.
- **Tool Counter & Documentation**: Updated homepage counters, search placeholders, `README.md`, `SECURITY.md`, and `CONTRIBUTING.md` to reflect 58 tools.

---

## [0.6.0] - 2026-09-27

### 🚀 50th Tool Milestone — 5 New Developer Tools & Bug Fixes

Expanded DevTools Hub from 45 to 50 tools, achieving the major 50-tool milestone with 5 high-utility developer tools: **SVG Optimizer & Converter**, **User-Agent Parser**, **Git Command Builder**, **Glassmorphism Generator**, and **JSON Schema Generator**. Fixed critical template literal interpolation errors in Chmod Calculator, Cron Parser, and Placeholder Image Generator.

### Added

- **🎨 SVG Optimizer & Converter**: Clean, minify, and convert raw SVG code. Features automated stripping of DOCTYPE, XML declarations, comments, and editor metadata (Sketch, Inkscape, Adobe). Provides real-time rendering preview with background switcher (Grid, Dark, Light, Gradient), size comparison metrics with savings percentage, and 1-click conversions into:
  - **Clean Minified SVG** (with `.svg` file download)
  - **React JSX Component** (auto-converting kebab-case attributes to camelCase `strokeWidth`, `fillRule`, etc.)
  - **CSS Background** (`background-image: url("data:image/svg+xml,...")`)
  - **Data URI** (both UTF-8 and Base64 encoded)
- **🕵️ User-Agent Parser & Device Detector**: Deep User-Agent inspection tool that automatically parses the current browser's UA or custom inputs. Categorizes information into interactive cards:
  - **Browser**: Name, full version, major release
  - **Operating System**: Platform name (Windows 11/10, macOS, iOS, Android, Linux), version, and architecture (x86_64, ARM64)
  - **Device**: Category (Desktop, Mobile, Tablet, Smart TV, Console), brand, and model
  - **Engine**: Layout/rendering engine identification (Blink, WebKit, Gecko, Trident)
  - **Search Bot & Crawler Detection**: Instant detection of Googlebot, Bingbot, Facebook External Hit, Twitterbot, etc. Includes common presets and full JSON export.
- **🐙 Git Command Builder & Interactive Cheat Sheet**: Visual and interactive command generator for Git scenarios:
  - **Undo & Recovery**: Soft undo last commit, hard reset, unstage files, discard changes, amend commit, and reflog recovery
  - **Branch & Merge**: Create & switch, rename local/remote, safe delete vs force delete, remote branch deletion, cherry-pick, and interactive squash rebase
  - **Stash**: Push with message, pop latest, list, drop/clear
  - **Remote & Sync**: Safe force push (`--force-with-lease`), upstream synchronization, hard sync to remote
  - **Clean & Releases**: Annotated tag creation & push, untrack cached files (`git rm --cached`), untracked garbage cleanup, and pretty graph logs
  - Real-time parameter inputs, safety status badges (Safe vs Dangerous), and explanations in Vietnamese.
- **✨ Glassmorphism Generator**: Frosted glass UI designer utilizing CSS `backdrop-filter`. Features a live floating card with animated backdrop refraction shapes, customizable blur, background opacity, tint color, border width & reflection opacity, border radius, and shadow depth sliders. Provides quick presets (Soft Frosted, Dark Obsidian, Cyber Neon, Crystal Clear) and cross-browser CSS output.
- **📐 JSON Schema Generator & Validator**: Inferred JSON Schema generation following Draft-07 and Draft 2020-12 specifications from any JSON input. Recursively maps types (`string`, `integer`, `number`, `boolean`, `array`, `object`), automatically detects string formats (`email`, `uri`, `date-time`, `uuid`, `ipv4`), allows configurable required property policies, and includes a built-in interactive schema test validator.

### Changed & Improved

- **Tool Counter**: Welcome hero counter updated to 50 tools across 8 categories.
- **New Badges**: Attached `✨ MỚI` badges to all 5 newly launched tools in the homepage grid and command palette.
- **Icon Library**: Added dedicated SVG icon mappings for Detective / User-Agent (`🕵️`) and Git Branch (`🐙`).
- **Chmod Calculator Enhancements**: Added 📋 Copy Command button, descriptive tooltip labels for all permission presets, and mobile-friendly responsive grid layout.

### Fixed

- **🔴 Chmod Calculator DOM Exception**: Fixed escaped template literal syntax `\${groupName}` that caused `querySelector` DOMException errors and prevented tool rendering.
- **🔴 Cron Parser & Placeholder Image Interpolation**: Fixed escaped `\${...}` template sequences ensuring proper schedule description text and clean SVG placeholder generation.
- **🔴 Code Beautifier Fallbacks**: Added null-safety fallbacks for theme and background selection to prevent unexpected runtime errors.

---

## [0.5.0] - 2026-09-16

### 🚀 6 New Modern Developer Tools & Modernized Index UI

Expanded the DevTools Hub toolbox from 39 to 45 tools with 6 high-demand developer utilities, redesigned the homepage index with instant search and category filter pills, and performed an across-the-board syntax repair on all modules.

### Added

- **🔀 JSON to TypeScript**: Automatically generates clean TypeScript `interface` or `type` definitions from JSON input. Supports deeply nested objects, array union types, PascalCase naming inference, custom root name, and optional `export` keywords.
- **🔀 HTML to JSX**: Converts raw HTML into valid React JSX with comprehensive attribute mapping (`className`, `htmlFor`, `tabIndex`, `readOnly`, etc.), style string to object parsing (`style={{ color: 'red' }}`), auto-closing void elements (`<img />`, `<br />`, `<input />`), event handler conversions, and HTML comment to JSX `{/* ... */}` conversion.
- **📝 Slugify / Text Sanitizer**: Text to URL slug converter with full Vietnamese diacritics removal and normalization. Simultaneously generates 7 formats: URL Slug, File Name, CSS Class, camelCase, PascalCase, CONSTANT_CASE, and Clean Text, with character count statistics and individual copy buttons.
- **📋 Table Generator**: Interactive visual table builder with dynamic row/column management and Tab key navigation. Supports CSV/TSV import with auto-delimiter detection, and instant multi-format export to **Markdown Table**, **HTML Table**, **CSV**, and **JSON**.
- **🎨 Image Compressor & Resizer**: 100% offline client-side image compression and conversion via HTML5 Canvas API. Supports JPEG, WebP, PNG, custom quality slider, width/height resizing with locked aspect ratio, compression savings percentage calculation, and instant download.
- **⚙️ Favicon Generator**: Multi-size favicon generator from any image (16×16, 32×32, 48×48, 180×180 iOS, 192×192, 512×512 Android PWA) with border radius, background color, and padding controls. Includes individual/batch download and ready-to-use `<link>` tags and `site.webmanifest` snippets.

### Changed & Improved

- **Hero Quick Search Bar**: Added an interactive search input directly on the welcome hero with `Ctrl+K` shortcut hint, clear button, and real-time filtering across all 45 tools.
- **Category Filter Pills**: Interactive pill buttons with dynamic tool counts for every category (`All (45)`, `Converter (11)`, `Generator (8)`, `Formatter (7)`, `Encode / Decode (6)`, `Web (6)`, `Text (5)`, `Reference (3)`).
- **Status Counter & Empty State**: Live display of matching tools count with a friendly empty state and "Reset filters" action button when no results match the query.
- **Modern Animations & Badges**: Added pulsing `NEW` highlight badges on new cards and in the Command Palette, card hover lift effect (`translateY(-3px)`), spotlight cursor tracking, and smooth card-appear transitions when filtering.
- **Icon Mapping**: Added SVG icon mappings for Image (`🖼️`) and Star / Favicon (`⭐`) in the icon system.
- **Tool Counter & Documentation**: Updated welcome screen counter and README to accurately reflect 45 tools across 8 categories.

### Fixed

- **🔴 Syntax Errors in 6 Existing Tool Modules**: Fixed escaped backtick (`\``) and escaped template literal sequences in `password-generator.js`, `placeholder-image.js`, `cron-parser.js`, `chmod-calculator.js`, `css-gradient-generator.js`, and `code-beautifier.js` that previously caused silent runtime/script parse failures. All 45 tool scripts now pass 100% automated syntax validation.

---

## [0.4.0] - 2026-08-05

### 🌐 Web Category Expansion — 3 New Visual CSS Tools

Expanded the Web category from 2 to 5 tools with three powerful visual builders that developers use daily. All tools are 100% client-side with real-time preview, presets, and CSS code export.

### Added

- **📐 Flexbox Playground**: Visual Flexbox builder with live preview — configure container properties (direction, wrap, justify-content, align-items, gap), manage up to 12 items with individual flex-grow/shrink/basis/order/align-self controls, 6 layout presets (Navigation Bar, Centered Content, Sidebar Layout, Card Grid, Holy Grail, Equal Heights), and instant CSS code generation.

- **🔲 CSS Grid Generator**: Visual CSS Grid layout builder — define rows/columns with flexible sizing (fr, px, %, auto), row/column gap controls, alignment options (justify-items, align-items, justify-content, align-content), interactive grid preview with cell highlighting, 5 presets (Basic 3-Column, 12-Column Grid, Holy Grail, Dashboard, Gallery), and full CSS export.

- **🎬 CSS Animation Builder**: Visual @keyframes editor with timeline — interactive keyframe timeline (click to add, drag to reposition), per-keyframe property controls (transform, opacity, background-color, border-radius), visual cubic-bezier curve editor with draggable control points, live animation preview with play/pause/restart and speed control (0.25x–2x), 5 presets (Fade In, Slide In, Bounce, Pulse, Spin), and complete @keyframes + animation class CSS output.

### Changed

- Updated tool count from 36 to 39 on welcome screen
- Added SVG icon mappings for 🔲 (grid) and 🎬 (play) in icon system

### Fixed

- **🔴 Flexbox Playground — SyntaxError on load**: Fixed ~200 escaped backticks (`\``) and escaped dollars (`\$`) in template literals that prevented the tool from registering. Rewrote `generateCSS()` to use string concatenation.
- **🔴 CSS Animation Builder — SyntaxError on load**: Fixed escaped backticks in template literal expressions (e.g., `el.style.left`) that caused the tool to fail silently on page load.

---

### 🔧 Comprehensive Bug Fix — 11 Tool Files, 33 Fixes

Full code review and bug fix sweep across all tools added in v0.3 and v0.3.1. Addressed 13 critical crashes, 14 high-severity bugs, and 6 medium issues.

### Fixed

- **🔴 QR Code — SVG Export Crash**: Fixed `ReferenceError: QRCodeLib is not defined` that caused SVG download to fail 100% of the time. Replaced with canvas-to-SVG conversion.
- **🔴 QR Code — Paste Scanner Crash**: Fixed `e.originalEvent` (jQuery-only pattern) causing `TypeError` on native browser `ClipboardEvent`.
- **🔴 QR Code — Paste Listener Leak**: Replaced global `document` paste listener with named handler + unbind-before-bind pattern to prevent listener stacking on re-render.
- **🟡 QR Code — Wi-Fi QR Malformed Payload**: Fixed double semicolons (`;;`) in generated Wi-Fi QR strings.
- **🟡 QR Code — Security**: Added `noopener,noreferrer` to `window.open()` for scanned URLs.
- **🔴 cURL Converter — Tokenizer Broken**: Fixed backslash comparison `char === '\\\\'` (2-char string) → `char === '\\'` (1-char) so escape logic actually executes.
- **🔴 cURL Converter — Line Continuation Regex**: Fixed regex that matched 3 backslashes instead of 1, breaking multi-line cURL commands.
- **🟠 cURL Converter — XSS & Invisible PHP**: Added `escapeHtml()` to all user-controlled output in parsed info and generated code display. Fixes `<?php` being parsed as HTML.
- **🟠 cURL Converter — Unicode Auth Crash**: Replaced `btoa(p.auth)` with UTF-8 safe `btoa(unescape(encodeURIComponent(p.auth)))`.
- **🔴 API Tester — URL Crash**: Wrapped `new URL(baseUrl)` in try-catch with user-friendly toast error on invalid URLs.
- **🔴 API Tester — JSON Highlighter Broken**: Fixed `escapeHtml()` running before regex, converting `"` to `&quot;` and breaking all string/key pattern matching.
- **🟠 API Tester — XSS in History**: Escaped `item.url` and `item.method` in history list `innerHTML`.
- **🟡 API Tester — Double-Escaped Newlines**: Fixed `\\n` → `\n` in HTTPBin preset body and error messages.
- **🔴 HTTP Status Codes — Copy Button SyntaxError**: Fixed inline `onclick` breaking for status 418 (`I'm a teapot`) by escaping single quotes.
- **🟠 HTTP Status Codes — Duplicate Style Injection**: Added ID check to prevent duplicate `<style>` tags on re-render.
- **🟢 HTTP Status Codes — Typo**: Fixed duplicate word `proxy proxy` → `proxy`.
- **🔴 Box Shadow Generator — hexToRgb Returns Black for #fff**: Added 3-digit shorthand hex expansion before parsing.
- **🔴 Box Shadow Generator — Layer Deletion Index Bug**: Fixed `activeLayer` not decrementing when deleting a layer before the active one.
- **🔴 Box Shadow Generator — CSS Import Ignores rgb()**: Extended parser to handle both `rgb()` and `rgba()` color formats.
- **🔴 Keyboard Shortcuts — JSON.parse Crash**: Added try-catch around `JSON.parse(localStorage)` for corrupted favorites data.
- **🟠 Keyboard Shortcuts — Malformed HTML Attributes**: Escaped double quotes in `data-keys` attribute for commands like `git commit -m "msg"`.
- **🟡 Keyboard Shortcuts — Deprecated API Safety**: Added fallback for `navigator.platform` with optional chaining.
- **🔴 Image to Base64 — Paste Crash**: Fixed `e.originalEvent` crash (same as QR Code).
- **🟠 Image to Base64 — Paste Listener Leak**: Scoped window paste listener with named handler + unbind pattern.
- **🟠 Image to Base64 — DataTransferItemList Iteration**: Replaced `for...in` with standard `for` loop.
- **🟡 Image to Base64 — Race Condition**: Moved `img.src` assignment after `onerror`/`onload` handlers.
- **🔴 .env Viewer — XSS Vulnerability**: Added `escapeHtml()` to all user input interpolated into `innerHTML`.
- **🟡 .env Viewer — No-Op Regex in Copy TSV**: Fixed `replace(/\\n/g, '\\n')` → `replace(/\n/g, '\\n')`.
- **🟠 Unicode Table — HTML Corruption**: Added `escapeHtml()` for characters `<`, `>`, `&` (ASCII 38, 60, 62) in table cells.
- **🟠 Meta Tag Generator — HTML Attribute Escaping**: Added `escapeAttr()` helper to prevent broken meta tags when values contain quotes.
- **🟡 Meta Tag Generator — White Theme Color Suppressed**: Removed `!== '#ffffff'` check that prevented white theme color generation.
- **🟠 JSON Path Finder — Stale Tree on Parse Error**: Clear tree HTML when JSON parsing fails.

### Security

- Fixed XSS vulnerabilities in 5 tools: cURL Converter, API Tester, .env Viewer, Unicode Table, Meta Tag Generator
- Added `noopener,noreferrer` to QR Code scanner URL opener
- Replaced unsafe `btoa()` with UTF-8 safe encoding in cURL Converter

---

## [0.3.1] - 2026-07-29

### Added

- 📱 **QR Code Generator & Scanner** — generate custom QR codes for URLs/Text, Wi-Fi networks (SSID, Password, Security type), and vCard contacts with custom foreground/background colors, dimensions (200px–800px), and Error Correction Level (L/M/Q/H). Export to PNG, SVG, or copy Base64 image. Includes 100% client-side QR code decoder from uploaded images or clipboard (`Ctrl+V`).
- **Tool count**: Updated tool counter and documentation from 35 → 36.

### Fixed

- **🔴 QR Code Generator — Infinite Recursion**: Fixed a fatal infinite recursion bug (Maximum Call Stack Size Exceeded) caused by an incorrect Galois Field (GF256) polynomial table initialization. Switched to the proven `qrcode.js` library for 100% generating reliability.
- **🟡 QR Code Generator — UTF-8 Data Truncation**: Configured the internal byte encoder to use UTF-8 instead of 8-bit ASCII. This fixes an issue where Vietnamese characters (or any non-ASCII Unicode strings like emoji) were severely corrupted, resulting in QR codes that standard apps (Zalo, Google Lens) could not decode correctly.

---

## [0.3] - 2026-07-28

### 🚀 10 New Tools & Regex Tester Rewrite

Major expansion from 25 to 35 developer tools, plus a complete rewrite of the Regex Tester with critical bug fixes.

### Added

- **New Category: Reference** — added a new tool category for quick-lookup reference tools

- **New Tools (10)**
  - 📋 **JSON Path Finder** — interactive JSON tree view, click any key/value to copy its JSONPath (`$.data[0].name`), search by key, type-colored values
  - 🌐 **HTTP Status Codes** — comprehensive reference for all HTTP status codes (100–511), grouped by category, color-coded, searchable, with detailed explanations
  - 🔀 **cURL Converter** — paste cURL commands → generate code in JavaScript (fetch/axios), Python (requests), Go (net/http), PHP (cURL), with parsed request breakdown
  - 🔄 **Image to Base64** — drag & drop images/SVG → Base64 Data URL, CSS background, HTML img, Markdown output, with reverse decode mode
  - 🎨 **Box Shadow Generator** — visual CSS box-shadow editor with multi-layer support, preset shadows (Subtle, Neumorphism, Material, etc.), live preview
  - 📝 **ASCII / Unicode Table** — full ASCII table (0–127), character ↔ code point converter, common symbols, grid/list view toggle
  - ✨ **.env Viewer** — parse & display .env files as sortable/searchable table, auto-detect value types, mask sensitive keys (PASSWORD, SECRET, TOKEN, etc.)
  - 🌐 **API Tester** — HTTP request builder with method/headers/body/params, response viewer with timing, status codes, auto-formatted JSON, request history
  - 🌐 **Meta Tag Generator** — generate SEO, Open Graph & Twitter Card meta tags, Google search preview, social card preview, completeness score
  - 📝 **Keyboard Shortcuts** — searchable reference for VS Code, IntelliJ, Vim, Terminal, Chrome DevTools & Git shortcuts, OS toggle (Win/Mac), favorites

### Changed

- **Regex Tester — Complete V3 Rewrite**
  - Replaced cluttered 2-column layout (main + sidebar) with clean single-column flow
  - Reorganized output into 3 tabs: Matches & Groups / Replace / Giải thích
  - Replaced checkboxes with toggle buttons for regex flags (g, i, m, s, u)
  - Added real-time match count badge (green for matches, red for no match)
  - Converted cheatsheet from always-visible sidebar to collapsible panel
  - Added more preset patterns: IPv4 addresses, Vietnamese phone numbers
  - Redesigned pattern input bar with integrated `/pattern/flags` visual (similar to regex101)

- **Navigation**: Added `Reference` category (order: 8) for lookup-style tools
- **Script organization**: Reorganized `index.html` script tags by category with comments
- **Tool count**: Updated welcome screen counter from 25 → 35

### Fixed

- **🔴 Regex Tester — Backslash escaping bug (CRITICAL)**: All `\d`, `\w`, `\s`, `\b` sequences were being consumed by JavaScript template literals, rendering as literal characters `d`, `w`, `s`, `b` instead of regex character classes. Affected: preset patterns, cheatsheet inserts, default pattern value, and the Regex Explainer token parser. Fixed by properly escaping all backslashes.
- **🔴 Regex Explainer — Token matching (CRITICAL)**: Explainer regex tokens like `/^d/` incorrectly matched literal `d` instead of `\d`. All token patterns rewritten to correctly match backslash-prefixed sequences.
- **🟡 Regex Tester — Invalid HTML**: Removed invalid `readonly` attribute from `<div>` element.
- **🟡 Regex Tester — Height mismatch**: Fixed highlight box having fixed `max-height: 126px` while textarea was resizable, causing scroll desync.

### Security

- All 10 new tools run entirely client-side — zero data exfiltration
- API Tester uses the browser's native Fetch API for HTTP requests (no proxy server)

---

## [0.2.1] - 2026-07-27

### Added
- **Regex Tester Pro Upgrade**: Massively upgraded the existing Regex Tester tool to include 4 new professional features:
  - **Substitution (Regex Replace)**: Real-time string replacement using captured groups (e.g. `$1`, `$2`).
  - **Match Information & Capture Groups**: Detailed breakdown of full matches and all capture groups (including named groups) using `String.prototype.matchAll()`.
  - **Regex Explainer**: Built-in parser that translates the meaning of each regex token into natural language (Vietnamese).
  - **Cheatsheet Sidebar**: Interactive quick-reference sidebar to easily insert common regex tokens (`\d`, `\w`, etc.) at the cursor position.

### Fixed
- **JSON ↔ YAML Converter**: Fixed parsing errors (`Invalid key:value format`) when dealing with complex YAML structures (like multiline strings and nested arrays/objects) by replacing the custom parser with the robust `js-yaml` library (included offline).

---

## [0.2] - 2026-07-27

### 🚀 Major UI Overhaul & 10 New Tools

Complete navigation redesign and significant tool expansion — from 15 to 25 developer utilities.

### Added

- **Navigation — Command Palette**
  - Replaced fixed sidebar with a compact top navigation bar (56px, glassmorphism blur)
  - Introduced a centered Command Palette overlay (inspired by VS Code / Linear / Raycast)
  - Keyboard-driven workflow: `Ctrl+K` to open, `↑↓` to navigate, `Enter` to select, `Escape` to dismiss
  - Fuzzy search across all tools with real-time filtering
  - Breadcrumb trail in the top bar when a tool is active
  - Full-width content area — no permanent sidebar consuming horizontal space

- **New Tools (10)**
  - 🔀 **JSON ↔ YAML Converter** — bidirectional conversion with built-in mini YAML parser/serializer (no external dependencies)
  - ✨ **SQL Formatter** — format, beautify & minify SQL queries with keyword casing and configurable indentation
  - ⏰ **Cron Expression Parser** — human-readable cron descriptions, next-10-runs calculator, visual field builder & common presets
  - 🔑 **Password Generator** — cryptographically secure (`crypto.getRandomValues`), configurable charset, entropy meter, bulk generation
  - 🔗 **HTML Entity Encoder/Decoder** — named & numeric entity support, encoding mode toggle, common entity reference table
  - 📝 **String Case Converter** — real-time conversion across 13 formats (camelCase, snake_case, kebab-case, PascalCase, SCREAMING_SNAKE, dot.case, path/case, Title Case, etc.)
  - 🎨 **CSS Gradient Generator** — visual builder for linear/radial/conic gradients, adjustable color stops, preset gallery, random gradient, live CSS output
  - 🆔 **Placeholder Image Generator** — customizable SVG placeholders with dimension presets, color pickers, text overlay, PNG/SVG export
  - 🔐 **Chmod Calculator** — numeric ↔ symbolic permission conversion, interactive 3×3 checkbox grid (Owner/Group/Others × rwx), common presets, command output
  - ✨ **Code Snippet Beautifier** — Carbon-style code screenshot tool with 6 themes, 14 languages, macOS window chrome, customizable padding/radius, PNG export via Canvas

### Changed

- **Layout architecture**: migrated from a fixed 260px left sidebar to a top-bar + on-demand command palette model, reclaiming 100% viewport width for tool content
- **CSS design system**: rewrote `style.css` to support the new layout — added command palette styles, topbar component, range input theming, responsive breakpoints for the overlay
- **App controller** (`app.js`): refactored tool navigation from sidebar click handlers to a full command palette system with keyboard navigation, focus management, and filtered item tracking
- **Tool count stat** on welcome screen updated from 15 → 25
- **Version identifier** updated from `v0.0.1` → `v0.2`

### Fixed

- Hardcoded hex color values in Cron Parser error styles replaced with CSS variable references (`var(--accent-danger)`, `rgba()` fallbacks) for correct rendering in both dark and light themes

### Security

- All 10 new tools run entirely client-side — zero network requests, zero data exfiltration
- Password Generator uses the Web Crypto API (`crypto.getRandomValues()`) for cryptographically secure randomness

---

## [0.1] - 2026-07-26

### 🎉 Initial Release

First public release of DevTools Hub — a collection of 15 developer tools running 100% client-side.

### Added

- **Core & UI**
  - Linear/Vercel-inspired professional Design System
  - Global Light / Dark mode switcher with `localStorage` persistence
  - Crisp, thin-line SVG icons replacing all emojis across the UI
  - Sidebar navigation with search (Ctrl+K)
  - Hash-based routing (SPA-like experience)
  - Mobile responsive layout
  - Toast notifications & clipboard utilities

- **Tools (15)**
  - 📋 JSON Formatter — format, validate, minify & tree-view
  - 🔐 Base64 Encode/Decode — UTF-8 support, URL-safe mode
  - 🔗 URL Encode/Decode — encode/decode + URL parser
  - 🔑 Hash Generator — MD5, SHA-1, SHA-256, SHA-512
  - 🧪 Regex Tester — real-time matching & highlighting
  - 🎨 Color Picker — HEX/RGB/HSL converter + WCAG contrast
  - 📝 Lorem Ipsum — paragraph/sentence/word generator
  - ⏰ Timestamp Converter — Unix ↔ human-readable dates
  - 🎫 JWT Decoder — decode header, payload & expiration check
  - 🔍 Diff Checker — LCS-based side-by-side text comparison
  - 📖 Markdown Preview — live editor with instant preview
  - 🆔 UUID Generator — bulk UUID v4 generation
  - 🔢 Text Counter — word/char/sentence stats + case converters
  - 📐 CSS Unit Converter — px, rem, em, %, vw, vh, pt
  - 🔢 Number Base Converter — decimal, binary, octal, hex

- **Docs**
  - README with badges, tool catalog & contribution guide
  - MIT License
  - CHANGELOG (this file)

### Changed
- Removed GSAP and heavy 3D background scripts to achieve absolute zero-dependencies and improve rendering performance.
- Flattened tool cards and removed heavy box-shadows / glowing gradients for a cleaner, engineering-focused look.
- Fixed layout parsing bugs and right-shift overflow issues on `main-content`.

### Security
- Zero external API calls — all processing happens in-browser
- No cookies, tracking, or data collection
- No user accounts or authentication required

---

[0.7.1]: https://github.com/gbao86/DevTools-Hub/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/gbao86/DevTools-Hub/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/gbao86/DevTools-Hub/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/gbao86/DevTools-Hub/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/gbao86/DevTools-Hub/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/gbao86/DevTools-Hub/compare/v0.3...v0.3.1
[0.3]: https://github.com/gbao86/DevTools-Hub/compare/v0.2.1...v0.3
[0.2.1]: https://github.com/gbao86/DevTools-Hub/compare/v0.2...v0.2.1
[0.2]: https://github.com/gbao86/DevTools-Hub/compare/v0.1...v0.2
[0.1]: https://github.com/gbao86/DevTools-Hub/releases/tag/v0.1
