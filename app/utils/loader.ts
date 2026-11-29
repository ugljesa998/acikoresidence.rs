// Uvodna maska pri učitavanju sajta (components/SiteLoader.vue) — skripta koja njome upravlja.
//
// Ide u <head> kao prva skripta (app.vue), pa se izvrši pre nego što browser išta nacrta:
// 1. Na <html> stavi `is-loading` — tek tada se maska vidi, a ulazne animacije stranice čekaju (CSS u SiteLoader.vue).
//    Bez JavaScript-a (i za botove koji ga ne izvršavaju) klase nema, pa nema ni maske: sadržaj se vidi odmah.
// 2. Čeka glavnu sliku stranice (`img[fetchpriority="high"]`: hero na početnoj, strana kataloga na stanu) da se
//    učita i dekodira, pa stavi `is-loaded`: maska se podiže, a animacije kreću baš tada, preko već učitane slike.
// 3. Maska stoji bar MIN ms (da se logo stigne videti), a najduže MAX ms — i kad mreža kasni, posetilac ne čeka
//    dalje (ispod je tada mutna mala verzija slike, vidi HeroSection.vue).
//    LCP (brzina za Google/PageSpeed) je naslov na početnoj; on se iscrtava odmah, ispod maske, pa ga maska ne
//    usporava (izmereno u Chrome-u: 0,11 s sa maskom, 0,13 s bez). Zato naslov ne sme da čeka masku (SiteLoader.vue).
//    U DevTools → Performance se vide oznake loader:image / loader:timeout (zašto se podigla) i loader:lift.
// Samo prvo učitavanje u sesiji (sessionStorage): posle toga su slike u kešu, pa maska ne treba.
// Prelaz unutar sajta (klik na link) ne učitava stranicu ponovo, pa ni masku.

const MIN = 1000
const MAX = 2000
const EXIT = 1200 // koliko traje podizanje maske (mora da bude ≥ tranzicije u SiteLoader.vue)
const SESSION_KEY = 'aciko-intro'

export const loaderBootScript = () => `(function () {
  var d = document.documentElement, done = false, start = Date.now();
  // Pretraživači (Google, Bing, Yandex…) ne dobijaju masku: snimak stranice u Search Console-u da bude sajt, ne logo
  if (/bot|crawl|spider|slurp|Google-InspectionTool/i.test(navigator.userAgent)) return;
  try {
    if (sessionStorage.getItem('${SESSION_KEY}') === '1') return;
    sessionStorage.setItem('${SESSION_KEY}', '1');
  } catch (e) {}
  d.classList.add('is-loading');
  function finish(why) {
    if (done) return;
    done = true;
    performance.mark('loader:' + why);
    setTimeout(function () {
      d.classList.add('is-loaded');
      performance.mark('loader:lift');
      setTimeout(function () { d.classList.remove('is-loading', 'is-loaded'); }, ${EXIT});
    }, Math.max(0, ${MIN} - (Date.now() - start)));
  }
  setTimeout(function () { finish('timeout'); }, ${MAX});
  function watch() {
    var img = document.querySelector('img[fetchpriority="high"]');
    if (!img) return finish('no-image');
    performance.mark('loader:watch');
    var ready = function () {
      var ok = function () { finish('image'); };
      img.decode ? img.decode().then(ok, ok) : ok();
    };
    if (img.complete) return ready();
    img.addEventListener('load', ready);
    img.addEventListener('error', function () { finish('error'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
})();`
