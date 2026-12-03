# Vyapar Saathi AI — Database Architecture (Phase 2)

This document describes the **actual relational database schema and persistence mapping currently implemented** in `backend/`. It reflects `backend/src/main/resources/schema.sql`, the JPA entities under `entity/`, the Spring Data repositories under `repository/`, the service layer under `service/`, and `backend/src/main/resources/application.yml`.

---

## 1. Database Overview

- **Database Engine**: MySQL 8 (`InnoDB` storage engine, `utf8mb4` character set, `utf8mb4_unicode_ci` collation).
- **ORM & Access Layer**: Spring Data JPA backed by Hibernate (`org.hibernate.dialect.MySQL8Dialect`) using `com.mysql:mysql-connector-j`.
- **Schema Lifecycle**: On startup, `schema.sql` runs (`spring.sql.init.mode: always`) using idempotent `CREATE TABLE IF NOT EXISTS` statements, and Hibernate validates entity-to-table mappings (`spring.jpa.hibernate.ddl-auto: validate`).
- **Role in Backend**: Persists owner authentication credentials, business profile & owner-preference metadata, product catalogs (with reserved vs physical stock), and raw material inventories, enforcing strict per-business data isolation.

---

## 2. Tables and Responsibilities

Four tables are currently implemented in `schema.sql`:

| Table | Responsibility |
| --- | --- |
| `businesses` | Stores business identity, registration/compliance status fields, business model (`MANUFACTURER` / `RESELLER`), owner capacity hours, priorities, and cash reserve targets. |
| `owner_users` | Stores owner login credentials (BCrypt password hash), contact details, active flag, and the 1-to-1 link to `businesses`. |
| `products` | Stores business-owned SKUs, selling prices, optional costing fields, physical/reserved stock quantities, reorder points, and sales/production metadata. |
| `raw_materials` | Stores business-owned raw materials and packaging supplies, decimal stock quantities, reorder thresholds, unit costs, and last-updated dates. |

---

## 3. Table Structures

### 3.1 `businesses`

| Column | SQL Type | Nullability | Default | Notes / Constraints |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT` | `NOT NULL` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `business_name` | `VARCHAR(150)` | `NOT NULL` | — | Display name of the business |
| `tagline` | `VARCHAR(200)` | `NULL` | — | Optional business tagline |
| `business_category` | `VARCHAR(120)` | `NOT NULL` | — | Industry/category label |
| `business_model` | `VARCHAR(30)` | `NOT NULL` | — | Java enum `BusinessMode`: `MANUFACTURER`, `RESELLER` |
| `registration_status` | `VARCHAR(30)` | `NOT NULL` | — | Java enum `RegistrationStatus`: `REGISTERED`, `UNREGISTERED`, `NOT_SURE` |
| `business_structure` | `VARCHAR(80)` | `NOT NULL` | — | Structure description (e.g., `Unregistered Home-Based Proprietorship`) |
| `udyam_status` | `VARCHAR(30)` | `NOT NULL` | — | Java enum `ComplianceStatus`: `REGISTERED`, `NOT_REGISTERED`, `NOT_SURE` |
| `gst_status` | `VARCHAR(30)` | `NOT NULL` | — | Java enum `ComplianceStatus`: `REGISTERED`, `NOT_REGISTERED`, `NOT_SURE` |
| `employee_count` | `INT` | `NOT NULL` | `0` | Headcount (`>= 0`) |
| `zero_employee_mode` | `TINYINT(1)` | `NOT NULL` | `0` | Solo-owner operation flag |
| `preferred_language` | `VARCHAR(50)` | `NOT NULL` | `'English'` | Owner language preference |
| `location` | `VARCHAR(150)` | `NOT NULL` | — | City/state location |
| `owner_name` | `VARCHAR(120)` | `NOT NULL` | — | Owner display name |
| `owner_role` | `VARCHAR(100)` | `NOT NULL` | `'Owner'` | Owner role label |
| `owner_weekly_hours_available` | `INT` | `NOT NULL` | `34` | Weekly studio capacity hours |
| `owner_hours_committed` | `INT` | `NOT NULL` | `0` | Committed weekly hours |
| `primary_priority` | `VARCHAR(40)` | `NOT NULL` | `'PROFITABILITY'` | Java enum `OwnerPriority`: `PROFITABILITY`, `STABILITY`, `GROWTH`, `REDUCED_WORKLOAD`, `CASH_PRESERVATION` |
| `secondary_priority` | `VARCHAR(40)` | `NOT NULL` | `'REDUCED_WORKLOAD'` | Java enum `OwnerPriority` |
| `cash_reserve_target` | `DECIMAL(12, 2)` | `NOT NULL` | `35000.00` | Target cash buffer |
| `opening_cash_balance` | `DECIMAL(12, 2)` | `NOT NULL` | `0.00` | Initial liquid cash baseline |
| `created_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP` | Managed by Hibernate `@CreationTimestamp` |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Managed by Hibernate `@UpdateTimestamp` |

### 3.2 `owner_users`

| Column | SQL Type | Nullability | Default | Notes / Constraints |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT` | `NOT NULL` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `business_id` | `BIGINT` | `NOT NULL` | — | `UNIQUE` (`uk_owner_users_business`), `FK` -> `businesses(id)` `ON DELETE CASCADE` |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | — | Owner full name |
| `email` | `VARCHAR(160)` | `NOT NULL` | — | `UNIQUE` (`uk_owner_users_email`); stored lowercased by `AuthService` |
| `phone` | `VARCHAR(30)` | `NULL` | — | Optional phone number |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | — | BCrypt hash (`BCryptPasswordEncoder`) |
| `role` | `VARCHAR(40)` | `NOT NULL` | `'OWNER'` | Security role (`ROLE_OWNER` in Spring Security) |
| `active` | `TINYINT(1)` | `NOT NULL` | `1` | Account activation flag |
| `created_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP` | Managed by Hibernate `@CreationTimestamp` |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Managed by Hibernate `@UpdateTimestamp` |

