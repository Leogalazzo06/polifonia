// polifonia · página de inicio
document.addEventListener('DOMContentLoaded', async () => {
    initReveal();

    const latest = document.getElementById('latest');
    const voices = document.getElementById('voices');
    latest.innerHTML = skeletonCards(3);

    // Avatares de participantes (enlazan a la página Nosotros)
    voices.innerHTML = PEOPLE.map(p => `
        <a href="nosotros.html#voces" title="${esc(p.name)} · ${esc(p.topic)}">
            <img src="${esc(p.img)}" alt="${esc(p.name)}" width="64" height="64" loading="lazy" class="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover border border-plm-dark/15 shadow-sm hover:-translate-y-1 transition duration-200">
        </a>`).join('');

// ── FRANJA INFINITA ───────────────────────────────
const MARQUEE_PHRASES = [
    { text: 'Escribiendo desde el corazón' },
    { text: 'Muchas voces, un solo espacio' },
    { text: 'Ideas, reflexiones y creatividad' },
    { text: 'Poesía, cine, salud mental y más' },
    { text: '¿Tenés algo para contar? Publicá con nosotros', href: 'postulate.html' },
];
const MARQUEE_SPEED = 45;
const marqueeTrack  = document.getElementById('marquee-track');
let   marqueeArticles = [];

function marqueeItemHTML(item) {
    const star = '<span class="marquee-star" aria-hidden="true">✦</span>';
    if (item.article) {
        const hex = (CATEGORY_PALETTE.find(p => p.id === catMap[item.cat]) || {}).hex || '#f3f1ec';
        return `<a href="${esc(item.href)}" class="marquee-item marquee-link">${star}<span class="marquee-pill"><span class="marquee-badge" style="background:${hex}">${esc(item.cat)}</span><span class="marquee-title">${esc(item.text)}</span></span></a>`;
    }
    const inner = `${star}<span>${esc(item.text)}</span>`;
    return item.href
        ? `<a href="${esc(item.href)}" class="marquee-item marquee-phrase marquee-cta">${inner}</a>`
        : `<span class="marquee-item marquee-phrase">${inner}</span>`;
}

function buildMarquee() {
    if (!marqueeTrack) return;

    const items = [];
    MARQUEE_PHRASES.forEach((p, i) => {
        items.push(p);
        const a = marqueeArticles[i];
        if (a) {
            const title = a.title.length > 46 ? a.title.slice(0, 45).trim() + '…' : a.title;
            items.push({ article: true, cat: a.category, text: title, href: 'articulo.html?slug=' + encodeURIComponent(a.slug) });
        }
    });

    const itemsHTML = items.map(marqueeItemHTML).join('');
    marqueeTrack.innerHTML = `<div class="marquee-group">${itemsHTML}</div>`;
    const group = marqueeTrack.firstElementChild;

    const viewport = marqueeTrack.parentElement.clientWidth || window.innerWidth;
    let guard = 0;
    while (group.getBoundingClientRect().width < viewport && guard++ < 10) {
        group.insertAdjacentHTML('beforeend', itemsHTML);
    }

    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a').forEach(a => a.tabIndex = -1);
    marqueeTrack.appendChild(clone);

    const width = group.getBoundingClientRect().width;
    marqueeTrack.style.setProperty('--marquee-duration', Math.max(20, width / MARQUEE_SPEED) + 's');
}

buildMarquee();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildMarquee);
let marqueeResizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(marqueeResizeTimer);
    marqueeResizeTimer = setTimeout(buildMarquee, 250);
});


    try {
        const { articles, categories } = await loadBlogData();
        marqueeArticles = articles.slice(0, 5);
        buildMarquee();

        if (articles.length === 0) {
            latest.innerHTML = '<p class="text-sm text-gray-500 col-span-full text-center">Aún no hay artículos publicados.</p>';
            return;
        }
        latest.innerHTML = articles.slice(0, 3).map((a, i) => buildCardHTML(a, i * 70)).join('');

        // Temas → llevan al blog ya filtrado
        const used = [...new Set(articles.map(a => a.category))];
        document.getElementById('topics').innerHTML = used.map(name => {
            const hex = (CATEGORY_PALETTE.find(p => p.id === catMap[name]) || {}).hex || '#f3f1ec';
            return `<a href="blog.html?cat=${encodeURIComponent(name)}" style="--cat-hex:${hex}" class="filter-btn text-[11px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border border-plm-dark/10 bg-white/80 text-gray-600 hover:text-plm-dark transition duration-200">${esc(name)}</a>`;
        }).join('');
        const wrap = document.getElementById('topics-wrap');
        wrap.classList.remove('hidden'); wrap.classList.add('flex');
    } catch (error) {
        console.error('Error cargando artículos:', error);
        latest.innerHTML = '<p class="text-sm text-red-500 col-span-full text-center">No pudimos cargar los artículos. Probá recargar la página.</p>';
    }
});
