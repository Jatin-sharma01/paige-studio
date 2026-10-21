/* ── destockd frontend ──────────────────────────────────────────────── */

const $app = document.getElementById("app");
const $searchInput = document.getElementById("search-input");
const $siteName = document.querySelector(".site-name");
const $navCollectionsLinks = document.querySelectorAll("[data-collections-link]");
const $navMobileMenu = document.querySelector(".nav-mobile-menu");
const API = "/api";

let currentPage = 1;
let currentQuery = "";
let hasMore = false;
let loading = false;


/* ── Router ─────────────────────────────────────────────────────────── */

$siteName.addEventListener("click", (e) => {
    e.preventDefault();
    currentQuery = "";
    currentPage = 1;
    $searchInput.value = "";

    const inAdmin = !!getAdminToken();
    const targetHash = inAdmin ? "/admin/search" : "/";
    const hash = location.hash.slice(1) || "/";

    if (hash === targetHash) {
        if (inAdmin) {
            renderAdminSearchPage();
        } else {
            renderSearchPage();
        }
    } else {
        location.hash = `#${targetHash}`;
    }
});

$navCollectionsLinks.forEach(($link) => {
    $link.addEventListener("click", (e) => {
        if (getAdminToken()) {
            e.preventDefault();
            location.hash = "#/admin/collections";
        }
    });
});

function route() {
    const hash = location.hash.slice(1) || "/";
    const parts = hash.split("/").filter(Boolean);

    showAdminBadge(!!getAdminToken());
    adminSearchActive = false;
    showExcludedShots = false;
    showHomepageExcludedShots = false;
    currentCollectionSlug = null;
    updateAdminToolbar();

    if (parts[0] === "shot" && parts.length >= 3) {
        const film = decodeURIComponent(parts[1]);
        const shot = decodeURIComponent(parts[2]);
        renderShotPage(film, shot);
    } else if (parts[0] === "film" && parts.length >= 2) {
        const film = decodeURIComponent(parts[1]);
        renderFilmPage(film);
    } else if (parts[0] === "similar" && parts.length >= 3) {
        const film = decodeURIComponent(parts[1]);
        const shot = decodeURIComponent(parts[2]);
        renderSimilarPage(film, shot);
    } else if (parts[0] === "collections" && parts.length >= 2) {
        renderCollectionPage(decodeURIComponent(parts[1]));
    } else if (parts[0] === "collections") {
        renderCollectionsPage();
    } else if (parts[0] === "films" && parts.length >= 2) {
        renderFilmsPage(parseInt(parts[1], 10) || 1);
    } else if (parts[0] === "films") {
        renderFilmsPage(1);
    } else if (parts[0] === "random") {
        renderRandomPage();
    } else if (parts[0] === "about") {
        renderAboutPage();
    } else if (parts[0] === "faq") {
        renderFAQPage();
    } else if (parts[0] === "legal") {
        renderLegalPage();
    } else if (parts[0] === "privacy") {
        renderPrivacyPage();
    } else if (parts[0] === "public-domain-resources") {
        renderPublicDomainResourcesPage();
    } else if (parts[0] === "admin") {
        renderAdminRoute(parts);
    } else {
        renderSearchPage();
    }
}

window.addEventListener("hashchange", route);
window.addEventListener("DOMContentLoaded", route);

if ($navMobileMenu) {
    $navMobileMenu.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
            $navMobileMenu.removeAttribute("open");
        }
    });

    document.addEventListener("click", (e) => {
        if ($navMobileMenu.hasAttribute("open") && !$navMobileMenu.contains(e.target)) {
            $navMobileMenu.removeAttribute("open");
        }
    });

    window.addEventListener("hashchange", () => {
        $navMobileMenu.removeAttribute("open");
    });
}


/* ── Search submit (global header input) ───────────────────────────── */

