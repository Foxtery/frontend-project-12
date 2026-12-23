# Чат (Slack)

[![hexlet-check](https://github.com/Foxtery/frontend-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/Foxtery/frontend-project-12/actions)

Учебный чат на JavaScript и React. Сейчас приложение показывает заголовок Hexlet Chat и подключается к серверу Хекслета через Socket.IO.

Учебный проект Хекслета: https://ru.hexlet.io/programs/frontend
Как это должно работать: https://files.hexlet.app/a/ose685


## Установка

Понадобятся Node.js, npm, Git и Make. Проект проверен с Node.js 26 и npm 12.

```bash
git clone https://github.com/Foxtery/frontend-project-12.git
cd frontend-project-12
make install
```

`make install` выполняет `npm ci` и устанавливает версии зависимостей из `package-lock.json`.

## Локальная разработка

В первом терминале запустите сервер Хекслета на порту 5001.

```bash
make start-backend
```

Во втором терминале из корня проекта запустите Vite.

```bash
make start-frontend
```

Откройте [http://localhost:5002](http://localhost:5002). Vite передаёт запросы к `/api` и `/socket.io` на порт 5001. Для остановки нажмите Ctrl+C в каждом терминале.

## Проверка и сборка

```bash
make lint
make build
make start
```

`make lint` запускает ESLint. Команда `make build` собирает приложение в `dist`. После изменения исходников повторите сборку.

`make start` запускает сервер с API и файлами из `dist`. Откройте [http://localhost:5001](http://localhost:5001). Если на этом порту уже работает сервер разработки, сначала остановите его или задайте другой порт командой `PORT=8080 make start`.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
