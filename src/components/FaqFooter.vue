<script setup lang="ts">
import { ref } from 'vue'
import { blockPlaceholderNavigation } from '../utils/placeholderLink'

/** 常见问题数据结构 */
interface FaqItem {
  /** 法文问题 */
  question: string
  /** 法文答案 */
  answer: string
}

/** 原站常见问题内容 */
const faqItems: FaqItem[] = [
  {
    question: "Qu'est-ce qui distingue Ciao Energy des autres boissons énergisantes ?",
    answer:
      "Ciao Energy a été pensée comme la boisson énergisante parfaite.\nOn a fait le choix d'une recette à teneur réduite en sucres par rapport aux boissons énergisantes classiques, de mettre des arômes naturels plutôt que des arômes artificiels, de mettre de la caféine issue de grains de café plutôt que de la caféine de synthèse, et de mettre un édulcorant d’origine végétale (la stévia) plutôt que des édulcorants de synthèse (aspartame, sucralose et acésulfame K).",
  },
  {
    question: 'Ciao Energy est-elle une boisson pétillante ?',
    answer:
      'Oui, Ciao Energy est une boisson gazeuse. On a choisi une effervescence marquée pour amplifier la fraîcheur en bouche.',
  },
  {
    question: 'Quelle est la teneur en sucres et en calories de Ciao Energy ?',
    answer:
      'Ciao Energy contient 4 g de sucre et 17 kcal pour 100 mL. On a dosé le sucre avec parcimonie en associant sucre de canne et extraits de stévia.',
  },
  {
    question: 'Quelles sont les vitamines présentes dans Ciao Energy ?',
    answer:
      'Une canette de Ciao Energy contient de la niacine (vitamine B3), de la vitamine B6 et de la biotine (vitamine B8) qui contribuent à un métabolisme énergétique normal.\nLa niacine (vitamine B3) et la vitamine B6 contribuent à la réduction de la fatigue.',
  },
  {
    question: 'Ciao Energy contient-elle des colorants artificiels ?',
    answer:
      'Non. On a fait le choix de ne pas utiliser de colorants artificiels dans Ciao Energy. Nos couleurs sont élaborées à partir de denrées alimentaires colorantes.',
  },
  {
    question: 'Ciao Energy est-elle une boisson contenant de la taurine ?',
    answer:
      "Non, nous n’avons pas mis de taurine dans Ciao Energy. La taurine est un ingrédient typique des boissons énergisantes traditionnelles, mais qui n'apporte pas d'énergie en elle-même. Avec Ciao Energy, on est partis sur des sources végétales de caféine (grains de café et guarana), et on a préféré garder une recette simple, sans ajouter d'ingrédient qu'on ne jugeait pas indispensable.",
  },
  {
    question: 'Ciao Energy peut-elle être consommée par tout le monde ?',
    answer:
      'Ayant une teneur élevée en caféine (32 mg/100ml), on déconseille la consommation de Ciao Energy aux enfants et aux femmes enceintes ou allaitantes.',
  },
  {
    question: 'Où est embouteillé Ciao Energy ?',
    answer:
      'Ciao Energy est embouteillée en France avec des standards de qualité européens.',
  },
  {
    question: 'Comment conserver ma canette de Ciao Energy ?',
    answer:
      "Avant ouverture, conservez votre canette à température ambiante, à l'abri de la lumière et de la chaleur. Pour la déguster au mieux, on recommande de la servir bien fraîche. Après ouverture, à conserver au réfrigérateur et à consommer sous 1 jour. La date limite de consommation est indiquée sous la canette.",
  },
]

/** 当前展开的常见问题索引 */
const activeFaqIndex = ref<number | null>(null)

/** Newsletter 邮箱地址 */
const email = ref('')

/** Newsletter 本地提交结果提示 */
const newsletterMessage = ref('')

/** 页脚社交平台链接配置 */
const footerSocialLinks = {
  tiktok: {
    label: 'TIKTOK',
    href: '###',
  },
  instagram: {
    label: 'INSTAGRAM',
    href: '###',
  },
} as const

/**
 * 切换常见问题的展开状态
 * @param index 常见问题索引
 */
const toggleFaq = (index: number) => {
  activeFaqIndex.value = activeFaqIndex.value === index ? null : index
}

