# Студенттерді басқару жүйесі
**Student Management System · Веб-сервистерді әзірлеу · СРС №2**

Студенттердің деректері, оқу топтары, пәндер, бағалар және жеке оқу жазбалары бір веб-қосымшада. Express сервері REST API және EJS беттерін ұсынады. SQLite дерекқоры алғашқы іске қосылғанда жасалады және ойдан шығарылған оқу деректерімен толтырылады.

## Жергілікті іске қосу

Node.js 24.12 немесе одан кейінгі 24.x нұсқасы және npm қажет.

```bash
npm ci --ignore-scripts
npm start
```

- Қосымша · http://localhost:3000
- Swagger UI · http://localhost:3000/api-docs
- OpenAPI JSON · http://localhost:3000/api/openapi.json
- Денсаулық тексерісі · http://localhost:3000/health

Әдепкі SQLite файлы — `data/student-management.sqlite`. Портты және дерекқор жолын өзгерту үшін `.env.example` файлын `.env` ретінде көшіріп, `PORT` пен `DATABASE_PATH` мәндерін өңдеңіз. `JWT_SECRET` берілмесе, жергілікті сервер әр іске қосылғанда кездейсоқ кілт жасайды. Бұл жағдайда қайта іске қосылғаннан кейін жаңа токен алу керек. Тұрақты кілтті `node -p "require('node:crypto').randomBytes(32).toString('hex')"` командасымен жасаңыз.

| Жергілікті рөл | Электрондық пошта | Құпиясөз |
| --- | --- | --- |
| Әкімші | `admin@example.test` | `DemoAdmin!2026` |
| Пайдаланушы | `user@example.test` | `DemoUser!2026` |

Жергілікті демо тіркелгілерін жасау қажет болмаса, жаңа дерекқорды `DEMO_ACCOUNTS=false` параметрімен іске қосыңыз.

## Аутентификация және рөлдер

Браузерден тіркеліп, жүйеге кіріңіз. Профиль мен оқу жазбалары авторизациядан кейін ашылады. Әкімші студенттерді браузерден қосады, өзгертеді және өшіреді. Студенттер тізімі мен оқу анықтамалықтарын қонақ та оқи алады. Тіркелген пайдаланушы тек өз жазбаларын басқарады. Әкімші барлық жазбаларды және API арқылы оқу анықтамалықтары мен тіркелгілерді басқарады.

API арқылы `/auth/login` маршрутына JSON жіберіңіз. Жауаптағы `token` мәнін `Authorization: Bearer <token>` тақырыбына қойыңыз. Swagger UI бетінде мұны **Authorize** терезесіне тек токенді енгізу арқылы жасаңыз. Токен бір сағат жарамды. Аутентификация сұрауларына IP мекенжайы бойынша 15 минутта 40 әрекет шегі қолданылады.

## API кестесі

| Әдіс | Маршрут | Қолжетімділік | Сәтті жауап |
| --- | --- | --- | --- |
| POST | `/auth/register` | Ашық | 201, браузерде 303 |
| POST | `/auth/login` | Ашық | 200, браузерде 303 |
| GET | `/api/profile` | JWT | 200 |
| GET | `/api/students`, `/api/students/:id` | Ашық | 200 |
| GET | `/api/students/xml` | Ашық | 200, XML |
| POST | `/api/students` | Әкімші | 201 |
| PUT, DELETE | `/api/students/:id` | Әкімші | 200, 204 |
| GET | `/api/groups`, `/api/subjects`, `/api/grades`, `/api/student-profiles` және олардың `/:id` жолдары | Ашық | 200 |
| POST | `/api/groups`, `/api/subjects`, `/api/grades`, `/api/student-profiles` | Әкімші | 201 |
| PUT, DELETE | `/api/groups/:id`, `/api/subjects/:id`, `/api/grades/:id`, `/api/student-profiles/:id` | Әкімші | 200, 204 |
| GET | `/api/notes`, `/api/notes/:id` | JWT, иесі немесе әкімші | 200 |
| POST | `/api/notes` | JWT, ағымдағы пайдаланушының атына | 201 |
| PUT, DELETE | `/api/notes/:id` | JWT, иесі немесе әкімші | 200, 204 |
| GET | `/api/users`, `/api/users/:id` | Әкімші | 200 |
| PUT, DELETE | `/api/users/:id` | Әкімші | 200, 204 |
| GET | `/api/weather` | Ашық | 200 |
| GET | `/health`, `/api-docs`, `/api/openapi.json` | Ашық | 200 |

