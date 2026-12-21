<script setup lang="ts">
import { site } from '~/config/site'

/**
 * ContactSection — terminal "say hello" script, giant scramble CTA,
 * copy-to-clipboard email with toast, socials with arrow-swap hover.
 */
const copied = ref(false)

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(site.email)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <section id="contact" class="section contact">
    <div class="shell">
      <header class="contact__head">
        <p class="eyebrow">
          <ScrambleText text="05 — contact" :duration="650" />
        </p>
      </header>

      <div class="term contact__term" v-reveal="{ variant: 'scale' }">
        <div class="term__bar">
          <span class="term__dots"><i /><i /><i /></span>
          <span>~/contact/say-hello.sh</span>
        </div>

        <div class="term__body">
          <p class="contact__cmd">
            <span class="contact__ps">visitor@portfolio:~$</span>
            ./say-hello.sh
          </p>
          <p class="contact__out">&gt; initializing connection<span class="caret" /></p>

          <h2 class="contact__title font-display text-h2">
            <span class="contact__line"><ScrambleText text="Let’s build" :duration="900" :threshold="0.3" /></span>
            <span class="contact__line contact__line--indent"><ScrambleText text="something good." :duration="950" :delay="250" :threshold="0.3" /></span>
          </h2>

          <div class="contact__actions">
            <div class="contact__mail-wrap">
              <a class="contact__mail u-link" :href="`mailto:${site.email}`" data-cursor="hover">
                <span class="u-link__label">{{ site.email }}</span>
                <span class="u-link__arrow">↗</span>
              </a>
              <button class="contact__copy chip" data-cursor="hover" @click="copyEmail">
                {{ copied ? '✓ copied' : 'copy' }}
              </button>
            </div>

            <ul class="contact__socials">
              <li v-for="s in site.socials" :key="s.url">
                <a class="u-link contact__social" :href="s.url" target="_blank" rel="noopener" data-cursor="hover">
                  <span class="u-link__label">{{ s.label }}</span>
                  <span class="u-link__arrow">↗</span>
                </a>
              </li>
            </ul>
          </div>

          <p class="contact__foot">
            <span class="chip"><span class="dot-live" /> {{ site.status }}</span>
            <span class="contact__foot-note code-copy">reply within 24h · {{ site.location }}</span>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact__head {
  margin-bottom: clamp(26px, 5vh, 52px);
}

/* ---------- light theme for this terminal (overrides the global dark .term) ---------- */
.contact__term.term {
  color: var(--color-ink);
  background: #fbfbf9;
  border-color: var(--color-line);
  box-shadow: 0 30px 60px -40px rgba(10, 14, 30, 0.3);
  /* back to the site's light syntax palette */
  --syn-keyword: #af00db;
  --syn-string: #a31515;
  --syn-function: #795e26;
  --syn-variable: #001080;
  --syn-type: #267f99;
  --syn-comment: #008000;
  --syn-number: #098658;
  --syn-constant: #0451a5;
}
.contact__term .term__bar {
  color: var(--color-muted);
  background: rgba(255, 255, 255, 0.85);
  border-bottom-color: var(--color-line);
}
.contact__term .term__dots i:first-child {
  background: #ee8c85;
}
.contact__term .term__dots i:nth-child(2) {
  background: #f1c76f;
}
.contact__term .term__dots i:last-child {
  background: #86c995;
}

/* ---------- everything centred ---------- */
.contact__term .term__body {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-block: clamp(34px, 6vh, 72px);
}

.contact__cmd {
  font-family: var(--font-mono);
  font-size: 0.86rem;
  color: var(--syn-constant);
}
.contact__ps {
  color: var(--syn-function);
  margin-right: 0.8em;
}
.contact__out {
  margin-top: 0.9em;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--syn-comment);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
}

.contact__title {
  margin-top: clamp(30px, 5vh, 56px);
}
.contact__line {
  display: block;
}
.contact__line--indent {
  font-style: italic;
  color: var(--syn-constant);
}

.contact__actions {
  margin-top: clamp(30px, 5vh, 58px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 26px;
}

.contact__mail-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}
.contact__mail {
  font-family: var(--font-mono);
  font-size: clamp(1.05rem, 2.6vw, 1.75rem);
  letter-spacing: 0.01em;
  color: var(--syn-string);
  word-break: break-all;
}
.contact__copy {
  color: var(--color-ink);
  transition: border-color 0.35s;
}
.contact__copy:hover {
  border-color: var(--color-accent);
}

.contact__socials {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: clamp(14px, 2.4vw, 32px);
}
.contact__social {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--syn-comment);
  transition: color 0.35s;
}
.contact__social:hover {
  color: var(--syn-keyword);
}

.contact__foot {
  margin-top: clamp(30px, 5vh, 56px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
}
.contact__foot-note {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--syn-comment);
}
</style>