### 3.3 `products`

| Column | SQL Type | Nullability | Default | Notes / Constraints |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT` | `NOT NULL` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `business_id` | `BIGINT` | `NOT NULL` | — | Indexed (`idx_products_business`), `FK` -> `businesses(id)` `ON DELETE CASCADE` |
| `sku` | `VARCHAR(60)` | `NOT NULL` | — | Unique per business (`uk_products_business_sku`) |
| `name` | `VARCHAR(180)` | `NOT NULL` | — | Product title |
| `category` | `VARCHAR(80)` | `NOT NULL` | — | Category label (e.g., `Earrings`, `Bracelets`) |
| `description` | `VARCHAR(500)` | `NULL` | — | Optional product description |
| `selling_price` | `DECIMAL(12, 2)` | `NOT NULL` | — | Unit selling price (`> 0` via DTO validation) |
| `estimated_unit_cost` | `DECIMAL(12, 2)` | `NULL` | — | Optional material unit cost |
| `labor_cost_per_unit` | `DECIMAL(12, 2)` | `NULL` | — | Optional artisan/owner labour cost |
| `packaging_cost_per_unit` | `DECIMAL(12, 2)` | `NULL` | — | Optional packaging cost |
| `stock_qty` | `INT` | `NOT NULL` | `0` | Physical on-hand units |
| `reserved_qty` | `INT` | `NOT NULL` | `0` | Units reserved by orders (`reservedQty <= stockQty` enforced in `ProductService`) |
| `reorder_point` | `INT` | `NOT NULL` | `5` | Low-stock threshold (`availableQty = max(0, stockQty - reservedQty)`) |
| `production_time_mins` | `INT` | `NOT NULL` | `45` | Estimated production minutes per unit |
| `customisable` | `TINYINT(1)` | `NOT NULL` | `1` | Supports customisation flag |
| `slow_moving` | `TINYINT(1)` | `NOT NULL` | `0` | Slow-moving inventory flag |
| `units_sold_last_30_days` | `INT` | `NOT NULL` | `0` | Rolling 30-day unit count |
| `mode` | `VARCHAR(30)` | `NOT NULL` | `'MANUFACTURER'` | Java enum `BusinessMode`: `MANUFACTURER`, `RESELLER` |
| `created_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP` | Managed by Hibernate `@CreationTimestamp` |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Managed by Hibernate `@UpdateTimestamp` |

### 3.4 `raw_materials`

| Column | SQL Type | Nullability | Default | Notes / Constraints |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT` | `NOT NULL` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `business_id` | `BIGINT` | `NOT NULL` | — | Indexed (`idx_raw_materials_business`), `FK` -> `businesses(id)` `ON DELETE CASCADE` |
| `name` | `VARCHAR(180)` | `NOT NULL` | — | Material or packaging name |
| `category` | `VARCHAR(80)` | `NOT NULL` | — | Material category |
| `unit` | `VARCHAR(40)` | `NOT NULL` | — | Measurement unit (e.g., `grams`, `pcs`, `blocks`, `boxes`) |
| `stock_qty` | `DECIMAL(12, 2)` | `NOT NULL` | `0.00` | Current quantity on hand |
| `reorder_point` | `DECIMAL(12, 2)` | `NOT NULL` | `10.00` | Shortage threshold (`stockQty <= reorderPoint` marks `shortage = true`) |
| `unit_cost` | `DECIMAL(12, 2)` | `NOT NULL` | `0.00` | Cost per unit |
| `last_updated` | `DATE` | `NOT NULL` | — | Last stock update date |
| `created_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP` | Managed by Hibernate `@CreationTimestamp` |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Managed by Hibernate `@UpdateTimestamp` |

