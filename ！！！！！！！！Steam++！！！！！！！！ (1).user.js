// ==UserScript==
// @name        ！！！！！！！！Steam++！！！！！！！！
// @namespace   https://github.com/WuLinLee/steam-extension-all-in-one/
// @updateURL    https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @downloadURL  https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @version      2.36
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
// @connect      cdn.jsdelivr.net
// @connect      fastly.jsdelivr.net
// @connect      hltbapi.codepotatoes.de
// @connect      store.steampowered.com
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

(function () {
    'use strict';

    function getAppId() {
        const match = /\/app\/(\d+)/.exec(location.pathname);
        return match ? match[1] : null;
    }

    async function fetchAppDetails(appid) {
        try {
            const response = await fetch(
                '/api/appdetails?appids=' + encodeURIComponent(appid) + '&l=english&filters=basic'
            );
            if (!response.ok) return null;
            const json = await response.json();
            const entry = json && json[appid];
            if (!entry || !entry.success || !entry.data) return null;

            const data = entry.data;
            const fullgame = data.fullgame && data.fullgame.appid && data.fullgame.name
                ? { appid: String(data.fullgame.appid), name: String(data.fullgame.name).trim() }
                : null;

            return {
                name: data.name ? String(data.name).trim() : null,
                type: data.type ? String(data.type).toLowerCase() : null,
                releaseDate: data.release_date && data.release_date.date
                    ? String(data.release_date.date) : null,
                fullgame: fullgame && fullgame.name ? fullgame : null
            };
        } catch (error) {
            console.warn('[Steam++ HLTB] Steam 英文详情读取失败：', error);
            return null;
        }
    }

    function getGameTitle() {
        const selectors = ['.apphub_AppName', '#appHubAppName', 'div.apphub_AppName'];
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && element.textContent && element.textContent.trim()) {
                return element.textContent.trim();
            }
        }
        const meta = document.querySelector('meta[property="og:title"]');
        return meta && meta.content ? meta.content.trim() : null;
    }

    function createButton(text, href, id, marginRight) {
        const button = document.createElement('a');
        button.target = '_blank';
        button.rel = 'noopener noreferrer';
        button.href = href;
        button.id = id;
        button.style.cssText =
            'display:inline-block;border:none;padding:4px 12px;border-radius:2px;'
            + 'cursor:pointer;text-decoration:none !important;font-size:13px;line-height:16px;'
            + 'font-weight:400;color:#acf !important;background:rgba(103,193,245,0.2);'
            + 'margin-right:' + (marginRight || '0') + ';vertical-align:middle;flex-shrink:0;';
        button.textContent = text;
        button.addEventListener('mouseenter', () => {
            button.style.color = '#ffffff !important';
            button.style.background = 'linear-gradient(to right, #67c1f5 0%, #417a9b 60%)';
        });
        button.addEventListener('mouseleave', () => {
            button.style.color = '#acf !important';
            button.style.background = 'rgba(103, 193, 245, 0.2)';
        });
        return button;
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

    function getSteamSlugName() {
        const match = location.pathname.match(/^\/app\/\d+\/([^/]+)/i);
        if (!match) return null;
        try {
            return decodeURIComponent(match[1]).replace(/_/g, ' ');
        } catch (error) {
            return match[1].replace(/_/g, ' ');
        }
    }

    const HLTB_ORIGIN = 'https://howlongtobeat.com';
    const HLTB_SNAPSHOT_DATE = '2026-03-27';
    const HLTB_DATA_SNAPSHOT = '2026-12-11';
    const HLTB_DATA_COMMIT = '2457f883ad847e36cd7e81405672aa0a4851a3a4';
    const HLTB_DATA_VERSION = HLTB_DATA_SNAPSHOT + '-' + HLTB_DATA_COMMIT.slice(0, 12);
    const HLTB_APPID_SHARD_COUNT = 17;
    const HLTB_RELATED_APPID_API_MAX_CANDIDATES = 3;
    const HLTB_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
    const HLTB_CDN_HOSTS = ['https://cdn.jsdelivr.net', 'https://fastly.jsdelivr.net'];
    const HLTB_RECORD_INDEX = {
        id: 0, name: 1, year: 2, pc: 3,
        main: 4, extra: 5, completionist: 6, votes: 7,
        aliases: 8
    };

    const hltbShardMemory = Object.create(null);
    const hltbShardPromises = Object.create(null);
    const hltbAppIdShardMemory = Object.create(null);
    const hltbAppIdShardPromises = Object.create(null);

    function escapeHltbHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[character]);
    }

    function formatHltbHours(hours) {
        const value = Number(hours);
        if (!Number.isFinite(value) || value <= 0) return '暂无数据';
        return (Math.round(value * 10) / 10).toFixed(1) + ' 小时';
    }

    function fetchHltbBySteamAppId(targetAppId) {
        return new Promise(resolve => {
            const steamAppId = String(targetAppId == null ? '' : targetAppId).trim();
            let settled = false;
            const finish = value => {
                if (settled) return;
                settled = true;
                resolve(value);
            };

            if (!/^\d+$/.test(steamAppId) || typeof GM_xmlhttpRequest !== 'function') {
                finish(null);
                return;
            }

            const parseHours = value => {
                const hours = Number(value);
                return Number.isFinite(hours) && hours > 0 ? hours : null;
            };

            try {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: 'https://hltbapi.codepotatoes.de/steam/' + encodeURIComponent(steamAppId),
                    headers: { Accept: 'application/json' },
                    timeout: 7000,
                    onload: response => {
                        if (!response || response.status !== 200) {
                            finish(null);
                            return;
                        }

                        try {
                            const data = JSON.parse(response.responseText || '{}');
                            const hltbId = Number(data && data.hltbId);
                            const title = String(data && data.title || '').trim();
                            const returnedAppId = String(data && data.steamAppId || steamAppId);
                            if (!Number.isSafeInteger(hltbId) || hltbId <= 0 || !title ||
                                returnedAppId !== steamAppId) {
                                finish(null);
                                return;
                            }

                            const imageValue = String(data.imageUrl || '');
                            let imageUrl = '';
                            try {
                                const parsedImageUrl = new URL(imageValue);
                                if (parsedImageUrl.protocol === 'https:' &&
                                    (parsedImageUrl.hostname === 'howlongtobeat.com' ||
                                     parsedImageUrl.hostname === 'www.howlongtobeat.com')) {
                                    imageUrl = parsedImageUrl.href;
                                }
                            } catch (error) { }

                            const mainStory = parseHours(data.mainStory);
                            const mainStoryWithExtras = parseHours(data.mainStoryWithExtras);
                            const completionist = parseHours(data.completionist);
                            if (![mainStory, mainStoryWithExtras, completionist]
                                .some(value => value !== null)) {
                                finish(null);
                                return;
                            }

                            finish({
                                hltbId: hltbId,
                                title: title,
                                steamAppId: returnedAppId,
                                imageUrl: imageUrl,
                                mainStory: mainStory,
                                mainStoryWithExtras: mainStoryWithExtras,
                                completionist: completionist,
                                lastUpdatedAt: data.lastUpdatedAt || ''
                            });
                        } catch (error) {
                            console.warn('[Steam++ HLTB] AppID 映射响应解析失败，改用本地分片：', error);
                            finish(null);
                        }
                    },
                    onerror: () => finish(null),
                    ontimeout: () => finish(null),
                    onabort: () => finish(null)
                });
            } catch (error) {
                console.warn('[Steam++ HLTB] AppID 映射请求无法发起，改用本地分片：', error);
                finish(null);
            }
        });
    }

    function normalizeHltbTitle(value) {
        let text = String(value || '');
        if (typeof text.normalize === 'function') text = text.normalize('NFKD');
        return text
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[™®©]/g, '')
            .replace(/[’'\x60]/g, '')
            .replace(/&/g, ' and ')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function getHltbShardKey(title) {
        // 必须与 Python get_bucket() 完全一致：NFKD 后取首个 ASCII 字母或数字。
        let text = String(title || '');
        if (typeof text.normalize === 'function') text = text.normalize('NFKD');
        const match = text.replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]/);
        if (!match) return 'other';
        return match[0] >= 'a' && match[0] <= 'z' ? match[0] : '0-9';
    }

    function simplifyHltbTitle(value) {
        return normalizeHltbTitle(value)
            .replace(/\s+(?:deluxe|ultimate|definitive|complete|enhanced|special|anniversary|goty|game of the year|remastered|remake|directors cut|collection|steam edition)(?: edition)?$/, '')
            .trim();
    }

    function validateHltbShard(data) {
        return !!data && data.v === 1
            && data.snapshot === HLTB_SNAPSHOT_DATE
            && Array.isArray(data.records)
            && Number(data.count) === data.records.length;
    }

    function requestHltbShardFromUrl(url) {
        return new Promise((resolve, reject) => {
            if (typeof GM_xmlhttpRequest !== 'function') {
                reject(new Error('当前脚本管理器不支持 GM_xmlhttpRequest'));
                return;
            }
            GM_xmlhttpRequest({
                method: 'GET',
                url: url,
                headers: { Accept: 'application/json' },
                timeout: 25000,
                onload: response => {
                    if (response.status !== 200) {
                        reject(new Error('HTTP ' + response.status));
                        return;
                    }
                    try {
                        const data = JSON.parse(String(response.responseText || ''));
                        if (!validateHltbShard(data)) {
                            throw new Error('JSON 分片版本或记录数量不正确');
                        }
                        resolve(data);
                    } catch (error) {
                        reject(new Error('HLTB JSON 分片解析失败：' + error.message));
                    }
                },
                onerror: () => reject(new Error('网络/TLS 连接失败')),
                ontimeout: () => reject(new Error('请求超时'))
            });
        });
    }

    async function downloadHltbShard(shardKey) {
        const relativePath = '/gh/WuLinLee/steam-extension-all-in-one@'
            + HLTB_DATA_COMMIT + '/data/hltb/'
            + encodeURIComponent(shardKey) + '.json';
        const errors = [];
        for (const host of HLTB_CDN_HOSTS) {
            const url = host + relativePath;
            try {
                const data = await requestHltbShardFromUrl(url);
                console.log('[Steam++ HLTB] 已加载 ' + shardKey + '.json：'
                    + data.count + ' 条，来源 ' + host);
                return data;
            } catch (error) {
                errors.push(host + '：' + (error && error.message ? error.message : '请求失败'));
                console.warn('[Steam++ HLTB] 分片读取失败，尝试备用 CDN：', url, error);
            }
        }
        throw new Error('HLTB 数据分片下载失败：' + errors.join('；'));
    }

    async function getHltbShard(shardKey) {
        if (hltbShardMemory[shardKey]) return hltbShardMemory[shardKey];
        if (hltbShardPromises[shardKey]) return hltbShardPromises[shardKey];

        const loadPromise = (async () => {
            const cacheKey = 'steampp_hltb_' + HLTB_DATA_VERSION + '_shard_' + shardKey;
            const cacheTimeKey = cacheKey + '_time';

            try {
                const cachedTime = Number(await GM_getValue(cacheTimeKey, 0));
                const cachedText = await GM_getValue(cacheKey, '');
                if (typeof cachedText === 'string' && cachedText.length > 0
                    && Date.now() - cachedTime < HLTB_CACHE_TTL) {
                    const cachedData = JSON.parse(cachedText);
                    if (validateHltbShard(cachedData)) {
                        hltbShardMemory[shardKey] = cachedData;
                        return cachedData;
                    }
                }
            } catch (error) {
                console.warn('[Steam++ HLTB] 本地 ' + shardKey + '.json 缓存不可用：', error);
            }

            const data = await downloadHltbShard(shardKey);
            hltbShardMemory[shardKey] = data;
            try {
                await GM_setValue(cacheKey, JSON.stringify(data));
                await GM_setValue(cacheTimeKey, Date.now());
            } catch (error) {
                console.warn('[Steam++ HLTB] 分片无法写入本地缓存，本次仍可查询：', error);
            }
            return data;
        })();

        hltbShardPromises[shardKey] = loadPromise;
        try {
            return await loadPromise;
        } finally {
            delete hltbShardPromises[shardKey];
        }
    }


    function validateHltbAppIdShard(data) {
        return !!data && data.v === 2
            && data.snapshot === HLTB_DATA_SNAPSHOT
            && data.hltb_snapshot === HLTB_SNAPSHOT_DATE
            && Array.isArray(data.records)
            && Number(data.count) === data.records.length
            && data.records.every(entry => {
                if (!Array.isArray(entry) || (entry.length !== 3 && entry.length !== 4)) {
                    return false;
                }

                const appId = Number(entry[0]);
                const hltbId = Number(entry[1]);
                const bucket = entry[2];
                if (!Number.isSafeInteger(appId) || appId <= 0 ||
                    !Number.isSafeInteger(hltbId) || hltbId <= 0 ||
                    !(bucket === null || bucket === '' || typeof bucket === 'string')) {
                    return false;
                }
                if (typeof bucket === 'string' && bucket &&
                    !/^(?:0-9|[a-z]|other)$/.test(bucket)) {
                    return false;
                }

                if (entry.length === 3) return true;
                if (!Array.isArray(entry[3])) return false;
                const seen = new Set([appId]);
                return entry[3].every(value => {
                    const relatedAppId = Number(value);
                    if (!Number.isSafeInteger(relatedAppId) || relatedAppId <= 0 ||
                        seen.has(relatedAppId)) {
                        return false;
                    }
                    seen.add(relatedAppId);
                    return true;
                });
            });
    }

    function requestHltbAppIdShardFromUrl(url) {
        return new Promise((resolve, reject) => {
            if (typeof GM_xmlhttpRequest !== 'function') {
                reject(new Error('当前脚本管理器不支持 GM_xmlhttpRequest'));
                return;
            }
            GM_xmlhttpRequest({
                method: 'GET',
                url: url,
                headers: { Accept: 'application/json' },
                timeout: 25000,
                onload: response => {
                    if (!response || response.status !== 200) {
                        reject(new Error('HTTP ' + (response ? response.status : '无响应')));
                        return;
                    }
                    try {
                        const data = JSON.parse(String(response.responseText || ''));
                        if (!validateHltbAppIdShard(data)) {
                            throw new Error('AppID 分片版本、快照或记录数量不正确');
                        }
                        resolve(data);
                    } catch (error) {
                        reject(new Error('HLTB AppID 分片解析失败：' + error.message));
                    }
                },
                onerror: () => reject(new Error('AppID 分片网络/TLS 连接失败')),
                ontimeout: () => reject(new Error('AppID 分片请求超时'))
            });
        });
    }

    async function downloadHltbAppIdShard(shardIndex) {
        const shardName = String(shardIndex).padStart(2, '0');
        const relativePath = '/gh/WuLinLee/steam-extension-all-in-one@'
            + HLTB_DATA_COMMIT + '/data/hltb/appids/' + shardName + '.json';
        const errors = [];
        for (const host of HLTB_CDN_HOSTS) {
            const url = host + relativePath;
            try {
                const data = await requestHltbAppIdShardFromUrl(url);
                console.log('[Steam++ HLTB] 已加载 AppID ' + shardName + '.json：'
                    + data.count + ' 条，来源 ' + host);
                return data;
            } catch (error) {
                errors.push(host + '：' + (error && error.message ? error.message : '请求失败'));
                console.warn('[Steam++ HLTB] AppID 分片读取失败，尝试备用 CDN：', url, error);
            }
        }
        throw new Error('HLTB AppID 分片下载失败：' + errors.join('；'));
    }

    async function getHltbAppIdShard(shardIndex) {
        const shardName = String(shardIndex).padStart(2, '0');
        if (hltbAppIdShardMemory[shardName]) return hltbAppIdShardMemory[shardName];
        if (hltbAppIdShardPromises[shardName]) return hltbAppIdShardPromises[shardName];

        const loadPromise = (async () => {
            const cacheKey = 'steampp_hltb_' + HLTB_DATA_VERSION + '_appids_' + shardName;
            const cacheTimeKey = cacheKey + '_time';

            try {
                const cachedTime = Number(await GM_getValue(cacheTimeKey, 0));
                const cachedText = await GM_getValue(cacheKey, '');
                if (typeof cachedText === 'string' && cachedText.length > 0
                    && Date.now() - cachedTime < HLTB_CACHE_TTL) {
                    const cachedData = JSON.parse(cachedText);
                    if (validateHltbAppIdShard(cachedData)) {
                        hltbAppIdShardMemory[shardName] = cachedData;
                        return cachedData;
                    }
                }
            } catch (error) {
                console.warn('[Steam++ HLTB] 本地 AppID ' + shardName + '.json 缓存不可用：', error);
            }

            const data = await downloadHltbAppIdShard(shardIndex);
            hltbAppIdShardMemory[shardName] = data;
            try {
                await GM_setValue(cacheKey, JSON.stringify(data));
                await GM_setValue(cacheTimeKey, Date.now());
            } catch (error) {
                console.warn('[Steam++ HLTB] AppID 分片无法写入本地缓存，本次仍可查询：', error);
            }
            return data;
        })();

        hltbAppIdShardPromises[shardName] = loadPromise;
        try {
            return await loadPromise;
        } finally {
            delete hltbAppIdShardPromises[shardName];
        }
    }

    async function getHltbAppIdMapping(targetAppId) {
        const steamAppId = String(targetAppId == null ? '' : targetAppId).trim();
        if (!/^\d+$/.test(steamAppId)) return null;

        const numericAppId = Number(steamAppId);
        if (!Number.isSafeInteger(numericAppId) || numericAppId <= 0) return null;

        const appIdShardIndex = numericAppId % HLTB_APPID_SHARD_COUNT;
        const appIdShard = await getHltbAppIdShard(appIdShardIndex);
        return appIdShard.records.find(entry =>
            Array.isArray(entry) && Number(entry[0]) === numericAppId
        ) || null;
    }

    async function fetchHltbByRelatedAppIds(targetAppId) {
        const steamAppId = String(targetAppId == null ? '' : targetAppId).trim();
        const mapping = await getHltbAppIdMapping(steamAppId);
        if (!mapping) return null;

        const expectedHltbId = Number(mapping[1]);
        if (!Number.isSafeInteger(expectedHltbId) || expectedHltbId <= 0 ||
            !Array.isArray(mapping[3]) || !mapping[3].length) {
            return null;
        }

        const currentAppId = Number(steamAppId);
        const seen = new Set([currentAppId]);
        const candidates = [];
        for (const value of mapping[3]) {
            const relatedAppId = Number(value);
            if (!Number.isSafeInteger(relatedAppId) || relatedAppId <= 0 ||
                seen.has(relatedAppId)) {
                continue;
            }
            seen.add(relatedAppId);
            candidates.push(relatedAppId);
        }

        candidates.sort((a, b) => a - b);
        const limitedCandidates = candidates.slice(
            0, HLTB_RELATED_APPID_API_MAX_CANDIDATES
        );
        if (!limitedCandidates.length) return null;

        console.info('[Steam++ HLTB] 当前 AppID 在线 API 未命中，尝试同一 HLTB ID 的关联 AppID：',
            steamAppId, '->', expectedHltbId, limitedCandidates);

        return new Promise(resolve => {
            let remaining = limitedCandidates.length;
            let settled = false;
            const finish = value => {
                if (settled) return;
                settled = true;
                resolve(value);
            };

            limitedCandidates.forEach(candidateAppId => {
                fetchHltbBySteamAppId(candidateAppId).then(result => {
                    if (settled) return;
                    if (result && Number(result.hltbId) === expectedHltbId) {
                        result.source = 'steam-appid-api-related';
                        result.relatedSteamAppId = String(candidateAppId);
                        result.requestedSteamAppId = steamAppId;
                        finish(result);
                        return;
                    }

                    remaining -= 1;
                    if (remaining === 0) finish(null);
                }).catch(error => {
                    console.warn('[Steam++ HLTB] 关联 AppID API 请求失败：',
                        candidateAppId, error);
                    remaining -= 1;
                    if (remaining === 0) finish(null);
                });
            });
        });
    }

    async function fetchHltbByLocalAppId(targetAppId) {
        const steamAppId = String(targetAppId == null ? '' : targetAppId).trim();
        const mapping = await getHltbAppIdMapping(steamAppId);
        if (!mapping) return null;

        const hltbId = Number(mapping[1]);
        const titleShardKey = String(mapping[2] || '');
        // 只有本地时长快照中存在标题分片时，才能继续离线读取。
        if (!Number.isSafeInteger(hltbId) || hltbId <= 0 || !titleShardKey) return null;

        const titleShard = await getHltbShard(titleShardKey);
        const row = titleShard.records.find(record =>
            Array.isArray(record) && Number(record[HLTB_RECORD_INDEX.id]) === hltbId
        );
        const candidate = rowToHltbCandidate(row, steamAppId);
        if (!candidate) return null;
        candidate.source = 'offline-steam-appid';
        return candidate;
    }

    let hltbAliasIndexPromise = null;

    function validateHltbAliasIndex(data) {
        return !!data && data.v === 1
            && data.snapshot === HLTB_DATA_SNAPSHOT
            && data.hltb_snapshot === HLTB_SNAPSHOT_DATE
            && Array.isArray(data.aliases)
            && Number(data.count) === data.aliases.length;
    }

    function requestHltbAliasIndexFromUrl(url) {
        return new Promise((resolve, reject) => {
            if (typeof GM_xmlhttpRequest !== 'function') {
                reject(new Error('当前脚本管理器不支持 GM_xmlhttpRequest'));
                return;
            }
            GM_xmlhttpRequest({
                method: 'GET',
                url: url,
                headers: { Accept: 'application/json' },
                timeout: 15000,
                onload: response => {
                    if (!response || response.status !== 200) {
                        reject(new Error('HTTP ' + (response ? response.status : '无响应')));
                        return;
                    }
                    try {
                        const data = JSON.parse(String(response.responseText || ''));
                        if (!validateHltbAliasIndex(data)) {
                            throw new Error('别名索引版本或记录数量不正确');
                        }
                        resolve(data);
                    } catch (error) {
                        reject(new Error('HLTB 英文别名索引解析失败：' + error.message));
                    }
                },
                onerror: () => reject(new Error('别名索引网络/TLS 连接失败')),
                ontimeout: () => reject(new Error('别名索引请求超时'))
            });
        });
    }

    async function downloadHltbAliasIndex() {
        const relativePath = '/gh/WuLinLee/steam-extension-all-in-one@'
            + HLTB_DATA_COMMIT + '/data/hltb/aliases.json';
        const errors = [];
        for (const host of HLTB_CDN_HOSTS) {
            const url = host + relativePath;
            try {
                const data = await requestHltbAliasIndexFromUrl(url);
                console.log('[Steam++ HLTB] 已加载英文别名索引：' + data.count + ' 条，来源 ' + host);
                return data;
            } catch (error) {
                errors.push(host + '：' + (error && error.message ? error.message : '请求失败'));
                console.warn('[Steam++ HLTB] 英文别名索引读取失败，尝试备用 CDN：', url, error);
            }
        }
        throw new Error('HLTB 英文别名索引下载失败：' + errors.join('；'));
    }

    async function getHltbAliasIndex() {
        if (hltbAliasIndexPromise) return hltbAliasIndexPromise;
        hltbAliasIndexPromise = (async () => {
            const cacheKey = 'steampp_hltb_' + HLTB_DATA_VERSION + '_aliases';
            const cacheTimeKey = cacheKey + '_time';
            try {
                const cachedTime = Number(await GM_getValue(cacheTimeKey, 0));
                const cachedText = await GM_getValue(cacheKey, '');
                if (typeof cachedText === 'string' && cachedText.length > 0
                    && Date.now() - cachedTime < HLTB_CACHE_TTL) {
                    const cachedData = JSON.parse(cachedText);
                    if (validateHltbAliasIndex(cachedData)) return cachedData;
                }
            } catch (error) {
                console.warn('[Steam++ HLTB] 本地英文别名索引缓存不可用：', error);
            }

            const data = await downloadHltbAliasIndex();
            try {
                await GM_setValue(cacheKey, JSON.stringify(data));
                await GM_setValue(cacheTimeKey, Date.now());
            } catch (error) {
                console.warn('[Steam++ HLTB] 英文别名索引无法写入本地缓存，本次仍可查询：', error);
            }
            return data;
        })().catch(error => {
            hltbAliasIndexPromise = null;
            throw error;
        });
        return hltbAliasIndexPromise;
    }

    async function searchHltbByAliasIndex(title, appid, releaseDate) {
        const normalizedTitle = normalizeHltbTitle(title);
        if (!normalizedTitle) return null;

        const index = await getHltbAliasIndex();
        let entries = index.aliases.filter(entry =>
            Array.isArray(entry) && entry.length >= 4
            && entry[0] === normalizedTitle
            && Number.isSafeInteger(Number(entry[1])) && Number(entry[1]) > 0
            && typeof entry[2] === 'string'
        );
        if (!entries.length) return null;

        const yearMatch = String(releaseDate || '').match(/\b(19|20)\d{2}\b/);
        const releaseYear = yearMatch ? Number(yearMatch[0]) : 0;
        if (releaseYear) {
            const sameYear = entries.filter(entry => Number(entry[3]) === releaseYear);
            if (sameYear.length) entries = sameYear;
        }

        const uniqueEntries = [];
        const seen = new Set();
        entries.forEach(entry => {
            const key = String(entry[1]) + '/' + entry[2];
            if (seen.has(key)) return;
            seen.add(key);
            uniqueEntries.push(entry);
        });

        const candidates = [];
        for (const entry of uniqueEntries) {
            const hltbId = Number(entry[1]);
            const shardKey = entry[2];
            const shard = await getHltbShard(shardKey);
            const row = shard.records.find(record =>
                Array.isArray(record) && Number(record[HLTB_RECORD_INDEX.id]) === hltbId
            );
            if (!row) continue;

            const candidate = rowToHltbCandidate(row, appid);
            if (!candidate) continue;
            if (releaseYear && candidate.releaseYear
                && candidate.releaseYear !== releaseYear) continue;

            candidate.matchScore = 1;
            candidates.push(candidate);
        }

        candidates.sort((first, second) => {
            const firstYear = releaseYear && first.releaseYear === releaseYear ? 1 : 0;
            const secondYear = releaseYear && second.releaseYear === releaseYear ? 1 : 0;
            if (firstYear !== secondYear) return secondYear - firstYear;
            if (first.isPc !== second.isPc) return first.isPc ? -1 : 1;
            return second.allStylesPolled - first.allStylesPolled;
        });

        if (candidates.length === 1) {
            return { game: candidates[0], candidates: [], matchType: 'alias' };
        }
        return candidates.length
            ? { game: null, candidates: candidates.slice(0, 8), matchType: 'alias' }
            : null;
    }

    function bigramSimilarity(first, second) {
        if (first === second) return 1;
        if (first.length < 3 || second.length < 3) return 0;
        const pairs = new Map();
        for (let i = 0; i < first.length - 1; i++) {
            const pair = first.slice(i, i + 2);
            pairs.set(pair, (pairs.get(pair) || 0) + 1);
        }
        let intersection = 0;
        for (let i = 0; i < second.length - 1; i++) {
            const pair = second.slice(i, i + 2);
            const count = pairs.get(pair) || 0;
            if (count > 0) {
                intersection++;
                pairs.set(pair, count - 1);
            }
        }
        return (2 * intersection) / (first.length + second.length - 2);
    }

    function rowToHltbCandidate(row, appid) {
        if (!Array.isArray(row) || row.length < 8) return null;
        const id = Number(row[HLTB_RECORD_INDEX.id]);
        const title = String(row[HLTB_RECORD_INDEX.name] || '').trim();
        if (!Number.isSafeInteger(id) || id <= 0 || !title) return null;

        return {
            hltbId: id,
            title: title,
            steamAppId: String(appid),
            releaseYear: Number(row[HLTB_RECORD_INDEX.year]) || 0,
            isPc: row[HLTB_RECORD_INDEX.pc] === true,
            mainStory: row[HLTB_RECORD_INDEX.main],
            mainStoryWithExtras: row[HLTB_RECORD_INDEX.extra],
            completionist: row[HLTB_RECORD_INDEX.completionist],
            allStylesPolled: Number(row[HLTB_RECORD_INDEX.votes]) || 0
        };
    }

    function searchHltbInShard(title, appid, releaseDate, records) {
        const query = normalizeHltbTitle(title);
        if (!query) return { candidates: [], matchType: 'none' };

        const yearMatch = String(releaseDate || '').match(/\b(19|20)\d{2}\b/);
        const releaseYear = yearMatch ? Number(yearMatch[0]) : 0;
        const simplifiedQuery = simplifyHltbTitle(title);
        let matchedRows = [];
        let matchType = 'exact';

        for (const row of records) {
            if (!Array.isArray(row) || row.length < 8) continue;
            if (normalizeHltbTitle(row[HLTB_RECORD_INDEX.name]) === query) {
                matchedRows.push({ row: row, score: 1 });
            }
        }

        if (!matchedRows.length) {
            matchType = 'alias';
            for (const row of records) {
                if (!Array.isArray(row) || row.length < 8) continue;
                const aliases = row[HLTB_RECORD_INDEX.aliases];
                if (Array.isArray(aliases) && aliases.some(alias =>
                    normalizeHltbTitle(alias) === query
                )) {
                    matchedRows.push({ row: row, score: 1 });
                }
            }
        }

        if (!matchedRows.length && simplifiedQuery && simplifiedQuery !== query) {
            matchType = 'simplified';
            for (const row of records) {
                if (!Array.isArray(row) || row.length < 8) continue;
                if (normalizeHltbTitle(row[HLTB_RECORD_INDEX.name]) === simplifiedQuery) {
                    matchedRows.push({ row: row, score: 0.98 });
                }
            }
        }

        if (!matchedRows.length && query.length >= 4) {
            matchType = 'similar';
            for (const row of records) {
                if (!Array.isArray(row) || row.length < 8) continue;
                const candidateName = normalizeHltbTitle(row[HLTB_RECORD_INDEX.name]);
                if (!candidateName) continue;
                let score = bigramSimilarity(query, candidateName);
                if (Math.min(query.length, candidateName.length) >= 5
                    && (candidateName.includes(query) || query.includes(candidateName))) {
                    score = Math.max(score, 0.84);
                }
                if (score >= 0.78) matchedRows.push({ row: row, score: score });
            }
        }

        const candidates = matchedRows
            .map(item => {
                const candidate = rowToHltbCandidate(item.row, appid);
                if (!candidate) return null;
                candidate.matchScore = item.score;
                return candidate;
            })
            .filter(Boolean)
            .sort((first, second) => {
                const firstYear = releaseYear && first.releaseYear === releaseYear ? 1 : 0;
                const secondYear = releaseYear && second.releaseYear === releaseYear ? 1 : 0;
                if (firstYear !== secondYear) return secondYear - firstYear;
                if (first.isPc !== second.isPc) return first.isPc ? -1 : 1;
                if (first.matchScore !== second.matchScore) return second.matchScore - first.matchScore;
                return second.allStylesPolled - first.allStylesPolled;
            })
            .slice(0, 8);

        // 只有唯一的精确标题才自动展示，避免把同名或近似游戏猜错。
        if ((matchType === 'exact' || matchType === 'alias') && candidates.length === 1) {
            const only = candidates[0];
            if (!releaseYear || !only.releaseYear || only.releaseYear === releaseYear) {
                return { game: only, candidates: [], matchType: matchType };
            }
        }

        return {
            game: null,
            candidates: candidates,
            matchType: candidates.length ? matchType : 'none'
        };
    }

    function renderHltbPopup(popup, state) {
        if (!popup || popup.closed) return;
        const query = escapeHltbHtml(state.query || '');
        let body = '';
        let actions = '';

        if (state.loading) {
            body = '<div class="notice">正在优先按 Steam AppID 查询 HLTB；未收录时自动读取本地数据分片…</div>';
        } else if (state.error || state.notFound) {
            const message = state.error || state.message
                || '社区 HLTB 数据快照中没有找到匹配记录。';
            body = '<div class="notice' + (state.error ? ' error' : '') + '">'
                + escapeHltbHtml(message) + '</div>';
            actions = '<div class="actions"><button id="hltb-retry" type="button">重新查询</button></div>';
        } else if (state.candidates && state.candidates.length) {
            const heading = state.matchType === 'alias'
                ? '通过备用英文标题找到以下记录，请核对游戏版本：'
                : (state.matchType === 'exact'
                    ? '发现多个同名版本，请选择正确的游戏：'
                    : (state.matchType === 'simplified'
                        ? '发现标题变体候选，请确认是否为本体游戏：'
                        : '发现名称相近的候选，请人工核对后再进入：'));

            const cards = state.candidates.map(candidate => {
                const detailsUrl = HLTB_ORIGIN + '/game/' + candidate.hltbId;
                const yearText = candidate.releaseYear || '发行年份未知';
                const platformText = candidate.isPc ? '包含 PC 平台' : '其他/未标记 PC 平台';
                return '<article class="candidate">'
                    + '<div class="candidate-head"><div>'
                    + '<a class="game-title" href="' + detailsUrl + '" target="_self">'
                    + escapeHltbHtml(candidate.title) + '</a>'
                    + '<div class="meta">HLTB ID ' + candidate.hltbId
                    + ' · ' + yearText + ' · ' + platformText + '</div>'
                    + '</div><a class="open-link" href="' + detailsUrl
                    + '" target="_self">打开</a></div>'
                    + '<div class="times">'
                    + '<div><span>主线</span><strong>' + formatHltbHours(candidate.mainStory) + '</strong></div>'
                    + '<div><span>主线 + 额外内容</span><strong>'
                    + formatHltbHours(candidate.mainStoryWithExtras) + '</strong></div>'
                    + '<div><span>完成度 100%</span><strong>'
                    + formatHltbHours(candidate.completionist) + '</strong></div>'
                    + '</div></article>';
            }).join('');

            body = '<div class="notice">' + heading + '</div>'
                + '<div class="candidate-list">' + cards + '</div>';
            
        } else if (state.game) {
            const game = state.game;
            const detailsUrl = HLTB_ORIGIN + '/game/' + game.hltbId;
            let sourceLabel = '社区数据快照：' + HLTB_SNAPSHOT_DATE;
            if (game.source === 'steam-appid-api') {
                const updatedAt = game.lastUpdatedAt ? new Date(game.lastUpdatedAt) : null;
                sourceLabel = updatedAt && Number.isFinite(updatedAt.getTime())
                    ? 'AppID 映射数据更新于 ' + updatedAt.toLocaleDateString()
                    : '数据来源：Steam AppID 映射接口';
            }
            body = '<article class="game"><div class="game-content">'
                + '<a class="game-title" href="' + detailsUrl + '" target="_self">'
                + escapeHltbHtml(game.title) + '</a>'
                + '<div class="meta">Steam AppID ' + escapeHltbHtml(game.steamAppId)
                + ' · HLTB ID ' + game.hltbId
                + (game.releaseYear ? ' · ' + game.releaseYear : '') + '</div>'
                + '<div class="times">'
                + '<div><span>主线</span><strong>' + formatHltbHours(game.mainStory) + '</strong></div>'
                + '<div><span>主线 + 额外内容</span><strong>'
                + formatHltbHours(game.mainStoryWithExtras) + '</strong></div>'
                + '<div><span>完成度 100%</span><strong>'
                + formatHltbHours(game.completionist) + '</strong></div>'
                + '</div><a class="detail-link" href="' + detailsUrl
                + '" target="_self">打开 HLTB 游戏详情</a>'
                + '<div class="updated">' + escapeHltbHtml(sourceLabel) + '</div>'
                + '</div></article>';
            
        }

        const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
            + '<meta name="viewport" content="width=device-width,initial-scale=1">'
            + '<title>HowLongToBeat</title><style>'
            + ':root{color-scheme:dark}*{box-sizing:border-box}'
            + 'body{margin:0;background:#171a21;color:#c7d5e0;font:14px/1.5 Arial,sans-serif}'
            + '.wrap{max-width:850px;margin:0 auto;padding:28px 24px 38px}'
            + '.brand{font-size:23px;font-weight:700;color:#fff;margin-bottom:5px}'
            + '.sub{color:#8f98a0;margin-bottom:22px;overflow-wrap:anywhere}'
            + '.notice{padding:16px;background:#202b36;border:1px solid #344452;border-radius:6px;color:#dce7ef}'
            + '.notice.error{border-color:#854a4a;color:#ffd1d1}'
            + '.actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px}'
            + 'button,.open-link{border:0;border-radius:4px;background:#417a9b;color:#fff;'
            + 'padding:8px 13px;font-weight:700;cursor:pointer;text-decoration:none}'
            + 'button:hover,.open-link:hover,.detail-link:hover{background:#5597bb}'
            + '.candidate-list{display:flex;flex-direction:column;gap:10px;margin-top:14px}'
            + '.candidate,.game{background:#202b36;border:1px solid #344452;border-radius:7px;padding:16px}'
            + '.candidate-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}'
            + '.game-content{min-width:0;flex:1}'
            + '.game-title{display:inline-block;color:#67c1f5;font-size:18px;font-weight:700;text-decoration:none;overflow-wrap:anywhere}'
            + '.game-title:hover{color:#fff;text-decoration:underline}'
            + '.meta{margin-top:4px;color:#8f98a0;font-size:12px}'
            + '.times{display:flex;gap:24px;flex-wrap:wrap;margin-top:15px}'
            + '.times div{display:flex;flex-direction:column;gap:3px}'
            + '.times span{font-size:12px;color:#8f98a0}'
            + '.times strong{font-size:15px;color:#e5edf5}'
            + '.detail-link{display:inline-block;margin-top:18px;padding:8px 13px;border-radius:4px;'
            + 'background:#417a9b;color:#fff;text-decoration:none;font-weight:700}'
            + '.updated{margin-top:12px;color:#77838f;font-size:11px}'
            + '@media(max-width:560px){.wrap{padding:20px 14px}.times{gap:14px}.game-title{font-size:17px}}'
            + '</style></head><body><main class="wrap"><div class="brand">HowLongToBeat</div>'
            + '<div class="sub">Steam 游戏对应的 HLTB 通关时间 · ' + query + '</div>'
            + '<section id="hltb-result">' + body + '</section>'
            + actions + '</main></body></html>';

        try {
            popup.document.open();
            popup.document.write(html);
            popup.document.close();
            const retryButton = popup.document.getElementById('hltb-retry');
            if (retryButton && typeof state.onRetry === 'function') {
                retryButton.addEventListener('click', state.onRetry);
            }
        } catch (error) {
            console.warn('[Steam++ HLTB] 无法更新原生弹窗内容：', error);
        }
    }

    function clearLegacyHltbCsvCache() {
        if (typeof GM_deleteValue !== 'function') return;
        try {
            Promise.resolve(GM_deleteValue('steampp_hltb_dataset_csv_v1')).catch(() => {});
            Promise.resolve(GM_deleteValue('steampp_hltb_dataset_csv_time_v1')).catch(() => {});
        } catch (error) {
            console.warn('[Steam++ HLTB] 清理旧 CSV 缓存失败：', error);
        }
    }

    async function main() {
        const appid = getAppId();
        if (!appid) return;

        // 保留原来的购买区域、HLTB 按钮位置和 SteamDB 按钮样式。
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

        let hltbBtn = container.querySelector('#hltb-py-btn');
        const staleHltbBtn = document.getElementById('hltb-py-btn');
        if (!hltbBtn) {
            if (staleHltbBtn && staleHltbBtn.parentElement !== container) {
                staleHltbBtn.remove();
            }
            hltbBtn = createButton('HLTB', '#', 'hltb-py-btn', '6px');
            hltbBtn.title = '点击后在 Steam 原生窗口显示 HLTB 通关时间';
            container.insertBefore(hltbBtn, steamdbBtn);
        } else {
            container.insertBefore(hltbBtn, steamdbBtn);
        }

        hltbBtn.style.setProperty('display', 'inline-block', 'important');
        hltbBtn.style.setProperty('visibility', 'visible', 'important');
        hltbBtn.style.setProperty('opacity', '1', 'important');
        hltbBtn.title = '点击后在 Steam 原生窗口显示 HLTB 通关时间';

        if (hltbBtn.dataset.clickBound !== 'true') {
            hltbBtn.dataset.clickBound = 'true';
            hltbBtn.addEventListener('click', event => {
                event.preventDefault();

                // 必须在用户点击手势内同步创建 Steam 原生 CEF 独立窗口。
                const initialName = cleanHltbName(
                    getSteamSlugName() || getGameTitle() || ''
                );
                const resultWindow = window.open('about:blank', '_blank');
                if (!resultWindow) {
                    alert('Steam 未能创建 HLTB 独立窗口，请检查 Steam 客户端的弹窗限制后重试。');
                    return;
                }

                const loadHltbData = async () => {
                    if (!resultWindow || resultWindow.closed) return;
                    renderHltbPopup(resultWindow, { query: initialName, loading: true });

                    try {
                        const details = await fetchAppDetails(appid);
                        let targetAppId = appid;
                        let displayName = (details && details.name)
                            || initialName || ('Steam AppID ' + appid);
                        let releaseDate = details ? details.releaseDate : null;

                        // DLC 必须使用 fullgame 本体 AppID、英文名称和本体发行年份。
                        if (details && details.type === 'dlc' && details.fullgame) {
                            targetAppId = details.fullgame.appid;
                            const parentDetails = await fetchAppDetails(targetAppId);
                            displayName = (parentDetails && parentDetails.name)
                                || details.fullgame.name || displayName;
                            releaseDate = parentDetails ? parentDetails.releaseDate : null;
                        }

                        if (!resultWindow || resultWindow.closed) return;

                        hltbBtn.title = '正在按 Steam AppID 查询 HLTB：' + displayName;
                        let mappedGame = null;
                        try {
                            mappedGame = await fetchHltbBySteamAppId(targetAppId);
                        } catch (apiError) {
                            console.warn('[Steam++ HLTB] AppID 映射请求失败，改用本地分片：', apiError);
                        }
                        if (!resultWindow || resultWindow.closed) return;

                        if (!mappedGame) {
                            try {
                                mappedGame = await fetchHltbByRelatedAppIds(targetAppId);
                            } catch (relatedApiError) {
                                console.warn('[Steam++ HLTB] 关联 AppID 查询失败，继续使用本地数据：',
                                    relatedApiError);
                            }
                        }

                        if (!resultWindow || resultWindow.closed) return;

                        if (mappedGame) {
                            mappedGame.source = mappedGame.source || 'steam-appid-api';
                            const yearMatch = String(releaseDate || '').match(/\b(19|20)\d{2}\b/);
                            if (yearMatch) mappedGame.releaseYear = Number(yearMatch[0]);
                            renderHltbPopup(resultWindow, { query: displayName, game: mappedGame });
                            hltbBtn.title = 'HLTB：' + mappedGame.title +
                                (mappedGame.source === 'steam-appid-api-related' ? '（关联 AppID）' : '');
                            return;
                        }

                        let localMappedGame = null;
                        try {
                            localMappedGame = await fetchHltbByLocalAppId(targetAppId);
                        } catch (localMapError) {
                            console.warn('[Steam++ HLTB] 本地 AppID 映射查询失败，继续使用标题匹配：', localMapError);
                        }
                        if (!resultWindow || resultWindow.closed) return;
                        if (localMappedGame) {
                            const yearMatch = String(releaseDate || '').match(/\b(19|20)\d{2}\b/);
                            if (!localMappedGame.releaseYear && yearMatch) {
                                localMappedGame.releaseYear = Number(yearMatch[0]);
                            }
                            renderHltbPopup(resultWindow, { query: displayName, game: localMappedGame });
                            hltbBtn.title = 'HLTB：' + localMappedGame.title + '（本地 AppID）';
                            return;
                        }

                        console.info('[Steam++ HLTB] 在线及本地 AppID 映射未命中，使用本地 JSON 分片：' + targetAppId);
                        const shardKey = getHltbShardKey(displayName);
                        hltbBtn.title = '正在读取 HLTB ' + shardKey + '.json：' + displayName;

                        const shard = await getHltbShard(shardKey);
                        if (!resultWindow || resultWindow.closed) return;

                        let result = searchHltbInShard(
                            displayName, targetAppId, releaseDate, shard.records
                        );

                        // 正式标题分片未命中时，使用离线别名索引定位其他首字母分片。
                        if (!result.game) {
                            try {
                                const aliasResult = await searchHltbByAliasIndex(
                                    displayName, targetAppId, releaseDate
                                );
                                if (aliasResult && (aliasResult.game
                                    || (aliasResult.candidates && aliasResult.candidates.length))) {
                                    result = aliasResult;
                                }
                            } catch (aliasError) {
                                console.warn('[Steam++ HLTB] 英文别名索引查询失败：', aliasError);
                            }
                        }

                        if (result.game) {
                            renderHltbPopup(resultWindow, { query: displayName, game: result.game });
                            hltbBtn.title = 'HLTB：' + result.game.title;
                        } else if (result.candidates && result.candidates.length) {
                            renderHltbPopup(resultWindow, {
                                query: displayName,
                                candidates: result.candidates,
                                matchType: result.matchType
                            });
                            hltbBtn.title = 'HLTB：找到 ' + result.candidates.length + ' 个候选';
                        } else {
                            renderHltbPopup(resultWindow, {
                                query: displayName,
                                notFound: true,
                                message: 'AppID 映射接口未收录该游戏，英文标题及离线别名库中也没有找到可靠匹配。',
                                onRetry: loadHltbData
                            });
                            hltbBtn.title = 'HLTB 未找到可靠匹配';
                        }
                    } catch (error) {
                        console.warn('[Steam++ HLTB] 离线数据查询失败：', error);
                        if (resultWindow && !resultWindow.closed) {
                            renderHltbPopup(resultWindow, {
                                query: initialName,
                                error: error && error.message ? error.message : 'HLTB 查询失败',
                                onRetry: loadHltbData
                            });
                        }
                        hltbBtn.title = 'HLTB 查询失败';
                    }
                };

                loadHltbData();
            });
        }
    }

    clearLegacyHltbCsvCache();

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', main);
    } else {
        main();
    }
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
