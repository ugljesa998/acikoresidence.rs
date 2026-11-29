import { site } from '../../app/data/site'

// www.acikoresidence.rs → acikoresidence.rs, trajno (301).
// Bez ovoga je ista stranica dostupna na dve adrese (www i bez www), pa Google deli „glasove“ između njih.
// canonical u <head> već kaže koja je prava, ali 301 je jači signal i spaja i linkove koje drugi sajtovi
// postave sa www. Preusmeravanje http → https radi hosting (proxy ispred aplikacije).

const canonicalHost = new URL(site.url).host

export default defineEventHandler((event) => {
  const host = getRequestHost(event, { xForwardedHost: true })
  if (host === `www.${canonicalHost}`) {
    return sendRedirect(event, `${site.url}${event.path}`, 301)
  }
})
