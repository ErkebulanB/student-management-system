> **Мұрағат · 9170ae5.** Бұл кесте алдыңғы техникалық кезеңге қатысты. Қазіргі өнімнің нәтижелері [талаптар матрицасында](LAB_REQUIREMENTS_MATRIX.md). Негізгі сайтта /labs маршруты жоқ.

# Тапсырмалар мен тексеру нәтижелері

Node.js 24.22.1, npm 11.19.1. npm test — 34/34 (28 бұрынғы, 6 жаңа). Төменде әр жұмыс бойынша топтық тексеру берілген. Әр жол жеке автоматты сынақ емес.

| № | Тапсырма | Бастапқы файлдар | Тексеру |
|---|---|---|---|
| 1.1 | Сәлемдесу | labs/lab01/app.js | Терминалда Hello, Web Services! шықты |
| 1.2 | Бес айнымалы және typeof | labs/lab01/app.js | run() орындалды, типтер бөлек салыстырылмады |
| 1.3 | Бағаны жіктеу | labs/lab01/app.js | 0, 49, 50, 74, 75, 89, 90, 100 өтті |
| 1.4 | resources массиві | labs/lab01/app.js | resources өңделді |
| 1.5 | Пайдаланушыға role қосу | labs/lab01/app.js | role қосу орындалды |
| 1.6 | add және max | labs/lab01/app.js | add және max шақырылды |
| 1.7 | Тауарды JSON түріне келтіру және оқу | labs/lab01/app.js | JSON айналымы орындалды |
| 1.8 | Студенттерді санау, GPA ≥ 3.5 бойынша сүзу, ID іздеу, қосу | labs/lab01/app.js | Тізім өңделді, нәтиже /labs/1 бетінде берілді |
| 1.9 | for және while | labs/lab01/app.js | Екі цикл аяқталды |
| 2.1 | Алғашқы бағдарлама | labs/lab02/index.js, labs/lab02/greet.js, package.json | Hello, Node.js! шықты |
| 2.2 | CommonJS модулі | labs/lab02/index.js, labs/lab02/greet.js, package.json | greet модулі Dana атын қабылдады |
| 2.3 | global | labs/lab02/index.js, labs/lab02/greet.js, package.json | global.labGreeting оқылды |
| 2.4 | process.argv | labs/lab02/index.js, labs/lab02/greet.js, package.json | Dana аргументі берілді |
| 2.5 | npm ci және npm ls | labs/lab02/index.js, labs/lab02/greet.js, package.json | npm ls --depth=0 өтті |
| 2.6 | package.json | labs/lab02/index.js, labs/lab02/greet.js, package.json | npm run lab2 орындалды |
| 2.7 | Nodemon | labs/lab02/index.js, labs/lab02/greet.js, package.json | Nodemon іске қосылып, өзгеріс күтуге көшті |
| 2.8 | fs | labs/lab02/index.js, labs/lab02/greet.js, package.json | Файл оқылды |
| 2.9 | EventEmitter | labs/lab02/index.js, labs/lab02/greet.js, package.json | welcome оқиғасы тексерілді |
| 2.10 | Stream | labs/lab02/index.js, labs/lab02/greet.js, package.json | Ағын толық оқылды |
| 2.11 | Pipe | labs/lab02/index.js, labs/lab02/greet.js, package.json | pipe нәтижесі fs нәтижесіне тең |
| 3.1 | Сервер ашу | labs/lab03/server.js | 3003 порты жауап берді |
| 3.2 | method және url журналын шығару | labs/lab03/server.js | Журналда GET және POST жолдары бар |
| 3.3 | HTML, мәтін, JSON | labs/lab03/server.js | Мәтін, HTML, JSON тексерілді |
| 3.4 | GET және POST | labs/lab03/server.js | POST a=b → 3 байт |
| 3.5 | 200 және 404 | labs/lab03/server.js | /missing → 404 |
| 3.6 | URLSearchParams | labs/lab03/server.js | name=Ali → Hello, Ali! |
| 4.1 | Кіріспені өз бетімен орындау | labs/lessons.js | Тек нұсқау, жеке орындау қажет |
| 4.2 | Үш массиві бар он өріс | labs/lab04/server.js, labs/lab04/students.json | Үлгі жазба оқылды |
| 4.3 | ID беру | labs/lab04/server.js, labs/lab04/students.json | POST 201, ID жаңартылды |
| 4.4 | GET, POST, PUT, DELETE | labs/lab04/server.js, labs/lab04/students.json | GET, PUT, DELETE 200 |
| 4.5 | Жарамсыз деректер мен жоқ ID | labs/lab04/server.js, labs/lab04/students.json | Қайталанған пошта мен GPA 5 → 400, жойылған ID → 404 |
| 4.6 | Қайта іске қосып оқу | labs/lab04/server.js, labs/lab04/students.json | Жаңа сервер GPA 4 мәнін оқыды |
| 5.1 | express() | src/app.js, labs/router.js, views/labs/demo.ejs | 3000 порты ашылды |
| 5.2 | Middleware | src/app.js, labs/router.js, views/labs/demo.ejs | URL-encoded форма оқылды |
| 5.3 | Жауап | src/app.js, labs/router.js, views/labs/demo.ejs | JSON қайтты |
| 5.4 | Статикалық CSS | src/app.js, labs/router.js, views/labs/demo.ejs | /assets/app.css → 200 |
| 5.5 | Маршрут | src/app.js, labs/router.js, views/labs/demo.ejs | /labs/5 → 200 |
| 5.6 | Redirect | src/app.js, labs/router.js, views/labs/demo.ejs | /labs/5/go → 302 |
| 5.7 | Query | src/app.js, labs/router.js, views/labs/demo.ejs | name=Ali оқылды |
| 5.8 | POST формасы | src/app.js, labs/router.js, views/labs/demo.ejs | POST → Сәлем, Ali! |
| 5.9 | Route параметрі | src/app.js, labs/router.js, views/labs/demo.ejs | /item/1 өңделді |
| 5.10 | Router | src/app.js, labs/router.js, views/labs/demo.ejs | Router арқылы форма өтті |
| 5.11 | JSON және AJAX | src/app.js, labs/router.js, views/labs/demo.ejs | fetch үшін JSON жауабы HTTP арқылы тексерілді |
| 6.1 | Handlebars | labs/router.js, views/labs/ | Али мен Дана HTML ішінде |
| 6.2 | Partial | labs/router.js, views/labs/ | Екі жол шықты |
| 6.3 | Layout | labs/router.js, views/labs/ | Ортақ бет ашылды |
| 6.4 | GPA helper | labs/router.js, views/labs/ | 3.70 және 3.50 |
| 6.5 | EJS | labs/router.js, views/labs/ | Екі студент шықты |
| 6.6 | Pug | labs/router.js, views/labs/ | Екі студент шықты |
| 6.7 | Pug include және extends | labs/router.js, views/labs/ | include және extends бірге орындалды |
| 6.8 | JSON API | labs/router.js, views/labs/ | GET /labs/6/api → екі жазба |
| 7.1 | MongoDB драйвері | labs/lab07/index.js, labs/router.js | MongoDB 8.0.40 CRUD өтті |
| 7.2 | Mongoose схемасы мен моделі | labs/lab07/index.js, labs/router.js | Модель CRUD өтті |
| 7.3 | mysql2 Promise, пул және SQL | labs/lab07/index.js, labs/router.js | MariaDB 10.11.7 арқылы SQL CRUD өтті |
| 7.4 | Sequelize модельдері | labs/lab07/index.js, labs/router.js | MariaDB арқылы ORM CRUD өтті |
| 7.5 | 1:1, 1:N, M:N | labs/lab07/index.js, labs/router.js | Профиль, екі баға және пән оқылды |
| 7.6 | Express арқылы CRUD | labs/lab07/index.js, labs/router.js | POST /labs/7/crud → төрт ok=true |
| 8.1 | Модель өрістерін тексеру | src/errors.js, src/models/students.js, test/app.test.js | №02 жарамсыз пошта → 422 |
| 8.2 | 400, 401, 403, 404, 409, 422, 429 | src/errors.js, src/models/students.js, test/app.test.js | №21, 06, 09, 13, 03, 02, 22 өтті |
| 8.3 | 500 және 503 оқшауланған сынақтары | src/errors.js, src/models/students.js, test/app.test.js | №20, 17 өтті |
| 9.1 | Браузерде тіркелу | src/models/users.js, src/controllers/auth.js, src/app.js | №23 форма және cookie өтті |
| 9.2 | POST /api/register | src/models/users.js, src/controllers/auth.js, src/app.js | 201 және 400 |
| 9.3 | POST /api/login | src/models/users.js, src/controllers/auth.js, src/app.js | JWT 200, қате құпиясөз 401 |
| 9.4 | bcrypt | src/models/users.js, src/controllers/auth.js, src/app.js | bcryptjs арқылы кіру өтті |
| 9.5 | JWT | src/models/users.js, src/controllers/auth.js, src/app.js | Жарамсыз және мерзімі өткен JWT → 401 |
| 9.6 | GET /api/profile | src/models/users.js, src/controllers/auth.js, src/app.js | Токенмен 200, токенсіз 401 |
| 10.1 | user (customer) және admin | src/controllers/auth.js, src/controllers/students.js | user POST 403, admin POST 201 |
| 10.2 | roleAdmin | src/controllers/auth.js, src/controllers/students.js | №09–12 өтті |
| 10.3 | GET, POST /api/students | src/controllers/auth.js, src/controllers/students.js | Тізім оқылды, жаңа жазба қосылды |
| 10.4 | PUT, DELETE /api/students/:id | src/controllers/auth.js, src/controllers/students.js | PUT 200, DELETE 204 |
| 10.5 | Қорғалған маршруттар | src/controllers/auth.js, src/controllers/students.js | №27 браузер CRUD өтті |

№7 — MongoDB 8.0.40 және MariaDB 10.11.7. Жергілікті қорлар тоқтағанда /labs/7/status төрт қосылымның қолжетімсіз екенін көрсетті. Docker Compose және Oracle MySQL тексерілмеді.

№9–10 — /api/register 201/400, /api/login 200 JWT/401, профиль 401/200, user POST 403, admin POST 201, PUT 200, DELETE 204, жарамсыз JWT 401. /auth/register бұрынғы 422 жауабын сақтайды.
