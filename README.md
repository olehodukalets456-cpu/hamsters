# Hamsters: ленд для вебмайстрів і баїнгових команд (nutra)

Статика без збірки: `index.html`, `styles.css`, `main.js`, `lines.js`, `assets/`. Мова: українська.

## Перед запуском

1. **GitHub Pages.** Settings → Pages → Deploy from a branch → `main` / root. Адреса: `https://olehodukalets456-cpu.github.io/hamsters/`.
2. **Піксель.** `main.js` → `CONFIG.pixelId`. Події: `PageView`, `Contact` (клік у Telegram), `Lead` (заявка, з `eventID`; той самий id іде у вебхук як `event_id` для CAPI), `SignUpClick` (custom, клік на реєстрацію).
3. **Куди падають заявки.** У вебхук з `CONFIG.webhook`: Google Таблиця через `apps-script.gs` (інструкція всередині файлу) або вебхук Make. Поки адреса порожня, форма працює в тестовому режимі і пише про це після відправки. `Lead` у пікселі спрацьовує тільки після того, як вебхук підтвердив збереження. Кнопки «Написати менеджеру» ведуть на `CONFIG.managerTelegram` (`@Hamsters_aff`).
4. **Реєстрація.** Усі кнопки реєстрації ведуть на `CONFIG.signupUrl` з UTM-мітками зі сторінки (`utm_source=landing`, якщо міток немає).
5. **Офери.** Таблиця в `index.html`, секція `#offers`. Дані з поста в Instagram від 18.12.2026, оновлюй руками.
6. **Логотип.** Зараз у `index.html` вбудований SVG, обведений з аватарки Instagram. Коли буде оригінальний SVG від Hamsters, заміни `path#hm-p` у спрайті на початку `<body>` і іконки в `assets/img/`.
7. **Індексація.** У `index.html` стоїть `noindex`.

Після правок у `styles.css`, `main.js` або `lines.js` підніми `?v=` в `index.html`, інакше в людей до 10 хвилин буде старий кеш.

## Бренд

Кольори, шрифт PT Mono (Regular і Bold, з кирилицею) і правила взяті з Hamsters Design System: радіус 0, лінії 2px, жорсткі тіні, кислотний жовтий раз на екран, контурні текстури тільки біля країв. Лінії на першому екрані малює `lines.js`: вони обтікають текст і курсор; з `prefers-reduced-motion` стоять на місці.

## Форма

Поля, що йдуть у вебхук: `who`, `sources`, `geo`, `volume`, `telegram`, `event_id`, `page`, UTM-мітки, `fbclid`. Джерело й GEO обов’язкові, обсяг необов’язковий. Telegram: нік за правилами Telegram (латиниця, 5–32 символи) або телефон з кодом країни. Пастка для ботів: приховане поле `website`.
