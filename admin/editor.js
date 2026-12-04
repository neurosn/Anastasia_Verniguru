/* Режим редактирования прямо на странице сайта.
   Текст, цены, оформление, блоки, иконки и новые страницы — всё сохраняется само. */
(function () {
  'use strict';
  var PAGES = [
    { path: 'index.html', title: 'Главная' },
    { path: 'anketa_nav/index.html', title: 'Анкеты — список' },
    { path: 'anketa_nav/audit/index.html', title: 'Анкета после Аудита Чакр' },
    { path: 'anketa_nav/rod_work/index.html', title: 'Анкета после работы с Родом' },
    { path: 'anketa_nav/soul_tasks/index.html', title: 'Анкета: задачи Души' }
  ];
  var INLINE = {B:1,STRONG:1,I:1,EM:1,U:1,SPAN:1,BR:1,SMALL:1,SUP:1,SUB:1,MARK:1,S:1,FONT:1,WBR:1};
  var SKIP = {SCRIPT:1,STYLE:1,NOSCRIPT:1,SVG:1,IFRAME:1,TEXTAREA:1,SELECT:1,OPTION:1,INPUT:1,TEMPLATE:1,VIDEO:1,AUDIO:1,CANVAS:1,PICTURE:1,IMG:1};
  var EXCLUDE = '#ve-bar, .ve-dlg, .theme-toggle, #modal, .modal-overlay';
  var GOLD = '#c9a84c';
  var EMOJI = ['✨','🔥','⭐️','🙏','🌞','💛','🌿','🕊️','💫','🤲','❤️','🌸','🌙','💎','🎁','📅','✅','👉','✦','✧','❖','•','—','→'];
  var ICONS = {
    'Лотос':'<path d="M13 21c-4 0-8-3-9-7 3 0 6 1 9 4 3-3 6-4 9-4-1 4-5 7-9 7z"/><path d="M13 18c-2-2-3-5-3-8 1-2 2-4 3-5 1 1 2 3 3 5 0 3-1 6-3 8z"/>',
    'Сердце':'<path d="M13 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 21 10c0 6-8 11-8 11z"/>',
    'Звезда':'<path d="M13 3l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L13 18l-5.9 3.2 1.3-6.6L3.5 10l6.6-.8z"/>',
    'Сияние':'<path d="M13 3c.8 5 2.2 6.8 7 7.5-4.8.7-6.2 2.5-7 7.5-.8-5-2.2-6.8-7-7.5 4.8-.7 6.2-2.5 7-7.5zM20 17c.4 2 1 2.7 3 3-2 .3-2.6 1-3 3-.4-2-1-2.7-3-3 2-.3 2.6-1 3-3z"/>',
    'Солнце':'<circle cx="13" cy="13" r="4.5"/><path d="M13 2v3M13 21v3M2 13h3M21 13h3M5.2 5.2l2.1 2.1M18.7 18.7l2.1 2.1M5.2 20.8l2.1-2.1M18.7 7.3l2.1-2.1"/>',
    'Луна':'<path d="M20 16A8 8 0 0 1 10 6a8 8 0 1 0 10 10z"/>',
    'Глаз':'<path d="M2 13s4-7 11-7 11 7 11 7-4 7-11 7S2 13 2 13z"/><circle cx="13" cy="13" r="3"/>',
    'Ладони':'<path d="M13 22V9c0-2-1-4-2-5-1 2-2 4-2 6v6l-3 3M13 22V9c0-2 1-4 2-5 1 2 2 4 2 6v6l3 3"/>',
    'Лист':'<path d="M5 21C5 11 11 5 21 5c0 10-6 16-16 16z"/><path d="M5 21L15 11"/>',
    'Цветок':'<circle cx="13" cy="13" r="2.5"/><path d="M13 10.5c-2-3-2-6 0-7.5 2 1.5 2 4.5 0 7.5zM13 15.5c-2 3-2 6 0 7.5 2-1.5 2-4.5 0-7.5zM10.5 13c-3-2-6-2-7.5 0 1.5 2 4.5 2 7.5 0zM15.5 13c3-2 6-2 7.5 0-1.5 2-4.5 2-7.5 0z"/>',
    'Древо Рода':'<path d="M13 23V12"/><circle cx="13" cy="9" r="6"/><path d="M13 16l-4-3M13 14l4-3"/>',
    'Перо':'<path d="M20 4C12 4 7 10 7 18l-2 4"/><path d="M7 18c6 0 12-5 13-14M10 14h5M12 10h5"/>',
    'Кристалл':'<path d="M9 3h8l4 6-8 14L5 9z"/><path d="M5 9h16M13 23L9 9l4-6 4 6z"/>',
    'Пламя':'<path d="M13 23c-4 0-7-3-7-7 0-5 5-7 5-12 3 2 4 5 4 7 1-1 2-2 2-3 2 2 3 5 3 8 0 4-3 7-7 7z"/>',
    'Бесконечность':'<path d="M13 13c-2-3-4-4.5-6-4.5a4.5 4.5 0 0 0 0 9c2 0 4-1.5 6-4.5s4-4.5 6-4.5a4.5 4.5 0 0 1 0 9c-2 0-4-1.5-6-4.5z"/>',
    'Пирамида':'<path d="M13 3L23 21H3z"/><circle cx="13" cy="15" r="2.5"/>',
    'Ключ':'<circle cx="8" cy="13" r="4"/><path d="M12 13h11M19 13v4M22 13v3"/>',
    'Монета':'<circle cx="13" cy="13" r="9"/><circle cx="13" cy="13" r="5.5" opacity=".5"/><path d="M13 9.5v7"/>',
    'Дом':'<path d="M4 12l9-8 9 8"/><path d="M6 10.5V22h14V10.5"/><path d="M11 22v-6h4v6"/>',
    'Люди':'<circle cx="9" cy="9" r="3"/><circle cx="18" cy="10" r="2.5"/><path d="M3 21c0-3.5 2.7-6 6-6s6 2.5 6 6M15 15.5c.9-.4 1.9-.5 3-.5 2.8 0 5 2 5 5"/>',
    'Книга':'<path d="M4 5c3-1 6-1 9 1v16c-3-2-6-2-9-1zM22 5c-3-1-6-1-9 1v16c3-2 6-2 9-1z"/>',
    'Видео':'<circle cx="13" cy="13" r="10"/><path d="M11 9l6 4-6 4z"/>',
    'Сообщение':'<path d="M4 6h18v11H11l-5 4v-4H4z"/><path d="M8 10h10M8 13h6"/>',
    'Календарь':'<rect x="4" y="6" width="18" height="16" rx="2"/><path d="M4 11h18M9 3v5M17 3v5"/>',
    'Галочка':'<circle cx="13" cy="13" r="10"/><path d="M8.5 13.5l3 3 6-7"/>',
    'Подарок':'<rect x="4" y="10" width="18" height="12" rx="1"/><path d="M3 10h20M13 10v12M13 10c-2-4-6-5-6-2s6 2 6 2zm0 0c2-4 6-5 6-2s-6 2-6 2z"/>'
  };
  function svgIcon(name, w) { w = w || 26; return '<svg width="' + w + '" height="' + w + '" viewBox="0 0 26 26" fill="none" stroke="' + GOLD + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>'; }
  var STYLES = {
    title:  { label: 'Заголовок', css: { fontFamily: "'Cormorant Garamond', serif", fontWeight: '600', fontStyle: 'normal', fontSize: '2rem', lineHeight: '1.2', color: 'var(--text-dark)', textTransform: 'none', letterSpacing: 'normal' } },
    sub:    { label: 'Подзаголовок', css: { fontFamily: "'Cormorant Garamond', serif", fontWeight: '400', fontStyle: 'italic', fontSize: '1.35rem', lineHeight: '1.35', color: 'var(--gold)', textTransform: 'none', letterSpacing: 'normal' } },
    accent: { label: 'Акцент', css: { fontFamily: "Raleway, sans-serif", fontWeight: '600', fontStyle: 'normal', fontSize: '.85rem', lineHeight: '1.5', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '.18em' } },
    plain:  { label: 'Обычный текст', css: { fontFamily: '', fontWeight: '', fontStyle: '', fontSize: '', lineHeight: '', color: '', textTransform: '', letterSpacing: '' } }
  };
  var ADD = {
    text: ['Текст', '<p data-veb style="margin:18px 0;font-size:1.05rem;line-height:1.75;color:var(--text-mid)">Новый текст. Нажмите и напишите своё.</p>'],
    title: ['Заголовок', '<h2 data-veb style="font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:2rem;line-height:1.2;color:var(--text-dark);margin:30px 0 12px">Новый заголовок</h2>'],
    subtitle: ['Подзаголовок', '<p data-veb style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:1.35rem;line-height:1.35;color:var(--gold);margin:12px 0">Новый подзаголовок</p>'],
    button: ['Кнопка', '<div data-veb style="text-align:center;margin:26px 0"><a href="https://t.me/youmasterlife" target="_blank" style="display:inline-block;padding:14px 34px;border-radius:50px;background:linear-gradient(135deg,#c9a84c 0%,#b89637 100%);color:#fff;text-decoration:none;font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:1.1rem;letter-spacing:.12em;text-transform:uppercase;box-shadow:0 8px 24px rgba(201,168,76,.3)">Записаться</a></div>'],
    divider: ['Разделитель', '<div data-veb style="text-align:center;color:#c9a84c;letter-spacing:.6em;font-size:14px;margin:30px 0">✦ ✦ ✦</div>'],
    iconline: ['Строка с иконкой', '<div data-veb style="display:flex;align-items:center;gap:16px;margin:18px 0"><div style="width:52px;height:52px;flex:none;border-radius:50%;border:1px solid rgba(201,168,76,.35);display:flex;align-items:center;justify-content:center">' + '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#c9a84c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3c.8 5 2.2 6.8 7 7.5-4.8.7-6.2 2.5-7 7.5-.8-5-2.2-6.8-7-7.5 4.8-.7 6.2-2.5 7-7.5zM20 17c.4 2 1 2.7 3 3-2 .3-2.6 1-3 3-.4-2-1-2.7-3-3 2-.3 2.6-1 3-3z"/></svg>' + '</div><div style="font-size:1.05rem;line-height:1.6;color:var(--text-mid)">Текст рядом с иконкой</div></div>'],
    section: ['Новый раздел', '<section data-veb class="section-block" style="max-width:860px;margin:60px auto;padding:0 24px;box-sizing:border-box"><div style="text-align:center;margin-bottom:28px"><div style="font-family:Raleway,sans-serif;font-weight:600;font-size:.8rem;letter-spacing:.2em;text-transform:uppercase;color:#c9a84c;margin-bottom:10px">Новый раздел</div><h2 style="font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:2.2rem;line-height:1.2;color:var(--text-dark);margin:0 0 12px">Заголовок раздела</h2><p style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:1.2rem;color:var(--text-mid);margin:0">Короткое описание раздела</p></div><p style="font-size:1.05rem;line-height:1.75;color:var(--text-mid);margin:0 0 16px">Текст раздела. Нажмите и напишите своё.</p></section>']
  };
  var BLOCKS = [
    ['.nav-card,.video-card,.quest-card', 'Карточка'],
    ['.m-price', 'Строка прайса'],
    ['.link-item', 'Ссылка'],
    ['.form-group', 'Вопрос анкеты'],
    ['.cta-box', 'Блок с кнопкой'],
    ['.footer-note', 'Подпись внизу'],
    ['.hero', 'Шапка страницы'],
    ['.section-label', 'Надпись раздела'],
    ['.cards-grid', 'Сетка карточек'],
    ['section,.section-block', 'Раздел'],
    ['li', 'Пункт списка'],
    ['[data-veb]', 'Блок'],
    ['p,h1,h2,h3,h4,blockquote', 'Абзац']
  ];

  var path = decodeURIComponent(location.pathname).replace(/^\/+/, '');
  if (path === '' || /\/$/.test(path)) path += 'index.html';
  var file = null, rawDoc = null, dirty = new Set(), modalEdits = {}, modalKey = null, changed = false;
  var timer = null, saving = false, again = false;

  /* ---------- панель ---------- */
  var bar = document.createElement('div');
  bar.id = 've-bar';
  var styleOpts = Object.keys(STYLES).map(function (k) { return '<option value="' + k + '">' + STYLES[k].label + '</option>'; }).join('');
  var addOpts = Object.keys(ADD).map(function (k) { return '<option value="' + k + '">' + ADD[k][0] + '</option>'; }).join('');
  bar.innerHTML =
    '<div class="ve-pop" hidden></div>' +
    '<div class="ve-tip" hidden>' +
      '<b>Текст.</b> Нажмите на любой текст или цену и печатайте — всё <b>сохраняется само</b>. ' +
      'Выделите слова — и кнопками <b>Ж</b>, <i>К</i>, <u>Ч</u>, «Золото» сделайте их жирными, курсивом, подчёркнутыми или золотыми. ' +
      'В списке «Стиль» абзац становится заголовком, подзаголовком или акцентом; A− / A+ меняют размер, ⯇ ≡ ⯈ — выравнивание, ☺ — эмодзи.<br><br>' +
      '<b>Блоки.</b> В строке «Блок» выберите, с чем работать (абзац, карточка, раздел…), и нажмите «Копия», ↑, ↓ или «Удалить». ' +
      '«+ Добавить» вставляет после выбранного блока текст, заголовок, кнопку, разделитель, строку с иконкой или целый новый раздел. Копия карточки получает свою отдельную статью.<br><br>' +
      '<b>Иконки.</b> Нажмите на золотую иконку на странице (или кнопку «Иконка») и выберите новую.<br><br>' +
      '<b>Страницы.</b> «+ Страница» создаёт новую страницу в оформлении сайта — она откроется через минуту, дальше её можно наполнять так же. ' +
      'Ссылки в этом режиме не открываются по нажатию — для этого кнопка «Открыть ↗».<button type="button" class="ve-tip-ok">Понятно</button></div>' +
    '<div class="ve-link" hidden><span>Ссылка</span><input class="ve-href" placeholder="https://…"><button class="ve-go" type="button">Открыть ↗</button></div>' +
    '<div class="ve-tools ve-fmt" hidden>' +
      '<button type="button" data-cmd="bold" title="Жирный"><b>Ж</b></button>' +
      '<button type="button" data-cmd="italic" title="Курсив"><i>К</i></button>' +
      '<button type="button" data-cmd="underline" title="Подчеркнуть"><u>Ч</u></button>' +
      '<button type="button" data-cmd="gold" title="Золотой цвет" class="ve-goldbtn">Золото</button>' +
      '<button type="button" data-cmd="clear" title="Убрать оформление выделенного">✕ Оформление</button>' +
      '<span class="ve-sep"></span>' +
      '<select class="ve-style" title="Стиль абзаца"><option value="" selected disabled>Стиль…</option>' + styleOpts + '</select>' +
      '<button type="button" data-cmd="smaller" title="Меньше">A−</button>' +
      '<button type="button" data-cmd="bigger" title="Больше">A+</button>' +
      '<button type="button" data-cmd="left" title="По левому краю">⯇</button>' +
      '<button type="button" data-cmd="center" title="По центру">≡</button>' +
      '<button type="button" data-cmd="right" title="По правому краю">⯈</button>' +
      '<button type="button" data-cmd="emoji" title="Эмодзи и значки">☺</button>' +
    '</div>' +
    '<div class="ve-tools ve-blk" hidden>' +
      '<span class="ve-lbl">Блок</span><select class="ve-lvl" title="С каким блоком работать"></select>' +
      '<button type="button" data-blk="dup" title="Сделать копию ниже">⧉ Копия</button>' +
      '<button type="button" data-blk="up" title="Выше">↑</button>' +
      '<button type="button" data-blk="down" title="Ниже">↓</button>' +
      '<select class="ve-add" title="Добавить после блока"><option value="" selected disabled>+ Добавить…</option>' + addOpts + '</select>' +
      '<button type="button" data-blk="icon" title="Сменить иконку" hidden>Иконка</button>' +
      '<button type="button" data-blk="target" title="Куда ведёт карточка" hidden>Куда ведёт</button>' +
      '<button type="button" data-blk="del" class="ve-del" title="Удалить блок">Удалить</button>' +
    '</div>' +
    '<div class="ve-row">' +
      '<span class="ve-title">✎ Редактирование</span>' +
      '<span class="ve-status"><i></i><b>Загружаю…</b></span>' +
      '<button class="ve-open" type="button" hidden>Открыть статью</button>' +
      '<label class="ve-pages"><select></select></label>' +
      '<button class="ve-newpage" type="button" title="Создать новую страницу">+ Страница</button>' +
      '<button class="ve-delpage" type="button" hidden title="Удалить эту страницу">Удалить страницу</button>' +
      '<button class="ve-help" type="button" title="Как пользоваться">?</button>' +
      '<button class="ve-exit" type="button">Выйти</button>' +
    '</div>';
  document.body.appendChild(bar);
  var q = function (s) { return bar.querySelector(s); };
  var pop = q('.ve-pop');
  var sel = q('.ve-pages select');
  function fillPages() {
    var has = PAGES.some(function (p) { return p.path === path; });
    sel.innerHTML = PAGES.map(function (p) { return '<option value="' + p.path + '"' + (p.path === path ? ' selected' : '') + '>' + esc(p.title) + '</option>'; }).join('') +
      (has ? '' : '<option selected>' + esc(path) + '</option>');
    var me = PAGES.find(function (p) { return p.path === path; });
    q('.ve-delpage').hidden = !(me && me.custom);
  }
  fillPages();
  sel.onchange = function () { location.href = VE.ROOT + sel.value.replace(/index\.html$/, ''); };
  q('.ve-exit').onclick = function () { if (busy() && !confirm('Изменения ещё сохраняются. Всё равно выйти?')) return; sessionStorage.removeItem('ve-tok'); location.reload(); };
  q('.ve-help').onclick = function () { q('.ve-tip').hidden = !q('.ve-tip').hidden; };
  q('.ve-tip-ok').onclick = function () { q('.ve-tip').hidden = true; try { localStorage.setItem('ve-tip2-seen', '1'); } catch (e) {} };
  try { if (!localStorage.getItem('ve-tip2-seen')) q('.ve-tip').hidden = false; } catch (e) {}

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function status(kind, text) { var s = q('.ve-status'); s.className = 've-status ' + kind; s.querySelector('b').textContent = text; }
  window.addEventListener('beforeunload', function (e) { if (busy()) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- поиск текстов ---------- */
  function norm(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function qualifies(el) {
    var t = norm(el);
    if (!t) return false;
    if (!/[0-9A-Za-zА-Яа-яЁё]/.test(t) && !(el.hasAttribute('data-veb') && !el.children.length)) return false;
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
  function leavesOf(root) { return qualifies(root) ? [root] : collect(root); }

  /* ---------- запуск ---------- */
  async function start() {
    try { file = await VE.getFile(path); }
    catch (e) { return fail(e); }
    loadPages();
    // если недавно сохраняли, а сайт ещё не обновился — ждём, чтобы не править старую версию
    var last = 0; try { last = +localStorage.getItem('ve-saved:' + path) || 0; } catch (e) {}
    if (Date.now() - last < 10 * 60 * 1000 && !(await isFresh())) return waitFresh(Date.now());
    rawDoc = new DOMParser().parseFromString(file.text, 'text/html');
    var raw = collect(rawDoc.body), live = collect(document.body), j = 0;
    live.forEach(function (el) {
      var t = norm(el);
      for (var k = j; k < Math.min(raw.length, j + 60); k++) {
        if (norm(raw[k]) === t) { attach(el, raw[k]); j = k + 1; return; }
      }
    });
    hookModal();
    document.documentElement.classList.add('ve-mode');
    status('ok', 'Можно редактировать');
  }
  async function loadPages() {
    try {
      var f = await VE.getFile('admin/pages.json');
      var list = JSON.parse(f.text);
      if (Array.isArray(list) && list.length) { PAGES = list; PAGES.__sha = f.sha; fillPages(); }
    } catch (e) {}
  }
  async function isFresh() {
    try { var r = await fetch(location.pathname + '?ve=' + Date.now(), { cache: 'no-store' }); return (await r.text()).trim() === file.text.trim(); }
    catch (e) { return true; }
  }
  function waitFresh(since) {
    status('wait', 'Сайт обновляется после сохранения… страница перезагрузится сама');
    setTimeout(async function () {
      if (await isFresh() || Date.now() - since > 4 * 60 * 1000) location.reload(); else waitFresh(since);
    }, 10000);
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

  /* ---------- соответствие живого элемента и элемента в файле ---------- */
  function rawOf(el) {
    if (!el || !rawDoc || el === document.body || el === document.documentElement) return null;
    if (el.__veRaw && rawDoc.contains(el.__veRaw)) return el.__veRaw;
    var leaf = el.hasAttribute('data-ve') ? null : el.querySelector('[data-ve]');
    if (leaf && leaf.__veRaw) {
      var r = leaf.__veRaw, n = leaf;
      while (n !== el && r) { n = n.parentElement; r = r.parentElement; }
      if (r && r.tagName === el.tagName) { el.__veRaw = r; return r; }
    }
    var p = el.parentElement, rp = rawOf(p);
    if (!rp) return null;
    var idx = [].indexOf.call(p.children, el), rc = rp.children[idx];
    if (rc && rc.tagName === el.tagName) { el.__veRaw = rc; return rc; }
    return null;
  }
  function pathTo(root, node) { var out = []; while (node !== root) { out.unshift([].indexOf.call(node.parentElement.children, node)); node = node.parentElement; } return out; }
  function byPath(root, p) { var n = root; for (var i = 0; n && i < p.length; i++) n = n.children[p[i]]; return n; }
  function pairLeaves(liveRoot, rawRoot) {
    leavesOf(liveRoot).forEach(function (l) {
      var r = l === liveRoot ? rawRoot : byPath(rawRoot, pathTo(liveRoot, l));
      if (r && r.tagName === l.tagName) attach(l, r);
    });
  }
  function cleanClone(node) {
    [node].concat([].slice.call(node.querySelectorAll('*'))).forEach(function (n) {
      n.removeAttribute('data-ve'); n.removeAttribute('data-vm'); n.removeAttribute('contenteditable'); n.removeAttribute('spellcheck');
      if (n.classList) { n.classList.remove('ve-sel'); }
    });
  }

  /* ---------- выбор элемента: ссылки, карточки, блоки ---------- */
  var curA = null, curCard = null, curLeaf = null, curBlock = null, levels = [], savedRange = null;
  function onFocus(el) {
    curLeaf = el;
    curA = el.closest('a[href]');
    curCard = el.closest('[onclick]:not(a):not(button)');
    q('.ve-link').hidden = !curA;
    if (curA) q('.ve-href').value = curA.getAttribute('href');
    q('.ve-open').hidden = !curCard;
    q('.ve-fmt').hidden = false;
    var inModal = !!el.closest('#modal,.modal-overlay');
    q('.ve-style').disabled = inModal;
    ['smaller', 'bigger', 'left', 'center', 'right'].forEach(function (c) { q('[data-cmd="' + c + '"]').disabled = inModal; });
    if (inModal) { q('.ve-blk').hidden = true; selectBlock(null); return; }
    buildLevels(el);
  }
  function blockName(n) {
    for (var i = 0; i < BLOCKS.length; i++) if (n.matches(BLOCKS[i][0])) return BLOCKS[i][1];
    return null;
  }
  function buildLevels(el) {
    levels = [];
    var seen = {};
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      if (n.matches('.wrapper,main,.page,.container,.content,.main-content,#app')) break;
      var name = n === el ? 'Этот текст' : blockName(n);
      if (!name || !rawOf(n)) continue;
      if (seen[name]) name += ' (выше)';
      seen[name] = 1;
      levels.push({ el: n, name: name });
    }
    var s = q('.ve-lvl');
    s.innerHTML = levels.map(function (l, i) { return '<option value="' + i + '">' + l.name + '</option>'; }).join('');
    var def = levels.findIndex(function (l, i) { return i > 0 && /Карточка|Строка прайса|Ссылка|Вопрос|Пункт|Блок/.test(l.name); });
    s.value = String(def > -1 ? def : 0);
    q('.ve-blk').hidden = !levels.length;
    selectBlock(levels.length ? levels[+s.value].el : null);
  }
  function selectBlock(b) {
    if (curBlock) curBlock.classList.remove('ve-sel');
    curBlock = b;
    if (b) b.classList.add('ve-sel');
    var ic = b && iconSlot(b);
    q('[data-blk="icon"]').hidden = !ic;
    q('[data-blk="target"]').hidden = !(b && b.matches('[onclick]:not(a):not(button)'));
  }
  q('.ve-lvl').onchange = function () { selectBlock(levels[+this.value].el); };
  function hideTools() {
    q('.ve-fmt').hidden = q('.ve-blk').hidden = true; q('.ve-link').hidden = true; q('.ve-open').hidden = true;
    pop.hidden = true; selectBlock(null); curLeaf = null;
  }

  q('.ve-href').addEventListener('input', function () {
    if (!curA) return;
    var v = this.value.trim(); curA.setAttribute('href', v);
    var rawA = rawOf(curA);
    if (rawA) { rawA.setAttribute('href', v); markChanged(); }
  });
  q('.ve-go').onclick = function () { if (curA) window.open(curA.href, '_blank'); };
  q('.ve-open').onclick = function () { if (curCard) curCard.click(); };

  // запоминаем выделение, чтобы кнопки панели работали с ним
  document.addEventListener('selectionchange', function () {
    var s = getSelection();
    if (s.rangeCount && curLeaf && curLeaf.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange();
  });
  function restoreSel() {
    if (!curLeaf) return false;
    if (document.activeElement !== curLeaf) curLeaf.focus();
    if (savedRange && curLeaf.contains(savedRange.startContainer)) { var s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); }
    return true;
  }
  // кнопки панели не забирают фокус у текста
  bar.addEventListener('mousedown', function (e) { if (e.target.closest('button') && !e.target.closest('.ve-row')) e.preventDefault(); });

  document.addEventListener('click', function (e) {
    if (!document.documentElement.classList.contains('ve-mode') || e.target.closest('#ve-bar,.ve-dlg')) return;
    var slot = e.target.closest('svg') && iconSlot(e.target.closest('svg').parentElement, true);
    if (slot && rawOf(slot)) { e.preventDefault(); e.stopPropagation(); openIcons(slot); return; }
    var ed = e.target.closest('[data-ve],[data-vm]');
    var a = e.target.closest('a[href]');
    if (ed) {
      if (ed.closest('a[href],button,[onclick]')) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (!e.target.closest('#modal,.modal-overlay')) hideTools();
    if (a && (a.getAttribute('href') || '').charAt(0) !== '#') e.preventDefault();
  }, true);
  document.addEventListener('submit', function (e) { if (document.documentElement.classList.contains('ve-mode')) e.preventDefault(); }, true);

  /* ---------- оформление текста ---------- */
  function touched() {
    if (!curLeaf) return;
    if (curLeaf.hasAttribute('data-vm')) curLeaf.dispatchEvent(new Event('input'));
    else { dirty.add(curLeaf); schedule(); }
  }
  function setStyle(props) {
    var r = curLeaf && rawOf(curLeaf); if (!r) return;
    Object.keys(props).forEach(function (k) { curLeaf.style[k] = props[k]; r.style[k] = props[k]; });
    if (!r.getAttribute('style')) r.removeAttribute('style');
    if (!curLeaf.getAttribute('style')) curLeaf.removeAttribute('style');
    markChanged();
  }
  q('.ve-fmt').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cmd]'); if (!b || !curLeaf) return;
    var c = b.getAttribute('data-cmd');
    if (c === 'emoji') { openEmoji(); return; }
    if (/^(bold|italic|underline|gold|clear)$/.test(c)) {
      restoreSel();
      document.execCommand('styleWithCSS', false, c === 'gold');
      if (c === 'gold') document.execCommand('foreColor', false, GOLD);
      else if (c === 'clear') document.execCommand('removeFormat');
      else document.execCommand(c);
      fixFonts(curLeaf);
      touched();
      return;
    }
    if (c === 'smaller' || c === 'bigger') {
      var px = parseFloat(getComputedStyle(curLeaf).fontSize) || 16;
      px = Math.max(10, Math.min(72, Math.round(px * (c === 'bigger' ? 1.1 : 0.9))));
      setStyle({ fontSize: px + 'px' }); return;
    }
    if (c === 'left' || c === 'center' || c === 'right') {
      if (getComputedStyle(curLeaf).display === 'inline') setStyle({ display: 'block', textAlign: c });
      else setStyle({ textAlign: c });
    }
  });
  function fixFonts(root) {
    [].slice.call(root.querySelectorAll('font[color]')).forEach(function (f) {
      var s = document.createElement('span'); s.style.color = f.getAttribute('color');
      while (f.firstChild) s.appendChild(f.firstChild); f.replaceWith(s);
    });
  }
  q('.ve-style').onchange = function () {
    var st = STYLES[this.value]; this.value = '';
    if (!st || !curLeaf) return;
    setStyle(st.css);
    curLeaf.focus();
  };
  function openEmoji() {
    pop.innerHTML = '<div class="ve-pop-h">Вставить в текст</div><div class="ve-emo">' + EMOJI.map(function (x) { return '<button type="button">' + x + '</button>'; }).join('') + '</div>';
    pop.hidden = false;
    pop.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { restoreSel(); document.execCommand('insertText', false, b.textContent); touched(); pop.hidden = true; };
    });
  }

  /* ---------- иконки ---------- */
  function iconSlot(n, strict) {
    if (!n) return null;
    function isSlot(x) {
      if (!x || x.children.length !== 1 || x.firstElementChild.tagName.toLowerCase() !== 'svg' || norm(x)) return false;
      return !x.closest('#ve-bar,.ve-dlg,.theme-toggle,button,.modal-close,.hero-back,nav,.sidebar') ;
    }
    if (strict) return isSlot(n) ? n : null;
    if (isSlot(n)) return n;
    var svgs = n.querySelectorAll('svg');
    for (var i = 0; i < svgs.length; i++) if (isSlot(svgs[i].parentElement)) return svgs[i].parentElement;
    return null;
  }
  function openIcons(slot) {
    pop.innerHTML = '<div class="ve-pop-h">Выберите иконку</div><div class="ve-icons">' +
      Object.keys(ICONS).map(function (k) { return '<button type="button" title="' + k + '" data-ic="' + k + '">' + svgIcon(k, 26) + '<span>' + k + '</span></button>'; }).join('') + '</div>';
    pop.hidden = false;
    pop.querySelectorAll('[data-ic]').forEach(function (b) {
      b.onclick = function () { setIcon(slot, b.getAttribute('data-ic')); pop.hidden = true; };
    });
  }
  function setIcon(slot, name) {
    var r = rawOf(slot); if (!r) return;
    var old = slot.querySelector('svg'), w = old && parseInt(old.getAttribute('width'), 10) || 26;
    var html = svgIcon(name, w);
    slot.innerHTML = html; r.innerHTML = html;
    var card = slot.closest('[onclick]'), k = card && modalKeyOf(card);
    if (k) setArticleField(k, 'icon', html);
    markChanged();
  }
  q('[data-blk="icon"]').onclick = function () { var s = curBlock && iconSlot(curBlock); if (s) openIcons(s); };

  /* ---------- блоки ---------- */
  function uid() { return Date.now().toString(36).slice(-5); }
  function dataScript() { return [].find.call(rawDoc.querySelectorAll('script'), function (s) { return s.textContent.indexOf('const data = {') > -1; }); }
  function modalKeyOf(card) { var m = /openModal\('([^']+)'\)/.exec(card.getAttribute('onclick') || ''); return m && m[1]; }
  function cloneArticle(key) {
    var sc = dataScript(); if (!sc) return null;
    var t = sc.textContent, start = t.indexOf('\n  ' + key + ': {'); if (start < 0) return null;
    var end = t.indexOf('\n  }', start); if (end < 0) return null;
    var nk = key.replace(/_[a-z0-9]{5}$/, '') + '_' + uid();
    var entry = t.slice(start, end + 4).replace('\n  ' + key + ': {', '\n  ' + nk + ': {');
    sc.textContent = t.slice(0, end + 4) + ',' + entry + t.slice(end + 4);
    try { if (typeof data !== 'undefined' && data[key]) data[nk] = Object.assign({}, data[key]); } catch (e) {}
    return nk;
  }
  function setArticleField(key, field, val) {
    var sc = dataScript(); if (!sc) return;
    var t = sc.textContent, start = t.indexOf('\n  ' + key + ': {'); if (start < 0) return;
    var end = t.indexOf('\n  }', start); if (end < 0) return;
    var block = t.slice(start, end), re = new RegExp(field + ':`(?:\\\\[\\s\\S]|[^`\\\\])*`');
    if (!re.test(block)) return;
    block = block.replace(re, function () { return field + ':`' + escTpl(val) + '`'; });
    sc.textContent = t.slice(0, start) + block + t.slice(end);
    try { if (typeof data !== 'undefined' && data[key]) data[key][field] = val; } catch (e) {}
  }
  function blk(action) {
    var b = curBlock, r = b && rawOf(b); if (!b || !r) return;
    if (action === 'del') {
      if (!confirm('Удалить «' + (norm(b).slice(0, 60) || 'блок') + '…»?')) return;
      leavesOf(b).forEach(function (l) { dirty.delete(l); });
      b.remove(); r.remove(); hideTools(); markChanged(); return;
    }
    if (action === 'up' || action === 'down') {
      var ls = action === 'up' ? b.previousElementSibling : b.nextElementSibling;
      var rs = action === 'up' ? r.previousElementSibling : r.nextElementSibling;
      while (ls && ls.matches('script,style,#ve-bar,.ve-dlg')) ls = action === 'up' ? ls.previousElementSibling : ls.nextElementSibling;
      while (rs && rs.matches('script,style')) rs = action === 'up' ? rs.previousElementSibling : rs.nextElementSibling;
      if (!ls || !rs) { status('ok', action === 'up' ? 'Блок уже первый' : 'Блок уже последний'); return; }
      if (action === 'up') { ls.before(b); rs.before(r); } else { ls.after(b); rs.after(r); }
      b.scrollIntoView({ block: 'center', behavior: 'smooth' });
      markChanged(); return;
    }
    if (action === 'dup') {
      var lc = b.cloneNode(true), rc = r.cloneNode(true), sfx = '-' + uid();
      cleanClone(lc); cleanClone(rc);
      [[lc, rc]].forEach(function (pair) {
        pair.forEach(function (root) {
          [root].concat([].slice.call(root.querySelectorAll('[id]'))).forEach(function (n) { if (n.id) n.id += sfx; });
        });
      });
      var k = modalKeyOf(b);
      if (k) { var nk = cloneArticle(k); if (nk) { var oc = "openModal('" + nk + "')"; lc.setAttribute('onclick', oc); rc.setAttribute('onclick', oc); } }
      b.after(lc); r.after(rc);
      pairLeaves(lc, rc);
      markChanged();
      var first = lc.querySelector('[data-ve]') || (lc.hasAttribute('data-ve') ? lc : null);
      lc.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (first) setTimeout(function () { first.focus(); }, 300);
      status('pending', k ? 'Копия карточки со своей статьёй — поправьте текст' : 'Копия добавлена — поправьте текст');
      return;
    }
    if (action === 'target') openTarget(b, r);
  }
  q('.ve-blk').addEventListener('click', function (e) {
    var x = e.target.closest('button[data-blk]'); if (x && x.getAttribute('data-blk') !== 'icon') blk(x.getAttribute('data-blk'));
  });
  q('.ve-add').onchange = function () {
    var kind = this.value; this.value = '';
    var b = curBlock, r = b && rawOf(b); if (!b || !r || !ADD[kind]) return;
    var html = ADD[kind][1];
    var t1 = document.createElement('template'); t1.innerHTML = html;
    var ln = t1.content.firstElementChild;
    var t2 = rawDoc.createElement('template'); t2.innerHTML = html;
    var rn = t2.content.firstElementChild;
    if (b.matches('li')) { var wrapL = document.createElement('li'), wrapR = rawDoc.createElement('li'); wrapL.appendChild(ln); wrapR.appendChild(rn); ln = wrapL; rn = wrapR; }
    b.after(ln); r.after(rn);
    pairLeaves(ln, rn);
    markChanged();
    ln.scrollIntoView({ block: 'center', behavior: 'smooth' });
    var f = ln.querySelector('[data-ve]') || (ln.hasAttribute('data-ve') ? ln : null);
    if (f) setTimeout(function () { f.focus(); var s = getSelection(), rg = document.createRange(); rg.selectNodeContents(f); s.removeAllRanges(); s.addRange(rg); }, 300);
  };
  function openTarget(b, r) {
    var k = modalKeyOf(b), m = /(?:location\.href=|window\.open\()'([^']*)'/.exec(b.getAttribute('onclick') || '');
    pop.innerHTML = '<div class="ve-pop-h">Куда ведёт карточка</div>' +
      '<label class="ve-radio"><input type="radio" name="vet" value="a"' + (k ? ' checked' : '') + '> Открывает статью в окне</label>' +
      '<label class="ve-radio"><input type="radio" name="vet" value="u"' + (k ? '' : ' checked') + '> Переходит по адресу</label>' +
      '<input class="ve-url" placeholder="https://… или /anketa_nav/" value="' + esc(m ? m[1] : '') + '">' +
      '<div class="ve-pop-btns"><button type="button" class="ve-ok">Готово</button></div>';
    pop.hidden = false;
    pop.querySelector('.ve-ok').onclick = function () {
      var mode = pop.querySelector('input[name=vet]:checked').value, oc;
      if (mode === 'a') {
        var key = k || b.__veOldKey;
        if (!key) { var any = typeof data !== 'undefined' ? Object.keys(data)[0] : null; key = any && cloneArticle(any); }
        if (!key) { pop.hidden = true; return; }
        oc = "openModal('" + key + "')";
      } else {
        var u = pop.querySelector('.ve-url').value.trim().replace(/['"\\<>]/g, '');
        if (!u) return;
        if (k) b.__veOldKey = k;
        oc = /^https?:/.test(u) ? "window.open('" + u + "','_blank')" : "location.href='" + u + "'";
      }
      b.setAttribute('onclick', oc); r.setAttribute('onclick', oc);
      pop.hidden = true; markChanged(); onFocus(curLeaf || b);
    };
  }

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
            fixFonts(document.getElementById('mContent'));
            modalEdits[modalKey] = { title: document.getElementById('mTitle').textContent, sub: document.getElementById('mSub').textContent, content: document.getElementById('mContent').innerHTML };
            schedule();
          });
          el.addEventListener('keydown', keydown);
          el.addEventListener('paste', paste);
          el.addEventListener('focus', function () { onFocus(el); });
        }
      });
      return r;
    };
  }
  function escSingle(s) { return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' '); }
  function escTpl(s) { return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${'); }
  function applyModal(key, v) {
    var sc = dataScript();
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

  /* ---------- новые страницы ---------- */
  var TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' };
  function slugify(s) {
    return s.toLowerCase().split('').map(function (c) { return TR[c] !== undefined ? TR[c] : c; }).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  }
  var RESERVED = /^(admin|css|js|img|images|upload|bitrix|local|assets|fonts|anketa_nav)$/;
  function dialog(html) {
    var d = document.createElement('div');
    d.className = 've-dlg';
    d.innerHTML = '<div class="ve-dlg-box">' + html + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
    return d;
  }
  q('.ve-newpage').onclick = function () {
    var d = dialog(
      '<div class="ve-dlg-h">Новая страница</div>' +
      '<label>Название<input class="ve-np-title" placeholder="Например: Ретрит в Карелии"></label>' +
      '<label>Адрес<div class="ve-np-addr"><span>verniguru.ru/</span><input class="ve-np-slug" placeholder="retrit-v-karelii"></div></label>' +
      '<label>Короткое описание<input class="ve-np-desc" placeholder="Одна-две фразы под заголовком"></label>' +
      '<p class="ve-np-note">Страница появится в оформлении сайта: шапка с заголовком, раздел с карточкой и подпись внизу. Дальше её можно наполнять прямо на странице.</p>' +
      '<p class="ve-np-err"></p>' +
      '<div class="ve-pop-btns"><button type="button" class="ve-np-cancel">Отмена</button><button type="button" class="ve-np-ok">Создать</button></div>');
    var t = d.querySelector('.ve-np-title'), sl = d.querySelector('.ve-np-slug'), touchedSlug = false, err = d.querySelector('.ve-np-err');
    t.focus();
    t.oninput = function () { if (!touchedSlug) sl.value = slugify(t.value); };
    sl.oninput = function () { touchedSlug = true; };
    d.querySelector('.ve-np-cancel').onclick = function () { d.remove(); };
    d.querySelector('.ve-np-ok').onclick = async function () {
      var title = t.value.trim(), slug = slugify(sl.value || title), desc = d.querySelector('.ve-np-desc').value.trim();
      if (!title) { err.textContent = 'Напишите название страницы'; return; }
      if (!slug || RESERVED.test(slug)) { err.textContent = 'Придумайте другой адрес (латиницей)'; return; }
      if (PAGES.some(function (p) { return p.path === slug + '/index.html'; })) { err.textContent = 'Страница с таким адресом уже есть'; return; }
      this.disabled = true; err.textContent = 'Создаю…';
      try {
        try { await VE.getFile(slug + '/index.html'); err.textContent = 'Такой адрес уже занят — выберите другой'; this.disabled = false; return; } catch (e) { if (e.status !== 404) throw e; }
        var tpl = (await VE.getFile('anketa_nav/index.html')).text;
        await VE.putFile(slug + '/index.html', makePage(tpl, title, desc), null, 'Новая страница: ' + title);
        await addPage({ path: slug + '/index.html', title: title, custom: true });
        d.querySelector('.ve-dlg-box').innerHTML = '<div class="ve-dlg-h">Страница создана</div><p class="ve-np-note">Адрес: <b>verniguru.ru/' + esc(slug) + '/</b><br>Сайт публикует её около минуты — страница откроется сама.</p><p class="ve-np-err">Жду публикации…</p>';
        waitPage('/' + slug + '/', d.querySelector('.ve-np-err'));
      } catch (e) {
        this.disabled = false;
        err.textContent = e.status === 401 ? 'Вход устарел — нажмите «Выйти» и войдите снова' : 'Не получилось: ' + (e.message || e);
      }
    };
  };
  function makePage(tpl, title, desc) {
    var et = esc(title);
    var body =
      '<div class="wrapper">\n\n<!-- HERO -->\n<div class="hero">\n  <a href="../" class="hero-back">← На главную</a>\n' +
      '  <h1 class="hero-title">' + et + '</h1>\n' +
      '  <p class="hero-desc">' + esc(desc || 'Короткое описание страницы. Нажмите и напишите своё.') + '</p>\n</div>\n\n' +
      '<div class="section-label reveal">Раздел</div>\n\n' +
      '<div class="quest-card reveal">\n  <div class="quest-header">\n    <div class="quest-icon">\n      ' + svgIcon('Лотос', 26) + '\n    </div>\n' +
      '    <div class="quest-title-wrap">\n      <div class="quest-title">Заголовок карточки</div>\n      <div class="quest-sub">Подзаголовок карточки</div>\n    </div>\n  </div>\n\n' +
      '  <div class="quest-intro">\n    Текст карточки. Нажмите и напишите своё — например, о чём эта встреча, для кого она и что даст.\n  </div>\n\n' +
      '  <div class="quest-cta">\n    <a class="quest-cta-btn" href="https://t.me/youmasterlife" target="_blank" style="text-decoration:none">Записаться →</a>\n  </div>\n</div>\n\n' +
      '<div class="footer-note reveal">\n  <p>БлагоДарю за доверие 🤲🌞</p>\n  <span>Анастасия Вернигуру</span>\n</div>\n\n';
    var a = tpl.indexOf('<div class="wrapper">'), b = tpl.indexOf('</div><!-- /wrapper -->');
    var out = a > -1 && b > a ? tpl.slice(0, a) + body + tpl.slice(b) : tpl;
    out = out.replace(/<title>[^<]*<\/title>/g, function () { return '<title>' + et + ' — Анастасия Вернигуру</title>'; })
             .replace(/(<meta property="og:title" content=")[^"]*"/, function (m, p) { return p + et + '"'; });
    return out;
  }
  async function addPage(p) {
    var list, sha = null;
    try { var f = await VE.getFile('admin/pages.json'); list = JSON.parse(f.text); sha = f.sha; } catch (e) { if (e.status !== 404) throw e; list = PAGES.slice(); }
    list = list.filter(function (x) { return x.path !== p.path; }); list.push(p);
    await VE.putFile('admin/pages.json', JSON.stringify(list, null, 2) + '\n', sha, 'Список страниц: ' + p.title);
    PAGES = list; fillPages();
  }
  function waitPage(url, el, since) {
    since = since || Date.now();
    setTimeout(async function () {
      var ok = false;
      try { ok = (await fetch(url + '?ve=' + Date.now(), { cache: 'no-store' })).ok; } catch (e) {}
      if (ok) location.href = url;
      else if (Date.now() - since > 5 * 60 * 1000) el.innerHTML = 'Сайт публикует дольше обычного. <a href="' + url + '">Открыть страницу</a>';
      else waitPage(url, el, since);
    }, 8000);
  }
  q('.ve-delpage').onclick = async function () {
    var me = PAGES.find(function (p) { return p.path === path; });
    if (!me || !me.custom || !file) return;
    if (!confirm('Удалить страницу «' + me.title + '» целиком? Это нельзя отменить.')) return;
    try {
      status('saving', 'Удаляю страницу…');
      await VE.deleteFile(path, (await VE.getFile(path)).sha, 'Удалена страница: ' + me.title);
      var f = await VE.getFile('admin/pages.json'), list = JSON.parse(f.text).filter(function (x) { return x.path !== path; });
      await VE.putFile('admin/pages.json', JSON.stringify(list, null, 2) + '\n', f.sha, 'Список страниц: удалена ' + me.title);
      file = null; dirty.clear(); changed = false; unsent = false;
      location.href = VE.ROOT;
    } catch (e) { status('err', 'Не получилось удалить: ' + (e.message || e)); }
  };

  /* ---------- сохранение ---------- */
  function markChanged() { changed = true; schedule(); }
  function schedule() {
    status('pending', 'Есть изменения…');
    clearTimeout(timer);
    timer = setTimeout(function () { timer = null; save(); }, 1500);
  }
  var unsent = false;
  function build() {
    dirty.forEach(function (el) { el.__veRaw.innerHTML = el.innerHTML; });
    Object.keys(modalEdits).forEach(function (k) { applyModal(k, modalEdits[k]); });
    dirty.clear(); modalEdits = {}; changed = false;
    var src = file.text, i = src.search(/<html[\s>]/i), j = src.search(/<\/html>/i);
    return (i > -1 ? src.slice(0, i) : '<!DOCTYPE html>\n') + rawDoc.documentElement.outerHTML + (j > -1 ? src.slice(j + 7) : '\n');
  }
  async function save() {
    if (saving) { again = true; return; }
    if (!file || !dirty.size && !Object.keys(modalEdits).length && !unsent && !changed) return;
    saving = true; status('saving', 'Сохраняю…');
    var text = build(); unsent = true;
    var name = (PAGES.find(function (p) { return p.path === path; }) || { title: path }).title;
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
  function busy() { return saving || timer || unsent || changed || dirty.size || Object.keys(modalEdits).length; }

  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
