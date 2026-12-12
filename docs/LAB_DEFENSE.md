# Қорғау сөздері

## №1 · JavaScript негіздері

Шектерді жоғарыдан төмен тексердім. stringify нысанды мәтінге айналдырады, parse оны қайта оқиды. 90 → Excellent. Екі студенттің біреуі сүзгіден өтті. JSON тізімінде үш студент бар.

Көрсету — /labs/1 · /labs/1?score=75

## №2 · Node.js және npm

npm ci бекітілген пакеттерді орнатады. Nodemon файл өзгергенде бағдарламаны қайта қосады. Ағын файлды бөліктермен оқиды. Dana аргументіне «Сәлем, Dana!» шықты. Екі оқу тәсілінің мәтіні бірдей.

Көрсету — /labs/2 · /labs/2?name=Dana

## №3 · Node.js HTTP сервері

Content-Type клиентке жауапты қалай оқу керегін көрсетеді. Бір URI әр әдіске бөлек жауап береді. /hello?name=Ali → Hello, Ali! Белгісіз жол → 404.

Көрсету — /labs/3 · http://localhost:3003, http://localhost:3003/text, http://localhost:3003/json, http://localhost:3003/html, http://localhost:3003/api/student, http://localhost:3003/api/subjects, http://localhost:3003/hello?name=Ali, http://localhost:3003/missing

## №4 · REST API және JSON файлы

JSON.parse файлды массивке түрлендіреді. GPA мен пошта тексеріледі. Уақытша файл дайын болғанда ғана students.json ауыстырылады. POST → 201. PUT өзгерісі қайта ашылғанда сақталды. DELETE кейін GET → 404.

Көрсету — /labs/4 · http://localhost:3004/, http://localhost:3004/students, http://localhost:3004/students/1

## №5 · Express.js және fetch

Middleware ортақ тексеру жасайды. params жолдан, query сұрау жолынан, body денеден алынады. Параметр мен атау JSON түрінде қайтады. Бағыттау студенттер бетіне апарады.

Көрсету — /labs/5 · /labs/5/item/7?name=Ali, /labs/5/go, /assets/app.css, /api/students

## №6 · EJS, Handlebars және Pug

Қалып деректі HTML ретінде ұсынады. API сол тізімді JSON ретінде береді. Layout ортақ құрылымды сақтайды. Үш HTML бетінде де Али мен Дана және бірдей GPA көрсетілді.

Көрсету — /labs/6 · /labs/6/ejs, /labs/6/handlebars, /labs/6/pug, /labs/6/api

## №7 · Деректер қорымен байланыстыру

Драйвермен сұрауды тікелей жаздым. ORM кестені модельмен байланыстырады. Негізгі SQLite өзгермейді. MongoDB және Mongoose циклдері өтті. mysql2 мен Sequelize жергілікті MariaDB арқылы өтті. Oracle MySQL жеке тексерілмеді.

Көрсету — /labs/7 · /labs/7/status

## №8 · Валидация және HTTP қателері

400 сұрау пішіміне, 422 өріс мәніне қатысты. 500 мен 503 тек жеке сынақта жасалады. Тоғыз мәртебе тексерілді. Ішкі қате туралы техникалық мәлімет клиентке берілмейді.

Көрсету — /labs/8 · /api/students/abc, /api/profile, /api/unknown

## №9 · Аутентификация және JWT

JWT ішінде құпиясөз жоқ. Сервер токенді тексерген соң пайдаланушыны қордан оқиды. Тіркелу 201, қате пошта 400, кіру 200 және JWT. Токенсіз немесе қате токенмен 401.

Көрсету — /labs/9 · /register, /login, /profile, /api/profile, /api-docs

## №10 · Рөлдер және авторизация

Аутентификация тұлғаны анықтайды. Авторизация сол тұлғаға нақты әрекетті орындауға рұқсат береді. user қосу кезінде 403 алды. admin қосты (201), өзгертті (200), жойды (204).

Көрсету — /labs/10 · /students, /api/students, /api-docs
