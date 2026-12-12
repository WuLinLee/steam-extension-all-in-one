// ==UserScript==
// @name        ！！！！！！！！Steam++！！！！！！！！
// @namespace   https://github.com/WuLinLee/steam-extension-all-in-one/
// @updateURL    https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @downloadURL  https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @version      2.21
// @description  steam++
// @author         AI服务人类
// @license      No general license · Remixed & AI‑refactored derivative work, non‑commercial study & personal‑use only
// @match        *://store.steampowered.com/app/*
// @match        *://store.steampowered.com/wishlist/*
// @match        https://steamcommunity.com/*
// @match        *://store.steampowered.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @connect      augmentedsteam.com
// @connect      bartervg.com
// @connect      steampy.com
// @connect      store.steampowered.com
// @connect      howlongtobeat.com
// @run-at       document-end
// ==/UserScript==
/*不会写代码没精力维护*/


/*team‑Extension‑All‑in‑One
A userscript (Tampermonkey / Violentmonkey) that adds various quality‑of‑life improvements for the Steam web store and community pages.

⚠️ Important Notice, Copyright & Disclaimer
This is a remixed, derivative work, NOT fully original code.

This project aggregates feature ideas, code snippets and implementation logic from multiple publicly released, third‑party userscripts shared online. Large‑scale restructuring, code refactoring, logic rearrangement, and partial rewriting were performed with the assistance of AI tools, followed by manual tweaks and debugging.

No global open‑source license is granted for the entire repository. I cannot verify that every segment of code contained here carries explicit, redistributable permission from its original creator. No MIT, GPL, CC0 or any other public‑license terms apply to the project as a whole.
Portions of code newly written or significantly transformed by me are shared for reference only; you may not treat the whole repository as open‑source.
This project is made available solely for non‑commercial, personal‑use and educational purposes. Commercial usage, paid distribution, bundling into paid software or services is prohibited.
The script is provided AS‑IS, without warranty of any kind, either expressed or implied. There is no guarantee of compatibility, stability, safety or compliance with Steam’s Terms of Service.
You use this userscript entirely at your own risk. I take no responsibility for, and shall not be liable for, any account restrictions, bans, data loss, page breakage, or any other direct or indirect harm caused by running this script.
If you are the original author of any source code, algorithm, or distinct functional implementation included in this work, and you do not wish your work to appear here, please open a GitHub Issue with sufficient identifying information. I will make reasonable efforts to locate and remove the relevant code segments promptly.
Forking this repository is permitted for your own private backup, but you must not re‑publish, redistribute, or apply any formal open‑source license to your forked copy, to avoid misleading others into believing all code is freely relicensable.
本油猴脚本属于衍生混改作品，并非全部为从零原创。

本项目搜集整合了互联网上多个公开第三方用户脚本的功能思路、代码片段与实现逻辑， 使用AI工具完成了大规模结构调整、代码重构、逻辑重排、改写生成，之后经过人工调整与调试。

整个仓库不存在全局开源许可证：无法核验每一段代码都拥有可二次公开发布的完整授权， 整个项目不适用 MIT、GPL、CC0 等任何标准开源协议。
仅由我新增或深度改写的部分可作为学习参考，不能视作全项目开源。
本项目仅限非商业、个人自用、学习研究，禁止商用、付费分发、打包进收费产品。
脚本按现状原样提供，不作任何稳定性、安全性、合规性担保，不保证遵守Steam平台用户协议。
所有使用风险由使用者自行承担，作者不对账号限制、封禁、页面异常、数据问题等任何后果负责。
如果您是任意一段原始代码、独有功能实现的原作者，不希望成果被收录，请提交 GitHub Issue， 附带能够定位对应代码的信息，我会尽力排查并移除相关内容。
允许Fork做私人备份，但禁止把Fork后的仓库重新公开发布、擅自套上开源协议， 避免误导他人以为全部代码可以随意再分发。
📦 Installation
Install a userscript manager: Tampermonkey, Violentmonkey, or Greasemonkey.
Open the raw link of steam‑all‑in‑one.user.js
Your userscript manager will pop up an installation prompt.
Confirm install.
Auto‑update is enabled if @updateURL is correctly set inside the script header.

📝 Changelog
Version number will be incremented on each functional update or bug fix. No compatibility is guaranteed between different versions.

📮 Feedback & Issues
Bug reports, feature suggestions are welcome via GitHub Issues.
Requests to remove copyrighted material will be prioritized.
steam-extension-all-in-one */

