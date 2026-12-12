// Справочник меню. n — название на экране камеры (English), what — что делает, opts — варианты, rec — что поставить новичку.
export const MENU_TABS = [
  {
    id: 'shoot', title: 'Съёмка', icon: '📷', note: 'Первые вкладки меню. Здесь всё, что влияет на сам снимок.',
    groups: [
      { g: 'Качество и формат', items: [
        { n: 'Picture Format', what: 'Тип файла и размер.', opts: 'RAW, RAW+JPEG, JPEG; размер 16M / 10M / 5M / 1M', rec: 'JPEG 16M, в поездку RAW+JPEG' },
        { n: 'Aspect Ratio', what: 'Пропорции кадра.', opts: '3:2, 4:3, 1:1', rec: '3:2 (родной для матрицы)' },
        { n: 'Crop', what: 'Цифровая обрезка, как будто объектив длиннее.', opts: 'Off (28 мм), 35 мм, 47 мм', rec: '28 мм; 47 мм для портретов' },
        { n: 'Image Settings', what: 'Цвет и характер JPEG.', opts: 'Vivid, Standard, Setting1, Setting2 (насыщенность, контраст, резкость, виньетирование)', rec: 'Standard или Vivid' },
        { n: 'Effect', what: 'Готовые стили: ч/б, ч/б высокого контраста, позитивная плёнка, обесцвечивание, ретро, кросс-процесс, миниатюра и др.', opts: 'Off и список эффектов', rec: 'Off; Hi-Contrast B&W для настроения' },
      ]},
      { g: 'Экспозиция', items: [
        { n: 'ISO Setting', what: 'Чувствительность.', opts: 'Auto, Auto-Hi, 100–25600', rec: 'Auto-Hi (предел настраивается в Setup)' },
        { n: 'Noise Reduction', what: 'Подавление шума на высоких ISO.', opts: 'Off, Auto, Manual (Weak/Medium/Strong по ISO)', rec: 'Auto; Weak, если картинка «пластиковая»' },
        { n: 'Slow Shutter Speed NR', what: 'Вычитание шума при длинных выдержках (делает второй тёмный кадр).', opts: 'Off, On', rec: 'On для штатива' },
        { n: 'Exposure Metering', what: 'Как камера меряет свет.', opts: 'Multi, Center, Spot', rec: 'Multi' },
        { n: 'Dynamic Range Comp.', what: 'Бережёт тени и яркое небо в контрастных сценах.', opts: 'Off, Auto, Weak, Medium, Strong', rec: 'Auto' },
        { n: 'ND Filter', what: 'Встроенный тёмный фильтр на 2 ступени.', opts: 'Off, Auto, On', rec: 'Off; On для длинной выдержки днём' },
        { n: 'Exposure Comp.', what: 'Светлее или темнее (то же, что качелька +/−).', opts: '−4…+4 EV, шаг 1/3', rec: '0, меняй по сцене' },
        { n: 'P Mode Selection', what: 'Программа для P: обычная или с приоритетом открытой диафрагмы.', opts: 'Normal, Max Aperture Prior.', rec: 'Normal' },
        { n: 'Auto Aperture Shift (Av)', what: 'Если при выбранной диафрагме свет не получается, камера сама её сдвинет.', opts: 'Off, On', rec: 'On' },
        { n: 'Shutter Speed Auto Shift (Tv)', what: 'То же для выдержки в Tv.', opts: 'Off, On', rec: 'On' },
        { n: 'Shutter/Aperture Auto Shift (TAv)', what: 'Что сдвигать в TAv, если ISO не хватает.', opts: 'Off, Aprtr Priority, Shttr Priority', rec: 'Aprtr Priority' },
      ]},
      { g: 'Фокус', items: [
        { n: 'Focus', what: 'Режим фокусировки.', opts: 'Multi AF, Spot AF, Pinpoint AF, Subj. Tracking, MF, Snap, ∞', rec: 'Multi AF или Spot AF' },
        { n: 'Snap Focus Distance', what: 'Дистанция для Snap и Full Press Snap.', opts: '1 / 1.5 / 2 / 2.5 / 5 м / ∞', rec: '2.5 м' },
        { n: 'Full Press Snap', what: 'Резкое нажатие до упора снимает сразу на Snap-дистанции.', opts: 'Off, On, Auto-Hi ISO', rec: 'On' },
        { n: 'FA / Move Target', what: 'Положение и размер рамки фокуса и экспозамера.', opts: '—', rec: 'по ситуации' },
      ]},
      { g: 'Цвет', items: [
        { n: 'White Balance', what: 'Цвет освещения.', opts: 'Multi-P AUTO, Auto, Outdoors, Shade, Cloudy, Incandescent 1/2, Fluorescent (4 вида), CTE, CT 2500–10000 K, Manual', rec: 'Multi-P AUTO' },
      ]},
      { g: 'Серии и спецрежимы', items: [
        { n: 'Continuous Mode', what: 'Серийная съёмка, пока держишь спуск.', opts: 'Off, Continuous', rec: 'Off; On для движения' },
        { n: 'Auto Bracket', what: 'Серия с разной яркостью, балансом белого, эффектом или контрастом.', opts: 'AE-BKT 1/3 или 1/2 EV, WB-BKT, Effect-BKT, DR-BKT, Contrast-BKT, Off', rec: 'Off' },
        { n: 'Multi-exposure', what: 'Несколько кадров в одном (мультиэкспозиция).', opts: 'Авто-экспозиция, сохранение каждого кадра', rec: 'поиграть' },
        { n: 'Interval Shooting', what: 'Снимает каждые N секунд (для таймлапса).', opts: 'интервал 1 с … 60 мин, 1–99 кадров или ∞', rec: 'со штативом' },
        { n: 'Interval Composite', what: 'Складывает кадры, оставляя яркие места: треки звёзд, огни машин.', opts: 'интервал, сохранение промежуточных', rec: 'со штативом' },
        { n: 'Custom Self-Timer', what: 'Автоспуск с серией: 1–10 кадров, пауза 5–10 с.', opts: '—', rec: 'для групповых фото' },
      ]},
      { g: 'Вспышка', items: [
        { n: 'Flash Mode', what: 'Режим вспышки (то же, что ▶ на крестовине).', opts: 'Auto, Red-eye, Flash On, Slow Sync, Manual и др.', rec: 'Auto, вспышка закрыта' },
        { n: 'Flash Exp. Comp.', what: 'Сила вспышки.', opts: '−2…+2 EV', rec: '−0.7 для мягкого света' },
        { n: 'Manual Flash Amount', what: 'Мощность в ручном режиме.', opts: 'Full … 1/64', rec: '—' },
        { n: 'Flash Synchro Settings', what: 'Когда срабатывает вспышка.', opts: '1st Curtain (в начале), 2nd Curtain (в конце выдержки)', rec: '1st; 2nd для следов движения' },
      ]},
    ],
  },
  {
    id: 'movie', title: 'Видео', icon: '🎥', note: 'Работает, когда диск режимов стоит на значке видео.',
    groups: [{ g: 'Видео', items: [
      { n: 'Movie Format', what: 'Разрешение и частота кадров.', opts: '1920×1080, 1280×720, 640×480; 24/25/30 кадров/с (у HD до 60)', rec: '1920×1080, 30' },
      { n: 'Reduce Fluorescent Flicker', what: 'Убирает мерцание ламп. Ставь по частоте сети страны.', opts: '50 Гц / 60 Гц', rec: 'Казахстан и Китай: 50 Гц' },
      { n: 'Exposure Comp.', what: 'Светлее/темнее в видео.', opts: '−2…+2 EV', rec: '0' },
    ]}],
  },
  {
    id: 'play', title: 'Просмотр', icon: '▶', note: 'Открывается по MENU в режиме просмотра.',
    groups: [{ g: 'Просмотр', items: [
      { n: 'RAW Development', what: 'Сделать JPEG из RAW прямо в камере, с другими настройками (эффект, баланс, кроп).', opts: 'параметры проявки', rec: 'удобно, чтобы попробовать ч/б к уже снятому' },
      { n: 'Resize / Crop', what: 'Уменьшить или обрезать готовый JPEG.', opts: '—', rec: '—' },
      { n: 'Protect', what: 'Защита от случайного удаления.', opts: '—', rec: 'для лучших кадров' },
      { n: 'Delete', what: 'Удалить один, несколько или все.', opts: '—', rec: 'чисти карту на компьютере' },
    ]}],
  },
  {
    id: 'keys', title: 'Кнопки', icon: '⌨', note: 'Key Custom Options: что делают кнопки и рычаги.',
    groups: [{ g: 'Настройка кнопок', items: [
      { n: 'ADJ. Lever Setting 1–5', what: 'Что появляется при нажатии ADJ.', opts: 'ISO, Picture Size, Aspect Ratio, Focus, Metering, Snap Focus Distance, White Balance, Image Settings, Effect, Flash Comp., Cont. Mode, Auto Bracket, DR Comp. и др.', rec: 'ISO, Focus, Snap Distance, WB, Image Settings' },
      { n: 'ADJ. Direct ISO Control', what: 'ADJ влево-вправо меняет ISO в P, Av, Tv.', opts: 'On, Off', rec: 'On' },
      { n: 'Set Fn1 / Fn2 Button', what: 'Функция кнопок Fn1 и Fn2.', opts: 'AF target, Crop, Snap, Focus, ND, Effect, Flash и др.', rec: 'Fn1 — точка фокуса, Fn2 — Crop' },
      { n: 'Effect Button Setting', what: 'Функция кнопки Effect.', opts: 'Effect и другие функции', rec: 'Effect' },
      { n: 'M/TAv Mode Dial Setting', what: 'Поменять местами передний диск и ADJ в M и TAv.', opts: '—', rec: 'по умолчанию' },
      { n: 'One Press M Mode', what: 'Что делает OK в режиме M: быстро подстраивает экспозицию как в Av, Tv или P.', opts: 'Aprtr Priority, Shttr Priority, Program', rec: 'Aprtr Priority' },
      { n: 'AFL Focus Settings', what: 'Какой фокус использует кнопка AF.', opts: 'Off, Multi AF, Spot AF, Pinpoint AF', rec: 'Spot AF' },
      { n: 'AEL/AFL Setting', what: 'Что блокирует кнопка AF: экспозицию, фокус или оба.', opts: 'AE+AF, AE, AF', rec: 'AE+AF' },
      { n: 'AEL/AFL Lock keep', what: 'Держать блокировку после отпускания кнопки.', opts: 'Off, On', rec: 'Off' },
      { n: 'C-AF Continuous Setting', what: 'Поведение следящего фокуса в положении C-AF.', opts: 'Off, AF Priority, Shutter Priority', rec: 'AF Priority' },
      { n: 'Shutter Button Confirmation', what: 'Полунажатие подтверждает экспокоррекцию.', opts: 'On, Off', rec: 'Off' },
    ]}],
  },
  {
    id: 'setup', title: 'Настройки', icon: '⚙', note: 'Setup: общие настройки камеры.',
    groups: [
      { g: 'Экран', items: [
        { n: 'DISP. Button Display Setting', what: 'Какие экраны листает DISP.', opts: 'с информацией, без, гистограмма, уровень', rec: 'инфо + гистограмма + уровень' },
        { n: 'Level Setting', what: 'Электронный уровень горизонта.', opts: 'Off, Level, Level + Tilt', rec: 'Level' },
        { n: 'Highlight Alert', what: 'Мигание пересвеченных мест в просмотре.', opts: 'On, Off', rec: 'On' },
        { n: 'LCD Brightness', what: 'Яркость экрана.', opts: 'шкала', rec: 'выше на солнце' },
        { n: 'LCD Auto Dim', what: 'Притушить экран, когда камера не трогается.', opts: 'On, Off', rec: 'On, бережёт батарею' },
        { n: 'LCD Confirmation Time', what: 'Сколько показывать снимок после съёмки.', opts: 'Off, 0.5, 1, 2, 3 с, Hold', rec: '0.5 с' },
        { n: 'Information Display', what: 'Сетка, гистограмма и др. на экране съёмки.', opts: '—', rec: 'сетка 3×3' },
      ]},
      { g: 'Питание', items: [
        { n: 'Auto Power Off', what: 'Выключение при бездействии.', opts: 'Off, 1–30 мин', rec: '3 мин' },
        { n: 'Sleep Mode', what: 'Сон экрана при бездействии.', opts: 'Off, 1–30 мин', rec: '1 мин' },
        { n: 'AF Mode', what: 'Скорость автофокуса.', opts: 'Normal, High Speed (быстрее, но ест батарею)', rec: 'High Speed на улице' },
        { n: 'Power Button Lamp', what: 'Подсветка кнопки питания.', opts: 'On, Off', rec: 'Off, если снимаешь незаметно' },
      ]},
      { g: 'ISO', items: [
        { n: 'ISO Auto-High Settings', what: 'Пределы для Auto-Hi ISO: верхний ISO и выдержка, после которой поднимается ISO.', opts: 'ISO до 25600; выдержка 1/2 … 1/250', rec: 'ISO 3200–6400, выдержка 1/125' },
        { n: 'ISO Step Setting', what: 'Шаг ISO.', opts: '1 EV, 1/3 EV', rec: '1/3 EV' },
      ]},
      { g: 'Файлы и прочее', items: [
        { n: 'Reg. My Settings', what: 'Сохранить текущие настройки в MY1/MY2/MY3.', opts: 'MY1, MY2, MY3', rec: 'см. урок 7' },
        { n: 'Format', what: 'Стереть и подготовить карту.', opts: '—', rec: 'для каждой новой карты' },
        { n: 'Date Settings / Language', what: 'Дата, время, язык.', opts: '—', rec: 'время места съёмки' },
        { n: 'File / Folder Name', what: 'Как называются файлы.', opts: '—', rec: 'по умолчанию' },
        { n: 'Auto Rotate', what: 'Поворачивать вертикальные кадры при просмотре.', opts: 'On, Off', rec: 'On' },
        { n: 'Firmware Version', what: 'Версия прошивки и модель камеры.', opts: '—', rec: 'проверить модель' },
      ]},
    ],
  },
];
