/**
 * JJV SOLUTIONS - Tema día / noche / sistema
 * Se carga en <head> (sin defer) para aplicar el tema antes del primer render
 * y evitar el parpadeo de color. La preferencia se guarda en localStorage.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'jjv-theme';
  var MODES = ['light', 'dark', 'system'];
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function getStored() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return MODES.indexOf(v) !== -1 ? v : 'system';
    } catch (e) {
      return 'system';
    }
  }

  function apply(mode) {
    var dark = mode === 'dark' || (mode === 'system' && media.matches);
    root.classList.toggle('dark', dark);
    root.classList.toggle('light', !dark);
    root.setAttribute('data-theme', mode);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1415' : '#f7fafa');
  }

  var current = getStored();
  apply(current);

  function setMode(mode) {
    current = mode;
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) { /* almacenamiento no disponible */ }
    root.classList.add('theme-anim');
    apply(mode);
    window.setTimeout(function () { root.classList.remove('theme-anim'); }, 300);
    updateButtons();
  }

  // Si el sistema cambia mientras está en modo "sistema", se actualiza solo
  var onSystemChange = function () { if (current === 'system') apply('system'); };
  if (media.addEventListener) media.addEventListener('change', onSystemChange);
  else if (media.addListener) media.addListener(onSystemChange);

  // Sincroniza entre pestañas
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) {
      current = getStored();
      apply(current);
      updateButtons();
    }
  });

  var OPTIONS = [
    { mode: 'light', icon: 'light_mode', label: 'Tema claro' },
    { mode: 'dark', icon: 'dark_mode', label: 'Tema oscuro' },
    { mode: 'system', icon: 'computer', label: 'Usar tema del sistema' }
  ];

  var buttons = [];

  function updateButtons() {
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === current));
    });
  }

  function buildSwitch() {
    var group = document.createElement('div');
    group.className = 'theme-switch';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Tema de color');

    OPTIONS.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-mode', opt.mode);
      btn.setAttribute('aria-label', opt.label);
      btn.title = opt.label;
      var icon = document.createElement('span');
      icon.className = 'material-symbols-outlined';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = opt.icon;
      btn.appendChild(icon);
      btn.addEventListener('click', function () { setMode(opt.mode); });
      buttons.push(btn);
      group.appendChild(btn);
    });
    return group;
  }

  function init() {
    var menuBtn = document.getElementById('mobile-menu-btn');
    if (!menuBtn || !menuBtn.parentNode) return;
    // Antes del botón de menú móvil, dentro del contenedor de acciones del header
    menuBtn.parentNode.insertBefore(buildSwitch(), menuBtn.parentNode.firstChild);
    updateButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