(function() {
    'use strict';
    if (!location.href.includes("/wishlist/")) return;
    const DEFAULT_COUNTRY = 'cn';
    const CURRENCY_SYMBOLS = {
        'CNY': '¥', 'JPY': '¥', 'TRY': 'TL', 'USD': '$', 'HKD': 'HK$',
    };
    const getSymbol = cur => CURRENCY_SYMBOLS[cur] || cur;
    const formatPrice = (amount, currency) => {
        if (amount == null || isNaN(amount)) return '?';
        const sym = getSymbol(currency);
        return (currency === 'JPY') ? sym + Math.round(amount) : sym + amount.toFixed(2);
    };
    let currentCountry = DEFAULT_COUNTRY;
    function fetchPrices(apps, subs, bundles, country) {
        const data = {
            country,
            apps: apps.map(Number).filter(n => !isNaN(n)),
            subs: subs.map(Number).filter(n => !isNaN(n)),
            bundles: bundles.map(Number).filter(n => !isNaN(n)),
            voucher: true,
            shops: [61]
        };
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                url: location.protocol + "//api.augmentedsteam.com/prices/v2",
                data: JSON.stringify(data),
                onload: function (response) {
                    if (response.status === 200) {
                        try { resolve(JSON.parse(response.responseText)); }
                        catch (e) { reject(new Error('JSON 解析失败')); }
                    } else reject(new Error(`HTTP ${response.status}`));
                },
                onerror: () => reject(new Error('网络错误')),
                ontimeout: () => reject(new Error('请求超时')),
                timeout: 15000
            });
        });
    }
    function createRefreshButton() {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'shc-refresh';
        button.title = '刷新中国区史低价格';
        button.setAttribute('aria-label', '刷新中国区史低价格');
        button.innerHTML = '<span class="shc-refresh-icon" aria-hidden="true"></span>';
        button.addEventListener('click', refreshWishlistPrices);
        return button;
    }

    function createPriceElement(info) {
        const lowest = info.lowest;
        const dateStr = new Date(lowest.timestamp).toLocaleDateString();
        const lowPriceStr = formatPrice(lowest.price.amount, lowest.price.currency);
        const discount = lowest.cut ? '-' + lowest.cut + '%' : '';
        const div = document.createElement('div');
        div.className = 'game_lowest_price';
        div.innerHTML = `
            史低 <span style="font-size:14px; color:#acf;">${lowPriceStr}</span> ${discount} <span style="font-size:14px; color:#acf;">(${dateStr})</span>
        `;
        return div;
    }
    let wishlistPricesCache = {};
    let allLoadedIds = new Set();
    let pendingIds = new Set();
    let pendingTimer = null;
    function initWishlist() {
        const rows = document.querySelectorAll('div[data-index]');
        if (rows.length === 0) {
            setTimeout(initWishlist, 500);
            return;
        }
        if (!document.getElementById('wishlist-country-controls')) {
            const controls = document.createElement('div');
            controls.id = 'wishlist-country-controls';
            controls.style.cssText = 'position:fixed; top:10px; right:10px; z-index:9999;';
            controls.appendChild(createRefreshButton());
            document.body.appendChild(controls);
        }
        fetchAndUpdateWishlist();
        const observer = new MutationObserver(() => {
            clearTimeout(pendingTimer);
            pendingTimer = setTimeout(() => {
                checkAndRequestNew();
                restoreMissingFromCache();
            }, 300);
        });
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'data-index'] });
    }
    function checkAndRequestNew() {
        const rows = document.querySelectorAll('div[data-index]');
        const neededApp = [], neededSub = [], neededBundle = [];
        rows.forEach(row => {
            const link = row.querySelector('a[href*="/app/"], a[href*="/sub/"], a[href*="/bundle/"]');
            if (!link) return;
            const match = link.href.match(/(app|sub|bundle)\/(\d+)/);
            if (!match) return;
            const type = match[1], id = match[2];
            const key = `${type}/${id}`;
            if (!allLoadedIds.has(key) && !pendingIds.has(key)) {
                pendingIds.add(key);
                if (type === 'app') neededApp.push(id);
                else if (type === 'sub') neededSub.push(id);
                else neededBundle.push(id);
            }
        });
        if (neededApp.length + neededSub.length + neededBundle.length > 0) {
            requestNewIds(neededApp, neededSub, neededBundle);
        }
    }
    async function requestNewIds(apps, subs, bundles) {
        try {
            const data = await fetchPrices(apps, subs, bundles, currentCountry);
            const prices = data.prices || {};
            Object.assign(wishlistPricesCache, prices);
            apps.forEach(id => allLoadedIds.add('app/' + id));
            subs.forEach(id => allLoadedIds.add('sub/' + id));
            bundles.forEach(id => allLoadedIds.add('bundle/' + id));
            updateVisibleRows();
        } catch (e) {
            // 请求失败时不标记为已加载，后续更新可以重试。
        } finally {
            apps.forEach(id => pendingIds.delete('app/' + id));
            subs.forEach(id => pendingIds.delete('sub/' + id));
            bundles.forEach(id => pendingIds.delete('bundle/' + id));
        }
    }
    async function fetchAndUpdateWishlist() {
        const rows = document.querySelectorAll('div[data-index]');
        if (rows.length === 0) return;
        const appIds = [], subIds = [], bundleIds = [];
        rows.forEach(row => {
            const link = row.querySelector('a[href*="/app/"], a[href*="/sub/"], a[href*="/bundle/"]');
            if (!link) return;
            const match = link.href.match(/(app|sub|bundle)\/(\d+)/);
            if (!match) return;
            const type = match[1], id = match[2];
            const key = `${type}/${id}`;
            if (!allLoadedIds.has(key) && !pendingIds.has(key)) {
                pendingIds.add(key);
                if (type === 'app') appIds.push(id);
                else if (type === 'sub') subIds.push(id);
                else bundleIds.push(id);
            }
        });
        if (appIds.length + subIds.length + bundleIds.length === 0) return;
        const progress = getProgressDiv();
        progress.style.display = 'block';
        progress.textContent = '正在更新...';
        try {
            const data = await fetchPrices(appIds, subIds, bundleIds, currentCountry);
            const prices = data.prices || {};
            Object.assign(wishlistPricesCache, prices);
            appIds.forEach(id => allLoadedIds.add('app/' + id));
            subIds.forEach(id => allLoadedIds.add('sub/' + id));
            bundleIds.forEach(id => allLoadedIds.add('bundle/' + id));
            updateVisibleRows();
            progress.textContent = '更新完成';
            setTimeout(() => { progress.style.display = 'none'; }, 2000);
        } catch (e) {
            progress.textContent = '更新失败';
            setTimeout(() => { progress.style.display = 'none'; }, 3000);
        } finally {
            appIds.forEach(id => pendingIds.delete('app/' + id));
            subIds.forEach(id => pendingIds.delete('sub/' + id));
            bundleIds.forEach(id => pendingIds.delete('bundle/' + id));
        }
    }
    function updateVisibleRows() {
        const rows = document.querySelectorAll('div[data-index]');
        rows.forEach(row => {
            const link = row.querySelector('a[href*="/app/"], a[href*="/sub/"], a[href*="/bundle/"]');
            if (!link) return;
            const match = link.href.match(/(app|sub|bundle)\/(\d+)/);
            if (!match) return;
            const key = `${match[1]}/${match[2]}`;
            const info = wishlistPricesCache[key];
            if (!info || !info.lowest || !info.lowest.price) return;
            const old = row.querySelector('.game_lowest_price');
            if (old) old.remove();
            const div = createPriceElement(info);
            div.style.cssText = 'font-size:12px; color:#acf; display:inline-block; margin-left:auto; padding-left:12px; flex-shrink:0; vertical-align:middle; white-space:nowrap;';
            const targetContainer = row.querySelector('div.lZzQoZsDjew-');
            if (targetContainer) {
                targetContainer.appendChild(div);
            } else {
                const bottomContainer = row.querySelector('div.E4PXslhR-fI-');
                if (bottomContainer) {
                    const blueBtn = bottomContainer.querySelector('div[style*="PY查价"]');
                    if (blueBtn) {
                        blueBtn.insertAdjacentElement('afterend', div);
                    } else {
                        bottomContainer.appendChild(div);
                    }
                } else {
                    row.insertBefore(div, row.firstChild);
                }
            }
        });
    }
    function restoreMissingFromCache() {
        const rows = document.querySelectorAll('div[data-index]');
        rows.forEach(row => {
            if (row.querySelector('.game_lowest_price')) return;
            const link = row.querySelector('a[href*="/app/"], a[href*="/sub/"], a[href*="/bundle/"]');
            if (!link) return;
            const match = link.href.match(/(app|sub|bundle)\/(\d+)/);
            if (!match) return;
            const key = `${match[1]}/${match[2]}`;
            const info = wishlistPricesCache[key];
            if (info && info.lowest && info.lowest.price) {
                const div = createPriceElement(info);
                div.style.cssText = 'font-size:12px; color:#acf; display:inline-block; margin-left:auto; padding-left:12px; flex-shrink:0; vertical-align:middle; white-space:nowrap;';
                const targetContainer = row.querySelector('div.lZzQoZsDjew-');
                if (targetContainer) {
                    targetContainer.appendChild(div);
                } else {
                    const bottomContainer = row.querySelector('div.E4PXslhR-fI-');
                    if (bottomContainer) {
                        bottomContainer.appendChild(div);
                    } else {
                        row.insertBefore(div, row.firstChild);
                    }
                }
            }
        });
    }
    function refreshWishlistPrices() {
        currentCountry = 'cn';
        allLoadedIds.clear();
        pendingIds.clear();
        wishlistPricesCache = {};
        document.querySelectorAll('.game_lowest_price').forEach(el => el.remove());
        fetchAndUpdateWishlist();
    }

    function getProgressDiv() {
        let div = document.getElementById('wishlist-progress');
        if (!div) {
            div = document.createElement('div');
            div.id = 'wishlist-progress';
            div.style.cssText = 'position:fixed; top:50px; right:10px; z-index:9999; background:rgba(26,30,36,0.95); border:1px solid rgba(255,255,255,0.15); border-radius:6px; padding:5px 10px; font-size:12px; color:#e2e8f0; display:none;';
            document.body.appendChild(div);
        }
        return div;
    }
    GM_addStyle(`
        .shc-refresh { display:flex; align-items:center; justify-content:center; width:28px; height:28px; padding:0; background:transparent; border:0; border-radius:4px; cursor:pointer; }
.shc-refresh:hover { background:rgba(143,152,160,.10); }
.shc-refresh-icon { display:block; width:18px; height:18px; background:#8f98a0; -webkit-mask:url("https://cdn.fastly.steamstatic.com/store/labs/diving_bell/refresh.svg") center / contain no-repeat; mask:url("https://cdn.fastly.steamstatic.com/store/labs/diving_bell/refresh.svg") center / contain no-repeat; }
        .game_lowest_price { word-break: keep-all; }
    `);
    initWishlist();
})();

