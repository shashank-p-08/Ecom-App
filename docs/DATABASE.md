# Database Documentation

## Overview

The e-commerce app uses PostgreSQL as its database. The database is designed to be normalized with proper relationships between tables.

## Database Schema

### Tables

#### 1. users
Stores user account information.

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `name` - User's full name
- `email` - User's email (Unique)
- `password` - Hashed password
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp

#### 2. categories
Stores product categories.

```sql
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `name` - Category name (Unique)

#### 3. products
Stores product information.

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  image TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `name` - Product name
- `price` - Product price
- `category_id` - Foreign key to categories
- `image` - Product image URL
- `description` - Product description
- `created_at` - Product creation timestamp

#### 4. cart
Stores shopping cart items for users.

```sql
CREATE TABLE cart (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, product_id)
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `user_id` - Foreign key to users
- `product_id` - Foreign key to products
- `quantity` - Item quantity
- `created_at` - Item added timestamp

#### 5. wishlist
Stores user's wishlist items.

```sql
CREATE TABLE wishlist (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, product_id)
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `user_id` - Foreign key to users
- `product_id` - Foreign key to products
- `created_at` - Item added timestamp

#### 6. orders
Stores order information.

```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  shipping_address TEXT,
  payment_method VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `user_id` - Foreign key to users
- `total` - Order total amount
- `status` - Order status (pending, processing, shipped, delivered, cancelled)
- `shipping_address` - Shipping address
- `payment_method` - Payment method used
- `created_at` - Order creation timestamp

#### 7. order_items
Stores individual items in an order.

```sql
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price DECIMAL(10,2) NOT NULL
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `order_id` - Foreign key to orders
- `product_id` - Foreign key to products
- `quantity` - Item quantity
- `price` - Price at time of purchase

#### 8. addresses
Stores user shipping addresses.

```sql
CREATE TABLE addresses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  label VARCHAR(50) NOT NULL,
  address TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `user_id` - Foreign key to users
- `label` - Address label (Home, Work, etc.)
- `address` - Full address
- `is_default` - Whether this is the default address
- `created_at` - Address creation timestamp

#### 9. payment_methods
Stores user payment methods.

```sql
CREATE TABLE payment_methods (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL,
  brand VARCHAR(20),
  last4 VARCHAR(4),
  upi_id VARCHAR(50),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `user_id` - Foreign key to users
- `type` - Payment type (card, upi, cod)
- `brand` - Card brand (visa, mastercard, etc.)
- `last4` - Last 4 digits of card
- `upi_id` - UPI ID for UPI payments
- `is_default` - Whether this is the default payment method
- `created_at` - Payment method creation timestamp

#### 10. returns
Stores return requests.

```sql
CREATE TABLE returns (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  item_ids JSONB,
  status VARCHAR(20) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Columns:**
- `id` - Unique identifier (Primary Key)
- `user_id` - Foreign key to users
- `order_id` - Foreign key to orders
- `reason` - Return reason
- `item_ids` - JSON array of item IDs being returned
- `status` - Return status (Pending, Approved, Rejected, Completed)
- `created_at` - Return request timestamp

## Relationships

### One-to-Many Relationships
- `users` → `cart` (One user has many cart items)
- `users` → `wishlist` (One user has many wishlist items)
- `users` → `orders` (One user has many orders)
- `users` → `addresses` (One user has many addresses)
- `users` → `payment_methods` (One user has many payment methods)
- `users` → `returns` (One user has many returns)
- `categories` → `products` (One category has many products)
- `orders` → `order_items` (One order has many order items)

### Many-to-Many Relationships (through junction tables)
- `users` ↔ `products` through `cart`
- `users` ↔ `products` through `wishlist`

## Indexes

The database includes indexes on:
- Primary keys (automatically created)
- Foreign keys for faster joins
- Unique constraints on email, category name, and user-product combinations

## Data Integrity

### Constraints
- Foreign key constraints ensure referential integrity
- Unique constraints prevent duplicate data
- NOT NULL constraints ensure required fields are present
- CASCADE DELETE ensures data consistency

### Default Values
- `created_at` defaults to current timestamp
- `quantity` defaults to 1
- `status` defaults to 'pending' for orders
- `is_default` defaults to false

## Initialization

The database is initialized using the `init-db.js` script which:
1. Creates all tables
2. Inserts default categories
3. Inserts sample products (75 products across 5 categories)

## Sample Data

### Categories
- Electronics
- Clothing
- Home
- Sports
- Books

### Products
Each category contains 15 sample products with:
- Unique names
- Varied prices
- High-quality images from Unsplash
- Detailed descriptions

## Security

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- SQL injection prevention through parameterized queries
- Proper authorization checks on protected endpoints

## Performance Considerations

- Indexes on frequently queried columns
- Proper foreign key relationships
- Efficient query design
- Connection pooling (handled by pg library)

## Backup and Recovery

Regular backups should be scheduled using PostgreSQL's backup tools:
- `pg_dump` for logical backups
- Point-in-time recovery if needed
- Test restore procedures regularly
