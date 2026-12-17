# TravelGo API

Node.js 24, TypeScript, Express 5, Prisma 6, SQLite. Запускайте команды в корне проекта.

## Первый запуск в PowerShell

```powershell
npm.cmd ci
(Get-Content .env.example | Where-Object { $_ -notmatch '^JWT_SECRET=' }) | Set-Content -Encoding ascii .env
node -e "const fs=require('node:fs');fs.appendFileSync('.env','JWT_SECRET='+require('node:crypto').randomBytes(32).toString('hex')+'\n')"
npm.cmd run setup
npm.cmd run build
npm.cmd start
```

Создавайте .env только при первом запуске. Для разработки используйте npm run dev. Для тестирования запустите npm test. Тест использует отдельную временную БД.

## Проверка

Адрес API по умолчанию — http://localhost:3000/api. GET /health возвращает {"ok":true}.
Зарегистрируйте два аккаунта. Для назначения администратора после сборки выполните в другом терминале
`npm run admin -- admin@example.org`, заменив адрес почтой первого аккаунта.
Войдите заново, чтобы увидеть admin в ответе. Второй аккаунт используйте для бронирования.
Тело запроса передавайте в JSON. Для закрытых маршрутов нужен заголовок Authorization с содержимым Bearer TOKEN, где TOKEN — поле token из ответа при входе. Срок действия — сутки.

| Метод и путь после /api | Доступ | Данные |
|---|---|---|
| POST /auth/register | все | email, password от 8 до 128 символов |
| POST /auth/login | все | email, password |
| GET /tours | все | необязательный параметр ?country=Россия |
| GET /tours/:id | все | путёвка и отзывы |
| POST /tours | админ | пример ниже |
| PATCH /tours/:id | админ | изменяемые поля |
| DELETE /tours/:id | админ | скрывает из каталога |
| POST /bookings | пользователь | {"tourId":1,"date":"2030-07-01"} |
| GET /bookings | пользователь | свои бронирования |
| GET /admin/bookings | админ | все бронирования |
| PATCH /admin/bookings/:id | админ | {"status":"CONFIRMED"} |
| POST /reviews | пользователь | {"bookingId":1,"rating":5,"text":"Отлично"} |
| DELETE /reviews/:id | админ | удаление отзыва |

```json
{"title":"Выходные в Казани","country":"Россия","description":"Два дня с экскурсиями","price":15000,"image":"https://example.org/kazan.jpg"}
```

Для изображения укажите действующую HTTPS-ссылку. Цена в целых рублях фиксируется при бронировании. Дата поездки должна быть будущей по UTC.
Для демонстрации администратор вручную переводит PENDING в CONFIRMED, затем в COMPLETED. Отмена CANCELLED доступна до завершения. Оценка от 1 до 5 доступна владельцу завершённой брони один раз до удаления отзыва.

## Размещение

Нужны Node.js 24 и постоянный диск для SQLite. Укажите DATABASE_URL вида file:/data/travel.db и случайный JWT_SECRET от 32 символов в окружении. Каталог для файла должен существовать. Выполните npm ci, npm run setup, npm run build, затем npm start. Порт задаётся переменной PORT. Используйте один экземпляр API и общий домен с фронтендом через прокси /api. Для публичного запуска настройте HTTPS и ограничение частоты запросов к входу на прокси.
