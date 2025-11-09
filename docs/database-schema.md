# Схема базы данных - Сервис тарифов WB

## Обзор таблиц

### tariff_types

Статическая таблица с определениями типов тарифов.
Содержит предопределенные типы тарифов для нормализации данных.

### current_tariffs

Текущие данные тарифов, обновляются ежечасно из WB API.
Хранит актуальные тарифы для всех складов и типов тарифов.

### tariff_history

Исторические данные тарифов, накапливаются ежедневно.
Хранит все изменения тарифов по дням для аналитики.

## Связи между таблицами

- `current_tariffs.tariff_type` → `tariff_types.type_name`
- `tariff_history.tariff_type` → `tariff_types.type_name`

## Логика обновления данных

### Текущие тарифы (current_tariffs)

- **Операция:** UPSERT по комбинации `warehouse_name + tariff_type`
- **Частота:** Каждый час при получении данных из WB API
- **Цель:** Хранение актуальных тарифов для быстрого доступа

### Исторические данные (tariff_history)

- **Операция:** INSERT новых записей ежедневно в 00:00
- **Частота:** Раз в сутки
- **Цель:** Накопление истории для анализа изменений тарифов

### Google Sheets

- **Источник данных:** `current_tariffs`
- **Частота обновления:** Каждый час
- **Сортировка:** По коэффициенту (coefficient) в порядке возрастания
- **Лист:** `stocks_coefs`

## Структура таблиц

### tariff_types

```sql
CREATE TABLE tariff_types (
  id SERIAL PRIMARY KEY,
  type_name VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### current_tariffs

```sql
CREATE TABLE current_tariffs (
  id SERIAL PRIMARY KEY,
  warehouse_name VARCHAR(255) NOT NULL,
  geo_name VARCHAR(255),
  tariff_type VARCHAR(50) NOT NULL,

  base_price DECIMAL(10,2),
  coefficient DECIMAL(10,2),
  liter_price DECIMAL(10,2),

  dt_next_box DATE,
  dt_till_max DATE,
  last_updated TIMESTAMP DEFAULT NOW(),

  UNIQUE(warehouse_name, tariff_type),
  FOREIGN KEY (tariff_type) REFERENCES tariff_types(type_name)
);
```

### tariff_history

```sql
CREATE TABLE tariff_history (
  id SERIAL PRIMARY KEY,
  warehouse_name VARCHAR(255) NOT NULL,
  geo_name VARCHAR(255),
  tariff_type VARCHAR(50) NOT NULL,

  base_price DECIMAL(10,2),
  coefficient DECIMAL(10,2),
  liter_price DECIMAL(10,2),

  dt_next_box DATE,
  dt_till_max DATE,
  date_recorded DATE NOT NULL DEFAULT CURRENT_DATE,
  recorded_at TIMESTAMP DEFAULT NOW(),

  UNIQUE(warehouse_name, tariff_type, date_recorded),
  FOREIGN KEY (tariff_type) REFERENCES tariff_types(type_name)
);
```

## Типы тарифов

В таблице `tariff_types` предопределены следующие типы:

1. **delivery** - Доставка обычных заказов
2. **marketplace_delivery** - Доставка маркетплейс заказов
3. **storage** - Хранение товаров на складе

## Индексы и оптимизация

Для оптимизации запросов рекомендуется создать индексы:

- `current_tariffs`: по `tariff_type`, по `warehouse_name`
- `tariff_history`: по `date_recorded`, по `tariff_type`, по `warehouse_name`

## Миграции

Все изменения схемы базы данных выполняются через Knex миграции в папке `src/postgres/migrations/`.
