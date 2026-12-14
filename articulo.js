// articulo.js
let currentReplyToId = null;
const COMMENTS_PAGE_SIZE = 3;

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lbImg    = document.getElementById('lightbox-img');
    const lbClose  = document.getElementById('lightbox-close');

    let lastFocus = null;
    function openLightbox(src, alt) {
        lastFocus = document.activeElement;
        lbImg.src = src; lbImg.alt = alt || '';
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
    }
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        if (lastFocus && lastFocus.focus) lastFocus.focus();
        setTimeout(() => { lbImg.src = ''; }, 300);
    }
    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

    const coverImg = document.getElementById('article-image');
    coverImg.addEventListener('click', () => {
        if (coverImg.src && coverImg.src !== window.location.href) openLightbox(coverImg.src, coverImg.alt);
    });
    document.getElementById('article-content').addEventListener('click', (e) => {
        if (e.target.tagName === 'IMG') openLightbox(e.target.src, e.target.alt);
    });
}

window.setReplyTo = function(parentId, authorName) {
    currentReplyToId = parentId;
    document.getElementById('reply-to-name').textContent = authorName;
    document.getElementById('reply-indicator').classList.remove('hidden');
    document.getElementById('comment-content').focus();
};

function buildCommentHTML(c, isReply = false) {
    const initials = esc(String(c.author_name || '?').split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2));
    const date = new Date(c.created_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const targetParentId = isReply ? c.parent_id : c.id;

    return `<div class="comment-card ${isReply ? '!bg-plm-bg/85 !shadow-none' : ''}">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
            <div class="comment-avatar" style="${isReply ? 'width:26px;height:26px;font-size:9px;' : ''}">${initials}</div>
            <span style="font-size:11px;font-weight:700;color:#222;">${esc(c.author_name)}</span>
            <span style="font-size:10px;color:#9ca3af;margin-left:auto;">${esc(date)}</span>
        </div>
        <p style="font-size:13px;color:#4b5563;line-height:1.65;margin:0;margin-bottom:8px;word-break:break-word;">${esc(c.content)}</p>
        <button type="button" data-reply="${esc(targetParentId)}" data-name="${esc(c.author_name)}" class="reply-btn text-[10px] font-bold text-gray-400 hover:text-plm-dark uppercase tracking-widest transition">Responder</button>
    </div>`;
}

async function loadComments(articleId) {
    const section     = document.getElementById('comments-section');
    const list        = document.getElementById('comments-list');
    const countEl     = document.getElementById('comments-count');
    const loadMoreBtn = document.getElementById('load-more-comments');

    const { data: comments, error } = await supabaseClient
        .from('comments')
        .select('*')
        .eq('article_id', articleId)
        .order('created_at', { ascending: false });

    if (error) { console.error('Error cargando comentarios:', error); return; }

    section.classList.remove('hidden');
    const n = comments.length;
    countEl.textContent = n === 0 ? 'Sin comentarios aún' : `${n} comentario${n > 1 ? 's' : ''}`;

    if (n === 0) {
        list.innerHTML = '<p class="text-xs text-gray-400">Sé el primero en comentar.</p>';
        loadMoreBtn.style.display = 'none';
        return;
    }

    const mainComments = comments.filter(c => !c.parent_id);
    const replies      = comments.filter(c => c.parent_id);
    replies.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    let visibleCount = COMMENTS_PAGE_SIZE;

    function renderComments() {
        const toShow    = mainComments.slice(0, visibleCount);
        const remaining = mainComments.length - visibleCount;

        list.innerHTML = toShow.map(main => {
            let html = buildCommentHTML(main, false);
            const childReplies = replies.filter(r => r.parent_id === main.id);
            if (childReplies.length > 0) {
                html += `<div class="ml-4 md:ml-10 border-l-2 border-plm-dark/10 pl-3 md:pl-4 mt-3 space-y-3">`;
                html += childReplies.map(r => buildCommentHTML(r, true)).join('');
                html += `</div>`;
            }
            return `<div class="mb-4">${html}</div>`;
        }).join('');

        if (remaining > 0) {
            loadMoreBtn.textContent = `Ver ${remaining} comentario${remaining > 1 ? 's' : ''} más`;
            loadMoreBtn.style.display = 'block';
        } else {
            loadMoreBtn.style.display = 'none';
        }
    }

    renderComments();

    // Reemplazamos el botón para limpiar listeners previos
    const freshBtn = loadMoreBtn.cloneNode(true);
    loadMoreBtn.parentNode.replaceChild(freshBtn, loadMoreBtn);
    freshBtn.addEventListener('click', () => {
        visibleCount += COMMENTS_PAGE_SIZE;
        renderComments();
    });
}

