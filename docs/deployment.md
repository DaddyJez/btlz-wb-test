# Руководство по развертыванию WB Tariffs Service

## Обзор

Сервис для регулярного получения тарифов Wildberries и обновления Google Sheets.

## Предварительные требования

- Docker и Docker Compose
- Google Cloud аккаунт
- Wildberries API токен

## Настройка Google Cloud

ниже приведены настройки которые делал я

### 1. Создание проекта

1. Перейдите на https://console.cloud.google.com/
2. Создайте новый проект с именем `simple-wb-tariffs-service`

### 2. Включение API

1. В меню "APIs & Services" → "Library"
2. Найдите и включите "Google Sheets API"

### 3. Создание сервисного аккаунта

1. "APIs & Services" → "Credentials"
2. "CREATE CREDENTIALS" → "Service account"
3. Имя: `wb-tariffs-service-account`
4. Создайте ключ в формате JSON и скачайте
5. Переименуйте файл в credentials.json
6. Поместите файл в папку в директории `/src/config` проекта

### 4. Создание Google Sheets таблицы

1. Создайте новую таблицу на https://sheets.google.com/
2. Переименуйте лист в `stocks_coefs`
3. Предоставьте доступ сервисному аккаунту (email заканчивается на `@project.iam.gserviceaccount.com`) с ролью "Editor"
4. Скопируйте ID таблицы из URL

## Настройка проекта

### 1. Клонирование и установка

```bash
git clone <repository-url>
cd btlz-wb-test
npm install
```

### 2. Переменные окружения

Создайте файл `.env` на основе `example.env`:

```bash
# База данных
POSTGRES_PORT=5432
POSTGRES_DB=postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
APP_PORT=5000

# WB API
WB_API_TOKEN=ваш_wb_api_token

# Google Sheets
GOOGLE_SHEETS_CREDENTIALS_PATH=/app/config/credentials.json
GOOGLE_SHEET_ID=ваш_google_sheet_id
```

### 3. Google Credentials

1. Создайте папку `config/` в корне проекта
2. Поместите скачанный `credentials.json` в `config/credentials.json`

### 4. База данных

```bash
# Запуск базы данных
docker compose up -d postgres

# Применение миграций
npm run knex:dev migrate:latest

# Запуск сидов
npm run knex:dev seed:run
```

## Запуск приложения

### Development

```bash
npm run dev
```

### Production

```bash
docker compose up --build
```

## Структура базы данных

### Таблицы

- `tariff_types` - типы тарифов (delivery, marketplace_delivery, storage)
- `current_tariffs` - текущие тарифы, обновляются ежечасно
- `tariff_history` - исторические данные, накапливаются ежедневно

### Миграции

Все миграции находятся в `src/postgres/migrations/`
Применяются автоматически при запуске приложения.

## API Endpoints

Приложение запускает планировщик задач для:

- Ежечасного получения данных из WB API
- Ежечасного обновления Google Sheets

## Мониторинг

- Логи приложения: `docker compose logs app`
- Логи базы данных: `docker compose logs postgres`
- Статус контейнеров: `docker compose ps`

## Troubleshooting

### Проблемы с базой данных

```bash
# Пересоздание базы
docker compose down --volumes
docker compose up -d postgres
```

### Проблемы с Google API

- Проверьте корректность `credentials.json`
- Убедитесь, что таблица доступна сервисному аккаунту
- Проверьте квоты Google Cloud

### Проблемы с WB API

- Проверьте валидность токена
- Убедитесь в корректности запроса к API

## Безопасность

- Используйте strong пароли для базы данных в production
- Регулярно обновляйте API ключи

## Контакты

Для вопросов по развертыванию обращайтесь к разработчику проекта.