---

## 4. Relationships

- **`businesses` 1 — 1 `owner_users`**:
  - Enforced by `owner_users.business_id` (`NOT NULL`, `UNIQUE`, `FK` -> `businesses.id` with `ON DELETE CASCADE`) and mapped as `@OneToOne(fetch = FetchType.LAZY, optional = false)` on `OwnerUser.business`.
  - Enforces the Phase 2 rule of one owner account per business.
- **`businesses` 1 — N `products`**:
  - Enforced by `products.business_id` (`NOT NULL`, `FK` -> `businesses.id` with `ON DELETE CASCADE`) and mapped as `@ManyToOne(fetch = FetchType.LAZY, optional = false)` on `Product.business`.
- **`businesses` 1 — N `raw_materials`**:
  - Enforced by `raw_materials.business_id` (`NOT NULL`, `FK` -> `businesses.id` with `ON DELETE CASCADE`) and mapped as `@ManyToOne(fetch = FetchType.LAZY, optional = false)` on `RawMaterial.business`.

No additional tables or join tables (such as BOM recipes, customers, orders, payments, vendors, employees, or decisions) are defined in `schema.sql` yet.

---

## 5. Indexes and Constraints

- **Primary Keys**: `id` (`BIGINT AUTO_INCREMENT`) on all four tables.
- **Unique Constraints**:
  - `uk_owner_users_email` on `owner_users(email)` — prevents duplicate owner registrations by email.
  - `uk_owner_users_business` on `owner_users(business_id)` — enforces one owner account per business.
  - `uk_products_business_sku` on `products(business_id, sku)` — ensures SKUs are unique within a business while allowing different businesses to reuse the same SKU code.
- **Non-Unique Indexes**:
  - `idx_products_business` on `products(business_id)` — accelerates per-business product and inventory queries.
  - `idx_raw_materials_business` on `raw_materials(business_id)` — accelerates per-business raw material queries.
- **Foreign Keys**:
  - `fk_owner_users_business`, `fk_products_business`, `fk_raw_materials_business` all reference `businesses(id)` with `ON DELETE CASCADE`.

---

## 6. Data Ownership and Security

- **Business Scoping**: Both `products` and `raw_materials` carry a mandatory `business_id` foreign key, and every repository query filters explicitly by `businessId` (`findByBusinessIdOrderByCreatedAtDesc`, `existsByBusinessIdAndSkuIgnoreCase`, `findByBusinessIdOrderByNameAsc`).
- **Principal-Derived Isolation**:
  - On registration or login, `JwtService` issues an HMAC-SHA256 JWT containing `subject = ownerUser.id` plus claims `businessId`, `email`, and `role`.
  - `JwtAuthenticationFilter` parses valid Bearer tokens into `AuthenticatedOwnerPrincipal(userId, businessId, email, role)`.
  - Controllers (`AuthController`, `BusinessProfileController`, `ProductController`, `InventoryController`) inject `@AuthenticationPrincipal AuthenticatedOwnerPrincipal` and pass `principal.businessId()` (or `principal.userId()`) into the service layer. Client requests cannot supply or override `businessId`.
- **Credential Protection**: Passwords are hashed with `BCryptPasswordEncoder` in `AuthService` and stored only in `owner_users.password_hash`; no DTO returns `passwordHash`.

---

## 7. Backend Mapping

