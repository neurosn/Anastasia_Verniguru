/* Режим редактирования прямо на странице сайта.
   Нажимаете на текст или цену — печатаете — изменения сохраняются сами. */
(function () {
  'use strict';
  var PAGES = [
    ['index.html', 'Главная'],
    ['anketa_nav/index.html', 'Анкеты — список'],
    ['anketa_nav/audit/index.html', 'Анкета после Аудита Чакр'],
    ['anketa_nav/rod_work/index.html', 'Анкета после работы с Родом'],
    ['anketa_nav/soul_tasks/index.html', 'Анкета: задачи Души']
  ];
  var INLINE = {B:1,STRONG:1,I:1,EM:1,U:1,SPAN:1,BR:1,SMALL:1,SUP:1,SUB:1,MARK:1,S:1,FONT:1,WBR:1};
  var SKIP = {SCRIPT:1,STYLE:1,NOSCRIPT:1,SVG:1,IFRAME:1,TEXTAREA:1,SELECT:1,OPTION:1,INPUT:1,TEMPLATE:1,VIDEO:1,AUDIO:1,CANVAS:1,PICTURE:1,IMG:1};
  var EXCLUDE = '#ve-bar, .theme-toggle, #modal, .modal-overlay';

  var path = decodeURIComponent(location.pathname).replace(/^\/+/, '');
  if (path === '' || /\/$/.test(path)) path += 'index.html';
  var file = null, rawDoc = null, dirty = new Set(), modalEdits = {}, modalKey = null;
  var timer = null, saving = false, again = false;

  /* ---------- панель ---------- */
  var bar = document.createElement('div');
  bar.id = 've-bar';
  bar.innerHTML =
    '<div class="ve-link" hidden><span>Ссылка</span><input class="ve-href" placeholder="https://…"><button class="ve-go" type="button">Открыть ↗</button></div>' +
    '<div class="ve-row">' +
      '<span class="ve-title">✎ Редактирование</span>' +
      '<span class="ve-status"><i></i><b>Загружаю…</b></span>' +
      '<button class="ve-open" type="button" hidden>Открыть статью</button>' +
      '<label class="ve-pages"><select></select></label>' +
      '<button class="ve-help" type="button" title="Как пользоваться">?</button>' +
      '<button class="ve-exit" type="button">Выйти</button>' +
    '</div>' +
    '<div class="ve-tip" hidden>Нажмите на любой текст или цену и просто печатайте — всё <b>сохраняется само</b>. ' +
    'Статью в карточке откройте кнопкой «Открыть статью» или стрелкой →; внутри окна текст тоже можно править. ' +
    'Ссылки в этом режиме не открываются по нажатию — для этого кнопка «Открыть ↗».<button type="button" class="ve-tip-ok">Понятно</button></div>';
  document.body.appendChild(bar);
  var q = function (s) { return bar.querySelector(s); };
  var sel = q('.ve-pages select');
  sel.innerHTML = PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === path ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') +
    (PAGES.some(function (p) { return p[0] === path; }) ? '' : '<option selected>' + path + '</option>');
  sel.onchange = function () { location.href = VE.ROOT + sel.value.replace(/index\.html$/, ''); };
  q('.ve-exit').onclick = function () { if (busy() && !confirm('Изменения ещё сохраняются. Всё равно выйти?')) return; sessionStorage.removeItem('ve-tok'); location.reload(); };
  q('.ve-help').onclick = function () { q('.ve-tip').hidden = !q('.ve-tip').hidden; };
  q('.ve-tip-ok').onclick = function () { q('.ve-tip').hidden = true; try { localStorage.setItem('ve-tip-seen', '1'); } catch (e) {} };
  try { if (!localStorage.getItem('ve-tip-seen')) q('.ve-tip').hidden = false; } catch (e) {}

  function status(kind, text) { var s = q('.ve-status'); s.className = 've-status ' + kind; s.querySelector('b').textContent = text; }
  window.addEventListener('beforeunload', function (e) { if (busy()) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- поиск текстов ---------- */
  function norm(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function qualifies(el) {
    var t = norm(el);
    if (!t || !/[0-9A-Za-zА-Яа-яЁё]/.test(t)) return false;
    var direct = false;
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { direct = true; break; }
    if (!direct && el.children.length) return false;
    var all = el.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) if (!INLINE[all[i].tagName.toUpperCase()]) return false;
    return true;
  }
  function collect(root) {
    var out = [];
    (function walk(el) {
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
        if (SKIP[c.tagName.toUpperCase()] || c.matches(EXCLUDE)) continue;
        if (qualifies(c)) out.push(c); else walk(c);
      }
    })(root);
    return out;
  }

  /* ---------- запуск ---------- */
  async function start() {
    try { file = await VE.getFile(path); }
    catch (e) { return fail(e); }
    // если недавно сохраняли, а сайт ещё не обновился — ждём, чтобы не править старую версию
    var last = 0; try { last = +localStorage.getItem('ve-saved:' + path) || 0; } catch (e) {}
    if (Date.now() - last < 10 * 60 * 1000) {
      var fresh = await isFresh();
      if (!fresh) return waitFresh(Date.now());
    }
    rawDoc = new DOMParser().parseFromString(file.text, 'text/html');
    var raw = collect(rawDoc.body), live = collect(document.body), j = 0, n = 0;
    live.forEach(function (el) {
      var t = norm(el);
      for (var k = j; k < Math.min(raw.length, j + 60); k++) {
        if (norm(raw[k]) === t) { attach(el, raw[k]); j = k + 1; n++; return; }
      }
    });
    hookModal();
    document.documentElement.classList.add('ve-mode');
    status('ok', 'Можно редактировать');
  }
  async function isFresh() {
    try { var r = await fetch(location.pathname + '?ve=' + Date.now(), { cache: 'no-store' }); return (await r.text()).trim() === file.text.trim(); }
    catch (e) { return true; }
  }
  function waitFresh(since) {
    status('wait', 'Сайт обновляется после сохранения… страница перезагрузится сама');
    setTimeout(async function () {
      if (await isFresh() || Date.now() - since > 4 * 60 * 1000) location.reload(); else waitFresh(since);
    }, 12000);
  }
  function fail(e) {
    if (e && e.status === 401) { status('err', 'Вход устарел — нажмите «Выйти» и войдите снова'); return; }
    status('err', 'Не получилось загрузить страницу для правки: ' + (e && e.message || e));
  }

  function attach(el, rawEl) {
    el.__veRaw = rawEl;
    el.setAttribute('data-ve', '');
    el.contentEditable = 'true';
    el.spellcheck = true;
    el.addEventListener('input', function () { dirty.add(el); schedule(); });
    el.addEventListener('focus', function () { onFocus(el); });
    el.addEventListener('keydown', keydown);
    el.addEventListener('paste', paste);
  }
  function keydown(e) {
    if (e.key === 'Escape') { e.target.blur(); return; }
    if (e.key === 'Enter' && !e.target.closest('#mContent')) { e.preventDefault(); document.execCommand('insertLineBreak'); }
  }
  function paste(e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); }

  /* ---------- ссылки и карточки ---------- */
  var curA = null, curCard = null;
  function onFocus(el) {
    curA = el.closest('a[href]');
    curCard = el.closest('[onclick]:not(a):not(button)');
    var box = q('.ve-link');
    box.hidden = !curA;
    if (curA) q('.ve-href').value = curA.getAttribute('href');
    q('.ve-open').hidden = !curCard;
  }
  q('.ve-href').addEventListener('input', function () {
    if (!curA) return;
    var v = this.value.trim(); curA.setAttribute('href', v);
    var host = curA.querySelector('[data-ve]') || (curA.hasAttribute('data-ve') ? curA : null);
    var rawA = host && host.__veRaw && (host.__veRaw.closest('a[href]'));
    if (rawA) { rawA.setAttribute('href', v); dirty.add(host); schedule(); }
  });
  q('.ve-go').onclick = function () { if (curA) window.open(curA.href, '_blank'); };
  q('.ve-open').onclick = function () { if (curCard) curCard.click(); };

  document.addEventListener('click', function (e) {
    if (!document.documentElement.classList.contains('ve-mode') || e.target.closest('#ve-bar')) return;
    var ed = e.target.closest('[data-ve],[data-vm]');
    var a = e.target.closest('a[href]');
    if (ed) {
      if (ed.closest('a[href],button,[onclick]')) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (a && (a.getAttribute('href') || '').charAt(0) !== '#') e.preventDefault();
  }, true);
  document.addEventListener('submit', function (e) { if (document.documentElement.classList.contains('ve-mode')) e.preventDefault(); }, true);

  /* ---------- всплывающие статьи (главная) ---------- */
  function hookModal() {
    if (typeof window.openModal !== 'function' || !document.getElementById('mContent')) return;
    var orig = window.openModal;
    window.openModal = function (k) {
      var r = orig.apply(this, arguments);
      modalKey = k;
      ['mTitle', 'mSub', 'mContent'].forEach(function (id) {
        var el = document.getElementById(id); if (!el) return;
        if (!el.hasAttribute('data-vm')) {
          el.setAttribute('data-vm', '');
          el.contentEditable = 'true';
          el.addEventListener('input', function () {
            modalEdits[modalKey] = { title: document.getElementById('mTitle').textContent, sub: document.getElementById('mSub').textContent, content: document.getElementById('mContent').innerHTML };
            schedule();
          });
          el.addEventListener('keydown', keydown);
          el.addEventListener('paste', paste);
          el.addEventListener('focus', function () { curA = null; q('.ve-link').hidden = true; q('.ve-open').hidden = true; });
        }
      });
      return r;
    };
  }
  function escSingle(s) { return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' '); }
  function escTpl(s) { return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${'); }
  function applyModal(key, v) {
    var sc = [].find.call(rawDoc.querySelectorAll('script'), function (s) { return s.textContent.indexOf('const data = {') > -1; });
    if (!sc) return false;
    var t = sc.textContent, start = t.indexOf('\n  ' + key + ': {');
    if (start < 0) return false;
    var end = t.indexOf('\n  }', start); if (end < 0) return false;
    var block = t.slice(start, end);
    block = block.replace(/title:'(?:\\.|[^'\\])*'/, function () { return "title:'" + escSingle(v.title) + "'"; })
                 .replace(/sub:'(?:\\.|[^'\\])*'/, function () { return "sub:'" + escSingle(v.sub) + "'"; })
                 .replace(/content:`(?:\\[\s\S]|[^`\\])*`/, function () { return 'content:`' + escTpl(v.content) + '`'; });
    sc.textContent = t.slice(0, start) + block + t.slice(end);
    try { /* global data */ if (typeof data !== 'undefined' && data[key]) { data[key].title = v.title; data[key].sub = v.sub; data[key].content = v.content; } } catch (e) {}
    return true;
  }

  /* ---------- сохранение ---------- */
  function schedule() {
    status('pending', 'Есть изменения…');
    clearTimeout(timer);
    timer = setTimeout(function () { timer = null; save(); }, 1500);
  }
  var unsent = false;
  function build() {
    dirty.forEach(function (el) { el.__veRaw.innerHTML = el.innerHTML; });
    Object.keys(modalEdits).forEach(function (k) { applyModal(k, modalEdits[k]); });
    dirty.clear(); modalEdits = {};
    var src = file.text, i = src.search(/<html[\s>]/i), j = src.search(/<\/html>/i);
    return (i > -1 ? src.slice(0, i) : '<!DOCTYPE html>\n') + rawDoc.documentElement.outerHTML + (j > -1 ? src.slice(j + 7) : '\n');
  }
  async function save() {
    if (saving) { again = true; return; }
    if (!dirty.size && !Object.keys(modalEdits).length && !unsent) return;
    saving = true; status('saving', 'Сохраняю…');
    var text = build(); unsent = true;
    var name = (PAGES.find(function (p) { return p[0] === path; }) || [0, path])[1];
    var msg = 'Правка на сайте: ' + name;
    try {
      var sha;
      try { sha = await VE.putFile(path, text, file.sha, msg); }
      catch (e) {
        if (e.status !== 409 && e.status !== 422) throw e;
        sha = await VE.putFile(path, text, (await VE.getFile(path)).sha, msg);
      }
      file = { sha: sha, text: file.text };
      unsent = false;
      try { localStorage.setItem('ve-saved:' + path, String(Date.now())); } catch (e) {}
      status('ok', 'Сохранено ✓ — у посетителей обновится через 1–2 минуты');
    } catch (e) {
      if (e.status === 401) status('err', 'Вход устарел — изменения не сохранены. Нажмите «Выйти» и войдите снова');
      else { status('err', 'Нет связи, повторю сохранение через 10 секунд…'); setTimeout(save, 10000); }
    } finally {
      saving = false;
      if (again) { again = false; save(); }
    }
  }
  function busy() { return saving || timer || unsent || dirty.size || Object.keys(modalEdits).length; }

  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
