/* Approved historical register. Append new entries only after owner approval. */
const libraryChangeLog = [
{
  "at": "2027-01-02T12:01:49Z",
  "sha": "5cf16d3e5f05c19605bbe90ac0ecafd47d360b19",
  "original": "Единый список итогов и проверка русских переводов",
  "text": "В итогах каждое слово встречается один раз. Раскрой категорию, чтобы увидеть уровень слова. Переводы, которые отличаются от словарных, проверяются по смыслу. Если проверка недоступна, задание можно отложить без ошибки."
},
{
  "at": "2027-01-02T11:49:16Z",
  "sha": "1491501b7c4c6458a5b92a6bf9d54aef7fd80fa3",
  "original": "Результаты главы и жизненные ситуации",
  "text": "В итогах можно раскрыть списки слов по изменению уровня. Слова, которые удалось вспомнить после ошибки, входят в число слов для повторения. В жизненных ситуациях теперь видно нужное значение по-русски."
},
{
  "at": "2026-12-29T15:58:34Z",
  "sha": "68fa9c4a8acd7a4073cff8f88e5222136d685e11",
  "original": "Примеры в уроке и фоновая синхронизация",
  "text": "В разборе ответа стало проще отличить короткий пример от варианта посложнее. Нажми на незнакомое слово, чтобы узнать перевод и добавить его в общий словарь. После аудита облегчили фоновые проверки и оставили в шапке только предупреждения о сохранении."
},
{
  "at": "2026-12-29T13:50:02Z",
  "sha": "399ebf98571a61830a8b2673c12e36eda4762989",
  "original": "Выбор объёма при старте главы",
  "text": "На главной стало на одну кнопку меньше. Количество слов выбираешь при старте урока или повторения. Начатый урок продолжается с того же задания."
},
{
  "at": "2026-12-29T13:46:32Z",
  "sha": "dbb7d2a2d157bc1b54c7a5e71b9ef0495b46a9e8",
  "original": "Восстановление истории изменений",
  "text": "Вернули пропущенные декабрьские обновления. В реестре за каждый день видна короткая заметка, подробности и ссылки на GitHub можно раскрыть."
},
{
  "at": "2026-12-29T13:18:03Z",
  "sha": "67be0c9e09f759e38643ddd172977f900f3807fe",
  "original": "Быстрее сохраняем ответы в длинных уроках",
  "text": "Убрали лишние копии истории при каждом ответе. В тесте Node с 36 500 ответами медиана обработки снизилась со 172 до 15 мс. Все 98 сравнений сохранённого прогресса совпали. Формат данных и правила обучения прежние.",
  "related": [
    {
      "at": "2026-12-29T13:18:51Z",
      "sha": "13f4acb943f815d68781a0ac6d08dc7c67141825",
      "original": "Зафиксировать замеры сохранения и обновить реестр изменений"
    },
    {
      "at": "2026-12-29T13:43:48Z",
      "sha": "02cf47232c6894eba8d65917f39017a26beb4f2a",
      "original": "Ускорить сохранение ответов без изменения формата прогресса (#32)"
    }
  ]
},
{
  "at": "2026-12-28T15:34:32Z",
  "sha": "72f88d7cf541a5963ca3847b311befabcd08b9b2",
  "original": "Адаптивное повторение знакомых слов",
  "text": "В обычной главе можно выбрать до 20 слов на повторение. Забытые слова возвращаются через разные задания с двумя или тремя самостоятельными ответами. После серьёзной ошибки уровень снижается один раз за день. Добавлены упражнения по контексту, написанию и различению слов. В тесте на 100 главах с десятью знакомыми словами длинные серии одинаковых заданий в конце сократились с 92 до 0. Пройдено 89 автоматических тестов.",
  "related": [
    {
      "at": "2026-12-28T15:35:13Z",
      "sha": "0171b933987411af3e49fdebe38b881b3755f3ec",
      "original": "Проверить маршруты, восстановление и порядок в 2500 симуляциях, добавить замеры"
    },
    {
      "at": "2026-12-28T15:36:08Z",
      "sha": "8c91b9d0c589b331d501f9f7e99d9f49009f8727",
      "original": "Описать повторение и добавить результаты проверки в реестр библиотеки"
    },
    {
      "at": "2026-12-29T13:13:37Z",
      "sha": "c558ab736e9c5526c6a6f6183a7c53cd145660bb",
      "original": "Адаптивное повторение знакомых слов и выбор объёма главы (#31)"
    }
  ]
},
{
  "at": "2026-12-28T14:27:16Z",
  "sha": "c9e37d4ac681c3e16cc14d1fb53d9f1bf94bb4b0",
  "original": "Итоги главы и удобный ввод предложений",
  "text": "В конце главы появляется личная записка библиотекаря о прогрессе и трудных словах. Длина зависит от событий главы. Под «Подробнее о результате» можно посмотреть, какие слова вспомнились сразу, какие после ошибки и что ещё стоит повторить. Поле предложения растёт при вводе и уменьшается при удалении текста. Проверка ответов и расписание повторений сохранены.",
  "related": [
    {
      "at": "2026-12-28T14:17:05Z",
      "sha": "499e6ecc12a58aa1e119ec670a66cab341715266",
      "original": "Персональные итоги главы по словам и растущее поле для предложений"
    },
    {
      "at": "2026-12-28T14:17:33Z",
      "sha": "33cd03798dfe47d968ddab7804d469c56cce89be",
      "original": "Обновить описание главы, реестр изменений и оставшиеся задачи"
    },
    {
      "at": "2026-12-28T14:27:36Z",
      "sha": "050962767aafd29409e02042f867a4a471ea8b83",
      "original": "Уточнить запись в реестре о записке библиотекаря"
    },
    {
      "at": "2026-12-28T14:33:08Z",
      "sha": "b09cf0ad5106cdb3f4bc1284f0d821e163b435f8",
      "original": "Подбирать объём записки по событиям главы и учитывать прошлые ошибки"
    },
    {
      "at": "2026-12-28T14:33:27Z",
      "sha": "3800ab082f84e22fd38305a5fb3f061c6237b24f",
      "original": "Личные записки библиотекаря и растущее поле ответа (#30)"
    }
  ]
},
{
  "at": "2026-12-28T06:22:51Z",
  "sha": "af3cbd8a98137d5fe72919a0fa0be874062dc23a",
  "text": "Снегопад на загрузке и в библиотеке включается вместе с зимней темой на всех устройствах, в том числе при уменьшении движения. Кнопка убрана. Пройдено 8 сезонных тестов в Node, без проверки на iPhone.",
  "original": "Общий снегопад",
  "related": [
    {
      "at": "2026-12-28T06:23:28Z",
      "sha": "c258e62d9407fe48fd84f3073b64672156ab8adc",
      "original": "Record shared snowfall release in admin register"
    },
    {
      "at": "2026-12-28T06:23:34Z",
      "sha": "0f1eeb69a9dbd88ae18a2b0a20dc5f7dcb572614",
      "original": "Merge pull request #29 from MariGrizzzly/codex/shared-winter-snow"
    }
  ]
},
{
  "at": "2026-12-28T06:20:52Z",
  "sha": "767baf148e63a0e83c994b1a779ee9f156d6bb7d",
  "original": "Merge pull request #28 from MariGrizzzly/codex/winter-no-header-toggle",
  "text": "Убрали кнопку включения снега из шапки. Позже снегопад стал общей настройкой зимней темы.",
  "related": [
    {
      "at": "2026-12-28T06:20:18Z",
      "sha": "824e389fb4979d257adfd7bf95b1bca070cd32cb",
      "original": "Remove winter header toggle while keeping device snow preference"
    }
  ]
},
{
  "at": "2026-12-28T06:17:19Z",
  "sha": "62b04412b3a8aa56769f31cbe7750e3257ed34b9",
  "text": "У каждого нового слова свой маршрут. Для зачёта нужны перевод на русский и два самостоятельных ответа по-английски. Добавлены пары, сборка фразы по переводу, выбор слова для пропуска и ввод по ситуации. Если остались только свободные задания, их разделяет короткий перевод без оценки. Начатые главы сохраняют прежний маршрут. 64 автоматические проверки прошли.",
  "original": "Адаптивное закрепление слов",
  "related": [
    {
      "at": "2026-12-28T06:18:08Z",
      "sha": "9244d5cfd73c9f89b77ed9f40d811f7e2aa8b31d",
      "original": "Описать правила главы, проверки и изменения в реестре"
    },
    {
      "at": "2026-12-28T06:19:19Z",
      "sha": "e340ce5eb07f6cf41eefe9f954e7b8d757ade74c",
      "original": "Адаптивные маршруты изучения слов и чередование упражнений (#27)"
    }
  ]
},
{
  "at": "2026-12-28T06:09:52Z",
  "sha": "3012e08c6ccd6570838a9ae8d308aa81cd66585a",
  "text": "Снег на загрузке и в основных разделах, объёмный сугроб на карточке входа. При уменьшении движения снег можно включить на устройстве. Прошли 7 сезонных тестов, Safari на iPhone требует проверки.",
  "original": "Зимняя тема на телефоне и компьютере",
  "related": [
    {
      "at": "2026-12-28T06:11:17Z",
      "sha": "3285f897434d65b498fd9d7adcaa1b0e102a0475",
      "original": "Record approved winter release in admin changelog"
    },
    {
      "at": "2026-12-28T06:11:23Z",
      "sha": "c7e21b927a10fdd75e2de6bcd90736458e3c0dec",
      "original": "Merge pull request #26 from MariGrizzzly/codex/winter-mobile-drifts"
    }
  ]
},
{
  "at": "2026-12-28T06:04:36Z",
  "sha": "a861a41fa576d89cb321f479e4e0148c258f28f0",
  "text": "Исправлена обратная связь свободных заданий: при правильном значении целевого слова результат зелёный, даже если грамматика требует исправления. «Вспомнено нужное слово! Засчитываю.» Короткая подсказка, исправленный пример и, если доступен, чуть более сложный вариант. Перепечатывать ответ не требуется; одиночное слово или синоним не подтверждают собственное предложение. 50/50 автоматических тестов, включая пример shadow; реальный ИИ и Safari требуют проверки. Маршрут и расписание повторений не изменены.",
  "original": "Лексика прежде грамматики",
  "related": [
    {
      "at": "2026-12-28T06:03:44Z",
      "sha": "b7959f3cf161cce4673bad181d83d3a0abcddf96",
      "original": "Prioritize lexical recall: BACKLOG.md"
    },
    {
      "at": "2026-12-28T06:03:45Z",
      "sha": "47426fee35e628ca45acaa1e619bc9a49f934b27",
      "original": "Prioritize lexical recall: LEARNING.md"
    },
    {
      "at": "2026-12-28T06:03:47Z",
      "sha": "b7398e22062a17f5a63ebd48d93126e8c059a85a",
      "original": "Prioritize lexical recall: src/learning/mastery.js"
    },
    {
      "at": "2026-12-28T06:03:49Z",
      "sha": "47b620d8cfe61b8e22c34833b51a7102d7d89f15",
      "original": "Prioritize lexical recall: src/design/views/lesson.js"
    },
    {
      "at": "2026-12-28T06:04:54Z",
      "sha": "d01eab5e3740fc438ba81a2841da94906b6517c7",
      "original": "Document approved lexical feedback release"
    },
    {
      "at": "2026-12-28T06:04:56Z",
      "sha": "80e3b92586edaf2d063ebf109e664698ff324135",
      "original": "Document approved lexical feedback release"
    },
    {
      "at": "2026-12-28T06:05:15Z",
      "sha": "6e1004e7707811128edcd742c195e3aadf16ece2",
      "original": "Prioritize lexical recall in sentence feedback"
    }
  ]
},
{
  "at": "2026-12-27T12:05:42Z",
  "sha": "d78bc492a63079eeda61e342d8d5bb1f91bb7e5b",
  "text": "Исправлены жизненные ситуации и собственные предложения: самостоятельный ввод прежде разговорной практики, устранены противоречивые формулировки в старом банке, отдельная проверка лексики и грамматики, корректные формы, нейтральная обработка пропуска и неопределённой оценки. «Не помню» сразу показывает слово и перевод, можно продолжить или исправить ответ; уменьшен шрифт длинных заданий, убран повтор «Верно». 48/48 автоматических тестов прошли (синтетический ИИ); реальные ответы ИИ и Safari требуют проверки. История и схема базы не удалялись и не мигрировали.",
  "original": "PR #23 — исправление свободных заданий и прогресса",
  "related": [
    {
      "at": "2026-12-26T22:27:02Z",
      "sha": "e7ca0411fe00c90160438f98806a94ce1be999e9",
      "original": "fix: avoid duplicated positive verdict in lesson feedback"
    },
    {
      "at": "2026-12-27T12:05:03Z",
      "sha": "81627a0ee13661118ff303ada377b79d3d053568",
      "original": "Repair sentence practice: BACKLOG.md"
    },
    {
      "at": "2026-12-27T12:05:05Z",
      "sha": "bfc878ef5bffafdcf05361825b64def94e542c22",
      "original": "Repair sentence practice: LEARNING.md"
    },
    {
      "at": "2026-12-27T12:05:06Z",
      "sha": "eb638a40eb917cfe62c1122faa8b0d7d1d4a8bec",
      "original": "Repair sentence practice: index.html"
    },
    {
      "at": "2026-12-27T12:05:07Z",
      "sha": "89efbef4617570f988906226953c1f9d04faffa4",
      "original": "Repair sentence practice: src/design/library.css"
    },
    {
      "at": "2026-12-27T12:05:09Z",
      "sha": "429e843aee7b6303fc669bdf8d7098eb1965cbcf",
      "original": "Repair sentence practice: src/design/views/lesson.js"
    },
    {
      "at": "2026-12-27T12:05:10Z",
      "sha": "a5d9b6aa0089b5b92ce52345ca1347e58591c578",
      "original": "Repair sentence practice: src/learning/engine.js"
    },
    {
      "at": "2026-12-27T12:05:11Z",
      "sha": "0d42a552c3a9e7254ccd90ab4916ab87ce76eacd",
      "original": "Repair sentence practice: src/learning/mastery.js"
    },
    {
      "at": "2026-12-27T12:05:13Z",
      "sha": "e711fca6fdf07faf1360bc8c5d1d56e76d40707e",
      "original": "Repair sentence practice: src/lessons/context-cards.js"
    },
    {
      "at": "2026-12-27T12:05:15Z",
      "sha": "d354e3b334b3ad9011f635668ea676966b0b5bac",
      "original": "Repair sentence practice: src/lessons/ladder.js"
    },
    {
      "at": "2026-12-27T12:05:16Z",
      "sha": "7fcc606d6c795be752e8aa04121b6969ac4ddeb5",
      "original": "Repair sentence practice: tests/application.cjs"
    },
    {
      "at": "2026-12-27T12:05:17Z",
      "sha": "9a639ff7c2781541af292975a7343867d0b18ccb",
      "original": "Repair sentence practice: tests/helpers/application-fixture.cjs"
    },
    {
      "at": "2026-12-27T12:06:11Z",
      "sha": "23ba6d71ed0922a33e6104dbf93f33ed228836df",
      "original": "Document approved sentence practice repair"
    },
    {
      "at": "2026-12-27T12:06:12Z",
      "sha": "a52d6a3743ceff8cc598f304793b2a9e33e459b0",
      "original": "Document approved sentence practice repair"
    },
    {
      "at": "2026-12-27T12:06:29Z",
      "sha": "f87f81df014ccbdc5d96cc77c01d1aaf98ce7b95",
      "original": "Fix sentence practice feedback and learning progression"
    }
  ]
},
{
  "at": "2026-12-26T22:24:50Z",
  "sha": "9affaea627efe8ca0ee90c18d7e4ed822eab3dc7",
  "text": "Добавлено одноразовое восстановление личной серии за 26 декабря по подтверждению владельца. Защищённый день сохраняется в личных данных и синхронизируется между устройствами; не добавляет ответов, освоенных слов, завершённых уроков, дневных целей или наград. После применения кнопка исчезает. 39/39 автоматических тестов прошли, 50 прежних сценариев совпали.",
  "original": "Разовая корректировка личной серии",
  "related": [
    {
      "at": "2026-12-26T22:24:59Z",
      "sha": "708a0ca5a9c10f1be68252a061667e42825a8cb1",
      "original": "docs: record approved one-time streak repair"
    },
    {
      "at": "2026-12-26T22:25:35Z",
      "sha": "7402ede5f6206351ce59b49407feec404b2f5c59",
      "original": "Merge PR #22: one-time personal streak repair"
    }
  ]
},
{
  "at": "2026-12-26T22:10:16Z",
  "sha": "3c0bf2517d79b34016c97136c1509168e333bef3",
  "text": "Второй этап архитектуры: выделены семь модулей представления главной, уроков, повторения, прогресса, каталога, клуба и грамматики. Подготовлена основа для редизайна без изменения правил обучения. 35/35 автоматических тестов и 50/50 синтетических сравнений старой и новой сборок прошли. Стили, данные и схема базы не изменены; проверка Safari на iPhone 15/16 остаётся открытой.",
  "original": "PR #21 — визуальный слой и учебная логика",
  "related": [
    {
      "at": "2026-12-26T22:10:25Z",
      "sha": "d4d5b0dd824d9b04765cc63fe0b3c84254c1d2c4",
      "original": "docs: register approved presentation layer release"
    },
    {
      "at": "2026-12-26T22:10:43Z",
      "sha": "c4858503af652bbacfb7375a5e28e24bf88233b9",
      "original": "Merge PR #21: separate presentation layer"
    }
  ]
},
{
  "at": "2026-12-26T14:21:13Z",
  "sha": "b1e763affe1fd15c76a086d67140ba813a8dbea5",
  "text": "Первый этап переработки архитектуры: 11 стабильных точек входа навигации и ежедневного урока, 77 явно упорядоченных обработчиков вместо скрытых переопределений. Удалены 14 ранее перекрытых реализаций. Старая и новая сборки совпали в 16 синтетических сценариях, 32 автоматических теста прошли. Учебная методика, оформление и схема базы не изменены; проверка на iPhone 15/16 остаётся за владельцем. Обновлены ARCHITECTURE.md, README и BACKLOG.",
  "original": "PR #20 — архитектурный фундамент",
  "related": [
    {
      "at": "2026-12-26T14:05:27Z",
      "sha": "8370ef396c818324ba92e5aba199d918df09a771",
      "original": "Refactor daily lesson and navigation flow composition"
    },
    {
      "at": "2026-12-26T14:21:25Z",
      "sha": "47653863aa7287f0f35fba051ce4d446ea57cf7a",
      "original": "Record approved architecture milestone and bump register asset version"
    },
    {
      "at": "2026-12-26T14:21:43Z",
      "sha": "e8ad5a28d055aa3042ad9798eb224c36c1995d19",
      "original": "Merge PR #20 — architecture foundation and release register"
    }
  ]
},
{
  "at": "2026-12-25T12:10:00Z",
  "sha": "3d2262e119b9d3daa0dd2bc2757c009e4d73ce97",
  "text": "Обновлена методика обучения: индивидуальные маршруты, самостоятельное воспроизведение в разные дни, обязательное аудирование и собственное предложение, жизненные ситуации. Исправлено зацикливание при паузе звука и продолжение грамматики. 27 синтетических тестов прошли; реальный ИИ и Safari требуют проверки.",
  "original": "PR #19 — методика освоения слов",
  "related": [
    {
      "at": "2026-12-25T12:01:22Z",
      "sha": "79328df60ff41a2bf09e7c9532560c781e8ed856",
      "original": "Require independent recall, listening and sentence evidence in daily lessons"
    },
    {
      "at": "2026-12-25T12:11:30Z",
      "sha": "8892f670980ce184095d4723b00e7f63ff935280",
      "original": "Record approved learning methodology release in admin changelog"
    },
    {
      "at": "2026-12-25T12:11:44Z",
      "sha": "a6d8404e30eff1bc6e2356529bccfb65a5ea7e7f",
      "original": "Merge pull request #19 from MariGrizzzly/codex/learning-mastery-dec25"
    }
  ]
},
{
  "at": "2026-12-25T06:53:58Z",
  "sha": "b8653d0722691bf7cabc10d3ab0efaecbc35a481",
  "text": "Зимнее оформление: гирлянда по всей шапке, ёлочка за завершение дневного урока, снежный край стола, праздничные закладка и скрепка, цельные веточки. Загрузочный экран оформлен как зимняя ночь с интерактивным снегом; анимация и обработчики останавливаются после загрузки. Состояние ёлочки сохраняется между устройствами, основная учебная логика не изменена. 14 автоматических тестов прошли; проверка Safari на iPhone остаётся за владельцем. Тема отключается одним глобальным переключателем.",
  "original": "PR #18 — зимняя библиотека и экран загрузки",
  "related": [
    {
      "at": "2026-12-25T06:51:38Z",
      "sha": "6da68348dab92b0ddac9b6eaee0770d1be71ae1a",
      "original": "Refine winter decorations, daily tree and interactive loading snow"
    },
    {
      "at": "2026-12-25T06:54:19Z",
      "sha": "17e831de6acdaa7a68e015a87da2e1408b9f63c2",
      "original": "Record approved winter lights release in administration changelog"
    }
  ]
},
{
  "at": "2026-12-24T09:42:27Z",
  "sha": "9347748ec3023420ca396b76e87ca0ae987da1b5",
  "text": "Переработано зимнее оформление: хвоя с ягодами и огоньками в шапке, снежинки вместо звёздочек, рождественские детали карточек и клуба, колокольчик при завершении урока. Снег: до 16 снежинок на телефоне и 24 на компьютере, при вводе скрывается. Обложки и учебная логика сохранены. 7 автоматических тестов прошли.",
  "original": "PR #17 — интегрированный рождественский декор",
  "related": [
    {
      "at": "2026-12-24T09:42:28Z",
      "sha": "3238ee3bfc507af48b3c6dc4805ce0df877eee23",
      "original": "Record approved Christmas design update in admin change register"
    },
    {
      "at": "2026-12-24T09:42:46Z",
      "sha": "47de0c1c663c4ba5ec9748257d6b2b4758ace902",
      "original": "Merge pull request #17 from MariGrizzzly/design/winter-details-2026"
    }
  ]
},
{
  "at": "2026-12-24T06:35:13Z",
  "sha": "62c2353b4b86deaf2a3cf636bd0436200e73af8e",
  "original": "Merge pull request #16 from MariGrizzzly/design/winter-firs-2026",
  "text": "Зимнюю тему включили для всех участниц клуба. Снежинки падают с разными интервалами.",
  "related": [
    {
      "at": "2026-12-24T06:35:04Z",
      "sha": "05d90d00ebcc3c43f8a484417381af2ab067de5f",
      "original": "Enable winter globally without personal toggle; randomize snowfall"
    }
  ]
},
{
  "at": "2026-12-24T06:19:02Z",
  "sha": "e834ea97c2a01c050a57736d35f936d062315ecc",
  "text": "Добавлено временное зимнее оформление главной, уроков и клуба: иллюстрации ёлочек и лёгкий снег. Книжные обложки сохранены.",
  "original": "Winter theme"
},
{
  "at": "2026-12-24T06:10:28Z",
  "sha": "2805116b84e0a1ad54175e5533ac91d21f97fc2a",
  "original": "Merge pull request #15 from MariGrizzzly/docs/admin-audit-milestones",
  "text": "В реестр администрирования внесли результаты первого аудита, ускорение клуба и правила разработки.",
  "related": [
    {
      "at": "2026-12-24T06:09:56Z",
      "sha": "01fa7665b17b00fa95c772686afa9f8a7fe29fc1",
      "original": "docs: record audit milestones — src/admin/changelog.js"
    },
    {
      "at": "2026-12-24T06:09:58Z",
      "sha": "759d50c25c779b0bfef5d28ff3098c1aab1353f3",
      "original": "docs: record audit milestones — index.html"
    },
    {
      "at": "2026-12-24T06:10:01Z",
      "sha": "32dc8f5c9444e32e5a89edfc6f99b1f3392e3dfa",
      "original": "docs: record audit milestones — AGENTS.md"
    }
  ]
},
{
  "at": "2026-12-24T06:08:36Z",
  "sha": "b46d9d367c176df6250ae03337aa6652eb0f4144",
  "text": "Введён регламент AGENTS.md: требования к архитектуре, тестированию, безопасности, масштабируемости, ревью и публикации изменений.",
  "original": "docs: establish AI development and quality standards"
},
{
  "at": "2026-12-23T19:07:03Z",
  "sha": "988c23feaee5c60849a7ba6d004ef259f2da63d9",
  "text": "Комплексный аудит библиотеки: архитектура, производительность, безопасность, интерфейс и методология обучения. Отчёт audit.md и приоритеты доработок BACKLOG.md сохранены в репозитории.",
  "original": "Audit and prioritized backlog",
  "related": [
    {
      "at": "2026-12-23T18:08:02Z",
      "sha": "3d0bc4abc5454e666529bd6a4c54dbb8368bf187",
      "original": "Add December product audit and iPhone acceptance criteria"
    }
  ]
},
{
  "at": "2026-12-23T19:06:14Z",
  "sha": "cfdea1ddcc97455e9bdab68ed9d6f793e9ca3f3a",
  "text": "Мобильная оптимизация: устранены повторные вычисления наград и лишние перерисовки клуба. В синтетическом Node-тесте подготовка клубной полки ускорена с 1852 до 4 мс; 4 автоматических теста прошли. По отзыву владелицы на iPhone 16 исчезли зависания ввода и пустоты при прокрутке, переходы стали мгновенными.",
  "original": "Merge pull request #14 — ускорение наград и клуба",
  "related": [
    {
      "at": "2026-12-23T18:11:51Z",
      "sha": "227d4cb43b7fecc002fe6428e773a7e4788db595",
      "original": "Cache achievement calculations, defer scans during practice and update club shelves in place"
    }
  ]
},
{
  "at": "2026-12-21T07:18:40Z",
  "sha": "0e0889080c136b39c0e8c90a6a2aefc01f406ef8",
  "original": "Activate bilingual illustrated familiarity cards",
  "text": "Для слов из книг появились двуязычные карточки с иллюстрациями. Сцена сохраняется при перевороте. Для готовых сцен убрали лишние запросы перевода.",
  "related": [
    {
      "at": "2026-12-21T06:38:24Z",
      "sha": "99371c5e29b682cb46501fb3e8b42e4f60df4ec2",
      "original": "Add optimized original book memory illustrations"
    },
    {
      "at": "2026-12-21T06:39:24Z",
      "sha": "b696a85d3ebe05ee5dab23c4eed607998741eb99",
      "original": "Separate legacy translation and book cues; add compact illustrated memory cards"
    },
    {
      "at": "2026-12-21T06:39:31Z",
      "sha": "52c5bede85c1c921d1ce0d382b78d36a2fa115ae",
      "original": "Load revised illustrated book familiarity cards"
    },
    {
      "at": "2026-12-21T07:18:32Z",
      "sha": "94b0c8620c1163426542f67848d2419aedfea131",
      "original": "Use stable bilingual illustrated scene on both sides of book cards"
    },
    {
      "at": "2026-12-21T07:18:33Z",
      "sha": "ffc8dfdefa657946fc2c6e431ce39f354f9c10dc",
      "original": "Skip redundant translation requests for curated book scenes"
    }
  ]
},
{
  "at": "2026-12-20T10:40:56Z",
  "sha": "504857de39306e2e9e97ce8edfb733345ca3dca2",
  "original": "Merge pull request #13 from MariGrizzzly/feature/word-context-hints",
  "text": "При импорте слов можно сохранить контекст и использовать его как подсказку на ранних этапах обучения.",
  "related": [
    {
      "at": "2026-12-20T10:40:39Z",
      "sha": "ff2cf0b01e81a6fb33e6a98463a368e8cee7f591",
      "original": "Add optional context cues to vocabulary import and early lessons"
    }
  ]
},
{
  "at": "2026-12-19T20:14:01Z",
  "sha": "72e094a7a9ab10177a3fe02dd27dc6c30dd3cd42",
  "original": "Publish club simplifications with fresh script versions",
  "text": "Из клуба убрали неиспользуемую сводку по грамматике, связанный запрос и сноску под графиком.",
  "related": [
    {
      "at": "2026-12-19T20:13:47Z",
      "sha": "f687425dd410a63a6679a58267e47da7be1d66e2",
      "original": "Remove unused grammar summary block and RPC from club page"
    },
    {
      "at": "2026-12-19T20:13:54Z",
      "sha": "39b5d19ee87a98d0cfd725864bfc8bc1dd5440f2",
      "original": "Remove explanatory footnote below club activity chart"
    }
  ]
},
{
  "at": "2026-12-19T20:06:05Z",
  "sha": "3545d5916b6884a6cc5bc1e03321aba6f29a85ce",
  "original": "Publish concise club awards gallery UI",
  "text": "Вместо длинной стены обычных наград в клубе появилась компактная сводка с постраничным просмотром.",
  "related": [
    {
      "at": "2026-12-19T20:05:47Z",
      "sha": "1696efcfcda1cf0b5943cb43bfeb41e3cbcd6f63",
      "original": "Replace crowded ordinary award wall with compact progress summary and paginated collection"
    },
    {
      "at": "2026-12-19T20:05:58Z",
      "sha": "37fdca0022156fa899d45331c6087e5dfe84e558",
      "original": "Style compact club award progress rows without changing library theme"
    }
  ]
},
{
  "at": "2026-12-19T20:03:50Z",
  "sha": "fd6ec34d7c4d1180ab4375dd46508a4f77e7006b",
  "original": "Publish rollback of club deferred awards rendering",
  "text": "Уменьшили число перерисовок клуба, сгруппировали данные графика по датам. Отложенный показ наград отменили после проблем с прокруткой на телефоне.",
  "related": [
    {
      "at": "2026-12-19T20:00:55Z",
      "sha": "be4e0771c7207116a46abd59cfd81faa50469ca5",
      "original": "Reduce club reopen re-renders and index chart activity by date"
    },
    {
      "at": "2026-12-19T20:01:09Z",
      "sha": "66893ee95db079dd7ab7e24c29310db6ffbb5109",
      "original": "Let club main content paint before building large achievement collection"
    },
    {
      "at": "2026-12-19T20:01:17Z",
      "sha": "742b20f95cf9f74f2dcc1c974d2d83ab4873cac2",
      "original": "Schedule large club awards after first animation frame"
    },
    {
      "at": "2026-12-19T20:01:22Z",
      "sha": "9ebbb02aa7880ce10c9c249eb2056e423afdf5a1",
      "original": "Publish faster club navigation and rendering"
    },
    {
      "at": "2026-12-19T20:03:32Z",
      "sha": "0a5ee4c6cc200372355ed1473d9c62fac2098652",
      "original": "Revert deferred club achievements rendering after mobile scrolling regression"
    }
  ]
},
{
  "at": "2026-12-19T19:54:27Z",
  "sha": "faca80eaf008732264b060cc3dbd43ac1cc26a96",
  "original": "Publish cached standalone textures and lighter club background refresh",
  "text": "Сократили фоновые обновления клуба при прокрутке. Текстуры бумаги и стола браузер теперь сохраняет отдельно.",
  "related": [
    {
      "at": "2026-12-19T19:53:27Z",
      "sha": "e6f6d91f8a75d01b4672eda0132d789413be16b5",
      "original": "Reduce background club refreshes while mobile user is scrolling"
    },
    {
      "at": "2026-12-19T19:54:07Z",
      "sha": "512d60c9019519c7f3a9d2248277025ba2974914",
      "original": "Store existing paper and desk JPEG textures as independently cached assets"
    },
    {
      "at": "2026-12-19T19:54:17Z",
      "sha": "920d21c5aee56804bd3071986088a24838257d74",
      "original": "Reference separately cached original JPEG without altering visual texture"
    },
    {
      "at": "2026-12-19T19:54:20Z",
      "sha": "e2e4342228883806eb8c0f60df04d74ecd7c4454",
      "original": "Reference separately cached original JPEG without altering visual texture"
    }
  ]
},
{
  "at": "2026-12-19T19:47:14Z",
  "sha": "9122b1988e2d9e73e6d87f0c14e8274a882b8c72",
  "original": "Load split CSS in original cascade order",
  "text": "Разделили стили главной, уроков и мобильной версии по файлам, сохранив порядок их применения.",
  "related": [
    {
      "at": "2026-12-19T19:21:20Z",
      "sha": "39a2fdf488e2ff69ef2850bc2947a83c1c412706",
      "original": "Extract mobile desk and lesson layout overrides into dedicated stylesheet"
    },
    {
      "at": "2026-12-19T19:21:23Z",
      "sha": "c2208ba87062afe63e0435bb796be8255423d981",
      "original": "Remove extracted mobile layout overrides from base stylesheet"
    },
    {
      "at": "2026-12-19T19:21:27Z",
      "sha": "7c197f93e07bc4d22ab73eaaa96c7b0187c28a35",
      "original": "Load extracted mobile stylesheet after base CSS"
    },
    {
      "at": "2026-12-19T19:47:03Z",
      "sha": "c293771d2ed982d57791c7c7941538c426789b25",
      "original": "Separate ordered desk layout styles from shared theme"
    },
    {
      "at": "2026-12-19T19:47:05Z",
      "sha": "790ca6efb23f98744594a4fd5ca5f2c57d8de78b",
      "original": "Separate ordered desk layout styles from shared theme"
    },
    {
      "at": "2026-12-19T19:47:08Z",
      "sha": "797a9bc89a368b99ac83bd224ea5befa51c8afd6",
      "original": "Keep base theme styles only in library stylesheet"
    }
  ]
},
{
  "at": "2026-12-19T14:26:59Z",
  "sha": "e25c52ebdc482e9639fce3810fc6704938bc9717",
  "original": "Restore context exercises for all verbs; remove overbroad exclusions",
  "text": "Вернули контекстные упражнения для всех глаголов после слишком широкого исключения неоднозначных примеров.",
  "related": [
    {
      "at": "2026-12-19T14:22:57Z",
      "sha": "e7d9346dd857d392ebcb4a3aec617525523d4350",
      "original": "Exclude ambiguous contrast verbs from single-answer cloze exercises"
    },
    {
      "at": "2026-12-19T14:23:06Z",
      "sha": "8ffec08276e486543c6c55a66b8ef19569f0c305",
      "original": "Load guarded lesson context validator"
    }
  ]
},
{
  "at": "2026-12-19T14:16:41Z",
  "sha": "f17e0829d2ba26be695407c0694faf790928555a",
  "original": "Refresh listening task styling",
  "text": "Обновили кнопки управления в заданиях на слух и оформление вариантов ответа.",
  "related": [
    {
      "at": "2026-12-19T14:16:39Z",
      "sha": "474a3543889a5cf2c6da4d61682672a8b80ca2aa",
      "original": "Refine listening exercise controls and de-emphasize audio opt-out"
    }
  ]
},
{
  "at": "2026-12-19T14:10:32Z",
  "sha": "4f82ae49e5d1b274baf39c105219e541da5f8782",
  "original": "Bust cache for club crash fix",
  "text": "Исправили сбой при открытии клуба после удаления старой таблицы.",
  "related": [
    {
      "at": "2026-12-19T14:10:23Z",
      "sha": "2ade28438edffa2d645a31543853c7ce9567309a",
      "original": "Fix club crash caused by removed daily table reference"
    },
    {
      "at": "2026-12-19T14:10:28Z",
      "sha": "e29bfaa3be2dc846ada070b3e92c3cc7e5607f1a",
      "original": "Remove undefined table variable that crashed club view"
    }
  ]
},
{
  "at": "2026-12-19T13:58:37Z",
  "sha": "6bac7632e5a787951f29a28c09631f8d8ad0c2bf",
  "original": "Refresh club chart assets",
  "text": "В клубе появился график активности по дням. Нажатие на точку открывает подробности выбранного дня.",
  "related": [
    {
      "at": "2026-12-19T13:47:27Z",
      "sha": "d0e9e3efe07d410b473c71f8500dacfbb1f05c7e",
      "original": "Replace cumulative vocabulary chart with daily club activity and lesson counts"
    },
    {
      "at": "2026-12-19T13:47:35Z",
      "sha": "6500b92b3c178c1210b9c1769f85037c739ba343",
      "original": "Refresh club activity chart script cache"
    },
    {
      "at": "2026-12-19T13:53:05Z",
      "sha": "98803d329bc4282b94e99b9b9aff0c3ca67ef045",
      "original": "Style club activity cards and daily breakdown"
    },
    {
      "at": "2026-12-19T13:53:08Z",
      "sha": "b1d188b7390d0bdbf01fae01d698117b6830b5ab",
      "original": "Refresh club stylesheet cache"
    },
    {
      "at": "2026-12-19T13:58:29Z",
      "sha": "4b7d333ddc68192ad0e68aba35462d051b6761e1",
      "original": "Select daily activity by clicking chart points; remove expanded daily list"
    },
    {
      "at": "2026-12-19T13:58:35Z",
      "sha": "a83a7c3648e315f6239e5d4b82b8bcfd693901c9",
      "original": "Style selectable chart points and selected day heading"
    }
  ]
},
{
  "at": "2026-12-19T13:30:41Z",
  "sha": "df6bda45c3ad460d65be14d5a7d501c30499d3d9",
  "original": "Use real achievement timing and immediate accurate lesson results (#12)",
  "text": "Уточнили время получения достижений и вывод результата сразу после завершения урока."
},
{
  "at": "2026-12-18T09:36:15Z",
  "sha": "62c475bec3fdc8085f23c46417d2669d39a332fa",
  "original": "Refresh vocabulary selection and sync scripts",
  "text": "Добавили редактируемые тематические подборки, резерв из 300 слов и синхронизацию личных настроек выбора.",
  "related": [
    {
      "at": "2026-12-18T09:36:11Z",
      "sha": "2fb6d5a74497068eddbd37f9a65a9c64c4eb2cee",
      "original": "Add editable themed vocabulary selections and 300-word reserve"
    },
    {
      "at": "2026-12-18T09:36:13Z",
      "sha": "e235342289776589904fec95e5e24a84f3c013ec",
      "original": "Preserve personal vocabulary selection preferences in sync"
    }
  ]
},
{
  "at": "2026-12-18T09:13:16Z",
  "sha": "7d00e9201f032f578d52ee5697b257cb706c6d6f",
  "original": "Reject partial-expression blanks in vocabulary exercises (#11)",
  "text": "Контекстные подсказки готовятся заранее. В переводе выделено нужное значение. В задании с пропуском скрывается выражение целиком.",
  "related": [
    {
      "at": "2026-12-17T21:08:44Z",
      "sha": "24b9baaeebb66a9f5470b01fa0af0da12db3b5bc",
      "original": "Remove translation wait and prefetch upcoming cues"
    },
    {
      "at": "2026-12-18T09:08:55Z",
      "sha": "022b60b54169aff28e138f70046170b50afe1d52",
      "original": "Show the target Russian meaning in contextual exercises (#10)"
    }
  ]
},
{
  "at": "2026-12-17T20:50:49Z",
  "sha": "89a2cf654a32cbb19ee18e28e281b1bd32303ac2",
  "original": "Fix mobile reward animation and repeat popups",
  "text": "Исправили анимацию получения наград на телефоне и повторные всплывающие окна.",
  "related": [
    {
      "at": "2026-12-17T13:58:32Z",
      "sha": "89616a719b725e4002c14c16de9ce294c719d526",
      "original": "Stabilize mobile award claim animation (#2)"
    }
  ]
},
{
  "at": "2026-12-17T20:41:28Z",
  "sha": "321ed3529c51a85e06113df2ae353759d8a54c77",
  "original": "Keep successful exercise feedback concise",
  "text": "Перевод в контекстном задании фиксируется перед показом. Комментарии к правильным ответам стали короче.",
  "related": [
    {
      "at": "2026-12-17T20:37:39Z",
      "sha": "f0f8258581d390b4cea70f152fb2ee81545dbc92",
      "original": "Freeze contextual translation before displaying the exercise"
    }
  ]
},
{
  "at": "2026-12-17T15:26:07Z",
  "sha": "9c467c7cdc730e0a8424cd8b986c7d340f58165d",
  "original": "Keep the displayed lesson verdict stable",
  "text": "Грамматику включили в основной урок. Итоги стали учитывать историю занятий и сохранять текст при повторном показе.",
  "related": [
    {
      "at": "2026-12-17T14:07:05Z",
      "sha": "6a72df290acd8f8d1606e13c93f85947335ae9a8",
      "original": "Personalized lesson verdicts backed by learning history"
    },
    {
      "at": "2026-12-17T14:20:35Z",
      "sha": "063c0ce08c545998aa9eeff1fd452f0f0bd6126f",
      "original": "Unify grammar with the main lesson and refine its closing note"
    }
  ]
},
{
  "at": "2026-12-17T10:25:30Z",
  "sha": "2230679ea709710f64e2a5e41302de170cc9a85d",
  "original": "Remove browser focus and tap outline from home logo",
  "text": "Убрали лишнюю обводку при нажатии на логотип на главной."
},
{
  "at": "2026-12-15T07:00:23Z",
  "sha": "d45c6bfc3fcb36b4b8c9f594666dba00cf9fd25b",
  "original": "Enforce shared grammar note hierarchy and refresh assets",
  "text": "Восстановили навигацию в грамматике после входа и привели заголовки, правила и заметки к единому оформлению.",
  "related": [
    {
      "at": "2026-12-15T06:55:55Z",
      "sha": "12aafe3432e842300f5ca96ec622a7e68441f6ae",
      "original": "Refine grammar notes visual hierarchy"
    },
    {
      "at": "2026-12-15T06:55:57Z",
      "sha": "397d6a440844d0eb61d46832e9bd245d82778cf0",
      "original": "Refine grammar notes visual hierarchy"
    },
    {
      "at": "2026-12-15T06:56:00Z",
      "sha": "4fe197470b9369591dd6cfb514d3689956806dda",
      "original": "Refine grammar notes visual hierarchy"
    },
    {
      "at": "2026-12-15T06:58:36Z",
      "sha": "19bf77202bf7a346f639fa59521c4c3607f25bcd",
      "original": "Restore navigation in authenticated grammar screens and highlight clock expressions"
    },
    {
      "at": "2026-12-15T06:58:38Z",
      "sha": "757a1796dfeeb5f01faf0a79edf9406024611fb3",
      "original": "Refresh grammar assets after navigation fix"
    },
    {
      "at": "2026-12-15T07:00:19Z",
      "sha": "572daf4d9895ce9ab331af995173d6bc557a6dba",
      "original": "Enforce shared grammar note hierarchy and refresh assets"
    },
    {
      "at": "2026-12-15T07:00:21Z",
      "sha": "123358059b562130d181b6d03b531bec659aafc4",
      "original": "Enforce shared grammar note hierarchy and refresh assets"
    }
  ]
},
{
  "at": "2026-12-14T09:04:14Z",
  "sha": "148d240a0d0550811dee06c5eace11f2b52114d6",
  "original": "Refresh answer-dispute script on mobile browsers",
  "text": "Исправили обозначения типов заданий. Частичные ответы исключили из подсчёта наград за ошибки. Уточнили порядок оспаривания опечаток.",
  "related": [
    {
      "at": "2026-12-14T09:00:51Z",
      "sha": "12dce943eb87a6e30b4634532ea0500580bb113f",
      "original": "Fix mechanic identifiers and exclude partial answers from error achievements"
    },
    {
      "at": "2026-12-14T09:04:04Z",
      "sha": "bec7b59103210214bf71298ae98cadf49f76ff04",
      "original": "Offer answer dispute before recording spelling errors in lessons and written practice"
    }
  ]
},
{
  "at": "2026-12-14T07:05:24Z",
  "sha": "6deac4e87f9d57b4c2fd8bdcd25b7610164546e1",
  "original": "Publish verified librarian event triggers",
  "text": "Реплики библиотекаря в клубе связали с подтверждёнными событиями занятий за текущий день.",
  "related": [
    {
      "at": "2026-12-14T07:05:14Z",
      "sha": "ad50101db018e370a3edb5da22a5a135d80c99cc",
      "original": "Connect verified learning events to club librarian messages"
    },
    {
      "at": "2026-12-14T07:05:17Z",
      "sha": "d3ececd07758c753c619c28714c4bde8c0cbc255",
      "original": "Expose verified same-day club event evidence"
    }
  ]
},
{
  "at": "2026-12-13T16:55:04Z",
  "sha": "e2acdc747719d71aca25180afb3eb5a15f25824f",
  "original": "Publish simplified lesson end and personal word collection card",
  "text": "Упростили выбор следующего действия после урока. Первой карточкой среди подборок стало добавление собственных слов.",
  "related": [
    {
      "at": "2026-12-13T16:54:51Z",
      "sha": "936bb061e988744cb64b53ffbb2cb78af757e7a0",
      "original": "Simplify lesson completion to next chapter or two learning paths"
    },
    {
      "at": "2026-12-13T16:54:58Z",
      "sha": "ce51ada883b726945ca1aeb0b685c18f31bc854e",
      "original": "Add personal vocabulary entry as first collection card"
    }
  ]
},
{
  "at": "2026-12-13T16:50:09Z",
  "sha": "52412b391da9eea46b796fd6be6a0352b5e4925b",
  "original": "Publish nonblocking translation grading fallback",
  "text": "Если проверка альтернативного перевода недоступна, можно продолжить упражнение и сравнить ответ со словарным вариантом.",
  "related": [
    {
      "at": "2026-12-13T16:50:04Z",
      "sha": "97780c05ad71d286a68abbc29fbc1a5183a9579d",
      "original": "Keep recall exercises usable when semantic grading fails and remove redundant AI audit"
    }
  ]
},
{
  "at": "2026-12-13T16:19:05Z",
  "sha": "e3833b117b50567384851f0783de3cb306462e19",
  "original": "Publish encounter wording and single replenishment offer",
  "text": "Изменили подпись на карточке знакомства и убрали повторное предложение пополнить словарь в конце главы.",
  "related": [
    {
      "at": "2026-12-13T16:18:55Z",
      "sha": "bfade94c74f005597480881182781b70c5173452",
      "original": "Use playful first encounter rating label"
    },
    {
      "at": "2026-12-13T16:18:58Z",
      "sha": "954daf21ed65c30296c0dba8c7e48c032e27c945",
      "original": "Avoid duplicate vocabulary replenishment offers on lesson completion"
    }
  ]
},
{
  "at": "2026-12-13T16:02:34Z",
  "sha": "938e3502c3462b516c36eeba93def1236b8c5922",
  "original": "Publish rotating answer override labels",
  "text": "Изменение формы слова больше не приравнивается автоматически к опечатке. У кнопки оспаривания появились разные подписи.",
  "related": [
    {
      "at": "2026-12-13T15:57:30Z",
      "sha": "9ecf1e7f1df012cb4d62fd19f05d3c7c952a8842",
      "original": "Prevent word form changes from being accepted as typos"
    },
    {
      "at": "2026-12-13T15:57:34Z",
      "sha": "abd7e810547304e6cb53fbf1bb4afa81b3a4b144",
      "original": "Publish word form safeguard"
    },
    {
      "at": "2026-12-13T16:02:29Z",
      "sha": "2e0ed6e0c752c5c332defa566147896cc968517b",
      "original": "Rotate playful answer override labels with gender-aware wording"
    }
  ]
},
{
  "at": "2026-12-13T15:57:04Z",
  "sha": "38c23982dbe05c305bd3abc75138f53036788c74",
  "original": "Publish unified vocabulary grading and answer override",
  "text": "Проверку артиклей согласовали для обоих направлений перевода. Письменный ответ можно оспорить до записи ошибки.",
  "related": [
    {
      "at": "2026-12-13T15:56:36Z",
      "sha": "5a020cd37ba0ca1a725b38c25dcb154c7b904dcc",
      "original": "Unify vocabulary article matching in both directions"
    },
    {
      "at": "2026-12-13T15:56:50Z",
      "sha": "1edfdf71581961dc3be18727aad5b843d333060d",
      "original": "Defer disputed typed grades and allow learner to accept before recording"
    }
  ]
},
{
  "at": "2026-12-13T15:46:48Z",
  "sha": "15e05478a8c3405831b3c3a09a47fe105d3be504",
  "original": "Publish temporary listening pause",
  "text": "Аудирование можно поставить на паузу на 15 минут. Пропущенное задание не считается ошибкой.",
  "related": [
    {
      "at": "2026-12-13T15:46:35Z",
      "sha": "07cd3642222b7152ce59a9288abbc430e4227124",
      "original": "Pause listening for fifteen minutes without grading skipped tasks"
    },
    {
      "at": "2026-12-13T15:46:45Z",
      "sha": "8e27d3e9e8ce277760f04f81e5843f6e93298faa",
      "original": "Exclude auditory tasks from adaptive selection during listening pause"
    }
  ]
},
{
  "at": "2026-12-13T15:20:38Z",
  "sha": "0bf0515b594dab34e073d48a7c3d807fba22ae4c",
  "original": "Publish richer achievement events and ordinary goals",
  "text": "Награды учитывают выполнение дневной цели, освоение слов, работу над ошибками и грамматику.",
  "related": [
    {
      "at": "2026-12-13T15:19:59Z",
      "sha": "c1b802a904a41d77924a8fce879a6fedf3131c8b",
      "original": "Record actual goal completion, mastery and resolved error-book transitions"
    },
    {
      "at": "2026-12-13T15:20:09Z",
      "sha": "fd1fb1f8ef08ea8a057881c6c7b1b4c0e680478c",
      "original": "Use actual daily goal and error resolution events for ordinary awards"
    },
    {
      "at": "2026-12-13T15:20:35Z",
      "sha": "85605ea6dc9a22169c19809e57c0eb2a7e28c28d",
      "original": "Diversify secret awards with goal, error-book and grammar events"
    }
  ]
},
{
  "at": "2026-12-13T15:17:01Z",
  "sha": "1082bec7c83da1214b77ea9e6e31fc3de2971798",
  "original": "Publish event-based secret awards and expanded ordinary collections",
  "text": "Расширили обычные личные и совместные достижения. Заменили 35 повторяющихся условий секретных наград, подключили проверку по событиям занятий.",
  "related": [
    {
      "at": "2026-12-13T15:15:59Z",
      "sha": "bf8266ec9cd2d909c1c0a96199f7e21f22d58bbc",
      "original": "Replace 35 repetitive secret conditions with distinct learning-journal events"
    },
    {
      "at": "2026-12-13T15:16:07Z",
      "sha": "d04e3e59f41c98a6095156411f5d489b7d68cc3b",
      "original": "Feed actual recorded learning events to achievement evaluators"
    },
    {
      "at": "2026-12-13T15:16:28Z",
      "sha": "c37df5945be8ad0d8851c1fba84761640a89d80e",
      "original": "Add ordinary achievement milestones for personal and joint learning"
    },
    {
      "at": "2026-12-13T15:16:45Z",
      "sha": "f756c6aaf655ad2270dbf069ef73eefa5a7484c9",
      "original": "Persist expanded ordinary awards and render progress books alongside secret collections"
    },
    {
      "at": "2026-12-13T15:16:48Z",
      "sha": "8bab64e5c23ecc614bba0ec0f27d24a29ad93a4f",
      "original": "Display expanded visible club achievement collection"
    }
  ]
},
{
  "at": "2026-12-13T14:05:45Z",
  "sha": "57c48226c886e25a28ed1c267c6656316fac364e",
  "original": "Publish clickable secret books and unique reward remarks",
  "text": "Секретные награды открываются нажатием на обложку книги. Для наград написали отдельные реплики библиотекаря.",
  "related": [
    {
      "at": "2026-12-13T14:03:57Z",
      "sha": "61a67b521e6024da3122805ea055012e16102999",
      "original": "Open secret awards directly from their book covers, including viewed books"
    },
    {
      "at": "2026-12-13T14:05:29Z",
      "sha": "ee683c7330896717378b74296696211a58715a48",
      "original": "Replace repeated secret reward remarks with individually written contextual copy"
    },
    {
      "at": "2026-12-13T14:05:42Z",
      "sha": "18bd703e961d011cd86a3033c9724e63ed1f8c24",
      "original": "Make collection covers clean accessible clickable books"
    }
  ]
},
{
  "at": "2026-12-13T13:50:20Z",
  "sha": "387975e1fe4e7db01209228b65e3769d981c1cba",
  "original": "Publish readable secret achievement copy",
  "text": "В секретных наградах заменили технические счётчики понятными названиями и пояснениями.",
  "related": [
    {
      "at": "2026-12-13T13:50:07Z",
      "sha": "dcaedec43f9cacfdbbdf2f05a0648c6cb4766b1a",
      "original": "Replace technical reward counters with readable names and explicit conditions"
    },
    {
      "at": "2026-12-13T13:50:16Z",
      "sha": "16948c6134bc23cc2f3a8382ab6aca13003731f8",
      "original": "Display one title, plain criterion and optional librarian remark"
    }
  ]
},
{
  "at": "2026-12-13T13:42:02Z",
  "sha": "d9ff3eea888bc51e6135b10790fab6a4f412292d",
  "original": "Publish learning journal and spaced reward notifications",
  "text": "Добавили журнал учебных событий с защитой от дублей, включая грамматику и аудирование. Между уведомлениями о наградах появилась пауза.",
  "related": [
    {
      "at": "2026-12-13T13:41:21Z",
      "sha": "5cc9f8bd59cb3dff83ba3837bd8f59a76d9aa938",
      "original": "Simplify secret award hierarchy and space automatic celebrations"
    },
    {
      "at": "2026-12-13T13:41:41Z",
      "sha": "1bbda5b28b03b8baf4c40fd4c95cb563e7c09e06",
      "original": "Introduce isolated deduplicated learning event journal"
    },
    {
      "at": "2026-12-13T13:41:52Z",
      "sha": "c8bdad905112624f1fcfcca8fe1c038fc32e24f5",
      "original": "Record real grammar and listening events without changing exercises"
    },
    {
      "at": "2026-12-13T13:41:55Z",
      "sha": "268952120d54fd4fab1c780251b7846466fd1bbc",
      "original": "Record real grammar and listening events without changing exercises"
    }
  ]
},
{
  "at": "2026-12-13T13:37:51Z",
  "sha": "1cdae9dd8f21904be8702f3ad3b15fbdd98f47eb",
  "original": "Publish forward-only secret award corrections",
  "text": "Уточнили условия наград за время занятий и завершение главы. Для новых начислений учитываются реальные действия после исправления. Улучшили читаемость названий и условий.",
  "related": [
    {
      "at": "2026-12-13T13:37:01Z",
      "sha": "4b0e8bc30cfbbb06d6572993bea6cb64c5955cd1",
      "original": "Require new activity and real lesson completion for time awards"
    },
    {
      "at": "2026-12-13T13:37:19Z",
      "sha": "85270e4b9960878df44a1a086f8dd1dd1dea770f",
      "original": "Align achievement eligibility with server correction timestamp"
    },
    {
      "at": "2026-12-13T13:37:37Z",
      "sha": "0540a4f97900949a76ed8d45a68e515e9959e61c",
      "original": "Show award criteria and record new lesson completions; exclude invalid retroactive awards"
    },
    {
      "at": "2026-12-13T13:37:48Z",
      "sha": "01af73fc0180ef2ea86d310830a6b90e3c941c04",
      "original": "Improve secret award title fit and condition readability"
    }
  ]
},
{
  "at": "2026-12-13T12:52:00Z",
  "sha": "19ffbe6a7cb289c57bd9edd3796ff8a5065f453f",
  "text": "Добавлены 500 секретных достижений: 250 личных и 250 клубных, включая 100 сомнительных наград за курьёзные ошибки. Личная коллекция в прогрессе, общая в клубе, отдельное оформление и облачное хранение получения и просмотра. Условия скрыты до получения; расширенная фиксация учебных событий и обычные достижения требуют дальнейшей доработки",
  "original": "Publish secret collections",
  "related": [
    {
      "at": "2026-12-13T12:52:00Z",
      "sha": "b739479a12b2a1e36414b560095a337c02e56dd2",
      "original": "Add secret achievement catalog and evidence predicates"
    },
    {
      "at": "2026-12-13T12:52:00Z",
      "sha": "53ac1169053830f034163e2588acd30224feda11",
      "original": "Persist secret awards and show personal and shared collections"
    },
    {
      "at": "2026-12-13T13:11:08Z",
      "sha": "76c4ea35495bd7c28d67c8f3af5884f9e3afa80f",
      "original": "Expose only earned secret books on the club shelf"
    },
    {
      "at": "2026-12-13T13:11:11Z",
      "sha": "8e8f8a7c1e2e4c56465a60baa3523a0b704afbb8",
      "original": "Style secret editions and dubious achievements"
    },
    {
      "at": "2026-12-13T13:35:09Z",
      "sha": "5d2dcb3d1776ec926a16f4101fcc16853c668b4a",
      "original": "Record approved secret achievement expansion in change register"
    },
    {
      "at": "2026-12-13T13:35:12Z",
      "sha": "25617eeba4af6e3a6ef157a2118b7dd37775d149",
      "original": "Publish approved register entry"
    }
  ]
},
{
  "at": "2026-12-13T12:40:57Z",
  "sha": "29f7cd85b65dbd2e0cbf1a8ec48c4857b2081724",
  "original": "Publish rotating award congratulations",
  "text": "Обновили поздравления и подписи кнопок получения наград. При открытии окна фокус переходит на заголовок.",
  "related": [
    {
      "at": "2026-12-13T12:35:43Z",
      "sha": "2200aa3c006cb59ab0d8cd541d5dbeec6324aabf",
      "original": "Personalize reward copy and rotate approved claim labels; focus dialog heading"
    },
    {
      "at": "2026-12-13T12:35:45Z",
      "sha": "005bbb5ac40690d2da9a97847d1fbaa73f74d874",
      "original": "Match award dialog keyboard focus to library palette"
    },
    {
      "at": "2026-12-13T12:35:48Z",
      "sha": "b445ab50aaaed227ea84674c785d598079fd7453",
      "original": "Publish award text and focus refinements"
    },
    {
      "at": "2026-12-13T12:40:55Z",
      "sha": "ea60ec9b5278d9e0c35715d1180012be9e34e135",
      "original": "Rotate approved humorous club award headlines"
    }
  ]
},
{
  "at": "2026-12-13T12:27:03Z",
  "sha": "12bb4dbd473eb558fd21dc26691402ec33c583aa",
  "original": "Publish librarian chronicles and award ceremony",
  "text": "Библиотекарь комментирует события клуба. Появились индикаторы новых наград и анимация получения книги. Просмотр награды учитывается для каждой читательницы отдельно.",
  "related": [
    {
      "at": "2026-12-13T12:25:24Z",
      "sha": "ea0e24737c16175882d98b4b893f68464fd4311d",
      "original": "Add approved librarian voice and contextual phrase rotation"
    },
    {
      "at": "2026-12-13T12:26:08Z",
      "sha": "3a470e43f189c1ad44cfd3128625a690da54e210",
      "original": "Add per-reader cloud award acknowledgments and book collection ceremony"
    },
    {
      "at": "2026-12-13T12:26:29Z",
      "sha": "0f80981a1df0faed72b237b5f65afb8f704385a9",
      "original": "Integrate contextual club messages and new award indicators"
    },
    {
      "at": "2026-12-13T12:26:49Z",
      "sha": "3cc50bd0fb7ea08f0e79fb53f24012dc1e4368c1",
      "original": "Style subtle club rotation and animated award book in library aesthetic"
    },
    {
      "at": "2026-12-13T12:27:00Z",
      "sha": "daadde713bbab33f073e1e85e637756ba077fb91",
      "original": "Throttle receipt refresh and avoid repeated cloud reads"
    }
  ]
},
{
  "at": "2026-12-13T10:58:37Z",
  "sha": "28ef06bbbd3924f37c7995fb82caf796d8eb6e42",
  "original": "Enable independent cloud checkpoint synchronization",
  "text": "Для грамматики, аудирования и отдельных тренировок добавили сохранение в облаке с проверкой версии при конфликте устройств.",
  "related": [
    {
      "at": "2026-12-13T10:58:11Z",
      "sha": "34023783ed4703c9701884a5e22a02d2328321e2",
      "original": "Add isolated revision-checked cloud checkpoints for non-daily training"
    },
    {
      "at": "2026-12-13T10:58:21Z",
      "sha": "c41539242888f03b98a793f06d5e289cdeaf1cc8",
      "original": "Connect training checkpoint persistence to cloud sync"
    },
    {
      "at": "2026-12-13T10:58:23Z",
      "sha": "4e48104549a3de8999a6ef22b698a7c155c33206",
      "original": "Connect training checkpoint persistence to cloud sync"
    },
    {
      "at": "2026-12-13T10:58:26Z",
      "sha": "ace917c3f6292388728dfbf9782fd4f605ddb135",
      "original": "Connect training checkpoint persistence to cloud sync"
    },
    {
      "at": "2026-12-13T10:58:35Z",
      "sha": "473411333f568bda44ab24fd1e0501e3c33edb42",
      "original": "Keep existing daily cloud flush entirely unchanged"
    }
  ]
},
{
  "at": "2026-12-13T10:53:49Z",
  "sha": "7a76ce7beef7bc0fb9b73d085c2a8c1d5ae4f258",
  "original": "Publish article grading and home copy fixes",
  "text": "Исправили склонение количества слов на главной, формулировки обратной связи и проверку артиклей в ежедневном уроке.",
  "related": [
    {
      "at": "2026-12-13T10:53:28Z",
      "sha": "8e1463fd90a9eac132a1c9a69cabb486bc312940",
      "original": "Fix word count inflection and learner-facing feedback"
    },
    {
      "at": "2026-12-13T10:53:31Z",
      "sha": "4f0f86a411b14f10d8acec02937b4b6bab3eb861",
      "original": "Fix word count inflection and learner-facing feedback"
    },
    {
      "at": "2026-12-13T10:53:34Z",
      "sha": "dd053c43570d54e951231f24fb4a7303f17490d6",
      "original": "Fix word count inflection and learner-facing feedback"
    },
    {
      "at": "2026-12-13T10:53:46Z",
      "sha": "0097d5012a55f9aa772fbe82b9380e6597efa86f",
      "original": "Handle article differences directly in active ladder checker"
    }
  ]
},
{
  "at": "2026-12-13T07:41:58Z",
  "sha": "888702b5aa87949233750d5570f1c97dfe129672",
  "text": "Сохранение незавершённых занятий при выходе: удалена кнопка «Продолжить позже», добавлено локальное восстановление грамматики, игровых тренировок и аудирования, сохранение очереди урока дня при переходах",
  "original": "Flush daily queue on exit and hide invalid practice resume controls",
  "related": [
    {
      "at": "2026-12-13T07:41:35Z",
      "sha": "e65b6ca70b291afbc088e85c99ca343a9883b1ef",
      "original": "Restore listening route on reload"
    },
    {
      "at": "2026-12-13T07:41:33Z",
      "sha": "59aec9e9058bcca15a4bb885f294f4d2ff230387",
      "original": "Resume listening practice after leaving or reloading"
    },
    {
      "at": "2026-12-13T07:41:21Z",
      "sha": "c1186e9b4eecfed70dfb0d7f91ee2dfa75c00628",
      "original": "Keep unfinished manual practice available across navigation and reload"
    },
    {
      "at": "2026-12-13T07:37:41Z",
      "sha": "6e2a159a19a3e36c56de5de12e4dfeaf4ca730fc",
      "original": "Simplify grammar screens, persist unfinished round and prevent stale answer feedback"
    }
  ]
},
{
  "at": "2026-12-13T07:41:56Z",
  "sha": "9cdce04866a049a4ebbdb89970fc3bf42f60858d",
  "text": "Переработка грамматики: смешанная практика изученных правил без подсказки названием, интервалы до 90 дней с этапом 60 дней, повторение ошибок, ограничение повышения уровня и приоритет грамматики перед дополнительным повторением; упрощены экраны заданий",
  "original": "Prefer contrasting learned grammar rules and preserve unfinished introductory practice",
  "related": [
    {
      "at": "2026-12-13T07:41:44Z",
      "sha": "0287f284cbcc7a236de07718b67ffcc6630f7d09",
      "original": "Prioritize pending grammar before optional vocabulary repetition"
    },
    {
      "at": "2026-12-13T07:41:04Z",
      "sha": "de556ab9187a14bd300c7dac3197c3cca8068b36",
      "original": "Interleave grammar rules and contrast known prepositions; guard daily progression and schedule mistakes"
    },
    {
      "at": "2026-12-13T07:38:01Z",
      "sha": "cdab49305b6790112057ca9764d4f0c1b7f07536",
      "original": "Polish exercise hierarchy and preserve vocabulary recall and grammar route"
    },
    {
      "at": "2026-12-13T07:37:54Z",
      "sha": "b40576bf19529d3be2364d0389998a96aae4070c",
      "original": "Polish exercise hierarchy and preserve vocabulary recall and grammar route"
    },
    {
      "at": "2026-12-13T07:37:56Z",
      "sha": "aa70a1b191cd881578885086c4dd6bdc8ef4a6c8",
      "original": "Polish exercise hierarchy and preserve vocabulary recall and grammar route"
    },
    {
      "at": "2026-12-13T07:37:59Z",
      "sha": "7e7ad6ef3c0ada8384f0218e69a8514e873865b1",
      "original": "Polish exercise hierarchy and preserve vocabulary recall and grammar route"
    },
    {
      "at": "2026-12-13T07:38:04Z",
      "sha": "65cfeeb832d4d766ec5f1e74e025c7a59cfd0769",
      "original": "Publish grammar screen and vocabulary article fixes"
    },
    {
      "at": "2026-12-13T07:42:15Z",
      "sha": "71e93c3ca6ae1a7da107d196a128fe03d290f22d",
      "original": "Record approved grammar and lesson resume improvements"
    },
    {
      "at": "2026-12-13T07:42:17Z",
      "sha": "1b1367aaf046c18e8df1c3c2132214ee6c1b68fa",
      "original": "Publish mixed grammar practice and saved lesson routes"
    }
  ]
},
{
  "at": "2026-12-13T07:37:25Z",
  "sha": "577ff6a9a79ccb9dad55a8db4b2930564cf7083b",
  "original": "Show positive feedback for vocabulary answers differing only in articles",
  "text": "В словарном переводе допустили различия в необязательных артиклях и добавили положительный комментарий. Диктант и грамматика сохранили свои требования.",
  "related": [
    {
      "at": "2026-12-13T07:37:23Z",
      "sha": "53f8578f8fc13cdbd39417bf20cd00d9c7a75653",
      "original": "Accept incidental articles in vocabulary recall without relaxing grammar or dictation"
    }
  ]
},
{
  "at": "2026-12-12T16:06:56Z",
  "sha": "97e20b3af6a8f30f01ad47574329304f4bcffaa8",
  "original": "Remove redundant administration subtitle",
  "text": "Убрали лишний подзаголовок в администрировании."
},
{
  "at": "2026-12-12T16:03:06Z",
  "sha": "9d1da853e36aac65238e8cbd68229cfdbd487f49",
  "text": "Упрощён интерфейс упражнений: русская контекстная подсказка без штрафа, первые буквы по запросу, озвучка предложения без лишнего динамика, дружелюбные формулировки восстановления значения и написания, удалено лишнее описание объёма урока",
  "original": "Use approved friendly recovery card wording",
  "related": [
    {
      "at": "2026-12-12T15:51:27Z",
      "sha": "caf9dbba70ffc29e9afbaf811a2c7d7fa0043f54",
      "original": "Publish contextual Russian cues and sentence audio refinement"
    },
    {
      "at": "2026-12-12T15:51:24Z",
      "sha": "7d4e7f55632fde280de12c53636f547eef5b19c7",
      "original": "Use sentence-only audio in contextual exercises and retain word audio on vocabulary cards"
    },
    {
      "at": "2026-12-12T15:51:12Z",
      "sha": "200cb62a7e0310f0fb5b88c011d4ac5c75d03102",
      "original": "Show Russian sentence cue by default and count only letter reveal as assistance"
    },
    {
      "at": "2026-12-12T15:47:36Z",
      "sha": "c9ee517eafde560277899b0ba825f33d2e451644",
      "original": "Publish refined review intervals, simplified error book and inline audio controls"
    },
    {
      "at": "2026-12-12T15:47:27Z",
      "sha": "a1b5ffba245188aedcbdd7735048a092e83fd58d",
      "original": "Place pronunciation controls alongside their actual word, sentence or feedback"
    },
    {
      "at": "2026-12-12T14:36:43Z",
      "sha": "4aa9d87a44456dc9432736990f5556d79f2cc90d",
      "original": "Use owner-selected spelling recovery wording"
    },
    {
      "at": "2026-12-12T14:36:40Z",
      "sha": "4d2b237b0bc1ce069f76373ef8e33d294fc53c75",
      "original": "Use owner-selected spelling recovery wording"
    },
    {
      "at": "2026-12-12T16:03:35Z",
      "sha": "dfda61aa820550102749e06da311e05d398203ce",
      "original": "Record four approved major learning improvements without technical duplicates"
    },
    {
      "at": "2026-12-12T16:03:38Z",
      "sha": "de08e6543e39a655f673d0a279b393f1089762fe",
      "original": "Publish approved recovery phrase and grouped change register"
    }
  ]
},
{
  "at": "2026-12-12T15:47:17Z",
  "sha": "935f6e65542dcab23cafb0e8dd04f78feedb2360",
  "text": "Единое адаптивное ядро обучения: анализ истории каждого слова и навыка, приоритет слабых мест в уроке дня, ограничение повышения уровня и новые интервалы 1, 3, 7, 14, 30, 60 и 90 дней; до трёх приоритетных проблемных слов",
  "original": "Refine agreed review rules and simplify training interface",
  "related": [
    {
      "at": "2026-12-12T15:47:12Z",
      "sha": "1e1bcd29383595715b3b2a1e10d195f1bc9c98d4",
      "original": "Refine agreed review rules and simplify training interface"
    },
    {
      "at": "2026-12-12T15:47:08Z",
      "sha": "f134f3d7146bdc3c8cf660e1c96bf123c9129d3f",
      "original": "Refine agreed review rules and simplify training interface"
    },
    {
      "at": "2026-12-12T15:47:05Z",
      "sha": "63723f739081523dfaae3b73f8d39bed35b95242",
      "original": "Refine agreed review rules and simplify training interface"
    },
    {
      "at": "2026-12-12T15:14:17Z",
      "sha": "76af2fadce91cd4e7f3496f971a09249eabcf23f",
      "original": "Weight recent mistakes rather than accumulating stale failures indefinitely"
    },
    {
      "at": "2026-12-12T15:13:37Z",
      "sha": "4ed8e523017dd70cec2da4c1ebcc43bc4c54156a",
      "original": "Connect shared knowledge to daily lesson planning, practice history and guarded level progression"
    },
    {
      "at": "2026-12-12T15:12:56Z",
      "sha": "6fa61ba1e9f0e373c334f6b964e0a8c5ce188407",
      "original": "Resolve historical unclassified difficulties with independent checks"
    },
    {
      "at": "2026-12-12T15:10:25Z",
      "sha": "9c0f36aac798921dc4cc31afac4d0dfefa74174a",
      "original": "Add shared per-word and per-skill knowledge model with error recovery and review priority"
    }
  ]
},
{
  "at": "2026-12-12T15:47:14Z",
  "sha": "cef03a12ed603c6c3499da72e5dce684c3d12f0c",
  "text": "Переработана Книга ошибок: единый анализ слабых навыков, адаптивные упражнения вместо одного теста, учёт исправлений во всех тренировках, один показатель актуальных проблемных слов и одна основная кнопка",
  "original": "Refine agreed review rules and simplify training interface",
  "related": [
    {
      "at": "2026-12-12T15:19:32Z",
      "sha": "c9cc289ae5afd3472e1ec8b1f136145ac5925590",
      "original": "Add adaptive extra chapters and a skill-targeted error book with one main action"
    }
  ]
},
{
  "at": "2026-12-12T15:21:48Z",
  "sha": "a2c5698fb4a19649588933161bb6f47b9e70507d",
  "text": "Дополнительное адаптивное повторение после плановых уроков: умная подборка, свежие слова за пять дней, проверка памяти после семи дней; выбор 5, 10 или 20 слов. Обновлены главная и завершение урока",
  "original": "Enable shared adaptive knowledge engine, extra review and error book",
  "related": [
    {
      "at": "2026-12-12T15:21:28Z",
      "sha": "29e3ab90a7ba420318135685f7e2b7fcff47cf6e",
      "original": "Start imported vocabulary packs on the current adaptive ladder"
    },
    {
      "at": "2026-12-12T15:21:26Z",
      "sha": "73f4bbb59f3e4d09ef1f06aba8b4483c247923df",
      "original": "Restore extra review and error book routes after reload"
    },
    {
      "at": "2026-12-12T15:21:23Z",
      "sha": "410f9c5b6c4219e32b2640422b624853c7d29b34",
      "original": "Polish review-only home action and Russian word-count wording"
    },
    {
      "at": "2026-12-12T15:20:09Z",
      "sha": "847af1dbf77c689509743c489fb1b0ba374d04db",
      "original": "Style extra chapter and error book in existing library design"
    }
  ]
},
{
  "at": "2026-12-12T15:20:00Z",
  "sha": "76c9aed47e7e3d7cf4e66e5be7b5cbccc836d220",
  "text": "Добавлена трёхуровневая проверка дублей при импорте слов: точные совпадения, грамматические варианты с совпадающим значением и неоднозначные случаи с ручным выбором; сохранение переводов, источников и прогресса.",
  "original": "Add conservative three-level vocabulary import duplicate review",
  "related": [
    {
      "at": "2026-12-12T16:06:31Z",
      "sha": "002832056c3db46521d7ef79811a7ef078ef28cb",
      "original": "Add conservative three-level vocabulary import duplicate review"
    },
    {
      "at": "2026-12-12T16:07:05Z",
      "sha": "aa126642ec14869c6a84bf47a5254fa6d0742f4c",
      "original": "Record approved duplicate import logic only"
    },
    {
      "at": "2026-12-12T16:07:13Z",
      "sha": "4174806bbc30d5fd5ecb1be24be5263f03edd286",
      "original": "Enable duplicate import review and refresh admin assets"
    }
  ]
},
{
  "at": "2026-12-12T14:56:59Z",
  "sha": "9a317a2ede9867fd63066714a770d38045ff96f1",
  "original": "Add illustrated browser and iPhone home screen icons",
  "text": "Добавили иллюстрированные значки для браузера и домашнего экрана iPhone."
},
{
  "at": "2026-12-12T14:40:29Z",
  "sha": "d65f9aff292cff7a021e2e5a3b1456457b975f0a",
  "original": "Refresh approved change register",
  "text": "Повторяющиеся записи реестра объединили. Ссылки на технические изменения можно раскрыть под описанием.",
  "related": [
    {
      "at": "2026-12-12T14:36:54Z",
      "sha": "5ec97a3639191557e7f50da42c8e8358df19b15b",
      "original": "Group duplicate historical entries and record approved keyboard-layout guard"
    },
    {
      "at": "2026-12-12T14:37:05Z",
      "sha": "b344791c5a70fb4cc0bc7367bfb539d48c199bb3",
      "original": "Keep technical commit links collapsed under grouped register entries"
    },
    {
      "at": "2026-12-12T14:37:07Z",
      "sha": "c170d8321f408fe2c1f52213d8ce61026ad4bb99",
      "original": "Publish grouped register and selected spelling wording"
    },
    {
      "at": "2026-12-12T14:40:27Z",
      "sha": "9f5876259963c476e36c39269a1b29d7a2b4728a",
      "original": "Record approved recovery wording and card appearance changes"
    }
  ]
},
{
  "at": "2026-12-12T14:32:31Z",
  "sha": "2b152e973101dc4ceabaec6c84857058d5668680",
  "text": "Убрана тёмно-зелёная подложка под словом в карточке восстановления значения; возвращён обычный стиль карточек",
  "original": "Reuse standard plain context card styling for recovery"
},
{
  "at": "2026-12-12T14:32:22Z",
  "sha": "42fe0061587eb08f9fec06c00ea2074634a60e8d",
  "text": "При ответе в неправильной раскладке появляется подсказка; ответ не оценивается и не отправляется в DeepSeek",
  "original": "Guard wrong keyboard layout before grading and declare expected input language",
  "related": [
    {
      "at": "2026-12-12T14:32:33Z",
      "sha": "dc0929295917c2091efa551b0678aee4f06f22bd",
      "original": "Publish language guard and restore recovery card appearance"
    }
  ]
},
{
  "at": "2026-12-12T14:24:17Z",
  "sha": "b2630066840d5fdefde0ce6ad42505e1d06f93c2",
  "original": "Refresh friendly exercise wording assets",
  "text": "В заданиях на написание появились более дружелюбные заголовки и подсказки.",
  "related": [
    {
      "at": "2026-12-12T14:24:14Z",
      "sha": "8122b8fb10df9af9e87a0cdeaf4a85fcbe9a6f25",
      "original": "Use encouraging spelling exercise heading and fallback"
    }
  ]
},
{
  "at": "2026-12-12T14:24:11Z",
  "sha": "6f04226d36b75c91bf6793feab21680cfe351ee7",
  "text": "Кнопка «Теперь помню!» в карточке восстановления заменена на «А, точно!»",
  "original": "Use warmer spelling practice wording and А, точно recovery confirmation"
},
{
  "at": "2026-12-12T14:21:00Z",
  "sha": "2130a4c2888f4a2025618a62aa657ab70e3479d7",
  "text": "Кнопка «Продолжить» в восстановлении значения заменена на «Теперь помню!»; оценка не изменена",
  "original": "Rename recovery confirmation to Теперь помню",
  "related": [
    {
      "at": "2026-12-12T14:21:17Z",
      "sha": "4ed4cd821347038004fcf788f33c0c77ce6b0c59",
      "original": "Record approved card interaction and recovery wording changes"
    },
    {
      "at": "2026-12-12T14:21:20Z",
      "sha": "d897af173042e212b708a21c61251fa148d0e52d",
      "original": "Refresh approved register and recovery button assets"
    }
  ]
},
{
  "at": "2026-12-12T14:20:14Z",
  "sha": "d1b3f929f21d4ad2518395e58997a3844f154716",
  "text": "Карточки знакомства переворачиваются нажатием на карточку, лишняя кнопка удалена",
  "original": "Remove redundant flip button from context cards",
  "related": [
    {
      "at": "2026-12-12T14:20:17Z",
      "sha": "c644cf8544a2b891ffd39121d7b865755bdef522",
      "original": "Refresh tap-to-flip card scripts"
    }
  ]
},
{
  "at": "2026-12-12T14:20:03Z",
  "sha": "1751482b7775af0a4a4f7537dafe0413f5ed9b85",
  "text": "Карточки восстановления значения переворачиваются нажатием на карточку; озвучка работает отдельно",
  "original": "Flip recovery card by tapping its surface; preserve independent audio controls"
},
{
  "at": "2026-12-12T14:17:08Z",
  "sha": "5caf7c08821c8aa6a34877dc04c123ba58cd9125",
  "original": "Load approved change register in administration",
  "text": "В администрировании появился реестр изменений с датами и ссылками на GitHub.",
  "related": [
    {
      "at": "2026-12-12T14:16:48Z",
      "sha": "6a891c689f5b5cbb262ffc94531e0a9d0265c607",
      "original": "Add approved historical change register; future additions require owner approval"
    },
    {
      "at": "2026-12-12T14:17:02Z",
      "sha": "5677ae36dbc8dabf89efbd452c82fa325647bfc4",
      "original": "Display approved dated change register inside owner administration"
    }
  ]
},
{
  "at": "2026-12-12T09:59:39Z",
  "sha": "75766c630bee7ac0b5566a6acdd63f75a211b098",
  "text": "Уточнены формулировки упражнений и компактность главной",
  "original": "Refine exercise wording and compact home layout",
  "related": [
    {
      "at": "2026-12-12T09:59:36Z",
      "sha": "02709649d9d0550efe995c30c5cd25ecbd2fbc21",
      "original": "Refine exercise wording and compact home layout"
    },
    {
      "at": "2026-12-12T09:59:33Z",
      "sha": "381538d350ad2bf69f00588b5e2785e45a8d5623",
      "original": "Refine exercise wording and compact home layout"
    },
    {
      "at": "2026-12-12T09:59:31Z",
      "sha": "c8b7d319dfe00f483a5f9199f5070173a10120d4",
      "original": "Refine exercise wording and compact home layout"
    },
    {
      "at": "2026-12-12T09:59:28Z",
      "sha": "ad0e9b410afaff93621bfcb4761341f11e906390",
      "original": "Refine exercise wording and compact home layout"
    }
  ]
},
{
  "at": "2026-12-12T09:59:08Z",
  "sha": "6d655d002bdeeea5b603db1851e89fb82793eba2",
  "text": "Упрощён интерфейс аудио, добавлен пропуск без оценки и карточка восстановления",
  "original": "Simplify audio UI, add neutral listening skips and active recovery card"
},
{
  "at": "2026-12-12T09:42:11Z",
  "sha": "d2d1c7a774030a488fdcb4468956493ca65d82a5",
  "text": "Подключено браузерное произношение и обновлены маршруты обучения",
  "original": "Publish browser pronunciation and revised learning routes"
},
{
  "at": "2026-12-12T09:42:09Z",
  "sha": "9303ee137fb1adb9249247b4db147277478205f1",
  "text": "Оформлены доступные аудиокнопки для телефона и ПК",
  "original": "Style accessible audio controls for mobile and desktop"
},
{
  "at": "2026-12-12T09:41:54Z",
  "sha": "0b9125dd24b5f9e46afb17bc4a7ad934f84b611e",
  "text": "Добавлено произношение ответов по грамматике",
  "original": "Enable pronunciation of grammar answers"
},
{
  "at": "2026-12-12T09:41:29Z",
  "sha": "f97226a6797f295769ccb5a6e72122af3d9cc174",
  "text": "Уточнена логика аудио и обработка ошибок",
  "original": "Refine audio learning flow and error handling",
  "related": [
    {
      "at": "2026-12-12T09:41:26Z",
      "sha": "bbe4480aadac497ff2642ce1b5063320abc61a30",
      "original": "Refine audio learning flow and error handling"
    },
    {
      "at": "2026-12-12T09:41:23Z",
      "sha": "d408296f6d2b9c74c31dbb64fb7890e7889d9fe4",
      "original": "Refine audio learning flow and error handling"
    }
  ]
},
{
  "at": "2026-12-12T09:41:00Z",
  "sha": "8fa789d0d870e9976eb1ec62ff3222390ec56d4a",
  "text": "Подключены озвучка и тренировка на слух",
  "original": "Connect browser speech and listening practice"
},
{
  "at": "2026-12-12T09:38:47Z",
  "sha": "f9c5e314d7dfc25f6e33cd4ede58eabe897274a5",
  "text": "Забытые слова возвращаются к восстановлению смысла вместо переписывания",
  "original": "Route forgotten words to meaning recovery rather than copying"
},
{
  "at": "2026-12-12T09:07:28Z",
  "sha": "c996bc17d7ee408a5e3dd580a897ad58a4d4d752",
  "text": "Обновлена версия клубного дневника",
  "original": "Refresh home club journal asset version"
},
{
  "at": "2026-12-12T09:07:20Z",
  "sha": "56afdd85642804fe3717495aeeceb41a6ba4ac28",
  "text": "Клубный дневник на главной: соревнование недели и активность дня",
  "original": "Turn home club card into weekly and daily reading chronicle"
},
{
  "at": "2026-12-11T19:17:09Z",
  "sha": "a313d72873925146479df217fbc1bf8c709dfbf1",
  "text": "Числа прогресса без переноса, компактный клуб",
  "original": "Keep home progress counts on one line and style compact club card"
},
{
  "at": "2026-12-11T19:16:56Z",
  "sha": "91951e52d88ba9af7938b02be0fc82f7a4c10f5b",
  "text": "Вывод прогресса клуба на главной",
  "original": "Show compact club learning progress on home using dashboard data"
},
{
  "at": "2026-12-11T18:56:36Z",
  "sha": "2359156a3088749940682ff361bb72fa35306612",
  "text": "Обновлена версия подсказок",
  "original": "Refresh grouped recall hints on clients"
},
{
  "at": "2026-12-11T18:56:30Z",
  "sha": "1ab74c4811ac2c7f512fd48e2676113a79a6ab4e",
  "text": "Точки подсказки разделены по словам",
  "original": "Group recall hint dots by word boundaries"
},
{
  "at": "2026-12-11T18:55:10Z",
  "sha": "88bb39761b6a94e98848ae05a2cea3f6250d8917",
  "text": "Устранено зависание подсветки кнопок на телефоне",
  "original": "Prevent sticky touch hover on answer options and refresh grading script"
},
{
  "at": "2026-12-11T18:55:04Z",
  "sha": "a146f4e7ec25d0113baa37d06fcacaae9dbd885a",
  "text": "Усилена проверка альтернативных переводов",
  "original": "Validate alternative translations and require target recall"
},
{
  "at": "2026-12-11T17:41:58Z",
  "sha": "9aa56ac20e1b05a766d67b4b1a14237603c00fd8",
  "text": "Удалены устаревшие упражнения и экраны, устранено дублирование текстуры",
  "original": "Remove retired contrast exercise and legacy auth/club views; deduplicate paper texture"
},
{
  "at": "2026-12-11T16:20:55Z",
  "sha": "30a632b6b500b5ba653216215c48c21e6553441c",
  "text": "Код разделён на модули без изменения поведения",
  "original": "Extract ordered application scripts and styles into feature files without changing behavior"
},
{
  "at": "2026-12-11T16:19:10Z",
  "sha": "be91975108c843b7dc5b7dc8e069f3c9e166626a",
  "text": "Грамматика подключена к основной версии",
  "original": "Enable grammar collection on production branch"
},
{
  "at": "2026-12-11T16:19:03Z",
  "sha": "db42abf32f1ec9ecd18fcb31920f85eba850bf61",
  "text": "Сравнение грамматики в клубе",
  "original": "Integrate club grammar comparison"
},
{
  "at": "2026-12-11T16:18:02Z",
  "sha": "425c021e4f1fe03ea572ac7b98bda23762465266",
  "text": "Грамматика встроена в урок дня и интервальное повторение",
  "original": "Complete grammar integration with daily study and staged review"
},
{
  "at": "2026-12-11T16:15:54Z",
  "sha": "487d1ae54ff67aac40e634b90869c9255e5adae9",
  "text": "Оформление грамматики как книги",
  "original": "Style grammar collection as a book"
},
{
  "at": "2026-12-11T16:15:32Z",
  "sha": "0e4f196b765e258949de6e0ef94b3314e360f7dc",
  "text": "Добавлены книга грамматики, практика и отдельная история правил",
  "original": "Add grammar book, practice and separately persisted rule history"
},
{
  "at": "2026-12-11T13:08:57Z",
  "sha": "00b9955f68a3e3079c55624abe1ac1dd268c8be5",
  "text": "Предложение готовых наборов при нехватке новых слов",
  "original": "Offer ready-made vocabulary packs at lesson completion when new words run low"
},
{
  "at": "2026-12-11T13:04:23Z",
  "sha": "02a2e2f8dd573dd0b8c7c3525458e747cabfab85",
  "text": "Исправлено промежуточное отображение главной и удалена старая панель клуба",
  "original": "Suppress intermediate home rendering during route restoration and remove obsolete club dashboard"
},
{
  "at": "2026-12-11T13:04:17Z",
  "sha": "1eb7861a8a3cb5efb140f890884a59c9aacae012",
  "text": "Старая панель клуба скрыта при загрузке",
  "original": "Never render legacy club dashboard while journal loads"
},
{
  "at": "2026-12-10T16:59:14Z",
  "sha": "5e7ae968d4072c9fdd0f9596a7ddb728f8eacf33",
  "text": "Первый урок: 10 новых слов по умолчанию",
  "original": "Default to ten new words and start first daily lesson directly"
},
{
  "at": "2026-12-10T16:59:08Z",
  "sha": "26c5467c0cda8b5a4202cef3a6936ef800123e08",
  "text": "Исправлено склонение слова «слово»",
  "original": "Correct Russian word count declension in club"
},
{
  "at": "2026-12-10T16:28:19Z",
  "sha": "64bac009602346bba947579cc78688eaa85bcc34",
  "text": "Опубликовано обновление оформления клуба",
  "original": "Publish latest club cover and tournament assets"
},
{
  "at": "2026-12-10T16:27:01Z",
  "sha": "7beab6ce8d658b8bfbfb65eb6c7df7a248c30f8b",
  "text": "Оформлены обложка, закладки и карточки турнира",
  "original": "Style editorial club cover, bookmark ruler and tournament tickets"
},
{
  "at": "2026-12-10T16:26:19Z",
  "sha": "fe293a445bcfa68741a19815f2388ef3bf4c25e6",
  "text": "Добавлены живая обложка клуба и номинации",
  "original": "Add live editorial club cover and compact nomination tickets"
},
{
  "at": "2026-12-10T16:10:31Z",
  "sha": "9d29b8aaa0a0bc7595b45906c19001f04b85bf5c",
  "text": "Опубликован журнал клуба и коллекция экслибрисов",
  "original": "Publish club scorebook and ex libris collection"
},
{
  "at": "2026-12-10T16:10:23Z",
  "sha": "95616bd8b9684a59d2226dc2d972a0ae1e064f08",
  "text": "Точное время активности и короткие записи хроники",
  "original": "Show verified activity timestamps and concise chronicle wording"
},
{
  "at": "2026-12-10T16:09:51Z",
  "sha": "1f994eff29906a9c98026fe6d9747c4fcfa63fb7",
  "text": "Улучшен дизайн журнала, экслибрисов и анимаций",
  "original": "Refine printed club scorebook, violet accent and collectible bookplates; stop repeated animations"
},
{
  "at": "2026-12-10T16:09:17Z",
  "sha": "e190f19e0f7edb4b7c3ce0cf26fee49230587a1f",
  "text": "Клуб: гонка закладок, турнир и альбом наград",
  "original": "Redesign club into bookmark race, scorebook and illustrated ex libris album"
},
{
  "at": "2026-12-10T15:57:03Z",
  "sha": "1ee4463d61ffd4403729bb1161a1cde1e169c195",
  "text": "Обновлены ресурсы клуба",
  "original": "Publish revised club journal assets"
},
{
  "at": "2026-12-10T15:56:55Z",
  "sha": "97d679fedac498b1fb17cd0f3634eac7c32f8bac",
  "text": "Оформлены книжная гонка и лидеры",
  "original": "Style open-book rivalry, racing bookmarks and row leaders"
},
{
  "at": "2026-12-10T15:56:31Z",
  "sha": "f3ff1c8c3e33a83568cfa9b422ad27019e9925ad",
  "text": "Клуб переделан в читательское соревнование",
  "original": "Redesign club as a reading race and highlight category leaders"
},
{
  "at": "2026-12-10T15:50:47Z",
  "sha": "0372ab3e7f151cd1eebdb34e4c443cf23bf95b98",
  "text": "Исправлен порядок загрузки клуба",
  "original": "Load club module before application bootstrap and refresh asset version"
},
{
  "at": "2026-12-10T15:49:20Z",
  "sha": "81938f993b1d885fe9e40658dc8733fe15fa3a39",
  "text": "Подключён модуль клубного журнала",
  "original": "Enable new modular club journal on production site"
},
{
  "at": "2026-12-10T15:48:50Z",
  "sha": "77d8e165008fd317fd2ec9acb352d4656fbcac4a",
  "text": "Добавлены сравнения, турнир, динамика, цели и хроника",
  "original": "Implement club comparisons, tournament, timeline, goals and chronicle"
},
{
  "at": "2026-12-10T15:47:42Z",
  "sha": "6b9bbd748836b8dd8f0437aeb55f08073647080e",
  "text": "Добавлены стили клубного журнала",
  "original": "Add illustrated library club journal styles"
},
{
  "at": "2026-12-10T15:37:13Z",
  "sha": "513d0b7d9c0226b01d6103f4728f46cde277aeb9",
  "text": "Разделены узнавание, recall с подсказкой и самостоятельное закрепление; частичный ответ исключён из точности",
  "original": "Differentiate recognition, assisted recall and independent practice mastery; exclude partial ratings from accuracy"
},
{
  "at": "2026-12-10T15:35:11Z",
  "sha": "949d3c7ad0fb88b62d1d5504c60d7819cc389d75",
  "text": "Восстановление страницы и раунда после обновления, сокращены инструкции и убран старый футер",
  "original": "Restore route and practice round on reload, simplify repeated instructions, remove legacy footer, show catalog stats"
},
{
  "at": "2026-12-10T15:30:52Z",
  "sha": "c59cf6aca70ed64b1fdff35e713faa09d7bc8f68",
  "text": "Улучшён экран завершения и продолжение той же механики",
  "original": "Improve shared practice completion screen and continue same mechanism with fresh batch"
},
{
  "at": "2026-12-10T15:26:52Z",
  "sha": "10d3e6f8b84b6631bc5dfd59c2acdcf54edc294c",
  "text": "Допустимые артикли и частичный ответ в карточках",
  "original": "Accept incidental article variants and add partial recall rating to both catalog flashcard modes"
},
{
  "at": "2026-12-10T15:24:39Z",
  "sha": "aa63cf4369576048c260183cf0dbff606ba039fb",
  "text": "Допустимые переводы и скрытие кнопок после проверки",
  "original": "Accept equivalent translations in recall and remove obsolete answer buttons after grading"
},
{
  "at": "2026-12-10T14:46:11Z",
  "sha": "8e6bd4efe53da52b409de9014f5384c99df07422",
  "text": "Уточнены контекстные переводы и различия употребления",
  "original": "Show precise context translations and usage distinctions in vocabulary lookup"
},
{
  "at": "2026-12-10T14:10:07Z",
  "sha": "3444ffb9eb6aa35ca200f598cca910cac5892c70",
  "text": "Исправлено переписывание, нейтральный пропуск и сохранение при выходе",
  "original": "Unblock spelling correction, allow neutral skip and persist on lesson exit"
},
{
  "at": "2026-12-10T14:03:42Z",
  "sha": "4abb9a9d64dc00a0fff536eadf766c8d24e9ac19",
  "text": "Сохранение ответов и дневной истории, обновление прогресса в реальном времени",
  "original": "Persist incremental answer and day journal, hydrate progress and subscribe to realtime changes"
},
{
  "at": "2026-12-10T13:23:11Z",
  "sha": "797bb665224c2a56bb3661db0b03ee3a6e5d7761",
  "text": "Адаптивная лестница обучения v4 с сохранением прогресса",
  "original": "Release adaptive learning ladder v4; retain existing word progress and history"
},
{
  "at": "2026-12-10T11:48:10Z",
  "sha": "57a26cc28cb0a9fce8d9a2c00f3ac0cc487fe49e",
  "text": "Защита от перезаписи прогресса устаревшими данными",
  "original": "Prevent stale progress overwrite and refresh personal progress across devices"
},
{
  "at": "2026-12-10T10:56:38Z",
  "sha": "6802d15a516028953674bd2241880cb14f6eb99f",
  "text": "Мобильная типографика, видимость источника и кнопок выбора урока",
  "original": "Improve mobile desk typography, latest source visibility and lesson picker bottom clearance"
},
{
  "at": "2026-12-10T07:59:18Z",
  "sha": "d92cdf306545186b97c18928c7d613c7fed73f52",
  "text": "Единая проверка сокращений и сборки букв",
  "original": "Unify contraction-aware answer grading across written exercises and letter assembly"
},
{
  "at": "2026-12-10T07:57:45Z",
  "sha": "558e6e253382c54ffec121711b7286dd9f6a9d97",
  "text": "Отключены неоднозначные задания, приняты сокращения, добавлена обратная связь, убрана практика с ИИ",
  "original": "Disable ambiguous usage exercises, accept contractions, show sentence feedback, remove AI practice"
},
{
  "at": "2026-12-09T18:01:23Z",
  "sha": "aff5078c6b8178c1370e6027e412413e3899be6e",
  "text": "Показ пароля, вход по почте и восстановление",
  "original": "Add password visibility, email sign-in and password recovery"
},
{
  "at": "2026-12-09T16:30:23Z",
  "sha": "687310fe540b7f3487a5707235d77f70feee41be",
  "text": "Сворачиваемые списки слов и компактная иконка администрирования",
  "original": "Collapse vocabulary status lists inline and replace admin navigation with compact icon"
},
{
  "at": "2026-12-09T16:20:46Z",
  "sha": "516d7b88c485d97cd8cc713de967adf698128cb0",
  "text": "Стадии обучения и видимый ранний прогресс",
  "original": "Show learning stages, word-level review status and visible early progress"
},
{
  "at": "2026-12-09T15:59:13Z",
  "sha": "c3ae0229eba853bf693b532cb5affece1fc18b3f",
  "text": "Лимит ИИ в интерфейсе: 80 запросов на участника",
  "original": "Increase daily AI limit display to 80 per member"
},
{
  "at": "2026-12-09T15:56:18Z",
  "sha": "a0e30b7e4c305b238dc8b798ce95c9bae72f5a94",
  "text": "Администрирование владельца и статистика DeepSeek",
  "original": "Add owner-only club administration and DeepSeek usage dashboard"
},
{
  "at": "2026-12-09T15:48:06Z",
  "sha": "a459180a74ff8cc149229f05197aba17bf90e170",
  "text": "Перевод предложения и ассоциация на обороте карточки, частичное знание",
  "original": "Put sentence translation and mnemonic on card reverse and add partial recall rating"
},
{
  "at": "2026-12-09T15:47:02Z",
  "sha": "cb716fc640a80f4d886f30d39ed23678dd1892f1",
  "text": "Карточки с контекстом, уведомления, подсказки и безопасные задания",
  "original": "Context-first lesson cards, auto-dismiss word notifications, hints and safer contrast tasks"
},
{
  "at": "2026-12-09T15:29:39Z",
  "sha": "5b0f0024f2a04d7b24f263ffcb054fb1d30adbf6",
  "text": "Единый размер словаря в сравнении клуба",
  "original": "Use current shared vocabulary size for both club members' progress denominators"
},
{
  "at": "2026-12-09T15:21:57Z",
  "sha": "c2267c5515d6e3ee8eb62d5c7d74999006730258",
  "text": "Карточка словаря переименована в «Словарь»",
  "original": "Rename desk vocabulary card to Словарь"
},
{
  "at": "2026-12-09T15:00:13Z",
  "sha": "4b909e841e91460598ab3da4ab1536f64c3a1052",
  "text": "Обновляемые тематические наборы через DeepSeek",
  "original": "Renew thematic word packs using shared DeepSeek-generated suggestions"
},
{
  "at": "2026-12-09T13:51:55Z",
  "sha": "ae02ed7dfd8f53413dabdb53f9bbc33b5c01dbdd",
  "text": "Упрощена шапка и композиция главной",
  "original": "Simplify desk header and compact desktop composition without duplicate progress card"
},
{
  "at": "2026-12-09T13:48:58Z",
  "sha": "e0c12b53e9643547ea13409989d850a2a8384d85",
  "text": "Готовые наборы слов и отметка завершения словаря",
  "original": "Add ready-made vocabulary packs and dictionary completion milestone"
},
{
  "at": "2026-12-09T13:40:38Z",
  "sha": "abbb4f0e7daa76afa10447da6f79052f9f15055a",
  "text": "Выбор количества слов, оценка времени, дневная цель и серия",
  "original": "Let learners choose new-word volume, estimate duration and show daily goal and streak"
},
{
  "at": "2026-12-09T13:12:13Z",
  "sha": "a506b77182091b80c72f69f205f807caf0a409d3",
  "text": "Различение синонимов и мини-истории",
  "original": "Add near-synonym discrimination and mini-story comprehension to bounded adaptive lessons"
},
{
  "at": "2026-12-09T13:10:51Z",
  "sha": "58e615668a0abc11ba60ebcb9084799ff49515f0",
  "text": "Ограниченный адаптивный урок и банк упражнений",
  "original": "Bound adaptive daily lessons and rotate shared AI-generated exercise bank"
},
{
  "at": "2026-12-09T12:59:55Z",
  "sha": "c11985acc8390d4eb981660bb1c5b0ca8d2bd254",
  "text": "Контекстный перевод, добавление слов нажатием, чат только владельцу",
  "original": "Integrate context translation into guided lessons, tap-to-save shared vocabulary, restrict chat to club owner"
},
{
  "at": "2026-12-09T12:47:02Z",
  "sha": "a10cafddf754f2dd274e2112b645aaca72d11bfc",
  "text": "DeepSeek: сортировка, чат и задания на перевод",
  "original": "Integrate DeepSeek vocabulary sorting, conversation and generated translation practice"
},
{
  "at": "2026-12-09T11:52:48Z",
  "sha": "65a19a591f77d7982f1c1f7630b22f57d59758ca",
  "text": "Разделены аккаунт и клуб, исправлено членство",
  "original": "Separate account and club dashboards, refresh persistent membership and simplify shared learning flow"
},
{
  "at": "2026-12-09T11:45:49Z",
  "sha": "cf21589d2acbe74347af0bff88507de8c752d9dd",
  "text": "Исправлена отправка формы клуба",
  "original": "Fix club form submit handler lost during footer rendering"
},
{
  "at": "2026-12-09T11:43:10Z",
  "sha": "a9c192dcc05f8acf4fdf3bb8e54e3a88cf4d14ce",
  "text": "Название библиотеки и упрощение приглашений",
  "original": "Rename library and simplify club creation and invitation flow"
},
{
  "at": "2026-12-09T11:38:33Z",
  "sha": "c4b556c5a7b569e69daed34178100b52abaca847",
  "text": "Обязательный подтверждённый вход, удалён гостевой интерфейс",
  "original": "Require verified sign-in before displaying library; remove guest interface"
},
{
  "at": "2026-12-09T11:16:52Z",
  "sha": "63b6644aac8d63bc79b3bfa845164a9606e31410",
  "text": "Подключены аккаунты Supabase, закрытая библиотека и личный прогресс",
  "original": "Connect Supabase accounts, invite-only shared library and individual learning progress"
},
{
  "at": "2026-12-09T11:06:03Z",
  "sha": "ae5df4f9c8799a888d85285276c78bdc1c9ab8a0",
  "text": "Компактная мобильная главная, книги тренировок и клавиатура",
  "original": "Compact mobile reading desk, distinct training books and keyboard handling"
},
{
  "at": "2026-12-09T10:25:58Z",
  "sha": "53aa43599db353fe542a4e1f456ce28d8a8846d7",
  "text": "Разделены лото и сборка букв, таймер марафона и защита ввода",
  "original": "Make word bingo and letter assembly distinct games, add live marathon timer and input guards"
},
{
  "at": "2026-12-09T10:24:50Z",
  "sha": "b9351916893ab9db318a3fae3d3ecfa271e470d6",
  "text": "Карточки, гибкая пунктуация, опечатки, автофокус и сопоставление",
  "original": "Improve flashcard reveal, forgiving punctuation and typo correction, autofocus and matching controls"
},
{
  "at": "2026-12-09T10:17:09Z",
  "sha": "8d5cf266e6c222f03bc70f977bd81d0fe65c9eb3",
  "text": "Исправлен запуск урока, счётчики, убран сброс, добавлена иконка книги",
  "original": "Fix daily lesson launch, clarify counters, remove destructive reset, add book favicon"
},
{
  "at": "2026-12-09T10:12:22Z",
  "sha": "c1995ce69b9db75224141474a31ed03583a5e241",
  "text": "Урок дня с оценкой знания и оформлением страниц",
  "original": "Guided daily lessons with confidence assessment and clean page design"
},
{
  "at": "2026-12-09T08:52:33Z",
  "sha": "84d5cf497f648363e27976c0060568e86cac1bce",
  "text": "Загружены исходные файлы сервиса",
  "original": "Add files via upload"
},
{
  "at": "2026-12-09T08:40:41Z",
  "sha": "3ce6dafcffeba49f51f05993ef3c879e0be64d2c",
  "text": "Создан репозиторий",
  "original": "Initial commit"
}
];

