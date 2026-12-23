// Home page: renders data/projects.json, data/experience.json and data/references.json.

(function () {
    const $ = (sel, root = document) => root.querySelector(sel);

    function el(tag, attrs = {}, children = []) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) {
            if (key === 'text') node.textContent = value;
            else if (value !== undefined && value !== null) node.setAttribute(key, value);
        }
        [].concat(children).forEach(child => {
            if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
        });
        return node;
    }

    async function getJSON(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
        return response.json();
    }

    function observeReveal(nodes) {
        if (!('IntersectionObserver' in window)) return nodes.forEach(n => n.classList.add('in'));
        const io = new IntersectionObserver(entries => entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        }), { rootMargin: '0px 0px -8% 0px' });
        nodes.forEach(n => io.observe(n));
    }

    // ---------- Small line drawings for the work cards (no screenshots of company tools) ----------
    const VISUALS = {
        atelier: `
            <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M160 28c-6 0-10 4-10 9" /><path d="M160 28c6 0 10 4 10 9" />
              <path d="M128 48l32-11 32 11" />
              <path d="M140 52l-14 70h68l-14-70" /><path d="M140 52c6 10 34 10 40 0" />
              <path d="M126 122q34 8 68 0" opacity=".5" />
              <path d="M96 52v70M92 52h8M92 122h8" opacity=".45" stroke-dasharray="3 4" />
              <path d="M224 52v70M220 52h8M220 122h8" opacity=".45" stroke-dasharray="3 4" />
              <path d="M238 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /><path d="M76 92l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" />
            </g>`,
        beem: `
            <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="44" y="30" width="92" height="22" rx="8" /><rect x="58" y="64" width="92" height="22" rx="8" opacity=".7" />
              <rect x="44" y="98" width="92" height="22" rx="8" opacity=".5" />
              <path d="M56 41h50M70 75h44M56 109h56" opacity=".5" />
              <path d="M160 75h40M192 68l8 7-8 7" />
              <rect x="214" y="34" width="64" height="82" rx="6" />
              <path d="M226 52h40M226 64h40M226 76h28M226 92h40M226 104h22" opacity=".6" />
            </g>`,
        sign: `
            <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <path d="M160 128 136 112 122 96 112 82 104 70M160 128 146 88 142 66 140 50 138 36M160 128 162 86 164 60 165 42 166 26M160 128 176 90 184 68 188 52 191 38M160 128 190 98 202 82 210 70 216 60" />
              <path d="M136 112 146 88 162 86 176 90 190 98" opacity=".55" />
            </g>
            <g fill="currentColor">
              <circle cx="160" cy="128" r="3.5"/><circle cx="136" cy="112" r="2.6"/><circle cx="122" cy="96" r="2.6"/><circle cx="112" cy="82" r="2.6"/><circle cx="104" cy="70" r="2.6"/>
              <circle cx="146" cy="88" r="2.6"/><circle cx="142" cy="66" r="2.6"/><circle cx="140" cy="50" r="2.6"/><circle cx="138" cy="36" r="2.6"/>
              <circle cx="162" cy="86" r="2.6"/><circle cx="164" cy="60" r="2.6"/><circle cx="165" cy="42" r="2.6"/><circle cx="166" cy="26" r="2.6"/>
              <circle cx="176" cy="90" r="2.6"/><circle cx="184" cy="68" r="2.6"/><circle cx="188" cy="52" r="2.6"/><circle cx="191" cy="38" r="2.6"/>
              <circle cx="190" cy="98" r="2.6"/><circle cx="202" cy="82" r="2.6"/><circle cx="210" cy="70" r="2.6"/><circle cx="216" cy="60" r="2.6"/>
            </g>
            <path d="M40 120c20-30 40 10 60-20" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".35" />
            <path d="M232 110c14-22 30 6 48-14" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".35" />`,
        copilot: `
            <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M112 24h70l22 22v82h-92z" /><path d="M182 24v22h22" />
              <path d="M126 60h64M126 72h64M126 84h48" opacity=".6" />
              <path d="M126 100h30" /><path d="M160 100h6" class="caret" />
              <path d="M60 50h28M60 64h20M60 78h28" opacity=".45" /><path d="M92 64h12M100 58l6 6-6 6" opacity=".6" />
              <circle cx="236" cy="56" r="11" /><path d="M231 56l4 4 7-8" />
              <path d="M224 84h28M224 96h20" opacity=".45" />
            </g>`
    };

    // A picture if one is set in projects.json, otherwise the line drawing.
    function visualFor(p, cls) {
        const box = el('div', { class: cls });
        if (p.image) {
            box.appendChild(el('img', { src: p.image.src, alt: p.image.alt || '', width: p.image.width, height: p.image.height, loading: 'lazy', decoding: 'async' }));
        } else {
            box.setAttribute('aria-hidden', 'true');
            box.innerHTML = `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid meet">${VISUALS[p.visual] || ''}</svg>`;
        }
        return box;
    }

    // ---------- Hero showcase: one tab per project, each with a small animated preview ----------
    function renderShowcase(items) {
        const slidesEl = $('#showcaseSlides');
        const tabsEl = $('#showcaseTabs');
        const pauseBtn = $('#showcasePause');
        const root = $('#showcase');
        if (!slidesEl || !tabsEl) return;

        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const builders = window.ShowcasePreviews || {};
        const START = 0; // open on Atelier 360, the project I lead

        const slides = [];
        const tabs = [];
        const previews = [];
        items.forEach((p, i) => {
            const t = p.teaser || {};
            const id = `slide-${i}`;
            const link = el('a', { href: p.url, class: 'link-arrow', text: p.url.startsWith('#') ? (p.linkLabel || 'Read more') : 'Read the case study' });
            const stage = el('div', { class: 'slide-visual', 'aria-hidden': 'true' });
            const build = builders[p.id === 'advisor' ? 'advisor' : p.visual];
            previews.push(build ? { build, stage, api: null } : null);
            const slide = el('article', { class: 'slide', id, role: 'tabpanel', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} of ${items.length}: ${p.title}` }, [
                stage,
                el('div', { class: 'slide-body' }, [
                    el('div', { class: 'work-top' }, [
                        el('span', { class: 'work-kind mono', text: t.company || p.kind }),
                        el('span', { class: 'badge' + (p.status === 'Live' ? ' badge-live' : ''), text: p.status })
                    ]),
                    el('h2', { class: 'slide-title', text: p.title }),
                    el('p', { class: 'slide-text', text: t.summary || p.summary }),
                    el('ul', { class: 'fact-list' }, (t.facts || []).map(f => el('li', { text: f }))),
                    link
                ])
            ]);
            slide.hidden = i !== START;
            slidesEl.appendChild(slide);
            slides.push(slide);

            const tab = el('button', { type: 'button', role: 'tab', class: 'showcase-tab', id: `tab-${i}`, 'aria-controls': id, 'aria-selected': String(i === START), tabindex: i === START ? '0' : '-1' }, [
                el('span', { class: 'mono', text: String(i + 1).padStart(2, '0') }),
                el('span', { class: 'showcase-tab-label', text: p.tabLabel || p.title })
            ]);
            slide.setAttribute('aria-labelledby', tab.id);
            tab.addEventListener('click', () => { show(i); stopAuto(); });
            tabsEl.appendChild(tab);
            tabs.push(tab);
        });

        // ---- animation clock: one rAF loop for the visible preview; paused off screen or in a hidden tab ----
        let current = START;
        let elapsed = 0;
        let last = null;
        let raf = 0;
        let onScreen = true;

        function previewAt(i) {
            const pv = previews[i];
            if (!pv) return null;
            if (!pv.api) { pv.api = pv.build(); pv.stage.appendChild(pv.api.svg); }
            return pv.api;
        }
        function frame(now) {
            raf = 0;
            const api = previewAt(current);
            if (!api) return;
            if (last !== null) elapsed += (now - last) / 1000;
            last = now;
            api.render(elapsed % api.duration);
            if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
        }
        function play() {
            if (reduce) { const api = previewAt(current); if (api) api.render(api.end); return; }
            if (!raf && onScreen && !document.hidden) { last = null; raf = requestAnimationFrame(frame); }
        }
        function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? play() : halt(); }).observe(root);
        }
        document.addEventListener('visibilitychange', () => { document.hidden ? halt() : play(); });

        function show(i) {
            current = (i + slides.length) % slides.length;
            slides.forEach((s, k) => { s.hidden = k !== current; });
            tabs.forEach((t, k) => {
                t.setAttribute('aria-selected', String(k === current));
                t.tabIndex = k === current ? 0 : -1;
            });
            elapsed = 0;
            halt();
            play();
        }

        tabsEl.addEventListener('keydown', e => {
            const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
            let next = null;
            if (e.key in keys) next = current + keys[e.key];
            if (e.key === 'Home') next = 0;
            if (e.key === 'End') next = slides.length - 1;
            if (next === null) return;
            e.preventDefault();
            show(next);
            tabs[current].focus();
            stopAuto();
        });

        // Auto-advance every 6 s; stops for good once the visitor picks a tab. Never with reduced motion.
        let timer = null;
        let stopped = reduce;
        let hovering = false;
        const tick = () => { if (!hovering && onScreen && !document.hidden) show(current + 1); };
        function stopAuto() {
            stopped = true;
            clearInterval(timer);
            timer = null;
            if (pauseBtn) pauseBtn.hidden = true;
        }
        show(START);
        if (stopped) return;
        root.addEventListener('mouseenter', () => { hovering = true; });
        root.addEventListener('mouseleave', () => { hovering = false; });
        root.addEventListener('focusin', () => { hovering = true; });
        root.addEventListener('focusout', () => { hovering = false; });
        if (pauseBtn) { pauseBtn.hidden = false; pauseBtn.addEventListener('click', stopAuto); }
        timer = setInterval(tick, 6000);
    }

    function workCard(p) {
        const card = el('article', { class: 'work-card reveal' });
        card.appendChild(visualFor(p, 'work-visual'));

        const body = el('div', { class: 'work-body' });
        const top = el('div', { class: 'work-top' }, [
            el('span', { class: 'work-kind mono', text: p.kind }),
            el('span', { class: 'badge' + (p.status === 'Live' ? ' badge-live' : ''), text: p.status })
        ]);
        body.appendChild(top);
        body.appendChild(el('h3', {}, [el('a', { href: p.url, text: p.title })]));
        body.appendChild(el('p', { text: p.summary }));
        if (p.outcome) body.appendChild(el('p', { class: 'work-outcome', text: p.outcome }));
        body.appendChild(el('ul', { class: 'tags', 'aria-label': 'Stack' }, p.stack.map(s => el('li', { text: s }))));
        body.appendChild(el('span', { class: 'work-foot', 'aria-hidden': 'true', text: 'Read the case study →' }));
        card.appendChild(body);
        return card;
    }

    async function renderWork() {
        const grid = $('#workGrid');
        if (!grid) return;
        try {
            const data = await getJSON('data/projects.json');
            renderShowcase(data.advisor ? [...data.projects, data.advisor] : data.projects);
            const cards = data.projects.map(workCard);
            cards.forEach(c => grid.appendChild(c));
            observeReveal(cards);

        } catch (error) {
            grid.appendChild(el('p', { text: 'Projects could not be loaded. Please reload the page.' }));
        }
    }

    // ---------- Experience ----------
    async function renderExperience() {
        const list = $('#timeline');
        const edu = $('#education');
        if (!list) return;
        try {
            const data = await getJSON('data/experience.json');
            data.jobs.forEach(job => {
                const points = job.bullets.filter(b => !b.pending).map(b => el('li', { text: b.text }));
                list.appendChild(el('li', { class: 'reveal' }, [
                    el('div', { class: 'tl-when mono' }, [el('span', { text: job.dates }), el('span', { text: job.location })]),
                    el('div', { class: 'tl-body' }, [
                        el('h3', { text: job.role }),
                        el('p', { class: 'tl-company', text: job.company }),
                        el('ul', { class: 'points' }, points),
                        el('ul', { class: 'tags', 'aria-label': 'Stack' }, job.stack.map(s => el('li', { text: s })))
                    ])
                ]));
            });
            data.education.forEach(item => {
                edu.appendChild(el('li', { class: 'reveal' }, [
                    el('div', { class: 'tl-when mono' }, [el('span', { text: item.dates }), el('span', { text: item.location })]),
                    el('div', { class: 'tl-body' }, [
                        el('h3', { text: item.degree }),
                        el('p', { class: 'tl-company', text: item.school }),
                        item.note ? el('p', { style: 'color:var(--muted);margin:0', text: item.note }) : null
                    ])
                ]));
            });
            observeReveal([...list.children, ...edu.children]);
        } catch (error) {
            list.appendChild(el('li', { text: 'Experience could not be loaded. Please reload the page.' }));
        }
    }

    // ---------- Dialog with focus trap ----------
    const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let lastFocus = null;
    const overlay = $('#refDialog');

    function openDialog() {
        lastFocus = document.activeElement;
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        $('[data-close-dialog]', overlay).focus();
    }

    function closeDialog() {
        if (!overlay.classList.contains('active')) return;
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
    }

    if (overlay) {
        overlay.addEventListener('click', e => { if (e.target === overlay) closeDialog(); });
        $('[data-close-dialog]', overlay).addEventListener('click', closeDialog);
        document.addEventListener('keydown', e => {
            if (!overlay.classList.contains('active')) return;
            if (e.key === 'Escape') { e.preventDefault(); closeDialog(); return; }
            if (e.key !== 'Tab') return;
            const items = [...overlay.querySelectorAll(FOCUSABLE)];
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            else if (!overlay.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        });
    }

    // ---------- References ----------
    function showLetter(ref, key) {
        const v = ref.versions[key];
        $('#refDialogTitle').textContent = `${ref.author}, ${ref.role}`;
        $('#refDialogMeta').textContent = `${ref.company} · ${ref.country} · ${ref.date}`;
        const body = $('#refDialogBody');
        body.replaceChildren();
        body.setAttribute('lang', v.lang);
        body.appendChild(el('p', { class: 'lang-label mono', lang: 'en', text: `${v.label} · excerpt without personal data` }));
        v.fullText.forEach(par => body.appendChild(el('p', { text: par })));
        openDialog();
    }

    function refCard(ref) {
        const langs = Object.keys(ref.versions);
        let current = ref.defaultLang || langs[0];

        const quote = el('blockquote');
        const toggle = langs.length > 1 ? el('button', { type: 'button', class: 'text-btn quiet' }) : null;
        const read = el('button', { type: 'button', class: 'text-btn', text: 'Read the letter' });
        read.addEventListener('click', () => showLetter(ref, current));

        const note = el('p', { class: 'ref-note mono' });
        function update() {
            const v = ref.versions[current];
            // an excerpt is one passage, or several word-for-word passages joined with an ellipsis
            quote.replaceChildren(el('p', { text: [].concat(v.excerpt).join(' … ') }));
            quote.setAttribute('lang', v.lang);
            note.textContent = v.note || '';
            note.hidden = !v.note;
            if (toggle) {
                const next = ref.versions[langs[(langs.indexOf(current) + 1) % langs.length]];
                toggle.textContent = next.toggleLabel || `Read the ${next.label}`;
            }
        }
        if (toggle) toggle.addEventListener('click', () => {
            current = langs[(langs.indexOf(current) + 1) % langs.length];
            update();
        });
        update();

        langs.forEach(k => {
            const v = ref.versions[k];
            const full = v.fullText.join(' ');
            if (![].concat(v.excerpt).every(part => full.includes(part))) console.warn(`references.json: excerpt for ${ref.id}/${k} is not word for word`);
        });

        return el('figure', { class: 'ref-card reveal' }, [
            el('div', { class: 'ref-logo mono' }, [
                el('img', { src: ref.logo.src, alt: ref.logo.alt, width: 32, height: 32, loading: 'lazy', decoding: 'async' }),
                el('span', { text: ref.company })
            ]),
            quote,
            note,
            el('figcaption', {}, [el('strong', { text: `${ref.author}, ${ref.role}` }), `${ref.company} · ${ref.country} · ${ref.date}`]),
            el('div', { class: 'ref-actions' }, [read, toggle])
        ]);
    }

    async function renderReferences() {
        const wrap = $('#refs');
        if (!wrap) return;
        try {
            const data = await getJSON('data/references.json');
            const cards = data.references.map(refCard);
            cards.forEach(c => wrap.appendChild(c));
            observeReveal(cards);
        } catch (error) {
            wrap.appendChild(el('p', { text: 'References could not be loaded. The letters are available on request.' }));
        }
    }

    renderWork();
    renderExperience();
    renderReferences();
})();