/**
 * 在本地校验并模拟 Newsletter 订阅
 */
const submitNewsletter = () => {
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())

  if (!isValidEmail) {
    newsletterMessage.value = 'Veuillez saisir une adresse e-mail valide.'
    return
  }

  newsletterMessage.value = 'Votre inscription est confirmée.'
  email.value = ''
}
</script>

<template>
  <!-- 以下是 FAQ、Newsletter 与页脚组合模块 -->
  <section id="faq-scene" class="faq-footer">
    <!-- 以下是常见问题标题与手风琴模块 -->
    <div id="FAQ" class="faq-footer__faq">
      <div class="faq-footer__inner">
        <h2 class="faq-footer__title">
          FOIRE&nbsp;AUX<br />
          QUESTIONS
        </h2>

        <div class="faq-footer__list">
          <article
            v-for="(item, index) in faqItems"
            :key="item.question"
            class="faq-footer__item"
          >
            <button
              class="faq-footer__question"
              type="button"
              :aria-expanded="activeFaqIndex === index"
              :aria-controls="`faq-answer-${index}`"
              @click="toggleFaq(index)"
            >
              <span>{{ item.question }}</span>
              <svg
                class="faq-footer__chevron"
                :class="{ 'is-open': activeFaqIndex === index }"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M8 12C8 11.4477 8.44772 11 9 11C9.55228 11 10 11.4477 10 12C10 12.5523 9.55228 13 9 13C8.44772 13 8 12.5523 8 12Z"
                  fill="currentColor"
                  fill-opacity="0.6"
                />
                <path
                  d="M11 15C11 14.4477 11.4477 14 12 14C12.5523 14 13 14.4477 13 15C13 15.5523 12.5523 16 12 16C11.4477 16 11 15.5523 11 15Z"
                  fill="currentColor"
                />
                <path
                  d="M14 12C14 11.4477 14.4477 11 15 11C15.5523 11 16 11.4477 16 12C16 12.5523 15.5523 13 15 13C14.4477 13 14 12.5523 14 12Z"
                  fill="currentColor"
                  fill-opacity="0.6"
                />
                <path
                  d="M17 9C17 8.44772 17.4477 8 18 8C18.5523 8 19 8.44772 19 9C19 9.55228 18.5523 10 18 10C17.4477 10 17 9.55228 17 9Z"
                  fill="currentColor"
                  fill-opacity="0.3"
                />
                <rect
                  x="5"
                  y="8"
                  width="2"
                  height="2"
                  rx="1"
                  fill="currentColor"
                  fill-opacity="0.3"
                />
              </svg>
            </button>

            <div
              :id="`faq-answer-${index}`"
              class="faq-footer__answer"
              :class="{ 'is-open': activeFaqIndex === index }"
            >
              <div>
                <p>{{ item.answer }}</p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- 以下是 Newsletter 本地订阅模块 -->
    <div id="newsletter" class="faq-footer__newsletter">
      <div class="faq-footer__newsletter-inner">
        <h2>REJOIGNEZ-NOUS</h2>
        <p class="faq-footer__newsletter-copy">
          Rejoignez la communauté et soyez les premiers au courant de nos actualités et des
          nouveaux produits Ciao Energy.
        </p>

        <form class="faq-footer__form" novalidate @submit.prevent="submitNewsletter">
          <input
            id="newsletter-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            placeholder=" "
            aria-describedby="newsletter-message"
          />
          <label for="newsletter-email">VOTRE ADRESSE MAIL</label>
          <button type="submit">S'INSCRIRE</button>
        </form>

        <p id="newsletter-message" class="faq-footer__message" aria-live="polite">
          {{ newsletterMessage }}
        </p>
        <p class="faq-footer__consent">
          En vous inscrivant vous acceptez notre
          <a href="###" @click="blockPlaceholderNavigation">politique de confidentialité</a>
        </p>
      </div>
    </div>

    <!-- 以下是版权、社交媒体与法律链接页脚模块 -->
    <footer class="faq-footer__bottom">
      <p class="faq-footer__copyright">© 2026 CIAO ENERGY - BY&nbsp;SKAALD</p>

      <div class="faq-footer__links">
        <a
          class="faq-footer__social"
          :href="footerSocialLinks.tiktok.href"
          :aria-label="footerSocialLinks.tiktok.label"
          @click="blockPlaceholderNavigation"
        >
          <span class="faq-footer__social-text" aria-hidden="true">
            <span class="faq-footer__social-layer faq-footer__social-layer--top">
              <span
                v-for="(character, index) in footerSocialLinks.tiktok.label"
                :key="`tiktok-top-${index}`"
                class="faq-footer__social-character"
                :style="{ '--character-index': index }"
              >{{ character }}</span>
            </span>
            <span class="faq-footer__social-layer faq-footer__social-layer--bottom">
              <span
                v-for="(character, index) in footerSocialLinks.tiktok.label"
                :key="`tiktok-bottom-${index}`"
                class="faq-footer__social-character"
                :style="{ '--character-index': index }"
              >{{ character }}</span>
            </span>
          </span>
        </a>
        <nav class="faq-footer__legal" aria-label="Liens légaux">
          <a href="###" @click="blockPlaceholderNavigation">Mentions légales</a>
          <a href="###" @click="blockPlaceholderNavigation">CGU</a>
          <a href="###" @click="blockPlaceholderNavigation">Politique de confidentialite</a>
        </nav>
        <a
          class="faq-footer__social"
          :href="footerSocialLinks.instagram.href"
          :aria-label="footerSocialLinks.instagram.label"
          @click="blockPlaceholderNavigation"
        >
          <span class="faq-footer__social-text" aria-hidden="true">
            <span class="faq-footer__social-layer faq-footer__social-layer--top">
              <span
                v-for="(character, index) in footerSocialLinks.instagram.label"
                :key="`instagram-top-${index}`"
                class="faq-footer__social-character"
                :style="{ '--character-index': index }"
              >{{ character }}</span>
            </span>
            <span class="faq-footer__social-layer faq-footer__social-layer--bottom">
              <span
                v-for="(character, index) in footerSocialLinks.instagram.label"
                :key="`instagram-bottom-${index}`"
                class="faq-footer__social-character"
                :style="{ '--character-index': index }"
              >{{ character }}</span>
            </span>
          </span>
        </a>
      </div>
    </footer>
  </section>

  <!-- 以下是原站 FAQ 结束后的罐体回场过渡模块 -->
  <section id="loop-copy" class="faq-footer__loop-spacer" aria-hidden="true" />

  <!-- 以下是原站无限滚动衔接首屏的空白过渡模块 -->
  <section id="loop-end" class="faq-footer__loop-spacer" aria-hidden="true" />
