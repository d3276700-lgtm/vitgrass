// Языки (русский / казахский / английский) и тема (тёмная / светлая).
// Выбор запоминается в браузере. Ключ перевода — русский текст; если перевода нет, показывается русский.
(function () {
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let L = get('gv-lang'); if (!['ru', 'kk', 'en'].includes(L)) L = 'ru';
  // светлая тема отключена по решению владельца (22.11); вернуть — LIGHT = true
  const LIGHT = false;
  let TH = get('gv-theme'); if (!LIGHT || !['dark', 'light'].includes(TH)) TH = 'dark';
  const html = document.documentElement;
  html.lang = L; html.dataset.theme = TH;

  // [казахский, английский]
  const D = {
    // главный экран
    'Зелёная ферма': ['Зелёная ферма', 'Zelyonaya Ferma'],
    'Живые витамины': ['Тірі дәрумендер', 'Living vitamins'],
    'Сумка «Зелёная ферма»': ['«Зелёная ферма» сөмкесі', '«Zelyonaya Ferma» bag'],
    'Свидетельство на товарный знак № 76144': ['Тауар белгісіне куәлік № 76144', 'Trademark certificate No. 76144'],
    'Green Vitamin — сок ростков пшеницы': ['Green Vitamin — бидай өскіндерінің шырыны', 'Green Vitamin — wheatgrass juice'],
    'Сок ростков пшеницы · с 2018 года': ['Бидай өскіндерінің шырыны · 2018 жылдан бері', 'Wheatgrass juice · since 2018'],
    'Состав': ['Құрамы', 'Nutrition'],
    'Купить': ['Сатып алу', 'Buy'],
    'Всё о продукте': ['Өнім туралы бәрі', 'About the product'],
    'Green Vitamin упаковка': ['Green Vitamin қаптамасы', 'Green Vitamin package'],
    'Тёмная тема': ['Қараңғы тақырып', 'Dark theme'],
    'Светлая тема': ['Ашық тақырып', 'Light theme'],
    'Язык': ['Тіл', 'Language'],
    'Закрыть': ['Жабу', 'Close'],
    'Назад': ['Артқа', 'Back'],
    // состав
    'Состав на 100&nbsp;г': ['100&nbsp;г құрамы', 'Per 100&nbsp;g'],
    'Пищевая ценность': ['Тағамдық құндылығы', 'Nutrition facts'],
    'Белки': ['Ақуыздар', 'Protein'],
    'Жиры': ['Майлар', 'Fat'],
    'Углеводы': ['Көмірсулар', 'Carbohydrates'],
    'Энергия': ['Энергия', 'Energy'],
    'Витамины': ['Дәрумендер', 'Vitamins'],
    'B1 (тиамин)': ['B1 (тиамин)', 'B1 (thiamine)'],
    'B2 (рибофлавин)': ['B2 (рибофлавин)', 'B2 (riboflavin)'],
    'B3 / PP (ниацин)': ['B3 / PP (ниацин)', 'B3 / PP (niacin)'],
    'B5 (пантотеновая к-та)': ['B5 (пантотен қышқылы)', 'B5 (pantothenic acid)'],
    'B6 (пиридоксин)': ['B6 (пиридоксин)', 'B6 (pyridoxine)'],
    'Минералы': ['Минералдар', 'Minerals'],
    'Фосфор': ['Фосфор', 'Phosphorus'],
    'Железо': ['Темір', 'Iron'],
    'Биофлавоноиды': ['Биофлавоноидтар', 'Bioflavonoids'],
    'Рутин': ['Рутин', 'Rutin'],
    'Кверцетин': ['Кверцетин', 'Quercetin'],
    'Разведите пальцы — чтобы увеличить': ['Үлкейту үшін саусақтарды ажыратыңыз', 'Spread two fingers to zoom in'],
    // страницы
    'Награды': ['Марапаттар', 'Awards'],
    'Как принимать': ['Қалай қабылдау керек', 'How to use'],
    'Сертификаты': ['Сертификаттар', 'Certificates'],
    'Вопросы': ['Сұрақтар', 'FAQ'],
    'Вопросы и ответы': ['Сұрақтар мен жауаптар', 'Questions and answers'],
    '1 место — FoodExpo Qazaqstan 2026': ['1-орын — FoodExpo Qazaqstan 2026', '1st place — FoodExpo Qazaqstan 2026'],
    'Номинация «Лучший натуральный напиток»': ['«Үздік табиғи сусын» номинациясы', '“Best Natural Drink” category'],
    'Достаньте': ['Алыңыз', 'Take out'],
    'Извлеките нужное количество шариков из пакета.': ['Пакеттен қажетті мөлшерде шарикті алыңыз.', 'Take the number of balls you need out of the bag.'],
    'Приготовьте': ['Дайындаңыз', 'Prepare'],
    'Положите 2 шарика в стакан и залейте водой — 200 мл.': ['Стаканға 2 шарик салып, 200 мл су құйыңыз.', 'Put 2 balls in a glass and pour in 200 ml of water.'],
    'Наслаждайтесь': ['Ләззат алыңыз', 'Enjoy'],
    'Перемешайте и выпейте через 15 минут.': ['Араластырып, 15 минуттан кейін ішіңіз.', 'Stir and drink after 15 minutes.'],
    '❗ Не растворять в горячей воде.': ['❗ Ыстық суда ерітуге болмайды.', '❗ Do not dissolve in hot water.'],
    '🕒 Можно пить в любое время: до или после еды.': ['🕒 Кез келген уақытта ішуге болады: тамаққа дейін немесе кейін.', '🕒 Can be taken at any time: before or after meals.'],
    '❄️ Упаковка хранится в морозильнике.': ['❄️ Қаптаманы мұздатқышта сақтаңыз.', '❄️ Keep the package in the freezer.'],
    'Рецепты': ['Рецепттер', 'Recipes'],
    'Скоро здесь будут рецепты': ['Рецепттер жақында осында болады', 'Recipes coming soon'],
    'Где купить?': ['Қайдан сатып алуға болады?', 'Where to buy?'],
    'Нажмите «Купить» на главном экране — выберите страну и город, на карте будут точки продаж.': ['Басты беттегі «Сатып алу» батырмасын басыңыз — елді және қаланы таңдаңыз, картада сату нүктелері көрсетіледі.', 'Tap “Buy” on the main screen, choose your country and city, and the map will show the stores.'],
    'Как хранить?': ['Қалай сақтау керек?', 'How should it be stored?'],
    'Сколько пить в день?': ['Күніне қанша ішу керек?', 'How much should I drink per day?'],
    'Можно ли детям?': ['Балаларға беруге бола ма?', 'Is it suitable for children?'],
    'Какой срок годности?': ['Жарамдылық мерзімі қандай?', 'What is the shelf life?'],
    'Ответ скоро появится.': ['Жауап жақында пайда болады.', 'The answer is coming soon.'],
    // документы
    'Диплом победителя «Лучшие продукты питания» — Актобе, 2026': ['«Үздік азық-түлік өнімдері» жеңімпаз дипломы — Ақтөбе, 2026', 'Winner’s diploma “Best Food Products” — Aktobe, 2026'],
    'Свидетельство на товарный знак № 87803': ['Тауар белгісіне куәлік № 87803', 'Trademark certificate No. 87803'],
    'Протокол испытаний № 2554К — стр. 1': ['Сынақ хаттамасы № 2554К — 1-бет', 'Test report No. 2554K — page 1'],
    'Протокол испытаний № 2554К — стр. 2': ['Сынақ хаттамасы № 2554К — 2-бет', 'Test report No. 2554K — page 2'],
    'Протокол испытаний № 2555К': ['Сынақ хаттамасы № 2555К', 'Test report No. 2555K'],
    'Протокол испытаний № 2556К': ['Сынақ хаттамасы № 2556К', 'Test report No. 2556K'],
    'Сертификат соответствия ISO 22000:2018': ['ISO 22000:2018 сәйкестік сертификаты (орысша)', 'ISO 22000:2018 certificate (Russian)'],
    'Приложение к сертификату ISO 22000': ['ISO 22000 сертификатына қосымша (орысша)', 'Appendix to ISO 22000 certificate (Russian)'],
    'Сәйкестік сертификаты ISO 22000:2018': ['Сәйкестік сертификаты ISO 22000:2018', 'ISO 22000:2018 certificate (Kazakh)'],
    'Сертификат сәйкестігі қосымшасы': ['Сертификат сәйкестігі қосымшасы', 'Appendix to the certificate (Kazakh)'],
    'Certificate of conformity ISO 22000:2018': ['ISO 22000:2018 сертификаты (ағылшынша)', 'Certificate of conformity ISO 22000:2018'],
    'Appendix to the certificate': ['Сертификатқа қосымша (ағылшынша)', 'Appendix to the certificate'],
    // где купить
    'Где купить': ['Қайдан сатып алуға болады', 'Where to buy'],
    'Казахстан': ['Қазақстан', 'Kazakhstan'],
    'Россия': ['Ресей', 'Russia'],
    'ОАЭ': ['БАӘ', 'UAE'],
    'Алматы': ['Алматы', 'Almaty'],
    'Астана': ['Астана', 'Astana'],
    'Актобе': ['Ақтөбе', 'Aktobe'],
    'Шымкент': ['Шымкент', 'Shymkent'],
    'Москва': ['Мәскеу', 'Moscow'],
    'Дубай': ['Дубай', 'Dubai'],
    'Нет вашей страны или города?': ['Еліңіз немесе қалаңыз жоқ па?', 'Your country or city is not listed?'],
    'Станьте нашим представителем': ['Біздің өкіліміз болыңыз', 'Become our partner'],
    'Выберите город · карту можно увеличить двумя пальцами': ['Қаланы таңдаңыз · картаны екі саусақпен үлкейтуге болады', 'Choose a city · zoom the map with two fingers'],
    '+ Нет моего города': ['+ Менің қалам жоқ', '+ My city is not here'],
    '+ Стать представителем': ['+ Өкіл болу', '+ Become a partner'],
    'Закрыть карточку': ['Карточканы жабу', 'Close card'],
    'пример': ['үлгі', 'sample'],
    'Написать в WhatsApp': ['WhatsApp-қа жазу', 'Message on WhatsApp'],
    '🧭 Как дойти — 2ГИС': ['🧭 Қалай жетуге болады — 2ГИС', '🧭 Directions — 2GIS'],
    'Нет точки в вашем городе?': ['Қалаңызда сату нүктесі жоқ па?', 'No store in your city?'],
    'Станьте нашим представителем — напишите нам, всё расскажем.': ['Біздің өкіліміз болыңыз — бізге жазыңыз, бәрін айтып береміз.', 'Become our partner: message us and we will tell you everything.'],
    'В городе {c} пока нет точек продаж': ['{c} қаласында әзірге сату нүктелері жоқ', 'There are no stores in {c} yet'],
    'Здравствуйте! Хочу приобрести Витграсс.': ['Сәлеметсіз бе! Витграсс сатып алғым келеді.', 'Hello! I would like to buy Vitgrass.'],
    'Здравствуйте! Хочу стать представителем Витграсс в городе ': ['Сәлеметсіз бе! Витграсс өкілі болғым келеді, қала: ', 'Hello! I would like to become a Vitgrass partner in '],
    'Точка-пример': ['Үлгі нүкте', 'Sample store'],
    'Адрес будет здесь': ['Мекенжай осында болады', 'Address coming soon'],
    'Ежедневно': ['Күн сайын', 'Daily'],
    'Пн–Сб': ['Дс–Сн', 'Mon–Sat'],
    // «Продукция» (04.12)
    'Продукция': ['Өнімдер', 'Products'],
    'товаров': ['тауар', 'products'],
    'нажмите, чтобы узнать подробнее': ['толығырақ білу үшін басыңыз', 'tap for details'],
    'Антипаразитарные программы': ['Паразиттерге қарсы бағдарламалар', 'Anti-parasite programs'],
    'Похудение, энергия, гормоны': ['Арықтау, қуат, гормондар', 'Weight loss, energy, hormones'],
    'Отдельная продукция': ['Жеке өнімдер', 'Single products'],
    'Для самых маленьких': ['Ең кішкентайларға', 'For little ones'],
    'Чаи': ['Шайлар', 'Teas'],
    'Уход и косметика': ['Күтім және косметика', 'Care and cosmetics'],
    'Новинка': ['Жаңа', 'New'],
    'Лидер продаж': ['Хит', 'Bestseller'],
    'Цены и описания — с сайта производителя': ['Бағалар мен сипаттамалар — өндірушінің сайтынан', 'Prices and descriptions are from the producer’s website'],
    'Заказать в WhatsApp': ['WhatsApp арқылы тапсырыс беру', 'Order via WhatsApp'],
    'Нажмите в любом месте — назад к списку': ['Тізімге оралу үшін кез келген жерді басыңыз', 'Tap anywhere to go back to the list'],
    // «Зелёная ферма» (04.12)
    'Что содержит сок ростков пшеницы': ['Бидай өскіндері шырынының құрамы', 'What wheatgrass juice contains'],
    'Данные производителя': ['Өндірушінің деректері', 'Manufacturer’s data'],
    'Кальций': ['Кальций', 'Calcium'],
    'нормальное свёртывание крови, ритм сердца': ['қанның қалыпты ұюы, жүрек ырғағы', 'normal blood clotting, heart rhythm'],
    'входит в гемоглобин, переносит кислород': ['гемоглобин құрамында, оттегі тасиды', 'part of haemoglobin, carries oxygen'],
    'Магний': ['Магний', 'Magnesium'],
    'работа нервов и мышц': ['жүйке мен бұлшықет жұмысы', 'nerve and muscle function'],
    'Витамин C': ['C дәрумені', 'Vitamin C'],
    'антиоксидант, иммунитет': ['антиоксидант, иммунитет', 'antioxidant, immunity'],
    'Витамин D': ['D дәрумені', 'Vitamin D'],
    'усвоение кальция и фосфора': ['кальций мен фосфордың сіңуі', 'calcium and phosphorus absorption'],
    'Витамин E': ['E дәрумені', 'Vitamin E'],
    'волосы и ногти': ['шаш пен тырнақ', 'hair and nails'],
    'Витамин A': ['A дәрумені', 'Vitamin A'],
    'зрение и иммунитет': ['көру және иммунитет', 'eyesight and immunity'],
    'Витамины группы B': ['B тобының дәрумендері', 'B vitamins'],
    'B1, B6, B7, B9, B12 — нервы, обмен веществ, пищеварение': ['B1, B6, B7, B9, B12 — жүйке, зат алмасу, ас қорыту', 'B1, B6, B7, B9, B12 — nerves, metabolism, digestion'],
    'Лизин': ['Лизин', 'Lysine'],
    'поддерживает уровень энергии': ['энергия деңгейін қолдайды', 'supports energy levels'],
    'Калий': ['Калий', 'Potassium'],
    'перенос кальция по организму': ['кальцийді ағзаға тасымалдау', 'carries calcium around the body'],
    'Цинк': ['Мырыш', 'Zinc'],
    'углеводный обмен': ['көмірсу алмасуы', 'carbohydrate metabolism'],
    'Хлорофилл': ['Хлорофилл', 'Chlorophyll'],
    'около 70% состава сока': ['шырын құрамының шамамен 70%', 'about 70% of the juice'],
    'Награда «Экологичный продукт»': ['«Экологиялық өнім» марапаты', '“Eco-friendly product” award'],
    'Международная выставка в Нур-Султане, 2019': ['Нұр-Сұлтандағы халықаралық көрме, 2019', 'International exhibition in Nur-Sultan, 2019'],
    'Участник UlttyqOnim 2019': ['UlttyqOnim 2019 қатысушысы', 'UlttyqOnim 2019 participant'],
    'Выставка во Дворце Независимости': ['Тәуелсіздік сарайындағы көрме', 'Exhibition at the Palace of Independence'],
    'Участник EXPO 2026 New York': ['EXPO 2026 New York қатысушысы', 'EXPO 2026 New York participant'],
    'Нью-Йорк, 2026': ['Нью-Йорк, 2026', 'New York, 2026'],
    'Декларация о соответствии ЕАЭС': ['ЕАЭО сәйкестік декларациясы', 'EAEU declaration of conformity'],
    'Растворите': ['Ерітіңіз', 'Dissolve'],
    'Выпейте': ['Ішіңіз', 'Drink'],
    'Возьмите 2 кубика сока (30 мл) и снимите пищевую плёнку.': ['Шырынның 2 текшесін (30 мл) алып, тағам үлдірін алыңыз.', 'Take 2 juice cubes (30 ml) and remove the food film.'],
    'Положите в стакан с водой или соком комнатной температуры (1:3). Помешивайте деревянной палочкой — так быстрее растает.': ['Бөлме температурасындағы су немесе шырын құйылған стаканға салыңыз (1:3). Ағаш таяқшамен араластырыңыз — тезірек ериді.', 'Put them in a glass of room-temperature water or juice (1:3). Stir with a wooden stick — it thaws faster.'],
    'Выпейте в течение 20 минут после того, как сок растаял — дальше он теряет полезные свойства.': ['Шырын ерігеннен кейін 20 минут ішінде ішіңіз — кейін пайдалы қасиеттерін жоғалтады.', 'Drink within 20 minutes after it thaws — after that it loses its benefits.'],
    '❗ Не используйте горячую воду и микроволновку, не ставьте на солнце — нагрев разрушает витамины.': ['❗ Ыстық суды және микротолқынды пешті қолданбаңыз, күнге қоймаңыз — қызу дәрумендерді бұзады.', '❗ No hot water, no microwave, no direct sun — heat destroys vitamins.'],
    '🕒 Утром или в обед натощак, за 15–20 минут до еды. Или вечером за 15 минут до еды и за 3 часа до сна — сок бодрит.': ['🕒 Таңертең немесе түсте аш қарынға, тамақтан 15–20 минут бұрын. Немесе кешке тамақтан 15 минут бұрын және ұйқыдан 3 сағат бұрын — шырын сергітеді.', '🕒 In the morning or at lunch on an empty stomach, 15–20 minutes before food. Or in the evening 15 minutes before food and 3 hours before sleep — it energises.'],
    '❄️ Хранить в морозильнике до 12 месяцев, повторно не замораживать.': ['❄️ Мұздатқышта 12 айға дейін сақтаңыз, қайта мұздатпаңыз.', '❄️ Keep in the freezer up to 12 months, do not refreeze.'],
    'Доставляем до двери в Астане, Алматы, Павлодаре, Шымкенте и Актобе. Нажмите «Купить» на главном экране или напишите в WhatsApp: +7 776 691 22 00.': ['Астана, Алматы, Павлодар, Шымкент және Ақтөбеде есікке дейін жеткіземіз. Басты экранда «Сатып алу» батырмасын басыңыз немесе WhatsApp-қа жазыңыз: +7 776 691 22 00.', 'We deliver to your door in Astana, Almaty, Pavlodar, Shymkent and Aktobe. Tap “Buy” on the main screen or write on WhatsApp: +7 776 691 22 00.'],
    'Есть ли противопоказания?': ['Қарсы көрсетілімдер бар ма?', 'Any contraindications?'],
    'Язва желудка и аллергия на растительный белок.': ['Асқазан жарасы және өсімдік ақуызына аллергия.', 'Stomach ulcer and allergy to plant protein.'],
    'В морозильной камере до 12 месяцев. Повторно не замораживать.': ['Мұздатқышта 12 айға дейін. Қайта мұздатуға болмайды.', 'In the freezer up to 12 months. Do not refreeze.'],
    'Для иммунитета — 30 мл в день (2 кубика), разбавив водой комнатной температуры 1:3, за 15–20 минут до еды.': ['Иммунитет үшін — күніне 30 мл (2 текше), бөлме температурасындағы сумен 1:3 сұйылтып, тамақтан 15–20 минут бұрын.', 'For immunity — 30 ml a day (2 cubes), diluted 1:3 with room-temperature water, 15–20 minutes before food.'],
    'Можно беременным, кормящим и детям?': ['Жүкті, бала емізетін әйелдерге және балаларға бола ма?', 'Is it OK for pregnant and nursing women and children?'],
    'Да. Беременным, кормящим и детям до 10 лет — по 15 мл в день курсом 2–4 месяца, разбавляя водой 1:3.': ['Иә. Жүкті, бала емізетін әйелдерге және 10 жасқа дейінгі балаларға — күніне 15 мл, 2–4 ай курспен, сумен 1:3 сұйылтып.', 'Yes. Pregnant and nursing women and children under 10 — 15 ml a day for 2–4 months, diluted 1:3 with water.'],
    'Есть ли в соке глютен?': ['Шырында глютен бар ма?', 'Does the juice contain gluten?'],
    'Нет. Глютен есть в зерне, а сок делают из зелёных ростков.': ['Жоқ. Глютен дәнде болады, ал шырын жасыл өскіндерден жасалады.', 'No. Gluten is in the grain, and the juice is made from green sprouts.'],
    'Доставка до двери': ['Есікке дейін жеткізу', 'Door-to-door delivery'],
    'Привезём заказ домой или в офис. Напишите или позвоните — поможем подобрать курс.': ['Тапсырысты үйге немесе кеңсеге жеткіземіз. Жазыңыз немесе қоңырау шалыңыз — курсты таңдауға көмектесеміз.', 'We bring your order home or to the office. Write or call — we’ll help you choose a course.'],
    'Пн–Пт': ['Дс–Жм', 'Mon–Fri'],
    'Сб–Вс': ['Сн–Жс', 'Sat–Sun'],
    'Павлодар': ['Павлодар', 'Pavlodar'],
  };
  const T = s => L === 'ru' ? s : ((D[s] || [])[L === 'kk' ? 0 : 1] || s);
  // для строк с вкраплениями (адреса-примеры, часы работы): заменяем известные куски
  const TP = s => { if (L === 'ru') return s; let r = String(s); for (const k of ['Точка-пример', 'Адрес будет здесь', 'Ежедневно', 'Пн–Сб', 'Пн–Пт', 'Сб–Вс']) r = r.split(k).join(T(k)); return r; };
  // «4 города»
  const CITIES = n => L === 'kk' ? n + ' қала' : L === 'en' ? n + (n === 1 ? ' city' : ' cities') :
    n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'город' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'города' : 'городов');
  // числа и единицы в составе: по-английски точка вместо запятой и латинские единицы
  const UNIT = s => L !== 'en' ? s : s.replace(/(\d),(\d)/g, '$1.$2').replace(/ккал/g, 'kcal').replace(/кДж/g, 'kJ').replace(/мг/g, 'mg').replace(/(\d) г\b|(\d) г$/g, (m, a, b) => (a || b) + ' g');

  window.LANG = L; window.THEME = TH; window.T = T; window.TP = TP; window.CITIES = CITIES; window.UNIT = UNIT;

  // переводит надписи в самой странице (data-t — текст, data-t-alt / data-t-aria — подписи)
  window.i18nApply = root => {
    (root || document).querySelectorAll('[data-t]').forEach(e => { e.innerHTML = T(e.dataset.t); });
    (root || document).querySelectorAll('[data-t-alt]').forEach(e => { e.alt = T(e.dataset.tAlt); });
    (root || document).querySelectorAll('[data-t-aria]').forEach(e => { e.setAttribute('aria-label', T(e.dataset.tAria)); });
  };

  // переключатель вверху справа: RU · KZ · EN и ☀/☾
  window.i18nControls = () => {
    const box = document.createElement('div'); box.className = 'prefs';
    box.innerHTML = '<div class="langs" role="group" aria-label="' + T('Язык') + '">' +
      [['ru', 'RU'], ['kk', 'KZ'], ['en', 'EN']].map(([v, n]) => `<button type="button" data-l="${v}"${v === L ? ' class="on" aria-current="true"' : ''}>${n}</button>`).join('') +
      '</div><button type="button" class="themeb" aria-label=""></button>';
    const tb = box.querySelector('.themeb');
    const upd = () => { tb.textContent = html.dataset.theme === 'light' ? '☾' : '☀'; tb.setAttribute('aria-label', T(html.dataset.theme === 'light' ? 'Тёмная тема' : 'Светлая тема'));
      const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = html.dataset.theme === 'light' ? '#f3f6ec' : '#05070a'; };
    tb.onclick = () => { html.dataset.theme = html.dataset.theme === 'light' ? 'dark' : 'light'; put('gv-theme', html.dataset.theme); window.THEME = html.dataset.theme; upd();
      dispatchEvent(new Event('themechange')); };
    box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (b.dataset.l === L) return; put('gv-lang', b.dataset.l); location.reload(); });
    if (!LIGHT) tb.remove(); else upd();
    document.body.appendChild(box);
  };
})();

// мышью на компьютере браузер не перетаскивает картинки (упаковка, дипломы, сертификаты) — их можно крутить
document.addEventListener('dragstart', e => { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
