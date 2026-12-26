// ==UserScript==
// @name        ！！！！！！！！Steam++！！！！！！！！
// @namespace   https://github.com/WuLinLee/steam-extension-all-in-one/
// @updateURL    https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @downloadURL  https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @version      2.66
// @description  steam++
// @author         AI服务人类
// @license      No general license · Remixed & AI‑refactored derivative work, non‑commercial study & personal‑use only
// @match        https://steamcommunity.com/*
// @match        *://store.steampowered.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @connect      augmentedsteam.com
// @connect      bartervg.com
// @connect      steampy.com
// @connect      hltbapi.codepotatoes.de
// @connect      store.steampowered.com
// @run-at       document-end
// ==/UserScript==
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
    const currentCountry = 'cn';
    const CURRENCY_SYMBOLS = {
        'CNY': '¥', 'JPY': '¥', 'TRY': 'TL', 'USD': '$', 'HKD': 'HK$',
    };
    const getSymbol = cur => CURRENCY_SYMBOLS[cur] || cur;
    const formatPrice = (amount, currency) => {
        if (amount == null || isNaN(amount)) return '?';
        const sym = getSymbol(currency);
        return (currency === 'JPY') ? sym + Math.round(amount) : sym + amount.toFixed(2);
    };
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

    function insertWishlistPrice(row, info) {
        if (!row || !info || !info.lowest || !info.lowest.price) return;
        const old = row.querySelector('.game_lowest_price');
        if (old) old.remove();

        const div = createPriceElement(info);
        div.style.cssText = 'font-size:12px; color:#acf; display:inline-block; margin-left:auto; padding-left:12px; flex-shrink:0; vertical-align:middle; white-space:nowrap;';

        const mainContainer = row.querySelector('div.lZzQoZsDjew-');
        if (mainContainer) {
            mainContainer.appendChild(div);
            return;
        }

        const bottomContainer = row.querySelector('div.E4PXslhR-fI-');
        if (bottomContainer) {
            const pyButton = bottomContainer.querySelector('.py-check-btn');
            if (pyButton) pyButton.insertAdjacentElement('afterend', div);
            else bottomContainer.appendChild(div);
            return;
        }

        row.insertBefore(div, row.firstChild);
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
            insertWishlistPrice(row, wishlistPricesCache[key]);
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
            insertWishlistPrice(row, wishlistPricesCache[key]);
        });
    }
    function refreshWishlistPrices() {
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
    const FA_BUNDLE_RETRY_MAX = 2;
    const FA_BUNDLE_RETRY_DELAY = 30 * 1000;
    let faBundleData = null;
    let faBundleLoading = false;
    let faBundleRetryTimer = null;
    let faBundleRetryCount = 0;
    function getBundleCount(appId) {
        if (!faBundleData || !appId) return 0;
        const entry = faBundleData[String(appId)];
        return entry ? (entry.bundles || 0) : 0;
    }
    function faNormalizeBundleCache(value) {
        if (!value) return null;
        if (typeof value === 'string') {
            try { value = JSON.parse(value); } catch(e) { return null; }
        }
        if (!value || typeof value !== 'object') return null;
        return Object.keys(value).length > 0 ? value : null;
    }
    function faBundleRequestFailed(staleCache) {
        faBundleLoading = false;
        if (staleCache) {
            faBundleData = staleCache;
            console.log('[Bundle] 在线更新失败，改用过期缓存: ' + Object.keys(staleCache).length + ' 条记录');
            scanCards();
            return;
        }
        if (faBundleRetryCount >= FA_BUNDLE_RETRY_MAX) return;
        faBundleRetryCount += 1;
        clearTimeout(faBundleRetryTimer);
        faBundleRetryTimer = setTimeout(faLoadBundleData, FA_BUNDLE_RETRY_DELAY * faBundleRetryCount);
        console.log('[Bundle] 第 ' + faBundleRetryCount + ' 次重试已安排');
    }
    function faLoadBundleData() {
        if (faBundleData || faBundleLoading) return;
        faBundleLoading = true;
        var cached = faNormalizeBundleCache(GM_getValue(FA_BUNDLE_CACHE_KEY, null));
        var cachedTime = Number(GM_getValue(FA_BUNDLE_CACHE_KEY_TIME, 0)) || 0;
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
                var json = null;
                try {
                    if (r && r.status >= 200 && r.status < 300) {
                        json = JSON.parse(r.responseText);
                    }
                } catch(e) {
                    console.warn('[Bundle] 数据解析失败:', e);
                }
                if (!json || typeof json !== 'object' || Object.keys(json).length < 7000) {
                    console.warn('[Bundle] 数据未通过校验（HTTP ' + (r ? r.status : '?') + '）');
                    faBundleRequestFailed(cached);
                    return;
                }
                faBundleData = json;
                faBundleLoading = false;
                faBundleRetryCount = 0;
                GM_setValue(FA_BUNDLE_CACHE_KEY, json);
                GM_setValue(FA_BUNDLE_CACHE_KEY_TIME, Date.now());
                console.log('[Bundle] 数据加载完成: ' + Object.keys(json).length + ' 条记录');
                scanCards();
            },
            onerror: function() {
                console.warn('[Bundle] 数据获取失败（网络错误）');
                faBundleRequestFailed(cached);
            },
            ontimeout: function() {
                console.warn('[Bundle] 数据获取超时');
                faBundleRequestFailed(cached);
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
            span.className = 'fa-single-page-lowest';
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

    function isVisibleElement(element) {
        return !!(element && element.getClientRects && element.getClientRects().length > 0);
    }

    function findPurchaseArea() {
        const selectors = [
            '.game_area_purchase_game_wrapper .game_area_purchase_game',
            'div.game_area_purchase_game:not(.demo_above_purchase)'
        ];
        for (const selector of selectors) {
            const nodes = document.querySelectorAll(selector);
            for (const node of nodes) {
                if (node.classList.contains('demo_above_purchase')) continue;
                if (isVisibleElement(node)) return node;
            }
        }
        return null;
    }

    function waitForPurchaseArea() {
        const findTarget = () => findPurchaseArea()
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
                resolve(findTarget());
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

    // 原有 16 组地区版映射与 OneShot 第 17 项完整保留；Wuppo 为新增第 18 项。
    // 每项格式：[HLTB ID, 同一作品的 Steam AppID 列表]。
    // 已核实的云豹亚洲版 / 欧美版映射：零之轨迹：改（10599）与 Ys IX（70939）。
    // OneShot：Steam AppID 420530，对应 HLTB ID 36582。
    // Wuppo: Definitive Edition：Steam AppID 400630，对应 HLTB ID 40259。
    const HLTB_VERIFIED_APPID_GROUPS = [
        [36582, [420530]],
        [6426, [1668530, 1732390]],
        [10598, [1461920, 1668520]],
        [10599, [1457520, 1668510]], // Zero no Kiseki Kai / Trails from Zero
        [14320, [538680, 1450120]],
        [23196, [748490, 1450090]],
        [55663, [991270, 1450080]],
        [69471, [1198090, 1457510]],
        [70939, [1351630, 1732330]], // Ys IX -Monstrum NOX-
        [82480, [1562940, 1668540]],
        [94547, [1811950, 2138610]],
        [100918, [1507720]],
        [103815, [1732340]],
        [115699, [2113920, 2668430]],
        [118898, [2570810, 2731870, 3821790]],
        [153294, [3319980]],
        [156025, [3375780, 3447040]],
        [40259, [400630]] // Wuppo: Definitive Edition
    ];

    function getHltbVerifiedAppIdGroup(targetAppId) {
        const appId = Number(targetAppId);
        if (!Number.isSafeInteger(appId) || appId <= 0) return null;
        return HLTB_VERIFIED_APPID_GROUPS.find(group =>
            Array.isArray(group[1]) && group[1].includes(appId)
        ) || null;
    }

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

    function formatHltbUpdatedDate(value) {
        const raw = String(value == null ? '' : value).trim();
        if (!raw) return '';

        // API 若返回 ISO 日期，保留接口给出的日历日期，避免时区转换造成前后偏一天。
        const isoDate = /^(\d{4}-\d{2}-\d{2})/.exec(raw);
        if (isoDate) return isoDate[1];

        const numeric = /^\d{8,}$/.test(raw) ? Number(raw) : NaN;
        const date = new Date(Number.isFinite(numeric)
            ? (numeric < 1e12 ? numeric * 1000 : numeric)
            : raw);
        if (!Number.isFinite(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return year + '-' + month + '-' + day;
    }

    function formatHltbUpdatedShortDate(value) {
        const date = formatHltbUpdatedDate(value);
        return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.slice(2) : '';
    }

    function fetchHltbByApiPath(apiPath, requestedSteamAppId, expectedHltbId, source, validateSteamAppId) {
        return new Promise(resolve => {
            let settled = false;
            const finish = value => {
                if (settled) return;
                settled = true;
                resolve(value);
            };

            if (typeof GM_xmlhttpRequest !== 'function') {
                hltbTransportFailed = true;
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
                    url: 'https://hltbapi.codepotatoes.de/' + apiPath,
                    headers: { Accept: 'application/json' },
                    timeout: 7000,
                    onload: response => {
                        if (!response || response.status !== 200) {
                            if (!response || response.status >= 500 || response.status === 429 || response.status === 408) {
                                hltbTransportFailed = true;
                            }
                            finish(null);
                            return;
                        }

                        try {
                            const data = JSON.parse(response.responseText || '{}');
                            const responseHltbId = Number(data && data.hltbId);
                            let hltbId = 0;
                            let hltbIdSource = '';
                            if (Number.isSafeInteger(responseHltbId) && responseHltbId > 0) {
                                hltbId = responseHltbId;
                                hltbIdSource = 'api';
                            } else if (Number.isSafeInteger(Number(expectedHltbId)) && Number(expectedHltbId) > 0) {
                                hltbId = Number(expectedHltbId);
                                hltbIdSource = 'script-verified';
                            }
                            const title = String(data && data.title || '').trim();
                            const requestedAppId = String(requestedSteamAppId == null
                                ? ''
                                : requestedSteamAppId).trim();
                            const responseSteamAppId = String(data && data.steamAppId != null
                                ? data.steamAppId
                                : '').trim();
                            let steamAppId = '';
                            let steamAppIdSource = '';
                            if (/^\d+$/.test(responseSteamAppId) && Number(responseSteamAppId) > 0) {
                                steamAppId = responseSteamAppId;
                                steamAppIdSource = 'api';
                            } else if (/^\d+$/.test(requestedAppId) &&
                                getHltbVerifiedAppIdGroup(requestedAppId)) {
                                steamAppId = requestedAppId;
                                steamAppIdSource = 'script-verified';
                            }

                            if (!Number.isSafeInteger(hltbId) || hltbId <= 0 || !hltbIdSource ||
                                !steamAppId || !steamAppIdSource || !title ||
                                (expectedHltbId && hltbId !== Number(expectedHltbId)) ||
                                (validateSteamAppId && steamAppId !== requestedAppId)) {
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
                                hltbIdSource: hltbIdSource,
                                title: title,
                                steamAppId: steamAppId,
                                steamAppIdSource: steamAppIdSource,
                                imageUrl: imageUrl,
                                mainStory: mainStory,
                                mainStoryWithExtras: mainStoryWithExtras,
                                completionist: completionist,
                                lastUpdatedAt: data.lastUpdatedAt || '',
                                source: source
                            });
                        } catch (error) {
                            console.warn('[Steam++ HLTB] 在线 API 响应解析失败：', error);
                            finish(null);
                        }
                    },
                    onerror: () => { hltbTransportFailed = true; finish(null); },
                    ontimeout: () => { hltbTransportFailed = true; finish(null); },
                    onabort: () => { hltbTransportFailed = true; finish(null); }
                });
            } catch (error) {
                console.warn('[Steam++ HLTB] 在线查询请求无法发起：', error);
                hltbTransportFailed = true;
                finish(null);
            }
        });
    }

    function fetchHltbBySteamAppId(targetAppId) {
        const steamAppId = String(targetAppId == null ? '' : targetAppId).trim();
        if (!/^\d+$/.test(steamAppId)) return Promise.resolve(null);
        return fetchHltbByApiPath(
            'steam/' + encodeURIComponent(steamAppId),
            steamAppId,
            null,
            'steam-appid-api',
            true
        );
    }

    function fetchHltbByHltbId(targetHltbId, requestedSteamAppId) {
        const hltbId = String(targetHltbId == null ? '' : targetHltbId).trim();
        if (!/^\d+$/.test(hltbId)) return Promise.resolve(null);
        return fetchHltbByApiPath(
            'hltb/' + encodeURIComponent(hltbId),
            requestedSteamAppId,
            Number(hltbId),
            'hltb-id-api',
            false
        );
    }

    async function fetchHltbByRelatedAppIds(targetAppId) {
        const group = getHltbVerifiedAppIdGroup(targetAppId);
        if (!group) return null;

        const expectedHltbId = Number(group[0]);
        const currentAppId = Number(targetAppId);
        for (const relatedAppId of group[1]) {
            if (relatedAppId === currentAppId) continue;

            const result = await fetchHltbBySteamAppId(relatedAppId);
            if (!result || Number(result.hltbId) !== expectedHltbId) continue;

            result.source = 'steam-appid-api-related';
            result.relatedSteamAppId = String(relatedAppId);
            result.requestedSteamAppId = String(currentAppId);
            return result;
        }
        return null;
    }

    let hltbResolveCache = {};
    let hltbTransportFailed = false;

    async function resolveHltbGame(appid) {
        const cacheKey = String(appid);
        if (hltbResolveCache[cacheKey]) return hltbResolveCache[cacheKey];

        const task = (async () => {
            hltbTransportFailed = false;
            const initialName = cleanHltbName(getSteamSlugName() || getGameTitle() || '');
            let displayName = initialName || ('Steam AppID ' + appid);
            const details = await fetchAppDetails(appid);
            displayName = (details && details.name) || displayName;
            let targetAppId = appid;

            // DLC 自动回退到 Steam /api/appdetails 返回的本体 fullgame.appid。
            if (details && details.type === 'dlc' && details.fullgame) {
                targetAppId = details.fullgame.appid;
                const parentDetails = await fetchAppDetails(targetAppId);
                displayName = (parentDetails && parentDetails.name)
                    || details.fullgame.name || displayName;
            }

            const verifiedGroup = getHltbVerifiedAppIdGroup(targetAppId);
            let game = await fetchHltbBySteamAppId(targetAppId);

            // 对已核实的地区版映射，直查结果也必须与对应 HLTB ID 一致。
            if (game && verifiedGroup && Number(game.hltbId) !== Number(verifiedGroup[0])) {
                game = null;
            }

            // Steam AppID 未命中时，先尝试同组其他地区 AppID。
            if (!game) {
                game = await fetchHltbByRelatedAppIds(targetAppId);
            }

            // 仍未命中时，使用映射表中已核实的 HLTB ID 直接取回该游戏数据。
            // 只有返回的 HLTB ID 与映射值完全一致，才接受结果。
            if (!game && verifiedGroup) {
                game = await fetchHltbByHltbId(verifiedGroup[0], targetAppId);
            }

            return {
                displayName: displayName,
                targetAppId: targetAppId,
                verifiedGroup: verifiedGroup,
                game: game,
                lookupError: !game && hltbTransportFailed
            };
        })();

        hltbResolveCache[cacheKey] = task;
        try {
            const resolved = await task;
            if (!resolved.game) delete hltbResolveCache[cacheKey];
            return resolved;
        } catch (error) {
            delete hltbResolveCache[cacheKey];
            throw error;
        }
    }

    const HLTB_INLINE_ID = 'hltb-inline-summary';

    function findVisibleHltbTitleAnchor() {
        const candidates = [
            '#appHubAppName',
            '#appHubAppName_responsive',
            '.apphub_AppName',
            '.page_title_area h1',
            'div.game_area_purchase_game:not(.demo_above_purchase) h2.title'
        ];
        for (const selector of candidates) {
            const nodes = document.querySelectorAll(selector);
            for (const node of nodes) {
                if (node.getClientRects && node.getClientRects().length > 0) return node;
            }
        }
        return null;
    }

    function findInlineHltbMountHost(anchor) {
        if (!anchor || typeof anchor.matches !== 'function' || typeof anchor.closest !== 'function') return null;
        if (!anchor.matches('#appHubAppName, #appHubAppName_responsive, .apphub_AppName, .page_title_area h1')) {
            return null;
        }
        return anchor.closest('.apphub_HeaderStandardTop')
            || anchor.closest('.apphub_HomeHeaderContent')
            || anchor.closest('#gameHeaderImageCtn')
            || anchor.closest('.page_title_area');
    }

    function getInlineTitleTextRightEdge(anchor) {
        let right = 0;
        if (!anchor || typeof document.createRange !== 'function') return right;
        try {
            const range = document.createRange();
            for (const node of anchor.childNodes) {
                if (node.nodeType !== 3 || !node.textContent || !node.textContent.trim()) continue;
                range.selectNodeContents(node);
                const rects = range.getClientRects ? range.getClientRects() : [];
                for (const rect of rects) {
                    if (rect && rect.width > 0) right = Math.max(right, rect.right);
                }
            }
        } catch (error) { }
        return right;
    }

    function getInlineTitleTextVerticalCenter(anchor) {
        if (!anchor || typeof document.createRange !== 'function') return 0;
        let top = Infinity;
        let bottom = -Infinity;
        try {
            const range = document.createRange();
            for (const node of anchor.childNodes) {
                if (node.nodeType !== 3 || !node.textContent || !node.textContent.trim()) continue;
                range.selectNodeContents(node);
                const rects = range.getClientRects ? range.getClientRects() : [];
                for (const rect of rects) {
                    if (!rect || rect.width <= 0 || rect.height <= 0) continue;
                    top = Math.min(top, rect.top);
                    bottom = Math.max(bottom, rect.bottom);
                }
            }
        } catch (error) { }
        return Number.isFinite(top) && Number.isFinite(bottom) ? (top + bottom) / 2 : 0;
    }

    function layoutInlineHltbCard(widget) {
        if (!widget || !widget.classList.contains('is-header-overlay')) return;
        const host = widget.parentElement;
        if (!host || typeof host.getBoundingClientRect !== 'function') return;
        const hostRect = host.getBoundingClientRect();
        if (!hostRect || hostRect.width <= 0) return;

        widget.style.left = '0px';
        widget.style.top = '50%';
        widget.style.maxWidth = '';

        let anchor = widget.__hltbTitleAnchor;
        if (!anchor || (typeof host.contains === 'function' && !host.contains(anchor))) {
            anchor = host.querySelector('#appHubAppName, #appHubAppName_responsive, .apphub_AppName');
        }
        const textRight = getInlineTitleTextRightEdge(anchor);

        let rightBound = hostRect.right;
        let otherRect = null;
        const otherSite = host.querySelector('.apphub_OtherSiteInfo');
        if (otherSite && typeof otherSite.getBoundingClientRect === 'function') {
            otherRect = otherSite.getBoundingClientRect();
            if (otherRect && otherRect.width > 0 && otherRect.left > hostRect.left) {
                rightBound = Math.min(rightBound, otherRect.left);
            }
        }

        // 整个信息组以游戏标题文字的中心线为垂直基准。
        let alignCenter = getInlineTitleTextVerticalCenter(anchor);
        if (!alignCenter && otherRect && otherRect.height > 0) {
            alignCenter = otherRect.top + otherRect.height / 2;
        }
        if (!alignCenter) alignCenter = hostRect.top + hostRect.height / 2;
        widget.style.top = (alignCenter - hostRect.top - (host.clientTop || 0)).toFixed(1) + 'px';

        // 紧跟标题右侧左对齐，剩余空间不足时只收缩摘要自身的最大宽度。
        const preferredLeft = textRight > hostRect.left ? textRight + 24 : hostRect.left + 8;
        const available = Math.max(0, rightBound - 8 - preferredLeft);
        widget.style.left = Math.round(preferredLeft - hostRect.left) + 'px';
        widget.style.maxWidth = Math.round(available) + 'px';

        // 成功状态为两排：把上下两排之间的分界线对齐到标题中心线。
        if (!widget.classList.contains('is-status')) {
            const cells = Array.from(widget.children).filter(child =>
                child.classList && child.classList.contains('hltb-inline-cell')
            );
            if (cells.length >= 6) {
                let topRowBottom = -Infinity;
                let bottomRowTop = Infinity;
                for (let index = 0; index < 3; index += 1) {
                    topRowBottom = Math.max(topRowBottom, cells[index].getBoundingClientRect().bottom);
                }
                for (let index = 3; index < 6; index += 1) {
                    bottomRowTop = Math.min(bottomRowTop, cells[index].getBoundingClientRect().top);
                }
                const rowBoundary = (topRowBottom + bottomRowTop) / 2;
                if (Number.isFinite(rowBoundary)) {
                    const currentTop = parseFloat(widget.style.top) || 0;
                    widget.style.top = (currentTop + alignCenter - rowBoundary).toFixed(1) + 'px';
                }
            }
        }
    }

    function setInlineHltbState(widget, state, game) {
        if (!widget) return;
        widget.textContent = '';
        widget.classList.remove('is-loading', 'is-error', 'is-status');
        widget.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');

        const appendCell = (labelText, valueText, className) => {
            const cell = document.createElement('span');
            cell.className = 'hltb-inline-cell' + (className ? ' ' + className : '');
            const label = document.createElement('span');
            label.className = 'hltb-inline-label';
            label.textContent = labelText;
            cell.appendChild(label);
            if (valueText !== '') {
                const value = document.createElement('strong');
                value.className = 'hltb-inline-value';
                value.textContent = valueText;
                cell.appendChild(value);
            }
            widget.appendChild(cell);
        };

        const appendStatus = text => {
            const status = document.createElement('span');
            status.className = 'hltb-inline-status';
            status.textContent = text;
            widget.appendChild(status);
        };

        if (state === 'loading') {
            widget.classList.add('is-loading', 'is-status');
            appendCell('HLTB', '', 'is-brand');
            appendStatus('加载中…');
            widget.title = 'HowLongToBeat 查询中…（点击查看详情）';
            layoutInlineHltbCard(widget);
            return;
        }

        const items = state === 'game' && game ? [
            { label: '主线剧情', value: game.mainStory },
            { label: '主线 + 支线', value: game.mainStoryWithExtras },
            { label: '完美通关', value: game.completionist }
        ] : [];
        const hasData = items.some(item =>
            Number.isFinite(Number(item.value)) && Number(item.value) > 0
        );

        if (!hasData) {
            const isError = state === 'error';
            if (isError) widget.classList.add('is-error');
            widget.classList.add('is-status');
            appendCell('HLTB', '', 'is-brand');
            appendStatus(isError ? '查询失败' : '暂无数据');
            widget.title = isError
                ? 'HowLongToBeat 在线接口暂时无法访问，点击查看详情并重试'
                : 'HowLongToBeat 暂无这款游戏的时长数据，点击查看详情';
            layoutInlineHltbCard(widget);
            return;
        }

        const updatedDate = formatHltbUpdatedShortDate(game.lastUpdatedAt);
        appendCell('HLTB', updatedDate ? 'SCANNED ' + updatedDate : '', 'is-brand');

        const steamId = /^\d+$/.test(String(game.steamAppId || '').trim())
            ? String(game.steamAppId).trim()
            : '—';
        const hltbId = Number(game.hltbId);
        appendCell('STEAM ID', steamId, 'is-id');
        appendCell('HLTB ID', Number.isSafeInteger(hltbId) && hltbId > 0 ? String(hltbId) : '—', 'is-id');

        items.forEach((item, index) => {
            const hours = Number(item.value);
            const valueText = Number.isFinite(hours) && hours > 0
                ? formatHltbHours(hours)
                : '—';
            appendCell(item.label, valueText, index === 0 ? 'is-main' : '');
        });

        widget.title = 'HowLongToBeat：' + items.map(item =>
            item.label + ' ' + formatHltbHours(item.value)
        ).join('，') + '（点击查看详情）';
        layoutInlineHltbCard(widget);
    }

    function buildInlineHltbWidget(appid) {
        const widget = document.createElement('span');
        widget.id = HLTB_INLINE_ID;
        widget.className = 'hltb-inline-summary';
        widget.dataset.appid = String(appid);
        widget.setAttribute('role', 'group');
        widget.setAttribute('aria-label', 'HowLongToBeat 通关时长');
        widget.tabIndex = 0;
        widget.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            openHltbPopup(widget.dataset.appid || appid, document.getElementById('hltb-py-btn'));
        });
        widget.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            openHltbPopup(widget.dataset.appid || appid, document.getElementById('hltb-py-btn'));
        });
        setInlineHltbState(widget, 'loading');
        return widget;
    }

    async function initInlineHltbSummary(appid) {
        let state = null;
        let game = null;
        const appidText = String(appid);

        const ensureWidget = () => {
            if (getAppId() !== appidText) return null;
            let widget = document.getElementById(HLTB_INLINE_ID);
            if (widget && widget.dataset.appid === appidText) {
                return widget;
            }
            if (widget) widget.remove();
            const anchor = findVisibleHltbTitleAnchor();
            if (!anchor) return null;
            widget = buildInlineHltbWidget(appid);
            const host = findInlineHltbMountHost(anchor);
            if (host) {
                if (window.getComputedStyle && window.getComputedStyle(host).position === 'static') {
                    host.style.position = 'relative';
                }
                // 卡片保持在标题行内，与标题垂直居中对齐，不再排到标题下方。
                widget.classList.add('is-header-overlay');
                widget.__hltbTitleAnchor = anchor;
                host.appendChild(widget);
                layoutInlineHltbCard(widget);
            } else {
                anchor.appendChild(widget);
            }
            return widget;
        };

        let attempts = 0;
        const waitForMount = () => {
            if (getAppId() !== appidText) return;
            const widget = ensureWidget();
            if (widget) {
                if (state) setInlineHltbState(widget, state, game);
                return;
            }
            attempts += 1;
            if (attempts < 50) setTimeout(waitForMount, 300);
        };

        // 先挂出“查询中…”占位，结果出来后无论成功、失败还是无数据都会更新显示。
        waitForMount();

        let resolved = null;
        try {
            resolved = await resolveHltbGame(appid);
        } catch (error) {
            resolved = null;
        }
        if (getAppId() !== appidText) return;
        if (!resolved) {
            state = 'error';
        } else if (resolved.game) {
            game = resolved.game;
            state = 'game';
        } else {
            state = resolved.lookupError ? 'error' : 'empty';
        }

        const widget = ensureWidget();
        if (widget) {
            setInlineHltbState(widget, state, game);
        } else {
            waitForMount();
        }
    }

    GM_addStyle(`
        .hltb-inline-summary {
            display: grid;
            grid-template-columns: repeat(3, auto);
            align-items: center;
            row-gap: 0;
            column-gap: 28px;
            width: fit-content;
            max-width: 100%;
            box-sizing: border-box;
            margin: 8px auto 12px;
            padding: 0;
            font-family: "Motiva Sans", Arial, sans-serif;
            font-size: 13px;
            font-weight: 400;
            line-height: 1.25;
            color: #c7d5e0;
            white-space: normal;
            text-align: left;
            cursor: pointer;
            letter-spacing: normal;
            user-select: none;
            text-shadow: 0 1px 1px rgba(0, 0, 0, 0.24);
        }
        .hltb-inline-summary.is-header-overlay {
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            margin: 0;
            z-index: 3;
        }
        .hltb-inline-summary.is-status {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .hltb-inline-cell {
            display: grid;
            grid-template-columns: 1fr 112px;
            align-items: center;
            column-gap: 0;
            justify-self: stretch;
            width: 100%;
            white-space: nowrap;
        }
        .hltb-inline-summary.is-status .hltb-inline-cell {
            display: inline-flex;
            width: auto;
        }
        .hltb-inline-label {
            color: #8fa4b5;
            font-size: 11px;
            font-weight: 600;
            line-height: 14px;
            letter-spacing: 0.45px;
            text-transform: uppercase;
        }
        .hltb-inline-value {
            color: #dbe7ef;
            font-size: 14px;
            font-weight: 600;
            line-height: 17px;
            letter-spacing: normal;
            text-align: center;
            font-variant-numeric: tabular-nums;
        }
        .hltb-inline-summary > :nth-child(-n + 3) .hltb-inline-value {
            font-size: 11px;
            line-height: 14px;
            letter-spacing: 0.45px;
        }
        .hltb-inline-cell.is-brand .hltb-inline-label { color: #66c0f4; }
        .hltb-inline-cell.is-brand .hltb-inline-value { color: #8fa4b5; }
        .hltb-inline-cell.is-id .hltb-inline-value { color: #9fc7df; }
        .hltb-inline-cell.is-main .hltb-inline-value { color: #f2c94c; }
        .hltb-inline-status {
            font-size: 12px;
            color: #94a7b7;
            white-space: nowrap;
        }
        .hltb-inline-summary.is-loading .hltb-inline-status { animation: hltb-inline-pulse 1.2s ease-in-out infinite; }
        .hltb-inline-summary.is-error .hltb-inline-status { color: #d5b08a; }
        @keyframes hltb-inline-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        .hltb-inline-summary:focus-visible {
            outline: 1px solid #67c1f5;
            outline-offset: 2px;
        }
    `);

    function renderHltbPopup(popup, state) {
        if (!popup || popup.closed) return;

        const query = escapeHltbHtml(state.query || '');
        let body = '';
        let actions = '';
        const game = state.game || null;
        const gameHltbId = game ? Number(game.hltbId) : 0;
        const hasDetail = Number.isSafeInteger(gameHltbId) && gameHltbId > 0;
        const detailUrl = hasDetail ? HLTB_ORIGIN + '/game/' + gameHltbId : '';
        // 只有成功取得游戏数据时才显示详情链接；未找到时留在 about:blank 弹窗内。
        const detailLink = hasDetail
            ? '<a class="detail-link floating-link" href="' + escapeHltbHtml(detailUrl)
                + '" target="_self">打开 HLTB 游戏详情</a>'
            : '';

        if (state.loading) {
            body = '<div class="notice">正在查询 HLTB 在线接口，请稍候…</div>';
        } else if (game) {
            const sourceLabel = game.source === 'hltb-id-api'
                ? '通过已核实的 HLTB ID ' + game.hltbId + ' 获取'
                : (game.source === 'steam-appid-api-related'
                    ? '通过关联 Steam AppID ' + game.relatedSteamAppId + ' 找到'
                    : '来源：HLTB 在线 AppID 接口');
            const updatedDate = formatHltbUpdatedDate(game.lastUpdatedAt);
            const updatedLabel = updatedDate ? ' · 在线数据更新于 ' + updatedDate : '';
            const cover = game.imageUrl
                ? '<img class="cover" src="' + escapeHltbHtml(game.imageUrl)
                    + '" alt="' + escapeHltbHtml(game.title) + ' 封面">'
                : '';
            body = '<article class="game">'
                + cover
                + '<div class="game-content">'
                + '<a class="game-title" href="' + detailUrl + '" target="_self">'
                + escapeHltbHtml(game.title) + '</a>'
                + '<div class="meta">Steam AppID ' + escapeHltbHtml(game.steamAppId)
                + ' · HLTB ID ' + Number(game.hltbId) + '</div>'
                + '<div class="times">'
                + '<div><span>主线</span><strong>' + formatHltbHours(game.mainStory) + '</strong></div>'
                + '<div><span>主线 + 额外内容</span><strong>'
                + formatHltbHours(game.mainStoryWithExtras) + '</strong></div>'
                + '<div><span>完成度 100%</span><strong>'
                + formatHltbHours(game.completionist) + '</strong></div>'
                + '</div>'
                + '<div class="updated">' + escapeHltbHtml(sourceLabel + updatedLabel) + '</div>'
                + '</div></article>';
        } else {
            const message = state.error || state.message
                || '在线接口及已核实的关联 Steam AppID 均未找到这款游戏。';
            body = '<div class="notice' + (state.error ? ' error' : '') + '">'
                + escapeHltbHtml(message) + '</div>';
            actions = '<div class="actions"><button id="hltb-retry" type="button">重新查询</button></div>';
        }

        const html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
            + '<meta name="viewport" content="width=device-width,initial-scale=1">'
            + '<title>HowLongToBeat</title><style>'
            + ':root{color-scheme:dark}*{box-sizing:border-box}'
            + 'body{margin:0;background:#171a21;color:#c7d5e0;font:14px/1.5 Arial,sans-serif}'
            + '.wrap{max-width:850px;margin:0 auto;padding:28px 24px 92px}'
            + '.brand{font-size:23px;font-weight:700;color:#fff;margin-bottom:5px}'
            + '.sub{color:#8f98a0;margin-bottom:22px;overflow-wrap:anywhere}'
            + '.notice,.game{padding:16px;background:#202b36;border:1px solid #344452;border-radius:7px}'
            + '.notice{color:#dce7ef}.notice.error{border-color:#854a4a;color:#ffd1d1}'
            + '.actions{display:flex;gap:12px;margin-top:16px}'
            + 'button,.detail-link{display:inline-block;border:0;border-radius:4px;background:#417a9b;'
            + 'color:#fff;padding:8px 13px;font-weight:700;cursor:pointer;text-decoration:none}'
            + 'button:hover,.detail-link:hover{background:#5597bb}'
            + '.game{display:flex;align-items:flex-start;gap:18px}'
            + '.cover{display:block;flex:0 0 128px;width:128px;max-height:184px;object-fit:cover;'
            + 'border-radius:4px;background:#111;box-shadow:0 2px 8px rgba(0,0,0,.35)}'
            + '.game-content{min-width:0;flex:1}'
            + '.game-title{display:inline-block;color:#67c1f5;font-size:19px;font-weight:700;text-decoration:none;overflow-wrap:anywhere}'
            + '.game-title:hover{color:#fff;text-decoration:underline}'
            + '.meta,.updated{margin-top:5px;color:#8f98a0;font-size:12px}'
            + '.times{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px}'
            + '.times div{display:flex;flex-direction:column;gap:4px;min-width:0;padding:9px 11px;border:1px solid rgba(255,255,255,.07);border-radius:5px;background:rgba(255,255,255,.035)}'
            + '.times span{font-size:12px;color:#8f98a0;line-height:1.35}'
            + '.times strong{font-size:17px;font-weight:700;color:#e5edf5;line-height:1.3}'
            + '.updated{margin-top:12px;font-size:11px}'
            + '.floating-link{position:fixed;right:22px;bottom:20px;z-index:1000;'
            + 'box-shadow:0 4px 16px rgba(0,0,0,.45);white-space:nowrap}'
            + '@media(max-width:560px){.wrap{padding:20px 14px 86px}.game{gap:12px}.cover{flex-basis:92px;width:92px;max-height:136px}.times{grid-template-columns:1fr;gap:8px}.floating-link{right:12px;bottom:12px}}'
            + '</style></head><body><main class="wrap"><div class="brand">HowLongToBeat</div>'
            + '<div class="sub">Steam 游戏对应的 HLTB 通关时间 · ' + query + '</div>'
            + '<section id="hltb-result">' + body + '</section>'
            + actions + '</main>'
            + detailLink
            + '</body></html>';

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
    function openHltbPopup(appid, hltbBtn) {
        const setButtonTitle = value => {
            if (hltbBtn) hltbBtn.title = value;
        };
        // 必须在点击事件内同步创建 Steam 原生 CEF 独立窗口。
        const initialName = cleanHltbName(
            getSteamSlugName() || getGameTitle() || ''
        );
        const resultWindow = window.open('about:blank', '_blank');
        if (!resultWindow) {
            alert('Steam 未能创建 HLTB 独立窗口，请检查 Steam 客户端的弹窗限制后重试。');
            return;
        }

        const runQuery = async () => {
            if (!resultWindow || resultWindow.closed) return;
            let displayName = initialName || ('Steam AppID ' + appid);
            let verifiedGroup = null;
            renderHltbPopup(resultWindow, { query: displayName, loading: true });

            try {
                const resolved = await resolveHltbGame(appid);
                displayName = resolved.displayName;
                verifiedGroup = resolved.verifiedGroup;
                const game = resolved.game;

                if (!resultWindow || resultWindow.closed) return;
                setButtonTitle('正在按 Steam AppID 查询 HLTB：' + displayName);
                if (game) {
                    renderHltbPopup(resultWindow, { query: displayName, game: game });
                    setButtonTitle('HLTB：' + game.title);
                } else {
                    const fallbackMessage = verifiedGroup
                        ? '当前 Steam AppID、已核实的关联地区版 AppID 及 HLTB ID 均未返回可用的通关数据。'
                        : '在线接口未找到这款游戏。';
                    renderHltbPopup(resultWindow, {
                        query: displayName,
                        message: fallbackMessage,
                        onRetry: runQuery
                    });
                    setButtonTitle(verifiedGroup ? 'HLTB 数据暂不可用' : 'HLTB 未找到');
                }
            } catch (error) {
                console.warn('[Steam++ HLTB] 在线查询失败：', error);
                if (resultWindow && !resultWindow.closed) {
                    renderHltbPopup(resultWindow, {
                        query: displayName,
                        error: error && error.message ? error.message : 'HLTB 查询失败',
                        onRetry: runQuery
                    });
                }
                setButtonTitle('HLTB 查询失败');
            }
        };

        runQuery();
    }

    async function ensureHltbButtons(appid) {
        const targetElement = await waitForPurchaseArea();
        if (!targetElement) return null;
        const appidText = String(appid);
        if (getAppId() !== appidText) return null;

        const staleContainers = document.querySelectorAll('#hltb-steamdb-button-container');
        let container = targetElement.querySelector('#hltb-steamdb-button-container');
        staleContainers.forEach(node => {
            if (node !== container) node.remove();
        });
        if (!container) {
            container = document.createElement('div');
            container.id = 'hltb-steamdb-button-container';
            container.style.cssText = 'display: block; text-align: left; margin-top: 8px;';
            targetElement.appendChild(container);
        }
        container.dataset.appid = appidText;

        let steamdbBtn = document.getElementById('steamdb-py-btn');
        if (!steamdbBtn) {
            steamdbBtn = createButton(
                'SteamDB',
                'https://steamdb.info/app/' + appid + '/',
                'steamdb-py-btn',
                '0'
            );
            container.appendChild(steamdbBtn);
        } else {
            steamdbBtn.href = 'https://steamdb.info/app/' + appid + '/';
            if (steamdbBtn.parentElement !== container) container.appendChild(steamdbBtn);
        }
        steamdbBtn.dataset.appid = appidText;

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

        hltbBtn.dataset.appid = appidText;
        hltbBtn.style.setProperty('display', 'inline-block', 'important');
        hltbBtn.style.setProperty('visibility', 'visible', 'important');
        hltbBtn.style.setProperty('opacity', '1', 'important');
        hltbBtn.title = '点击后在 Steam 原生窗口显示 HLTB 通关时间';

        if (hltbBtn.dataset.clickBound !== 'true') {
            hltbBtn.dataset.clickBound = 'true';
            hltbBtn.addEventListener('click', event => {
                event.preventDefault();
                openHltbPopup(hltbBtn.dataset.appid || appidText, hltbBtn);
            });
        }
        return container;
    }

    let hltbLastUrl = location.href;
    let hltbSyncTimer = null;
    let hltbSyncRunning = false;
    let hltbSyncPending = false;
    let hltbPageAppId = null;
    let hltbInlinePendingAppId = null;
    let hltbResizeTimer = null;

    function resetHltbUi() {
        const widget = document.getElementById(HLTB_INLINE_ID);
        if (widget) widget.remove();
        document.querySelectorAll('#hltb-steamdb-button-container').forEach(node => node.remove());
        const staleHltb = document.getElementById('hltb-py-btn');
        if (staleHltb) staleHltb.remove();
        const staleSteamdb = document.getElementById('steamdb-py-btn');
        if (staleSteamdb) staleSteamdb.remove();
    }

    async function syncHltbPage() {
        if (hltbSyncRunning) {
            hltbSyncPending = true;
            return;
        }
        const appid = getAppId();
        if (!appid) return;
        hltbSyncRunning = true;
        try {
            if (hltbPageAppId !== appid) {
                hltbPageAppId = appid;
                resetHltbUi();
            }

            const widget = document.getElementById(HLTB_INLINE_ID);
            if (!widget || widget.dataset.appid !== appid) {
                if (widget) widget.remove();
                if (hltbInlinePendingAppId !== appid) {
                    hltbInlinePendingAppId = appid;
                    Promise.resolve(initInlineHltbSummary(appid)).finally(() => {
                        if (hltbInlinePendingAppId === appid) hltbInlinePendingAppId = null;
                    });
                }
            }

            const container = document.getElementById('hltb-steamdb-button-container');
            const buttonsReady = container && container.dataset.appid === appid
                && container.querySelector('#hltb-py-btn')
                && container.querySelector('#steamdb-py-btn');
            if (!buttonsReady) {
                if (container) container.remove();
                await ensureHltbButtons(appid);
            }
        } finally {
            hltbSyncRunning = false;
            if (hltbSyncPending) {
                hltbSyncPending = false;
                scheduleHltbSync(120);
            }
        }
    }

    function scheduleHltbSync(delay) {
        clearTimeout(hltbSyncTimer);
        hltbSyncTimer = setTimeout(() => {
            hltbSyncTimer = null;
            syncHltbPage();
        }, delay == null ? 300 : delay);
    }

    function startHltbPageWatcher() {
        try {
            ['pushState', 'replaceState'].forEach(method => {
                const original = history[method];
                if (typeof original !== 'function' || original.__hltbWrapped) return;
                const wrapped = function () {
                    const result = original.apply(this, arguments);
                    scheduleHltbSync(250);
                    return result;
                };
                wrapped.__hltbWrapped = true;
                history[method] = wrapped;
            });
        } catch (error) { }

        window.addEventListener('popstate', () => scheduleHltbSync(250));
        window.addEventListener('hashchange', () => scheduleHltbSync(250));
        window.addEventListener('pageshow', () => scheduleHltbSync(250));
        window.addEventListener('resize', () => {
            clearTimeout(hltbResizeTimer);
            hltbResizeTimer = setTimeout(() => {
                const widget = document.getElementById(HLTB_INLINE_ID);
                if (widget) layoutInlineHltbCard(widget);
            }, 150);
        });

        // Steam 商店站内跳转不一定会触发 popstate；轮询 URL 与界面完整性作为兜底。
        setInterval(() => {
            if (location.href !== hltbLastUrl) {
                hltbLastUrl = location.href;
                scheduleHltbSync(200);
                return;
            }
            if (!getAppId()) return;
            const widget = document.getElementById(HLTB_INLINE_ID);
            const container = document.getElementById('hltb-steamdb-button-container');
            if (!widget || !container) scheduleHltbSync(120);
        }, 700);

        new MutationObserver(() => {
            if (!getAppId()) return;
            const widget = document.getElementById(HLTB_INLINE_ID);
            const container = document.getElementById('hltb-steamdb-button-container');
            if (!widget || !container) scheduleHltbSync(450);
        }).observe(document.body, { childList: true, subtree: true });
    }

    function main() {
        syncHltbPage();
        startHltbPageWatcher();
    }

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
    console.log('[Steam++ PY查价] 模块已启动');
    const API_PY_STORE = "https://steampy.com/xboot/common/plugIn/getGame";
    const API_PY_SEARCH = "https://steampy.com/xboot/usSteamGame/saleKeyByName";
    const API_STEAM_DETAILS = "https://store.steampowered.com/api/appdetails";
    const ALLOWED_DOMAINS = ["steampy.com", "store.steampowered.com"];
    function proxyRequest(url, callback) {
        try {
            const urlObj = new URL(url);
            const isAllowed = ALLOWED_DOMAINS.some(domain => urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain));
            if (!isAllowed) {
                console.error(`[Steam++ PY查价] 拦截非法请求: ${url}`);
                callback(null, false);
                return;
            }
        } catch (e) {
            callback(null, false);
            return;
        }
        GM_xmlhttpRequest({
            method: 'GET',
            url: url,
            onload: function(response) {
                if (response.status < 200 || response.status >= 300) {
                    console.warn('[Steam++ PY查价] HTTP ' + response.status);
                    callback(null, false);
                    return;
                }
                try {
                    const data = JSON.parse(response.responseText);
                    callback(data, true);
                } catch (e) {
                    console.error('[Steam++ PY查价] JSON解析失败', e);
                    callback(null, false);
                }
            },
            onerror: function(err) {
                console.error('[Steam++ PY查价] 请求失败', err);
                callback(null, false);
            },
            ontimeout: function() {
                console.error('[Steam++ PY查价] 请求超时');
                callback(null, false);
            },
            timeout: 10000
        });
    }
    function getSubIdsFromSteam(appId, callback) {
        const url = `${API_STEAM_DETAILS}?appids=${appId}&cc=cn&l=schinese`;
        proxyRequest(url, (data, ok) => {
            if (!ok || !data || !data[appId] || !data[appId].success || !data[appId].data) {
                callback(null, false);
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
            callback({ ids: subIds, names: subNames }, true);
        });
    }
    function fetchPricesBySubIds(subIdList, nameMap, appId, callback) {
        if (!subIdList || subIdList.length === 0) { callback([], false); return; }
        const targets = subIdList.slice(0, 3);
        let results = [];
        let completed = 0;
        let anyOk = false;
        targets.forEach(subId => {
            const url = `${API_PY_STORE}?subId=${subId}&appId=${appId}&type=subid`;
            proxyRequest(url, (data, ok) => {
                if (ok) anyOk = true;
                if (ok && data && data.success && data.result) {
                    const res = data.result;
                    res.versionName = nameMap[subId] || "标准版";
                    results.push(res);
                }
                completed++;
                if (completed === targets.length) callback(results, anyOk);
            });
        });
    }
    function fetchPriceByName(gameName, targetAppId, callback) {
        const cleanName = gameName.replace(/[™®©]/g, '').replace(/[:：-]/g, ' ').trim();
        const url = `${API_PY_SEARCH}?pageNumber=1&pageSize=20&sort=keyTx&order=asc&gameName=${encodeURIComponent(cleanName)}`;
        proxyRequest(url, (data, ok) => {
            if (!ok) {
                callback([], false);
                return;
            }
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
                callback(matches, true);
            } else {
                callback([], false);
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
        if (!gameId) {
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
                btn.style.color = '#66c0f4';
                btn.style.borderColor = 'rgba(102, 192, 244, 0.3)';
                getSubIdsFromSteam(appId, (steamData) => {
                    const handleResults = (results, ok) => {
                        btn.innerText = '';
                        btn.classList.remove('loading');
                        btn.style.opacity = '1';
                        if (!ok) {
                            btn.textContent = '查价失败，点击重试';
                            btn.style.color = '#ffb3b3';
                            btn.style.borderColor = 'rgba(255, 120, 120, 0.45)';
                            btn.style.cursor = 'pointer';
                            return;
                        }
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
                    if (steamData && steamData.ids && steamData.ids.length > 0) {
                        fetchPricesBySubIds(steamData.ids, steamData.names, appId, (prices) => {
                            if (prices.length > 0) handleResults(prices, true);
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
    `);
})();