</template>

<style scoped>
.faq-footer {
  position: relative;
  z-index: 2;
  min-height: 70svh;
  color: #fff;
  background: transparent;
}

.faq-footer__loop-spacer {
  position: relative;
  z-index: 2;
  height: 125svh;
  pointer-events: none;
}

/* 原站最后两段使用相同的 125svh，使 3D 状态先完整回到首屏再发生无感回绕 */
#loop-end {
  height: 125svh;
}

.faq-footer__faq {
  min-height: 125svh;
  padding:
    clamp(4rem, 4.8vw, 7rem)
    calc(4% + clamp(5rem, 6.5vw, 10rem));
}

.faq-footer__inner {
  width: 100%;
  max-width: 120rem;
  margin: 0 auto;
}

.faq-footer__title {
  position: relative;
  z-index: 0;
  margin: 0 0 clamp(3rem, 3.5vw, 5rem);
  font-family: 'Franklin Gothic ATF', Arial, sans-serif;
  font-size: clamp(2.25rem, 7.5vw, 10rem);
  font-style: italic;
  font-weight: 900;
  line-height: 0.8;
  text-align: left;
}

.faq-footer__list {
  width: 100%;
  max-width: 48rem;
  margin: 0 auto;
  border-bottom: 1px solid rgb(255 255 255 / 20%);
}

.faq-footer__item {
  border-top: 1px solid rgb(255 255 255 / 20%);
}

.faq-footer__question {
  display: flex;
  width: 100%;
  min-height: 74px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 20px 0;
  color: #fff;
  text-align: left;
  background: transparent;
  border: 0;
  cursor: pointer;
  transition: color 200ms ease;
}