(function() {
    'use strict';
    const FA_BUNDLE_CACHE_KEY = 'fa_bundle_cache';
    const FA_BUNDLE_CACHE_KEY_TIME = 'fa_bundle_cache_time';
    const FA_BUNDLE_CACHE_TTL = 48 * 60 * 60 * 1000;
    let faBundleData = null;
    let faBundleLoading = false;
    function getBundleCount(appId) {
        if (!faBundleData || !appId) return 0;
        var entry = faBundleData[String(appId)];
        return entry ? (entry.bundles || 0) : 0;
    }
    function faLoadBundleData() {
        if (faBundleData || faBundleLoading) return;
        faBundleLoading = true;
        var cached = GM_getValue(FA_BUNDLE_CACHE_KEY, null);
        var cachedTime = GM_getValue(FA_BUNDLE_CACHE_KEY_TIME, 0);
        if (cached && (Date.now() - cachedTime < FA_BUNDLE_CACHE_TTL)) {
            faBundleData = cached;
            faBundleLoading = false;
            console.log('[Bundle] 缓存命中: ' + Object.keys(cached).length + ' 条记录');
            scanCards();
            return;
        }
        GM_xmlhttpRequest({
            method: 'GET',
            url: 'https://bartervg.com/browse/bundles/json/',
            timeout: 30000,
            onload: function(r) {
                try {
                    var json = JSON.parse(r.responseText);
                    if (Object.keys(json).length < 7000) {
                        console.warn('[Bundle] 数据 sanity check 失败');
                        return;
                    }
                    faBundleData = json;
                    GM_setValue(FA_BUNDLE_CACHE_KEY, json);
                    GM_setValue(FA_BUNDLE_CACHE_KEY_TIME, Date.now());
                    console.log('[Bundle] 数据加载完成: ' + Object.keys(json).length + ' 条记录');
                    scanCards();
                } catch(e) {
                    console.warn('[Bundle] 数据解析失败:', e);
                } finally {
                    faBundleLoading = false;
                }
            },
            onerror: function() {
                console.warn('[Bundle] 数据获取失败（网络错误）');
                faBundleLoading = false;
            },
            ontimeout: function() {
                console.warn('[Bundle] 数据获取超时');
                faBundleLoading = false;
            }
        });
    }
    function getAppIdFromNode(node) {
        if (!node || !node.getAttribute) return null;
        var ds = node.getAttribute('data-ds-appid');
        if (ds) return ds.split(',')[0].trim();
        var dai = node.getAttribute('data-app-id');
        if (dai) return dai.split(',')[0].trim();

        var href = node.href || node.getAttribute('href') || '';
        if (!/\/app\/\d+/.test(href) && node.querySelector) {
            var appLink = node.querySelector('a[href*="/app/"]');
            if (appLink) href = appLink.href || appLink.getAttribute('href') || '';
        }
        var m = /\/app\/(\d+)/.exec(href);
        return m ? m[1] : null;
    }
        GM_addStyle(`
        .fa-bundle-detail-flag {
            display: inline-block;
            position: static;
            margin-left: 10px;
            padding: 1px 6px;
            font-size: 11px;
            font-weight: 700;
            border-radius: 3px;
            background: #f59e0b;
            color: #fff;
            vertical-align: middle;
            white-space: nowrap;
        }
        .fa-bundle-flag {
            position: absolute;
            right: 0;
            top: 0;
            padding: 1px 6px;
            font-size: 11px;
            font-weight: 700;
            border-radius: 0 0 0 3px;
            background: #f59e0b;
            color: #fff;
            z-index: 10;
            white-space: nowrap;
            pointer-events: none;
        }
    `);
       function addBundleFlag(node) {
        if (!node) return;
        if (node.querySelector('.fa-bundle-flag')) return;
        var appid = getAppIdFromNode(node);
        if (!appid) return;
        var count = getBundleCount(Number(appid));
        if (count === 0) return;
        // 挂到图片容器上，不动整张卡片，避免撑长布局
        var mountTarget = node.querySelector('.capsule_image_ctn')
                       || node.querySelector('.capsule')
                       || node;
        if (getComputedStyle(mountTarget).position === 'static') {
            mountTarget.style.position = 'relative';
        }
        var flag = document.createElement('div');
        flag.className = 'fa-bundle-flag';
        flag.textContent = '进过' + count + '包';
        flag.title = '此游戏曾出现在 ' + count + ' 个 bundle 中（数据来源: Barter.vg）';
        mountTarget.appendChild(flag);
    }
    function addDetailBundleFlag() {
        // 详情页只使用当前 URL 的 AppID，并且只挂到第一个普通游戏购买框。
        // 不会把标记加到下面的 Bundle 购买框或推荐游戏上。
        var match = location.pathname.match(/^\/app\/([0-9]+)/);
        if (!match) return;
        var count = getBundleCount(match[1]);
        if (!count) return;

        var title = document.querySelector('.game_area_purchase_game h2.title');
        if (!title) return;

        var flag = title.querySelector(':scope > .fa-bundle-detail-flag');
        if (!flag) {
            flag = document.createElement('span');
            flag.className = 'fa-bundle-detail-flag';
            flag.title = '此游戏曾出现在 ' + count + ' 个 bundle 中（数据来源: Barter.vg）';
        }
        flag.textContent = '进过' + count + '包';

        // 有史低文字时紧跟史低；没有时放在普通购买框标题末尾。
        var lowest = title.querySelector(':scope > .fa-single-page-lowest');
        if (lowest) {
            lowest.insertAdjacentElement('afterend', flag);
        } else {
            title.appendChild(flag);
        }
    }

    function isExcludedBundleArea(node) {
        if (!node || !node.closest) return false;
        if (node.closest([
            '.game_area_points_shop',
            '#game_area_points_shop',
            '.points_shop',
            '[id*="points_shop"]',
            '[class*="points_shop"]',
            '.home_marketing_message',
            '.game_area_news',
            '#game_area_news',
            '.game_area_announcements',
            '#game_area_announcements'
        ].join(','))) return true;

        // Steam 有些区域没有稳定的 class/id；再检查最近几层容器自己的标题。
        var parent = node;
        for (var i = 0; parent && i < 5; i++, parent = parent.parentElement) {
            var heading = parent.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > .block_title, :scope > .section_title');
            if (heading && /points?\s*shop|点数商店|近期活动|活动与公告|公告|news|announcements/i.test(heading.textContent || '')) {
                return true;
            }
        }
        return false;
    }

    // 恢复原来的通用识别，同时补充 Steam 首页主推/推荐区的官方卡片容器。
    // 不再把 .bundle_package_item 这种整行容器当作封面卡片，避免角标脱离图片。
    var CARD_SELECTOR = [
        '[data-ds-appid]',
        'a[href*="/app/"]',
        '.store_main_capsule',
        '.home_area_spotlight',
        '.home_content_item',
        '.home_content.single > .gamelink',
        '.curator_giant_capsule',
        '.similar_grid_item'
    ].join(',');

    function scanCards() {
        addDetailBundleFlag();
        document.querySelectorAll(CARD_SELECTOR).forEach(function(el) {
            if (isExcludedBundleArea(el)) return;
            if (el.tagName === 'A' && !el.querySelector('img')) return;
            // 数据晚于卡片加载时，后续扫描仍会尝试补上标记。
            addBundleFlag(el);
            if (el.querySelector('.fa-bundle-flag')) el.dataset.faBundleScanned = '1';
        });
    }

    var scanTimer = null;
    function scheduleScan() {
        if (scanTimer) clearTimeout(scanTimer);
        scanTimer = setTimeout(scanCards, 300);
    }
    function init() {
        faLoadBundleData();
        setTimeout(scanCards, 500);
        setTimeout(scanCards, 1500);
        setTimeout(scanCards, 3000);
        var observer = new MutationObserver(function(mutations) {
            var needScan = false;
            for (var i = 0; i < mutations.length; i++) {
                if (mutations[i].addedNodes.length > 0) {
                    needScan = true;
                    break;
                }
            }
            if (needScan) scheduleScan();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

(function() {
    'use strict';
    const m = location.href.match(/(app|bundle|sub)\/(\d+)/);
    if (!m) return;
    const type = m[1];
    const id = m[2];
    const SYM = { CNY: '¥', JPY: '¥', TRY: 'TL', USD: '$', HKD: 'HK$' };
    const fmt = (v, c) => (v == null || isNaN(v)) ? '?' : ((c === 'JPY' ? SYM[c] + Math.round(v) : SYM[c] + v.toFixed(2)));
    function api(apps, subs, bundles) {
        const data = { country: 'cn', apps: apps.map(Number).filter(Boolean), subs: subs.map(Number).filter(Boolean), bundles: bundles.map(Number).filter(Boolean), voucher: true, shops: [61] };
        return new Promise((ok, fail) => {
            GM_xmlhttpRequest({
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                url: location.protocol + '//api.augmentedsteam.com/prices/v2',
                data: JSON.stringify(data),
                onload: r => r.status === 200 ? (() => { try { ok(JSON.parse(r.responseText)); } catch(e) { fail(e); } })() : fail(new Error(r.status)),
                onerror: fail
            });
        });
    }
    function waitTitle(cb) {
        const check = () => {
            const title = document.querySelector('h2.title') || document.querySelector('h2[id$="_title"]');
            if (title) { cb(title); return true; }
            return false;
        };
        if (check()) return;
        const iv = setInterval(() => { if (check()) clearInterval(iv); }, 300);
        setTimeout(() => clearInterval(iv), 10000);
    }
    async function insert(title) {
        const apps = type === 'app' ? [id] : [];
        const subs = type === 'sub' ? [id] : [];
        const bundles = type === 'bundle' ? [id] : [];
        try {
            const resp = await api(apps, subs, bundles);
            const info = (resp.prices || {})[type + '/' + id];
            if (!info || !info.lowest || !info.lowest.price) return;
            const l = info.lowest;
            const date = new Date(l.timestamp).toLocaleDateString();
            const price = fmt(l.price.amount, l.price.currency);
            const disc = l.cut ? '-' + l.cut + '%' : '';
            const span = document.createElement('span');
            span.style.cssText = 'display:inline-block;margin-left:15px;font-size:14px;color:#acf;white-space:nowrap;vertical-align:middle;';
            span.textContent = `史低 ${price} ${disc} (${date})`;
            title.appendChild(span);
        } catch(e) { }
    }
    waitTitle(insert);
})();

(function() {
    'use strict';
    function getAppId() {
        const match = /\/app\/(\d+)/.exec(location.pathname);
        return match ? match[1] : null;
    }
    async function fetchAppDetails(appid) {
        try {
            const res = await fetch(`/api/appdetails?appids=${encodeURIComponent(appid)}&l=english&filters=basic`);
            if (!res.ok) return null;
            const json = await res.json();
            const entry = json && json[appid];
            if (!entry || !entry.success || !entry.data) return null;
            const data = entry.data;
            const full = data.fullgame && data.fullgame.appid && data.fullgame.name
                ? { appid: String(data.fullgame.appid), name: String(data.fullgame.name).trim() }
                : null;
            return {
                name: data.name ? String(data.name).trim() : null,
                type: data.type ? String(data.type) : null,
                fullgame: full && full.name ? full : null,
            };
        } catch (e) {
            return null;
        }
    }
    function getGameTitle() {
        const selectors = ['.apphub_AppName', '#appHubAppName', 'div.apphub_AppName'];
        for (const sel of selectors) {
            const el = document.querySelector(sel);
            if (el && el.textContent && el.textContent.trim()) {
                return el.textContent.trim();
            }
        }
        const og = document.querySelector('meta[property="og:title"]');
        if (og && og.content) return og.content.trim();
        return null;
    }
    function createButton(text, href, id, marginRight) {
        const btn = document.createElement('a');
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
        btn.href = href;
        btn.id = id;
        btn.style.cssText = `
            display: inline-block;
            border: none;
            padding: 4px 12px;
            border-radius: 2px;
            cursor: pointer;
            text-decoration: none !important;
            font-size: 13px;
            line-height: 16px;
            font-weight: 400;
            color: #acf !important;
            background: rgba(103, 193, 245, 0.2);
            margin-right: ${marginRight || '0'};
            vertical-align: middle;
            flex-shrink: 0;
        `;
        btn.textContent = text;
        btn.addEventListener('mouseenter', () => {
            btn.style.color = '#ffffff !important';
            btn.style.background = 'linear-gradient(to right, #67c1f5 0%, #417a9b 60%)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.color = '#acf !important';
            btn.style.background = 'rgba(103, 193, 245, 0.2)';
        });
        return btn;
    }
    function waitForPurchaseArea() {
        const findTarget = () => document.querySelector('div.game_area_purchase_game')
            || document.querySelector('div.notice_box_content');
        const existing = findTarget();
        if (existing) return Promise.resolve(existing);

        return new Promise(resolve => {
            const observer = new MutationObserver(() => {
                const target = findTarget();
                if (!target) return;
                observer.disconnect();
                clearTimeout(timer);
                resolve(target);
            });
            const timer = setTimeout(() => {
                observer.disconnect();
                resolve(null);
            }, 9000);
            observer.observe(document.body, { childList: true, subtree: true });
        });
    }

    function cleanHltbName(value) {
        return String(value || '')
            .replace(/[’']s\b/gi, '')
            .replace(/[™®©]/g, '')
            .replace(/[-:_]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }
    function normalizeHltbName(value) {
        return cleanHltbName(value).toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }
    function getSteamSlugName() {
        const match = location.pathname.match(/^\/app\/\d+\/([^/]+)/i);
        if (!match) return null;
        try {
            return decodeURIComponent(match[1]).replace(/_/g, ' ');
        } catch (e) {
            return match[1].replace(/_/g, ' ');
        }
    }
    // Watt Toolkit 在启用脚本时会把 local.steampp.net 写入 Hosts，
    // 由本机 HTTPS 反向代理处理 requestType=xhr，再由其 HttpClient 请求 HLTB。
    // 这样不要求 howlongtobeat.com 本身进入 Hosts 加速清单或注入脚本。
    async function hltbRequest(method, url, body, headers) {
        const target = new URL(url, HLTB_ORIGIN);
        if (target.origin !== HLTB_ORIGIN) {
            throw new Error('已阻止非 HLTB 同源请求');
        }
        if (!['GET', 'POST'].includes(String(method).toUpperCase())) {
            throw new Error('HLTB 代理仅支持 GET / POST');
        }

        const proxyHeaders = { requestType: 'xhr' };
        for (const [name, value] of Object.entries(headers || {})) {
            if (String(name).toLowerCase() === 'content-type') {
                // 本地代理从请求自身的 Content-Type 读取上游请求体类型。
                proxyHeaders['Content-Type'] = value;
            } else {
                // Watt Toolkit 只转发带 -steamtool 后缀的自定义请求头。
                proxyHeaders[name + '-steamtool'] = value;
            }
        }
        if (!Object.keys(proxyHeaders).some(name => name.toLowerCase() === 'referer-steamtool')) {
            proxyHeaders['Referer-steamtool'] = HLTB_HOME;
        }
        if (!Object.keys(proxyHeaders).some(name => name.toLowerCase() === 'origin-steamtool')) {
            proxyHeaders['Origin-steamtool'] = HLTB_ORIGIN;
        }

        const proxyUrl = 'https://local.steampp.net/?request=' + encodeURIComponent(target.href);
        let response;
        try {
            response = await window.fetch(proxyUrl, {
                method: String(method).toUpperCase(),
                headers: proxyHeaders,
                body: body || undefined,
                mode: 'cors',
                credentials: 'omit',
                cache: 'no-store',
                redirect: 'follow'
            });
        } catch (e) {
            const error = new Error('Watt Toolkit 本地请求代理不可用：' +
                (e && e.message ? e.message : '网络错误') +
                '。请确认加速服务正在运行且内置脚本已启用。');
            error.cause = e;
            throw error;
        }

        const text = await response.text();
        if (!response.ok) {
            const error = new Error('HLTB 请求经 Watt Toolkit 代理失败（本地 HTTP ' +
                response.status + '）' + (text ? '：' + text.slice(0, 180) : ''));
            error.status = response.status;
            error.responseText = text.slice(0, 300);
            error.finalUrl = target.href;
            throw error;
        }
        return {
            status: response.status,
            text,
            headers: response.headers,
            finalUrl: target.href
        };
    }

    const HLTB_ORIGIN = 'https://howlongtobeat.com';
    const HLTB_HOME = HLTB_ORIGIN + '/';
    const HLTB_SEARCH_PATHS = [
        '/api/search/site',
        '/api/search',
        '/api/finder',
        '/api/find',
        '/api/bleed',
        '/api/s'
    ];

    function parseHltbAuth(response) {
        const text = String(response && response.text || '').replace(/^\uFEFF/, '').trim();
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            const titleMatch = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
            const pageTitle = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim().slice(0, 100) : '';
            const contentType = response && response.headers && response.headers.get
                ? response.headers.get('content-type') || ''
                : '';
            const error = new Error(
                'HLTB 认证接口没有返回 JSON' +
                (response && response.status ? '（HTTP ' + response.status + '）' : '') +
                (contentType ? '；类型=' + contentType : '') +
                (pageTitle ? '；页面=' + pageTitle : '') +
                (response && response.finalUrl ? '；地址=' + response.finalUrl : '')
            );
            error.code = 'HLTB_AUTH_NON_JSON';
            throw error;
        }
        if (!data || typeof data !== 'object' || typeof data.token !== 'string' || !data.token) {
            throw new Error('HLTB 未返回有效搜索凭证');
        }

        let hpKey = typeof data.hpKey === 'string' ? data.hpKey : null;
        let hpVal = typeof data.hpVal === 'string' ? data.hpVal : null;
        for (const [name, value] of Object.entries(data)) {
            if (typeof value !== 'string') continue;
            const lower = name.toLowerCase();
            if (!hpKey && lower.includes('key') && lower !== 'token') hpKey = value;
            else if (!hpVal && lower.includes('val')) hpVal = value;
        }
        return { token: data.token, hpKey, hpVal };
    }

    async function fetchHltbAuth(searchPath) {
        const response = await hltbRequest(
            'GET',
            HLTB_ORIGIN + searchPath + '/init?t=' + Date.now(),
            null,
            {
                'Accept': 'application/json'
            }
        );
        return parseHltbAuth(response);
    }

    function buildHltbSearchBody(title, auth) {
        const payload = {
            searchType: 'games',
            searchTerms: String(title || '').split(/\s+/).filter(Boolean),
            searchPage: 1,
            size: 20,
            searchOptions: {
                games: {
                    userId: 0,
                    platform: '',
                    sortCategory: 'popular',
                    rangeCategory: 'main',
                    rangeTime: { min: null, max: null },
                    gameplay: {
                        perspective: '',
                        flow: '',
                        genre: '',
                        difficulty: ''
                    },
                    rangeYear: { min: '', max: '' },
                    modifier: ''
                },
                users: { sortCategory: 'postcount' },
                lists: { sortCategory: 'follows' },
                filter: '',
                sort: 0,
                randomizer: 0
            },
            useCache: true
        };
        if (auth && auth.hpKey && auth.hpVal) payload[auth.hpKey] = auth.hpVal;
        return payload;
    }

    function parseHltbResults(text) {
        let json;
        try {
            json = JSON.parse(text);
        } catch (e) {
            throw new Error('HLTB 搜索响应无法解析');
        }
        if (json && Array.isArray(json.data)) return json.data;
        if (json && json.data && Array.isArray(json.data.data)) return json.data.data;
        if (json && Array.isArray(json.results)) return json.results;
        if (Array.isArray(json)) return json;
        return [];
    }

    async function postHltbSearch(searchPath, auth, title) {
        const headers = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'x-auth-token': auth.token
        };
        if (auth.hpKey) headers['x-hp-key'] = auth.hpKey;
        if (auth.hpVal) headers['x-hp-val'] = auth.hpVal;

        const response = await hltbRequest(
            'POST',
            HLTB_ORIGIN + searchPath,
            JSON.stringify(buildHltbSearchBody(title, auth)),
            headers
        );
        return parseHltbResults(response.text);
    }

    async function discoverHltbSearchPath() {
        try {
            const home = await hltbRequest('GET', HLTB_HOME, null, {
                'Accept': 'text/html,*/*',
                'Referer': HLTB_HOME
            });
            const scriptUrls = [];
            const pattern = /<script\b[^>]*\bsrc=(["'])(.*?)\1[^>]*>/gi;
            let match;
            while ((match = pattern.exec(home.text)) !== null) {
                try {
                    const url = new URL(match[2], HLTB_HOME);
                    if (url.origin === HLTB_ORIGIN && url.pathname.endsWith('.js') &&
                        !scriptUrls.includes(url.href)) {
                        scriptUrls.push(url.href);
                    }
                } catch (e) { }
            }

            for (const scriptUrl of scriptUrls.slice(0, 12)) {
                try {
                    const script = await hltbRequest('GET', scriptUrl, null, {
                        'Accept': '*/*',
                        'Referer': HLTB_HOME
                    });
                    const source = script.text || '';
                    if (!source.includes('searchTerms') || !source.includes('searchOptions')) continue;

                    const initPattern = /["'`]\/api\/((?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+)\/init\b/g;
                    let found;
                    while ((found = initPattern.exec(source)) !== null) {
                        if (found[1]) return '/api/' + found[1];
                    }

                    const postPattern = /fetch\s*\(\s*["'`](\/api\/[a-zA-Z0-9_/-]+)[^"'`]*["'`]\s*,\s*\{[^}]*method:\s*["'`]POST["'`]/gi;
                    while ((found = postPattern.exec(source)) !== null) {
                        const candidate = found[1].replace(/\/+$/, '');
                        if (candidate && candidate !== '/api') return candidate;
                    }
                } catch (e) { }
            }
        } catch (e) {
            console.warn('[Steam++ HLTB] 动态发现搜索接口失败：', e);
        }
        return null;
    }

    async function searchHltbGames(title) {
        const cleaned = String(title || '').replace(/[™®©]/g, '').replace(/[‘’ʼ]/g, "'").trim();
        if (!cleaned) throw new Error('没有取得可用的英文游戏名称');

        const words = cleaned.split(/\s+/).filter(Boolean);
        const queries = [
            cleaned,
            cleaned.toLowerCase(),
            cleaned.replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim()
        ];
        if (words.length >= 3) queries.push(words.slice(0, -1).join(' '));
        const uniqueQueries = [...new Set(queries.filter(Boolean))];

        // 2026 年当前站点已确认使用 /api/search/site；优先直接请求，
        // 不要每次搜索都下载首页和一批 JS 文件做接口探测。
        const paths = [...HLTB_SEARCH_PATHS];
        let lastError = null;
        let hadSuccessfulRequest = false;

        for (const searchPath of paths) {
            try {
                let auth = await fetchHltbAuth(searchPath);
                let pathHadSuccessfulRequest = false;
                for (const query of uniqueQueries) {
                    try {
                        const results = await postHltbSearch(searchPath, auth, query);
                        hadSuccessfulRequest = true;
                        pathHadSuccessfulRequest = true;
                        if (results.length) {
                            const wanted = normalizeHltbName(cleaned);
                            return results
                                .map((item, index) => ({ item, index }))
                                .filter(entry => entry.item && entry.item.game_id)
                                .sort((a, b) => {
                                    const score = entry => {
                                        const name = normalizeHltbName(entry.item.game_name || '');
                                        const alias = normalizeHltbName(entry.item.game_alias || '');
                                        if (name === wanted || alias === wanted) return 0;
                                        if (name.startsWith(wanted) || alias.startsWith(wanted)) return 1;
                                        return 2;
                                    };
                                    return score(a) - score(b) || a.index - b.index;
                                })
                                .map(entry => entry.item);
                        }
                    } catch (e) {
                        lastError = e;
                        // 搜索请求失败时只刷新一次认证凭证，不无限重试。
                        try {
                            auth = await fetchHltbAuth(searchPath);
                            const retryResults = await postHltbSearch(searchPath, auth, query);
                            hadSuccessfulRequest = true;
                            pathHadSuccessfulRequest = true;
                            if (retryResults.length) return retryResults.filter(item => item && item.game_id);
                        } catch (retryError) {
                            lastError = retryError;
                            if (retryError.code === 'HLTB_AUTH_NON_JSON') throw retryError;
                            break;
                        }
                    }
                }
                if (pathHadSuccessfulRequest) return [];
            } catch (e) {
                lastError = e;
                // 200 却返回 HTML/非 JSON 通常不是接口路径错误；继续试旧路径只会浪费时间。
                if (e && e.code === 'HLTB_AUTH_NON_JSON') throw e;
            }
        }

        if (lastError && !hadSuccessfulRequest && uniqueQueries.length) throw lastError;
        return [];
    }

    function escapeHltbHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[ch]);
    }

    function formatHltbHours(seconds) {
        const value = Number(seconds);
        if (!Number.isFinite(value) || value <= 0) return '—';
        const hours = value / 3600;
        return (Number.isInteger(Number(hours.toFixed(1)) )
            ? String(Number(hours.toFixed(1)))
            : hours.toFixed(1)) + ' 小时';
    }

    function renderHltbPopup(popup, state) {
        if (!popup || popup.closed) return;
        const query = escapeHltbHtml(state.query || '');
        let body = '';
        if (state.loading) {
            body = '<div class="notice">正在查询 HowLongToBeat，请稍候…</div>';
        } else if (state.error) {
            body = '<div class="notice error">查询失败：' + escapeHltbHtml(state.error) +
                '</div><p class="hint">可以修改上方游戏名称后再次搜索，或者打开 HLTB 官网手动查询。</p>';
        } else if (state.results && state.results.length) {
            body = '<div class="result-count">找到 ' + state.results.length + ' 条搜索结果。这里只显示结果列表，不会自动进入游戏详情。</div>' +
                '<div class="results">' + state.results.slice(0, 20).map(item => {
                    const id = encodeURIComponent(String(item.game_id));
                    const name = escapeHltbHtml(item.game_name || '未命名游戏');
                    const dateText = String(item.release_world || item.game_name_date || '');
                    const year = (dateText.match(/\b(?:19|20)\d{2}\b/) || [])[0] || '';
                    const subtitle = year ? '<span class="year">' + year + '</span>' : '';
                    const main = formatHltbHours(item.comp_main);
                    const plus = formatHltbHours(item.comp_plus);
                    const complete = formatHltbHours(item.comp_100);
                    const count = Number(item.comp_all_count) > 0
                        ? '<span class="count">' + Number(item.comp_all_count).toLocaleString() + ' 条玩家记录</span>'
                        : '';
                    return '<article class="game"><div class="game-head"><div><a class="game-name" href="' +
                        HLTB_ORIGIN + '/game/' + id + '">' + name + '</a>' + subtitle + '</div>' + count +
                        '</div><div class="times"><div><span>主线</span><strong>' + main +
                        '</strong></div><div><span>主线 + 支线</span><strong>' + plus +
                        '</strong></div><div><span>完成度 100%</span><strong>' + complete +
                        '</strong></div></div></article>';
                }).join('') + '</div>';
        } else {
            body = '<div class="notice">HLTB 没有找到匹配结果。</div><p class="hint">可以缩短名称、去掉副标题，或尝试游戏的英文正式名称。</p>';
        }

        const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
            '<meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>HowLongToBeat 搜索结果</title><style>' +
            ':root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#171a21;color:#c7d5e0;font:14px/1.5 Arial,sans-serif}' +
            '.wrap{max-width:900px;margin:0 auto;padding:26px 24px 40px}.brand{font-size:22px;font-weight:700;color:#fff;margin-bottom:4px}' +
            '.sub{color:#8f98a0;margin-bottom:20px}.search{display:flex;gap:8px;margin:18px 0 22px}' +
            'input{min-width:0;flex:1;background:#0e141b;border:1px solid #40505e;border-radius:4px;padding:11px 12px;color:#fff;font-size:15px;outline:none}' +
            'input:focus{border-color:#67c1f5}button{border:0;border-radius:4px;background:#417a9b;color:#fff;padding:0 20px;font-weight:700;cursor:pointer}' +
            'button:hover{background:#5597bb}.notice{padding:18px;background:#202b36;border:1px solid #344452;border-radius:6px;color:#dce7ef}' +
            '.notice.error{border-color:#854a4a;color:#ffd1d1}.hint{color:#9baab6}.result-count{margin:4px 0 14px;color:#9baab6}' +
            '.results{display:flex;flex-direction:column;gap:10px}.game{background:#202b36;border:1px solid #344452;border-radius:6px;padding:14px 16px}' +
            '.game-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}.game-name{color:#67c1f5;font-size:17px;font-weight:700;text-decoration:none}' +
            '.game-name:hover{color:#fff;text-decoration:underline}.year,.count{margin-left:10px;color:#8f98a0;font-size:12px}.times{display:flex;gap:28px;flex-wrap:wrap;margin-top:12px}' +
            '.times div{display:flex;flex-direction:column;gap:2px}.times span{font-size:11px;color:#8f98a0}.times strong{font-size:14px;color:#e5edf5}' +
            '.footer{margin-top:22px;padding-top:14px;border-top:1px solid #2b3540;color:#77838f;font-size:12px}.footer a{color:#67c1f5}' +
            '@media(max-width:560px){.wrap{padding:18px 14px}.times{gap:16px}.game{padding:12px}}' +
            '</style></head><body><main class="wrap"><div class="brand">HowLongToBeat</div>' +
            '<div class="sub">Steam++ 游戏搜索 · 数据来自 HLTB</div>' +
            '<form class="search" id="hltb-search-form"><input id="hltb-search-query" type="search" value="' +
            query + '" placeholder="输入游戏英文名称"><button type="submit">搜索</button></form>' +
            '<section id="hltb-results">' + body + '</section>' +
            '<div class="footer">显示的是 HLTB 搜索结果，不会自动打开游戏详情。点击游戏名称才会进入 HLTB 对应页面。' +
            ' · <a href="' + HLTB_HOME + '" target="_blank" rel="noopener">打开 HLTB 官网</a></div></main></body></html>';

        try {
            popup.document.open();
            popup.document.write(html);
            popup.document.close();
            const form = popup.document.getElementById('hltb-search-form');
            if (form) {
                form.addEventListener('submit', event => {
                    event.preventDefault();
                    const input = popup.document.getElementById('hltb-search-query');
                    if (input) runHltbPopupSearch(popup, input.value);
                });
            }
        } catch (e) {
            console.warn('[Steam++ HLTB] 无法更新原生弹窗内容：', e);
        }
    }

    async function runHltbPopupSearch(popup, query) {
        const searchName = cleanHltbName(query);
        if (!searchName) {
            renderHltbPopup(popup, { query: '', error: '请输入游戏名称' });
            return;
        }
        renderHltbPopup(popup, { query: searchName, loading: true });
        try {
            const results = await searchHltbGames(searchName);
            renderHltbPopup(popup, { query: searchName, results });
            console.log('[Steam++ HLTB] 搜索完成：' + searchName + '，结果数=' + results.length);
        } catch (e) {
            console.warn('[Steam++ HLTB] 搜索失败：', e);
            renderHltbPopup(popup, {
                query: searchName,
                error: e && e.message ? e.message : '未知错误'
            });
        }
    }

    async function main() {
        const appid = getAppId();
        if (!appid) return;

        // 保持原来的购买区域和布局：按钮先显示，HLTB 查询在后台完成。
        const targetElement = await waitForPurchaseArea();
        if (!targetElement) return;

        let container = targetElement.querySelector('#hltb-steamdb-button-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'hltb-steamdb-button-container';
            container.style.cssText = 'display: block; text-align: left; margin-top: 8px;';
            targetElement.appendChild(container);
        }

        let steamdbBtn = document.getElementById('steamdb-py-btn');
        if (!steamdbBtn) {
            steamdbBtn = createButton(
                'SteamDB',
                'https://steamdb.info/app/' + appid + '/',
                'steamdb-py-btn',
                '0'
            );
            container.appendChild(steamdbBtn);
        } else if (steamdbBtn.parentElement !== container) {
            container.appendChild(steamdbBtn);
        }

        // HLTB 按钮必须独立于 API 成败创建；避免旧节点或站点 CSS 导致按钮消失。
        let hltbBtn = container.querySelector('#hltb-py-btn');
        const staleHltbBtn = document.getElementById('hltb-py-btn');
        if (!hltbBtn) {
            if (staleHltbBtn && staleHltbBtn.parentElement !== container) {
                staleHltbBtn.remove();
            }
            hltbBtn = createButton('HLTB', '#', 'hltb-py-btn', '6px');
            hltbBtn.title = '点击后在 Steam 原生窗口显示 HLTB 搜索结果';
            container.insertBefore(hltbBtn, steamdbBtn);
        } else {
            container.insertBefore(hltbBtn, steamdbBtn);
        }
        hltbBtn.style.setProperty('display', 'inline-block', 'important');
        hltbBtn.style.setProperty('visibility', 'visible', 'important');
        hltbBtn.style.setProperty('opacity', '1', 'important');
        hltbBtn.title = '点击后在 Steam 原生窗口显示 HLTB 搜索结果';

        if (hltbBtn.dataset.clickBound !== 'true') {
            hltbBtn.dataset.clickBound = 'true';
            hltbBtn.addEventListener('click', event => {
                event.preventDefault();
                // 在用户点击的同步手势中创建 Steam 原生 CEF 独立窗口。
                // 弹窗先保持 about:blank，由当前 Steam 页面写入搜索列表并执行 HLTB 请求。
                const initialName = cleanHltbName(getSteamSlugName() || getGameTitle() || '');
                const resultWindow = window.open('about:blank', '_blank');
                if (!resultWindow) {
                    alert('Steam 未能创建 HLTB 独立窗口，请检查 Steam 客户端的弹窗限制后重试。');
                    return;
                }
                renderHltbPopup(resultWindow, {
                    query: initialName,
                    loading: true
                });
                hltbBtn.title = initialName ? '正在搜索：' + initialName : '正在读取游戏名称…';

                (async () => {
                    const details = await fetchAppDetails(appid);
                    let hltbName = details && details.type === 'dlc' && details.fullgame
                        ? details.fullgame.name
                        : details && details.name;
                    if (!hltbName) hltbName = getSteamSlugName() || getGameTitle();
                    const cleanName = cleanHltbName(hltbName);
                    if (!cleanName) throw new Error('没有取得可用的英文游戏名称');

                    hltbBtn.title = '正在搜索：' + cleanName;
                    if (resultWindow && !resultWindow.closed) {
                        await runHltbPopupSearch(resultWindow, cleanName);
                    }
                })().catch(e => {
                    console.warn('[Steam++ HLTB] 读取 Steam 游戏名称失败：', e);
                    if (resultWindow && !resultWindow.closed) {
                        renderHltbPopup(resultWindow, {
                            query: initialName,
                            error: e && e.message ? e.message : '读取 Steam 游戏名称失败'
                        });
                    }
                    hltbBtn.title = 'HLTB 搜索失败';
                });
            });
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', main);
    } else {
        main();
    }
    // HLTB 搜索由 Steam 页面通过 Watt Toolkit 本地 XHR 代理完成；
    // 不再依赖 howlongtobeat.com 页面注入。
})();


(function() {
    'use strict';
    if (window.hasCortanaRun) return;
    window.hasCortanaRun = true;
    console.log("Cortana V2.10 (油猴简化版): 引擎启动");
    const API_PY_STORE = "https://steampy.com/xboot/common/plugIn/getGame";
    const API_PY_SEARCH = "https://steampy.com/xboot/usSteamGame/saleKeyByName";
    const API_STEAM_DETAILS = "https://store.steampowered.com/api/appdetails";
    const ALLOWED_DOMAINS = ["steampy.com", "store.steampowered.com"];
    function proxyRequest(url, callback) {
        try {
            const urlObj = new URL(url);
            const isAllowed = ALLOWED_DOMAINS.some(domain => urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain));
            if (!isAllowed) {
                console.error(`[Cortana] 拦截非法请求: ${url}`);
                callback(null);
                return;
            }
        } catch (e) {
            callback(null);
            return;
        }
        GM_xmlhttpRequest({
            method: 'GET',
            url: url,
            onload: function(response) {
                if (response.status < 200 || response.status >= 300) {
                    console.warn('[Cortana] HTTP ' + response.status);
                    callback(null);
                    return;
                }
                try {
                    const data = JSON.parse(response.responseText);
                    callback(data);
                } catch (e) {
                    console.error('[Cortana] JSON解析失败', e);
                    callback(null);
                }
            },
            onerror: function(err) {
                console.error('[Cortana] 请求失败', err);
                callback(null);
            },
            ontimeout: function() {
                console.error('[Cortana] 请求超时');
                callback(null);
            },
            timeout: 10000
        });
    }
    function getSubIdsFromSteam(appId, callback) {
        const url = `${API_STEAM_DETAILS}?appids=${appId}&cc=cn&l=schinese`;
        proxyRequest(url, (data) => {
            if (!data || !data[appId] || !data[appId].success) {
                callback(null);
                return;
            }
            const gameData = data[appId].data;
            const subIds = [];
            const subNames = {};
            if (Array.isArray(gameData.package_groups)) {
                gameData.package_groups.forEach(group => {
                    (Array.isArray(group.subs) ? group.subs : []).forEach(sub => {
                        if (!sub) return;
                        if (sub.can_get_free_license === '0' || sub.price_in_cents_with_discount > 0) {
                            subIds.push(sub.packageid);
                            let name = String(sub.option_text || '').replace(/Purchase |Buy /gi, '').replace(/\(.*\)/, '').trim();
                            subNames[sub.packageid] = name;
                        }
                    });
                });
            }
            callback({ ids: subIds, names: subNames });
        });
    }
    function fetchPricesBySubIds(subIdList, nameMap, appId, callback) {
        if (!subIdList || subIdList.length === 0) { callback([]); return; }
        const targets = subIdList.slice(0, 3);
        let results = [];
        let completed = 0;
        targets.forEach(subId => {
            const url = `${API_PY_STORE}?subId=${subId}&appId=${appId}&type=subid`;
            proxyRequest(url, (data) => {
                if (data && data.success && data.result) {
                    const res = data.result;
                    res.versionName = nameMap[subId] || "标准版";
                    results.push(res);
                }
                completed++;
                if (completed === targets.length) callback(results);
            });
        });
    }
    function fetchPriceByName(gameName, targetAppId, callback) {
        const cleanName = gameName.replace(/[™®©]/g, '').replace(/[:：-]/g, ' ').trim();
        const url = `${API_PY_SEARCH}?pageNumber=1&pageSize=20&sort=keyTx&order=asc&gameName=${encodeURIComponent(cleanName)}`;
        proxyRequest(url, (data) => {
            if (data && data.success && data.result) {
                const list = data.result.content || (Array.isArray(data.result) ? data.result : []);
                const normalizeName = value => String(value || '').toLowerCase()
                    .replace(/[™®©]/g, '')
                    .replace(/[^\p{L}\p{N}]+/gu, ' ')
                    .trim();
                let matches = list.filter(item => item && String(item.appId) === String(targetAppId));
                if (matches.length === 0) {
                    const wanted = normalizeName(cleanName);
                    matches = list.filter(item => item && normalizeName(item.gameName) === wanted).slice(0, 3);
                }
                matches.forEach(m => m.versionName = m.gameName);
                callback(matches);
            } else {
                callback([]);
            }
        });
    }
    function escapeHTML(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[ch]));
    }

    function generateHTML(results) {
        if (!results || results.length === 0) {
            return `<div class="cortana-price-box cortana-simple"><span style="color:#888;">未找到 SteamPy 货源</span></div>`;
        }
        let valid = results.filter(item => {
            if (!item) return false;
            const dai = Number(item.daiPrice) || 0;
            const key = Number(item.keyPrice) || 0;
            return dai > 0 || key > 0;
        });
        if (valid.length === 0) {
            return `<div class="cortana-price-box cortana-simple"><span style="color:#888;">无有效价格</span></div>`;
        }
        const item = valid[0];
        let displayName = String(item.versionName || item.gameName || "版本");
        displayName = displayName.replace(/[¥$€£]\s*[\d,]+(\.\d{1,2})?/g, '').trim();
        if (!displayName) displayName = "版本";
        displayName = escapeHTML(displayName);
        const gameId = encodeURIComponent(String(item.id || item.gameId || ''));
        const dai = Number(item.daiPrice) || 0;
        const key = Number(item.keyPrice) || 0;
        let html = `<div class="cortana-price-box cortana-simple" style="display:flex; justify-content:space-between; align-items:center; padding:6px 12px;">`;
        html += `<span style="font-weight:bold; color:#66c0f4; font-size:13px;">${displayName}</span>`;
        html += `<div style="display:flex; gap:8px;">`;
        if (dai > 0 && gameId) {
            html += `<a href="https://steampy.com/hotGameDetail?gameId=${gameId}" target="_blank" rel="noopener noreferrer" class="buy-btn" style="background:#2a475e; color:#fff; padding:2px 8px; border-radius:2px; text-decoration:none; font-size:12px;">代购购买</a>`;
        }
        if (key > 0 && gameId) {
            html += `<a href="https://steampy.com/cdkDetail?name=cn&gameId=${gameId}" target="_blank" rel="noopener noreferrer" class="buy-btn" style="background:#2a475e; color:#fff; padding:2px 8px; border-radius:2px; text-decoration:none; font-size:12px;">CDK购买</a>`;
        }
        if (dai === 0 && key === 0) {
            html += `<span style="color:#888;">无购买选项</span>`;
        } else if (!gameId) {
            html += `<span style="color:#888;">无有效购买链接</span>`;
        }
        html += `</div></div>`;
        return html;
    }
    function handleStorePage() {
        if (!location.pathname.includes('/app/')) return;
        const appId = /\/app\/(\d+)/.exec(location.pathname)?.[1];
        if (!appId) return;

        document.querySelectorAll('form[name^="add_to_cart_"]').forEach(form => {
            if (form.dataset.cortana) return;
            const input = form.querySelector('input[name="subid"], input[name="bundleid"]');
            if (!input) return;
            form.dataset.cortana = "true";
            const url = API_PY_STORE + '?subId=' + encodeURIComponent(input.value) + '&appId=' + appId + '&type=' + encodeURIComponent(input.name);
            proxyRequest(url, (data) => {
                if (data && data.success && data.result && typeof data.result === 'object') {
                    const div = document.createElement('div');
                    const item = data.result;
                    item.versionName = "当前选择版本";
                    div.innerHTML = generateHTML([item]);
                    const box = div.firstElementChild;
                    if (box && form.parentElement) form.parentElement.appendChild(box);
                }
            });
        });
    }
    function handleWishlistPage() {
        if (!location.pathname.includes('/wishlist/')) return;
        const rows = document.querySelectorAll('div[data-index]');
        rows.forEach(row => {
            if (row.dataset.cortana) return;
            const appLinks = row.querySelectorAll('a[href*="/app/"]');
            let gameName = "";
            let appId = "";
            for (const link of appLinks) {
                if (!appId) { const m = link.href.match(/\/app\/(\d+)/); if (m) appId = m[1]; }
                if (link.innerText && link.innerText.trim().length > 0) gameName = link.innerText.trim();
            }
            if (!gameName && row.querySelector('.title')) gameName = row.querySelector('.title').innerText.trim();
            if (!appId || !gameName) return;
            let targetContainer = row.querySelector('.a3nhjc9lykk-')
                || row.querySelector('div.E4PXslhR-fI-');
            if (!targetContainer) {
                const cartAction = Array.from(row.querySelectorAll('a, button')).find(el =>
                    /添加到购物车|加入购物车|add to cart/i.test(
                        (el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.title || '')
                    )
                );
                if (cartAction) targetContainer = cartAction.parentElement;
            }
            if (!targetContainer) return;
            row.dataset.cortana = "true";
            const btn = document.createElement('div');
            btn.innerText = 'PY查价';
            btn.className = 'py-check-btn';
            btn.style.cssText = `
                align-self: center;
                order: -1;
                display: inline-block;
                background: transparent;
                color: #66c0f4;
                border: 1px solid rgba(102, 192, 244, 0.3);
                border-radius: 4px;
                padding: 0 10px;
                height: 26px;
                line-height: 24px;
                font-size: 13px;
                cursor: pointer;
                margin-right: 12px;
                white-space: nowrap;
                user-select: none;
                font-family: "Motiva Sans", Sans-serif;
                transition: none;
            `;
            btn.onclick = (e) => {
                e.stopPropagation();
                e.preventDefault();
                if (btn.classList.contains('loading')) return;
                if (btn.dataset.transformed === 'true') return;
                btn.innerText = '查价中...';
                btn.classList.add('loading');
                btn.style.opacity = '0.7';
                btn.style.cursor = 'wait';
                getSubIdsFromSteam(appId, (steamData) => {
                    const handleResults = (results) => {
                        btn.innerText = '';
                        btn.classList.remove('loading');
                        btn.style.opacity = '1';
                        btn.style.cursor = 'default';
                        if (!results || results.length === 0) {
                            btn.textContent = '无价格';
                            btn.style.color = '#888';
                            btn.style.borderColor = '#888';
                            btn.style.cursor = 'default';
                            btn.onclick = null;
                            return;
                        }
                        let valid = results.filter(item => {
                            const dai = Number(item.daiPrice) || 0;
                            const key = Number(item.keyPrice) || 0;
                            return dai > 0 || key > 0;
                        });
                        if (valid.length === 0) {
                            btn.textContent = '无价格';
                            btn.style.color = '#888';
                            btn.style.borderColor = '#888';
                            btn.style.cursor = 'default';
                            btn.onclick = null;
                            return;
                        }
                        const item = valid[0];
                        const gameId = encodeURIComponent(String(item.id || item.gameId || ''));
                        const dai = Number(item.daiPrice) || 0;
                        const key = Number(item.keyPrice) || 0;
                        btn.innerHTML = '';
                        btn.style.background = 'transparent';
                        btn.style.color = '#66c0f4';
                        btn.style.borderColor = 'rgba(102, 192, 244, 0.3)';
                        btn.style.padding = '0 10px';
                        btn.style.display = 'flex';
                        btn.style.gap = '8px';
                        btn.style.alignItems = 'center';
                        btn.style.justifyContent = 'center';
                        btn.style.cursor = 'default';
                        btn.dataset.transformed = 'true';
                        btn.onclick = null;
                        if (dai > 0 && gameId) {
                            const a1 = document.createElement('a');
                            a1.href = `https://steampy.com/hotGameDetail?gameId=${gameId}`;
                            a1.target = '_blank';
                            a1.rel = 'noopener noreferrer';
                            a1.textContent = '代';
                            a1.style.cssText = `
                                color: #66c0f4;
                                text-decoration: none;
                                padding: 0;
                                font-size: 13px;
                                font-weight: normal;
                            `;
                            a1.onmouseenter = () => { a1.style.color = '#fff'; };
                            a1.onmouseleave = () => { a1.style.color = '#66c0f4'; };
                            btn.appendChild(a1);
                        }
                        if (key > 0 && gameId) {
                            const a2 = document.createElement('a');
                            a2.href = `https://steampy.com/cdkDetail?name=cn&gameId=${gameId}`;
                            a2.target = '_blank';
                            a2.rel = 'noopener noreferrer';
                            a2.textContent = 'K';
                            a2.style.cssText = `
                                color: #66c0f4;
                                text-decoration: none;
                                padding: 0;
                                font-size: 13px;
                                font-weight: normal;
                            `;
                            a2.onmouseenter = () => { a2.style.color = '#fff'; };
                            a2.onmouseleave = () => { a2.style.color = '#66c0f4'; };
                            btn.appendChild(a2);
                        }
                        if (!btn.querySelector('a')) {
                            btn.textContent = '无有效购买链接';
                            btn.style.display = 'inline-block';
                            btn.style.color = '#888';
                            btn.style.borderColor = '#888';
                            btn.style.cursor = 'default';
                            return;
                        }
                    };
                    if (steamData && steamData.ids.length > 0) {
                        fetchPricesBySubIds(steamData.ids, steamData.names, appId, (prices) => {
                            if (prices.length > 0) handleResults(prices);
                            else fetchPriceByName(gameName, appId, handleResults);
                        });
                    } else {
                        fetchPriceByName(gameName, appId, handleResults);
                    }
                });
            };
            targetContainer.style.display = 'flex';
            targetContainer.style.alignItems = 'center';
            targetContainer.insertBefore(btn, targetContainer.firstChild);
        });
    }
    let debounceTimer = null;
    const observer = new MutationObserver(() => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            handleStorePage();
            handleWishlistPage();
        }, 500);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'data-index'] });
    setTimeout(() => {
        handleStorePage();
        handleWishlistPage();
    }, 500);
    GM_addStyle(`
        .cortana-price-box {
            background: linear-gradient(135deg, #1b2838 0%, #101822 100%);
            border: 1px solid #4c6b22;
            border-radius: 4px;
            margin-top: 8px;
            font-family: "Motiva Sans", Sans-serif;
            color: #c6d4df;
            font-size: 13px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            animation: fadeIn 0.3s ease;
        }
        .cortana-simple {
            padding: 4px 10px !important;
            min-height: 32px;
        }
        .cortana-simple span {
            font-size: 13px;
        }
        .buy-btn {
            background: #2a475e;
            color: #fff;
            padding: 2px 8px;
            border-radius: 2px;
            text-decoration: none;
            font-size: 12px;
            transition: background 0.2s;
        }
        .buy-btn:hover {
            background: #66c0f4;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .wishlist_row .cortana-price-box {
            margin: 6px 20px 6px 20px;
            border-color: #66c0f4;
            clear: both;
        }
    `);
})();
