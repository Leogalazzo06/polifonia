// polifonia · encabezado y pie compartidos. Se editan UNA sola vez y se ven en todas las páginas.
// Uso: <site-header active="blog"></site-header> ... <site-footer></site-footer>
(function () {
    const NAV = [
        { id: 'inicio',   label: 'Inicio',   href: 'index.html' },
        { id: 'blog',     label: 'Blog',     href: 'blog.html' },
        { id: 'nosotros', label: 'Nosotros', href: 'nosotros.html' },
        { id: 'contacto', label: 'Contacto', href: 'nosotros.html#contacto' },
    ];

    class SiteHeader extends HTMLElement {
        connectedCallback() {
            const active = this.getAttribute('active');
            const link = (n, cls) => `<a href="${n.href}" data-id="${n.id}" ${n.id === active ? 'aria-current="page"' : ''} class="${cls} ${n.id === active ? 'text-plm-dark' : ''}">${n.label}</a>`;
            this.innerHTML = `
            <a href="https://www.instagram.com/polifonia.ok/" target="_blank" rel="noopener" class="block bg-plm-blue/80 backdrop-blur-sm border-b border-plm-dark/10 py-2 text-center text-[11px] font-bold tracking-[0.2em] uppercase hover:bg-plm-pink/80 transition duration-300">@polifonia.ok en Instagram</a>
            <div class="sticky top-0 z-50">
              <header class="border-b border-plm-dark/10 bg-white/80 backdrop-blur-xl">
                <div class="max-w-[1200px] mx-auto flex items-center justify-between px-4 md:px-8 py-3 md:py-4">
                    <a href="index.html" class="text-3xl md:text-4xl font-serif font-bold tracking-tighter">polifonia.</a>
                    <nav class="hidden lg:flex gap-8 text-[11px] font-bold tracking-widest uppercase text-gray-500" aria-label="Principal">
                        ${NAV.map(n => link(n, 'nav-link hover:text-plm-dark transition')).join('')}
                    </nav>
                    <div class="flex items-center gap-3">
                        <a href="postulate.html" class="hidden sm:inline-flex items-center gap-2 bg-plm-pink/80 backdrop-blur-md border border-plm-dark/15 rounded-full px-5 py-2 text-[11px] font-bold uppercase tracking-widest shadow-[0_6px_18px_-4px_rgba(244,114,182,0.28)] hover:-translate-y-0.5 hover:bg-plm-pink transition duration-200">Quiero publicar</a>
                        <button id="mobile-menu-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobile-menu" class="lg:hidden p-2 text-plm-dark">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
                        </button>
                    </div>
                </div>
              </header>
              <div id="mobile-menu" class="hidden flex-col items-center gap-6 py-6 bg-white/95 backdrop-blur-xl border-b border-plm-dark/10 shadow-[0_20px_40px_-15px_rgba(34,34,34,0.1)] lg:hidden">
                ${NAV.map(n => link(n, 'mobile-link text-xs font-bold tracking-widest uppercase text-gray-500 hover:text-plm-dark transition')).join('')}
                <a href="postulate.html" class="mobile-link bg-plm-pink/85 border border-plm-dark/15 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-widest">Quiero publicar</a>
              </div>
            </div>`;
            const btn = this.querySelector('#mobile-menu-btn'), menu = this.querySelector('#mobile-menu');
            const setOpen = open => {
                menu.classList.toggle('hidden', !open); menu.classList.toggle('flex', open);
                btn.setAttribute('aria-expanded', open);
            };
            btn.addEventListener('click', () => setOpen(menu.classList.contains('hidden')));
            menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
            document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

            // Marca el enlace correcto. En Nosotros, "Contacto" es una sección de esa misma página:
            // se activa al abrir #contacto o al llegar a esa sección con el scroll.
            const setActive = id => this.querySelectorAll('[data-id]').forEach(a => {
                const on = a.dataset.id === id;
                on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
                a.classList.toggle('text-plm-dark', on);
            });
            if (active === 'nosotros') {
                const update = () => {
                    const sec = document.getElementById('contacto');
                    const atContact = sec && sec.getBoundingClientRect().top < window.innerHeight * 0.6;
                    setActive(atContact || location.hash === '#contacto' && !sec ? 'contacto' : 'nosotros');
                };
                window.addEventListener('scroll', update, { passive: true });
                window.addEventListener('hashchange', update);
                window.addEventListener('load', update);
            }
        }
    }

    class SiteFooter extends HTMLElement {
        connectedCallback() {
            this.innerHTML = `
            <footer class="footer-glow border-t border-plm-dark/10">
              <div class="max-w-[1200px] mx-auto px-6 md:px-12 py-12 md:py-16 grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
                <div>
                    <a href="index.html" class="font-serif text-4xl md:text-5xl font-bold tracking-tighter">polifonia.</a>
                    <p class="text-sm text-gray-600 leading-relaxed mt-4 mb-6 max-w-xs">Un espacio para compartir ideas, reflexiones y creatividad. Muchas voces, un solo lugar.</p>
                    <div class="flex flex-wrap gap-2.5">
                        <a href="https://www.instagram.com/polifonia.ok/" target="_blank" rel="noopener" class="bg-plm-pink/80 border border-plm-dark/15 rounded-full px-5 py-2 text-sm font-bold hover:-translate-y-0.5 transition duration-200">Instagram</a>
                        <a href="https://wa.me/3735530399" target="_blank" rel="noopener" class="bg-plm-green/60 border border-plm-dark/15 rounded-full px-5 py-2 text-sm font-bold hover:-translate-y-0.5 transition duration-200">WhatsApp</a>
                    </div>
                </div>
                <nav aria-label="Explorar">
                    <h2 class="font-serif text-lg mb-4">Explorar</h2>
                    <ul class="space-y-2.5 text-sm text-gray-600">
                        ${NAV.slice(0, 3).map(n => `<li><a href="${n.href}" class="footer-link">${n.label}</a></li>`).join('')}
                    </ul>
                </nav>
                <nav aria-label="Sumate">
                    <h2 class="font-serif text-lg mb-4">Sumate</h2>
                    <ul class="space-y-2.5 text-sm text-gray-600">
                        <li><a href="postulate.html" class="footer-link">Quiero publicar</a></li>
                        <li><a href="nosotros.html#contacto" class="footer-link">Contacto</a></li>
                    </ul>
                </nav>
              </div>
              <div class="border-t border-plm-dark/10">
                <div class="max-w-[1200px] mx-auto px-6 md:px-12 py-5 flex flex-col sm:flex-row sm:justify-between gap-1 text-xs text-gray-500">
                    <span>© ${new Date().getFullYear()} polifonia. Todos los derechos reservados.</span>
                    <span>Escribiendo desde el corazón ✦</span>
                </div>
              </div>
            </footer>`;
        }
    }

    customElements.define('site-header', SiteHeader);
    customElements.define('site-footer', SiteFooter);
})();