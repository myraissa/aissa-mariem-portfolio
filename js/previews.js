// Animated previews for the hero card. Pure SVG + JS, no screenshots, no company data.
// Each preview: { svg, duration, end, render(t) } — render(t) draws the state at t seconds;
// render(end) is the final frame (used when the visitor prefers reduced motion).

(function () {
    const NS = 'http://www.w3.org/2000/svg';

    function s(tag, attrs = {}, parent) {
        const node = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) {
            if (k === 'text') node.textContent = v;
            else node.setAttribute(k, v);
        }
        if (parent) parent.appendChild(node);
        return node;
    }

    const clamp = x => Math.max(0, Math.min(1, x));
    const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const prog = (t, a, b) => ease((t - a) / (b - a));

    function frame() {
        return s('svg', { viewBox: '0 0 320 170', class: 'pv', 'aria-hidden': 'true', focusable: 'false' });
    }

    // A row of pipeline steps along the bottom; returns a function that lights the first k steps.
    function steps(svg, labels, y = 150) {
        const n = labels.length, gap = 6, w = (304 - gap * (n - 1)) / n;
        const els = labels.map((label, i) => {
            const g = s('g', { class: 'pv-step' }, svg);
            const x = 8 + i * (w + gap);
            s('rect', { x, y, width: w, height: 16, rx: 8 }, g);
            s('text', { x: x + w / 2, y: y + 11, 'text-anchor': 'middle', class: 'pv-mono', text: label }, g);
            return g;
        });
        return k => els.forEach((g, i) => g.classList.toggle('on', i < k));
    }
    const lit = (t, times) => times.filter(x => t >= x).length;

    // ---------- 1. Atelier 360: rough sketch -> clean flat -> spec table ----------
    function atelier() {
        const svg = frame();
        const P = [[68, 42], [84, 36], [95, 46], [106, 36], [122, 42], [138, 62], [126, 70], [120, 62], [120, 134], [70, 134], [70, 62], [64, 70], [52, 62]];
        let seed = 7;
        const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - 0.5; };
        const rough = s('g', { class: 'pv-stroke-muted', fill: 'none', 'stroke-width': '1.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
        for (let pass = 0; pass < 3; pass++) {
            const d = P.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + rnd() * 7).toFixed(1)} ${(y + rnd() * 7).toFixed(1)}`).join(' ') + ' Z';
            s('path', { d, opacity: String(0.85 - pass * 0.2) }, rough);
        }
        const cleanD = 'M68 42 L84 36 Q95 48 106 36 L122 42 L138 62 L126 70 L120 62 L120 134 L70 134 L70 62 L64 70 L52 62 Z';
        const fill = s('path', { d: cleanD, class: 'pv-fill-soft', stroke: 'none' }, svg);
        const clean = s('path', { d: cleanD, class: 'pv-stroke-accent', fill: 'none', 'stroke-width': '2', 'stroke-linejoin': 'round', pathLength: '1', 'stroke-dasharray': '1' }, svg);
        const details = s('g', { class: 'pv-stroke-accent', fill: 'none', 'stroke-width': '1.2', 'stroke-dasharray': '3 3' }, svg);
        s('path', { d: 'M70 124 H120 M95 46 V134' }, details);
        const strip = steps(svg, ['Idea', 'Sketch', 'Flat', 'Tech pack', 'Production']);

        const rows = [['Fabric', 'Cotton twill'], ['Size', 'S – XL'], ['Stitch', 'Double needle']];
        s('text', { x: 168, y: 44, class: 'pv-mono pv-fill-accent', text: 'SPEC' }, svg);
        const rowEls = rows.map(([k, v], i) => {
            const g = s('g', {}, svg);
            const y = 72 + i * 28;
            s('line', { x1: 168, x2: 300, y1: y - 18, y2: y - 18, class: 'pv-stroke-border' }, g);
            s('text', { x: 168, y, class: 'pv-small pv-fill-muted', text: k }, g);
            s('text', { x: 222, y, class: 'pv-small pv-fill-text', text: v }, g);
            return g;
        });

        return {
            svg, duration: 7.5, end: 5,
            render(t) {
                rough.setAttribute('opacity', String(1 - prog(t, 1.3, 2.3)));
                clean.setAttribute('stroke-dashoffset', String(1 - prog(t, 0.9, 2.4)));
                fill.setAttribute('opacity', String(prog(t, 2.2, 2.8)));
                details.setAttribute('opacity', String(prog(t, 2.4, 2.9)));
                strip(lit(t, [0.2, 0.9, 2.3, 2.9, 4.2]));
                rowEls.forEach((g, i) => {
                    const k = prog(t, 2.8 + i * 0.35, 3.2 + i * 0.35);
                    g.setAttribute('opacity', String(k));
                    g.setAttribute('transform', `translate(${(1 - k) * 8} 0)`);
                });
            }
        };
    }

    // ---------- 2. Beem View: a daily brief whose lines appear one by one ----------
    function beem() {
        const svg = frame();
        s('rect', { x: 58, y: 20, width: 204, height: 132, rx: 10, class: 'pv-fill-surface pv-stroke-border' }, svg);
        s('text', { x: 76, y: 46, class: 'pv-title pv-fill-text', text: 'Daily brief' }, svg);
        s('text', { x: 244, y: 46, 'text-anchor': 'end', class: 'pv-mono pv-fill-muted', text: '08:00' }, svg);
        s('line', { x1: 76, x2: 244, y1: 58, y2: 58, class: 'pv-stroke-border' }, svg);
        const lines = ['3 tasks due today', '2 long threads summarised', '1 decision needs you'].map((txt, i) => {
            const g = s('g', {}, svg);
            const y = 82 + i * 24;
            s('circle', { cx: 81, cy: y - 4, r: 3.5, class: 'pv-fill-accent' }, g);
            s('text', { x: 92, y, class: 'pv-small pv-fill-text', text: txt }, g);
            return g;
        });
        return {
            svg, duration: 6, end: 3,
            render(t) {
                lines.forEach((g, i) => {
                    const k = prog(t, 0.5 + i * 0.8, 0.9 + i * 0.8);
                    g.setAttribute('opacity', String(k));
                    g.setAttribute('transform', `translate(0 ${(1 - k) * 6})`);
                });
            }
        };
    }

    // ---------- 3. Sign-language avatar: upper body + 21-point hand, smoothed between keyframes ----------
    const HAND = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
        [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]];
    const BODY = [['neck', 'shoulderL'], ['neck', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR']];

    function catmull(p0, p1, p2, p3, f) {
        const f2 = f * f, f3 = f2 * f;
        return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * f + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * f2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * f3));
    }

    function sign() {
        const svg = frame();
        // The figure gets its own inner viewBox, fitted to the keyframes, so any data set is shown
        // at its true proportions (never stretched) and as large as the card allows.
        const fig = s('svg', { x: 0, y: 0, width: 320, height: 142, preserveAspectRatio: 'xMidYMid meet' }, svg);
        const NS_ = { 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' };
        const bodyG = s('g', { class: 'pv-stroke-muted', 'stroke-width': '2.2', ...NS_ }, fig);
        const head = s('circle', { fill: 'none', class: 'pv-stroke-muted', 'stroke-width': '2', ...NS_ }, fig);
        const bodyLines = BODY.map(() => s('line', NS_, bodyG));
        const handG = s('g', { class: 'pv-stroke-accent', 'stroke-width': '1.6' }, fig);
        const handLines = HAND.map(() => s('line', NS_, handG));
        const dots = s('g', { class: 'pv-fill-text' }, fig);
        const handDots = Array.from({ length: 21 }, () => s('circle', {}, dots));
        const JOINTS = ['shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL'];
        const jointDots = JOINTS.map(() => s('circle', { class: 'pv-fill-muted' }, fig));
        s('text', { x: 312, y: 14, 'text-anchor': 'end', class: 'pv-mono pv-fill-muted', text: '21 hand points · normalised' }, svg);
        const strip = steps(svg, ['Speech', 'Text', 'Glosses', 'Avatar']);

        let data = null;
        function fit(json) {
            const pts = [];
            const r = json.headRadius || 13;
            json.keyframes.forEach(k => {
                Object.values(k.body).forEach(p => pts.push(p));
                k.hand.forEach(p => pts.push(p));
                pts.push([k.body.head[0] - r, k.body.head[1] - r], [k.body.head[0] + r, k.body.head[1] + r]);
            });
            const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
            const pad = r * 0.5;
            const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
            const w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
            fig.setAttribute('viewBox', `${x0} ${y0} ${w} ${h}`);
            const unit = Math.max(w / 320, h / 142); // user units per pixel of the card
            head.setAttribute('r', r);
            handDots.forEach(d => d.setAttribute('r', 1.5 * unit));
            jointDots.forEach(d => d.setAttribute('r', 2.4 * unit));
        }
        fetch('data/sign-loop.json').then(r => r.json()).then(json => {
            data = json;
            fit(json);
            api.duration = json.keyframes.length * json.secondsPerKeyframe;
            if (api._final) api.end = api.duration;
            api.render(api._last || 0);
        }).catch(() => { });

        function pose(t) {
            const K = data.keyframes, n = K.length;
            if (api._final) return K[n - 1];
            const u = (t / data.secondsPerKeyframe) % n;
            const i = Math.floor(u), f = ease(u - i);
            const k = j => K[(j + n) % n];
            const mix = (a, b, c, d) => catmull(a, b, c, d, f);
            const body = {};
            for (const key of Object.keys(k(i).body)) body[key] = mix(k(i - 1).body[key], k(i).body[key], k(i + 1).body[key], k(i + 2).body[key]);
            const hand = k(i).hand.map((_, j) => mix(k(i - 1).hand[j], k(i).hand[j], k(i + 1).hand[j], k(i + 2).hand[j]));
            return { body, hand };
        }

        const api = {
            svg, duration: 4.4, end: 4.4,
            render(t) {
                api._last = t;
                api._final = t >= api.end;
                strip(api._final ? 4 : lit(t, [0.15, 0.45, 0.75, 1.05]));
                if (!data) return;
                const { body, hand } = pose(t);
                head.setAttribute('cx', body.head[0]); head.setAttribute('cy', body.head[1]);
                BODY.forEach(([a, b], i) => {
                    const l = bodyLines[i];
                    l.setAttribute('x1', body[a][0]); l.setAttribute('y1', body[a][1]);
                    l.setAttribute('x2', body[b][0]); l.setAttribute('y2', body[b][1]);
                });
                // keep the forearm attached to the hand's wrist point
                bodyLines[5].setAttribute('x2', hand[0][0]); bodyLines[5].setAttribute('y2', hand[0][1]);
                HAND.forEach(([a, b], i) => {
                    const l = handLines[i];
                    l.setAttribute('x1', hand[a][0]); l.setAttribute('y1', hand[a][1]);
                    l.setAttribute('x2', hand[b][0]); l.setAttribute('y2', hand[b][1]);
                });
                hand.forEach((p, i) => { handDots[i].setAttribute('cx', p[0]); handDots[i].setAttribute('cy', p[1]); });
                JOINTS.forEach((key, i) => {
                    jointDots[i].setAttribute('cx', body[key][0]); jointDots[i].setAttribute('cy', body[key][1]);
                });
            }
        };
        return api;
    }

    // ---------- 4. Regulatory copilot: text streams in word by word, then a source tag ----------
    function copilot() {
        const svg = frame();
        s('rect', { x: 70, y: 12, width: 180, height: 148, rx: 8, class: 'pv-fill-surface pv-stroke-border' }, svg);
        s('text', { x: 84, y: 31, class: 'pv-mono pv-fill-muted', text: 'Draft · Intended purpose' }, svg);
        s('line', { x1: 84, x2: 236, y1: 40, y2: 40, class: 'pv-stroke-border' }, svg);
        const lines = ['The device supports clinicians', 'during routine checks. Risks', 'are reduced as far as possible', 'and documented for each use,', 'in line with Annex I.'];
        const words = [];
        lines.forEach((line, i) => {
            const text = s('text', { x: 84, y: 58 + i * 15, class: 'pv-small pv-fill-text' }, svg);
            line.split(' ').forEach((w, j) => {
                const span = s('tspan', { text: (j ? ' ' : '') + w }, text);
                words.push(span);
            });
        });
        const caret = s('rect', { width: 1.5, height: 11, class: 'pv-fill-accent' }, svg);
        const tag = s('g', {}, svg);
        s('rect', { x: 84, y: 133, width: 92, height: 18, rx: 9, class: 'pv-fill-soft pv-stroke-accent' }, tag);
        s('text', { x: 130, y: 145.5, 'text-anchor': 'middle', class: 'pv-mono pv-fill-accent', text: 'Source: EU MDR' }, tag);
        const per = 0.09, start = 0.4, done = start + words.length * per;
        return {
            svg, duration: 7, end: done + 1,
            render(t) {
                const shown = Math.floor((t - start) / per);
                let last = null;
                words.forEach((w, i) => { const on = i <= shown; w.setAttribute('opacity', on ? '1' : '0'); if (on) last = w; });
                if (last && t < done + 0.4) {
                    try {
                        const box = last.getBBox();
                        caret.setAttribute('x', box.x + box.width + 1.5); caret.setAttribute('y', box.y + 1);
                        caret.setAttribute('opacity', '1');
                    } catch (e) { caret.setAttribute('opacity', '0'); }
                } else caret.setAttribute('opacity', '0');
                const k = prog(t, done + 0.3, done + 0.8);
                tag.setAttribute('opacity', String(k));
                tag.setAttribute('transform', `translate(0 ${(1 - k) * 5})`);
            }
        };
    }

    // ---------- 5. AI Portfolio Advisor: architecture boxes light up in order ----------
    function advisor() {
        const svg = frame();
        const boxes = [
            { x: 14, y: 22, label: ['Company and', 'partner needs'] },
            { x: 116, y: 22, label: ['AI', 'review'] },
            { x: 218, y: 22, label: ['Architecture'] },
            { x: 218, y: 104, label: ['Engineering', 'teams'] },
            { x: 116, y: 104, label: ['Test and', 'release'] }
        ];
        const W = 88, H = 44;
        const arrows = [
            'M102 44 H116', 'M204 44 H218', 'M262 66 V104', 'M218 126 H204'
        ].map(d => s('path', { d, class: 'pv-arrow', fill: 'none', 'stroke-width': '1.6', 'marker-end': 'url(#pvArrow)' }, svg));
        const defs = s('defs', {}, svg);
        const marker = s('marker', { id: 'pvArrow', viewBox: '0 0 8 8', refX: 6, refY: 4, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
        s('path', { d: 'M0 0 L8 4 L0 8 Z', class: 'pv-fill-muted' }, marker);
        const els = boxes.map(b => {
            const g = s('g', { class: 'pv-box' }, svg);
            s('rect', { x: b.x, y: b.y, width: W, height: H, rx: 8 }, g);
            b.label.forEach((line, i) => s('text', { x: b.x + W / 2, y: b.y + H / 2 + 4 + (i - (b.label.length - 1) / 2) * 12, 'text-anchor': 'middle', class: 'pv-small', text: line }, g));
            return g;
        });
        return {
            svg, duration: 6, end: 4,
            render(t) {
                els.forEach((g, i) => g.classList.toggle('on', t >= 0.4 + i * 0.7));
                arrows.forEach((a, i) => a.classList.toggle('on', t >= 0.75 + i * 0.7));
            }
        };
    }

    window.ShowcasePreviews = { atelier, beem, sign, copilot, advisor };
})();
