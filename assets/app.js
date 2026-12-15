/* Hub Grile ASE - logica paginii (fara dependente) */
(function () {
    'use strict';

    var COLORS = {
        blue: '#2563eb', cyan: '#0891b2', violet: '#7c3aed', amber: '#d97706',
        red: '#dc2626', pink: '#db2777', emerald: '#059669', orange: '#ea580c',
        indigo: '#4f46e5', teal: '#0d9488', lime: '#65a30d', gray: '#4b5563'
    };

    var state = { sites: [], subject: 'all', query: '' };

    var $ = function (sel) { return document.querySelector(sel); };

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function goLink(slug) {
        return new URL('go.html?s=' + encodeURIComponent(slug), location.href).href;
    }

    function toast(msg) {
        var t = $('#toast');
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { t.classList.remove('show'); }, 1600);
    }

    function copy(text, msg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { toast(msg); },
                function () { fallbackCopy(text, msg); });
        } else {
            fallbackCopy(text, msg);
        }
    }

    function fallbackCopy(text, msg) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Nu am putut copia'); }
        document.body.removeChild(ta);
    }

    function matches(s) {
        if (state.subject !== 'all' && s.subject !== state.subject) return false;
        if (!state.query) return true;
        var q = state.query.toLowerCase();
        var hay = [s.title, s.subject, s.description, s.repo, s.slug]
            .concat(s.tags || []).join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
    }

    function renderChips() {
        var subjects = [];
        state.sites.forEach(function (s) {
            if (subjects.indexOf(s.subject) === -1) subjects.push(s.subject);
        });
        var chips = ['all'].concat(subjects);
        $('#chips').innerHTML = chips.map(function (sub) {
            var label = sub === 'all' ? 'Toate (' + state.sites.length + ')' : esc(sub);
            var active = state.subject === sub ? ' active' : '';
            return '<button type="button" class="chip' + active + '" data-subject="' + esc(sub) + '">' + label + '</button>';
        }).join('');
    }

    function card(s) {
        var color = COLORS[s.color] || COLORS.gray;
        var tags = (s.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
        return '' +
            '<article class="card">' +
            '  <div class="card-top">' +
            '    <div class="badge" style="background:' + color + '">' + esc(s.monogram || s.title.slice(0, 3)) + '</div>' +
            '    <div>' +
            '      <h2><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a></h2>' +
            '      <div class="subject">' + esc(s.subject) + '</div>' +
            '    </div>' +
            '  </div>' +
            '  <p class="desc">' + esc(s.description) + '</p>' +
            '  <div class="tags">' + tags + '</div>' +
            '  <div class="card-actions">' +
            '    <a class="btn btn-primary" href="' + esc(s.url) + '" target="_blank" rel="noopener">Deschide site-ul</a>' +
            '    <button type="button" class="btn btn-ghost" data-copy="' + esc(s.slug) + '">Copiază link</button>' +
            '  </div>' +
            '</article>';
    }

    function render() {
        var visible = state.sites.filter(matches);
        $('#grid').innerHTML = visible.length
            ? visible.map(card).join('')
            : '<div class="empty">Niciun site nu corespunde căutării.</div>';
        $('#count').textContent = visible.length + ' din ' + state.sites.length + ' site-uri';
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('hub_theme', theme); } catch (e) { /* privat */ }
    }

    function initTheme() {
        var saved = null;
        try { saved = localStorage.getItem('hub_theme'); } catch (e) { /* privat */ }
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(saved || (prefersDark ? 'dark' : 'light'));
    }

    document.addEventListener('click', function (ev) {
        var chip = ev.target.closest('.chip');
        if (chip) {
            state.subject = chip.getAttribute('data-subject');
            renderChips();
            render();
            return;
        }
        var cp = ev.target.closest('[data-copy]');
        if (cp) {
            var slug = cp.getAttribute('data-copy');
            copy(goLink(slug), 'Link copiat: go.html?s=' + slug);
        }
    });

    $('#theme-btn').addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme');
        applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    $('#search').addEventListener('input', function (ev) {
        state.query = ev.target.value.trim();
        render();
    });

    document.addEventListener('keydown', function (ev) {
        if (ev.key === '/' && document.activeElement !== $('#search')) {
            ev.preventDefault();
            $('#search').focus();
        }
    });

    initTheme();

    fetch('data/sites.json', { cache: 'no-cache' })
        .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        })
        .then(function (data) {
            if (data.title) $('#hub-title').textContent = data.title;
            if (data.subtitle) $('#hub-subtitle').textContent = data.subtitle;
            document.title = (data.title || 'Hub Grile') + ' — toate site-urile de grile';
            state.sites = data.sites || [];
            $('#footer-left').textContent = state.sites.length + ' site-uri de grile · ' + new Date().getFullYear();
            renderChips();
            render();
        })
        .catch(function (err) {
            $('#grid').innerHTML = '<div class="empty">Nu am putut încărca <code>data/sites.json</code> (' +
                esc(err.message) + '). Deschide pagina prin server local sau pe GitHub Pages.</div>';
        });
})();