function setupCommentForm(articleId) {
    document.getElementById('comments-list').addEventListener('click', (e) => {
        const b = e.target.closest('.reply-btn');
        if (b) window.setReplyTo(b.dataset.reply, b.dataset.name);
    });
    const btn            = document.getElementById('comment-submit');
    const feedback       = document.getElementById('comment-feedback');
    const cancelReplyBtn = document.getElementById('cancel-reply');

    cancelReplyBtn.addEventListener('click', () => {
        currentReplyToId = null;
        document.getElementById('reply-indicator').classList.add('hidden');
    });

    function showFeedback(msg, isError) {
        feedback.textContent = msg;
        feedback.className = `text-[10px] font-medium ${isError ? 'text-red-500' : 'text-emerald-600'}`;
        feedback.classList.remove('hidden');
    }

    btn.addEventListener('click', async () => {
        const author  = document.getElementById('comment-author').value.trim();
        const content = document.getElementById('comment-content').value.trim();
        if (!author || !content) { showFeedback('Completá tu nombre y comentario.', true); return; }
        // Anti-spam: campo trampa (los bots lo completan) + espera de 30 s entre comentarios
        if (document.getElementById('comment-website').value) { showFeedback('¡Comentario publicado!', false); return; }
        try {
            if (Date.now() - (+localStorage.getItem('plm_last_comment') || 0) < 30000) {
                showFeedback('Esperá unos segundos antes de comentar de nuevo.', true); return;
            }
        } catch (_) {}

        btn.disabled = true; btn.textContent = 'Publicando...'; feedback.classList.add('hidden');

        const payload = {
            article_id: articleId,
            author_name: author.slice(0, 60),
            content: content.slice(0, 1000),
            parent_id: currentReplyToId
        };

        const { error } = await supabaseClient.from('comments').insert([payload]);

        if (error) {
            showFeedback('Hubo un error. Intentá de nuevo.', true);
        } else {
            document.getElementById('comment-author').value  = '';
            document.getElementById('comment-content').value = '';
            currentReplyToId = null;
            document.getElementById('reply-indicator').classList.add('hidden');
            try { localStorage.setItem('plm_last_comment', Date.now()); } catch (_) {}
            showFeedback('¡Comentario publicado!', false);
            await loadComments(articleId);
        }
        btn.disabled = false; btn.textContent = 'Publicar comentario';
    });
}

// -----------------------------------------------------------------------
// Copiar / compartir enlace — funciona en mobile (iOS Safari, Android Chrome)
// -----------------------------------------------------------------------
function setupShareButton() {
    const shareBtn  = document.getElementById('share-button');
    const shareText = document.getElementById('share-text');
    if (!shareBtn) return;

    function onShared() {
        shareText.textContent = '¡Copiado!';
        shareBtn.classList.add('bg-plm-dark', 'text-white');
        shareBtn.classList.remove('bg-white', 'text-plm-dark');
        setTimeout(() => {
            shareText.textContent = 'Copiar Enlace';
            shareBtn.classList.remove('bg-plm-dark', 'text-white');
            shareBtn.classList.add('bg-white', 'text-plm-dark');
        }, 2500);
    }

    shareBtn.addEventListener('click', async () => {
        const url = window.location.href;

        // 1. Intentamos la Web Share API (nativa en iOS/Android, muestra hoja de compartir)
        if (navigator.share) {
            try {
                await navigator.share({ url });
                return;
            } catch (e) {
                if (e.name === 'AbortError') return;
            }
        }

        // 2. Clipboard API (desktop moderno, Android Chrome)
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(url);
                onShared(); return;
            } catch (e) { /* caemos al fallback */ }
        }

        // 3. Fallback universal con execCommand (iOS Safari antiguo, WebViews)
        try {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
            document.body.appendChild(ta);
            ta.focus(); ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            onShared();
        } catch (e) {
            console.error('No se pudo copiar el enlace:', e);
        }
    });
}

