# ShopEase E-Commerce Store

ShopEase is a complete full-stack e-commerce demonstration application built with plain HTML, CSS and JavaScript and an Express REST API backed by MySQL or SQLite.

## Features

- Responsive modern storefront, product search, category and price filters, sorting and pagination
- Product details, stock information and related products
- Persistent localStorage shopping cart
- JWT registration/login, bcrypt password hashing and protected customer pages
- Transaction-based cash-on-delivery checkout with database-calculated totals
- Customer profile with country calling code, phone and saved delivery address prefilled at checkout
- Customer order history
- Role-protected administrator dashboard for products, categories, customers and orders
- Administrator product creation with JPEG, PNG or WebP image uploads (up to 5 MB)
- Helmet headers, CORS, authentication rate limiting and centralized error handling

## Technology

Frontend: HTML5, CSS3, ES6 JavaScript, Fetch API  
Backend: Node.js, Express, JWT, bcryptjs  
Database: Sequelize with MySQL or SQLite

## Project structure

```text
frontend/
  css/
  js/
  admin/
backend/
  config/
  controllers/
  middleware/
  models/
  migrations/
  routes/
  seeders/
  tests/
```

## Prerequisites

- Node.js 18 or newer
- npm
- MySQL 8 (optional; SQLite is the default local alternative)

## Installation

```bash
npm install
cp backend/.env.example backend/.env
npm run db:seed
npm start
```

Open http://localhost:3000.

## Database configuration

SQLite is used by default and stores data in `backend/database.sqlite`.

To use MySQL, set these values in `backend/.env`:

```dotenv
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shopease
DB_USER=root
DB_PASSWORD=your-password
JWT_SECRET=use-a-long-random-secret
PORT=3000
FRONTEND_URL=http://localhost:3000
```

Create the MySQL database:

```sql
CREATE DATABASE shopease CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Commands:

```bash
npm run db:migrate
npm run db:seed
npm run db:reset
npm start
```

`db:reset` recreates the schema and restores sample data. Do not run it on production data.
`db:migrate` also adds saved customer delivery-detail columns to existing databases.

## Local sample accounts

Administrator:

- Email: `admin@shopease.com`
- Password: `Admin123!`

Customer:

- Email: `customer@shopease.com`
- Password: `Customer123!`

These credentials are development-only and are created by the seeder.

## API overview

| Method              | Endpoint                       | Access                                      |
| ------------------- | ------------------------------ | ------------------------------------------- |
| POST                | `/api/auth/register`           | Public                                      |
| POST                | `/api/auth/login`              | Public                                      |
| GET                 | `/api/auth/me`                 | Authenticated                               |
| POST                | `/api/auth/logout`             | Public                                      |
| GET                 | `/api/products`                | Public                                      |
| GET                 | `/api/products/featured`       | Public                                      |
| GET                 | `/api/products/:id`            | Public                                      |
| GET                 | `/api/categories`              | Public                                      |
| GET                 | `/api/users/profile`           | Authenticated                               |
| PUT                 | `/api/users/profile`           | Authenticated                               |
| POST                | `/api/orders`                  | Authenticated                               |
| GET                 | `/api/orders/my-orders`        | Authenticated                               |
| GET                 | `/api/orders/:id`              | Owner or admin                              |
| GET                 | `/api/admin/dashboard`         | Admin                                       |
| GET/PUT/DELETE      | `/api/admin/products/:id`      | Admin                                       |
| POST                | `/api/admin/products`          | Admin (multipart form with an `image` file) |
| GET/POST/PUT/DELETE | `/api/admin/categories`        | Admin                                       |
| GET                 | `/api/admin/orders`            | Admin                                       |
| GET                 | `/api/admin/orders/:id`        | Admin                                       |
| PATCH               | `/api/admin/orders/:id/status` | Admin                                       |

The admin orders table links to a detail page showing the products and quantities to pack, customer contact details, delivery phone/address, payment information and order total.

Product list query parameters: `search`, `category`, `minPrice`, `maxPrice`, `sort` (`price-asc` or `price-desc`), `page`, `limit`.

Uploaded product images are served from `/uploads/` and stored in `backend/uploads/`, which is excluded from version control.

## Testing

```bash
npm test
```

The test suite uses isolated SQLite memory storage and covers registration, login, product retrieval/filtering, order stock updates, insufficient stock, role authorization and cross-customer order access.

## Formatting

Prettier formats JavaScript, JSON, HTML, CSS and Markdown files:

```bash
npm run format
npm run format:check
```

Environment files and the generated SQLite database are excluded.

## Screenshots

Run the application and add screenshots of the storefront, cart, account and admin dashboard here.
