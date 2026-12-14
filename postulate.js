// polifonia · formulario de postulación (Supabase y utilidades vienen de common.js)
document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const form = $('postulation-form'), btn = $('btn-submit');
    const box = $('feedback-wrapper'), boxText = $('feedback-text');

    // Título académico: muestra el campo extra solo si responde "Sí"
    document.querySelectorAll('input[name="tiene_titulo"]').forEach(r => r.addEventListener('change', e => {
        const si = e.target.value === 'si';
        $('campo-titulo').classList.toggle('hidden', !si);
        $('p-titulo-detalle').required = si;
        if (!si) $('p-titulo-detalle').value = '';
    }));

    $('p-comentario').addEventListener('input', e => { $('comentario-count').textContent = e.target.value.length; });
    $('btn-close-feedback').addEventListener('click', () => box.classList.add('hidden'));

    function feedback(msg, ok) {
        boxText.textContent = msg;
        box.className = `relative rounded-2xl px-4 py-3 slide-up ${ok ? 'bg-plm-green/30 text-green-800' : 'bg-red-50 text-red-700'}`;
    }

    form.addEventListener('submit', async e => {
        e.preventDefault();
        box.classList.add('hidden');

        // Validación con mensaje claro (en vez del globo del navegador)
        const firstInvalid = [...form.querySelectorAll('input,select,textarea')].find(el => !el.checkValidity() && el.id !== 'p-website');
        if (firstInvalid) {
            firstInvalid.focus();
            feedback(firstInvalid.type === 'checkbox' ? 'Aceptá la autorización para poder enviar.' : 'Completá los campos obligatorios para continuar.', false);
            return;
        }
        if ($('p-website').value) return; // campo trampa: los bots lo completan

        try {
            if (Date.now() - (+localStorage.getItem('plm_last_postulacion') || 0) < 60000) {
                feedback('Ya enviaste una postulación hace un momento. Esperá un minuto para enviar otra.', false); return;
            }
        } catch (_) {}

        btn.disabled = true; btn.textContent = 'Enviando…';
        const v = id => $(id).value.trim();
        const user = v('p-instagram').replace(/^@+/, '');
        const tieneTitulo = form.querySelector('input[name="tiene_titulo"]:checked').value === 'si';

        const payload = {
            nombre: v('p-nombre'), apellido: v('p-apellido'),
            instagram: user ? '@' + user : '', whatsapp: v('p-whatsapp'),
            tipo_participacion: $('p-participacion').value, categoria: v('p-categoria'),
            comentario: v('p-comentario'),
            tiene_titulo: tieneTitulo, titulo_detalle: tieneTitulo ? (v('p-titulo-detalle') || null) : null
        };

        try {
            const { error } = await supabaseClient.from('postulaciones').insert([payload]);
            if (error) throw error;
            try { localStorage.setItem('plm_last_postulacion', Date.now()); } catch (_) {}
            form.reset();
            $('campo-titulo').classList.add('hidden');
            $('form-card').classList.add('hidden');
            const done = $('done-card');
            done.classList.remove('hidden');
            done.focus();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            console.error(err);
            feedback('Hubo un error al enviar tu postulación. Intentá de nuevo en unos minutos.', false);
        } finally {
            btn.disabled = false; btn.textContent = 'Enviar postulación';
        }
    });
});