| Table | JPA Entity | Spring Data Repository | Primary Service Consumers |
| --- | --- | --- | --- |
| `businesses` | `BusinessProfile` | `BusinessProfileRepository` | `AuthService` (creates business on register), `BusinessProfileService` (loads/updates profile), `ProductService` & `InventoryService` (resolve owning entity) |
| `owner_users` | `OwnerUser` | `OwnerUserRepository` | `AuthService` (registration uniqueness check, login BCrypt check, `/me` session lookup via `@EntityGraph(attributePaths = "business")`) |
| `products` | `Product` | `ProductRepository` | `AuthService` (optional starter jewellery seed), `ProductService` (list & create with SKU uniqueness check), `InventoryService` (computes available stock & health flags) |
| `raw_materials` | `RawMaterial` | `RawMaterialRepository` | `AuthService` (optional starter material seed), `InventoryService` (lists materials, computes shortages, adds new materials) |

---

## 8. Configuration

In `backend/src/main/resources/application.yml`:

- **Datasource**:
  - `spring.datasource.url`: `jdbc:mysql://${MYSQL_HOST:127.0.0.1}:${MYSQL_PORT:3306}/${MYSQL_DATABASE:vyapar_saathi_ai}?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata`
  - `spring.datasource.username`: `${MYSQL_USER:root}`
  - `spring.datasource.password`: `${MYSQL_PASSWORD:}`
  - `spring.datasource.driver-class-name`: `com.mysql.cj.jdbc.Driver`
- **JPA / SQL Init**:
  - `spring.jpa.hibernate.ddl-auto`: `validate`
  - `spring.jpa.open-in-view`: `false`
  - `spring.jpa.properties.hibernate.dialect`: `org.hibernate.dialect.MySQL8Dialect`
  - `spring.sql.init.mode`: `always`
  - `spring.sql.init.schema-locations`: `classpath:schema.sql`
- **Environment Variables** (also documented in `backend/.env.example`):
  - `MYSQL_HOST` (default `127.0.0.1`)
  - `MYSQL_PORT` (default `3306`)
  - `MYSQL_DATABASE` (currently defaults to `vyapar_saathi_ai` in `application.yml`)
  - `MYSQL_USER` (currently defaults to `root` in `application.yml`)
  - `MYSQL_PASSWORD` (required; no default password stored)
  - `JWT_SECRET` (HMAC-SHA256 signing secret, `>= 32` bytes; dev fallback present in `application.yml`—must be overridden in production)
  - `JWT_EXPIRATION_MS` (default `86400000`)
  - `CORS_ALLOWED_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173`)
  - `BACKEND_PORT` (default `8080`)
  - `GEMINI_ENABLED`, `GEMINI_API_KEY`, `WHATSAPP_ENABLED`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` (future integrations, disabled by default)

---

## 9. Observed Mismatches & Notes (Schema vs Java/Config)

1. **Datasource Defaults vs Dedicated User Target**: `application.yml` and `.env.example` currently default `MYSQL_DATABASE` to `vyapar_saathi_ai` and `MYSQL_USER` to `root`, whereas the target local MySQL configuration specifies database `vyapar_saathi` and user `vyapar_app`. Overriding via environment variables (or updating `application.yml` when configuring MySQL) resolves this.
2. **Default Value Differences (`schema.sql` vs Java)**:
   - `businesses.owner_role` defaults to `'Owner'` in `schema.sql`, while `BusinessProfile.java` initializes `"Founder & Lead Maker"` (and `AuthService.register` sets `"Founder & Lead Maker"`).
   - `businesses.opening_cash_balance` defaults to `0.00` in `schema.sql`, while `AuthService.register` initializes `38500.00`.
3. **Enum Constraints**: Enum columns (`business_model`, `registration_status`, `udyam_status`, `gst_status`, `primary_priority`, `secondary_priority`, `products.mode`) are stored as `VARCHAR(30)` / `VARCHAR(40)` without SQL `CHECK` constraints, so enum validity is enforced by JPA `@Enumerated(EnumType.STRING)` rather than MySQL itself.
4. **Java Bean Validation vs SQL Constraints**:
   - `products.selling_price > 0`, `stock_qty >= 0`, and `reserved_qty <= stock_qty` are enforced in DTO validation (`CreateProductRequest`) and `ProductService`, not via SQL `CHECK` constraints in `schema.sql`.
   - `raw_materials` has no unique constraint on `(business_id, name)` in `schema.sql`.
5. **Unmapped Frontend Fields (Deferred to Later Phases)**: Frontend types (`Product.materialsRecipe`, `RawMaterial.preferredVendorId`) and remaining operational tables (customers, orders, payments, expenses, vendors, employees, campaigns, overlooked decisions) are not yet part of `schema.sql`.