`StudentProfile` жолындағы ID — студенттің ID мәні. Алматының ауа райы Open-Meteo-дан алынады. API температурасын °C, жел жылдамдығын км/сағ, бақылау уақытын Алматы уақытымен және алу уақытын UTC форматында береді. Сыртқы сұраудың таймауты — 4,5 секунд. Сәтті жауап 60 секунд сақталады. [Open-Meteo құжаттамасы](https://open-meteo.com/en/docs)

## Тестілеу

```bash
npm test
npx --yes newman run docs/StudentManagement.postman_collection.json --reporters cli --color off
```

Newman үшін алдымен басқа терминалда `npm start` іске қосыңыз. Postman Desktop арқылы тексергенде [топтаманы](docs/StudentManagement.postman_collection.json) импорттап, Collection Runner-де ретімен орындаңыз. `baseUrl` серверге сілтейді. Кіру сұраулары `adminToken` және `userToken` айнымалыларын автоматты сақтайды. Сыртқы сервистің таймауты және SQLite ішкі қатесі бөлек оқшауланған Node.js тесттерінде тексеріледі.

## Render-ге орналастыру

Жобаны GitHub-тағы жеке репозиторийдің `main` тармағынан орналастырыңыз. Render Dashboard ішінде GitHub тіркелгісін байланыстырып, жоба репозиторийіне рұқсат беріңіз. **New → Blueprint** арқылы түбірдегі `render.yaml` файлын қолданыңыз немесе **New → Web Service** арқылы төмендегі параметрлерді қолмен енгізіңіз.

| Render өрісі | Мәні |
| --- | --- |
| Қызмет түрі / Runtime | Web Service / Node |
| Тармақ / Root Directory | `main` / бос қалдырыңыз |
| Instance Type | `Free` |
| Build Command | `npm ci --omit=dev --ignore-scripts` |
| Start Command | `npm run start:production` |
| Health Check Path | `/health` |

| Орта айнымалысы | Мәні |
| --- | --- |
| `NODE_VERSION` | `24.22.1` |
| `NODE_ENV` | `production` |
| `TRUST_PROXY` | `1` |
| `DEMO_ACCOUNTS` | `false` |
| `DATABASE_PATH` | `data/student-management.sqlite` |
| `JWT_SECRET` | Blueprint өзі жасайды. Қолмен орнатсаңыз, `node -p "require('node:crypto').randomBytes(32).toString('hex')"` арқылы жасаңыз. |
| `ADMIN_EMAIL` | Әкімшіге арналған өз пошта мекенжайыңыз. |
| `ADMIN_PASSWORD` | Бірегей құпиясөз. 14 таңбадан кем емес және 72 байттан аспайды. |
| `PORT` | Render береді. Dashboard ішінде қолмен толтырмаңыз. |

`JWT_SECRET` және `ADMIN_PASSWORD` мәндерін тек Render Dashboard ішінде енгізіңіз. Демо тіркелгілері өндірістік режимде өшіріледі. Рөлдерді тексеру үшін жария серверде жаңа пайдаланушыны браузер арқылы тіркеңіз.

**Тегін демонстрацияда SQLite деректері уақытша.** Render Free 15 минут белсенділік болмаған кезде қызметті ұйықтатады. Ұйқыға кеткенде, қайта іске қосылғанда немесе қайта орналастырылғанда жаңа студенттер, тіркелгілер және жазбалар жоғалады. Келесі іске қосылғанда бастапқы оқу деректері мен орта айнымалыларындағы әкімші қайта жасалады. Тұрақты диск және ақылы қызмет таңдалмайды. [Render Free шектеулері](https://render.com/docs/free)

Render нақты HTTPS URL бергенде тексеріңіз:

```bash
curl -fsS https://SERVICE.onrender.com/health
curl -fsS -o /dev/null -w '%{http_code}\n' https://SERVICE.onrender.com/api-docs
curl -fsS https://SERVICE.onrender.com/api/weather
```

## Тапсыру скриншоттары

- **Postman Desktop.** Collection Runner қорытындысы және екі жауап: пайдаланушы ретінде студент қосуға берілген `403`, әкімші ретінде студент қосуға берілген `201`. Сәтті кірудің дәлелі ретінде токен көрсетілмейтін `GET /api/profile` жауабын қолданыңыз. Authorization Headers, токен айнымалылары және кіру сұрауының құпиясөзі кадрға түспесін.
- **Браузер.** Мекенжай жолағы көрінетін басты бет пен Алматы ауа райы, әкімшіге ашық «Студент қосу» батырмасы бар тізім және оқу жазбасы бар пайдаланушы беті. Swagger-ден `GET /api/profile` нәтижесінің `200` коды мен жауап денесін түсіріңіз. JWT көрінетін curl үзіндісін және тақырыптарды кадрдан тыс қалдырыңыз.
- **Render.** Қызметтің `Free` жоспары, жария HTTPS URL және сәтті deploy статусы көрінетін Dashboard. Бөлек кадрда браузердегі жария `/health` жауабын және мекенжайын көрсетіңіз. Құпия айнымалылар мәндері бар экранды түсірмеңіз.

## Тапсыру материалдары

- [Архитектура және ER диаграммалары](docs/architecture.md)
- [OpenAPI спецификациясы](docs/openapi.json)
- [Postman топтамасы](docs/StudentManagement.postman_collection.json)
- [СРС №2 есебі (PDF)](docs/srs-2-report.pdf)
- [Қорғау сөзі](docs/srs-2-defense.md)
- [Жобаның күйі](PROJECT_STATUS.md)

## Зертханалық жұмыстар №1–10

Node.js 24.12–24.x ортасында жоба түбірінен орындаңыз.

```sh
npm ci --ignore-scripts
npm run labs
```

[Зертхана мәзірі](http://localhost:3000/labs) → нөмірді таңдаңыз → тәжірибені орындаңыз → бастапқы кодты ашыңыз. №9–10 үшін [ортақ бет](http://localhost:3000/labs/9-10) және [Swagger](http://localhost:3000/api-docs) бар. Жергілікті демо тіркелгілер жоғарыда көрсетілген.

- №1–2 — `npm run lab1 -- 90`, `npm run lab2 -- Dana`, `npm ls --depth=0`. `npm run watch2` кезінде labs/lab02/greet.js файлын сақтап, қайта іске қосылуын бақылаңыз.
- №3 — [HTTP сервері](http://localhost:3003/). №4 — [CRUD формасы](http://localhost:3004/). POST басып, алынған ID арқылы GET, GPA өзгертіп PUT, соңында DELETE орындаңыз. Кіріспе тапсырманы өз бетіңізбен жазыңыз.
- №5 — формаға ат енгізіңіз. №6 — EJS, Handlebars, Pug нәтижелерін JSON деректерімен салыстырыңыз.
- №7 — төмендегі қорларды іске қосып, бетті жаңартыңыз. №8–10 — `npm test` арқылы қателер мен рөлдерді тексеріңіз. JSON сұраулары үшін /api/register, /api/login қолданылады. Жарамсыз поштаға /api/register 400, /auth/register 422 береді.

Үш HTTP сервер бір процесте тек 127.0.0.1 мекенжайында жұмыс істейді. Ctrl+C арқылы бәрін тоқтатыңыз. 3000 порты бос болуы тиіс. `npm start` бұрынғы сайтты зертханасыз ашады. Оқу деректері data/labs.sqlite және data/lab04/students.json файлдарында сақталады. Негізгі SQLite мен Render баптауы өзгермейді.

### №7 · Жергілікті қорлар

Осы компьютерде mongod және data/sql-bin ішіндегі MariaDB дайын. Қорлар тоқтаған болса, бөлек терминалда `npm run labdb` орындаңыз. Басқа терминалда `npm run lab7` төрт CRUD циклін тексереді. [Қосылым күйі](http://localhost:3000/labs/7/status) нақты уақытта оқылады. MongoDB тек 127.0.0.1:27027 арқылы, MariaDB тек data/lab-sql/mysql.sock арқылы ашылады. Екі қордың атауы sms_labs. Құпиясөзсіз жергілікті MongoDB үшін тек оқу деректерін қолданыңыз. Қорларды тоқтату үшін олардың терминалында Ctrl+C басыңыз.

Басқа компьютерде Docker Compose бар болса, төмендегі баламаны бір терминалда орындаңыз. Алдымен жергілікті зертхана серверлері мен қорларын тоқтатыңыз. Бұл нұсқа MySQL 8.4 қолданады.

```sh
export LAB_SQL_PASSWORD="$(openssl rand -hex 24)"
docker compose -f labs/compose.yaml up -d
# Қорлар дайын болған соң
npm run lab7
npm run labs
# Көрсетілім аяқталғанда Ctrl+C басыңыз
docker compose -f labs/compose.yaml down
```

[Есептер](docs/LAB_REPORTS.md) · [Қорғау сөздері](docs/LAB_DEFENSE.md) · [Сәйкестік кестесі](docs/LAB_STATUS.md)

Практикалық жұмыс №2 үшін [JSONPlaceholder жинағын](docs/JSONPlaceholder.postman_collection.json) Postman ішіне импорттаңыз. Әр сұраудың сипаттамасында HTTP талдауы мен күтілетін жауап берілген. Send арқылы тексеріңіз. POST жазба қосуды ғана модельдейді.