function submitSearch() {
    currentQuery = $searchInput.value.trim();
    if (!currentQuery) return;
    currentPage = 1;
    const hash = location.hash.slice(1) || "/";
    const inAdmin = !!getAdminToken();
    const targetHash = inAdmin ? "/admin/search" : "/";

    if (hash === targetHash) {
        if (inAdmin) {
            renderAdminSearchPage();
        } else {
            renderSearchPage();
        }
    } else {
        location.hash = `#${targetHash}`;
    }
}

$searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        submitSearch();
    }
});


/* ── Tagline (hide once it wraps past 3 lines) ─────────────────────── */

function updateTaglineVisibility() {
    const $tagline = document.querySelector(".tagline");
    if (!$tagline) return;
    $tagline.hidden = false;
    let lineHeight = parseFloat(getComputedStyle($tagline).lineHeight);
    if (Number.isNaN(lineHeight)) lineHeight = parseFloat(getComputedStyle($tagline).fontSize) * 1.4;
    const height = $tagline.getBoundingClientRect().height;
    $tagline.hidden = height > lineHeight * 3 + 1;
}

window.addEventListener("DOMContentLoaded", updateTaglineVisibility);
window.addEventListener("resize", updateTaglineVisibility);


/* ── Disturbing-content preference ─────────────────────────────────── */

const SHOW_DISTURBING_KEY = "destockd_show_disturbing";

function getShowDisturbingPref() {
    try {
        return localStorage.getItem(SHOW_DISTURBING_KEY) === "1";
    } catch {
        return false;
    }
}

function setShowDisturbingPref(value) {
    try {
        localStorage.setItem(SHOW_DISTURBING_KEY, value ? "1" : "0");
    } catch {}
}

const DISTURBING_DISCLAIMER_TEXT =
    "This is a historical archive. Some footage — primarily related to WWII and the liberation of concentration camps — contains violence or non-sexual nudity in a documentary context. Viewer discretion is advised. Continue?";

function confirmShowDisturbing() {
    return confirm(DISTURBING_DISCLAIMER_TEXT);
}

function wireDisturbingCheckbox($checkbox, onToggle) {
    $checkbox.checked = getShowDisturbingPref();
    $checkbox.addEventListener("change", () => {
        if ($checkbox.checked) {
            if (!confirmShowDisturbing()) {
                $checkbox.checked = false;
                return;
            }
        }
        setShowDisturbingPref($checkbox.checked);
        onToggle($checkbox.checked);
    });
}


/* ── Search page ────────────────────────────────────────────────────── */

function renderSearchPage(adminMode = false) {
    adminSearchActive = adminMode;
    if (adminMode) {
        selectedShots.clear();
        currentAdminRefresh = refreshAdminSearchResults;
    }
    updateAdminToolbar();

    $app.innerHTML = `
        ${adminMode ? adminSearchBarHTML() : ""}
        ${!adminMode && currentQuery ? `
        <div class="film-header">
            <div class="random-controls">
                <label class="disturbing-toggle">
                    <input type="checkbox" id="show-disturbing-checkbox">
                    Show disturbing and blank footage
                </label>
            </div>
        </div>` : ""}
        <div class="results-grid" id="results-grid"></div>
        <div id="results-status"></div>
        <div class="load-more-wrap" id="load-more-wrap" style="display:none">
            <button id="load-more" class="outline secondary">Load more</button>
        </div>
    `;

    if (adminMode) wireAdminSearchBar();

    const $checkbox = document.getElementById("show-disturbing-checkbox");
    if ($checkbox) {
        wireDisturbingCheckbox($checkbox, (checked) => {
            currentPage = 1;
            if (currentQuery) {
                doSearch(false, adminMode);
            } else {
                loadRandomShots(adminMode, checked);
            }
        });
    }

    document.getElementById("load-more").addEventListener("click", () => {
        if (hasMore && !loading) {
            currentPage++;
            doSearch(true, adminMode);
        }
    });

    if (currentQuery) {
        doSearch(false, adminMode);
    } else {
        loadRandomShots(adminMode);
    }
}


