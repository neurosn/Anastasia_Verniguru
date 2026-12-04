/* Кабинет редактора сайта verniguru.ru
   Изменения сохраняются прямо в репозиторий GitHub (neurosn/Anastasia_Verniguru),
   GitHub Pages публикует их на сайте через 1–2 минуты. */
(function () {
  'use strict';
  var OWNER = 'neurosn', REPO = 'Anastasia_Verniguru', BRANCH = 'main';
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var SITE_ROOT = new URL('../', location.href).href;
  var PAGE_NAMES = {
    'index.html': 'Главная (навигация и прайс)',
    'anketa_nav/index.html': 'Анкеты — список',
    'anketa_nav/audit/index.html': 'Анкета после Аудита Чакр',
    'anketa_nav/rod_work/index.html': 'Анкета после работы с Родом',
    'anketa_nav/soul_tasks/index.html': 'Анкета: задачи Души'
  };
  var INLINE = {B:1,STRONG:1,I:1,EM:1,U:1,SPAN:1,BR:1,SMALL:1,SUP:1,SUB:1,MARK:1,S:1,FONT:1,WBR:1};
  var SKIP = {SCRIPT:1,STYLE:1,NOSCRIPT:1,SVG:1,IFRAME:1,TEXTAREA:1,SELECT:1,OPTION:1,INPUT:1,TEMPLATE:1,VIDEO:1,AUDIO:1,CANVAS:1,PICTURE:1,IMG:1};

  var $ = function (id) { return document.getElementById(id); };
  var enc = new TextEncoder(), dec = new TextDecoder();
  var vault = null, token = null;
  var page = null; // {path, sha, src, doc, items, edits, hrefEdits}

  /* ---------- общие ---------- */
  function show(id) { ['scrLogin', 'scrToken', 'scrEditor'].forEach(function (s) { $(s).classList.toggle('hidden', s !== id); }); }
  var toastT;
  function toast(t, err) { var el = $('toast'); el.textContent = t; el.className = 'toast show' + (err ? ' err' : ''); clearTimeout(toastT); toastT = setTimeout(function () { el.className = 'toast'; }, err ? 6000 : 3500); }
  function msg(id, t, kind) { var el = $(id); el.textContent = t || ''; el.className = 'msg ' + (kind || ''); }
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { var bin = atob(s.replace(/\s/g, '')), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ---------- тема ---------- */
  $('themeBtn').onclick = function () {
    var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('ve-theme', t); } catch (e) {}
  };
  $('pwEye').onclick = function () { var i = $('inPass'); i.type = i.type === 'password' ? 'text' : 'password'; };

  /* ---------- шифрование ---------- */
  async function deriveKeys(login, password) {
    var salt = new Uint8Array([].concat(Array.from(unb64(vault.salt)), Array.from(enc.encode(login))));
    var base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    var bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: vault.iter }, base, 512));
    var check = hex(await crypto.subtle.digest('SHA-256', bits.slice(32)));
    var key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { key: key, ok: check === vault.verifier };
  }
  var aesKey = null;
  async function encryptToken(t) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, aesKey, enc.encode(t)));
    return { iv: b64(iv), ct: b64(ct) };
  }
  async function decryptToken(o) {
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, aesKey, unb64(o.ct));
    return dec.decode(pt);
  }

  async function loadVault() {
    var remote = null, local = null;
    try { var r = await fetch('vault.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) remote = await r.json(); } catch (e) {}
    try { local = JSON.parse(localStorage.getItem('ve-vault') || 'null'); } catch (e) {}
    if (remote && remote.token) return remote;
    if (local && remote && local.verifier === remote.verifier && local.token) return local;
    return remote || local;
  }

  /* ---------- GitHub ---------- */
  async function gh(path, opt) {
    opt = opt || {};
    var r = await fetch(path.indexOf('http') === 0 ? path : API + path, {
      method: opt.method || 'GET',
      headers: Object.assign({ 'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opt.body ? { 'Content-Type': 'application/json' } : {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined,
      cache: 'no-store'
    });
    if (r.status === 401) { sessionStorage.removeItem('ve-tok'); var e = new Error('Ключ GitHub недействителен или истёк срок — подключите новый.'); e.auth = true; throw e; }
    if (!r.ok) { var t = ''; try { t = (await r.json()).message; } catch (x) {} var er = new Error('GitHub: ' + r.status + ' ' + t); er.status = r.status; throw er; }
    return r.status === 204 ? null : r.json();
  }
  async function getFile(path) {
    var j = await gh('/contents/' + encodeURI(path) + '?ref=' + BRANCH);
    return { sha: j.sha, text: dec.decode(unb64(j.content)) };
  }
  async function putFile(path, text, sha, message) {
    var body = { message: message, content: b64(enc.encode(text)), branch: BRANCH };
    if (sha) body.sha = sha;
    var j = await gh('/contents/' + encodeURI(path), { method: 'PUT', body: body });
    return j.content.sha;
  }

  /* ---------- вход ---------- */
  $('loginForm').onsubmit = async function (e) {
    e.preventDefault();
    var login = $('inLogin').value.trim().toLowerCase(), pass = $('inPass').value;
    $('loginBtn').disabled = true; msg('loginMsg', 'Проверяю…');
    try {
      vault = vault || await loadVault();
      if (!vault) throw new Error('Не удалось загрузить настройки кабинета.');
      var k = await deriveKeys(login, pass);
      if (login !== vault.login || !k.ok) { msg('loginMsg', 'Неверный логин или пароль', 'err'); return; }
      aesKey = k.key;
      msg('loginMsg', '');
      $('inPass').value = '';
      if (vault.token) {
        try { token = await decryptToken(vault.token); } catch (x) { token = null; }
      }
      if (token) { sessionStorage.setItem('ve-tok', token); startEditor(); }
      else show('scrToken');
    } catch (x) { msg('loginMsg', x.message, 'err'); }
    finally { $('loginBtn').disabled = false; }
  };

  $('tokenCancel').onclick = logout;
  $('tokenBtn').onclick = async function () {
    var t = $('inToken').value.trim();
    if (!t) return;
    $('tokenBtn').disabled = true; msg('tokenMsg', 'Проверяю ключ…');
    try {
      token = t;
      var repo = await gh('');
      if (!repo.permissions || !repo.permissions.push) throw new Error('У ключа нет права записи (Contents: Read and write).');
      vault.token = await encryptToken(t);
      try { localStorage.setItem('ve-vault', JSON.stringify(vault)); } catch (e) {}
      var sha = null; try { sha = (await getFile('admin/vault.json')).sha; } catch (e) {}
      await putFile('admin/vault.json', JSON.stringify(vault, null, 2) + '\n', sha, 'Кабинет редактора: подключён ключ (зашифрован)');
      $('inToken').value = '';
      sessionStorage.setItem('ve-tok', t);
      msg('tokenMsg', '');
      toast('Готово! Теперь на любом устройстве достаточно логина и пароля.');
      startEditor();
    } catch (x) { token = null; msg('tokenMsg', x.message, 'err'); }
    finally { $('tokenBtn').disabled = false; }
  };

  function logout() {
    if (page && dirtyCount() && !confirm('Есть несохранённые изменения. Выйти без сохранения?')) return;
    sessionStorage.removeItem('ve-tok'); token = null; aesKey = null; page = null;
    $('frame').srcdoc = ''; show('scrLogin');
  }
  $('logoutBtn').onclick = logout;

  /* ---------- редактор ---------- */
  async function startEditor() {
    show('scrEditor');
    try {
      var tree = await gh('/git/trees/' + BRANCH + '?recursive=1');
      var pages = tree.tree.filter(function (f) { return f.type === 'blob' && /\.html?$/i.test(f.path) && f.path.indexOf('admin/') !== 0; })
        .map(function (f) { return f.path; });
      pages.sort(function (a, b) { return (a === 'index.html' ? -1 : 0) - (b === 'index.html' ? -1 : 0) || a.localeCompare(b); });
      $('pageSel').innerHTML = pages.map(function (p) { return '<option value="' + esc(p) + '">' + esc(PAGE_NAMES[p] || p) + '</option>'; }).join('');
      await openPage(pages[0]);
    } catch (x) { handleErr(x); }
  }
  function handleErr(x) {
    if (x.auth) { if (!aesKey) { show('scrLogin'); msg('loginMsg', 'Войдите снова, чтобы подключить новый ключ GitHub.', 'err'); return; } vault.token = null; show('scrToken'); msg('tokenMsg', x.message, 'err'); return; }
    toast(x.message, true);
  }

  var lastSel = 'index.html';
  $('pageSel').onchange = async function () {
    var p = this.value;
    if (dirtyCount() && !confirm('Есть несохранённые изменения на этой странице. Перейти без сохранения?')) { this.value = lastSel; return; }
    try { await openPage(p); } catch (x) { handleErr(x); }
  };

  async function openPage(path, preload) {
    setStatus('Загружаю…');
    var f = preload || await getFile(path);
    lastSel = path; $('pageSel').value = path;
    var doc = new DOMParser().parseFromString(f.text, 'text/html');
    var items = collect(doc);
    page = { path: path, sha: f.sha, src: f.text, doc: doc, items: items, edits: {}, hrefEdits: {} };
    renderFrame();
    renderList();
    selectItem(null);
    updateDirty();
    loadHistory();
  }

  function textOf(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function qualifies(el) {
    if (!textOf(el)) return false;
    var direct = false;
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { direct = true; break; }
    if (!direct && el.children.length) return false;
    var all = el.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) if (!INLINE[all[i].tagName.toUpperCase()]) return false;
    return true;
  }
  function pathOf(node, root) { var p = []; while (node && node !== root) { p.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node)); node = node.parentNode; } return p; }
  function byPath(root, p) { var n = root; for (var i = 0; i < p.length && n; i++) n = n.childNodes[p[i]]; return n; }

  function collect(doc) {
    var items = [], n = 0;
    var t = doc.querySelector('title');
    if (t) items.push({ id: 'title', kind: 'title', label: 'Заголовок вкладки браузера', orig: t.textContent });
    doc.querySelectorAll('a[href]').forEach(function (a, i) { a.setAttribute('data-va', i); });
    (function walk(el) {
      for (var c = el.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 1) {
          var tg = c.tagName.toUpperCase();
          if (SKIP[tg]) continue;
          if (qualifies(c)) {
            var id = 'e' + (n++);
            c.setAttribute('data-ve', id);
            items.push({ id: id, kind: 'el', orig: c.innerHTML, label: ctx(c) });
          } else walk(c);
        } else if (c.nodeType === 3 && c.nodeValue.trim() && el !== doc.body.parentNode) {
          // текст рядом с блоками внутри одного элемента
          var tid = 't' + (n++);
          items.push({ id: tid, kind: 'txt', orig: c.nodeValue, path: pathOf(c, doc.body), label: ctx(el) });
        }
      }
    })(doc.body);
    return items;
  }
  function ctx(el) {
    var p = el.parentElement, s = p ? textOf(p) : '';
    if (s.length < 8 && p && p.parentElement) s = textOf(p.parentElement);
    return s.length > 70 ? s.slice(0, 70) + '…' : s;
  }

  function displayHtml() {
    var root = page.doc.documentElement.cloneNode(true);
    root.querySelectorAll('script').forEach(function (s) { s.setAttribute('type', 'text/x-off'); });
    var head = root.querySelector('head');
    var base = page.doc.createElement('base');
    base.href = new URL(page.path.replace(/[^/]*$/, ''), SITE_ROOT).href;
    head.insertBefore(base, head.firstChild);
    var st = page.doc.createElement('style');
    st.textContent =
      '[data-ve]{cursor:text;transition:outline-color .15s}' +
      '[data-ve]:hover{outline:2px dashed #c39bff;outline-offset:2px;border-radius:4px}' +
      '[data-ve].ve-on{outline:2px solid #9358ec!important;outline-offset:2px;background:rgba(195,155,255,.14)}' +
      '[data-ve].ve-ch{box-shadow:0 0 0 2px #e24fb6 inset}' +
      'html{scroll-behavior:auto!important}body.landing-page-transition::after{display:none!important}' +
      '.m-item,.reveal,.js-animation{opacity:1!important;transform:none!important;animation:none!important}';
    head.appendChild(st);
    return '<!DOCTYPE html>' + root.outerHTML;
  }

  function fdoc() { return $('frame').contentDocument; }
  function renderFrame() {
    var fr = $('frame');
    var token0 = {}; renderFrame.cur = token0; var oldDoc = fr.contentDocument;
    function setup() {
      if (renderFrame.cur !== token0) return;
      var d = fdoc();
      if (!d || d === oldDoc || !d.body || d.readyState === 'loading' || !d.querySelector('[data-ve]') || d.body.dataset.veReady) { if (!(d && d.body && d.body.dataset.veReady)) setTimeout(setup, 60); return; }
      d.body.dataset.veReady = '1';
      d.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a,button,[onclick]');
        if (a) e.preventDefault();
        var el = e.target.closest && e.target.closest('[data-ve]');
        if (el) selectItem(el.getAttribute('data-ve'), true);
      }, true);
      d.addEventListener('submit', function (e) { e.preventDefault(); }, true);
      d.querySelectorAll('[data-ve]').forEach(function (el) {
        el.contentEditable = 'true'; el.spellcheck = true;
        el.addEventListener('input', function () { setEdit(el.getAttribute('data-ve'), el.innerHTML, 'frame'); });
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); d.execCommand('insertLineBreak'); } });
        el.addEventListener('paste', function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text/plain'); d.execCommand('insertText', false, t); });
      });
      // применяем ещё не сохранённые правки (после повторной отрисовки)
      Object.keys(page.edits).forEach(function (id) { var it = item(id); if (it.kind === 'el') { var el = d.querySelector('[data-ve="' + id + '"]'); if (el) { el.innerHTML = page.edits[id]; el.classList.add('ve-ch'); } } });
    }
    fr.srcdoc = displayHtml();
    setTimeout(setup, 60);
  }

  function item(id) { for (var i = 0; i < page.items.length; i++) if (page.items[i].id === id) return page.items[i]; return null; }
  function cur(id) { var it = item(id); return id in page.edits ? page.edits[id] : it.orig; }
  function onlyBr(h) { return !/<(?!br\s*\/?>)[a-z!\/]/i.test(h); }
  function toPlain(it, h) {
    if (it.kind !== 'el') return h;
    if (!onlyBr(h)) return h;
    var t = document.createElement('textarea'); t.innerHTML = h.replace(/<br\s*\/?>/gi, '\n'); return t.value;
  }
  function fromPlain(it, v, wasRich) {
    if (it.kind !== 'el' || wasRich) return v;
    return esc(v).replace(/\u00a0/g, '&nbsp;').replace(/\n/g, '<br>');
  }

  function setEdit(id, val, from) {
    var it = item(id);
    if (val === it.orig) delete page.edits[id]; else page.edits[id] = val;
    var d = fdoc();
    if (it.kind === 'el' && d) {
      var el = d.querySelector('[data-ve="' + id + '"]');
      if (el) { if (from !== 'frame' && el.innerHTML !== val) el.innerHTML = val; el.classList.toggle('ve-ch', id in page.edits); }
    } else if (it.kind === 'txt' && d) {
      var node = byPath(d.body, it.path); if (node && node.nodeType === 3) node.nodeValue = val;
    } else if (it.kind === 'title' && d) { d.title = val; }
    if (from !== 'list') { var ta = document.querySelector('#list textarea[data-id="' + id + '"]'); if (ta) ta.value = toPlain(it, val); }
    if (from !== 'sel' && selId === id) $('selText').value = toPlain(it, val);
    var box = document.querySelector('#list .it[data-id="' + id + '"]'); if (box) box.classList.toggle('ch', id in page.edits);
    updateDirty();
  }

  /* выбранный элемент */
  var selId = null, selRich = false, selA = null;
  function selectItem(id, fromFrame) {
    var d = fdoc();
    if (d) d.querySelectorAll('.ve-on').forEach(function (x) { x.classList.remove('ve-on'); });
    selId = id; selA = null;
    $('selEmpty').classList.toggle('hidden', !!id); $('selBox').classList.toggle('hidden', !id);
    if (!id) return;
    var it = item(id), h = cur(id);
    selRich = it.kind === 'el' && !onlyBr(h);
    $('selText').value = toPlain(it, h);
    if (d && it.kind === 'el') {
      var el = d.querySelector('[data-ve="' + id + '"]');
      if (el) {
        el.classList.add('ve-on');
        if (!fromFrame) el.scrollIntoView({ block: 'center' });
        var a = el.closest('a[data-va]');
        if (a) selA = a.getAttribute('data-va');
      }
    }
    $('selHrefWrap').classList.toggle('hidden', selA === null);
    if (selA !== null) $('selHref').value = selA in page.hrefEdits ? page.hrefEdits[selA] : page.doc.querySelector('a[data-va="' + selA + '"]').getAttribute('href');
    tab('sel');
  }
  $('selText').oninput = function () { if (selId) setEdit(selId, fromPlain(item(selId), this.value, selRich), 'sel'); };
  $('selHref').oninput = function () {
    if (selA === null) return;
    var orig = page.doc.querySelector('a[data-va="' + selA + '"]').getAttribute('href');
    if (this.value === orig) delete page.hrefEdits[selA]; else page.hrefEdits[selA] = this.value;
    updateDirty();
  };
  $('selReset').onclick = function () {
    if (!selId) return;
    setEdit(selId, item(selId).orig, 'btn');
    if (selA !== null) { delete page.hrefEdits[selA]; $('selHref').value = page.doc.querySelector('a[data-va="' + selA + '"]').getAttribute('href'); updateDirty(); }
  };

  /* список всех текстов */
  function renderList() {
    $('list').innerHTML = page.items.map(function (it) {
      var v = toPlain(it, cur(it.id));
      return '<div class="it' + (it.id in page.edits ? ' ch' : '') + '" data-id="' + it.id + '"><small>' + esc(it.label || '') + '</small>' +
        '<textarea rows="' + Math.min(6, Math.max(1, Math.ceil(v.length / 38))) + '" data-id="' + it.id + '"' + (it.kind === 'el' && !onlyBr(it.orig) ? ' data-rich="1"' : '') + '>' + esc(v) + '</textarea></div>';
    }).join('');
    filterList();
  }
  $('list').addEventListener('input', function (e) {
    var ta = e.target; if (!ta.dataset.id) return;
    var it = item(ta.dataset.id);
    setEdit(it.id, fromPlain(it, ta.value, !!ta.dataset.rich), 'list');
  });
  $('list').addEventListener('focusin', function (e) {
    var id = e.target.dataset && e.target.dataset.id; if (!id || item(id).kind !== 'el') return;
    var d = fdoc(), el = d && d.querySelector('[data-ve="' + id + '"]');
    if (d) d.querySelectorAll('.ve-on').forEach(function (x) { x.classList.remove('ve-on'); });
    if (el) { el.classList.add('ve-on'); el.scrollIntoView({ block: 'center' }); }
  });
  function filterList() {
    var q = $('search').value.trim().toLowerCase();
    document.querySelectorAll('#list .it').forEach(function (b) {
      b.style.display = !q || b.textContent.toLowerCase().indexOf(q) > -1 || b.querySelector('textarea').value.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
  }
  $('search').oninput = filterList;

  function tab(name) {
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === name); });
    $('paneSel').classList.toggle('hidden', name !== 'sel');
    $('paneAll').classList.toggle('hidden', name !== 'all');
    $('paneHist').classList.toggle('hidden', name !== 'hist');
  }
  document.querySelectorAll('.tab').forEach(function (t) { t.onclick = function () { tab(t.dataset.tab); }; });

  function dirtyCount() { return page ? Object.keys(page.edits).length + Object.keys(page.hrefEdits).length : 0; }
  function setStatus(t, dirty) { $('status').textContent = t; $('status').className = 'status' + (dirty ? ' dirty' : ''); }
  function updateDirty() {
    var n = dirtyCount();
    $('saveBtn').disabled = !n; $('undoBtn').disabled = !n;
    setStatus(n ? 'Не сохранено: ' + n : 'Всё сохранено', !!n);
  }
  window.addEventListener('beforeunload', function (e) { if (dirtyCount()) { e.preventDefault(); e.returnValue = ''; } });

  $('undoBtn').onclick = function () {
    if (!confirm('Отменить все несохранённые изменения на этой странице?')) return;
    openPage(page.path, { sha: page.sha, text: page.src });
  };

  /* сохранение */
  function buildOutput() {
    var doc = page.doc.cloneNode(true);
    Object.keys(page.edits).forEach(function (id) {
      var it = item(id), v = page.edits[id];
      if (it.kind === 'el') { var el = doc.querySelector('[data-ve="' + id + '"]'); if (el) el.innerHTML = v; }
      else if (it.kind === 'title') { var t = doc.querySelector('title'); if (t) t.textContent = v; }
      else if (it.kind === 'txt') { var n = byPath(doc.body, it.path); if (n && n.nodeType === 3) n.nodeValue = v; }
    });
    Object.keys(page.hrefEdits).forEach(function (k) { var a = doc.querySelector('a[data-va="' + k + '"]'); if (a) a.setAttribute('href', page.hrefEdits[k]); });
    doc.querySelectorAll('[data-ve],[data-va]').forEach(function (el) { el.removeAttribute('data-ve'); el.removeAttribute('data-va'); });
    var src = page.src, i = src.search(/<html[\s>]/i), j = src.search(/<\/html>/i);
    var pre = i > -1 ? src.slice(0, i) : '<!DOCTYPE html>\n';
    var post = j > -1 ? src.slice(j + 7) : '\n';
    return pre + doc.documentElement.outerHTML + post;
  }
  $('saveBtn').onclick = async function () {
    var n = dirtyCount(); if (!n) return;
    var btn = this; btn.disabled = true; setStatus('Сохраняю…', true);
    try {
      var out = buildOutput();
      var name = PAGE_NAMES[page.path] || page.path;
      var sha = await putFile(page.path, out, page.sha, 'Кабинет редактора: ' + name + ' — изменений: ' + n);
      toast('Сохранено. На сайте изменения появятся через 1–2 минуты.');
      await openPage(page.path, { sha: sha, text: out });
    } catch (x) {
      if (x.status === 409) toast('Страница была изменена в другом месте. Обновите страницу и внесите правки снова.', true);
      else handleErr(x);
      updateDirty();
    }
  };

  async function loadHistory() {
    try {
      var list = await gh('/commits?sha=' + BRANCH + '&per_page=12');
      $('hist').innerHTML = list.map(function (c) {
        var d = new Date(c.commit.author.date);
        return '<div class="c"><b>' + esc(c.commit.message.split('\n')[0]) + '</b>' + d.toLocaleString('ru-RU') +
          ' · <a href="' + c.html_url + '" target="_blank" rel="noopener">подробнее</a></div>';
      }).join('');
    } catch (x) { $('hist').textContent = ''; }
  }

  /* ---------- старт ---------- */
  (async function init() {
    vault = await loadVault();
    var t = sessionStorage.getItem('ve-tok');
    if (t && vault) { token = t; startEditor(); } else show('scrLogin');
  })();
})();
