<script setup lang="ts">
// Baner za kolačiće: naslov, kratko objašnjenje sa linkom na Politiku privatnosti, tri vrste kolačića
// (Neophodni uvek uključeni; Statistika i Marketing unapred čekirani, posetilac ih može isključiti) i jedno
// dugme „Slažem se“ koje čuva izbor. Do klika se ništa ne učitava. Šta koja vrsta uključuje: utils/consent.ts.
// Pojavljuje se dok posetilac ne izabere (ponovo posle godinu dana, ili na „Podešavanja kolačića“ u footeru,
// tada sa sačuvanim kvačicama).
// Računar: svetla kartica dole levo. Tablet: panel preko cele širine (tekst levo, kvačice i dugme desno).
// Telefon: sve jedno ispod drugog. Na tabletu i telefonu prekriva donju traku sa kontaktom.
const { t } = useI18n()
const localePath = useLocalePath()
const { consent, open, init, save } = useConsent()

const analytics = ref(true)
const marketing = ref(true)

// Pri otvaranju kvačice pokazuju sačuvan izbor (bez izbora: sve čekirano)
watch(open, (isOpen) => {
  if (!isOpen) return
  analytics.value = consent.value?.analytics ?? true
  marketing.value = consent.value?.marketing ?? true
})

onMounted(init)
</script>

<template>
  <Transition name="consent">
    <section v-if="open" class="consent" aria-labelledby="consent-title">
      <h2 id="consent-title" class="consent__title">{{ t('consent.title') }}</h2>

      <i18n-t keypath="consent.text" tag="p" class="consent__text" scope="global">
        <template #link>
          <NuxtLink :to="localePath('/politika-privatnosti')" class="consent__link">{{ t('privacy.title') }}</NuxtLink>
        </template>
      </i18n-t>

      <fieldset class="consent__types">
        <legend class="visually-hidden">{{ t('consent.types') }}</legend>
        <label class="consent__type">
          <input type="checkbox" checked disabled />
          <span>{{ t('consent.necessary') }}</span>
        </label>
        <label class="consent__type">
          <input v-model="analytics" type="checkbox" />
          <span>{{ t('consent.analytics') }}</span>
        </label>
        <label class="consent__type">
          <input v-model="marketing" type="checkbox" />
          <span>{{ t('consent.marketing') }}</span>
        </label>
      </fieldset>

      <button type="button" class="consent__save" @click="save({ analytics, marketing })">
        {{ t('consent.save') }}
      </button>
    </section>
  </Transition>
</template>

<style scoped>
.consent {
  position: fixed;
  left: clamp(16px, 2vw, 28px);
  bottom: clamp(16px, 2vw, 28px);
  z-index: var(--z-consent);
  width: min(460px, calc(100vw - 32px));
  padding: 26px 24px 24px;
  border: 1px solid var(--color-line-strong);
  background: var(--color-bg);
  box-shadow: var(--shadow-pop);
  color: var(--color-text);
  font-family: var(--font-grotesk);
}

.consent__title {
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: var(--weight-regular);
  line-height: 1.15;
  letter-spacing: var(--tracking-display);
}

.consent__text {
  margin-top: 10px;
  font-size: var(--text-md);
  line-height: 1.55;
  color: var(--color-text-soft);
  text-wrap: pretty;
}

.consent__link {
  color: var(--color-text);
  text-decoration: underline;
  text-decoration-color: var(--color-line-strong);
  text-underline-offset: 3px;
  transition: text-decoration-color var(--duration-fast) var(--ease-out);
}

.consent__link:hover {
  text-decoration-color: currentColor;
}

/* Tri kvačice u jednom redu; „Neophodni“ je stalno uključen i zato bleđi */
.consent__types {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  margin: 18px 0 0;
  padding: 0;
  border: 0;
}

.consent__type {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: var(--text-md);
  font-weight: var(--weight-medium);
  cursor: pointer;
}

.consent__type input {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--color-text);
  cursor: pointer;
}

.consent__type:has(input:disabled) {
  color: var(--color-text-soft);
  cursor: default;
}

.consent__type input:disabled {
  cursor: default;
}

/* Jedno dugme preko cele širine, crveno kao ostala glavna dugmad */
.consent__save {
  width: 100%;
  height: 48px;
  margin-top: 20px;
  padding-inline: 16px;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-accent);
  color: var(--color-text-inverse);
  font-family: inherit;
  font-size: 12px;
  font-weight: var(--weight-semibold);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-out);
}

.consent__save:hover {
  background: var(--color-accent-hover);
}

.consent-enter-active,
.consent-leave-active {
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

.consent-enter-from,
.consent-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

/* Tablet (tu je i donja traka sa kontaktom): panel preko cele širine, naslov i tekst levo, kvačice i dugme desno */
@media (max-width: 1080px) {
  .consent {
    inset: auto 0 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
    grid-template-areas:
      'title types'
      'text save';
    align-items: end;
    gap: 10px 48px;
    width: auto;
    padding: 22px var(--gutter) max(22px, env(safe-area-inset-bottom));
    border-width: 1px 0 0;
  }

  .consent__title {
    grid-area: title;
  }

  .consent__text {
    grid-area: text;
    margin-top: 0;
  }

  .consent__types {
    grid-area: types;
    margin-top: 0;
  }

  .consent__save {
    grid-area: save;
    margin-top: 0;
  }
}

/* Telefon: sve jedno ispod drugog, dugme preko cele širine */
@media (max-width: 640px) {
  .consent {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'title' 'text' 'types' 'save';
    gap: 0;
    padding: 20px 16px max(16px, env(safe-area-inset-bottom));
  }

  .consent__title {
    font-size: 22px;
  }

  .consent__text {
    margin-top: 8px;
    font-size: 13.5px;
  }

  .consent__types {
    margin-top: 14px;
  }

  .consent__save {
    margin-top: 16px;
  }
}
</style>
