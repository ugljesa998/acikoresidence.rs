import type { Consent } from '~/utils/consent'

// Stanje banera za kolačiće (components/CookieBanner.vue) i dugmeta „Podešavanja kolačića“ u footeru.
// Pravila i čuvanje izbora: utils/consent.ts.
export function useConsent() {
  const consent = useState<Consent | null>('consent', () => null)
  const open = useState('consent-open', () => false)

  /** Pri učitavanju (samo u browseru): baner se otvara ako izbora još nema. */
  function init() {
    consent.value = readConsent()
    if (!consent.value) open.value = true
  }

  /** „Slažem se“: čuva kvačice sa banera i odmah ih primenjuje. */
  function save(next: Consent) {
    consent.value = next
    open.value = false
    saveConsent(next)
    const w = window as typeof window & {
      gtag?: (...args: unknown[]) => void
      fbq?: (...args: unknown[]) => void
      loadMetaPixel?: () => void
    }
    w.gtag?.('consent', 'update', consentState(next))
    // Meta Pixel: učitava se tek sad (ako već nije), a ako je bio učitan pa se marketing isključi, prestaje da šalje
    w.fbq?.('consent', next.marketing ? 'grant' : 'revoke')
    if (next.marketing) w.loadMetaPixel?.()
    clearTrackingCookies(next)
  }

  return {
    consent,
    open,
    init,
    save,
    reopen: () => (open.value = true),
  }
}
