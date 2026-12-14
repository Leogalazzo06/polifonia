// polifonia · página Nosotros
document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    document.getElementById('people').innerHTML = PEOPLE.map(p => `
        <a href="blog.html?q=${encodeURIComponent(p.name)}" class="flex flex-col items-center text-center gap-3 bg-white/80 backdrop-blur-md border border-plm-dark/10 rounded-3xl p-5 shadow-[0_10px_30px_-10px_rgba(34,34,34,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] hover:-translate-y-1 hover:border-plm-dark/20 hover:shadow-[0_20px_40px_-12px_rgba(34,34,34,0.12)] transition duration-200 w-[calc(50%_-_0.5rem)] sm:w-[calc(33.333%_-_1rem)] md:w-[calc(25%_-_1.125rem)] lg:w-[calc(20%_-_1.2rem)]">
            <img src="${esc(p.img)}" alt="${esc(p.name)}" width="80" height="80" loading="lazy" class="w-20 h-20 rounded-full object-cover border border-plm-dark/15 shadow-sm">
            <div class="flex flex-col items-center flex-1">
                <p class="text-sm font-bold leading-tight">${esc(p.name)}</p>
                <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-2">Aporta en</p>
                <span class="mt-1.5 inline-block text-[11px] font-bold leading-tight px-3 py-1 rounded-full border border-plm-dark/10 bg-${p.color}/75">${esc(p.topic)}</span>
            </div>
            <span class="text-[11px] font-bold text-gray-500 border-b border-plm-dark/30">Ver artículos</span>
        </a>`).join('');
});