// One short note per Moscow date. Full original entries remain available.
const libraryChangeNotes = {
 '02.01.2027':'Все слова главы теперь в одном списке. Русский перевод можно написать своими словами. В жизненных ситуациях теперь есть подсказка о том, какую мысль нужно выразить по-английски.',
 '29.12.2026':'Сколько слов возьмём сегодня? Теперь этот вопрос появляется сразу после нажатия «Начать урок» или «Начать повторение». Заодно ускорили сохранение ответов и вернули пропущенные страницы истории библиотеки.',
 '28.12.2026':'У каждого слова свой маршрут. Если забыла написание, потренируешь буквы. Если вспомнила нужное слово в предложении, пропущенный артикль уже не испортит результат. А в конце главы тебя ждёт записка библиотекаря.',
 '27.12.2026':'Забыла слово в жизненной ситуации? Нажми «Не помню», чтобы сразу увидеть перевод и пример, если он есть. Длинные задания теперь легче читать на телефоне.',
 '26.12.2026':'Навели порядок в коде библиотеки. Теперь можно менять навигацию и оформление экранов с меньшим риском задеть уроки.',
 '25.12.2026':'Чтобы освоить слово, нужно вспомнить его в разные дни, узнать на слух и составить своё предложение. А за законченный урок на главной загорается ёлка.',
 '24.12.2026':'Библиотека переоделась к праздникам. На полях появились веточки с ягодами, над карточками — ёлки, а за окном пошёл снег.',
 '23.12.2026':'Нашли, почему на телефоне заедал ввод. Пока ты отвечала, библиотека пересчитывала награды. Теперь она откладывает эту работу до конца занятия.',
 '21.12.2026':'У слов из книг появились иллюстрации. Переворачиваешь карточку, видишь перевод, а знакомая сцена остаётся перед глазами.',
 '20.12.2026':'Можно сохранить вместе со словом фразу из книги или свою подсказку. Она пригодится, когда слово будет вертеться на языке.',
 '19.12.2026':'В клубе можно нажать на точку графика и посмотреть, кто чем занимался в этот день. Коллекцию наград тоже стало проще листать.',
 '18.12.2026':'Тематические подборки можно менять под себя. А в заданиях с пропуском теперь прячется всё выражение целиком.',
 '17.12.2026':'Слова и грамматика теперь живут в одной главе. После последнего задания библиотека подводит общий итог.',
 '15.12.2026':'В книге грамматики стало легче найти правило и вернуться из упражнения к заметкам.',
 '14.12.2026':'Опечатку можно оспорить до того, как она попадёт в историю ошибок. А библиотекарь в клубе замечает, что вы успели за день.',
 '13.12.2026':'На полках спрятались 500 секретных достижений. Есть даже награды за курьёзные ошибки. А если сейчас неудобно слушать, аудирование можно отложить на 15 минут.',
 '12.12.2026':'Библиотека учится замечать, где именно слово ускользает. В Книге ошибок можно потренировать трудные слова, а случайная смена раскладки больше не портит результат.',
 '11.12.2026':'На полке появилась книга грамматики с правилами и упражнениями. На главной теперь видно, как идут дела у клуба.',
 '10.12.2026':'В клубе стартовала гонка закладок. А если пришлось закрыть страницу посреди занятия, можно вернуться к своему заданию.',
 '09.12.2026':'Первый день библиотеки! Появились личные аккаунты, клуб, карточки слов и урок дня.'
};
