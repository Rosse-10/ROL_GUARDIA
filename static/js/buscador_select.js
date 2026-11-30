/*
 * Buscador para desplegables de cadetes.
 * Todo <select data-buscador> recibe una casilla encima: al escribir, el desplegable
 * solo deja las opciones que contienen el texto (sin importar tildes ni mayúsculas)
 * y se abre como lista para elegir con un clic.
 * Sin librerías externas: funciona aunque no haya internet.
 */
(function () {
    function normalizar(texto) {
        return (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();
    }

    function coincide(textoOpcion, palabras) {
        const t = normalizar(textoOpcion);
        return palabras.every(p => t.includes(p));
    }

    function instalarEstilos() {
        if (document.getElementById('estilos-buscador-select')) return;
        const css = document.createElement('style');
        css.id = 'estilos-buscador-select';
        css.textContent = `
            .buscador-select {
                width: 100%; box-sizing: border-box; margin-bottom: 6px; padding: 8px 10px;
                border-radius: 6px; border: 1px solid rgba(255,193,7,0.5);
                background: rgba(0,0,0,0.25); color: white; font-size: 0.95rem;
            }
            .buscador-select::placeholder { color: rgba(255,255,255,0.6); }
            .buscador-select-info { font-size: 0.8rem; opacity: 0.75; margin: -2px 0 6px 2px; }
        `;
        document.head.appendChild(css);
    }

    function activar(select) {
        if (select.dataset.buscadorActivo) return;
        select.dataset.buscadorActivo = '1';

        // Copia de todas las opciones originales (la primera vacía "Seleccione..." siempre queda)
        const opciones = Array.from(select.options);

        const input = document.createElement('input');
        input.type = 'search';
        input.className = 'buscador-select';
        input.placeholder = '🔍 Escriba apellido o nombre para buscar...';
        input.autocomplete = 'off';

        const info = document.createElement('div');
        info.className = 'buscador-select-info';
        info.style.display = 'none';

        select.parentNode.insertBefore(input, select);
        select.parentNode.insertBefore(info, select);

        function filtrar() {
            const palabras = normalizar(input.value).split(/\s+/).filter(Boolean);
            const seleccionada = select.value;
            select.innerHTML = '';
            let total = 0;
            opciones.forEach(op => {
                const esVacia = op.value === '';
                if (esVacia || op.value === seleccionada || palabras.length === 0 || coincide(op.text, palabras)) {
                    select.appendChild(op);
                    if (!esVacia) total++;
                }
            });
            select.value = seleccionada;

            if (palabras.length === 0) {
                select.size = 0;
                info.style.display = 'none';
            } else {
                // Se muestra como lista abierta para ver los resultados de un vistazo
                select.size = Math.min(Math.max(total + 1, 2), 8);
                info.style.display = 'block';
                info.textContent = total ? `${total} coincidencia(s). Haga clic en la que busca.` : 'Sin coincidencias.';
            }
        }

        input.addEventListener('input', filtrar);
        // Enter en la casilla no envía el formulario: elige la primera coincidencia
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const primera = Array.from(select.options).find(o => o.value !== '');
                if (primera) {
                    select.value = primera.value;
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        });
        // Al elegir, la lista vuelve a ser desplegable normal
        select.addEventListener('change', () => {
            if (select.value) {
                select.size = 0;
                info.style.display = 'none';
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const selects = document.querySelectorAll('select[data-buscador]');
        if (!selects.length) return;
        instalarEstilos();
        selects.forEach(activar);
    });
})();
