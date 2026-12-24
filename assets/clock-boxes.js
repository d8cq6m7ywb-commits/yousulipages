/* ── Times with a colon ──────────────────────────────────────────
 * A number box drops a colon without a word: a bike time of "2:40" was read as
 * 240 minutes, and the race plan had 126 g of carbohydrate too much. What happens now depends on the box:
 *  - data-next="id": minutes and seconds have a box each. A colon goes on to
 *    the next box, and a pasted "6:30" fills both.
 *  - data-clock="min 10": one box in minutes (or "sec"). "2:40" is taken as a
 *    clock: hours and minutes up to that many hours, minutes and seconds above
 *    it ("min -1": always minutes and seconds). The line under the box says how
 *    it was read.
 *  - any other number box: refused, with the reason under the box.
 *
 * A copy of the block in Grepiac's yousuli-bridge.js: change it there first.
 */
(function () {
    if (window.__grepiacClock) return;
    window.__grepiacClock = true;
    const open = new Set();                    // the boxes that hold a clock just now

    const isNumber = (el) => !!el && el.tagName === 'INPUT' && el.getAttribute('type') === 'number';
    const nextOf = (el) => el && el.dataset && el.dataset.next ? document.getElementById(el.dataset.next) : null;

    function say(el, text, wrong) {
        let line = el.nextElementSibling;
        if (!line || !line.classList.contains('ys-clock')) {
            if (!text) return;
            line = document.createElement('div');
            line.className = 'ys-clock';
            line.setAttribute('role', 'status');
            el.insertAdjacentElement('afterend', line);
        }
        line.textContent = text;
        line.hidden = !text;
        line.style.cssText = 'font-size:12px;line-height:1.35;margin-top:3px;color:' + (wrong ? '#b91c1c' : '#666');
    }

    /** "2:40" in this box: its number and how it was read, or null. */
    function read(el, text) {
        const [unit, most] = (el.dataset.clock || '').split(' ');
        const m = /^\s*(\d{1,3}):([0-5]\d)(?::([0-5]\d))?\s*$/.exec(text);
        if (!unit || !m) return null;
        const [a, b] = [+m[1], +m[2]];
        const seconds = m[3] !== undefined ? a * 3600 + b * 60 + +m[3] : a <= +most ? a * 3600 + b * 60 : a * 60 + b;
        const [h, min, sec] = [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
        return {
            value: unit === 'sec' ? seconds : Math.round(seconds / 60 * 100) / 100,
            words: '= ' + [h && h + ' h', (min || !h && !sec) && min + ' min', sec && sec + ' s'].filter(Boolean).join(' '),
        };
    }

    /** The page hears it as typed: these events are not the browser's own. */
    function tell(el) {
        for (const name of ['input', 'change']) {
            const e = new Event(name, { bubbles: true });
            e.byHand = true;
            el.dispatchEvent(e);
        }
    }

    function begin(el, text) {
        open.add(el);
        el.type = 'text';
        el.value = text;
        try { el.setSelectionRange(text.length, text.length); } catch (err) { /* not in focus */ }
    }

    function finish(el) {
        if (!open.has(el)) return;
        const text = el.value.trim();
        const got = text.includes(':') ? read(el, text) : null;
        const plain = !text.includes(':') && text !== '' && !isNaN(+text) ? text : '';
        open.delete(el);
        el.type = 'number';
        el.value = got ? got.value : plain;
        tell(el);
        say(el, got ? got.words : plain || !text ? '' : '\u201c' + text + '\u201d is not used: '
            + (el.dataset.clock ? 'type a time as 1:30, or one number.' : 'this box takes one number, without a colon.'), !got);
    }

    /** "6:30" over the boxes of a pair. */
    function spread(el, text) {
        for (const part of text.trim().split(':')) {
            if (!el) return;
            el.value = part;
            tell(el);
            el.focus();
            el = nextOf(el);
        }
    }

    document.addEventListener('beforeinput', (e) => {
        const el = e.target;
        if (!e.data || !e.data.includes(':') || !e.cancelable || open.has(el)) return;
        if (nextOf(el)) {
            e.preventDefault();
            if (e.data.trim() === ':') { nextOf(el).focus(); nextOf(el).select(); } else spread(el, e.data);
        } else if (isNumber(el)) {
            e.preventDefault();
            // One colon goes behind what is there; a whole time replaces it.
            begin(el, e.data.trim() === ':' ? el.value + ':' : e.data.trim());
            show(el);
        }
    }, true);
    // A pasted text has no `data` on beforeinput.
    document.addEventListener('paste', (e) => {
        const el = e.target, text = e.clipboardData && e.clipboardData.getData('text/plain').trim();
        if (!text || !/^\d{1,3}(:\d{1,2}){1,2}$/.test(text) || !(nextOf(el) || isNumber(el))) return;
        e.preventDefault();
        if (nextOf(el)) spread(el, text);
        else { begin(el, text); finish(el); }
    }, true);

    function show(el) {
        const got = read(el, el.value);
        say(el, got ? got.words : '', false);
    }
    // While the clock is being typed the page keeps what it had.
    document.addEventListener('input', (e) => {
        if (!open.has(e.target)) { if (isNumber(e.target)) say(e.target, ''); return; }
        e.stopImmediatePropagation();
        show(e.target);
    }, true);
    for (const name of ['change', 'focusout']) {
        document.addEventListener(name, (e) => {
            if (!open.has(e.target)) return;
            e.stopImmediatePropagation();
            finish(e.target);
        }, true);
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(e.target); }, true);
})();
