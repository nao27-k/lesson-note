// 入口ページ：URLの ?id=（と &d=）から、その会社のアプリのURLを組み立てる。
// 好きなURLへは飛ばさない（id と d の形だけを受け付ける）。
(function (root) {
  var ID = /^[A-Za-z0-9_-]{20,200}$/;
  var DOMAIN = /^[A-Za-z0-9-]{1,63}(\.[A-Za-z0-9-]{1,63})+$/;

  function parse(search) {
    var p = new URLSearchParams(search || '');
    var id = p.get('id') || '', d = p.get('d') || '';
    if (!ID.test(id) || (d && !DOMAIN.test(d))) return null;
    var app = d
      ? 'https://script.google.com/a/macros/' + d.toLowerCase() + '/s/' + id + '/exec'
      : 'https://script.google.com/macros/s/' + id + '/exec';
    p.set('go', '1');
    return { app: app, go: (new URLSearchParams(search || '')).get('go') === '1', saveSearch: '?' + p.toString() };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { parse: parse }; return; }

  var r = parse(root.location.search);
  var show = function (id) { root.document.getElementById(id).hidden = false; };
  if (!r) return show('bad');
  if (r.go) {
    show('going');
    root.document.getElementById('goLink').href = r.app;
    root.location.replace(r.app);
    return;
  }
  // ホーム画面に追加されるのは今のURL。次からはすぐアプリへ移るよう go=1 を付けておく。
  try { root.history.replaceState(null, '', r.saveSearch); } catch (e) {}
  root.document.getElementById('openLink').href = r.app;
  var ua = root.navigator.userAgent;
  show(/Android/i.test(ua) ? 'android' : 'iphone');
  if (/Line\/|FBAN|FBAV|Instagram/i.test(ua)) show('inapp');
  show('guide');
})(this);
