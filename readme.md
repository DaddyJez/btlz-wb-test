# WB Tariffs Service

Сервис для автоматического получения тарифов Wildberries и обновления Google Sheets таблиц.

## 🚀 Быстрый запуск

```bash
# Клонирование репозитория
git clone <repository-url>
cd btlz-wb-test

# Запуск в Docker
docker compose up --build
```

## 📋 Требования

- Docker и Docker Compose
- Google Cloud аккаунт с настроенным Google Sheets API
- Токен Wildberries API (получить на hh.ru)

## ⚙️ Настройка

### 1. Переменные окружения

Создайте файл `.env` на основе `example.env`:

```bash
# База данных
POSTGRES_PORT=5432
POSTGRES_DB=postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
APP_PORT=5001

# WB API
WB_API_TOKEN=ваш_wb_api_token

# Google Sheets
GOOGLE_SHEETS_CREDENTIALS_PATH=/app/config/credentials.json
GOOGLE_SHEET_ID=ваш_google_sheet_id
```

### 2. Google Sheets API

1. Создайте проект в [Google Cloud Console](https://console.cloud.google.com/)
2. Включите Google Sheets API
3. Создайте сервисный аккаунт и скачайте `credentials.json`
4. Поместите файл в папку `config/credentials.json`
5. Создайте Google Sheets таблицу и предоставьте доступ сервисному аккаунту

### 3. WB API Token

Получите токен на сайте hh.ru после подтверждения готовности выполнить задание.

## 🏗️ Архитектура

### Основные компоненты

- **WB API Client** (`src/services/wb-api.ts`) - получение данных из Wildberries API
- **Tariff Service** (`src/services/tariff-service.ts`) - обработка и сохранение тарифов
- **Google Sheets Service** (`src/services/google-sheets.ts`) - обновление таблиц
- **Scheduler** (`src/scheduler.ts`) - планировщик задач

### База данных

```sql
-- Типы тарифов
tariff_types (id, type_name, display_name)

-- Текущие тарифы (обновляются ежечасно)
current_tariffs (warehouse_name, tariff_type, base_price, coefficient, ...)

-- Исторические данные (ежедневно)
tariff_history (warehouse_name, tariff_type, date_recorded, ...)
```

## 🔄 Автоматизация

Сервис запускает следующие задачи:

- **Каждые 2 часа**: Получение свежих тарифов из WB API
- **Каждый час**: Обновление Google Sheets таблицы
- **Ежедневно в 00:00**: Сохранение исторических данных

## 📊 Google Sheets

Таблица обновляется автоматически с сортировкой по коэффициенту. Структура листа `stocks_coefs`:

| Склад    | Регион | Тип тарифа | Базовая цена | Коэффициент | Цена за литр | Дата обновления |
| -------- | ------ | ---------- | ------------ | ----------- | ------------ | --------------- |
| Коледино | Москва | Доставка   | 48           | 160         | 11.2         | 2024-01-01      |

## 🐳 Docker

### Запуск в фоне

```bash
docker compose up -d
```

### Просмотр логов

```bash
docker compose logs -f app
docker compose logs -f postgres
```

### Остановка

```bash
docker compose down
```

### Пересборка

```bash
docker compose up --build
```

## 🧪 Тестирование

### Проверка работы API

```bash
# В контейнере
docker compose exec app node test-wb-api.js
```

### Проверка базы данных

```bash
docker compose exec postgres psql -U postgres -d postgres
```

### Просмотр тарифов

```sql
SELECT * FROM current_tariffs ORDER BY coefficient ASC;
```

## 📁 Структура проекта

```
btlz-wb-test/
├── src/
│   ├── services/          # Бизнес-логика
│   ├── types/            # TypeScript типы
│   ├── postgres/         # Миграции и сиды
│   └── scheduler.ts      # Планировщик задач
├── config/               # Google credentials
├── docs/                 # Документация
├── docker-compose.yaml   # Docker конфигурация
└── README.md            # Эта документация
```

## 🔧 Разработка

### Локальная разработка

```bash
npm install
npm run dev
```

### Сборка

```bash
npm run build
```

### TypeScript проверка

```bash
npm run tsc:check
```

### Миграции

```bash
npm run knex:dev migrate:latest
npm run knex:dev seed:run
```

## 🚨 Troubleshooting

### Ошибка 401 от WB API

- Проверьте токен в `.env`
- Убедитесь что токен не истек

### Ошибка Google Sheets API

- Проверьте `credentials.json`
- Убедитесь в доступе сервисного аккаунта к таблице
- Проверьте ID таблицы в URL

### Проблемы с базой данных

```bash
# Пересоздание базы
docker compose down --volumes
docker compose up -d postgres
```

## 📚 Документация

- [API Wildberries](docs/api-analysis.md)
- [Схема БД](docs/database-schema.md)
- [Развертывание](docs/deployment.md)
