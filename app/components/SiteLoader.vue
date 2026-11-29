<script setup lang="ts">
import { site } from '~/data/site'

// Uvodna maska pri prvom učitavanju sajta u sesiji: tamna površina, ACIKO znak izranja odozdo, reč se ispisuje
// sleva nadesno, ispod „RESIDENCE“ i tanka crvena linija koja se puni dok se učitava glavna slika stranice.
// Kad je slika spremna, maska se podiže kao zavesa (sa crvenom ivicom), a ispod već stoji učitana fotografija
// i tek tada kreću animacije naslova — nema više crne podloge pa naglog pojavljivanja slike.
// Kada se prikazuje i koliko traje određuje skripta u <head> (utils/loader.ts, klase na <html>).
// Bez te klase (nema JavaScript-a, botovi, ponovno učitavanje u istoj sesiji) maska se ne prikazuje.
// Ukrasna je (aria-hidden), pa nema tekst za prevod; „Residence“ je deo loga.
</script>

<template>
  <div class="loader" aria-hidden="true">
    <div class="loader__brand">
      <span class="loader__logo">
        <span class="loader__mark" />
        <span class="loader__word" />
      </span>
      <span class="loader__suffix">{{ site.brandSuffix }}</span>
    </div>
    <span class="loader__progress"><span /></span>
  </div>
</template>

<!--
  Namerno bez `scoped`: pravila zavise od klasa na <html> (`html.is-loading .loader`), a Vue u scoped stilu od
  `:global(html.x) .loader` napravi samo `html.x` — to bi sakrilo ceo sajt. Imena su zato sva sa prefiksom `loader`.
-->
<style>
.loader {
  --curtain: cubic-bezier(0.76, 0, 0.24, 1);
  display: none;
  position: fixed;
  inset: 0;
  z-index: var(--z-loader);
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(28px, 5vh, 44px);
  background: var(--color-bg-inverse);
  color: var(--color-text-inverse);
  /* Crvena ivica na dnu: van ekrana dok maska stoji, pa prelazi preko ekrana dok se maska podiže */
  box-shadow: 0 3px 0 0 var(--color-brand);
  transition: transform 0.95s var(--curtain) 0.08s;
}

html.is-loading .loader {
  display: flex;
}

html.is-loaded .loader {
  transform: translateY(calc(-100% - 4px));
}

/* Dok maska stoji, ulazne animacije stranice čekaju — kreću kad se maska podigne, preko učitane slike.
   Naslov na početnoj ne čeka: on je LCP, pa je spreman čim se maska pomeri. */
html.is-loading:not(.is-loaded) main *:not(.hero__line > *) {
  animation-play-state: paused !important;
}

.loader__brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(14px, 2vh, 20px);
  transition:
    opacity 0.45s ease,
    transform 0.7s var(--ease-out);
}

html.is-loaded .loader__brand {
  opacity: 0;
  transform: translateY(-28px);
}

/* Logo iz istih PNG maski kao u headeru (BrandLogo.vue); odnosi širine i visine su iz fajlova */
.loader__logo {
  --h: clamp(26px, 3.6vw, 38px);
  display: flex;
  align-items: center;
}

.loader__mark,
.loader__word {
  display: block;
  height: var(--h);
  -webkit-mask: var(--src) center / contain no-repeat;
  mask: var(--src) center / contain no-repeat;
}

/* Znak izranja odozdo */
.loader__mark {
  --src: url('/brand/logo-mark.png');
  width: calc(var(--h) * 172 / 160);
  margin-right: calc(var(--h) * 0.36);
  background: var(--color-brand);
  animation: loader-mark-in 0.7s var(--ease-out) 0.05s both;
}

/* Reč se ispisuje sleva nadesno */
.loader__word {
  --src: url('/brand/logo-word.png');
  width: calc(var(--h) * 834 / 160);
  background: currentColor;
  animation: loader-word-in 0.8s var(--ease-out) 0.2s both;
}

/* „RESIDENCE“ se skuplja iz širokog razmaka; desna margina poništava razmak posle poslednjeg slova (centriranje) */
.loader__suffix {
  --track: 0.62em;
  margin-right: calc(var(--track) * -1);
  font-family: var(--font-grotesk);
  font-size: 11px;
  font-weight: var(--weight-medium);
  letter-spacing: var(--track);
  text-transform: uppercase;
  color: var(--color-text-inverse-soft);
  animation: loader-suffix-in 1s var(--ease-out) 0.35s both;
}

/* Tanka linija: puni se do 86 % dok se čeka slika, a do kraja kad stigne */
.loader__progress {
  position: relative;
  width: min(200px, 46vw);
  height: 1px;
  overflow: hidden;
  background: var(--color-line-inverse);
}

.loader__progress > span {
  position: absolute;
  inset: 0;
  background: var(--color-brand);
  transform: scaleX(0.86);
  transform-origin: left;
  animation: loader-progress 2s cubic-bezier(0.25, 0.8, 0.25, 1) 0.1s both;
}

html.is-loaded .loader__progress > span {
  animation: loader-progress-done 0.35s ease-out both;
}

@keyframes loader-mark-in {
  from {
    clip-path: inset(100% 0 0 0);
    transform: translateY(35%);
  }
  to {
    clip-path: inset(0);
  }
}

@keyframes loader-word-in {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0);
  }
}

@keyframes loader-suffix-in {
  from {
    opacity: 0;
    letter-spacing: 1.4em;
    margin-right: -1.4em;
  }
}

@keyframes loader-progress {
  from {
    transform: scaleX(0);
  }
}

@keyframes loader-progress-done {
  to {
    transform: scaleX(1);
  }
}

/* Bez pokreta: maska samo nestane (base.css skraćuje animacije i prelaze) */
@media (prefers-reduced-motion: reduce) {
  .loader {
    box-shadow: none;
  }
}
</style>
