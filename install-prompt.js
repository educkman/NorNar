/* "Add to Home Screen" button. Add before </body>:
     <script src="install-prompt.js"></script>
   In <head> (paths relative to your page):
     <link rel="apple-touch-icon" href="icon-180.png">
     <link rel="manifest" href="manifest.json">
   manifest.json (Android needs it for the one-tap install):
     { "name": "My App", "short_name": "App", "start_url": ".", "display": "standalone",
       "icons": [ { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
                  { "src": "icon-512.png", "sizes": "512x512", "type": "image/png" } ] }
   Optional: <script src="install-prompt.js" data-has-saves></script> warns players to export saves.
*/
(function () {
  var script = document.currentScript;
  var hasSaves = script && script.hasAttribute('data-has-saves');
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Snapchat/.test(ua);
  var installed = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  if (installed) return;

  var TEXT = {
    en: { button: 'Add to Home Screen', title: 'Play without the address bar', close: 'Continue in browser',
          steps: ['Tap Share (it may be under the ··· button).', 'Choose Add to Home Screen.', 'Keep Open as Web App on, then tap Add.'],
          inApp: 'First open this page in Safari (use the menu in this app).',
          saves: 'Already played? Export your save first. It may not follow along.' },
    nb: { button: 'Legg til på Hjem-skjermen', title: 'Bruk uten adressefelt', close: 'Fortsett i nettleseren',
          steps: ['Trykk på Del (kan ligge under ···).', 'Velg Legg til på Hjem-skjerm.', 'La Åpne som nettapp være på, og trykk Legg til.'],
          inApp: 'Åpne først siden i Safari (bruk menyen i denne appen).',
          saves: 'Har du spilt før? Eksporter lagringen først. Den blir ikke alltid med.' },
    sv: { button: 'Lägg till på hemskärmen', title: 'Kör utan adressfält', close: 'Fortsätt i webbläsaren',
          steps: ['Tryck på Dela (kan ligga under ···).', 'Välj Lägg till på hemskärmen.', 'Låt Öppna som webbapp vara på och tryck på Lägg till.'],
          inApp: 'Öppna först sidan i Safari (via menyn i den här appen).',
          saves: 'Har du redan spelat? Exportera sparfilen först. Den följer inte alltid med.' }
  };
  var lang = (document.documentElement.lang || navigator.language || 'en').slice(0, 2);
  var t = TEXT[lang === 'no' || lang === 'nn' ? 'nb' : lang] || TEXT.en;

  var deferred = null, button = null;

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text) e.textContent = text;
    return e;
  }

  function showGuide() {
    var back = el('div', 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif');
    var card = el('div', 'background:#141d2b;color:#f2f5f8;border:1px solid #3b4d68;border-radius:20px;padding:24px;max-width:360px;width:100%;max-height:100%;overflow:auto;text-align:left');
    var icon = document.querySelector('link[rel="apple-touch-icon"]');
    if (icon) {
      var img = el('img', 'width:64px;height:64px;border-radius:14px');
      img.src = icon.href; img.alt = '';
      card.appendChild(img);
    }
    card.appendChild(el('h2', 'margin:12px 0;font-size:22px', t.title));
    if (inApp) card.appendChild(el('p', 'color:#f9d77a', t.inApp));
    var list = el('ol', 'margin:0 0 18px;padding-left:22px;line-height:1.6');
    t.steps.forEach(function (s) { list.appendChild(el('li', '', s)); });
    card.appendChild(list);
    if (hasSaves) card.appendChild(el('p', 'color:#b8c4d4;font-size:14px', t.saves));
    var close = el('button', 'width:100%;padding:14px;border:0;border-radius:10px;background:#f9d77a;color:#111;font-weight:700;font-size:16px', t.close);
    close.onclick = function () { back.remove(); };
    card.appendChild(close);
    back.appendChild(card);
    back.onclick = function (e) { if (e.target === back) back.remove(); };
    document.body.appendChild(back);
  }

  function addButton() {
    if (button) return;
    // Uses your own <button id="install-btn" hidden> if the page has one.
    button = document.getElementById('install-btn');
    if (button) button.hidden = false;
    else {
      button = el('button', 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483646;padding:12px 18px;border:0;border-radius:999px;background:#f9d77a;color:#111;font:700 15px system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.4)', t.button);
      document.body.appendChild(button);
    }
    button.addEventListener('click', function () {
      if (deferred) { deferred.prompt(); deferred = null; }
      else showGuide();
    });
  }

  // Android / desktop Chrome: real install dialog.
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; addButton(); });
  addEventListener('appinstalled', function () { if (button) button.hidden = true, button.style.display = 'none'; });
  // iPhone / iPad: no install API, so show the tutorial.
  if (isIOS) addButton();
})();
