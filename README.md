# Mini E-Commerce REST API (Digital Product Store)

A RESTful API built with Express.js, MySQL (`mysql2`), JWT, and bcrypt for managing users, digital product categories, and products.

## Project Structure

- `server.js` — Express app, logger middleware, routes, 404 and error handlers
- `config/database.js` — MySQL connection pool
- `middleware/auth.middleware.js` — JWT verification (`authenticate`), admin check (`isAdmin`), and logout token blacklist
- `routes/auth.routes.js` — Register, login, logout
- `routes/user.routes.js` — Profile and user CRUD
- `routes/category.routes.js` — Category CRUD (prevents deleting categories with products)
- `routes/product.routes.js` — Product CRUD, search (`?search=`), and category filter (`?category_id=`)
- `database.sql` — Database schema and sample data

## Setup

1. Import `database.sql` into MySQL.
2. Copy `.env.example` to `.env` and fill in your MySQL credentials and `JWT_SECRET`.
3. Install dependencies and start the server:
   ```bash
   npm install
   npm start
   ```

## API Endpoints

### Authentication & Users
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and get JWT token
- `POST /api/auth/logout` — Logout (invalidate token)
- `GET /api/users/profile` — Get logged-in user profile
- `GET /api/users` — Get all users (Admin)
- `GET /api/users/:id` — Get user by ID
- `PUT /api/users/:id` — Update user
- `DELETE /api/users/:id` — Delete user (Admin)

### Categories
- `GET /api/categories` — Get all categories
- `GET /api/categories/:id` — Get category by ID
- `POST /api/categories` — Create category (Admin)
- `PUT /api/categories/:id` — Update category (Admin)
- `DELETE /api/categories/:id` — Delete category (Admin)

### Products
- `GET /api/products` — Get all products (supports `?search=` and `?category_id=`)
- `GET /api/products/:id` — Get product by ID
- `POST /api/products` — Create product (Admin)
- `PUT /api/products/:id` — Update product (Admin)
- `DELETE /api/products/:id` — Delete product (Admin)

## Members
1. Kim Mengkim — Server setup, MySQL connection pool, logger/error middleware, JWT authentication middleware, Auth & User Management module, and demo video
2. Chea Monineat — MySQL database schema (`database.sql`), Category Management module, Product Management module (search & filter), Postman testing, and demo video