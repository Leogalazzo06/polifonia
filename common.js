// polifonia · código compartido por todas las páginas
// ── CONFIGURACIÓN ──────────────────────────────────────
const supabaseUrl = 'https://gwtjajhssvaxnlbycdtx.supabase.co';
const supabaseKey = 'sb_publishable_qb7kHS1lsN7X_aF4TBfqCA_3Yq2dEoz';
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// ── PALETA DE COLORES (igual que admin.js) ─────────────
const CATEGORY_PALETTE = [
    { id: 'pink',    hex: '#fce7f3', bg: 'bg-pink-50',    text: 'text-pink-500',    badge: 'bg-pink-100 text-pink-700'       },
    { id: 'rose',    hex: '#ffe4e6', bg: 'bg-rose-50',    text: 'text-rose-500',    badge: 'bg-rose-100 text-rose-700'       },
    { id: 'fuchsia', hex: '#fae8ff', bg: 'bg-fuchsia-50', text: 'text-fuchsia-500', badge: 'bg-fuchsia-100 text-fuchsia-700' },
    { id: 'purple',  hex: '#f3e8ff', bg: 'bg-purple-50',  text: 'text-purple-500',  badge: 'bg-purple-100 text-purple-700'   },
    { id: 'violet',  hex: '#ede9fe', bg: 'bg-violet-50',  text: 'text-violet-500',  badge: 'bg-violet-100 text-violet-700'   },
    { id: 'indigo',  hex: '#e0e7ff', bg: 'bg-indigo-50',  text: 'text-indigo-500',  badge: 'bg-indigo-100 text-indigo-700'   },
    { id: 'blue',    hex: '#dbeafe', bg: 'bg-blue-50',    text: 'text-blue-500',    badge: 'bg-blue-100 text-blue-700'       },
    { id: 'sky',     hex: '#e0f2fe', bg: 'bg-sky-50',     text: 'text-sky-500',     badge: 'bg-sky-100 text-sky-700'         },
    { id: 'cyan',    hex: '#cffafe', bg: 'bg-cyan-50',    text: 'text-cyan-600',    badge: 'bg-cyan-100 text-cyan-700'       },
    { id: 'teal',    hex: '#ccfbf1', bg: 'bg-teal-50',    text: 'text-teal-600',    badge: 'bg-teal-100 text-teal-700'       },
    { id: 'emerald', hex: '#d1fae5', bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
    { id: 'green',   hex: '#dcfce7', bg: 'bg-green-50',   text: 'text-green-600',   badge: 'bg-green-100 text-green-700'     },
    { id: 'lime',    hex: '#f7fee7', bg: 'bg-lime-50',    text: 'text-lime-600',    badge: 'bg-lime-100 text-lime-700'       },
    { id: 'yellow',  hex: '#fefce8', bg: 'bg-yellow-50',  text: 'text-yellow-600',  badge: 'bg-yellow-100 text-yellow-700'   },
    { id: 'amber',   hex: '#fffbeb', bg: 'bg-amber-50',   text: 'text-amber-600',   badge: 'bg-amber-100 text-amber-700'     },
    { id: 'orange',  hex: '#fff7ed', bg: 'bg-orange-50',  text: 'text-orange-600',  badge: 'bg-orange-100 text-orange-700'   },
    { id: 'red',     hex: '#fef2f2', bg: 'bg-red-50',     text: 'text-red-500',     badge: 'bg-red-100 text-red-700'         },
    { id: 'stone',   hex: '#f5f5f4', bg: 'bg-stone-50',   text: 'text-stone-500',   badge: 'bg-stone-100 text-stone-700'     },
    { id: 'zinc',    hex: '#f4f4f5', bg: 'bg-zinc-50',    text: 'text-zinc-500',    badge: 'bg-zinc-100 text-zinc-700'       },
    { id: 'gray',    hex: '#f9fafb', bg: 'bg-gray-50',    text: 'text-gray-500',    badge: 'bg-gray-100 text-gray-600'       },
];

let catMap = {}; // nombre de categoría -> color_id (se completa al cargar)

function getCategoryStyle(colorId) {
    return CATEGORY_PALETTE.find(c => c.id === colorId) || CATEGORY_PALETTE[8];
}


// Escapa texto antes de insertarlo en el HTML (evita inyección de código)
function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, ch => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
}

