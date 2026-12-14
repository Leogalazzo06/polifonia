// polifonia · página del blog: búsqueda + filtro por tema + paginado, con estado en la URL
document.addEventListener('DOMContentLoaded', async () => {
    const PAGE = 6;
    const wrap = document.getElementById('articles-wrapper');
    const chips = document.getElementById('category-filters');
    const search = document.getElementById('search');
    const count = document.getElementById('results-count');
    const noResults = document.getElementById('no-results');
    const moreWrap = document.getElementById('load-more-wrapper');
    const params = new URLSearchParams(location.search);
    let all = [], cat = params.get('cat') || 'all', query = params.get('q') || '', visible = PAGE;
    search.value = query;
    wrap.innerHTML = skeletonCards(6);

    const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    function syncURL() {
        const p = new URLSearchParams();
        if (cat !== 'all') p.set('cat', cat);
        if (query.trim()) p.set('q', query.trim());
        history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    }

    function paintChips() {
        chips.querySelectorAll('.filter-btn').forEach(b => {
            const on = b.dataset.cat === cat, dark = on && cat === 'all';
            b.setAttribute('aria-pressed', on);
            b.classList.toggle('chip-active', on);
            b.classList.toggle('bg-plm-dark', dark);
            b.classList.toggle('text-white', dark);
            b.classList.toggle('border-plm-dark/30', on && !dark);
            b.classList.toggle('bg-white/80', !on);
            b.classList.toggle('text-gray-700', !on);
            b.classList.toggle('text-plm-dark', on && !dark);
            b.style.backgroundColor = on && !dark ? b.style.getPropertyValue('--cat-hex') : '';
        });
    }

    function render(animateFrom = 0) {
        const q = norm(query.trim());
        const list = all.filter(a =>
            (cat === 'all' || a.category === cat) &&
            (!q || norm([a.title, a.excerpt, a.author, a.category].join(' ')).includes(q)));
        const shown = list.slice(0, visible);

        wrap.innerHTML = shown.map((a, i) => buildCardHTML(a, i >= animateFrom ? Math.min((i - animateFrom) * 70, 420) : null)).join('');
        noResults.classList.toggle('hidden', list.length > 0);
        count.textContent = list.length ? `${list.length} ${list.length === 1 ? 'artículo' : 'artículos'}` : '';
        const more = list.length > shown.length;
        moreWrap.classList.toggle('hidden', !more);
        moreWrap.classList.toggle('flex', more);
        paintChips(); syncURL();
    }

    function buildChips(categories) {
        const mk = (name, label, count, hex, dotCls) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.dataset.cat = name;
            b.style.setProperty('--cat-hex', hex);
            b.className = 'filter-btn inline-flex items-center gap-2 whitespace-nowrap flex-shrink-0 text-[13px] font-semibold px-4 py-2 rounded-full border border-plm-dark/10 bg-white/80 text-gray-700 transition duration-200';
            b.innerHTML = (dotCls ? `<span class="w-2 h-2 rounded-full bg-current ${dotCls}" aria-hidden="true"></span>` : '')
                + `<span>${esc(label)}</span><span class="chip-count text-[11px] font-bold tabular-nums">${count}</span>`;
            chips.appendChild(b);
        };
        mk('all', 'Todos', all.length, '#ffffff', '');
        [...new Set(all.map(a => a.category))].forEach(name => {
            const c = categories.find(x => x.name === name);
            const st = getCategoryStyle(c?.color_id);
            mk(name, name, all.filter(a => a.category === name).length, st.hex, st.text);
        });
        chips.addEventListener('click', e => {
            const b = e.target.closest('.filter-btn');
            if (!b) return;
            cat = b.dataset.cat; visible = PAGE; render();
        });
    }

    let t;
    search.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => { query = search.value; visible = PAGE; render(); }, 200);
    });
    document.getElementById('reset-filters').onclick = () => { cat = 'all'; query = ''; search.value = ''; visible = PAGE; render(); };
    document.getElementById('load-more-btn').onclick = () => { const prev = visible; visible += PAGE; render(prev); };

    try {
        const { articles, categories } = await loadBlogData();
        all = articles;
        if (!all.length) { wrap.innerHTML = '<p class="text-sm text-gray-500 col-span-full text-center">Aún no hay artículos publicados.</p>'; return; }
        buildChips(categories);
        render();
    } catch (err) {
        console.error('Error cargando artículos:', err);
        wrap.innerHTML = '<p class="text-sm text-red-500 col-span-full text-center">No pudimos cargar el blog. Probá recargar la página.</p>';
    }
});