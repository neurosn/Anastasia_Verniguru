/* Подключает режим редактирования, только если редактор вошёл через /admin/.
   Для обычных посетителей ничего не делает. */
(function () {
  try { if (!sessionStorage.getItem('ve-tok')) return; } catch (e) { return; }
  var v = '?v=' + Date.now(); var base = (document.currentScript && document.currentScript.src || '/admin/edit.js').replace(/edit\.js.*$/, '');
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'editor.css' + v; document.head.appendChild(css);
  function load(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb; document.head.appendChild(s); }
  load(base + 'core.js' + v, function () { load(base + 'editor.js' + v); });
})();