// Genera el HTML de una card. "delay" (ms) activa la animación de entrada
// compact = true → fila horizontal (imagen a la izquierda), para espacios angostos como "Seguí leyendo"
function buildCardHTML(article, delay = null, compact = false) {
    const colorId = catMap[article.category];
    const style   = getCategoryStyle(colorId);
    const palette = CATEGORY_PALETTE.find(p => p.id === colorId);

    const inline = [];
    if (palette)         inline.push(`background-color:${palette.hex}44`);
    if (delay !== null)  inline.push(`animation-delay:${delay}ms`);
    const styleAttr = inline.length ? `style="${inline.join(';')}"` : '';
    const animClass = delay !== null ? 'card-in' : '';

    const cover    = article.cover_image_url;
    const hasCover = typeof cover === 'string' && cover.trim() !== '' && cover !== 'null';

    const mediaHTML = hasCover
        ? `<div class="w-full h-32 md:h-48 bg-gray-100/80 rounded-2xl mb-3 md:mb-4 overflow-hidden border border-plm-dark/10">
                <img src="${esc(cover)}" alt="${esc(article.title)}" loading="lazy" class="w-full h-full object-cover hover:scale-105 transition duration-500">
           </div>`
        : `<div class="w-full h-32 md:h-48 bg-white/60 rounded-2xl mb-3 md:mb-4 overflow-hidden flex items-center justify-center border border-plm-dark/10">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sin Portada</span>
           </div>`;

    if (compact) {
        const thumb = hasCover
            ? `<img src="${esc(cover)}" alt="${esc(article.title)}" loading="lazy" class="w-full h-full object-cover">`
            : `<span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sin Portada</span>`;
        return `
        <a href="articulo.html?slug=${encodeURIComponent(article.slug)}"
            class="card-plm ${animClass} w-full flex flex-col sm:flex-row gap-3 sm:gap-5 rounded-3xl p-3.5 sm:p-4 items-stretch text-left" ${styleAttr}>
            <div class="w-full h-40 sm:h-32 sm:w-44 sm:flex-shrink-0 rounded-2xl overflow-hidden border border-plm-dark/10 bg-white/60 flex items-center justify-center">${thumb}</div>
            <div class="flex flex-col flex-1 min-w-0 justify-center items-start">
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-2">
                    <span class="inline-block text-[10px] font-bold ${style.text} uppercase tracking-widest bg-white/90 border border-plm-dark/10 rounded-full px-3 py-0.5 shadow-sm">${esc(article.category)}</span>
                    ${article.author ? `<span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide">${esc(article.author)}</span>` : ''}
                </div>
                <h4 class="font-serif text-lg md:text-xl leading-snug mb-1.5 text-plm-dark">${esc(article.title)}</h4>
                <p class="text-xs md:text-sm text-gray-600 line-clamp-2 leading-relaxed mb-2">${esc(article.excerpt)}</p>
                <span class="text-[11px] font-bold uppercase tracking-widest text-plm-dark">Leer <span class="read-more-arrow">→</span></span>
            </div>
        </a>`;
    }

    return `
        <a href="articulo.html?slug=${encodeURIComponent(article.slug)}"
            class="card-plm ${animClass} h-full w-full flex flex-col rounded-3xl p-3.5 md:p-6 items-start text-left" ${styleAttr}>
            ${mediaHTML}
            <span class="inline-block text-[10px] md:text-[11px] font-bold ${style.text} uppercase tracking-widest mb-2 md:mb-3 bg-white/90 backdrop-blur-sm border border-plm-dark/10 rounded-full px-3 py-0.5 shadow-sm">${esc(article.category)}</span>
            <h4 class="font-serif text-base md:text-2xl mb-2 md:mb-3 leading-tight text-plm-dark">${esc(article.title)}</h4>
            <p class="text-xs md:text-sm text-gray-600 mb-3 md:mb-4 line-clamp-2 leading-relaxed">${esc(article.excerpt)}</p>
            ${article.author ? `
            <div class="inline-flex items-start gap-1.5 border border-plm-dark/10 rounded-full px-2.5 py-1 mb-3 md:mb-4 bg-white/85 backdrop-blur-sm max-w-full">
                <svg width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" class="shrink-0 opacity-50 mt-0.5"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                <span class="text-[10px] md:text-[11px] font-bold text-plm-dark uppercase tracking-wide leading-tight">${esc(article.author)}</span>
            </div>` : ''}
            <span class="mt-auto border-b border-plm-dark/40 pb-0.5 md:pb-1 text-[11px] md:text-xs font-bold uppercase tracking-widest text-plm-dark">Leer <span class="read-more-arrow">→</span></span>
        </a>
    `;
}


// ── PERSONAS (editá esta lista para sumar o quitar participantes) ──
const PEOPLE = [
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1782416503/rtrojokgeotydrazdeti.webp",
  "name": "Ludmila Canteros",
  "color": "plm-pink",
  "topic": "Cualquier tema"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1776711885/bcvmmsvbiky6fwqlpf9z.webp",
  "name": "Jemima Villalba",
  "color": "plm-blue",
  "topic": "Maquillaje"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1776713389/ik6fsdfulzgrwuf6x5n3.webp",
  "name": "Dafne Kowalczuk",
  "color": "plm-green",
  "topic": "Poesía"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1778219822/vyjmcolfcriygnfjuews.webp",
  "name": "Rosemarie Fenske",
  "color": "plm-pink",
  "topic": "Salud Mental"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1778220045/ni7trkz6jcttpbncf2ks.webp",
  "name": "Veronica Avalos",
  "color": "plm-blue",
  "topic": "Ciencias sociales"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1776650983/tzblzqwlvilxbcxk9nj3.webp",
  "name": "Martin Bazan",
  "color": "plm-green",
  "topic": "Cine"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1776650875/io7j1clyijgnrfhk7lhv.webp",
  "name": "Xavier Ledesma",
  "color": "plm-pink",
  "topic": "Emprendedurismo"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1776650535/kbtyqjjov385yvpveqkq.webp",
  "name": "Leonel Galazzo",
  "color": "plm-blue",
  "topic": "Fútbol e Informática"
 },
 {
  "img": "https://res.cloudinary.com/dl2tftoum/image/upload/v1778219705/ldd2ny8jmg8kc1owngbi.webp",
  "name": "Enzo Ponce",
  "color": "plm-green",
  "topic": "Diseño Gráfico y Redes Sociales"
 }
];

// ── DATOS COMPARTIDOS ──────────────────────────────────
// Trae artículos publicados (sin archivar) y categorías, y completa catMap.
async function loadBlogData() {
    const [artRes, catRes] = await Promise.all([
        supabaseClient.from('articles').select('*').order('created_at', { ascending: false }),
        supabaseClient.from('categories').select('*')
    ]);
    if (artRes.error) throw artRes.error;
    if (catRes.error) throw catRes.error;
    catRes.data.forEach(c => { catMap[c.name] = c.color_id; });
    return { articles: artRes.data.filter(a => !a.archived), categories: catRes.data };
}

// Esqueletos de carga (n cards)
function skeletonCards(n = 3) {
    return Array.from({ length: n }, (_, i) => `
        <div class="skeleton-card h-full w-full flex flex-col bg-white/75 backdrop-blur-md border border-plm-dark/10 rounded-3xl p-3 md:p-6" style="animation-delay:${i * 0.08}s">
            <div class="skeleton-shimmer w-full h-32 md:h-48 rounded-2xl mb-3 md:mb-4"></div>
            <div class="skeleton-shimmer h-2.5 w-16 rounded-full mb-3"></div>
            <div class="skeleton-shimmer h-5 w-4/5 rounded-md mb-3"></div>
            <div class="skeleton-shimmer h-3 w-full rounded-md mb-1.5"></div>
            <div class="skeleton-shimmer h-3 w-2/3 rounded-md"></div>
        </div>`).join('');
}

// Aparición al hacer scroll (.reveal)
function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('is-visible'));
    const io = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    els.forEach(e => io.observe(e));
}