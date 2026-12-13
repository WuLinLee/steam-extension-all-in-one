// ==UserScript==
// @name        ！！！！！！！！Steam++！！！！！！！！
// @namespace   https://github.com/WuLinLee/steam-extension-all-in-one/
// @updateURL    https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @downloadURL  https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js
// @version      2.45
// @description  steam++
// @author         AI服务人类
// @license      No general license · Remixed & AI‑refactored derivative work, non‑commercial study & personal‑use only
// @match        *://store.steampowered.com/app/*
// @match        *://store.steampowered.com/wishlist/*
// @match        https://steamcommunity.com/*
// @match        *://store.steampowered.com/*
// @match        https://howlongtobeat.com/*
// @match        https://www.howlongtobeat.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @connect      augmentedsteam.com
// @connect      bartervg.com
// @connect      steampy.com
// @connect      hltbapi.codepotatoes.de
// @connect      howlongtobeat.com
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

    // 原有 16 组地区版 AppID 映射完整保留；OneShot 作为第 17 项保留在同一套统一校验。
    // 每项格式：[HLTB ID, 同一作品的 Steam AppID 列表]。原有 11 个共享组、5 个单 AppID 组不变。
    // 本次补齐两组已核实的云豹亚洲版 / 欧美版 AppID：零之轨迹：改（10599）与 Ys IX（70939）。
    // OneShot：Steam AppID 420530，对应 HLTB ID 36582；不使用单独的直达逻辑。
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
        [156025, [3375780, 3447040]]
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

    function fetchHltbByApiPath(apiPath, requestedSteamAppId, expectedHltbId, source, validateSteamAppId) {
        return new Promise(resolve => {
            let settled = false;
            const finish = value => {
                if (settled) return;
                settled = true;
                resolve(value);
            };

            if (typeof GM_xmlhttpRequest !== 'function') {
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
                            finish(null);
                            return;
                        }

                        try {
                            const data = JSON.parse(response.responseText || '{}');
                            const responseHltbId = Number(data && data.hltbId);
                            const hltbId = Number.isSafeInteger(responseHltbId) && responseHltbId > 0
                                ? responseHltbId
                                : Number(expectedHltbId || 0);
                            const title = String(data && data.title || '').trim();
                            const requestedAppId = String(requestedSteamAppId == null
                                ? ''
                                : requestedSteamAppId).trim();
                            const returnedAppId = String(data && data.steamAppId || requestedAppId);

                            if (!Number.isSafeInteger(hltbId) || hltbId <= 0 || !title ||
                                (expectedHltbId && hltbId !== Number(expectedHltbId)) ||
                                (validateSteamAppId && returnedAppId !== requestedAppId)) {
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
                                lastUpdatedAt: data.lastUpdatedAt || '',
                                source: source
                            });
                        } catch (error) {
                            console.warn('[Steam++ HLTB] 在线 API 响应解析失败：', error);
                            finish(null);
                        }
                    },
                    onerror: () => finish(null),
                    ontimeout: () => finish(null),
                    onabort: () => finish(null)
                });
            } catch (error) {
                console.warn('[Steam++ HLTB] 在线查询请求无法发起：', error);
                finish(null);
            }
        });
    }


    // 仅供“没有人工核实映射、Steam AppID 查询也失败”的游戏使用。
    // 先用 Steam 英文标题从 HLTB 搜索目录取候选 ID，再通过 codepotatoes 的 /hltb/{id} 取正式详情。
    let hltbSearchTokenValue = null;
    let hltbSearchTokenExpiresAt = 0;
    let hltbSearchTokenPromise = null;

    let hltbSearchLastError = '';

    function requestHltbSearchJson(method, url, body, extraHeaders) {
        return new Promise(resolve => {
            let settled = false;
            const finish = value => {
                if (settled) return;
                settled = true;
                resolve(value);
            };

            const headers = Object.assign({
                Accept: 'application/json',
                Referer: 'https://howlongtobeat.com/',
                Origin: 'https://howlongtobeat.com',
                'User-Agent': 'Mozilla/5.0'
            }, extraHeaders || {});

            const requestedTarget = (() => {
                try { return new URL(url, location.href); }
                catch (error) { return null; }
            })();
            const isNativeHltbPage = /^(?:www\.)?howlongtobeat\.com$/i.test(location.hostname);
            const isHltbTarget = requestedTarget &&
                /^(?:www\.)?howlongtobeat\.com$/i.test(requestedTarget.hostname);
            // HLTB 的 www 与非 www 入口可能互相跳转；固定使用当前页面 origin，确保同源。
            const target = isNativeHltbPage && isHltbTarget
                ? new URL(requestedTarget.pathname + requestedTarget.search, location.origin)
                : requestedTarget;
            const isSameOriginHltbRequest = isNativeHltbPage && target &&
                target.origin === location.origin;

            // 在 HLTB 自己的页面中，使用真实浏览器同源 fetch。
            // 这样令牌获取和搜索请求使用同一浏览器会话、IP 与 User-Agent，
            // 不再从 Steam 页面发起容易被验证页拦截的后台跨站请求。
            if (isSameOriginHltbRequest && typeof window.fetch === 'function') {
                const pageHeaders = {};
                Object.keys(headers).forEach(name => {
                    const lower = name.toLowerCase();
                    if (lower === 'origin' || lower === 'referer' ||
                        lower === 'user-agent' || lower === 'host' ||
                        lower === 'content-length' || lower === 'cookie') {
                        return;
                    }
                    pageHeaders[name] = headers[name];
                });

                const init = {
                    method: method,
                    headers: pageHeaders,
                    credentials: 'include',
                    mode: 'same-origin',
                    cache: 'no-store',
                    redirect: 'follow'
                };
                if (body != null) init.body = JSON.stringify(body);

                window.fetch(target.href, init).then(async response => {
                    const text = await response.text();
                    let data = null;
                    try { data = JSON.parse(text || '{}'); }
                    catch (error) { }
                    finish({
                        status: Number(response.status || 0),
                        data: data,
                        text: text.slice(0, 800),
                        contentType: response.headers.get('content-type') || '',
                        finalUrl: response.url || target.href
                    });
                }).catch(error => {
                    finish({
                        status: 0,
                        data: null,
                        text: String(error && error.message || '浏览器同源请求失败'),
                        contentType: '',
                        finalUrl: target.href
                    });
                });
                return;
            }

            // 其他域名仍走脚本管理器请求；HLTB 名称搜索正常情况下不会走到这里。
            if (typeof GM_xmlhttpRequest !== 'function') {
                finish({
                    status: 0,
                    data: null,
                    text: '当前页面无法使用 GM_xmlhttpRequest',
                    contentType: '',
                    finalUrl: url
                });
                return;
            }

            const options = {
                method: method,
                url: url,
                headers: headers,
                timeout: 15000,
                onload: response => {
                    let data = null;
                    try { data = JSON.parse(response.responseText || '{}'); }
                    catch (error) { }
                    finish({
                        status: Number(response.status || 0),
                        data: data,
                        text: String(response.responseText || '').slice(0, 800),
                        contentType: response.responseHeaders || '',
                        finalUrl: url
                    });
                },
                onerror: () => finish({
                    status: 0, data: null, text: '网络请求失败',
                    contentType: '', finalUrl: url
                }),
                ontimeout: () => finish({
                    status: 0, data: null, text: '请求超时',
                    contentType: '', finalUrl: url
                }),
                onabort: () => finish({
                    status: 0, data: null, text: '请求已取消',
                    contentType: '', finalUrl: url
                })
            };
            if (body != null) options.data = JSON.stringify(body);

            try { GM_xmlhttpRequest(options); }
            catch (error) {
                finish({
                    status: 0, data: null,
                    text: String(error && error.message || '请求无法发起'),
                    contentType: '', finalUrl: url
                });
            }
        });
    }

    async function getHltbSearchToken(forceRefresh) {
        if (forceRefresh) {
            hltbSearchTokenValue = null;
            hltbSearchTokenExpiresAt = 0;
        }
        if (hltbSearchTokenValue && Date.now() < hltbSearchTokenExpiresAt) {
            return hltbSearchTokenValue;
        }
        if (hltbSearchTokenPromise) return hltbSearchTokenPromise;

        hltbSearchTokenPromise = (async () => {
            const authUrl = 'https://howlongtobeat.com/api/search/site/init?t=' + Date.now();
            const response = await requestHltbSearchJson(
                'GET',
                authUrl,
                null,
                { Accept: 'application/json' }
            );

            if (!response) {
                hltbSearchLastError = 'HLTB 令牌请求没有收到响应。';
                return null;
            }
            if (response.status !== 200) {
                hltbSearchLastError = 'HLTB 令牌接口返回 HTTP ' + response.status + '。';
                return null;
            }

            const data = response.data;
            const token = data && typeof data.token === 'string' ? data.token : '';
            if (!token) {
                const responseText = String(response.text || '');
                if (/cloudflare|challenge|just a moment|verify you are human/i.test(responseText)) {
                    hltbSearchLastError = 'HLTB 返回了安全验证页面，浏览器会话暂时未通过验证。';
                } else if (response.contentType && !String(response.contentType).toLowerCase().includes('json')) {
                    hltbSearchLastError = 'HLTB 令牌接口返回的不是 JSON（' + response.contentType + '）。';
                } else {
                    hltbSearchLastError = 'HLTB 令牌接口没有返回 token，响应可能已变化。';
                }
                return null;
            }

            hltbSearchLastError = '';
            hltbSearchTokenValue = {
                token: token,
                hpKey: typeof data.hpKey === 'string' ? data.hpKey : '',
                hpVal: typeof data.hpVal === 'string' ? data.hpVal : ''
            };
            // HLTB 搜索令牌很短效，按成熟客户端的 5 分钟窗口缓存。
            hltbSearchTokenExpiresAt = Date.now() + 5 * 60 * 1000;
            return hltbSearchTokenValue;
        })();

        try {
            return await hltbSearchTokenPromise;
        } finally {
            hltbSearchTokenPromise = null;
        }
    }

    function buildHltbNameSearchPayload(title, token) {
        const emptyFilter = () => ({ mode: 'include', values: [] });
        const payload = {
            searchType: 'games',
            searchTerms: String(title || '').trim().split(/\s+/).filter(Boolean).slice(0, 12),
            searchPage: 1,
            size: 20,
            searchOptions: {
                games: {
                    userId: 0,
                    platform: { mode: 'include', values: [] },
                    sortCategory: 'popular',
                    rangeCategory: 'main',
                    rangeTime: { min: null, max: null },
                    gameplay: {
                        perspective: emptyFilter(),
                        flow: emptyFilter(),
                        genre: emptyFilter()
                    },
                    year: emptyFilter(),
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
        if (token && token.hpKey && token.hpVal) {
            payload[token.hpKey] = token.hpVal;
        }
        return payload;
    }

    function normalizeHltbSearchTitle(value) {
        let title = String(value || '');
        if (typeof title.normalize === 'function') title = title.normalize('NFKD');
        return title
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[’'\u2018\u2019]/g, '')
            .replace(/[™®©]/g, '')
            .replace(/&/g, ' and ')
            .replace(/[^a-z0-9]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function stripHltbEditionSuffix(value) {
        return String(value || '').replace(
            /\b(definitive edition|complete edition|ultimate edition|deluxe edition|enhanced edition|special edition|gold edition|game of the year edition|goty edition|anniversary edition|remastered|remaster|director s cut|collectors edition)\s*$/,
            ''
        ).trim();
    }

    function areHltbSearchNamesEquivalent(left, right) {
        const a = normalizeHltbSearchTitle(left);
        const b = normalizeHltbSearchTitle(right);
        if (!a || !b) return false;
        if (a === b) return true;
        return stripHltbEditionSuffix(a) === b || stripHltbEditionSuffix(b) === a;
    }

    function getHltbSearchAliases(item) {
        const value = item && (item.game_alias || item.game_aliases);
        if (Array.isArray(value)) return value.map(String);
        if (typeof value !== 'string' || !value.trim()) return [];
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) return parsed.map(String);
        } catch (error) { }
        return value.split(/[;|]+/).map(part => part.trim()).filter(Boolean);
    }

    function getHltbReleaseYear(value) {
        const match = String(value || '').match(/\b(19|20)\d{2}\b/);
        return match ? Number(match[0]) : null;
    }

    function getHltbSearchTitleVariants(title, alternativeTitle) {
        const variants = [];
        const add = value => {
            const text = String(value || '').trim();
            const normalized = normalizeHltbSearchTitle(text);
            if (!text || normalized.length < 2) return;
            if (!variants.some(item => normalizeHltbSearchTitle(item) === normalized)) {
                variants.push(text);
            }
        };

        add(title);
        const normalized = normalizeHltbSearchTitle(title);
        const withoutEdition = stripHltbEditionSuffix(normalized);
        if (withoutEdition && withoutEdition !== normalized) add(withoutEdition);
        add(alternativeTitle);
        return variants.slice(0, 3);
    }

    async function postHltbNameSearch(query, token) {
        const headers = { 'x-auth-token': token.token };
        if (token.hpKey && token.hpVal) {
            headers['x-hp-key'] = token.hpKey;
            headers['x-hp-val'] = token.hpVal;
        }
        return requestHltbSearchJson(
            'POST',
            'https://howlongtobeat.com/api/search/site',
            buildHltbNameSearchPayload(query, token),
            headers
        );
    }

    async function requestHltbNameSearch(query) {
        let token = await getHltbSearchToken(false);
        if (!token) return { ok: false, items: [], error: hltbSearchLastError || 'HLTB 搜索认证没有返回有效令牌。' };

        let response = await postHltbNameSearch(query, token);
        if (response && (response.status === 401 || response.status === 403)) {
            token = await getHltbSearchToken(true);
            response = token ? await postHltbNameSearch(query, token) : null;
        }

        // 限流或临时服务器错误只重试一次，避免连续请求触发更多拦截。
        if (response && (response.status === 429 || response.status >= 500)) {
            await new Promise(resolve => setTimeout(resolve, 900));
            response = await postHltbNameSearch(query, token);
        }

        if (!response) return { ok: false, items: [], error: 'HLTB 搜索请求失败或被网络验证拦截。' };
        if (response.status !== 200) {
            return {
                ok: false,
                items: [],
                error: 'HLTB 搜索接口返回 HTTP ' + response.status + '。'
            };
        }
        if (!response.data || !Array.isArray(response.data.data)) {
            return { ok: false, items: [], error: 'HLTB 搜索返回的数据格式已变化。' };
        }
        return { ok: true, items: response.data.data, error: '' };
    }

    function hltbSearchItemToCandidate(item) {
        const id = Number(item && item.game_id);
        const name = String(item && item.game_name || '').trim();
        if (!Number.isSafeInteger(id) || id <= 0 || !name) return null;
        const gameType = String(item.game_type || '').toLowerCase();
        if (gameType && gameType !== 'game') return null;
        const toHours = value => {
            const seconds = Number(value);
            return Number.isFinite(seconds) && seconds > 0
                ? Math.round((seconds / 3600) * 10) / 10
                : null;
        };
        return {
            id: id,
            name: name,
            releaseYear: Number(item.release_world) || null,
            aliases: getHltbSearchAliases(item),
            mainStory: toHours(item.comp_main),
            mainStoryWithExtras: toHours(item.comp_plus),
            completionist: toHours(item.comp_100),
            matchScore: 0,
            yearDistance: 99
        };
    }

    async function searchHltbGameByName(title, steamReleaseDate, alternativeTitle) {
        const queryTitle = String(title || '').trim();
        if (!queryTitle) {
            return { candidate: null, candidates: [], error: '没有取得 Steam 英文游戏名称。' };
        }

        const variants = getHltbSearchTitleVariants(queryTitle, alternativeTitle);
        const queryYear = getHltbReleaseYear(steamReleaseDate);
        const collected = new Map();
        const suggestions = new Map();
        let successfulSearch = false;
        let lastError = '';

        for (const query of variants) {
            const response = await requestHltbNameSearch(query);
            if (!response.ok) {
                lastError = response.error || lastError;
                continue;
            }
            successfulSearch = true;

            for (const item of response.items) {
                const candidate = hltbSearchItemToCandidate(item);
                if (!candidate) continue;
                if (!suggestions.has(candidate.id)) suggestions.set(candidate.id, candidate);

                const names = [candidate.name].concat(candidate.aliases);
                const normalizedQuery = normalizeHltbSearchTitle(queryTitle);
                let score = 0;
                for (const name of names) {
                    const normalizedName = normalizeHltbSearchTitle(name);
                    if (!normalizedName) continue;
                    if (normalizedName === normalizedQuery) score = Math.max(score, 4);
                    else if (areHltbSearchNamesEquivalent(name, queryTitle)) score = Math.max(score, 3);
                    else if (variants.some(variant =>
                        normalizeHltbSearchTitle(variant) === normalizedName
                    )) score = Math.max(score, 2);
                }

                const yearDistance = queryYear && candidate.releaseYear
                    ? Math.abs(queryYear - candidate.releaseYear)
                    : 99;
                candidate.matchScore = score;
                candidate.yearDistance = yearDistance;

                if (score > 0 && !(queryYear && candidate.releaseYear && yearDistance > 3)) {
                    const existing = collected.get(candidate.id);
                    if (!existing || score > existing.matchScore ||
                        (score === existing.matchScore && yearDistance < existing.yearDistance)) {
                        collected.set(candidate.id, candidate);
                    }
                }
            }
        }

        const matched = Array.from(collected.values()).sort((a, b) =>
            b.matchScore - a.matchScore || a.yearDistance - b.yearDistance
        );
        if (matched.length) {
            const best = matched[0];
            const tied = matched.filter(item =>
                item.matchScore === best.matchScore && item.yearDistance === best.yearDistance
            );
            if (tied.length === 1) {
                return { candidate: best, candidates: matched.slice(0, 5), error: '' };
            }
            return { candidate: null, candidates: tied.slice(0, 5), error: '搜索到了多个同样符合的版本，请选择正确的游戏。' };
        }

        const fallbackCandidates = Array.from(suggestions.values()).slice(0, 5);
        if (!successfulSearch) {
            return {
                candidate: null,
                candidates: fallbackCandidates,
                error: lastError || 'HLTB 搜索暂时不可用。'
            };
        }
        return {
            candidate: null,
            candidates: fallbackCandidates,
            error: fallbackCandidates.length
                ? '找到一些相近结果，但名称无法确认一致。请检查候选，避免匹配错游戏。'
                : 'HLTB 搜索没有返回游戏结果。'
        };
    }

    async function fetchHltbByNameFallback(title, steamReleaseDate, requestedSteamAppId, alternativeTitle) {
        const search = await searchHltbGameByName(title, steamReleaseDate, alternativeTitle);
        if (!search.candidate) {
            return {
                game: null,
                candidates: search.candidates,
                error: search.error
            };
        }

        const candidate = search.candidate;
        const result = await fetchHltbByHltbId(candidate.id, requestedSteamAppId);
        if (!result || Number(result.hltbId) !== candidate.id ||
            !areHltbSearchNamesEquivalent(result.title, candidate.name)) {
            return {
                game: null,
                candidates: [candidate],
                error: '已经找到 HLTB 条目，但通关数据接口没有返回可核实的数据。'
            };
        }

        result.source = 'hltb-name-search-id-api';
        result.hltbSearchName = candidate.name;
        return { game: result, candidates: [], error: '' };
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

    function renderHltbPopup(popup, state) {
        if (!popup || popup.closed) return;

        const query = escapeHltbHtml(state.query || '');
        let body = '';
        let actions = '';
        const game = state.game || null;
        const candidates = Array.isArray(state.candidates) ? state.candidates : [];
        const gameHltbId = game ? Number(game.hltbId) : Number(state.hltbId || 0);
        const detailUrl = Number.isSafeInteger(gameHltbId) && gameHltbId > 0
            ? HLTB_ORIGIN + '/game/' + gameHltbId
            : (state.hltbUrl || HLTB_ORIGIN + '/');
        const detailLabel = Number.isSafeInteger(gameHltbId) && gameHltbId > 0
            ? '打开 HLTB 游戏详情'
            : '打开 HLTB 官网';

        if (state.loading) {
            body = '<div class="notice">正在查询 HLTB 在线接口，请稍候…</div>';
        } else if (game) {
            const sourceLabel = game.source === 'hltb-id-api'
                ? '通过已核实的 HLTB ID ' + game.hltbId + ' 获取'
                : (game.source === 'steam-appid-api-related'
                    ? '通过关联 Steam AppID ' + game.relatedSteamAppId + ' 找到'
                    : (game.source === 'hltb-name-search-id-api'
                        ? '通过英文名称搜索取得 HLTB ID，再由新接口获取'
                        : '来源：HLTB 在线 AppID 接口'));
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
                + '<div class="updated">' + escapeHltbHtml(sourceLabel) + '</div>'
                + '</div></article>';
        } else if (candidates.length) {
            const candidateHtml = candidates.map(candidate => {
                const id = Number(candidate.id);
                if (!Number.isSafeInteger(id) || id <= 0) return '';
                const year = candidate.releaseYear ? String(candidate.releaseYear) : '年份未知';
                const main = candidate.mainStory ? Number(candidate.mainStory).toFixed(1) + 'h' : '暂无主线时长';
                const extras = candidate.mainStoryWithExtras
                    ? Number(candidate.mainStoryWithExtras).toFixed(1) + 'h'
                    : '暂无额外内容时长';
                return '<button class="candidate" type="button" data-hltb-id="' + id + '">'
                    + '<strong>' + escapeHltbHtml(candidate.name) + '</strong>'
                    + '<span>' + year + ' · 主线 ' + main + ' · 主线+额外 ' + extras + '</span>'
                    + '</button>';
            }).join('');
            body = '<div class="notice">' + escapeHltbHtml(state.message || '找到多个可能的 HLTB 条目，请选择正确版本。') + '</div>'
                + '<div class="candidates">' + candidateHtml + '</div>';
        } else {
            const message = state.error || state.message
                || '自动搜索没有找到可确认的 HLTB 记录。';
            body = '<div class="notice' + (state.error ? ' error' : '') + '">'
                + escapeHltbHtml(message) + '</div>'
                + '<form class="manual-search" id="hltb-manual-search">'
                + '<div class="manual-label">可以修改英文名称后再次搜索：</div>'
                + '<input class="manual-query" id="hltb-manual-query" type="search" value="' + query + '">'
                + '<button type="submit">重新搜索</button>'
                + '</form>'
                + '<a class="detail-link" href="' + HLTB_ORIGIN + '/" target="_blank">打开 HLTB 官网</a>';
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
            + '.times{display:flex;gap:24px;flex-wrap:wrap;margin-top:17px}'
            + '.times div{display:flex;flex-direction:column;gap:3px}'
            + '.times span{font-size:12px;color:#8f98a0}'
            + '.times strong{font-size:15px;color:#e5edf5}'
            + '.updated{margin-top:12px;font-size:11px}'
            + '.candidates{display:grid;gap:8px;margin-top:12px}'
            + '.candidate{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;text-align:left;background:#202b36;border:1px solid #344452}'
            + '.candidate span{font-size:12px;font-weight:400;color:#9eacb9}'
            + '.manual-search{display:grid;gap:9px;margin-top:12px}'
            + '.manual-label{font-size:12px;color:#9eacb9}'
            + '.manual-query{width:100%;padding:10px;border:1px solid #435463;border-radius:4px;background:#101820;color:#e5edf5;font-size:14px}'
            + '.floating-link{position:fixed;right:22px;bottom:20px;z-index:1000;'
            + 'box-shadow:0 4px 16px rgba(0,0,0,.45);white-space:nowrap}'
            + '@media(max-width:560px){.wrap{padding:20px 14px 86px}.game{gap:12px}.cover{flex-basis:92px;width:92px;max-height:136px}.times{gap:14px}.floating-link{right:12px;bottom:12px}}'
            + '</style></head><body><main class="wrap"><div class="brand">HowLongToBeat</div>'
            + '<div class="sub">Steam 游戏对应的 HLTB 通关时间 · ' + query + '</div>'
            + '<section id="hltb-result">' + body + '</section>'
            + actions + '</main>'
            + '<a class="detail-link floating-link" href="' + escapeHltbHtml(detailUrl)
            + '" target="_self">' + detailLabel + '</a>'
            + '</body></html>';

        try {
            popup.document.open();
            popup.document.write(html);
            popup.document.close();
            const retryButton = popup.document.getElementById('hltb-retry');
            if (retryButton && typeof state.onRetry === 'function') {
                retryButton.addEventListener('click', state.onRetry);
            }
            const manualForm = popup.document.getElementById('hltb-manual-search');
            if (manualForm && typeof state.onManualSearch === 'function') {
                manualForm.addEventListener('submit', event => {
                    event.preventDefault();
                    const input = popup.document.getElementById('hltb-manual-query');
                    if (input) state.onManualSearch(input.value);
                });
            }
            const candidateButtons = popup.document.querySelectorAll('[data-hltb-id]');
            candidateButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const id = Number(button.getAttribute('data-hltb-id'));
                    if (Number.isSafeInteger(id) && id > 0 &&
                        typeof state.onSelectCandidate === 'function') {
                        state.onSelectCandidate(id);
                    }
                });
            });
        } catch (error) {
            console.warn('[Steam++ HLTB] 无法更新原生弹窗内容：', error);
        }
    }
    async function main() {
        const appid = getAppId();
        if (!appid) return;

        // 购买区域、HLTB 按钮位置和 SteamDB 按钮样式保持原样。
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
                    renderHltbPopup(resultWindow, { query: displayName, loading: true });

                    try {
                        const details = await fetchAppDetails(appid);
                        displayName = (details && details.name) || displayName;
                        let targetAppId = appid;
                        let releaseDate = details && details.releaseDate;

                        // DLC 自动回退到 Steam /api/appdetails 返回的本体 fullgame.appid。
                        if (details && details.type === 'dlc' && details.fullgame) {
                            targetAppId = details.fullgame.appid;
                            const parentDetails = await fetchAppDetails(targetAppId);
                            displayName = (parentDetails && parentDetails.name)
                                || details.fullgame.name || displayName;
                            releaseDate = (parentDetails && parentDetails.releaseDate) || releaseDate;
                        }

                        if (!resultWindow || resultWindow.closed) return;
                        hltbBtn.title = '正在按 Steam AppID 查询 HLTB：' + displayName;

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

                        // 没有人工核实映射的游戏，只有 Steam AppID 查询失败后才进行英文名称兜底搜索。
                        // 搜索只负责取得候选 HLTB ID；通关数据仍必须由 /hltb/{id} 新接口返回。
                        let nameFallback = null;
                        if (!game && !verifiedGroup) {
                            // 只有无人工映射且 Steam AppID 未命中时，才交给 HLTB 官网自身会话搜索。
                            // 搜索会在真正的 HLTB 原生 CEF 页面内通过同源 fetch 获取令牌。
                            const handoff = new URLSearchParams();
                            handoff.set('steampp_hltb_search', displayName);
                            handoff.set('steampp_hltb_appid', String(targetAppId));
                            handoff.set('steampp_hltb_release', String(releaseDate || ''));
                            handoff.set('steampp_hltb_alt', String(getSteamSlugName() || ''));
                            const hltbSearchUrl = new URL(HLTB_ORIGIN + '/');
                            hltbSearchUrl.searchParams.set('q', displayName);
                            hltbSearchUrl.hash = handoff.toString();
                            resultWindow.location.replace(hltbSearchUrl.href);
                            hltbBtn.title = '正在 HLTB 浏览器会话中搜索：' + displayName;
                            return;
                        }

                        if (!resultWindow || resultWindow.closed) return;
                        if (game) {
                            renderHltbPopup(resultWindow, { query: displayName, game: game });
                            hltbBtn.title = 'HLTB：' + game.title;
                        } else {
                            const fallbackMessage = verifiedGroup
                                ? 'Steam AppID 查询未取得通关数据；已核实 HLTB ID，但在线详情接口暂时没有返回可用时长。'
                                : (nameFallback && nameFallback.error)
                                    || '自动搜索没有找到可确认的 HLTB 记录。';
                            const candidates = nameFallback && nameFallback.candidates
                                ? nameFallback.candidates
                                : [];
                            renderHltbPopup(resultWindow, {
                                query: displayName,
                                hltbId: verifiedGroup ? verifiedGroup[0] : null,
                                message: fallbackMessage,
                                candidates: candidates,
                                onRetry: runQuery,
                                onSelectCandidate: async selectedId => {
                                    const candidate = candidates.find(item => Number(item.id) === Number(selectedId));
                                    if (!candidate) return;
                                    renderHltbPopup(resultWindow, {
                                        query: displayName,
                                        loading: true
                                    });
                                    const selectedGame = await fetchHltbByHltbId(candidate.id, targetAppId);
                                    if (selectedGame &&
                                        Number(selectedGame.hltbId) === Number(candidate.id) &&
                                        areHltbSearchNamesEquivalent(selectedGame.title, candidate.name)) {
                                        selectedGame.source = 'hltb-name-search-id-api';
                                        renderHltbPopup(resultWindow, {
                                            query: displayName,
                                            game: selectedGame
                                        });
                                        hltbBtn.title = 'HLTB：' + selectedGame.title;
                                    } else {
                                        renderHltbPopup(resultWindow, {
                                            query: displayName,
                                            message: '已找到候选条目「' + candidate.name + '」，但新接口暂时没有返回可核实的通关数据。可以直接打开该 HLTB 条目。',
                                            hltbId: candidate.id,
                                            hltbUrl: HLTB_ORIGIN + '/game/' + candidate.id,
                                            onRetry: runQuery
                                        });
                                    }
                                }
                            });
                            hltbBtn.title = verifiedGroup
                                ? 'HLTB 数据暂不可用'
                                : (candidates.length ? 'HLTB 找到候选，请选择' : 'HLTB 自动搜索未完成');
                        }
                    } catch (error) {
                        console.warn('[Steam++ HLTB] 在线查询失败：', error);
                        if (resultWindow && !resultWindow.closed) {
                            renderHltbPopup(resultWindow, {
                                query: displayName,
                                hltbId: verifiedGroup ? verifiedGroup[0] : null,
                                error: error && error.message ? error.message : 'HLTB 查询失败',
                                onRetry: runQuery
                            });
                        }
                        hltbBtn.title = 'HLTB 查询失败';
                    }
                };

                runQuery();
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', main);
    } else {
        main();
    }

    // 无映射游戏的 HLTB 搜索只在 HLTB 自己的 CEF 页面运行，使用同源浏览器会话。
    if (/^(?:www\.)?howlongtobeat\.com$/i.test(location.hostname)) {
        const handoff = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
        const requestedName = String(handoff.get('steampp_hltb_search') || '').trim();
        if (requestedName) {
            const requestedAppId = String(handoff.get('steampp_hltb_appid') || '').trim();
            const requestedRelease = String(handoff.get('steampp_hltb_release') || '').trim();
            const alternativeTitle = String(handoff.get('steampp_hltb_alt') || '').trim();

            // 清掉一次性参数，但不重新加载页面。
            try {
                history.replaceState(null, document.title, location.pathname + location.search);
            } catch (error) { }

            const runNativeHltbSearch = async query => {
                const searchName = String(query || '').trim();
                if (!searchName) {
                    renderHltbPopup(window, {
                        query: '',
                        message: '请输入英文游戏名称。',
                        onManualSearch: runNativeHltbSearch
                    });
                    return;
                }

                renderHltbPopup(window, { query: searchName, loading: true });
                try {
                    const fallback = await fetchHltbByNameFallback(
                        searchName,
                        requestedRelease,
                        requestedAppId,
                        alternativeTitle
                    );
                    if (fallback.game) {
                        renderHltbPopup(window, {
                            query: searchName,
                            game: fallback.game
                        });
                        return;
                    }

                    const candidates = fallback.candidates || [];
                    renderHltbPopup(window, {
                        query: searchName,
                        message: fallback.error || 'HLTB 没有返回可确认的候选游戏。',
                        candidates: candidates,
                        onRetry: () => runNativeHltbSearch(searchName),
                        onManualSearch: runNativeHltbSearch,
                        onSelectCandidate: async selectedId => {
                            const candidate = candidates.find(item => Number(item.id) === Number(selectedId));
                            if (!candidate) return;

                            renderHltbPopup(window, { query: searchName, loading: true });
                            const selectedGame = await fetchHltbByHltbId(candidate.id, requestedAppId);
                            if (selectedGame &&
                                Number(selectedGame.hltbId) === Number(candidate.id) &&
                                areHltbSearchNamesEquivalent(selectedGame.title, candidate.name)) {
                                selectedGame.source = 'hltb-name-search-id-api';
                                renderHltbPopup(window, {
                                    query: searchName,
                                    game: selectedGame
                                });
                            } else {
                                renderHltbPopup(window, {
                                    query: searchName,
                                    message: '已经找到候选条目「' + candidate.name + '」，但 /hltb/{ID} 暂时没有返回可用数据。可以直接打开该条目，或修改名称重试。',
                                    hltbId: candidate.id,
                                    hltbUrl: HLTB_ORIGIN + '/game/' + candidate.id,
                                    onRetry: () => runNativeHltbSearch(searchName),
                                    onManualSearch: runNativeHltbSearch
                                });
                            }
                        }
                    });
                } catch (error) {
                    renderHltbPopup(window, {
                        query: searchName,
                        error: error && error.message ? error.message : 'HLTB 搜索失败。',
                        onRetry: () => runNativeHltbSearch(searchName),
                        onManualSearch: runNativeHltbSearch
                    });
                }
            };

            runNativeHltbSearch(requestedName);
        }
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
