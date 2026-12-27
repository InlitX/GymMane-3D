(function () {
  var root = document.documentElement;
  var stage = document.getElementById('stage');
  var lang = null;
  try { lang = localStorage.getItem('gm-lang'); } catch (e) {}
  if (lang !== 'es' && lang !== 'en') lang = (navigator.language || 'en').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';

  function apply() {
    root.lang = lang;
    document.querySelector('meta[name="description"]').content = root.getAttribute('data-desc-' + lang);
    document.querySelectorAll('[data-l]').forEach(function (el) { el.hidden = el.dataset.l !== lang; });
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
  }

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.dataset.lang;
      try { localStorage.setItem('gm-lang', lang); } catch (e) {}
      apply();
    });
  });

  document.getElementById('open3d').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.title = 'GymMane 3D';
    f.src = 'library/viewer/index.html?l=' + lang;
    stage.replaceChildren(f);
  });

  apply();
})();
