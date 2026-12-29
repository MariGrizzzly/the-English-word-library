/* Approved historical register. Append new entries only after owner approval. */
const libraryChangeLog = [
{
  "at": "2026-12-29T13:18:03Z",
  "sha": "67be0c9e09f759e38643ddd172977f900f3807fe",
  "original": "Быстрее сохраняем ответы в длинных уроках",
  "text": "Убрали лишние копии истории при каждом ответе. В тесте Node с 36 500 ответами медиана обработки снизилась со 172 до 15 мс. Все 98 сравнений сохранённого прогресса совпали. Формат данных и правила обучения прежние."
},
{
  "at": "2026-12-28T15:34:32Z",
  "sha": "72f88d7cf541a5963ca3847b311befabcd08b9b2",
  "original": "Адаптивное повторение знакомых слов",
  "text": "В обычной главе можно выбрать до 20 слов на повторение. Забытые слова возвращаются через разные задания с двумя или тремя самостоятельными ответами. После серьёзной ошибки уровень снижается один раз за день. Добавлены упражнения по контексту, написанию и различению слов. В тесте на 100 главах с десятью знакомыми словами длинные серии одинаковых заданий в конце сократились с 92 до 0. Пройдено 89 автоматических тестов."
},
{
  "at": "2026-12-28T14:27:16Z",
  "sha": "c9e37d4ac681c3e16cc14d1fb53d9f1bf94bb4b0",
  "original": "Итоги главы и удобный ввод предложений",
  "text": "В конце главы появляется личная записка библиотекаря о прогрессе и трудных словах. Длина зависит от событий главы. Под «Подробнее о результате» можно посмотреть, какие слова вспомнились сразу, какие после ошибки и что ещё стоит повторить. Поле предложения растёт при вводе и уменьшается при удалении текста. Проверка ответов и расписание повторений сохранены."
},
{
  "at": "2026-12-28T06:22:51Z",
  "sha": "af3cbd8a98137d5fe72919a0fa0be874062dc23a",
  "text": "Снегопад на загрузке и в библиотеке включается вместе с зимней темой на всех устройствах, в том числе при уменьшении движения. Кнопка убрана. Пройдено 8 сезонных тестов в Node, без проверки на iPhone.",
  "original": "Общий снегопад"
},
{
  "at": "2026-12-28T06:17:19Z",
  "sha": "62b04412b3a8aa56769f31cbe7750e3257ed34b9",
  "text": "У каждого нового слова свой маршрут. Для зачёта нужны перевод на русский и два самостоятельных ответа по-английски. Добавлены пары, сборка фразы по переводу, выбор слова для пропуска и ввод по ситуации. Если остались только свободные задания, их разделяет короткий перевод без оценки. Начатые главы сохраняют прежний маршрут. 64 автоматические проверки прошли.",
  "original": "Адаптивное закрепление слов"
},
{
  "at": "2026-12-28T06:09:52Z",
  "sha": "3012e08c6ccd6570838a9ae8d308aa81cd66585a",
  "text": "Снег на загрузке и в основных разделах, объёмный сугроб на карточке входа. При уменьшении движения снег можно включить на устройстве. Прошли 7 сезонных тестов, Safari на iPhone требует проверки.",
  "original": "Зимняя тема на телефоне и компьютере"
},
{
  "at": "2026-12-28T06:04:36Z",
  "sha": "a861a41fa576d89cb321f479e4e0148c258f28f0",
  "text": "Исправлена обратная связь свободных заданий: при правильном значении целевого слова результат зелёный, даже если грамматика требует исправления. «Вспомнено нужное слово! Засчитываю.» Короткая подсказка, исправленный пример и, если доступен, чуть более сложный вариант. Перепечатывать ответ не требуется; одиночное слово или синоним не подтверждают собственное предложение. 50/50 автоматических тестов, включая пример shadow; реальный ИИ и Safari требуют проверки. Маршрут и расписание повторений не изменены.",
  "original": "Лексика прежде грамматики"
},
{
  "at": "2026-12-27T12:05:42Z",
  "sha": "d78bc492a63079eeda61e342d8d5bb1f91bb7e5b",
  "text": "Исправлены жизненные ситуации и собственные предложения: самостоятельный ввод прежде разговорной практики, устранены противоречивые формулировки в старом банке, отдельная проверка лексики и грамматики, корректные формы, нейтральная обработка пропуска и неопределённой оценки. «Не помню» сразу показывает слово и перевод, можно продолжить или исправить ответ; уменьшен шрифт длинных заданий, убран повтор «Верно». 48/48 автоматических тестов прошли (синтетический ИИ); реальные ответы ИИ и Safari требуют проверки. История и схема базы не удалялись и не мигрировали.",
  "original": "PR #23 — исправление свободных заданий и прогресса"
},
{
  "at": "2026-12-26T22:24:50Z",
  "sha": "9affaea627efe8ca0ee90c18d7e4ed822eab3dc7",
  "text": "Добавлено одноразовое восстановление личной серии за 26 декабря по подтверждению владельца. Защищённый день сохраняется в личных данных и синхронизируется между устройствами; не добавляет ответов, освоенных слов, завершённых уроков, дневных целей или наград. После применения кнопка исчезает. 39/39 автоматических тестов прошли, 50 прежних сценариев совпали.",
  "original": "Разовая корректировка личной серии"
},
{
  "at": "2026-12-26T22:10:16Z",
  "sha": "3c0bf2517d79b34016c97136c1509168e333bef3",
  "text": "Второй этап архитектуры: выделены семь модулей представления главной, уроков, повторения, прогресса, каталога, клуба и грамматики. Подготовлена основа для редизайна без изменения правил обучения. 35/35 автоматических тестов и 50/50 синтетических сравнений старой и новой сборок прошли. Стили, данные и схема базы не изменены; проверка Safari на iPhone 15/16 остаётся открытой.",
  "original": "PR #21 — визуальный слой и учебная логика"
},
{
  "at": "2026-12-26T14:21:13Z",
  "sha": "b1e763affe1fd15c76a086d67140ba813a8dbea5",
  "text": "Первый этап переработки архитектуры: 11 стабильных точек входа навигации и ежедневного урока, 77 явно упорядоченных обработчиков вместо скрытых переопределений. Удалены 14 ранее перекрытых реализаций. Старая и новая сборки совпали в 16 синтетических сценариях, 32 автоматических теста прошли. Учебная методика, оформление и схема базы не изменены; проверка на iPhone 15/16 остаётся за владельцем. Обновлены ARCHITECTURE.md, README и BACKLOG.",
  "original": "PR #20 — архитектурный фундамент"
},
{
  "at": "2026-12-25T12:10:00Z",
  "sha": "3d2262e119b9d3daa0dd2bc2757c009e4d73ce97",
  "text": "Обновлена методика обучения: индивидуальные маршруты, самостоятельное воспроизведение в разные дни, обязательное аудирование и собственное предложение, жизненные ситуации. Исправлено зацикливание при паузе звука и продолжение грамматики. 27 синтетических тестов прошли; реальный ИИ и Safari требуют проверки.",
  "original": "PR #19 — методика освоения слов"
},
{
  "at": "2026-12-25T06:53:58Z",
  "sha": "b8653d0722691bf7cabc10d3ab0efaecbc35a481",
  "text": "Зимнее оформление: гирлянда по всей шапке, ёлочка за завершение дневного урока, снежный край стола, праздничные закладка и скрепка, цельные веточки. Загрузочный экран оформлен как зимняя ночь с интерактивным снегом; анимация и обработчики останавливаются после загрузки. Состояние ёлочки сохраняется между устройствами, основная учебная логика не изменена. 14 автоматических тестов прошли; проверка Safari на iPhone остаётся за владельцем. Тема отключается одним глобальным переключателем.",
  "original": "PR #18 — зимняя библиотека и экран загрузки"
},
{
  "at": "2026-12-24T09:42:27Z",
  "sha": "9347748ec3023420ca396b76e87ca0ae987da1b5",
  "text": "Переработано зимнее оформление: хвоя с ягодами и огоньками в шапке, снежинки вместо звёздочек, рождественские детали карточек и клуба, колокольчик при завершении урока. Снег: до 16 снежинок на телефоне и 24 на компьютере, при вводе скрывается. Обложки и учебная логика сохранены. 7 автоматических тестов прошли.",
  "original": "PR #17 — интегрированный рождественский декор"
},
{at:"2026-12-24T06:19:02Z",sha:"e834ea97c2a01c050a57736d35f936d062315ecc",text:"Добавлено временное зимнее оформление главной, уроков и клуба: иллюстрации ёлочек и лёгкий снег. Книжные обложки сохранены.",original:"Winter theme"},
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
  "original": "Audit and prioritized backlog"
},
{
  "at": "2026-12-23T19:06:14Z",
  "sha": "cfdea1ddcc97455e9bdab68ed9d6f793e9ca3f3a",
  "text": "Мобильная оптимизация: устранены повторные вычисления наград и лишние перерисовки клуба. В синтетическом Node-тесте подготовка клубной полки ускорена с 1852 до 4 мс; 4 автоматических теста прошли. По отзыву владелицы на iPhone 16 исчезли зависания ввода и пустоты при прокрутке, переходы стали мгновенными.",
  "original": "Merge pull request #14 — ускорение наград и клуба"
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
      }
    ]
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
    "original": "Add conservative three-level vocabulary import duplicate review"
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
    "original": "Guard wrong keyboard layout before grading and declare expected input language"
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
    "original": "Rename recovery confirmation to Теперь помню"
  },
  {
    "at": "2026-12-12T14:20:14Z",
    "sha": "d1b3f929f21d4ad2518395e58997a3844f154716",
    "text": "Карточки знакомства переворачиваются нажатием на карточку, лишняя кнопка удалена",
    "original": "Remove redundant flip button from context cards"
  },
  {
    "at": "2026-12-12T14:20:03Z",
    "sha": "1751482b7775af0a4a4f7537dafe0413f5ed9b85",
    "text": "Карточки восстановления значения переворачиваются нажатием на карточку; озвучка работает отдельно",
    "original": "Flip recovery card by tapping its surface; preserve independent audio controls"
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
