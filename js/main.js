// ===== PORTFOLIO UI =====

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, video[controls], [tabindex]:not([tabindex="-1"])';

// ----- Theme -----
function applyTheme(theme) {
    const sunIcon = document.getElementById('sunIcon');
    const moonIcon = document.getElementById('moonIcon');

    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    if (sunIcon) sunIcon.style.display = theme === 'dark' ? 'none' : 'block';
    if (moonIcon) moonIcon.style.display = theme === 'dark' ? 'block' : 'none';
}

function initTheme() {
    applyTheme(localStorage.getItem('theme') || 'light');
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    });
}

// ----- Dialogs: focus moves in, Tab stays inside, Escape closes, focus returns -----
let openDialogEl = null;
let lastFocused = null;

function openDialog(overlay) {
    if (!overlay) return;
    if (openDialogEl) closeDialog();
    lastFocused = document.activeElement;
    openDialogEl = overlay;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    const first = overlay.querySelector(FOCUSABLE);
    if (first) first.focus();
}

function closeDialog() {
    const overlay = openDialogEl;
    if (!overlay) return;
    overlay.classList.remove('active');
    overlay.querySelectorAll('video').forEach(video => video.pause());
    document.body.style.overflow = '';
    openDialogEl = null;
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
}

function initDialogs() {
    document.addEventListener('keydown', (event) => {
        if (!openDialogEl) return;
        if (event.key === 'Escape') {
            closeDialog();
            return;
        }
        if (event.key !== 'Tab') return;
        const items = [...openDialogEl.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    document.querySelectorAll('.tm-overlay, .bs-modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) closeDialog();
        });
    });

    document.querySelectorAll('[data-close-dialog]').forEach(btn => btn.addEventListener('click', closeDialog));
}

// ----- References (data/references.json) -----
function el(tag, attrs = {}, text) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    return node;
}

function openReference(ref, langKey) {
    const version = ref.versions[langKey];
    const body = document.getElementById('tmBody');
    document.getElementById('tmAuthor').textContent = `${ref.author}, ${ref.role}`;
    document.getElementById('tmCompany').textContent = `${ref.company} (${ref.country}) · ${ref.date}`;

    body.replaceChildren();
    body.setAttribute('lang', version.lang);
    if (Object.keys(ref.versions).length > 1) {
        body.appendChild(el('p', { class: 'tm-lang-label' }, version.label));
    }
    version.fullText.forEach(paragraph => body.appendChild(el('p', {}, paragraph)));

    openDialog(document.getElementById('tmOverlay'));
}

function renderReferenceCard(ref) {
    const langs = Object.keys(ref.versions);
    let current = ref.defaultLang || langs[0];

    const card = el('article', { class: 'testimonial-card' });

    const logoRow = el('div', { class: 'testimonial-company-logo' });
    logoRow.appendChild(el('img', {
        src: ref.logo.src,
        alt: ref.logo.alt,
        width: ref.logo.width,
        height: ref.logo.height,
        loading: 'lazy',
        decoding: 'async',
        class: 'testimonial-logo-img'
    }));
    logoRow.appendChild(el('span', { class: 'testimonial-logo-name' }, ref.company));
    card.appendChild(logoRow);

    const quote = el('blockquote', { class: 'testimonial-excerpt' });
    card.appendChild(quote);

    const footer = el('div', { class: 'testimonial-footer' });
    const author = el('div', { class: 'testimonial-author' });
    author.appendChild(el('strong', {}, `${ref.author}, ${ref.role}`));
    author.appendChild(el('span', {}, `${ref.company} (${ref.country}) · ${ref.date}`));
    footer.appendChild(author);
    card.appendChild(footer);

    const actions = el('div', { class: 'testimonial-actions' });
    const readMore = el('button', { type: 'button', class: 'testimonial-read-more' }, 'Read full reference');
    readMore.addEventListener('click', () => openReference(ref, current));
    actions.appendChild(readMore);

    let toggle = null;
    if (langs.length > 1) {
        toggle = el('button', { type: 'button', class: 'testimonial-lang-toggle' });
        toggle.addEventListener('click', () => {
            current = langs[(langs.indexOf(current) + 1) % langs.length];
            update();
        });
        actions.appendChild(toggle);
    }
    card.appendChild(actions);

    function update() {
        const version = ref.versions[current];
        quote.textContent = version.excerpt;
        quote.setAttribute('lang', version.lang);
        if (toggle) {
            const next = ref.versions[langs[(langs.indexOf(current) + 1) % langs.length]];
            toggle.textContent = next.toggleLabel || `Read the ${next.label}`;
        }
    }
    update();

    // Quotes must match the letters word for word.
    langs.forEach(key => {
        const version = ref.versions[key];
        if (!version.fullText.join(' ').includes(version.excerpt)) {
            console.warn(`references.json: excerpt for "${ref.id}" (${key}) is not word for word in fullText`);
        }
    });

    return card;
}

async function initReferences() {
    const grid = document.getElementById('referencesGrid');
    if (!grid) return;
    try {
        const response = await fetch('data/references.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        data.references.forEach(ref => grid.appendChild(renderReferenceCard(ref)));
    } catch (error) {
        grid.appendChild(el('p', {}, 'References could not be loaded. Full letters are available on request.'));
    }
}

// ----- Project modals (called from inline handlers in index.html) -----
function openBridgSignModal() { openDialog(document.getElementById('bridgSignModal')); }
function closeBridgSignModal() { closeDialog(); }
function openAtelierModal() { openDialog(document.getElementById('atelierModal')); }
function closeAtelierModal() { closeDialog(); }
function closeTMModal() { closeDialog(); }

function switchTab(modalId, panelPrefix, tab, btn) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.querySelectorAll('video').forEach(video => video.pause());
    modal.querySelectorAll('.bs-tab').forEach(item => item.classList.remove('active'));
    modal.querySelectorAll('.bs-panel').forEach(panel => panel.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const target = document.getElementById(`${panelPrefix}${tab}`);
    if (target) target.classList.add('active');
}

function switchBSTab(tab, btn) { switchTab('bridgSignModal', 'bs-panel-', tab, btn); }
function switchAtelierTab(tab, btn) { switchTab('atelierModal', 'at-panel-', tab, btn); }

// ----- Page behaviour -----
function initSmoothScrolling() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (event) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        });
    });
}

function initAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });

    document.querySelectorAll('.experience-card, .education-card, .project-card, .skill-category, .contact-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

function initFooterYear() {
    const year = document.getElementById('footerYear');
    if (year) year.textContent = String(new Date().getFullYear());
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initDialogs();
    initSmoothScrolling();
    initAnimations();
    initFooterYear();
    initReferences();
});

window.openBridgSignModal = openBridgSignModal;
window.closeBridgSignModal = closeBridgSignModal;
window.openAtelierModal = openAtelierModal;
window.closeAtelierModal = closeAtelierModal;
window.closeTMModal = closeTMModal;
window.switchBSTab = switchBSTab;
window.switchAtelierTab = switchAtelierTab;