async function loadRandomShots(adminMode = false, showDisturbing = false) {
    const $grid = document.getElementById("results-grid");
    const $status = document.getElementById("results-status");

    const params = new URLSearchParams({ count: 48 });
    if (adminMode && showExcludedShots) params.set("include_excluded", "true");
    if (adminMode && !showHomepageExcludedShots) params.set("hide_homepage_excluded", "true");
    if (!adminMode && showDisturbing) params.set("include_homepage_excluded", "true");
    const fetchFn = adminMode ? adminFetch : fetch;

    try {
        const res = await fetchFn(`${API}/random?${params}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        $grid.innerHTML = data.results.map(resultCardHTML).join("");
        attachHoverPlay($grid);
        if (adminMode) attachAdminSelection($grid);
    } catch (err) {
        $status.innerHTML = `<p class="results-status">Failed to load: ${escapeHTML(err.message)}</p>`;
    }
}


function renderRandomPage() {
    $app.innerHTML = `
        <div class="film-header">
            <div class="random-controls">
                <button id="randomize-btn" class="outline secondary">Randomize</button>
                <label class="disturbing-toggle">
                    <input type="checkbox" id="show-disturbing-checkbox">
                    Show disturbing and blank footage
                </label>
            </div>
        </div>
        <div class="results-grid" id="results-grid"></div>
        <div id="results-status"></div>
    `;

    const $checkbox = document.getElementById("show-disturbing-checkbox");

    document.getElementById("randomize-btn").addEventListener("click", () => loadRandomShots(false, $checkbox.checked));

    wireDisturbingCheckbox($checkbox, (checked) => loadRandomShots(false, checked));

    loadRandomShots(false, getShowDisturbingPref());
}


async function doSearch(append = false, adminMode = false) {
    if (loading) return;
    loading = true;

    const $grid = document.getElementById("results-grid");
    const $status = document.getElementById("results-status");
    const $loadMore = document.getElementById("load-more-wrap");

    if (!append) $status.innerHTML = '<p class="results-status">Searching…</p>';

    const $checkbox = document.getElementById("show-disturbing-checkbox");
    const showDisturbing = $checkbox ? $checkbox.checked : false;

    const params = new URLSearchParams({
        q: currentQuery,
        page: currentPage,
    });
    if (adminMode && showExcludedShots) params.set("include_excluded", "true");
    if (adminMode && !showHomepageExcludedShots) params.set("hide_homepage_excluded", "true");
    if (!adminMode && showDisturbing) params.set("include_homepage_excluded", "true");
    const fetchFn = adminMode ? adminFetch : fetch;

    try {
        const res = await fetchFn(`${API}/search?${params}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        if (!append && data.results.length === 0) {
            $status.innerHTML = '<p class="results-status">No results.</p>';
            $loadMore.style.display = "none";
            loading = false;
            return;
        }

        const html = data.results.map(resultCardHTML).join("");
        if (append) {
            $grid.insertAdjacentHTML("beforeend", html);
        } else {
            $grid.innerHTML = html;
        }

        $status.innerHTML = "";
        hasMore = data.has_more;
        $loadMore.style.display = hasMore ? "" : "none";

        attachHoverPlay($grid);
        if (adminMode) attachAdminSelection($grid);
    } catch (err) {
        $status.innerHTML = `<p class="results-status">Search failed: ${escapeHTML(err.message)}</p>`;
    }

    loading = false;
}


/* ── Shot detail page ───────────────────────────────────────────────── */

async function renderShotPage(film, shot) {
    $app.innerHTML = '<p class="results-status">Loading…</p>';

    try {
        const res = await fetch(`${API}/shot/${encodeURIComponent(film)}/${encodeURIComponent(shot)}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        let navHTML = "";
        if (data.prev_shot || data.next_shot) {
            navHTML = '<div class="shot-nav">';
            if (data.prev_shot)
                navHTML += `<a href="#/shot/${encodeURIComponent(film)}/${encodeURIComponent(data.prev_shot)}">← Previous shot</a>`;
            if (data.next_shot)
                navHTML += `<a href="#/shot/${encodeURIComponent(film)}/${encodeURIComponent(data.next_shot)}">Next shot →</a>`;
            navHTML += "</div>";
        }

        $app.innerHTML = `
            <div class="shot-detail">
                <video controls preload="metadata" src="${escapeAttr(data.clip)}"></video>
                ${navHTML}
                <dl class="shot-meta">
                    <dt>Film</dt>
                    <dd><a href="#/film/${encodeURIComponent(film)}">${escapeHTML(film)}</a></dd>
                    <dt>Shot</dt>
                    <dd>${escapeHTML(shot)}</dd>
                    ${data.archive_url ? `<dt>Source</dt><dd><a href="${escapeAttr(data.archive_url)}" target="_blank" rel="noopener">${escapeHTML(data.archive_url)}</a></dd>` : ""}
                    ${data.national_archives_url ? `<dt>National Archives <span class="footnote" tabindex="0">[?]<span class="footnote-text">The National Archives “does not confirm copyright status for any items,” nor “provide[s] a definitive statement of public domain status.” See <a href="https://www.archives.gov/research/motion-pictures/permissions" target="_blank" rel="noopener">NARA — Permissions / Rights for Use of Special Media Records</a>.</span></span></dt><dd><a href="${escapeAttr(data.national_archives_url)}" target="_blank" rel="noopener">${escapeHTML(data.national_archives_url)}</a></dd>` : ""}
                    <dt>Rights Source</dt>
                    <dd><a href="https://archive.org/details/FedFlix" target="_blank" rel="noopener">Fedflix</a> - designated unrestricted. <a href="#/legal">See disclaimer.</a></dd>
                </dl>
                <div class="shot-actions">
                    <a href="${escapeAttr(data.clip)}" id="download-clip" role="button" class="outline">Download clip</a>
                    <a href="#/film/${encodeURIComponent(film)}" role="button" class="outline secondary">All shots from this film</a>
                    <a href="#/similar/${encodeURIComponent(film)}/${encodeURIComponent(shot)}" role="button" class="outline secondary">See similar shots</a>
                </div>
            </div>
        `;

        document.getElementById("download-clip").addEventListener("click", (e) => {
            e.preventDefault();
            downloadClip(data.clip, `${film} - ${shot}.mp4`);
        });
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load shot: ${escapeHTML(err.message)}</p>`;
    }
}


/* ── Film page ──────────────────────────────────────────────────────── */

async function renderFilmPage(film) {
    $app.innerHTML = '<p class="results-status">Loading…</p>';

    try {
        const res = await fetch(`${API}/film/${encodeURIComponent(film)}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        if (data.homepage_excluded && !confirmShowDisturbing()) {
            location.hash = "#/films";
            return;
        }

        const shotsHTML = data.shots.map(resultCardHTML).join("");

        $app.innerHTML = `
            <div class="film-header">
                <h2>${escapeHTML(data.film)}</h2>
                <p>${data.shot_count} shots
                    ${data.archive_url ? `· <a href="${escapeAttr(data.archive_url)}" target="_blank" rel="noopener">Download full film on archive.org</a>` : ""}
                    ${data.national_archives_url ? `· <a href="${escapeAttr(data.national_archives_url)}" target="_blank" rel="noopener">View on National Archives catalog</a>` : ""}
                </p>
            </div>
            <div class="results-grid" id="results-grid">${shotsHTML}</div>
        `;

        attachHoverPlay(document.getElementById("results-grid"));
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load film: ${escapeHTML(err.message)}</p>`;
    }
}


/* ── Similar shots page ─────────────────────────────────────────────── */

async function renderSimilarPage(film, shot) {
    $app.innerHTML = '<p class="results-status">Loading…</p>';

    try {
        const params = new URLSearchParams();
        if (getShowDisturbingPref()) params.set("include_homepage_excluded", "true");
        const res = await fetch(`${API}/similar/${encodeURIComponent(film)}/${encodeURIComponent(shot)}?${params}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        const shotsHTML = data.results.map(resultCardHTML).join("");

        $app.innerHTML = `
            <div class="film-header">
                <h2>Similar shots</h2>
                <p>Visually similar to <a href="#/shot/${encodeURIComponent(film)}/${encodeURIComponent(shot)}">${escapeHTML(film)} — ${escapeHTML(shot)}</a></p>
            </div>
            <div class="results-grid" id="results-grid">${shotsHTML}</div>
        `;

        attachHoverPlay(document.getElementById("results-grid"));
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load similar shots: ${escapeHTML(err.message)}</p>`;
    }
}


/* ── Collections ────────────────────────────────────────────────────── */

async function renderCollectionsPage() {
    $app.innerHTML = '<p class="results-status">Loading…</p>';

    try {
        const res = await fetch(`${API}/collections`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        if (data.collections.length === 0) {
            $app.innerHTML = `
                <div class="film-header"><h2>Collections</h2></div>
                <p class="results-status">No collections yet.</p>
            `;
            return;
        }

        const cardsHTML = data.collections.map(collectionCardHTML).join("");
        $app.innerHTML = `
            <div class="film-header"><h2>Collections</h2></div>
            <div class="collections-list">${cardsHTML}</div>
        `;
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load collections: ${escapeHTML(err.message)}</p>`;
    }
}

function collectionCardHTML(c) {
    const previewHTML = c.preview_keyframes
        .map((src) => `<img src="${escapeAttr(src)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='/thumbnail-fallback.jpg';">`)
        .join("");

    return `
        <a class="collection-card" href="#/collections/${encodeURIComponent(c.slug)}">
            <div class="collection-preview">${previewHTML}</div>
            <h3>${escapeHTML(c.name)}</h3>
            <p>${escapeHTML(c.description || "")}</p>
            <span class="collection-count">${c.shot_count} shots</span>
        </a>
    `;
}


async function renderCollectionPage(slug) {
    $app.innerHTML = '<p class="results-status">Loading…</p>';
    currentPage = 1;

    try {
        const res = await fetch(`${API}/collections/${encodeURIComponent(slug)}?page=1`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        const shotsHTML = data.results.map(resultCardHTML).join("");
        hasMore = data.has_more;

        $app.innerHTML = `
            <div class="film-header">
                <h2>${escapeHTML(data.name)}</h2>
                <p>${escapeHTML(data.description || "")}</p>
            </div>
            <div class="results-grid" id="results-grid">${shotsHTML}</div>
            <div id="results-status"></div>
            <div class="load-more-wrap" id="load-more-wrap" style="display:${hasMore ? "" : "none"}">
                <button id="load-more" class="outline secondary">Load more</button>
            </div>
        `;

        attachHoverPlay(document.getElementById("results-grid"));

        document.getElementById("load-more").addEventListener("click", () => {
            if (hasMore && !loading) {
                currentPage++;
                loadMoreCollectionShots(slug);
            }
        });
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load collection: ${escapeHTML(err.message)}</p>`;
    }
}

async function loadMoreCollectionShots(slug) {
    if (loading) return;
    loading = true;

    const $grid = document.getElementById("results-grid");
    const $status = document.getElementById("results-status");
    const $loadMore = document.getElementById("load-more-wrap");

    try {
        const res = await fetch(`${API}/collections/${encodeURIComponent(slug)}?page=${currentPage}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();

        $grid.insertAdjacentHTML("beforeend", data.results.map(resultCardHTML).join(""));
        hasMore = data.has_more;
        $loadMore.style.display = hasMore ? "" : "none";

        attachHoverPlay($grid);
    } catch (err) {
        $status.innerHTML = `<p class="results-status">Failed to load more: ${escapeHTML(err.message)}</p>`;
    }

    loading = false;
}

function filmCardHTML(f) {
    const previewHTML = f.preview_keyframes
        .map((src) => `<img src="${escapeAttr(src)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='/thumbnail-fallback.jpg';">`)
        .join("");

    return `
        <a class="collection-card" href="#/film/${encodeURIComponent(f.film)}">
            <div class="collection-preview">${previewHTML}</div>
            <h3>${escapeHTML(f.film)}</h3>
            <span class="collection-count">${f.shot_count} shot${f.shot_count === 1 ? "" : "s"}</span>
        </a>
    `;
}

let filmsAllCache = null;

function ensureFilmsAllCache() {
    if (!filmsAllCache) {
        filmsAllCache = fetch(`${API}/films?per_page=1000`)
            .then((res) => {
                if (!res.ok) throw new Error(res.statusText);
                return res.json();
            })
            .then((data) => data.films)
            .catch((err) => {
                filmsAllCache = null;
                throw err;
            });
    }
    return filmsAllCache;
}

function attachFilmsSearch(defaultGridHTML, defaultPagerHTML) {
    const $input = document.getElementById("films-search-input");
    const $grid = document.getElementById("films-grid");
    const $pager = document.getElementById("films-pager");

    ensureFilmsAllCache().catch(() => {});

    $input.addEventListener("input", async () => {
        const query = $input.value.trim().toLowerCase();

        if (!query) {
            $grid.innerHTML = defaultGridHTML;
            $pager.innerHTML = defaultPagerHTML;
            return;
        }

        let films;
        try {
            films = await ensureFilmsAllCache();
        } catch (err) {
            $grid.innerHTML = `<p class="results-status">Failed to load films: ${escapeHTML(err.message)}</p>`;
            return;
        }

        if ($input.value.trim().toLowerCase() !== query) return;

        const matches = films.filter((f) => f.film.toLowerCase().includes(query));
        $pager.innerHTML = "";
        $grid.innerHTML = matches.length
            ? matches.map(filmCardHTML).join("")
            : `<p class="results-status">No films match “${escapeHTML($input.value.trim())}”.</p>`;
    });
}

async function renderFilmsPage(page = 1) {
    $app.innerHTML = '<p class="results-status">Loading…</p>';

    try {
        const res = await fetch(`${API}/films?page=${page}`);
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();
        const totalPages = Math.max(1, Math.ceil(data.total / data.per_page));
        const gridHTML = data.films.map(filmCardHTML).join("");
        const pagerHTML = filmsPagerHTML(page, totalPages);

        $app.innerHTML = `
            <div class="film-header films-header">
                <h2>Films</h2>
                <input type="search" id="films-search-input" class="films-search-input" placeholder="Search films…" autocomplete="off">
            </div>
            <div class="collections-list films-grid" id="films-grid">${gridHTML}</div>
            <div id="films-pager">${pagerHTML}</div>
        `;

        attachFilmsSearch(gridHTML, pagerHTML);
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load films: ${escapeHTML(err.message)}</p>`;
    }
}

function filmsPagerHTML(page, totalPages) {
    if (totalPages <= 1) return "";

    const link = (p, label = p) =>
        p === page ? `<span class="pager-current">${label}</span>` : `<a href="#/films/${p}">${label}</a>`;

    let html = "";
    if (page > 1) html += link(page - 1, "‹ Prev") + " ";
    for (let p = 1; p <= totalPages; p++) html += link(p) + " ";
    if (page < totalPages) html += link(page + 1, "Next ›");

    return `<div class="pager">${html}</div>`;
}


/* ── Markdown-backed content pages ─────────────────────────────────── */

async function renderMarkdownPage(path) {
    $app.innerHTML = '<p class="results-status">Loading…</p>';
    try {
        const res = await fetch(path);
        if (!res.ok) throw new Error(res.statusText);
        const md = await res.text();
        $app.innerHTML = `<article>${marked.parse(md)}</article>`;
    } catch (err) {
        $app.innerHTML = `<p class="results-status">Failed to load: ${escapeHTML(err.message)}</p>`;
    }
}

async function renderAboutPage() {
    await renderMarkdownPage("/content/about.md");
    renderSupportButtons();
}
function renderFAQPage() { renderMarkdownPage("/content/faq.md"); }
function renderLegalPage() { renderMarkdownPage("/content/legal.md"); }
function renderPrivacyPage() { renderMarkdownPage("/content/privacy.md"); }
function renderPublicDomainResourcesPage() { renderMarkdownPage("/content/public-domain-resources.md"); }


/* ── Result card ────────────────────────────────────────────────────── */

function resultCardHTML(r) {
    const href = `#/shot/${encodeURIComponent(r.film)}/${encodeURIComponent(r.shot)}`;
    const filename = `${r.film} - ${r.shot}.mp4`;

    let cardClass = "result-card";
    let checkboxHTML = "";
    let badgeHTML = "";

    if (adminSearchActive) {
        const key = `${r.film}/${r.shot}`;
        checkboxHTML = `<input type="checkbox" class="admin-select-checkbox" data-key="${escapeAttr(key)}" data-film="${escapeAttr(r.film)}" data-shot="${escapeAttr(r.shot)}" onclick="event.stopPropagation()">`;

        const badges = [];
        if (r.excluded) {
            cardClass += " result-card--excluded";
            badges.push(`<span class="exclusion-badge">${escapeHTML(r.exclusion_reason || "excluded")}</span>`);
        }
        if (r.homepage_excluded) {
            badges.push(`<span class="exclusion-badge exclusion-badge--homepage">no homepage</span>`);
        }
        if (badges.length) badgeHTML = `<div class="exclusion-badges">${badges.join("")}</div>`;
    }

    return `
        <a class="${cardClass}" href="${href}" data-preview="${escapeAttr(r.preview)}" data-clip="${escapeAttr(r.clip)}" data-filename="${escapeAttr(filename)}">
            ${checkboxHTML}
            <img src="${escapeAttr(r.keyframe)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='/thumbnail-fallback.jpg';">
            ${badgeHTML}
            <span class="result-label">${escapeHTML(r.film)}</span>
        </a>
    `;
}


/* ── Download ───────────────────────────────────────────────────────── */

const DOWNLOAD_ICON_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>`;

async function downloadClip(url, filename) {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.statusText);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
    } catch (err) {
        window.open(url, "_blank");
    }
    trackDownloadAndMaybePrompt(url);
}


/* ── Support Destockd ──────────────────────────────────────────────── */

const SUPPORT_DOWNLOADS_KEY = "destockd_downloaded_clips";
const SUPPORT_DISMISSED_AT_KEY = "destockd_support_dismissed_at";
const SUPPORT_CONTRIBUTED_KEY = "destockd_support_contributed";

const SUPPORT_PROMPT_THRESHOLD = 15;
const SUPPORT_RESHOW_DOWNLOADS = 50;
const SUPPORT_RESHOW_DAYS = 14;

function hasContributed() {
    try {
        return localStorage.getItem(SUPPORT_CONTRIBUTED_KEY) === "1";
    } catch {
        return false;
    }
}

function trackDownloadAndMaybePrompt(clipUrl) {
    if (hasContributed()) return;

    let downloaded;
    try {
        downloaded = new Set(JSON.parse(localStorage.getItem(SUPPORT_DOWNLOADS_KEY) || "[]"));
        downloaded.add(clipUrl);
        localStorage.setItem(SUPPORT_DOWNLOADS_KEY, JSON.stringify([...downloaded]));
    } catch {
        return;
    }

    if (shouldShowSupportPrompt(downloaded.size)) {
        showSupportPrompt();
    }
}

function shouldShowSupportPrompt(uniqueCount) {
    if (uniqueCount < SUPPORT_PROMPT_THRESHOLD) return false;

    let dismissedAt;
    try {
        dismissedAt = parseInt(localStorage.getItem(SUPPORT_DISMISSED_AT_KEY) || "0", 10);
    } catch {
        dismissedAt = 0;
    }

    if (!dismissedAt) return true;

    const daysSince = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);
    return uniqueCount >= SUPPORT_RESHOW_DOWNLOADS && daysSince >= SUPPORT_RESHOW_DAYS;
}

function showSupportPrompt() {
    if (document.getElementById("support-prompt")) return;

    const $prompt = document.createElement("div");
    $prompt.id = "support-prompt";
    $prompt.className = "support-prompt";
    $prompt.innerHTML = `
        <button class="support-prompt-close" aria-label="Close" type="button">&times;</button>
        <p>Public domain footage may be free, but hosting it is not. If Destockd is saving you time or stock footage costs, please consider chipping in a few dollars to help keep it running and growing.</p>
        <div class="support-prompt-actions">
            <a href="https://www.paypal.com/donate/?hosted_button_id=4LUA6HLEF8GYY" target="_blank" rel="noopener" class="support-prompt-support" role="button">Support Destockd</a>
            <button class="support-prompt-dismiss outline secondary" type="button">Not now</button>
        </div>
    `;
    document.body.appendChild($prompt);

    $prompt.querySelector(".support-prompt-close").addEventListener("click", dismissSupportPrompt);
    $prompt.querySelector(".support-prompt-dismiss").addEventListener("click", dismissSupportPrompt);
    $prompt.querySelector(".support-prompt-support").addEventListener("click", markContributed);
}

function dismissSupportPrompt() {
    const $prompt = document.getElementById("support-prompt");
    if ($prompt) $prompt.remove();
    try {
        localStorage.setItem(SUPPORT_DISMISSED_AT_KEY, String(Date.now()));
    } catch {}
}

function markContributed() {
    try {
        localStorage.setItem(SUPPORT_CONTRIBUTED_KEY, "1");
    } catch {}
    dismissSupportPrompt();
}

function renderSupportButtons() {
    const $el = document.getElementById("support-buttons");
    if (!$el) return;
    $el.className = "support-buttons";
    $el.innerHTML = `<a href="https://www.paypal.com/donate/?hosted_button_id=4LUA6HLEF8GYY" target="_blank" rel="noopener" role="button" class="secondary">Support via PayPal</a>`;
    $el.querySelector("a").addEventListener("click", markContributed);
}

document.getElementById("footer-support-link")?.addEventListener("click", markContributed);


/* ── Hover-to-play ──────────────────────────────────────────────────── */

function attachHoverPlay(container) {
    // Skip hover behavior on touch devices
    if ("ontouchstart" in window) return;

    container.querySelectorAll(".result-card").forEach((card) => {
        let video = null;
        let downloadBtn = null;

        card.addEventListener("mouseenter", () => {
            const src = card.dataset.preview;
            if (src) {
                video = document.createElement("video");
                video.src = src;
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;
                video.setAttribute("preload", "none");
                card.appendChild(video);
            }

            downloadBtn = document.createElement("button");
            downloadBtn.type = "button";
            downloadBtn.className = "download-btn";
            downloadBtn.setAttribute("aria-label", "Download clip");
            downloadBtn.innerHTML = DOWNLOAD_ICON_SVG;
            downloadBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                downloadClip(card.dataset.clip, card.dataset.filename);
            });
            card.appendChild(downloadBtn);
        });

        card.addEventListener("mouseleave", () => {
            if (video) {
                video.pause();
                video.removeAttribute("src");
                video.load();
                video.remove();
                video = null;
            }
            if (downloadBtn) {
                downloadBtn.remove();
                downloadBtn = null;
            }
        });
    });
}


/* ── Utilities ──────────────────────────────────────────────────────── */

function escapeHTML(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
}

function escapeAttr(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}
