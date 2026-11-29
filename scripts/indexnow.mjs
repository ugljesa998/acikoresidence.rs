// Javlja Bing-u, Yandex-u, Seznam-u i ostalim IndexNow pretraživačima da su stranice sajta nove ili izmenjene,
// pa ih obiđu za nekoliko sati umesto za nekoliko nedelja. Bing je bitan i za AI: ChatGPT pretraga i Copilot
// koriste njegov indeks, a Yandex koriste ruski korisnici.
//
// Pokreće se POSLE objave nove verzije sajta (kad je promenjeno stanje stanova, tekst, cene…):
//   npm run indexnow
//
// Šalje sve adrese iz živog https://acikoresidence.rs/sitemap.xml. Ključ je u public/<ključ>.txt — pretraživač
// ga proverava na sajtu da potvrdi da smo vlasnici, pa taj fajl mora biti objavljen pre prvog slanja.

const SITE = 'https://acikoresidence.rs'
const KEY = 'e925a9289d2323fb6433e3125a4f40fe'

const sitemap = await fetch(`${SITE}/sitemap.xml`).then((r) => {
  if (!r.ok) throw new Error(`sitemap.xml: HTTP ${r.status}`)
  return r.text()
})
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'))

const keyCheck = await fetch(`${SITE}/${KEY}.txt`)
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) {
  throw new Error(`${SITE}/${KEY}.txt nije dostupan — prvo objavite sajt sa tim fajlom.`)
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
})

// 200 = primljeno, 202 = primljeno, ključ se još proverava
console.log(`IndexNow: poslato ${urlList.length} adresa → HTTP ${res.status} ${res.statusText}`)
if (res.status >= 400) {
  console.log(await res.text())
  process.exit(1)
}
