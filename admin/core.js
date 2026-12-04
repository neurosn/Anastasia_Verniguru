/* Общие функции редактора: ключ доступа, шифрование, запись файлов сайта */
(function () {
  'use strict';
  var OWNER = 'neurosn', REPO = 'Anastasia_Verniguru', BRANCH = 'main';
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var enc = new TextEncoder(), dec = new TextDecoder();
  var ROOT = (document.currentScript && new URL('../', document.currentScript.src).href) || (location.origin + '/');

  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { var bin = atob(s.replace(/\s/g, '')), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  async function loadVault() {
    var remote = null, local = null;
    try { var r = await fetch(ROOT + 'admin/vault.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) remote = await r.json(); } catch (e) {}
    try { local = JSON.parse(localStorage.getItem('ve-vault') || 'null'); } catch (e) {}
    if (remote && remote.token) return remote;
    if (local && remote && local.verifier === remote.verifier && local.token) return local;
    return remote || local;
  }
  async function deriveKey(vault, login, password) {
    var salt = new Uint8Array([].concat(Array.from(unb64(vault.salt)), Array.from(enc.encode(login))));
    var base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    var bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: vault.iter }, base, 512));
    var ok = login === vault.login && hex(await crypto.subtle.digest('SHA-256', bits.slice(32))) === vault.verifier;
    if (!ok) return null;
    return crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  }
  async function encryptStr(key, t) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(t)));
    return { iv: b64(iv), ct: b64(ct) };
  }
  async function decryptStr(key, o) {
    return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct)));
  }

  function token() { return sessionStorage.getItem('ve-tok'); }
  async function gh(path, opt, tok) {
    opt = opt || {};
    var r = await fetch(API + path, {
      method: opt.method || 'GET', cache: 'no-store',
      headers: Object.assign({ 'Authorization': 'Bearer ' + (tok || token()), 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opt.body ? { 'Content-Type': 'application/json' } : {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (!r.ok) { var m = ''; try { m = (await r.json()).message; } catch (x) {} var e = new Error(m || ('Ошибка ' + r.status)); e.status = r.status; throw e; }
    return r.json();
  }
  async function getFile(path, tok) {
    var j = await gh('/contents/' + encodeURI(path) + '?ref=' + BRANCH, null, tok);
    return { sha: j.sha, text: dec.decode(unb64(j.content)) };
  }
  async function putFile(path, text, sha, message, tok) {
    var body = { message: message, content: b64(enc.encode(text)), branch: BRANCH };
    if (sha) body.sha = sha;
    return (await gh('/contents/' + encodeURI(path), { method: 'PUT', body: body }, tok)).content.sha;
  }

  async function deleteFile(path, sha, message, tok) {
    return gh('/contents/' + encodeURI(path), { method: 'DELETE', body: { message: message, sha: sha, branch: BRANCH } }, tok);
  }
  window.VE = { deleteFile: deleteFile, ROOT: ROOT, loadVault: loadVault, deriveKey: deriveKey, encryptStr: encryptStr, decryptStr: decryptStr, gh: gh, getFile: getFile, putFile: putFile, token: token };
})();