// -----------------------------------------------------------------------
// PAGINADO EN PARTES
// -----------------------------------------------------------------------
let readerPages = [];
let readerCurrentIndex = 0;

function getReaderTargetHeight() {
    return Math.max(700, Math.min(1600, Math.round(window.innerHeight * 1.2)));
}

function waitForImages(container) {
    const imgs = Array.from(container.querySelectorAll('img'));
    return Promise.all(imgs.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
        });
    }));
}

function groupNodesIntoPages(sourceNodes) {
    const targetHeight = getReaderTargetHeight();

    const measured = sourceNodes.map(n => {
        if (n.nodeType !== 1) return 0;
        const rect = n.getBoundingClientRect();
        const cs = getComputedStyle(n);
        return rect.height + parseFloat(cs.marginTop || 0) + parseFloat(cs.marginBottom || 0);
    });

    const pages = [];
    let current = [];
    let currentHeight = 0;
    sourceNodes.forEach((node, i) => {
        const isWhitespace = node.nodeType === 3 && !node.textContent.trim();
        if (isWhitespace) { current.push(node); return; }
        const h = measured[i];
        if (current.length > 0 && currentHeight + h > targetHeight) {
            pages.push(current);
            current = [];
            currentHeight = 0;
        }
        current.push(node);
        currentHeight += h;
    });
    if (current.length > 0) pages.push(current);
    return pages.length ? pages : [sourceNodes];
}

let readerFull = false;

function renderReaderPage(idx) {
    const $ = id => document.getElementById(id);
    const container = $('article-content'), controls = $('reader-controls');
    const nextBtn = $('reader-next'), toggle = $('reader-toggle');

    readerCurrentIndex = Math.max(0, Math.min(readerPages.length - 1, idx));
    container.innerHTML = '';
    (readerFull ? readerPages.flat() : readerPages[readerCurrentIndex]).forEach(n => container.appendChild(n));

    const multi = readerPages.length > 1;
    controls.classList.toggle('hidden', !multi || readerFull);
    controls.classList.toggle('flex', multi && !readerFull);
    $('reader-toggle-wrap').classList.toggle('hidden', !multi);
    toggle.textContent = readerFull ? 'Leer por páginas' : 'Ver artículo completo';
    if (!multi || readerFull) return;

    $('reader-page-label').textContent = `Página ${readerCurrentIndex + 1} de ${readerPages.length}`;
    $('reader-prev').classList.toggle('invisible', readerCurrentIndex === 0);
    const isLast = readerCurrentIndex === readerPages.length - 1;
    nextBtn.textContent = isLast ? 'Fin del artículo' : 'Siguiente →';
    nextBtn.disabled = isLast;
}

function goToReaderPage(idx) {
    renderReaderPage(idx);
    requestAnimationFrame(() => requestAnimationFrame(() => {
        const el = document.getElementById('article-content');
        if (!el) return;
        window.scrollTo({ top: Math.max(el.getBoundingClientRect().top + window.scrollY - 90, 0), behavior: 'smooth' });
    }));
}

