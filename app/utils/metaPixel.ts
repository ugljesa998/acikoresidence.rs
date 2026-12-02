// Meta Pixel (oglasi na Facebook-u i Instagram-u), ID je u app/data/site.ts.
//
// Skripta u <head>-u (app.vue) odmah pravi `fbq` i stavlja u red `init` i PageView, ali Meta-in kod (fbevents.js)
// učitava tek uz pristanak na „Marketing“ kolačiće: posle učitavanja stranice ako ga je posetilac već dao, ili u
// trenutku kad klikne „Slažem se“ sa tom kvačicom (composables/useConsent.ts poziva `loadMetaPixel`). Do tada
// događaji čekaju u redu i ništa ne ide ka Meta-i; bez te kvačice se nikad ne pošalju.
// PageView pri prelasku na drugu stranicu (Nuxt menja adresu bez ponovnog učitavanja) Meta-in kod šalje sam.
// Događaji sa sajta (upit → Lead, klik na poziv ili poruku → Contact): composables/useTrack.ts.
//
// Razlike od Meta-inog koda za kopiranje (Events Manager): fbevents.js se učitava tek uz pristanak (gore); nema
// <noscript> slike, jer bi slala PageView bez pristanka; `autoConfig` je isključen, pa Meta sama ne šalje događaje
// za klikove na dugmad (SubscribedButtonClick) i ne pogađa upite — broje se samo naši Lead i Contact.

import { savedConsentJs } from './consent'

const SRC = 'https://connect.facebook.net/en_US/fbevents.js'

export const metaPixelBootScript = (pixelId: string) => `!function (w) {
  if (w.fbq) return;
  var n = w.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if (!w._fbq) w._fbq = n;
  n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
}(window);
fbq('set', 'autoConfig', false, '${pixelId}');
fbq('init', '${pixelId}');
fbq('track', 'PageView');
window.loadMetaPixel = function () {
  if (window.metaPixelRequested) return;
  window.metaPixelRequested = true;
  var s = document.createElement('script');
  s.async = true;
  s.src = '${SRC}';
  document.head.appendChild(s);
};
if (${savedConsentJs}.marketing) {
  if (document.readyState === 'complete') loadMetaPixel();
  else window.addEventListener('load', loadMetaPixel);
}`
