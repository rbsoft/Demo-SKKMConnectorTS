export const HELP_HTML = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Демо приложение SkkmConnector</title>
  <style>
    :root {
      color-scheme: dark;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 20px 64px;
      background: #17171a;
      color: #e6e6ea;
      font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      line-height: 1.6;
    }
    main {
      max-width: 920px;
      margin: 0 auto;
      background: #1e1e22;
      border: 1px solid #2c2c32;
      border-radius: 8px;
      padding: 32px 36px;
    }
    h1 { margin: 28px 0 12px; font-size: 26px; color: #ffffff; border-bottom: 1px solid #2c2c32; padding-bottom: 8px; }
    h1:first-child { margin-top: 0; }
    h2 { margin: 22px 0 10px; font-size: 19px; color: #ffffff; }
    p, li { font-size: 14px; color: #d4d4d8; }
    img {
      display: block;
      max-width: 100%;
      height: auto;
      margin: 14px 0 20px;
      border: 1px solid #2c2c32;
      border-radius: 6px;
    }
    code {
      font-family: "Cascadia Code", Consolas, "Courier New", monospace;
      font-size: 13px;
      background: #17171a;
      border: 1px solid #2c2c32;
      border-radius: 4px;
      padding: 1px 6px;
      color: #9cdcfe;
    }
    pre {
      background: #17171a;
      border: 1px solid #2c2c32;
      border-radius: 6px;
      padding: 14px 16px;
      overflow-x: auto;
    }
    pre code {
      border: none;
      padding: 0;
      background: transparent;
      color: #dcdcdc;
    }
    a { color: #569cd6; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main>
    <h1>Демо приложение SkkmConnector</h1>
    <p>
      Веб-приложение (TypeScript / Next.js), которое показывает возможности библиотеки
      <a href="https://github.com/rbsoft03/SKKMConnectorTS" target="_blank" rel="noreferrer"><code>RBSoftSkkm</code></a> вживую:
      для каждого метода коннектора есть готовый пример — его <strong>исходный код</strong> видно на экране, а <strong>ответ сервера</strong> приходит после нажатия «Выполнить».
    </p>
    <p>
      По сути это интерактивный справочник: слева — дерево примеров по группам API, справа — что отправляем в коннектор и что получаем от Сервера ККМ.
    </p>

    <h1>Требования</h1>
    <p>
      <strong>Node.js 18+</strong> (<code>npm</code>).<br />
      <strong>Сервер ККМ 4</strong> — служба печати (по умолчанию <code>localhost:4398</code>).<br />
      <strong>npm-пакет <code>RBSoftSkkm</code></strong> — в демо подключена актуальная версия из локального <code>tgz</code>.
    </p>

    <h1>Настройка среды</h1>
    <p>Ниже — минимальная подготовка Сервера ККМ и кассы, чтобы демо могло печатать чеки.</p>

    <h2>1. Сервер ККМ</h2>
    <p>
      Установите и запустите <strong>Сервер ККМ 4</strong>.<br />
      Откройте админ-панель в браузере: <code>http://localhost:8866</code>
      (или <code>http://127.0.0.1:8866</code>).<br />
      Войдите учётной записью по умолчанию: <strong>Admin</strong> / <strong>Admin</strong>.<br />
      Пароль лучше сразу сменить в разделе «Пользователи».
    </p>
    <img src="/api/docs/login.png" alt="Форма входа в веб-консоль" />

    <h2>2. Добавление кассы (ККТ)</h2>
    <ol>
      <li>
        В панели Сервера ККМ откройте раздел <strong>ККМ</strong>, затем <strong>Добавить ККМ</strong>.
        <img src="/api/docs/add_kkm_main.png" alt="Кнопка «Добавить ККМ»" />
      </li>
      <li>Задайте <strong>имя устройства</strong> — то же имя потом укажите в демо (поле «Имя ККТ»), например <code>Emu</code> или <code>Emulator</code>.</li>
      <li>
        Выберите <strong>тип драйвера</strong>. Для проверки без железа удобен <strong>Эмулятор ККМ</strong>.
        <img src="/api/docs/add_kkm_drivers.png" alt="Карточка добавления ККМ" />
      </li>
      <li>Укажите подключение (COM или TCP) и пароль устройства, если драйвер его требует.</li>
      <li>
        После сохранения включите переключатель <strong>«Использовать»</strong>. Если связь с реальной кассой не устанавливается, устройство не включится — проверьте COM-порт или IP и драйвер производителя (Атол, Штрих и т.д.).
        <img src="/api/docs/add_kkm_enable.png" alt="Включение ККМ" />
      </li>
    </ol>
    <p>Для примеров маркировки откройте ККМ, вкладку «Маркировка», и в разделе «ТС ПИоТ» укажите адрес и порт.</p>
    <img src="/api/docs/marking_kkm_tspiot.png" alt="Подключение ТС ПИоТ в ККМ" />
    <p>
      Затем в панели «Настройка драйвера» включите работу с ТС ПИоТ и сохраните изменения.<br />
      <strong>Атол</strong> — в поле «GRPC порт» укажите порт для подключения ТС ПИоТ к драйверу (по умолчанию <code>4041</code>).
    </p>
    <img src="/api/docs/marking_kkm_tspiot_atol.png" alt="ТС ПИоТ для драйвера Атол" />
    <p><strong>Пос-Центр</strong> — установите флажок «Работа с ТС ПИоТ».</p>
    <img src="/api/docs/marking_kkm_tspiot_pos.png" alt="ТС ПИоТ для драйвера Пос-Центр" />
    <p>Драйверы для работы с ТС ПИоТ необходимо получать из личного кабинета ЕСП.</p>

    <h1>Установка</h1>
    <p>Для начала работы нужен проект демо и пакет <code>RBSoftSkkm</code> (см. <code>dependencies</code> в <code>package.json</code>, например <code>"RBSoftSkkm": "file:../../SKKMConnectorTS/RBSoftSkkm-1.0.0.1211.tgz"</code>).</p>
    <pre><code>cd skkm-demo-next
npm install
npm run dev</code></pre>
    <p>
      Откройте <code>http://localhost:3000</code> в браузере (либо соберите и запустите production-сборку командами <code>npm run build</code> и <code>npm start</code>).<br />
      Сервер ККМ должен быть запущен, касса добавлена и доступна.
    </p>

    <h1>Подключение</h1>
    <img src="/api/docs/demo_leftPanel.png" alt="Панель подключения" />
    <ul>
      <li>Address (обяз.) — адрес сервера ККМ, можно писать с указанием порта через двоеточие (<code>localhost:4398</code>).</li>
      <li>Token (не обяз.) — токен для авторизации пользователя (<code>api_key</code>). Не используется при включённом «Анонимный доступ» в настройках пользователей Сервера ККМ.</li>
      <li>DeviceName (обяз.) — имя ККМ.</li>
    </ul>
    <p>В выпадающем списке DeviceName показываются ККМ, доступные на сервере:</p>
    <img src="/api/docs/demo_connection.png" alt="Список ККТ" />
    <p>Кнопка «!» в блоке «О программе» открывает встроенную справку (<code>/api/help</code>).</p>

    <h1>Методы</h1>
    <img src="/api/docs/demo_fullscreen.png" alt="Окно метода" />
    <p>Для каждого метода отображаются свои поля для заполнения. Например, для печати чека:</p>
    <ul>
      <li>CashierName — ФИО кассира.</li>
      <li>CashierVatin (не обяз.) — ИНН кассира.</li>
    </ul>
    <p>
      Справа сверху — статус выполнения и кнопка <strong>«Выполнить»</strong>. Рядом <strong>«Отменить»</strong> прерывает выполняющийся запрос. После «Выполнить» запрос уходит на Сервер ККМ.
    </p>
    <p>
      Под наименованием метода — поле с TypeScript-кодом, который выполнится. Кнопка копирования в правом верхнем углу копирует код в буфер.
    </p>
    <p>Справа — вывод примера: свойства, которые изменились после успешного запроса:</p>
    <ul>
      <li>DocId — идентификатор документа</li>
      <li>ShiftNumber — номер смены</li>
      <li>CheckNumber — номер чека</li>
      <li>FiscalDatetime — дата и время документа по часам ФН</li>
      <li>FiscalSign — фискальный признак документа</li>
    </ul>
    <img src="/api/docs/demo_example.png" alt="Успешная печать чека" />
    <p>
      Для методов с отчётами (<code>CloseShift</code>, <code>GetTotals</code>, <code>GetOverall</code> и т.п.) в ответе дополнительно выводится таблица счётчиков <code>Counter</code>.
    </p>
  </main>
</body>
</html>
`;
