<script setup lang="ts">
import { contact } from '~/data/contact'
import { site } from '~/data/site'

// Politika privatnosti (tamna stranica, kao /stanovi): koje podatke sajt prikuplja (upit, novosti, upit iz Meta
// oglasa), kolačići po vrstama kao na baneru (components/CookieBanner.vue, utils/consent.ts), ko još ima pristup,
// koliko se čuva i prava posetioca. Link na nju je u baneru za kolačiće, u footeru i u Meta formama za upit
// (Meta za njih traži adresu politike privatnosti). Tekst je u i18n/locales/*.json (privacy).
const UPDATED = '2026-12-02' // menjati kad se tekst promeni

const { t, tm, rt, localeProperties } = useI18n()
const localePath = useLocalePath()

type Message = Parameters<typeof rt>[0]

const params = {
  email: contact.email,
  address: `${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
}

const sections = computed(() =>
  (tm('privacy.sections') as unknown as { title: Message; items: Message[] }[]).map((section) => ({
    title: rt(section.title),
    items: section.items.map((item) => rt(item, params)),
  })),
)

const updated = computed(() =>
  new Intl.DateTimeFormat(localeProperties.value.language, { dateStyle: 'long' }).format(new Date(UPDATED)),
)

useSeoMeta({
  title: () => t('privacy.metaTitle'),
  description: () => t('privacy.metaDescription'),
  ogTitle: () => t('privacy.metaTitle'),
  ogDescription: () => t('privacy.metaDescription'),
})
</script>

<template>
  <div class="page">
    <header class="page__head">
      <div class="container">
        <NuxtLink :to="localePath('/')" class="page__back">
          <UiIcon name="arrow" />
          {{ t('apartments.page.back') }}
        </NuxtLink>

        <h1 class="page__title">{{ t('privacy.title') }}</h1>

        <div class="page__intro">
          <p class="page__lead">{{ t('privacy.intro') }}</p>
          <p class="page__updated">{{ t('privacy.updated', { date: updated }) }}</p>
        </div>
      </div>
    </header>

    <div class="container">
      <div class="policy">
        <section v-for="section in sections" :key="section.title" class="policy__section">
          <h2 class="policy__title">{{ section.title }}</h2>
          <ul class="policy__list">
            <li v-for="item in section.items" :key="item">{{ item }}</li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding-bottom: clamp(64px, 7vw, 112px);
  background: var(--color-bg-inverse);
  color: var(--color-text-inverse);
  font-family: var(--font-grotesk);
}

/* Vrh: header je preko njega providan, kao na početnoj */
.page__head {
  padding-top: calc(var(--header-h) + clamp(32px, 5vw, 80px));
}

.page__back {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  font-weight: var(--weight-medium);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--color-text-inverse-soft);
  transition: color var(--duration-fast) var(--ease-out);
}

.page__back:hover {
  color: var(--color-text-inverse);
}

.page__back .ui-icon {
  width: 16px;
  height: 16px;
  color: var(--color-accent);
  transform: rotate(180deg);
}

/* Naslov: širok i tanak kao na /stanovi, malo manji (ruski naziv je dugačka reč) */
.page__title {
  margin-top: clamp(20px, 2.4vw, 36px);
  font-size: clamp(34px, 5vw, 84px);
  font-weight: 300;
  font-stretch: var(--stretch-wide);
  line-height: 1;
  letter-spacing: -0.035em;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.page__intro {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px 40px;
  margin-top: clamp(28px, 3.4vw, 48px);
  padding-top: 20px;
  border-top: 1px solid var(--color-line-inverse);
}

.page__lead {
  max-width: 34em;
  font-size: 15.5px;
  line-height: 1.65;
  color: var(--color-text-inverse-soft);
}

.page__updated {
  font-size: 12px;
  font-weight: var(--weight-medium);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--color-text-inverse-muted);
}

/* Odeljci: naslov levo, tekst desno (na telefonu jedno ispod drugog), odvojeni tankim linijama */
.policy {
  margin-top: clamp(40px, 5vw, 72px);
  border-top: 1px solid var(--color-line-inverse);
}

.policy__section {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: 12px clamp(32px, 4vw, 72px);
  padding-block: clamp(24px, 3vw, 40px);
  border-bottom: 1px solid var(--color-line-inverse);
}

.policy__title {
  font-family: var(--font-display);
  font-size: clamp(22px, 2vw, 30px);
  font-weight: var(--weight-regular);
  line-height: 1.2;
  letter-spacing: var(--tracking-display);
}

.policy__list {
  display: grid;
  gap: 12px;
  max-width: 44em;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 15.5px;
  line-height: 1.7;
  color: var(--color-text-inverse-soft);
}

.policy__list li {
  position: relative;
  padding-left: 22px;
}

.policy__list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.8em;
  width: 10px;
  height: 1px;
  background: var(--color-accent);
}

@media (max-width: 760px) {
  .policy__section {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
