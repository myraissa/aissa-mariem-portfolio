// Shared behaviour for every page: theme, menu, reveal, contact details.

// ---- Contact settings: the only place to edit them ----
// Your public email, split in two parts.
// It is split in two so simple spam bots cannot read it from the HTML.
// While it is empty, every email link stays hidden.
const CONTACT_EMAIL = ['aissa.mariem', 'outlook.com'];

// Your CV. TODO(Mariem): add the PDF at this path, then set CV_READY to true.
// While it is false, every "Download CV" button stays hidden.
const CV_PATH = 'documents/Mariem-Aissa-CV.pdf';
const CV_READY = false;

(function () {
    const root = document.documentElement;
    root.classList.add('js');

    // ---- Theme (initial value is set by an inline script in <head>) ----
    function setTheme(theme) {
        root.setAttribute('data-theme', theme);
        try { localStorage.setItem('theme', theme); } catch (e) { /* private mode */ }
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        });
        document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
    }

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
        btn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
    });
    setTheme(root.getAttribute('data-theme') || 'light');

    // ---- Mobile menu ----
    const menuBtn = document.querySelector('[data-menu-toggle]');
    const links = document.getElementById('navLinks');
    if (menuBtn && links) {
        const close = () => {
            links.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
        };
        menuBtn.addEventListener('click', () => {
            const open = !links.classList.contains('open');
            links.classList.toggle('open', open);
            menuBtn.setAttribute('aria-expanded', String(open));
        });
        links.addEventListener('click', event => { if (event.target.closest('a')) close(); });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && links.classList.contains('open')) {
                close();
                menuBtn.focus();
            }
        });
    }

    // ---- Reveal on scroll ----
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        revealItems.forEach(item => observer.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('in'));
    }

    // ---- Footer year ----
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

    // ---- Email ----
    const [user, domain] = CONTACT_EMAIL;
    const email = user && domain ? `${user}@${domain}` : '';
    document.querySelectorAll('[data-email]').forEach(el => {
        if (!email) {
            el.closest('[data-email-wrap]')?.setAttribute('hidden', '');
            el.hidden = true;
            return;
        }
        el.href = `mailto:${email}`;
        el.querySelectorAll('[data-email-text]').forEach(t => { t.textContent = email; });
    });

    // ---- CV ----
    const base = document.body.dataset.root || '';
    document.querySelectorAll('[data-cv]').forEach(link => {
        link.hidden = !CV_READY;
        if (!CV_READY) return;
        link.href = base + CV_PATH;
        link.closest('[data-cv-wrap]')?.removeAttribute('hidden');
    });
})();
