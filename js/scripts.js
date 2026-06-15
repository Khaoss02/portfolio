document.addEventListener('DOMContentLoaded', () => {

    // Función para igualar la altura de todas las tarjetas visibles
    function setEqualHeight(selector) {
        const projects = document.querySelectorAll(selector);

        if (projects.length === 0) return;
        
        // 1. Resetear la altura para calcular la altura real más grande
        projects.forEach(project => {
            project.style.height = 'auto';
        });

        // 2. Encontrar la altura máxima entre proyectos visibles
        let maxHeight = 0;
        projects.forEach(project => {
            if (!project.classList.contains('hidden-project') && project.offsetHeight > maxHeight) {
                maxHeight = project.offsetHeight;
            }
        });

        // 3. Aplicar la altura máxima a todas las tarjetas visibles
        projects.forEach(project => {
            if (!project.classList.contains('hidden-project')) {
                // Margen de seguridad para evitar desbordamiento
                project.style.height = `${maxHeight + 10}px`; 
            }
        });
    }

    const track = document.querySelector('.projects-track');
    const allProjects = Array.from(document.querySelectorAll('.project'));
    const prevBtn = document.querySelector('.carousel-btn.left');
    const nextBtn = document.querySelector('.carousel-btn.right');
    let currentIndex = 0;
    
    // Salir si faltan elementos clave del carrusel
    if (!track || allProjects.length === 0 || !prevBtn || !nextBtn) return;

    // OBTENER SOLO LOS PROYECTOS VISIBLES ACTUALMENTE
    function getVisibleProjects() {
        return allProjects.filter(p => !p.classList.contains('hidden-project'));
    }

    function getProjectsPerView() {
        const viewportWidth = document.querySelector('.projects-viewport').getBoundingClientRect().width;
        const visibleProjects = getVisibleProjects();
        if (visibleProjects.length === 0) return 1;
        
        // Ancho del proyecto + gap (32px = 2rem)
        const projectWidth = visibleProjects[0].getBoundingClientRect().width + 32;
        return Math.floor(viewportWidth / projectWidth) || 1;
    }

    function updateCarousel() {
        const visibleProjects = getVisibleProjects();
        
        if (visibleProjects.length === 0) {
            track.style.transform = 'translateX(0)';
            prevBtn.disabled = true;
            nextBtn.disabled = true;
            return;
        }

        // Ajustar el currentIndex por si el filtro actual tiene menos elementos de los que requería el índice anterior
        const projectsPerView = getProjectsPerView();
        const maxIndex = Math.max(0, visibleProjects.length - projectsPerView);
        if (currentIndex > maxIndex) {
            currentIndex = maxIndex;
        }

        // CÁLCULO CLAVE: Multiplicamos el ancho solo sobre el avance real de tarjetas visibles
        const projectWidth = visibleProjects[0].getBoundingClientRect().width + 32; 
        track.style.transform = `translateX(-${currentIndex * projectWidth}px)`;
        
        // Control de estado de los botones
        prevBtn.disabled = currentIndex <= 0;
        nextBtn.disabled = currentIndex >= maxIndex; 
    }

    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });

    nextBtn.addEventListener('click', () => {
        const maxIndex = Math.max(0, getVisibleProjects().length - getProjectsPerView());
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });

    // Filtra proyectos por categoría (web, mobile, all) y es compatible con el carrusel.
    window.filterProjects = function(category) {
        
        allProjects.forEach(project => {
            const shouldShow = category === 'all' || project.getAttribute('data-category') === category;
            
            // Oculta/muestra usando la clase CSS para el carrusel
            project.classList.toggle('hidden-project', !shouldShow);
        });

        // Al cambiar de categoría volvemos obligatoriamente al primer elemento visible
        currentIndex = 0;
        
        // Retraso para que el CSS aplique los cambios antes de medir las alturas y posiciones
        setTimeout(() => {
            setEqualHeight('.projects-track .project');
            updateCarousel();
        }, 50);

        // Actualizar botones de filtro
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });
        
        const activeBtn = document.querySelector(`.filter-btn[onclick="filterProjects('${category}')"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            activeBtn.setAttribute('aria-pressed', 'true');
        }
    }

    // Lógica para abrir/cerrar el menú de navegación
    document.querySelector('.menu-toggle').addEventListener('click', function(event) {
        document.querySelector('.menu').classList.add('active');
        event.target.setAttribute('aria-expanded', 'true');
    });

    document.querySelector('.menu-close').addEventListener('click', function(event) {
        document.querySelector('.menu').classList.remove('active');
        document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
    });

    // Cambia el idioma de los textos visibles en el HTML
    window.changeLanguage = function(lang) {
        document.documentElement.lang = lang;
        const glitch = document.querySelector('.glitch');
        const allEnglish = document.querySelectorAll('.en');
        const allSpanish = document.querySelectorAll('.es');
        
        const isSpanish = lang === 'es';
        
        // 1. Ocultar/Mostrar elementos en todo el documento
        allEnglish.forEach(el => {
            el.classList.toggle('hidden', isSpanish); 
        });
        
        allSpanish.forEach(el => {
            el.classList.toggle('hidden', !isSpanish);
        });

        // 2. Actualizar el título principal (Glitch)
        if (glitch) {
            if (isSpanish) {
                glitch.setAttribute('data-text', "¡Hola! Soy Andrei.");
                glitch.textContent = "¡Hola! Soy Andrei.";
            } else {
                glitch.setAttribute('data-text', "Hello there! I'm Andrei.");
                glitch.textContent = "Hello there! I'm Andrei.";
            }
        }
        
        // 3. Ajustar la altura de las tarjetas tras cambiar el idioma
        setTimeout(() => {
            setEqualHeight('.projects-track .project');
            updateCarousel(); 
        }, 50);
    }

    // Inicialización al cargar la página
    window.onload = function() {
        window.changeLanguage(document.documentElement.lang || 'en');
        setEqualHeight('.projects-track .project');
        updateCarousel();
    };

    // Ajustar todo al cambiar el tamaño de la ventana
    window.addEventListener('resize', () => {
        setEqualHeight('.projects-track .project');
        updateCarousel();
    });
});