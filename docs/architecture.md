# Жүйе архитектурасы

```mermaid
flowchart LR
    Browser["Браузер"] --> Express["Express маршрутизаторы"]
    Client["REST клиенті"] --> Express
    Express --> Auth["JWT және рөл middleware"]
    Auth --> Controllers["Контроллерлер"]
    Express -->|ашық маршруттар| Controllers
    Controllers --> Weather["Ауа райы қызметі"]
    Weather --> OpenMeteo["Open-Meteo API"]
    Swagger["Swagger UI"] --> Express
    Controllers --> EJS["EJS көріністері"]
    Controllers --> Models["Дерек модельдері"]
    Models --> SQLite["SQLite"]
```

# Дерекқор байланыстары

```mermaid
erDiagram
    Group ||--o{ Student : "оқиды"
    Student ||--o| StudentProfile : "профилі"
    Student ||--o{ Grade : "алады"
    Teacher |o--o{ Subject : "оқытады"
    Subject ||--o{ Grade : "бағаланады"
    User ||--o{ StudyNote : "жазады"
    Student {
        integer id PK
        string firstName
        string lastName
        string email UK
        string studentNumber UK
        string birthDate
        integer enrollmentYear
        string status
        integer groupId FK
    }
    StudentProfile {
        integer studentId PK,FK
        string city
        string biography
    }
    Group {
        integer id PK
        string name UK
        string program
    }
    Teacher {
        integer id PK
        string name
        string email UK
    }
    Subject {
        integer teacherId FK
        integer id PK
        string name UK
        integer credits
    }
    Grade {
        integer id PK
        integer studentId FK
        integer subjectId FK
        integer score
    }
    User {
        integer id PK
        string name
        string email UK
        string passwordHash
        string role
    }
    StudyNote {
        integer id PK
        integer userId FK
        string title
        string content
        string createdAt
        string updatedAt
    }
```

`Grade` студент пен пән арасындағы M:N байланысты іске асырады. Студент пен пәннің жұбы бірегей. `StudentProfile` студенттің кілтін өзінің бастапқы кілті ретінде қолданады.
