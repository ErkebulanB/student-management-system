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

1. GitHub-та өз тіркелгіңізден бос репозиторий ашыңыз. Репозиторийді README немесе лицензиямен алдын ала толтырмай, оның HTTPS URL мекенжайын көшіріңіз.
2. Жергілікті репозиторийге `origin` қосып, негізгі тармақ пен фундамент тегін жіберіңіз.

   ```bash
   git remote add origin https://github.com/ACCOUNT/student-management-system.git
   git push -u origin main
   git push origin srs-1-foundation
   ```

3. Render Dashboard ішінде **New → Blueprint** таңдаңыз. GitHub тіркелгісін байланыстырыңыз, осы репозиторийді таңдаңыз және түбірдегі `render.yaml` файлын қолданыңыз. Blueprint ақылы **Starter** қызметін және 1 ГБ тұрақты дискіні қолданады. Растамас бұрын Render көрсеткен бағасын қараңыз. [Render Blueprint параметрлері](https://render.com/docs/blueprint-spec)
4. Render сұраған `ADMIN_EMAIL` және бірегей `ADMIN_PASSWORD` мәндерін енгізіңіз. Құпиясөз кемінде 14 таңба және ең көбі 72 байт болуы керек. Render `JWT_SECRET` мәнін өзі жасайды. Қосымша production режимінде демо тіркелгілерін өшіреді.
5. Blueprint `/var/data` тұрақты дискін тіркейді. `DATABASE_PATH=/var/data/student-management.sqlite` SQLite файлын сол дискіде сақтайды. Қызметтің бір данасын пайдаланыңыз, себебі тіркелген диск бір қызмет данасына бекітіледі. Диск қолданылмаса, қайта орналастырғанда жергілікті SQLite деректері жоғалуы мүмкін. [Render тұрақты дискілері](https://render.com/docs/disks)
6. Қызмет дайын болғанда оның URL мекенжайымен төмендегі HTTPS сұрауларын орындаңыз. Денсаулық тексерісі мен Swagger жауаптарын және әкімші кіруін растаңыз. Нақты URL мен скриншотты есепке қосыңыз.

   ```bash
   curl -fsS https://SERVICE.onrender.com/health
   curl -fsS -o /dev/null -w '%{http_code}\n' https://SERVICE.onrender.com/api-docs
   ```

## Тапсыру материалдары

- [Архитектура және ER диаграммалары](docs/architecture.md)
- [OpenAPI спецификациясы](docs/openapi.json)
- [Postman топтамасы](docs/StudentManagement.postman_collection.json)
- [СРС №2 есебі (PDF)](docs/srs-2-report.pdf)
- [Қорғау сөзі](docs/srs-2-defense.md)
- [Жобаның күйі](PROJECT_STATUS.md)
