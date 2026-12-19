# ShopNest — Full-Stack E-Commerce Web App

A simple, student-friendly MERN stack e-commerce application built with **React (Vite)**, **Node.js**, **Express**, and **MongoDB**.

## Features

- **Authentication & Security:** Register and login with `bcryptjs` password hashing and JWT tokens.
- **Role-Based Access Control:** Separate `user` and `admin` roles enforced by backend middleware (`protect` and `authorize('admin')`).
- **Admin Dashboard:**
  - Add, edit, and delete products (name, description, price, image URL, stock, category)
  - View all customer orders and update status (`Pending`, `Shipped`, `Delivered`)
- **Customer Storefront:**
  - Browse the product catalog with search and category filtering
  - View product details, add items to cart, update quantities, and remove items
  - Simulated checkout (no real payment) that creates an order, decrements stock, and clears the cart
  - View personal order history with status badges
- **Responsive Layout:** Clean desktop and mobile design using plain CSS.

## Project Structure

```text
ecommerce-app/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Navbar, ProductCard, ProtectedRoute
│   │   ├── context/         # AuthContext, CartContext
│   │   ├── pages/           # Home, Detail, Login, Register, Cart, Checkout, Orders, Admin
│   │   ├── api.js           # Fetch helper that attaches the JWT token
│   │   ├── App.jsx          # Client-side routes
│   │   └── index.css        # Responsive styles
│   └── vite.config.js       # Proxies /api requests to localhost:5000
├── server/                  # Node + Express + MongoDB backend
│   ├── config/db.js         # Mongoose connection helper
│   ├── middleware/auth.js   # JWT verification & role middleware
│   ├── models/              # User, Product, Cart, Order schemas
│   ├── routes/              # authRoutes, productRoutes, cartRoutes, orderRoutes
│   ├── seed.js              # Creates 1 admin user and 10 sample products
│   └── server.js            # Express app entry point
├── .env.example             # Sample environment variables
├── .gitignore               # Excludes node_modules and .env
└── README.md
```

## Default Admin Login

After running the seed script, log in with:

- **Email:** `admin@shopnest.com`
- **Password:** `admin123`

*(You can override these values in your `.env` file before seeding.)*

## How to Run the App

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` **or** a MongoDB Atlas connection string

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Update `MONGO_URI` and `JWT_SECRET` in `.env` if needed.

### 2. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 3. Seed the Database
From the `server/` folder, run:

```bash
npm run seed
```

This creates the admin account and 10 sample products. It is safe to run multiple times without duplicating products.

### 4. Start the Backend Server
From the `server/` folder:

```bash
npm start
```

The API runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 5. Start the Frontend Client
In a second terminal, from the `client/` folder:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api` requests to the backend on port `5000`.

## REST API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer (`role: 'user'`) |
| `POST` | `/api/auth/login` | Public | Login and receive a JWT token |
| `GET` | `/api/auth/me` | Authenticated | Get the logged-in user profile |
| `GET` | `/api/products` | Public | List products (`?search=` and `?category=`) |
| `GET` | `/api/products/categories` | Public | List distinct product categories |
| `GET` | `/api/products/:id` | Public | Get a single product by ID |
| `POST` | `/api/products` | Admin | Create a new product |
| `PUT` | `/api/products/:id` | Admin | Update a product |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |
| `GET` | `/api/cart` | Authenticated | Get current user's cart |
| `POST` | `/api/cart` | Authenticated | Add an item to cart |
| `PUT` | `/api/cart/:productId` | Authenticated | Update item quantity (`0` removes it) |
| `DELETE` | `/api/cart/:productId` | Authenticated | Remove an item from cart |
| `DELETE` | `/api/cart` | Authenticated | Clear the cart |
| `POST` | `/api/orders` | Authenticated | Place an order (simulated checkout) |
| `GET` | `/api/orders/my` | Authenticated | Get the logged-in user's orders |
| `GET` | `/api/orders` | Admin | Get all customer orders |
| `PUT` | `/api/orders/:id/status` | Admin | Update status (`Pending`, `Shipped`, `Delivered`) |