function paginateReader() {
    const container = document.getElementById('article-content');
    const prevBtn   = document.getElementById('reader-prev');
    const nextBtn   = document.getElementById('reader-next');
    if (!container) return;

    const sourceNodes = Array.from(container.childNodes);
    const hasContent = sourceNodes.some(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
    if (!hasContent) return;

    readerPages = groupNodesIntoPages(sourceNodes);
    readerCurrentIndex = 0;
    renderReaderPage(0);

    prevBtn.onclick = () => goToReaderPage(readerCurrentIndex - 1);
    nextBtn.onclick = () => goToReaderPage(readerCurrentIndex + 1);
    document.getElementById('reader-toggle').onclick = () => { readerFull = !readerFull; goToReaderPage(readerCurrentIndex); };
}

let reflowTimeout;
window.addEventListener('resize', () => {
    clearTimeout(reflowTimeout);
    reflowTimeout = setTimeout(() => {
        if (!readerPages.length || readerFull) return;
        const container = document.getElementById('article-content');
        const firstNode = readerPages[readerCurrentIndex][0];
        const allNodes = readerPages.flat();
        container.innerHTML = '';
        allNodes.forEach(n => container.appendChild(n));
        readerPages = groupNodesIntoPages(allNodes);
        renderReaderPage(Math.max(0, readerPages.findIndex(p => p.includes(firstNode))));
    }, 300);
});

// Limpia el HTML del artículo: sin scripts, sin eventos on*, sin javascript:
function sanitizeArticleHTML(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html || '';
    tpl.content.querySelectorAll('script,object,embed,form,link,meta,base').forEach(n => n.remove());
    tpl.content.querySelectorAll('*').forEach(el => {
        [...el.attributes].forEach(at => {
            const v = at.value.trim().toLowerCase();
            if (at.name.startsWith('on') || ((at.name === 'href' || at.name === 'src') && v.startsWith('javascript:'))) el.removeAttribute(at.name);
        });
    });
    return tpl.innerHTML;
}

// "Seguí leyendo": misma categoría primero, completa con los más nuevos
async function loadRelated(article) {
    try {
        const { articles } = await loadBlogData();
        const others = articles.filter(a => a.slug !== article.slug);
        const pick = [...others.filter(a => a.category === article.category), ...others.filter(a => a.category !== article.category)].slice(0, 3);
        if (!pick.length) return;
        document.getElementById('related').innerHTML = pick.map((a, i) => buildCardHTML(a, i * 70, true)).join('');
        document.getElementById('related-section').classList.remove('hidden');
    } catch (e) { console.error('Error cargando relacionados:', e); }
}

// Barra de progreso de lectura
function initReadProgress() {
    const bar = document.getElementById('read-progress'), art = document.querySelector('article');
    if (!bar || !art) return;
    window.addEventListener('scroll', () => {
        const r = art.getBoundingClientRect(), total = r.height - window.innerHeight;
        bar.style.width = total > 0 ? Math.min(100, Math.max(0, -r.top / total * 100)) + '%' : '0';
    }, { passive: true });
}

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams       = new URLSearchParams(window.location.search);
    const slugParam       = urlParams.get('slug');
    const loaderContainer = document.getElementById('loader-container');
    const articleWrapper  = document.getElementById('article-wrapper');

    initLightbox();

    const showContent = () => {
        loaderContainer.classList.add('hidden');
        articleWrapper.classList.remove('hidden');
        setTimeout(() => { articleWrapper.classList.remove('opacity-0'); }, 50);
    };

    if (!slugParam) {
        document.getElementById('article-title').textContent = 'Artículo no encontrado';
        document.getElementById('article-content').innerHTML = '<p>No se especificó ningún artículo en la URL.</p><p class="mt-4"><a href="blog.html" class="font-bold">← Volver al blog</a></p>';
        document.getElementById('article-image').parentElement.classList.add('hidden');
        showContent(); return;
    }

    try {
        const [artRes, catRes] = await Promise.all([
            supabaseClient.from('articles').select('*').eq('slug', slugParam).single(),
            supabaseClient.from('categories').select('*')
        ]);
        if (artRes.error) throw artRes.error;

        const article    = artRes.data;
        const articleId  = article.id;
        const categories = catRes.data || [];
        const catData    = categories.find(c => c.name === article.category);
        const style      = getCategoryStyle(catData?.color_id);

        // ── Tiempo real (WebSockets) ──────────────────────
        supabaseClient.channel('comments-' + articleId)
            .on('postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'comments', filter: `article_id=eq.${articleId}` },
                () => { loadComments(articleId); }
            )
            .subscribe();

        // ── Título de pestaña ─────────────────────────────
        document.title = `${article.title} | polifonia`;
        const plain = (article.excerpt || '').trim();
        const setMeta = (sel, val) => { const m = document.querySelector(sel); if (m && val) m.setAttribute('content', val); };
        setMeta('meta[name="description"]', plain);
        setMeta('meta[property="og:title"]', article.title);
        setMeta('meta[property="og:description"]', plain);
        if (article.cover_image_url && article.cover_image_url !== 'null') {
            const og = document.createElement('meta'); og.setAttribute('property', 'og:image'); og.content = article.cover_image_url; document.head.appendChild(og);
        }

        document.getElementById('article-title').textContent = article.title;

        const contentContainer = document.getElementById('article-content');
        contentContainer.innerHTML = sanitizeArticleHTML(article.content);

        // Convertir enlaces de YouTube/Vimeo en iframes
        contentContainer.querySelectorAll('a').forEach(link => {
            const url = link.href;
            let embedUrl = '';
            if (url.includes('vimeo.com')) {
                const m = url.match(/vimeo\.com\/(\d+)/);
                if (m) embedUrl = `https://player.vimeo.com/video/${m[1]}`;
            } else if (url.includes('youtube.com/watch')) {
                const v = new URL(url).searchParams.get('v');
                if (v) embedUrl = `https://www.youtube.com/embed/${v}`;
            } else if (url.includes('youtu.be/')) {
                const m = url.match(/youtu\.be\/([^?]+)/);
                if (m) embedUrl = `https://www.youtube.com/embed/${m[1]}`;
            }
            if (embedUrl) {
                const iframe = document.createElement('iframe');
                iframe.src = embedUrl;
                iframe.setAttribute('frameborder', '0');
                iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media');
                iframe.setAttribute('allowfullscreen', 'true');
                link.parentNode.replaceChild(iframe, link);
            }
        });

        const catEl = document.getElementById('article-category');
        catEl.textContent = article.category;
        catEl.href = 'blog.html?cat=' + encodeURIComponent(article.category);
        const crumb = document.getElementById('crumb-cat');
        crumb.textContent = article.category; crumb.href = catEl.href;
        crumb.classList.remove('hidden'); document.getElementById('crumb-sep').classList.remove('hidden');
        catEl.className = `inline-block text-[10px] font-bold ${style.text} uppercase tracking-widest bg-white/90 border border-plm-dark/10 rounded-full px-3 py-1 shadow-sm`;

        const authorEl     = document.getElementById('article-author');
        const authorNameEl = document.getElementById('article-author-name');
        if (article.author && article.author.trim() !== '') {
            authorNameEl.textContent = article.author;
            authorNameEl.href = 'blog.html?q=' + encodeURIComponent(article.author);
            authorEl.style.display   = 'inline-flex';
            authorEl.classList.remove('hidden');
        }

        const imgContainer = document.getElementById('article-image').parentElement;
        const hasImage = article.cover_image_url &&
                         typeof article.cover_image_url === 'string' &&
                         article.cover_image_url.trim() !== '' &&
                         article.cover_image_url !== 'null';
        if (hasImage) {
            document.getElementById('article-image').src = article.cover_image_url;
        } else {
            imgContainer.classList.add('hidden');
        }

        // Fecha y tiempo de lectura (antes de paginar, con el texto completo)
        const words = contentContainer.textContent.trim().split(/\s+/).filter(Boolean).length;
        const when = article.created_at ? new Date(article.created_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        document.getElementById('article-meta').textContent = [when, `${Math.max(1, Math.round(words / 200))} min de lectura`].filter(Boolean).join('  ·  ');

        showContent();
        initReadProgress();
        loadRelated(article);
        await waitForImages(contentContainer);
        paginateReader();
        await loadComments(articleId);
        setupCommentForm(articleId);
        setupShareButton();

    } catch (error) {
        console.error('Error cargando el artículo:', error);
        document.getElementById('article-title').textContent = 'Artículo no encontrado';
        document.getElementById('article-content').innerHTML = '<p>Lo sentimos, no pudimos encontrar esta publicación o fue eliminada.</p><p class="mt-4"><a href="blog.html" class="font-bold">← Volver al blog</a></p>';
        document.getElementById('article-image').parentElement.classList.add('hidden');
        showContent();
    }
});
