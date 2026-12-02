// Pristanak na kolačiće (Google Consent Mode v2), po vrstama kao na baneru (components/CookieBanner.vue):
// - Neophodni: uvek uključeni (pamte ovaj izbor);
// - Statistika: Google Analytics, kroz GTM;
// - Marketing: Meta Pixel (utils/metaPixel.ts) i Google Ads, kroz GTM.
//
// Dok posetilac ne klikne „Slažem se“, sve je isključeno: Google Analytics tada ne upisuje kolačiće i šalje samo
// anonimne signale bez ID-ja posetioca (Google od njih procenjuje brojke), a Meta Pixel se uopšte ne učitava
// (nema režim bez kolačića). Kvačice na baneru su unapred uključene, ali važe tek posle klika.
// Izbor se pamti u localStorage godinu dana, pa se pita ponovo; promena je u footeru („Podešavanja kolačića“).
// Vrsta koja se isključi briše svoje već upisane kolačiće.

export type Consent = { analytics: boolean; marketing: boolean }

const STORAGE_KEY = 'aciko-consent'
const MAX_AGE = 365 * 24 * 60 * 60 * 1000 // godinu dana

const COOKIES = {
  analytics: /^(_ga|_gid|_gat)/,
  marketing: /^(_gcl|_fbp|_fbc)/,
}

const signal = (on: boolean) => (on ? 'granted' : 'denied')

/** Stanje za `gtag('consent', …)`: kolačići za analitiku, kolačići za oglase, slanje podataka u oglase, personalizacija. */
export const consentState = (consent: Consent) => ({
  analytics_storage: signal(consent.analytics),
  ad_storage: signal(consent.marketing),
  ad_user_data: signal(consent.marketing),
  ad_personalization: signal(consent.marketing),
})

/**
 * Sačuvan izbor, ako ga ima i nije stariji od godinu dana. Zapis iz vremena pre podele na vrste
 * (`choice: 'granted' | 'denied'`, do decembra 2026) važi za obe vrste. Isto pravilo ima i `savedConsentJs`.
 */
export function readConsent(): Consent | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as {
      choice?: string
      analytics?: unknown
      marketing?: unknown
      at?: number
    } | null
    if (!saved || Date.now() - (saved.at ?? 0) > MAX_AGE) return null
    if (saved.choice === 'granted') return { analytics: true, marketing: true }
    if (saved.choice === 'denied') return { analytics: false, marketing: false }
    if (typeof saved.analytics !== 'boolean' || typeof saved.marketing !== 'boolean') return null
    return { analytics: saved.analytics, marketing: saved.marketing }
  } catch {
    return null // privatni prozor ili blokiran storage: baner se pojavljuje, izbor važi do kraja posete
  }
}

export function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...consent, at: Date.now() }))
  } catch {}
}

/** Briše kolačiće isključenih vrsta: Google Analytics (statistika), Google Ads i Meta Pixel (marketing). */
export function clearTrackingCookies(consent: Consent) {
  const patterns = (Object.keys(COOKIES) as (keyof Consent)[]).filter((type) => !consent[type]).map((type) => COOKIES[type])
  if (!patterns.length) return
  const host = location.hostname
  const domains = ['', host, `.${host.replace(/^www\./, '')}`]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]?.trim() ?? ''
    if (!patterns.some((pattern) => pattern.test(name))) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`
    }
  }
}

/** JS izraz za skripte u <head>-u: sačuvan izbor `{ analytics, marketing }`, bez izbora sve `false` (kao readConsent). */
export const savedConsentJs = `(function () {
  var none = { analytics: false, marketing: false };
  try {
    var saved = JSON.parse(localStorage.getItem('${STORAGE_KEY}') || 'null');
    if (!saved || Date.now() - (saved.at || 0) > ${MAX_AGE}) return none;
    if (saved.choice === 'granted') return { analytics: true, marketing: true };
    if (saved.analytics === true || saved.marketing === true) {
      return { analytics: saved.analytics === true, marketing: saved.marketing === true };
    }
  } catch (e) {}
  return none;
})()`

/**
 * Skripta za <head>, pre GTM-a (app.vue): pravi dataLayer i gtag i postavlja podrazumevani pristanak iz sačuvanog
 * izbora — mora pre GTM-a, da Google tag od prvog trenutka zna da li sme da upisuje kolačiće.
 */
export const consentBootScript = () => `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
(function () {
  var c = ${savedConsentJs};
  var a = c.analytics ? 'granted' : 'denied';
  var m = c.marketing ? 'granted' : 'denied';
  gtag('consent', 'default', { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m, wait_for_update: 500 });
  gtag('set', 'ads_data_redaction', true);
})();
gtag('js', new Date());`