.faq-footer__question > span {
  font-size: 24px;
  font-weight: 500;
  line-height: 1.4;
}

@media screen and (min-width: 991px) {
  .faq-footer__list:hover .faq-footer__question {
    color: rgb(255 255 255 / 30%);
  }

  .faq-footer__question:hover,
  .faq-footer__question:focus-visible {
    color: #fff !important;
  }
}

.faq-footer__chevron {
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  color: inherit;
  transition:
    color 200ms ease,
    transform 280ms ease;
}

.faq-footer__chevron.is-open {
  transform: rotate(180deg);
}

.faq-footer__answer {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 360ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 240ms ease;
}

.faq-footer__answer > div {
  overflow: hidden;
}

.faq-footer__answer p {
  max-width: 690px;
  margin: 0;
  padding: 0 48px 24px 0;
  color: rgb(255 255 255 / 72%);
  font-size: 16px;
  font-weight: 300;
  line-height: 1.5;
  white-space: pre-line;
}

.faq-footer__answer.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.faq-footer__newsletter {
  padding: clamp(4rem, 4.8vw, 7rem) 6.5vw 0;
}

.faq-footer__newsletter-inner {
  width: min(100%, 560px);
  margin: 0 auto;
  text-align: center;
}

.faq-footer__newsletter h2 {
  margin: 0;
  font-family: 'Franklin Gothic ATF', Arial, sans-serif;
  font-size: 48px;
  font-style: italic;
  font-weight: 900;
  line-height: 0.8;
}

.faq-footer__newsletter-copy {
  margin: clamp(1.25rem, 1.1vw, 1.5rem) auto 0;
  font-size: 16px;
  font-weight: 300;
  line-height: 1.5;
}

.faq-footer__form {
  display: grid;
  margin-top: clamp(1.5rem, 1.4vw, 2rem);
  gap: clamp(1.5rem, 1.4vw, 2rem);
}

.faq-footer__form label {
  position: absolute;
  z-index: 1;
  margin: 26px 12px;
  color: rgb(255 255 255 / 60%);
  font-size: 14px;
  font-weight: 500;
  line-height: 21px;
  pointer-events: none;
  transition:
    font-size 200ms,
    transform 200ms;
}

.faq-footer__form input:focus ~ label,
.faq-footer__form input:not(:placeholder-shown) ~ label {
  font-size: 12px;
  transform: translateY(-65%);
}

.faq-footer__form input {
  width: 100%;
  height: auto;
  padding: clamp(1.5rem, 1.4vw, 2rem) 12px clamp(0.75rem, 0.65vw, 1rem);
  color: #fff;
  font-size: 16px;
  line-height: 1.6;
  background: transparent;
  border: 0;
  border-radius: 8px;
  outline: 0;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 20%);
}

.faq-footer__form input:focus {
  box-shadow: 0 0 0 2px #fff;
}

.faq-footer__form button {
  width: 100%;
  min-height: 56px;
  padding: 20px 24px;
  color: #000;
  font-size: 16px;
  font-weight: 400;
  line-height: 1;
  background: #fff;
  border: 0;
  border-radius: 8px;
  box-shadow: 0 0 20px rgb(255 255 255 / 60%);
  cursor: pointer;
}

.faq-footer__form button:hover,
.faq-footer__form button:focus-visible,
.faq-footer__form button:active {
  color: #000;
  background: #fff;
  transform: none;
}

.faq-footer__message {
  min-height: 24px;
  margin: 12px 0 0;
  color: rgb(255 255 255 / 76%);
  font-size: 13px;
}

.faq-footer__consent {
  margin: 3px 0 0;
  font-size: 12px;
  line-height: 1.5;
}

.faq-footer__consent a {
  text-decoration: underline;
  text-underline-offset: 2px;
}

.faq-footer__bottom {
  padding: clamp(4rem, 4.8vw, 7rem) 6.5vw;
}

.faq-footer__copyright {
  margin: 0 0 clamp(4rem, 4.8vw, 7rem);
  font-size: 12px;
  font-weight: 300;
  line-height: 18px;
  text-align: center;
}

