/**
 * Lógica principal de la Colección de Relojes (sin Bootstrap).
 * Controla el carrusel, miniaturas, ficha técnica, modal, temas y compartir.
 */
document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_THEME_KEY = 'watch_theme_preference';
    const STORAGE_SELECTED_KEY = 'watch_selected_index';
    let currentIndex = 0;

    // Referencias del DOM
    const htmlEl = document.documentElement;
    const siteLogo = document.getElementById('siteLogo');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');
    const shareBtn = document.getElementById('shareBtn');
    const detailShareBtn = document.getElementById('detailShareBtn');
    const randomWatchBtn = document.getElementById('randomWatchBtn');

    const carouselTrack = document.getElementById('carouselTrack');
    const carouselIndicators = document.getElementById('carouselIndicators');
    const prevSlideBtn = document.getElementById('prevSlideBtn');
    const nextSlideBtn = document.getElementById('nextSlideBtn');
    const thumbnailsTrack = document.getElementById('thumbnailsTrack');
    const watchesCountBadge = document.getElementById('watchesCountBadge');

    const detailFullImage = document.getElementById('detailFullImage');
    const detailBadgeModelo = document.getElementById('detailBadgeModelo');
    const detailTitleModelo = document.getElementById('detailTitleModelo');
    const detailMarcaBadge = document.getElementById('detailMarcaBadge');
    const detailTipoBadge = document.getElementById('detailTipoBadge');
    const detailMovimientoBadge = document.getElementById('detailMovimientoBadge');
    const detailObservacionesContainer = document.getElementById('detailObservacionesContainer');
    const detailObservaciones = document.getElementById('detailObservaciones');
    const detailPros = document.getElementById('detailPros');
    const detailContras = document.getElementById('detailContras');
    const detailFuncionesGrid = document.getElementById('detailFuncionesGrid');

    const imageModal = document.getElementById('imageModal');
    const modalFullImage = document.getElementById('modalFullImage');
    const imageModalLabel = document.getElementById('imageModalLabel');
    const modalZoomBtn = document.getElementById('modalZoomBtn');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const notificationToast = document.getElementById('notificationToast');

    // Muestra una notificación temporal (toast)
    function mostrarToast(mensaje) {
        notificationToast.textContent = mensaje;
        notificationToast.classList.add('show');
        clearTimeout(mostrarToast._timer);
        mostrarToast._timer = setTimeout(() => {
            notificationToast.classList.remove('show');
        }, 2800);
    }

    // Aplica el tema claro u oscuro y actualiza el botón
    function aplicarTema(tema) {
        htmlEl.setAttribute('data-theme', tema);
        if (tema === 'dark') {
            themeIcon.textContent = '☀️';
            themeText.textContent = 'Modo Claro';
        } else {
            themeIcon.textContent = '🌙';
            themeText.textContent = 'Modo Oscuro';
        }
    }

    // Alterna el tema y guarda la preferencia
    themeToggleBtn.addEventListener('click', () => {
        const nuevoTema = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        aplicarTema(nuevoTema);
        StorageManager.guardar(STORAGE_THEME_KEY, nuevoTema);
    });

    // Animación simple al hacer clic en el logo
    siteLogo.addEventListener('click', () => {
        siteLogo.classList.remove('logo-animate');
        void siteLogo.offsetWidth;
        siteLogo.classList.add('logo-animate');
    });

    // Función para compartir en celulares (Web Share API) o computador (portapapeles)
    async function compartir(titulo, texto) {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({ title: titulo, text: texto, url });
                return;
            } catch (err) {
                if (err.name === 'AbortError') return;
            }
        }
        try {
            await navigator.clipboard.writeText(`${texto} — ${url}`);
            mostrarToast('Enlace copiado al portapapeles');
        } catch {
            mostrarToast('No se pudo copiar el enlace');
        }
    }

    shareBtn.addEventListener('click', () => {
        compartir('Mi Colección de Relojes', 'Mira mi colección personal de relojes');
    });

    detailShareBtn.addEventListener('click', () => {
        const w = watchCollection[currentIndex];
        compartir(`${w.Marca} ${w.Modelo}`, `Mira este reloj de mi colección: ${w.Marca} ${w.Modelo}`);
    });

    // Renderiza diapositivas, indicadores y miniaturas
    function renderizarColeccion() {
        watchesCountBadge.textContent = watchCollection.length;

        watchCollection.forEach((watch, index) => {
            const nombre = `${watch.Marca} ${watch.Modelo}`;

            // Diapositiva del carrusel
            const slide = document.createElement('div');
            slide.className = 'carousel-slide';
            slide.innerHTML = `
                <div class="carousel-caption">
                    <div class="carousel-caption-info">
                        <div class="carousel-caption-brand">${watch.Marca}</div>
                        <div class="carousel-caption-model">${watch.Modelo}</div>
                    </div>
                </div>
                <img class="carousel-watch-img" src="${watch.Foto}" alt="${nombre}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">
            `;
            slide.addEventListener('click', () => abrirModal(watch));
            carouselTrack.appendChild(slide);

            // Indicador
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'indicator-dot';
            dot.setAttribute('aria-label', `Ver ${nombre}`);
            dot.addEventListener('click', () => seleccionarReloj(index));
            carouselIndicators.appendChild(dot);

            // Miniatura
            const thumb = document.createElement('button');
            thumb.type = 'button';
            thumb.className = 'thumb-btn';
            thumb.innerHTML = `
                <img class="thumb-img" src="${watch.Foto}" alt="${nombre}" loading="lazy" decoding="async">
                <span class="thumb-label">${watch.Modelo}</span>
            `;
            thumb.addEventListener('click', () => seleccionarReloj(index));
            thumbnailsTrack.appendChild(thumb);
        });
    }

    // Actualiza la vista principal y la ficha técnica para el índice indicado
    function seleccionarReloj(index) {
        currentIndex = (index + watchCollection.length) % watchCollection.length;
        const watch = watchCollection[currentIndex];
        const nombre = `${watch.Marca} ${watch.Modelo}`;

        carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

        // Actualiza estado activo en indicadores y miniaturas
        Array.from(carouselIndicators.children).forEach((el, i) => {
            el.classList.toggle('active', i === currentIndex);
        });
        Array.from(thumbnailsTrack.children).forEach((el, i) => {
            el.classList.toggle('active', i === currentIndex);
        });

        // Ficha técnica
        detailFullImage.src = watch.Foto;
        detailFullImage.alt = nombre;
        detailBadgeModelo.textContent = `#${currentIndex + 1} de ${watchCollection.length}`;
        detailTitleModelo.textContent = watch.Modelo;
        detailMarcaBadge.textContent = `Marca: ${watch.Marca}`;
        detailTipoBadge.textContent = `Tipo: ${watch.Tipo}`;
        detailMovimientoBadge.textContent = `Movimiento: ${watch.Movimiento}`;

        if (watch.Observaciones && watch.Observaciones.trim()) {
            detailObservaciones.textContent = watch.Observaciones;
            detailObservacionesContainer.classList.remove('hidden');
        } else {
            detailObservacionesContainer.classList.add('hidden');
        }

        detailPros.textContent = watch.Pros || 'Sin observaciones registradas.';
        detailContras.textContent = watch.Contras || 'Ninguna contra registrada.';

        detailFuncionesGrid.innerHTML = '';
        Object.entries(watch.Funciones).forEach(([clave, valor]) => {
            const card = document.createElement('div');
            card.className = 'function-card';
            card.innerHTML = `
                <span class="function-label">${clave}</span>
                <span class="function-value">${valor}</span>
            `;
            detailFuncionesGrid.appendChild(card);
        });

        StorageManager.guardar(STORAGE_SELECTED_KEY, String(currentIndex));
    }

    // Control del modal de vista ampliada
    function abrirModal(watch) {
        modalFullImage.src = watch.Foto;
        modalFullImage.alt = `${watch.Marca} ${watch.Modelo}`;
        imageModalLabel.textContent = `${watch.Marca} — ${watch.Modelo}`;
        imageModal.classList.add('open');
    }

    function cerrarModal() {
        imageModal.classList.remove('open');
    }

    prevSlideBtn.addEventListener('click', () => seleccionarReloj(currentIndex - 1));
    nextSlideBtn.addEventListener('click', () => seleccionarReloj(currentIndex + 1));
    randomWatchBtn.addEventListener('click', () => {
        const aleatorio = Math.floor(Math.random() * watchCollection.length);
        seleccionarReloj(aleatorio);
    });
    detailFullImage.addEventListener('click', () => abrirModal(watchCollection[currentIndex]));
    modalZoomBtn.addEventListener('click', () => abrirModal(watchCollection[currentIndex]));
    modalCloseBtn.addEventListener('click', cerrarModal);
    imageModal.addEventListener('click', (e) => {
        if (e.target === imageModal) cerrarModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarModal();
        if (e.key === 'ArrowLeft') seleccionarReloj(currentIndex - 1);
        if (e.key === 'ArrowRight') seleccionarReloj(currentIndex + 1);
    });

    // Inicialización
    const temaGuardado = StorageManager.obtener(STORAGE_THEME_KEY) || 'dark';
    aplicarTema(temaGuardado);
    renderizarColeccion();

    const indiceGuardado = parseInt(StorageManager.obtener(STORAGE_SELECTED_KEY), 10);
    seleccionarReloj(Number.isNaN(indiceGuardado) ? 0 : indiceGuardado);
});