.faq-footer__links {
  display: flex;
  width: min(100%, 800px);
  align-items: center;
  justify-content: space-between;
  gap: clamp(40px, 2.8vw, 64px);
  margin: 0 auto;
  padding: clamp(12px, 0.65vw, 16px) clamp(20px, 1.1vw, 24px);
  background: rgb(255 255 255 / 5%);
  border-radius: 8px;
  backdrop-filter: blur(32px);
}

.faq-footer__social {
  position: relative;
  min-width: 104px;
  padding: 4px;
  font-size: 14px;
  font-weight: 400;
  line-height: 1;
  text-align: center;
  text-transform: uppercase;
  border: 1.5px solid #fff;
  border-radius: 4px;
}

.faq-footer__social-text {
  position: relative;
  display: inline-flex;
  overflow: hidden;
}

.faq-footer__social-layer {
  display: inline-flex;
}

.faq-footer__social-layer--bottom {
  position: absolute;
  inset: 0 auto auto 0;
}

.faq-footer__social-character {
  display: inline-block;
  transition: transform 400ms cubic-bezier(0.645, 0.045, 0.355, 1);
  transition-delay: calc(var(--character-index) * 25ms);
}

.faq-footer__social-layer--bottom .faq-footer__social-character {
  transform: translateY(110%);
}

.faq-footer__legal {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-around;
  gap: 21px;
}

.faq-footer__legal a {
  font-size: 12px;
  font-weight: 300;
  line-height: 18px;
  text-align: center;
  transition: color 200ms;
}

@media (hover: hover) and (min-width: 992px) {
  .faq-footer__social:hover .faq-footer__social-layer--top .faq-footer__social-character {
    transform: translateY(-110%);
  }

  .faq-footer__social:hover .faq-footer__social-layer--bottom .faq-footer__social-character {
    transform: translateY(0);
  }

  .faq-footer__legal:hover a {
    color: rgb(255 255 255 / 30%);
  }

  .faq-footer__legal a:hover {
    color: #fff;
  }
}

@media (max-width: 991px) {
  .faq-footer__faq {
    min-height: 0;
    padding: 84px 32px;
  }

  .faq-footer__inner {
    width: 100%;
  }

  .faq-footer__title {
    margin-bottom: 56px;
    font-size: clamp(72px, 12.5vw, 112px);
  }

  .faq-footer__list {
    width: min(76%, 680px);
  }

  .faq-footer__question > span {
    font-size: 20px;
  }

  .faq-footer__newsletter {
    padding: 84px 32px 0;
  }

  .faq-footer__bottom {
    padding: 84px 32px;
  }

  .faq-footer__copyright {
    margin-bottom: 72px;
  }

  .faq-footer__links {
    gap: 20px;
  }
}

@media (max-width: 640px) {
  .faq-footer__faq {
    padding: 72px 20px;
  }

  .faq-footer__title {
    margin-bottom: 48px;
    font-size: clamp(53px, 16vw, 76px);
    line-height: 0.82;
  }

  .faq-footer__list {
    width: 100%;
  }

  .faq-footer__question {
    min-height: 68px;
    gap: 12px;
    padding: 17px 0;
  }

  .faq-footer__question > span {
    font-size: 16px;
    line-height: 1.35;
  }

  .faq-footer__chevron {
    width: 24px;
    height: 24px;
    flex-basis: 24px;
  }

  .faq-footer__answer p {
    padding: 0 28px 20px 0;
    font-size: 14px;
  }

  .faq-footer__newsletter {
    padding: 72px 20px 0;
  }

  .faq-footer__newsletter h2 {
    font-size: 40px;
  }

  .faq-footer__newsletter-copy {
    font-size: 14px;
  }

  .faq-footer__bottom {
    padding: 72px 20px 48px;
  }

  .faq-footer__copyright {
    margin-bottom: 48px;
  }

  .faq-footer__links {
    flex-direction: column;
    gap: 24px;
    padding: 24px 20px;
  }

  .faq-footer__legal {
    flex-direction: column;
    gap: 12px;
  }

  .faq-footer__social {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .faq-footer__answer,
  .faq-footer__chevron,
  .faq-footer__form label,
  .faq-footer__form input,
  .faq-footer__form button,
  .faq-footer__legal a,
  .faq-footer__social {
    transition: none;
  }
}
</style>
